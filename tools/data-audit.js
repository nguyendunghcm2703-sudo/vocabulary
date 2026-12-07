// Structural audit for the vocabulary dataset: node tools/data-audit.js
// New vocabulary entries use stable IDs for headwords, senses and distractors.
const fs = require('fs');
const j = JSON.parse(fs.readFileSync(__dirname + '/../data/a1_trial.json', 'utf8'));
const W = j.words || [], P = j.packs || [];
const err = [], ids = new Set(), senseIds = new Set(), packIds = new Set();
const byId = new Map(W.map(w => [w.id, w]));
const normalized = Object.create(null);
const need = ['id', 'headword_id', 'sense_id', 'word', 'pos', 'level', 'sense', 'phrase', 'examples', 'distractors'];
const norm = s => String(s || '').normalize('NFKC').trim().toLowerCase().replace(/\\s+/g, ' ');

W.forEach(w => {
  need.forEach(k => { if (w[k] == null || w[k] === '') err.push((w.id || w.word || '?') + ': missing ' + k); });
  if (ids.has(w.id)) err.push('duplicate word id ' + w.id);
  ids.add(w.id);
  if (senseIds.has(w.sense_id)) err.push('duplicate sense_id ' + w.sense_id);
  senseIds.add(w.sense_id);
  const spelling = norm(w.normalized_word || w.word);
  if (!spelling) err.push((w.id || '?') + ': empty word');
  const key = spelling + '|' + norm(w.pos);
  (normalized[key] = normalized[key] || []).push(w);
  if (!['A1', 'A2', 'B1', 'B2'].includes(w.level)) err.push(w.id + ': invalid level ' + w.level);
  if (!w.sense || !w.sense.vi || !w.sense.def_en) err.push(w.id + ': incomplete meaning');
  if (!Array.isArray(w.examples) || w.examples.length < 1) err.push(w.id + ': no examples');
  if (!Array.isArray(w.distractors) || w.distractors.length < 3) err.push(w.id + ': fewer than 3 distractors');
  (w.distractors || []).forEach(ref => {
    if (!byId.has(ref)) err.push(w.id + ': unknown distractor reference ' + ref);
    if (ref === w.id) err.push(w.id + ': self-referencing distractor');
  });
  if (w.sense_id != null && !String(w.sense_id).trim()) err.push(w.id + ': empty sense_id');
});

// Same spelling can have different parts of speech. Repeated spelling + POS
// must represent distinct senses with distinct sense_id values.
Object.entries(normalized).forEach(([key, entries]) => {
  const groups = Object.create(null);
  entries.forEach(w => { (groups[norm(w.pos)] = groups[norm(w.pos)] || []).push(w); });
  Object.entries(groups).forEach(([pos, samePos]) => {
    if (samePos.length < 2) return;
    const keys = samePos.map(w => String(w.sense_id || ''));
    if (keys.some(x => !x) || new Set(keys).size !== keys.length)
      err.push('repeated headword + POS requires unique sense_id: ' + key + ' (' + pos + ')');
  });
});

P.forEach(p => {
  if (packIds.has(p.id)) err.push('duplicate pack id ' + p.id);
  packIds.add(p.id);
  if (!Array.isArray(p.words)) err.push(p.id + ': words must be an array');
  else p.words.forEach(id => { if (!ids.has(id)) err.push(p.id + ': unknown word id ' + id); });
});

const miss = k => W.filter(w => w[k] == null).length;
console.log('Words:', W.length, '| packs:', P.length);
console.log('Stable word/headword/sense IDs and ID-based distractor references are required.');
console.log('Missing: phonetic', miss('phonetic'), '· audio', miss('audio'), '· frequency', miss('frequency'));
console.log('Draft entries (meaning/phrase/examples not yet reviewed):', W.filter(w => w.status === 'draft').length);
const lv = {}; W.forEach(w => lv[w.level] = (lv[w.level] || 0) + 1);
console.log('By level:', JSON.stringify(lv));
console.log(err.length ? 'ERRORS (' + err.length + '):\\n' + err.join('\\n') : 'No structural errors.');
process.exit(err.length ? 1 : 0);
