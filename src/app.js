(function(){
'use strict';
const W={};DATA.words.forEach(w=>W[w.id]=w);
// One representative per visible headword for distractor lookup; IDs still identify each sense.
const byText={};DATA.words.forEach(w=>{if(!byText[w.word])byText[w.word]=w;});
const KEY='vocab_v2';
const VER='__APP_VERSION__';
let S=Store.state;
function save(){Store.save()}
const $=s=>document.querySelector(s);
const app=$('#app');
const navh=$('#navh');
const EN=()=>S.lm==='en';
const PR=()=>S.lm!=='vi';
const t=(vi,en)=>EN()?en:vi;
const pageTitle=(vi,en)=>EN()?en:vi;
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
'Bạn có thể bắt đầu từ mức phù hợp. Mức này chỉ gợi ý nơi bắt đầu, không đánh dấu từ nào là đã biết.':'Choose a suitable starting level. It only suggests where to begin; it does not mark any word as known.',
'Bắt đầu':'Start',
'Đề xuất':'Suggested',
'Trang chủ':'Home',
'Xếp mức bằng bài kiểm tra 2 phút':'Find your level with a 2-minute test (in Vietnamese)',
'Học gói đầu tiên':'Learn your first pack',
'Hôm nay xong rồi':'All done for today',
'Bạn có bao nhiêu thời gian?':'How much time do you have?',
'Bạn vẫn luyện thêm được.':'You can still practise more.',
'Học ít nhất 4 từ để mở luyện phản xạ.':'Learn at least 4 words to unlock reflex practice.',
'<small>phút</small>':'<small>min</small>',
'Gói tiếp theo':'Next pack',
'Học gói này':'Learn this pack',
'Kiểm tra lại 10 từ':'Re-check 10 words',
'Bản đồ từ vựng':'Vocabulary map',
'Màu thể hiện tốc độ phản xạ của bạn trên toàn bộ 3.000 mục từ.':'Colours show your recall speed across all 3,000 entries.',
'Các gói':'Packs',
'Tự phát âm khi luyện nghe':'Auto-play pronunciation in listening',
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
  IH.set.call(app,tx(h));const hn=h.includes('<!--tab-->');navh.hidden=!hn;document.body.classList.toggle('hasnav',hn);
  app.classList.remove('in');void app.offsetWidth;app.classList.add('in');
  window.scrollTo(0,0);
}});
const reLit=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const gloss=w=>S.lm==='vi'?w.sense.vi:S.lm==='en'?w.sense.def_en:w.sense.def_en+' · '+w.sense.vi.split(/[;(]/)[0].trim();
const short=x=>PR()?x.sense.def_en.replace(new RegExp('\\b'+reLit(x.word)+'(s|es)?\\b','gi'),'____'):x.sense.vi.split(/[;(]/)[0].trim();
const pt=p=>EN()?p.title_en:p.title_vi;
const RT=document.documentElement;
const dkey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function bump(n,kind){Store.bump(S,kind||'nw',n)}
const dayN=(k)=>{const v=S.log[k];return v?(v.pr||0)+(v.rv||0)+(v.nw||0):0};
function streakDays(){let n=0;const d=new Date();if(!dayN(dkey(d)))d.setDate(d.getDate()-1);while(dayN(dkey(d))>0){n++;d.setDate(d.getDate()-1)}return n}
function ring(){
  const done=(S.log[dkey()]||{}).nw||0,GOAL=S.newGoal,fr=Math.min(1,done/GOAL),C=2*Math.PI*34,sk=streakDays();
  return `<div class="card ringc"><svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="var(--track)" stroke-width="9"/><circle cx="42" cy="42" r="34" fill="none" stroke="${fr>=1?'var(--grn)':'var(--blue)'}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-fr)).toFixed(1)}" transform="rotate(-90 42 42)"/><text x="42" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${Math.min(done,99)}</text></svg>
  <div class="sp"><div class="ser" style="font-size:20px;font-weight:700">${fr>=1?t('Đã đạt mục tiêu hôm nay!','Today’s goal completed!'):t('Mục tiêu hôm nay','Today’s goal')}</div><div class="note">${t(done+' / '+GOAL+' từ mới. Ôn tập được tính riêng.',done+' / '+GOAL+' new words. Reviews are tracked separately.')}</div></div>
  <div class="strk"><b>${sk?'🔥 '+sk:'—'}</b><span class="note">${t(sk===1?'ngày':'ngày liền',sk===1?'day':'days in a row')}</span></div></div>`;
}
function theme(p){if(p&&p.theme)RT.style.setProperty('--h',p.theme.h);else RT.style.removeProperty('--h')}
function fx(k){document.body.classList.remove('fx-ok','fx-no');if(k)document.body.classList.add(k)}
const packOf=w=>DATA.packs.find(x=>x.id===w.pack);
const iconHtml=v=>{v=v||'';if(typeof v==='string'&&v.startsWith('svg:')){const id=v.slice(4).replace(/[^a-z0-9_-]/gi,'');return id?'<svg class="word-svg-icon" aria-hidden="true" focusable="false"><use href="./icons/word-icons.svg#'+id+'"></use></svg>':'';}return v;};
const ico=w=>S.emo?iconHtml(w.icon):'';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[Math.floor(b.length/2)]:0};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const COL={new:'var(--newc)',learning:'#e08a45',slow:'#a8d5ba',ok:'#52b788',instant:'#1f7a55'};
const NAMEV={new:['Chưa học','Not learned'],learning:['Mới học','New'],slow:['Còn chậm','Slow'],ok:['Khá nhanh','Fairly fast'],instant:['Tức thì','Instant']};
const nm=k=>NAMEV[k][EN()?1:0];
function st(id){const p=S.learned[id];if(!p)return 'new';const n=p.ms.length;if(n<3)return 'learning';const m=med(p.ms.slice(-5));if(m<2000&&p.streak>=3)return 'instant';if(m<4000)return 'ok';return 'slow'}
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
const CEFR=['A1','A2','B1','B2'];
function packLevel(p){const c={};p.words.forEach(i=>c[W[i].level]=(c[W[i].level]||0)+1);return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]}
function nextPack(){
  const open=DATA.packs.filter(p=>p.words.some(i=>!S.learned[i]));
  const at=Math.max(0,CEFR.indexOf(S.pref||'A1'));
  for(const lv of [...CEFR.slice(at),...CEFR.slice(0,at).reverse()]){const p=open.find(x=>packLevel(x)===lv);if(p)return p}
  return open[0];
}
const LV=['A1','A1','A2','A2','B1','B1','B2','B2'];
const BIN=[451,451,401,400,350,350,301,300];
function placementChip(){
  const P=S.placement,level=S.pref||(P&&P.level)||'A1';
  if(!P)return `<button class="btn g" data-a="tstart" style="width:100%;margin-bottom:8px">${t('Xếp mức bằng bài kiểm tra 2 phút','Find your level with a 2-minute test')}</button><button class="btn g" data-a="lvlchoose" style="width:100%;margin-bottom:8px">${t('Tự chọn mức học','Choose my study level')}</button>`;
  const source=P.self?t('Mức bạn tự chọn: ','Your chosen level: '):t('Kết quả đánh giá: ','Assessment result: ');
  return `<div class="card" style="margin-bottom:12px;padding:12px 16px"><div class="row"><div class="sp"><b>${source}${P.level}</b>${P.vocab?t(' · ước ≈ '+fmt(P.vocab)+' / 3.000 từ',' · est. ≈ '+fmt(P.vocab)+' / 3,000 words'):''}<div class="note">${t('Mức đang học: ','Current study level: ')}<b>${level}</b>. ${t('Bạn có thể đổi mức bất cứ lúc nào; tiến độ và lịch ôn vẫn được giữ nguyên.','You can change levels at any time; progress and review schedules stay intact.')}</div></div><div style="display:flex;flex-direction:column;gap:6px"><button class="btn g" data-a="lvlchoose">${t('Đổi mức học','Change study level')}</button><button class="btn g" data-a="tstart">${t('Kiểm tra lại','Retake test')}</button></div></div></div>`;
}
const ICON={snd:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1f6b4f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>'};

/* ---------- screens ---------- */
/* ---------- kỹ năng, trạng thái, ghi nhận bằng chứng ---------- */
const SK=['rec','lis','rcl','use'];
const SKN={rec:['Nhận diện từ','Word recognition'],lis:['Nghe','Listening'],rcl:['Nhớ lại','Recall'],use:['Cách dùng','Usage']};
const skn=k=>SKN[k][EN()?1:0];
const STN={new:['Mới','New'],learning:['Đang học','Learning'],developing:['Nắm vững','Confident'],reflex:['Thành thạo','Fluent'],review:['Cần ôn','Needs review']};
const stn=k=>STN[k][EN()?1:0];
const FRN={vc:['Rất phổ biến','Very common'],c:['Phổ biến','Common'],lc:['Ít phổ biến','Less common'],unknown:['Chưa có dữ liệu','Unknown']};
const frn=k=>(FRN[k]||FRN.unknown)[EN()?1:0];
const SKILL={e2v:'rcl',v2e:'rec',gap:'use',listen:'lis'};
function status(id){if(!S.learned[id])return 'new';return Store.needsReview(S,id)?'review':Store.statusOf(S,id)}
const stat=id=>Store.statusOf(S,id);
function record(id,skill,ok,o){o=o||{};Store.recordEvent(S,id,{act:o.act||skill,sk:skill,ok:ok,hint:o.hint,ms:o.ms,ans:o.ans,kind:o.kind||'pr',reflex:o.reflex,m:o.m})}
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
  mean:{sk:'rcl',n:['Nhớ nghĩa','Meaning recall'],d:['Thấy từ, chọn nghĩa','See a word, choose its meaning']},
  ctx:{sk:'use',n:['Hiểu trong ngữ cảnh','Context practice'],d:['Đọc câu, chọn nghĩa của từ in đậm','Read a sentence, pick the meaning of the bold word']},
  gap:{sk:'use',n:['Điền câu','Sentence completion'],d:['Điền từ còn thiếu vào câu','Fill in the missing word']},
  build:{sk:'use',n:['Ghép câu','Sentence building'],d:['Sắp xếp các từ thành câu','Arrange the words into a sentence']},
  recall:{sk:'rec',n:['Gọi lại chủ động','Active recall'],d:['Tự nhớ từ trước khi xem đáp án','Recall the word before checking']},
  pic:{sk:'rec',n:['Đuổi hình bắt chữ','Picture match'],d:['Nhìn hình, chọn từ tiếng Anh đúng','Look at the picture, pick the English word']},
  picr:{sk:'rcl',n:['Chọn hình theo từ','Word to picture'],d:['Thấy từ, chọn hình đúng','See a word, pick the matching picture']}
};
const ACT_OF={rec:['rec','recall','pic'],lis:['lis'],rcl:['mean','picr'],use:['ctx','gap','build']};
const ISPIC={pic:1,picr:1};
/* ---------- Đuổi hình bắt chữ: hình chỉ lấy từ danh sách đã duyệt (data/picture-match.json) ---------- */
const PIC=DATA.pic||{};
let PIC_BAD=null;
function picBad(){
  if(PIC_BAD)return PIC_BAD;PIC_BAD=new Set();
  try{
    const c=document.createElement('canvas').getContext('2d');c.font='32px sans-serif';
    const base=c.measureText('\u{1F600}').width;if(!(base>0))return PIC_BAD;
    const ids=Object.keys(PIC).filter(i=>PIC[i][0]==='e'),bad=ids.filter(i=>Math.abs(c.measureText(W[i].icon).width-base)/base>.3);
    if(bad.length<ids.length*.1)bad.forEach(i=>PIC_BAD.add(i));   /* quá nhiều "lỗi" nghĩa là phép đo không đáng tin: không lọc */
  }catch(e){}
  return PIC_BAD;
}
const picOk=id=>!!PIC[id]&&!picBad().has(id);
const picHtml=id=>{const v=W[id].icon;return String(v).startsWith('svg:')?iconHtml(v):'<span class="pic-e" aria-hidden="true">'+v+'</span>'};
const picPool=t=>Object.keys(PIC).filter(i=>PIC[i][0]===t&&picOk(i));
function picDistract(id,n){
  n=n||3;const t0=PIC[id][0],g0=PIC[id][1],out=[],used=new Set([g0]);
  for(const x of shuffle(picPool(t0))){if(x===id||used.has(PIC[x][1]))continue;used.add(PIC[x][1]);out.push(x);if(out.length===n)return out}
  return null;
}
const picLearned=()=>learnedIds().filter(picOk);
const actn=a=>ACTS[a].n[EN()?1:0];
const TABS=[['home','Trang chủ','Home'],['learn','Học','Learn'],['practice','Luyện','Practice'],['review','Ôn tập','Review']];
function nav(cur){
  const d=dueCount();
  return `<div class="brand"><b class="logo" aria-hidden="true">V</b><span class="ser">Vocabulary Reflex</span></div>
  <nav class="tabs" role="tablist" aria-label="${t('Điều hướng','Navigation')}">${TABS.map(x=>`<button role="tab" aria-selected="${x[0]===cur}" class="${x[0]===cur?'on':''}" data-a="tab" data-v="${x[0]}">${t(x[1],x[2])}${x[0]==='review'&&d?`<i class="bd">${d}</i>`:''}</button>`).join('')}</nav>
  <div class="actions">
    <button class="srch ${cur==='dict'?'on':''}" data-a="dict" aria-label="${t('Tra từ điển','Dictionary')}" title="${t('Tra từ điển','Dictionary')}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><span class="stx">${t('Tra từ điển','Dictionary')}</span></button>
    ${cur!=='settings'?`<button class="setbtn" data-a="settings" aria-label="${t('Cài đặt','Settings')}" title="${t('Cài đặt','Settings')}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M10.36 4.89L10.59 2.00L13.41 2.00L13.64 4.89A7.3 7.3 0 0 1 15.87 5.81L18.08 3.93L20.07 5.92L18.19 8.13A7.3 7.3 0 0 1 19.11 10.36L22.00 10.59L22.00 13.41L19.11 13.64A7.3 7.3 0 0 1 18.19 15.87L20.07 18.08L18.08 20.07L15.87 18.19A7.3 7.3 0 0 1 13.64 19.11L13.41 22.00L10.59 22.00L10.36 19.11A7.3 7.3 0 0 1 8.13 18.19L5.92 20.07L3.93 18.08L5.81 15.87A7.3 7.3 0 0 1 4.89 13.64L2.00 13.41L2.00 10.59L4.89 10.36A7.3 7.3 0 0 1 5.81 8.13L3.93 5.92L5.92 3.93L8.13 5.81A7.3 7.3 0 0 1 10.36 4.89Z"/></svg></button>`:``}
  </div>`;
}
function packList(){
  let ps=DATA.packs.slice();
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

/* ---------- chi tiết từ + Tra từ điển (dùng chung kho DATA và Store) ---------- */
const isDesk=()=>window.matchMedia('(min-width:1024px)').matches;
const nz=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const POS={'n.':['Danh từ','Noun'],'v.':['Động từ','Verb'],'adj.':['Tính từ','Adjective'],'adv.':['Trạng từ','Adverb'],'number':['Số từ','Number']};
const posL=p=>(POS[p]||[p,p])[EN()?1:0];
const posOf=w=>String(w.pos||'').split(/[,;/]\s*/).map(x=>x.trim()).filter(Boolean);
const STRANK={new:0,learning:1,developing:2,reflex:3};
const DQ={fo:false,q:'',view:'all',lv:[],st:[],pos:'',topic:'',sort:'alpha',n:50,sel:null};
let IX=null,DOPEN=false,DRET=null,DT=null;
const ix=()=>{if(!IX){IX={};DATA.words.forEach(w=>IX[w.id]={en:nz(w.word),alt:nz((w.variants||[]).join(' ')),vi:nz(w.sense.vi),df:nz(w.sense.def_en)})}return IX};
function lev(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  if(a.length===b.length){let i=0;while(i<a.length&&a[i]===b[i])i++;if(i<a.length-1&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))return 1}
  let p=Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++){const c=[i];let mn=i;for(let j=1;j<=b.length;j++){const v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));c[j]=v;if(v<mn)mn=v}if(mn>max)return max+1;p=c}
  return p[b.length];
}
const prioIds=()=>Object.keys(S.prio||{}).filter(i=>W[i]);
const WORD_GROUPS=DATA.words.reduce((groups,w)=>{const k=String(w.word||'').toLowerCase();(groups[k]||(groups[k]=[])).push(w);return groups},{});
const wordLabel=w=>{const group=WORD_GROUPS[String(w.word||'').toLowerCase()]||[];if(group.length<2)return w.word;return w.word+' ('+(group.findIndex(x=>x.id===w.id)+1)+')'};
function dBase(){
  let a=DATA.words;
  if(DQ.view==='prio')a=a.filter(w=>S.prio[w.id]);
  if(DQ.lv.length)a=a.filter(w=>DQ.lv.includes(w.level));
  if(DQ.st.length)a=a.filter(w=>DQ.st.includes(stat(w.id)));
  if(DQ.pos)a=a.filter(w=>posOf(w).includes(DQ.pos));
  if(DQ.topic)a=a.filter(w=>(w.topics||[w.pack]).includes(DQ.topic));
  return a;
}
function sortWords(a,m){
  const al=(x,y)=>x.word.localeCompare(y.word);
  return [...a].sort(m==='cefr'?(x,y)=>x.level.localeCompare(y.level)||al(x,y):m==='status'?(x,y)=>STRANK[stat(x.id)]-STRANK[stat(y.id)]||al(x,y):al);
}
function dFind(){
  const a=dBase(),q=nz(DQ.q),X=ix();
  if(!q)return {list:sortWords(a,DQ.sort),fz:new Set()};
  const sc=w=>{const e=X[w.id];let s=0;
    if(e.en===q)s=100;else if(e.alt===q)s=95;else if(e.en.startsWith(q))s=80;else if(e.alt.startsWith(q))s=75;else if((' '+e.en).includes(' '+q))s=60;else if(e.en.includes(q)||e.alt.includes(q))s=50;
    if(e.vi===q)s=Math.max(s,70);else if(e.vi.startsWith(q))s=Math.max(s,45);else if((' '+e.vi).includes(' '+q))s=Math.max(s,42);else if(e.vi.includes(q))s=Math.max(s,38);
    if(!s&&q.length>=4&&(' '+e.df).includes(' '+q))s=10;
    return s};
  let r=a.map(w=>[w,sc(w)]).filter(x=>x[1]>0);const fz=new Set();
  if(r.length<3&&q.length>=3){const m=q.length>6?2:1,have=new Set(r.map(x=>x[0].id));a.forEach(w=>{if(!have.has(w.id)&&lev(X[w.id].en,q,m)<=m){r.push([w,5]);fz.add(w.id)}})}
  r.sort((x,y)=>y[1]-x[1]||x[0].word.localeCompare(y[0].word));
  return {list:r.map(x=>x[0]),fz};
}
function dRow(w,fz){
  const s=stat(w.id),mean=S.lm==='en'?w.sense.def_en:w.sense.vi;
  return `<button class="drow${DQ.sel===w.id&&isDesk()?' sel':''}" data-a="dsel" data-v="${w.id}"><span class="dw"><b class="ser">${esc(wordLabel(w))}</b> <span class="note">${esc(posOf(w).map(posL).join(', '))}</span>${w.phonetic?` <span class="note">${esc(w.phonetic)}</span>`:''}${fz.has(w.id)?` <span class="note">· ${t('gần đúng','close match')}</span>`:''}</span><span class="dm note">${esc(mean)}</span><span class="dc"><span class="chp">${esc(w.level)}</span><span class="chp st-${s}">${stn(s)}</span>${S.prio[w.id]?`<span class="star" title="${t('Ưu tiên','Priority')}" aria-label="${t('Trong danh sách ưu tiên','In priority list')}">★</span>`:''}</span></button>`;
}
function dFilHtml(){
  const posSet=[...new Set(DATA.words.flatMap(posOf))];
  const act=DQ.lv.length||DQ.st.length||DQ.pos||DQ.topic;
  const opt=(v,l,c)=>`<option value="${esc(v)}" ${c===v?'selected':''}>${esc(l)}</option>`;
  return `<div class="seg" role="group" aria-label="${t('Phạm vi','Scope')}"><button data-a="dview" data-v="all" aria-pressed="${DQ.view==='all'}" class="${DQ.view==='all'?'on':''}">${t('Tất cả từ','All words')}</button><button data-a="dview" data-v="prio" aria-pressed="${DQ.view==='prio'}" class="${DQ.view==='prio'?'on':''}">${t('Ưu tiên','Priority')} (${prioIds().length})</button></div>
  <button class="ftog" data-a="dfo" aria-expanded="${DQ.fo}">${t('Bộ lọc','Filters')}${act?' ('+((DQ.lv.length||0)+(DQ.st.length||0)+(DQ.pos?1:0)+(DQ.topic?1:0))+')':''} ${DQ.fo?'▴':'▾'}</button>
  <div class="fbody${DQ.fo?' open':''}">
  <div class="chips" role="group" aria-label="CEFR">${['A1','A2','B1','B2'].map(l=>`<button class="fc${DQ.lv.includes(l)?' on':''}" data-a="dlv" data-v="${l}" aria-pressed="${DQ.lv.includes(l)}">${l}</button>`).join('')}</div>
  <div class="chips" role="group" aria-label="${t('Trạng thái','Status')}">${['new','learning','developing','reflex'].map(k=>`<button class="fc${DQ.st.includes(k)?' on':''}" data-a="dst" data-v="${k}" aria-pressed="${DQ.st.includes(k)}">${stn(k)}</button>`).join('')}</div>
  <div class="sels"><label class="sel"><span class="note">${t('Loại từ','Part of speech')}</span><select data-dk="pos">${opt('',t('Tất cả','All'),DQ.pos)}${posSet.map(p=>opt(p,posL(p),DQ.pos)).join('')}</select></label>
  <label class="sel"><span class="note">${t('Chủ đề','Topic')}</span><select data-dk="topic">${opt('',t('Tất cả','All'),DQ.topic)}${DATA.packs.map(p=>opt(p.id,pt(p),DQ.topic)).join('')}</select></label>
  <label class="sel"><span class="note">${t('Sắp xếp','Sort')}</span><select data-dk="sort">${opt('alpha','A → Z',DQ.sort)}${opt('cefr','CEFR',DQ.sort)}${opt('status',t('Trạng thái','Status'),DQ.sort)}</select></label></div>
  ${act?`<button class="btn g" data-a="dreset" style="min-height:40px;padding:6px 0">${t('Xoá bộ lọc','Clear filters')}</button>`:''}</div>`;
}
function dResHtml(){
  const {list,fz}=dFind(),n=Math.min(list.length,DQ.n),q=DQ.q.trim();
  let h='';
  if(DQ.view==='prio'){
    const nu=prioIds().filter(i=>!S.learned[i]).length,nl=prioIds().filter(i=>S.learned[i]).length;
    h+=`<div class="card pbar"><div class="note" style="margin-bottom:8px">${t('Danh sách ưu tiên chỉ là các từ bạn đánh dấu. Chưa từ nào được tính là đã học cho tới khi bạn học hoặc luyện.','The priority list only holds words you marked. None counts as learned until you study or practise it.')}</div>
    <div class="row" style="flex-wrap:wrap"><button class="btn p" data-a="dpl" ${nu?'':'disabled'}>${t('Bắt đầu học ('+Math.min(nu,10)+' từ mới)','Start learning ('+Math.min(nu,10)+' new)')}</button><button class="btn g" data-a="dpp" ${nl?'':'disabled'}>${t('Luyện '+nl+' từ đã học','Practise '+nl+' learned')}</button></div></div>`;
  }
  if(!q&&DQ.view==='all')h+=`<p class="note" style="margin:4px 0 8px">${t('Nhập từ tiếng Anh hoặc nghĩa tiếng Việt để tìm. Bên dưới là toàn bộ kho từ.','Type an English word or a Vietnamese meaning to search. The whole word bank is below.')}</p>`;
  h+=`<div class="note dcount" aria-live="polite">${list.length} ${t('từ','words')}${q?` ${t('cho','for')} “${esc(q)}”`:''}</div>`;
  if(!list.length){
    h+=DQ.view==='prio'&&!prioIds().length&&!q&&!(DQ.lv.length||DQ.st.length||DQ.pos||DQ.topic)
      ?`<div class="card dempty"><b>${t('Chưa có từ ưu tiên.','No priority words yet.')}</b><p class="note">${t('Mở một từ rồi bấm “Thêm vào danh sách ưu tiên”.','Open a word and tap “Add to priority list”.')}</p></div>`
      :`<div class="card dempty"><b>${t('Không tìm thấy từ nào.','No words found.')}</b><p class="note">${t('Thử từ khác, kiểm tra chính tả, hoặc bỏ bớt bộ lọc.','Try another word, check the spelling, or remove some filters.')}</p>${(DQ.lv.length||DQ.st.length||DQ.pos||DQ.topic)?`<button class="btn g" data-a="dreset">${t('Xoá bộ lọc','Clear filters')}</button>`:''}</div>`;
    return h;
  }
  h+=`<div class="dlist">${list.slice(0,n).map(w=>dRow(w,fz)).join('')}</div>`;
  if(list.length>n)h+=`<button class="btn g" data-a="dmore" style="width:100%;margin-top:8px">${t('Hiện thêm ('+(list.length-n)+')','Show more ('+(list.length-n)+')')}</button>`;
  return h;
}
function detailHtml(id,modal){
  const w=W[id],p=S.learned[id],s=stat(id),pr=!!S.prio[id],vi=S.lm!=='en',pk=DATA.packs.find(x=>x.id===w.pack);
  const sks=p?SK.map(k=>{const x=p.sk&&p.sk[k];return `<span class="chp">${skn(k)}: ${x&&x.a?x.c+'/'+x.a:'–'}</span>`}).join(''):'';
  const exs=(w.examples||[]).map(e=>`<div class="exr"><button class="mini" data-a="say" data-v="${esc(e.en)}" aria-label="${t('Nghe','Listen')}">${ICON.snd.replace(/26/g,'18')}</button><span><b>${esc(e.en)}</b>${S.lm==='vi'?`<br><span class="note">${esc(e.vi)}</span>`:''}</span></div>`).join('');
  return `<div class="dt">
  <div class="row"><span class="chp st-${s}">${stn(s)}</span>${Store.needsReview(S,id)?`<span class="chp st-review">${stn('review')}</span>`:''}${pr?`<span class="chp st-priority">★ ${t('Ưu tiên','Priority')}</span>`:''}<span class="sp"></span>${modal?`<button class="x" data-a="mclose" aria-label="${t('Đóng','Close')}" style="margin:0">×</button>`:''}</div>
  <div class="dtw"><b class="ser">${esc(w.word)}</b><button class="snd" data-a="say" data-v="${esc(w.word)}" aria-label="${t('Nghe phát âm','Listen')}" style="width:44px;height:44px">${ICON.snd}</button></div>
  ${w.phonetic?`<div class="note" style="font-size:16px">${esc(w.phonetic)}</div>`:''}
  ${w.variants&&w.variants.length?`<div class="note" style="margin-top:4px">English (US): ${w.variants.map(esc).join(', ')}</div>`:''}
  <div class="meta">${posOf(w).map(x=>`<span class="chp">${esc(posL(x))}</span>`).join('')}<span class="chp">${esc(w.level)}</span>${pk?`<span class="chp">${esc(pt(pk))}</span>`:''}${w.frequency!=null?`<span class="chp">${t('Tần suất','Frequency')}: ${esc(w.frequency)}</span>`:''}</div>
  ${vi?`<div class="vi" style="margin:10px 0 4px">${esc(w.sense.vi)}</div>`:''}
  <div class="def" style="margin:6px 0">${esc(w.sense.def_en)}</div>
  ${w.phrase?`<div class="ph" style="margin-top:10px"><div class="lbl">${t('Cụm thường gặp','Collocation')}</div>${esc(w.phrase.en)}${S.lm==='vi'?`<div class="note">${esc(w.phrase.vi)}</div>`:''}</div>`:''}
  ${exs?`<div class="ex" style="margin-top:10px">${exs}</div>`:''}
  ${p?`<div class="lbl" style="margin-top:12px">${t('Bằng chứng theo kỹ năng','Evidence by skill')}</div><div class="meta">${sks}</div>`:`<p class="note" style="margin:10px 0 0">${t('Bạn chưa học từ này. Xem hoặc tra từ không thay đổi tiến độ.','You have not studied this word. Viewing it does not change your progress.')}</p>`}
  <div class="dact">
   ${p?`<button class="btn p" data-a="prac1" data-v="${id}">${t('Luyện từ này','Practise this word')}</button>`:`<button class="btn p" data-a="learn1" data-v="${id}">${t('Bắt đầu học từ này','Start learning this word')}</button>`}
   <button class="btn ${pr?'g':'sec'}" data-a="prio" data-v="${id}" aria-pressed="${pr}">${pr?t('Bỏ khỏi danh sách ưu tiên','Remove from priority list'):t('Thêm vào danh sách ưu tiên','Add to priority list')}</button>
  </div>
  ${!p?`<p class="note" style="font-size:12.5px;margin:8px 0 0">${pr?t('Đã đánh dấu. Từ vẫn là Mới, chưa tính vào từ mới hôm nay.','Marked. The word stays New and does not count towards today’s new words.'):t('Đánh dấu ưu tiên chỉ để bạn tìm lại. Chưa tính là đã học.','Priority only helps you find it again. It does not count as learned.')}</p>`:''}
  </div>`;
}
function dPaneHtml(){if(!isDesk())return '';return DQ.sel&&W[DQ.sel]?`<div class="card">${detailHtml(DQ.sel,false)}</div>`:`<div class="card dempty"><p class="note">${t('Chọn một từ ở bên trái để xem chi tiết.','Pick a word on the left to see its details.')}</p></div>`}
function dUpdate(parts){
  const f=$('#dfil'),r=$('#dres'),pn=$('#dpane'),c=$('.sclr');
  if(!r)return;
  if(parts!=='res'&&f)f.innerHTML=dFilHtml();
  r.innerHTML=dResHtml();if(pn)pn.innerHTML=dPaneHtml();if(c)c.hidden=!DQ.q;
}
function renderDict(){
  navh.innerHTML=nav('dict');
  app.innerHTML=`<!--tab-->
  <div class="top"><button class="x" data-a="dback" aria-label="${t('Quay lại','Back')}">←</button><div class="ser sp" style="font-size:26px;font-weight:700">${t('Tra từ điển','Dictionary')}</div></div>
  <div class="dwrap"><div class="dleft">
  <div class="sbox"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="dq" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${t('Tìm từ tiếng Anh hoặc nghĩa tiếng Việt','Search an English word or a Vietnamese meaning')}" aria-label="${t('Tìm từ','Search')}" value="${esc(DQ.q)}"><button class="sclr" data-a="dclr" aria-label="${t('Xoá nội dung tìm','Clear search')}" ${DQ.q?'':'hidden'}>×</button></div>
  <div id="dfil">${dFilHtml()}</div><div id="dres">${dResHtml()}</div></div>
  <aside class="dright" id="dpane">${dPaneHtml()}</aside></div>`;
  if(isDesk()){const i=$('#dq');if(i)i.focus()}
}
function openDict(){
  if(DOPEN)return;
  DRET={tab:S.tab,y:window.scrollY};DOPEN=true;DQ.view='all';
  try{history.pushState({dict:1},'')}catch(e){}
  renderDict();
}
function closeDict(){
  if(!DOPEN)return;
  DOPEN=false;const r=DRET||{tab:S.tab,y:0};closeWord();
  renderTab(r.tab);window.scrollTo(0,r.y||0);
}
function openWord(id){
  closeWord();
  const m=document.createElement('div');m.className='modal wm';m.dataset.id=id;
  m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true">${detailHtml(id,true)}</div>`;
  document.body.appendChild(m);
}
function closeWord(){document.querySelectorAll('.wm').forEach(m=>m.remove())}
function refreshWord(id){
  const m=document.querySelector('.wm');if(m&&m.dataset.id===id)m.querySelector('.sheet').innerHTML=detailHtml(id,true);
  if(DOPEN)dUpdate();
}
function togglePrio(id){
  if(!W[id])return;
  if(S.prio[id])delete S.prio[id];else S.prio[id]=Date.now();
  save();refreshWord(id);toast(S.prio[id]?t('Đã thêm vào danh sách ưu tiên','Added to priority list'):t('Đã bỏ khỏi danh sách ưu tiên','Removed from priority list'));
}
function learnWords(ids){
  closeWord();
  const pk=DATA.packs.find(p=>p.words.includes(ids[0]))||DATA.packs[0];
  L={p:{id:'_sel',dot:0,title_vi:ids.length>1?'Từ ưu tiên':'Từ bạn chọn',title_en:ids.length>1?'Priority words':'Your word',theme:pk.theme,words:ids.slice()},i:0,got:[],fresh:true,n:0,k:0};
  learnStep();
}
function pStartIds(ids){
  const pool=ids.filter(i=>S.learned[i]);
  if(!pool.length){toast(t('Chưa có từ nào đã học để luyện.','No learned words to practise.'));return}
  closeWord();
  pool.forEach(i=>Sched.init(S.learned[i],Date.now()));
  let take=shuffle(pool).slice(0,10);while(take.length<3)take=take.concat(shuffle(pool)).slice(0,3);
  P={kind:'practice',act:'mix',ids:take,acts:take.map(i=>actFor(i,'mix')),i:0,n:0,ok:0,miss:[],bySk:{},cur:null};
  pRender();
}


