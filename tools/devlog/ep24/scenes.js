// ── 24편 장면: 초반을 붙잡아라 (1.1.1)
const TTL={P1:'낚시 · 전설 출몰',P2:'낚시왕 · 현상수배',P3:'신입 차사',P4:'무간지옥',P5:'버그 수정'};
const ORD=['P1','P2','P3','P4','P5'];
const bars=(t,t0)=>{if(t<t0)return '';const H=[150,96,70,52,40,32,26];let h='';H.forEach((v,i)=>{const k=ease(cl((t-t0-i*0.07)/0.35));h+=`<div class="pt" style="left:${92+i*36}px;top:${520-v*k}px;width:24px;height:${v*k}px;border-radius:5px 5px 0 0;background:${i<2?'#8a7ad0':'#e0284a'}"></div><div class="pt" style="left:${88+i*36}px;top:528px;width:32px;text-align:center;font:12px GR;color:#cfc6ea">${i+1}일</div>`;});
 return card(60,300,285,260,'',fade(t,t0))+`<div class="pt" style="left:0;right:0;top:316px;text-align:center;font:17px GB;color:#fff;${fade(t,t0)}">남아 있는 차사님</div>`+h;};
const SC={
H1:(t,D)=>{const z=1.05+0.03*t,a=W2('H1','데이터를'),c=W2('H1','최대한');
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px;transform:scale(${z});transform-origin:50% 40%">${full('intro',t*10,'filter:brightness(.45)')}</div>`
 +(t<a?`<div class="num" style="top:160px;font-size:96px;${pop(t,0.6)}">1,000</div>`+ctr(305,'명 돌파!',30,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,W2('H1','넘었어요')))+sparkles(t,202,230,18,'#ffd34a',130):'')
 +(t>=a&&t<c?pill(cxl(150),200,'📊 데이터를 보니…','#3a3058',t,a,18)+bars(t,a+0.1)+stamp(190,250,'처음 며칠!','#e0284a',t,W2('H1','처음'),8):'')
 +(t>=c?ctr(170,'할 거리 늘리기!',30,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,c))
   +chip(260,'🎣 낚시','#1f9d55',t,c+0.15,200)+chip(318,'🎁 신입 차사 혜택','#b0701a',t,c+0.35,200)+chip(376,'🔥 무간지옥','#b0301a',t,c+0.55,200):'');},
P1:(t,D)=>{const a=W2('P1','이무기가');const f=t<a?75+t*(205/a):Math.min(367,280+(t-a)*30);const cy=t<a?345:330;
 return bg(t)+big2('fish',f,202,cy,0.95)
 +(t<W2('P1','매일')?stamp(170,420,'금방 질림…','#3a3058',t,W2('P1','질려서'),8):'')
 +pill(30,96,'🌙 매일 밤 10시','#6b4bd0',t,W2('P1','밤'),17)+pill(250,96,'⏱ 30분','#3a3058',t,W2('P1','삼십'),17)
 +(t>=a&&t<W2('P1','물론')?sparkles(t,FCX,200,20,'#ff6a7a',140):'')
 +stamp(240,420,'확정 아님!','#e0284a',t,W2('P1','확정은'),-8);},
P2:(t,D)=>{const m=W2('P2','매주');
 return bg(t)+(t<m?big2('rank',20+t*13,202,355,0.6)+ringR(FX(40,202,0.6),FY(285,355,0.6),325*0.6,46*0.6,t,W2('P2','오늘의'))+pill(24,96,'🏆 매일 TOP 10','#1f9d55',t,W2('P2','오늘의'),16)
   :big2('bounty',Math.min(114,30+(t-m)*30),202,365,0.82)+stamp(230,100,'WANTED','#b0301a',t,m,6)+chip(430,'📜 매주 수배 물고기 3종','#6b4bd0',t,W2('P2','현상수배를'),300))
 +(t<m?stamp(150,430,'같이 겨루기!','#b0701a',t,0.15,-6):'');},
