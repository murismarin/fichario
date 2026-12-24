// Reconhecimento de cartas pela arte. Roda inteiro no aparelho.
// Cada carta vira uma "impressão digital" curta; a foto é comparada com todas.
export const GW = 16, GH = 22, DIM = GW * GH * 3;

// Imagem RGB(A) -> planos Y, Cb, Cr suavizados na escala da grade.
export function planes(px, w, h, ch, cardW) {
  const n = w * h, P = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  for (let i = 0, j = 0; i < n; i++, j += ch) {
    const r = px[j], g = px[j + 1], b = px[j + 2], y = .299 * r + .587 * g + .114 * b;
    P[0][i] = y; P[1][i] = (b - y) * .564; P[2][i] = (r - y) * .713;
  }
  const E = edges(px, w, h, ch);
  const rad = Math.max(1, Math.round(cardW / GW / 2.4));
  for (const p of P) { box(p, w, h, rad); box(p, w, h, rad); }
  return { P, w, h, E };
}
// Mapas de contraste horizontal/vertical, usados para achar as bordas da carta.
function edges(px, w, h, ch) {
  const X = new Float32Array(w * h), Y = new Float32Array(w * h), D = 2;
  for (let y = D; y < h - D; y++) for (let x = D; x < w - D; x++) {
    const o = y * w + x; let a = 0, b = 0;
    for (let k = 0; k < 3; k++) {
      let u = 0, v = 0;
      for (let t = -1; t < 2; t++) { u += px[((y + t) * w + x + D) * ch + k] - px[((y + t) * w + x - D) * ch + k]; v += px[((y + D) * w + x + t) * ch + k] - px[((y - D) * w + x + t) * ch + k]; }
      a += Math.abs(u); b += Math.abs(v);
    }
    X[o] = Math.min(180, a / 3); Y[o] = Math.min(180, b / 3);
  }
  return { X, Y };
}
// Retas mais fortes perto de um lado da moldura. Devolve [pos no início, pos no fim, força].
function lines(M, w, h, vert, at, s0, s1, span) {
  const L = [], st = 2, n = 36, len = s1 - s0, lim = vert ? w : h;
  for (let a = at - span; a <= at + span; a += st) for (let b = Math.max(at - span, a - len * .16); b <= Math.min(at + span, a + len * .16); b += st) {
    let t = 0;
    for (let i = 0; i < n; i++) {
      const f = (i + .5) / n, u = Math.round(s0 + f * len), v = Math.round(a + (b - a) * f);
      if (v >= 0 && v < lim) t += vert ? M[u * w + v] : M[v * w + u];
    }
    L.push([a, b, t / n]);
  }
  L.sort((x, y) => y[2] - x[2]);
  const o = [];
  for (const l of L) { if (o.every(z => Math.abs(z[0] - l[0]) + Math.abs(z[1] - l[1]) > 7)) o.push(l); if (o.length == 5) break; }
  return o;
}
export function findQuads(im, g, max, ratio = .716, tol = .13) {
  const { w, h, E } = im, x0 = g.x, x1 = g.x + g.w, y0 = g.y, y1 = g.y + g.h, ya = y0 + g.h * .1, yb = y1 - g.h * .1, xa = x0 + g.w * .1, xb = x1 - g.w * .1, S = g.w * .17;
  const Lf = lines(E.X, w, h, true, x0, ya, yb, S), R = lines(E.X, w, h, true, x1, ya, yb, S), T = lines(E.Y, w, h, false, y0, xa, xb, S), B = lines(E.Y, w, h, false, y1, xa, xb, S), out = [];
  const V = l => { const m = (l[1] - l[0]) / (yb - ya); return [l[0] - m * ya, m]; }, Z = l => { const m = (l[1] - l[0]) / (xb - xa); return [l[0] - m * xa, m]; };
  const X = (v, z) => { const y = (z[0] + z[1] * v[0]) / (1 - z[1] * v[1]); return [v[0] + v[1] * y, y]; };
  for (const l of Lf) for (const r of R) for (const t of T) for (const b of B) {
    const vl = V(l), vr = V(r), zt = Z(t), zb = Z(b), q = [...X(vl, zt), ...X(vr, zt), ...X(vr, zb), ...X(vl, zb)];
    const W = Math.hypot(q[2] - q[0], q[3] - q[1]) + Math.hypot(q[4] - q[6], q[5] - q[7]), H = Math.hypot(q[6] - q[0], q[7] - q[1]) + Math.hypot(q[4] - q[2], q[5] - q[3]);
    const off = Math.abs(Math.log(W / H / ratio)), par = Math.abs(l[1] - l[0] - r[1] + r[0]) / g.w + Math.abs(t[1] - t[0] - b[1] + b[0]) / g.w;
    if (off < tol) out.push([l[2] + r[2] + t[2] + b[2] - off * 150 - par * 150, new Float32Array(q)]);
  }
  return out.sort((a, b) => b[0] - a[0]).slice(0, max).map(x => x[1]);
}
function box(p, w, h, r) {
  const t = new Float32Array(p.length);
  for (let y = 0; y < h; y++) {
    let s = 0; const o = y * w;
    for (let x = -r; x <= r; x++) s += p[o + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) { t[o + x] = s; s += p[o + Math.min(w - 1, x + r + 1)] - p[o + Math.max(0, x - r)]; }
  }
  const k = 1 / ((2 * r + 1) ** 2);
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) { p[y * w + x] = s * k; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; }
  }
}
// q = cantos [x0,y0 (sup esq), sup dir, inf dir, inf esq] em pixels.
export function describe(im, q, out = new Float32Array(DIM)) {
  const { P, w, h } = im, N = GW * GH;
  for (let gy = 0, i = 0; gy < GH; gy++) {
    const v = (gy + .5) / GH;
    for (let gx = 0; gx < GW; gx++, i++) {
      const u = (gx + .5) / GW, a = (1 - u) * (1 - v), b = u * (1 - v), c = u * v, d = (1 - u) * v;
      const x = Math.min(w - 1.001, Math.max(0, a * q[0] + b * q[2] + c * q[4] + d * q[6] - .5));
      const y = Math.min(h - 1.001, Math.max(0, a * q[1] + b * q[3] + c * q[5] + d * q[7] - .5));
      const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, o = yi * w + xi;
      for (let k = 0; k < 3; k++) {
        const p = P[k];
        out[k * N + i] = (p[o] * (1 - fx) + p[o + 1] * fx) * (1 - fy) + (p[o + w] * (1 - fx) + p[o + w + 1] * fx) * fy;
      }
    }
  }
  // Normaliza por região: reflexo ou sombra num canto não estraga o resto.
  local(out, 0, 2, 60, 1);
  local(out, N, 3, 60, .5);
  local(out, 2 * N, 3, 60, .5);
  return out;
}
const II = new Float64Array((GW + 1) * (GH + 1)), I2 = new Float64Array((GW + 1) * (GH + 1)), TMP = new Float32Array(GW * GH);
function local(a, s, r, c, g) {
  const W = GW + 1;
  for (let y = 0; y < GH; y++) { let t = 0, t2 = 0; for (let x = 0; x < GW; x++) { const v = a[s + y * GW + x]; t += v; t2 += v * v; const o = (y + 1) * W + x + 1; II[o] = II[o - W] + t; I2[o] = I2[o - W] + t2; } }
  let e = 0;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const x0 = Math.max(0, x - r), x1 = Math.min(GW, x + r + 1), y0 = Math.max(0, y - r) * W, y1 = Math.min(GH, y + r + 1) * W, n = (x1 - x0) * (y1 - y0) / W;
    const m = (II[y1 + x1] - II[y0 + x1] - II[y1 + x0] + II[y0 + x0]) / n, q = (I2[y1 + x1] - I2[y0 + x1] - I2[y1 + x0] + I2[y0 + x0]) / n - m * m;
    const v = (a[s + y * GW + x] - m) / Math.sqrt(Math.max(0, q) + c); TMP[y * GW + x] = v; e += v * v;
  }
  e = g / Math.sqrt(e + 1e-6); for (let i = 0; i < GW * GH; i++) a[s + i] = TMP[i] * e;
}
export function project(d, model, out) {
  const { mean, basis, K } = model;
  let s = 0;
  for (let k = 0, o = 0; k < K; k++, o += DIM) {
    let t = 0; for (let i = 0; i < DIM; i++) t += (d[i] - mean[i]) * basis[o + i];
    out[k] = t; s += t * t;
  }
  s = 1 / Math.sqrt(s + 1e-9); for (let k = 0; k < K; k++) out[k] *= s;
  return out;
}
// Arquivo: Uint32[n,K], Float32 mean[DIM], Float32 basis[K*DIM], Int8 codes[n*K]
export function loadModel(ab) {
  const [n, K] = new Uint32Array(ab, 0, 2);
  const mean = new Float32Array(ab, 8, DIM), basis = new Float32Array(ab, 8 + DIM * 4, K * DIM);
  const codes = new Int8Array(ab, 8 + DIM * 4 * (K + 1), n * K), inv = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0, o = i * K; k < K; k++) s += codes[o + k] ** 2; inv[i] = s ? 1 / Math.sqrt(s) : 0; }
  return { n, K, mean, basis, codes, inv };
}
export function quad(cx, cy, w, h, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), q = new Float32Array(8);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { const x = a * w / 2, y = b * h / 2; q[i * 2] = cx + x * c - y * s; q[i * 2 + 1] = cy + x * s + y * c; });
  return q;
}
const COARSE = [];
for (const s of [.9, .96, 1.02]) for (const r of [-.04, 0, .04]) COARSE.push([s, r, 0, 0]);

