// ── 26편 장면: 1.1.2 업데이트 (25편과 같은 방식: 나레이션 조각마다 화면 · 말하는 단어에 맞춰 대상 밖을 어둡게 + 노란 네모)
// 강조 네모 좌표 · 장면 안 시각 = 녹화 때 잰 값 (rec/rects.json → media/meta.json 의 R, 405×720 기준) · 녹화 속 노란 고리 = 실제로 누른 곳
const TTL={P1:'새 세계 · 53개 지역',P2:'지역 혼 밸런스',P3:'별 버튼 · 퀘스트 목록',P4:'낚시',P5:'낚시 표시 수정',P6:'주간 순위',P7:'그 밖에도'};
const ORD=['P1','P2','P3','P4','P5','P6','P7'];
const RR=META.R||{};const RC=(n,k)=>(RR[n]||{})[k];const MK=(n,k)=>((RR[n]||{})['t_'+k]||0)*30;
// 대상 밖을 어둡게 (액자 안에서만)
const spot=(R,cx,cy,Z,pad,t,t0)=>{if(!R||t<t0)return '';const x=FX(R[0],cx,Z)-pad-BX,y=FY(R[1],cy,Z)-pad-BY;return `<div class="pt" style="left:${BX}px;top:${BY}px;width:${BW}px;height:${BH}px;overflow:hidden;border-radius:16px;${fade(t,t0,0.2)}"><div style="position:absolute;left:${x}px;top:${y}px;width:${R[2]*Z+pad*2}px;height:${R[3]*Z+pad*2}px;border-radius:12px;box-shadow:0 0 0 999px rgba(8,4,20,.55)"></div></div>`;};
const hi=(R,cx,cy,Z,t,t0,col)=>spot(R,cx,cy,Z,5,t,t0)+ringOrig(R,cx,cy,Z,5,t,t0,col);
const PL=(w,y,s,col,t,t0)=>pill(cxl(w),y||100,s,col,t,t0,18);
// 떠오르는 음표
const notes=(x,y,t,t0)=>{if(t<t0)return '';let h='';for(let i=0;i<4;i++){const k=((t-t0)*0.9+i*0.25)%1;h+=`<div class="pt" style="left:${x+i*22+Math.sin((t+i)*4)*6}px;top:${y-k*46}px;font:22px GB;color:${['#ffd34a','#7ee2a0','#6ab8ff','#ff6a7a'][i]};text-shadow:2px 2px 0 #000;opacity:${1-k}">${i%2?'♫':'♪'}</div>`;}return h;};
const dark=(n,f,b)=>`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full(n,f,`filter:brightness(${b||.3}) blur(1.5px)`)}</div>`;
const SC={
H1:(t,D)=>{const p=PARTS.H1;
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px;transform:scale(${1.04+0.02*t});transform-origin:50% 40%">${full('field',t*30,'filter:brightness(.3) blur(1.5px)')}</div>`
 +ctr(140,'1.1.2',60,'#ffd34a','text-shadow:4px 4px 0 #000;'+pop(t,0.1))
 +ctr(214,'업데이트',32,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,W2('H1','업데이트는')))
 +chip(296,'🗺 새 세계 · 새 지역','#3a6ad0',t,W2('H1','새'),240)
 +chip(350,'🔍 작은 것까지 하나하나','#1f9d55',t,W2('H1','작은'),240);},
P1:(t,D)=>{const p=PARTS.P1;
 if(t<p[1]) return bg(t)+big2('town',20+t*30,202,250,0.92)+hi(RC('town','rank'),202,250,0.92,t,W2('P1','오환이'))
   +PL(220,100,'⭐ 지금 4환 → 곧 5환','#6b4bd0',t,W2('P1','오환이'));
 if(t<p[2]){const f=Math.min(300,120+(t-p[1])*30*2.6);return bg(t)+big2('reborn',f,202,360,0.82)+PL(190,100,'🌏 환생하면 새 세계','#6b4bd0',t,W2('P1','환생하면'));}
 if(t<p[3]){const f=MK('atlas','map')-6+(t-p[2])*30*2.7;return bg(t)+big2('atlas',f,202,300,0.92)+hi(RC('atlas','tabs'),202,300,0.92,t,W2('P1','오십삼'))
   +PL(250,100,'🗺 새 세계 5곳 · 53개 지역','#1f9d55',t,W2('P1','세계'));}
 const f=MK('move','go1')-12+(t-p[3])*30*2.6;
 return bg(t)+big2('move',f,202,250,0.9)+hi(RC('move','region2'),202,250,0.9,t,p[3]+0.1)+notes(FX(280,202,0.9),FY(70,250,0.9),t,p[3]+0.2)
   +PL(250,100,'🎵 지역마다 다른 배경음악','#3a6ad0',t,W2('P1','배경음악도'));},