function onboarding(){
  app.innerHTML=`
  <div style="padding-top:20px"><div class="lbl">Bắt đầu</div>
  <div class="ser" style="font-size:32px;font-weight:700;line-height:1.15;margin:8px 0">Vốn từ của bạn đang ở đâu?</div>
<div class="note" style="font-size:15px">Chọn mức chỉ để gợi ý nơi bắt đầu. Không từ nào bị đánh dấu là đã biết, bạn có thể học bất kỳ từ nào từ A1 đến B2.</div></div>
  <div class="big" style="margin-top:18px"><div class="lbl" style="color:#fff">Đề xuất</div>
  <div class="ser" style="font-size:24px;font-weight:700;margin:6px 0">Giúp tôi tìm mức của mình</div>
  <div style="font-size:14.5px;line-height:1.45">25 câu chọn nghĩa, khoảng 2 phút, có nút "Tôi không biết".</div>
  <button class="btn w" data-a="lvl" data-v="test" style="width:100%;margin-top:12px">Làm bài kiểm tra</button></div>
  <div class="lbl" style="margin:18px 0 0">Hoặc tự chọn mức</div>
  ${[['A1',t('Mới bắt đầu','Beginner'),'#e1f3ea','#1b6644'],['A2',t('Cơ bản','Basic'),'#e3effc','#1a4f8c'],['B1',t('Trung cấp','Intermediate'),'#fdebd9','#8f3a0b'],['B2',t('Khá','Upper-intermediate'),'#efe6fb','#5a3299']].map(l=>`<button class="lv" data-a="lvl" data-v="${l[0]}"><b style="background:${l[2]};color:${l[3]}">${l[0]}</b><span style="font-weight:700;font-size:16px">${l[1]}</span></button>`).join('')}
  <button class="btn g" data-a="lvl" data-v="skip" style="width:100%;margin-top:10px">Bỏ qua, học từ đầu</button>
  <p class="note" style="margin-top:14px">Bạn có thể bắt đầu từ mức phù hợp. Mức này chỉ gợi ý nơi bắt đầu, không đánh dấu từ nào là đã biết.</p>`;
}
let settingsReturn='home';
function renderTab(tab){
  stopN();P=null;theme(null);fx(null);S.tab=tab;
  if(DOPEN){DOPEN=false;if(history.state&&history.state.dict)history.back()}
  navh.innerHTML=nav(tab);
  let h=({home:homeBody,learn:learnBody,practice:practiceBody,review:reviewBody,settings:settingsBody}[tab]||homeBody)();
  if(h.includes('<!--cols-->'))h=h.replace('<!--cols-->','<div class="cols">')+'</div>';
  app.innerHTML='<!--tab-->'+h;
}
function home(){renderTab(S.tab||'home')}
const goalDone=()=>((S.log[dkey()]||{}).nw||0)>=S.newGoal;
function goalCard(np){
  const n=S.newGoal;
  return `<div class="big learnc"><div class="ser" style="font-size:23px;font-weight:700;line-height:1.2">${t('Hôm nay bạn đã học đủ '+n+' từ mới','You reached today’s goal of '+n+' new words')}</div>
  <div style="font-size:14.5px;margin:8px 0 2px">${t('Ôn tập hoặc học thêm tùy bạn.','Review, or keep learning if you like.')}</div>
  <div class="row" style="gap:10px;margin-top:10px"><button class="btn w sp" data-a="tab" data-v="review">${t('Ôn tập','Review')}</button>${np?`<button class="btn w sp" data-a="learn" data-v="${np.id}">${t('Học thêm','Keep learning')}</button>`:''}</div></div>`;
}
function learnCard(np){
  if(np&&goalDone())return goalCard(np);
  if(np)return `<div class="big learnc"><div class="row"><div class="emo sm">${!S.emo?'':np.theme.e}</div><div class="sp"><div class="lbl" style="color:#d9efe3">${t('Bài học đề xuất','Suggested lesson')}</div>
  <div class="ser" style="font-size:25px;font-weight:700;line-height:1.15;margin-top:3px">${esc(pt(np))}</div></div></div>
  <div style="font-size:14.5px;margin:8px 0 2px">${np.words.filter(i=>!S.learned[i]).length}${t(' từ mới: ',' new words: ')}${np.words.slice(0,6).map(i=>esc(W[i].word)).join(', ')}…</div>
  <button class="btn w" data-a="learn" data-v="${np.id}" style="width:100%;margin-top:10px">${t('Học gói này','Learn this pack')}</button></div>`;
  return `<div class="card"><b>${t('Bạn đã học hết các gói hiện có.','You have learned every available pack.')}</b><div class="note">${t('Hãy tiếp tục ôn tập để củng cố những từ đã học.','Keep reviewing to strengthen the words you have learned.')}</div></div>`;
}
const REVIEW_SIZE=15;
function backlogCard(due){
  if(due<=REVIEW_SIZE)return '';
  const rest=due-REVIEW_SIZE;
  return `<div class="big" style="margin-bottom:12px"><div class="ser" style="font-size:25px;font-weight:700">${t('Ôn '+REVIEW_SIZE+' từ trước','Review '+REVIEW_SIZE+' words first')}</div>
  <div style="font-size:14.5px;margin-top:6px">${t('Còn '+rest+' từ khác đang chờ, để lượt sau cũng được.',rest+' more '+(rest===1?'word is':'words are')+' waiting; they can wait for a later round.')}</div>
  <button class="btn w" data-a="pstart" data-k="review" data-v="mix" style="width:100%;margin-top:10px">${t('Bắt đầu ôn','Start review')}</button></div>`;
}
function homeBody(){
  const li=learnedIds(),due=dueCount(),np=nextPack();
  const confident=li.filter(i=>stat(i)==='developing').length;
  const fluent=li.filter(i=>stat(i)==='reflex').length;
  return `
  <div class="top"><div class="sp"><div class="ser" style="font-size:26px;font-weight:700">${pageTitle('Trang chủ','Home')}</div><div class="note" style="margin-top:3px">${t('Hành trình chinh phục 3.000 từ tiếng Anh','Your journey through 3,000 English words')}</div></div></div>
  ${backlogCard(due)}${learnCard(np)}
  <div class="vocab-stats" style="margin-top:12px" aria-label="${t('Tiến độ từ vựng','Vocabulary progress')}">
    <div><b>${fmt(li.length)}</b><span>${t('Từ đã học','Words learned')}</span></div>
    <div><b>${fmt(confident)}</b><span>${t('Nắm vững','Confident')}</span></div>
    <div><b>${fmt(fluent)}</b><span>${t('Thành thạo','Fluent')}</span></div>
  </div>
  <!--cols-->${ring()}
  <div class="two" style="margin-top:12px">
    <div class="card"><div class="lbl">${t('Luyện kỹ năng','Practice skills')}</div><div class="ser big2">${li.length?t('Sẵn sàng','Ready'): '–'}</div><div class="note">${t('Biến từ đã học thành khả năng sử dụng','Turn learned words into usable skills')}</div><button class="btn g" data-a="tab" data-v="practice" style="padding-left:0">${t('Mở luyện','Open')} →</button></div>
    <div class="card"><div class="lbl">${t('Ôn tập','Review')}</div><div class="ser big2">${due}</div><div class="note">${t('từ sẵn sàng để ôn','words ready to review')}</div><button class="btn g" data-a="tab" data-v="review" style="padding-left:0">${t('Mở ôn tập','Open')} →</button></div>
  </div>
  ${placementChip()}
`;
}

