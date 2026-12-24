// Blisters avulsos tambem entram como referencia (outra moldura, as vezes outra arte). Rodar depois de packfix.mjs
import fs from 'fs';
const ok = JSON.parse(fs.readFileSync('packs/refs.json')).filter(r => r.k !== 'sleeve');
const g2s = Object.fromEntries(ok.map(r => [r.g, r.set]));
const sl = JSON.parse(fs.readFileSync('packs/ok.json')).filter(p => /sleeved booster pack$/i.test(p.n) && g2s[p.g] && p.w / p.h < .62 && p.w > 300);
for (const p of sl) ok.push({ g: p.g, d: p.d, f: p.id + '.jpg', b: [0, 0, p.w, p.h], hid: [], k: 'sleeve', set: g2s[p.g] });
fs.writeFileSync('packs/refs.json', JSON.stringify(ok));
fs.writeFileSync('app/packs.json', JSON.stringify(ok.map(r => r.set)));
console.log('total', ok.length);
