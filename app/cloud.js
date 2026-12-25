// Cópia automática na internet: uma coleção por código da família, no Realtime Database do Firebase.
// Cada carta vai sozinha, com a hora da mudança; em dois aparelhos, vale a mudança mais nova de cada carta.
const PROD = 'https://tirei-1eea4-default-rtdb.firebaseio.com'; // endereço do banco; vazio desliga a função
export const BASE = ['localhost', '127.0.0.1'].includes(location.hostname) ? new URLSearchParams(location.search).get('db') || '' : PROD;
const KEY = 'fichario.nuvem', ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
let st = { code: '', m: {}, dirty: {}, ok: 0 }, H = null, timer = 0, busy = null, again = false;
try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { } };
const enc = id => encodeURIComponent(id).replace(/\./g, '%2E'), dec = decodeURIComponent;
const url = c => `${BASE}/c/${c}.json`;
const call = async (u, o = {}) => { const r = await fetch(u, { ...o, cache: 'no-store', signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error('nuvem ' + r.status); return r.status === 204 ? null : r.json(); };
const CAP = { normal: 'n', foil: 'f', reverse: 'r' };
const pack = (o, m) => { const x = { m }; if (o) { x.a = o.at; for (const k in CAP) if (o.v[k]) x[CAP[k]] = o.v[k]; } return x; };
const unpack = x => { const v = {}; for (const k in CAP) { const n = Math.floor(x[CAP[k]]); if (n > 0) v[k] = Math.min(n, 9999); } return Object.keys(v).length ? { v, at: +x.a || +x.m } : null; };

export const code = () => st.code, pretty = (c = st.code) => c.match(/.{1,4}/g)?.join('-') || '';
// Letras fáceis de confundir (0/O, 1/I) nunca aparecem no código.
export const clean = t => t.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const valid = c => c.length === 16 && [...c].every(x => ABC.includes(x));
export const status = () => ({ ok: st.ok, wait: Object.keys(st.dirty).length });
// hooks: { get() → coleção, has(id), apply(mudanças), changed() }
export function init(h) {
  H = h; if (!BASE || !st.code) return;
  sync();
}
addEventListener('online', () => sync());
document.addEventListener('visibilitychange', () => { if (st.code && BASE) sync(); });
export function touch(ids) {
  if (!st.code) return;
  const t = Date.now(); for (const id of ids) { st.m[id] = Math.max(t, (st.m[id] || 0) + 1); st.dirty[id] = 1; }
  save(); clearTimeout(timer); timer = setTimeout(sync, 1200);
}
export function sync() {
  if (!st.code || !BASE || !H) return Promise.resolve(false);
  if (busy) { again = true; return busy; }
  return busy = run().then(() => true, () => false).then(ok => { busy = null; H.changed(ok); if (again) { again = false; return ok ? sync() : ok; } if (!ok && Object.keys(st.dirty).length) { clearTimeout(timer); timer = setTimeout(sync, 30000); } return ok; });
}
async function run() {
  const c = st.code;
  // Primeiro recebe, para nunca apagar o que outro aparelho guardou depois.
  merge(await call(url(c)), c);
  const sent = {}, body = {}, own = H.get();
  for (const id in st.dirty) { sent[id] = st.m[id]; body[enc(id)] = pack(own[id], st.m[id]); }
  if (Object.keys(sent).length) await call(url(c) + '?print=silent', { method: 'PATCH', body: JSON.stringify(body) });
  if (c !== st.code) return;
  for (const id in sent) if (st.m[id] === sent[id]) delete st.dirty[id];
  st.ok = Date.now(); save();
}
function merge(d, c) {
  if (c !== st.code || !d) return;
  const ch = {};
  for (const k in d) { const id = dec(k), x = d[k]; if (!H.has(id) || !(x?.m > (st.m[id] || 0))) continue; ch[id] = unpack(x); st.m[id] = x.m; delete st.dirty[id]; }
  if (Object.keys(ch).length && H.apply(ch) === false) throw Error('sem espaço');
  save();
}
export async function start() {
  const b = crypto.getRandomValues(new Uint8Array(16)), c = [...b].map(x => ABC[x & 31]).join('');
  st = { code: c, m: {}, dirty: {}, ok: 0 }; touch(Object.keys(H.get())); clearTimeout(timer);
  if (await sync()) return true;
  off(); return false;
}
// Entra numa coleção que já existe; as cartas deste aparelho se somam às de lá.
export async function join(c) {
  const d = await call(url(c)); if (!d) return false;
  const own = H.get(); st = { code: c, m: {}, dirty: {}, ok: 0 };
  const there = new Set(Object.keys(d).filter(k => unpack(d[k])).map(dec));
  // Carta apagada por lá não apaga a que já existe aqui: ela volta a contar.
  for (const k in d) if (!there.has(dec(k)) && own[dec(k)]) st.m[dec(k)] = +d[k]?.m || 0;
  merge(d, c);
  touch(Object.keys(own).filter(id => !there.has(id))); clearTimeout(timer);
  await sync(); return true;
}
export function off() { clearTimeout(timer); st = { code: '', m: {}, dirty: {}, ok: 0 }; save(); }