P2:(t,D)=>{const p=PARTS.P2,f=10+t*30;
 return bg(t)+big2('hard',f,202,380,0.84)
   +(t<p[1]?PL(200,100,'👣 맵마다 다른 길','#3a6ad0',t,0.1):t<p[2]?PL(220,100,'🧱 걸어가기 힘든 지역','#b0301a',t,W2('P2','힘든')):PL(210,100,'💠 혼이 더 많이 나와요','#1f9d55',t,W2('P2','더')))
   +stamp(225,400,'혼 + ▲','#1f9d55',t,W2('P2','더'),-8);},
P3:(t,D)=>{const p=PARTS.P3,cy=370,Z=0.8;
 if(t<p[3]){const f=Math.max(0,(t-0.9)*30);let r='';
  if(t>=p[1]&&f<MK('qlist','menu')) r=hi(RC('qlist','star'),202,cy,Z,t,W2('P3','뭘'));
  else if(t>=p[2]){const rw=RC('qlist','rows')||[],a=W2('P3','일일'),b=W2('P3','수집'),c=W2('P3','퀘스트',1),i=t<b?0:t<c?1:2;
   r=spot(rw[i],202,cy,Z,5,t,[a,b,c][i])+[0,1,2].map(j=>j<=i?ringOrig(rw[j],202,cy,Z,5,t,[a,b,c][j],j===i?'#ffd34a':'#8a7ad0'):'').join('');}
  return bg(t)+big2('qlist',f,202,cy,Z)+r
   +(t<p[1]?PL(200,100,'🗺 지역이 많아져서','#3a3058',t,0.1):t<p[2]?PL(220,100,'❓ 뭘 해야 할지 헷갈려요','#b0301a',t,p[1]):PL(220,100,'⭐ 별 버튼 하나에 모았어요','#b0701a',t,W2('P3','별')));}
 const rt=6.1+(t-p[3])*2.36,f=rt*30;
 return bg(t)+big2('qlist',f,202,cy,Z)+(rt>7.9&&rt<8.7?hi(RC('qlist','go'),202,cy,Z,t,p[3]+(7.9-6.1)/2.36):'')
   +PL(200,100,'🧭 이동 버튼 하나로','#1f9d55',t,W2('P3','이동'));},
P4:(t,D)=>{const p=PARTS.P4,cy=320,Z=0.92;
 if(t<p[1]){const f=t*30*0.85;return bg(t)+big2('chal',f,202,cy,Z)+hi(RC('chal','chal'),202,cy,Z,t,W2('P4','어디'))
   +PL(220,100,'🎣 낚시가 어디 있지?','#3a3058',t,W2('P4','어디'));}
 if(t<p[2]){const f=72+(t-p[1])*30*2.1;return bg(t)+big2('chal',f,202,cy,Z)+hi(RC('chal','fish'),202,cy,Z,t,W2('P4','도전')+0.1)
   +PL(220,100,'⚔ 도전 ▾ 안에 낚시','#6b4bd0',t,W2('P4','도전'));}
 const rt=5.0+(t-p[2])*1.85,f=rt*30;
 const r=rt<MK('chal','live')/30-0.3?hi(RC('chal','ev'),202,cy,Z,t,W2('P4','전설')):hi(RC('chal','clk'),202,cy,Z,t,p[2]+(MK('chal','live')/30+0.4-5.0)/1.85,'#ff6a7a');
 return bg(t)+big2('chal',f,202,cy,Z)+r+PL(270,100,'🐉 전설 출몰 18:00 ~ 23:00','#b0301a',t,W2('P4','저녁'));},
