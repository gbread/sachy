{
const C = window.Chess, PZ = Object.assign({}, window.PUZZLES, window.PUZZLES3);
const $ = s => document.querySelector(s);
const app = $('#app');

/* ---------- pomocníci ---------- */
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ri = (r, n) => Math.floor(r() * n);
const pl = (n, a, b, c) => n === 1 ? a : n >= 2 && n <= 4 ? b : c;
const NOM = { K: 'král', Q: 'dáma', R: 'věž', B: 'střelec', N: 'jezdec', P: 'pěšec' };
const ACC = { K: 'krále', Q: 'dámu', R: 'věž', B: 'střelce', N: 'jezdce', P: 'pěšce' };
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
let prog = store.get('sachy-prog-v1', {});
const emptyPos = () => ({ b: Array(64).fill(''), turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: '' });
/* ---------- vzhled: šachovnice a figurky ---------- */
const BOARDS = [
  { id: 'drevo', n: 'Dřevo', lt: '#eed8b1', dk: '#b5845a', bd: '#6b4528' },
  { id: 'turnaj', n: 'Turnajová', lt: '#eeeed2', dk: '#769656', bd: '#4e6b34' },
  { id: 'modra', n: 'Modrá', lt: '#dee3e6', dk: '#8ca2ad', bd: '#4f6874' },
  { id: 'orech', n: 'Ořech', lt: 'repeating-linear-gradient(98deg,#f1dbb1 0 9%,#e9cf9f 9% 13%,#f3dfb8 13% 24%,#ead2a4 24% 27%)', dk: 'repeating-linear-gradient(98deg,#a26f44 0 8%,#94623a 8% 12%,#a8774b 12% 22%,#8f5d36 22% 25%)', lc: '#ecd5a8', dc: '#9a683f', bd: '#4a2d17' },
  { id: 'mramor', n: 'Mramor', lt: 'linear-gradient(135deg,#f6f4f0 0%,#e3e0d9 38%,#f8f6f2 52%,#dbd7cf 100%)', dk: 'linear-gradient(135deg,#958f88 0%,#6f6a64 42%,#a19b94 58%,#726d67 100%)', lc: '#ebe8e2', dc: '#827d77', bd: '#3d3a37' },
  { id: 'levandule', n: 'Levandule', lt: '#ece3f7', dk: '#9d84c9', bd: '#5c4a85' },
  { id: 'bonbon', n: 'Bonbon', lt: '#fde4ec', dk: '#ef93b4', bd: '#b5547a' },
  { id: 'led', n: 'Led', lt: '#eef8fc', dk: '#8fc6de', bd: '#3d7fa0' },
  { id: 'pisek', n: 'Písek', lt: '#f6ebcd', dk: '#d6b27a', bd: '#9a7440' },
  { id: 'koral', n: 'Korál', lt: '#fde6d6', dk: '#e48e63', bd: '#a94f2a' },
  { id: 'cokolada', n: 'Čokoláda', lt: '#dcb892', dk: '#7b4a2a', bd: '#3b2213' },
  { id: 'noc', n: 'Noc', lt: '#a3aec4', dk: '#5a6681', bd: '#232a3a' },
  { id: 'seda', n: 'Černobílá', lt: '#f2f2f2', dk: '#a9a9a9', bd: '#4d4d4d' }
];
const PSETS = [
  { id: 'klasik', n: 'Klasické', f: 'p' },
  { id: 'moderni', n: 'Moderní', f: 'm' },
  { id: 'kreslene', n: 'Kreslení panáčci', f: 'k' },
  { id: 'pixel', n: 'Pixelové', f: 'x' },
  { id: 'cary', n: 'Čárové', f: 'c' },
  { id: 'krystaly', n: 'Krystaly', f: 'y' },
  { id: 'geometrie', n: 'Geometrické tvary', f: 'g' },
  { id: 'sipky', n: 'Šipky pohybu', f: 'a' },
  { id: 'tecky', n: 'Kostky s hodnotou', f: 'd' },
  { id: 'pismena', n: 'Písmenka', f: 'l' }
];
let FAM = 'p';
(function defs() {
  const G = '<g style="fill:var(--pf);stroke:var(--ps);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round">';
  const PD = 'fill:var(--pd);stroke:none', LN = 'fill:none;stroke:var(--pd)';
  const S = {};
  /* moderní */
  const mb = '<rect x="10.5" y="36" width="24" height="4.5" rx="2"/>';
  S.m = {
    K: '<path d="M22.5 4v11M17.5 8.5h10" style="fill:none;stroke-width:3"/><path d="M15 36l-1.5-19.5h18L30 36z"/><path d="M15 22h15" style="' + LN + '"/>',
    Q: '<path d="M14 36l-3-21 6.5 9 5-13 5 13 6.5-9-3 21z"/><circle cx="11" cy="13" r="2.4"/><circle cx="22.5" cy="9" r="2.4"/><circle cx="34" cy="13" r="2.4"/><path d="M14.5 31h16" style="' + LN + '"/>',
    R: '<path d="M15 36V17h15v19z"/><path d="M12.5 17V8h5v3.5h2.5V8h5v3.5h2.5V8h5v9z"/><path d="M15 22h15" style="' + LN + '"/>',
    B: '<path d="M22.5 8c7 6 8.5 13 6 22h-12c-2.5-9-1-16 6-22z"/><circle cx="22.5" cy="6" r="2.4"/><path d="M16.5 30h12l1.5 6H15z"/><path d="M25 14l-4 5" style="' + LN + ';stroke-width:2"/>',
    N: '<path d="M14 36c0-5 2.5-8 5.5-10.5L12 23.5 11 19l8-9 2-4 2 4c7 2 10 10 10 26z"/><circle cx="17.8" cy="15.5" r="1.5" style="' + PD + '"/>',
    P: '<circle cx="22.5" cy="14" r="6"/><path d="M15.5 36l3.5-14h7l3.5 14z"/>'
  };
  for (const p in S.m) S.m[p] = G + S.m[p] + mb + '</g>';
  /* kreslení panáčci: kulaté tělíčko s očima a čepicí podle figurky */
  const body = (y, sx) => `<path d="M${22.5 - 10 * sx} 40c-1.5-${(40 - y) * .45} 0-${40 - y} ${10 * sx}-${40 - y}s${11.5 * sx} ${(40 - y) * .55} ${10 * sx} ${40 - y}z"/>`;
  const eyes = y => `<circle cx="19" cy="${y}" r="2.6" fill="#fff" stroke="#111" stroke-width=".8"/><circle cx="26" cy="${y}" r="2.6" fill="#fff" stroke="#111" stroke-width=".8"/><circle cx="19.6" cy="${y + .5}" r="1.3" fill="#111"/><circle cx="26.6" cy="${y + .5}" r="1.3" fill="#111"/><path d="M20.5 ${y + 4.2}q2 1.8 4 0" fill="none" stroke="#111" stroke-width="1" stroke-linecap="round"/><circle cx="16" cy="${y + 3.5}" r="1.6" fill="#ff8fa3" opacity=".7"/><circle cx="29" cy="${y + 3.5}" r="1.6" fill="#ff8fa3" opacity=".7"/>`;
  S.k = {
    K: G + body(17, 1.15) + '<path d="M15 18l-1-7 4.5 3.5 4-5 4 5 4.5-3.5-1 7z"/><path d="M22.5 2v6M20 4.5h5" style="fill:none;stroke-width:2.2"/></g>' + eyes(27),
    Q: G + body(17, 1.15) + '<path d="M14.5 18l-2-9 5 5 5-8 5 8 5-5-2 9z"/><circle cx="12.5" cy="8" r="1.8"/><circle cx="22.5" cy="5" r="1.8"/><circle cx="32.5" cy="8" r="1.8"/></g>' + eyes(27),
    R: G + body(18, 1.1) + '<path d="M13.5 19V10h4v3h3v-3h4v3h3v-3h4v9z"/></g>' + eyes(28),
    B: G + body(19, 1.05) + '<path d="M15.5 20c0-7 3-11 7-15 4 4 7 8 7 15z"/><path d="M24.5 9.5l-3.5 5" style="' + LN + ';stroke-width:1.8"/><circle cx="22.5" cy="4" r="1.8"/></g>' + eyes(28.5),
    N: G + '<path d="M12 40c-1-7 1-11 5-14-3 .5-6.5.2-8-2.2-1.6-2.6-.4-6 3-9.5 2.8-2.9 5-4.6 6.6-5.3l.4-5 3.2 3.6 3.3-3.4.4 5.2c5.6 2.6 8.6 9 8.6 17.6V40z"/><path d="M27.5 11c4 3 6 8.5 6.5 16" style="fill:none;stroke:var(--pd);stroke-width:1.4"/><circle cx="11.6" cy="21.4" r="1" style="' + PD + '"/></g><circle cx="20.5" cy="15.5" r="2.8" fill="#fff" stroke="#111" stroke-width=".8"/><circle cx="20" cy="16" r="1.4" fill="#111"/><circle cx="15.5" cy="20" r="1.5" fill="#ff8fa3" opacity=".7"/><path d="M10.5 24.2q2 .8 4-.4" fill="none" stroke="#111" stroke-width="1" stroke-linecap="round"/>',
    P: G + body(20, 1) + '</g>' + eyes(29.5)
  };
  /* pixelové */
  const PX = {
    K: ['....#....', '...###...', '....#....', '..#####..', '.#######.', '.##o#o##.', '..#####..', '...###...', '..#####..', '.#######.'],
    Q: ['#...#...#', '##.###.##', '#########', '.#######.', '..##o##..', '..#####..', '...###...', '...###...', '..#####..', '.#######.'],
    R: ['##.###.##', '#########', '.#######.', '..#####..', '..##o##..', '..#####..', '..#####..', '..#####..', '.#######.', '#########'],
    B: ['....#....', '...###...', '..##o##..', '..#o###..', '..#####..', '...###...', '..#####..', '...###...', '..#####..', '.#######.'],
    N: ['...##....', '..#####..', '.##o####.', '########.', '##..####.', '....####.', '...#####.', '..######.', '..######.', '.########'],
    P: ['.........', '.........', '...###...', '..#####..', '..#####..', '...###...', '...###...', '..#####..', '.#######.', '.#######.']
  };
  S.x = {};
  for (const p in PX) {
    let o = '', f = '';
    PX[p].forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '.') return; const X = 4.5 + x * 4, Y = 3 + y * 4;
      o += `<rect x="${X - .9}" y="${Y - .9}" width="5.8" height="5.8"/>`;
      f += `<rect x="${X}" y="${Y}" width="4" height="4" style="fill:var(--${c === 'o' ? 'pd' : 'pf'})"/>`;
    }));
    S.x[p] = `<g style="fill:var(--ps)" shape-rendering="crispEdges">${o}</g><g shape-rendering="crispEdges">${f}</g>`;
  }
  /* čárové: obrys silnou čarou */
  const line = d => `<path d="${d}" style="fill:none;stroke:var(--ps);stroke-width:5.6;stroke-linecap:round;stroke-linejoin:round"/><path d="${d}" style="fill:none;stroke:var(--pf);stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round"/>`;
  S.c = {
    K: line('M22.5 4v9M18.5 8h8M14 36c-2-6-3-12 0-16 3-4 6-3 8.5 1 2.5-4 5.5-5 8.5-1 3 4 2 10 0 16zM11 40h23'),
    Q: line('M13.5 36L10 14l7 9 5.5-13 5.5 13 7-9-3.5 22zM11 40h23'),
    R: line('M14 36V18h17v18M12 18V9h5v4h3V9h5v4h3V9h5v9zM11 40h23'),
    B: line('M22.5 7c-6 5-8 10-7 15h14c1-5-1-10-7-15zM25.5 12l-4.5 6M18 22l-2 14h13l-2-14M11 40h23'),
    N: line('M13 36c0-6 3-9 6-11l-7-2-1-4 8-9 2-5 2 5c7 3 10 10 10 26zM11 40h23'),
    P: line('M22.5 8a5.5 5.5 0 1 1 0 11a5.5 5.5 0 1 1 0-11M19 20l-5 16h17l-5-16M11 40h23')
  };
  /* krystaly: hranaté plošky */
  const F = 'fill:none;stroke:var(--pd);stroke-width:.9;opacity:.55';
  S.y = {
    K: G + '<path d="M22.5 3v8M19 6.5h7" style="fill:none;stroke-width:2.6"/><path d="M22.5 11l9 7-2 18h-14l-2-18z"/><path d="M22.5 11v25M13.5 18l9 6 9-6M15.5 36l7-12 7 12" style="' + F + '"/><path d="M10 40l3-4h19l3 4z"/></g>',
    Q: G + '<path d="M10 12l6 9 6.5-14 6.5 14 6-9-2.5 24h-20z"/><path d="M22.5 7v29M16 21l6.5 6 6.5-6M12.5 36l10-9 10 9" style="' + F + '"/><path d="M10 40l3-4h19l3 4z"/></g>',
    R: G + '<path d="M12 7h5v4h3.5V7h4v4H28V7h5v10l-3 2v17H15V19l-3-2z"/><path d="M15 19h15M15 19l7.5 8 7.5-8M22.5 27v9" style="' + F + '"/><path d="M10 40l3-4h19l3 4z"/></g>',
    B: G + '<path d="M22.5 4l8 11-3 11h-10l-3-11z"/><path d="M22.5 4v22M14.5 15h16M17.5 26l5-11 5 11" style="' + F + '"/><path d="M17.5 26h10l3 10h-16z"/><path d="M10 40l3-4h19l3 4z"/></g>',
    N: G + '<path d="M13 36l3-11-6-2 1-6 9-10 2-4 3 4 8 6 2 23z"/><path d="M11 17l9-2 4-8M20 15l3 21M24 7l11 6M16 25l7-2 12 0" style="' + F + '"/><circle cx="17" cy="14" r="1.4" style="' + PD + '"/><path d="M10 40l3-4h19l3 4z"/></g>',
    P: G + '<path d="M22.5 6l6 4v6l-6 4-6-4v-6z"/><path d="M22.5 6v14M16.5 10l6 4 6-4" style="' + F + '"/><path d="M18.5 20h8l4 16h-16z"/><path d="M22.5 20v16" style="' + F + '"/><path d="M10 40l3-4h19l3 4z"/></g>'
  };
  /* geometrické tvary: větší tvar = silnější figurka */
  S.g = {
    K: G + '<circle cx="22.5" cy="22.5" r="17"/><path d="M22.5 12v21M14 19.5h17" style="' + LN + ';stroke-width:4"/></g>',
    Q: G + '<path d="M22.5 4l4.6 12.6 13.4.4-10.6 8.3 3.8 12.9-11.2-7.6-11.2 7.6 3.8-12.9L4.5 17l13.4-.4z"/></g>',
    R: G + '<rect x="8" y="8" width="29" height="29" rx="3"/></g>',
    B: G + '<path d="M22.5 5l14 17.5-14 17.5-14-17.5z"/></g>',
    N: G + '<path d="M22.5 7l15 28h-30z"/></g>',
    P: G + '<circle cx="22.5" cy="24" r="9.5"/></g>'
  };
  /* šipky pohybu: kotouč a šipky, kam figurka chodí */
  const disc = '<circle cx="22.5" cy="22.5" r="19" style="fill:var(--pf);stroke:var(--ps);stroke-width:1.8"/>';
  const arr = (a, len, long) => { const r = a * Math.PI / 180, x = 22.5 + Math.sin(r) * len, y = 22.5 - Math.cos(r) * len, hx = Math.sin(r), hy = -Math.cos(r), px = -hy, py = hx, s = 3.6;
    return `<path d="M22.5 22.5L${x.toFixed(2)} ${y.toFixed(2)}" style="${LN};stroke-width:${long ? 2.6 : 2.4};stroke-linecap:round"/><path d="M${(x + hx * 2).toFixed(2)} ${(y + hy * 2).toFixed(2)}l${(-hx * s + px * s * .8 - hx * 2).toFixed(2)} ${(-hy * s + py * s * .8 - hy * 2).toFixed(2)}m${(-px * s * 1.6).toFixed(2)} ${(-py * s * 1.6).toFixed(2)}L${(x + hx * 2).toFixed(2)} ${(y + hy * 2).toFixed(2)}" style="${LN};stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"/>`; };
  const many = (as, len) => as.map(a => arr(a, len, len > 10)).join('');
  const dots8 = a => a.map(([x, y]) => `<circle cx="${22.5 + x * 6.6}" cy="${22.5 + y * 6.6}" r="2.7" style="${PD}"/><path d="M22.5 22.5L${22.5 + x * 6.6} ${22.5 + y * 6.6}" style="${LN};stroke-width:.9;opacity:.5;stroke-dasharray:1.5 1.5"/>`).join('');
  S.a = {
    K: disc + dots8([[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => [x * 1.6, y * 1.6])) + `<path d="M17 26l-1.5-8 4 3.5 3-5 3 5 4-3.5-1.5 8z" style="${PD}"/>`,
    Q: disc + many([0, 45, 90, 135, 180, 225, 270, 315], 13.5),
    R: disc + many([0, 90, 180, 270], 13.5),
    B: disc + many([45, 135, 225, 315], 13.5),
    N: disc + dots8([[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) + `<circle cx="22.5" cy="22.5" r="3.4" style="${PD}"/>`,
    P: disc + '<g style="transform:scaleY(var(--dir,1));transform-origin:22.5px 22.5px">' + arr(0, 11, true) + `<circle cx="22.5" cy="22.5" r="2.4" style="${PD}"/></g>`
  };
  /* kostky s hodnotou: počet teček = hodnota figurky */
  const tile = '<rect x="5" y="5" width="35" height="35" rx="8" style="fill:var(--pf);stroke:var(--ps);stroke-width:1.8"/>';
  const dots = a => a.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.1" style="${PD}"/>`).join('');
  S.d = {
    K: tile + `<path d="M13 30l-2-14 6.5 6 5-9 5 9 6.5-6-2 14z" style="${PD}"/>`,
    Q: tile + dots([[13.5, 13.5], [22.5, 13.5], [31.5, 13.5], [13.5, 22.5], [22.5, 22.5], [31.5, 22.5], [13.5, 31.5], [22.5, 31.5], [31.5, 31.5]]),
    R: tile + dots([[22.5, 12], [12, 22.5], [22.5, 22.5], [33, 22.5], [22.5, 33]]),
    B: tile + dots([[13, 13], [22.5, 22.5], [32, 32]]),
    N: tile + dots([[14, 12], [14, 32], [31, 32]]),
    P: tile + dots([[22.5, 22.5]])
  };
  /* písmenka */
  const CZ = { K: 'K', Q: 'D', R: 'V', B: 'S', N: 'J', P: 'P' };
  S.l = {};
  for (const p in CZ) S.l[p] = `<circle cx="22.5" cy="22.5" r="18.5" style="fill:var(--pf);stroke:var(--ps);stroke-width:2"/><circle cx="22.5" cy="22.5" r="15" style="fill:none;stroke:var(--pd);stroke-width:1;opacity:.45"/><text x="22.5" y="31.5" text-anchor="middle" style="fill:var(--pd);font:800 26px 'Baloo 2',Nunito,sans-serif">${CZ[p]}</text>`;
  let h = '';
  for (const f in S) for (const p in S[f]) h += `<symbol id="${f}${p}" viewBox="0 0 45 45">${S[f][p]}</symbol>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${h}</defs></svg>`);
})();
const pieceSVG = p => `<svg class="pc ${C.colorOf(p)}" viewBox="0 0 45 45"><use href="#${FAM}${p.toUpperCase()}"/></svg>`;
const icon = (p, c) => `<svg class="pc ${c || 'w'}" viewBox="0 0 45 45"><use href="#${FAM}${p}"/></svg>`;
let skin = store.get('sachy-vzhled-v1', { b: 'drevo', p: 'klasik' });
const skinVars = B => ({ '--lt': B.lt, '--dk': B.dk, '--lc': B.lc || B.lt, '--dc': B.dc || B.dk, '--bd': B.bd });
function applySkin() {
  const B = BOARDS.find(x => x.id === skin.b) || BOARDS[0], P = PSETS.find(x => x.id === skin.p) || PSETS[0];
  const v = skinVars(B), st = document.documentElement.style;
  for (const k in v) st.setProperty(k, v[k]);
  FAM = P.f;
  document.querySelectorAll('svg.pc:not(.fix) use').forEach(u => { const h = u.getAttribute('href'); if (/^#[a-z][KQRBNP]$/.test(h)) u.setAttribute('href', '#' + FAM + h[2]); });
}
applySkin();
function rays(b, s, t) { const sv = b[s]; b[s] = t; const out = []; C.pieceMoves({ b, turn: 'w', castle: '', ep: -1 }, s, out); b[s] = sv; return [...new Set(out.map(m => m.to))]; }
function put(b, p, r, ok) { for (let k = 0; k < 300; k++) { const s = ri(r, 64); if (!b[s] && (!ok || ok(s))) { b[s] = p; return s; } } return -1; }
const midRank = s => (s >> 3) > 0 && (s >> 3) < 7;

/* ---------- zvuk ---------- */
let ac = null;
function tone(f, d, type, when) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (when || 0);
    o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.13, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
}
const snd = { move: () => tone(330, .08, 'triangle'), ok: () => { tone(660, .12); tone(880, .16, 'sine', .1); }, bad: () => tone(160, .25, 'sawtooth'), win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .22, 'triangle', i * .12)) };

