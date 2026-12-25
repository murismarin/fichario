const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const plural = (n, a, b) => `${n.toLocaleString('pt-BR')} ${n === 1 ? a : b}`;
const I = {
  album: '<path d="M5 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5zM5 3v18M9 8h6M9 12h6"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><rect x="8.5" y="7.5" width="7" height="9" rx="1"/>',
  pack: '<path d="M6 3h12v18H6zM6 7h12M6 17h12M12 9.5l.9 1.7 1.9.3-1.4 1.3.3 1.9-1.7-.9-1.7.9.3-1.9-1.4-1.3 1.9-.3z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', find: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3 2 4-4 5 5"/>',
  share: '<path d="M12 15V4M8 7.5L12 3.5l4 4M6 11H5v9h14v-9h-1"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

// ---------- Raridade ----------
const TIER = ['Raridade não informada', 'Fácil de achar', 'Bem comum', 'Rara', 'Muito rara', 'Super-rara', 'Tesouro'];
const TIP = ['O catálogo ainda não tem a raridade desta carta. Olhe o símbolo no canto de baixo dela.',
  'Vem em quase todo pacote. Ótima para completar o álbum e trocar.',
  'Aparece bastante nos pacotes. Um degrau acima das comuns.',
  'Tem a estrela no cantinho. Boa surpresa para o pacote!',
  'Difícil de tirar. Guarde num plástico protetor.',
  'Pouquíssimos pacotes têm uma dessas. Guarde com muito cuidado!',
  'Uma das mais difíceis da coleção inteira. Que sorte!'];
const mark = t => `<svg viewBox="0 0 24 24" aria-hidden="true">${t < 2 ? '<circle cx="12" cy="12" r="8"/>' : t === 2 ? '<path d="M12 2l9 10-9 10-9-10z"/>' : '<path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6l-6.4 3.7 1.6-7.1L1.800 9.400 9 8.600z"/>'}</svg>`;
const rar = c => `<span class="rar t${c.t}">${mark(c.t)}${esc(c.r)}</span>`;

// ---------- Catálogo ----------
let SETS = [], CARDS = [], BY = new Map();
const img = (c, q = 'low') => c.tp ? `https://tcgplayer-cdn.tcgplayer.com/product/${c.tp}_${q === 'low' ? 200 : 400}w.jpg` : c.g ? `https://assets.tcgdex.net/${c.g}/${c.s.se}/${c.s.id}/${encodeURIComponent(c.l)}/${q}.webp` : '';
const pic = (c, q) => c.g ? `<img src="${img(c, q)}" alt="${esc(c.n)}" loading="lazy" decoding="async"${c.tp ? ' class="tp"' : ' crossorigin="anonymous"'}>` : `<span class="ph">${esc(c.n)}<br>${esc(c.l)}</span>`;
const code = c => c.s.of ? `${c.l}/${String(c.s.of).padStart(3, '0')}` : c.l;
async function loadCatalog() {
  const r = await fetch('catalog.json'); if (!r.ok) throw Error('catálogo');
  const d = await r.json();
  SETS = d.sets.map(s => ({ ...s, cards: [] }));
  CARDS = d.cards.map(([s, l, n, ri, g, tp], i) => { const c = { i, s: SETS[s], l, n, r: d.rar[ri][0], t: d.rar[ri][1], g: ['', 'pt', 'en', 'pt'][g], tp }; c.id = `${c.s.id}-${l}`; c.s.cards.push(c); BY.set(c.id, c); return c; });
  for (const s of SETS) { s.cards.sort((a, b) => a.l.localeCompare(b.l, 'en', { numeric: true })); s.pack = s.se !== 'tk' && !/^(sve|mee)$/.test(s.id) && s.cards.filter(c => c.r === 'Comum').length > 15; }
}

// ---------- Coleção (fica só neste aparelho) ----------
const KEY = 'fichario.v1', VAR = { normal: 'Normal', foil: 'Brilhante', reverse: 'Reversa' };
let own = {};
try { own = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }
const qty = c => { const o = own[c.id]; return o ? Object.values(o.v).reduce((a, b) => a + b, 0) : 0; };
function setQty(c, v, n) {
  const before = JSON.stringify(own), o = own[c.id] ||= { v: {}, at: Date.now() };
  if (n > 0) o.v[v] = n; else delete o.v[v];
  if (!Object.keys(o.v).length) delete own[c.id];
  try { localStorage.setItem(KEY, JSON.stringify(own)); } catch { own = JSON.parse(before); toast('Sem espaço para salvar neste aparelho.'); return false; }
  navigator.storage?.persist?.(); return true;
}
const mine = () => Object.keys(own).map(k => BY.get(k)).filter(Boolean);

// ---------- Preços (referência internacional) ----------
const PK = 'fichario.precos';
let PR = {}; try { PR = JSON.parse(localStorage.getItem(PK)) || {}; } catch { }
const DAY = 864e5, wait = new Map(); let rateP;
const rate = () => rateP ||= (PR._r?.at > Date.now() - DAY ? Promise.resolve(PR._r) : fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(9000) }).then(r => r.json()).then(j => PR._r = { usd: j.rates.BRL, eur: j.rates.BRL / j.rates.EUR, at: Date.now() })).catch(() => { rateP = null; return PR._r || null; });
function price(c) {
  const p = PR[c.id]; if (p && p.at > Date.now() - 3 * DAY) return Promise.resolve(p);
  if (!wait.has(c.id)) wait.set(c.id, (async () => {
    try {
      const ask = l => fetch(`https://api.tcgdex.net/v2/${l}/cards/${encodeURIComponent(c.id)}`, { signal: AbortSignal.timeout(9000) });
      const [r, fx] = await Promise.all([ask(c.g || 'pt').then(r => r.status === 404 && c.g !== 'en' ? ask('en') : r), rate()]);
      if (!r.ok || !fx) return p || null;
      const j = await r.json(), t = j.pricing?.tcgplayer || {}, m = j.pricing?.cardmarket || {}, u = k => t[k]?.marketPrice ? t[k].marketPrice * fx.usd : 0;
      const e = m.trend ? m.trend * fx.eur : 0, eh = m['trend-holo'] ? m['trend-holo'] * fx.eur : 0, V = j.variants || {};
      const o = { at: Date.now(), normal: u('normal') || (V.normal ? e : 0), foil: u('holofoil') || u('unlimited-holofoil') || (V.holo ? e : 0), reverse: u('reverse-holofoil') || (V.reverse ? eh : 0), has: ['normal', 'holo', 'reverse'].filter(k => V[k]).map(k => k === 'holo' ? 'foil' : k) };
      PR[c.id] = o; clearTimeout(price.t); price.t = setTimeout(() => { try { localStorage.setItem(PK, JSON.stringify(PR)); } catch { } }, 400);
      return o;
    } catch { return p || null; } finally { wait.delete(c.id); }
  })());
  return wait.get(c.id);
}
const base = p => p ? (p.normal || p.foil || p.reverse || 0) : 0;
const brl = v => v ? 'R$\u00a0' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';
async function each(a, n, f) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < a.length) await f(a[i++]); })); }

