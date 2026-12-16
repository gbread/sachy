importScripts('engine.js');
onmessage = e => {
  const { id, fen, variant, opts } = e.data;
  const p = Chess.parseFEN(fen); p.variant = variant || '';
  let m = null;
  try { m = Chess.bestMove(p, opts || {}); } catch (err) { m = null; }
  postMessage({ id, m });
};
