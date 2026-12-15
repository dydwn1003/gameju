// ── 26편 장면: 1.1.2 대규모 업데이트
// 나레이션 조각 하나당 화면 하나 · 녹화 영상 속 노란 고리 = 실제로 누른 곳 (rec26.js 의 tap)
const TTL={P1:'새 세계',P2:'지역',P3:'수집 · 칭호',P4:'퀘스트 목록',P5:'새 즐길 거리',P6:'낚시 · 편의',P7:'오류 수정'};
const ORD=['P1','P2','P3','P4','P5','P6','P7'];
// 시퀀스별 액자 가운데(cy) · 확대(Z)
const VZ={town:[330,.84],reborn:[350,.8],atlas:[335,.8],rg1:[330,.84],rg2:[330,.84],rg3:[330,.84],rg4:[330,.84],npc:[360,.92],hide:[345,.86],
 col:[360,.72],title:[360,.72],qlist:[365,.68],tank:[355,.64],craft:[345,.65],gates:[360,.84],chal:[330,.84],fish:[360,.9],mail:[355,.95],report:[370,.95]};
const V=(n,f)=>big2(n,f,202,VZ[n][0],VZ[n][1]);
const PL=(s,col,t,t0)=>t<t0?'':`<div class="pt" style="left:0;width:405px;top:102px;text-align:center;${pop(t,t0)}"><span style="display:inline-block;font:18px GB;color:#fff;background:${col};padding:8px 12px;border-radius:12px;border:2px solid #ffffff55;box-shadow:3px 3px 0 #000;white-space:nowrap">${s}</span></div>`;
const mini=(n,f,x,t,t0)=>t<t0?'':`<div class="pt" style="left:0;top:0;${pop(t,t0)}">${frame(n,f,202,VZ[n][0],0.3,x,170,122,200,'')}</div>`;
const SC={
H1:(t,D)=>{const p=PARTS.H1;
 if(t<p[1]) return bg(t)+V('town',8+t*30)+PL('⭐ 4환 염라대왕 · 곧 5환','#6b4bd0',t,W2('H1','오환'));
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('town',70+(t-p[1])*30,'filter:brightness(.25) blur(2px)')}</div>`
  +ctr(150,'1.1.2',56,'#ffd34a','text-shadow:4px 4px 0 #000;'+pop(t,p[1]))
  +ctr(222,'대규모 업데이트',34,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,p[1]+0.15))
  +chip(300,'📜 콘텐츠 부족','#b0301a',t,W2('H1','콘텐츠'),220)+chip(352,'🗺 맵 부족','#3a6ad0',t,W2('H1','맵이'),220);},
P1:(t,D)=>{const p=PARTS.P1;
 if(t<p[2]) return bg(t)+V('reborn',Math.min(245,60+t*68))+(t>=p[1]?PL('🌏 환생하면 새 세계','#6b4bd0',t,p[1]):'');
 return bg(t)+V('atlas',Math.min(255,60+(t-p[2])*88))+PL('🗺 새 세계 5곳 · 53개 지역','#1f9d55',t,W2('P1','오십삼'));},
P2:(t,D)=>{const p=PARTS.P2;
 if(t<p[1]){const q=(p[1])/4,i=Math.min(3,Math.floor(t/q)),n=['rg1','rg2','rg3','rg4'][i];
  return bg(t)+V(n,6+(t-i*q)*30)+PL('🎵 지역마다 다른 길 · 음악','#3a6ad0',t,0.1);}
 if(t<p[2]) return bg(t)+V('npc',28+(t-p[1])*62)+PL('🙋 지역 사람들의 부탁','#b0701a',t,p[1]);
 return bg(t)+V('hide',22+(t-p[2])*40)+PL('🎁 숨은 장소','#1f9d55',t,p[2]);},
P3:(t,D)=>{const p=PARTS.P3;
 if(t<p[1]) return bg(t)+V('col',25+t*55)+PL('⭐ 지역 별 → 수집 보상','#b0701a',t,W2('P3','별을'));
 if(t<p[2]) return bg(t)+V('title',(t-p[1])*50)+PL('🏁 한 세계 완주','#6b4bd0',t,p[1]);
 return bg(t)+V('title',Math.min(231,150+(t-p[2])*33))+PL('🎖 칭호마다 혼 수입 +2%','#1f9d55',t,W2('P3','칭호를'));},
P4:(t,D)=>{const p=PARTS.P4;
 if(t<p[1]) return bg(t)+V('qlist',t*42);
 if(t<p[2]) return bg(t)+V('qlist',60+(t-p[1])*70)+PL('📒 메인 · 일일 · 미진행','#3a6ad0',t,W2('P4','퀘스트'));
 return bg(t)+V('qlist',Math.min(277,165+(t-p[2])*45))+PL('🧭 이동 버튼 하나로','#1f9d55',t,W2('P4','이동'));},
P5:(t,D)=>{const p=PARTS.P5,g=W2('P5','팔열지옥');
 if(t<p[1]) return bg(t)+V('tank',30+t*47)+PL('🐟 집무실 수족관','#3a6ad0',t,W2('P5','수족관'));
 if(t<g) return bg(t)+V('craft',12+(t-p[1])*75)+PL('🌿 뒷산 약방','#1f9d55',t,p[1]);
 if(t<p[2]) return bg(t)+V('gates',12+(t-g)*60)+PL('🔥 팔열지옥 여덟 문','#b0301a',t,g);
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('gates',97,'filter:brightness(.22) blur(2px)')}</div>`
  +ctr(110,'소소한 즐길 거리',28,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,p[2]))
  +mini('tank',110,10,t,p[2]+0.1)+mini('craft',90,141,t,p[2]+0.3)+mini('gates',90,272,t,p[2]+0.5);},
