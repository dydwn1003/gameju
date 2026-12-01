// ===== 부적 소환 (C ~ SSSS · 26종) =====
// 장착한 부적 하나가 저승탑 피해와 혼 출현량을 조금 올려 줌 · 같은 부적이 겹치면 별이 오름(★5까지, 별마다 +15%)
// 뽑기 방식은 영물 소환과 똑같음: 광고 무료(하루 2번) · 소환권 1/10회 · 옥 1/10회 · 10회는 A 이상 1장 확정 · 500회째 SS 이상 확정
const CHARM_GRADES = {   // tw: 저승탑 피해 · sp: 혼 출현량
  C: { rate: 0.58, tw: 0.01, sp: 0.005 }, B: { rate: 0.28, tw: 0.02, sp: 0.01 }, A: { rate: 0.10, tw: 0.03, sp: 0.015 }, S: { rate: 0.03, tw: 0.05, sp: 0.025 },
  SS: { rate: 0.008, tw: 0.07, sp: 0.035 }, SSS: { rate: 0.002, tw: 0.10, sp: 0.05 }, SSSS: { rate: 0.0001, tw: 0.14, sp: 0.07 },
};
const CHARM_COST = { 1: 50, 10: 450 }, CHARM_PITY = 500;
// paper: 종이색 · ink: 먹/주사 색
const CHARMS = [
  { id: 'old', g: 'C', name: '낡은 부적', d: '구겨진 종이 부적. 그래도 원귀가 움찔해요.', paper: '#e4d2a0', ink: '#9a3020' },
  { id: 'paper', g: 'C', name: '종이 부적', d: '저잣거리에서 파는 흔한 부적.', paper: '#efe2b4', ink: '#b03a2a' },
  { id: 'ssuk', g: 'C', name: '쑥 부적', d: '말린 쑥 향이 배어 있는 부적. 잡귀가 코를 막아요.', paper: '#dfe6b0', ink: '#3a6a2a' },
  { id: 'salt', g: 'C', name: '소금 부적', d: '굵은 소금을 뿌려 말린 부적. 문지방에 붙여요.', paper: '#f2f0e4', ink: '#4a5a7a' },
  { id: 'jipsin', g: 'C', name: '짚신 부적', d: '짚신 모양으로 접은 부적. 저승길이 덜 험해져요.', paper: '#e8d6a8', ink: '#7a5a2a' },
  { id: 'peach', g: 'B', name: '복숭아 부적', d: '복숭아나무 가지로 그린 귀신 쫓는 부적.', paper: '#f4d8c8', ink: '#c0304a' },
  { id: 'cinnabar', g: 'B', name: '경면주사 부적', d: '붉은 주사로 쓴 진한 글씨가 빛나요.', paper: '#f0e0b0', ink: '#e0201a' },
  { id: 'jujube', g: 'B', name: '대추나무 부적', d: '벼락 맞은 대추나무 조각을 품었어요.', paper: '#f0dcc0', ink: '#8a2a1a' },
  { id: 'pat', g: 'B', name: '팥 부적', d: '동짓날 팥죽을 한 숟갈 찍어 그렸어요.', paper: '#f2dcd0', ink: '#7a1a2a' },
  { id: 'eom', g: 'B', name: '엄나무 부적', d: '가시 돋친 엄나무 가지를 걸어 둔 부적.', paper: '#e6e0b8', ink: '#4a3a1a' },
  { id: 'cheoyong', g: 'A', name: '처용 부적', d: '처용의 얼굴을 그린 부적. 역신이 문 앞에서 돌아가요.', paper: '#f4e8c0', ink: '#3a2a6a' },
  { id: 'haetae', g: 'A', name: '해태 부적', d: '불과 나쁜 기운을 먹는 해태가 지켜 줘요.', paper: '#f0e4c0', ink: '#2a6a5a' },
  { id: 'horangi', g: 'A', name: '호랑이 부적', d: '눈을 부릅뜬 호랑이가 대문을 지켜요.', paper: '#f6e4b8', ink: '#c05a10' },
  { id: 'dak', g: 'A', name: '새벽닭 부적', d: '첫닭이 울면 귀신은 물러가야 해요.', paper: '#f4e6c8', ink: '#c02a2a' },
  { id: 'bangsang', g: 'A', name: '방상씨 부적', d: '눈 넷 달린 방상씨가 잡귀를 몰아내요.', paper: '#efe2c4', ink: '#2a2a5a' },
  { id: 'samjae', g: 'S', name: '삼재 부적', d: '머리 셋 달린 매가 삼재를 막아요.', paper: '#f8ecc8', ink: '#7a2a8a' },
  { id: 'byeoksa', g: 'S', name: '벽사 부적', d: '잡귀를 물리치는 벽사의 기운이 서려 있어요.', paper: '#f4e8d0', ink: '#5a2aa0' },
  { id: 'yongwang', g: 'S', name: '용왕 부적', d: '삼도천 물결도 잠재우는 용왕의 인장.', paper: '#e4eef0', ink: '#1a5a8a' },
  { id: 'sansin', g: 'S', name: '산신 부적', d: '산신령이 호랑이 등에 앉아 내린 부적.', paper: '#eef0d8', ink: '#2a5a3a' },
  { id: 'sain', g: 'SS', name: '사인검 부적', d: '인년 인월 인일 인시에 벼린 칼의 힘을 담았어요.', paper: '#fff0c8', ink: '#c06a10' },
  { id: 'chilseong', g: 'SS', name: '칠성 부적', d: '북두칠성의 별빛이 부적에 내려앉았어요.', paper: '#f8f0d0', ink: '#d08a10' },
  { id: 'sipjang', g: 'SS', name: '십장생 부적', d: '해 · 산 · 물 · 소나무 · 거북 · 학… 오래 사는 열 가지를 담았어요.', paper: '#f4f0dc', ink: '#1a7a6a' },
  { id: 'yeomra', g: 'SSS', name: '염라 친필 부적', d: '염라대왕이 직접 쓴 한 글자. 원귀들이 고개를 숙여요.', paper: '#fff4d8', ink: '#e02a4a' },
  { id: 'myeongbu', g: 'SSS', name: '명부 조각', d: '저승 명부에서 떨어져 나온 한 장. 이름이 적혀 있어요.', paper: '#f4ecd8', ink: '#2a1a3a' },
  { id: 'cheonha', g: 'SSSS', name: '천하대장군 부적', d: '마을 어귀를 지키던 장승의 힘이 깃들었어요.', paper: '#fff8e0', ink: '#2a5aff' },
  { id: 'jiha', g: 'SSSS', name: '지하여장군 부적', d: '천하대장군과 짝을 이루는 장승. 땅 아래 저승까지 지켜요.', paper: '#fff8e0', ink: '#e03ab0' },
];
const CHARM_STAR = [1, 2, 4, 7, 11];   // 모은 장수 → 별 (1장 ★1 · 2장 ★2 · 4장 ★3 · 7장 ★4 · 11장 ★5)
const Charms = (() => {
  const S = () => Game.S, C = id => CHARMS.find(c => c.id === id), G = () => (typeof PET_ORDER !== 'undefined' ? PET_ORDER : ['C', 'B', 'A', 'S', 'SS', 'SSS', 'SSSS']);
  function ensure() { const s = S(); s.charms = s.charms || {}; s.charmEq = s.charmEq || null; s.charmPity = s.charmPity || 0; s.charmAd = s.charmAd || { day: '', n: 0 }; }
  const star = id => { const n = (S().charms || {})[id] || 0; let st = 0; CHARM_STAR.forEach((v, i) => { if (n >= v) st = i + 1; }); return st; };
  const val = (id, k) => { const c = C(id), st = star(id); return c && st ? CHARM_GRADES[c.g][k] * (1 + 0.15 * (st - 1)) : 0; };
  const eqId = () => { const s = S(); return s && s.charmEq && (s.charms || {})[s.charmEq] ? s.charmEq : null; };
  const towerMul = () => { const id = eqId(); return id ? 1 + val(id, 'tw') : 1; };   // 저승탑 피해
  const spawnMul = () => { const id = eqId(); return id ? 1 + val(id, 'sp') : 1; };   // 혼 출현량 (나타나는 빠르기)
  function roll(min) {
    let r = Math.random(), g = 'C';
    for (const k of ['SSSS', 'SSS', 'SS', 'S', 'A', 'B']) { if (r < CHARM_GRADES[k].rate) { g = k; break; } r -= CHARM_GRADES[k].rate; }
    if (min && G().indexOf(g) < G().indexOf(min)) g = min;
    const L = CHARMS.filter(c => c.g === g); return L[Math.floor(Math.random() * L.length)];
  }
  function pullOne(min) {
    const s = S(); s.charmPity++;
    let c = roll(min);
    if (s.charmPity >= CHARM_PITY && G().indexOf(c.g) < 4) { const r = Math.random(), g = r < CHARM_GRADES.SSSS.rate ? 'SSSS' : r < CHARM_GRADES.SSSS.rate + CHARM_GRADES.SSS.rate ? 'SSS' : 'SS'; const L = CHARMS.filter(x => x.g === g); c = L[Math.floor(Math.random() * L.length)]; }   // 500번째 확정: SS 이상
    if (G().indexOf(c.g) >= 4) s.charmPity = 0;
    const before = star(c.id); s.charms[c.id] = (s.charms[c.id] || 0) + 1;
    return { id: c.id, isNew: !before, up: star(c.id) > before };
  }
  // n=1 · 10 (10회는 A 이상 1장 확정), free=광고 · 소환권
  function pull(n, free) {
    ensure(); const s = S();
    if (!free) { if ((s.jade || 0) < CHARM_COST[n]) return null; s.jade -= CHARM_COST[n]; }
    const res = [];
    for (let i = 0; i < n; i++) res.push(pullOne(n === 10 && i === 9 && !res.some(r => G().indexOf(C(r.id).g) >= 2) ? 'A' : null));
    if (!eqId()) s.charmEq = res.slice().sort((a, b) => G().indexOf(C(b.id).g) - G().indexOf(C(a.id).g))[0].id;   // 처음이면 가장 좋은 걸 장착
    Game.apply(); Game.save(); return res;
  }
  const adLeft = () => { ensure(); const a = S().charmAd, d = kstDay(); if (a.day !== d) { a.day = d; a.n = 0; } return 2 - a.n; };
  function adPull() { if (adLeft() <= 0) return null; S().charmAd.n++; return pull(1, true); }
  function equip(id) { ensure(); if (!(S().charms || {})[id]) return false; S().charmEq = id; Game.apply(); Game.save(); return true; }

  // ---------- 도트 그림 (16x24): 끈 · 종이 · 두 겹 테두리 · 머리 글씨 · 가운데 부적 글자 · 붉은 도장 · 술 ----------
  const GCOL = { C: '#a0a6b8', B: '#5ac06a', A: '#4a9aff', S: '#c070ff', SS: '#ffb030', SSS: '#ff4a6a', SSSS: '#6af0ff' };
  const RB = ['#ff4b4b', '#ff9a2e', '#ffe23a', '#3ee06a', '#3aa8ff', '#6b74ff', '#b46bff'];
  const seedOf = id => { let h = 2166136261; for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = s => () => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5) >>> 0; return (s >>> 8) / 16777216; };
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, q = v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0'); return '#' + q(r) + q(g) + q(b); };
  // 부적 글자: 좌우 대칭 · 가운데 세로획 + 가로획 몇 개 + 흩뿌린 점 (8x10)
  function glyph(id) {
    const R = rng(seedOf(id)), half = Array.from({ length: 10 }, () => Array(4).fill(0));
    for (let y = 0; y < 10; y++) half[y][3] = R() < 0.82 ? 1 : 0;   // 가운데 세로획
    const bars = 2 + Math.floor(R() * 3); for (let k = 0; k < bars; k++) { const y = 1 + Math.floor(R() * 8), w = 1 + Math.floor(R() * 3); for (let x = 3 - w; x <= 3; x++) half[y][x] = 1; }
    const hooks = 1 + Math.floor(R() * 3); for (let k = 0; k < hooks; k++) { const x = Math.floor(R() * 3), y0 = Math.floor(R() * 7), L = 2 + Math.floor(R() * 3); for (let y = y0; y < Math.min(10, y0 + L); y++) half[y][x] = 1; }
    for (let k = 0; k < 3; k++) half[Math.floor(R() * 10)][Math.floor(R() * 3)] = 1;
    return half.map(r => r.concat(r.slice().reverse()));
  }
  const cache = {};
  function art(id, dark) {
    const k = id + (dark ? 'd' : ''); if (cache[k]) return cache[k]; const c = C(id); if (!c) return null;
    const W = 16, H = 26, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const P = (a, b, col) => { x.fillStyle = col; x.fillRect(a, b, 1, 1); }, R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const gi = ['C', 'B', 'A', 'S', 'SS', 'SSS', 'SSSS'].indexOf(c.g), gc = GCOL[c.g], ink = c.ink, rainbow = c.g === 'SSSS';
    // 위 끈 (매듭)
    R(7, 0, 2, 1, '#2a0e0e'); P(6, 1, '#2a0e0e'); P(9, 1, '#2a0e0e'); R(7, 1, 2, 1, '#d8303a'); R(7, 2, 2, 1, '#a01a2a'); R(6, 2, 1, 1, '#d8303a'); R(9, 2, 1, 1, '#d8303a');
    // 종이 (바깥선 · 위가 밝고 아래가 살짝 어두움 · 낮은 등급은 얼룩)
    R(2, 3, 12, 19, '#1a0e14');
    for (let yy = 4; yy < 21; yy++) R(3, yy, 10, 1, shade(c.paper, 1.06 - (yy - 4) * 0.012));
    R(3, 4, 10, 1, shade(c.paper, 1.18));
    if (gi <= 1) { const Rn = rng(seedOf(id + 's')); for (let i = 0; i < 6; i++) P(3 + Math.floor(Rn() * 10), 5 + Math.floor(Rn() * 15), shade(c.paper, 0.86)); }
    // 등급 테두리 (바깥선 위에 덧칠) · SSSS 무지개 · SSS 금박
    for (let yy = 3; yy < 22; yy++) { const col = rainbow ? RB[(yy + 1) % RB.length] : gi >= 5 ? (yy % 2 ? '#ffd34a' : gc) : gc; P(2, yy, col); P(13, yy, col); }
    for (let xx = 2; xx < 14; xx++) { const col = rainbow ? RB[xx % RB.length] : gc; P(xx, 3, col); P(xx, 21, col); }
    // 안쪽 먹선 테두리 (두 겹) + 모서리 장식
    for (let xx = 4; xx < 12; xx++) { P(xx, 5, ink); P(xx, 19, ink); }
    for (let yy = 5; yy < 20; yy++) { P(4, yy, ink); P(11, yy, ink); }
    [[4, 5], [11, 5], [4, 19], [11, 19]].forEach(([a, b]) => P(a, b, gc));
    // 머리 글씨 (작은 점 세 개)
    P(6, 7, ink); P(8, 7, ink); P(7, 7, shade(ink, 1.4)); P(9, 7, ink);
    // 가운데 부적 글자 (8x10 → x 4..11, y 8..17 중 안쪽)
    glyph(id).forEach((row, yy) => row.forEach((v, xx) => { if (v && xx >= 1 && xx <= 6) P(4 + xx, 8 + yy, ink); }));
    // 붉은 도장
    R(7, 18, 2, 1, '#e0201a'); P(6, 18, '#a01010'); P(9, 18, '#a01010');
    // 아래 술 (등급색)
    for (let i = 0; i < 4; i++) { const col = rainbow ? RB[i * 2] : i % 2 ? shade(gc, 0.75) : gc; P(6 + i, 22, col); P(6 + i, 23, col); if (i % 2 === 0) P(6 + i, 24, col); }
    R(6, 22, 4, 1, '#d8303a');
    // 높은 등급: 반짝임
    if (gi >= 4) { P(1, 6, '#ffffff'); P(14, 12, '#ffffff'); P(1, 17, gi >= 6 ? '#b46bff' : '#fff0a0'); }
    if (dark) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(10,6,20,.85)'; x.fillRect(0, 0, W, H); }
    return (cache[k] = cv);
  }
  // 저승탑에서 차사 곁에 떠다니는 작은 부적 (반 크기)
  const minis = {};
  function mini(id) { if (minis[id]) return minis[id]; const a = art(id); if (!a) return null; const c = document.createElement('canvas'); c.width = 8; c.height = 13; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(a, 0, 0, 8, 13); return (minis[id] = c); }
  return { ensure, star, val, towerMul, spawnMul, pull, adPull, adLeft, equip, art, mini, C, GCOL, eqId };
})();
