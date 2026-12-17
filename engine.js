/* Šachové jádro: generátor tahů, notace, hodnocení a vyhledávání. Bez DOM. */
(function (root) {
const FILES = 'abcdefgh';
const sqName = s => FILES[s & 7] + (8 - (s >> 3));
const sqIdx = n => (8 - +n[1]) * 8 + FILES.indexOf(n[0]);
const colorOf = p => !p || p === 'X' ? null : (p < 'a' ? 'w' : 'b');
const opp = c => c === 'w' ? 'b' : 'w';
const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
const KN = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const DG = [[-1,-1],[-1,1],[1,-1],[1,1]], OR = [[-1,0],[1,0],[0,-1],[0,1]], AL = DG.concat(OR);
const CZ = { K: 'K', Q: 'D', R: 'V', B: 'S', N: 'J', P: '' };

function parseFEN(f) {
  const [pl, t, c, e, h, fu] = f.trim().split(/\s+/);
  const b = Array(64).fill(''); let i = 0;
  for (const ch of pl) { if (ch === '/') continue; if (/\d/.test(ch)) i += +ch; else b[i++] = ch; }
  return { b, turn: t || 'w', castle: c && c !== '-' ? c : '', ep: e && e !== '-' ? sqIdx(e) : -1, half: +h || 0, full: +fu || 1, variant: '' };
}
function toFEN(p) {
  let s = '';
  for (let r = 0; r < 8; r++) {
    let e = 0;
    for (let f = 0; f < 8; f++) { const x = p.b[r * 8 + f]; if (!x) e++; else { if (e) s += e; e = 0; s += x; } }
    if (e) s += e; if (r < 7) s += '/';
  }
  return s + ' ' + p.turn + ' ' + (p.castle || '-') + ' ' + (p.ep >= 0 ? sqName(p.ep) : '-') + ' ' + p.half + ' ' + p.full;
}
const posKey = p => p.b.map(x => x || '.').join('') + p.turn + p.castle + p.ep;

function attacked(b, s, by) {
  const r = s >> 3, f = s & 7, w = by === 'w';
  const P = w ? 'P' : 'p', N = w ? 'N' : 'n', K = w ? 'K' : 'k', B = w ? 'B' : 'b', R = w ? 'R' : 'r', Q = w ? 'Q' : 'q';
  const pr = w ? r + 1 : r - 1;
  if (pr >= 0 && pr < 8) { if (f > 0 && b[pr * 8 + f - 1] === P) return true; if (f < 7 && b[pr * 8 + f + 1] === P) return true; }
  for (const [dr, df] of KN) { const rr = r + dr, ff = f + df; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === N) return true; }
  for (const [dr, df] of AL) { const rr = r + dr, ff = f + df; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === K) return true; }
  for (const [dr, df] of DG) { let rr = r + dr, ff = f + df; while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const p = b[rr * 8 + ff]; if (p) { if (p === B || p === Q) return true; break; } rr += dr; ff += df; } }
  for (const [dr, df] of OR) { let rr = r + dr, ff = f + df; while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const p = b[rr * 8 + ff]; if (p) { if (p === R || p === Q) return true; break; } rr += dr; ff += df; } }
  return false;
}
// Pole, která figurka na s napadá (bez ohledu na barvu cíle)
function attacksFrom(b, s) {
  const p = b[s]; if (!p || p === 'X') return [];
  const t = p.toUpperCase(), r = s >> 3, f = s & 7, out = [];
  if (t === 'P') {
    const rr = colorOf(p) === 'w' ? r - 1 : r + 1;
    if (rr >= 0 && rr < 8) { if (f > 0) out.push(rr * 8 + f - 1); if (f < 7) out.push(rr * 8 + f + 1); }
    return out;
  }
  const dirs = t === 'N' ? KN : t === 'B' ? DG : t === 'R' ? OR : AL, slide = t === 'B' || t === 'R' || t === 'Q';
  for (const [dr, df] of dirs) {
    let rr = r + dr, ff = f + df;
    while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const to = rr * 8 + ff; out.push(to); if (b[to] || !slide) break; rr += dr; ff += df; }
  }
  return out;
}

