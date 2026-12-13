window.__TEST=1;(function(){try{var K='jeoseung_v1';var H=location.hash,V=H==='#vet',MP=H==='#maps',R=H==='#reset';var dn0=Date.now;window.__tShift=+(localStorage.getItem('fevshift')||0);Date.now=function(){return dn0()+(window.__tShift||0);};
// 맵 대개편: 시험 페이지는 기본으로 켬 (패널에서 끄기 · 켜기, 다시 열어도 유지)
var mo=localStorage.getItem('tmaps');if(mo==null){mo='1';localStorage.setItem('tmaps','1');}
// 상점 탭 · 신입 차사 패키지 강화(starterOn · shopTabs): 따로 정하지 않으면 대개편과 같이 켬/끔
var so=localStorage.getItem('tshop');if(so==null)so=mo;
localStorage.setItem('reaper_bal',JSON.stringify({fishEvOn:1,mapsOn:+mo,starterOn:+so,shopTabs:+so}));
if(R||V||MP){localStorage.removeItem(K);localStorage.removeItem('raidfake');localStorage.removeItem('fevmock');localStorage.removeItem('fevshift');window.__tShift=0;history.replaceState(null,'',location.pathname+location.search);}
localStorage.setItem('reaper_lang',localStorage.getItem('reaper_lang')||'ko');
var base={kind:'m',name:'저승이',nickSet:true,tut:'done',otut:'done',story:{ch:9,q:0,intro:true},noticeHide:Date.now()+864e5,noticeMute:9e15,rbStone:300,created:Date.now(),rmGuide:{rooms:1,riddle:1},mapHi:1,newsG:1};
if(V||(!R&&!MP&&window.__tour&&!localStorage.getItem(K))){localStorage.setItem(K,JSON.stringify(Object.assign(base,{...(window.__tour?{fish:{d:'',n:0,ad:0,dex:{pirami:2,bungeo:1,mikku:1},big:{pirami:12,bungeo:25,mikku:14},total:4},dex:{0:1,1:1,10:1,11:1},flowers:{mang:30,lotus:12},journey:{tank:['pirami','bungeo'],seals:0,passed:{},talisman:0}}:{}),rank:window.__tour?8:5,rbMig:window.__tour?1:0,reborn:5,jade:1000,tickets:0,souls:5e12})));}
// 처음 열 때(저장 없음) · 맵 시험 상태로: 튜토리얼 끝 · 0환 수습 차사 · 재화 넉넉히 (↺ 처음부터 는 진짜 처음 상태)
else if(MP||(!R&&!window.__rookie&&!localStorage.getItem(K))){localStorage.setItem(K,JSON.stringify(Object.assign(base,{rank:0,reborn:0,jade:50000,tickets:200,souls:1e9})));}
}catch(e){}})();