// ---------- Azulejos ----------
// Um só módulo, o "!" do nome, em quatro giros. Cada coleção tem par de cores e giros próprios.
const C = { rosa: '#ff8cc6', manga: '#ffc02e', verde: '#2dbd76', ceu: '#5cbef5', tomate: '#e63c17', tinta: '#10322b', papel: '#fff' };
const PAIR = ['rosa tomate', 'verde manga', 'ceu tinta', 'manga rosa', 'verde tinta', 'rosa manga', 'ceu papel', 'manga tomate', 'verde rosa', 'ceu manga', 'rosa tinta', 'manga verde'].map(x => x.split(' '));
const MIX = [['tomate', 'manga'], ['rosa', 'tomate'], ['verde', 'manga'], ['ceu', 'tinta'], ['manga', 'tomate'], ['tinta', 'rosa'], ['verde', 'tinta'], ['ceu', 'papel']];
// Na fileira do topo a tinta é da marca e dos botões: nenhum azulejo usa essa cor de fundo.
const ROW = MIX.filter(p => p[0] !== 'tinta');
const LV = { 0: [['#c9dcd2', '#b4cdc0']], 1: [['#c9dcd2', '#b4cdc0']], 2: [['verde', '#1fa362']], 3: [['ceu', 'papel']], 4: [['manga', 'tomate'], ['manga', 'papel']], 5: [['rosa', 'tomate'], ['rosa', 'manga'], ['tomate', 'rosa']], 6: MIX };
const EX = '<path d="M5 0H19L16 13.500Q15.700 15 14.200 15H9.800Q8.300 15 8 13.500Z"/><circle cx="12" cy="19.700" r="3.300"/>';
const rng = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
function az(seed, cols, rows, pairs, fit = 'xMidYMid slice') {
  const r = rng(seed); let h = '', last;
  for (let i = 0; i < cols * rows; i++) {
    let p = pairs[r() * pairs.length | 0]; if (p === last && pairs.length > 2) p = pairs[(pairs.indexOf(p) + 1) % pairs.length]; last = p;
    const [a, b] = p.map(k => C[k] || k), g = (r() * 4 | 0) * 90;
    h += `<svg x="${i % cols * 24}" y="${(i / cols | 0) * 24}" width="24" height="24" viewBox="0 0 24 24"><path fill="${a}" shape-rendering="crispEdges" d="M0 0h24.300v24.300H0z"/><g fill="${b}" transform="rotate(${g} 12 12)" style="--g:${g}deg;--i:${i % cols + (i / cols | 0)}"><path fill="none" d="M0 0h24v24H0z"/>${EX}</g></svg>`;
  }
  return `<svg class="az" viewBox="0 0 ${cols * 24} ${rows * 24}" preserveAspectRatio="${fit}" aria-hidden="true">${h}</svg>`;
}
const duo = s => { const p = PAIR[(SETS.length - SETS.indexOf(s)) % PAIR.length]; return [p, p, [p[1], p[0]]]; };
const field = s => 'f-' + duo(s)[0][0];
const wall = (seed, pairs, l, r = '') => `<div class="wall">${l}${az(seed, 18, 1, pairs, 'xMinYMid slice')}${r}</div>`;
const BRAND = '<span class="mark">Tirei!</span>';