function settingsBody(){
  const lmn={vi:['Hỗ trợ tiếng Việt','Vietnamese support'],bal:['Cân bằng','Balanced'],en:['Hoàn toàn tiếng Anh','English immersion']};
  return `
  <div class="top"><button class="btn g" data-a="settingsback">← ${t('Quay lại','Back')}</button><div class="ser sp" style="font-size:24px;font-weight:700">${t('Cài đặt','Settings')}</div></div>
  <div class="card" style="margin-top:12px"><div class="ser" style="font-size:19px;font-weight:700">${t('Tuỳ chỉnh việc học','Learning preferences')}</div>
  <div class="lbl" style="margin-top:12px">${t('Ngôn ngữ học','Study language')}</div>
  <div class="seg" role="group">${['vi','bal','en'].map(k=>`<button data-a="lm" data-v="${k}" aria-pressed="${S.lm===k}" class="${S.lm===k?'on':''}">${lmn[k][EN()?1:0]}</button>`).join('')}</div>
  <p class="note" style="margin:6px 0 10px">${S.lm==='vi'?t('Nghĩa tiếng Việt, bản dịch luôn hiện.','Vietnamese meanings and translations always shown.'):S.lm==='bal'?t('Định nghĩa tiếng Anh trước, tiếng Việt hiện cùng ở phần học. Khi luyện, gợi ý tiếng Việt chỉ hiện khi bạn bấm.','English definitions first; Vietnamese shown alongside while learning. In practice, Vietnamese hints appear only on request.'):t('Toàn bộ bằng tiếng Anh, không có tiếng Việt.','Everything in English, no Vietnamese.')} ${t('Đổi chế độ không làm mất tiến độ.','Changing this never resets progress.')}</p>
  <div class="row"><span class="sp">${t('Từ mới mỗi ngày','New words per day')}</span><select class="selx" data-k="goal" aria-label="${t('Từ mới mỗi ngày','New words per day')}">${[10,20,30,50].map(n=>`<option value="${n}" ${S.newGoal===n?'selected':''}>${n}</option>`).join('')}</select></div>
  <div class="row" style="margin-top:6px"><span class="sp">${t('Hình emoji cho từ','Emoji pictures')}</span><button class="btn g" data-a="emo">${S.emo?t('Đang bật','On'):t('Đang tắt','Off')}</button></div>
  <div class="row" style="margin-top:6px"><span class="sp">${t('Tự phát âm khi luyện nghe','Auto-play pronunciation in listening')}</span><button class="btn g" data-a="audio">${S.audio===true?t('Đang bật','On'):S.audio===false?t('Đang tắt','Off'):t('Chưa chọn','Not set')}</button></div></div>
  <div class="card" style="margin-top:12px"><div class="ser" style="font-size:19px;font-weight:700">${t('Dữ liệu học tập','Learning data')}</div>
  <div class="row" style="margin-top:8px"><span class="sp">${t('Sao lưu tiến độ ra file','Export progress')}</span><button class="btn g" data-a="export">${t('Tải về','Download')}</button></div></div>
  <div class="card" style="margin-top:12px"><div class="ser" style="font-size:19px;font-weight:700">${t('Thông tin ứng dụng','App information')}</div>
   <p class="note" style="margin:10px 0 0">${t('Phiên bản: ','Version: ')}${VER}</p></div>
  <div class="card" style="margin-top:12px;border:1px solid var(--line)"><div class="ser" style="font-size:19px;font-weight:700">${t('Vùng nguy hiểm','Danger zone')}</div><p class="note">${t('Xoá toàn bộ tiến độ học tập trên thiết bị này. Hãy sao lưu trước nếu cần.','Delete all learning progress on this device. Export a backup first if needed.')}</p><button class="btn g" data-a="reset">${t('Xoá tiến độ','Reset progress')}</button></div>`;
}