/* ---------- šachovnice ---------- */
const killGhosts = () => document.querySelectorAll('.dragp').forEach(g => g.remove());
class Board {
  constructor(el, o) {
    o = o || {};
    this.el = el; this.flip = false; this.labels = true; this.pos = emptyPos(); this.sel = -1; this.tg = [];
    this.marks = {}; this.cls = {}; this.last = null; this.check = -1; this.movable = null; this.onMove = null; this.onClick = null; this.onEmpty = null;
    this.hide = -1; this.lock = false; this.blind = false; this.w = o.w || 8; this.h = o.h || 8;
    el.classList.add('board');
    el.addEventListener('pointerdown', e => { if (e.button > 0) return; Board.cur = this; this.down(e); });
    el.addEventListener('contextmenu', e => { e.preventDefault(); this.endDrag(); this.clear(); if (this.onEmpty) this.onEmpty(); });
    this.render();
  }
  size(w, h) { this.w = w; this.h = h || w; }
  sqAt(x, y) { const e = document.elementFromPoint(x, y), q = e && e.closest('.sq'); return q && this.el.contains(q) ? +q.dataset.s : -1; }
  render() {
    const b = this.pos.b, W = this.w, H = this.h; let h = '';
    this.el.style.gridTemplateColumns = `repeat(${W},minmax(0,1fr))`;
    this.el.style.aspectRatio = W + '/' + H;
    this.el.style.maxWidth = Math.max(W, H) < 8 ? Math.max(W, H) * 88 + 'px' : '';
    this.el.classList.toggle('blind', this.blind);
    const list = []; for (let r = 8 - H; r < 8; r++) for (let f = 0; f < W; f++) list.push(r * 8 + f);
    if (this.flip) list.reverse();
    list.forEach((s, i) => {
      const r = s >> 3, f = s & 7;
      let c = 'sq ' + ((r + f) % 2 ? 'd' : 'l');
      if (this.last && (this.last.from === s || this.last.to === s)) c += ' last';
      if (s === this.sel) c += ' sel';
      if (s === this.check) c += ' chk';
      if (this.cls[s]) c += ' ' + this.cls[s];
      if (this.tg.includes(s)) c += b[s] ? ' cap' : ' dot';
      let inner = '';
      if (this.labels && !this.blind) { if (i % W === 0) inner += `<span class="co r">${8 - r}</span>`; if (i >= list.length - W) inner += `<span class="co f">${C.FILES[f]}</span>`; }
      const mk = this.marks[s];
      if (mk) inner += mk === 'star' ? '<svg class="mk" viewBox="0 0 24 24"><use href="#star"/></svg>' : mk === 'pick' ? '<i class="pick"></i>' : mk === 'flag' ? '<i class="flag"></i>' : `<span class="lbl">${mk}</span>`;
      if (b[s] && b[s] !== 'X' && s !== this.hide) inner += pieceSVG(b[s]);
      h += `<div class="${c}" data-s="${s}">${inner}</div>`;
    });
    this.el.innerHTML = h;
  }
  down(e) {
    this.endDrag();
    if (this.lock) return;
    const s = this.sqAt(e.clientX, e.clientY); if (s < 0) return;
    e.preventDefault();
    if (this.onClick) { this.onClick(s); return; }
    if (this.sel >= 0 && this.tg.includes(s)) { const f = this.sel; this.clear(false); this.onMove(f, s); return; }
    const tg = this.movable ? this.movable(s) : null;
    if (tg) {
      const was = this.sel === s; this.sel = s; this.tg = tg; this.render();
      this.drag = { s, x: e.clientX, y: e.clientY, on: false, was };
      try { this.el.setPointerCapture(e.pointerId); } catch (_) {}
    } else { this.clear(); if (this.onEmpty) this.onEmpty(); }
  }
  pmove(e) {
    const d = this.drag; if (!d) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) { this.endDrag(); return; }
    if (!d.on) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
      if (!this.pos.b[d.s] || this.sel !== d.s) { this.endDrag(); return; }
      d.on = true; d.sz = this.el.clientWidth / this.w; killGhosts();
      const g = document.createElement('div'); g.className = 'dragp'; g.style.width = g.style.height = d.sz + 'px';
      g.innerHTML = pieceSVG(this.pos.b[d.s]); document.body.appendChild(g); d.g = g; this.hide = d.s; this.render();
    }
    d.g.style.transform = `translate(${e.clientX - d.sz / 2}px,${e.clientY - d.sz / 2}px)`;
  }
  endDrag() { killGhosts(); const had = this.hide >= 0; this.hide = -1; this.drag = null; if (had) this.render(); }
  up(e) {
    const d = this.drag; if (!d) return; this.drag = null; killGhosts();
    if (d.on) {
      this.hide = -1;
      const s = this.sqAt(e.clientX, e.clientY);
      if (s >= 0 && s !== d.s && this.sel === d.s && this.tg.includes(s)) { const f = this.sel; this.clear(false); this.onMove(f, s); return; }
      this.render();
    } else if (d.was) this.clear();
  }
  clear(r = true) { this.sel = -1; this.tg = []; if (r) this.render(); }
}
window.addEventListener('pointermove', e => Board.cur && Board.cur.pmove(e));
window.addEventListener('pointerup', e => Board.cur && Board.cur.up(e));
window.addEventListener('pointercancel', () => Board.cur && Board.cur.endDrag());
window.addEventListener('blur', () => Board.cur && Board.cur.endDrag());
const legalTo = (pos, s) => C.colorOf(pos.b[s]) === pos.turn ? [...new Set(C.legalMoves(pos, s).map(m => m.to))] : null;
const findMove = (pos, f, t, promo) => { const ms = C.legalMoves(pos, f).filter(m => m.to === t); return ms.find(m => m.promo === (promo || 'Q')) || ms[0]; };

/* ---------- počítač ve vlákně (UI nezamrzne) ---------- */
let worker = null, wid = 0; const pend = new Map();
function think(pos, opts) {
  opts = Object.assign({}, opts); delete opts.rng;
  return new Promise(res => {
    const sync = () => setTimeout(() => res(C.bestMove(pos, opts)), 20);
    if (worker === null) {
      try {
        worker = new Worker('ai.js');
        worker.onmessage = e => { const f = pend.get(e.data.id); if (f) { pend.delete(e.data.id); f(e.data.m); } };
        worker.onerror = () => { worker = false; pend.forEach(f => f(null)); pend.clear(); };
      } catch (e) { worker = false; }
    }
    if (!worker) return sync();
    const id = ++wid; let done = false;
    pend.set(id, m => { if (done) return; done = true; if (m) res(m); else res(C.bestMove(pos, opts)); });
    // když vlákno neodpoví, spočítáme tah tady
    setTimeout(() => { if (!done && pend.has(id)) { pend.delete(id); done = true; res(C.bestMove(pos, opts)); } }, (opts.time || 3000) + 5000);
    worker.postMessage({ id, fen: C.toFEN(pos), variant: pos.variant, opts });
  });
}

/* ---------- běh hry (společné) ---------- */
let G = null;
function stopGame() { killGhosts(); if (G) { G.timers.forEach(t => { clearInterval(t); clearTimeout(t); }); G.dead = true; if (G.stop) G.stop(); } G = null; }
function starsHTML(n, max = 3) { let h = ''; for (let i = 0; i < max; i++) h += i < n ? '★' : '<i>★</i>'; return h; }
function saveStars(id, li, n) { prog[id] = prog[id] || {}; if ((prog[id][li] || 0) < n) prog[id][li] = n; store.set('sachy-prog-v1', prog); }

function openGame(mode, li, variant = 0, tries = 0) {
  stopGame();
  const lv = mode.levels[li];
  app.innerHTML = `<section class="band game"><div class="wrap">
    <div class="bcol"><div id="bd"></div></div>
    <aside class="panel">
      <p class="crumb"><a href="#${mode.id}">← Všechny úrovně</a></p>
      <h1>${mode.name}<span class="lvn">Úroveň ${li + 1} z ${mode.levels.length}</span></h1>
      <p class="task">${mode.desc(lv, li)}</p>
      <div id="hud" class="hud"></div>
      <div id="msg" class="msg"></div>
      <div id="extra"></div>
      <div class="btns"><button class="btn ghost sm" id="b-re">Začít znovu</button>${mode.noVar ? '' : '<button class="btn ghost sm" id="b-var">Jiná úloha</button>'}</div>
      <details class="rules"><summary>Jak se to hraje</summary><p>${mode.rules}</p></details>
    </aside></div></section>`;
  const board = new Board($('#bd'));
  const g = G = { timers: [], dead: false };
  const x = {
    board, lv, li, mode, variant, tries, rng: mulberry(hashStr(mode.id + ':' + li + ':' + variant)),
    hud(items) { $('#hud').innerHTML = items.map(([k, v]) => `<div><b>${v}</b><span>${k}</span></div>`).join(''); },
    msg(t, k) { const m = $('#msg'); if (m) { m.className = 'msg ' + (k || ''); m.innerHTML = t; } },
    extra(h) { const e = $('#extra'); e.innerHTML = h; return e; },
    every(fn, ms) { const t = setInterval(() => !g.dead && fn(), ms); g.timers.push(t); return t; },
    later(fn, ms) { const t = setTimeout(() => !g.dead && fn(), ms); g.timers.push(t); return t; },
    alive: () => !g.dead,
    win(stars, text) {
      if (g.dead || g.over) return; g.over = true; board.lock = true;
      saveStars(mode.id, li, stars); snd.win();
      const next = li + 1 < mode.levels.length;
      overlay(`<h2>Výborně!</h2><div class="st">${starsHTML(stars)}</div><p>${text || ''}</p>
        <div class="btns">${next ? '<button class="btn" id="o-next">Další úroveň</button>' : ''}<button class="btn ghost" id="o-again">Hrát znovu</button></div>`);
      if (next) $('#o-next').onclick = () => openGame(mode, li + 1);
      $('#o-again').onclick = () => openGame(mode, li, variant + 1);
    },
    lose(text) {
      if (g.dead || g.over) return; g.over = true; board.lock = true; snd.bad();
      overlay(`<h2>Nevadí!</h2><p>${text || ''}</p><div class="btns"><button class="btn" id="o-re">Zkusit znovu</button>${mode.noVar ? '' : '<button class="btn ghost" id="o-var">Jiná úloha</button>'}</div>`);
      $('#o-re').onclick = () => openGame(mode, li, variant, tries + 1);
      if (!mode.noVar) $('#o-var').onclick = () => openGame(mode, li, variant + 1, tries + 1);
    }
  };
  function overlay(h) { const o = document.createElement('div'); o.className = 'over'; o.innerHTML = `<div class="box">${h}</div>`; $('.bcol').appendChild(o); }
  $('#b-re').onclick = () => openGame(mode, li, variant, tries + 1);
  $('.crumb a').onclick = e => { e.preventDefault(); if (location.hash === '#' + mode.id) route(); else location.hash = mode.id; };
  if (!mode.noVar) $('#b-var').onclick = () => openGame(mode, li, variant + 1, tries);
  g.stop = mode.start(x) || null;
  if (typeof g.stop !== 'function') g.stop = null;
}

/* ================= REŽIMY ================= */
const MODES = [];

/* 1. Sběr hvězd */
MODES.push({
  id: 'hvezdy', grp: 1, ic: 'R', name: 'Sběr hvězd', short: 'Projdi s figurkou všechny hvězdy co nejmenším počtem tahů.',
  rules: 'Táhni svou figurkou, dokud nesebereš všechny hvězdy. Hvězdu sebereš, když na jejím poli figurka zastaví. Bílé pěšce nepřeskočíš. Černé figurky stojí, ale hlídají pole: když na hlídané pole vstoupíš, sebere tě. Za tři hvězdičky musíš najít nejkratší cestu.',
  levels: [{p:'R',n:3},{p:'B',n:3},{p:'Q',n:4},{p:'R',n:5,blk:2},{p:'B',n:5,blk:2},{p:'N',n:3},{p:'N',n:5},{p:'K',n:6},{p:'Q',n:6,blk:3},{p:'R',n:6,en:2,show:1},{p:'B',n:6,en:2,show:1},{p:'N',n:6,en:2,show:1},{p:'Q',n:7,en:3},{p:'K',n:7,en:3},{p:'N',n:8,en:3,blk:2},{p:'N',n:10,en:4}],
  desc: L => `Figurka: <b>${NOM[L.p]}</b>. Seber ${L.n} ${pl(L.n, 'hvězdu', 'hvězdy', 'hvězd')}.${L.blk ? ' Pozor na bílé pěšce, kteří stojí v cestě.' : ''}${L.en ? ' Černé figurky hlídají pole, kam nesmíš vstoupit' + (L.show ? ' (jsou vybarvená červeně).' : '.') : ''}`,
  start(x) {
    const L = x.lv, r = x.rng; let g = null;
    for (let t = 0; t < 400 && !g; t++) g = gen();
    function gen() {
      const b = Array(64).fill(''); const st = ri(r, 64); b[st] = 'X';
      for (let i = 0; i < (L.blk || 0); i++) put(b, 'P', r, midRank);
      for (let i = 0; i < (L.en || 0); i++) put(b, 'nbrp'[ri(r, 4)], r, midRank);
      b[st] = '';
      const danger = new Set(); for (let s = 0; s < 64; s++) if (!b[s] && C.attacked(b, s, 'b')) danger.add(s);
      if (danger.has(st)) return null;
      const nb = s => rays(b, s, L.p).filter(t => !b[t] && !danger.has(t));
      const seen = new Set([st]), q = [st];
      while (q.length) { const s = q.shift(); for (const t of nb(s)) if (!seen.has(t)) { seen.add(t); q.push(t); } }
      const cand = [...seen].filter(s => s !== st);
      if (cand.length < L.n + 2) return null;
      const stars = shuffle(cand, r).slice(0, L.n);
      const par = parBFS(st, stars, nb);
      if (L.n > 3 && par <= L.n) return null; // ať to není úplně přímočaré
      return { b, st, stars, danger, par };
    }
    if (!g) { x.msg('Úlohu se nepodařilo připravit, zkus jinou.', 'bad'); return; }
    const piece = L.p, b = g.b.slice(); let cur = g.st, moves = 0, hinted = !!L.show; const left = new Set(g.stars);
    b[cur] = piece;
    const bd = x.board; bd.pos = { ...emptyPos(), b };
    const paint = () => { bd.marks = {}; left.forEach(s => bd.marks[s] = 'star'); bd.cls = {}; if (hinted) g.danger.forEach(s => bd.cls[s] = 'att'); bd.render();
      x.hud([['Tahy', moves], ['Nejméně tahů', g.par], ['Zbývá hvězd', left.size]]); };
    bd.movable = s => s === cur ? rays(b, cur, piece).filter(t => !b[t]) : null;
    bd.onMove = (f, t) => {
      b[f] = ''; b[t] = piece; cur = t; moves++; bd.last = { from: f, to: t }; snd.move();
      if (g.danger.has(t)) { bd.cls = { [t]: 'bad' }; bd.marks = {}; left.forEach(s => bd.marks[s] = 'star'); bd.render(); bd.lock = true; x.msg('Au! Tohle pole hlídá černá figurka.', 'bad'); x.later(() => x.lose('Figurku sebrala černá figurka. Dívej se, kam černé figurky míří.'), 700); return; }
      if (left.delete(t)) snd.ok();
      paint();
      if (!left.size) { const st = moves <= g.par ? 3 : moves <= g.par + 2 ? 2 : 1; x.win(hinted && !L.show ? Math.min(2, st) : st, `Všechny hvězdy za ${moves} ${pl(moves, 'tah', 'tahy', 'tahů')}. Nejkratší cesta má ${g.par}.`); }
    };
    if (L.en && !L.show) { const e = x.extra('<div class="btns"><button class="btn ghost sm" id="hint">Ukázat hlídaná pole</button></div>'); e.querySelector('#hint').onclick = () => { hinted = true; paint(); x.msg('Nápověda zapnutá: nejvýš dvě hvězdičky.', 'info'); }; }
    x.msg('Klikni na figurku a pak na pole, kam má táhnout.', 'info');
    paint();
  }
});
function parBFS(st, stars, nb) {
  const idx = new Map(stars.map((s, i) => [s, i])), full = (1 << stars.length) - 1, N = new Map();
  const getN = s => { if (!N.has(s)) N.set(s, nb(s)); return N.get(s); };
  const seen = new Set([st * 4096]); let q = [[st, 0]], d = 0;
  while (q.length) {
    const nq = [];
    for (const [s, m] of q) {
      if (m === full) return d;
      for (const t of getN(s)) { const m2 = idx.has(t) ? m | 1 << idx.get(t) : m, k = t * 4096 + m2; if (!seen.has(k)) { seen.add(k); nq.push([t, m2]); } }
    }
    q = nq; d++;
  }
  return 99;
}

/* 2. Cesta jezdce */
MODES.push({
  id: 'jezdec', grp: 1, ic: 'N', name: 'Cesta jezdce', short: 'Doskoč jezdcem do cíle nejkratší cestou. Jezdec skáče do písmene L.',
  rules: 'Jezdec skáče do tvaru písmene L: dvě pole jedním směrem a jedno pole do strany. Přeskakuje figurky. Doskoč na oranžový kroužek co nejmenším počtem skoků. Pak se objeví další cíl. Černí pěšci berou šikmo dopředu (směrem dolů), takže na pole šikmo pod nimi nesmíš.',
  levels: [{c:5,d:[1,1]},{c:5,d:[2,2]},{c:6,d:[1,2]},{c:6,d:[3,3]},{c:6,d:[2,3],en:3},{c:6,d:[4,4]},{c:8,d:[3,4],en:4},{c:8,d:[2,5],en:6},{c:10,d:[3,5],en:7},{c:10,d:[4,6],en:9}],
  desc: L => `Doskoč do ${L.c} cílů. Každý cíl je ${L.d[0] === L.d[1] ? 'přesně ' + L.d[0] : L.d[0] + ' až ' + L.d[1]} ${pl(L.d[1], 'skok', 'skoky', 'skoků')} daleko.${L.en ? ' Vyhni se polím, která hlídají černí pěšci.' : ''}`,
  start(x) {
    const L = x.lv, r = x.rng, b = Array(64).fill('');
    let cur = -1;
    for (let i = 0; i < (L.en || 0); i++) put(b, 'p', r, s => (s >> 3) > 0 && (s >> 3) < 6);
    const danger = new Set(); for (let s = 0; s < 64; s++) if (C.attacked(b, s, 'b')) danger.add(s);
    for (let k = 0; k < 200 && cur < 0; k++) { const s = ri(r, 64); if (!b[s] && !danger.has(s)) cur = s; }
    const nb = s => rays(b, s, 'N').filter(t => !b[t] && !danger.has(t));
    const dist = s0 => { const d = new Map([[s0, 0]]), q = [s0]; while (q.length) { const s = q.shift(); for (const t of nb(s)) if (!d.has(t)) { d.set(t, d.get(s) + 1); q.push(t); } } return d; };
    let target = -1, need = 0, used = 0, done = 0, extra = 0, t0 = Date.now();
    const bd = x.board; b[cur] = 'N'; bd.pos = { ...emptyPos(), b };
    function next() {
      const d = dist(cur); let c = [...d].filter(([s, v]) => v >= L.d[0] && v <= L.d[1]);
      if (!c.length) c = [...d].filter(([s, v]) => v > 0).sort((a, b2) => b2[1] - a[1]).slice(0, 3);
      const [s, v] = c[ri(r, c.length)]; target = s; need = v; used = 0; paint();
    }
    function paint() {
      bd.marks = { [target]: 'flag' }; bd.cls = {}; if (L.en) danger.forEach(s => { if (!b[s]) bd.cls[s] = 'att'; }); bd.render();
      x.hud([['Cíl', `${done + 1}/${L.c}`], ['Skoky', `${used} / ${need}`], ['Navíc celkem', extra]]);
    }
    bd.movable = s => s === cur ? rays(b, cur, 'N').filter(t => !b[t]) : null;
    bd.onMove = (f, t) => {
      b[f] = ''; b[t] = 'N'; cur = t; used++; bd.last = { from: f, to: t }; snd.move();
      if (danger.has(t)) { bd.render(); bd.lock = true; x.msg('Jezdce sebral černý pěšec!', 'bad'); x.later(() => x.lose('Černý pěšec bere šikmo dopředu. Na tato pole nesmíš.'), 700); return; }
      if (t === target) {
        snd.ok(); extra += used - need; done++;
        x.msg(used === need ? 'Perfektní, nejkratší cesta!' : `V cíli! Šlo to za ${need}.`, used === need ? 'ok' : 'info');
        if (done >= L.c) { paint(); const s = (Date.now() - t0) / 1000; x.win(extra === 0 ? 3 : extra <= 3 ? 2 : 1, `Navíc jsi skočil ${extra}×. Čas ${Math.round(s)} s.`); return; }
        next(); return;
      }
      paint();
    };
    x.msg('Táhni jezdcem na oranžový kroužek.', 'info');
    next();
  }
});

/* 3. Kam může figurka */
const markRules = 'Klikáním označ pole. Druhým kliknutím značku zrušíš. Pak stiskni Zkontrolovat. Zelená pole máš správně, červená špatně a oranžová jsi vynechal.';
MODES.push({
  id: 'tahy', grp: 1, ic: 'Q', name: 'Kam může figurka', short: 'Označ všechna pole, kam může vybraná figurka táhnout.',
  rules: markRules + ' Figurka nemůže na pole vlastní figurky. Soupeřovu figurku může sebrat. Pozor na vazbu a šach: tah, po kterém by byl vlastní král v šachu, není povolený.',
  levels: [{p:'R'},{p:'B'},{p:'N'},{p:'Q'},{p:'K'},{p:'P'},{p:'R',own:2,en:2},{p:'B',own:2,en:2},{p:'N',own:3,en:3},{p:'Q',own:3,en:3},{p:'P',own:1,en:3},{p:'K',en:3},{pin:1},{chk:1}],
  desc: L => L.pin ? 'Vybraná figurka stojí před svým králem. Smí vůbec táhnout? Označ všechna povolená pole.' : L.chk ? 'Bílý král je v šachu! Označ pole, kam smí vybraná figurka táhnout, aby šach odvrátila.' : `Figurka: <b>${NOM[L.p]}</b>. Označ všechna pole, kam může táhnout${L.own || L.en ? ' (pozor na ostatní figurky)' : ''}.`,
  start(x) { markGame(x, () => tahyRound(x.lv, x.rng), 3); }
});
function tahyRound(L, r) {
  for (let k = 0; k < 500; k++) {
    const p = emptyPos(), b = p.b; let s;
    if (L.pin || L.chk) {
      const ks = put(b, 'K', r);
      if (L.pin) {
        const [dr, df] = C.AL[ri(r, 8)], kr = ks >> 3, kf = ks & 7, i = 1 + ri(r, 2), j = i + 1 + ri(r, 3);
        const ok = n => kr + dr * n >= 0 && kr + dr * n < 8 && kf + df * n >= 0 && kf + df * n < 8;
        if (!ok(j)) continue;
        s = (kr + dr * i) * 8 + kf + df * i; const es = (kr + dr * j) * 8 + kf + df * j;
        const diag = dr && df, pt = 'RBNQP'[ri(r, 5)];
        if (pt === 'P' && !midRank(s)) continue;
        b[s] = pt; b[es] = diag ? 'bq'[ri(r, 2)] : 'rq'[ri(r, 2)];
        for (let n = 0; n < 3; n++) put(b, 'pnb'[ri(r, 3)], r, midRank);
        p.ep = -1;
      } else {
        put(b, 'QRBN'[ri(r, 4)], r); put(b, 'RBN'[ri(r, 3)], r); for (let n = 0; n < 3; n++) put(b, 'pnbrq'[ri(r, 5)], r, midRank);
        if (!C.inCheck(p, 'w')) continue;
        const cands = []; for (let q = 0; q < 64; q++) if (b[q] && b[q] !== 'K' && C.colorOf(b[q]) === 'w' && C.legalMoves(p, q).length) cands.push(q);
        if (!cands.length) continue; s = cands[ri(r, cands.length)];
      }
    } else {
      s = put(b, L.p, r, L.p === 'P' ? midRank : null);
      if (L.p === 'P' && r() < .5 && !b[48 + (s & 7)]) { b[s] = ''; s = 48 + (s & 7); b[s] = 'P'; }
      for (let n = 0; n < (L.own || 0); n++) put(b, 'PN'[ri(r, 2)], r, midRank);
      for (let n = 0; n < (L.en || 0); n++) put(b, L.p === 'P' ? 'pnb'[ri(r, 3)] : 'pnbr'[ri(r, 4)], r, q => midRank(q) && (L.p !== 'P' || Math.abs((q >> 3) - (s >> 3)) <= 2));
    }
    if (C.inCheck(p, 'b') || (!L.chk && C.inCheck(p, 'w'))) continue;
    const ans = new Set(C.legalMoves(p, s).map(m => m.to));
    if (!L.pin && !ans.size) continue;
    return { pos: p, sel: s, ans };
  }
}

