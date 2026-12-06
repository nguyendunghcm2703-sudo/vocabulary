// Kiểm tra dữ liệu từ vựng: node tools/data-audit.js
// Hỗ trợ nhiều mục học có cùng cách viết (khác POS hoặc khác sense_id).
const fs = require('fs');
const j = JSON.parse(fs.readFileSync(__dirname + '/../data/a1_trial.json', 'utf8'));
const W = j.words || [], P = j.packs || [];
const err = [], ids = new Set(), packIds = new Set(), normalized = Object.create(null);
const need = ['id', 'word', 'pos', 'level', 'sense', 'phrase', 'examples', 'distractors'];
const norm = s => String(s || '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');

W.forEach(w => {
  need.forEach(k => { if (w[k] == null || w[k] === '') err.push((w.id || w.word || '?') + ': thiếu ' + k); });
  if (ids.has(w.id)) err.push('trùng id ' + w.id);
  ids.add(w.id);
  const spelling = norm(w.normalized_word || w.word);
  if (!spelling) err.push((w.id || '?') + ': word rỗng');
  const key = spelling + '|' + norm(w.pos);
  (normalized[key] = normalized[key] || []).push(w);
  if (!['A1', 'A2', 'B1', 'B2'].includes(w.level)) err.push(w.id + ': level lạ ' + w.level);
  if (!w.sense || !w.sense.vi || !w.sense.def_en) err.push(w.id + ': thiếu nghĩa');
  if (!Array.isArray(w.examples) || w.examples.length < 1) err.push(w.id + ': không có ví dụ');
  if (!Array.isArray(w.distractors) || w.distractors.length < 3) err.push(w.id + ': thiếu đáp án nhiễu');
  if ((w.distractors || []).includes(w.sense && w.sense.vi)) err.push(w.id + ': đáp án nhiễu trùng đáp án đúng');
  if (w.sense_id != null && !String(w.sense_id).trim()) err.push(w.id + ': sense_id rỗng');
});

// Cùng headword được phép có nhiều POS. Cùng headword + POS chỉ được lặp
// khi từng mục có sense_id riêng, không trùng nhau.
Object.entries(normalized).forEach(([key, entries]) => {
  if (entries.length < 2) return;
  const senses = entries.map(w => w.sense_id);
  const hasDuplicatePos = Object.keys(entries.reduce((o, w) => {
    const p = norm(w.pos); o[p] = (o[p] || 0) + 1; return o;
  }, {})).some(p => entries.filter(w => norm(w.pos) === p).length > 1);
  if (hasDuplicatePos) {
    const samePos = entries.filter(w => entries.filter(x => norm(x.pos) === norm(w.pos)).length > 1);
    const keys = samePos.map(w => String(w.sense_id || ''));
    if (keys.some(x => !x) || new Set(keys).size !== keys.length)
      err.push('trùng headword + POS cần sense_id riêng: ' + key + ' (' + samePos.map(w => w.id).join(', ') + ')');
  }
});

P.forEach(p => {
  if (packIds.has(p.id)) err.push('trùng pack id ' + p.id);
  packIds.add(p.id);
  if (!Array.isArray(p.words)) err.push(p.id + ': words phải là mảng');
  else p.words.forEach(id => { if (!ids.has(id)) err.push(p.id + ': không tìm thấy word id ' + id); });
});

const miss = k => W.filter(w => w[k] == null).length;
console.log('Từ:', W.length, '| gói:', P.length);
console.log('Cấu trúc cho phép cùng cách viết ở nhiều loại từ; cùng loại từ cần sense_id nếu có nhiều nghĩa.');
console.log('Còn thiếu: phonetic', miss('phonetic'), '· audio', miss('audio'), '· frequency', miss('frequency'));
console.log('Nháp chưa duyệt (nghĩa/cụm/ví dụ):', W.filter(w => w.status === 'draft').length);
const lv = {}; W.forEach(w => lv[w.level] = (lv[w.level] || 0) + 1);
console.log('Theo level:', JSON.stringify(lv));
console.log(err.length ? 'LỖI (' + err.length + '):\\n' + err.join('\\n') : 'Không có lỗi cấu trúc.');
process.exit(err.length ? 1 : 0);