// im: planes(); g: {x,y,w,h} moldura-guia em pixels. Devolve os melhores palpites.
export function recognize(model, im, g, top = 6) {
  const { n, K, codes, inv } = model, d = new Float32Array(DIM), e = new Float32Array(K);
  const best = new Float32Array(n).fill(-1), who = new Int16Array(n), H = 96; // primeiros eixos bastam p/ triagem
  const Q = COARSE.map(([s, r, x, y]) => quad(g.x + g.w * (.5 + x), g.y + g.h * (.5 + y), g.w * s, g.h * s, r));
  Q.push(...findQuads(im, g, 60));
  const E = Q.map(q => project(describe(im, q, d), model, new Float32Array(K)));
  for (let j = 0; j < E.length; j++) {
    const v = E[j];
    for (let i = 0, o = 0; i < n; i++, o += K) { let t = 0; for (let k = 0; k < H; k++) t += v[k] * codes[o + k]; t *= inv[i]; if (t > best[i]) { best[i] = t; who[i] = j; } }
  }
  const dot = (v, i) => { let t = 0; for (let k = 0, o = i * K; k < K; k++) t += v[k] * codes[o + k]; return t * inv[i]; };
  let c = topk(best, 150).map(i => { let b = -1, w = 0; for (let j = 0; j < E.length; j++) { const t = dot(E[j], i); if (t > b) { b = t; w = j; } } return { i, s: b, q: Q[w] }; });
  c.sort((a, b) => b.s - a.s); c = c.slice(0, 12);
  // Ajuste fino dos quatro cantos, corrigindo a perspectiva.
  for (const h of c) {
    let q = h.q.slice();
    for (let st = g.w * .03; st > g.w * .006; st *= .55) for (let a = 0; a < 12; a++) {
      let bs = h.s, bq = null;
      const t = q.slice();
      if (a < 8) { for (const z of [-st, st]) { t[a] = q[a] + z; const s = dot(project(describe(im, t, d), model, e), h.i); if (s > bs) { bs = s; bq = t.slice(); } } }
      else for (const z of [-st, st]) { t.set(q); for (let m = 0; m < 4; m++) { if (a == 8) t[m * 2] += z; if (a == 9) t[m * 2 + 1] += z; if (a == 10) t[m * 2] += (m == 1 || m == 2 ? z : -z); if (a == 11) t[m * 2 + 1] += (m > 1 ? z : -z); } const s = dot(project(describe(im, t, d), model, e), h.i); if (s > bs) { bs = s; bq = t.slice(); } }
      if (bq) { q = bq; h.s = bs; }
    }
    h.q = q;
  }
  return c.sort((a, b) => b.s - a.s).slice(0, top);
}
function topk(a, k) { const ix = Array.from(a.keys()); ix.sort((x, y) => a[y] - a[x]); return ix.slice(0, k); }
