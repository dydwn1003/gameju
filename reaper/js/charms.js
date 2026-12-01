// ===== 부적 소환: 원귀 퇴치 · 저승탑 피해만 조금 올려 줌 (C ~ SSSS) =====
// 하나만 장착 · 같은 부적이 겹치면 별이 오름(★5까지, 별마다 +15%) · 수확량에는 영향 없음
const CHARM_GRADES = {
  C: { rate: 0.58, dmg: 0.01 }, B: { rate: 0.28, dmg: 0.02 }, A: { rate: 0.10, dmg: 0.03 }, S: { rate: 0.03, dmg: 0.05 },
  SS: { rate: 0.008, dmg: 0.07 }, SSS: { rate: 0.002, dmg: 0.10 }, SSSS: { rate: 0.0001, dmg: 0.14 },
};
const CHARM_COST = { 1: 50, 10: 450 };
// 글자 그림(7x9): 부적 가운데 붉은 문양 · 종이색 · 테두리색
const CHARMS = [
  { id: 'old', g: 'C', name: '낡은 부적', d: '구겨진 종이 부적. 그래도 원귀가 움찔해요.', paper: '#e8d8a8', ink: '#a03020', glyph: ['..x....', '.xxx...', '..x....', '..x..x.', '..xxxx.', '.....x.', '..xxxx.', '..x....', '..x....'] },
  { id: 'paper', g: 'C', name: '종이 부적', d: '저잣거리에서 파는 흔한 부적.', paper: '#f0e4b8', ink: '#b03a2a', glyph: ['xxxxxxx', '...x...', '.xxxxx.', '...x...', '.x.x.x.', '.xxxxx.', '...x...', '..x.x..', '.x...x.'] },
  { id: 'peach', g: 'B', name: '복숭아 부적', d: '복숭아나무 가지로 그린 귀신 쫓는 부적.', paper: '#f4d8c8', ink: '#c0304a', glyph: ['...x...', '..xxx..', '.xxxxx.', '.xxxxx.', '..xxx..', '...x...', '..x.x..', '.x...x.', 'x.....x'] },
  { id: 'cinnabar', g: 'B', name: '경면주사 부적', d: '붉은 주사로 쓴 진한 글씨가 빛나요.', paper: '#f0e0b0', ink: '#e0201a', glyph: ['x.x.x.x', '.xxxxx.', 'x..x..x', '.xxxxx.', '...x...', '.xxxxx.', 'x..x..x', '.xxxxx.', 'x.x.x.x'] },
  { id: 'cheoyong', g: 'A', name: '처용 부적', d: '처용의 얼굴을 그린 부적. 역신이 문 앞에서 돌아가요.', paper: '#f4e8c0', ink: '#3a2a6a', glyph: ['.xxxxx.', 'x.....x', 'x.x.x.x', 'x.....x', 'x..x..x', 'x.xxx.x', '.x...x.', '..xxx..', '.......'] },
  { id: 'haetae', g: 'A', name: '해태 부적', d: '불과 나쁜 기운을 먹는 해태가 지켜 줘요.', paper: '#f0e4c0', ink: '#2a6a5a', glyph: ['x.....x', 'xx...xx', '.xxxxx.', 'x.x.x.x', '.xxxxx.', '..x.x..', '.xxxxx.', 'x.x.x.x', 'x.....x'] },
  { id: 'samjae', g: 'S', name: '삼재 부적', d: '머리 셋 달린 매가 삼재를 막아요.', paper: '#f8ecc8', ink: '#7a2a8a', glyph: ['x..x..x', 'xx.x.xx', '.xxxxx.', '..xxx..', 'xxxxxxx', '..xxx..', '.x.x.x.', 'x..x..x', '.......'] },
  { id: 'byeoksa', g: 'S', name: '벽사 부적', d: '잡귀를 물리치는 벽사의 기운이 서려 있어요.', paper: '#f4e8d0', ink: '#5a2aa0', glyph: ['xxxxxxx', 'x.....x', 'x.xxx.x', 'x.x.x.x', 'x.xxx.x', 'x.....x', 'xxxxxxx', '...x...', '..xxx..'] },
  { id: 'sain', g: 'SS', name: '사인검 부적', d: '인년 인월 인일 인시에 벼린 칼의 힘을 담았어요.', paper: '#fff0c8', ink: '#c06a10', glyph: ['...x...', '...x...', '..xxx..', '...x...', '...x...', '...x...', '.xxxxx.', '...x...', '..x.x..'] },
  { id: 'chilseong', g: 'SS', name: '칠성 부적', d: '북두칠성의 별빛이 부적에 내려앉았어요.', paper: '#f8f0d0', ink: '#d08a10', glyph: ['x......', '.x.....', '..x....', '...x...', '...xx..', '....xx.', '...xx.x', '.......', '.......'] },
  { id: 'yeomra', g: 'SSS', name: '염라 친필 부적', d: '염라대왕이 직접 쓴 한 글자. 원귀들이 고개를 숙여요.', paper: '#fff4d8', ink: '#e02a4a', glyph: ['xxxxxxx', '...x...', 'x.xxx.x', '.x.x.x.', 'xxxxxxx', '.x.x.x.', 'x.xxx.x', '...x...', 'xxxxxxx'] },
  { id: 'myeongbu', g: 'SSS', name: '명부 조각', d: '저승 명부에서 떨어져 나온 한 장. 이름이 적혀 있어요.', paper: '#f4ecd8', ink: '#2a1a3a', glyph: ['xxxxxxx', '.......', 'xx.xx.x', '.......', 'x.xxx.x', '.......', 'xxx.xxx', '.......', 'x.x.x.x'] },
  { id: 'cheonha', g: 'SSSS', name: '천하대장군 부적', d: '마을 어귀를 지키던 장승의 힘이 깃들었어요.', paper: '#fff8e0', ink: '#3a6aff', glyph: ['.xxxxx.', 'x.x.x.x', 'xxxxxxx', 'x.xxx.x', '.xxxxx.', '..x.x..', '.xxxxx.', 'x..x..x', '.xxxxx.'] },
  { id: 'jiha', g: 'SSSS', name: '지하여장군 부적', d: '천하대장군과 짝을 이루는 장승. 땅 아래 저승까지 지켜요.', paper: '#fff8e0', ink: '#e03ab0', glyph: ['.xxxxx.', 'x.....x', 'x.x.x.x', 'xxxxxxx', '.x.x.x.', '.xxxxx.', '..xxx..', '.x.x.x.', 'xxxxxxx'] },
];
const CHARM_STAR = [1, 2, 4, 7, 11];   // 모은 장수 → 별 (1장 ★1 · 2장 ★2 · 4장 ★3 · 7장 ★4 · 11장 ★5)
const Charms = (() => {
  const S = () => Game.S, C = id => CHARMS.find(c => c.id === id);
  function ensure() { const s = S(); s.charms = s.charms || {}; s.charmEq = s.charmEq || null; }
  const star = id => { const n = (S().charms || {})[id] || 0; let st = 0; CHARM_STAR.forEach((v, i) => { if (n >= v) st = i + 1; }); return st; };
  const bonus = id => { const c = C(id), st = star(id); return c && st ? CHARM_GRADES[c.g].dmg * (1 + 0.15 * (st - 1)) : 0; };
  // 원귀 퇴치 · 저승탑 피해 배율 (장착한 부적 하나)
  const mul = () => { const s = S(); return s.charmEq && (s.charms || {})[s.charmEq] ? 1 + bonus(s.charmEq) : 1; };
  function roll(min) {
    let r = Math.random(), g = 'C';
    for (const k of ['SSSS', 'SSS', 'SS', 'S', 'A', 'B']) { if (r < CHARM_GRADES[k].rate) { g = k; break; } r -= CHARM_GRADES[k].rate; }
    if (min && PET_ORDER.indexOf(g) < PET_ORDER.indexOf(min)) g = min;
    const L = CHARMS.filter(c => c.g === g); return L[Math.floor(Math.random() * L.length)];
  }
  function pull(n) {
    ensure(); const s = S(); if ((s.jade || 0) < CHARM_COST[n]) return null; s.jade -= CHARM_COST[n];
    const res = [];
    for (let i = 0; i < n; i++) { const c = roll(n === 10 && i === 9 && !res.some(r => PET_ORDER.indexOf(r.c.g) >= 2) ? 'A' : null); const before = star(c.id); s.charms[c.id] = (s.charms[c.id] || 0) + 1; res.push({ c, isNew: !before, up: star(c.id) > before }); }
    if (!s.charmEq) s.charmEq = res.slice().sort((a, b) => PET_ORDER.indexOf(b.c.g) - PET_ORDER.indexOf(a.c.g))[0].c.id;   // 처음이면 가장 좋은 걸 장착
    Game.save(); return res;
  }
  function equip(id) { ensure(); if (!(S().charms || {})[id]) return false; S().charmEq = id; Game.save(); return true; }
  // 도트 그림: 종이 부적(12x16) · 등급색 테두리 · SSSS 는 무지개 테두리
  const cache = {};
  const GCOL = { C: '#a0a6b8', B: '#5ac06a', A: '#4a9aff', S: '#c070ff', SS: '#ffb030', SSS: '#ff4a6a', SSSS: '#6af0ff' };
  function art(id, dark) {
    const k = id + (dark ? 'd' : ''); if (cache[k]) return cache[k]; const c = C(id); if (!c) return null;
    const W = 12, H = 16, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const rb = ['#ff4b4b', '#ff9a2e', '#ffe23a', '#3ee06a', '#3aa8ff', '#b46bff'];
    R(1, 0, 10, 16, '#1a0e14');   // 바깥선
    for (let yy = 1; yy < 15; yy++) R(1, yy, 10, 1, c.g === 'SSSS' ? rb[yy % rb.length] : GCOL[c.g]);   // 등급 테두리
    R(2, 1, 8, 14, c.paper); R(2, 1, 8, 1, '#ffffff88');
    c.glyph.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === 'x') R(2 + xx * 8 / 7 | 0, 3 + yy, 1, 1, c.ink); }));
    R(5, 13, 2, 2, '#e0201a');   // 붉은 도장
    if (dark) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(10,6,20,.85)'; x.fillRect(0, 0, W, H); }
    return (cache[k] = cv);
  }
  return { ensure, star, bonus, mul, pull, equip, art, C, GCOL };
})();