function packInfo(p){const k=p.words.length,l=p.words.filter(i=>S.learned[i]).length,v=p.words.filter(i=>{const q=stat(i);return q==='developing'||q==='reflex'}).length;return {k,l,v,state:l===0?'new':l<k?'part':'done'}}
function packCard(p,sug){
  const x=packInfo(p),lab=x.state==='new'?t('Chưa học','Not started'):x.state==='part'?t('Đang học '+x.l+'/'+x.k,'In progress '+x.l+'/'+x.k):t('Đã học · '+x.v+' từ vững','Learned · '+x.v+' solid');
  return `<button class="pcard${sug?' sug':''}" data-a="learn" data-v="${p.id}" style="--h:${p.theme.h}">
  <span class="row">${S.emo?`<span class="chip">${p.theme.e}</span>`:''}<b class="ser sp" style="font-size:17px;line-height:1.25">${esc(pt(p))}</b>${sug?`<span class="chp st-learning">${t('Gợi ý','Suggested')}</span>`:''}</span>
  <span class="note">${t('Đợt '+p.dot+' · '+x.k+' từ','Set '+p.dot+' · '+x.k+' words')}</span>
  <span class="bar"><div style="width:${x.l/x.k*100}%"></div></span>
  <span class="row"><span class="note sp">${lab}</span><b class="go">${x.state==='done'?t('Ôn lại','Revisit'):x.state==='part'?t('Tiếp tục','Continue'):t('Bắt đầu','Start')} ›</b></span>
  <span class="dots">${p.words.map(i=>`<i style="background:${COL[st(i)]}"></i>`).join('')}</span></button>`;
}
function recentPack(){
  if(S.lastLesson&&S.lastLesson.id){
    const saved=DATA.packs.find(p=>p.id===S.lastLesson.id);
    if(saved)return saved;
  }
  let best=null,stamp=0;
  DATA.packs.forEach(p=>p.words.forEach(id=>{
    const q=S.learned[id],at=q&&(q.last||q.created||q.u||0);
    if(at>stamp){stamp=at;best=p}
  }));
  return best;
}
function recentLessonCard(p){
  if(!p)return '';
  const count=p.words.filter(id=>S.learned[id]).length;
  if(!count)return '';
  return `<div class="card" style="margin-bottom:12px;border:1px solid var(--line);padding:14px 16px">
    <div class="row" style="align-items:center;gap:8px">
      <span class="chp st-learning">${t('Gần đây','Recent')}</span>
      <span class="note">${count}/${p.words.length} ${t('từ đã học','words learned')}</span>
    </div>
    <div class="ser" style="font-size:20px;font-weight:700;line-height:1.25;margin:8px 0">${esc(pt(p))}</div>
    <button class="btn g" data-a="reviewLesson" data-v="${p.id}" style="width:100%">${t('Ôn lại bài này','Review this lesson')}</button>
  </div>`;
}
function learnBody(){
  if(S.study==='freq'&&!HAS_FREQ){S.study='level';save()}
  const modes=[['level',t('Theo cấp độ','By level')],...(HAS_FREQ?[['freq',t('Theo tần suất','By frequency')]]:[]),['priority',t('Theo ưu tiên','By priority')],['progress',t('Theo tiến độ','By progress')]];
  const desc={level:t('Đi lần lượt A1 → A2 → B1 → B2.','Go through A1 → A2 → B1 → B2 in order.'),freq:t('Các từ được sắp xếp theo thứ tự học đề xuất.','Words are arranged in a suggested learning order.'),priority:t('Gói có từ yếu trước, rồi gói có từ mới, theo thứ tự đợt.','Packs with weak words first, then packs with new words.'),progress:t('Gói có nhiều từ cần ôn hoặc đang học nhất lên đầu.','Packs with the most words to review or still learning come first.')};
  const np=nextPack(),recent=recentPack(),li=learnedIds(),tot=DATA.words.length,due=dueCount(),ps=packList();
  const stc={};li.forEach(i=>{const q=stat(i);stc[q]=(stc[q]||0)+1});
  const dn=(S.log[dkey()]||{}).nw||0,G=S.newGoal;
  const today=np&&goalDone()?goalCard(np):np?`<div class="big learnc"><div class="lbl" style="color:#d9efe3">${t('Hôm nay nên học','Suggested for today')}</div>
  <div class="ser" style="font-size:25px;font-weight:700;line-height:1.15;margin-top:4px">${esc(pt(np))}</div>
  <div style="font-size:14.5px;margin:8px 0 2px">${np.words.filter(i=>!S.learned[i]).length}${t(' từ mới: ',' new words: ')}${np.words.slice(0,5).map(i=>esc(W[i].word)).join(', ')}…</div>
  <div class="row" style="margin-top:10px;font-size:13.5px"><span>${t('Từ mới hôm nay','New today')}: ${dn}/${G}</span></div><div class="bar" style="margin-top:6px;background:rgba(255,255,255,.28)"><div style="width:${Math.min(100,dn/G*100)}%;background:#fff"></div></div>
  <button class="btn w" data-a="learn" data-v="${np.id}" style="width:100%;margin-top:12px">${t('Học bài này','Start this lesson')}</button>
  ${due?`<button class="btn g" data-a="tab" data-v="review" style="width:100%;margin-top:4px;color:#fff">${t('Có '+due+' thẻ sẵn sàng để ôn ›',due+(due===1?' card is':' cards are')+' ready to review ›')}</button>`:''}</div>`
  :`<div class="card"><b>${t('Bạn đã học hết các gói hiện có.','You have learned every available pack.')}</b><div class="note">${t('Hãy tiếp tục ôn tập để củng cố những từ đã học.','Keep reviewing to strengthen the words you have learned.')}</div></div>`;
  const prog=`<div class="card"><div class="ser" style="font-size:19px;font-weight:700">${t('Bạn đang học đến đâu','Where you are')}</div>
  <div class="row" style="margin-top:10px"><div class="bar sp"><div style="width:${li.length/tot*100}%"></div></div><b class="note">${li.length}/${tot}</b></div>
  <p class="note" style="margin:8px 0 10px">${t('Đã gặp '+li.length+' trong '+tot+' từ, '+ps.filter(p=>packInfo(p).state==='done').length+'/'+ps.length+' gói đã học xong.','Met '+li.length+' of '+tot+' words, '+ps.filter(p=>packInfo(p).state==='done').length+'/'+ps.length+' packs finished.')}</p>
  <span class="chp st-learning">${stn('learning')} ${stc.learning||0}</span><span class="chp st-developing">${stn('developing')} ${stc.developing||0}</span><span class="chp st-reflex">${stn('reflex')} ${stc.reflex||0}</span>
  <p class="note" style="margin:10px 0 0">${t('Gợi ý chỉ để định hướng. Bạn có thể học bất kỳ gói nào, hoặc tra bất kỳ từ nào bằng nút kính lúp.','Suggestions are only guidance. You can study any pack, or look up any word with the magnifier.')}</p></div>`;
  return `
  <div class="top"><div class="ser sp" style="font-size:26px;font-weight:700">${pageTitle('Học','Learn')}</div></div>
  ${recentLessonCard(recent)}
  <div class="cols">${today}${prog}</div>
  <div class="lbl" style="margin:22px 0 8px">${t('Chủ đề và bài học','Topics and lessons')} (${ps.length})</div>
  <div class="seg wrap" role="group">${modes.map(m=>`<button data-a="study" data-v="${m[0]}" aria-pressed="${S.study===m[0]}" class="${S.study===m[0]?'on':''}">${m[1]}</button>`).join('')}</div>
  <p class="note" style="margin:6px 0 12px">${desc[S.study]}</p>
  <div class="pgrid">${ps.map(p=>packCard(p,np&&np.id===p.id)).join('')}</div>`;
}

