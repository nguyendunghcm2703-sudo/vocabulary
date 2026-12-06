// Validate the extracted Oxford 3002 source index.
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'oxford3002-index.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const errors = [];
const allowed = new Set(['A1', 'A2', 'B1', 'B2']);
if (!Array.isArray(data.records)) errors.push('records must be an array');
const records = data.records || [];
if (records.length !== 3002) errors.push('Expected 3002 headword records, got ' + records.length);
const seen = new Set();
for (const [i, r] of records.entries()) {
  if (!r.word || typeof r.word !== 'string') errors.push('Record ' + i + ': missing word');
  const key = String(r.word || '').toLowerCase();
  if (seen.has(key)) errors.push('Duplicate headword: ' + key);
  seen.add(key);
  if (!Array.isArray(r.pos) || !r.pos.length) errors.push(key + ': missing POS');
  if (!Array.isArray(r.levels) || !r.levels.length || r.levels.some(x => !allowed.has(x))) errors.push(key + ': invalid CEFR levels');
  if (!r.source_text) errors.push(key + ': missing source trace');
}
if (seen.size !== 3002) errors.push('Expected 3002 distinct headwords, got ' + seen.size);
if (errors.length) { console.error(errors.join('\\n')); process.exit(1); }
console.log('Oxford extracted candidate index OK: ' + records.length + ' distinct headwords');