/* 4. Ohrožená pole */
MODES.push({
  id: 'utok', grp: 2, ic: 'B', name: 'Ohrožená pole', short: 'Najdi všechna pole, která hlídají černé figurky.',
  rules: markRules + ' Označ všechna pole, na kterých by černá figurka mohla něco sebrat. Pole s černými figurkami neoznačuj. Pole s bílými figurkami ano, jsou v ohrožení. Pozor: pěšec ohrožuje šikmo dopředu, ne rovně. Černí pěšci jdou směrem dolů.',
  levels: [{en:'r'},{en:'b'},{en:'n'},{en:'q'},{en:'ppp'},{en:'k'},{en:'rn'},{en:'bpp',wh:2},{en:'qn',wh:2},{en:'rbp',wh:3},{en:'qrn',wh:3},{en:'qrbnpp',wh:3}],
  desc: L => `Černé figurky: ${[...L.en].map(c => NOM[c.toUpperCase()]).join(', ')}. Označ všechna pole, která ohrožují.${L.wh ? ' Bílé figurky jim stojí v cestě.' : ''}`,
  start(x) {
    const L = x.lv, r = x.rng;
    markGame(x, () => {
      const p = emptyPos(), b = p.b;
      for (const c of L.en) put(b, c, r, c === 'p' ? q => (q >> 3) > 0 && (q >> 3) < 7 : q => (q & 7) > 0 && (q & 7) < 7 && (q >> 3) > 0 && (q >> 3) < 7);
      for (let i = 0; i < (L.wh || 0); i++) put(b, 'PNB'[ri(r, 3)], r, midRank);
      const ans = new Set(); for (let s = 0; s < 64; s++) if (C.colorOf(b[s]) !== 'b' && C.attacked(b, s, 'b')) ans.add(s);
      return { pos: p, sel: -1, ans };
    }, 3);
  }
});

function markGame(x, gen, rounds) {
  const bd = x.board; let round = 0, errs = 0, perfect = 0, cur, picks, checked;
  function start() {
    cur = gen(); picks = new Set(); checked = false;
    bd.pos = cur.pos; bd.sel = cur.sel; bd.marks = {}; bd.cls = {}; bd.render();
    x.hud([['Kolo', `${round + 1}/${rounds}`], ['Chyby', errs]]);
    x.msg('Označ pole a stiskni Zkontrolovat.', 'info');
    const e = x.extra('<div class="btns"><button class="btn" id="chk">Zkontrolovat</button></div>');
    e.querySelector('#chk').onclick = check;
  }
  bd.onClick = s => {
    if (checked || s === cur.sel) return;
    if (picks.has(s)) picks.delete(s); else picks.add(s);
    bd.marks = {}; picks.forEach(q => bd.marks[q] = 'pick'); bd.render();
  };
  function check() {
    checked = true; let wrong = 0, miss = 0; bd.cls = {}; bd.marks = {};
    picks.forEach(s => { if (cur.ans.has(s)) bd.cls[s] = 'ok'; else { bd.cls[s] = 'bad'; wrong++; } });
    cur.ans.forEach(s => { if (!picks.has(s)) { bd.cls[s] = 'miss'; miss++; } });
    bd.render(); const n = wrong + miss; errs += n; round++;
    x.hud([['Kolo', `${round}/${rounds}`], ['Chyby', errs]]);
    if (!n) { perfect++; snd.ok(); x.msg(cur.ans.size ? 'Přesně tak!' : 'Správně, figurka nesmí táhnout vůbec!', 'ok'); }
    else { snd.bad(); x.msg(`${wrong ? 'Špatně označeno: ' + wrong + '. ' : ''}${miss ? 'Vynecháno: ' + miss + '.' : ''}`, 'bad'); }
    const last = round >= rounds;
    const e = x.extra(`<div class="btns"><button class="btn" id="nx">${last ? 'Výsledek' : 'Další kolo'}</button></div>`);
    e.querySelector('#nx').onclick = () => {
      if (!last) return start();
      if (perfect * 2 < rounds) return x.lose(`Bez chyby jsi měl ${perfect} z ${rounds} kol. Zkus to ještě jednou.`);
      x.win(errs === 0 ? 3 : errs <= 2 ? 2 : 1, `Chyby: ${errs}. Bez chyby ${perfect} z ${rounds} kol.`);
    };
  }
  start();
}

/* 5. Sněz je všechny */
MODES.push({
  id: 'sezer', grp: 1, ic: 'N', name: 'Sněz je všechny', short: 'Každým tahem musíš něco sebrat. Sněz všechny černé figurky.',
  rules: 'Každý tah musí být braní. Černé figurky se nehýbou. Když už nemůžeš nic sebrat a na šachovnici ještě něco zbylo, prohráváš. Od desáté úrovně platí kouzlo: tvoje figurka se změní v tu, kterou právě snědla.',
  levels: [{p:'R',n:3},{p:'B',n:3},{p:'Q',n:4},{p:'N',n:3},{p:'R',n:5},{p:'B',n:5},{p:'N',n:5},{p:'Q',n:7},{p:'K',n:5},{ch:1,p:'R',n:4},{ch:1,p:'N',n:5},{ch:1,p:'Q',n:6},{ch:1,p:'B',n:7},{ch:1,p:'N',n:8}],
  desc: L => `Začínáš jako ${NOM[L.p]}. Sněz ${L.n} ${pl(L.n, 'figurku', 'figurky', 'figurek')}, každým tahem jednu.${L.ch ? ' <b>Kouzlo:</b> po každém braní se změníš v sebranou figurku.' : ''}`,
  start(x) {
    const L = x.lv, r = x.rng; let g = null;
    for (let k = 0; k < 3000 && !g; k++) g = gen();
    function gen() {
      const st = ri(r, 64), path = [], types = []; let cur = st, t = L.p; const b = Array(64).fill('');
      for (let i = 0; i < L.n; i++) {
        b[cur] = 'X';
        const d = rays(b, cur, t).filter(q => !b[q] && !path.includes(q));
        b[cur] = '';
        if (!d.length) return null;
        const q = d[ri(r, d.length)]; path.push(q);
        const nt = L.ch ? 'NBRQK'[ri(r, 5)] : 'P'; types.push(nt);
        b[q] = 'Y'; if (L.ch) t = nt; cur = q;
      }
      // ověření se všemi kameny na šachovnici
      const v = Array(64).fill(''); path.forEach((q, i) => v[q] = types[i].toLowerCase());
      let c = st, tt = L.p;
      for (let i = 0; i < L.n; i++) { if (!rays(v, c, tt).includes(path[i])) return null; v[path[i]] = ''; c = path[i]; if (L.ch) tt = types[i]; }
      path.forEach((q, i) => v[q] = types[i].toLowerCase());
      if (rays(v, st, L.p).filter(q => v[q]).length < (L.n > 3 ? 2 : 1)) return null;
      return { st, b: v };
    }
    if (!g) return x.msg('Úlohu se nepodařilo připravit.', 'bad');
    const b = g.b.slice(); let cur = g.st, t = L.p, left = L.n; b[cur] = t;
    const bd = x.board; bd.pos = { ...emptyPos(), b };
    const caps = () => rays(b, cur, t).filter(q => C.colorOf(b[q]) === 'b');
    const paint = () => { bd.render(); x.hud([['Zbývá', left], ['Jsi', NOM[t]]]); };
    bd.movable = s => s === cur ? caps() : null;
    bd.onMove = (f, q) => {
      const eaten = b[q].toUpperCase(); b[f] = ''; if (L.ch) t = eaten; b[q] = t; cur = q; left--; bd.last = { from: f, to: q }; snd.move();
      paint();
      if (!left) { const s = x.tries === 0 ? 3 : x.tries === 1 ? 2 : 1; return x.win(s, x.tries ? `Povedlo se na ${x.tries + 1}. pokus.` : 'Napoprvé, bez chyby!'); }
      if (L.ch) x.msg(`Teď jsi ${NOM[t]}.`, 'info');
      if (!caps().length) { bd.lock = true; x.msg('Už nemáš co sebrat…', 'bad'); x.later(() => x.lose('Zkus si cestu nejdřív promyslet od konce.'), 800); }
    };
    x.msg('Každý tah musí něco sebrat.', 'info');
    paint();
  }
});

/* 6. Souřadnice */
MODES.push({
  id: 'souradnice', grp: 2, ic: 'P', name: 'Souřadnice', short: 'Rychle najdi pole podle jména, třeba e4 nebo c7.',
  rules: 'Každé pole má jméno: písmeno sloupce (a až h) a číslo řady (1 až 8). Stiskni Start a klikej na pole, které se objeví nahoře. Musíš jich stihnout dost, než doběhne čas. V pozdějších úrovních popisky zmizí a šachovnice se otočí na stranu černého.',
  levels: [{n:8,half:1,lab:1,side:'w',t:40},{n:12,lab:1,side:'w',t:40},{n:12,lab:0,side:'w',t:40},{n:16,lab:0,side:'w',t:35},{n:10,lab:1,side:'b',t:40},{n:12,lab:0,side:'b',t:40},{n:14,lab:0,side:'r',t:40},{n:10,rev:1,lab:1,side:'w',t:40},{n:12,rev:1,lab:0,side:'r',t:40},{n:22,lab:0,side:'r',t:35}],
  desc: L => L.rev ? `Na šachovnici se rozsvítí pole. Vyber jeho správné jméno. Cíl: ${L.n} správně za ${L.t} s.${L.lab ? '' : ' Bez popisků!'}` : `Klikni na pole podle jména. Cíl: ${L.n} správně za ${L.t} s.${L.half ? ' Pouze levá polovina šachovnice.' : ''}${L.lab ? '' : ' Bez popisků!'}${L.side === 'b' ? ' Hraješ za černé.' : L.side === 'r' ? ' Šachovnice se otáčí.' : ''}`,
  noVar: true,
  start(x) {
    const L = x.lv, r = mulberry(Date.now() & 0xffffffff), bd = x.board;
    bd.labels = !!L.lab; bd.flip = L.side === 'b'; bd.pos = emptyPos(); bd.render();
    let good = 0, errs = 0, target = -1, left = L.t * 10, running = false;
    const hud = () => x.hud([['Správně', `${good}/${L.n}`], ['Chyby', errs], ['Čas', Math.ceil(left / 10) + ' s']]);
    hud();
    const e = x.extra('<div class="ask" id="ask"' + (L.rev ? ' hidden' : '') + '>?</div><div id="op"></div><div class="tbar"><i id="tb" style="width:100%"></i></div><div class="btns"><button class="btn" id="go">Start</button></div>');
    e.querySelector('#go').onclick = function () { this.remove(); running = true; next();
      x.every(() => { left--; $('#tb').style.width = (left / L.t / 10 * 100) + '%'; if (left % 10 === 0) hud(); if (left <= 0) { running = false; x.lose(`Stihl jsi ${good} z ${L.n}. Příště to půjde rychleji!`); } }, 100); };
    function pick() { let s; do { s = ri(r, 64); } while (s === target || (L.half && (s & 7) > 3)); return s; }
    function next() {
      target = pick();
      if (L.side === 'r') bd.flip = r() < .5;
      bd.cls = {}; bd.marks = {};
      if (L.rev) {
        bd.cls[target] = 'lit'; $('#ask').textContent = '?';
        const opts = new Set([target]); while (opts.size < 4) { const s = pick(); if ((s & 7) === (target & 7) || (s >> 3) === (target >> 3) || r() < .3) opts.add(s); }
        $('#op').innerHTML = '<div class="opts">' + shuffle([...opts], r).map(s => `<button data-s="${s}">${C.sqName(s)}</button>`).join('') + '</div>';
        $('#op').querySelectorAll('button').forEach(btn => btn.onclick = () => answer(+btn.dataset.s));
      } else $('#ask').textContent = C.sqName(target);
      bd.render();
    }
    function answer(s) {
      if (!running) return;
      if (s === target) { good++; snd.ok(); x.msg('Ano!', 'ok'); if (good >= L.n) { running = false; hud(); return x.win(errs === 0 ? 3 : errs <= 2 ? 2 : 1, `${good} polí, chyby: ${errs}.`); } next(); }
      else {
        errs++; snd.bad(); x.msg(L.rev ? `To je ${C.sqName(target)}.` : `To bylo ${C.sqName(s)}.`, 'bad');
        if (!L.rev) { bd.cls = { [s]: 'bad' }; bd.marks = { [s]: C.sqName(s) }; bd.render(); x.later(() => { bd.cls = {}; bd.marks = {}; bd.render(); }, 600); }
        else next();
      }
      hud();
    }
    bd.onClick = s => { if (running && !L.rev) answer(s); };
  }
});

/* 7.–10. Úlohy ze sbírky */
function mirror(p) { const q = emptyPos(); for (let s = 0; s < 64; s++) { const c = p.b[s]; q.b[s ^ 56] = c ? (c < 'a' ? c.toLowerCase() : c.toUpperCase()) : ''; } q.turn = C.opp(p.turn); return q; }
const mirSol = s => C.sqName(C.sqIdx(s.slice(0, 2)) ^ 56) + C.sqName(C.sqIdx(s.slice(2, 4)) ^ 56) + s.slice(4);
const uciOf = m => C.sqName(m.from) + C.sqName(m.to) + (m.promo || '');
const byUci = (p, u) => C.legalMoves(p).find(m => uciOf(m) === u) || C.legalMoves(p).find(m => uciOf(m) === u.slice(0, 4) + 'Q');
const matW = b => b.reduce((a, p) => a + (p && p !== 'X' ? (C.colorOf(p) === 'w' ? 1 : -1) * PV[p.toUpperCase()] : 0), 0);
function puzzleMode(def) {
  return Object.assign({
    start(x) {
      const set = (PZ[def.set] || [])[x.li] || [], r = x.rng, bd = x.board;
      const list = shuffle(set.slice(), r).slice(0, def.per);
      let i = 0, errs = 0, failed = 0, tryN = 0, stage = 0, k = 0, pos, sol, line, flip, me, m0;
      function load() {
        const P = list[i]; flip = !P.w && x.li >= 2 && r() < .45;
        pos = C.parseFEN(P.fen); sol = P.sol || []; line = (P.line || []).map(u => u.split('|'));
        if (flip) { pos = mirror(pos); sol = sol.map(mirSol); line = line.map(a => a.map(mirSol)); }
        tryN = 0; stage = 0; k = 0; me = pos.turn; m0 = matW(pos.b) * (me === 'w' ? 1 : -1);
        bd.size(P.w || 8); bd.flip = flip; bd.pos = pos; bd.last = null; bd.cls = {}; bd.marks = {}; bd.check = -1; bd.lock = false; bd.render();
        x.hud([['Úloha', `${i + 1}/${list.length}`], ['Chyby', errs]]);
        x.msg(`Hraje ${me === 'w' ? 'bílý' : 'černý'}${P.w ? ` na šachovnici ${P.w}×${P.w}` : ''}. ${def.ask}`, 'info');
      }
      const chk = () => { bd.check = C.inCheck(bd.pos) ? C.kingSq(bd.pos.b, bd.pos.turn) : -1; };
      const isGood = (before, after, m) => line.length ? line[k].includes(uciOf(m)) || line[k].includes(uciOf(m).slice(0, 4)) || C.isMate(after) : def.check(before, after, m, C.sqName(m.from) + C.sqName(m.to), sol, stage);
      bd.movable = s => bd.pos.turn === me ? legalTo(bd.pos, s) : null;
      bd.onMove = (f, t) => {
        const m = findMove(bd.pos, f, t); if (!m) return bd.render();
        const before = bd.pos, after = C.make(before, m);
        const correct = isGood(before, after, m);
        bd.pos = after; bd.last = m; chk(); bd.render(); snd.move();
        if (!correct) {
          errs++; tryN++; snd.bad(); bd.lock = true;
          x.msg(tryN >= 2 ? 'Ani tohle není ono. Ukážu ti správný tah.' : (k > 0 ? 'Tohle výhodu nedotáhne. Zkus jiný tah.' : 'To není ono. Zkus to znovu.'), 'bad');
          x.later(() => {
            bd.pos = before; bd.last = null; chk(); bd.lock = false;
            if (tryN >= 2) { failed++; bd.cls = {}; const mm = C.legalMoves(before).find(q => isGood(before, C.make(before, q), q)); if (mm) { bd.cls[mm.from] = 'hint'; bd.cls[mm.to] = 'hint'; } bd.render(); x.msg('Správný tah je vyznačený zeleně. Zahraj ho.', 'info'); tryN = -99; }
            else bd.render();
            x.hud([['Úloha', `${i + 1}/${list.length}`], ['Chyby', errs]]);
          }, 900);
          return;
        }
        bd.cls = {};
        if (!line.length) {
          if (def.after && stage === 0 && def.after(x, after, m)) { stage = 1; return; }
          return solved(after, m);
        }
        if (k === 0 && def.onKey) def.onKey(bd, after, m);
        k++; tryN = 0;
        if (k >= line.length || C.isMate(after)) return solved(after, m);
        // počítač odpoví nejlepším tahem (spočítaným předem do hloubky)
        bd.lock = true; x.msg(k === 1 ? `${def.key || 'Dobrý tah!'} ${def.wait || 'Soupeř hledá nejlepší obranu…'}` : 'Ano! Soupeř odpovídá…', 'ok');
        x.later(() => {
          const rm = byUci(bd.pos, line[k][0]); if (!rm) return solved(bd.pos, m);
          bd.pos = C.make(bd.pos, rm); bd.last = rm; chk(); bd.cls = {}; bd.render(); snd.move(); k++;
          if (k >= line.length) return solved(bd.pos, rm);
          bd.lock = false; x.msg(def.next || 'Soupeř se brání. Dotáhni výhodu do konce!', 'info');
        }, 750);
      };
      function solved(after, m) {
        snd.ok(); bd.lock = true;
        if (def.show) def.show(bd, after, m, list[i], flip);
        const gain = matW(after.b) * (me === 'w' ? 1 : -1) - m0;
        x.msg(def.good + (line.length && gain > 0 ? ` Získal jsi ${gain} ${pl(gain, 'bod', 'body', 'bodů')} materiálu.` : ''), 'ok'); i++;
        x.later(() => {
          if (i < list.length) return load();
          if (failed * 2 > list.length) return x.lose(`Vyřešeno ${list.length - failed} z ${list.length}. Zkus to znovu.`);
          x.win(errs === 0 ? 3 : errs <= 2 ? 2 : 1, `Úloh: ${list.length}, chyby: ${errs}.`);
        }, 1700);
      }
      x.solved = solved;
      if (!list.length) return x.msg('Úlohy chybí.', 'bad');
      load();
    }
  }, def);
}
const setDesc = sp => `<b>${sp}</b>`;
MODES.push(puzzleMode({
  id: 'volna', grp: 5, ic: 'R', name: 'Volná figurka', short: 'Najdi figurku, kterou můžeš sebrat zadarmo. Pozor na kryté figurky!',
  rules: 'Materiál je na začátku vyrovnaný. Jedna soupeřova figurka je ale volná: nikdo ji nekryje, nebo má větší cenu než ta, kterou ji bereš. Seber ji. Ostatní braní jsou pasti, soupeř by ti figurku vzal zpět. Počítač za soupeře odpovídá nejlepším tahem, takže úloha končí, až je zisk jistý. První úrovně jsou na malé šachovnici. Hodnota figurek: pěšec 1, jezdec a střelec 3, věž 5, dáma 9.',
  set: 'volna', per: 4, ask: 'Která figurka je zadarmo?', good: 'Ano, ta byla zadarmo!', key: 'Sebráno!',
  levels: [...Array(10)].map((_, i) => ({ i })),
  desc: (L, i) => ['Šachovnice 5×5: věž a střelec proti věži a jezdci.', 'Šachovnice 5×5: dáma a jezdec proti dámě a střelci.', 'Šachovnice 6×6: věž a jezdec.', 'Šachovnice 6×6: dáma a střelec.', 'Šachovnice 6×6: věž, střelec a jezdec na každé straně.', 'Věž a jezdec s pěšci.', 'Dáma a střelec s pěšci.', 'Věž, střelec a jezdec s pěšci.', 'Skoro plná pozice.', 'Plná pozice, pastí je hodně.'][i]
}));
MODES.push(puzzleMode({
  id: 'vidlicka', grp: 5, ic: 'N', name: 'Vidlička', short: 'Napadni jedním tahem dvě figurky najednou. Soupeř zachrání jen jednu.',
  rules: 'Vidlička je tah, kterým napadneš dvě soupeřovy figurky naráz. Materiál je na začátku vyrovnaný, takže vyhraná figurka rozhodne. Najdi vidličku. Počítač pak za soupeře zahraje nejlepší obranu a ty seber, co zůstalo nekryté. Úloha končí, až máš figurku opravdu v kapse. První úrovně jsou na malé šachovnici.',
  set: 'vidlicka', per: 4, ask: 'Najdi vidličku.', good: 'Vidlička vyšla!', key: 'Vidlička!', next: 'Teď seber figurku, kterou soupeř nezachránil.',
  levels: [...Array(10)].map((_, i) => ({ i })),
  desc: (L, i) => ['Šachovnice 5×5: jezdec napadne krále a věž.', 'Šachovnice 5×5: jezdec proti dámě.', 'Šachovnice 6×6: jezdcova vidlička.', 'Šachovnice 6×6: vidlička střelcem.', 'Šachovnice 6×6: vidlička dámou.', 'Jezdec s pěšci na velké šachovnici.', 'Vidlička pěšcem.', 'Jezdec v pozici s dámami.', 'Vidličku dává kterákoli figurka.', 'Plná pozice, vidlička je dobře schovaná.'][i],
  onKey(bd, after, m) { C.attacksFrom(after.b, m.to).forEach(s => { const q = after.b[s]; if (q && q !== 'X' && C.colorOf(q) !== C.colorOf(after.b[m.to])) bd.cls[s] = 'tgt'; }); bd.render(); }
}));
const mateCheck = (b, a) => C.isMate(a);
MODES.push(puzzleMode({
  id: 'mat1', grp: 5, ic: 'Q', name: 'Mat jedním tahem', short: 'Najdi tah, po kterém soupeřův král nemá kam utéct.',
  rules: 'Mat je šach, ze kterého se král nemůže dostat. Nemůže uhnout, nikdo ho nezakryje a útočící figurku nejde sebrat. Najdi jeden tah, který dá mat. Od třetí úrovně občas hraješ za černé.',
  set: 'mat1', per: 4, ask: 'Dej mat jedním tahem.', good: 'Mat!',
  levels: ['D','V','2V','D+J','V+S','J+S','D+V+J','2V+S','plná','velká'].map(t => ({ t })),
  desc: (L, i) => ['Dáma a král proti osamělému králi.', 'Věž a král proti osamělému králi.', 'Dvě věže.', 'Dáma a jezdec, soupeř má pěšce.', 'Věž a střelec, soupeř se brání.', 'Jezdec a střelec, tady hledej pečlivě.', 'Dáma, věž a jezdec proti více figurkám.', 'Dvě věže a střelec proti dámě.', 'Plná pozice s mnoha figurkami.', 'Velké pozice, mat je dobře schovaný.'][i],
  check: mateCheck
}));
MODES.push(puzzleMode({
  id: 'mat2', grp: 5, ic: 'K', name: 'Mat dvěma tahy', short: 'Připrav mat: první tah, odpověď soupeře, pak matuješ.',
  rules: 'Máš dva tahy na mat. První tah musí soupeře zahnat tak, že ať odpoví jakkoli, druhým tahem dáš mat. Počítač za soupeře odpoví nejlepší obranou. První tah nemusí být šach, často je to tichý tah, který králi vezme poslední únik.',
  set: 'mat2', per: 3, ask: 'Mat dvěma tahy: zahraj první tah.', good: 'Mat ve dvou tazích!',
  levels: ['D','V','2V','D+V','D+J','V+S','D+S','2V+J','D+V+S'].map(t => ({ t })),
  desc: (L, i) => ['Dáma proti osamělému králi.', 'Věž proti králi s pěšcem.', 'Dvě věže.', 'Dáma a věž.', 'Dáma a jezdec.', 'Věž a střelec.', 'Dáma a střelec proti věži.', 'Dvě věže a jezdec.', 'Dáma, věž a střelec proti silné obraně.'][i],
  check: (b, a, m, code, sol, stage) => stage === 0 ? sol.includes(code) || sol.includes(code + m.promo) : C.isMate(a),
  after(x, after) {
    const bd = x.board; bd.lock = true; x.msg('Dobrý tah! Soupeř odpovídá…', 'ok');
    x.later(() => {
      const reps = C.legalMoves(after); let best = reps[0], bc = 99;
      for (const r2 of reps) { const n = C.make(after, r2); const c = C.legalMoves(n).filter(q => C.isMate(C.make(n, q))).length; if (c < bc) { bc = c; best = r2; } }
      bd.pos = C.make(after, best); bd.last = best; bd.check = C.inCheck(bd.pos) ? C.kingSq(bd.pos.b, bd.pos.turn) : -1; bd.lock = false; bd.render(); snd.move();
      x.msg('Teď dej mat!', 'info');
    }, 700);
    return true;
  }
}));

