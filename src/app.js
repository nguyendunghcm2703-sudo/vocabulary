(function(){
'use strict';
const W={};DATA.words.forEach(w=>W[w.id]=w);
const byText={};DATA.words.forEach(w=>byText[w.word]=w);
const KEY='vocab_v2';
const VER='__APP_VERSION__';
let S;
try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}
S=S||{onb:false,audio:null,learned:{}};
S.assumed=S.assumed||{};S.mode=S.mode||'vi';
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const $=s=>document.querySelector(s);
const app=$('#app');
const EN=()=>S.mode==='en';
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
  IH.set.call(app,tx(h));
  app.classList.remove('in');void app.offsetWidth;app.classList.add('in');
  window.scrollTo(0,0);
}});
const reLit=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const gloss=w=>EN()?w.sense.def_en:w.sense.vi;
const short=x=>EN()?x.sense.def_en.replace(new RegExp('\\b'+reLit(x.word)+'(s|es)?\\b','gi'),'____'):x.sense.vi.split(/[;(]/)[0].trim();
const pt=p=>EN()?p.title_en:p.title_vi;
const RT=document.documentElement;
function theme(p){if(p&&p.theme)RT.style.setProperty('--h',p.theme.h);else RT.style.removeProperty('--h')}
function fx(k){document.body.classList.remove('fx-ok','fx-no');if(k)document.body.classList.add(k)}
const packOf=w=>DATA.packs.find(x=>x.id===w.pack);
const ico=w=>w.icon||(packOf(w)&&packOf(w).theme.e)||'';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[Math.floor(b.length/2)]:0};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const COL={new:'#ece6d8',assumed:'#cfdcee',learning:'#e08a45',slow:'#9dbbe3',ok:'#3f77c0',instant:'#1f3a63'};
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
const ICON={snd:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1f3a63" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>'};

/* ---------- screens ---------- */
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
function home(){
  theme(null);fx(null);
  const li=learnedIds(),due=dueCount(),np=nextPack();
  const counts={};DATA.words.forEach(w=>{const s=st(w.id);counts[s]=(counts[s]||0)+1});
  const can=li.length>=4;
  app.innerHTML=`
  <div class="top"><div class="ser sp" style="font-size:26px;font-weight:700">Hôm nay</div><span class="pill">bản tạm</span></div>
  ${placementChip()}
  <div class="big"><div class="ser" style="font-size:30px;font-weight:700;line-height:1.1">${can?(due?due+t(' thẻ đang chờ bạn',' cards waiting for you'):'Hôm nay xong rồi'):'Học gói đầu tiên'}</div>
  <div style="font-size:14.5px;margin-top:4px">${can?(due?'Bạn có bao nhiêu thời gian?':(nextDueText()?nextDueText()+'. ':'')+'Bạn vẫn luyện thêm được.'):'Học ít nhất 4 từ để mở luyện phản xạ.'}</div>
  <div class="times">${[1,3,5].map(m=>`<button class="btn" data-a="nhip" data-v="${m}" ${can?'':'disabled'}>${m}<small>phút</small></button>`).join('')}</div></div>
  ${np?`<div class="card thc" style="margin-top:14px;--h:${np.theme.h}"><div class="row"><div class="emo sm">${np.theme.e}</div><div class="sp"><div class="lbl">Gói tiếp theo</div>
  <div class="ser" style="font-size:22px;font-weight:700;margin:4px 0">${esc(pt(np))}</div></div></div>
  <div class="note">${np.words.filter(i=>!S.learned[i]).length}${t(' từ mới: ',' new words: ')}${np.words.slice(0,6).map(i=>esc(W[i].word)).join(', ')}…</div>
  <button class="btn p thb" data-a="learn" data-v="${np.id}" style="width:100%;margin-top:12px">Học gói này</button></div>`:(assumedIds().length?`<div class="card" style="margin-top:14px"><div class="lbl">Từ coi như đã biết</div>
  <div class="note" style="font-size:15px;margin:6px 0 0">${t(assumedIds().length+' từ được bỏ qua vì mức bạn chọn. Kiểm tra nhanh 10 từ để chắc là bạn thật sự biết, từ nào sai sẽ quay lại bài học.',assumedIds().length+' words were skipped because of your level. Quickly check 10 to be sure you really know them; wrong ones come back into lessons.')}</div>
  <button class="btn p" data-a="spot" style="width:100%;margin-top:12px">Kiểm tra lại 10 từ</button></div>`:'')}
  <div class="card" style="margin-top:14px"><div class="row"><div class="ser sp" style="font-size:19px;font-weight:700">Bản đồ từ vựng</div><div class="note">${li.length}/${DATA.words.length} ${t("từ","words")}</div></div>
  <div class="map">${DATA.packs.flatMap(p=>p.words).map(i=>`<i title="${esc(W[i].word)}" style="background:${COL[st(i)]}"></i>`).join('')}</div>
  <div class="leg">${['instant','ok','slow','learning','assumed','new'].map(k=>`<span><b style="background:${COL[k]}"></b>${nm(k)} ${counts[k]||0}</span>`).join('')}</div>
  <p class="note" style="margin:8px 0 0">Màu theo tốc độ trả lời của bạn, không chỉ đúng hay sai. Lô thử mới có 137 trong 3000 từ.</p></div>
  <div class="card" style="margin-top:14px;padding:6px 16px"><div class="lbl" style="padding:10px 0 4px">Các gói</div>
  ${DATA.packs.map(p=>`<button class="pk" data-a="learn" data-v="${p.id}" style="--h:${p.theme.h}"><span class="chip">${p.theme.e}</span><span class="sp"><b class="ser" style="font-size:16px">${esc(pt(p))}</b><br><span class="note">${t('Đợt '+p.dot+' · '+p.words.length+' từ','Set '+p.dot+' · '+p.words.length+' words')}</span></span><span class="dots">${p.words.map(i=>`<i style="background:${COL[st(i)]}"></i>`).join('')}</span></button>`).join('')}</div>
  <div class="card" style="margin-top:14px"><div class="row"><span class="sp">Tự phát âm khi luyện nghe</span><button class="btn g" data-a="audio">${S.audio===true?t('Đang bật','On'):S.audio===false?t('Đang tắt','Off'):t('Chưa chọn','Not set')}</button></div>
  <div class="row" style="margin-top:6px"><span class="sp">${t('Ngôn ngữ học','Study language')}</span><button class="btn g" data-a="mode">${EN()?'English → English':'Tiếng Việt → English'}</button></div>
  <div class="row" style="margin-top:6px"><span class="sp note">Thử lịch ôn: tua thời gian để thấy thẻ đến hạn.</span><button class="btn g" data-a="shift" data-v="1">${t("+1 ngày","+1 day")}</button><button class="btn g" data-a="shift" data-v="7">${t("+7 ngày","+7 days")}</button></div>
  <div class="row" style="margin-top:6px"><span class="sp note">${t('Chưa có: âm thanh thu sẵn. Lịch ôn là bản kiểu FSRS tự viết.','Not yet: recorded audio. The review schedule is a home-made FSRS-style version.')}<br>${t('Phiên bản: ','Version: ')}${VER}</span><button class="btn g" data-a="reset">Xoá tiến độ</button></div></div>`;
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
  <div class="card q thc" style="margin-top:14px"><div class="emo hid" aria-hidden="true">${L.p.theme.e}</div><div class="w">${esc(w.word)}</div>
  <div style="margin-top:10px"><button class="snd" data-a="say" data-v="${esc(w.word)}" aria-label="Nghe">${ICON.snd}</button></div>
  <div class="ser" style="font-size:20px;margin-top:10px;color:#2b3445">${esc(w.phrase.en)}</div></div>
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
  <div class="w" style="margin-top:10px">${esc(w.word)} <button class="snd" data-a="say" data-v="${esc(w.word)}" aria-label="Nghe" style="width:44px;height:44px;vertical-align:middle">${ICON.snd}</button></div>
  <div class="vi">${esc(w.pos)} · ${esc(gloss(w))}</div>
  <div class="ph">${esc(w.phrase.en)}${EN()?'':`<div class="note" style="font-family:system-ui">${esc(w.phrase.vi)}</div>`}</div>
  <div class="ex">${w.examples.map(e=>`<div style="margin:4px 0"><button data-a="say" data-v="${esc(e.en)}" style="border:0;background:none;padding:0 6px 0 0;vertical-align:middle">${ICON.snd.replace(/26/g,'18')}</button><b>${esc(e.en)}</b>${EN()?'':`<br><span class="note">${esc(e.vi)}</span>`}</div>`).join('')}</div>
  ${EN()?'':`<div class="note" style="margin-top:10px;text-align:left">${esc(w.sense.def_en)}</div>`}</div>
  <div class="row" style="margin-top:14px"><button class="btn g" data-a="known">Tôi đã biết từ này</button><span class="sp"></span><button class="btn p thb" data-a="lnext">${last?'Xong gói':'Tiếp tục'}</button></div>`;
}
function learnDone(){
  const now=Date.now();theme(L.p);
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
  <div class="row" style="gap:10px"><button class="btn p sp" data-y="1">Có, tự đọc</button><button class="btn sp" style="background:#f0ece0" data-y="0">Không</button></div></div>`);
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
    if(!re.test(w.phrase.en))q.t=t='e2v';else{q.prompt=`<div class="ser" style="font-size:30px;font-weight:700;line-height:1.25">${esc(w.phrase.en.replace(re,'_____'))}</div>${EN()?'':`<div class="s">${esc(w.phrase.vi)}</div>`}`;q.right=w.word;q.opts=shuffle([w.word,...d.map(x=>x.word)].slice(0,4));}
  }
  if(t==='e2v'||t==='listen'){
    q.right=vi(w);const o=[...new Set([q.right,...d.map(vi)])].slice(0,4);q.opts=shuffle(o);
    q.prompt=t==='e2v'?`<div class="w">${esc(w.word)}</div>`:`<button class="snd" data-a="say" data-v="${esc(w.word)}" style="width:84px;height:84px">${ICON.snd.replace(/26/g,'38')}</button><div class="s">Nghe và chọn nghĩa</div>`;
  }
  if(t==='v2e'){q.right=w.word;q.opts=shuffle([w.word,...d.map(x=>x.word)].slice(0,4));q.prompt=`<div class="v${EN()?' d':''}">${esc(vi(w))}</div><div class="s">Chọn từ tiếng Anh</div>`}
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
  const p=S.learned[id];const base=p&&p.ms.length?Math.min(7000,Math.max(2500,med(p.ms.slice(-5))*1.6)):7000;q.dl=base;
  fx(null);
  const qw=$('#qwrap');
  const b=$('#dlbar');b.style.transition='none';b.style.transform='scaleX(1)';
  qw.innerHTML=tx(`<div class="q">${q.prompt}</div>
  <div class="opts">${q.opts.map(o=>`<button class="opt" data-a="ans" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>
  <div class="fb" id="fb"></div>`);
  qw.classList.remove('in');void qw.offsetWidth;qw.classList.add('in');
  const start=()=>{if(!N||N.cur!==q)return;q.t0=performance.now();const b=$('#dlbar');if(!b)return;b.style.transition='none';b.style.transform='scaleX(1)';void b.offsetWidth;b.style.transition='transform '+q.dl+'ms linear';b.style.transform='scaleX(0)';clearTimeout(TM);TM=setTimeout(()=>answer(null),q.dl)};
  q.locked=false;
  if(q.t==='listen'){speak(W[id].word,start)}else start();
}
function answer(choice){
  const q=N&&N.cur;if(!q||q.locked)return;q.locked=true;clearTimeout(TM);
  const t=Math.round(performance.now()-q.t0);const ok=choice===q.right;
  const p=S.learned[q.id];
  N.n++;if(ok){N.ok++;N.ms.push(t)}
  if(ok){p.ms.push(t);p.streak++;}else{p.ms.push(Math.round(q.dl*1.5));p.streak=0;p.wrong++;N.pending.push({id:q.id,after:N.n+3})}
  if(p.ms.length>8)p.ms.shift();
  Sched.review(p,Sched.gradeFrom(ok,t),Date.now());save();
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
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const a=b.dataset.a,v=b.dataset.v;
  if(a==='home'){stopN();home()}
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
  else if(a==='mode'){S.mode=EN()?'vi':'en';save();home()}
  else if(a==='shift'){shiftDays(+v);toast(t('Đã tua '+v+' ngày','Skipped ahead '+v+(v==='1'?' day':' days')));home()}
  else if(a==='audio'){S.audio=S.audio===true?false:true;save();home()}
  else if(a==='reset'){if(confirm(t('Xoá toàn bộ tiến độ của bản tạm?','Delete all progress in this draft?'))){S={onb:true,audio:null,learned:{},assumed:{},mode:S.mode};delete S.placement;save();home()}}
});
window.__dbg={S:()=>S,home,learn};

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