P6:(t,D)=>{const p=PARTS.P6;
 if(t<p[1]) return bg(t)+V('chal',t*16)+PL('🎣 낚시가 어디 있지?','#3a3058',t,0.1);
 if(t<p[2]) return bg(t)+V('chal',40+(t-p[1])*40)+PL('⚔ 도전 ▾ 메뉴 안으로','#6b4bd0',t,p[1]);
 if(t<p[3]) return bg(t)+V('chal',Math.min(151,88+(t-p[2])*30))+PL('🐉 전설 출몰 18:00 ~ 23:00','#b0301a',t,W2('P6','여섯'));
 return bg(t)+V('report',(t-p[3])*30)+PL('🌙 자리 비움 보상 UP','#1f9d55',t,W2('P6','자리'));},
P7:(t,D)=>{const p=PARTS.P7;
 if(t<p[1]) return bg(t)+V('fish',150+t*30)+PL('🐟 잡을 때 물고기 한 마리로','#3a6ad0',t,W2('P7','물고기가'))+stamp(250,420,'고침 ✓','#1f9d55',t,p[1]-0.5,-8);
 return bg(t)+V('fish',Math.min(311,222+(t-p[1])*30))+PL('🏷 NEW · 완벽 표시 크기 통일','#6b4bd0',t,W2('P7','표시'))+stamp(250,420,'고침 ✓','#1f9d55',t,W2('P7','고쳤어요'),-8);},
E1:(t,D)=>{const e=PARTS.E1_end,p=PARTS.E1,dk=t>e;
 if(!dk&&t<p[2]) return bg(t)+V('mail',Math.min(127,t*28))+(t>=p[1]?PL('📮 옥 200 · 소환권 10 · 혼 2시간','#b0701a',t,p[1]):'');
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('hide',5,`filter:brightness(${dk?0.15:0.5})${dk?' blur(3px)':''}`)}</div>`
 +(!dk?ctr(220,'새 저승에서 만나요!',30,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,p[2])):'')
 +(dk?`<img class="pt" src="${M}icon.png" style="left:${cxl(96)}px;top:110px;width:96px;height:96px;border-radius:22px;box-shadow:0 8px 24px rgba(0,0,0,.6);${pop(t,e)}">`
   +ctr(226,'개발일지 26',22,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,e+0.1))+ctr(262,'1.1.2 대규모 업데이트',30,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,e+0.2))+ctr(320,'저승사자 키우기',24,'#ffe9b0','text-shadow:3px 3px 0 #000;'+pop(t,e+0.35))+confetti(t,e):'');}
};
