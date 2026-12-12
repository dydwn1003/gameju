// 시험 페이지 전용: 서버(docs/fishing_event.sql)를 그대로 흉내 내는 가짜 서버
(function(){
var K='fevmock',M=null;
function fresh(){return {bait:{h:0},catches:[],receipts:[],passClaims:[],bover:{},bwin:{},kings:[],settled:{},mails:[],fakes:[],seq:1};}
function ld(){try{M=JSON.parse(localStorage.getItem(K)||'null');}catch(e){M=null;}if(!M)M=fresh();}
function sv(){try{localStorage.setItem(K,JSON.stringify(M));}catch(e){}}
ld();
var KST=9*3600e3,now=function(){return Date.now();};
var kday=function(t){return new Date((t||now())+KST).toISOString().slice(0,10);};
var kmin=function(){var d=new Date(now()+KST);return d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60;};
var week=function(){return Math.floor((now()+KST+3*864e5)/(7*864e5));};
var live=function(){var m=kmin();return m>=1080&&m<1380;};
var on=function(){return !!BAL.fishEvOn;};
var DEF=function(id){var f=Fish.F(id);return f?{id:f.id,g:f.g,t:f.t||'',c0:f.cm[0],c1:f.cm[1]}:null;};
var ORD={A:['ssogari','jangeo','bingeo','bogeo','bidan'],S:['euneo','geumbung','cheolgap'],SS:['imugi','goldking']};
function bauto(w,g){var ids=ORD[g],n=ids.length,i=g==='A'?(w*2)%n:g==='S'?(w+1)%n:w%n;var p=M.bover[w-1];if(p&&ids[i]===p[g])i=(i+1)%n;return ids[i];}
function bof(w){var o=M.bover[w]||{};return {wk:w,A:o.A||bauto(w,'A'),S:o.S||bauto(w,'S'),SS:o.SS||bauto(w,'SS')};}
function bmin(id){var d=DEF(id);return Math.round(d.c0+(d.c1-d.c0)*0.9);}
function binfo(uid){var w=week(),b=bof(w),W=M.bwin[w]||{};b.win={};['A','S','SS'].forEach(function(k){b.win[k]=(W[k]||[]).map(function(x){return {nick:x.nick,cm:x.cm,me:x.uid===uid};});});return b;}
function nick(uid){if(uid==='me')return (Game.S&&Game.S.name)||'나';var f=M.fakes.find(function(x){return x.id===uid;});return f?f.nick:'이름 모를 차사';}
function passUntil(){var u=null;M.receipts.filter(function(r){return r.p==='fish_king_pass';}).sort(function(a,b){return a.at-b.at;}).forEach(function(r){u=Math.max(u||r.at,r.at)+30*864e5;});return u;}
function yLeft(){var s=0;M.receipts.forEach(function(r){s+={fish_bait_10:10,fish_bait_33:33,fish_bait_75:75,fish_king_pass:10}[r.p]||0;});s+=5*M.passClaims.length;s-=M.catches.filter(function(c){return c.uid==='me'&&c.bait==='y';}).length;return Math.max(0,s);}
function brow(){var b=M.bait,d=kday();if(b.h_day!==d){b.h=Math.max(b.h,Math.min(b.h+5,15));b.h_day=d;}return b;}
function king(){var k=M.kings.filter(function(x){return x.until>now();}).sort(function(a,b){return a.day<b.day?1:-1;})[0];return k||null;}
function mail(m){m.id='mm'+(M.seq++)+'_'+now();m.at=now();m.until=now()+7*864e5;m.to='user';m.uids=['me'];M.mails.unshift(m);}
function btake(uid,id,cm){var w=week(),b=bof(w),slot=['A','S','SS'].find(function(k){return b[k]===id;});if(!slot||cm<bmin(id))return null;
  M.bwin[w]=M.bwin[w]||{};var L=M.bwin[w][slot]=M.bwin[w][slot]||[];if(L.some(function(x){return x.uid===uid;}))return {slot:slot,dup:true};if(L.length>=10)return {slot:slot,full:true};
  L.push({uid:uid,nick:nick(uid),cm:cm,at:now()});var pu=passUntil(),j=uid==='me'&&pu&&pu>now()?300:200;
  if(uid==='me')mail({title:'📜 현상금 도착!',body:'현상수배 '+slot+'급 물고기를 낚았어요 ('+L.length+'번째)'+(j>200?' · 낚시왕 월정액 1.5배':''),jade:j,tickets:5});
  return {slot:slot,ok:true,n:L.length,jade:j};}
function roll(uid,bait,km){var q=bait==='y'?Math.pow(Math.random(),0.8):Math.random(),kind,fish,g,cm,sc;
  if(Math.random()<(bait==='y'?0.045:0.015)){kind='im';fish='imugi_big';g='L';cm=Math.round(800+1200*q);sc=100000+cm;}
  else if(Math.random()<0.07){kind='t';fish=Math.random()<0.6?'pouch':'box';g='T';cm=0;sc=0;q=0;}
  else{var W=bait==='y'?{C:30,B:26,A:23,S:15,SS:6}:{C:50,B:28,A:14,S:6.5,SS:1.5};W.S*=km;W.SS*=km;var t=0,k;for(k in W)t+=W[k];var r=Math.random()*t;for(k in W){r-=W[k];if(r<=0)break;}g=k;
    var pool=Fish.LIST.filter(function(f){return f.g===g&&f.t!=='d';});var f=pool[Math.floor(Math.random()*pool.length)];kind='f';fish=f.id;cm=Math.round(f.cm[0]+(f.cm[1]-f.cm[0])*q);sc={C:1,B:2,A:3,S:4,SS:5}[g]*1000+Math.round(q*999);}
  return {kind:kind,fish:fish,g:g,cm:cm,q:Math.round(q*1e4)/1e4,score:sc};}
function best(uid,d){var L=M.catches.filter(function(c){return c.uid===uid&&c.day===d;}).sort(function(a,b){return b.score-a.score||a.at-b.at;});return L[0]||null;}
function ranked(d){var by={};M.catches.forEach(function(c){if(c.day!==d)return;var b=by[c.uid];if(!b||c.score>b.score||(c.score===b.score&&c.at<b.at))by[c.uid]=c;});return Object.keys(by).map(function(k){return by[k];}).sort(function(a,b){return b.score-a.score||a.at-b.at;});}
function prof(uid){if(uid==='me'){var s=Game.S;return {nick:s.name,kind:s.kind,rank:s.rank,rb:s.reborn||0,lv:Game.level(),pet:s.petEq||'',ps:1,dc:''};}var f=M.fakes.find(function(x){return x.id===uid;})||{};return {nick:f.nick,kind:f.kind,rank:f.rank,rb:f.rb,lv:f.lv,pet:'',ps:1,dc:''};}
var API={
 fish_ev_state:function(){if(!on())return {ok:false,off:true};var b=brow(),d=kday(),k=king(),pu=passUntil(),bb=best('me',d);
  return {ok:true,now:now(),day:d,live:live(),h:b.h,y:yLeft(),used:M.catches.filter(function(c){return c.uid==='me'&&c.day===d;}).length,cap:100,adLeft:Math.max(0,3-(b.ad_day===d?b.ad_n:0)),dropLeft:Math.max(0,3-(b.drop_day===d?b.drop_n:0)),
   best:bb?{kind:bb.kind,fish:bb.fish,g:bb.g,cm:bb.cm,score:bb.score}:null,king:k?{id:k.uid,nick:k.nick,until:k.until,me:k.uid==='me'}:null,pass:pu||0,passGot:M.passClaims.indexOf(d)>=0,passLog:M.passClaims.filter(function(x){return x>kday(now()-70*864e5);}).sort(),b:binfo('me')};},
 fish_ev_cast:function(a){if(!on())return {ok:false,why:'off'};if(!live())return {ok:false,why:'time'};var d=kday(),b=brow(),used=M.catches.filter(function(c){return c.uid==='me'&&c.day===d;}).length;
  if(used>=100)return {ok:false,why:'cap'};if(a.p_bait==='h'){if(b.h<=0)return {ok:false,why:'empty'};b.h--;}else if(a.p_bait==='y'){if(yLeft()<=0)return {ok:false,why:'empty'};}else return {ok:false,why:'bait'};
  var k=king(),km=k&&k.uid==='me'?1.5:1,r=roll('me',a.p_bait,km);M.catches.push({uid:'me',day:d,bait:a.p_bait,kind:r.kind,fish:r.fish,g:r.g,cm:r.cm,q:r.q,score:r.score,at:now()});
  var bt=r.kind==='f'?btake('me',r.fish,r.cm):null,bb=best('me',d);sv();
  return Object.assign({ok:true,best:bb.score,h:b.h,y:yLeft(),used:used+1,king:km>1,bounty:bt},r);},
 fish_ev_ad:function(){var b=brow(),d=kday();if(b.ad_day===d&&b.ad_n>=3)return {ok:false,h:b.h,adLeft:0};b.ad_n=b.ad_day===d?b.ad_n+1:1;b.ad_day=d;b.h=Math.min(50,b.h+1);sv();return {ok:true,h:b.h,adLeft:3-b.ad_n};},
 fish_ev_drop:function(a){var b=brow(),d=kday();if(['w','p','t'].indexOf(a.p_src)<0)return {ok:false};if(b.drop_day===d&&b.drop_n>=3)return {ok:false,dropLeft:0};b.drop_n=b.drop_day===d?b.drop_n+1:1;b.drop_day=d;b.h=Math.min(50,b.h+1);sv();return {ok:true,h:b.h,dropLeft:3-b.drop_n};},
 fish_pass_claim:function(){var u=passUntil(),d=kday();if(!u||d>=kday(u))return {ok:false,until:u||0};if(M.passClaims.indexOf(d)>=0)return {ok:false,claimed:true,until:u};M.passClaims.push(d);sv();return {ok:true,claimed:false,bait:5,y:yLeft(),until:u};},
 fish_top:function(a){var L=ranked(a.p_day),my=L.findIndex(function(c){return c.uid==='me';})+1;return {day:a.p_day,my:my,total:L.length,rows:L.slice(0,10).map(function(c){return Object.assign(prof(c.uid),{id:c.uid,fk:c.kind,ff:c.fish,fg:c.g,fcm:c.cm,fs:c.score});})};},
 fish_feed:function(){var d=kday();return M.catches.filter(function(c){return c.day===d&&c.kind==='im';}).sort(function(a,b){return b.at-a.at;}).slice(0,10).map(function(c){return {nick:nick(c.uid),cm:c.cm,at:c.at};});},
 fish_bounty_claim:function(a){if(!on())return {ok:false};var d=DEF(a.p_fish);if(!d||a.p_cm>d.c1||a.p_cm<d.c0)return {ok:false,bad:true};var r=btake('me',a.p_fish,Math.round(a.p_cm));sv();return Object.assign(r||{ok:false},{b:binfo('me')});}
};
window.FISH_MOCK=function(fn,a){var f=API[fn];if(!f)return Promise.resolve(null);var r=f(a||{});return new Promise(function(res){setTimeout(function(){res(JSON.parse(JSON.stringify(r)));},120);});};
// 운영(정산 · 가짜 경쟁자 · 결제) — 패널에서 씀
window.FEVM={
 M:function(){return M;},save:sv,reset:function(){M=fresh();sv();},
 settle:function(d){d=d||kday();if(M.settled[d])return '이미 정산한 날이에요: '+d;var L=ranked(d).slice(0,10),n=0;
  L.forEach(function(c,i){var p=i+1;if(c.uid==='me'){mail({title:p===1?'🎣 오늘의 낚시왕 1위!':'🎣 오늘의 낚시왕 '+p+'위',body:(c.kind==='im'?'이무기 '+(c.cm/100).toFixed(1)+'m':c.cm+'cm')+' 기록으로 '+p+'위!'+(p===1?' 24시간 동안 S · SS 물고기 확률 1.5배와 칭호 「오늘의 낚시왕」을 드려요.':''),jade:p===1?200:p<=3?150:50,tickets:p===1?20:p<=3?5:3,hours:p===1?2:0});n++;}
   if(p===1)M.kings.push({day:d,uid:c.uid,nick:nick(c.uid),score:c.score,until:now()+864e5});});
  if(M.catches.some(function(c){return c.day===d&&c.uid==='me';})){mail({title:'🎣 전설 출몰 참여 선물',body:'오늘 밤 전설 출몰에 함께해 주셔서 고마워요! 내일 18시에 또 만나요.',tickets:1});n++;}
  M.settled[d]=1;sv();var k=M.kings.filter(function(x){return x.day===d;})[0];return d+' 정산 · 내 우편 '+n+'통 · 1위 '+(k?k.nick:'-');},
 fakes:function(){var N=['달빛차사','삼도천지기','혼불사냥꾼','검은갓','명부서기','저승배달부','망각의강','붉은연등','야행차사'];var d=kday();
  if(!M.fakes.length)M.fakes=N.map(function(n,i){return {id:'f'+i,nick:n,kind:i%2?'f':'m',rank:2+i%5,rb:i%4,lv:30+i*7};});
  M.catches=M.catches.filter(function(c){return !(c.day===d&&c.uid!=='me');});
  M.fakes.forEach(function(f,i){var nh=5+(i%4),ny=[0,0,0,0,10,10,33,0,42][i];for(var j=0;j<nh+ny;j++){var b=j<nh?'h':'y',r=roll(f.id,b,1);M.catches.push({uid:f.id,day:d,bait:b,kind:r.kind,fish:r.fish,g:r.g,cm:r.cm,q:r.q,score:r.score,at:now()-60e3*(30-j%30)});}});
  // 확실히 이무기 하나는 있게 (알림 · 순위 보기용)
  M.catches.push({uid:'f6',day:d,bait:'y',kind:'im',fish:'imugi_big',g:'L',cm:1234,q:0.36,score:101234,at:now()-5e3});sv();return '가짜 경쟁자 9명이 낚시했어요 (이무기 12.3m 포함)';},
 seats:function(){var w=week(),b=bof(w);if(!M.fakes.length)API.fish_ev_state();M.bwin[w]={};var fk=M.fakes.length?M.fakes:[{id:'f0',nick:'달빛차사'}];
  [['A',6],['S',3],['SS',10]].forEach(function(z){M.bwin[w][z[0]]=[];for(var i=0;i<z[1];i++){var f=fk[i%fk.length];M.bwin[w][z[0]].push({uid:f.id+'_'+i,nick:f.nick+(i>=fk.length?i:''),cm:bmin(b[z[0]]),at:now()-i*1e3});}});sv();return '수배서 자리: A 6명 · S 3명 · SS 10명(마감)';},
 receipt:function(gid){var p={fbait10:'fish_bait_10',fbait33:'fish_bait_33',fbait75:'fish_bait_75',fpass:'fish_king_pass'}[gid];if(p){M.receipts.push({p:p,at:now()});sv();}},
 h:function(n){var b=brow();b.h=Math.min(50,b.h+n);sv();},
 y:function(n){M.receipts.push({p:'fish_bait_10',at:now(),n:1});sv();},
 king:function(){M.kings.push({day:kday(now()-864e5),uid:'me',nick:nick('me'),score:5999,until:now()+864e5});sv();},
 bounty:function(){var w=week();var p=bof(w-1);M.bover[w]=null;delete M.bover[w];sv();var b=bof(w);return '이번 주('+w+') 수배서: A '+Fish.F(b.A).name+' · S '+Fish.F(b.S).name+' · SS '+Fish.F(b.SS).name+' (지난주: '+Fish.F(p.A).name+' · '+Fish.F(p.S).name+' · '+Fish.F(p.SS).name+')';},
 bof:bof,binfo:binfo,ranked:ranked,roll:roll,yLeft:yLeft,kday:kday,week:week
};
})();
