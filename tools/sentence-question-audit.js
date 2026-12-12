'use strict';

// Audit the exact sentence-gap construction currently used by buildP().
// This is a conservative static checker: it detects morphology leakage and
// surfaces same-POS distractors for review. It does NOT claim to prove
// semantic uniqueness; those cases require human/semantic review.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/manifest.json'), 'utf8'));
const words = [];
const packErrors = [];

for (const entry of manifest.packs || []) {
  const file = path.join(root, 'data', entry.file);
  try {
    const pack = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const word of pack.words || []) words.push({ ...word, _file: entry.file });
  } catch (error) {
    packErrors.push({ file: entry.file, error: error.message });
  }
}

const byText = new Map(words.map(word => [String(word.word || '').toLowerCase(), word]));
const escapeRegExp = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const targetRegex = value => {
  const label = String(value || '').trim();
  const base = label.replace(/\s*\([^)]*\)\s*$/, '').replace(/[™®©]/g, '').trim();
  if (/^a,\s*an$/i.test(base)) return /\b(?:a|an)\b/i;
  if (base.toLowerCase() === 'be') return /\b(?:be|am|is|are|was|were|been|being)\b/i;
  if (base.toLowerCase() === 'self') return /\\b(?:myself|yourself|himself|herself|itself|ourselves|yourselves|themselves)\\b/i;
  const forms = new Set([base]);
  if (/[bcdfghjklmnpqrstvwxyz]y$/i.test(base)) forms.add(base.slice(0, -1) + 'ies');
  else if (/(?:s|x|z|ch|sh)$/i.test(base)) forms.add(base + 'es');
  else if (/o$/i.test(base)) { forms.add(base + 's'); forms.add(base + 'es'); }
  else forms.add(base + 's');
  if (/e$/i.test(base)) forms.add(base + 'd');
  else if (/[bcdfghjklmnpqrstvwxyz]y$/i.test(base)) forms.add(base.slice(0, -1) + 'ied');
  else forms.add(base + 'ed');
  if (/ie$/i.test(base)) forms.add(base.slice(0, -2) + 'ying');
  else if (/e$/i.test(base) && !/(?:ee|ye|oe)$/i.test(base)) forms.add(base.slice(0, -1) + 'ing');
  else forms.add(base + 'ing');
  return new RegExp('\\b(?:' + [...forms].sort((a, b) => b.length - a.length).map(escapeRegExp).join('|') + ')\\b', 'i');
};
const normalize = value => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const findings = [];
let exampleCount = 0;
let examplesWithoutTarget = 0;
let gapApprovedExamples = 0;
let contextOnlyExamples = 0;
const examplesWithoutTargetDetails = [];

for (const word of words) {
  const spelling = String(word.word || '').trim();
  if (!spelling) continue;
  const targetRe = targetRegex(spelling);
  const distractors = (word.distractors || [])
    .map(value => byText.get(String(value).toLowerCase()))
    .filter(Boolean);

  // buildP('gap') uses the first example containing the target.
  const example = (word.examples || []).find(item => targetRe.test(item.en || ''));
  if (!example) {
    if ((word.examples || []).length) {
      examplesWithoutTarget++;
      examplesWithoutTargetDetails.push({
        wordId: word.id,
        word: spelling,
        pos: word.pos,
        file: word._file,
        examples: word.examples.map(item => ({ en: item.en, vi: item.vi }))
      });
    }
    continue;
  }

  exampleCount++;
  if (example.gapApproved === true) gapApprovedExamples++;
  else contextOnlyExamples++;
  const match = String(example.en).match(targetRe);
  if (!match) continue;
  const inflectedForm = match[0];
  const baseForm = spelling.replace(/\s*\([^)]*\)\s*$/, '').replace(/[™®©]/g, '').trim();
  // Current buildP() blanks the complete surface form and expects this exact answer.
  const prompt = String(example.en).replace(targetRe, '_____');

  if (inflectedForm.toLowerCase() !== baseForm.toLowerCase()) {
    findings.push({
      severity: 'INFO',
      code: 'INFLECTED_FORM_REQUIRED',
      wordId: word.id,
      word: spelling,
      answerForm: inflectedForm,
      file: word._file,
      sentence: example.en,
      generatedPrompt: prompt,
      detail: 'The answer option must use the complete inflected form; buildP() now blanks the complete word.'
    });
  }

  const seen = new Set();
  for (const distractor of distractors) {
    const key = normalize(distractor.word);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    if (normalize(distractor.word) === normalize(spelling)) {
      findings.push({
        severity: 'REVIEW',
        code: 'DUPLICATE_TARGET_OPTION',
        wordId: word.id,
        word: spelling,
        distractor: distractor.word,
        file: word._file,
        sentence: example.en,
        generatedPrompt: prompt,
        detail: 'A distractor duplicates the target after normalization.'
      });
      continue;
    }

    if (word.pos && distractor.pos && word.pos === distractor.pos) {
      const filled = prompt.replace('_____', distractor.word);
      findings.push({
        severity: 'REVIEW',
        code: 'SAME_PART_OF_SPEECH_DISTRACTOR',
        wordId: word.id,
        word: spelling,
        distractor: distractor.word,
        pos: word.pos,
        gapApproved: example.gapApproved === true,
        file: word._file,
        sentence: example.en,
        generatedPrompt: prompt,
        candidateSentence: filled,
        detail: 'Review this reconstructed sentence. Same part of speech alone does not prove ambiguity; check grammar and contextual meaning.'
      });
    }
  }
}

const counts = findings.reduce((result, item) => {
  result[item.code] = (result[item.code] || 0) + 1;
  return result;
}, {});
const report = {
  generatedAt: new Date().toISOString(),
  scope: {
    packsDeclared: (manifest.packs || []).length,
    wordsLoaded: words.length,
    examplesChecked: exampleCount,
    gapApprovedExamples,
    contextOnlyExamples,
    wordsWithExamplesButNoTargetMatch: examplesWithoutTarget
  },
  packErrors,
  examplesWithoutTargetDetails,
  summary: {
    findings: findings.length,
    byCode: counts
  },
  findings
};

const jsonArg = process.argv.indexOf('--json');
if (jsonArg >= 0 && process.argv[jsonArg + 1]) {
  const output = path.resolve(process.argv[jsonArg + 1]);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
  console.log('Detailed report written to ' + output);
}

console.log('Sentence-question audit');
console.log('Packs: ' + report.scope.packsDeclared +
  ' | Words: ' + report.scope.wordsLoaded +
  ' | Examples checked: ' + report.scope.examplesChecked);
console.log('Findings: ' + report.summary.findings);
for (const [code, count] of Object.entries(counts)) console.log('  ' + code + ': ' + count);
if (packErrors.length) {
  console.error('Unreadable packs: ' + packErrors.length);
  for (const item of packErrors) console.error('  ' + item.file + ': ' + item.error);
  process.exitCode = 1;
}
console.log('Note: REVIEW findings are candidates for manual/semantic review, not proven wrong answers.');
console.log(JSON.stringify(findings.slice(0, 30), null, 2));