/* 11. Mat osamělému králi */
/* přesný výpočet koncovky král + figurka proti králi na malé šachovnici (tabulka vzdáleností k matu) */
const KXK = {};
function kxkTable(w, T) {
  const id = w + T; if (KXK[id]) return KXK[id];
  const R = region(w, w), n = R.length, at = new Map(R.map((s, i) => [s, i])), base = walls(w, w), N = n * n * n;
  const ix = (a, b, c) => (a * n + b) * n + c;
  const W = new Int16Array(N).fill(-1), B = new Int16Array(N).fill(-1), okW = new Uint8Array(N), okB = new Uint8Array(N);
  const sucW = new Array(N), sucB = new Array(N);
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) {
    if (a === b || a === c || b === c) continue;
    const A = R[a], Cc = R[c]; if (Math.abs((A >> 3) - (Cc >> 3)) <= 1 && Math.abs((A & 7) - (Cc & 7)) <= 1) continue;
    const bb = base.slice(); bb[A] = 'K'; bb[R[b]] = T; bb[Cc] = 'k'; const k = ix(a, b, c);
    const pw = { b: bb, turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: '' };
    if (!C.inCheck(pw, 'b')) { okW[k] = 1; sucW[k] = C.legalMoves(pw).map(m => { const t = at.get(m.to); return m.from === A ? ix(t, b, c) : ix(a, t, c); }); }
    const pb = { ...pw, turn: 'b' };
    if (!C.inCheck(pb, 'w')) {
      okB[k] = 1; const ms = C.legalMoves(pb);
      if (!ms.length) { if (C.inCheck(pb, 'b')) B[k] = 0; sucB[k] = []; }
      else sucB[k] = ms.map(m => m.to === R[b] ? -2 : ix(a, b, at.get(m.to)));
    }
  }
  for (let p = 1, ch = true; ch && p < 400; p += 2) {
    ch = false;
    for (let k = 0; k < N; k++) if (okW[k] && W[k] < 0 && sucW[k].some(t => B[t] === p - 1)) { W[k] = p; ch = true; }
    for (let k = 0; k < N; k++) if (okB[k] && B[k] < 0 && sucB[k].length && sucB[k].every(t => t >= 0 && W[t] >= 0 && W[t] <= p)) { B[k] = p + 1; ch = true; }
  }
  const key = pos => ix(at.get(pos.b.indexOf('K')), at.get(pos.b.indexOf(T)), at.get(pos.b.indexOf('k')));
  return (KXK[id] = { W, B, key, has: pos => pos.b.indexOf(T) >= 0 && pos.b.filter(c => c && c !== 'X').length === 3 });
}
MODES.push({
  id: 'konec', grp: 6, ic: 'K', name: 'Dej mat králi', short: 'Zatlač osamělého krále k okraji a dej mu mat proti počítači.',
  rules: 'Proti tobě hraje počítač jen s králem a brání se, jak nejlépe umí. Zatlač ho ke kraji šachovnice a dej mat v daném počtu tahů. Na malých šachovnicích počítač zná přesně nejrychlejší mat i nejlepší obranu, takže víš, o kolik tahů jsi byl pomalejší. Pozor na pat: když král nemá kam táhnout a není v šachu, je to remíza. Nenechávej figurky nekryté vedle krále.',
  noVar: false,
  levels: [{w:'Q',n:5},{w:'R',n:5},{w:'Q',n:6},{w:'QQ',lim:10},{w:'QR',lim:12},{w:'R',n:6},{w:'RR',lim:16},{w:'Q',lim:20},{w:'R',lim:32},{w:'BB',lim:45}],
  desc: L => `Máš ${L.w.split('').map(c => NOM[c]).join(' a ').replace('dáma a dáma', 'dvě dámy').replace('věž a věž', 'dvě věže').replace('střelec a střelec', 'dva střelce')} a krále${L.n ? ` na šachovnici ${L.n}×${L.n}. Počítač se brání dokonale` : `. Dej mat do ${L.lim} tahů`}.`,
  start(x) {
    const L = x.lv, r = x.rng, bd = x.board, S = L.n || 8, T = L.n ? kxkTable(L.n, L.w) : null; let pos, opt = 0, lim = L.lim;
    bd.size(S);
    if (T) {
      const R = region(S, S); let bestD = 0, cands = [];
      for (let k = 0; k < 400; k++) {
        const p = emptyPos(); p.b = walls(S, S); const sh = shuffle(R.slice(), r); p.b[sh[0]] = 'K'; p.b[sh[1]] = L.w; p.b[sh[2]] = 'k';
        const v = T.W[T.key(p)]; if (v < 0) continue; if (C.attacked(p.b, sh[1], 'b') && !C.attacked(p.b, sh[1], 'w')) continue;
        cands.push([p, v]); if (v > bestD) bestD = v;
      }
      cands = cands.filter(c => c[1] >= bestD * .7); [pos, opt] = cands[ri(r, cands.length)]; opt = (opt + 1) / 2; lim = opt + Math.max(3, Math.ceil(opt * .6));
    } else for (let k = 0; k < 1000; k++) {
      const p = emptyPos(), b = p.b;
      const bk = (2 + ri(r, 4)) * 8 + 2 + ri(r, 4); b[bk] = 'k';
      put(b, 'K', r); for (const c of L.w) put(b, c, r, c === 'B' ? s => !b.includes('B') || ((s >> 3) + (s & 7)) % 2 !== ((b.indexOf('B') >> 3) + (b.indexOf('B') & 7)) % 2 : null);
      const wk = b.indexOf('K'); if (Math.abs((wk >> 3) - (bk >> 3)) <= 1 && Math.abs((wk & 7) - (bk & 7)) <= 1) continue;
      if (C.inCheck(p, 'b') || C.attacksFrom(b, bk).some(s => b[s] && b[s] !== 'K' && !C.attacked(b, s, 'w'))) continue;
      pos = p; break;
    }
    let n = 0, hinted = false; bd.pos = pos;
    const hud = () => x.hud(T ? [['Tah', `${n}/${lim}`], ['Nejrychlejší mat', `${opt} ${pl(opt, 'tah', 'tahy', 'tahů')}`]] : [['Tah', `${n}/${lim}`]]);
    const paint = () => { bd.check = C.inCheck(bd.pos) ? C.kingSq(bd.pos.b, bd.pos.turn) : -1; bd.render(); hud(); };
    const exact = p => T && T.has(p);
    // černý: nejdelší odpor podle tabulky, jinak hluboký výpočet
    function blackMove() {
      const p = bd.pos;
      if (exact(p)) {
        let best = null, bv = -1;
        for (const m of C.legalMoves(p)) { const a = C.make(p, m); if (!exact(a)) return Promise.resolve(m); const v = T.W[T.key(a)]; if (v < 0) return Promise.resolve(m); if (v > bv) { bv = v; best = m; } }
        return Promise.resolve(best);
      }
      return think(p, { depth: 7, time: 1500 });
    }
    function whiteHint() {
      const p = bd.pos;
      if (exact(p)) { let best = null, bv = 1e9; for (const m of C.legalMoves(p)) { const a = C.make(p, m); if (C.isMate(a)) return Promise.resolve(m); if (!exact(a)) continue; const v = T.B[T.key(a)]; if (v >= 0 && v < bv) { bv = v; best = m; } } return Promise.resolve(best); }
      return think(p, { depth: 6, time: 1500 });
    }
    bd.movable = s => bd.pos.turn === 'w' ? legalTo(bd.pos, s) : null;
    bd.onMove = (f, t) => {
      const m = findMove(bd.pos, f, t); bd.pos = C.make(bd.pos, m); bd.last = m; bd.cls = {}; n++; snd.move(); paint();
      if (end()) return;
      bd.lock = true; x.msg('Černý hledá nejlepší obranu…', 'info');
      blackMove().then(bm => {
        if (!x.alive()) return;
        bd.pos = C.make(bd.pos, bm); bd.last = bm; bd.lock = false; snd.move(); paint();
        if (end()) return;
        let left = '';
        if (exact(bd.pos)) { const v = T.W[T.key(bd.pos)]; if (v > 0) left = ` Mat jde dát nejrychleji za ${(v + 1) / 2} ${pl((v + 1) / 2, 'tah', 'tahy', 'tahů')}.`; }
        x.msg(n >= lim ? '' : 'Jsi na tahu.' + left, 'info');
        if (n >= lim) x.lose(`Za ${lim} tahů se mat nepovedl. Zkus krále víc zatlačit ke kraji.`);
      });
    };
    function end() {
      const p = bd.pos;
      if (C.isMate(p)) {
        const s = T ? (n <= opt + 1 ? 3 : n <= opt + Math.ceil((lim - opt) / 2) ? 2 : 1) : (n <= lim * .6 ? 3 : n <= lim * .8 ? 2 : 1);
        x.win(hinted ? Math.min(2, s) : s, `Mat za ${n} ${pl(n, 'tah', 'tahy', 'tahů')}!${T ? ` Nejrychlejší možný mat byl za ${opt}.` : ''}`); return true;
      }
      if (!C.hasLegal(p)) { x.lose('Pat! Černý král nemá kam táhnout, ale není v šachu. To je remíza.'); return true; }
      if (C.insufficient(p.b) || !p.b.some(c => c && 'QRP'.includes(c)) && p.b.filter(c => c === 'B' || c === 'N').length < 2) { x.lose('Černý král ti sebral figurku a mat už dát nejde.'); return true; }
      return false;
    }
    const e = x.extra('<div class="btns"><button class="btn ghost sm" id="hint">Poradit tah</button></div>');
    e.querySelector('#hint').onclick = () => {
      if (bd.pos.turn !== 'w' || bd.lock) return; hinted = true;
      whiteHint().then(m => { if (!m || !x.alive()) return; bd.cls = { [m.from]: 'hint', [m.to]: 'hint' }; bd.render(); x.msg('Doporučený tah je zeleně. S nápovědou nejvýš dvě hvězdičky.', 'info'); });
    };
    x.msg(T ? `Jsi na tahu. Mat jde dát nejrychleji za ${opt} ${pl(opt, 'tah', 'tahy', 'tahů')}.` : 'Jsi na tahu. Zatlač krále ke kraji.', 'info');
    paint();
  }
});

/* 12. Pěšcová bitva */
MODES.push({
  id: 'pesci', grp: 6, ic: 'P', name: 'Pěšcová bitva', short: 'Jen pěšci proti pěšcům. Kdo první dojde na konec, vyhrává.',
  rules: 'Na šachovnici jsou jen pěšci. Pěšec jde rovně o jedno pole, z výchozí řady může o dvě. Bere šikmo dopředu. Platí i braní mimochodem. Vyhrává ten, kdo první dovede pěšce na poslední řadu. Kdo nemůže táhnout, prohrává.',
  noVar: true,
  levels: [{fen:'8/ppp5/8/8/8/8/PPP5/8',ai:{depth:1,noise:300}},{fen:'8/pppp4/8/8/8/8/PPPP4/8',ai:{depth:1,noise:120}},{fen:'8/pppppppp/8/8/8/8/PPPPPPPP/8',ai:{depth:1,noise:60}},{fen:'8/pppppppp/8/8/8/8/PPPPPPPP/8',ai:{depth:2,noise:20}},{fen:'8/pppppppp/8/8/8/8/PPPPPPPP/8',ai:{depth:3}},{fen:'8/pppppppp/8/8/8/8/1PPPPPP1/8',ai:{depth:3}},{fen:'8/pppppppp/8/8/8/8/PPPPPPPP/8',ai:{depth:5,time:1500}}],
  desc: (L, i) => `${(L.fen.match(/P/g) || []).length} bílých proti ${(L.fen.match(/p/g) || []).length} černým pěšcům. Soupeř: ${['začátečník', 'mírný', 'opatrný', 'šikovný', 'silný', 'silný, máš o dva pěšce méně', 'mistr'][i]}.`,
  start(x) {
    const L = x.lv, bd = x.board; bd.pos = C.parseFEN(L.fen + ' w - - 0 1'); bd.pos.variant = 'pawns';
    let n = 0;
    const paint = () => { bd.render(); x.hud([['Tah', n + 1]]); };
    bd.movable = s => bd.pos.turn === 'w' ? legalTo(bd.pos, s) : null;
    const over = () => {
      const p = bd.pos;
      if (p.b.slice(0, 8).includes('P')) { x.win(3, `Proměna! Vyhrál jsi za ${n} ${pl(n, 'tah', 'tahy', 'tahů')}.`); return true; }
      if (p.b.slice(56).includes('p')) { x.lose('Černý pěšec došel na konec dřív. Hlídej volné pěšce!'); return true; }
      if (!C.hasLegal(p)) { if (p.turn === 'w') x.lose('Nemáš žádný tah, prohráváš.'); else x.win(3, 'Černý nemá žádný tah. Vyhrál jsi!'); return true; }
      return false;
    };
    bd.onMove = (f, t) => {
      const m = findMove(bd.pos, f, t); bd.pos = C.make(bd.pos, m); bd.last = m; n++; snd.move(); paint();
      if (over()) return;
      bd.lock = true; x.msg('Černý přemýšlí…', 'info');
      think(bd.pos, Object.assign({ time: 1500 }, L.ai)).then(bm => { if (!x.alive()) return; bd.pos = C.make(bd.pos, bm); bd.last = bm; bd.lock = false; snd.move(); paint(); if (!over()) x.msg('Jsi na tahu.', 'info'); });
    };
    x.msg('Hraješ bílými zdola nahoru. Jsi na tahu.', 'info');
    paint();
  }
});

/* ================= NOVÉ REŽIMY ================= */
const region = (w, h) => { const a = []; for (let r = 8 - h; r < 8; r++) for (let f = 0; f < w; f++) a.push(r * 8 + f); return a; };
const walls = (w, h) => { const b = Array(64).fill(''); for (let s = 0; s < 64; s++) if ((s & 7) >= w || (s >> 3) < 8 - h) b[s] = 'X'; return b; };
const isDark = s => ((s >> 3) + (s & 7)) % 2 === 1;
const PV = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
function goodCaps(p) {
  const op = C.opp(p.turn);
  return C.legalMoves(p).filter(m => { const t = p.b[m.to]; if (!t) return false; const n = C.make(p, m); return !C.attacked(n.b, m.to, op) || C.VAL[t.toUpperCase()] > (C.VAL[p.b[m.from].toUpperCase()] || 1000) + 50; });
}
function randPos(r, w, bl, turn) {
  for (let k = 0; k < 400; k++) {
    const p = emptyPos(), b = p.b; p.turn = turn || 'w';
    const bk = put(b, 'k', r), wk = put(b, 'K', r);
    for (const c of w) put(b, c, r, s => c !== 'P' || ((s >> 3) > 1 && (s >> 3) < 7));
    for (const c of bl || '') put(b, c, r, s => c !== 'p' || ((s >> 3) > 0 && (s >> 3) < 6));
    if (Math.abs((wk >> 3) - (bk >> 3)) <= 1 && Math.abs((wk & 7) - (bk & 7)) <= 1) continue;
    if (C.inCheck(p, C.opp(p.turn))) continue;
    return p;
  }
  return null;
}
const fewOpts = (ans, cands, r, n = 4) => { const s = new Set([ans]); for (const c of shuffle(cands.slice(), r)) { if (s.size >= n) break; s.add(c); } return [...s].sort((a, b) => a - b); };

/* Kvíz s volbou odpovědi */
function quizGame(x, rounds, gen, opt) {
  opt = opt || {};
  const bd = x.board; let i = 0, errs = 0, good = 0, cur, lock = false, tmr = null, left = 0;
  const hud = () => x.hud([['Otázka', `${Math.min(i + 1, rounds)}/${rounds}`], ['Správně', good], ['Chyby', errs]].concat(opt.time ? [['Čas', left + ' s']] : []));
  function next() {
    cur = gen(i);
    bd.pos = cur.pos || emptyPos(); bd.cls = cur.cls || {}; bd.marks = cur.marks || {}; bd.flip = !!cur.flip; bd.check = cur.check == null ? -1 : cur.check; bd.render();
    const e = x.extra(`<div class="q">${cur.q}</div><div class="opts${cur.opts.some(o => String(o).length > 3) ? ' txt' : ''}">${cur.opts.map((o, k) => `<button data-k="${k}">${o}</button>`).join('')}</div>`);
    e.querySelectorAll('.opts button').forEach(b => b.onclick = () => answer(+b.dataset.k));
    x.msg('', '');
    if (opt.time) { left = opt.time; clearInterval(tmr); tmr = x.every(() => { left--; hud(); if (left <= 0) answer(-1); }, 1000); }
    hud();
  }
  function answer(k) {
    if (lock) return; lock = true; clearInterval(tmr);
    const btns = $('#extra').querySelectorAll('.opts button');
    if (k === cur.ans) { good++; snd.ok(); btns[k].classList.add('ok'); x.msg(cur.yes || 'Správně!', 'ok'); }
    else { errs++; snd.bad(); if (k >= 0) btns[k].classList.add('bad'); btns[cur.ans].classList.add('ok'); x.msg((k < 0 ? 'Čas vypršel. ' : '') + (cur.why || 'To není ono.'), 'bad'); if (cur.after) cur.after(); }
    i++; hud();
    x.later(() => {
      lock = false;
      if (i < rounds) return next();
      if (good < rounds * 0.6) return x.lose(`Správně ${good} z ${rounds}. Na tři hvězdičky potřebuješ bez chyby.`);
      x.win(errs === 0 ? 3 : errs <= Math.max(1, Math.round(rounds / 8)) ? 2 : 1, `Správně ${good} z ${rounds}.`);
    }, k === cur.ans ? 650 : 1900);
  }
  next();
}

