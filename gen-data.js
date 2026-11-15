// Gom dữ liệu bài học vào src/lessons-data.js để app chạy được cả khi mở thẳng file (file://)
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'src', 'lessons'), out = {};
fs.readdirSync(dir).filter((f) => f.endsWith('.json')).forEach((f) => { out['lessons/' + f] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); });
fs.writeFileSync(path.join(__dirname, 'src', 'lessons-data.js'), 'window.LESSONS_DATA=' + JSON.stringify(out) + ';\n');
console.log('lessons-data.js:', Object.keys(out).length, 'file');
