(function(){
'use strict';
const W={};DATA.words.forEach(w=>W[w.id]=w);
const byText={};DATA.words.forEach(w=>byText[w.word]=w);
const KEY='vocab_v2';
const VER='__APP_VERSION__';
let S;
try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}
S=S||{onb:false,audio:null,learned:{}};
S.assumed=S.assumed||{};S.log=S.log||{};S.f=S.f||{lv:'all',st:'all',fr:'all'};S.study=S.study||'level';S.tab=S.tab||'home';
if(!S.lm)S.lm=S.mode==='en'?'en':(S.onb?'vi':'bal');
/* dọn dữ liệu cũ: thời gian trả lời hỏng (null/NaN) làm đồng hồ luôn báo quá giờ */
Object.values(S.learned||{}).forEach(p=>{p.ms=(Array.isArray(p.ms)?p.ms:[]).filter(x=>typeof x==='number'&&isFinite(x)&&x>0)});
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const $=s=>document.querySelector(s);
const app=$('#app');
const navh=$('#navh');
const EN=()=>S.lm==='en';
const PR=()=>S.lm!=='vi';
const t=(vi,en)=>EN()?en:vi;
const fmt=n=>n.toLocaleString(EN()?'en-US':'vi-VN');
const D={
'Bắt đầu học từ mức này':'Start learning from this level',
'Vốn từ của bạn đang ở đâu?':'Where is your vocabulary now?',
'App bắt đầu đúng chỗ, bạn không phải học lại những từ đã biết.':'The app starts at the right place, so you do not relearn words you already know.',
'25 câu chọn nghĩa, khoảng 2 phút, có nút "Tôi không biết".':'25 questions, about 2 minutes. For now the test itself is in Vietnamese.',
'Giúp tôi tìm mức của mình':'Find my level',
'Làm bài kiểm tra':'Take the test',
'Hoặc tự chọn mức':'Or pick a level',
'Bỏ qua, học từ đầu':'Skip, start from the beginning',
'Bản tạm chỉ có 137 từ A1 để học. Nếu bạn chọn từ A2 trở lên, các từ A1 này được coi như đã biết và app kiểm tra lại sau.':'This draft has only 137 A1 words to study. If you pick A2 or above, these A1 words count as known and the app re-checks them later.',
'Bắt đầu':'Start',
'Đề xuất':'Suggested',
'Hôm nay':'Today',
'bản tạm':'draft',
'Xếp mức bằng bài kiểm tra 2 phút':'Find your level with a 2-minute test (in Vietnamese)',
'Học gói đầu tiên':'Learn your first pack',
'Hôm nay xong rồi':'All done for today',
'Bạn có bao nhiêu thời gian?':'How much time do you have?',
'Bạn vẫn luyện thêm được.':'You can still practise more.',
'Học ít nhất 4 từ để mở luyện phản xạ.':'Learn at least 4 words to unlock reflex practice.',
'<small>phút</small>':'<small>min</small>',
'Gói tiếp theo':'Next pack',
'Học gói này':'Learn this pack',
'Từ coi như đã biết':'Words counted as known',
'Kiểm tra lại 10 từ':'Re-check 10 words',
'Bản đồ từ vựng':'Vocabulary map',
'Màu theo tốc độ trả lời của bạn, không chỉ đúng hay sai. Lô thử mới có 137 trong 3000 từ.':'Colour shows how fast you answer, not just right or wrong. This trial batch has only 137 of 3000 words.',
'Các gói':'Packs',
'Tự phát âm khi luyện nghe':'Auto-play pronunciation in listening',
'Thử lịch ôn: tua thời gian để thấy thẻ đến hạn.':'Test the schedule: skip ahead to make cards due.',
'Xoá tiến độ':'Reset progress',
'Đoán nghĩa trước. Sai cũng không sao, đoán trước giúp nhớ lâu hơn.':'Guess the meaning first. Wrong is fine: guessing first helps you remember longer.',
'aria-label="Nghe"':'aria-label="Listen"',
'Chưa biết, cho tôi xem':"Don't know, show me",
'Bạn đoán đúng':'You guessed right',
'Cùng xem nhé':"Let's take a look",
'Tôi đã biết từ này':'I already know this word',
'Xong gói':'Finish pack',
'Tiếp tục':'Continue',
'Luyện nhịp 1 phút':'Reflex practice, 1 min',
'Về trang chính':'Back to home',
'Nghe và chọn nghĩa':'Listen and choose the meaning',
'Chọn từ tiếng Anh':'Which word matches?',
'Cho app tự phát âm?':'Let the app read words aloud?',
'Bài luyện nghe sẽ tự đọc từ. Nếu bạn đang ở nơi công cộng thì chọn không, app sẽ bỏ qua loại câu này.':'Listening questions read the word aloud. If you are in public, choose no and the app skips them.',
'Có, tự đọc':'Yes, read aloud',
'Không':'No',
'Hết giờ':"Time's up",
'Xếp mức':'Level'
};
const DK=Object.keys(D).sort((a,b)=>b.length-a.length);
function tx(h){
  if(!EN()||h.includes('data-a="tans"')||h.includes('data-a="tuse"'))return h;
  for(const k of DK)if(h.includes(k))h=h.split(k).join(D[k]);
  return h;
}
/* màn hình: mọi lần gán app.innerHTML đều qua đây: dịch + hiệu ứng vào mượt + cuộn lên đầu */
const IH=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
Object.defineProperty(app,'innerHTML',{get(){return IH.get.call(app)},set(h){
  IH.set.call(app,tx(h));navh.hidden=!h.includes('<!--tab-->');
  app.classList.remove('in');void app.offsetWidth;app.classList.add('in');
  window.scrollTo(0,0);
}});
const reLit=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const gloss=w=>S.lm==='vi'?w.sense.vi:S.lm==='en'?w.sense.def_en:w.sense.def_en+' · '+w.sense.vi.split(/[;(]/)[0].trim();
const short=x=>PR()?x.sense.def_en.replace(new RegExp('\\b'+reLit(x.word)+'(s|es)?\\b','gi'),'____'):x.sense.vi.split(/[;(]/)[0].trim();
const pt=p=>EN()?p.title_en:p.title_vi;
const RT=document.documentElement;
let GOAL=S.goal||20;
const dkey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function bump(n){const k=dkey();S.log[k]=(S.log[k]||0)+n}
function streakDays(){let n=0;const d=new Date();if(!S.log[dkey(d)])d.setDate(d.getDate()-1);while(S.log[dkey(d)]>0){n++;d.setDate(d.getDate()-1)}return n}
function ring(){
  const done=S.log[dkey()]||0,fr=Math.min(1,done/GOAL),C=2*Math.PI*34,sk=streakDays();
  return `<div class="card ringc"><svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="var(--track)" stroke-width="9"/><circle cx="42" cy="42" r="34" fill="none" stroke="${fr>=1?'var(--grn)':'var(--blue)'}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-fr)).toFixed(1)}" transform="rotate(-90 42 42)"/><text x="42" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${Math.min(done,99)}</text></svg>
  <div class="sp"><div class="ser" style="font-size:20px;font-weight:700">${fr>=1?t('Đủ mục tiêu hôm nay!','Daily goal reached!'):t('Mục tiêu hôm nay','Today\'s goal')}</div><div class="note">${t(done+' / '+GOAL+' lượt luyện',done+' / '+GOAL+' answers')}</div></div>
  <div class="strk"><b>${sk?'🔥 '+sk:'—'}</b><span class="note">${t(sk===1?'ngày':'ngày liền',sk===1?'day':'days in a row')}</span></div></div>`;
}
function theme(p){if(p&&p.theme)RT.style.setProperty('--h',p.theme.h);else RT.style.removeProperty('--h')}
function fx(k){document.body.classList.remove('fx-ok','fx-no');if(k)document.body.classList.add(k)}
const packOf=w=>DATA.packs.find(x=>x.id===w.pack);
const ico=w=>S.noEmoji?'':(w.icon||(packOf(w)&&packOf(w).theme.e)||'');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[Math.floor(b.length/2)]:0};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const COL={new:'var(--newc)',assumed:'#d3e4d9',learning:'#e08a45',slow:'#a8d5ba',ok:'#52b788',instant:'#1f7a55'};
const NAMEV={new:['Chưa học','Not learned'],assumed:['Coi như đã biết','Counted as known'],learning:['Mới học','New'],slow:['Còn chậm','Slow'],ok:['Khá nhanh','Fairly fast'],instant:['Tức thì','Instant']};
const nm=k=>NAMEV[k][EN()?1:0];
function st(id){const p=S.learned[id];if(!p)return S.assumed[id]?'assumed':'new';const n=p.ms.length;if(n<3)return 'learning';const m=med(p.ms.slice(-5));if(m<2000&&p.streak>=3)return 'instant';if(m<4000)return 'ok';return 'slow'}
function learnedIds(){return DATA.words.filter(w=>S.learned[w.id]).map(w=>w.id)}
function isDue(id){const p=S.learned[id];return !!p&&(p.due==null||p.due<=Date.now())}
function dueIds(){return learnedIds().filter(isDue)}
function dueCount(){return dueIds().length}
function nextDueText(){
  const ids=learnedIds().filter(i=>!isDue(i));if(!ids.length)return '';
  const t=Math.min(...ids.map(i=>S.learned[i].due))-Date.now();
  if(t<3600000){const n=Math.max(1,Math.round(t/60000));return EN()?'Next card due in '+n+' min':'Thẻ kế tiếp đến hạn sau '+n+' phút'}
  if(t<86400000){const n=Math.round(t/3600000);return EN()?'Next card due in '+n+' h':'Thẻ kế tiếp đến hạn sau '+n+' giờ'}
  const n=Math.round(t/86400000);return EN()?'Next card due in '+n+(n===1?' day':' days'):'Thẻ kế tiếp đến hạn sau '+n+' ngày';
}
function shiftDays(n){Object.values(S.learned).forEach(p=>{if(p.due!=null)p.due-=n*86400000;if(p.last!=null)p.last-=n*86400000});save()}
const synth=window.speechSynthesis;
function speak(t,done){
  if(!synth){done&&done();return}
  synth.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.9;
  let fin=false;const f=()=>{if(!fin){fin=true;done&&done()}};
  u.onend=f;u.onerror=f;setTimeout(f,4000);synth.speak(u);
}
function toast(m){const e=document.createElement('div');e.className='toast';e.textContent=m;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
function nextPack(){return DATA.packs.find(p=>p.words.some(i=>!S.learned[i]&&!S.assumed[i]))}
function assumedIds(){return DATA.words.filter(w=>S.assumed[w.id]&&!S.learned[w.id]).map(w=>w.id)}
const LV=['A1','A1','A2','A2','B1','B1','B2','B2'];
const BIN=[451,451,401,400,350,350,301,300];
function placementChip(){
  const P=S.placement;
  if(!P)return '<button class="btn g" data-a="tstart" style="width:100%;margin-bottom:8px">Xếp mức bằng bài kiểm tra 2 phút</button>';
  return `<div class="card" style="margin-bottom:12px;padding:12px 16px"><div class="row"><div class="sp"><b>${t('Mức của bạn: ','Your level: ')}${P.level}</b>${P.vocab?t(' · ước ≈ '+fmt(P.vocab)+' / 3.000 từ',' · est. ≈ '+fmt(P.vocab)+' / 3,000 words'):''}<div class="note">${P.self?t('Bạn tự chọn mức.','You chose this level yourself.'):t('Từ bài kiểm tra, có sai số vài trăm từ.','From the test, give or take a few hundred words.')}</div></div><button class="btn g" data-a="tstart">Làm bài kiểm tra</button></div></div>`;
}
const ICON={snd:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1f6b4f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>'};

/* ---------- screens ---------- */
/* ---------- kỹ năng, trạng thái, ghi nhận bằng chứng ---------- */
const SK=['rec','lis','mean','use'];
const SKN={rec:['Nhận diện từ','Word recognition'],lis:['Nghe','Listening'],mean:['Nghĩa','Meaning'],use:['Cách dùng','Usage']};
const skn=k=>SKN[k][EN()?1:0];
const STN={new:['Mới','New'],learning:['Đang học','Learning'],familiar:['Quen','Familiar'],mastered:['Thuộc','Mastered'],review:['Cần ôn','Needs review']};
const stn=k=>STN[k][EN()?1:0];
const FRN={vc:['Rất phổ biến','Very common'],c:['Phổ biến','Common'],lc:['Ít phổ biến','Less common'],unknown:['Chưa có dữ liệu','Unknown']};
const frn=k=>(FRN[k]||FRN.unknown)[EN()?1:0];
const SKILL={e2v:'mean',v2e:'rec',gap:'use',listen:'lis'};
function skOf(p,k){p.sk=p.sk||{};return p.sk[k]=p.sk[k]||{a:0,c:0,h:0}}
function status(id){
  const p=S.learned[id];if(!p)return 'new';
  if(p.lastOk===false||(p.due!=null&&Date.now()-p.due>2*86400000))return 'review';
  const good=SK.filter(k=>p.sk&&p.sk[k]&&p.sk[k].a>0&&p.sk[k].c/p.sk[k].a>=.7).length;
  if((p.s||0)>=21&&(p.reps||0)>=5&&good>=2)return 'mastered';
  if((p.s||0)>=3||(p.reps||0)>=3)return 'familiar';
  return 'learning';
}
function record(id,skill,ok,o){
  const p=S.learned[id];if(!p)return;o=o||{};
  Sched.init(p,Date.now());
  const x=skOf(p,skill);x.a++;if(ok)x.c++;if(o.hint)x.h++;x.last=Date.now();
  p.lastOk=ok;
  let g=o.ms!=null?Sched.gradeFrom(ok,o.ms):(ok?3:1);
  if(ok&&o.hint&&g>2)g=2;
  Sched.review(p,g,Date.now());bump(1);save();
}
function skillStats(k){let a=0,c=0;Object.values(S.learned).forEach(p=>{const x=p.sk&&p.sk[k];if(x){a+=x.a;c+=x.c}});return {a,c,acc:a?c/a:null}}
function recommend(){
  const r=SK.filter(k=>k!=='lis'||S.audio===true).map(k=>({k,...skillStats(k)}));
  const un=r.filter(x=>x.a<3);
  if(un.length){const x=un[0];return {k:x.k,why:t('Kỹ năng "'+skn(x.k)+'" bạn mới luyện '+x.a+' câu, nên thử thêm.','You have only done '+x.a+' "'+skn(x.k)+'" answers, so try more.')}}
  r.sort((a,b)=>a.acc-b.acc);const x=r[0];
  return {k:x.k,why:t('Kỹ năng "'+skn(x.k)+'" yếu nhất của bạn: đúng '+Math.round(x.acc*100)+'%.','Your weakest skill is "'+skn(x.k)+'": '+Math.round(x.acc*100)+'% correct.')};
}
const ACTS={
  rec:{sk:'rec',n:['Nhận diện từ','Word recognition'],d:['Chọn từ đúng cho nghĩa đã cho','Pick the right word for a meaning']},
  lis:{sk:'lis',n:['Nghe và nhận ra','Listening recognition'],d:['Nghe một từ rồi chọn nghĩa (cần âm thanh)','Hear a word, choose its meaning (needs audio)']},
  mean:{sk:'mean',n:['Nhớ nghĩa','Meaning recall'],d:['Thấy từ, chọn nghĩa','See a word, choose its meaning']},
  ctx:{sk:'use',n:['Hiểu trong ngữ cảnh','Context practice'],d:['Đọc câu, chọn nghĩa của từ in đậm','Read a sentence, pick the meaning of the bold word']},
  gap:{sk:'use',n:['Điền câu','Sentence completion'],d:['Điền từ còn thiếu vào câu','Fill in the missing word']},
  build:{sk:'use',n:['Ghép câu','Sentence building'],d:['Sắp xếp các từ thành câu','Arrange the words into a sentence']},
  recall:{sk:'rec',n:['Gọi lại chủ động','Active recall'],d:['Tự nhớ từ trước khi xem đáp án','Recall the word before checking']}
};
const ACT_OF={rec:['rec','recall'],lis:['lis'],mean:['mean'],use:['ctx','gap','build']};
const actn=a=>ACTS[a].n[EN()?1:0];
const TABS=[['home','Hôm nay','Home'],['learn','Học','Learn'],['practice','Luyện','Practice'],['review','Ôn tập','Review']];
function nav(cur){
  const d=dueCount();
  return `<nav class="tabs" role="tablist" aria-label="${t('Điều hướng','Navigation')}">${TABS.map(x=>`<button role="tab" aria-selected="${x[0]===cur}" class="${x[0]===cur?'on':''}" data-a="tab" data-v="${x[0]}">${t(x[1],x[2])}${x[0]==='review'&&d?`<i class="bd">${d}</i>`:''}</button>`).join('')}</nav>`;
}
function matches(w){const f=S.f;return (f.lv==='all'||w.level===f.lv)&&(f.fr==='all'||(w.freq||'unknown')===f.fr)&&(f.st==='all'||status(w.id)===f.st)}
function packList(){
  let ps=DATA.packs.filter(p=>p.words.some(i=>matches(W[i])));
  const weak=p=>p.words.filter(i=>{const s=status(i);return s==='review'||s==='learning'}).length;
  const newc=p=>p.words.filter(i=>!S.learned[i]).length;
  if(S.study==='progress')ps=[...ps].sort((a,b)=>weak(b)-weak(a)||a.dot-b.dot);
  else if(S.study==='priority')ps=[...ps].sort((a,b)=>((weak(b)>0)-(weak(a)>0))||((newc(b)>0)-(newc(a)>0))||a.dot-b.dot);
  return ps;
}
function wordBody(w){
  const lm=S.lm,vi=lm!=='en';
  const exs=w.examples.map(e=>`<div class="exr"><button class="mini" data-a="say" data-v="${esc(e.en)}" aria-label="${t('Nghe','Listen')}">${ICON.snd.replace(/26/g,'18')}</button><span><b>${esc(e.en)}</b>${lm==='vi'?`<br><span class="note">${esc(e.vi)}</span>`:''}</span></div>`).join('');
  return `<div class="stg">
  <div class="w">${esc(w.word)} <button class="snd" data-a="say" data-v="${esc(w.word)}" aria-label="${t('Nghe','Listen')}" style="width:44px;height:44px;vertical-align:middle">${ICON.snd}</button></div>
  <div class="meta"><span class="chp">${esc(w.pos)}</span><span class="chp">${esc(w.level)}</span><span class="chp">${t('Tần suất: ','Frequency: ')}${frn(w.freq||'unknown')}</span></div>
  <div class="def">${esc(w.sense.def_en)}</div>
  ${vi?`<div class="vi">${esc(w.sense.vi)}</div>`:''}
  <div class="ph"><div class="lbl">${t('Cụm thường gặp','Collocation')}</div>${esc(w.phrase.en)}${lm==='vi'?`<div class="note" style="font-family:system-ui">${esc(w.phrase.vi)}</div>`:''}</div>
  <div class="ex">${exs}</div>
  ${lm==='bal'?`<button class="btn g" data-a="tr" style="width:100%">${t('Hiện bản dịch','Show translation')}</button><div id="trw" class="ex" hidden><div>${esc(w.phrase.vi)}</div>${w.examples.map(e=>`<div>${esc(e.vi)}</div>`).join('')}</div>`:''}
  </div>`;
}
function openWord(id){
  const w=W[id],p=S.learned[id],m=document.createElement('div');m.className='modal wm';
  const sks=p?SK.map(k=>{const x=p.sk&&p.sk[k];return `<span class="chp">${skn(k)}: ${x&&x.a?x.c+'/'+x.a:'–'}</span>`}).join(''):'';
  m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" style="max-height:88vh;overflow:auto"><div class="row"><span class="chp st-${status(id)}">${stn(status(id))}</span><span class="sp"></span><button class="x" data-a="mclose" aria-label="${t('Đóng','Close')}" style="margin:0">×</button></div><div class="rev" style="padding:6px 0 0;text-align:center">${wordBody(w)}</div>${p?`<div class="lbl" style="margin-top:12px">${t('Bằng chứng theo kỹ năng','Evidence by skill')}</div><div class="meta">${sks}</div>`:''}</div>`;
  document.body.appendChild(m);
}

function onboarding(){
  app.innerHTML=`
  <div style="padding-top:20px"><div class="lbl">Bắt đầu</div>
  <div class="ser" style="font-size:32px;font-weight:700;line-height:1.15;margin:8px 0">Vốn từ của bạn đang ở đâu?</div>
  <div class="note" style="font-size:15px">App bắt đầu đúng chỗ, bạn không phải học lại những từ đã biết.</div></div>
  <div class="big" style="margin-top:18px"><div class="lbl" style="color:#fff">Đề xuất</div>
  <div class="ser" style="font-size:24px;font-weight:700;margin:6px 0">Giúp tôi tìm mức của mình</div>
  <div style="font-size:14.5px;line-height:1.45">25 câu chọn nghĩa, khoảng 2 phút, có nút "Tôi không biết".</div>
  <button class="btn w" data-a="lvl" data-v="test" style="width:100%;margin-top:12px">Làm bài kiểm tra</button></div>
  <div class="lbl" style="margin:18px 0 0">Hoặc tự chọn mức</div>
  ${[['A1',t('Mới bắt đầu','Beginner'),'#e1f3ea','#1b6644'],['A2',t('Cơ bản','Basic'),'#e3effc','#1a4f8c'],['B1',t('Trung cấp','Intermediate'),'#fdebd9','#8f3a0b'],['B2',t('Khá','Upper-intermediate'),'#efe6fb','#5a3299']].map(l=>`<button class="lv" data-a="lvl" data-v="${l[0]}"><b style="background:${l[2]};color:${l[3]}">${l[0]}</b><span style="font-weight:700;font-size:16px">${l[1]}</span></button>`).join('')}
  <button class="btn g" data-a="lvl" data-v="skip" style="width:100%;margin-top:10px">Bỏ qua, học từ đầu</button>
  <p class="note" style="margin-top:14px">Bản tạm chỉ có 137 từ A1 để học. Nếu bạn chọn từ A2 trở lên, các từ A1 này được coi như đã biết và app kiểm tra lại sau.</p>`;
}
function renderTab(tab){
  stopN();P=null;theme(null);fx(null);S.tab=tab;
  navh.innerHTML=nav(tab);
  app.innerHTML='<!--tab-->'+({home:homeBody,learn:learnBody,practice:practiceBody,review:reviewBody}[tab]||homeBody)();
}
function home(){renderTab(S.tab||'home')}
function learnCard(np){
  if(np)return `<div class="big learnc"><div class="row"><div class="emo sm">${S.noEmoji?'':np.theme.e}</div><div class="sp"><div class="lbl" style="color:#d9efe3">${t('Học từ mới','Learn new words')}</div>
  <div class="ser" style="font-size:25px;font-weight:700;line-height:1.15;margin-top:3px">${esc(pt(np))}</div></div></div>
  <div style="font-size:14.5px;margin:8px 0 2px">${np.words.filter(i=>!S.learned[i]).length}${t(' từ mới: ',' new words: ')}${np.words.slice(0,6).map(i=>esc(W[i].word)).join(', ')}…</div>
  <button class="btn w" data-a="learn" data-v="${np.id}" style="width:100%;margin-top:10px">${t('Học gói này','Learn this pack')}</button></div>`;
  if(assumedIds().length)return `<div class="card"><div class="lbl">${t('Từ coi như đã biết','Words counted as known')}</div>
  <div class="note" style="font-size:15px;margin:6px 0 0">${t(assumedIds().length+' từ được bỏ qua vì mức bạn chọn. Kiểm tra nhanh 10 từ để chắc là bạn thật sự biết, từ nào sai sẽ quay lại bài học.',assumedIds().length+' words were skipped because of your level. Quickly check 10 to be sure you really know them; wrong ones come back into lessons.')}</div>
  <button class="btn p" data-a="spot" style="width:100%;margin-top:12px">${t('Kiểm tra lại 10 từ','Re-check 10 words')}</button></div>`;
  return `<div class="card"><b>${t('Bạn đã học hết các gói hiện có.','You have learned every available pack.')}</b><div class="note">${t('Bản tạm mới có 137 từ.','This draft only has 137 words.')}</div></div>`;
}
function homeBody(){
  const li=learnedIds(),due=dueCount(),np=nextPack(),tot=DATA.words.length;
  const counts={};DATA.words.forEach(w=>{const s=st(w.id);counts[s]=(counts[s]||0)+1});
  const stc={};li.forEach(i=>{const s=status(i);stc[s]=(stc[s]||0)+1});
  const und=(stc.familiar||0)+(stc.mastered||0),mas=stc.mastered||0;
  const row=(lab,n,c)=>`<div class="row" style="margin-top:8px"><span style="width:118px;font-size:14px">${lab}</span><div class="bar sp"><div style="width:${n/tot*100}%;background:${c}"></div></div><b class="note" style="width:62px;text-align:right">${n}/${tot}</b></div>`;
  const lmn={vi:['Hỗ trợ tiếng Việt','Vietnamese support'],bal:['Cân bằng','Balanced'],en:['Hoàn toàn tiếng Anh','English immersion']};
  return `
  <div class="top"><div class="ser sp" style="font-size:26px;font-weight:700">${t('Hôm nay','Today')}</div><span class="pill">${t('bản tạm','draft')}</span></div>
  ${ring()}
  ${learnCard(np)}
  <div class="two" style="margin-top:12px">
    <div class="card"><div class="lbl">${t('Luyện','Practice')}</div><div class="ser big2">${li.length?'7':'–'}</div><div class="note">${t('dạng bài, không áp lực giờ','activities, no time pressure')}</div><button class="btn g" data-a="tab" data-v="practice" style="padding-left:0">${t('Mở luyện','Open')} →</button></div>
    <div class="card"><div class="lbl">${t('Ôn tập','Review')}</div><div class="ser big2">${due}</div><div class="note">${t('thẻ đến hạn','cards due')}</div><button class="btn g" data-a="tab" data-v="review" style="padding-left:0">${t('Mở ôn tập','Open')} →</button></div>
  </div>
  <div class="card" style="margin-top:12px"><div class="ser" style="font-size:19px;font-weight:700">${t('Tiến độ của bạn','Your progress')}</div>
  ${row(t('Đã gặp','Encountered'),li.length,'var(--blue)')}${row(t('Đã hiểu','Understood'),und,'var(--blue)')}${row(t('Đã thuộc','Mastered'),mas,'var(--blue)')}
  <p class="note" style="margin:10px 0 0">${t('Đang học '+(stc.learning||0)+' · Cần ôn '+(stc.review||0)+'. "Hiểu" là quen hoặc thuộc, "thuộc" cần nhiều lần nhớ đúng qua nhiều ngày.','Learning '+(stc.learning||0)+' · Needs review '+(stc.review||0)+'. "Understood" means familiar or mastered; "mastered" needs correct recall over many days.')}</p></div>
  ${placementChip()}
  <div class="card" style="margin-top:12px"><div class="row"><div class="ser sp" style="font-size:19px;font-weight:700">${t('Bản đồ từ vựng','Vocabulary map')}</div><div class="note">${li.length}/${tot} ${t('từ','words')}</div></div>
  <div class="map">${DATA.packs.flatMap(p=>p.words).map(i=>`<i title="${esc(W[i].word)}" style="background:${COL[st(i)]}"></i>`).join('')}</div>
  <div class="leg">${['instant','ok','slow','learning','assumed','new'].map(k=>`<span><b style="background:${COL[k]}"></b>${nm(k)} ${counts[k]||0}</span>`).join('')}</div>
  <p class="note" style="margin:8px 0 0">${t('Màu theo tốc độ trả lời của bạn, không chỉ đúng hay sai. Lô thử mới có 137 trong 3000 từ.','Colour shows how fast you answer, not just right or wrong. This trial batch has only 137 of 3000 words.')}</p></div>
  <div class="card" style="margin-top:12px"><div class="lbl">${t('Ngôn ngữ học','Study language')}</div>
  <div class="seg" role="group">${['vi','bal','en'].map(k=>`<button data-a="lm" data-v="${k}" aria-pressed="${S.lm===k}" class="${S.lm===k?'on':''}">${lmn[k][EN()?1:0]}</button>`).join('')}</div>
  <p class="note" style="margin:6px 0 10px">${S.lm==='vi'?t('Nghĩa tiếng Việt, bản dịch luôn hiện.','Vietnamese meanings and translations always shown.'):S.lm==='bal'?t('Định nghĩa tiếng Anh trước, tiếng Việt hiện cùng ở phần học. Khi luyện, gợi ý tiếng Việt chỉ hiện khi bạn bấm.','English definitions first; Vietnamese shown alongside while learning. In practice, Vietnamese hints appear only on request.'):t('Toàn bộ bằng tiếng Anh, không có tiếng Việt.','Everything in English, no Vietnamese.')} ${t('Đổi chế độ không làm mất tiến độ.','Changing this never resets progress.')}</p>
  <div class="row"><span class="sp">${t('Mục tiêu mỗi ngày','Daily goal')}</span><select class="selx" data-k="goal" aria-label="${t('Mục tiêu mỗi ngày','Daily goal')}">${[10,20,30,50].map(n=>`<option value="${n}" ${GOAL===n?'selected':''}>${n}</option>`).join('')}</select></div>
  <div class="row" style="margin-top:6px"><span class="sp">${t('Hình emoji cho từ','Emoji pictures')}</span><button class="btn g" data-a="emo">${S.noEmoji?t('Đang tắt','Off'):t('Đang bật','On')}</button></div>
  <div class="row" style="margin-top:6px"><span class="sp">${t('Tự phát âm khi luyện nghe','Auto-play pronunciation in listening')}</span><button class="btn g" data-a="audio">${S.audio===true?t('Đang bật','On'):S.audio===false?t('Đang tắt','Off'):t('Chưa chọn','Not set')}</button></div>
  <div class="row" style="margin-top:6px"><span class="sp note">${t('Thử lịch ôn: tua thời gian để thấy thẻ đến hạn.','Test the schedule: skip ahead to make cards due.')}</span><button class="btn g" data-a="shift" data-v="1">${t("+1 ngày","+1 day")}</button><button class="btn g" data-a="shift" data-v="7">${t("+7 ngày","+7 days")}</button></div>
  <div class="row" style="margin-top:6px"><span class="sp note">${t('Chưa có: âm thanh thu sẵn, phiên âm, dữ liệu tần suất thật. Lịch ôn là bản kiểu FSRS tự viết.','Not yet: recorded audio, pronunciation symbols, real frequency data. The review schedule is a home-made FSRS-style version.')}<br>${t('Phiên bản: ','Version: ')}${VER}</span><button class="btn g" data-a="reset">${t('Xoá tiến độ','Reset progress')}</button></div></div>`;
}
function learnBody(){
  const modes=[['level',t('Theo cấp độ','By level')],['freq',t('Theo tần suất','By frequency')],['priority',t('Theo ưu tiên','By priority')],['progress',t('Theo tiến độ','By progress')]];
  const desc={level:t('Đi lần lượt A1 → A2 → B1 → B2.','Go through A1 → A2 → B1 → B2 in order.'),freq:t('Chưa có dữ liệu tần suất thật nên tạm xếp theo đợt (ước lượng của tôi, không hiển thị như dữ liệu thật).','No real frequency data yet, so packs follow my estimated order (not shown as real data).'),priority:t('Gói có từ yếu trước, rồi gói có từ mới, theo thứ tự đợt.','Packs with weak words first, then packs with new words.'),progress:t('Gói có nhiều từ cần ôn hoặc đang học nhất lên đầu.','Packs with the most weak or still-learning words come first.')};
  const ps=packList(),ws=DATA.words.filter(matches),f=S.f;
  const opt=(v,lab,cur,dis)=>`<option value="${v}" ${cur===v?'selected':''} ${dis?'disabled':''}>${lab}</option>`;
  const sel=(k,lab,opts)=>`<label class="sel"><span class="note">${lab}</span><select data-k="${k}">${opts}</select></label>`;
  const nShow=Math.min(ws.length,S.wl||60);
  return `
  <div class="top"><div class="ser sp" style="font-size:26px;font-weight:700">${t('Học từ mới','Learn')}</div></div>
  <div class="seg wrap" role="group">${modes.map(m=>`<button data-a="study" data-v="${m[0]}" aria-pressed="${S.study===m[0]}" class="${S.study===m[0]?'on':''}">${m[1]}</button>`).join('')}</div>
  <p class="note" style="margin:6px 0 10px">${desc[S.study]}</p>
  <div class="filters">
    ${sel('lv',t('Cấp CEFR','CEFR level'),opt('all',t('Tất cả','All'),f.lv)+['A1','A2','B1','B2'].map(x=>opt(x,x,f.lv)).join(''))}
    ${sel('fr',t('Tần suất','Frequency'),opt('all',t('Tất cả','All'),f.fr)+['vc','c','lc'].map(x=>opt(x,frn(x)+' ('+t('chưa có dữ liệu','no data')+')',f.fr,true)).join('')+opt('unknown',frn('unknown'),f.fr))}
    ${sel('st',t('Trạng thái','Status'),opt('all',t('Tất cả','All'),f.st)+Object.keys(STN).map(x=>opt(x,stn(x),f.st)).join(''))}
  </div>
  <div class="card" style="margin-top:12px;padding:6px 16px"><div class="lbl" style="padding:10px 0 4px">${t('Các gói','Packs')} (${ps.length})</div>
  ${ps.length?ps.map(p=>`<button class="pk" data-a="learn" data-v="${p.id}" style="--h:${p.theme.h}"><span class="chip">${S.noEmoji?'':p.theme.e}</span><span class="sp"><b class="ser" style="font-size:16px">${esc(pt(p))}</b><br><span class="note">${t('Đợt '+p.dot+' · '+p.words.length+' từ','Set '+p.dot+' · '+p.words.length+' words')}</span></span><span class="dots">${p.words.map(i=>`<i style="background:${COL[st(i)]}"></i>`).join('')}</span></button>`).join(''):`<p class="note">${t('Không có gói nào khớp bộ lọc.','No pack matches the filters.')}</p>`}</div>
  <div class="card" style="margin-top:12px;padding:6px 16px"><div class="lbl" style="padding:10px 0 4px">${t('Tất cả từ','All words')} (${ws.length})</div>
  ${ws.slice(0,nShow).map(w=>`<button class="wrow" data-a="word" data-v="${w.id}"><b class="ser">${esc(w.word)}</b><span class="note">${esc(w.pos)} · ${esc(w.level)}</span><span class="sp"></span><span class="chp st-${status(w.id)}">${stn(status(w.id))}</span></button>`).join('')||`<p class="note">${t('Không có từ nào khớp.','No word matches.')}</p>`}
  ${ws.length>nShow?`<button class="btn g" data-a="wmore" style="width:100%">${t('Hiện thêm','Show more')}</button>`:''}</div>`;
}
function practiceBody(){
  const n=learnedIds().length,rec=recommend(),first=ACT_OF[rec.k][0];
  const lock=n<1;
  return `
  <div class="top"><div class="ser sp" style="font-size:26px;font-weight:700">${t('Luyện tập','Practice')}</div></div>
  ${lock?`<div class="card"><b>${t('Học một gói trước đã.','Learn a pack first.')}</b><div class="note">${t('Luyện tập dùng các từ bạn đã gặp.','Practice uses words you have met.')}</div><button class="btn p" data-a="tab" data-v="learn" style="width:100%;margin-top:10px">${t('Đến phần Học','Go to Learn')}</button></div>`:`
  <div class="card thc" style="--h:150"><div class="lbl">${t('Gợi ý cho bạn','Suggested for you')}</div>
  <div class="ser" style="font-size:20px;font-weight:700;margin:4px 0">${actn(first)}</div><div class="note" style="font-size:14px">${rec.why}</div>
  <button class="btn p thb" data-a="pstart" data-k="practice" data-v="${first}" style="width:100%;margin-top:10px">${t('Bắt đầu','Start')}</button></div>
  <div class="card" style="margin-top:12px;padding:6px 16px"><div class="lbl" style="padding:10px 0 4px">${t('Các dạng bài','Activities')}</div>
  <button class="pk" data-a="pstart" data-k="practice" data-v="mix"><span class="sp"><b>${t('Trộn nhiều dạng','Mixed')}</b><br><span class="note">${t('Dạng bài chọn theo kỹ năng còn yếu','Chosen by your weaker skills')}</span></span><span aria-hidden="true">›</span></button>
  ${Object.keys(ACTS).map(a=>`<button class="pk" data-a="pstart" data-k="practice" data-v="${a}"><span class="sp"><b>${actn(a)}</b> <span class="chp">${skn(ACTS[a].sk)}</span><br><span class="note">${ACTS[a].d[EN()?1:0]}${a==='lis'&&S.audio===false?' · '+t('đang tắt âm thanh','audio is off'):''}</span></span><span aria-hidden="true">›</span></button>`).join('')}</div>`}
  <div class="card" style="margin-top:12px"><div class="lbl">${t('Nhịp: luyện phản xạ có giờ','Reflex: timed practice')}</div>
  <p class="note" style="margin:6px 0 0">${t('Đúng và nhanh. Thời gian chỉ là bằng chứng về độ quen, không bị phạt.','Right and fast. Time is only evidence of fluency, never a penalty.')}</p>
  <div class="times">${[1,3,5].map(m=>`<button class="btn" data-a="nhip" data-v="${m}" ${n>=4?'':'disabled'}>${m}<small>${t('phút','min')}</small></button>`).join('')}</div>
  ${n<4?`<p class="note">${t('Học ít nhất 4 từ để mở Nhịp.','Learn at least 4 words to unlock Reflex.')}</p>`:''}</div>`;
}
function reviewBody(){
  const li=learnedIds(),due=li.filter(i=>isDue(i)||status(i)==='review');
  const weak=li.filter(i=>status(i)==='review').slice(0,6);
  return `
  <div class="top"><div class="ser sp" style="font-size:26px;font-weight:700">${t('Ôn tập','Review')}</div></div>
  <div class="big"><div class="ser" style="font-size:32px;font-weight:700">${due.length}</div><div style="font-size:15px">${due.length?t('thẻ cần ôn hôm nay','cards to review'):t('Không có thẻ nào cần ôn.','Nothing to review right now.')} ${due.length?'':nextDueText()}</div>
  <button class="btn w" data-a="pstart" data-k="review" data-v="mix" ${due.length?'':'disabled'} style="width:100%;margin-top:12px">${t('Bắt đầu ôn','Start review')}</button></div>
  <p class="note" style="margin:8px 0 0">${t('Ôn tập dùng tiếng Anh trước. Gợi ý tiếng Việt hiện khi bạn bấm. Một lần đúng chưa đủ để coi là thuộc.','Review is English-first. Vietnamese hints appear when you ask. One correct answer is never enough to count as mastered.')}</p>
  <div class="card" style="margin-top:12px"><div class="lbl">${t('Ưu tiên ôn','Review priority')}</div>
  ${weak.length?weak.map(i=>`<button class="wrow" data-a="word" data-v="${i}"><b class="ser">${esc(W[i].word)}</b><span class="note">${esc(short(W[i]))}</span></button>`).join(''):`<p class="note" style="margin:6px 0 0">${t('Chưa có từ nào bị trả lời sai gần đây.','No recently missed words.')}</p>`}</div>
  <div class="card" style="margin-top:12px"><div class="lbl">${t('Độ chính xác theo kỹ năng','Accuracy by skill')}</div>
  ${SK.map(k=>{const x=skillStats(k);return `<div class="row" style="margin-top:8px"><span style="width:118px;font-size:14px">${skn(k)}</span><div class="bar sp"><div style="width:${x.acc==null?0:x.acc*100}%"></div></div><b class="note" style="width:62px;text-align:right">${x.a?x.c+'/'+x.a:'–'}</b></div>`}).join('')}</div>`;
}

/* ---------- learn a pack ---------- */
let L=null;
function learn(pid){
  const p=DATA.packs.find(x=>x.id===pid);
  L={p,i:0,got:[]};learnStep();
}
function learnStep(){
  const id=L.p.words[L.i],w=W[id];theme(L.p);
  const others=shuffle(w.distractors.map(d=>byText[d]).filter(Boolean).map(short));
  const right=short(w);
  const opts=shuffle([right,...others.filter(o=>o!==right).slice(0,2)]);
  app.innerHTML=`
  <div class="top"><button class="x" data-a="home">×</button><div class="bar sp"><div style="width:${L.i/L.p.words.length*100}%"></div></div><b class="note">${L.i+1} / ${L.p.words.length}</b></div>
  <span class="badge th">${esc(pt(L.p))}</span>
  <p class="note" style="font-size:15px;margin:10px 0 0">Đoán nghĩa trước. Sai cũng không sao, đoán trước giúp nhớ lâu hơn.</p>
  <div class="card q thc" style="margin-top:14px"><div class="emo hid" aria-hidden="true">${S.noEmoji?'':L.p.theme.e}</div><div class="w">${esc(w.word)}</div>
  <div style="margin-top:10px"><button class="snd" data-a="say" data-v="${esc(w.word)}" aria-label="Nghe">${ICON.snd}</button></div>
  <div class="ser" style="font-size:20px;margin-top:10px;color:var(--ink2)">${esc(w.phrase.en)}</div></div>
  <div class="opts">${opts.map(o=>`<button class="opt" data-a="guess" data-v="${esc(o)}" data-r="${esc(right)}">${esc(o)}</button>`).join('')}
  <button class="opt dash" data-a="guess" data-v="" data-r="${esc(right)}">Chưa biết, cho tôi xem</button></div>`;
  if(S.audio===true)speak(w.word);
}
function learnReveal(ok){
  const id=L.p.words[L.i],w=W[id];theme(L.p);
  L.got.push(ok);
  const last=L.i===L.p.words.length-1;
  app.innerHTML=`
  <div class="top"><button class="x" data-a="home">×</button><div class="bar sp"><div style="width:${(L.i+1)/L.p.words.length*100}%"></div></div><b class="note">${L.i+1} / ${L.p.words.length}</b></div>
  <div class="card rev thc"><div class="emo pop">${ico(w)}</div><span class="badge ${ok?'ok':'no'}">${ok?'Bạn đoán đúng':'Cùng xem nhé'}</span>
  ${wordBody(w)}</div>
  <div class="row" style="margin-top:14px"><button class="btn g" data-a="known">Tôi đã biết từ này</button><span class="sp"></span><button class="btn p thb" data-a="lnext">${last?'Xong gói':'Tiếp tục'}</button></div>`;
}
function learnDone(){
  const now=Date.now();theme(L.p);bump(L.p.words.length);
  L.p.words.forEach((id,k)=>{if(!S.learned[id])S.learned[id]=Sched.init({ms:L.got[k]?[3500]:[],streak:0,wrong:0,seen:1},now)});
  save();
  app.innerHTML=`<div style="padding-top:30px;text-align:center"><div class="ser" style="font-size:30px;font-weight:700">${t('Xong gói','Pack done:')} "${esc(pt(L.p))}"</div>
  <p class="note" style="font-size:15px">${t('Bạn đã gặp '+L.p.words.length+' từ mới. Giờ luyện phản xạ ngay để từ nào cũng nhanh lên.','You met '+L.p.words.length+' new words. Practise reflexes now so every word gets faster.')}</p>
  <button class="btn p" data-a="nhip" data-v="1" style="width:100%;margin-top:14px" ${learnedIds().length>=4?'':'disabled'}>Luyện nhịp 1 phút</button>
  <button class="btn g" data-a="home" style="width:100%;margin-top:6px">Về trang chính</button></div>`;
}

/* ---------- Nhip (reflex) ---------- */
let N=null,TM=null,TI=null;
function stopN(){clearTimeout(TM);clearInterval(TI);N=null;fx(null)}
function askAudio(next){
  const m=document.createElement('div');m.className='modal';
  m.innerHTML=tx(`<div class="sheet"><div class="ser" style="font-size:22px;font-weight:700">Cho app tự phát âm?</div>
  <p class="note" style="font-size:15px">Bài luyện nghe sẽ tự đọc từ. Nếu bạn đang ở nơi công cộng thì chọn không, app sẽ bỏ qua loại câu này.</p>
  <div class="row" style="gap:10px"><button class="btn p sp" data-y="1">Có, tự đọc</button><button class="btn sp" style="background:var(--chipbg)" data-y="0">Không</button></div></div>`);
  document.body.appendChild(m);
  m.addEventListener('click',e=>{const b=e.target.closest('[data-y]');if(!b)return;S.audio=b.dataset.y==='1';save();m.remove();next()});
}
function nhip(mins){
  if(S.audio===null&&synth){askAudio(()=>nhip(mins));return}
  const ids=learnedIds();
  ids.forEach(i=>Sched.init(S.learned[i],Date.now()));
  if(nhipOnly){const only=nhipOnly;nhipOnly=null;
    N={streak:0,end:Date.now()+mins*60000,mins,ids:only,pending:[],recent:[],n:0,ok:0,ms:[],before:Object.fromEntries(only.map(i=>[i,st(i)])),cur:null};
    return nhipNext();}
  // chọn từ: ưu tiên thẻ đến hạn, thiếu thì bù bằng từ yếu nhất
  const due=ids.filter(isDue);
  const order={learning:0,slow:1,ok:2,instant:3};
  const rest=ids.filter(i=>!isDue(i)).sort((a,b)=>order[st(a)]-order[st(b)]);
  const need=Math.max(0,Math.min(ids.length,Math.max(6,mins*4))-due.length);
  const pick=[...due,...rest.slice(0,need)];
  N={streak:0,end:Date.now()+mins*60000,mins,ids:pick,pending:[],recent:[],n:0,ok:0,ms:[],before:Object.fromEntries(pick.map(i=>[i,st(i)])),cur:null};
  nhipNext();
}
function pickWord(){
  const wt={learning:4,slow:3,ok:2,instant:1};
  const pool=N.ids.filter(i=>!N.recent.includes(i)||N.ids.length<=3);
  const tot=pool.reduce((a,i)=>a+wt[st(i)],0);let r=Math.random()*tot;
  for(const i of pool){r-=wt[st(i)];if(r<=0)return i}
  return pool[0];
}
function buildQ(id){
  const w=W[id],s=st(id);
  let types=s==='learning'||s==='slow'?['e2v','v2e']:['gap','v2e','e2v'];
  if(S.audio===true&&synth)types=types.concat(s==='ok'||s==='instant'?['listen','listen']:['listen']);
  let t=types[Math.random()*types.length|0];
  const d=w.distractors.map(x=>byText[x]).filter(Boolean);
  const vi=short;
  let q={id,t};
  if(t==='gap'){
    const re=new RegExp('\\b'+w.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es)?\\b','i');
    if(!re.test(w.phrase.en))q.t=t='e2v';else{q.prompt=`<div class="ser" style="font-size:30px;font-weight:700;line-height:1.25">${esc(w.phrase.en.replace(re,'_____'))}</div>${S.lm==='vi'?`<div class="s">${esc(w.phrase.vi)}</div>`:''}`;q.right=w.word;q.opts=shuffle([w.word,...d.map(x=>x.word)].slice(0,4));}
  }
  if(t==='e2v'||t==='listen'){
    q.right=vi(w);const o=[...new Set([q.right,...d.map(vi)])].slice(0,4);q.opts=shuffle(o);
    q.prompt=t==='e2v'?`<div class="w">${esc(w.word)}</div>`:`<button class="snd" data-a="say" data-v="${esc(w.word)}" style="width:84px;height:84px">${ICON.snd.replace(/26/g,'38')}</button><div class="s">Nghe và chọn nghĩa</div>`;
  }
  if(t==='v2e'){q.right=w.word;q.opts=shuffle([w.word,...d.map(x=>x.word)].slice(0,4));q.prompt=`<div class="v${PR()?' d':''}">${esc(vi(w))}</div><div class="s">Chọn từ tiếng Anh</div>`}
  return q;
}
function nhipShell(){
  const left=Math.max(0,N.end-Date.now());
  app.innerHTML=`
  <div class="top"><button class="x" data-a="nhipquit">×</button><div class="bar sp"><div id="tleft" class="tb"></div></div><b class="stk" id="stk"></b><b class="note tn" id="tnum">${Math.ceil(left/1000)}s</b></div>
  <div class="bar dl"><div id="dlbar" class="tb"></div></div>
  <div id="qwrap"></div>`;
  const tl=$('#tleft');tl.style.transform='scaleX('+left/(N.mins*60000)+')';void tl.offsetWidth;
  tl.style.transition='transform '+left+'ms linear';tl.style.transform='scaleX(0)';
  clearInterval(TI);
  TI=setInterval(()=>{const e=$('#tnum');if(!e||!N){clearInterval(TI);return}e.textContent=Math.max(0,Math.ceil((N.end-Date.now())/1000))+'s'},500);
}
function nhipNext(){
  if(!N)return;
  if(Date.now()>=N.end)return nhipEnd();
  if(!$('#qwrap'))nhipShell();
  let id;const due=N.pending.findIndex(p=>p.after<=N.n);
  if(due>=0)id=N.pending.splice(due,1)[0].id;else id=pickWord();
  N.recent=[id,...N.recent].slice(0,2);
  const q=buildQ(id);N.cur=q;
  const p=S.learned[id];const hist=p?p.ms.filter(x=>isFinite(x)&&x>0):[];let base=hist.length?Math.min(7000,Math.max(2500,med(hist.slice(-5))*1.6)):7000;if(!isFinite(base))base=7000;q.dl=base;
  fx(null);
  const qw=$('#qwrap');
  const b=$('#dlbar');b.style.transition='none';b.style.transform='scaleX(1)';
  qw.innerHTML=tx(`<div class="q">${q.prompt}</div>
  <div class="opts">${q.opts.map(o=>`<button class="opt" data-a="ans" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>
  ${PR()?`<button class="btn g" data-a="nhint" style="width:100%;margin-top:4px">${t('Gợi ý tiếng Việt','Vietnamese hint')}</button>`:''}<div class="hintbox" id="nh" hidden></div>
  <div class="fb" id="fb"></div>`);
  qw.classList.remove('in');void qw.offsetWidth;qw.classList.add('in');
  const start=()=>{if(!N||N.cur!==q||q.locked)return;q.t0=performance.now();const b=$('#dlbar');if(!b)return;b.style.transition='none';b.style.transform='scaleX(1)';void b.offsetWidth;b.style.transition='transform '+q.dl+'ms linear';b.style.transform='scaleX(0)';clearTimeout(TM);TM=setTimeout(()=>answer(null),q.dl)};
  q.locked=false;
  if(q.t==='listen'){speak(W[id].word,start)}else start();
}
function answer(choice){
  const q=N&&N.cur;if(!q||q.locked)return;q.locked=true;clearTimeout(TM);
  const t0=typeof q.t0==='number'?q.t0:performance.now()-1500;const t=Math.max(100,Math.round(performance.now()-t0));const ok=choice===q.right;
  const p=S.learned[q.id];
  N.n++;if(ok){N.ok++;N.ms.push(t)}
  if(ok){p.ms.push(t);p.streak++;}else{p.ms.push(Math.round(q.dl*1.5));p.streak=0;p.wrong++;N.pending.push({id:q.id,after:N.n+3})}
  if(p.ms.length>8)p.ms.shift();
  record(q.id,SKILL[q.t],ok,{ms:t,hint:q.hint});
  const bb=$('#dlbar');if(bb){const m=getComputedStyle(bb).transform;bb.style.transition='none';bb.style.transform=m}
  document.querySelectorAll('.opt').forEach(b=>{if(b.dataset.v===q.right)b.classList.add('ok');else if(b.dataset.v===choice)b.classList.add('no');b.disabled=true});
  const w=W[q.id],fb=$('#fb');
  N.streak=ok?N.streak+1:0;
  const sk=$('#stk');if(sk){sk.textContent=N.streak>=3?'🔥 '+N.streak:'';if(N.streak>=3){sk.classList.remove('bump');void sk.offsetWidth;sk.classList.add('bump')}}
  fx(ok?'fx-ok':'fx-no');
  try{navigator.vibrate&&navigator.vibrate(ok?12:[35,40,35])}catch(e){}
  if(ok)fb.innerHTML=`<div class="ms" style="color:var(--grn)">${(t/1000).toFixed(1)}s</div><b style="color:var(--grn)">${t<2000?T9('Nhanh!','Fast!'):T9('Đúng','Correct')}</b>`;
  else fb.innerHTML=`<b style="color:var(--red)">${choice===null?T9('Chậm quá giờ','Too slow'):T9('Chưa đúng','Not quite')}</b><br><span class="ser" style="font-size:18px;color:var(--ink)">${ico(w)} ${esc(w.word)} = ${esc(gloss(w))}</span>`;
  setTimeout(nhipNext,ok?550:1700);
}
const T9=(vi,en)=>EN()?en:vi;
function nhipEnd(){
  clearTimeout(TM);clearInterval(TI);fx(null);const up=N.ids.filter(i=>{const o=['new','learning','slow','ok','instant'];return o.indexOf(st(i))>o.indexOf(N.before[i])}).length;
  const avg=N.ms.length?Math.round(med(N.ms)/100)/10:0;
  app.innerHTML=`<div style="padding-top:24px;text-align:center"><div class="lbl">Hết giờ</div>
  <div class="ser" style="font-size:34px;font-weight:700;margin:8px 0">${N.ok} / ${N.n} ${t('đúng','correct')}</div>
  <p style="font-size:16px;line-height:1.5">${N.n?`${t('Thời gian trả lời trung vị: ','Median answer time: ')}<b>${avg}s</b>.<br>`:''}${up?(EN()?`<b>${up}</b> ${up===1?'word':'words'} moved up a speed level.`:`<b>${up}</b> từ lên mức nhanh hơn.`):t('Chưa có từ nào lên mức mới, lần sau sẽ nhanh hơn.','No word moved up yet. It gets faster next time.')}</p>
  <button class="btn p" data-a="nhip" data-v="${N.mins}" style="width:100%;margin-top:14px">${t('Chơi lại '+N.mins+' phút','Play again, '+N.mins+' min')}</button>
  <button class="btn g" data-a="home" style="width:100%;margin-top:6px">Về trang chính</button></div>`;
  N=null;
}

/* ---------- Luyện tập / Ôn tập (không tính giờ) ---------- */
let P=null;
function wre(w){return new RegExp('\\b'+reLit(w.word)+'(s|es)?\\b','i')}
function dws(w){return w.distractors.map(x=>byText[x]).filter(Boolean)}
function actFor(id,act){
  if(act!=='mix')return act;
  const rec=recommend();
  let sk=Math.random()<.5?rec.k:SK.filter(k=>k!=='lis'||S.audio===true)[Math.random()*(S.audio===true?4:3)|0];
  const list=ACT_OF[sk];return list[Math.random()*list.length|0];
}
function buildP(id,act){
  const w=W[id],d=dws(w),re=wre(w);
  const ex=w.examples.find(e=>re.test(e.en));
  if(act==='build'){
    const e=w.examples.filter(e=>{const n=e.en.split(' ').length;return n>=4&&n<=9}).sort((a,b)=>a.en.length-b.en.length)[0];
    if(!e)act='gap';else{
      const tk=e.en.split(' ');
      return {id,act,sk:'use',kind:'build',sent:e.en,vi:e.vi,bank:shuffle(tk.map((x,i)=>({t:x,i}))),ans:[],n:tk.length,
        prompt:`<div class="s" style="font-size:16px">${t('Sắp xếp các từ thành câu có từ','Arrange the words into a sentence with')} <b>${esc(w.word)}</b></div>`};
    }
  }
  if((act==='gap'||act==='ctx')&&!ex)act='mean';
  if(act==='lis'&&S.audio!==true)act='mean';
  const q={id,act,sk:ACTS[act].sk,kind:'choice'};
  const ch=(right,items)=>{q.right=right;q.opts=shuffle([...new Set([right,...items])].slice(0,4))};
  if(act==='mean'){ch(short(w),d.map(short));q.prompt=`<div class="w">${esc(w.word)}</div><div style="margin-top:8px"><button class="snd" data-a="say" data-v="${esc(w.word)}" aria-label="${t('Nghe','Listen')}">${ICON.snd}</button></div>`}
  else if(act==='lis'){ch(short(w),d.map(short));q.prompt=`<button class="snd" data-a="say" data-v="${esc(w.word)}" style="width:84px;height:84px" aria-label="${t('Nghe','Listen')}">${ICON.snd.replace(/26/g,'38')}</button><div class="s">${t('Nghe và chọn nghĩa','Listen and choose the meaning')}</div>`}
  else if(act==='rec'){ch(w.word,d.map(x=>x.word));q.prompt=`<div class="v d">${esc(short(w))}</div><div class="s">${t('Từ nào khớp nghĩa này?','Which word matches this meaning?')}</div>`}
  else if(act==='ctx'){ch(short(w),d.map(short));q.prompt=`<div class="sent">${esc(ex.en).replace(re,m=>'<b class="hl">'+m+'</b>')}</div><div class="s">${t('Từ in đậm có nghĩa là gì?','What does the bold word mean?')}</div>`}
  else if(act==='gap'){ch(w.word,d.map(x=>x.word));q.prompt=`<div class="sent">${esc(ex.en).replace(re,(m,s)=>'_____'+(s||''))}</div><div class="s">${t('Điền từ còn thiếu','Fill in the missing word')}</div>`}
  else if(act==='recall'){q.kind='recall';q.prompt=`<div class="v d">${esc(short(w))}</div><div class="s">${t('Tự nhớ từ tiếng Anh, rồi bấm xem đáp án.','Think of the English word, then check.')}</div>`}
  return q;
}
function pStart(kind,act){
  if(act==='lis'&&S.audio!==true){
    if(S.audio===null&&synth){askAudio(()=>pStart(kind,act));return}
    toast(t('Bài nghe cần bật âm thanh.','Listening needs audio turned on.'));return;
  }
  const ids=learnedIds();ids.forEach(i=>Sched.init(S.learned[i],Date.now()));
  const pool=kind==='review'?ids.filter(i=>isDue(i)||status(i)==='review'):ids;
  if(!pool.length){toast(t('Chưa có từ nào để luyện.','No words to practise yet.'));return}
  const skill=act==='mix'?null:ACTS[act].sk;
  const score=i=>{const p=S.learned[i];if(kind==='review')return (status(i)==='review'?-2:0)+(p.due||0)/1e13;const x=skill&&p.sk&&p.sk[skill];return (x&&x.a?x.c/x.a:0)+Math.random()*.4};
  const sorted=[...pool].sort((a,b)=>score(a)-score(b));
  let take=sorted.slice(0,kind==='review'?15:10);
  if(kind==='practice')while(take.length<8)take=take.concat(shuffle(pool)).slice(0,8);
  P={kind,act,ids:take,acts:take.map(i=>actFor(i,act)),i:0,n:0,ok:0,miss:[],bySk:{},cur:null};
  pRender();
}
function bRender(){
  const q=P.cur;
  $('#slots').innerHTML=q.ans.length?q.ans.map(x=>`<button class="tok" data-a="atok" data-v="${x.i}">${esc(x.t)}</button>`).join(''):`<span class="note">${t('Chạm các từ bên dưới theo thứ tự','Tap the words below in order')}</span>`;
  $('#bank').innerHTML=q.bank.filter(x=>!q.ans.some(a=>a.i===x.i)).map(x=>`<button class="tok" data-a="btok" data-v="${x.i}">${esc(x.t)}</button>`).join('');
  $('#bchk').disabled=q.ans.length!==q.n;
}
function pRender(){
  const q=P.cur=buildP(P.ids[P.i],P.acts[P.i]);
  const w=W[q.id];
  const body=q.kind==='choice'?`<div class="opts">${q.opts.map(o=>`<button class="opt" data-a="pans" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`
   :q.kind==='build'?`<div class="slots" id="slots" aria-live="polite"></div><div class="bank" id="bank"></div><button class="btn p" data-a="bcheck" id="bchk" disabled style="width:100%;margin-top:12px">${t('Kiểm tra','Check')}</button>`
   :`<div id="rans"><button class="btn p" data-a="rshow" style="width:100%">${t('Xem đáp án','Show answer')}</button></div>`;
  app.innerHTML=`
  <div class="top"><button class="x" data-a="pquit" aria-label="${t('Đóng','Close')}">×</button><div class="bar sp"><div style="width:${P.i/P.ids.length*100}%"></div></div><b class="note">${P.i+1} / ${P.ids.length}</b></div>
  <div class="note" style="text-align:center">${actn(q.act)} · ${skn(q.sk)}</div>
  <div class="q" id="pq">${q.prompt}</div>
  ${body}
  ${PR()?`<button class="btn g" data-a="phint" id="hb" style="width:100%;margin-top:6px">${t('Gợi ý tiếng Việt','Vietnamese hint')}</button>`:''}
  <div class="hintbox" id="hw" hidden></div><div class="fb" id="fb"></div><div id="pnext"></div>`;
  if(q.kind==='build')bRender();
  if(S.audio===true&&(q.act==='lis'||q.act==='mean'))speak(w.word);
}
function pFinish(ok){
  const q=P.cur;if(q.done)return;q.done=true;
  record(q.id,q.sk,ok,{hint:q.hint});
  P.n++;if(ok)P.ok++;else P.miss.push(q.id);
  const b=P.bySk[q.sk]=P.bySk[q.sk]||{a:0,c:0};b.a++;if(ok)b.c++;
  const w=W[q.id],fb=$('#fb');
  const hb=$('#hb');if(hb)hb.hidden=true;
  if(ok)fb.innerHTML=`<b style="color:var(--grn)">✓ ${t('Đúng','Correct')}</b>`;
  else fb.innerHTML=`<b style="color:var(--red)">✗ ${t('Chưa đúng','Not quite')}</b><br><span class="ser" style="font-size:18px;color:var(--ink)">${ico(w)} ${esc(w.word)} = ${esc(gloss(w))}</span>${q.kind==='build'?`<br><span class="ser" style="font-size:17px">${esc(q.sent)}</span>`:''}`;
  if(ok&&!q.hint)setTimeout(()=>{if(P&&P.cur===q)pNext()},700);
  else $('#pnext').innerHTML=`<button class="btn p" data-a="pnext" style="width:100%;margin-top:12px">${t('Tiếp tục','Continue')}</button>`;
}
function pNext(){if(!P)return;P.i++;P.i>=P.ids.length?pEnd():pRender()}
function pEnd(){
  const rec=recommend();
  const back=P.kind==='review'?'review':'practice';
  const worst=[...new Set(P.miss)].slice(0,5);
  app.innerHTML=`<div style="padding-top:20px;text-align:center"><div class="lbl">${P.kind==='review'?t('Xong buổi ôn','Review done'):t('Xong buổi luyện','Practice done')}</div>
  <div class="ser" style="font-size:36px;font-weight:700;margin:8px 0">${P.ok} / ${P.n} ${t('đúng','correct')}</div></div>
  ${Object.keys(P.bySk).length?`<div class="card"><div class="lbl">${t('Theo kỹ năng','By skill')}</div>${Object.keys(P.bySk).map(k=>`<div class="row" style="margin-top:8px"><span style="width:118px;font-size:14px">${skn(k)}</span><div class="bar sp"><div style="width:${P.bySk[k].c/P.bySk[k].a*100}%"></div></div><b class="note" style="width:46px;text-align:right">${P.bySk[k].c}/${P.bySk[k].a}</b></div>`).join('')}</div>`:''}
  ${worst.length?`<div class="card" style="margin-top:12px"><div class="lbl">${t('Từ cần xem lại','Words to revisit')}</div>${worst.map(i=>`<button class="wrow" data-a="word" data-v="${i}"><b class="ser">${esc(W[i].word)}</b><span class="note">${esc(short(W[i]))}</span></button>`).join('')}</div>`:''}
  <p class="note" style="margin:12px 0 0">${t('Gợi ý tiếp theo: ','Next suggestion: ')}${rec.why}</p>
  <button class="btn p" data-a="pstart" data-k="${P.kind}" data-v="${P.act}" style="width:100%;margin-top:12px" ${P.kind==='review'&&!dueCount()&&!learnedIds().some(i=>status(i)==='review')?'disabled':''}>${t('Làm tiếp','Go again')}</button>
  <button class="btn g" data-a="tab" data-v="${back}" style="width:100%;margin-top:6px">${t('Xong','Done')}</button>`;
  P=null;
}

/* ---------- placement test ---------- */
let T=null;
function tstart(){T={n:0,total:25,r:2,used:new Set(),stat:BIN.map(()=>({a:0,r:0})),hist:[],cur:null};tnext()}
function tnext(){
  if(T.n>=T.total)return tdone();
  let pool=BANK.filter(q=>q.bin===T.r&&!T.used.has(q.w));
  if(!pool.length)pool=BANK.filter(q=>!T.used.has(q.w)&&Math.abs(q.bin-T.r)<=1);
  const q=pool[Math.random()*pool.length|0];T.used.add(q.w);
  const right=q.vi,opts=shuffle([right,...q.d]);T.cur={q,right,r:T.r};
  app.innerHTML=`
  <div class="top"><button class="x" data-a="home">×</button><div class="bar sp"><div style="width:${T.n/T.total*100}%"></div></div><b class="note">${T.n+1} / ${T.total}</b></div>
  <p class="note" style="font-size:15px;margin:0">Chọn nghĩa đúng. Không chắc thì bấm "Tôi không biết", đừng đoán bừa.</p>
  <div class="q"><div class="w">${esc(q.w)}</div><div style="margin-top:10px"><button class="snd" data-a="say" data-v="${esc(q.w)}" aria-label="Nghe">${ICON.snd}</button></div></div>
  <div class="opts">${opts.map(o=>`<button class="opt" data-a="tans" data-v="${esc(o)}">${esc(o)}</button>`).join('')}
  <button class="opt dash" data-a="tans" data-v="">Tôi không biết</button></div>`;
}
function tanswer(v){
  const c=T.cur;if(!c)return;const ok=v!==''&&v===c.right;
  T.stat[c.r].a++;if(ok)T.stat[c.r].r++;
  T.hist.push(c.r);T.n++;T.cur=null;
  T.r=Math.max(0,Math.min(7,T.r+(ok?1:-1)));
  tnext();
}
function testEstimate(){
  const last=T.hist.slice(-12);
  // điểm cân bằng của thang bậc: trung bình các bậc đã hỏi, cộng nửa bậc nếu câu cuối đúng/sai
  let est=last.reduce((a,b)=>a+b,0)/last.length;
  est=Math.max(0,Math.min(7.99,est));
  const idx=Math.floor(est),frac=est-idx;
  let known=0;for(let i=0;i<idx;i++)known+=BIN[i];known+=BIN[idx]*frac;
  return {est,idx,level:LV[idx],vocab:Math.round(known/50)*50};
}
function tdone(){
  const e=testEstimate();T.res=e;
  const rows=T.stat.map((s,i)=>({i,s})).filter(x=>x.s.a);
  app.innerHTML=`<div style="padding-top:16px;text-align:center"><div class="lbl">Kết quả</div>
  <div class="ser" style="font-size:40px;font-weight:700;margin:8px 0">Mức ${e.level}</div>
  <p style="font-size:16px;line-height:1.5;margin:0">Bạn quen khoảng <b>${e.vocab.toLocaleString('vi-VN')}</b> trong 3.000 từ.</p>
  <p class="note" style="margin:6px 0 0">Đây chỉ là ước lượng sau 25 câu, sai số có thể vài trăm từ. App sẽ tự sửa dần khi bạn học.</p></div>
  <div class="card" style="margin-top:16px"><div class="lbl">Bạn trả lời đúng theo từng bậc</div>
  ${rows.map(x=>`<div class="row" style="margin-top:8px"><span style="width:92px;font-size:14px">${LV[x.i]} ${x.i%2?'(khó hơn)':'(dễ hơn)'}</span><div class="bar sp"><div style="width:${x.s.r/x.s.a*100}%"></div></div><b class="note" style="width:36px;text-align:right">${x.s.r}/${x.s.a}</b></div>`).join('')}</div>
  <button class="btn p" data-a="tuse" style="width:100%;margin-top:14px">Bắt đầu học từ mức này</button>
  <button class="btn g" data-a="tstart" style="width:100%;margin-top:6px">Làm lại bài kiểm tra</button>`;
}
function applyLevel(level,vocab,self){
  S.placement={level,vocab:vocab||0,self:!!self};
  // từ A1 trong lô thử được coi như đã biết nếu mức từ A2 trở lên
  if(level!=='A1'){DATA.words.forEach(w=>{if(!S.learned[w.id])S.assumed[w.id]=true})}
  else{DATA.words.forEach(w=>{delete S.assumed[w.id]})}
  S.onb=true;save();
}
function spot(){
  const ids=shuffle(assumedIds()).slice(0,10);if(!ids.length)return;
  const now=Date.now();
  ids.forEach(id=>{delete S.assumed[id];S.learned[id]=Sched.init({ms:[],streak:0,wrong:0,seen:1},now)});
  save();nhipOnly=ids;nhip(1);
}
let nhipOnly=null;

/* ---------- events ---------- */
const keep=fn=>{const y=window.scrollY;fn();window.scrollTo(0,y)};
document.addEventListener('change',e=>{
  const sl=e.target.closest&&e.target.closest('select[data-k]');if(!sl)return;
  const k=sl.dataset.k;
  if(k==='goal'){GOAL=+sl.value;S.goal=GOAL;save();keep(()=>renderTab(S.tab));return}
  S.f[k]=sl.value;S.wl=60;save();keep(()=>renderTab('learn'));
});
document.addEventListener('click',e=>{
  if(e.target.classList&&e.target.classList.contains('wm')){e.target.remove();return}
  const b=e.target.closest('[data-a]');if(!b)return;
  const a=b.dataset.a,v=b.dataset.v;
  if(a==='home'){stopN();home()}
  else if(a==='tab')renderTab(v);
  else if(a==='lm')keep(()=>{S.lm=v;save();renderTab(S.tab)});
  else if(a==='emo')keep(()=>{S.noEmoji=!S.noEmoji;save();renderTab(S.tab)});
  else if(a==='study')keep(()=>{S.study=v;save();renderTab('learn')});
  else if(a==='wmore')keep(()=>{S.wl=(S.wl||60)+60;save();renderTab('learn')});
  else if(a==='word')openWord(v);
  else if(a==='mclose'){const m=document.querySelector('.wm');if(m)m.remove()}
  else if(a==='tr'){const w=b.nextElementSibling;if(w){w.hidden=!w.hidden;b.textContent=w.hidden?t('Hiện bản dịch','Show translation'):t('Ẩn bản dịch','Hide translation')}}
  else if(a==='pstart')pStart(b.dataset.k,v);
  else if(a==='pquit'){P=null;home()}
  else if(a==='pnext')pNext();
  else if(a==='pans'){const q=P&&P.cur;if(!q||q.done)return;const ok=v===q.right;document.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.v===q.right)x.classList.add('ok');else if(x===b)x.classList.add('no')});pFinish(ok)}
  else if(a==='phint'){const q=P&&P.cur;if(!q)return;q.hint=true;const h=$('#hw');h.textContent=q.kind==='build'?q.vi:W[q.id].sense.vi;h.hidden=false;b.hidden=true}
  else if(a==='nhint'){const q=N&&N.cur;if(!q||q.locked)return;q.hint=true;const h=$('#nh');h.textContent=W[q.id].sense.vi;h.hidden=false;b.hidden=true}
  else if(a==='btok'){const q=P&&P.cur;if(!q||q.done)return;const x=q.bank.find(y=>y.i===+v);if(x&&!q.ans.some(z=>z.i===x.i)){q.ans.push(x);bRender()}}
  else if(a==='atok'){const q=P&&P.cur;if(!q||q.done)return;q.ans=q.ans.filter(z=>z.i!==+v);bRender()}
  else if(a==='bcheck'){const q=P&&P.cur;if(!q||q.done)return;const ok=q.ans.map(x=>x.t).join(' ')===q.sent;document.querySelectorAll('.tok').forEach(x=>x.disabled=true);pFinish(ok)}
  else if(a==='rshow'){const q=P&&P.cur;if(!q)return;const w=W[q.id];$('#rans').innerHTML=`<div class="card thc" style="margin-top:6px;text-align:center"><div class="ser" style="font-size:34px;font-weight:700">${esc(w.word)}</div><div class="note" style="font-size:15px">${esc(gloss(w))}</div></div><div class="row" style="gap:10px;margin-top:10px"><button class="btn sp" style="background:var(--chipbg)" data-a="rres" data-v="0">${t('Chưa nhớ','Not yet')}</button><button class="btn p sp" data-a="rres" data-v="1">${t('Đã nhớ','I remembered')}</button></div>`;if(S.audio===true)speak(w.word)}
  else if(a==='rres'){const q=P&&P.cur;if(!q||q.done)return;document.querySelectorAll('#rans button').forEach(x=>x.disabled=true);pFinish(v==='1')}
  else if(a==='lvl'){
    if(v==='test'){tstart();return}
    if(v==='skip'){S.onb=true;save();home();return}
    applyLevel(v,0,true);toast(v==='A1'?t('Bắt đầu từ A1','Starting from A1'):t('Từ A1 trong lô thử được coi như đã biết','A1 words in the trial batch count as known'));home()}
  else if(a==='tstart')tstart();
  else if(a==='tans')tanswer(v);
  else if(a==='tuse'){applyLevel(T.res.level,T.res.vocab,false);toast(t('Đã lưu mức ','Level saved: ')+T.res.level);T=null;home()}
  else if(a==='spot')spot();
  else if(a==='learn')learn(v);
  else if(a==='say')speak(v);
  else if(a==='guess'){const ok=v!==''&&v===b.dataset.r;document.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.v===b.dataset.r)x.classList.add('ok');else if(x===b)x.classList.add('no')});setTimeout(()=>learnReveal(ok),ok?380:800)}
  else if(a==='known'){L.got[L.got.length-1]=true;L.i++;L.i<L.p.words.length?learnStep():learnDone()}
  else if(a==='lnext'){L.i++;L.i<L.p.words.length?learnStep():learnDone()}
  else if(a==='nhip')nhip(+v);
  else if(a==='ans')answer(v);
  else if(a==='nhipquit'){stopN();home()}
    else if(a==='shift'){shiftDays(+v);toast(t('Đã tua '+v+' ngày','Skipped ahead '+v+(v==='1'?' day':' days')));home()}
  else if(a==='audio')keep(()=>{S.audio=S.audio===true?false:true;save();renderTab(S.tab)})
  else if(a==='reset'){if(confirm(t('Xoá toàn bộ tiến độ của bản tạm?','Delete all progress in this draft?'))){S={onb:true,audio:null,learned:{},assumed:{},lm:S.lm,log:{},f:{lv:'all',st:'all',fr:'all'},study:S.study,goal:S.goal,noEmoji:S.noEmoji,tab:'home'};save();home()}}
});
window.__dbg={S:()=>S,home,learn,renderTab,status};

if('serviceWorker' in navigator&&/^https?:/.test(location.protocol)){
  const had=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg=>{
    const show=()=>{
      if(document.getElementById('upd'))return;
      const d=document.createElement('div');d.id='upd';d.className='upd';
      d.innerHTML='<span>Có bản mới</span><button>Cập nhật</button>';
      d.querySelector('button').onclick=()=>{if(reg.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'})};
      document.body.appendChild(d);
    };
    if(reg.waiting&&navigator.serviceWorker.controller)show();
    reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(nw)nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller)show()})});
  }).catch(()=>{});
  let reloaded=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded||!had)return;reloaded=true;location.reload()});
}
S.onb?home():onboarding();
})();