/* --- Pohyb figurek: Chyť pěšce --- */
function pawnSolver(w, h, type) {
  const memo = new Map(), visiting = new Set(); let budget = 0;
  const top = 8 - h;
  const board = (ps, pw) => { const b = walls(w, h); pw.forEach(q => b[q] = 'p'); return b; };
  const wMoves = (ps, pw) => { const b = board(ps, pw); return rays(b, ps, type).filter(t => b[t] !== 'X'); };
  const bMoves = (ps, pw) => {
    // vrací {win:true} pokud černý může sebrat figurku nebo proměnit, jinak seznam nových rozestavení
    const res = [];
    for (let i = 0; i < pw.length; i++) {
      const q = pw[i], r = q >> 3, f = q & 7;
      if (r + 1 > 7) continue;
      for (const df of [-1, 1]) { const ff = f + df; if (ff >= 0 && ff < w && (r + 1) * 8 + ff === ps) return { win: true }; }
      const t = q + 8;
      if (t !== ps && !pw.includes(t)) { if ((t >> 3) === 7) return { win: true }; const n = pw.slice(); n[i] = t; res.push(n); }
    }
    return { list: res };
  };
  function whiteWins(ps, pw) {
    if (!pw.length) return true;
    const key = ps + '|' + pw.slice().sort((a, b) => a - b).join(',');
    if (memo.has(key)) return memo.get(key);
    if (visiting.has(key) || ++budget > 150000) return false;
    visiting.add(key);
    let ok = false;
    const mv = wMoves(ps, pw);
    mv.sort((a, b) => (pw.includes(b) ? 1 : 0) - (pw.includes(a) ? 1 : 0));
    for (const t of mv) { const n = pw.filter(q => q !== t); if (!n.length || blackLoses(t, n)) { ok = true; break; } }
    visiting.delete(key); memo.set(key, ok); return ok;
  }
  function blackLoses(ps, pw) {
    const bm = bMoves(ps, pw);
    if (bm.win) return false;
    if (!bm.list.length) return whiteWins(ps, pw);
    return bm.list.every(n => whiteWins(ps, n));
  }
  return { whiteWins, blackLoses, bMoves, wMoves, top, over: () => budget > 150000, reset: () => { budget = 0; } };
}
MODES.push({
  id: 'chyt', grp: 1, ic: 'R', name: 'Chyť pěšce', short: 'Černí pěšci běží k poslední řadě. Pochytej je všechny dřív, než se promění.',
  rules: 'Ty táhneš figurkou, černý vždy posune jednoho pěšce o pole dolů. Pěšci tu chodí jen o jedno pole a berou šikmo dopředu, takže si dej pozor, kam figurku postavíš. Když pěšec dojde na spodní řadu, nebo sebere tvou figurku, prohráváš. Každá úloha jde vyhrát, jen musíš najít správný plán.',
  levels: [{p:'Q',n:2,w:8},{p:'R',n:2,w:8},{p:'B',n:2,w:6},{p:'N',n:2,w:6},{p:'K',n:2,w:5},{p:'R',n:3,w:8},{p:'Q',n:4,w:8},{p:'N',n:3,w:6},{p:'B',n:3,w:6},{p:'K',n:3,w:6},{p:'R',n:4,w:8},{p:'N',n:3,w:8}],
  desc: L => `${NOM[L.p][0].toUpperCase() + NOM[L.p].slice(1)} proti ${L.n} pěšcům na šachovnici ${L.w}×${L.w}.`,
  start(x) {
    const L = x.lv, r = x.rng, bd = x.board, S = pawnSolver(L.w, L.w, L.p), R = region(L.w, L.w); bd.size(L.w);
    let ps = -1, pw = [];
    for (let k = 0; k < 300 && ps < 0; k++) {
      const files = shuffle([...Array(L.w).keys()], r).slice(0, L.n), row = S.top + 1 + (L.w >= 8 && r() < .5 ? 1 : 0);
      const P = files.map(f => (row + (r() < .3 ? 1 : 0)) * 8 + f);
      const cand = R.filter(s => (s >> 3) > row + 1 && !P.includes(s));
      const s = cand[ri(r, cand.length)];
      S.reset(); if (!S.whiteWins(s, P) || S.over()) continue;
      if (x.li >= 2) { const first = S.wMoves(s, P); S.reset(); const wins = first.filter(t => { const n = P.filter(q => q !== t); return !n.length || S.blackLoses(t, n); }).length; if (wins / first.length > 0.5) continue; }
      ps = s; pw = P;
    }
    if (ps < 0) return x.msg('Úlohu se nepodařilo připravit, zkus jinou.', 'bad');
    let moves = 0;
    const draw = () => { const b = walls(L.w, L.w); pw.forEach(q => b[q] = 'p'); b[ps] = L.p; bd.pos = { ...emptyPos(), b }; bd.render(); x.hud([['Zbývá pěšců', pw.length], ['Tahy', moves]]); };
    bd.movable = s => s === ps ? S.wMoves(ps, pw) : null;
    bd.onMove = (f, t) => {
      ps = t; moves++; const cap = pw.includes(t); pw = pw.filter(q => q !== t); bd.last = { from: f, to: t }; snd.move(); if (cap) snd.ok(); draw();
      if (!pw.length) return x.win(x.tries === 0 ? 3 : x.tries === 1 ? 2 : 1, `Všechny pěšce máš za ${moves} ${pl(moves, 'tah', 'tahy', 'tahů')}!`);
      bd.lock = true;
      x.later(() => {
        // černý: proměna nebo braní, jinak tah, po kterém bílý nevyhraje
        for (let i = 0; i < pw.length; i++) {
          const q = pw[i], rr = q >> 3, ff = q & 7;
          for (const df of [-1, 1]) if (ff + df >= 0 && ff + df < L.w && (rr + 1) * 8 + ff + df === ps) { bd.last = { from: q, to: ps }; const b = bd.pos.b; b[ps] = 'p'; b[q] = ''; bd.render(); return x.lose('Pěšec sebral tvou figurku! Nestavěj se šikmo před pěšce.'); }
        }
        const bm = S.bMoves(ps, pw);
        if (bm.win) { const q = pw.find(q => q + 8 !== ps && (q >> 3) === 6 && !pw.includes(q + 8)); if (q != null) { bd.last = { from: q, to: q + 8 }; const b = bd.pos.b; b[q + 8] = 'q'; b[q] = ''; bd.render(); } return x.lose('Pěšec se proměnil v dámu. Příště ho chyť dřív!'); }
        if (!bm.list.length) { bd.lock = false; x.msg('Černý nemůže táhnout, hraješ znovu.', 'info'); return; }
        S.reset(); let pick = bm.list.find(n => !S.whiteWins(ps, n));
        if (!pick) pick = bm.list.slice().sort((a, b) => Math.max(...b.map(q => q >> 3)) - Math.max(...a.map(q => q >> 3)))[0];
        const from = pw.find(q => !pick.includes(q)), to = pick.find(q => !pw.includes(q));
        pw = pick; bd.last = { from, to }; bd.lock = false; draw();
        if (pw.some(q => (q >> 3) === 7)) x.lose('Pěšec došel na konec.');
      }, 380);
    };
    x.msg('Jsi na tahu. Pěšci jdou dolů.', 'info');
    draw();
  }
});

/* --- Vidět šachovnici: Představivost --- */
const QT = {
  color(r) { const s = ri(r, 64); return { q: `Jakou barvu má pole <b>${C.sqName(s)}</b>?`, opts: ['Světlé', 'Tmavé'], ans: isDark(s) ? 1 : 0, why: `${C.sqName(s)} je ${isDark(s) ? 'tmavé' : 'světlé'}. Pole a1 je tmavé.` }; },
  diag(r) {
    const a = ri(r, 64); let b; const want = r() < .5;
    for (let k = 0; k < 200; k++) { b = ri(r, 64); if (b === a) continue; const same = Math.abs((a >> 3) - (b >> 3)) === Math.abs((a & 7) - (b & 7)); if (same === want || k > 150) break; }
    const same = Math.abs((a >> 3) - (b >> 3)) === Math.abs((a & 7) - (b & 7));
    return { q: `Leží pole <b>${C.sqName(a)}</b> a <b>${C.sqName(b)}</b> na stejné úhlopříčce?`, opts: ['Ano', 'Ne'], ans: same ? 0 : 1, why: same ? 'Ano, posun ve sloupcích je stejný jako v řadách.' : 'Ne, posun ve sloupcích a v řadách se liší.' };
  },
  knight(r) {
    const a = ri(r, 64), js = rays(Array(64).fill(''), a, 'N'); let b;
    if (r() < .5) b = js[ri(r, js.length)]; else { do { b = ri(r, 64); } while (b === a || js.includes(b) || Math.abs((a >> 3) - (b >> 3)) > 3 || Math.abs((a & 7) - (b & 7)) > 3); }
    const ok = js.includes(b);
    return { q: `Doskočí jezdec z <b>${C.sqName(a)}</b> jedním skokem na <b>${C.sqName(b)}</b>?`, opts: ['Ano', 'Ne'], ans: ok ? 0 : 1, why: ok ? 'Ano, je to skok do L.' : 'Ne, tohle není skok do L.' };
  },
  line(r) {
    const t = 'QRB'[ri(r, 3)], a = ri(r, 64), js = rays(Array(64).fill(''), a, t); let b;
    if (r() < .5) b = js[ri(r, js.length)]; else { do { b = ri(r, 64); } while (b === a || js.includes(b)); }
    const ok = js.includes(b);
    return { q: `Dojde ${NOM[t]} z <b>${C.sqName(a)}</b> na <b>${C.sqName(b)}</b> jedním tahem? (prázdná šachovnice)`, opts: ['Ano', 'Ne'], ans: ok ? 0 : 1, why: ok ? 'Ano, leží na jedné přímce.' : 'Ne, nejsou na jedné přímce, kudy figurka chodí.' };
  },
  kdist(r) {
    const a = ri(r, 64); let b; do { b = ri(r, 64); } while (b === a);
    const d = new Map([[a, 0]]), q = [a]; while (q.length) { const s = q.shift(); for (const t of rays(Array(64).fill(''), s, 'N')) if (!d.has(t)) { d.set(t, d.get(s) + 1); q.push(t); } }
    const v = d.get(b), opts = fewOpts(v, [1, 2, 3, 4, 5, 6].filter(n => n !== v), r);
    return { q: `Kolik nejméně skoků potřebuje jezdec z <b>${C.sqName(a)}</b> na <b>${C.sqName(b)}</b>?`, opts, ans: opts.indexOf(v), why: `Nejméně ${v} ${pl(v, 'skok', 'skoky', 'skoků')}.` };
  },
  count(r) {
    const t = 'QRBNK'[ri(r, 5)], a = ri(r, 64), v = rays(Array(64).fill(''), a, t).length;
    const opts = fewOpts(v, [v - 4, v - 2, v - 1, v + 1, v + 2, v + 3].filter(n => n > 0), r);
    return { q: `Kolik polí napadá ${NOM[t]} na <b>${C.sqName(a)}</b> na prázdné šachovnici?`, opts, ans: opts.indexOf(v), why: `Správně je ${v}.` };
  }
};
MODES.push({
  id: 'predstava', grp: 2, ic: 'B', name: 'Představivost', short: 'Odpovídej bez šachovnice: barva pole, úhlopříčky, skoky jezdce.',
  rules: 'Šachovnice je zakrytá, všechno si musíš představit v hlavě. Pomůže ti vědět, že pole a1 je tmavé a h1 světlé. Silní hráči tohle zvládají bez dívání a díky tomu umí počítat dlouhé varianty.',
  noVar: true,
  levels: [{t:['color'],n:10},{t:['color'],n:14,time:5},{t:['diag'],n:10},{t:['knight'],n:10},{t:['line'],n:10},{t:['color','diag','knight'],n:12},{t:['kdist'],n:8},{t:['count'],n:8},{t:['line','kdist','count'],n:12},{t:['color','diag','knight','line','kdist','count'],n:15,time:8}],
  desc: L => `${L.n} otázek: ${[...new Set(L.t.map(t => ({ color: 'barva pole', diag: 'úhlopříčky', knight: 'skok jezdce', line: 'cesta figurky', kdist: 'vzdálenost pro jezdce', count: 'počet napadených polí' })[t]))].join(', ')}.${L.time ? ` Na odpověď máš ${L.time} s.` : ''}`,
  start(x) { const L = x.lv, r = mulberry(Date.now() & 0xffffffff); x.board.blind = true; quizGame(x, L.n, () => QT[L.t[ri(r, L.t.length)]](r), { time: L.time }); }
});

/* --- Mat, pat, nebo šach? --- */
const CAT = { mat: 'Mat', pat: 'Pat', sach: 'Šach', nic: 'Nic z toho' };
const CATWHY = { mat: 'Je to mat: král je v šachu a nemá žádnou obranu.', pat: 'Je to pat: král není v šachu, ale černý nemá žádný tah. Remíza!', sach: 'Je to šach, ale černý se může ubránit.', nic: 'Černý není v šachu a má tahy.' };
function catPos(cat, r, big) {
  const mats = (PZ.mat1 || []).slice(big ? 5 : 0, big ? 10 : 4).flat();
  for (let k = 0; k < 3000; k++) {
    if (cat === 'mat') { const P = mats[ri(r, mats.length)]; const p = C.parseFEN(P.fen); const s = P.sol[0]; const m = findMove(p, C.sqIdx(s.slice(0, 2)), C.sqIdx(s.slice(2, 4))); return C.make(p, m); }
    const p = randPos(r, big ? ['Q', 'R', 'B', 'N', 'P', 'P'][ri(r, 6)] + 'QRN'.slice(0, 1 + ri(r, 2)) : 'QRBN'[ri(r, 4)] + (r() < .5 ? 'P' : ''), big ? 'pp' + 'rbn'[ri(r, 3)] : (r() < .4 ? 'p' : ''), 'w');
    if (!p) continue;
    const ms = shuffle(C.legalMoves(p), r);
    for (const m of ms) {
      const n = C.make(p, m), ch = C.inCheck(n), any = C.hasLegal(n);
      const c = ch && !any ? 'mat' : !ch && !any ? 'pat' : ch ? 'sach' : 'nic';
      if (c === cat) return n;
    }
  }
  return null;
}
MODES.push({
  id: 'stav', grp: 2, ic: 'K', name: 'Mat, pat, nebo šach?', short: 'Poznej na první pohled, jestli je černý král v matu, v patu, nebo v šachu.',
  rules: 'Na tahu je vždy černý. Šach: král je napadený, ale dá se bránit. Mat: král je napadený a žádná obrana neexistuje, hra končí. Pat: král napadený není, ale černý nemá žádný povolený tah. To je remíza. Nic z toho: běžná pozice.',
  noVar: true,
  levels: [{c:['sach','nic'],n:8},{c:['mat','sach'],n:8},{c:['mat','pat'],n:8},{c:['mat','pat','sach','nic'],n:10},{c:['mat','pat','sach','nic'],n:12,big:1},{c:['mat','pat','sach','nic'],n:12,big:1,time:8}],
  desc: L => `Rozhoduješ mezi: ${L.c.map(c => CAT[c].toLowerCase()).join(', ')}. ${L.n} pozic${L.big ? ' s více figurkami' : ''}.${L.time ? ` Na každou máš ${L.time} s.` : ''}`,
  start(x) {
    const L = x.lv, r = mulberry(Date.now() & 0xffffffff);
    quizGame(x, L.n, () => {
      const cat = L.c[ri(r, L.c.length)], p = catPos(cat, r, L.big) || catPos('nic', r, false);
      return { pos: p, check: C.inCheck(p) ? -1 : -1, q: 'Na tahu je černý. Co to je?', opts: L.c.map(c => CAT[c]), ans: L.c.indexOf(cat), why: CATWHY[cat] };
    }, { time: L.time });
  }
});

/* --- Kdo má víc? --- */
MODES.push({
  id: 'material', grp: 2, ic: 'Q', name: 'Kdo má víc?', short: 'Spočítej materiál: pěšec 1, jezdec a střelec 3, věž 5, dáma 9.',
  rules: 'Sečti hodnoty figurek obou stran. Pěšec má 1 bod, jezdec a střelec po 3, věž 5 a dáma 9. Král se nepočítá. V těžších úrovních musíš říct i přesný rozdíl.',
  noVar: true,
  levels: [{k:'pawns',n:8},{k:'who',np:3,n:8},{k:'who',np:6,n:8},{k:'diff',np:4,n:8},{k:'diff',np:7,n:10},{k:'diff',np:9,n:10,time:7}],
  desc: L => L.k === 'pawns' ? 'Kdo má víc pěšců?' : L.k === 'who' ? `Kdo má víc materiálu? Asi ${L.np} figurky na každé straně.` : `O kolik bodů má kdo víc? Asi ${L.np} figurek na každé straně.${L.time ? ` Na odpověď ${L.time} s.` : ''}`,
  start(x) {
    const L = x.lv, r = mulberry(Date.now() & 0xffffffff);
    quizGame(x, L.n, () => {
      const p = emptyPos(), b = p.b; put(b, 'K', r); put(b, 'k', r);
      const want = ri(r, 3);
      const nw = L.k === 'pawns' ? 3 + ri(r, 5) : L.np + ri(r, 2), nb = want === 1 && L.k === 'pawns' ? nw : L.k === 'pawns' ? 3 + ri(r, 5) : L.np + ri(r, 2);
      for (let i = 0; i < nw; i++) put(b, L.k === 'pawns' ? 'P' : 'QRRBBNNPPPP'[ri(r, 11)], r, midRank);
      for (let i = 0; i < nb; i++) put(b, L.k === 'pawns' ? 'p' : 'qrrbbnnpppp'[ri(r, 11)], r, midRank);
      const sum = c => b.filter(q => q && C.colorOf(q) === c).reduce((a, q) => a + (L.k === 'pawns' ? (q.toUpperCase() === 'P' ? 1 : 0) : PV[q.toUpperCase()]), 0);
      const w = sum('w'), bl = sum('b'), d = w - bl;
      const why = `Bílý má ${w}, černý ${bl}.`;
      if (L.k !== 'diff') return { pos: p, q: L.k === 'pawns' ? 'Kdo má víc pěšců?' : 'Kdo má víc materiálu?', opts: ['Bílý', 'Stejně', 'Černý'], ans: d > 0 ? 0 : d === 0 ? 1 : 2, why };
      const lab = v => v === 0 ? 'Stejně' : (v > 0 ? 'Bílý +' : 'Černý +') + Math.abs(v);
      const vals = fewOpts(d, [d - 3, d - 2, d - 1, d + 1, d + 2, d + 3, -d].filter(v => v !== d), r);
      return { pos: p, q: 'Kolik bodů navíc má lepší strana?', opts: vals.map(lab), ans: vals.indexOf(d), why };
    }, { time: L.time });
  }
});

/* --- Nekryté figurky --- */
MODES.push({
  id: 'nekryte', grp: 2, ic: 'N', name: 'Nekryté figurky', short: 'Najdi bílé figurky, které nikdo nekryje. Právě ty soupeř bere zadarmo.',
  rules: markRules + ' Figurka je krytá, když by ji jiná bílá figurka mohla vzít zpět. Krále neoznačuj. V těžších úrovních označuješ jen figurky, které visí: černý je napadá a nikdo je nekryje.',
  levels: [{w:3},{w:4},{w:5},{w:6,b:2},{w:7,b:3},{w:6,b:3,hang:1},{w:8,b:4,hang:1},{w:10,b:6,hang:1}],
  desc: L => L.hang ? `Označ bílé figurky, které visí: napadené a nekryté. Bílých figurek: ${L.w}.` : `Označ všechny bílé figurky, které nikdo nekryje. Bílých figurek: ${L.w}.`,
  start(x) {
    const L = x.lv, r = x.rng;
    markGame(x, () => {
      for (let k = 0; k < 500; k++) {
        const p = emptyPos(), b = p.b; put(b, 'K', r); put(b, 'k', r);
        for (let i = 0; i < L.w; i++) put(b, 'QRBNPP'[ri(r, 6)], r, midRank);
        for (let i = 0; i < (L.b || 0); i++) put(b, 'qrbnp'[ri(r, 5)], r, midRank);
        if (C.inCheck(p, 'w') || C.inCheck(p, 'b')) continue;
        const ans = new Set();
        for (let s = 0; s < 64; s++) if (b[s] && C.colorOf(b[s]) === 'w' && b[s] !== 'K' && !C.attacked(b, s, 'w') && (!L.hang || C.attacked(b, s, 'b'))) ans.add(s);
        if (ans.size >= 1 && ans.size < L.w) return { pos: p, sel: -1, ans };
      }
    }, 3);
  }
});

/* --- Paměť: Zapamatuj si pozici --- */
MODES.push({
  id: 'pamet', grp: 3, ic: 'Q', name: 'Zapamatuj si pozici', short: 'Prohlédni si figurky, pak zmizí. Postav je zpátky na správná pole.',
  rules: 'Nejdřív uvidíš pozici. Až čas doběhne (nebo stiskneš Mám to), figurky zmizí. Vyber figurku v nabídce a klikni na pole, kam patří. Kliknutím na stejnou figurku ji zase odebereš. Začíná se na malé šachovnici a postupně přibývají pole i figurky.',
  levels: [{w:4,n:2,t:5},{w:4,n:3,t:5},{w:5,n:3,t:5},{w:5,n:4,t:6},{w:6,n:4,t:6},{w:6,n:5,t:7},{w:8,n:4,t:6},{w:8,n:6,t:8},{w:8,n:8,t:10},{w:8,n:10,t:10,real:1},{w:8,n:14,t:12,real:1}],
  desc: L => `Šachovnice ${L.w}×${L.w}, ${L.n} ${pl(L.n, 'figurka', 'figurky', 'figurek')}, na zapamatování ${L.t} s${L.real ? ', skutečné pozice z partií' : ''}.`,
  start(x) {
    const L = x.lv, r = x.rng, bd = x.board, R = region(L.w, L.w), rounds = 2; bd.size(L.w);
    let round = 0, errs = 0, target, mine, sel = 'Q', phase = 0;
    function gen() {
      if (L.real) { const all = (PZ.volna || []).slice(6).flat(); for (let k = 0; k < 300; k++) { const b = C.parseFEN(all[ri(r, all.length)].fen).b; const c = b.filter(Boolean).length; if (Math.abs(c - L.n) <= 2) return b; } }
      const b = Array(64).fill(''); for (let i = 0; i < L.n; i++) { const t = 'QRBNPPqrbnpp'[ri(r, 12)]; put(b, t, r, s => R.includes(s) && (t.toUpperCase() !== 'P' || ((s >> 3) > 0 && (s >> 3) < 7))); } return b;
    }
    function show() {
      phase = 0; target = gen(); bd.pos = { ...emptyPos(), b: target.slice() }; bd.cls = {}; bd.marks = {}; bd.lock = true; bd.onClick = null; bd.render();
      x.hud([['Kolo', `${round + 1}/${rounds}`], ['Chyby', errs]]); x.msg('Dívej se pozorně…', 'info');
      const e = x.extra('<div class="tbar"><i id="tb" style="width:100%"></i></div><div class="btns"><button class="btn" id="got">Mám to</button></div>');
      let left = L.t * 10; const t = x.every(() => { left--; const tb = $('#tb'); if (tb) tb.style.width = left / L.t * 10 + '%'; if (left <= 0) { clearInterval(t); build(); } }, 100);
      e.querySelector('#got').onclick = () => { clearInterval(t); build(); };
    }
    function palette() {
      return '<div class="pal">' + 'KQRBNPkqrbnp'.split('').map(p => `<button data-p="${p}" class="${p === sel ? 'on' : ''}" aria-label="${NOM[p.toUpperCase()]}">${pieceSVG(p)}</button>`).join('') + '</div>';
    }
    function build() {
      if (phase) return; phase = 1; mine = Array(64).fill(''); bd.pos = { ...emptyPos(), b: mine }; bd.lock = false; bd.render();
      x.msg('Vyber figurku a klikni na pole.', 'info');
      const e = x.extra(palette() + '<div class="btns"><button class="btn" id="chk">Zkontrolovat</button></div>');
      e.querySelectorAll('.pal button').forEach(b => b.onclick = () => { sel = b.dataset.p; e.querySelectorAll('.pal button').forEach(q => q.classList.toggle('on', q === b)); });
      e.querySelector('#chk').onclick = check;
      bd.onClick = s => { if (phase !== 1) return; mine[s] = mine[s] === sel ? '' : sel; bd.render(); };
    }
    function check() {
      phase = 2; let n = 0; bd.cls = {};
      for (const s of R) { const w = target[s], h = mine[s]; if (!w && !h) continue; if (w === h) bd.cls[s] = 'ok'; else { n++; bd.cls[s] = h ? 'bad' : 'miss'; } }
      bd.pos = { ...emptyPos(), b: target.slice() }; bd.render(); errs += n; round++;
      x.hud([['Kolo', `${round}/${rounds}`], ['Chyby', errs]]);
      x.msg(n ? `Chyb: ${n}. Červeně špatně, oranžově chybělo.` : 'Všechno přesně!', n ? 'bad' : 'ok'); n ? snd.bad() : snd.ok();
      const last = round >= rounds, e = x.extra(`<div class="btns"><button class="btn" id="nx">${last ? 'Výsledek' : 'Další kolo'}</button></div>`);
      e.querySelector('#nx').onclick = () => { if (!last) return show(); if (errs > L.n) return x.lose(`Chyb celkem: ${errs}. Zkus si pozici rozdělit na menší skupinky.`); x.win(errs === 0 ? 3 : errs <= 2 ? 2 : 1, `Chyb celkem: ${errs}.`); };
    }
    show();
  }
});

