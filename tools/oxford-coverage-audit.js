// Compare the app vocabulary against every extracted Oxford 3000 headword.
// Homonym labels such as bank1 / bank (river) are grouped by their base headword,
// but their occurrence counts must still match.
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
  // The extracted source has one malformed label: "per cent noun.,".
  s = s.replace(/\s+(?:noun|verb|adj|adv)\.,?$/i, '');
  s = s.replace(/\s*\([^)]*\)/g, '');
  s = s.replace(/[0-9]+$/g, '');
  return s.replace(/[^a-z0-9]/g, '');
}
function count(items, get) {
  const map = new Map();
  for (const item of items) {
    const k = key(get(item));
    map.set(k, (map.get(k) || 0) + 1);
  }
  return map;
}
const expected = count(source.records || [], x => x.word);
const actual = count(appWords, x => x.word);
const all = new Set([...expected.keys(), ...actual.keys()]);
const errors = [];
for (const k of all) {
  const want = expected.get(k) || 0;
  const got = actual.get(k) || 0;
  if (want !== got) {
    const srcNames = (source.records || []).filter(x => key(x.word) === k).map(x => x.word);
    const appNames = appWords.filter(x => key(x.word) === k).map(x => x.word + ' [' + x.id + ', ' + x.pack + ', ' + x.pos + ']');
    errors.push(k + ': Oxford=' + want + ' [' + srcNames.join(' | ') + '], app=' + got + ' [' + appNames.join(' | ') + ']');
  }
}
console.log('Oxford headwords:', (source.records || []).length);
console.log('App vocabulary entries:', appWords.length);
console.log('Distinct normalized headwords:', all.size);
if (errors.length) {
  console.error('Coverage mismatches (' + errors.length + '):\n' + errors.join('\n'));
  process.exit(1);
}
if (appWords.length !== 3000 || (source.records || []).length !== 3000) {
  console.error('Expected exactly 3,000 source and app entries.');
  process.exit(1);
}
console.log('Oxford 3000 coverage OK: all headwords and homonym counts match.');