function pieceMoves(pos, s, out) {
  const b = pos.b, p = b[s]; if (!p || p === 'X') return;
  const c = colorOf(p), t = p.toUpperCase(), r = s >> 3, f = s & 7;
  const add = (to, flag, promo) => out.push({ from: s, to, flag: flag || '', promo: promo || '' });
  const promos = pos.variant === 'pawns' ? 'Q' : 'QRBN';
  if (t === 'P') {
    const d = c === 'w' ? -1 : 1, start = c === 'w' ? 6 : 1, last = c === 'w' ? 0 : 7, r1 = r + d;
    if (r1 < 0 || r1 > 7) return;
    if (!b[r1 * 8 + f]) {
      if (r1 === last) for (const q of promos) add(r1 * 8 + f, '', q); else add(r1 * 8 + f);
      if (r === start && !b[(r + 2 * d) * 8 + f]) add((r + 2 * d) * 8 + f, 'dbl');
    }
    for (const df of [-1, 1]) {
      const ff = f + df; if (ff < 0 || ff > 7) continue;
      const to = r1 * 8 + ff, q = b[to];
      if (q && q !== 'X' && colorOf(q) !== c) { if (r1 === last) for (const x of promos) add(to, '', x); else add(to); }
      else if (!q && to === pos.ep) add(to, 'ep');
    }
    return;
  }
  const dirs = t === 'N' ? KN : t === 'K' ? AL : t === 'B' ? DG : t === 'R' ? OR : AL, slide = t === 'B' || t === 'R' || t === 'Q';
  for (const [dr, df] of dirs) {
    let rr = r + dr, ff = f + df;
    while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
      const to = rr * 8 + ff, q = b[to];
      if (q) { if (q !== 'X' && colorOf(q) !== c) add(to); break; }
      add(to); if (!slide) break; rr += dr; ff += df;
    }
  }
  if (t === 'K' && pos.castle) {
    const e = opp(c), cs = pos.castle;
    if (c === 'w' && s === 60) {
      if (cs.includes('K') && !b[61] && !b[62] && b[63] === 'R' && !attacked(b, 60, e) && !attacked(b, 61, e) && !attacked(b, 62, e)) add(62, 'castle');
      if (cs.includes('Q') && !b[59] && !b[58] && !b[57] && b[56] === 'R' && !attacked(b, 60, e) && !attacked(b, 59, e) && !attacked(b, 58, e)) add(58, 'castle');
    }
    if (c === 'b' && s === 4) {
      if (cs.includes('k') && !b[5] && !b[6] && b[7] === 'r' && !attacked(b, 4, e) && !attacked(b, 5, e) && !attacked(b, 6, e)) add(6, 'castle');
      if (cs.includes('q') && !b[3] && !b[2] && !b[1] && b[0] === 'r' && !attacked(b, 4, e) && !attacked(b, 3, e) && !attacked(b, 2, e)) add(2, 'castle');
    }
  }
}

function make(pos, m) {
  const b = pos.b.slice(), p = b[m.from], c = colorOf(p), t = p.toUpperCase(), cap = b[m.to];
  b[m.to] = m.promo ? (c === 'w' ? m.promo : m.promo.toLowerCase()) : p; b[m.from] = '';
  if (m.flag === 'ep') b[m.to + (c === 'w' ? 8 : -8)] = '';
  if (m.flag === 'castle') {
    if (m.to === 62) { b[61] = b[63]; b[63] = ''; } if (m.to === 58) { b[59] = b[56]; b[56] = ''; }
    if (m.to === 6) { b[5] = b[7]; b[7] = ''; } if (m.to === 2) { b[3] = b[0]; b[0] = ''; }
  }
  let cs = pos.castle;
  if (cs) for (const [sq, ch] of [[60,'K'],[60,'Q'],[63,'K'],[56,'Q'],[4,'k'],[4,'q'],[7,'k'],[0,'q']]) if (m.from === sq || m.to === sq) cs = cs.replace(ch, '');
  return { b, turn: opp(c), castle: cs, ep: m.flag === 'dbl' ? (m.from + m.to) / 2 : -1, half: (t === 'P' || cap) ? 0 : pos.half + 1, full: pos.full + (c === 'b' ? 1 : 0), variant: pos.variant };
}
const kingSq = (b, c) => b.indexOf(c === 'w' ? 'K' : 'k');
function inCheck(pos, c) { c = c || pos.turn; const k = kingSq(pos.b, c); return k >= 0 && attacked(pos.b, k, opp(c)); }
function legalMoves(pos, from) {
  const out = [];
  if (from != null) { if (colorOf(pos.b[from]) === pos.turn) pieceMoves(pos, from, out); }
  else for (let s = 0; s < 64; s++) if (colorOf(pos.b[s]) === pos.turn) pieceMoves(pos, s, out);
  return out.filter(m => !inCheck(make(pos, m), pos.turn));
}
function hasLegal(pos) {
  for (let s = 0; s < 64; s++) if (colorOf(pos.b[s]) === pos.turn) {
    const out = []; pieceMoves(pos, s, out);
    for (const m of out) if (!inCheck(make(pos, m), pos.turn)) return true;
  }
  return false;
}
const isMate = pos => inCheck(pos) && !hasLegal(pos);