/* --- Paměť: Svítící pole --- */
MODES.push({
  id: 'svetla', grp: 3, ic: 'P', name: 'Svítící pole', short: 'Pole se postupně rozsvítí. Klikni na ně ve stejném pořadí.',
  rules: 'Sleduj, která pole se rozsvítí a v jakém pořadí. Pak na ně klikni ve stejném pořadí. Šachovnice roste a řada se prodlužuje. V jedné úrovni tvoří pole cestu jezdce a v jiné vidíš jen jména polí.',
  noVar: true,
  levels: [{w:3,n:3},{w:3,n:4},{w:4,n:4},{w:4,n:5},{w:5,n:5},{w:5,n:6},{w:6,n:6},{w:8,n:6},{w:8,n:7,knight:1},{w:8,n:6,name:1},{w:8,n:8,knight:1},{w:8,n:9}],
  desc: L => `Šachovnice ${L.w}×${L.w}, řada ${L.n} polí.${L.knight ? ' Pole tvoří cestu jezdce.' : ''}${L.name ? ' Neuvidíš světla, jen jména polí!' : ''}`,
  start(x) {
    const L = x.lv, r = mulberry(Date.now() & 0xffffffff), bd = x.board, R = region(L.w, L.w); bd.size(L.w);
    let round = 0, okR = 0, seq, k; const rounds = 3, sp = Math.max(380, 760 - x.li * 35);
    function gen() {
      if (L.knight) { for (let t = 0; t < 200; t++) { let s = R[ri(r, R.length)]; const out = [s]; while (out.length < L.n) { const js = rays(walls(L.w, L.w), s, 'N').filter(q => R.includes(q) && !out.includes(q)); if (!js.length) break; s = js[ri(r, js.length)]; out.push(s); } if (out.length === L.n) return out; } }
      const out = []; while (out.length < L.n) { const s = R[ri(r, R.length)]; if (s !== out[out.length - 1]) out.push(s); } return out;
    }
    function play() {
      seq = gen(); k = -1; bd.lock = true; bd.cls = {}; bd.marks = {}; bd.render();
      x.hud([['Kolo', `${round + 1}/${rounds}`], ['Délka', L.n]]); x.msg('Sleduj…', 'info'); x.extra(L.name ? '<div class="ask" id="ask">&nbsp;</div>' : '');
      let i = 0;
      const step = () => {
        if (i >= seq.length) { bd.cls = {}; bd.render(); if (L.name) $('#ask').innerHTML = '&nbsp;'; bd.lock = false; k = 0; x.msg('Teď ty! Klikej ve stejném pořadí.', 'info'); return; }
        if (L.name) $('#ask').textContent = C.sqName(seq[i]); else { bd.cls = { [seq[i]]: 'lit' }; bd.render(); }
        tone(400 + 60 * (i % 8), .15);
        x.later(() => { bd.cls = {}; bd.render(); if (L.name) $('#ask').innerHTML = '&nbsp;'; i++; x.later(step, 160); }, sp);
      };
      x.later(step, 600);
    }
    bd.onClick = s => {
      if (k < 0 || bd.lock) return;
      if (s === seq[k]) { bd.cls = { [s]: 'ok' }; bd.marks = { [s]: k + 1 }; bd.render(); tone(400 + 60 * (k % 8), .12); k++; if (k === seq.length) { okR++; snd.ok(); x.msg('Přesně!', 'ok'); end(); } }
      else { snd.bad(); bd.cls = { [s]: 'bad', [seq[k]]: 'miss' }; bd.render(); x.msg('Tohle nebylo ono. Správné pole je oranžové.', 'bad'); end(); }
    };
    function end() {
      k = -1; round++; bd.lock = true;
      x.later(() => {
        bd.marks = {};
        if (round < rounds) return play();
        if (okR < 2) return x.lose(`Povedlo se ${okR} z ${rounds} kol.`);
        x.win(okR === 3 ? 3 : 2, `Povedlo se ${okR} z ${rounds} kol.`);
      }, 1200);
    }
    play();
  }
});

/* --- Paměť: Co se změnilo? --- */
MODES.push({
  id: 'zmena', grp: 3, ic: 'B', name: 'Co se změnilo?', short: 'Zapamatuj si pozici. Pak se něco změní a ty musíš najít co.',
  rules: 'Prohlédni si pozici. Šachovnice na chvíli zhasne a pak se objeví znovu, jenže trochu jinak: figurka přibyla, zmizela, změnila se nebo přeskočila. Klikni na každé změněné pole.',
  noVar: true,
  levels: [{w:4,n:3,t:5},{w:5,n:4,t:5},{w:6,n:5,t:5},{w:8,n:6,t:5},{w:8,n:8,t:5},{w:8,n:10,t:4},{w:8,n:12,t:4,two:1},{w:8,n:15,t:4,two:1}],
  desc: L => `Šachovnice ${L.w}×${L.w}, ${L.n} figurek, ${L.t} s na zapamatování. ${L.two ? 'Změní se dvě věci.' : 'Změní se jedna věc.'}`,
  start(x) {
    const L = x.lv, r = mulberry(Date.now() & 0xffffffff), bd = x.board, R = region(L.w, L.w); bd.size(L.w);
    let round = 0, errs = 0, chg, found; const rounds = 4;
    const PCS = 'QRBNPqrbnp';
    function play() {
      const b = Array(64).fill(''); for (let i = 0; i < L.n; i++) put(b, PCS[ri(r, PCS.length)], r, s => R.includes(s));
      const nb = b.slice(); chg = new Set();
      while (chg.size < (L.two ? 2 : 1)) {
        const kind = ri(r, 4), occ = R.filter(s => nb[s] && !chg.has(s)), emp = R.filter(s => !nb[s] && !chg.has(s));
        if (kind === 0 && emp.length) { const s = emp[ri(r, emp.length)]; nb[s] = PCS[ri(r, PCS.length)]; chg.add(s); }
        else if (kind === 1 && occ.length > 2) { const s = occ[ri(r, occ.length)]; nb[s] = ''; chg.add(s); }
        else if (kind === 2 && occ.length) { const s = occ[ri(r, occ.length)]; let t; do { t = PCS[ri(r, PCS.length)]; } while (t === nb[s]); nb[s] = t; chg.add(s); }
        else if (kind === 3 && occ.length && emp.length && !L.two) { const a = occ[ri(r, occ.length)], c = emp[ri(r, emp.length)]; nb[c] = nb[a]; nb[a] = ''; chg.add(a); chg.add(c); }
      }
      found = new Set(); bd.cls = {}; bd.marks = {}; bd.lock = true; bd.pos = { ...emptyPos(), b }; bd.render();
      x.hud([['Kolo', `${round + 1}/${rounds}`], ['Chyby', errs]]); x.msg('Zapamatuj si to…', 'info'); x.extra('');
      x.later(() => { bd.pos = emptyPos(); bd.render(); x.msg('…', 'info'); x.later(() => { bd.pos = { ...emptyPos(), b: nb }; bd.lock = false; bd.render(); x.msg(`Co se změnilo? Klikni na ${chg.size > 1 ? 'všechna změněná pole (' + chg.size + ')' : 'změněné pole'}.`, 'info'); }, 900); }, L.t * 1000);
    }
    let wrongHere = 0;
    bd.onClick = s => {
      if (bd.lock) return;
      if (chg.has(s) && !found.has(s)) { found.add(s); bd.cls[s] = 'ok'; bd.render(); snd.ok(); if (found.size === chg.size) next(true); }
      else if (!chg.has(s)) { errs++; wrongHere++; snd.bad(); bd.cls[s] = 'bad'; bd.render(); x.hud([['Kolo', `${round + 1}/${rounds}`], ['Chyby', errs]]); if (wrongHere >= 3) { chg.forEach(q => { if (!found.has(q)) bd.cls[q] = 'miss'; }); bd.render(); next(false); } }
    };
    function next(ok) {
      bd.lock = true; wrongHere = 0; round++; x.msg(ok ? 'Našel jsi to!' : 'Změna byla na oranžovém poli.', ok ? 'ok' : 'bad');
      x.later(() => { if (round < rounds) return play(); if (errs > 6) return x.lose(`Chyb: ${errs}.`); x.win(errs === 0 ? 3 : errs <= 2 ? 2 : 1, `Chyb: ${errs}.`); }, 1300);
    }
    play();
  }
});

/* --- Paměť: Zopakuj tahy --- */
MODES.push({
  id: 'opakuj', grp: 3, ic: 'N', name: 'Zopakuj tahy', short: 'Počítač zahraje pár tahů. Zapamatuj si je a zahraj je znovu za obě strany.',
  rules: 'Sleduj tahy, které se zahrají ze základního postavení. Pak se šachovnice vrátí na začátek a ty zahraješ stejné tahy, bílé i černé. Když nevíš dál, můžeš si ukázku pustit znovu, ale přijdeš o hvězdičku.',
  levels: [{n:2},{n:3},{n:4},{n:5},{n:6},{n:7},{n:8},{n:10},{n:12},{n:14}],
  desc: L => `Zapamatuj si ${L.n} ${pl(L.n, 'tah', 'tahy', 'tahů')} (bílý i černý dohromady).`,
  start(x) {
    const L = x.lv, r = x.rng, bd = x.board, start = C.parseFEN(START), seq = [];
    let p = start; for (let i = 0; i < L.n; i++) { const m = C.bestMove(p, { depth: 1, noise: 80, rng: r }); seq.push(m); p = C.make(p, m); }
    let k = 0, errs = 0, replays = 0, wrong = 0; const sp = Math.max(600, 1300 - x.li * 70);
    const list = () => seq.slice(0, k).reduce((a, m, i) => { a.s += (i % 2 === 0 ? `<i>${i / 2 + 1}.</i>` : '') + C.san(a.p, m) + ' '; a.p = C.make(a.p, m); return a; }, { s: '', p: start }).s;
    function demo() {
      bd.lock = true; bd.pos = start; bd.last = null; bd.cls = {}; bd.render(); x.msg('Sleduj tahy…', 'info'); x.extra('');
      let i = 0, q = start;
      const step = () => { if (i >= seq.length) { x.later(go, 900); return; } q = C.make(q, seq[i]); bd.pos = q; bd.last = seq[i]; bd.render(); snd.move(); i++; x.later(step, sp); };
      x.later(step, 700);
    }
    function go() {
      k = 0; wrong = 0; bd.pos = start; bd.last = null; bd.lock = false; bd.render(); x.msg('Teď ty: zahraj stejné tahy.', 'info');
      const e = x.extra('<div class="moves" id="ml"></div><div class="btns"><button class="btn ghost sm" id="rp">Ukázat znovu</button></div>');
      e.querySelector('#rp').onclick = () => { replays++; demo(); };
      hud();
    }
    const hud = () => { x.hud([['Tah', `${Math.min(k + 1, L.n)}/${L.n}`], ['Chyby', errs]]); const ml = $('#ml'); if (ml) ml.innerHTML = list() || '&nbsp;'; };
    bd.movable = s => legalTo(bd.pos, s);
    bd.onMove = (f, t) => {
      const m = seq[k];
      if (m.from === f && m.to === t) { bd.pos = C.make(bd.pos, m); bd.last = m; bd.cls = {}; k++; wrong = 0; snd.move(); bd.render(); hud(); if (k === seq.length) { const s = errs === 0 ? 3 : errs <= 2 ? 2 : 1; x.win(replays ? Math.min(s, 2) : s, `Chyby: ${errs}${replays ? ', ukázka znovu: ' + replays + '×' : ''}.`); } return; }
      errs++; wrong++; snd.bad(); bd.render(); hud();
      if (wrong >= 2) { bd.cls = { [m.from]: 'hint', [m.to]: 'hint' }; bd.render(); x.msg('Správný tah je zeleně.', 'info'); } else x.msg('Takhle to nebylo. Zkus to znovu.', 'bad');
    };
    demo();
  }
});

/* --- Paměť: Zahájení --- */
const OPENINGS = [
['Italská hra','w','Rychle vyvíjej figurky do středu, střelec míří na slabé pole f7 a pak rošáda.','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8'],
['Skotská hra','w','Bílý hned otevře střed tahem d4 a vymění pěšce.','e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 d4c6 b7c6 e4e5 d8e7 d1e2 f6d5 c2c4'],
['Londýnský systém','w','Pevná stavba: střelec na f4, pěšci na d4, e3 a c3.','d2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3 c7c5 c2c3 b8c6 b1d2 f8d6 f4g3 e8g8 f1d3'],
['Sicilská obrana','b','Černý odpovídá na e4 tahem c5 a bojuje o střed z křídla.','e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1e3 e7e5 d4b3 c8e6'],
['Španělská hra','w','Střelec na b5 tlačí na jezdce, který kryje pěšce e5. Jedno z nejstarších zahájení.','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8'],
['Francouzská obrana','b','Pevný řetěz pěšců e6 a d5. Černý se nejdřív brání a pak útočí.','e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7 e4e5 f6d7 g5e7 d8e7 f2f4 e8g8'],
['Dámský gambit','w','Bílý nabízí pěšce c4, aby získal střed.','d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 h7h6 g5h4 b7b6'],
['Caro-Kannova obrana','b','Pěšec c6 připraví d5 a bílopolný střelec vyjde ven ještě před e6.','e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6 h2h4 h7h6 g1f3 b8d7'],
['Skandinávská obrana','b','Černý hned napadne pěšce e4 a dáma se brzy ukáže.','e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1c4 e7e6 c1d2 c7c6'],
['Anglická hra','w','Bílý začíná pěšcem c a hraje přes křídlo, střelec na g2.','c2c4 e7e5 b1c3 g8f6 g2g3 d7d5 c4d5 f6d5 f1g2 d5b6 g1f3 b8c6 e1g1 f8e7'],
['Slovanská obrana','b','Proti dámskému gambitu kryje černý střed pěšcem c6.','d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 a2a4 c8f5 e2e3 e7e6 f1c4 f8b4'],
['Královská indická obrana','b','Černý pustí bílého do středu a pak ho napadne tahem e5.','d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2 e7e5 e1g1 b8c6 d4d5 c6e7']];
MODES.push({
  id: 'zahajeni', grp: 3, ic: 'K', name: 'Zahájení', short: 'Nauč se nazpaměť slavná zahájení. Nejdřív s nápovědou, pak sám.',
  rules: 'Hraješ za jednu stranu, soupeřovy tahy zahraje počítač. V prvním kole ti zelená pole ukážou, kam táhnout. Ve druhém kole hraješ zpaměti. Hvězdičky dostaneš podle chyb ve druhém kole.',
  noVar: true,
  levels: OPENINGS.map(o => ({ o })),
  desc: L => `<b>${L.o[0]}</b> (hraješ ${L.o[1] === 'w' ? 'bílými' : 'černými'}). ${L.o[2]}`,
  start(x) {
    const [name, side, , line] = x.lv.o, seq = line.split(' '), bd = x.board, start = C.parseFEN(START);
    let k = 0, phase = 1, errs = 0, wrong = 0; bd.flip = side === 'b';
    const mv = (p, u) => findMove(p, C.sqIdx(u.slice(0, 2)), C.sqIdx(u.slice(2, 4)));
    const list = () => { let p = start, s = ''; for (let i = 0; i < k; i++) { const m = mv(p, seq[i]); s += (i % 2 === 0 ? `<i>${i / 2 + 1}.</i>` : '') + C.san(p, m) + ' '; p = C.make(p, m); } return s || '&nbsp;'; };
    const hud = () => { x.hud([['Kolo', phase === 1 ? 'S nápovědou' : 'Zpaměti'], ['Tah', `${Math.ceil(Math.min(k + 1, seq.length) / 2)}/${Math.ceil(seq.length / 2)}`], ['Chyby', errs]]); const ml = $('#ml'); if (ml) ml.innerHTML = list(); };
    function begin() { k = 0; wrong = 0; bd.pos = start; bd.last = null; bd.cls = {}; bd.lock = false; x.extra('<div class="moves" id="ml"></div>'); x.msg(phase === 1 ? 'Táhni podle zelené nápovědy.' : 'Teď zpaměti!', 'info'); flow(); }
    function flow() {
      hud();
      if (k >= seq.length) {
        bd.cls = {}; bd.render();
        if (phase === 1) { phase = 2; errs = 0; x.msg('Výborně! A teď celé zahájení zpaměti.', 'ok'); bd.lock = true; return x.later(begin, 1500); }
        return x.win(errs === 0 ? 3 : errs <= 2 ? 2 : 1, `${name} zpaměti, chyby: ${errs}.`);
      }
      if (bd.pos.turn !== side) { bd.lock = true; x.later(() => { const m = mv(bd.pos, seq[k]); bd.pos = C.make(bd.pos, m); bd.last = m; k++; bd.lock = false; snd.move(); bd.render(); flow(); }, 450); bd.cls = {}; bd.render(); return; }
      const u = seq[k]; bd.cls = phase === 1 ? { [C.sqIdx(u.slice(0, 2))]: 'hint', [C.sqIdx(u.slice(2, 4))]: 'hint' } : {}; bd.render();
    }
    bd.movable = s => bd.pos.turn === side ? legalTo(bd.pos, s) : null;
    bd.onMove = (f, t) => {
      const u = seq[k];
      if (C.sqName(f) + C.sqName(t) === u) { const m = mv(bd.pos, u); bd.pos = C.make(bd.pos, m); bd.last = m; k++; wrong = 0; snd.move(); return flow(); }
      errs++; wrong++; snd.bad(); x.msg('V tomhle zahájení se hraje jinak.', 'bad');
      if (wrong >= 2 && phase === 2) bd.cls = { [C.sqIdx(u.slice(0, 2))]: 'hint', [C.sqIdx(u.slice(2, 4))]: 'hint' };
      bd.render(); hud();
      if (errs > seq.length) x.lose('Chyb bylo moc. Projdi si zahájení znovu s nápovědou.');
    };
    begin();
  }
});

/* --- Hádanky: Mírové figurky a Hlídač --- */
function placeGame(x, cfg) {
  const L = x.lv, bd = x.board, R = region(L.w, L.h || L.w); bd.size(L.w, L.h || L.w);
  const pcs = new Set(); let help = !!cfg.autoHelp, used = false;
  const calc = () => {
    const b = walls(L.w, L.h || L.w); pcs.forEach(s => b[s] = L.p);
    const att = new Set(); pcs.forEach(s => C.attacksFrom(b, s).forEach(a => { if (b[a] !== 'X') att.add(a); }));
    return { b, att };
  };
  function draw() {
    const { b, att } = calc(); bd.pos = { ...emptyPos(), b }; bd.cls = {};
    const st = cfg.paint(bd, att, pcs, help); bd.render();
    x.hud(st.hud);
    if (st.done) { bd.lock = true; x.win(used ? 2 : 3, st.doneText); }
  }
  bd.onClick = s => { if (!R.includes(s)) return; if (pcs.has(s)) pcs.delete(s); else { if (pcs.size >= cfg.max) return x.msg(`Víc než ${cfg.max} ${pl(cfg.max, 'figurku', 'figurky', 'figurek')} použít nesmíš. Nějakou odeber.`, 'bad'); pcs.add(s); } snd.move(); draw(); };
  if (!cfg.autoHelp) { const e = x.extra(`<div class="btns"><button class="btn ghost sm" id="hl">${cfg.helpLabel}</button></div>`); e.querySelector('#hl').onclick = () => { help = !help; used = true; draw(); }; }
  x.msg('Klikáním figurky pokládáš a odebíráš.', 'info');
  draw();
}
MODES.push({
  id: 'mir', grp: 4, ic: 'Q', name: 'Mírové figurky', short: 'Postav co nejvíc figurek tak, aby se žádné dvě nenapadaly. Slavná úloha osmi dam.',
  rules: 'Klikni na pole a položíš tam figurku. Žádná figurka nesmí napadat jinou. Když se dvě napadají, zčervenají. Nejslavnější je úloha osmi dam: postavit 8 dam na šachovnici 8×8. Začneme ale na malých šachovnicích.',
  noVar: true,
  levels: [{p:'R',w:4,n:4,help:1},{p:'Q',w:4,n:4,help:1},{p:'B',w:4,n:6,help:1},{p:'N',w:4,n:8},{p:'Q',w:5,n:5},{p:'K',w:6,n:9},{p:'R',w:8,n:8},{p:'Q',w:6,n:6},{p:'B',w:6,n:10},{p:'N',w:6,n:18},{p:'Q',w:7,n:7},{p:'K',w:8,n:16},{p:'B',w:8,n:14},{p:'Q',w:8,n:8}],
  desc: L => `Postav ${L.n} ${({ Q: pl(L.n, 'dámu', 'dámy', 'dam'), R: pl(L.n, 'věž', 'věže', 'věží'), B: pl(L.n, 'střelce', 'střelce', 'střelců'), N: pl(L.n, 'jezdce', 'jezdce', 'jezdců'), K: pl(L.n, 'krále', 'krále', 'králů') })[L.p]} na šachovnici ${L.w}×${L.w} tak, aby se nenapadali.`,
  start(x) {
    const L = x.lv;
    placeGame(x, { max: L.n, autoHelp: L.help, helpLabel: 'Ukázat napadená pole', paint(bd, att, pcs, help) {
      let bad = 0; pcs.forEach(s => { if (att.has(s)) { bd.cls[s] = 'bad'; bad++; } });
      if (help) att.forEach(s => { if (!pcs.has(s)) bd.cls[s] = 'att'; });
      return { hud: [['Figurky', `${pcs.size}/${L.n}`], ['Konflikty', bad]], done: pcs.size === L.n && !bad, doneText: `${L.n} figurek v míru!` };
    } });
  }
});
MODES.push({
  id: 'hlidac', grp: 4, ic: 'R', name: 'Hlídač', short: 'Rozestav málo figurek tak, aby hlídaly úplně celou šachovnici.',
  rules: 'Každé pole musí být buď obsazené, nebo napadené některou tvou figurkou. Ohlídaná pole zezelenají. Máš jen omezený počet figurek. Na šachovnici 8×8 stačí 5 dam, zkusíš to?',
  noVar: true,
  levels: [{p:'R',w:4,k:4},{p:'Q',w:4,k:2},{p:'N',w:4,k:4},{p:'K',w:6,k:4},{p:'Q',w:5,k:3},{p:'B',w:5,k:5},{p:'N',w:5,k:5},{p:'Q',w:6,k:3},{p:'B',w:6,k:6},{p:'R',w:8,k:8},{p:'K',w:8,k:9},{p:'Q',w:7,k:4},{p:'N',w:6,k:8},{p:'Q',w:8,k:5}],
  desc: L => `Ohlídej šachovnici ${L.w}×${L.w} pomocí ${L.k} ${({ Q: pl(L.k, 'dámy', 'dam', 'dam'), R: pl(L.k, 'věže', 'věží', 'věží'), B: pl(L.k, 'střelce', 'střelců', 'střelců'), N: pl(L.k, 'jezdce', 'jezdců', 'jezdců'), K: pl(L.k, 'krále', 'králů', 'králů') })[L.p]}.`,
  start(x) {
    const L = x.lv, tot = L.w * L.w;
    placeGame(x, { max: L.k, autoHelp: true, paint(bd, att, pcs) {
      let c = 0; region(L.w, L.w).forEach(s => { if (pcs.has(s) || att.has(s)) { c++; if (!pcs.has(s)) bd.cls[s] = 'cov'; } });
      return { hud: [['Figurky', `${pcs.size}/${L.k}`], ['Ohlídáno', `${c}/${tot}`]], done: c === tot, doneText: `Celá šachovnice ohlídaná ${pcs.size} ${pl(pcs.size, 'figurkou', 'figurkami', 'figurkami')}!` };
    } });
  }
});

