import { loadModel, planes, recognize } from './match.js';
import { loadPacks, recognizePack } from './pack.js';
const get = async (u, k) => { const r = await fetch(u); if (!r.ok) throw Error(u); return r[k](); };
const ready = Promise.all([get('model.bin', 'arrayBuffer').then(loadModel), get('packs.bin', 'arrayBuffer').then(loadPacks), get('packs.json', 'json')]);
ready.then(() => postMessage({ ready: true }), () => postMessage({ fail: true }));
onmessage = async ({ data: { id, px, w, h, g, mode } }) => {
  try {
    const [cards, packs, ids] = await ready, im = planes(px, w, h, 4, g.w);
    if (mode === 'pack') postMessage({ id, hits: recognizePack(packs, im, g, 12), packs: ids });
    else postMessage({ id, hits: recognize(cards, im, g, 8).map(({ i, s }) => ({ i, s })) });
  } catch { postMessage({ id, hits: [] }); }
};
