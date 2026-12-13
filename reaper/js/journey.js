// 기존 도감과 채집 가방을 공유하며, 일회성 보상은 세이브에 함께 기록한다.
const Journey = (() => {
  const state = () => {
    const s = Game.S;
    if (!s.journey) s.journey = { tank: [], passed: {}, seals: 0, talisman: 0 };
    return s.journey;
  };
  const seasons = [
    ['홍련의 주', '직접 공격과 공격 스킬 피해 +20%'],
    ['서리의 주', '일반·정예·보스·무리 층 제한 시간 +3초'],
    ['혼불의 주', '자동 공격 피해 +25%'],
    ['달빛의 주', '스킬 재사용 대기시간 회복 속도 +25%']
  ];
  const week = () => Math.floor((Date.now() + 9*3600000 + 3*86400000) / 604800000) % 4;
  const theme = i => seasons[i ?? week()];
  const paths = [
    ['아이의 연','끊어진 실을 잇는다','빨간 연이 지붕을 넘었어요. 아이는 연을 따라 달리다 하늘에서 손을 흔들었어요.'],
    ['마지막 옛이야기','이야기의 끝을 묻는다','“그렇게 모두 집에 돌아왔단다.” 손주의 꿈에 마지막 한 줄이 닿았어요.'],
    ['빈 답안지','벼루를 씻는다','선비는 답 대신 매화 한 가지를 그렸어요. 오래 움켜쥔 손이 처음으로 펴졌어요.'],
    ['가마 너머','편지를 전한다','“그날 내 손을 잡아 줘서 고마웠어요.” 가마 안에 복사꽃 향기만 남았어요.'],
    ['마지막 보초','교대 종을 울린다','젊은 군졸이 성문을 넘겨받았어요. 병사는 눈 덮인 고향을 향해 걸어갔어요.'],
    ['빈 그물','밧줄을 풀어 준다','작은 배가 고요한 물가에 닿았어요. 어부는 두 손에 남은 소금기를 씻었어요.'],
    ['외상 장부','마지막 장을 펼친다','갚지 않아도 된다는 글씨가 빼곡했어요. 상인이 엽전 대신 웃음을 남겼어요.'],
    ['염주 한 알','떨어진 한 알을 건넨다','스님이 빼낸 한 알을 당신의 손 위에 놓았어요. “가끔은 차사님도 쉬어 가세요.”'],
    ['끝나지 않은 춤','마지막 장단을 친다','마당을 채우던 부채가 사뿐히 접혔어요. 대나무 잎이 박수처럼 흔들렸어요.'],
    ['빈 잔','따끈한 국을 내준다','“집에서 먹던 맛이구나.” 술꾼은 국 한 그릇을 비우고 먼저 일어섰어요.'],
    ['곳간지기','햇볕 드는 창을 연다','고양이는 빛이 드는 자리에서 몸을 길게 폈어요. 저편에서 익숙한 발소리가 들려요.'],
    ['다시 만난 날','대문을 열어 준다','낡은 짚신 한 켤레가 보였어요. 강아지는 차사를 한 번 돌아보고 힘껏 달려갔어요.'],
    ['산의 선물','약초를 산에 심는다','영약은 숲이 됐어요. 약초꾼은 새싹 한 포기를 쓰다듬고 길을 떠났어요.'],
    ['낡은 투구','투구를 받아 든다','따뜻한 바람이 장군의 흰 머리를 흩뜨렸어요. 오늘은 그저 아버지로 돌아가요.'],
    ['달빛 시조','마지막 구절을 적는다','달빛이 종이에 스며들었어요. 그녀의 이름을 적은 시집이 세상에 남았어요.'],
    ['도깨비 잔치','방망이로 장단을 맞춘다','마지막 웃음이 메아리쳤어요. 떠난 자리엔 조그만 메밀묵 한 접시가 놓였어요.'],
    ['여의주','물에 비친 달을 가리킨다','잃어버린 빛이 눈 속에 있었어요. 이무기는 처음으로 구름 위에 올랐어요.'],
    ['첫 이름','명부 첫 장을 내민다','혼은 스스로 이름을 썼어요. 처음 생긴 길 위에 별이 하나 켜졌어요.']
  ];
  const courts = [
    ['등활','죽어 가는 불씨를 살려라','다시 일어설 기회를 얻은 혼이 첫 다리를 놓았어요.'],
    ['흑승','얽힌 검은 줄을 풀어라','거짓으로 엉킨 매듭이 풀려 길이 열렸어요.'],
    ['중합','바윗문 사이의 길을 열어라','서로를 밀치던 두 사람이 함께 문을 받쳤어요.'],
    ['규환','울음 속의 이름을 기억하라','이름을 불러 주자 외침이 잠잠해졌어요.'],
    ['대규환','잃어버린 메아리를 돌려줘라','사과가 마침내 닿아 오래된 소음이 멎었어요.'],
    ['초열','불길을 가르는 길을 밝혀라','성을 내던 혼이 먼저 물 한 바가지를 건넸어요.'],
    ['대초열','일곱 문에 불을 밝혀라','일곱 문이 한꺼번에 열리고 찬바람이 불었어요.'],
    ['무간','끝없는 밤에 새벽을 불러라','마지막 쇠사슬이 풀렸어요. 집무실 수족관에 금빛 등불이 켜집니다.']
  ];
  const recipes = [
    ['바람 부적',3,0,'혼 수확 2배 · 5분'],
    ['달빛 환약',2,1,'낚싯줄이 안정돼 다음 일반 낚시의 성공 구간 +10%p'],
    ['산신의 향',5,2,'다음 저승탑 도전 1회 · 첫 층부터 공격 피해 +15% · 금주의 기운과 겹치면 높은 쪽만 · 달빛의 주에는 아껴 둬요']
  ];
  function open(page, ui) {
    const s = Game.S, a = state(), f = Fish.st(), {modal, close, sprite, action} = ui;
    const accessible = () => Game.roomRank() >= 4;
    const save = () => { Game.save(); Sound.play('buy'); };
    const button = (key,label,off=false,kind='') => `<button class="btn ${kind==='lit'?'':'dark'} jr-b ${kind}" data-jr="${key}" ${off?'disabled':''}>${label}</button>`;
    const shell = (title, body, handle, back=null) => {
      const box = modal(`<div class="jr"><h2>${title}</h2>${body}
        <div class="jr-footer">${back ? button('back','‹ 목록'):''}${button('close','닫기')}</div></div>`);
      box.querySelectorAll('[data-jr]').forEach(b => b.onclick = () => {
        if (!b.isConnected || b.disabled) return;
        const k=b.dataset.jr;
        if (k==='close') close();
        else if (k==='back') show(back);
        else handle(k,box);
      });
      return box;
    };
    const go = k => {close();action(k)};
    function show(k) {
      if (k==='map') return atlas(Game.mapPos().w);
      if (k==='tank') return tank();
      if (k==='soul') return souls();
      if (k==='tower') return tower();
      if (k==='hell') return hell();
      if (k==='craft') return craft();
    }
    function atlas(w) {
      const at=Game.mapPos(), home=Game.mapCur(), on=!!BAL.mapsOn;
      const coords=[[12,78],[37,75],[62,84],[86,70],[68,49],[41,51],[15,36],[40,17],[76,18]];
      const nodes=WORLDS[w].map((L,i)=>{
        const here=at.w===w&&at.i===i, can=Game.mapCan(w,i);
        return `<button data-jr="p${i}" aria-label="${(L||REGIONS[i]).name}" class="jr-node ${here?'here':''}" style="left:${coords[i][0]}%;top:${coords[i][1]}%">${can?i+1:'·'}</button>`;
      }).join('');
      const box=shell('세계 지도',`<div class="jr-world">${WORLD_NAME.map((n,i)=>button('w'+i,n,false,i===w?'lit':'')).join('')}</div>
        <div class="jr-map" style="--land:${['#336c68','#29628d','#365338','#67456f','#863439','#29527e'][w]}"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path fill="#fff1ba" d="M80 7h5v3h2v6h-3v2h-5v-3h-2v-6h3z"/><path fill="#12152866" d="M0 48V26h8v-9h8v8h9v8h15v-5h12v-9h9v8h8v9h15v-6h8v-9h8v79H0Z"/><path fill="none" stroke="#74cbdd77" stroke-width="6" d="M58 0V32H26V65H50V100"/><polyline points="${coords.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#ffdb91" stroke-width="1.7" stroke-dasharray="3 1.5"/></svg>${nodes}</div>
        <div id="jr-dest"></div>${at.visit?button('home','내 근무지로 복귀'):''}`,key=>{
        if(key==='home'){if(Game.mapGo(home.w,home.i))go('refresh')}
        else if(key[0]==='w')atlas(+key.slice(1));
        else select(+key.slice(1));
      });
      function select(i){
        const L=WORLDS[w][i], can=Game.mapCan(w,i), here=at.w===w&&at.i===i;
        box.querySelectorAll('.jr-node').forEach((b,j)=>b.classList.toggle('sel',j===i));
        const d=box.querySelector('#jr-dest');
        d.innerHTML=`<p><b>${i+1}. ${(L||REGIONS[i]).name}</b> · ${L?'도감 '+Life.rdexCount(L).join('/'):'시작 마을'}<br>${!on?'지역 개편을 켜야 이동할 수 있어요':can?'혼 수확 '+ +(Game.walkMulAt(w,i)*100).toFixed(2)+'%':w+'환 · '+RANKS[i].name+'부터 열려요'}</p>${button('travel',here?'현재 위치':can?'이동하기':'아직 잠긴 지역',here||!can,'lit')}`;
        d.querySelector('button').onclick=()=>{if(Game.mapGo(w,i))go('refresh')};
      }
      select(at.w===w?at.i:0);
    }
    function tank(){
      const fish=Fish.LIST.filter(x=>f.dex[x.id]);
      if(f.legend)fish.push(Fish.BIG);
      const selected=a.tank.filter(id=>fish.some(x=>x.id===id));
      const box=shell('집무실 수족관',`<div class="jr-tank ${a.seals===8?'gold':''}"><canvas width="160" height="100" aria-label="전시 중인 물고기 ${selected.length}마리"></canvas>${selected.length?'':'<p>아래에서 물고기를 골라 주세요</p>'}</div>
        <p>전시 중 ${selected.length}마리 · 어종마다 한 마리씩 전시해요.<br>전시 중인 물고기를 누르면 수조에서 빼요.</p>
        <div class="jr-grid jr-stock">${fish.map(x=>button(x.id,`<img src="${Fish.url(x.id,2)}"><br>${x.name}<em>${f.big[x.id]||f.legendBig||'-'}cm · ${selected.includes(x.id)?'전시 중':'넣기'}</em>`,false,selected.includes(x.id)?'lit':'')).join('')}</div>
        ${Scene.inOffice()?'':button('fish','삼도천 낚시로')}`,key=>{
          if(key==='fish')return go('fish');
          if(!fish.some(x=>x.id===key))return;
          a.tank=selected.includes(key)?selected.filter(x=>x!==key):selected.concat(key);
          const scroll=box.querySelector('.jr-stock').scrollTop;
          save();tank();
          document.querySelector('.jr-stock').scrollTop=scroll;
        });
      Aquarium.mount(box.querySelector('canvas'),selected,a.seals===8);
    }
    function souls(){
      const ids=paths.map((_,i)=>i).sort((a,b)=>Number(!!s.dex[b])-Number(!!s.dex[a]));
      shell('성불 명부',`<p>혼령을 한 번 만나면 마지막 부탁을 들을 수 있어요.<br>성불한 혼령도 도감에 남아요.</p><div class="jr-grid">${ids.map(i=>button(i,`<img src="${sprite(i,!!s.dex[i],3)}"><br>${s.dex[i]?paths[i][0]:'???'}<em>${a.passed[i]?'성불 완료':s.dex[i]?'사연 듣기':RANKS[SPECIALS[i].region].name+' 지역'}</em>`,!s.dex[i],s.dex[i]&&!a.passed[i]?'lit':'')).join('')}</div>`,k=>farewell(+k));
    }
    function farewell(i, animate=false){
      const [name,choice,end]=paths[i], done=a.passed[i];
      shell(name,`<div class="jr-dawn ${animate?'rise':''}"><img src="${sprite(i,true,5)}"></div><p>${SPECIALS[i].lore}</p>${done?`<p class="jr-end">${end}</p><b>성불 완료</b>`:button('send',choice,false,'lit')}`,()=>{
        if(!s.dex[i]||a.passed[i])return;
        a.passed[i]=1;save();Sound.play('promote');farewell(i,true);
      },'soul');
    }
    function tower(){
      shell('저승탑 · 금주의 기운',`<p>매주 월요일 0시 한국 시간에 바뀌어요.<br>토벌에는 적용되지 않아요.</p>${seasons.map((_,i)=>{const [n,d]=theme((week()+i)%4);return `<div class="pbox jr-row"><b>${i?'+'+i+'주':'이번 주'} · ${n}</b><p>${d}</p></div>`}).join('')}${button('go','탑에 도전하기',false,'lit')}`,()=>go('tower'));
    }
    function hell(){
      if(!accessible())return shell('팔열지옥','<p>차사장으로 승진하면 첫 관문이 열려요.</p>',()=>{});
      shell('팔열지옥 · 여덟 문',`<p>빛나는 봉인을 순서대로 눌러 혼을 인도하세요.</p><div class="jr-grid">${courts.map(([name],i)=>button(i,`${i+1} · ${name}<em>${i<a.seals?'해방':i===a.seals?'도전':'잠김'}</em>`,i>a.seals,i===a.seals?'lit':'')).join('')}</div>${!Scene.inRoom()?button('room','지옥 골짜기로'):''}`,k=>k==='room'?go('hell'):trial(+k));
    }
    function trial(i) {
      if(i>a.seals)return;
      const [name,hint,end]=courts[i];
      if(i<a.seals)return shell(name+'지옥',`<p class="jr-end">${end}</p>${i<7?button('next','다음 관문'):''}`,()=>trial(i+1),'hell');
      const count=3+Math.floor(i/2),seq=[];
      for(let j=0;j<count;j++)seq.push((j?seq[j-1]+1+Math.floor(Math.random()*3):Math.floor(Math.random()*4))%4);
      let pos=0,ready=false;
      const box=shell(name+'지옥',`<p>${hint}</p><p id="jr-step">봉인 ${count}개를 기억하세요</p><div class="jr-grid">${['水 물','火 불','木 나무','土 흙'].map((n,j)=>button(j,n,true,'seal')).join('')}</div>${button('retry','다시 보기')}`,key=>{
        if(key==='retry')return trial(i);
        if(!ready||a.seals!==i)return;
        if(+key!==seq[pos]){ready=false;tip.textContent='순서가 달라요. 다시 보기를 눌러 주세요.';pads.forEach(b=>b.disabled=true);return}
        pos++;tip.textContent=pos+' / '+count;
        if(pos===count){a.seals++;save();Sound.play('promote');trial(i)}
      },'hell');
      const pads=box.querySelectorAll('.seal'),tip=box.querySelector('#jr-step');
      seq.forEach((n,j)=>setTimeout(()=>{if(!box.isConnected)return;pads[n].classList.add('lit');setTimeout(()=>pads[n].classList.remove('lit'),490)},650+j*720));
      setTimeout(()=>{if(!box.isConnected)return;ready=true;tip.textContent='기억한 순서대로 눌러요';pads.forEach(b=>b.disabled=false)},650+count*720);
    }
    function craft(){
      if(!accessible())return shell('뒷산 약방','<p>차사장으로 승진하면 약방이 열려요.</p>',()=>{});
      const bag=s.flowers||(s.flowers={});
      const blocked=i=>i===0?s.boostUntil>Date.now()+(BAL.BOOST_CAP_MIN-5)*60000:i===1?a.tonic:a.talisman;
      shell('뒷산 약방',`<p>망각초 ${bag.mang||0} · 저승 연꽃 ${bag.lotus||0}</p>${recipes.map(([n,m,l,d],i)=>`<div class="pbox jr-row"><b>${n}</b><p>${d}</p>${button(i,blocked(i)?(i?'사용 대기 중':'효과 시간 가득 참'):`망각초 ${m}${l?' · 연꽃 '+l:''} 소모해 제작`,blocked(i)||(bag.mang||0)<m||(bag.lotus||0)<l,'lit')}</div>`).join('')}${Scene.inRoom()?'':button('room','뒷산으로 채집 가기')}`,key=>{
        if(key==='room')return go('mountain');
        const i=+key,[,m,l]=recipes[i];
        if(blocked(i)||(bag.mang||0)<m||(bag.lotus||0)<l)return;
        bag.mang-=m;if(l)bag.lotus-=l;
        if(i===0)Game.addBoost(5);
        if(i===1)a.tonic=1;
        if(i===2)a.talisman=1;
        save();craft();ui.toast(recipes[i][0]+' 제작 완료');
      });
    }
    show(page);
  }
  function use(key){
    if(!state()[key])return false;
    state()[key]=0;Game.save();return true;
  }
  return {open,theme,week,use};
})();

