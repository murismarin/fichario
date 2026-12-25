// Pokédex: grava app/dex.json (os Pokémon) e o número do Pokémon em cada carta de app/catalog.json.
// Rode sempre depois de catalog.mjs. Usa a pasta dex/ para guardar o que baixa.
import fs from 'fs';
fs.mkdirSync('dex', { recursive: true });
const B = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/';
const csv = async f => { const p = `dex/${f}.csv`; if (!fs.existsSync(p)) { const r = await fetch(B + f + '.csv'); if (!r.ok) throw Error(f + ' ' + r.status); fs.writeFileSync(p, await r.text()); } return fs.readFileSync(p, 'utf8').trim().split('\n').slice(1).map(l => l.split(',')); };
if (!fs.existsSync('dex/tcg.json')) {
  const page = async p => { for (let k = 0; k < 5; k++) { try { const r = await fetch('https://api.tcgdex.net/v2/graphql', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query: `{cards(filters:{category:"Pokemon"},pagination:{page:${p},itemsPerPage:1000}){id name dexId}}` }), signal: AbortSignal.timeout(40000) }); const j = await r.json(); if (j.data?.cards) return j.data.cards; } catch { } } throw Error('página ' + p); };
  const all = []; for (let p = 1; ; p++) { const x = await page(p); if (!x.length) break; all.push(...x); } fs.writeFileSync('dex/tcg.json', JSON.stringify(all));
}
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/♀/g, ' f').replace(/♂/g, ' m').replace(/[^a-z0-9]+/g, ' ').trim();
const en = {}; for (const r of await csv('pokemon_species_names')) if (r[1] === '9') en[r[0]] = r[2];
const ids = Object.keys(en).map(Number).sort((a, b) => a - b), N = ids.length;
if (ids[N - 1] !== N) throw Error('faltam números');
const names = ids.map(i => [i, fold(en[i])]).sort((a, b) => b[1].length - a[1].length);
const guess = n => { let r = ` ${fold(n)} `; const o = []; for (const [i, x] of names) if (r.includes(` ${x} `)) { o.push(i); r = r.replace(` ${x} `, ' | '); } return o; };
const T = new Map(JSON.parse(fs.readFileSync('dex/tcg.json')).map(c => [c.id, c]));
const d = JSON.parse(fs.readFileSync('app/catalog.json')), pt = {}, seen = new Set(); let n = 0;
for (const c of d.cards) {
  const x = T.get(`${d.sets[c[0]].id}-${c[1]}`); let a;
  // O nome impresso vale mais que a ficha; sem nome conhecido (paradoxos em português), vale a ficha.
  if (x) { const g = guess(x.name); a = g.length ? g : x.dexId; }
  // Fora da lista: só cartas cujo nome começa pelo Pokémon (Elo Espiritual, Fóssil e itens ficam de fora).
  else if (!/spirit link|rotom fone/i.test(c[2])) { const g = guess(c[2]); if (g.length === 1 && fold(c[2]).startsWith(fold(en[g[0]]))) a = g; }
  c.length = Math.min(c.length, 6);
  if (!a?.length) continue;
  while (c.length < 6) c.push(0); c.push(a.length > 1 ? [...new Set(a)] : a[0]); n++; a.forEach(i => seen.add(i));
  if (a.length === 1 && c[4] !== 2 && !fold(c[2]).includes(fold(en[a[0]]))) pt[a[0]] ??= c[2].replace(/ (ex|V|VMAX|VSTAR|GX|de Galar)$/, '');
}
const sp = await csv('pokemon_species'), pk = (await csv('pokemon')).filter(r => +r[0] <= N), ty = {};
for (const r of await csv('pokemon_types')) if (+r[0] <= N) (ty[r[0]] ??= [])[r[2] - 1] = +r[1];
const S = Object.fromEntries(sp.map(r => [r[0], r])), K = Object.fromEntries(pk.map(r => [r[2], r]));
const APOSTROFO = { 83: 1, 865: 1 };
const mon = ids.map(i => { const nome = !APOSTROFO[i] && pt[i], o = [nome || en[i], ty[i].filter(Boolean), +K[i][3], +K[i][4], +S[i][3] || 0]; if (nome) o.push(en[i]); return o; });
if (seen.size < N * .98) throw Error('poucos Pokémon com carta: ' + seen.size);
fs.writeFileSync('app/dex.json', JSON.stringify(mon)); fs.writeFileSync('app/catalog.json', JSON.stringify(d));
console.log({ pokemon: N, comCarta: seen.size, cartasLigadas: n, emPortugues: mon.filter(m => m[5]).map(m => m[0]).join(', '), dex: fs.statSync('app/dex.json').size, catalogo: fs.statSync('app/catalog.json').size });
