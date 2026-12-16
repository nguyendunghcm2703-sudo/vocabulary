'use strict';
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'), dataDir=path.join(root,'data');
const manifest=JSON.parse(fs.readFileSync(path.join(dataDir,'manifest.json'),'utf8'));
const iconMap=JSON.parse(fs.readFileSync(path.join(dataDir,'icon-map.json'),'utf8'));
const svg=fs.readFileSync(path.join(root,'src/icons/word-icons.svg'),'utf8');
// Match actual SVG symbol tags (the previous expression accidentally searched for a literal "\\b").
const symbolList=[...svg.matchAll(/<symbol[^>]*id=["']([^"']+)["']/g)].map(m=>m[1]);
const symbols=new Set(symbolList);
const duplicateSymbols=symbolList.filter((id,i)=>symbolList.indexOf(id)!==i);
const seen=new Set();let total=0,unicode=0,vector=0,missing=0,placeholders=0,errors=[];
const placeholderIcons=new Set(['📘','📗','🗣️']);
for(const entry of manifest.packs){
 const pack=JSON.parse(fs.readFileSync(path.join(dataDir,entry.file),'utf8'));
 for(const w of pack.words){
  total++;const key=(w.normalized_word||w.word).trim().toLowerCase();
  const icon=Object.prototype.hasOwnProperty.call(iconMap,key)?iconMap[key]:null; // giống gen-data.js: từ không có trong map thì không có hình
  if(placeholderIcons.has(icon))placeholders++;
  if(typeof icon==='string'&&icon.startsWith('svg:')){
   vector++;const id=icon.slice(4);
   if(!/^[a-z0-9_-]+$/i.test(id))errors.push(w.word+': SVG ID không hợp lệ '+id);
   else if(!symbols.has(id))errors.push(w.word+': thiếu SVG symbol '+id);
  }else if(typeof icon==='string'&&icon.trim())unicode++;
  else missing++;
  if(seen.has(w.id))errors.push('Trùng ID '+w.id);seen.add(w.id);
 }
}
if(duplicateSymbols.length)errors.push('SVG symbol bị trùng: '+[...new Set(duplicateSymbols)].join(', '));
if(total!==3000)errors.push('Tổng số từ phải bằng 3000, hiện có '+total);
if(seen.size!==total)errors.push('Số ID duy nhất không khớp tổng số từ');
console.log(JSON.stringify({total,uniqueIds:seen.size,unicode,svg:vector,missing,placeholders,symbols:symbols.size,duplicateSymbols:[...new Set(duplicateSymbols)],iconMapKeys:Object.keys(iconMap).length,iconMapBytes:Buffer.byteLength(JSON.stringify(iconMap)),spriteBytes:Buffer.byteLength(svg),errors},null,2));
if(errors.length){console.error(errors.join('\
'));process.exit(1);}
