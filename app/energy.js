// Energias básicas são quase iguais entre si: confere só o símbolo do centro, ampliado.
import { DIM, planes, describe } from './match.js';
// Centro da carta, em fração [x0, y0, x1, y1].
const Z = [.24, .3, .76, .7];
export function zoomQuad(q) {
  const at = (u, v) => { const a = (1 - u) * (1 - v), b = u * (1 - v), c = u * v, d = (1 - u) * v; return [a * q[0] + b * q[2] + c * q[4] + d * q[6], a * q[1] + b * q[3] + c * q[5] + d * q[7]]; };
  return new Float32Array([...at(Z[0], Z[1]), ...at(Z[2], Z[1]), ...at(Z[2], Z[3]), ...at(Z[0], Z[3])]);
}
// Arquivo: por energia, Uint16 linha no modelo + Uint16 tipo + Int8[DIM]
export function loadEnergy(ab) {
  const S = DIM + 4, n = ab.byteLength / S, dv = new DataView(ab), i8 = new Int8Array(ab), D = new Float32Array(n * DIM), row = [], type = [], at = new Map();
  for (let r = 0; r < n; r++) { row.push(dv.getUint16(r * S, true)); type.push(dv.getUint16(r * S + 2, true)); at.set(row[r], r); let s = 0; for (let i = 0; i < DIM; i++) s += i8[r * S + 4 + i] ** 2; s = 1 / Math.sqrt(s); for (let i = 0; i < DIM; i++) D[r * DIM + i] = i8[r * S + 4 + i] * s; }
  return { n, D, row, type, at };
}
// Reordena os palpites quando o melhor é uma energia. gap = folga para outro tipo.
export function refineEnergy(E, hits, px, w, h, g) {
  if (!hits.length || !E.at.has(hits[0].i)) return hits;
  const im = planes(px, w, h, 4, g.w * .5), d = new Float32Array(DIM), best = new Float32Array(E.n).fill(-1);
  const near = hits.filter(x => E.at.has(x.i)).slice(0, 3), st = g.w * .025;
  for (const { q } of near) for (const s of [.92, 1, 1.08]) for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) {
    const z = zoomQuad(q), cx = (z[0] + z[2] + z[4] + z[6]) / 4, cy = (z[1] + z[3] + z[5] + z[7]) / 4;
    for (let k = 0; k < 4; k++) { z[k * 2] = cx + (z[k * 2] - cx) * s + dx * st; z[k * 2 + 1] = cy + (z[k * 2 + 1] - cy) * s + dy * st; }
    describe(im, z, d); let e = 0; for (let i = 0; i < DIM; i++) e += d[i] * d[i]; e = 1 / Math.sqrt(e);
    for (let r = 0; r < E.n; r++) { let t = 0; for (let i = 0, o = r * DIM; i < DIM; i++) t += d[i] * E.D[o + i]; t *= e; if (t > best[r]) best[r] = t; }
  }
  const T = new Map(); for (let r = 0; r < E.n; r++) if (best[r] > (T.get(E.type[r]) ?? -1)) T.set(E.type[r], best[r]);
  const ts = [...T].sort((a, b) => b[1] - a[1]), full = new Map(hits.map(x => [x.i, x.s])), low = Math.min(...hits.map(x => x.s));
  const o = []; for (let r = 0; r < E.n; r++) if (E.type[r] === ts[0][0]) o.push({ i: E.row[r], s: hits[0].s, z: .5 * best[r] + .5 * (full.get(E.row[r]) ?? low - .03), gap: ts[0][1] - ts[1][1], zs: ts[0][1] });
  return o.sort((a, b) => b.z - a.z).slice(0, 8);
}