// ---------- Navegação ----------
let tab = 'album', open = null, scroll = {}, q = { album: '', pack: '' }, sort = 'new', setTab = 'stars';
const view = $('#view'), sheet = $('#sheet');
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); }
function tabs() {
  $('#tabs').innerHTML = [['album', 'Coleção'], ['scan', 'Escanear'], ['pack', 'Pacotes']].map(([k, n]) => `<button data-tab="${k}" class="${k === 'scan' ? 'scan' : k === 'pack' ? 'f-verde' : 'f-rosa'}" ${k === tab ? 'aria-current="page"' : ''}>${ic(k)}${n}</button>`).join('');
}
function render() {
  view.className = open ? field(open) : tab === 'pack' ? 'f-verde' : 'f-rosa';
  tabs();
  if (open) setView(open); else tab === 'pack' ? packs() : album();
}
let byPhoto = false;
function go(t, s = null) { byPhoto = false; scroll[tab + (open?.id || '')] = scrollY; tab = t; open = s; if (s) setTab = t === 'pack' ? 'stars' : 'album'; render(); scrollTo(0, s ? 0 : scroll[t] || 0); view.focus({ preventScroll: true }); }

// Capa: logotipo sobre a cor da coleção; sem logotipo, a foto do pacote; depois, a sigla impressa na carta; sem os dois, o azulejo.
const cover = s => `<span class="cover ${field(s)}">${s.logo ? `<img class="art" data-set-id="${esc(s.id)}" src="${s.logo}" alt="" loading="lazy" decoding="async" crossorigin="anonymous">` : s.ph ? `<img class="art foto" data-set-id="${esc(s.id)}" src="https://tcgplayer-cdn.tcgplayer.com/product/${s.ph}_400w.jpg" alt="" loading="lazy" decoding="async">` : plain(s)}</span>`;
const plain = s => s.ab ? `<span class="ab">${esc(s.ab)}</span>` : az(s.id, 3, 2, duo(s));
const pocket = c => { const n = qty(c); return `<button class="pocket ${n ? '' : 'miss'}" data-card="${esc(c.id)}" aria-label="${esc(c.n)}, ${n ? plural(n, 'cópia', 'cópias') : 'falta'}">${pic(c)}${n ? (n > 1 ? `<span class="qty num">${n}</span>` : '') : `<span class="no num">${esc(c.l)}</span>`}</button>`; };
const leaves = a => { let h = ''; for (let i = 0; i < a.length; i += 9) h += `<div class="leaf">${a.slice(i, i + 9).map(pocket).join('')}</div>`; return h; };
const searchBox = (k, ph) => `<label class="search">${ic('find')}<input type="search" data-q="${k}" value="${esc(q[k])}" placeholder="${ph}" aria-label="${ph}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label>`;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iPhone|iPad/.test(navigator.userAgent);

function album() {
  const m = mine(), tot = m.reduce((a, c) => a + qty(c), 0);
  view.innerHTML = `<header class="top">${wall('mural', ROW, BRAND, `<button data-act="settings" aria-label="Ajustes e cópia de segurança">${ic('gear')}</button>`)}<div class="hd"><h1>Minha coleção</h1><p>${tot ? `${plural(tot, 'carta', 'cartas')}, ${plural(m.length, 'diferente', 'diferentes')}<span id="worth"></span>` : 'Abra um pacote e mostre a primeira carta.'}</p>${searchBox('album', 'Buscar carta pelo nome')}</div></header><div class="body" id="out"></div>`;
  albumBody(); if (tot) worth(m);
}
function albumBody() {
  const out = $('#out'), m = mine(), f = fold(q.album);
  if (f) {
    const all = CARDS.filter(c => f.split(' ').every(w => c.k ? c.k.includes(w) : (c.k = fold(`${c.n} ${c.l} ${c.s.n}`)).includes(w))).sort((a, b) => !!qty(b) - !!qty(a) || b.s.d.localeCompare(a.s.d)), a = all.slice(0, 60);
    out.innerHTML = a.length ? `<p class="hint">${all.length > 60 ? `Mostrando 60 de ${all.length.toLocaleString('pt-BR')}. Escreva também o nome da coleção para filtrar.` : plural(all.length, 'carta encontrada', 'cartas encontradas')}</p>${leaves(a)}` : `<div class="empty"><h2>Nenhuma carta com esse nome</h2><p>Confira a escrita ou tente só o começo do nome.</p></div>`;
    return;
  }
  const inst = isIOS && !standalone ? `<div class="note"><b>Instale antes de guardar cartas</b>No Safari, toque em Compartilhar ${ic('share')} e depois em “Adicionar à Tela de Início”. A coleção do app instalado é separada da do Safari.</div>` : '';
  if (!m.length) {
    const fan = SETS.filter(s => s.pack && s.logo).slice(0, 3).map(s => [...s.cards].filter(c => c.g).sort((a, b) => b.t - a.t)[0]).filter(Boolean);
    out.innerHTML = `${inst}<div class="empty"><div class="fan">${az('comeco', 8, 5, MIX)}${fan.map(c => pic(c)).join('')}</div><h2>Vamos começar?</h2><p>Aponte a câmera para uma carta. O app descobre qual é e diz se ela é rara.</p><button class="btn" data-tab="scan">${ic('scan')}Escanear primeira carta</button></div>`;
    return;
  }
  const by = new Map(); m.forEach(c => by.set(c.s, (by.get(c.s) || 0) + 1));
  const S = { new: (a, b) => own[b.id].at - own[a.id].at, rare: (a, b) => b.t - a.t || own[b.id].at - own[a.id].at, val: (a, b) => base(PR[b.id]) - base(PR[a.id]) };
  out.innerHTML = `${inst}<h2 style="margin-top:0">Álbuns</h2><div class="list">${[...by].sort((a, b) => b[1] - a[1]).map(([s, n]) => `<button class="item" data-set="${esc(s.id)}">${cover(s)}<span class="tx"><b>${esc(s.n)}</b><small class="num">${n} de ${s.cards.length}</small><span class="bar"><i style="width:${Math.max(2, n / s.cards.length * 100)}%"></i></span></span></button>`).join('')}</div>
  <h2>Todas as cartas</h2><div class="chips" style="margin-bottom:12px">${[['new', 'Mais novas'], ['rare', 'Mais raras'], ['val', 'Maior valor']].map(([k, n]) => `<button data-sort="${k}" aria-pressed="${sort === k}">${n}</button>`).join('')}</div>${leaves(m.sort(S[sort]))}`;
}
async function worth(m) {
  await each(m, 6, price);
  const e = $('#worth'); if (!e) return;
  let s = 0; for (const c of m) for (const [v, n] of Object.entries(own[c.id]?.v || {})) s += (PR[c.id]?.[v] || base(PR[c.id])) * n;
  if (s) e.textContent = `. Valem cerca de ${brl(s)}`;
}

