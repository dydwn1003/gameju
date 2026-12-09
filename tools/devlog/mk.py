import re,base64
import sys
W=sys.argv[1]
h=open(W+'index.html').read()
css=open(W+'css/style.css').read()
for f in ['Galmuri11-Bold.woff2','Galmuri11.woff2']:
    b=base64.b64encode(open(W+'fonts/'+f,'rb').read()).decode()
    css=css.replace("url('../fonts/%s')"%f,"url(data:font/woff2;base64,%s)"%b)
h=h.replace('<link rel="stylesheet" href="css/style.css">','<style>'+css+'</style>')
h=h.replace('<script src="vendor/supabase.js"></script>','')
h=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+open(W+m.group(1)).read().replace('</script','<\\/script')+'</script>',h)
h=re.sub(r"url: 'https://[a-z0-9]+\.supabase\.co'","url: ''",h,count=1)
h=re.sub(r"anonKey: '[^']*'","anonKey: ''",h,count=1)
seed="""<script>(function(){try{var K='jeoseung_v1';if(location.hash==='#reset'){localStorage.removeItem(K);history.replaceState(null,'',location.pathname+location.search);}
if(!localStorage.getItem(K)){localStorage.setItem('reaper_lang',localStorage.getItem('reaper_lang')||'ko');localStorage.setItem(K,JSON.stringify({kind:'m',name:'저승이',nickSet:true,tut:'done',otut:'done',story:{ch:9,q:0,intro:true},noticeHide:Date.now()+864e5,noticeMute:9e15,rank:3,jade:1000,tickets:0,souls:5e9,created:Date.now()}));}}catch(e){}})();</script>"""
h=h.replace('<meta charset="UTF-8">','<meta charset="UTF-8">\n'+seed,1)
h=re.sub(r'<title>[^<]*</title>','<title>저승사자 1.0.9 테스트</title>',h,count=1)
for t in ['<!DOCTYPE html>','<html lang="ko">','<head>','</head>','<body>','</body>','</html>']: h=h.replace(t,'',1)
B='white-space:nowrap;padding:6px 10px;border-radius:14px;font:11px Galmuri11,sans-serif;'
panel='''<div id="tp" style="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 64px);z-index:99999;display:flex;flex-direction:column;align-items:center;gap:5px">
<div id="tp-inv" style="white-space:nowrap;padding:4px 10px;border-radius:10px;background:rgba(8,10,24,.88);color:#dff2ff;border:1px solid #3a4a7a;font:11px Galmuri11,sans-serif"></div>
<div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;max-width:390px">
<button data-t="promo" style="B border:1px solid #ffd76a;background:rgba(52,40,10,.92);color:#fff0c0">🎖 다음 계급 승진</button>
<button data-t="day" style="B border:1px solid #7ee2a0;background:rgba(10,40,24,.92);color:#d8ffe6">📅 다음 날 (월급 받기)</button><button data-t="skipday" style="B border:1px solid #ff9a8a;background:rgba(52,16,24,.9);color:#ffd8d0">💤 하루 안 들어옴</button>
<button data-t="left4" style="B border:1px solid #8ac4ff;background:rgba(16,24,52,.9);color:#dff2ff">⏳ 월급 남은 4일로</button>
</div>
<div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center">
<button data-t="jade" style="B border:1px solid #7ee2a0;background:rgba(10,40,24,.92);color:#d8ffe8">💎 옥 +500</button><button data-t="hstone" style="B border:1px solid #ff8a5a;background:rgba(52,16,10,.92);color:#ffd8c8">🔥 업화석 +50</button>
<button data-t="r3" style="B border:1px solid #c69bff;background:rgba(30,16,52,.9);color:#e6d6ff">↩ 선임 차사(3)로</button>
<button data-t="reset" style="B border:1px solid #ff9a8a;background:rgba(52,16,24,.9);color:#ffd8d0">↺ 처음부터</button>
</div>
<div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;align-items:center"><span id="tp-date" style="font:11px Galmuri11,sans-serif;color:#ffe08a;padding:0 4px"></span>
<button data-d="-1" style="B border:1px solid #8ac8ff;background:rgba(14,30,52,.92);color:#d8ecff">◀ 하루</button>
<button data-d="+1" style="B border:1px solid #8ac8ff;background:rgba(14,30,52,.92);color:#d8ecff">하루 ▶</button>
<button data-d="2026-12-22" style="B border:1px solid #8ac8ff;background:rgba(14,30,52,.92);color:#d8ecff">❄ 동짓날 12/22</button>
<button data-d="2027-01-01" style="B border:1px solid #8ac8ff;background:rgba(14,30,52,.92);color:#d8ecff">🧧 신년 1/1</button>
<button data-d="2027-02-02" style="B border:1px solid #8ac8ff;background:rgba(14,30,52,.92);color:#d8ecff">이벤트 끝 2/2</button>
<button data-d="0" style="B border:1px solid #8ac8ff;background:rgba(14,30,52,.92);color:#d8ecff">오늘로</button>
</div>
<div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center">
<button data-p="1" style="B border:1px solid #ff9a8a;background:rgba(52,16,24,.9);color:#ffd8d0">🎟 패스 +1단계</button>
<button data-p="5" style="B border:1px solid #ff9a8a;background:rgba(52,16,24,.9);color:#ffd8d0">🎟 +5단계</button>
<button data-p="buy" style="B border:1px solid #ff9a8a;background:rgba(52,16,24,.9);color:#ffd8d0">🎟 패스 구매</button>
<button data-p="end" style="B border:1px solid #ff9a8a;background:rgba(52,16,24,.9);color:#ffd8d0">🎟 말일 3일 전</button>
<button data-p="next" style="B border:1px solid #ff9a8a;background:rgba(52,16,24,.9);color:#ffd8d0">🎟 다음 시즌</button>
<button data-p="reset" style="B border:1px solid #ff9a8a;background:rgba(52,16,24,.9);color:#ffd8d0">🎟 패스 초기화</button>
</div>
<div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center">
<button data-lv="38" style="B border:1px solid #8ad0ff;background:rgba(16,30,52,.9);color:#d8ecff">⬆ Lv.38</button>
<button data-lv="59" style="B border:1px solid #8ad0ff;background:rgba(16,30,52,.9);color:#d8ecff">⬆ Lv.59</button>
<button data-lv="68" style="B border:1px solid #8ad0ff;background:rgba(16,30,52,.9);color:#d8ecff">⬆ Lv.68</button>
<button data-lv="82" style="B border:1px solid #8ad0ff;background:rgba(16,30,52,.9);color:#d8ecff">⬆ Lv.82</button>
<button data-lv="88" style="B border:1px solid #8ad0ff;background:rgba(16,30,52,.9);color:#d8ecff">⬆ Lv.88</button>
<button data-lv="95" style="B border:1px solid #8ad0ff;background:rgba(16,30,52,.9);color:#d8ecff">⬆ Lv.95</button>
<button data-lv="reset" style="B border:1px solid #8ad0ff;background:rgba(16,30,52,.9);color:#d8ecff">⬆ 레벨 패키지 초기화</button>
</div></div>
<script>(function(){var open=true;try{open=localStorage.getItem('t109_tp')!=='0';}catch(e){}
var tg=document.createElement('button');tg.style.cssText='position:fixed;left:6px;top:46%;z-index:99999;padding:6px 8px;border-radius:12px;border:1px solid #ffd76a;background:rgba(20,14,40,.92);color:#fff0c0;font:11px Galmuri11,sans-serif;writing-mode:vertical-rl;letter-spacing:2px';document.body.appendChild(tg);
var sync=function(){var busy=document.querySelector('#modal.on,#promo.on,#ov.on,#tut,.tk-bg,.ov.on');var el=document.getElementById('tp');el.style.display=open&&!busy?'flex':'none';tg.textContent=open?'🛠 테스트 숨기기':'🛠 테스트 열기';tg.style.display=busy?'none':'block';};
tg.onclick=function(){open=!open;try{localStorage.setItem('t109_tp',open?'1':'0');}catch(e){}sync();};setInterval(sync,200);sync();
(function(){var sh=0;try{sh=+localStorage.getItem('t109_shift')||0;}catch(e){}window.__evShift=sh;
var lab=function(){var d=new Date(Date.now()+(window.__evShift||0)+9*3600e3).toISOString().slice(0,10);document.getElementById('tp-date').textContent='📅 '+d+(window.__evShift?' (옮김)':'');};lab();
document.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){var v=b.dataset.d,c=Date.now();
 if(v==='0')window.__evShift=0;else if(v==='+1'||v==='-1')window.__evShift=(window.__evShift||0)+(+v)*864e5;else window.__evShift=Date.parse(v+'T12:00:00+09:00')-c;
 try{localStorage.setItem('t109_shift',String(window.__evShift));}catch(e){}lab();try{winterHud&&0;}catch(e){}try{toast('날짜를 옮겼어요 · 이벤트 · 접속 선물 · 출석이 이 날짜로 움직여요',2400);}catch(e){}};});})();
document.querySelectorAll('[data-lv]').forEach(function(b){b.onclick=function(){var v=b.dataset.lv,s=Game.S,say=function(t){try{UI.toast(t,2800);}catch(e){}};
 if(v==='reset'){s.lvPack={r:s.reborn||0,seen:{},at:{},got:{}};Game.save();say('⬆ 레벨 패키지 기록을 지웠어요 · 지금 레벨 이하에서 가장 높은 패키지가 떠요');return;}
 var n=+v,set=function(f){UPGRADES.forEach(function(u){s.upg[u.id]=Math.floor(f*(u.xmax||u.max));});return Game.level();},lo=0,hi=1;s.upg=s.upg||{};
 for(var i=0;i<40;i++){var m=(lo+hi)/2;if(set(m)>=n)hi=m;else lo=m;}set(hi);Game.apply();Game.save();
 var st=Game.S.lvPack;say('⬆ Lv.'+Game.level()+(st&&st.seen&&st.seen[v]&&!(st.at&&st.at[v])?' · 이 레벨 패키지는 이미 지나갔어요 (초기화를 눌러 주세요)':''));};});
document.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){var v=b.dataset.p,P=Game.passSt(),say2=function(t){try{toast(t,2600);}catch(e){}};
 var go=function(ms){window.__evShift=ms-Date.now();try{localStorage.setItem('t109_shift',String(window.__evShift));}catch(e){}var l=document.getElementById('tp-date');if(l)l.textContent='📅 '+new Date(ms+9*3600e3).toISOString().slice(0,10)+' (옮김)';};
 var ym=function(){var k=new Date(Date.now()+(window.__evShift||0)+9*3600e3);return [k.getUTCFullYear(),k.getUTCMonth()];};
 if(v==='1'||v==='5'){P.xp=Math.min(Game.PASS.LV*Game.PASS.XP,P.xp+(+v)*Game.PASS.XP);Game.save();say2('🎟 시즌 패스 '+Game.passLv()+'단계');}
 else if(v==='buy'){if(P.paid){say2('이미 시즌 패스를 샀어요');return;}Game.iap('spass',true);say2('🎟 시즌 패스 구매(테스트) · 받기 버튼으로 유료 보상 받기');}
 else if(v==='end'){var a=ym(),last=new Date(Date.UTC(a[0],a[1]+1,0)).getUTCDate();go(Date.parse(a[0]+'-'+String(a[1]+1).padStart(2,'0')+'-'+String(last-2).padStart(2,'0')+'T12:00:00+09:00'));say2('🎟 말일 3일 전: 시즌 패스 구매가 막혀요');}
 else if(v==='next'){var a2=ym(),y=a2[1]===11?a2[0]+1:a2[0],m=a2[1]===11?1:a2[1]+2;go(Date.parse(y+'-'+String(m).padStart(2,'0')+'-01T12:00:00+09:00'));Game.passSt();Game.save();say2('🎟 '+m+'월 새 시즌 시작 (단계 · 받은 보상 초기화)');}
 else if(v==='reset'){Game.S.pass=null;Game.passSt();Game.save();say2('🎟 시즌 패스 초기화');}
 try{var bp=document.getElementById('btn-pass');bp&&0;}catch(e){}};});
var kday=function(){return new Date(Date.now()+9*3600e3).toISOString().slice(0,10);};
var say=function(t){try{toast(t,2600);}catch(e){}};
document.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){var k=b.dataset.t,S=Game.S;try{
 if(k==='promo'){if(S.rank>=8){say('이미 염라대왕이에요. ↩ 선임 차사로 돌아가 보세요');return;}var n=0;while(!Game.canTest()&&n<5000){UPGRADES.forEach(function(U){S.upg[U.id]=Math.min(U.max,(S.upg[U.id]||0)+1);});n++;}Game.apply();Game.save();
   document.querySelector('[data-tab=rank]').click();setTimeout(function(){var t=document.querySelector('[data-act=test]');if(t)t.click();},400);}
 var shift=function(){/* 하루가 지난 것처럼: 받은 날 기록과 끝나는 날을 하루씩 앞당김 */var d=function(k){var t=Date.parse(k+'T12:00:00+09:00')-864e5;return new Date(t+9*3600e3).toISOString().slice(0,10);};S.monthLog=(S.monthLog||[]).map(d);S.monthUntil-=864e5;S.monthGot='';Game.save();};
 if(k==='day'||k==='skipday'){if(!Game.monthOn()){say('월급 봉투를 먼저 사 주세요 (홈 💰 버튼)');return;}if(S.monthGot!==kday()&&k==='day'){var j0=Game.monthGrant({ok:true,jade:100,until:S.monthUntil});say('💰 오늘의 옥 '+j0+'개를 받았어요');return;}if(k==='skipday'&&S.monthGot!==kday()){shift();S.monthGot='';Game.save();say('💤 하루를 그냥 넘겼어요 (그날 옥은 사라져요)');return;}shift();if(!Game.monthOn()){say('월급 봉투 기간이 끝났어요');return;}if(k==='day'){var j=Game.monthGrant({ok:true,jade:100,until:S.monthUntil});say('💰 다음 날: 오늘의 옥 '+j+'개를 받았어요 (남은 기간 '+Game.monthDays()+'일)');}else{shift();say('💤 하루를 그냥 넘겼어요 (그날 옥은 사라져요)');}}
 if(k==='left4'){if(!Game.monthOn()){say('월급 봉투를 먼저 사 주세요');return;}S.monthUntil=Date.now()+4*864e5-60e3;Game.save();say('남은 기간 4일: 이제 다시 살 수 있어요');}
 if(k==='jade'){S.jade+=500;Game.save();}
 if(k==='hstone'){S.hellStone=(S.hellStone||0)+50;Game.save();say('🔥 업화석 +50 (지금 '+S.hellStone+'개)');}
 if(k==='r3'){S.rank=3;S.upg={};Game.apply();Game.save();location.reload();}
 if(k==='reset'){location.hash='#reset';location.reload();}
}catch(e){say('테스트 오류: '+e.message);}};});
/* 테스트용 서버 흉내: 월급 봉투 하루 옥(month_claim) */
try{var oR=Cloud.rpcRows;Cloud.ready=function(){return true;};Cloud.rpcRows=async function(fn,args){if(fn==='month_claim'){await new Promise(function(r){setTimeout(r,300);});var S=Game.S;if(!((S.monthUntil||0)>Date.now()))return {ok:false,until:0};if(S.monthGot===kday())return {ok:false,claimed:true,until:S.monthUntil};return {ok:true,jade:100,until:S.monthUntil,claimed:false};}return oR(fn,args);};}catch(e){}
setInterval(function(){try{var s=Game.S;document.getElementById('tp-inv').textContent=RANKS[s.rank].name+' · 옥 '+Math.floor(s.jade)+' · 소환권 '+(s.tickets||0)+(Game.monthOn()?' · 월급 '+Game.monthDays()+'일':'');}catch(e){}},400);})();</script>'''.replace('style="B ','style="'+B)
h=h+panel
h=h.replace('return { init, toast, _cloudSync','return { _room: k => enterRoom(k), _tap: (k, t) => roomTap(k, t, { x: 195, y: 300 }), _rank: by => rankModal(by), _mail: () => mailModal(), _visit: id => visitOffice(id), _tower: () => towerBegin(), _prof: (r, k) => profileModal(r, k), _towerAsk: t => towerAsk(t), init, toast, _cloudSync',1);h=h.replace('_room: k => enterRoom(k), _cloudSync','_cloudSync',1);open(sys.argv[2],'w').write(h)
print(len(h)//1024,'KB')