// 집무실과 도감에서 같은 수조를 서로 다른 해상도로 그린다.
// 원본 물고기는 왼쪽을 바라본다. 머리는 유지하고 뒤쪽으로 갈수록 꼬리의 움직임을 키운다.
const Aquarium = (() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const layers = new Map();
  function scenery(w,h,gold) {
    const key = [w,h,gold].join('/');
    if(layers.has(key)) return layers.get(key);
    const layer=document.createElement('canvas'); layer.width=w; layer.height=h;
    const c=layer.getContext('2d');
    const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),a,b)};
    const sea=c.createLinearGradient(0,0,0,h);
    sea.addColorStop(0,'#50c3bf');sea.addColorStop(.16,'#237fa1');sea.addColorStop(.68,'#14426a');sea.addColorStop(1,'#101a40');
    c.fillStyle=sea;c.fillRect(0,0,w,h);
    for(let y=0;y<h;y++){
      for(let j=0;j<4;j++){
        const x=w*(.14+j*.28)-y*.4;
        rect(x,y,Math.ceil(w*.083),1,'#baffeb12');rect(x-3,y,1,1,'#dfffff17');
      }
    }
    const mini=w<90;
    for(let i=0;i<w;i++){
      const y=h-2-Math.floor((.5+.5*Math.cos(i/w*12))*h*.055);
      rect(i,y,1,h-y,'#18364b');rect(i,y,1,1,i%4?'#439594':'#87c8b4');
    }
    for(const [fraction,scale] of [[.04,.45],[.09,.3],[.16,.18],[.79,.24],[.9,.51],[.96,.35]]){
      const H=Math.floor(h*scale);
      for(let j=0;j<H;j++){
        const x=fraction*w+Math.sin(j*.21+fraction*20)*(mini?1:2);
        rect(x,h-3-j,mini?1:2,1,'#1d9e89');
        if(j%4===0)rect(x+(j%8?1:-2),h-4-j,mini?1:3,mini?1:2,'#70d69c');
      }
    }
    for(let i=0;i<w;i+=3)rect(i,h-1-(i*7%3),2,1,i%2?'#287084':'#142a4a');
    rect(0,0,w,1,'#b9fff9');
    if(gold){
      const x=w-9;rect(x,0,1,4,'#ffdc77');rect(x-2,4,5,6,'#ff8b4e');rect(x-1,4,3,6,'#fff19a');rect(x,10,1,3,'#fdb040');
    }
    layers.set(key,layer);return layer;
  }
  function swim(c,w,h,ids,t,gold){
    c.save();c.imageSmoothingEnabled=false;
    c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(scenery(w,h,gold),0,0);
    const mini=w<90;
    for(let i=0;i<(mini?5:18);i++){
      const y=h-2-((i*13+t*(3+i%4)*h/38)%(h-1));
      const x=w*(i%2?.16:.83)+Math.sin(t*1.6+i)*w*.026+(i%5-2)*w*.019;
      c.fillStyle='#b8ffff94';c.fillRect(Math.round(x),Math.round(y),1,1);
      if(!mini&&i%3===0){c.strokeStyle='#b8ffff69';c.strokeRect(Math.round(x)-.5,Math.round(y)-.5,2,2)}
    }
    const n=ids.length, rows=Math.min(n,mini?4:6);
    ids.forEach((id,i)=>{
      if(!Fish.F(id))return;
      const img=Fish.art(id),seed=i*2.39996+id.charCodeAt(0)*.07;
      const speed=.44+(i%5)*.048;
      const q=seed+speed*t+.19*Math.sin(t*.85+seed);
      const phase=Math.sin(q), side=Math.cos(q), lane=i%rows;
      const length=Math.max(mini?7:15,Math.round(w*(mini?.32:.235)*Math.min(1,Math.sqrt(5/n))*(.94+.09*Math.sin(seed))));
      const x=w/2+phase*(w-length-2)*.5;
      const y=h*(.18+.62*(lane+.5)/rows+(.13/Math.sqrt(n))*Math.sin(t*.83+seed)+.03*Math.cos(t*1.83+seed));
      const tilt=.12*Math.cos(t*.83+seed)+.035*Math.cos(q*3);
      // 방향을 틀 때는 옆모습이 좁아지고, 속도에 따라 꼬리 박자가 달라진다.
      const facing=side>0?-1:1;
      c.save();c.translate(Math.round(x),Math.round(y));c.rotate(tilt);
      c.scale(facing*(.27+.73*Math.min(1,Math.abs(side)*4)),1);
      const scale=length/24, beat=t*(5.2+speed*4)+1.9*Math.sin(q*2)+seed;
      const stride=mini?4:2;
      for(let col=0;col<24;col+=stride){
        const a=Math.round((col-12)*scale),b=Math.round((col+stride-12)*scale);
        const tail=Math.max(0,(col-6)/16);
        const wave=Math.sin(beat-col*.26)*tail*tail*3.3;
        c.drawImage(img,col,0,stride,14,a,Math.round((-7+wave)*scale),b-a,Math.round(14*scale));
      }
      c.restore();
    });
    c.restore();
  }
  function paint(c,x,y,w,h,ids,gold){
    c.save();c.translate(x,y);
    swim(c,w,h,ids,reduced.matches?0:performance.now()/1000,gold);
    c.restore();
  }
  function mount(canvas,ids,gold){
    const c=canvas.getContext('2d');
    let last=-100;
    function draw(ms){
      if(!canvas.isConnected)return;
      if(ms-last>=32){paint(c,0,0,canvas.width,canvas.height,ids,gold);last=ms}
      if(!reduced.matches)requestAnimationFrame(draw);
    }
    draw(performance.now());
  }
  function office(c,r) {
    const a=Game.S.journey, ids=a?.tank||[],gold=a?.seals===8;
    c.save();c.translate(r.x,r.y);
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const wood='#603536',trim=gold?'#ffd069':'#bb8050';
    rect(1,r.h-2,r.w-2,2,'#23172a');rect(0,0,r.w,r.h-2,'#180f24');
    rect(1,1,r.w-2,2,wood);rect(2,1,r.w-4,1,trim);
    paint(c,2,3,r.w-4,r.h-10,ids,gold);
    rect(1,r.h-7,r.w-2,1,trim);rect(2,r.h-6,r.w-4,4,wood);
    rect(3,r.h-5,r.w-6,2,'#40212b');rect(r.w/2-2,r.h-5,4,2,'#ffda7a');
    rect(3,4,1,5,'#dbffff88');rect(4,4,3,1,'#dbffff88');
    c.restore();
  }
  return {office,mount};
})();
