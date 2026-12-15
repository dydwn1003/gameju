// ── 26편(다시) 장면: 디테일을 챙겼어요
// 나레이션 조각 하나당 화면 하나 · 녹화 영상 속 노란 고리 = 실제로 누른 곳 (rec26d.js 의 tap)
// P2 도트 전/후 그림은 실제 게임 그림 시트(tools/qa/px_*.js 결과)에서 잘라낸 media/px/*.png (px_crop.py)
const TTL={H1:'디테일',P1:'지역 음악',P2:'도트 다듬기',P3:'혼 밸런스',P4:'창 · 버튼',P5:'낚시 표시',P6:'번역'};
const ORD=['P1','P2','P3','P4','P5','P6'];
const VZ={field:[330,.84],move:[330,.84],hard:[330,.84],rglist:[360,.72],mail:[355,.95],fish:[330,1.25],lang:[355,.68]};
const V=(n,f,cy,Z)=>big2(n,f,202,cy||VZ[n][0],Z||VZ[n][1]);
const PL=(s,col,t,t0)=>t<t0?'':`<div class="pt" style="left:0;width:405px;top:102px;text-align:center;${pop(t,t0)}"><span style="display:inline-block;font:18px GB;color:#fff;background:${col};padding:8px 12px;border-radius:12px;border:2px solid #ffffff55;box-shadow:3px 3px 0 #000;white-space:nowrap">${s}</span></div>`;
// 도트 전/후 카드: h = 좌우(전 | 후) · v = 위아래
const PXI=(n,x,y,s)=>`<img class="pt" src="${M}px/${n}.png" style="left:${x}px;top:${y}px;width:${s[0]}px;height:${s[1]}px;image-rendering:pixelated">`;
const PXS={rod_b:[80,72],rod_a:[91,80],whale_b:[273,132],whale_a:[273,147],jizo_b:[264,432],jizo_a:[264,432],blade_b:[128,240],blade_a:[112,240],chain_b:[112,96],chain_a:[112,104]};
const sz=(n,k)=>[PXS[n][0]*k,PXS[n][1]*k];
const PAN=(x,y,w,h,t,t0)=>`<div class="pt" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:12px;background:#4a6a5a;border:2px solid #ffffff22;${pop(t,t0)}"></div>`;
const BA=(name,items,mode,t,t0)=>{if(t<t0)return '';let h=card(BX,BY+6,BW,BH-12,'',pop(t,t0))+`<div class="pt" style="left:0;width:405px;top:${BY+18}px;text-align:center;font:20px GB;color:#ffd34a;${pop(t,t0)}">${name}</div>`;
 const k=items.k,t1=t0+0.2;
 if(mode==='h'){const y0=BY+52,hh=BH-112,pw=146,ys=items.b.length>1?[0.36,0.82]:[0.5];
  [[items.b,0.25,t0],[items.a,0.75,t1]].forEach(([L,fx,tt])=>{const cx=BX+BW*fx;h+=PAN(cx-pw/2,y0,pw,hh,t,tt);
   L.forEach((n,i)=>{const s=sz(n,k[i]);h+=`<div class="pt" style="${pop(t,tt+0.05)}">${PXI(n,cx-s[0]/2,y0+hh*ys[i]-s[1]/2,s)}</div>`;});});
  h+=arrow(FCX-16,y0+hh/2-3,32,t,t1-0.1)+BEF(BX+BW*0.25-14,BY+BH-50,t,t0)+AFT(BX+BW*0.75-26,BY+BH-50,t,t1);}
 else{const b=items.b[0],a=items.a[0],sb=sz(b,k[0]),sa=sz(a,k[0]),pw=BW-30,ph=(BH-112)/2-4,y0=BY+52;
  h+=PAN(BX+15,y0,pw,ph,t,t0)+`<div class="pt" style="${pop(t,t0+0.05)}">${PXI(b,FCX-sb[0]/2,y0+ph/2-sb[1]/2,sb)}</div>`+BEF(BX+22,y0+6,t,t0)
   +PAN(BX+15,y0+ph+8,pw,ph,t,t1)+`<div class="pt" style="${pop(t,t1+0.05)}">${PXI(a,FCX-sa[0]/2,y0+ph+8+ph/2-sa[1]/2,sa)}</div>`+AFT(BX+22,y0+ph+14,t,t1);}
 return h;};
