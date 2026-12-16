/* Vocabulary Reflex - nền dữ liệu (schema 2)
   - Lưu tiến độ cục bộ (localStorage), có số phiên bản, sao lưu và chuyển đổi dữ liệu cũ.
   - Mỗi từ có 5 năng lực riêng: rec (nhận diện), lis (nghe), rcl (nhớ lại), use (cách dùng), spd (tốc độ).
   - Trạng thái từ: new / learning / developing (Confident) / reflex (Fluent), chỉ đổi khi có đủ bằng chứng.
   - Learning events: mỗi lượt trả lời được ghi lại riêng (khoá vocab_events). */
var Store=(function(){
  'use strict';
  var KEY='vocab_v2',BK='vocab_v2_backup_v1',EVK='vocab_events',SCHEMA=2;
  var DAY=86400000;
  var SK=['rec','lis','rcl','use','spd'];
  /* Ngưỡng khởi điểm theo đặc tả, có thể chỉnh sau khi thử nghiệm */
  var TH={rec:.85,lis:.80,rcl:.85,use:.80};
  var SPEED_MS=3000,SPEED_MIN=3,SPEED_OK=.6,MIN_N=4,EV_MAX=6000;
  var SPEEDABLE={rec:1,lis:1,mean:1,ctx:1,gap:1,e2v:1,v2e:1,listen:1};
  var state=null,error=null,readonly=false,EV=[],evT=null;

  function dkey(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function clone(o){return JSON.parse(JSON.stringify(o))}

  function defaults(S){
    S.v=SCHEMA;
    if(S.onb==null)S.onb=false;
    if(S.audio===undefined)S.audio=null;
    S.learned=S.learned||{};S.log=S.log||{};
    S.f=S.f||{lv:'all',st:'all',fr:'all'};
    S.study=S.study||'level';S.tab=S.tab||'home';
    S.lm=S.lm||'bal';
    if(S.emo==null||!S.emoSet)S.emo=true;   /* mặc định bật; chỉ tôn trọng lựa chọn khi người dùng tự bấm (emoSet) */
    if(S.hints==null)S.hints=true;
    if(!S.newGoal)S.newGoal=10;
    if(S.pref===undefined)S.pref=null;
    S.skipped=S.skipped||[];
    S.prio=S.prio||{};
    return S;
  }
  function blank(){return defaults({})}

  /* ---------- chuyển đổi schema 1 -> 2 ---------- */
  function migrate(old){
    var S=clone(old);S.learned=S.learned||{};
    var before=Object.keys(S.learned).length;
    var mapk={rec:'rec',lis:'lis',mean:'rcl',use:'use'};
    Object.keys(S.learned).forEach(function(id){
      var p=S.learned[id];
      p.ms=(Array.isArray(p.ms)?p.ms:[]).filter(function(x){return typeof x==='number'&&isFinite(x)&&x>0});
      var o=p.sk||{},n={};
      Object.keys(o).forEach(function(k){
        var nk=mapk[k];if(!nk||!o[k])return;
        var x=n[nk]||(n[nk]={a:0,c:0,h:0,r:[]});
        x.a+=o[k].a||0;x.c+=o[k].c||0;x.h+=o[k].h||0;
        if(o[k].last)x.last=Math.max(x.last||0,o[k].last);
      });
      p.sk=n;
      var a=0,c=0,h=0;Object.keys(n).forEach(function(k){a+=n[k].a;c+=n[k].c;h+=n[k].h});
      p.cc=c;p.ic=a-c;p.hc=h;
      p.created=p.created||p.last||Date.now();p.u=Date.now();
      /* thận trọng: mọi từ cũ về Learning, chỉ lên khi có bằng chứng mới */
      p.status='learning';p.days=[];p.ctx=[];p.delay=0;p.recent=[];p.rh=[];p.legacy=true;
      if(p.streak==null)p.streak=0;if(p.wrong==null)p.wrong=0;
    });
    /* các từ từng bị "coi như đã biết": không còn đánh dấu, giữ danh sách để gợi ý kiểm tra sau */
    S.skipped=Object.keys(S.assumed||{}).filter(function(id){return !S.learned[id]});
    delete S.assumed;
    var L={};Object.keys(S.log||{}).forEach(function(k){var v=S.log[k];L[k]=typeof v==='number'?{pr:v}:v});S.log=L;
    if(!S.lm)S.lm=S.mode==='en'?'en':(S.onb?'vi':'bal');
    delete S.mode;
    S.emo=false;delete S.noEmoji;      /* quyết định: emoji tắt mặc định */
    delete S.goal;                      /* mục tiêu cũ đếm lượt trả lời, nay là số từ mới mỗi ngày */
    if(S.placement&&!S.pref)S.pref=S.placement.level;
    S.mig={at:Date.now(),from:1,to:SCHEMA,learnedBefore:before,skipped:S.skipped.length};
    return defaults(S);
  }
  function verify(S,old){
    var a=Object.keys(old.learned||{}).sort().join('|'),b=Object.keys(S.learned).sort().join('|');
    if(a!==b)return 'Danh sách từ đã học không khớp sau khi chuyển';
    var ids=Object.keys(S.learned);
    for(var i=0;i<ids.length;i++){
      var p=S.learned[ids[i]],o=old.learned[ids[i]];
      if(p.s!==o.s||p.due!==o.due||p.reps!==o.reps)return 'Lịch ôn của một từ bị thay đổi: '+ids[i];
      if(!p.sk||!Array.isArray(p.recent))return 'Thiếu trường dữ liệu: '+ids[i];
    }
    return null;
  }

  function fail(kind,msg,raw){
    error={kind:kind,msg:msg,raw:raw};readonly=true;
    state=blank();
  }
  function load(){
    var raw=null;
    try{raw=localStorage.getItem(KEY)}catch(e){}
    try{EV=JSON.parse(localStorage.getItem(EVK)||'[]');if(!Array.isArray(EV))EV=[]}catch(e){EV=[]}
    if(!raw){state=blank();return}
    var old;
    try{old=JSON.parse(raw)}catch(e){fail('parse','Không đọc được dữ liệu đã lưu.',raw);return}
    if(!old||typeof old!=='object'){state=blank();return}
    if(old.v===SCHEMA){state=defaults(old);return}
    /* cần chuyển: sao lưu nguyên văn trước, chưa ghi đè gì cả */
    try{if(!localStorage.getItem(BK))localStorage.setItem(BK,raw)}
    catch(e){fail('backup','Không sao lưu được dữ liệu cũ nên chưa chuyển đổi.',raw);return}
    var S;
    try{S=migrate(old);var bad=verify(S,old);if(bad){fail('verify',bad,raw);return}}
    catch(e){fail('migrate','Lỗi khi chuyển đổi: '+e.message,raw);return}
    state=S;save();
  }

  function save(){if(readonly)return;try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
  function flushEv(){if(readonly)return;try{localStorage.setItem(EVK,JSON.stringify(EV))}catch(e){
    /* hết chỗ: bỏ bớt nửa cũ nhất rồi thử lại */
    try{EV=EV.slice(Math.floor(EV.length/2));localStorage.setItem(EVK,JSON.stringify(EV))}catch(e2){}}}
  function pushEv(ev){EV.push(ev);if(EV.length>EV_MAX)EV.splice(0,EV.length-EV_MAX);clearTimeout(evT);evT=setTimeout(flushEv,1200)}
  if(typeof window!=='undefined'){
    window.addEventListener('pagehide',flushEv);
    document.addEventListener('visibilitychange',function(){if(document.hidden)flushEv()});
  }

  /* ---------- tiến độ từng từ ---------- */
  /* Lần ôn đầu: sáng hôm sau (6 giờ), để người học không bị thúc ngay sau khi vừa học */
  function nextMorning(now){var d=new Date(now);d.setDate(d.getDate()+1);d.setHours(6,0,0,0);return d.getTime()}
  function newProgress(now){
    return Sched.init({ms:[],streak:0,wrong:0,seen:1,sk:{},cc:0,ic:0,hc:0,created:now,u:now,due:nextMorning(now),status:'learning',days:[],ctx:[],delay:0,recent:[],rh:[]},now);
  }
  function sk(p,k){p.sk=p.sk||{};return p.sk[k]||(p.sk[k]={a:0,c:0,h:0,r:[]})}
  function samples(p,k){var x=p.sk&&p.sk[k];return x&&x.r?x.r.length:0}
  function acc(p,k){var x=p.sk&&p.sk[k];if(!x||!x.r||!x.r.length)return null;var s=0;x.r.forEach(function(v){s+=v});return s/x.r.length}
  function hintRate(p){var r=p.rh||[];if(!r.length)return 0;var s=0;r.forEach(function(v){s+=v});return s/r.length}
  function speedOk(p){return samples(p,'spd')>=SPEED_MIN&&acc(p,'spd')>=SPEED_OK}
  function candidate(p){
    var ok=function(k){return samples(p,k)>=MIN_N&&acc(p,k)>=TH[k]};
    var reflex=ok('rec')&&ok('rcl')&&ok('use')
      &&(samples(p,'lis')<3||acc(p,'lis')>=TH.lis)   /* nghe chỉ bắt buộc khi người học đã luyện nghe */
      &&(p.days||[]).length>=3&&(p.delay||0)>=2&&(p.ctx||[]).length>=2
      &&hintRate(p)<=.1&&speedOk(p);
    /* Confident / Nắm vững: a meaningful milestone before Fluent.
       Recent accuracy is the measurable guard against frequent unknown/wrong answers. */
    var recent=p.recent||[],recentAcc=recent.length?recent.filter(function(v){return !!v}).length/recent.length:0;
    var confident=(p.cc||0)>=5&&(p.days||[]).length>=3&&(p.streak||0)>=2
      &&(p.ctx||[]).length>=2&&recent.length>=5&&recentAcc>=.6;
    if(reflex)return 'reflex';
    if(confident)return 'developing';
    return 'learning';
  }
  function updStatus(p){
    var ord={learning:1,developing:2,reflex:3},cur=p.status||'learning',cand=candidate(p);
    if(ord[cand]>ord[cur]){p.status=cand;return}
    if(ord[cand]<ord[cur]){
      /* không hạ trạng thái chỉ vì một lần sai: cần kết quả gần đây thật sự kém */
      var r=(p.recent||[]).slice(-6);if(r.length<4)return;
      var a=0;r.forEach(function(v){a+=v});a/=r.length;
      if(cur==='reflex'&&a<.6)p.status='developing';
      else if(cur==='developing'&&a<.4)p.status='learning';
    }
  }
  function statusOf(S,id){var p=S.learned[id];return p?(p.status||'learning'):'new'}
  function needsReview(S,id){var p=S.learned[id];return !!p&&(p.lastOk===false||(p.due!=null&&Date.now()-p.due>2*DAY))}

  function bump(S,kind,n){var k=dkey();var d=S.log[k]||(S.log[k]={});d[kind]=(d[kind]||0)+(n==null?1:n)}

  /* e: {act, sk, ok, hint, ms, ans, kind:'pr'|'rv', reflex}
     Hạn trả lời chậm KHÔNG bị phạt: đúng là đúng. Tốc độ chỉ là bằng chứng của độ thuần thục. */
  function recordEvent(S,id,e){
    var p=S.learned[id];if(!p)return;
    var now=Date.now(),day=dkey();
    Sched.init(p,now);
    var gap=now-(p.last||now);
    var x=sk(p,e.sk);x.a++;if(e.ok)x.c++;if(e.hint)x.h++;x.last=now;x.r.push(e.ok?1:0);if(x.r.length>8)x.r.shift();
    var timed=e.ms!=null&&isFinite(e.ms)&&SPEEDABLE[e.act];
    if(e.ok&&!e.hint&&timed){
      var s=sk(p,'spd'),f=e.ms<=SPEED_MS?1:0;s.a++;s.c+=f;s.r.push(f);if(s.r.length>8)s.r.shift();
      p.ms.push(Math.round(e.ms));if(p.ms.length>8)p.ms.shift();
    }
    if(e.ok)p.cc=(p.cc||0)+1;else p.ic=(p.ic||0)+1;
    if(e.hint)p.hc=(p.hc||0)+1;
    p.recent=p.recent||[];p.recent.push(e.ok?1:0);if(p.recent.length>8)p.recent.shift();
    p.rh=p.rh||[];p.rh.push(e.hint?1:0);if(p.rh.length>8)p.rh.shift();
    p.lastOk=!!e.ok;
    if(e.ok){p.streak=(p.streak||0)+1;p.lc=now;
      if(!e.hint){
        if(gap>=2*DAY)p.delay=(p.delay||0)+1;
        p.days=p.days||[];if(p.days.indexOf(day)<0){p.days.push(day);if(p.days.length>30)p.days.shift()}
        p.ctx=p.ctx||[];if(p.ctx.indexOf(e.act)<0)p.ctx.push(e.act);
      }
    }else{p.streak=0;p.wrong=(p.wrong||0)+1}
    p.u=now;
    var g=!e.ok?1:(e.hint?2:((e.reflex&&e.ms!=null&&e.ms<2000)?4:3));
    Sched.review(p,g,now);
    updStatus(p);
    bump(S,e.kind||'pr',1);
    pushEv({t:now,w:id,a:e.act,s:e.sk,ok:e.ok?1:0,h:e.hint?1:0,ms:e.ms!=null?Math.round(e.ms):null,x:e.ans==null?null:String(e.ans).slice(0,60),m:e.m||null});
    save();
  }

  function exportData(){
    flushEv();
    return JSON.stringify({app:'Vocabulary Reflex',schema:SCHEMA,exportedAt:new Date().toISOString(),state:state,events:EV},null,1);
  }
  function reset(keep){
    var S=blank();keep=keep||{};
    ['lm','emo','emoSet','hints','newGoal','audio','study'].forEach(function(k){if(keep[k]!==undefined)S[k]=keep[k]});
    S.onb=true;readonly=false;error=null;state=S;EV=[];
    try{localStorage.removeItem(EVK)}catch(e){}
    save();return S;
  }
  function proceedReadonly(){error=null;readonly=true}
  function rawBackup(){try{return localStorage.getItem(BK)}catch(e){return null}}

  load();
  return {
    get state(){return state},get error(){return error},get readonly(){return readonly},
    SCHEMA:SCHEMA,SK:SK,TH:TH,SPEED_MS:SPEED_MS,dkey:dkey,
    save:save,newProgress:newProgress,recordEvent:recordEvent,statusOf:statusOf,needsReview:needsReview,
    acc:acc,samples:samples,bump:bump,events:function(){return EV},exportData:exportData,reset:reset,
    proceedReadonly:proceedReadonly,rawBackup:rawBackup,flush:flushEv,
    _migrate:migrate,_verify:verify
  };
})();
if(typeof module!=='undefined')module.exports=Store;
