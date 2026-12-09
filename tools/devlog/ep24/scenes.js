// ── 24편 장면: 삼도천 낚시 대회 (1.1.1)
const TTL={P1:'전설 출몰',P2:'오늘의 낚시왕',P3:'현상수배',P4:'버튼 문구',P5:'신입 차사',P6:'무간지옥',P7:'버그 수정'};
const ORD=['P1','P2','P3','P4','P5','P6','P7'];
const SC={
H1:(t,D)=>{const z=1.05+0.04*t;return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px;transform:scale(${z});transform-origin:50% 40%">${full('intro',t*30,'filter:brightness(.55)')}</div>`
 +`<div class="num" style="top:160px;font-size:96px;${pop(t,0.1)}">1,000</div>`+ctr(305,'명 돌파!',30,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,0.45))
 +sparkles(t,202,230,18,'#ffd34a',130)
 +(t>W2('H1','낚시는')?pill(cxl(200),370,'🎣 혼자 낚시 중…','#3a3058',t,W2('H1','낚시는'),20):'')
 +(t>W2('H1','심심해')?stamp(250,420,'심심…','#e0284a',t,W2('H1','심심해'),8):'');},
P1:(t,D)=>{const f=t<W2('P1','이무기가')?40+t*8:Math.min(367,280+(t-W2('P1','이무기가'))*30);const cy=t<W2('P1','이무기가')?345:330;
 return bg(t)+big2('fish',f,202,cy,0.95)
 +pill(30,96,'🌙 매일 밤 10시','#6b4bd0',t,W2('P1','밤'),17)+pill(250,96,'⏱ 30분','#3a3058',t,W2('P1','삼십'),17)
 +(t>=W2('P1','이무기가')&&t<W2('P1','물론')?sparkles(t,FCX,200,20,'#ff6a7a',140):'')
 +stamp(240,420,'확정 아님!','#e0284a',t,W2('P1','확정은'),-8);},
P2:(t,D)=>{const f=20+t*13;return bg(t)+big2('rank',f,202,355,0.6)
 +ringR(BX+18,BY+96,BW-36,40,t,W2('P2','오늘의'))
 +pill(24,96,'🏆 10위까지 보상','#1f9d55',t,W2('P2','위까지'),16)
 +(t>=W2('P2','일',1)?chip(424,'🥇 1위: 하루 동안 좋은 물고기 ↑','#b0701a',t,W2('P2','일',1),330):'');},
P3:(t,D)=>bg(t)+big2('bounty',Math.min(114,30+t*14),202,365,0.82)
 +ringR(BX+14,BY+120,BW-28,180,t,W2('P3','물고기'),'#ff6a7a')
 +stamp(230,100,'WANTED','#b0301a',t,0.15,6)
 +chip(430,'💰 먼저 잡은 10분께 현상금','#6b4bd0',t,W2('P3','먼저'),300),
P4:(t,D)=>{const a=W2('P4','한'),cyb=470;const st=t<a;
 return bg(t)+big2('fish',330,202,400,1.05)
 +(st?`<div class="pt" style="left:${FX(40,202,1.05)}px;top:${FY(442,400,1.05)}px;width:${326*1.05}px;height:${54*1.05}px;border-radius:12px;background:linear-gradient(180deg,#ffd76a,#e8a52a);border:3px solid #7a4a10;box-sizing:border-box;text-align:center;font:22px/50px GB;color:#2a1a08">혼불로 또</div>`:'')
 +(st?BEF(40,100,t,W2('P4','혼불로')):AFT(40,100,t,a))
 +(t>W2('P4','어색')&&st?stamp(250,300,'??','#e0284a',t,W2('P4','어색'),10):'')
 +ringR(FX(40,202,1.05)-5,FY(442,400,1.05)-5,326*1.05+10,54*1.05+10,t,a)
 +(t>=W2('P4','남은')?ringR(FX(52,202,1.05),FY(469,400,1.05),302*1.05,17*1.05,t,W2('P4','남은'),'#7ee2a0'):'')
 +tapFx(FCX,FY(462,400,1.05),t,a+0.4);},
P5:(t,D)=>{let f,cy,Z;const a=W2('P5','무료'),b=W2('P5','입문');
 if(t<a){f=60+t*25;cy=420;Z=0.72;}else if(t<b){f=Math.min(345,180+(t-a)*60);cy=330;Z=0.85;}else{f=365+(t-b)*10;cy=355;Z=0.6;}
 return bg(t)+big2('newbie',f,202,cy,Z)
 +pill(30,96,'🎁 무료 10회','#1f9d55',t,a,17)+pill(220,96,'⭐ S 등급 확정','#b0701a',t,W2('P5','에쓰'),17)
 +(t>=b?pill(40,440,'🎉 입문 축제','#6b4bd0',t,b,17)+pill(220,440,'📅 7일 수련','#3a3058',t,W2('P5','수련도'),17):'');},
P6:(t,D)=>{const a=W2('P6','무간지옥을');const bt=t>=a;
 return bg(t)+(bt?big2('tower',60+(t-a)*30,202,330,0.7):big2('tower',Math.min(30,t*10),202,340,0.62))
 +(!bt?ringR(FX(30,202,0.62),FY(358,340,0.62),345*0.62,28,t,W2('P6','저승탑'),'#ff6a7a'):'')
 +stamp(40,100,'5환 달성','#6b4bd0',t,0.1,-6)
 +(bt?pill(cxl(230),430,'🔥 31~60층 무간지옥','#b0301a',t,a,18):'')
 +(t>=W2('P6','업화석을')?chip(470,'💎 업화석 모으기','#6b4bd0',t,W2('P6','업화석을'),220):'');},
P7:(t,D)=>bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('tower',20,'filter:brightness(.3) blur(2px)')}</div>`
 +toast(130,'🎁 보상 획득!','이제 모든 보상은 팝업으로','#ffd34a',t,0.1)
 +row(250,'✓','저승탑 배경 오류','고침',t,W2('P7','저승탑'))
 +row(310,'✓','숨은 버튼 눌림','고침',t,W2('P7','숨은'))
 +stamp(260,400,'FIX','#1f9d55',t,W2('P7','고쳤어요'),-8),
E1:(t,D)=>{const e=PARTS.E1_end;const dk=t>e;
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('fish',340-Math.max(0,1-t)*30,`filter:brightness(${dk?0.3:0.7})`)}</div>`
 +(!dk?pill(cxl(240),120,'🌙 매일 밤 10시 · 삼도천','#6b4bd0',t,0.1,18)+(t>=W2('E1','일')?stamp(120,200,'v1.1.1','#1f9d55',t,W2('E1','일'),-6):''):'')
 +(dk?ctr(200,'개발일지 24',22,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,e))+ctr(236,'삼도천 낚시 대회',34,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,e+0.15))+ctr(300,'저승사자 키우기',24,'#ffe9b0','text-shadow:3px 3px 0 #000;'+pop(t,e+0.3))+confetti(t,e):'');}
};
