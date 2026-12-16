// Build dữ liệu từ data/manifest.json + từng gói chủ đề vào src/data.js.
// Giữ window.DATA và window.BANK để không phải sửa app.js.
'use strict';
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const read = (file) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
const manifest = read('manifest.json');
if (!Array.isArray(manifest.packs) || manifest.packs.length === 0) {
  throw new Error('data/manifest.json: packs phải là một mảng không rỗng');
}

const packs = [];
const words = [];
const PHONETIC = read('phonetic.json');
const ICON_MAP = read('icon-map.json');
if (!ICON_MAP || typeof ICON_MAP !== 'object' || Array.isArray(ICON_MAP)) throw new Error('data/icon-map.json phải là object');
const seenPackIds = new Set();
const seenWordIds = new Set();


for (const entry of manifest.packs) {
  if (!entry.id || !entry.file) {
    throw new Error('Manifest thiếu id hoặc file cho một gói');
  }
  const part = read(entry.file);
  if (!part.pack || !Array.isArray(part.words)) {
    throw new Error(entry.file + ': cần có pack và words[]');
  }
  if (part.pack.id !== entry.id) {
    throw new Error(entry.file + ': pack.id không khớp manifest');
  }
  if (seenPackIds.has(part.pack.id)) {
    throw new Error('Trùng pack id: ' + part.pack.id);
  }
  if (!Array.isArray(part.pack.words)) {
    throw new Error(entry.file + ': pack.words phải là một mảng');
  }

  const actualIds = part.words.map(word => word.id);
  const declaredIds = part.pack.words;
  if (new Set(declaredIds).size !== declaredIds.length) {
    throw new Error(entry.file + ': pack.words có ID trùng');
  }
  if (actualIds.length !== declaredIds.length ||
      actualIds.some((id, index) => id !== declaredIds[index])) {
    throw new Error(entry.file + ': pack.words không khớp thứ tự words[]');
  }
  if (Array.isArray(entry.words) &&
      (entry.words.length !== actualIds.length ||
       entry.words.some((id, index) => id !== actualIds[index]))) {
    throw new Error(entry.file + ': danh sách words trong manifest không khớp');
  }
  if (entry.word_count != null && entry.word_count !== part.words.length) {
    throw new Error(entry.file + ': word_count trong manifest không khớp');
  }

  seenPackIds.add(part.pack.id);
  packs.push(part.pack);

  for (const word of part.words) {
    if (!word.id || !word.word) throw new Error(entry.file + ': từ thiếu id hoặc word');
    const iconKey = (word.normalized_word || word.word).trim().toLowerCase();
    word.icon = Object.prototype.hasOwnProperty.call(ICON_MAP, iconKey) ? ICON_MAP[iconKey] : null;
    const spellingVariants = manifest.meta && manifest.meta.spelling_variants;
    const alternatives = spellingVariants && spellingVariants[(word.normalized_word || word.word).trim().toLowerCase()];
    if (Array.isArray(alternatives) && alternatives.length) word.variants = alternatives;
    const ipa = PHONETIC[(word.normalized_word || word.word).trim().toLowerCase()];
    if (!word.phonetic && ipa) word.phonetic = ipa;
    if (seenWordIds.has(word.id)) throw new Error('Trùng word id: ' + word.id);
    if (word.pack !== part.pack.id) {
      throw new Error(word.id + ': pack không khớp file ' + entry.file);
    }
    // Nhiều mục có thể dùng chung một headword (homographs / nhiều nghĩa).
    // ID mới là định danh duy nhất; normalized_word không bắt buộc duy nhất.
    const normalized = (word.normalized_word || word.word).trim().toLowerCase();
    if (!normalized) throw new Error(word.id + ': normalized_word rỗng');
    seenWordIds.add(word.id);
    words.push(word);
  }
}

const BANK = read('bank.json');
if (!Array.isArray(BANK)) throw new Error('data/bank.json phải là một mảng');
for (const [index, item] of BANK.entries()) {
  if (!item.w || !item.vi || !Array.isArray(item.d) || item.d.length < 3) {
    throw new Error('bank.json: câu ' + (index + 1) + ' thiếu dữ liệu');
  }
}

const PIC = (() => {
  const f = path.join(DATA_DIR, 'picture-match.json');
  if (!fs.existsSync(f)) return {};
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const ids = new Set(words.map(w => w.id));
  for (const id of Object.keys(j.items || {})) if (!ids.has(id)) throw new Error('picture-match.json: id không tồn tại ' + id);
  return j.items || {};
})();

const DATA = {
  version: manifest.version,
  pic: PIC,
  level: manifest.level,
  packs,
  words,
  meta: manifest.meta
};
const bank = BANK.map(x => ({ w: x.w, bin: x.bin, vi: x.vi, d: x.d }));
fs.writeFileSync(
  path.join(__dirname, 'src', 'data.js'),
  'window.DATA=' + JSON.stringify(DATA) + ';\nwindow.BANK=' + JSON.stringify(bank) + ';\n'
);
console.log('data.js:', words.length, 'từ,', packs.length, 'gói,', bank.length, 'câu kiểm tra');