function packs() {
  view.innerHTML = `<header class="top">${wall('pacotes', ROW, BRAND)}<div class="hd"><h1>O que vem no pacote?</h1><p>Mostre o pacote fechado para a câmera ou procure pelo nome.</p><button class="btn wide" style="margin-top:16px" data-tab="scan" data-scan="pack">${ic('scan')}Escanear pacote</button>${searchBox('pack', 'Nome da coleção')}</div></header><div class="body" id="out"></div>`;
  packBody();
}
function packBody() {
  const f = fold(q.pack), ws = f.split(' ').filter(w => w.length > 2);
  let L = SETS.filter(s => s.pack);
  // Aceita palavras a mais e o nome em inglês.
  if (f) L = L.map(s => { const k = fold(`${s.n} ${s.en || ''} ${s.ab || ''}`), kw = k.split(' '); return [k.includes(f) ? 9 : ws.filter(w => kw.some(x => x.startsWith(w))).length / Math.max(1, Math.min(ws.length, 3)), s]; }).filter(x => x[0] >= .5).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  let y = '';
  $('#out').innerHTML = (L.length ? L.map(s => { const g = f ? '' : s.sn, h = g !== y ? `${y ? '</div>' : ''}${g ? `<h2>${esc(g)}</h2>` : ''}<div class="list">` : (y === '' && s === L[0] ? '<div class="list">' : ''); y = g; return `${h}<button class="item" data-set="${esc(s.id)}">${cover(s)}<span class="tx"><b>${esc(s.n)}</b><small>${s.ab ? esc(s.ab) + ', ' : ''}${plural(s.cards.length, 'carta', 'cartas')}, ${s.d.slice(0, 4)}</small></span></button>`; }).join('') + '</div>' : `<div class="empty"><h2>Não achei essa coleção</h2><p>Tente só uma palavra do nome. Se o pacote já estiver aberto, escaneie uma carta: o app descobre a coleção.</p><button class="btn" data-tab="scan">${ic('scan')}Escanear uma carta</button></div>`);
}

function setView(s) {
  const got = s.cards.filter(qty).length;
  view.innerHTML = `<header class="top">${wall(s.id, duo(s), `<button data-act="back" aria-label="Voltar">${ic('back')}</button>`)}<div class="hd">${s.logo ? `<img class="logo" src="${s.logo}" alt="" crossorigin="anonymous">` : ''}<h1>${esc(s.n)}</h1><p class="num">Você tem ${got} de ${plural(s.cards.length, 'carta', 'cartas')}</p></div><div class="seg"><button data-seg="stars" aria-pressed="${setTab === 'stars'}">Mais legais</button><button data-seg="album" aria-pressed="${setTab === 'album'}">Álbum</button></div></header>
  <div class="body">${byPhoto ? '<p class="hint" style="margin-top:0">Reconhecido pela foto. Não é este? <button class="link" data-tab="scan" data-scan="pack">Escanear de novo</button></p>' : ''}<div id="out"></div></div>`;
  setBody(s);
}
function setBody(s) {
  const out = $('#out'); view.classList.toggle('alb', setTab === 'album' && !byPhoto);
  if (setTab === 'album') { out.innerHTML = leaves(s.cards); return; }
  const top = [...s.cards].sort((a, b) => b.t - a.t).filter((c, i) => c.t >= 4 && i < 30), cnt = new Map();
  for (const c of s.cards) { const k = c.r; cnt.has(k) ? cnt.get(k).n++ : cnt.set(k, { n: 1, c }); }
  const strip = a => a.map(c => `<button data-card="${esc(c.id)}">${pic(c)}<b>${esc(c.n)}</b>${rar(c)}${PR[c.id] ? `<div class="num">${brl(base(PR[c.id]))}</div>` : ''}${qty(c) ? '<div class="got">Você já tem</div>' : ''}</button>`).join('');
  const vals = () => [...top].sort((a, b) => base(PR[b.id]) - base(PR[a.id])).slice(0, 12);
  out.innerHTML = `${top.length ? `<h2 style="margin-top:0">As mais desejadas</h2><div class="stars" id="stars">${strip(top.slice(0, 12))}</div>` : ''}
  <h2>Quantas existem de cada tipo</h2><div class="list">${[...cnt.values()].sort((a, b) => b.c.t - a.c.t || a.n - b.n).map(({ n, c }) => `<div class="item t${c.t}" style="min-height:0"><span class="count num" role="img" aria-label="${plural(n, 'carta', 'cartas')}">${n}</span><span class="tx">${rar(c)}<small>${TIER[c.t]}</small></span></div>`).join('')}</div>
  <p class="hint">Cada pacote é uma surpresa: a maioria das cartas é comum ou incomum, e quanto maior a raridade, mais pacotes costuma levar para aparecer. O preço é uma referência do mercado internacional convertida para reais.</p>`;
  each(top, 6, price).then(() => { const e = $('#stars'); if (e && open === s && setTab === 'stars' && top.some(c => PR[c.id]) && !e.scrollLeft) e.innerHTML = strip(vals()); });
}