function san(pos, m, legal) {
  const p = pos.b[m.from], t = p.toUpperCase(); let s = '';
  if (m.flag === 'castle') s = (m.to & 7) === 6 ? 'O-O' : 'O-O-O';
  else {
    const cap = pos.b[m.to] || m.flag === 'ep';
    if (t === 'P') { if (cap) s = FILES[m.from & 7] + 'x'; s += sqName(m.to); if (m.promo) s += '=' + CZ[m.promo]; }
    else {
      s = CZ[t];
      legal = legal || legalMoves(pos);
      const amb = legal.filter(o => o.to === m.to && o.from !== m.from && pos.b[o.from] === p);
      if (amb.length) {
        const sf = amb.some(o => (o.from & 7) === (m.from & 7)), sr = amb.some(o => (o.from >> 3) === (m.from >> 3));
        s += !sf ? FILES[m.from & 7] : !sr ? String(8 - (m.from >> 3)) : sqName(m.from);
      }
      if (cap) s += 'x'; s += sqName(m.to);
    }
  }
  const n = make(pos, m);
  if (inCheck(n)) s += hasLegal(n) ? '+' : '#';
  return s;
}

function insufficient(b) {
  const pcs = b.filter(x => x && x !== 'X' && x.toUpperCase() !== 'K');
  if (!pcs.length) return true;
  return pcs.length === 1 && 'NBnb'.includes(pcs[0]);
}

