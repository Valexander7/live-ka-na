// Team scoreboard. One row per nickname, best score only.
// If project is blank, scores stay on this phone and still compare everyone who plays on it.
const BOARD = { project: 'live-ka-na-jia', host: 'https://firestore.googleapis.com' };
try { if (location.hostname === '127.0.0.1') { const p = new URLSearchParams(location.search).get('emu'); if (p) { BOARD.project = 'demo-live-ka-na'; BOARD.host = 'http://127.0.0.1:' + (+p); } } } catch {}

const cleanName = s => s.normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').replace(/ +/g, ' ').trim().slice(0, 12).trim();
const nameId = n => n.toLowerCase().replaceAll(' ', '-');
const docs = () => `${BOARD.host}/v1/projects/${BOARD.project}/databases/(default)/documents/scores`;
const ask = async (url, opt = {}) => { const r = await fetch(url, { ...opt, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Object.assign(new Error('board ' + r.status), { status: r.status }); return r.json(); };

async function topScores() {
  const r = await ask(docs() + '?pageSize=100&orderBy=' + encodeURIComponent('score desc'));
  return (r.documents || []).map(d => ({ id: decodeURIComponent(d.name.split('/').pop()), name: d.fields.name?.stringValue || '?', score: +d.fields.score?.integerValue || 0, combo: +d.fields.combo?.integerValue || 0 }));
}
async function sendScore(e) {
  const body = JSON.stringify({ fields: { name: { stringValue: e.name }, score: { integerValue: String(e.score) }, combo: { integerValue: String(e.combo) } } });
  try { await ask(docs() + '/' + encodeURIComponent(nameId(e.name)), { method: 'PATCH', headers: { 'content-type': 'application/json' }, body }); }
  catch (err) { if (err.status !== 403) throw err; } // 403: a higher score for this name is already there
}