// ---------- Ficha da carta ----------
let cur = null;
function showCard(c, { alts = [], scan = false } = {}) {
  cur = { c, alts, scan, v: null, celebrate: scan };
  paintCard(); if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
  price(c).then(p => { if (cur?.c === c) { cur.celebrate = false; paintCard(p, true); } });
}
function paintCard(p = PR[cur.c.id], done = !!PR[cur.c.id]) {
  const { c, alts, scan } = cur, has = p?.has?.length ? p.has : ['normal', 'foil', 'reverse'], o = own[c.id]?.v || {};
  const vs = [...new Set([...has, ...Object.keys(o)])];
  if (!cur.v || !vs.includes(cur.v)) cur.v = Object.keys(o)[0] || vs[0];
  const n = o[cur.v] || 0, y = sheet.scrollTop, pr = p?.[cur.v] || 0;
  const h = `<div class="sh"><button class="close" data-act="close" aria-label="Fechar">${ic('x')}</button>
  <div class="stage t${c.t} ${cur.celebrate ? 'turn' : ''}">${az(c.id, 8, 7, LV[c.t])}<div class="card">${pic(c, 'high')}</div></div>
  <h1>${esc(c.n)}</h1><p class="num" style="color:var(--ink2);margin:4px 0 12px">${esc(c.s.n)}, nº ${esc(code(c))}</p>
  <div class="t${c.t}">${rar(c)}<div class="level"><strong>${TIER[c.t]}</strong>${c.t ? `<span role="img" aria-label="Raridade ${c.t} de 6">${[1, 2, 3, 4, 5, 6].map(i => `<svg viewBox="4 0 16 24" preserveAspectRatio="none" class="${i <= c.t ? 'on' : ''}">${EX}</svg>`).join('')}</span>` : ''}</div></div>
  <p>${TIP[c.t]}</p>
  ${alts.length ? `<h2>Não é essa? Compare o número</h2><div class="alts">${alts.map(a => `<button data-alt="${esc(a.id)}">${pic(a)}${esc(a.s.n)}<br><span class="num">${esc(code(a))}</span></button>`).join('')}</div>` : ''}
  <h2>Versão</h2><div class="chips">${vs.map(v => `<button data-var="${v}" aria-pressed="${v === cur.v}">${VAR[v]}</button>`).join('')}</div>
  ${vs.includes('reverse') ? '<p class="hint">Reversa: o brilho fica fora do desenho, no resto da carta.</p>' : ''}
  <dl class="facts"><dt>Valor de referência</dt><dd class="num">${pr ? '<small>cerca de</small> ' + brl(pr) : done ? 'sem preço agora' : 'buscando…'}</dd></dl>
  ${n ? `<div class="step"><button data-step="-1" aria-label="Tirar uma">${ic('minus')}</button><output class="num" aria-label="Quantidade">${n}</output><button data-step="1" aria-label="Adicionar uma">${ic('plus')}</button><span>na sua coleção</span></div>` : ''}
  <div class="acts">${n ? '' : `<button class="btn wide" data-step="1">${ic('plus')}Guardar na coleção</button>`}${scan ? `<button class="btn wide ${n ? '' : 'soft'}" data-act="close">${ic('scan')}Escanear outra</button>` : ''}
  ${open === c.s ? '' : `<button class="btn wide soft" data-act="toset">${ic('pack')}O que mais vem nessa coleção</button>`}</div></div>`;
  // Mantém a imagem no lugar para não piscar quando o preço chega.
  const old = $('.stage', sheet), same = old?.dataset.id === c.id;
  sheet.innerHTML = h; const nw = $('.stage', sheet); nw.dataset.id = c.id; if (same) nw.replaceWith(old); sheet.scrollTop = y;
}
sheet.addEventListener('close', () => { const w = cur; cur = null; if (cam) resume(); else if (w) refresh(); });
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
function refresh() { const y = scrollY; render(); scrollTo(0, y); }