const AI={
  mix:'<path d="M4 7h3l10 10h3M4 17h3l3-3M14 7h6M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  rec:'<circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.5 2.5 4.5-5.5"/>',
  lis:'<path d="M4 15v-3a8 8 0 0116 0v3"/><path d="M4 15h3v5H4zM20 15h-3v5h3z"/>',
  mean:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  recall:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5V15h8v-1.5A6 6 0 0012 3z"/>',
  ctx:'<path d="M4 6h16M4 12h6M14 12h6M4 18h16"/><path d="M10 12h4" stroke-width="4" opacity=".35"/>',
  gap:'<path d="M8 5H5v14h3M16 5h3v14h-3M9 15h6"/>',
  build:'<path d="M4 5h7v7H4zM13 12h7v7h-7zM13 5h7v4h-7z"/>',
  pic:'<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M5 17l5-5 3 3 2-2 4 4"/>',
  picr:'<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'
};
const aico=k=>`<span class="aic" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${AI[k]}</svg></span>`;
const GAP_OK=DATA.words.some(w=>(w.examples||[]).some(e=>e.gapApproved===true));
const HAS_FREQ=DATA.words.some(w=>w.frequency!=null||(w.freq&&w.freq!=='unknown'));
const PGROUPS=[[['Nhận diện','Recognition'],['rec','lis','pic']],[['Nhớ lại','Recall'],['mean','recall','picr']],[['Sử dụng','Usage'],['ctx','gap','build']]];
function actCard(a){
  const lock=ISPIC[a]&&picLearned().length<4;
  return `<button class="acard" data-a="pstart" data-k="practice" data-v="${a}" ${lock?'disabled':''}>${aico(a)}<span class="atx"><b>${actn(a)}</b><span class="note">${ACTS[a].d[EN()?1:0]}${a==='lis'&&S.audio===false?' · '+t('đang tắt âm thanh','audio is off'):''}${lock?' · '+t('học thêm từ có hình để mở','learn more words with pictures to unlock'):''}</span></span></button>`;
}
function practiceBody(){
  const n=learnedIds().length,rec=recommend();
  if(n<1)return `<div class="top"><div class="ser sp" style="font-size:26px;font-weight:700">${pageTitle('Luyện tập','Practice')}</div></div>
  <div class="card"><b>${t('Học một gói trước đã.','Learn a pack first.')}</b><div class="note">${t('Luyện tập dùng các từ bạn đã gặp.','Practice uses words you have met.')}</div><button class="btn p" data-a="tab" data-v="learn" style="width:100%;margin-top:10px">${t('Đến phần Học','Go to Learn')}</button></div>`;
  return `
  <div class="top"><div class="ser sp" style="font-size:26px;font-weight:700">${pageTitle('Luyện tập','Practice')}</div></div>
  <div class="pmenu">
  <div class="feat">${aico('mix')}<div class="atx"><div class="ser" style="font-size:22px;font-weight:700">${t('Luyện tập trộn','Mixed Practice')}</div>
  <div class="note" style="font-size:14.5px">${t('Bài luyện cá nhân hoá theo kỹ năng còn yếu của bạn.','Personalized practice based on your weaker skills.')}</div>
  <div class="note" style="margin-top:4px"><span class="chp">${t('Nên cải thiện','Focus')}: ${skn(rec.k)}</span> ${rec.why}</div></div>
  <button class="btn p fstart" data-a="pstart" data-k="practice" data-v="mix">${t('Bắt đầu','Start')}</button></div>
  ${PGROUPS.map(g=>`<section class="agroup" aria-label="${g[0][EN()?1:0]}"><h2 class="lbl">${g[0][EN()?1:0]}</h2><div class="agrid">${g[1].filter(x=>x!=='gap'||GAP_OK).map(actCard).join('')}</div></section>`).join('')}
  <section class="agroup"><h2 class="lbl">${t('Nhịp: luyện phản xạ có giờ','Reflex: timed practice')}</h2>
  <div class="card"><p class="note" style="margin:0">${t('Đúng và nhanh. Thời gian chỉ là bằng chứng về độ quen, không bị phạt.','Right and fast. Time is only evidence of fluency, never a penalty.')}</p>
  <div class="times">${[1,3,5].map(m=>`<button class="btn" data-a="nhip" data-v="${m}" ${n>=4?'':'disabled'}>${m}<small>${t('phút','min')}</small></button>`).join('')}</div>
  ${n<4?`<p class="note">${t('Học ít nhất 4 từ để mở Nhịp.','Learn at least 4 words to unlock Reflex.')}</p>`:''}</div></section></div>`;
}
function reviewBody(){
  const li=learnedIds(),due=li.filter(isDue);
  const weak=li.filter(i=>status(i)==='review').slice(0,6);
  return `
  <div class="top"><div class="ser sp" style="font-size:26px;font-weight:700">${pageTitle('Ôn tập','Review')}</div></div>
  <!--cols--><div class="big"><div class="ser" style="font-size:32px;font-weight:700">${due.length}</div><div style="font-size:15px">${due.length?t('từ sẵn sàng để ôn. Làm lúc nào cũng được.','words ready to review. Whenever suits you.'):t('Chưa có từ nào đến lúc ôn.','Nothing is ready to review yet.')} ${due.length?'':nextDueText()}</div>
  <button class="btn w" data-a="pstart" data-k="review" data-v="mix" ${due.length?'':'disabled'} style="width:100%;margin-top:12px">${t('Bắt đầu ôn','Start review')}</button></div>
  <p class="note" style="margin:8px 0 0">${t('Ôn tập dùng tiếng Anh trước. Gợi ý tiếng Việt hiện khi bạn bấm. Một lần đúng chưa đủ để coi là thành thạo.','Review is English-first. Vietnamese hints appear when you ask. One correct answer is never enough to count as fluent.')}</p>
  <div class="card" style="margin-top:12px"><div class="lbl">${t('Ưu tiên ôn','Review priority')}</div>
  ${weak.length?weak.map(i=>`<button class="wrow" data-a="word" data-v="${i}"><b class="ser">${esc(W[i].word)}</b><span class="note">${esc(short(W[i]))}</span></button>`).join(''):`<p class="note" style="margin:6px 0 0">${t('Chưa có từ nào bị trả lời sai gần đây.','No recently missed words.')}</p>`}</div>
  <div class="card" style="margin-top:12px"><div class="lbl">${t('Độ chính xác theo kỹ năng','Accuracy by skill')}</div>
  ${SK.map(k=>{const x=skillStats(k);return `<div class="row" style="margin-top:8px"><span style="width:118px;font-size:14px">${skn(k)}</span><div class="bar sp"><div style="width:${x.acc==null?0:x.acc*100}%"></div></div><b class="note" style="width:62px;text-align:right">${x.a?x.c+'/'+x.a:'–'}</b></div>`}).join('')}</div>`;
}

/* ---------- learn a pack ---------- */
let L=null;
const KNOWN_DAYS=14;
function learn(pid,review){
  const source=DATA.packs.find(x=>x.id===pid);
  if(!source)return;
  const p=review?{...source,words:source.words.filter(id=>S.learned[id])}:source;
  if(!p.words.length)return;
  const first=p.words.findIndex(id=>!S.learned[id]);
  /* Ôn lại chỉ đi qua các từ đã học, không thêm từ mới hoặc đổi tiến độ. */
  L={p,i:review?0:Math.max(0,first),got:[],fresh:review?false:first>=0,review:!!review,n:0,k:0};learnStep();
}
/* Lưu ngay từng từ để thoát giữa bài không mất tiến độ.
   "Đã biết": hẹn kiểm tra lại, không tính thành thạo và không tính vào từ mới hôm nay. */
