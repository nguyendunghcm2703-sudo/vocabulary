// Build dữ liệu từ data/manifest.json + từng gói chủ đề vào src/data.js.
// Giữ window.DATA và window.BANK để không phải sửa app.js.
'use strict';
const fs = require('fs');
const path = require('path');
const DATA_DIR = path.join(__dirname, 'data');
const read = (file) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
const manifest = read('manifest.json');
if (!Array.isArray(manifest.packs)) throw new Error('data/manifest.json: packs phải là một mảng');
const packs = [];
const words = [];
const seenPackIds = new Set();
const seenWordIds = new Set();
for (const entry of manifest.packs) {
  if (!entry.file) throw new Error('Manifest thiếu file cho gói ' + (entry.id || '(unknown)'));
  const part = read(entry.file);
  if (!part.pack || !Array.isArray(part.words)) throw new Error(entry.file + ': cần có pack và words');
  if (part.pack.id !== entry.id) throw new Error(entry.file + ': pack.id không khớp manifest');
  if (seenPackIds.has(part.pack.id)) throw new Error('Trùng pack id: ' + part.pack.id);
  seenPackIds.add(part.pack.id);
  packs.push(part.pack);
  for (const word of part.words) {
    if (seenWordIds.has(word.id)) throw new Error('Trùng word id: ' + word.id);
    if (word.pack !== part.pack.id) throw new Error(word.id + ': pack không khớp file ' + entry.file);
    seenWordIds.add(word.id);
    words.push(word);
  }
  if (entry.word_count != null && entry.word_count !== part.words.length) {
    throw new Error(entry.file + ': word_count trong manifest không khớp');
  }
}
const referenced = new Set(packs.flatMap(p => p.words));
for (const word of words) if (!referenced.has(word.id)) throw new Error(word.id + ': chưa được gán vào gói');
const DATA = { version: manifest.version, level: manifest.level, packs, words, meta: manifest.meta };
const BANK = read('bank.json');
const bank = BANK.map(x => ({ w: x.w, bin: x.bin, vi: x.vi, d: x.d }));
fs.writeFileSync(path.join(__dirname, 'src', 'data.js'),
  'window.DATA=' + JSON.stringify(DATA) + ';\nwindow.BANK=' + JSON.stringify(bank) + ';\n');
console.log('data.js:', words.length, 'từ,', packs.length, 'gói,', bank.length, 'câu kiểm tra');