const SC={
H1:(t,D)=>{const p=PARTS.H1,z=lin(t,[[0,.84],[D,1.9]]),cy=lin(t,[[0,330],[D,400]]);
 return bg(t)+V('field',10+t*30,cy,z)+PL('🔍 작은 디테일','#6b4bd0',t,W2('H1','디테일'))
  +chip(390,'🎵 음악 · 🎨 도트 · 🌐 번역','#3a3058',t,p[2]+0.5,280);},
P1:(t,D)=>{const p=PARTS.P1;
 if(t<p[1]){const f=10+t*29;return bg(t)+V('move',f)+PL('🎵 지역마다 배경음악','#3a6ad0',t,0.1)+(f>=48?chip(440,'♪ 해파리 등불 바다','#1f9d55',t,(48-10)/29,230):'');}
 const f=150+(t-p[1])*30;return bg(t)+V('move',f)+PL('🎵 53곳 · 모두 다른 곡','#1f9d55',t,W2('P1','오십삼'))+(f>=195?chip(440,'♪ 별모래 섬','#6b4bd0',t,p[1]+45/30,230):'');},
P2:(t,D)=>{const p=PARTS.P2,w1=W2('P2','낚싯대'),w2=W2('P2','고래'),w3=W2('P2','지장보살');
 if(t<p[1]) return bg(t)+V('field',40+t*30,lin(t,[[0,300],[p[1],250]]),lin(t,[[0,1.2],[p[1],2.4]]))+PL('🎨 도트 하나하나','#6b4bd0',t,0.1);
 if(t<w2) return bg(t)+BA('🎣 낚싯대 아이콘',{b:['rod_b'],a:['rod_a'],k:[1.45]},'h',t,Math.min(w1,p[1]+0.05));
 if(t<w3) return bg(t)+BA('🐋 물 뿜는 고래',{b:['whale_b'],a:['whale_a'],k:[0.85]},'v',t,w2);
 if(t<p[2]) return bg(t)+BA('🗿 지장보살 석상',{b:['jizo_b'],a:['jizo_a'],k:[0.56]},'h',t,w3);
 return bg(t)+BA('⛓ 사슬 말뚝 · 칼날 장승',{b:['blade_b','chain_b'],a:['blade_a','chain_a'],k:[0.6,0.6]},'h',t,p[2]);},
P3:(t,D)=>{const p=PARTS.P3;
 return bg(t)+V('hard',10+t*32)+PL('⛰ 걸어가기 힘든 지역','#3a3058',t,0.1)+chip(440,'👻 혼 수확 +','#1f9d55',t,W2('P3','더'),200);},
P4:(t,D)=>{const p=PARTS.P4;
 if(t<p[1]) return bg(t)+V('rglist',Math.min(110,40+t*34),lin(t,[[0,360],[1.4,360],[1.9,330]]),lin(t,[[0,.72],[1.4,.72],[1.9,.84]]))+PL('🗺 지역 목록 · 가리는 창 없이','#3a6ad0',t,0.1);
 const f=(t-p[1])*30;return bg(t)+V('mail',f)+PL('📮 받기 연타해도 한 번만','#b0701a',t,p[1])+stamp(250,420,'고침 ✓','#1f9d55',t,W2('P4','고쳤어요'),-8);},
P5:(t,D)=>{const p=PARTS.P5;
 if(t<p[1]) return bg(t)+V('fish',112+t*27)+PL('🐟 잡는 순간 한 마리만','#3a6ad0',t,W2('P5','물고기가'));
 return bg(t)+V('fish',180+(t-p[1])*30,330,1.5)+PL('🏷 NEW · 완벽 크기 맞춤','#6b4bd0',t,p[1])+ringR(FX(227,202,1.5)-110,FY(355,330,1.5)-28,220,56,t,W2('P5','완벽'),'#ffd34a');},
P6:(t,D)=>{const p=PARTS.P6,a=W2('P6','영어'),b=W2('P6','일본어'),c=W2('P6','중국어');
 const f=lin(t,[[0,20],[a+0.15,40],[b+0.1,70],[c+0.1,122],[D,159]]);const L=f<38?'한국어':f<68?'English':f<118?'日本語':'中文';
 return bg(t)+V('lang',f)+PL('🌐 '+L,'#3a6ad0',t,0.1)+(t>=p[1]?chip(440,'📝 1,500개 넘는 문장','#1f9d55',t,p[1],240):'');},
E1:(t,D)=>{const e=PARTS.E1_end,p=PARTS.E1,dk=t>e;
 if(!dk&&t<p[2]) return bg(t)+V('field',100+t*30,lin(t,[[0,400],[p[2],330]]),lin(t,[[0,1.5],[p[2],.84]]))+PL('✨ 티 안 나는 곳까지','#6b4bd0',t,0.1);
 return bg(t)+`<div class="pt" style="left:0;top:0;width:405px;height:720px">${full('field',150+(t-p[2])*20,`filter:brightness(${dk?0.15:0.5})${dk?' blur(3px)':''}`)}</div>`
 +(!dk?ctr(220,'새 저승에서 만나요!',30,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,p[2])):'')
 +(dk?`<img class="pt" src="${M}icon.png" style="left:${cxl(96)}px;top:110px;width:96px;height:96px;border-radius:22px;box-shadow:0 8px 24px rgba(0,0,0,.6);${pop(t,e)}">`
   +ctr(226,'개발일지 26',22,'#ffd34a','text-shadow:3px 3px 0 #000;'+pop(t,e+0.1))+ctr(262,'디테일을 챙겼어요',30,'#fff','text-shadow:3px 3px 0 #000;'+pop(t,e+0.2))+ctr(320,'저승사자 키우기',24,'#ffe9b0','text-shadow:3px 3px 0 #000;'+pop(t,e+0.35))+confetti(t,e):'');}
};