function commitWord(id,known){
  if(S.learned[id])return;
  const now=Date.now(),p=Store.newProgress(now);
  if(known){p.known=true;p.s=KNOWN_DAYS;p.d=5;p.due=now+KNOWN_DAYS*86400000;L.k++}
  else{bump(1);L.n++}
  S.learned[id]=p;save();
}
function learnNext(known){
  commitWord(L.p.words[L.i],known);
  L.i++;
  while(L.fresh&&L.i<L.p.words.length&&S.learned[L.p.words[L.i]])L.i++;
  L.i<L.p.words.length?learnStep():learnDone();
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
  <div class="card q thc" style="margin-top:14px"><div class="w">${esc(w.word)}</div>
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
  theme(L.p);
  S.lastLesson={id:L.p.id,at:Date.now()};
  save();
  const met=L.n?t('Bạn đã gặp '+L.n+' từ mới. Giờ luyện phản xạ ngay để từ nào cũng nhanh lên.','You met '+L.n+' new words. Practise reflexes now so every word gets faster.'):L.fresh?'':t('Bạn đã xem lại gói này.','You revisited this pack.');
  const kn=L.k?' '+t(L.k+' từ bạn đã biết sẽ được kiểm tra lại sau '+KNOWN_DAYS+' ngày.',L.k+(L.k===1?' word':' words')+' you already know will be checked again in '+KNOWN_DAYS+' days.'):'';
  app.innerHTML=`<div style="padding-top:30px;text-align:center"><div class="ser" style="font-size:30px;font-weight:700">${t('Xong gói','Pack done:')} "${esc(pt(L.p))}"</div>
  <p class="note" style="font-size:15px">${met}${kn}</p>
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
  // Timed Reflex uses only prompts with a single, directly supported answer.
  // Phrase-only gaps can accept several grammatically valid distractors
  // (e.g. "this _____": week / year), so keep gap exercises out of this mode
  // until each item has been individually authored and validated.
  let types=['e2v','v2e'];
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
  if(!ok)N.pending.push({id:q.id,after:N.n+3});
  record(q.id,SKILL[q.t],ok,{act:q.t,ms:ok?t:null,hint:q.hint,ans:choice,kind:'pr',reflex:true});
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
  const list=ACT_OF[sk].filter(x=>(x!=='gap'||GAP_OK)&&(!ISPIC[x]||picOk(id)));return list[Math.random()*list.length|0];
}
function buildP(id,act){
  const w=W[id],d=dws(w),re=wre(w);
  const ex=w.examples.find(e=>re.test(e.en));
  // Sentence completion is opt-in per example after grammar and answer uniqueness review.
  if(act==='gap'&&(!ex||ex.gapApproved!==true))act='ctx';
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
  if(ISPIC[act]){
    const ds=picOk(id)?picDistract(id):null;
    if(!ds)act=act==='pic'?'rec':'mean';
    else if(act==='pic'){
      return {id,act,sk:'rec',kind:'choice',pic:true,right:w.word,opts:shuffle([w.word,...ds.map(i=>W[i].word)]),
        prompt:`<div class="pic-big" role="img" aria-label="${t('Hình cần đoán','Picture to guess')}">${picHtml(id)}</div><div class="s">${t('Hình này là từ nào?','Which word is this picture?')}</div>`};
    }else return {id,act,sk:'rcl',kind:'choice',pic:true,right:id,opts:shuffle([id,...ds]),
        prompt:`<div class="w">${esc(w.word)}</div><div style="margin-top:8px"><button class="snd" data-a="say" data-v="${esc(w.word)}" aria-label="${t('Nghe','Listen')}">${ICON.snd}</button></div><div class="s" style="margin-top:6px">${t('Chọn hình đúng','Pick the matching picture')}</div>`};
  }
  const q={id,act,sk:ACTS[act].sk,kind:'choice'};
  const ch=(right,items)=>{q.right=right;q.opts=shuffle([...new Set([right,...items])].slice(0,4))};
  if(act==='mean'){ch(short(w),d.map(short));q.prompt=`<div class="w">${esc(w.word)}</div><div style="margin-top:8px"><button class="snd" data-a="say" data-v="${esc(w.word)}" aria-label="${t('Nghe','Listen')}">${ICON.snd}</button></div>`}
  else if(act==='lis'){ch(short(w),d.map(short));q.prompt=`<button class="snd" data-a="say" data-v="${esc(w.word)}" style="width:84px;height:84px" aria-label="${t('Nghe','Listen')}">${ICON.snd.replace(/26/g,'38')}</button><div class="s">${t('Nghe và chọn nghĩa','Listen and choose the meaning')}</div>`}
  else if(act==='rec'){ch(w.word,d.map(x=>x.word));q.prompt=`<div class="v d">${esc(short(w))}</div><div class="s">${t('Từ nào khớp nghĩa này?','Which word matches this meaning?')}</div>`}
  else if(act==='ctx'){ch(short(w),d.map(short));q.prompt=`<div class="sent">${esc(ex.en).replace(re,m=>'<b class="hl">'+m+'</b>')}</div><div class="s">${t('Từ in đậm có nghĩa là gì?','What does the bold word mean?')}</div>`}
  else if(act==='gap'){
    const match=ex.en.match(re);
    const answer=match?match[0]:w.word;
    ch(answer,d.map(x=>x.word));
    q.prompt=`<div class="sent">${esc(ex.en).replace(re,'_____')}</div><div class="s">${t('Điền từ còn thiếu','Fill in the missing word')}</div>`;
  }
  else if(act==='recall'){q.kind='recall';q.prompt=`<div class="v d">${esc(short(w))}</div>`}
  return q;
}
function pStart(kind,act){
  if(act==='lis'&&S.audio!==true){
    if(S.audio===null&&synth){askAudio(()=>pStart(kind,act));return}
    toast(t('Bài nghe cần bật âm thanh.','Listening needs audio turned on.'));return;
  }
  const ids=learnedIds();ids.forEach(i=>Sched.init(S.learned[i],Date.now()));
  let pool=kind==='review'?ids.filter(isDue):ids;
  if(ISPIC[act]){pool=pool.filter(picOk);if(pool.length<4){toast(t('Học thêm ít nhất 4 từ có hình để mở bài này.','Learn at least 4 words that have pictures to unlock this.'));return}}
  if(!pool.length){toast(t('Chưa có từ nào để luyện.','No words to practise yet.'));return}
  const skill=act==='mix'?null:ACTS[act].sk;
  const score=i=>{const p=S.learned[i];if(kind==='review')return (status(i)==='review'?-2:0)+(p.due||0)/1e13;const x=skill&&p.sk&&p.sk[skill];return (x&&x.a?x.c/x.a:0)+Math.random()*.4};
  const sorted=[...pool].sort((a,b)=>score(a)-score(b));
  let take=sorted.slice(0,kind==='review'?REVIEW_SIZE:10);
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
  stopRec();
  const q=P.cur=buildP(P.ids[P.i],P.acts[P.i]);
  const w=W[q.id];
  const body=q.kind==='choice'?`<div class="opts${q.act==='picr'?' pics':''}">${q.opts.map((o,k)=>q.act==='picr'?`<button class="opt pic" data-a="pans" data-v="${o}" aria-label="${t('Hình','Picture')} ${k+1}">${picHtml(o)}</button>`:`<button class="opt" data-a="pans" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`
   :q.kind==='build'?`<div class="slots" id="slots" aria-live="polite"></div><div class="bank" id="bank"></div><button class="btn p" data-a="bcheck" id="bchk" disabled style="width:100%;margin-top:12px">${t('Kiểm tra','Check')}</button>`
   :recallHtml();
  // Mixed Practice shows the mapped word emoji as a visual cue; dedicated picture tasks keep their own image prompt.
  const mixEmoji=P.act==='mix'&&!q.pic&&S.emo&&w.icon
    ? `<div class="mix-emoji" aria-hidden="true" style="font-size:48px;line-height:1.1;margin:0 auto 10px">${ico(w)}</div>`
    : '';
  app.innerHTML=`
  <div class="top"><button class="x" data-a="pquit" aria-label="${t('Đóng','Close')}">×</button><div class="bar sp"><div style="width:${P.i/P.ids.length*100}%"></div></div><b class="note">${P.i+1} / ${P.ids.length}</b></div>
  <div class="note" style="text-align:center">${actn(q.act)} · ${skn(q.sk)}</div>
  <div class="q" id="pq">${mixEmoji}${q.prompt}</div>
  ${body}
  ${PR()?`<button class="btn g" data-a="phint" id="hb" style="width:100%;margin-top:6px">${t('Gợi ý tiếng Việt','Vietnamese hint')}</button>`:''}
  <div class="hintbox" id="hw" hidden></div><div class="fb" id="fb"></div><div id="pnext"></div>`;
  if(q.kind==='build')bRender();
  if(S.audio===true&&(q.act==='lis'||q.act==='mean'||q.act==='picr'))speak(w.word);
}

/* ---------- Active Recall: Think / Speak / Type, dùng chung một bộ kiểm tra đáp án ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const MIC='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>';
const NUMW=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const normA=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
const normS=x=>normA(x).split(' ').map(k=>/^\d+$/.test(k)&&NUMW[+k]?NUMW[+k]:k).join(' ');
function acceptedOf(w){
  const set=new Set(),add=x=>{const n=normA(x);if(n)set.add(n)};
  add(w.word);(w.accepted||[]).forEach(add);
  String(w.word).split(/\s*(?:\/|\bor\b)\s*/).forEach(add);add(String(w.word).replace(/\([^)]*\)/g,' '));
  if(/^v/.test(w.pos||''))[...set].forEach(a=>set.add('to '+a));
  return [...set];
}
let OWN=null;
const ownerOf=n=>{if(!OWN){OWN={};DATA.words.forEach(w=>acceptedOf(w).forEach(a=>{(OWN[a]=OWN[a]||new Set()).add(w.id)}))}return OWN[n]};
/* trả về {k:'correct'|'close'|'incorrect',heard}. Gần đúng chỉ khi chưa khớp một từ KHÁC trong kho. */
function judgeAnswer(texts,w){
  const acc=acceptedOf(w),list=texts.map(x=>[x,normS(x)]).filter(x=>x[1]);
  for(const [raw,n] of list)if(acc.includes(n))return {k:'correct',heard:raw};
  for(const [raw,n] of list){
    const o=ownerOf(n);if(o&&[...o].some(i=>i!==w.id))continue;
    for(const a of acc){if(a.length<4||n.length<3)continue;if(lev(n,a,a.length>=9?2:1)<=(a.length>=9?2:1))return {k:'close',heard:raw}}
  }
  return {k:'incorrect',heard:list.length?list[0][0]:''};
}
function recallHtml(){
  return `<div id="rans" class="rbox">
  <p class="note rhelp">${t('Nghĩ ra từ tiếng Anh, hoặc nói hay gõ câu trả lời.','Think of the English word, or say or type your answer.')}</p>
  ${SR?`<button class="btn p mic" id="mic" data-a="rspeak" data-state="idle" aria-describedby="micst"><span class="micic">${MIC}</span><span class="mict"><b>${t('Nói','Speak')}</b><small>${t('Đọc to từ tiếng Anh','Say the English word aloud')}</small></span></button><div class="micst note" id="micst" role="status" aria-live="polite"></div>`
  :`<p class="note">${t('Trình duyệt này chưa hỗ trợ nhận giọng nói. Bạn có thể gõ hoặc xem đáp án.','Speech recognition is not supported in this browser. You can type or show the answer.')}</p>`}
  <div class="rrow"><button class="btn sec" data-a="rtype">${t('Gõ câu trả lời','Type your answer')}</button><button class="btn g" data-a="rshow">${t('Xem đáp án','Show answer')}</button></div>
  <div id="rtypebox"></div></div>`;
}
let REC=null,RTO=null;
function stopRec(){clearTimeout(RTO);if(REC){const r=REC;REC=null;r.onresult=r.onerror=r.onend=null;try{r.abort()}catch(e){}}}
function setMic(state,msg){const m=$('#mic');if(m)m.dataset.state=state;const s=$('#micst');if(s)s.textContent=msg||''}
function fbBox(kind,o){
  o=o||{};const w=P&&P.cur?W[P.cur.id]:null;
  const M={correct:[t('Đúng rồi! Làm tốt lắm.','Correct! Well done.'),'ok'],close:[t('Gần đúng rồi! Xem lại một chút nhé.','Almost there! Take another look.'),'near'],incorrect:[t('Chưa đúng. Cùng học từ này nhé.','Not quite. Let’s learn this word.'),'no'],failed:[o.msg||t('Chưa nhận ra câu trả lời của bạn. Hãy thử lại.','We couldn’t recognize your answer. Please try again.'),'near']}[kind];
  return `<div class="fbx ${M[1]}" role="status"><b>${M[0]}</b>${o.heard?`<div class="fbl">${o.method==='speak'?t('Bạn nói','You said'):t('Bạn gõ','You wrote')}: <b>${esc(o.heard)}</b></div>`:''}${o.exp&&w?`<div class="fbl">${t('Đáp án','Answer')}: <b class="ser" style="font-size:20px">${esc(w.word)}</b> <span class="note">${esc(gloss(w))}</span></div>`:''}${o.note?`<div class="note" style="margin-top:4px">${o.note}</div>`:''}${o.btns||''}</div>`;
}
function recAnswer(texts,method){
  const q=P&&P.cur;if(!q||q.done||q.kind!=='recall')return;
  const w=W[q.id],r=judgeAnswer(texts,w),fb=$('#fb');
  q.method=method;
  if(r.k==='correct'){
    if(q.retry)q.hint=true;
    q.fbHtml=fbBox('correct',{exp:true,heard:r.heard,method,note:method==='speak'?t('Đã nhận ra từ bạn nói. Đây chưa phải điểm phát âm.','We recognised the word you said. This is not a pronunciation score.'):''});
    if(method==='speak')setMic('success',t('Đã nghe: ','Heard: ')+r.heard);
    pFinish(true);
  }else if(r.k==='close'){
    q.tried=true;q.retry=true;q.last=r.heard;
    fb.innerHTML=fbBox('close',{heard:r.heard,exp:true,method,btns:`<div class="rrow" style="margin-top:10px"><button class="btn p" data-a="rretry">${t('Thử lại','Try again')}</button><button class="btn g" data-a="rshow">${t('Xem đáp án','Show answer')}</button></div>`});
    if(method==='speak')setMic('idle','');
  }else{
    q.tried=true;q.last=r.heard;
    q.fbHtml=fbBox('incorrect',{heard:r.heard,exp:true,method});
    if(method==='speak')setMic('error',t('Chưa khớp','Not matched'));
    pFinish(false);
  }
}
function recFailed(kind){
  const q=P&&P.cur;if(!q||q.done)return;
  const MS={denied:t('Micro đang bị chặn. Hãy cho phép micro trong cài đặt trình duyệt, hoặc gõ câu trả lời.','Microphone access is blocked. Allow it in your browser settings, or type your answer.'),
    network:t('Không kết nối được dịch vụ nhận giọng nói. Kiểm tra mạng, hoặc gõ câu trả lời.','Could not reach the speech service. Check your connection, or type your answer.'),
    nomic:t('Không tìm thấy micro. Bạn có thể gõ câu trả lời.','No microphone found. You can type your answer.'),
    unsupported:t('Trình duyệt này chưa hỗ trợ nhận giọng nói.','Speech recognition is not supported here.')};
  const hard=kind in MS;
  setMic('error',t('Không nhận ra','Not recognised'));
  $('#fb').innerHTML=fbBox('failed',{msg:MS[kind],btns:`<div class="rrow" style="margin-top:10px">${hard?'':`<button class="btn p" data-a="rspeak">${t('Nói lại','Speak again')}</button>`}<button class="btn sec" data-a="rtype">${t('Gõ câu trả lời','Type your answer')}</button><button class="btn g" data-a="rshow">${t('Xem đáp án','Show answer')}</button></div>`});
}
function speakStart(){
  const q=P&&P.cur;if(!q||q.done)return;
  if(!SR)return recFailed('unsupported');
  if(REC){const r=REC;try{r.stop()}catch(e){}return}
  try{synth&&synth.cancel()}catch(e){}
  $('#fb').innerHTML='';q.method='speak';
  const r=new SR();REC=r;let got=false,err='';
  r.lang='en-US';r.interimResults=false;r.continuous=false;r.maxAlternatives=5;
  r.onstart=()=>setMic('listening',t('Đang nghe… hãy nói từ tiếng Anh','Listening… say the English word'));
  r.onresult=e=>{got=true;clearTimeout(RTO);setMic('processing',t('Đang xử lý…','Processing…'));const alts=[...e.results[0]].map(a=>a.transcript);REC=null;recAnswer(alts,'speak')};
  r.onerror=e=>{err=e.error||'error'};
  r.onend=()=>{clearTimeout(RTO);if(REC===r)REC=null;if(got)return;
    recFailed(err==='not-allowed'||err==='service-not-allowed'?'denied':err==='network'?'network':err==='audio-capture'?'nomic':'')};
  RTO=setTimeout(()=>{if(REC===r){try{r.stop()}catch(e){}}},9000);
  setMic('listening',t('Đang nghe…','Listening…'));
  try{r.start()}catch(e){REC=null;recFailed('')}
}
function typeOpen(){
  const q=P&&P.cur;if(!q||q.done)return;
  stopRec();setMic('idle','');q.method='type';
  const bx=$('#rtypebox');if(!bx)return;
  if(!$('#rin'))bx.innerHTML=`<form id="rform" class="tform" autocomplete="off"><input id="rin" type="text" enterkeyhint="done" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="${t('Gõ câu trả lời...','Type your answer...')}" aria-label="${t('Câu trả lời của bạn','Your answer')}"><button class="btn p" type="submit">${t('Kiểm tra','Check answer')}</button></form>`;
  const i=$('#rin');i.focus();setTimeout(()=>{try{i.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}},300);
}
function typeCheck(){
  const q=P&&P.cur,i=$('#rin');if(!q||q.done||!i)return;
  const v=i.value.trim();if(!v){i.focus();return}
  recAnswer([v],'type');
}
function pFinish(ok){
  const q=P.cur;if(q.done)return;q.done=true;
  record(q.id,q.sk,ok,{act:q.act,hint:q.hint,kind:P.kind==='review'?'rv':'pr',m:q.kind==='recall'?(q.method||'think'):null});
  stopRec();if(q.kind==='recall')document.querySelectorAll('#rans button,#rans input').forEach(x=>{x.disabled=true});
  P.n++;if(ok)P.ok++;else P.miss.push(q.id);
  const b=P.bySk[q.sk]=P.bySk[q.sk]||{a:0,c:0};b.a++;if(ok)b.c++;
  const w=W[q.id],fb=$('#fb');
  const hb=$('#hb');if(hb)hb.hidden=true;
  if(q.fbHtml)fb.innerHTML=q.fbHtml;
  else if(ok)fb.innerHTML=`<b style="color:var(--grn)">✓ ${t('Đúng','Correct')}</b>${q.pic?`<br><span class="ser pic-fb" style="font-size:18px;color:var(--ink)">${picHtml(q.id)} ${esc(w.word)} = ${esc(gloss(w))}</span>`:''}`;
  else fb.innerHTML=`<b style="color:var(--red)">✗ ${t('Chưa đúng','Not quite')}</b><br><span class="ser" style="font-size:18px;color:var(--ink)">${q.pic?picHtml(q.id):ico(w)} ${esc(w.word)} = ${esc(gloss(w))}</span>${q.kind==='build'?`<br><span class="ser" style="font-size:17px">${esc(q.sent)}</span>`:''}`;
  if(ok&&!q.hint&&q.kind!=='recall')setTimeout(()=>{if(P&&P.cur===q)pNext()},q.pic?1400:700);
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
  <button class="btn p" data-a="pstart" data-k="${P.kind}" data-v="${P.act}" style="width:100%;margin-top:12px" ${P.kind==='review'&&!dueCount()?'disabled':''}>${t('Làm tiếp','Go again')}</button>
  <button class="btn g" data-a="tab" data-v="${back}" style="width:100%;margin-top:6px">${t('Xong','Done')}</button>`;
  P=null;
}

/* ---------- placement test ---------- */
let T=null;
function tstart(){
  T={n:0,total:25,theta:2,used:new Set(),stat:BIN.map(()=>({a:0,r:0,wrong:0,skip:0})),hist:[],cur:null};
  tnext();
}
function tnext(){
  if(T.n>=T.total)return tdone();
  // Chọn câu gần với năng lực ước lượng hiện tại; không tăng/giảm cứng một bậc sau mỗi câu.
  const target=Math.max(0,Math.min(7,Math.round(T.theta)));
  let pool=BANK.filter(q=>q.bin===target&&!T.used.has(q.w));
  if(!pool.length)pool=BANK.filter(q=>!T.used.has(q.w)&&Math.abs(q.bin-target)<=1);
  if(!pool.length)pool=BANK.filter(q=>!T.used.has(q.w));
  if(!pool.length)return tdone();
  const q=pool[Math.random()*pool.length|0];T.used.add(q.w);
  const right=q.vi,opts=shuffle([right,...q.d]);T.cur={q,right,bin:q.bin};
  app.innerHTML=`
  <div class="top"><button class="x" data-a="home">×</button><div class="bar sp"><div style="width:${T.n/T.total*100}%"></div></div><b class="note">${T.n+1} / ${T.total}</b></div>
  <p class="note" style="font-size:15px;margin:0">${t('Chọn nghĩa đúng. Nếu chưa chắc, hãy chọn “Tôi không biết” thay vì đoán.','Choose the correct meaning. If you are unsure, select “I don’t know” rather than guessing.')}</p>
  <div class="q"><div class="w">${esc(q.w)}</div><div style="margin-top:10px"><button class="snd" data-a="say" data-v="${esc(q.w)}" aria-label="${t('Nghe','Listen')}">${ICON.snd}</button></div></div>
  <div class="opts">${opts.map(o=>`<button class="opt" data-a="tans" data-v="${esc(o)}">${esc(o)}</button>`).join('')}
  <button class="opt dash" data-a="tans" data-v="">${t('Tôi không biết','I don’t know')}</button></div>`;
}
function tanswer(v){
  const c=T.cur;if(!c)return;
  const ok=v!==''&&v===c.right;
  const outcome=ok?'correct':v===''?'skip':'wrong';
  const stat=T.stat[c.bin];
  stat.a++;
  if(ok)stat.r++;
  else if(outcome==='skip')stat.skip++;
  else stat.wrong++;
  T.hist.push({bin:c.bin,outcome});
  T.n++;
  // Mô hình Rasch giản lược có hiệu chỉnh xác suất đoán đúng 1/4.
  // "Tôi không biết" được tính như trả lời sai; nếu bỏ qua, người chưa biết gì vẫn bị xếp A2.
  const expected=0.25+0.75/(1+Math.exp(-1.15*(T.theta-c.bin)));
  const gain=0.75/Math.sqrt(1+T.n/18);
  const delta=gain*((ok?1:0)-expected);
  T.theta=Math.max(0,Math.min(7.99,T.theta+delta));
  T.cur=null;
  tnext();
}
function testEstimate(){
  const est=Math.max(0,Math.min(7.99,T.theta));
  const idx=Math.min(7,Math.floor(est)),frac=est-idx;
  let known=0;
  for(let i=0;i<idx;i++)known+=BIN[i];
  known+=BIN[idx]*frac;
  const counts=T.hist.reduce((a,x)=>{a[x.outcome]++;return a},{correct:0,skip:0,wrong:0});
  return {est,idx,level:LV[idx],vocab:Math.min(3000,Math.round(known/50)*50),counts};
}
function tdone(){
  const e=testEstimate();T.res=e;
  const rows=T.stat.map((s,i)=>({i,s})).filter(x=>x.s.a);
  app.innerHTML=`<div style="padding-top:16px;text-align:center"><div class="lbl">${t('Kết quả đánh giá','Assessment result')}</div>
  <div class="ser" style="font-size:40px;font-weight:700;margin:8px 0">${t('Mức','Level')} ${e.level}</div>
  <p style="font-size:16px;line-height:1.5;margin:0">${t('Bạn quen khoảng','You are familiar with about')} <b>${e.vocab.toLocaleString(EN()?'en-GB':'vi-VN')}</b> ${t('trong 3.000 từ.','of the 3,000 words.')}</p>
  <p class="note" style="margin:8px 0 0">${t('Đúng: ','Correct: ')}${e.counts.correct} · ${t('Không biết: ','Don’t know: ')}${e.counts.skip} · ${t('Sai: ','Wrong: ')}${e.counts.wrong}</p>
  <p class="note" style="margin:6px 0 0">${t('Ước lượng dựa trên 25 câu, có tính đến độ khó và mức độ chắc chắn trong câu trả lời. Đây là gợi ý điểm bắt đầu, không phải chứng nhận trình độ tiếng Anh.','Estimate based on 25 questions, accounting for item difficulty and response certainty. It suggests a starting point; it is not a certification of overall English proficiency.')}</p></div>
  <div class="card" style="margin-top:16px"><div class="lbl">${t('Bạn trả lời đúng theo từng bậc','Your correct answers at each level')}</div>
  ${rows.map(x=>`<div class="row" style="margin-top:8px"><span style="width:92px;font-size:14px">${LV[x.i]} ${x.i%2?t('(khó hơn)','(harder)'):t('(dễ hơn)','(easier)')}</span><div class="bar sp"><div style="width:${x.s.r/x.s.a*100}%"></div></div><b class="note" style="width:36px;text-align:right">${x.s.r}/${x.s.a}</b></div>`).join('')}</div>
  <button class="btn p" data-a="tuse" style="width:100%;margin-top:14px">${t('Bắt đầu học từ mức','Start learning at level')} ${e.level}</button>
  <button class="btn g" data-a="lvlchoose" style="width:100%;margin-top:6px">${t('Chọn mức học khác','Choose a different study level')}</button>
  <button class="btn g" data-a="tstart" style="width:100%;margin-top:6px">${t('Làm lại bài kiểm tra','Retake the test')}</button>`;
}
function applyLevel(level,vocab,self){
  S.placement={level,vocab:vocab||0,self:!!self};
  S.pref=level; /* chỉ gợi ý nơi bắt đầu, không đánh dấu từ nào là đã biết */
  S.onb=true;save();
}
function chooseStudyLevel(){
  const current=S.pref||(S.placement&&S.placement.level)||'A1';
  app.innerHTML=`<div class="top"><button class="btn g" data-a="home">← ${t('Quay lại','Back')}</button><div class="ser sp" style="font-size:24px;font-weight:700">${t('Chọn mức muốn học','Choose your study level')}</div></div>
  <p class="note" style="font-size:15px;line-height:1.5">${t('Bạn có thể chọn mức khác với kết quả kiểm tra, hoặc quay về A1 để học từ đầu. Việc đổi mức không xóa từ đã học, trạng thái thành thạo hay lịch ôn tập.','You can choose a different level from your test result, or return to A1 and start from the beginning. Changing levels does not erase learned words, fluent status or review schedules.')}</p>
  <div class="card" style="margin-top:14px"><div class="lbl">${t('Mức học hiện tại: ','Current study level: ')}<b>${current}</b></div>
  ${[['A1',t('Từ đầu · Mới bắt đầu','Start from the beginning · Beginner')],['A2',t('Cơ bản','Basic')],['B1',t('Trung cấp','Intermediate')],['B2',t('Khá','Upper-intermediate')]].map(x=>`<button class="lv" data-a="lvlselect" data-v="${x[0]}" aria-pressed="${current===x[0]}"><b>${x[0]}</b><span style="font-weight:700;font-size:16px">${x[1]}</span>${current===x[0]?'<span class="note">✓</span>':''}</button>`).join('')}</div>
  <p class="note" style="margin-top:12px">${t('Đây là lựa chọn nơi bắt đầu và gợi ý gói học tiếp theo; bạn vẫn có thể tra cứu và học từ ở các mức khác.','This changes your suggested starting point and next lesson; you can still look up and study words from other levels.')}</p>`;
}

let nhipOnly=null;

/* ---------- events ---------- */
const keep=fn=>{const y=window.scrollY;fn();window.scrollTo(0,y)};
document.addEventListener('change',e=>{
  const sl=e.target.closest&&e.target.closest('select[data-k]');if(!sl)return;
  const k=sl.dataset.k;
  if(k==='goal'){S.newGoal=+sl.value;save();keep(()=>renderTab(S.tab));return}
});
document.addEventListener('change',e=>{
  const sl=e.target.closest&&e.target.closest('select[data-dk]');if(!sl)return;
  DQ[sl.dataset.dk]=sl.value;DQ.n=50;dUpdate();
});
document.addEventListener('input',e=>{
  if(!e.target||e.target.id!=='dq')return;
  DQ.q=e.target.value;DQ.n=50;const c=$('.sclr');if(c)c.hidden=!DQ.q;
  const r=$('#dres');if(r&&DQ.q.trim())r.innerHTML=`<p class="note" style="margin:8px 0">${t('Đang tìm…','Searching…')}</p>`;
  clearTimeout(DT);DT=setTimeout(()=>dUpdate('res'),120);
});
window.matchMedia('(min-width:1024px)').addEventListener('change',()=>{if(DOPEN)dUpdate()});
document.addEventListener('submit',e=>{if(e.target&&e.target.id==='rform'){e.preventDefault();typeCheck()}});
window.addEventListener('popstate',()=>{if(DOPEN)closeDict()});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(document.querySelector('.wm'))closeWord();else if(DOPEN){if(history.state&&history.state.dict)history.back();else closeDict()}
});
document.addEventListener('click',e=>{
  if(e.target.classList&&e.target.classList.contains('wm')){e.target.remove();return}
  const b=e.target.closest('[data-a]');if(!b)return;
  const a=b.dataset.a,v=b.dataset.v;
  if(a==='home'){stopN();home()}
  else if(a==='tab')renderTab(v);
  else if(a==='settings'){settingsReturn=S.tab==='settings'?'home':S.tab;renderTab('settings')}
  else if(a==='settingsback')renderTab(settingsReturn);
  else if(a==='dict')openDict();
  else if(a==='dback'){if(history.state&&history.state.dict)history.back();else closeDict()}
  else if(a==='dclr'){DQ.q='';DQ.n=50;const i=$('#dq');if(i){i.value='';i.focus()}dUpdate('res')}
  else if(a==='dfo'){DQ.fo=!DQ.fo;dUpdate()}
  else if(a==='dview'){DQ.view=v;DQ.n=50;dUpdate()}
  else if(a==='dlv'||a==='dst'){const k=a==='dlv'?'lv':'st',i=DQ[k].indexOf(v);if(i<0)DQ[k].push(v);else DQ[k].splice(i,1);DQ.n=50;dUpdate()}
  else if(a==='dreset'){DQ.lv=[];DQ.st=[];DQ.pos='';DQ.topic='';DQ.n=50;dUpdate()}
  else if(a==='dmore'){DQ.n+=50;dUpdate('res')}
  else if(a==='dsel'){DQ.sel=v;if(isDesk())dUpdate('res');else openWord(v)}
  else if(a==='prio')togglePrio(v);
  else if(a==='learn1')learnWords([v]);
  else if(a==='prac1')pStartIds([v]);
  else if(a==='dpl'){const ids=prioIds().filter(i=>!S.learned[i]).slice(0,10);if(ids.length)learnWords(ids)}
  else if(a==='dpp')pStartIds(prioIds().filter(i=>S.learned[i]));
  else if(a==='lm')keep(()=>{S.lm=v;save();renderTab(S.tab)});
  else if(a==='emo')keep(()=>{S.emo=!S.emo;S.emoSet=true;save();renderTab(S.tab)});
  else if(a==='study')keep(()=>{S.study=v;save();renderTab('learn')});
  else if(a==='word')openWord(v);
  else if(a==='mclose'){const m=document.querySelector('.wm');if(m)m.remove()}
  else if(a==='tr'){const w=b.nextElementSibling;if(w){w.hidden=!w.hidden;b.textContent=w.hidden?t('Hiện bản dịch','Show translation'):t('Ẩn bản dịch','Hide translation')}}
  else if(a==='pstart')pStart(b.dataset.k,v);
  else if(a==='pquit'){stopRec();P=null;home()}
  else if(a==='pnext')pNext();
  else if(a==='pans'){const q=P&&P.cur;if(!q||q.done)return;const ok=v===q.right;document.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.v===q.right)x.classList.add('ok');else if(x===b)x.classList.add('no')});document.querySelectorAll('.opt.pic').forEach(x=>x.setAttribute('aria-label',W[x.dataset.v].word));pFinish(ok)}
  else if(a==='phint'){const q=P&&P.cur;if(!q)return;q.hint=true;const h=$('#hw');h.textContent=q.kind==='build'?q.vi:W[q.id].sense.vi;h.hidden=false;b.hidden=true}
  else if(a==='nhint'){const q=N&&N.cur;if(!q||q.locked)return;q.hint=true;const h=$('#nh');h.textContent=W[q.id].sense.vi;h.hidden=false;b.hidden=true}
  else if(a==='btok'){const q=P&&P.cur;if(!q||q.done)return;const x=q.bank.find(y=>y.i===+v);if(x&&!q.ans.some(z=>z.i===x.i)){q.ans.push(x);bRender()}}
  else if(a==='atok'){const q=P&&P.cur;if(!q||q.done)return;q.ans=q.ans.filter(z=>z.i!==+v);bRender()}
  else if(a==='bcheck'){const q=P&&P.cur;if(!q||q.done)return;const ok=q.ans.map(x=>x.t).join(' ')===q.sent;document.querySelectorAll('.tok').forEach(x=>x.disabled=true);pFinish(ok)}
  else if(a==='rspeak')speakStart();
  else if(a==='rtype')typeOpen();
  else if(a==='rretry'){const q=P&&P.cur;if(!q||q.done)return;$('#fb').innerHTML='';if(q.method==='type'){const i=$('#rin');if(i){i.focus();i.select()}}else speakStart()}
  else if(a==='rshow'&&P&&P.cur&&P.cur.tried&&!P.cur.done){const q=P.cur;stopRec();q.fbHtml=fbBox('incorrect',{heard:q.last,exp:true,method:q.method});pFinish(false)}
  else if(a==='rshow'){const q=P&&P.cur;if(!q)return;const w=W[q.id];$('#rans').innerHTML=`<div class="card thc" style="margin-top:6px;text-align:center"><div class="ser" style="font-size:34px;font-weight:700">${esc(w.word)}</div><div class="note" style="font-size:15px">${esc(gloss(w))}</div></div><div class="row" style="gap:10px;margin-top:10px"><button class="btn sp" style="background:var(--chipbg)" data-a="rres" data-v="0">${t('Chưa nhớ','Not yet')}</button><button class="btn p sp" data-a="rres" data-v="1">${t('Đã nhớ','I remembered')}</button></div>`;if(S.audio===true)speak(w.word)}
  else if(a==='rres'){const q=P&&P.cur;if(!q||q.done)return;document.querySelectorAll('#rans button').forEach(x=>x.disabled=true);pFinish(v==='1')}
  else if(a==='lvl'){
    if(v==='test'){tstart();return}
    if(v==='skip'){S.onb=true;save();home();return}
    applyLevel(v,0,true);toast(v==='A1'?t('Bắt đầu từ A1','Starting from A1'):t('Đã gợi ý bắt đầu từ '+v+'. Mọi từ vẫn ở trạng thái Mới cho đến khi bạn học.','Suggested start: '+v+'. Every word stays New until you study it.'));home()}
  else if(a==='tstart')tstart();
  else if(a==='lvlchoose')chooseStudyLevel();
  else if(a==='lvlselect'){
    if(T&&T.res)S.placement={level:T.res.level,vocab:T.res.vocab,self:false};
    else if(!S.placement)S.placement={level:v,vocab:0,self:true};
    else if(S.placement.self)S.placement.level=v;
    S.pref=v;S.onb=true;save();T=null;
    toast(t('Đã chọn mức học ','Study level selected: ')+v);home();
  }
  else if(a==='tans')tanswer(v);
  else if(a==='tuse'){applyLevel(T.res.level,T.res.vocab,false);toast(t('Đã lưu mức ','Level saved: ')+T.res.level);T=null;home()}
  else if(a==='learn')learn(v);
  else if(a==='reviewLesson')learn(v,true);
  else if(a==='say')speak(v);
  else if(a==='guess'){const ok=v!==''&&v===b.dataset.r;document.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.v===b.dataset.r)x.classList.add('ok');else if(x===b)x.classList.add('no')});setTimeout(()=>learnReveal(ok),ok?380:800)}
  else if(a==='known'){const had=!!S.learned[L.p.words[L.i]];learnNext(true);if(!had)toast(t('Sẽ kiểm tra lại sau '+KNOWN_DAYS+' ngày','Will check again in '+KNOWN_DAYS+' days'))}
  else if(a==='lnext')learnNext(false);
  else if(a==='nhip')nhip(+v);
  else if(a==='ans')answer(v);
  else if(a==='nhipquit'){stopN();home()}
    else if(a==='shift'){shiftDays(+v);toast(t('Đã tua '+v+' ngày','Skipped ahead '+v+(v==='1'?' day':' days')));home()}
  else if(a==='audio')keep(()=>{S.audio=S.audio===true?false:true;save();renderTab(S.tab)})
  else if(a==='export'){const b=new Blob([Store.exportData()],{type:'application/json'}),u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download='vocabulary-reflex-'+dkey()+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
  else if(a==='reset'){if(confirm(t('Xoá toàn bộ tiến độ? Hãy tải bản sao lưu trước nếu cần. Không thể hoàn tác.','Delete ALL progress? Export a backup first if needed. This cannot be undone.'))){S=Store.reset({lm:S.lm,emo:S.emo,hints:S.hints,newGoal:S.newGoal,audio:S.audio,study:S.study});S.onb=false;save();location.reload()}}
  else if(a==='dlbk'){const raw=Store.rawBackup()||(Store.error&&Store.error.raw)||'';const b=new Blob([raw],{type:'application/json'}),u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download='vocabulary-reflex-backup.json';document.body.appendChild(l);l.click();l.remove()}
  else if(a==='ro'){Store.proceedReadonly();S=Store.state;home()}
});
window.__dbg={P:()=>P,judge:(t,id)=>judgeAnswer(t,W[id]),S:()=>S,home,learn,renderTab,status};

if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  const hadController=!!navigator.serviceWorker.controller;
  let registration=null,reloadAfterActivation=false,reloaded=false,dismissedUntilResume=false;
  const removePrompt=()=>{const el=document.getElementById('upd');if(el)el.remove()};
  const showPrompt=()=>{
    if(!registration||!registration.waiting||!navigator.serviceWorker.controller||dismissedUntilResume||document.getElementById('upd'))return;
    const d=document.createElement('section');d.id='upd';d.className='upd';
    d.setAttribute('role','status');d.setAttribute('aria-live','polite');
    d.innerHTML='<span class="upd-message">'+t('Đã có phiên bản mới','A new version is available.')+'</span><div class="upd-actions"><button type="button" class="upd-now">'+t('Cập nhật ngay','Update now')+'</button><button type="button" class="upd-later">'+t('Để sau','Later')+'</button></div>';
    d.querySelector('.upd-later').addEventListener('click',()=>{dismissedUntilResume=true;removePrompt()});
    d.querySelector('.upd-now').addEventListener('click',()=>{
      const waiting=registration&&registration.waiting;
      if(waiting){
        reloadAfterActivation=true;
        d.querySelector('.upd-now').disabled=true;
        waiting.postMessage({type:'SKIP_WAITING'});
      }else{removePrompt();checkForUpdate()}
    });
    document.body.appendChild(d);
  };
  const checkForUpdate=async()=>{
    if(!registration||document.visibilityState==='hidden')return;
    try{await registration.update()}catch(_){}
    if(registration.waiting)showPrompt();
  };
  const resume=()=>{
    dismissedUntilResume=false;
    if(registration){if(registration.waiting)showPrompt();checkForUpdate()}
  };
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(!reloadAfterActivation||reloaded||!hadController)return;
    reloaded=true;location.reload();
  });
  navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(reg=>{
    registration=reg;
    if(reg.waiting&&navigator.serviceWorker.controller)showPrompt();
    reg.addEventListener('updatefound',()=>{
      const installing=reg.installing;
      if(!installing)return;
      installing.addEventListener('statechange',()=>{
        if(installing.state==='installed'&&navigator.serviceWorker.controller)showPrompt();
      });
    });
    checkForUpdate();
    window.addEventListener('focus',resume);
    window.addEventListener('pageshow',resume);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')resume()});
    window.setInterval(()=>{if(document.visibilityState==='visible')checkForUpdate()},5*60*1000);
  }).catch(()=>{});
}
function errScreen(){const e=Store.error;
  app.innerHTML=`<div style="padding-top:30px"><div class="ser" style="font-size:26px;font-weight:700">${t('Chưa thể mở tiến độ của bạn','Could not open your progress')}</div>
  <p class="note" style="font-size:15px">${esc(e.msg)} ${t('Dữ liệu cũ vẫn còn nguyên, chưa bị ghi đè. Hãy tải bản sao lưu trước khi làm gì khác.','Your old data is untouched. Download a backup before doing anything else.')}</p>
  <button class="btn p" data-a="dlbk" style="width:100%;margin-top:10px">${t('Tải bản sao lưu','Download backup')}</button>
  <button class="btn g" data-a="ro" style="width:100%;margin-top:8px">${t('Xem thử (không lưu thay đổi)','Browse read-only (nothing saved)')}</button></div>`}
if(Store.error)errScreen();else S.onb?home():onboarding();
})();