P5:(t,D)=>{const p=PARTS.P5,cy=300,Z=1.0;
 if(t<p[1]){const f=Math.min(MK('fish','done')+12,MK('fish','reel')-20+t*30*1.1);
  return bg(t)+big2('fish',f,202,cy,Z)+(f>=MK('fish','done')?hi(RC('fish','art'),202,cy,Z,t,0):'')
   +PL(200,100,'🐟 물고기는 한 마리로','#3a6ad0',t,W2('P5','물고기가'));}
 const f=MK('fish','done')+12+(t-p[1])*30;
 return bg(t)+big2('fish',f,202,cy,Z)+hi(RC('fish','tags'),202,cy,Z,t,W2('P5','뉴랑'))
   +PL(230,100,'🏷 NEW · 완벽 같은 크기로','#6b4bd0',t,W2('P5','뉴랑'))+stamp(240,430,'고침 ✓','#1f9d55',t,W2('P5','고쳤어요'),-8);},
P6:(t,D)=>{const p=PARTS.P6,cy=290,Z=1.0,f=20+t*30;
 const r=t<p[2]?hi(RC('rank','tabs'),202,cy,Z,t,W2('P6','주간')):hi(RC('rank','week2'),202,cy,Z,t,W2('P6','월요일'),'#ff6a7a');
 return bg(t)+big2('rank',f,202,cy,Z)+r
  +(t<p[1]?PL(230,100,'🏆 주간 원귀 · 주간 콤보','#1f9d55',t,0.1):t<p[2]?PL(240,100,'⚠ 마감이 늦어 기록이 빠졌어요','#b0301a',t,p[1]):PL(230,100,'⏰ 월요일 0시 정확히 마감','#6b4bd0',t,W2('P6','월요일')));},
P7:(t,D)=>{const p=PARTS.P7;
 if(t<p[1]){const w=150,h=198,y=190;return bg(t)
   +card(BX,BY,BW,BH,'')
   +`<img class="pt" src="${M}dot_b.png" style="left:${BX+14}px;top:${y}px;width:${w}px;height:${h}px;image-rendering:pixelated;border-radius:8px;${pop(t,0.1)}">`
   +`<img class="pt" src="${M}dot_a.png" style="left:${BX+BW-14-w}px;top:${y}px;width:${w}px;height:${h}px;image-rendering:pixelated;border-radius:8px;${pop(t,W2('P7','도트'))}">`
   +BEF(BX+20,y-34,t,0.1)+AFT(BX+BW-14-w+6,y-34,t,W2('P7','도트'))+ctr(410,'지장보살 석상',18,'#cfc6ea','text-shadow:2px 2px 0 #000;'+pop(t,0.2))
   +PL(160,100,'🎨 도트 다듬기','#b0701a',t,W2('P7','도트'));}
 if(t<p[2]){const f=(t-p[1])*30*2.7;return bg(t)+big2('lang',f,202,330,0.9)+PL(230,100,'🌐 4개 언어 · 1,500줄 점검','#3a6ad0',t,W2('P7','번역'));}
 const g=W2('P7','뒷산');
 if(t<g) return bg(t)+big2('tank',20+(t-p[2])*30*1.5,202,330,0.9)+PL(170,100,'🐟 집무실 수족관','#3a6ad0',t,W2('P7','수족관과'));
 return bg(t)+big2('craft',20+(t-g)*30*1.3,202,330,0.9)+PL(150,100,'🌿 뒷산 약방','#1f9d55',t,g);},
E1:(t,D)=>{const e=PARTS.E1_end,p=PARTS.E1,dk=t>e,cy=330,Z=1.0;
 if(!dk&&t<p[2]){const f=t*30;const r=f<MK('mail','got')?hi(RC('mail','item'),202,cy,Z,t,0.3):hi(RC('mail','gift'),202,cy,Z,t,W2('E1','옥'));
  return bg(t)+big2('mail',f,202,cy,Z)+r+PL(230,100,'📮 업데이트 기념 선물','#b0701a',t,0.2);}
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('field',60+t*20,`filter:brightness(${dk?0.15:0.55})${dk?' blur(3px)':''}`)}</div>`
 +(!dk?ctr(220,'새 저승에서 만나요!',30,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,p[2])):'')
 +(dk?`<img class="pt" src="${M}icon.png" style="left:${cxl(96)}px;top:110px;width:96px;height:96px;border-radius:22px;box-shadow:0 8px 24px rgba(0,0,0,.6);${pop(t,e)}">`
   +ctr(226,'개발일지 26',22,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,e+0.1))+ctr(262,'1.1.2 업데이트',34,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,e+0.2))+ctr(326,'저승사자 키우기',24,'#ffe9b0','text-shadow:3px 3px 0 #000;'+pop(t,e+0.35))+confetti(t,e):'');}
};
