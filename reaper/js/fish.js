// ===== 삼도천 낚시 (수습 차사부터): 마을 연못 · 삼도천 강가의 낚시꾼 노인 =====
// 하루 BAL.fishN 번(+낚시 레벨 보너스) + 광고 BAL.fishAd 번 · 던지면 걸릴 것이 정해지고(등급 확률 · 낮/밤 물고기) · 입질에 당긴 뒤 막대를 빛나는 칸에서 멈추면 잡힘
// 보상: 등급마다 혼 몇 분치 × 크기(0.8~1.4) × 완벽(칸 한가운데 ×1.3) × 낚시 레벨 · 높은 등급은 옥 조금 · 처음 잡은 물고기 옥 +BAL.fishNew
// 도감 5 · 10 · 15 · 20종 보상(혼 몇 시간 · 옥 · 마지막은 소품 「혼령 어항」) · 가끔 물고기 대신 보물(혼 주머니 · 옥 상자)
const Fish = (() => {
  const O = '#0f0c18';
  // g: 등급 · t: 'd' 낮(6~18시)에만 · 'n' 밤에만 · cm: 크기 범위 · c: [몸, 배, 지느러미, 눈/빛] · sh: 모양
  const LIST = [
    { id: 'pirami', name: '혼불 피라미', g: 'C', cm: [6, 14], c: ['#6fb0ff', '#c9f2ff', '#3561c9', '#ffffff'], sh: 'slim', desc: '혼불을 따라 무리 지어 헤엄치는 작은 물고기' },
    { id: 'bungeo', name: '망각 붕어', g: 'C', cm: [10, 30], c: ['#a8a0c0', '#e0dcea', '#6a6488', '#ffd34a'], sh: 'round', desc: '삼도천 물을 마셔 제가 붕어인 것도 잊었어요' },
    { id: 'mikku', name: '물귀 미꾸라지', g: 'C', cm: [8, 20], c: ['#7a6a4a', '#c8b48a', '#4a3e28', '#ff5a5a'], sh: 'eel', desc: '발목을 잡아당기는 물귀신의 심부름꾼' },
    { id: 'songsa', name: '저승 송사리', g: 'C', t: 'd', cm: [3, 6], c: ['#c8c08a', '#f0ecd0', '#8a8250', '#1a1a1a'], sh: 'slim', desc: '낮에만 얕은 물가에서 반짝이는 송사리 떼' },
    { id: 'mangdung', name: '그림자 망둥어', g: 'C', t: 'n', cm: [8, 18], c: ['#3a3a4a', '#6a6a80', '#1e1e2a', '#ff5a5a'], sh: 'round', desc: '밤이 되면 제 그림자를 끌고 나와요' },
    { id: 'megi', name: '삼도천 메기', g: 'B', cm: [30, 80], c: ['#4a5a6a', '#9aa8b4', '#2a3440', '#ffe08a'], sh: 'cat', desc: '수염으로 망자의 발소리를 듣는대요' },
    { id: 'ingeo', name: '연등 잉어', g: 'B', cm: [30, 70], c: ['#ff8a4a', '#ffe0b0', '#d0402a', '#ffffff'], sh: 'round', desc: '비늘마다 작은 연등이 켜져 있어요' },
    { id: 'gamul', name: '눈먼 가물치', g: 'B', cm: [40, 90], c: ['#3a4a3a', '#7a8a6a', '#1e2a1e', '#e8eef8'], sh: 'slim', desc: '눈은 멀었지만 혼 냄새는 기가 막히게 맡아요' },
    { id: 'napja', name: '무지개 납자루', g: 'B', t: 'd', cm: [5, 10], c: ['#7ad0a0', '#ffe0f0', '#ff6a9a', '#1a1a1a'], sh: 'round', desc: '햇빛을 받으면 비늘이 일곱 빛깔로 바뀌어요' },
    { id: 'gaja', name: '혼백 가자미', g: 'B', t: 'n', cm: [20, 45], c: ['#8a7a9a', '#d8d0e0', '#5a4a6a', '#ffffff'], sh: 'flat', desc: '두 눈이 한쪽에 몰린 건 혼백을 보느라 그렇대요' },
    { id: 'ssogari', name: '도깨비 쏘가리', g: 'A', cm: [25, 50], c: ['#d8a040', '#ffe08a', '#5a3a10', '#ff2e4a'], sh: 'spot', desc: '도깨비 방망이 무늬가 있는 사나운 물고기' },
    { id: 'jangeo', name: '저승 뱀장어', g: 'A', cm: [50, 120], c: ['#2a2440', '#6a5a9a', '#14101e', '#b46bff'], sh: 'eel', desc: '저승 바닥 진흙 속에서 천 년을 산대요' },
    { id: 'bingeo', name: '도깨비불 빙어', g: 'A', t: 'n', cm: [8, 15], c: ['#c8f0ff', '#ffffff', '#7ae0d8', '#2ad0e0'], sh: 'slim', desc: '몸이 투명해서 속의 도깨비불이 비쳐요' },
    { id: 'bogeo', name: '해골 복어', g: 'A', t: 'n', cm: [15, 40], c: ['#e8dcc8', '#ffffff', '#8a7a60', '#1a0a0a'], sh: 'puff', desc: '놀라면 해골처럼 부풀어요. 먹으면 저승행' },
    { id: 'bidan', name: '비단 잉어', g: 'A', t: 'd', cm: [40, 90], c: ['#ffffff', '#ffffff', '#e03a3a', '#1a1a1a'], sh: 'koi', desc: '염라대왕 연못에서 떠내려온 귀한 잉어' },
    { id: 'euneo', name: '달빛 은어', g: 'S', t: 'n', cm: [15, 30], c: ['#e8eef8', '#ffffff', '#a9b6cc', '#ffd34a'], sh: 'slim', desc: '달이 뜨는 밤에만 수면으로 올라와요' },
    { id: 'geumbung', name: '업화 금붕어', g: 'S', cm: [10, 25], c: ['#ff5a2a', '#ffd34a', '#a0200c', '#fff0a0'], sh: 'fancy', desc: '꼬리에서 꺼지지 않는 업화가 일렁여요' },
    { id: 'cheolgap', name: '염라 철갑상어', g: 'S', cm: [100, 250], c: ['#5a6a7a', '#b8c4d0', '#2a3440', '#ffd34a'], sh: 'stur', desc: '등에 갑옷을 두른 삼도천의 문지기' },
    { id: 'imugi', name: '새끼 이무기', g: 'SS', cm: [150, 400], c: ['#3aa05a', '#c8ffe0', '#1f6a3a', '#ffd34a'], sh: 'dragon', desc: '용이 되려고 삼도천에서 천 년째 수련 중' },
    { id: 'goldking', name: '황금 잉어왕', g: 'SS', t: 'd', cm: [80, 160], c: ['#ffc83a', '#fff0a0', '#c87a10', '#ff3a3a'], sh: 'fancy', desc: '이 잉어를 낚으면 다음 생에 부자가 된대요' },
  ];
  // 물고기 대신 가끔 걸리는 보물 (도감에는 안 들어감)
  const TREASURE = [
    { id: 'pouch', name: '떠내려온 혼 주머니', g: 'T', tmin: 30, tjade: 0, sh: 'pouch', c: ['#8a5a32', '#c8945a', '#5a3a1e', '#9fd6ff'], desc: '누가 흘렸을까요? 혼이 가득 들어 있어요' },
    { id: 'box', name: '낡은 옥 상자', g: 'T', tmin: 10, tjade: 3, sh: 'box', c: ['#6a4a2a', '#a07a4a', '#3a2414', '#5ec46a'], desc: '물이끼 낀 상자 안에 옥이 반짝여요' },
  ];
  // 전설 출몰(22시)에서만: 다 자란 이무기 (도감에는 안 들어감 · 크기는 m)
  const BIG = { id: 'imugi_big', name: '이무기', g: 'L', cm: [800, 2000], c: ['#1f6a4a', '#a8f0c0', '#0f3a2a', '#ff3a3a'], sh: 'dragon', desc: '천 년 수련을 마치고 용이 되기 직전의 거대한 이무기' };
  const G = { C: { p: 50, min: 5, jade: 0, zone: 0.4, sp: 0.9 }, B: { p: 28, min: 10, jade: 0, zone: 0.32, sp: 1.1 }, A: { p: 14, min: 20, jade: 2, zone: 0.25, sp: 1.3 }, S: { p: 6.5, min: 40, jade: 5, zone: 0.19, sp: 1.55 }, SS: { p: 1.5, min: 90, jade: 15, zone: 0.14, sp: 1.8 }, T: { p: 0, min: 0, jade: 0, zone: 0.36, sp: 1 }, L: { p: 0, min: 300, jade: 30, zone: 0.12, sp: 2.0 } };
  const GCOL = { C: '#a9b6cc', B: '#7ee2a0', A: '#6fb0ff', S: '#b46bff', SS: '#ffd34a', T: '#e0b040', L: '#ff5a3a' };
  // 낚시 레벨: 잡은 수(보물 포함) · 레벨마다 혼 +5% · 칸 +1% · 5레벨부터 하루 +1번 · 10레벨 +2번
  const LV = [0, 10, 30, 60, 100, 160, 240, 340, 460, 600];
  const LVN = ['초보 낚시꾼', '동네 낚시꾼', '연못 단골', '삼도천 단골', '물가의 고수', '낚시 명인', '강태공', '이름난 강태공', '삼도천의 전설', '저승 제일 강태공'];
  // 도감 보상: [종 수, 혼 몇 시간, 옥, 소품]
  const MS = [[5, 1, 0], [10, 2, 10], [15, 3, 20], [20, 5, 30, 'fish_tank']];
  const S = () => Game.S;
  const F = id => LIST.find(f => f.id === id) || TREASURE.find(f => f.id === id) || (id === BIG.id ? BIG : null);
  const kst = () => new Date(Date.now() + 9 * 3600e3);
  const today = () => kst().toISOString().slice(0, 10);
  const night = () => { const h = kst().getUTCHours(); return h >= 18 || h < 6; };
  const timeOk = f => !f.t || (f.t === 'n') === night();
  function st() { const s = S(); if (!s.fish) s.fish = { d: '', n: 0, ad: 0, dex: {}, total: 0 }; const f = s.fish; f.big = f.big || {}; f.ms = f.ms || {}; if (f.d !== today()) { f.d = today(); f.n = 0; f.ad = 0; } return f; }
  const lv = () => { const t = st().total || 0; let k = 0; while (k < LV.length - 1 && t >= LV[k + 1]) k++; return k + 1; };
  const lvNext = () => { const l = lv(); return l >= LV.length ? null : LV[l]; };
  const lvName = () => LVN[lv() - 1];
  const bonusN = () => (lv() >= 10 ? 2 : lv() >= 5 ? 1 : 0);
  const dayN = () => BAL.fishN + bonusN();
  const left = () => Math.max(0, dayN() - st().n);
  const adLeft = () => Math.max(0, BAL.fishAd - st().ad);
  let pend = null;   // 지금 걸린 것 (던질 때 정해짐 · 한 번만 받음)
  function roll() {
    if (Math.random() < BAL.fishTr) return TREASURE[Math.random() < 0.6 ? 0 : 1];
    const km = typeof FishEv !== 'undefined' ? FishEv.kingMul() : 1;   // 오늘의 낚시왕: S · SS 확률 ×1.5
    const pool = LIST.filter(timeOk), w = f => G[f.g].p * (f.g === 'S' || f.g === 'SS' ? km : 1) / pool.filter(x => x.g === f.g).length;
    let r = Math.random() * pool.reduce((a, f) => a + w(f), 0); for (const f of pool) { r -= w(f); if (r <= 0) return f; } return pool[0]; }
  function cast(ad) { const f = st(); if (ad) { if (adLeft() <= 0) return null; f.ad++; } else { if (left() <= 0) return null; f.n++; } const fish = roll(); pend = { id: fish.id };
    Game.save(); const g = G[fish.g]; return Object.assign({}, fish, { zone: Math.min(0.5, g.zone + 0.01 * (lv() - 1)), sp: g.sp, tr: fish.g === 'T' }); }
  // 전설 출몰: 서버가 정한 결과(ev: { fish, g, cm, q, kind })로 던지기 · 하루 횟수는 안 씀
  function castEv(ev) { const fish = F(ev.fish); if (!fish) return null; pend = { id: fish.id, ev }; const g = G[fish.g];
    return Object.assign({}, fish, { zone: Math.min(0.5, g.zone + 0.01 * (lv() - 1)), sp: g.sp, tr: fish.g === 'T', ev: true }); }
  function land(id, perfect) { if (!pend || pend.id !== id) return null; const ev = pend.ev || null; pend = null; const f = st(), fish = F(id), g = G[fish.g], tr = fish.g === 'T', lv0 = lv(), inc = Game.incomePerSec(true), legend = fish.g === 'L';
    let souls, jade, first = false, cm = 0, big = false, rec = false, q = 0;
    const lvMul = 1 + 0.05 * (lv0 - 1);
    if (tr) { souls = inc * 60 * fish.tmin * lvMul; jade = fish.tjade; }
    else if (legend) { q = Math.max(0, Math.min(1, +ev.q || 0)); cm = Math.round(+ev.cm || fish.cm[0]); big = q >= 0.9;
      souls = inc * 60 * g.min * (0.8 + 0.6 * q) * (perfect ? 1.3 : 1) * lvMul; jade = g.jade; f.legend = (f.legend || 0) + 1; f.legendBig = Math.max(f.legendBig || 0, cm); }
    else { q = ev ? Math.max(0, Math.min(1, +ev.q || 0)) : Math.random(); cm = ev ? Math.round(+ev.cm || 0) : Math.round(fish.cm[0] + (fish.cm[1] - fish.cm[0]) * q); big = q >= 0.9; first = !f.dex[id];
      rec = !first && cm > (f.big[id] || 0); f.big[id] = Math.max(f.big[id] || 0, cm); f.dex[id] = (f.dex[id] || 0) + 1;
      souls = inc * 60 * g.min * (0.8 + 0.6 * q) * (perfect ? 1.3 : 1) * lvMul; jade = g.jade + (first ? BAL.fishNew : 0); }
    f.total = (f.total || 0) + 1; Game.gain(souls); if (jade) S().jade += jade;
    const ms = []; const n = got();
    for (const [k, h, j, dc] of MS) if (n >= k && !f.ms[k]) { f.ms[k] = 1; const sv = inc * 3600 * h; Game.gain(sv); if (j) S().jade += j; const dg = dc && typeof Decor !== 'undefined' && Decor.grantId(dc) ? dc : null; ms.push({ k, souls: sv, jade: j, decor: dg }); }
    Life.qEvent('fish'); Game.save();
    return { fish, tr, souls, jade, first, cm, big, rec, q, ev, legend, perfect: !!perfect && !tr, min: tr ? fish.tmin : g.min, ms, lvUp: lv() > lv0 ? lv() : 0 }; }
  // 현상수배 크기 기준: 그 물고기 상위 10% (월척과 같음) — 서버 fish_bounty_min 과 같은 식
  const bigMin = id => { const x = F(id); return x ? Math.round(x.cm[0] + (x.cm[1] - x.cm[0]) * 0.9) : 0; };
  function lose() { pend = null; }
  const got = () => LIST.filter(x => st().dex[x.id]).length;
  const dexMul = () => (st().ms[20] ? 1 + (BAL.fishDexMul || 0) : 1);   // 20종 완성: 혼 수확량 영구 증가
  const nextMs = () => MS.find(m => !st().ms[m[0]]) || null;
  // ---------- 도트 ----------
  const cache = {};
  function art(id) { if (cache[id]) return cache[id]; const f = F(id), [B, b, d, e] = f.c, cv = document.createElement('canvas'); cv.width = 24; cv.height = 14; const x = cv.getContext('2d');
    const r = (a, y, w, h, c) => { x.fillStyle = c; x.fillRect(a, y, w, h); };
    const ell = (cx, cy, rx, ry, c, grow = 0) => { for (let yy = -ry - grow; yy <= ry + grow; yy++) { const t = 1 - (yy / (ry + grow + 0.5)) ** 2; if (t <= 0) continue; const w = Math.round((rx + grow) * Math.sqrt(t)); r(cx - w, cy + yy, w * 2 + 1, 1, c); } };
    const fish = (cx, rx, ry, tw) => { const cy = 7, tx = cx + rx;   // 몸통 타원 + 꼬리 삼각
      for (let k = 0; k <= tw; k++) { const h = 1 + k; r(tx + k - 1, cy - h - 1, 1, h * 2 + 3, O); } ell(cx, cy, rx, ry, O, 1);
      for (let k = 0; k < tw; k++) { const h = 1 + k; r(tx + k, cy - h, 1, h * 2 + 1, d); }
      ell(cx, cy, rx, ry, B); for (let yy = 1; yy <= ry; yy++) { const t = 1 - (yy / (ry + 0.5)) ** 2, w = Math.round(rx * Math.sqrt(t)) - 1; if (yy >= Math.ceil(ry / 2) && w > 0) r(cx - w, cy + yy, w * 2 + 1, 1, b); }
      r(cx - 2, cy - ry - 1, 5, 1, d); r(cx - 1, cy - ry - 2, 3, 1, d); r(cx - 1, cy + 1, 2, 1, d);   // 등지느러미 · 옆지느러미
      r(cx - rx + 2, cy - 1, 2, 2, O); r(cx - rx + 2, cy - 1, 1, 1, e === '#ffffff' ? '#ffffff' : e); r(cx - rx + 1, cy - ry + 1, Math.max(2, rx - 2), 1, 'rgba(255,255,255,0.35)'); return cy; };
    if (f.sh === 'eel' || f.sh === 'dragon') { const dr = f.sh === 'dragon';
      for (let k = 0; k < 18; k++) { const yy = 7 + Math.round(Math.sin(k * 0.55) * 2), th = k > 15 ? 2 : 3; r(3 + k, yy - 2, 1, th + 2, O); }
      for (let k = 0; k < 18; k++) { const yy = 7 + Math.round(Math.sin(k * 0.55) * 2); r(3 + k, yy - 1, 1, 1, k % 4 === 2 ? d : B); r(3 + k, yy, 1, 1, B); if (k <= 15) r(3 + k, yy + 1, 1, 1, b); }
      r(1, 4, 6, 6, O); r(2, 5, 5, 4, B); r(2, 6, 1, 1, e); r(2, 8, 4, 1, b);
      if (dr) { r(3, 3, 1, 3, '#ffe08a'); r(5, 3, 1, 3, '#ffe08a'); r(0, 8, 2, 1, d); r(0, 9, 1, 2, d); for (let k = 6; k < 20; k += 4) r(3 + k, 6 + Math.round(Math.sin(k * 0.55) * 2), 1, 1, '#ffd34a'); }
      else r(0, 8, 2, 1, d); }
    else if (f.sh === 'pouch') { r(7, 3, 10, 10, O); r(6, 6, 12, 7, O); r(8, 4, 8, 8, B); r(7, 7, 10, 5, B); r(8, 10, 8, 2, d); r(9, 4, 6, 1, b); r(10, 2, 4, 2, O); r(11, 2, 2, 1, '#e0b040'); r(10, 6, 2, 2, e); r(13, 8, 2, 2, e); r(12, 6, 1, 1, '#ffffff'); }
    else if (f.sh === 'box') { r(4, 3, 16, 10, O); r(5, 4, 14, 8, B); r(5, 4, 14, 3, b); r(5, 7, 14, 1, d); r(11, 6, 2, 3, '#e0b040'); r(6, 8, 2, 3, e); r(15, 9, 2, 2, e); r(8, 5, 1, 1, '#3a8a4a'); r(16, 10, 2, 1, '#3a8a4a'); }
    else { const big = f.sh === 'round' || f.sh === 'fancy' || f.sh === 'puff' || f.sh === 'koi', rx = f.sh === 'stur' ? 9 : f.sh === 'flat' ? 8 : big ? 7 : 8, ry = f.sh === 'puff' ? 5 : f.sh === 'flat' ? 3 : big ? 4 : (f.sh === 'cat' ? 3 : 2), cx = f.sh === 'stur' ? 9 : 10, cy = fish(cx, rx, ry, f.sh === 'fancy' ? 5 : 4);
      if (f.sh === 'puff') for (const [a, bb] of [[-4, -6], [0, -7], [4, -6], [-4, 5], [0, 6], [4, 5]]) { r(cx + a, cy + bb, 1, 2, O); r(cx + a, cy + bb + (bb < 0 ? 1 : 0), 1, 1, d); }
      if (f.sh === 'koi') { r(cx - 3, cy - 3, 4, 3, d); r(cx + 2, cy, 3, 3, d); r(cx - 6, cy - 1, 2, 2, d); }
      if (f.sh === 'stur') { for (let k = cx - 6; k < cx + rx; k += 2) r(k, cy - 2, 1, 1, e); r(cx - rx - 2, cy, 3, 1, B); r(cx - rx - 3, cy, 1, 1, O); }
      if (f.sh === 'flat') { r(cx - rx + 3, cy - 2, 1, 1, O); r(cx - rx + 3, cy - 2, 1, 1, e); }
      if (f.sh === 'cat') { r(1, cy + 1, 3, 1, d); r(0, cy + 2, 3, 1, d); r(1, cy - 2, 2, 1, d); }
      if (f.sh === 'spot') for (let k = cx - 4; k < cx + rx - 1; k += 3) r(k, cy - 1 + (k % 2), 1, 1, d);
      if (f.sh === 'fancy') { r(cx + rx + 3, cy - 5, 2, 1, e); r(cx + rx + 3, cy + 5, 2, 1, e); r(cx + rx + 5, cy, 1, 1, e); }
      if (id === 'ingeo') { r(cx - 3, cy - 1, 1, 1, '#ffe08a'); r(cx, cy, 1, 1, '#ffe08a'); r(cx + 3, cy - 1, 1, 1, '#ffe08a'); }
      if (id === 'euneo') r(cx - 4, cy, 9, 1, '#ffffff'); }
    return (cache[id] = cv); }
  const url = (id, sc = 3) => { const k = id + sc; if (cache[k]) return cache[k]; const c = art(id), o = document.createElement('canvas'); o.width = c.width * sc; o.height = c.height * sc; const x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return (cache[k] = o.toDataURL()); };
  return { LIST, TREASURE, BIG, castEv, bigMin, G, GCOL, MS, LV, F, st, left, adLeft, dayN, bonusN, cast, land, lose, got, nextMs, dexMul, lv, lvNext, lvName, night, timeOk, art, url };
})();
