// Compare every app entry with the extracted Oxford 3000 source,
// including homonym counts, CEFR level and part of speech.
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const manifest = read('data/manifest.json');
const source = read('data/oxford3000-index.json');
const appWords = [];
for (const pack of manifest.packs || []) {
  const part = read(path.join('data', pack.file));
  appWords.push(...(part.words || []));
}
function key(value) {
  let s = String(value || '').toLowerCase().replace(/™/g, '');
  s = s.replace(/\s+(?:noun|verb|adj|adv)\.,?$/i, '');
  s = s.replace(/\s*\([^)]*\)/g, '');
  s = s.replace(/[0-9]+$/g, '');
  return s.replace(/[^a-z0-9]/g, '');
}
const sourceGroups = new Map();
const appGroups = new Map();
function group(map, k, value) {
  if (!map.has(k)) map.set(k, []);
  map.get(k).push(value);
}
function posTokens(value) {
  return String(value || '').split('/').map(x => x.trim()).filter(Boolean).map(x =>
    x === 'definite article' || x === 'indefinite article' || x === 'det.' ? 'article' : x
  );
}
for (const item of source.records || []) group(sourceGroups, key(item.word), item);
for (const item of appWords) group(appGroups, key(item.word), item);
const all = new Set([...sourceGroups.keys(), ...appGroups.keys()]);
const errors = [];
for (const k of all) {
  const expected = sourceGroups.get(k) || [];
  const actual = appGroups.get(k) || [];
  if (expected.length !== actual.length) {
    errors.push(k + ': Oxford=' + expected.length + ' [' + expected.map(x => x.word).join(' | ') +
      '], app=' + actual.length + ' [' + actual.map(x => x.word + ' [' + x.id + ']').join(' | ') + ']');
    continue;
  }
  const remaining = [...expected];
  for (const word of actual) {
    const appPos = posTokens(word.pos);
    const i = remaining.findIndex(record => {
      const sourcePos = (Array.isArray(record.pos) ? record.pos : []).flatMap(posTokens);
      const samePos = appPos.length === sourcePos.length &&
        appPos.every(pos => sourcePos.includes(pos));
      return samePos && Array.isArray(record.levels) && record.levels.includes(word.level);
    });
    if (i < 0) {
      errors.push(k + ': no Oxford source match for ' + word.word + ' (' + word.pos + ', ' + word.level +
        '); candidates: ' + remaining.map(x => x.word + ' (' + x.pos.join('/') + ', ' + x.levels.join('/') + ')').join(' | '));
    } else {
      remaining.splice(i, 1);
    }
  }
  if (remaining.length) errors.push(k + ': unmatched Oxford source records: ' + remaining.map(x => x.word).join(' | '));
}
console.log('Oxford headwords:', (source.records || []).length);
console.log('App vocabulary entries:', appWords.length);
console.log('Distinct normalized headwords:', all.size);
if (errors.length) {
  console.error('Coverage / POS / CEFR mismatches (' + errors.length + '):\n' + errors.join('\n'));
  process.exit(1);
}
if (appWords.length !== 3000 || (source.records || []).length !== 3000) {
  console.error('Expected exactly 3,000 source and app entries.');
  process.exit(1);
}
console.log('Oxford 3000 coverage, homonym counts, POS and CEFR levels OK.');