function settings() {
  cur = null;
  sheet.innerHTML = `<div class="sh"><button class="close" data-act="close" aria-label="Fechar">${ic('x')}</button><h1>Ajustes</h1>
  <h2>Cópia de segurança</h2><p>A coleção fica só neste aparelho. Salve uma cópia de vez em quando em Arquivos ou no iCloud Drive.</p>
  <div class="acts"><button class="btn wide" data-act="export">${ic('share')}Salvar cópia</button><button class="btn wide soft" data-act="import">Restaurar uma cópia</button><button class="btn wide danger" data-act="wipe">Apagar toda a coleção</button></div>
  <h2>Sobre</h2><p>${plural(CARDS.length, 'carta', 'cartas')} no catálogo. As fotos da câmera são analisadas no aparelho e não são enviadas a ninguém. Dados, imagens e preços vêm do TCGdex; algumas imagens de energias e promocionais vêm do TCGplayer.</p>
  <p class="hint">App de uso familiar, sem vínculo com Nintendo, Creatures, GAME FREAK ou The Pokémon Company.</p></div>`;
  sheet.showModal();
}
async function exportar() {
  const f = new File([JSON.stringify({ app: 'fichario', v: 1, own }, null, 1)], `tirei-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function pickFile(accept, cb) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => i.files[0] && cb(i.files[0]); i.click(); }
async function restaurar(f) {
  try {
    const d = JSON.parse(await f.text()); if (d.app !== 'fichario' || typeof d.own !== 'object') throw 0;
    const ok = {}; for (const [k, o] of Object.entries(d.own)) if (BY.has(k)) { const v = {}; for (const x of Object.keys(VAR)) { const n = Math.floor(o.v?.[x]); if (n > 0) v[x] = Math.min(n, 9999); } if (Object.keys(v).length) ok[k] = { v, at: +o.at || Date.now() }; }
    if (mine().length && !confirm(`Trocar a coleção atual (${plural(mine().length, 'carta diferente', 'cartas diferentes')}) pela cópia (${Object.keys(ok).length})?`)) return;
    localStorage.setItem(KEY, JSON.stringify(ok)); own = ok; sheet.close(); refresh(); toast('Coleção restaurada.');
  } catch { toast('Esse arquivo não é uma cópia do Tirei!'); }
}

// ---------- Scanner ----------
const FW = 180, FH = 240, GS = { card: { x: 25, y: 29, w: 130, h: 182 }, pack: { x: 38, y: 25, w: 104, h: 190 } };
let cam = null, worker = null, seq = 0; const jobs = new Map();
function getWorker() {
  if (worker) return worker;
  worker = new Worker('worker.js', { type: 'module' });
  worker.onmessage = ({ data }) => { if (data.fail) { worker.terminate(); worker = null; jobs.forEach(f => f(null)); jobs.clear(); return; } if (data.id) { jobs.get(data.id)?.(data.packs ? packHits(data.hits, data.packs) : data.hits); jobs.delete(data.id); } };
  worker.onerror = () => { jobs.forEach(f => f(null)); jobs.clear(); };
  return worker;
}
const ask = (d, mode) => new Promise(r => { const id = ++seq; jobs.set(id, r); getWorker().postMessage({ id, px: d.data, w: FW, h: FH, g: GS[mode], mode }, [d.data.buffer]); });
const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingQuality = 'high';
// Reduz em etapas: uma redução direta de 1080p perde detalhe e gera serrilhado.
const c2 = document.createElement('canvas'); c2.width = FW * 3; c2.height = FH * 3; const x2 = c2.getContext('2d'); x2.imageSmoothingQuality = 'high';
function grab(src, sx, sy, sw, sh) { x2.fillStyle = '#777'; x2.fillRect(0, 0, c2.width, c2.height); x2.drawImage(src, sx, sy, sw, sh, 0, 0, c2.width, c2.height); cx.drawImage(c2, 0, 0, FW, FH); return cx.getImageData(0, 0, FW, FH); }
// "Energia de Fogo" e "Energia de Fogo Básica" são a mesma carta em impressões diferentes.
const same = c => c.n.replace(/^(Energia .+) Básica$/, '$1');
const other = h => h.find(x => same(CARDS[x.i]) !== same(CARDS[h[0].i]))?.s ?? 0;
// Nas energias básicas vale a folga do símbolo (gap), calculada em energy.js.
const sure = h => h?.length && h[0].s >= .82 && (h[0].gap ?? h[0].s - other(h)) >= .05;
// Várias artes por coleção: fica a melhor nota de cada uma.
function packHits(h, ids) { const m = new Map(); for (const x of h) { const st = SETS.find(s => s.id === ids[x.i]); if (st && !m.has(st)) m.set(st, x.s); } return [...m].map(([set, s]) => ({ set, s })); }
const surePack = h => h?.length && h[0].s >= .6 && h[0].s - (h[1]?.s ?? .4) >= .05;
const altsOf = h => { const top = CARDS[h[0].i], a = h.slice(1).filter(x => x.s > .7).map(x => CARDS[x.i]).filter(c => same(c) === same(top) || !sure(h)); return a.slice(0, 6); };

const HELP = { card: 'Encaixe a carta na moldura', pack: 'Encaixe a frente do pacote na moldura' };
async function scanner(mode = 'card') {
  const el = document.createElement('div'); el.className = 'cam'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Escanear carta');
  el.innerHTML = `<video playsinline muted autoplay></video><div class="guide g-${mode}"><svg viewBox="0 0 63 88" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M1 11V4q0-3 3-3h8M51 1h8q3 0 3 3v7M62 77v7q0 3-3 3h-8M12 87H4q-3 0-3-3v-7"/></svg></div>
  <div class="bar2"><button class="round" data-act="camoff" aria-label="Fechar câmera">${ic('x')}</button><b id="cnt" hidden></b></div>
  <div class="low"><p id="say" role="status">Preparando a câmera…</p><div class="modes" role="group" aria-label="O que escanear">${[['card', 'Carta'], ['pack', 'Pacote fechado']].map(([k, n]) => `<button data-mode="${k}" aria-pressed="${k === mode}">${n}</button>`).join('')}</div><div><button class="btn soft" data-act="shot">Identificar agora</button><button class="btn soft" data-act="photo" aria-label="Usar uma foto">${ic('photo')}</button></div></div>`;
  document.body.append(el); cam = { el, mode, on: false, last: null, added: 0, t: Date.now() }; const me = cam;
  $('[data-act=camoff]', el).focus();
  getWorker();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(Error(), { name: 'Insecure' });
    const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
    if (cam !== me) { st.getTracks().forEach(t => t.stop()); return; }
    me.st = st; me.v = $('video', el); me.v.srcObject = st; await me.v.play(); resume();
  } catch (e) {
    if (cam !== me) return;
    const den = e.name === 'NotAllowedError';
    $('.guide', el).remove(); $('.low', el).remove(); $('video', el).remove();
    el.insertAdjacentHTML('beforeend', `<div class="off"><h1>${den ? 'A câmera está bloqueada' : 'Não consegui abrir a câmera'}</h1><p>${den ? 'Permita a câmera em Ajustes do iPhone, Apps, Safari, Câmera. Depois abra o scanner de novo.' : 'Feche outros apps que usam a câmera e tente de novo. Você também pode tirar uma foto da carta.'}</p><button class="btn soft" data-act="photo">${ic('photo')}Usar uma foto</button></div>`);
  }
}
const say = t => { const e = cam && $('#say', cam.el); if (e && e.textContent !== t) e.textContent = t; };
function resume() { if (!cam?.v) return; cam.on = true; cam.last = null; cam.t = Date.now(); cam.v.play().catch(() => { }); say(HELP[cam.mode]); if (!cam.loop) loop(cam); }
function frame() {
  const v = cam.v, r = v.getBoundingClientRect(), g = $('.guide', cam.el).getBoundingClientRect(); if (!v.videoWidth) return null;
  const k = Math.max(r.width / v.videoWidth, r.height / v.videoHeight), ox = (r.width - v.videoWidth * k) / 2, oy = (r.height - v.videoHeight * k) / 2;
  const G = GS[cam.mode], px = g.width / G.w, X = g.left - r.left - G.x * px, Y = g.top - r.top - G.y * g.height / G.h;
  return grab(v, (X - ox) / k, (Y - oy) / k, FW * px / k, FH * g.height / G.h / k);
}
async function loop(me) {
  me.loop = true;
  while (cam === me) {
    if (me.on && !document.hidden) {
      const mode = me.mode, f = frame(), h = f && await ask(f, mode);
      if (cam !== me) return;
      if (mode !== me.mode) continue;
      if (h === null && f) { say('O leitor não carregou. Confira a internet e abra de novo.'); me.on = false; }
      else if (me.on && !me.busy) {
        const pk = mode === 'pack', ok = pk ? surePack(h) : sure(h), id = ok ? (pk ? h[0].set.id : same(CARDS[h[0].i])) : null;
        $('.guide', me.el).classList.toggle('near', ok);
        if (ok && me.last === id) pk ? foundPack(h) : found(h); else { me.last = id; if (Date.now() - me.t > 9000) say('Evite reflexo e use um fundo liso'); }
      }
    }
    await new Promise(r => setTimeout(r, 120));
  }
}
function found(h) { cam.on = false; cam.last = null; showCard(CARDS[h[0].i], { alts: altsOf(h), scan: true }); }
function foundPack(h, certain = true) {
  if (certain) { if (cam) camOff(); go('pack', h[0].set); byPhoto = true; setView(open); scrollTo(0, 0); return; }
  if (cam) cam.on = false; cur = null;
  sheet.innerHTML = `<div class="sh"><button class="close" data-act="close" aria-label="Fechar">${ic('x')}</button><h1 style="padding-right:52px">Qual destes é o seu pacote?</h1><p style="margin:8px 0 14px">Não tive certeza. Compare com o nome escrito na embalagem.</p><div class="list" style="border:1px solid var(--line)">${h.slice(0, 5).map(({ set: s }) => `<button class="item" data-packset="${esc(s.id)}">${cover(s)}<span class="tx"><b>${esc(s.n)}</b><small>${esc(s.en || '')}</small></span></button>`).join('')}</div><div class="acts"><button class="btn wide soft" data-act="close">Nenhum destes</button></div></div>`;
  if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
}
async function shot() {
  if (!cam?.v || cam.busy) return; cam.busy = true; say('Procurando…');
  const pk = cam.mode === 'pack', f = frame(), h = f && await ask(f, cam.mode); if (!cam) return; cam.busy = false;
  if (pk) return h?.length && h[0].s > .42 ? foundPack(h, surePack(h)) : say('Não reconheci. Mostre a frente do pacote inteira.');
  if (h?.length && h[0].s > .74) found(h); else say('Não reconheci. Aproxime e deixe a carta reta.');
}
async function fromPhoto(f) {
  const me = cam, mode = me?.mode || 'card', G = GS[mode], pk = mode === 'pack', good = pk ? surePack : sure; let b; if (me) { me.on = false; me.busy = true; } toast('Procurando na foto…');
  try { b = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch { if (me) { me.busy = false; resume(); } return toast('Não consegui abrir essa foto.'); }
  let best = null;
  // A carta pode ocupar toda a foto ou só o centro: tenta alguns enquadramentos.
  for (const s of [1, .86, .72, .58, .46]) {
    const cw = Math.min(b.width, b.height * G.w / G.h) * s, k = cw / G.w, w = FW * k, h = FH * k;
    const r = await ask(grab(b, (b.width - w) / 2, (b.height - h) / 2, w, h), mode); if (r?.length && (!best || r[0].s > best[0].s)) best = r;
    if (good(best) && best[0].s > (pk ? .75 : .92)) break;
  }
  if (me) me.busy = false; if (me && cam !== me) return;
  if (pk && best?.[0]?.s > .42) { $('#toast').classList.remove('on'); return foundPack(best, surePack(best)); }
  if (!pk && best && best[0].s > .74) { $('#toast').classList.remove('on'); showCard(CARDS[best[0].i], { alts: altsOf(best), scan: true }); }
  else { toast(pk ? 'Não reconheci. Tente uma foto reta, só da frente do pacote.' : 'Não reconheci. Tente uma foto reta, só com a carta.'); if (me) resume(); }
}
function camOff() { cam?.st?.getTracks().forEach(t => t.stop()); cam?.el.remove(); cam = null; render(); }

// ---------- Toques ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tab === 'scan') return scanner(d.scan || 'card');
  if (d.mode) { cam.mode = d.mode; $('.guide', cam.el).className = 'guide g-' + d.mode; $$('[data-mode]', cam.el).forEach(x => x.setAttribute('aria-pressed', x === b)); if (cam.v && !cam.busy) resume(); return; }
  if (d.packset) { const s = SETS.find(x => x.id === d.packset); if (cam) camOff(); if (sheet.open) sheet.close(); return go('pack', s); }
  if (d.tab) return go(d.tab);
  if (d.set) return go(tab, SETS.find(s => s.id === d.set));
  if (d.card) return showCard(BY.get(d.card));
  if (d.alt) { const a = BY.get(d.alt), l = [cur.c, ...cur.alts].filter(x => x !== a); return showCard(a, { alts: l, scan: cur.scan }); }
  if (d.var) { cur.v = d.var; cur.celebrate = false; return paintCard(); }
  if (d.step) {
    const { c, v } = cur, n = (own[c.id]?.v[v] || 0) + +d.step; if (!setQty(c, v, n)) return;
    if (+d.step > 0 && cam) { cam.added++; const t = $('#cnt', cam.el); t.hidden = false; t.textContent = plural(cam.added, 'carta guardada', 'cartas guardadas'); }
    if (n === 1 && +d.step > 0) toast(`${c.n} está na coleção!`);
    cur.celebrate = false; return paintCard();
  }
  if (d.sort) { sort = d.sort; return albumBody(); }
  if (d.seg) { setTab = d.seg; $$('[data-seg]').forEach(x => x.setAttribute('aria-pressed', x === b)); return setBody(open); }
  switch (d.act) {
    case 'back': return go(tab);
    case 'close': return sheet.close();
    case 'toset': { const s = cur.c.s; if (cam) camOff(); sheet.close(); return go('pack', s); }
    case 'settings': return settings();
    case 'export': return exportar();
    case 'import': return pickFile('.json,application/json', restaurar);
    case 'wipe': if (mine().length && confirm('Apagar todas as cartas da coleção? Não dá para desfazer.')) { own = {}; localStorage.removeItem(KEY); sheet.close(); refresh(); toast('Coleção apagada.'); } return;
    case 'camoff': return camOff();
    case 'shot': return shot();
    case 'photo': return pickFile('image/*', fromPhoto);
  }
});
let qt; document.addEventListener('input', e => { const k = e.target.dataset?.q; if (!k) return; q[k] = e.target.value; clearTimeout(qt); qt = setTimeout(() => k === 'album' ? albumBody() : packBody(), 160); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && cam && !sheet.open) camOff(); });
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') { if (e.target.matches('.logo')) e.target.remove(); else if (e.target.matches('.art')) e.target.outerHTML = plain(SETS.find(s => s.id === e.target.dataset.setId)); else e.target.style.visibility = 'hidden'; } }, true);

try { await loadCatalog(); render(); } catch (e) { console.error(e); view.innerHTML = '<div class="empty" style="padding-top:30vh"><h2>O catálogo não carregou</h2><p>Confira a internet e abra o app de novo.</p></div>'; }
if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  // Versão nova publicada: recarrega sozinho, sem interromper um escaneamento.
  const had = navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !cam && !sheet.open) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
