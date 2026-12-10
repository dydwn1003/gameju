// ── 25편 장면: 낚시 경쟁 정리 (정보편)
// 나레이션 조각 하나당 화면 하나 · 강조 네모 좌표 = 녹화 때 getBoundingClientRect (rec/rects.json, 405×720 기준)
const TTL={P1:'전설 출몰',P2:'혼불 미끼',P3:'이무기 · 한 번 더',P4:'오늘의 낚시왕',P5:'이번 주 현상수배'};
const ORD=['P1','P2','P3','P4','P5'];
const RC={fisher_ev:[39.5,216.3,104.7,45.6],live_clk:[77,289,95,16],cast_h:[39.5,357.4,326,35],cast_n:[266.1,367.4,14.7,14],ad:[39.5,446.4,326,36],
 again:[39.5,442,326,52],rk_desc:[39.5,153.8,326,40.8],rk_1:[40,232,326,42],rk_settle:[166.8,206.4,76.7,12],mail_k:[40,345,326,132],
 bt_desc:[39.5,226,326,56],bt_A:[39.5,288,326,60],bt_S:[39.5,354,326,60],bt_SS:[39.5,420,326,60]};
// 대상 밖을 어둡게 (액자 안에서만)
const spot=(R,cx,cy,Z,pad,t,t0)=>{if(t<t0)return '';const x=FX(R[0],cx,Z)-pad-BX,y=FY(R[1],cy,Z)-pad-BY;return `<div class="pt" style="left:${BX}px;top:${BY}px;width:${BW}px;height:${BH}px;overflow:hidden;border-radius:16px;${fade(t,t0,0.2)}"><div style="position:absolute;left:${x}px;top:${y}px;width:${R[2]*Z+pad*2}px;height:${R[3]*Z+pad*2}px;border-radius:12px;box-shadow:0 0 0 999px rgba(8,4,20,.55)"></div></div>`;};
const hi=(R,cx,cy,Z,t,t0,col)=>spot(R,cx,cy,Z,5,t,t0)+ringOrig(R,cx,cy,Z,5,t,t0,col);
const SC={
H1:(t,D)=>{const a=W2('H1','어떻게');
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px;transform:scale(${1.04+0.02*t});transform-origin:50% 40%">${full('live',t*20,'filter:brightness(.2) blur(2px)')}</div>`
 +ctr(150,'🎣 낚시 경쟁',44,'#ffd34a','text-shadow:4px 4px 0 #000;'+pop(t,0.1))
 +ctr(212,'이용법 정리',30,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,W2('H1','경쟁')))
 +chip(290,'🐉 전설 출몰','#6b4bd0',t,a,220)+chip(342,'🪝 혼불 미끼','#b0701a',t,a+0.25,220)+chip(394,'🏆 오늘의 낚시왕','#1f9d55',t,a+0.5,220)+chip(446,'📜 이번 주 현상수배','#b0301a',t,a+0.75,220);},
