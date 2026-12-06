// Kiểm tra dữ liệu theo manifest: node tools/data-audit.js
'use strict';
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'data');
const read = file => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
const manifest = read('manifest.json');
const errors = [];
const words = [];
const packIds = new Set();

if (!Array.isArray(manifest.packs) || manifest.packs.length === 0) {
  errors.push('Manifest phải có ít nhất một gói');
}

for (const entry of manifest.packs || []) {
  if (!entry.id || !entry.file) {
    errors.push('Manifest thiếu id hoặc file cho một gói');
    continue;
  }
  let part;
  try {
    part = read(entry.file);
  } catch (e) {
    errors.push(entry.file + ': ' + e.message);
    continue;
  }

  if (!part.pack || part.pack.id !== entry.id) {
    errors.push(entry.file + ': pack.id không khớp manifest');
  }
  if (packIds.has(entry.id)) errors.push('Trùng pack id: ' + entry.id);
  packIds.add(entry.id);

  if (!Array.isArray(part.words)) {
    errors.push(entry.file + ': thiếu words[]');
    continue;
  }
  if (!Array.isArray(part.pack?.words)) {
    errors.push(entry.file + ': pack.words phải là một mảng');
  } else {
    const actualIds = part.words.map(w => w.id);
    const declaredIds = part.pack.words;
    if (new Set(declaredIds).size !== declaredIds.length) {
      errors.push(entry.file + ': pack.words có ID trùng');
    }
    if (actualIds.length !== declaredIds.length ||
        actualIds.some((id, index) => id !== declaredIds[index])) {
      errors.push(entry.file + ': pack.words không khớp thứ tự words[]');
    }
    if (Array.isArray(entry.words) &&
        (entry.words.length !== actualIds.length ||
         entry.words.some((id, index) => id !== actualIds[index]))) {
      errors.push(entry.file + ': danh sách words trong manifest không khớp');
    }
  }
  if (entry.word_count != null && entry.word_count !== part.words.length) {
    errors.push(entry.file + ': word_count không khớp');
  }
  part.words.forEach(w => words.push({ ...w, _file: entry.file }));
}

const ids = new Set();
const normalized = new Map();
const required = ['id', 'word', 'pos', 'level', 'sense', 'phrase', 'examples', 'distractors'];
for (const w of words) {
  for (const key of required) {
    if (w[key] == null || w[key] === '') errors.push((w.id || w.word || w._file) + ': thiếu ' + key);
  }
  if (ids.has(w.id)) errors.push('Trùng id ' + w.id);
  ids.add(w.id);

  const key = (w.normalized_word || w.word || '').trim().toLowerCase();
  if (!normalized.has(key)) normalized.set(key, []);
  normalized.get(key).push(w.id);

  if (!['A1', 'A2', 'B1', 'B2'].includes(w.level)) errors.push(w.id + ': level lạ ' + w.level);
  if (!w.sense?.vi || !w.sense?.def_en) errors.push(w.id + ': thiếu nghĩa song ngữ');
  if (!w.phrase?.en || !w.phrase?.vi) errors.push(w.id + ': thiếu cụm từ song ngữ');

  if (!Array.isArray(w.examples) || w.examples.length < 2) {
    errors.push(w.id + ': cần ít nhất 2 ví dụ');
  } else {
    w.examples.forEach((example, index) => {
      if (!example?.en || !example?.vi) {
        errors.push(w.id + ': ví dụ ' + (index + 1) + ' thiếu câu Anh hoặc nghĩa Việt');
      }
    });
  }

  if (!Array.isArray(w.distractors) || w.distractors.length < 3) {
    errors.push(w.id + ': cần ít nhất 3 đáp án nhiễu');
  } else {
    const options = w.distractors.map(x => String(x).trim().toLowerCase());
    if (new Set(options).size !== options.length) errors.push(w.id + ': đáp án nhiễu bị trùng');
    if (options.includes(String(w.word).trim().toLowerCase())) {
      errors.push(w.id + ': đáp án nhiễu chứa chính từ cần học');
    }
  }
  if (!w.pack || !packIds.has(w.pack)) errors.push(w.id + ': pack không tồn tại: ' + w.pack);
}
for (const [word, refs] of normalized) {
  if (word && refs.length > 1) errors.push('Trùng từ chuẩn hoá "' + word + '": ' + refs.join(', '));
}

let bank = [];
try {
  bank = read('bank.json');
  if (!Array.isArray(bank)) errors.push('bank.json phải là một mảng');
} catch (e) {
  errors.push('bank.json: ' + e.message);
}
for (const [index, item] of bank.entries()) {
  if (!item?.w || !item?.vi) errors.push('bank câu ' + (index + 1) + ': thiếu từ hoặc nghĩa');
  if (!Number.isInteger(item?.bin) || item.bin < 0 || item.bin > 7) {
    errors.push('bank câu ' + (index + 1) + ': bin phải là số nguyên từ 0 đến 7');
  }
  if (!Array.isArray(item?.d) || item.d.length < 3) {
    errors.push('bank câu ' + (index + 1) + ': cần ít nhất 3 đáp án nhiễu');
  } else if (new Set(item.d.map(x => String(x).trim().toLowerCase())).size !== item.d.length) {
    errors.push('bank câu ' + (index + 1) + ': đáp án nhiễu bị trùng');
  }
}

const missing = key => words.filter(w => w[key] == null).length;
const draft = words.filter(w => w.status === 'draft').length;
console.log('Từ:', words.length, '| gói:', packIds.size);
console.log('Nháp cần duyệt:', draft);
console.log('Thiếu IPA:', missing('phonetic'), '| audio:', missing('audio'), '| frequency:', missing('frequency'));
console.log('Câu kiểm tra đầu vào:', bank.length);
if (errors.length) {
  console.error('LỖI (' + errors.length + '):\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log('Không có lỗi cấu trúc và liên kết dữ liệu.');
