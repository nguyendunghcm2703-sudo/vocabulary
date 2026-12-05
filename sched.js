/* Lịch ôn kiểu FSRS (bản tự viết, tham số xấp xỉ, chưa phải thư viện FSRS chính thức).
   Grade: 1 = quên/quá giờ, 2 = đúng nhưng chậm, 3 = đúng, 4 = đúng và nhanh. */
var Sched=(function(){
  var W={s0:[0.4,0.6,2.4,5.8],d0:4.93,dStep:0.94,dDelta:0.86,dRev:0.1,
         gRec:1.49,gS:0.14,gR:0.94,hard:0.29,easy:2.61,
         fa:2.18,fd:0.05,fs:0.34,fr:1.26};
  var DECAY=-0.5,FACTOR=19/81,DAY=86400000,RET=0.9;
  function clamp(x,a,b){return Math.min(b,Math.max(a,x))}
  function recall(card,now){
    if(!card.s)return 0;
    var t=Math.max(0,(now-card.last)/DAY);
    return Math.pow(1+FACTOR*t/card.s,DECAY);
  }
  function gradeFrom(ok,ms){
    if(!ok)return 1;
    if(ms<2000)return 4;
    if(ms<4000)return 3;
    return 2;
  }
  function init(card,now){
    card.s=card.s||0;card.d=card.d||0;card.reps=card.reps||0;card.lapses=card.lapses||0;
    if(card.last==null)card.last=now;
    if(card.due==null)card.due=now;
    return card;
  }
  function review(card,grade,now){
    init(card,now);
    var s,d;
    if(!card.s){ // lần đầu có điểm
      s=W.s0[grade-1];
      d=clamp(W.d0-(grade-3)*W.dStep,1,10);
    }else{
      var R=recall(card,now);
      d=clamp(card.d-W.dDelta*(grade-3),1,10);
      d=clamp(W.dRev*(W.d0)+(1-W.dRev)*d,1,10); // kéo nhẹ về mức trung bình
      if(grade===1){
        s=W.fa*Math.pow(d,-W.fd)*(Math.pow(card.s+1,W.fs)-1)*Math.exp((1-R)*W.fr);
        s=clamp(s,0.1,card.s);
        card.lapses++;
      }else{
        var f=1+Math.exp(W.gRec)*(11-d)*Math.pow(card.s,-W.gS)*(Math.exp((1-R)*W.gR)-1);
        if(grade===2)f=1+(f-1)*W.hard;
        if(grade===4)f=1+(f-1)*W.easy;
        s=card.s*clamp(f,1.05,5);
      }
    }
    card.s=clamp(s,0.1,180);card.d=d;card.reps++;card.last=now;
    // khoảng cách: quên thì ôn lại sau 10 phút; còn lại theo độ vững với mức nhớ mục tiêu
    var days=card.s/FACTOR*(Math.pow(RET,1/DECAY)-1);
    if(grade===1)card.due=now+10*60000;
    else card.due=now+Math.max(10*60000,days*DAY);
    return card;
  }
  return {review:review,recall:recall,gradeFrom:gradeFrom,init:init,DAY:DAY};
})();
if(typeof module!=='undefined')module.exports=Sched;
