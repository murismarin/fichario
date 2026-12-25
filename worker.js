import { loadModel, planes, recognize } from './match.js';
import { loadEnergy, refineEnergy } from './energy.js';
import { loadPacks, recognizePack } from './pack.js';
const get = async (u, k) => { const r = await fetch(u); if (!r.ok) throw Error(u); return r[k](); };
const ready = Promise.all([get('model.bin', 'arrayBuffer').then(loadModel), get('packs.bin', 'arrayBuffer').then(loadPacks), get('packs.json', 'json'), get('energy.bin', 'arrayBuffer').then(loadEnergy)]);
ready.then(() => postMessage({ ready: true }), () => postMessage({ fail: true }));
onmessage = async ({ data: { id, px, w, h, g, mode } }) => {
  try {
    const [cards, packs, ids, energy] = await ready, im = planes(px, w, h, 4, g.w);
    if (mode === 'pack') postMessage({ id, hits: recognizePack(packs, im, g, 12), packs: ids });
    else postMessage({ id, hits: refineEnergy(energy, recognize(cards, im, g, 8), px, w, h, g).map(({ i, s, gap }) => ({ i, s, gap })) });
  } catch { postMessage({ id, hits: [] }); }
};