P3:(t,D)=>{let f,cy,Z;const a=W2('P3','무료'),b=W2('P3','입문');
 if(t<a){f=60+t*25;cy=62;Z=1.9;}else if(t<b){f=Math.min(345,215+(t-a)*45);cy=330;Z=0.85;}else{f=Math.min(399,365+(t-b)*8);cy=355;Z=0.6;}
 return bg(t)+big2('newbie',f,t<a?150:202,cy,Z)
 +(t<a?stamp(100,430,'처음 며칠이 중요!','#e0284a',t,W2('P3','중요하잖아요'),-6):'')
 +pill(30,96,'🎁 무료 10회','#1f9d55',t,a,17)+pill(220,96,'⭐ S 등급 확정','#b0701a',t,W2('P3','에쓰'),17)
 +(t>=b?pill(40,440,'🎉 입문 축제','#6b4bd0',t,b,17)+pill(220,440,'📅 7일 수련','#3a3058',t,W2('P3','칠'),17):'');},
P4:(t,D)=>{const s1=W2('P4','일단'),s2=W2('P4','표시를'),s3=W2('P4','환부터는',1),a=W2('P4','무간지옥을');
 if(t<s1) return bg(t)+big2('tower',Math.min(30,t*6),202,340,0.62,'filter:brightness(.55)')
   +stamp(40,100,'곧 5환!','#6b4bd0',t,W2('P4','오'),-6)+stamp(150,420,'5환 이후는?','#3a3058',t,W2('P4','고민하고'),6);
 if(t<s2) return bg(t)+big2('star',Math.min(50,(t-s1)*20),100,45,2.4)
   +ringR(FX(52,100,2.4),FY(28,45,2.4),118*2.4,20*2.4,t,W2('P4','별'))
   +pill(cxl(230),430,'⭐ 6환부터 별 표시','#b0701a',t,W2('P4','별'),18);
 if(t<s3) return bg(t)+big2('star',Math.min(160,112+(t-s2)*12),202,335,1.05)
   +ringR(FX(42,202,1.05),FY(282,335,1.05),322*1.05,40*1.05,t,s2+0.1)
   +pill(cxl(230),430,'⭐ 6환부터 별 표시','#b0701a',t,0);
 const bt=t>=a;
 return bg(t)+(bt?big2('tower',60+(t-a)*30,202,330,0.7):big2('tower',Math.min(30,(t-s3)*6),202,340,0.62))
 +stamp(40,100,'5환부터','#6b4bd0',t,s3,-6)
 +(!bt?ringR(FX(30,202,0.62),FY(358,340,0.62),345*0.62,28,t,W2('P4','저승탑'),'#ff6a7a'):'')
 +(bt?pill(cxl(230),430,'🔥 31~60층 무간지옥','#b0301a',t,a,18):'');},
P5:(t,D)=>bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('tower',20,'filter:brightness(.3) blur(2px)')}</div>`
 +toast(150,'🎁 보상 획득!','보상은 이제 팝업으로 깔끔하게','#ffd34a',t,W2('P5','팝업도'))
 +row(280,'✓','저승탑 배경 오류','고침',t,W2('P5','배경'))
 +stamp(260,380,'FIX','#1f9d55',t,W2('P5','고쳤어요'),-8),
E1:(t,D)=>{const e=PARTS.E1_end;const dk=t>e;
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('fish',340-Math.max(0,1-t)*30,`filter:brightness(${dk?0.3:0.6})`)}</div>`
 +(!dk?chip(200,'🎯 오래 머물고 싶은 게임','#6b4bd0',t,W2('E1','오래'),300):'')
 +(dk?ctr(200,'개발일지 24',22,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,e))+ctr(236,'초반을 붙잡아라',34,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,e+0.15))+ctr(300,'저승사자 키우기',24,'#ffe9b0','text-shadow:3px 3px 0 #000;'+pop(t,e+0.3))+confetti(t,e):'');}
};
