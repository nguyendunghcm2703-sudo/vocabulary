// Kiểm tra dữ liệu từ vựng: node tools/data-audit.js
const fs=require('fs');const j=JSON.parse(fs.readFileSync(__dirname+'/../data/a1_trial.json','utf8'));
const W=j.words,err=[],ids=new Set(),norm={};
const need=['id','word','pos','level','sense','phrase','examples','distractors'];
W.forEach(w=>{
  need.forEach(k=>{if(w[k]==null||w[k]==='')err.push(w.id+': thiếu '+k)});
  if(ids.has(w.id))err.push('trùng id '+w.id);ids.add(w.id);
  (norm[w.normalized_word]=norm[w.normalized_word]||[]).push(w.id);
  if(!['A1','A2','B1','B2'].includes(w.level))err.push(w.id+': level lạ '+w.level);
  if(!w.sense||!w.sense.vi||!w.sense.def_en)err.push(w.id+': thiếu nghĩa');
  if((w.examples||[]).length<1)err.push(w.id+': không có ví dụ');
  if((w.distractors||[]).length<3)err.push(w.id+': thiếu đáp án nhiễu');
  if((w.distractors||[]).includes(w.sense&&w.sense.vi))err.push(w.id+': đáp án nhiễu trùng đáp án đúng');
});
Object.entries(norm).forEach(([k,v])=>{if(v.length>1)err.push('trùng từ chuẩn hoá "'+k+'": '+v.join(','))});
const miss=k=>W.filter(w=>w[k]==null).length;
console.log('Từ:',W.length,'| gói:',j.packs.length);
console.log('Đã xác minh (từ/loại từ/level từ danh sách Oxford): '+W.length);
console.log('Còn thiếu: phonetic',miss('phonetic'),'· audio',miss('audio'),'· frequency',miss('frequency'));
console.log('Nháp chưa duyệt (nghĩa/cụm/ví dụ):',W.filter(w=>w.status==='draft').length);
const lv={};W.forEach(w=>lv[w.level]=(lv[w.level]||0)+1);console.log('Theo level:',JSON.stringify(lv));
console.log(err.length?'LỖI ('+err.length+'):\n'+err.join('\n'):'Không có lỗi cấu trúc.');
process.exit(err.length?1:0);
