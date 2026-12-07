// ===== 삼도천 낚시 (수습 차사부터): 마을 연못 · 삼도천 강가의 낚시꾼 노인 =====
// 하루 BAL.fishN 번 + 광고 BAL.fishAd 번 · 던지면 물고기가 정해지고(등급마다 확률) · 입질에 맞춰 당긴 뒤 막대 안에서 멈추면 잡힘
// 보상: 등급마다 혼 몇 분치 + 높은 등급은 옥 조금 · 처음 잡은 물고기는 옥 +BAL.fishNew · 12종을 다 모으면 소품 「혼령 어항」
const Fish = (() => {
  const O = '#0f0c18';
  // g: 등급 · p: 확률 가중치 · min: 혼 몇 분치 · jade · zone: 당길 때 맞혀야 하는 칸 너비(0~1) · sp: 막대 속도 · c: [몸, 배, 지느러미, 눈/빛] · sh: 모양
  const LIST = [
    { id: 'pirami', name: '혼불 피라미', g: 'C', c: ['#6fb0ff', '#c9f2ff', '#3561c9', '#ffffff'], sh: 'slim', desc: '혼불을 따라 무리 지어 헤엄치는 작은 물고기' },
    { id: 'bungeo', name: '망각 붕어', g: 'C', c: ['#a8a0c0', '#e0dcea', '#6a6488', '#ffd34a'], sh: 'round', desc: '삼도천 물을 마셔 제가 붕어인 것도 잊었어요' },
    { id: 'mikku', name: '물귀 미꾸라지', g: 'C', c: ['#7a6a4a', '#c8b48a', '#4a3e28', '#ff5a5a'], sh: 'eel', desc: '발목을 잡아당기는 물귀신의 심부름꾼' },
    { id: 'megi', name: '삼도천 메기', g: 'B', c: ['#4a5a6a', '#9aa8b4', '#2a3440', '#ffe08a'], sh: 'cat', desc: '수염으로 망자의 발소리를 듣는대요' },
    { id: 'ingeo', name: '연등 잉어', g: 'B', c: ['#ff8a4a', '#ffe0b0', '#d0402a', '#ffffff'], sh: 'round', desc: '비늘마다 작은 연등이 켜져 있어요' },
    { id: 'gamul', name: '눈먼 가물치', g: 'B', c: ['#3a4a3a', '#7a8a6a', '#1e2a1e', '#e8eef8'], sh: 'slim', desc: '눈은 멀었지만 혼 냄새는 기가 막히게 맡아요' },
    { id: 'ssogari', name: '도깨비 쏘가리', g: 'A', c: ['#d8a040', '#ffe08a', '#5a3a10', '#ff2e4a'], sh: 'spot', desc: '도깨비 방망이 무늬가 있는 사나운 물고기' },
    { id: 'jangeo', name: '저승 뱀장어', g: 'A', c: ['#2a2440', '#6a5a9a', '#14101e', '#b46bff'], sh: 'eel', desc: '저승 바닥 진흙 속에서 천 년을 산대요' },
    { id: 'bingeo', name: '도깨비불 빙어', g: 'A', c: ['#c8f0ff', '#ffffff', '#7ae0d8', '#2ad0e0'], sh: 'slim', desc: '몸이 투명해서 속의 도깨비불이 비쳐요' },
    { id: 'euneo', name: '달빛 은어', g: 'S', c: ['#e8eef8', '#ffffff', '#a9b6cc', '#ffd34a'], sh: 'slim', desc: '보름달이 뜨는 밤에만 수면으로 올라와요' },
    { id: 'geumbung', name: '업화 금붕어', g: 'S', c: ['#ff5a2a', '#ffd34a', '#a0200c', '#fff0a0'], sh: 'fancy', desc: '꼬리에서 꺼지지 않는 업화가 일렁여요' },
    { id: 'imugi', name: '새끼 이무기', g: 'SS', c: ['#3aa05a', '#c8ffe0', '#1f6a3a', '#ffd34a'], sh: 'dragon', desc: '용이 되려고 삼도천에서 천 년째 수련 중' },
  ];
  const G = { C: { p: 50, min: 3, jade: 0, zone: 0.4, sp: 0.9 }, B: { p: 28, min: 6, jade: 0, zone: 0.32, sp: 1.1 }, A: { p: 14, min: 12, jade: 2, zone: 0.25, sp: 1.3 }, S: { p: 6.5, min: 20, jade: 5, zone: 0.19, sp: 1.55 }, SS: { p: 1.5, min: 40, jade: 15, zone: 0.14, sp: 1.8 } };
  const GCOL = { C: '#a9b6cc', B: '#7ee2a0', A: '#6fb0ff', S: '#b46bff', SS: '#ffd34a' };
  const S = () => Game.S;
  const F = id => LIST.find(f => f.id === id);
  const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  function st() { const s = S(); if (!s.fish) s.fish = { d: '', n: 0, ad: 0, dex: {}, total: 0 }; if (s.fish.d !== today()) { s.fish.d = today(); s.fish.n = 0; s.fish.ad = 0; } return s.fish; }
  const left = () => Math.max(0, BAL.fishN - st().n);
  const adLeft = () => Math.max(0, BAL.fishAd - st().ad);
  let pend = null;   // 지금 물고 있는 물고기 (던질 때 정해짐 · 한 번만 받음)
  function roll() { const tot = LIST.reduce((a, f) => a + G[f.g].p / LIST.filter(x => x.g === f.g).length, 0); let r = Math.random() * tot; for (const f of LIST) { r -= G[f.g].p / LIST.filter(x => x.g === f.g).length; if (r <= 0) return f; } return LIST[0]; }
  function cast(ad) { const f = st(); if (ad) { if (adLeft() <= 0) return null; f.ad++; } else { if (left() <= 0) return null; f.n++; } const fish = roll(); pend = { id: fish.id, at: Date.now() }; Game.save(); return Object.assign({}, fish, G[fish.g]); }
  function land(id) { if (!pend || pend.id !== id) return null; pend = null; const f = st(), fish = F(id), g = G[fish.g], first = !f.dex[id];
    f.dex[id] = (f.dex[id] || 0) + 1; f.total = (f.total || 0) + 1;
    const souls = Game.incomePerSec(true) * 60 * g.min, jade = g.jade + (first ? BAL.fishNew : 0); Game.gain(souls); if (jade) S().jade += jade;
    let decor = null; if (LIST.every(x => f.dex[x.id]) && typeof Decor !== 'undefined' && Decor.grantId('fish_tank')) decor = 'fish_tank';
    Life.qEvent('fish'); Game.save(); return { fish, souls, jade, first, decor, min: g.min }; }
  function lose() { pend = null; }
  const got = () => LIST.filter(x => st().dex[x.id]).length;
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
    else { const big = f.sh === 'round' || f.sh === 'fancy', rx = big ? 7 : 8, ry = big ? 4 : (f.sh === 'cat' ? 3 : 2), cx = 10, cy = fish(cx, rx, ry, f.sh === 'fancy' ? 5 : 4);
      if (f.sh === 'cat') { r(1, cy + 1, 3, 1, d); r(0, cy + 2, 3, 1, d); r(1, cy - 2, 2, 1, d); }
      if (f.sh === 'spot') for (let k = cx - 4; k < cx + rx - 1; k += 3) r(k, cy - 1 + (k % 2), 1, 1, d);
      if (f.sh === 'fancy') { r(cx + rx + 3, cy - 5, 2, 1, e); r(cx + rx + 3, cy + 5, 2, 1, e); r(cx + rx + 5, cy, 1, 1, e); }
      if (id === 'ingeo') { r(cx - 3, cy - 1, 1, 1, '#ffe08a'); r(cx, cy, 1, 1, '#ffe08a'); r(cx + 3, cy - 1, 1, 1, '#ffe08a'); }
      if (id === 'euneo') r(cx - 4, cy, 9, 1, '#ffffff'); }
    return (cache[id] = cv); }
  const url = (id, sc = 3) => { const k = id + sc; if (cache[k]) return cache[k]; const c = art(id), o = document.createElement('canvas'); o.width = c.width * sc; o.height = c.height * sc; const x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return (cache[k] = o.toDataURL()); };
  return { LIST, G, GCOL, F, st, left, adLeft, cast, land, lose, got, art, url };
})();
