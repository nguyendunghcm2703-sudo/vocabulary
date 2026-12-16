'use strict';
/* Sinh data/picture-match.json: danh sách từ đủ điều kiện cho bài "Đuổi hình bắt chữ".
 * Chạy: npm i --no-save emojibase-data@15.3.2 && npm run build:picture
 * (gói emojibase-data nặng ~44 MB nên không để trong devDependencies; kết quả data/picture-match.json được commit vào repo)
 * Quy tắc: chỉ nhận từ cụ thể, hình không mơ hồ, emoji từ Unicode 12.1 trở xuống, không dùng chung hình với từ khác
 * (trừ các từ đại diện trong REP), và có "nhóm" để app không đặt hai hình cùng nhóm vào một câu hỏi. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), dataDir = path.join(root, 'data');
const iconMap = JSON.parse(fs.readFileSync(path.join(dataDir, 'icon-map.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(dataDir, 'manifest.json'), 'utf8'));
const sprite = fs.readFileSync(path.join(root, 'src/icons/word-icons.svg'), 'utf8');
const E = require('emojibase-data/en/data.json');
const MAX_VERSION = 12.1;
const GROUPS = ['smileys', 'people', 'component', 'animals-nature', 'food-drink', 'travel-places', 'activities', 'objects', 'symbols', 'flags'];
const SKIP_GROUPS = new Set(['symbols', 'flags', 'component']);
const FUNCTION_POS = /^(prep|conj|det|modal v|exclam|pron|number|auxiliary)/;

/* Từ trừu tượng, nhiều nghĩa hoặc hình dễ hiểu sai: không đưa vào bài. */
const DENY = new Set(('afternoon evening face april august september october december january bar future job pound pair sport watch audio biology chip cupboard data fight goal ' +
 'invitation joke luck musical neck original peace pop reception silver thief touch tradition twin wet wish earthquake emergency heating highlight journal nail organizer roll ' +
 'treatment trick broadcast cable cell install participant rank rubber shadow slope stretch wildlife launch heel hunting cancer tank shoot washing supermarket furniture').split(' '));
/* Emoji dùng chung cho nhiều từ: chỉ giữ từ đại diện rõ nghĩa nhất. */
const REP = new Set(('sun moon alarm cake woman man family boy girl child eye ear mouth muscle leg foot doctor fry milk coffee sandwich meat house door chair bag box shirt coat road shop hotel wave mountain island ' +
 'book bicycle bus school computer camera cat newspaper guitar car carrot dance dress fire football flower grandmother game jeans money music police swim pencil salt snow phone gift television run sad salad star ' +
 'station teacher tooth train tree walk soap beer write bin tie bowl brain tent castle church hurricane drop medicine factory ring lake lock truck pilot printer monitor ski smile temperature virus wind diamond drum ' +
 'autumn sleep laugh scientist building map menu picture heart theatre ticket party plane internet seed gym pin film hello receipt boot butter stadium beach plate').split(' '));
/* Hình SVG đã xem bằng mắt và thấy đủ rõ nghĩa. */
const SVG_OK = new Set(('table head bottle glass apple banana orange water garden shoe hat park airport office cooker jump finger curtain shelf signal pipe bush ball cafe fridge oven tablet vehicle web garage frame prison roof stomach towel belt brush camp battery fence hill insect stair desk').split(' '));

const key = w => (w.normalized_word || w.word).trim().toLowerCase();
const words = [];
for (const e of manifest.packs) { const d = JSON.parse(fs.readFileSync(path.join(dataDir, e.file), 'utf8')); for (const w of d.words) words.push({ ...w, packId: d.pack.id }); }
const info = {};
for (const e of E) info[e.emoji.replace(/️/g, '')] = e;
const uses = {};
for (const w of words) { const v = iconMap[key(w)]; if (v) uses[v] = (uses[v] || 0) + 1; }
const symStyle = {};
for (const m of sprite.matchAll(/<symbol[^>]*id=["']([^"']+)["'][\s\S]*?<\/symbol>/g)) symStyle[m[1]] = /fill="#/i.test(m[0]) ? 'sc' : 'so';

const items = {}, drop = {};
const no = (r, w) => { (drop[r] = drop[r] || []).push(w.word); };
for (const w of words) {
  const v = iconMap[key(w)]; if (!v) continue;
  const wk = key(w);
  if (FUNCTION_POS.test(w.pos)) { no('function', w); continue; }
  if (DENY.has(wk)) { no('deny', w); continue; }
  if (v.startsWith('svg:')) {
    const id = v.slice(4);
    if (!SVG_OK.has(wk)) { no('svg-not-reviewed', w); continue; }
    if (uses[v] !== 1 || !symStyle[id]) { no('svg-shared', w); continue; }
    items[w.id] = [symStyle[id], w.packId]; continue;
  }
  const e = info[v.replace(/️/g, '')];
  if (!e) { no('not-emoji', w); continue; }
  if (e.version > MAX_VERSION) { no('too-new', w); continue; }
  if (SKIP_GROUPS.has(GROUPS[e.group])) { no('group', w); continue; }
  if (uses[v] > 1 && !REP.has(wk)) { no('shared', w); continue; }
  items[w.id] = ['e', 'g' + e.group + '.' + e.subgroup];
}
/* Hai từ cùng giữ một hình (từ đại diện trùng) thì bỏ cả hai cho chắc. */
const seen = {};
for (const w of words) { if (!items[w.id]) continue; const v = iconMap[key(w)]; (seen[v] = seen[v] || []).push(w.id); }
for (const [v, ids] of Object.entries(seen)) if (ids.length > 1) { ids.forEach(i => { delete items[i]; }); (drop.dup = drop.dup || []).push(v); }

const byType = {}; Object.values(items).forEach(x => { byType[x[0]] = (byType[x[0]] || 0) + 1; });
const out = { v: 1, maxEmojiVersion: MAX_VERSION, counts: byType, items };
fs.writeFileSync(path.join(dataDir, 'picture-match.json'), JSON.stringify(out) + '\n');
console.log(JSON.stringify({ total: Object.keys(items).length, byType, dropped: Object.fromEntries(Object.entries(drop).map(([k, v]) => [k, v.length])) }, null, 1));
