// Gom dữ liệu (data/*.json) vào src/data.js để app chạy được cả khi mở thẳng file (file://)
const fs = require('fs'), path = require('path');
const rd = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, 'data', f), 'utf8'));
const DATA = rd('a1_trial.json'), BANK = rd('bank.json');
const bank = BANK.map((x) => ({ w: x.w, bin: x.bin, vi: x.vi, d: x.d }));
fs.writeFileSync(path.join(__dirname, 'src', 'data.js'),
  'window.DATA=' + JSON.stringify(DATA) + ';\nwindow.BANK=' + JSON.stringify(bank) + ';\n');
console.log('data.js:', DATA.words.length, 'từ,', DATA.packs.length, 'gói,', bank.length, 'câu kiểm tra');