/* --- Hádanky: Jezdcova procházka --- */
function tourSolve(R, holes, path, limit) {
  const free = new Set(R.filter(s => !holes.has(s) && !path.includes(s))); let nodes = 0;
  const nb = s => C.KN.map(([a, b]) => { const r = (s >> 3) + a, f = (s & 7) + b; return r >= 0 && r < 8 && f >= 0 && f < 8 ? r * 8 + f : -1; }).filter(q => free.has(q));
  const seq = [];
  function rec(s) {
    if (!free.size) return true;
    if (++nodes > limit) return false;
    const ns = nb(s).sort((a, b) => nb(a).length - nb(b).length);
    for (const q of ns) { free.delete(q); seq.push(q); if (rec(q)) return true; seq.pop(); free.add(q); }
    return false;
  }
  const ok = rec(path[path.length - 1]);
  return ok ? seq : null;
}
MODES.push({
  id: 'prochazka', grp: 4, ic: 'N', name: 'Jezdcova procházka', short: 'Proskákej jezdcem všechna pole šachovnice, na každé smíš jen jednou.',
  rules: 'Vyber pole, kde jezdec začne. Pak skákej tak, abys navštívil každé pole právě jednou. Navštívená pole dostanou číslo. Tah můžeš vrátit. Dobrá rada: skákej nejdřív na pole, odkud vede nejméně dalších skoků, obvykle u kraje a v rozích.',
  noVar: true,
  levels: [{w:3,h:3,hole:1},{w:3,h:4},{w:4,h:3},{w:4,h:5},{w:3,h:7},{w:5,h:5},{w:5,h:6},{w:6,h:6},{w:7,h:7},{w:8,h:8}],
  desc: L => `Šachovnice ${L.w}×${L.h}${L.hole ? ' bez prostředního pole' : ''}: ${L.w * L.h - (L.hole ? 1 : 0)} polí.`,
  start(x) {
    const L = x.lv, bd = x.board, R = region(L.w, L.h), holes = new Set(L.hole ? [7 * 8 - 8 + 1] : []); bd.size(L.w, L.h);
    const total = R.length - holes.size; let path = [], undos = 0, hinted = false;
    const draw = () => {
      const b = walls(L.w, L.h); holes.forEach(s => b[s] = 'X'); if (path.length) b[path[path.length - 1]] = 'N';
      bd.pos = { ...emptyPos(), b }; bd.marks = {}; path.slice(0, -1).forEach((s, i) => bd.marks[s] = i + 1); bd.cls = {}; holes.forEach(s => bd.cls[s] = 'hole'); bd.render();
      x.hud([['Navštíveno', `${path.length}/${total}`], ['Vráceno', undos]]);
    };
    const targets = () => { const s = path[path.length - 1]; return rays(walls(L.w, L.h), s, 'N').filter(q => R.includes(q) && !holes.has(q) && !path.includes(q)); };
    bd.onClick = s => {
      if (path.length) return;
      if (!R.includes(s) || holes.has(s)) return;
      if (!tourSolve(R, holes, [s], 200000)) { x.msg(`Z pole ${C.sqName(s)} procházka nejde. Vyber jiné.`, 'bad'); snd.bad(); return; }
      path = [s]; bd.onClick = null; x.msg('Skákej na pole, kde jsi ještě nebyl.', 'info'); draw();
    };
    bd.movable = s => path.length && s === path[path.length - 1] ? targets() : null;
    bd.onMove = (f, t) => {
      path.push(t); snd.move(); draw();
      if (path.length === total) { const st = undos === 0 ? 3 : undos <= 4 ? 2 : 1; return x.win(hinted ? Math.min(2, st) : st, `Všech ${total} polí! Vráceno tahů: ${undos}.`); }
      if (!targets().length) { snd.bad(); x.msg('Jezdec uvízl. Vrať pár tahů zpátky.', 'bad'); }
    };
    const e = x.extra('<div class="btns"><button class="btn ghost sm" id="un">Vrátit tah</button><button class="btn ghost sm" id="ht">Poradit</button></div>');
    e.querySelector('#un').onclick = () => { if (path.length > 1) { path.pop(); undos++; x.msg('', ''); draw(); } };
    e.querySelector('#ht').onclick = () => {
      if (!path.length) return x.msg('Nejdřív vyber, kde jezdec začne.', 'info');
      hinted = true; const sol = tourSolve(R, holes, path, 300000);
      if (!sol) return x.msg('Odsud už to nejde dokončit. Vrať tahy zpátky.', 'bad');
      bd.cls = { [sol[0]]: 'hint' }; bd.render(); x.msg('Zkus skočit na zelené pole.', 'info');
    };
    x.msg('Klikni na pole, kde jezdec začne.', 'info');
    draw();
  }
});

/* --- Taktika: Šachy a braní --- */
MODES.push({
  id: 'sachy', grp: 5, ic: 'Q', name: 'Všechny šachy', short: 'Najdi všechny tahy, které dávají šach (nebo všechna braní). Nic nepřehlédni!',
  rules: 'Silní hráči v každé pozici nejdřív prohlédnou všechny šachy a braní. Zahraj každý takový tah, tah se započítá a pozice se vrátí. Ostatní tahy se počítají jako chyba. Kolik jich v pozici je, vidíš nahoře.',
  levels: [{w:'Q',k:[2,4]},{w:'RN',k:[2,4]},{w:'QB',k:[3,6]},{w:'RBN',b:'pp',k:[3,6]},{cap:1,w:'RB',b:'npp',k:[2,4]},{w:'QRN',b:'rpp',k:[4,8]},{cap:1,w:'QRN',b:'rbpp',k:[3,6]},{w:'QRBNPP',b:'rbnpp',k:[5,9]},{cap:1,w:'QRRBNPP',b:'qrbnppp',k:[4,8]},{w:'QRRBNNP',b:'qrbnppp',k:[6,10]}],
  desc: L => `Najdi ${L.cap ? 'všechna braní' : 'všechny šachy'} pro bílého (${L.k[0]} až ${L.k[1]}).`,
  start(x) {
    const L = x.lv, r = x.rng, bd = x.board; let p, ans;
    const key = m => C.sqName(m.from) + C.sqName(m.to);
    for (let t = 0; t < 2000; t++) {
      p = randPos(r, L.w, L.b || '', 'w'); if (!p || C.inCheck(p, 'w')) continue;
      ans = new Map(); C.legalMoves(p).forEach(m => { if (L.cap ? (p.b[m.to] || m.flag === 'ep') : C.inCheck(C.make(p, m))) ans.set(key(m), m); });
      if (ans.size >= L.k[0] && ans.size <= L.k[1]) break; p = null;
    }
    if (!p) return x.msg('Úlohu se nepodařilo připravit.', 'bad');
    const found = new Set(); let errs = 0;
    const draw = () => { bd.pos = p; bd.cls = {}; found.forEach(k => bd.cls[ans.get(k).to] = 'ok'); bd.render(); x.hud([['Nalezeno', `${found.size}/${ans.size}`], ['Chyby', errs]]); $('#fl').innerHTML = [...found].map(k => C.san(p, ans.get(k))).join(', ') || '&nbsp;'; };
    x.extra('<div class="moves" id="fl"></div>');
    bd.movable = s => legalTo(p, s);
    bd.onMove = (f, t) => {
      const k = C.sqName(f) + C.sqName(t);
      if (ans.has(k)) { if (found.has(k)) x.msg('Tenhle už máš.', 'info'); else { found.add(k); snd.ok(); x.msg((L.cap ? 'Braní ' : 'Šach ') + C.san(p, ans.get(k)) + '!', 'ok'); } }
      else { errs++; snd.bad(); x.msg(L.cap ? 'Tohle nic nebere.' : 'Tohle není šach.', 'bad'); }
      draw();
      if (found.size === ans.size) x.win(errs === 0 ? 3 : errs <= 2 ? 2 : 1, `Všech ${ans.size}, chyby: ${errs}.`);
    };
    x.msg('Hraje bílý. Zahraj postupně všechny.', 'info');
    draw();
  }
});

/* --- Taktika: Zachraň figurku, Vyhraj materiál --- */
MODES.push(puzzleMode({
  id: 'obrana', grp: 5, ic: 'B', name: 'Zachraň figurku', short: 'Soupeř ti hrozí vzít figurku. Najdi tah, po kterém nic neztratíš.',
  rules: 'Materiál je vyrovnaný, ale soupeř ti hrozí něco vzít. Kdybys hrál jinak, přijdeš o materiál. Najdi jediný tah, který vše udrží: uhni, kryj, zakryj cestu nebo seber útočníka. Počítač pak za soupeře zahraje svůj nejlepší tah a uvidíš, že nic nezíská. První úrovně jsou na malé šachovnici.',
  set: 'obrana', per: 4, ask: 'Co ti hrozí? Zachraň to.', good: 'Zachráněno, soupeř nic nezískal!', key: 'Dobrá obrana!', wait: 'Soupeř hledá svůj nejlepší tah…',
  levels: [...Array(9)].map((_, i) => ({ i })),
  desc: (L, i) => ['Šachovnice 5×5: věž a jezdec.', 'Šachovnice 5×5: dáma a střelec.', 'Šachovnice 6×6: věž a střelec.', 'Šachovnice 6×6: dáma a jezdec.', 'Věž a jezdec s pěšci.', 'Dáma a střelec s pěšci.', 'Dáma, věž a jezdec.', 'Skoro plná pozice.', 'Plná pozice, hrozba je dobře schovaná.'][i]
}));
MODES.push(puzzleMode({
  id: 'kombinace', grp: 5, ic: 'N', name: 'Vyhraj materiál', short: 'Najdi kombinaci, po které soupeř o něco přijde. Vidlička, vazba, odtažení…',
  rules: 'Materiál je vyrovnaný a nic se nedá sebrat zadarmo. Jeden tah ale soupeři způsobí potíže: šach s vidličkou, vazba, odtažení obránce nebo hrozba matem. Počítač za soupeře hraje nejlepší obranu a ty musíš kombinaci dotáhnout, dokud materiál opravdu nezískáš. Ověřil jsem, že vyhrává jen jeden první tah.',
  set: 'kombinace', per: 3, ask: 'Najdi tah, který vyhraje materiál.', good: 'Kombinace vyšla!', key: 'Výborně!',
  levels: [...Array(8)].map((_, i) => ({ i })),
  desc: (L, i) => ['Šachovnice 6×6: věž a jezdec.', 'Šachovnice 6×6: dáma a jezdec.', 'Šachovnice 6×6: dáma a věž.', 'Věž a jezdec s pěšci.', 'Dáma a střelec s pěšci.', 'Věž, střelec a jezdec.', 'Dáma, věž a jezdec.', 'Plná pozice, těžké.'][i]
}));

/* --- Taktika: Sprint --- */
MODES.push({
  id: 'sprint', grp: 5, ic: 'K', name: 'Taktický sprint', short: 'Vyřeš co nejvíc úloh, než doběhne čas. Tři chyby a konec!',
  rules: 'Úlohy jdou rychle za sebou: maty jedním tahem, volné figurky a vidličky. Na každou máš jen jeden pokus. Musíš jich vyřešit dost, než doběhne čas, a smíš udělat nejvýš dvě chyby.',
  noVar: true,
  levels: [{t:120,g:4,s:[['mat1',0,2]]},{t:120,g:5,s:[['volna',0,4]]},{t:120,g:6,s:[['mat1',0,4],['volna',0,4]]},{t:150,g:8,s:[['mat1',2,6],['vidlicka',0,3]]},{t:150,g:10,s:[['mat1',3,8],['volna',3,8],['vidlicka',2,6]]},{t:120,g:10,s:[['mat1',4,10],['volna',4,10],['vidlicka',3,10]]},{t:180,g:15,s:[['mat1',5,10],['volna',6,10],['vidlicka',5,10],['obrana',4,9]]}],
  desc: L => `${L.g} úloh za ${Math.floor(L.t / 60)}:${String(L.t % 60).padStart(2, '0')} min.`,
  start(x) {
    const L = x.lv, r = mulberry(Date.now() & 0xffffffff), bd = x.board;
    const pool = []; L.s.forEach(([set, a, b]) => (PZ[set] || []).slice(a, b).flat().forEach(P => pool.push({ set, P })));
    shuffle(pool, r);
    let i = 0, ok = 0, errs = 0, left = L.t, run = false, cur, pos;
    const hud = () => x.hud([['Vyřešeno', `${ok}/${L.g}`], ['Chyby', `${errs}/3`], ['Čas', `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`]]);
    const ask = { mat1: 'Mat jedním tahem!', volna: 'Seber volnou figurku!', vidlicka: 'Najdi vidličku!', obrana: 'Zachraň figurku!' };
    function load() {
      cur = pool[i++ % pool.length]; pos = C.parseFEN(cur.P.fen); let flip = !cur.P.w && r() < .4;
      if (flip) pos = mirror(pos);
      bd.size(cur.P.w || 8); bd.flip = flip; bd.pos = pos; bd.last = null; bd.cls = {}; bd.check = -1; bd.lock = false; bd.render();
      x.msg(`Hraje ${pos.turn === 'w' ? 'bílý' : 'černý'}. ${ask[cur.set]}`, 'info'); cur.flip = flip;
    }
    const correct = (m, a) => cur.set === 'mat1' ? C.isMate(a) : (cur.P.sol || cur.P.line[0].split('|')).map(s => (cur.flip ? mirSol(s) : s).slice(0, 4)).includes(C.sqName(m.from) + C.sqName(m.to));
    bd.movable = s => run ? legalTo(bd.pos, s) : null;
    bd.onMove = (f, t) => {
      const m = findMove(bd.pos, f, t), a = C.make(bd.pos, m); bd.pos = a; bd.last = m; bd.render();
      if (correct(m, a)) { ok++; snd.ok(); hud(); if (ok >= L.g) { run = false; return x.win(errs === 0 ? 3 : errs === 1 ? 2 : 1, `${ok} úloh, chyby: ${errs}, zbylo ${left} s.`); } return x.later(load, 350); }
      errs++; snd.bad(); hud(); bd.lock = true;
      const mm = C.legalMoves(pos).find(q => correct(q, C.make(pos, q)));
      bd.pos = pos; bd.last = null; if (mm) bd.cls = { [mm.from]: 'hint', [mm.to]: 'hint' }; bd.render(); x.msg('Chyba! Správný tah je zeleně.', 'bad');
      if (errs >= 3) { run = false; return x.later(() => x.lose(`Tři chyby. Vyřešeno ${ok} z ${L.g}.`), 900); }
      x.later(load, 1300);
    };
    const e = x.extra('<div class="btns"><button class="btn" id="go">Start</button></div>');
    e.querySelector('#go').onclick = function () { this.remove(); run = true; load(); hud(); x.every(() => { if (!run) return; left--; hud(); if (left <= 0) { run = false; x.lose(`Čas vypršel. Vyřešeno ${ok} z ${L.g}.`); } }, 1000); };
    hud(); x.msg('Až budeš připravený, stiskni Start.', 'info');
  }
});

/* --- Koncovky: Král a pěšec --- */
let KT = null;
function kpkTables() {
  if (KT) return KT;
  const dec = s => { const bin = atob(s), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };
  KT = { W: dec(window.KPK.W), B: dec(window.KPK.B) }; return KT;
}
const kpkIdx = (wk, bk, ps) => (wk * 64 + bk) * 48 + ps - 8;
const kpkBit = (a, i) => (a[i >> 3] >> (i & 7)) & 1;
MODES.push({
  id: 'kpk', grp: 6, ic: 'P', name: 'Král a pěšec', short: 'Dovedeš pěšce do dámy proti bránícímu se králi? Nauč se opozici.',
  rules: 'Máš krále a pěšce, soupeř jen krále. Každá pozice je vyhraná, ale jeden špatný tah ji může změnit v remízu. Počítač to pozná a ukáže ti, které tahy vyhrávají. Rady: král má jít před pěšce, ne za něj. Opozice znamená, že králové stojí proti sobě s jedním polem mezi sebou a ten, kdo nemusí táhnout, vyhrává. Krajní pěšec se vyhrát skoro nedá.',
  levels: [...Array(8)].map((_, i) => ({ i })),
  desc: (L, i) => ['Pěšec je skoro u cíle.', 'Pěšec v půlce cesty.', 'Pozor, ne každý tah vyhrává.', 'Musíš hrát přesně.', 'Pěšec je ještě daleko a vyhrávají jen dva tahy.', 'Vyhrává jediný tah.', 'Černý král stojí před pěšcem. Opozice!', 'Krajní pěšec, vzácná výhra.'][i],
  start(x) {
    const T = kpkTables(), r = x.rng, bd = x.board, list = shuffle((window.KPK.lv[x.li] || []).slice(), r).slice(0, 2);
    let round = 0, errs = 0, wrong = 0, hinted = false;
    const parts = p => ({ wk: p.b.indexOf('K'), bk: p.b.indexOf('k'), ps: p.b.indexOf('P') });
    const winMoves = p => C.legalMoves(p).filter(m => { const a = C.make(p, m), q = parts(a); if (q.ps < 0) return !m.promo ? false : kpkPromo(a); return kpkBit(T.B, kpkIdx(q.wk, q.bk, q.ps)); });
    const kpkPromo = a => C.hasLegal(a) && !C.legalMoves(a).some(m => a.b[m.to] === 'Q');
    function load() { bd.pos = C.parseFEN(list[round]); bd.last = null; bd.cls = {}; bd.lock = false; bd.render(); wrong = 0; x.hud([['Pozice', `${round + 1}/${list.length}`], ['Chyby', errs]]); x.msg('Bílý na tahu vyhraje. Dovedeš pěšce do dámy?', 'info'); }
    bd.movable = s => bd.pos.turn === 'w' ? legalTo(bd.pos, s) : null;
    bd.onMove = (f, t) => {
      const before = bd.pos, m = findMove(before, f, t), a = C.make(before, m), q = parts(a);
      const good = q.ps < 0 ? kpkPromo(a) : kpkBit(T.B, kpkIdx(q.wk, q.bk, q.ps));
      if (!good) {
        errs++; wrong++; snd.bad(); bd.pos = a; bd.last = m; bd.render(); bd.lock = true;
        x.msg('Tímhle tahem se výhra ztratí, pozice by byla remíza. Zkus jiný tah.', 'bad');
        x.later(() => { bd.pos = before; bd.last = null; bd.lock = false; if (wrong >= 2) { bd.cls = {}; winMoves(before).forEach(mm => { bd.cls[mm.from] = 'hint'; bd.cls[mm.to] = 'hint'; }); x.msg('Vyhrávající tahy jsou zeleně.', 'info'); } bd.render(); x.hud([['Pozice', `${round + 1}/${list.length}`], ['Chyby', errs]]); }, 1100);
        return;
      }
      wrong = 0; bd.cls = {}; bd.pos = a; bd.last = m; snd.move(); bd.render();
      if (m.promo) { snd.ok(); round++; x.msg('Dáma! Teď už je výhra jasná.', 'ok'); bd.lock = true; return x.later(() => { if (round < list.length) return load(); if (errs > 6) return x.lose(`Chyb: ${errs}. Zkus to znovu, opozice chce trénink.`); x.win((errs === 0 ? 3 : errs <= 2 ? 2 : 1) - (hinted && errs === 0 ? 1 : 0), `Chyby: ${errs}.`); }, 1300); }
      bd.lock = true;
      x.later(() => {
        // černý: bránit se co nejblíž k proměnnému poli
        // černý volí nejtěžší obranu: tah, po kterém má bílý nejméně vyhrávajících pokračování
        const ms = C.legalMoves(bd.pos), pp = parts(bd.pos), goal = pp.ps & 7;
        let best = ms[0], bs = 1e9;
        for (const mm of ms) {
          const n = C.make(bd.pos, mm), q2 = parts(n); if (q2.ps < 0) { best = mm; break; }
          const wins = winMoves(n).length; if (!wins) { best = mm; break; }
          const d = wins * 100 + Math.max(Math.abs(q2.bk & 7) - goal, goal - (q2.bk & 7)) + Math.abs((q2.bk >> 3) - ((pp.ps >> 3) - 1)) * .7;
          if (d < bs) { bs = d; best = mm; }
        }
        bd.pos = C.make(bd.pos, best); bd.last = best; bd.lock = false; snd.move(); bd.render();
        if (bd.pos.b.indexOf('P') < 0) x.lose('Černý král sebral pěšce.');
      }, 420);
    };
    const e = x.extra('<div class="btns"><button class="btn ghost sm" id="ht">Poradit</button></div>');
    e.querySelector('#ht').onclick = () => { if (bd.lock || bd.pos.turn !== 'w') return; hinted = true; bd.cls = {}; winMoves(bd.pos).forEach(mm => { bd.cls[mm.from] = 'hint'; bd.cls[mm.to] = 'hint'; }); bd.render(); x.msg('Zelené tahy vyhrávají.', 'info'); };
    if (!list.length) return x.msg('Pozice chybí.', 'bad');
    load();
  }
});