/* ---------- hodnocení ---------- */
const PST = {
P:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
N:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
B:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
R:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
Q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
K:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
E:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
const cdist = s => { const r = s >> 3, f = s & 7; return Math.max(3 - r, r - 4) + Math.max(3 - f, f - 4); };

function evalPawns(pos) {
  const b = pos.b; let sc = 0; let dw = 99, db = 99;
  for (let s = 0; s < 64; s++) {
    const p = b[s]; if (!p) continue;
    const r = s >> 3, f = s & 7;
    if (p === 'P') {
      const adv = 6 - r; sc += 100 + adv * adv * 6;
      let passed = true;
      for (let rr = r - 1; rr >= 0 && passed; rr--) for (let ff = f - 1; ff <= f + 1; ff++) if (ff >= 0 && ff < 8 && b[rr * 8 + ff] === 'p') passed = false;
      if (passed) { sc += 40 + adv * 15; dw = Math.min(dw, r - (r === 6 && !b[40 + f] ? 1 : 0)); }
    } else if (p === 'p') {
      const adv = r - 1; sc -= 100 + adv * adv * 6;
      let passed = true;
      for (let rr = r + 1; rr < 8 && passed; rr++) for (let ff = f - 1; ff <= f + 1; ff++) if (ff >= 0 && ff < 8 && b[rr * 8 + ff] === 'P') passed = false;
      if (passed) { sc -= 40 + adv * 15; db = Math.min(db, 7 - r - (r === 1 && !b[16 + f] ? 1 : 0)); }
    }
  }
  // závod volných pěšců
  if (dw < 99 || db < 99) {
    if (pos.turn === 'w') { if (dw <= db) sc += 3000 - dw * 50; else sc -= 3000 - db * 50; }
    else { if (db <= dw) sc -= 3000 - db * 50; else sc += 3000 - dw * 50; }
  }
  return pos.turn === 'w' ? sc : -sc;
}

function evaluate(pos) {
  if (pos.variant === 'pawns') return evalPawns(pos);
  const b = pos.b; let mat = 0, npm = 0, wm = 0, bm = 0, wk = -1, bk = -1, ps = 0;
  for (let s = 0; s < 64; s++) {
    const p = b[s]; if (!p || p === 'X') continue; const t = p.toUpperCase();
    if (t === 'K') { if (p === 'K') wk = s; else bk = s; continue; }
    if (p === t) { wm += VAL[t]; ps += PST[t][s]; } else { bm += VAL[t]; ps -= PST[t][s ^ 56]; }
    if (t !== 'P') npm += VAL[t];
  }
  mat = wm - bm;
  const end = npm <= 1300;
  if (wk >= 0) ps += (end ? PST.E : PST.K)[wk];
  if (bk >= 0) ps -= (end ? PST.E : PST.K)[bk ^ 56];
  let sc = mat + ps;
  // dotlačení osamělého krále k okraji
  if (wk >= 0 && bk >= 0) {
    const kd = Math.abs((wk >> 3) - (bk >> 3)) + Math.abs((wk & 7) - (bk & 7));
    if (mat >= 300 && bm === 0) sc += 12 * cdist(bk) + 5 * (14 - kd);
    if (mat <= -300 && wm === 0) sc -= 12 * cdist(wk) + 5 * (14 - kd);
  }
  return pos.turn === 'w' ? sc : -sc;
}

/* ---------- vyhledávání ---------- */
const MATE = 100000, STOP = {};
let nodes = 0, deadline = Infinity, TT = new Map(), KILL = [];
const mkey = m => m.from * 64 + m.to + (m.promo ? 'QRBN'.indexOf(m.promo) * 4096 + 4096 : 0);
function orderKey(pos, m) {
  const cap = pos.b[m.to];
  let k = 0;
  if (cap) k += 10 * VAL[cap.toUpperCase()] + 1000 - VAL[pos.b[m.from].toUpperCase()] / 10;
  if (m.promo) k += VAL[m.promo] + 5000;
  return k;
}
function quiesce(pos, alpha, beta, ply) {
  if ((++nodes & 1023) === 0 && Date.now() > deadline) throw STOP;
  const stand = evaluate(pos);
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  if (ply > 40) return stand;
  const moves = legalMoves(pos).filter(m => pos.b[m.to] || m.flag === 'ep' || m.promo);
  if (pos.variant === 'pawns' && moves.some(m => m.promo)) return MATE - ply - 1;
  moves.sort((a, b) => orderKey(pos, b) - orderKey(pos, a));
  for (const m of moves) {
    const sc = -quiesce(make(pos, m), -beta, -alpha, ply + 1);
    if (sc >= beta) return sc;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}
const toTT = (s, ply) => s > MATE - 1000 ? s + ply : s < -MATE + 1000 ? s - ply : s;
const fromTT = (s, ply) => s > MATE - 1000 ? s - ply : s < -MATE + 1000 ? s + ply : s;
function negamax(pos, depth, alpha, beta, ply) {
  if ((++nodes & 1023) === 0 && Date.now() > deadline) throw STOP;
  if (depth <= 0) return quiesce(pos, alpha, beta, ply);
  if (pos.variant !== 'pawns' && (pos.half >= 100 || insufficient(pos.b))) return 0;
  const key = posKey(pos), e = TT.get(key), a0 = alpha;
  let ttm = -1;
  if (e) {
    ttm = e.m;
    if (e.d >= depth) {
      const v = fromTT(e.s, ply);
      if (e.f === 0) return v;
      if (e.f === 1 && v >= beta) return v;
      if (e.f === 2 && v <= alpha) return v;
    }
  }
  const moves = legalMoves(pos);
  if (!moves.length) return pos.variant === 'pawns' ? -MATE + ply : (inCheck(pos) ? -MATE + ply : 0);
  const k1 = KILL[ply] || [];
  const ok = m => { const k = mkey(m); return k === ttm ? 1e7 : orderKey(pos, m) + (k1[0] === k ? 900 : k1[1] === k ? 800 : 0); };
  const keys = new Map(moves.map(m => [m, ok(m)]));
  moves.sort((a, b) => keys.get(b) - keys.get(a));
  let best = -Infinity, bm = -1;
  for (const m of moves) {
    const sc = (pos.variant === 'pawns' && m.promo) ? MATE - ply - 1 : -negamax(make(pos, m), depth - 1, -beta, -alpha, ply + 1);
    if (sc > best) { best = sc; bm = mkey(m); }
    if (sc > alpha) alpha = sc;
    if (alpha >= beta) {
      if (!pos.b[m.to]) { const k = mkey(m); if (k1[0] !== k) KILL[ply] = [k, k1[0]]; }
      break;
    }
  }
  if (TT.size > 1500000) TT.clear();
  TT.set(key, { d: depth, s: toTT(best, ply), f: best <= a0 ? 2 : best >= beta ? 1 : 0, m: bm });
  return best;
}
function newSearch(time) { nodes = 0; deadline = Date.now() + (time || 1e9); KILL = []; if (TT.size > 400000) TT.clear(); }
// opts: {depth, time, noise, rng}
function bestMove(pos, opts) {
  opts = opts || {};
  const rng = opts.rng || Math.random, maxD = opts.depth || 3, noise = opts.noise || 0;
  let moves = legalMoves(pos);
  if (!moves.length) return null;
  if (pos.variant === 'pawns') { const pr = moves.find(m => m.promo); if (pr) return pr; }
  // slabší hra: občas úplně náhodný tah (hrubá chyba)
  if (opts.blunder && rng() < opts.blunder) return moves[Math.floor(rng() * moves.length)];
  newSearch(opts.time);
  let scored = moves.map(m => ({ m, s: 0 }));
  for (let d = 1; d <= maxD; d++) {
    const res = [];
    try {
      scored.sort((a, b) => b.s - a.s);
      let alpha = -Infinity;
      for (const x of scored) {
        const n = make(pos, x.m);
        // u šumu potřebujeme přesné skóre všech tahů, jinak stačí okno
        const s = -negamax(n, d - 1, -Infinity, noise ? Infinity : -alpha + 1, 1);
        res.push({ m: x.m, s });
        if (s > alpha) alpha = s;
      }
    } catch (e) { if (e !== STOP) throw e; if (res.length && res.some(r => r.s > -MATE)) { const done = new Set(res.map(r => r.m)); scored = res.concat(scored.filter(x => !done.has(x.m)).map(x => ({ m: x.m, s: -Infinity }))); } break; }
    scored = res;
    if (Date.now() > deadline) break;
    if (scored.some(x => x.s > MATE - 100)) break;
  }
  let pick = scored.map(x => ({ m: x.m, s: x.s + (noise ? (rng() - 0.5) * 2 * noise : 0) }));
  pick.sort((a, b) => b.s - a.s);
  return pick[0].m;
}
// přesné skóre všech tahů (iterativně, s pamětí pozic)
function rootScores(pos, depth) {
  newSearch();
  let res = [];
  for (let d = 1; d <= depth; d++) res = legalMoves(pos).map(m => ({ m, s: -negamax(make(pos, m), d - 1, -Infinity, Infinity, 1) })).sort((a, b) => b.s - a.s);
  return res;
}
function qeval(pos) { newSearch(); return quiesce(pos, -Infinity, Infinity, 0); }
const api = { rootScores, qeval, clearTT: () => TT.clear(), FILES, sqName, sqIdx, colorOf, opp, VAL, CZ, KN, DG, OR, AL, parseFEN, toFEN, posKey, attacked, attacksFrom, pieceMoves, make, kingSq, inCheck, legalMoves, hasLegal, isMate, san, insufficient, evaluate, bestMove, MATE };
if (typeof module !== 'undefined') module.exports = api; else root.Chess = api;
})(this);
