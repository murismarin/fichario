// Reconhecimento da embalagem fechada. São poucas referências, então a busca é
// exaustiva, ignorando as partes que não aparecem na foto de referência.
import { GW, GH, DIM, describe, findQuads, quad } from './match.js';
const N = GW * GH;
// O logo Pokémon (topo) é igual em todas e o nome (embaixo) muda com o idioma: pesam menos.
const ROW = Float32Array.from({ length: GH }, (_, y) => y < 5 ? .3 : y < 15 ? 1 : .35);

// Arquivo por referência: Int8[DIM] descrição + Uint8[N] células visíveis.
export function loadPacks(ab) {
  const S = DIM + N, n = ab.byteLength / S, W = new Float32Array(n * DIM), A = new Float32Array(n * DIM), inv = new Float32Array(n);
  const i8 = new Int8Array(ab), u8 = new Uint8Array(ab);
  for (let r = 0; r < n; r++) {
    let s = 0;
    for (let i = 0; i < DIM; i++) { const c = i % N, w = u8[r * S + DIM + c] ? ROW[c / GW | 0] : 0, v = i8[r * S + i]; W[r * DIM + i] = w; A[r * DIM + i] = v * w; s += w * v * v; }
    inv[r] = s ? 1 / Math.sqrt(s) : 0;
  }
  return { n, W, A, inv };
}
function score(m, e, r) {
  const { W, A } = m; let t = 0, q = 0;
  for (let i = 0, o = r * DIM; i < DIM; i++, o++) { const v = e[i]; t += A[o] * v; q += W[o] * v * v; }
  return q ? t * m.inv[r] / Math.sqrt(q) : 0;
}
export function recognizePack(m, im, g, top = 5) {
  const Q = findQuads(im, g, 50, .546, .24);
  for (const s of [.86, .94, 1.02, 1.1]) for (const a of [1, 1.09]) for (const r of [-.05, 0, .05]) for (const x of [-.06, 0, .06]) for (const y of [-.05, 0, .05]) Q.push(quad(g.x + g.w * (.5 + x), g.y + g.h * (.5 + y), g.w * s * a, g.h * s, r));
  const best = new Float32Array(m.n).fill(-1), who = new Int16Array(m.n), d = new Float32Array(DIM);
  for (let j = 0; j < Q.length; j++) { describe(im, Q[j], d); for (let r = 0; r < m.n; r++) { const s = score(m, d, r); if (s > best[r]) { best[r] = s; who[r] = j; } } }
  const c = Array.from(best, (s, i) => ({ i, s, q: Q[who[i]] })).sort((a, b) => b.s - a.s).slice(0, 14);
  for (const h of c) {
    let q = h.q.slice();
    for (let st = g.w * .05; st > g.w * .008; st *= .55) for (let a = 0; a < 12; a++) {
      let bs = h.s, bq = null;
      for (const z of [-st, st]) {
        const t = q.slice();
        if (a < 8) t[a] += z; else for (let k = 0; k < 4; k++) { if (a == 8) t[k * 2] += z; if (a == 9) t[k * 2 + 1] += z; if (a == 10) t[k * 2] += k == 1 || k == 2 ? z : -z; if (a == 11) t[k * 2 + 1] += k > 1 ? z : -z; }
        const s = score(m, describe(im, t, d), h.i); if (s > bs) { bs = s; bq = t; }
      }
      if (bq) { q = bq; h.s = bs; }
    }
  }
  return c.sort((a, b) => b.s - a.s).slice(0, top).map(({ i, s }) => ({ i, s }));
}