P1:(t,D)=>{const p=PARTS.P1;
 if(t<p[1]) return bg(t)+big2('fisher',10+t*12,202,270,0.92)+pill(cxl(190),100,'🎣 마을 낚시꾼','#1f9d55',t,W2('P1','낚시꾼'),18);
 if(t<p[2]){const f=40+(t-p[1])*30;return bg(t)+big2('fisher',f,202,270,0.92)+(f<70?hi(RC.fisher_ev,202,270,0.92,t,W2('P1','전설')):'')+(f<70?tapFx(FX(RC.fisher_ev[0]+52,202,0.92),FY(RC.fisher_ev[1]+23,270,0.92),t,p[1]+(66-40)/30-0.05):'')
   +pill(cxl(170),100,'🐉 전설 출몰','#6b4bd0',t,W2('P1','전설'),18);}
 if(t<p[3]){const f=10+(t-p[2])*30;return bg(t)+big2('live',f,202,240,0.92)+hi(RC.live_clk,202,240,0.92,t,W2('P1','삼십'))
   +pill(cxl(250),100,'🌙 매일 밤 22:00 ~ 22:30','#6b4bd0',t,W2('P1','밤'),18);}
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('live',90,'filter:brightness(.35) blur(1px)')}</div>`
   +toast(200,'🐉 전설 출몰 시작!','삼도천에 이무기가 나타났어요. 22:30까지 혼불 미끼로 낚아 보세요','#ffd34a',t,W2('P1','아홉'))
   +pill(cxl(150),120,'⏰ 21:59','#b0301a',t,W2('P1','아홉'),22)
   +stamp(230,330,'알림!','#1f9d55',t,W2('P1','알림도'),-8);},
P2:(t,D)=>{const p=PARTS.P2,cy=390,Z=1.0;
 if(t<p[3]){const f=Math.min(137,60+t*15);
  const r=t<p[1]?hi(RC.cast_h,202,cy,Z,t,W2('P2','혼불')):t<p[2]?hi(RC.cast_n,202,cy,Z,t,W2('P2','다섯'),'#ff6a7a')+ringOrig(RC.cast_h,202,cy,Z,5,t,p[1]):hi(RC.ad,202,cy,Z,t,W2('P2','광고를'));
  return bg(t)+big2('live',f,202,cy,Z)+r
   +(t<p[1]?pill(cxl(190),100,'🪝 혼불 미끼로 던지기','#b0701a',t,W2('P2','혼불'),18):t<p[2]?pill(cxl(190),100,'🎁 매일 5개 무료','#1f9d55',t,W2('P2','다섯'),18):pill(cxl(190),100,'📺 광고로 하루 3개 더','#3a6ad0',t,W2('P2','광고를'),18));}
 if(t<p[4]) return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('live',100,'filter:brightness(.2) blur(2px)')}</div>`
   +ctr(130,'미끼 줍는 곳',26,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,p[3]))
   +chip(200,'👻 원귀 잡기','#6b4bd0',t,W2('P2','원귀나'),220)+chip(260,'🏮 백귀야행','#b0301a',t,W2('P2','백귀야행'),220)+chip(320,'🗼 저승탑','#3a6ad0',t,W2('P2','저승탑에서'),220)
   +stamp(240,400,'+1 줍기!','#1f9d55',t,W2('P2','줍기도'),-8);
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('live',137,'filter:brightness(.2) blur(2px)')}</div>`
   +`<div class="num" style="top:150px;font-size:130px;${pop(t,W2('P2','열다섯'))}">15</div>`
   +ctr(300,'개까지 쌓여요',30,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,W2('P2','개까지')))
   +pill(cxl(230),380,'안 쓴 미끼는 다음 날로','#3a3058',t,W2('P2','안'),18);},
P3:(t,D)=>{const p=PARTS.P3;
 if(t<p[1]){const f=lin(t,[[0,20],[2.2,228]]);return bg(t)+big2('cast',f,202,300,0.95)
   +(f>=222?sparkles(t,FCX,230,20,'#ff6a7a',140):'')+pill(cxl(170),100,'🐉 드물게 이무기','#b0301a',t,W2('P3','이무기가'),18);}
 const f=Math.min(327,230+(t-p[1])*30);
 return bg(t)+big2('cast',f,202,350,0.95)+(t>=W2('P3','한')?hi(RC.again,202,350,0.95,t,W2('P3','한')):'')
   +pill(cxl(200),100,'🎣 한 번 더 던지기','#1f9d55',t,W2('P3','한'),18);},
P4:(t,D)=>{const p=PARTS.P4;
 if(t<p[3]){const f=(t*25)%130,cy=300,Z=0.92;
  const r=t<p[1]?hi(RC.rk_desc,202,cy,Z,t,W2('P4','가장')):t<p[2]?hi(RC.rk_1,202,cy,Z,t,W2('P4','오늘의')):hi(RC.rk_settle,202,cy,Z,t,W2('P4','밤'),'#ff6a7a');
  return bg(t)+big2('rank',f,202,cy,Z)+r
   +(t<p[1]?pill(cxl(200),100,'🐟 가장 큰 한 마리','#3a6ad0',t,W2('P4','가장'),18):t<p[2]?pill(cxl(190),100,'🏆 오늘의 낚시왕','#1f9d55',t,W2('P4','오늘의'),18):pill(cxl(190),100,'⏰ 매일 22:31 확정','#b0301a',t,W2('P4','밤'),18));}
 const f=Math.min(137,40+(t-p[3])*25);
 return bg(t)+big2('mail',f,202,330,0.95)+hi(RC.mail_k,202,330,0.95,t,W2('P4','우편으로'))
   +pill(cxl(210),100,'📮 상위 10명 우편 보상','#b0701a',t,W2('P4','상위'),18);},
P5:(t,D)=>{const p=PARTS.P5,f=Math.min(127,t*14),cy=320,Z=0.95;
 let r='';
 if(t>=p[1]&&t<p[2]){r=ringOrig(RC.bt_A,202,cy,Z,4,t,W2('P5','에이'))+ringOrig(RC.bt_S,202,cy,Z,4,t,W2('P5','에쓰'))+ringOrig(RC.bt_SS,202,cy,Z,4,t,W2('P5','에쓰에쓰'));}
 else if(t>=p[2]&&t<p[3]) r=hi(RC.bt_desc,202,cy,Z,t,W2('P5','먼저'));
 return bg(t)+big2('bounty',f,202,cy,Z)+r
  +(t<p[1]?stamp(230,100,'WANTED','#b0301a',t,W2('P5','현상수배도'),6):'')
  +(t>=p[1]&&t<p[2]?pill(cxl(200),100,'📜 A · S · SS 물고기','#6b4bd0',t,p[1],18):'')
  +(t>=p[2]&&t<p[3]?pill(cxl(190),100,'🥇 먼저 낚은 10명','#1f9d55',t,W2('P5','먼저'),18):'')
  +(t>=p[3]?pill(cxl(210),100,'🎣 평소 낚시도 인정','#3a6ad0',t,W2('P5','평소'),18):'');},
E1:(t,D)=>{const e=PARTS.E1_end;const dk=t>e;
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('cast',Math.min(327,240+t*20),`filter:brightness(${dk?0.15:0.55})${dk?' blur(3px)':''}`)}</div>`
 +(!dk?chip(200,'🌙 오늘 밤 10시','#6b4bd0',t,W2('E1','오늘'),240)+chip(256,'🐉 전설 출몰에서!','#b0301a',t,W2('E1','전설'),240):'')
 +(dk?`<img class="pt" src="${M}icon.png" style="left:${cxl(96)}px;top:110px;width:96px;height:96px;border-radius:22px;box-shadow:0 8px 24px rgba(0,0,0,.6);${pop(t,e)}">`
   +ctr(226,'개발일지 25',22,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,e+0.1))+ctr(262,'낚시 경쟁 정리',34,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,e+0.2))+ctr(326,'저승사자 키우기',24,'#ffe9b0','text-shadow:3px 3px 0 #000;'+pop(t,e+0.35))+confetti(t,e):'');}
};