/* ---------- partie ---------- */
/* síla počítače podle ELO: hloubka výpočtu, šum v hodnocení a občasné hrubé chyby */
const ELO_MIN = 400, ELO_MAX = 2400;
function eloOpts(e) {
  e = Math.max(ELO_MIN, Math.min(ELO_MAX, e));
  const depth = e < 700 ? 1 : e < 1100 ? 2 : e < 1500 ? 3 : e < 1900 ? 4 : e < 2200 ? 5 : 6;
  const noise = Math.max(0, Math.round((2100 - e) / 4.5));
  const blunder = e < 1300 ? +((1300 - e) / 2600).toFixed(3) : 0;
  return { depth, noise, blunder, time: depth >= 4 ? 900 + (depth - 3) * 600 : 1500 };
}
const eloName = e => e < 700 ? 'úplný začátečník' : e < 1000 ? 'začátečník' : e < 1300 ? 'mírně pokročilý' : e < 1600 ? 'klubový hráč' : e < 1900 ? 'silný klubový hráč' : e < 2200 ? 'expert' : 'mistr';
let me = store.get('sachy-elo-v1', { r: 800, n: 0, w: 0, d: 0, l: 0 });
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
let play = store.get('sachy-hra-v1', null);
function newPlay(opt) { play = Object.assign({ opp: 0, elo: 800, color: 'w' }, opt || {}, { hist: [START], moves: [], rated: true, done: false }); if (play.color === 'r') play.color = Math.random() < .5 ? 'w' : 'b'; store.set('sachy-hra-v1', play); }
if (!play || !play.hist) newPlay();
if (play.elo == null) { play.elo = play.opp >= 0 ? [500, 800, 1100, 1400, 1700, 2000][play.opp] || 800 : 800; play.opp = play.opp >= 0 ? 0 : -1; play.rated = false; }
// pole, kam se dá naplánovat předtah (geometricky, bez ohledu na překážky)
function preTargets(b, s) {
  const p = b[s]; if (!p) return [];
  const t = p.toUpperCase(), c = C.colorOf(p), r = s >> 3, f = s & 7, out = [];
  const add = (rr, ff) => { if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) out.push(rr * 8 + ff); };
  if (t === 'P') { const d = c === 'w' ? -1 : 1; add(r + d, f); if (r === (c === 'w' ? 6 : 1)) add(r + 2 * d, f); add(r + d, f - 1); add(r + d, f + 1); return out; }
  if (t === 'N') { C.KN.forEach(([a, bb]) => add(r + a, f + bb)); return out; }
  if (t === 'K') { C.AL.forEach(([a, bb]) => add(r + a, f + bb)); if (s === (c === 'w' ? 60 : 4)) { add(r, 6); add(r, 2); } return out; }
  const dirs = t === 'B' ? C.DG : t === 'R' ? C.OR : C.AL;
  dirs.forEach(([a, bb]) => { for (let k = 1; k < 8; k++) add(r + a * k, f + bb * k); });
  return out;
}
function viewPlay() {
  stopGame();
  app.innerHTML = `<section class="band game"><div class="wrap">
    <div class="bcol"><div id="bd"></div></div>
    <aside class="panel">
      <h1>Partie</h1>
      <div class="row" style="margin-top:14px">
        <label class="f" for="opp">Soupeř<select id="opp"><option value="0">Počítač</option><option value="-1">Kamarád u stejného počítače</option></select></label>
        <label class="f" for="col">Hraješ<select id="col"><option value="w">bílými</option><option value="b">černými</option><option value="r">náhodně</option></select></label>
      </div>
      <div class="elo" id="elobox"><label class="f" for="elo">Síla počítače: <b id="elov"></b></label>
        <input type="range" id="elo" min="${ELO_MIN}" max="${ELO_MAX}" step="50">
        <div class="elob"><button class="btn ghost sm" id="elome" type="button">Podle mě</button><span id="myelo"></span></div></div>
      <div class="btns"><button class="btn sm" id="new">Nová partie</button><button class="btn ghost sm" id="undo">Vrátit tah</button><button class="btn ghost sm" id="hint">Poradit</button><button class="btn ghost sm" id="resign">Vzdát</button><button class="btn ghost sm" id="flip">Otočit</button></div>
      <div id="msg" class="msg"></div>
      <p class="note">Předtah: když počítač přemýšlí, můžeš už táhnout. Tah se zahraje hned po jeho tahu. Zrušíš ho pravým tlačítkem nebo klepnutím mimo figurky.</p>
      <div class="capt" id="cw"></div><div class="capt" id="cb"></div>
      <div class="moves" id="mv"></div>
    </aside></div></section>`;
  const bd = new Board($('#bd')); const g = G = { timers: [], dead: false };
  $('#opp').value = play.opp >= 0 ? 0 : -1; $('#col').value = play.color; $('#elo').value = play.elo;
  const vsAI = () => play.opp >= 0;
  const showElo = () => {
    const e = +$('#elo').value; $('#elov').textContent = `ELO ${e} (${eloName(e)})`;
    $('#myelo').innerHTML = `Tvoje ELO: <b>${Math.round(me.r)}</b>${me.n ? ` · partií ${me.n} (výher ${me.w}, remíz ${me.d}, proher ${me.l})` : ' · zatím odhad'}`;
    $('#elobox').style.display = +$('#opp').value >= 0 ? '' : 'none';
  };
  showElo();
  $('#elo').oninput = () => { showElo(); x.msg('Nová síla platí od nové partie.', 'info'); };
  $('#elome').onclick = () => { $('#elo').value = Math.round(me.r / 50) * 50; showElo(); x.msg('Nová síla platí od nové partie.', 'info'); };
  // započítání partie do tvého ELO (jen partie proti počítači bez vracení tahů a nápovědy)
  function rate(score, why) {
    if (!vsAI() || play.done) return '';
    play.done = true; store.set('sachy-hra-v1', play);
    if (!play.rated) return ' Partie se do ELO nepočítá (vracel jsi tahy nebo použil nápovědu).';
    const exp = 1 / (1 + Math.pow(10, (play.elo - me.r) / 400)), K = me.n < 20 ? 40 : 24, d = Math.round(K * (score - exp));
    me.r = Math.max(100, me.r + d); me.n++; if (score === 1) me.w++; else if (score === 0) me.l++; else me.d++;
    store.set('sachy-elo-v1', me); showElo();
    return ` Tvoje ELO: ${Math.round(me.r)} (${d >= 0 ? '+' : ''}${d}).`;
  }
  const cur = () => C.parseFEN(play.hist[play.hist.length - 1]);
  bd.flip = vsAI() ? play.color === 'b' : !!play.flip;
  let pre = null, thinking = false, gen = 0;
  const x = { msg(t, k) { const m = $('#msg'); if (m) { m.className = 'msg ' + (k || ''); m.textContent = t; } } };
  function status() {
    if (play.resigned) return { end: 1, t: 'Vzdal ses. Vyhrál počítač.' + (play.rmsg || ''), k: 'bad' };
    const p = cur(), legal = C.legalMoves(p), side = p.turn === 'w' ? 'bílý' : 'černý';
    const key = play.hist[play.hist.length - 1].split(' ').slice(0, 4).join();
    const reps = play.hist.filter(f => f.split(' ').slice(0, 4).join() === key).length;
    if (!legal.length) return C.inCheck(p) ? { end: 1, t: `Mat! Vyhrál ${p.turn === 'w' ? 'černý' : 'bílý'}.`, k: 'ok' } : { end: 1, t: 'Pat. Remíza.', k: 'info' };
    if (C.insufficient(p.b)) return { end: 1, t: 'Remíza: nikdo už nemůže dát mat.', k: 'info' };
    if (p.half >= 100) return { end: 1, t: 'Remíza podle pravidla 50 tahů.', k: 'info' };
    if (reps >= 3) return { end: 1, t: 'Remíza: třikrát stejná pozice.', k: 'info' };
    return { end: 0, t: (C.inCheck(p) ? 'Šach! ' : '') + `Na tahu: ${side}.`, k: C.inCheck(p) ? 'bad' : '' };
  }
  function paintPre() {
    bd.cls = {};
    if (pre) { bd.cls[pre.from] = 'pre'; bd.cls[pre.to] = 'pre'; }
    bd.render();
    if (pre) x.msg(`Předtah ${C.sqName(pre.from)}–${C.sqName(pre.to)} čeká na tah počítače.`, 'info');
    else if (thinking) x.msg('Počítač přemýšlí…', 'info');
  }
  function render() {
    const p = cur(); bd.pos = p; bd.check = C.inCheck(p) ? C.kingSq(p.b, p.turn) : -1;
    const lm = play.moves[play.moves.length - 1]; bd.last = lm ? { from: lm.from, to: lm.to } : null;
    bd.cls = {}; if (pre) { bd.cls[pre.from] = 'pre'; bd.cls[pre.to] = 'pre'; }
    bd.render();
    const st = status();
    if (st.end && vsAI() && !play.done) { const p2 = cur(); const res = !C.legalMoves(p2).length && C.inCheck(p2) ? (p2.turn === play.color ? 0 : 1) : .5; st.t += rate(res); }
    else if (st.end && play.resigned) st.t = 'Vzdal ses. Vyhrál počítač.' + (play.rmsg || '');
    x.msg(st.t, st.k);
    $('#mv').innerHTML = play.moves.length ? play.moves.map((m, i) => `${i % 2 === 0 ? `<span><i>${i / 2 + 1}.</i>` : ''}${m.san} ${i % 2 ? '</span>' : ''}`).join('') + (play.moves.length % 2 ? '</span>' : '') : '<span style="color:var(--mut)">Zatím žádný tah.</span>';
    $('#mv').scrollTop = 1e6;
    const cnt = { P: 8, N: 2, B: 2, R: 2, Q: 1 }, have = {}; p.b.forEach(c => { if (c) have[c] = (have[c] || 0) + 1; });
    let wl = '', bl = '', mat = 0;
    for (const t of 'QRBNP') {
      const lw = Math.max(0, cnt[t] - (have[t] || 0)), lb = Math.max(0, cnt[t] - (have[t.toLowerCase()] || 0));
      for (let i = 0; i < lb; i++) wl += pieceSVG(t.toLowerCase()); for (let i = 0; i < lw; i++) bl += pieceSVG(t);
      mat += (lb - lw) * C.VAL[t];
    }
    $('#cw').innerHTML = wl + (mat > 0 ? `<b>+${Math.round(mat / 100)}</b>` : ''); $('#cb').innerHTML = bl + (mat < 0 ? `<b>+${Math.round(-mat / 100)}</b>` : '');
    store.set('sachy-hra-v1', play);
    if (!st.end && vsAI() && p.turn !== play.color) aiMove();
  }
  function doMove(m) { const p = cur(); play.moves.push({ from: m.from, to: m.to, san: C.san(p, m) }); play.hist.push(C.toFEN(C.make(p, m))); snd.move(); render(); }
  function aiMove() {
    if (thinking) return; thinking = true; const my = gen; x.msg('Počítač přemýšlí…', 'info'); if (pre) paintPre();
    think(cur(), eloOpts(play.elo)).then(m => {
      if (g.dead || my !== gen) return;
      thinking = false; if (!m) return render();
      const q = pre; pre = null; doMove(m);
      if (q && !status().end) {
        const p = cur(), ms = C.legalMoves(p, q.from).filter(mm => mm.to === q.to);
        if (ms.length) { const t = setTimeout(() => { if (!g.dead && my === gen) doMove(ms.find(mm => mm.promo === 'Q') || ms[0]); }, 150); g.timers.push(t); }
        else x.msg('Předtah už nešel zahrát. Jsi na tahu.', 'bad');
      }
    });
  }
  bd.movable = s => {
    const p = cur(); if (status().end) return null;
    if (vsAI() && p.turn !== play.color) return C.colorOf(p.b[s]) === play.color ? preTargets(p.b, s) : null;
    return legalTo(p, s);
  };
  bd.onEmpty = () => { if (pre) { pre = null; paintPre(); x.msg('Předtah zrušen.', 'info'); } };
  bd.onMove = (f, t) => {
    const p = cur();
    if (vsAI() && p.turn !== play.color) { pre = { from: f, to: t }; paintPre(); return; }
    const ms = C.legalMoves(p, f).filter(m => m.to === t);
    if (!ms.length) return bd.render();
    if (ms.length > 1) {
      const c = p.turn; const o = document.createElement('div'); o.className = 'over';
      o.innerHTML = `<div class="box"><h2>Proměna pěšce</h2><p>Vyber figurku:</p><div class="promo">${'QRBN'.split('').map(q => `<button data-q="${q}" aria-label="${NOM[q]}">${icon(q, c)}</button>`).join('')}</div></div>`;
      $('.bcol').appendChild(o);
      o.querySelectorAll('button').forEach(b => b.onclick = () => { o.remove(); doMove(ms.find(m => m.promo === b.dataset.q)); });
      return;
    }
    doMove(ms[0]);
  };
  const reset = () => { gen++; thinking = false; pre = null; bd.clear(false); };
  $('#new').onclick = () => { reset(); newPlay({ opp: +$('#opp').value, elo: +$('#elo').value, color: $('#col').value }); bd.flip = vsAI() ? play.color === 'b' : false; render(); };
  $('#opp').onchange = () => { showElo(); x.msg('Nastavení platí od nové partie.', 'info'); };
  $('#col').onchange = () => x.msg('Nastavení platí od nové partie.', 'info');
  $('#resign').onclick = () => {
    if (!vsAI() || status().end || !play.moves.length) return;
    reset(); play.rmsg = rate(0); play.resigned = true; render();
  };
  $('#undo').onclick = () => {
    if (play.resigned) return;
    let k = vsAI() ? (cur().turn === play.color ? 2 : 1) : 1;
    k = Math.min(k, play.moves.length); if (!k) return;
    reset(); play.hist.splice(-k); play.moves.splice(-k); if (vsAI()) play.rated = false;
    if (vsAI() && cur().turn !== play.color && play.moves.length) { play.hist.splice(-1); play.moves.splice(-1); }
    render();
  };
  $('#flip').onclick = () => { bd.flip = !bd.flip; play.flip = bd.flip; bd.render(); };
  $('#hint').onclick = () => {
    const p = cur(); if (thinking || status().end || (vsAI() && p.turn !== play.color)) return;
    x.msg('Hledám dobrý tah…', 'info'); const my = gen; if (vsAI()) play.rated = false;
    think(p, { depth: 4, time: 1200 }).then(m => { if (!m || g.dead || my !== gen) return; bd.cls = { [m.from]: 'hint', [m.to]: 'hint' }; bd.render(); x.msg('Zkus tah: ' + C.san(p, m), 'ok'); });
  };
  render();
}

/* ---------- stránky ---------- */
const GRPS = [
  { n: 1, h: 'Jak chodí figurky', p: 'Nauč se pohyb každé figurky tak, abys o něm nemusel přemýšlet.' },
  { n: 2, h: 'Vidět šachovnici', p: 'Jména polí, hlídaná pole, představivost a počítání materiálu.' },
  { n: 3, h: 'Paměť', p: 'Pozice, tahy a zahájení zpaměti. Šachista si musí hodně pamatovat.' },
  { n: 4, h: 'Hádanky na malé šachovnici', p: 'Klasické šachové hádanky: osm dam, hlídači a procházka jezdce. Začínají na šachovnicích 3×3 až 6×6.' },
  { n: 5, h: 'Taktika', p: 'Volné figurky, vidličky, obrana, kombinace a maty. Takhle se vyhrávají partie.' },
  { n: 6, h: 'Koncovky a hry', p: 'Dotáhni výhru do konce: mat osamělému králi, král a pěšec, pěšcová bitva.' }
];
const modeStars = m => Object.values(prog[m.id] || {}).reduce((a, b) => a + b, 0);
const unlocked = (m, i) => i === 0 || (prog[m.id] || {})[i - 1] > 0;

function viewHome(scroll) {
  stopGame();
  const total = MODES.reduce((a, m) => a + m.levels.length, 0), got = MODES.reduce((a, m) => a + modeStars(m), 0);
  app.innerHTML = `<section class="band hero"><div class="wrap">
    <div><h1>Šachový trenažér</h1>
    <p>Zahraj si partii proti počítači nebo trénuj v ${MODES.length} hrách. Každá hra má úrovně od úplně snadných až po opravdu těžké.</p>
    <div class="cta"><a class="btn" href="#hra">Hrát partii</a><a class="btn alt" href="#hvezdy">Začít trénovat</a></div>
    <div class="stats"><div><b>${MODES.length}</b><span>tréninkových her</span></div><div><b>${total}</b><span>úrovní</span></div><div><b>${got} / ${total * 3}</b><span>tvých hvězdiček</span></div></div></div>
    <div class="demo" id="demo"></div></div></section>
    <section class="band" id="trenink-sec"><div class="wrap">${GRPS.map(gr => `<div class="grp"><h2>${gr.h}</h2><p>${gr.p}</p><div class="cards">${MODES.filter(m => m.grp === gr.n).map(m => {
      const s = modeStars(m), mx = m.levels.length * 3, done = Object.keys(prog[m.id] || {}).length;
      return `<a class="card g${m.grp}" href="#${m.id}"><div class="ic">${icon(m.ic, m.grp === 5 ? 'b' : 'w')}</div><div><h3>${m.name}</h3><p>${m.short}</p><div class="bar"><i style="width:${s / mx * 100}%"></i></div><small>Splněno ${done} z ${m.levels.length} úrovní · ★ ${s}</small></div></a>`;
    }).join('')}</div></div>`).join('')}</div></section>`;
  const demo = new Board($('#demo'));
  demo.pos = { ...emptyPos(), b: Object.assign(Array(64).fill(''), { 36: 'N', 19: 'p', 21: 'b', 45: 'P', 26: 'r' }) };
  demo.marks = { 10: 'star', 30: 'star', 51: 'star', 13: 'star' }; demo.tg = rays(demo.pos.b, 36, 'N'); demo.sel = 36; demo.lock = true; demo.render();
  if (scroll) $('#trenink-sec').scrollIntoView();
}
function viewMode(m) {
  stopGame();
  const p = prog[m.id] || {};
  app.innerHTML = `<section class="band mhead"><div class="wrap"><div class="ic">${icon(m.ic, 'w')}</div><div>
    <p class="crumb"><a href="#trenink">← Všechny hry</a></p><h1>${m.name}</h1><p>${m.short}</p></div></div></section>
    <section class="band"><div class="wrap"><div class="levels">${m.levels.map((L, i) => {
      const ok = unlocked(m, i), st = p[i] || 0, d = m.desc(L, i).replace(/<[^>]+>/g, '');
      return `<button class="lvl ${ok ? '' : 'lock'} ${st ? 'done' : ''}" data-i="${i}" ${ok ? '' : 'disabled'} title="${d}"><b>${ok ? i + 1 : '<svg width="24" height="24"><use href="#lock"/></svg>'}</b><span>${d.length > 64 ? d.slice(0, 62) + '…' : d}<em>${starsHTML(st)}</em></span></button>`;
    }).join('')}</div>
    <details class="rules" open><summary>Jak se to hraje</summary><p>${m.rules}</p></details></div></section>`;
  app.querySelectorAll('.lvl:not(.lock)').forEach(b => b.onclick = () => openGame(m, +b.dataset.i));
}
function viewSkin() {
  stopGame();
  const mini = B => { const v = skinVars(B); let h = ''; for (let i = 0; i < 16; i++) h += `<i style="background:${((i >> 2) + i) % 2 ? v['--dk'] : v['--lt']}"></i>`; return `<div class="mini" style="box-shadow:0 0 0 3px ${B.bd}">${h}</div>`; };
  const duo = P => `<div class="duo"><div style="background:var(--lt)"><svg class="pc w fix" viewBox="0 0 45 45"><use href="#${P.f}K"/></svg></div><div style="background:var(--dk)"><svg class="pc b fix" viewBox="0 0 45 45"><use href="#${P.f}N"/></svg></div></div>`;
  app.innerHTML = `<section class="band mhead"><div class="wrap"><div class="ic">${icon('B', 'w')}</div><div>
    <h1>Vzhled</h1><p>Vyber si šachovnici a figurky. Můžeš je libovolně kombinovat, volba platí pro partii i všechny tréninkové hry.</p></div></div></section>
    <section class="band"><div class="wrap skin"><div class="pv"><div id="sv"></div>
      <div class="cta"><button class="btn" id="rnd">Náhodná kombinace</button><button class="btn ghost" id="def">Výchozí</button></div></div>
    <div><h2>Šachovnice</h2><div class="tiles" id="tb">${BOARDS.map(B => `<button class="tile" data-b="${B.id}">${mini(B)}<span>${B.n}</span></button>`).join('')}</div>
    <h2>Figurky</h2><div class="tiles" id="tp">${PSETS.map(P => `<button class="tile" data-p="${P.id}">${duo(P)}<span>${P.n}</span></button>`).join('')}</div></div></div></section>`;
  const bd = new Board($('#sv'));
  bd.pos = C.parseFEN('r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5');
  bd.labels = true; bd.lock = true; bd.last = { from: 5, to: 26 }; bd.render();
  const mark = () => {
    app.querySelectorAll('[data-b]').forEach(t => t.classList.toggle('on', t.dataset.b === skin.b));
    app.querySelectorAll('[data-p]').forEach(t => t.classList.toggle('on', t.dataset.p === skin.p));
  };
  const set = (k, id) => { skin[k] = id; store.set('sachy-vzhled-v1', skin); applySkin(); bd.render(); mark(); };
  app.querySelectorAll('[data-b]').forEach(t => t.onclick = () => set('b', t.dataset.b));
  app.querySelectorAll('[data-p]').forEach(t => t.onclick = () => set('p', t.dataset.p));
  $('#rnd').onclick = () => { let b, p; do { b = BOARDS[Math.floor(Math.random() * BOARDS.length)].id; p = PSETS[Math.floor(Math.random() * PSETS.length)].id; } while (b === skin.b && p === skin.p); skin.b = b; set('p', p); };
  $('#def').onclick = () => { skin.b = 'drevo'; set('p', 'klasik'); };
  mark();
}
function route() {
  const h = location.hash.slice(1);
  document.querySelectorAll('.top nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + h || (h !== 'hra' && a.id === 'n-tr' && MODES.some(m => m.id === h))));
  const m = MODES.find(m => m.id === h);
  if (h === 'hra') viewPlay(); else if (h === 'vzhled') viewSkin(); else if (m) viewMode(m); else viewHome(h === 'trenink');
  if (h !== 'trenink') window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
}
