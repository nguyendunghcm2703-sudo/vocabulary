// Kiểm tra dữ liệu theo manifest: node tools/data-audit.js
'use strict';
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'data');
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const manifest = read('manifest.json');
const errors = [];
const words = [];
const packIds = new Set();
for (const entry of manifest.packs || []) {
  if (!entry.file) { errors.push('Manifest thiếu file cho ' + entry.id); continue; }
  let part;
  try { part = read(entry.file); } catch (e) { errors.push(entry.file + ': ' + e.message); continue; }
  if (!part.pack || part.pack.id !== entry.id) errors.push(entry.file + ': pack.id không khớp manifest');
  if (packIds.has(entry.id)) errors.push('Trùng pack id: ' + entry.id);
  packIds.add(entry.id);
  if (!Array.isArray(part.words)) { errors.push(entry.file + ': thiếu words[]'); continue; }
  if (entry.word_count != null && entry.word_count !== part.words.length) errors.push(entry.file + ': word_count không khớp');
  part.words.forEach(w => words.push({ ...w, _file: entry.file }));
}
const ids = new Set(), normalized = new Map();
const need = ['id','word','pos','level','sense','phrase','examples','distractors'];
for (const w of words) {
  need.forEach(k => { if (w[k] == null || w[k] === '') errors.push(w.id + ': thiếu ' + k); });
  if (ids.has(w.id)) errors.push('Trùng id ' + w.id); ids.add(w.id);
  const key = (w.normalized_word || w.word || '').trim().toLowerCase();
  if (!normalized.has(key)) normalized.set(key, []);
  normalized.get(key).push(w.id);
  if (!['A1','A2','B1','B2'].includes(w.level)) errors.push(w.id + ': level lạ ' + w.level);
  if (!w.sense || !w.sense.vi || !w.sense.def_en) errors.push(w.id + ': thiếu nghĩa');
  if (!w.phrase || !w.phrase.en || !w.phrase.vi) errors.push(w.id + ': thiếu cụm từ song ngữ');
  if (!Array.isArray(w.examples) || w.examples.length < 1) errors.push(w.id + ': không có ví dụ');
  if (!Array.isArray(w.distractors) || w.distractors.length < 3) errors.push(w.id + ': thiếu đáp án nhiễu');
  if (Array.isArray(w.distractors) && w.distractors.includes(w.sense && w.sense.vi)) errors.push(w.id + ': đáp án nhiễu trùng đáp án đúng');
  if (!w.pack || !packIds.has(w.pack)) errors.push(w.id + ': pack không tồn tại: ' + w.pack);
}
for (const [word, refs] of normalized) if (refs.length > 1) errors.push('Trùng từ chuẩn hoá "' + word + '": ' + refs.join(', '));
const missing = k => words.filter(w => w[k] == null).length;
const draft = words.filter(w => w.status === 'draft').length;
console.log('Từ:', words.length, '| gói:', packIds.size);
console.log('Nháp cần duyệt:', draft);
console.log('Thiếu IPA:', missing('phonetic'), '| audio:', missing('audio'), '| frequency:', missing('frequency'));
if (errors.length) { console.error('LỖI (' + errors.length + '):\\n- ' + errors.join('\\n- ')); process.exit(1); }
console.log('Không có lỗi cấu trúc.');
