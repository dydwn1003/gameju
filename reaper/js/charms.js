// ===== 부적 소환 (C ~ SSSS · 26종) — 영물과 똑같은 규칙 =====
// 장착한 부적 하나가 원귀 퇴치 · 저승탑 피해와 혼 출현량을 조금 올려 줌 (별마다 +15%) · 도감 종류마다 원귀 · 탑 피해 +0.2%
// 뽑기: 광고 무료(하루 2번) · 소환권 1/10회 · 옥 1/10회 · 10회는 A 이상 1장 확정 · 500회째 SS 이상 확정
// 같은 부적은 여분으로 쌓임 → 별 올리기(★2←1장 … ★5←4장) · 합성(같은 등급 여분 3장 → 1장, 낮은 확률로 한 등급 위)
const CHARM_GRADES = {   // tw: 원귀 퇴치 · 저승탑 피해 · sp: 혼 출현량 — 아래 등급 ★5(×1.6)가 윗등급 ★1보다 늘 약하게
  C: { rate: 0.58, tw: 0.01, sp: 0.005 }, B: { rate: 0.28, tw: 0.02, sp: 0.01 }, A: { rate: 0.10, tw: 0.035, sp: 0.0175 }, S: { rate: 0.03, tw: 0.06, sp: 0.03 },
  SS: { rate: 0.008, tw: 0.10, sp: 0.05 }, SSS: { rate: 0.002, tw: 0.17, sp: 0.085 }, SSSS: { rate: 0.0001, tw: 0.28, sp: 0.14 },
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
const Charms = (() => {
  const S = () => Game.S, C = id => CHARMS.find(c => c.id === id), G = () => (typeof PET_ORDER !== 'undefined' ? PET_ORDER : ['C', 'B', 'A', 'S', 'SS', 'SSS', 'SSSS']);
  function ensure() {
    const s = S(); s.charms = s.charms || {}; s.charmInv = s.charmInv || {}; s.charmEq = s.charmEq || null; s.charmPity = s.charmPity || 0; s.charmAd = s.charmAd || { day: '', n: 0 };
    if (s.charmV !== 2) { for (const k in s.charms) { const n = s.charms[k] | 0; if (n > 1) s.charmInv[k] = (s.charmInv[k] || 0) + n - 1; s.charms[k] = Math.min(1, n); if (!s.charms[k]) delete s.charms[k]; } s.charmV = 2; }   // (테스트 저장) 장수 → 별 1 + 여분
  }
  const star = id => (S().charms || {})[id] || 0;
  const own = () => Object.keys(S().charms || {}).length;
  const val = (id, k) => { const c = C(id), st = star(id); return c && st ? CHARM_GRADES[c.g][k] * (1 + 0.15 * (st - 1)) : 0; };
  const eqId = () => { const s = S(); return s && s.charmEq && (s.charms || {})[s.charmEq] ? s.charmEq : null; };
  const dmgMul = () => { const id = eqId(); return 1 + (id ? val(id, 'tw') : 0) + own() * 0.002; };   // 원귀 퇴치 · 저승탑 피해 (도감 종류마다 +0.2%)
  const towerMul = dmgMul, wraithMul = dmgMul;
  const spawnMul = () => { const id = eqId(); return id ? 1 + val(id, 'sp') : 1; };   // 혼 출현량 (나타나는 빠르기)
  function rollGrade(min) {
    let r = Math.random(), g = 'C';
    for (const k of ['SSSS', 'SSS', 'SS', 'S', 'A', 'B']) { if (r < CHARM_GRADES[k].rate) { g = k; break; } r -= CHARM_GRADES[k].rate; }
    if (min && G().indexOf(g) < G().indexOf(min)) g = min; return g;
  }
  const pick = g => { const L = CHARMS.filter(c => c.g === g); return L[Math.floor(Math.random() * L.length)]; };
  // 얻은 부적: 처음이면 도감 등록(★1), 이미 있으면 여분에 쌓임
  function give(id, up) { const s = S(), had = s.charms[id] || 0; if (!had) s.charms[id] = 1; else s.charmInv[id] = (s.charmInv[id] || 0) + 1; if (!eqId()) s.charmEq = id; return { id, isNew: !had, star: s.charms[id], up: !!up }; }
  function pullOne(min) {
    const s = S(); s.charmPity++;
    let g = rollGrade(min);
    if (s.charmPity >= BAL.charmPity && G().indexOf(g) < 4) { const r = Math.random(); g = r < CHARM_GRADES.SSSS.rate ? 'SSSS' : r < CHARM_GRADES.SSSS.rate + CHARM_GRADES.SSS.rate ? 'SSS' : 'SS'; }   // 500번째 확정: SS 이상
    if (G().indexOf(g) >= 4) s.charmPity = 0;
    return give(pick(g).id);
  }
  // n=1 · 10 (10회는 A 이상 1장 확정), free=광고 · 소환권
  function pull(n, free) {
    ensure(); const s = S();
    if (!free) { if ((s.jade || 0) < CHARM_COST[n]) return null; s.jade -= CHARM_COST[n]; }
    const res = [];
    for (let i = 0; i < n; i++) res.push(pullOne(n === 10 && i === 9 && !res.some(r => G().indexOf(C(r.id).g) >= 2) ? 'A' : null));
    Game.apply(); Game.save(); return res;
  }
  const adLeft = () => { ensure(); const a = S().charmAd, d = kstDay(); if (a.day !== d) { a.day = d; a.n = 0; } return BAL.CHARM_AD_DAY - a.n; };
  function adPull() { if (adLeft() <= 0) return null; S().charmAd.n++; return pull(1, true); }
  function equip(id) { ensure(); if (!(S().charms || {})[id]) return false; S().charmEq = id; Game.apply(); Game.save(); return true; }
  // 별 올리기: ★2←1장, ★3←2, ★4←3, ★5←4
  const starCost = id => (S().charms[id] || 1);
  function starUp(id) { const s = S(), st = s.charms[id]; if (!st || st >= 5) return false; const c = starCost(id); if ((s.charmInv[id] || 0) < c) return false; s.charmInv[id] -= c; s.charms[id] = st + 1; Game.apply(); Game.save(); return true; }
  // 합성: 같은 등급 여분 3장 → 1장 (낮은 확률로 한 등급 위)
  const FUSE_UP = { C: 0.12, B: 0.08, A: 0.04, S: 0.02, SS: 0.005 };   // 합성 개수: BAL.CHARM_FUSE_N
  const spares = g => CHARMS.filter(c => c.g === g).reduce((a, c) => a + (S().charmInv[c.id] || 0), 0);
  function fuse(g, times) {
    const s = S(); ensure(); if (!(g in FUSE_UP)) return null;
    const n = Math.min(times, Math.floor(spares(g) / BAL.CHARM_FUSE_N)); if (n <= 0) return null;
    const res = [];
    for (let k = 0; k < n; k++) {
      for (let j = 0; j < BAL.CHARM_FUSE_N; j++) { const pool = CHARMS.filter(c => c.g === g && (s.charmInv[c.id] || 0) > 0).sort((a, b) => ((s.charms[b.id] >= 5) - (s.charms[a.id] >= 5)) || (s.charmInv[b.id] - s.charmInv[a.id])); s.charmInv[pool[0].id]--; }   // ★5라 쓸 데 없는 여분부터
      const up = Math.random() < FUSE_UP[g], ng = up ? G()[G().indexOf(g) + 1] : g;
      res.push(give(pick(ng).id, up));
    }
    Game.apply(); Game.save(); return res;
  }
  function fuseAll(grades) { const res = [], list = G().filter(g => g in FUSE_UP && grades.includes(g)); for (const g of list) { let guard = 0; while (spares(g) >= BAL.CHARM_FUSE_N && guard++ < 5000) { const r = fuse(g, 1); if (!r) break; res.push(...r); } } return res.length ? res : null; }

  // ---------- 도트 그림 (16x26): 끈 · 종이 결 · 두 겹 테두리 · 구름 모서리 · 머리 글씨 · 부적 글자(붓끝) · 도장 · 술 · 빛 ----------
  const GCOL = { C: '#a0a6b8', B: '#5ac06a', A: '#4a9aff', S: '#c070ff', SS: '#ffb030', SSS: '#ff4a6a', SSSS: '#6af0ff' };
  const RB = ['#ff4b4b', '#ff9a2e', '#ffe23a', '#3ee06a', '#3aa8ff', '#6b74ff', '#b46bff'];
  const seedOf = id => { let h = 2166136261; for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = s => () => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5) >>> 0; return (s >>> 8) / 16777216; };
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, q = v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0'); return '#' + q(r) + q(g) + q(b); };
  const mix = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), q = (x, y) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0'); return '#' + q(A >> 16, B >> 16) + q((A >> 8) & 255, (B >> 8) & 255) + q(A & 255, B & 255); };
  // 부적 글자: 좌우 대칭 · 가운데 세로획 + 가로획 + 갈고리 (6x10, 붓끝은 옅은 먹)
  function glyph(id) {
    const R = rng(seedOf(id)), half = Array.from({ length: 10 }, () => Array(3).fill(0));
    for (let y = 0; y < 10; y++) half[y][2] = R() < 0.85 ? 1 : 0;
    const bars = 2 + Math.floor(R() * 3); for (let k = 0; k < bars; k++) { const y = 1 + Math.floor(R() * 8), w = 1 + Math.floor(R() * 2); for (let x = 2 - w; x <= 2; x++) half[y][x] = 1; }
    const hooks = 1 + Math.floor(R() * 2); for (let k = 0; k < hooks; k++) { const x = Math.floor(R() * 2), y0 = Math.floor(R() * 7), L = 2 + Math.floor(R() * 3); for (let y = y0; y < Math.min(10, y0 + L); y++) half[y][x] = 1; }
    half[Math.floor(R() * 10)][Math.floor(R() * 2)] = 1;
    return half.map(r => r.concat(r.slice().reverse()));
  }
  const cache = {};
  function art(id, dark) {
    const k = id + (dark ? 'd' : ''); if (cache[k]) return cache[k]; const c = C(id); if (!c) return null;
    const W = 16, H = 26, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const P = (a, b, col) => { x.fillStyle = col; x.fillRect(a, b, 1, 1); }, R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const gi = G().indexOf(c.g), gc = GCOL[c.g], ink = c.ink, ink2 = mix(ink, c.paper, 0.45), rainbow = c.g === 'SSSS', Rn = rng(seedOf(id + 'p'));
    // 높은 등급: 바깥 빛 (테두리 바깥 한 칸)
    if (gi >= 3) { x.globalAlpha = 0.45; for (let yy = 4; yy < 21; yy += 2) { P(1, yy, rainbow ? RB[yy % 7] : gc); P(14, yy + 1, rainbow ? RB[(yy + 3) % 7] : gc); } x.globalAlpha = 1; }
    // 끈 (매듭 · 고리)
    P(7, 0, '#5a1018'); P(8, 0, '#5a1018'); P(6, 1, '#a01a2a'); P(9, 1, '#a01a2a'); R(7, 1, 2, 1, '#ff5a5a'); R(7, 2, 2, 1, '#d8303a'); P(6, 2, '#2a0e0e'); P(9, 2, '#2a0e0e');
    // 종이: 바깥선 · 위가 밝고 아래로 바램 · 종이 결(가는 줄) · 낮은 등급은 얼룩
    R(2, 3, 12, 19, '#1a0e14');
    for (let yy = 4; yy < 21; yy++) R(3, yy, 10, 1, shade(c.paper, 1.06 - (yy - 4) * 0.011));
    R(3, 4, 10, 1, shade(c.paper, 1.16)); R(12, 5, 1, 15, shade(c.paper, 0.9));
    for (let i = 0; i < 7; i++) P(3 + Math.floor(Rn() * 10), 5 + Math.floor(Rn() * 15), shade(c.paper, gi <= 1 ? 0.84 : 0.95));
    // 등급 테두리 · SS 이상 금박 무늬 · SSSS 무지개
    for (let yy = 3; yy < 22; yy++) { const col = rainbow ? RB[(yy + 1) % 7] : gi >= 4 ? (yy % 3 ? gc : '#fff0a0') : gc; P(2, yy, col); P(13, yy, col); }
    for (let xx = 2; xx < 14; xx++) { const col = rainbow ? RB[xx % 7] : gc; P(xx, 3, col); P(xx, 21, col); }
    // 안쪽 먹선 두 겹 (바깥 진하게 · 안쪽 옅게)
    for (let xx = 4; xx < 12; xx++) { P(xx, 5, ink); P(xx, 19, ink); }
    for (let yy = 5; yy < 20; yy++) { P(4, yy, ink); P(11, yy, ink); }
    for (let xx = 5; xx < 11; xx++) { P(xx, 6, ink2); P(xx, 18, ink2); }
    // 모서리: 구름무늬(A 이상) / 점
    [[4, 5, 1, 1], [11, 5, -1, 1], [4, 19, 1, -1], [11, 19, -1, -1]].forEach(([a, b, dx, dy]) => { P(a, b, gc); if (gi >= 2) { P(a + dx, b + dy, gc); P(a + dx * 2, b, gc); } });
    // 머리 글씨 (勅 비슷한 작은 무늬)
    P(6, 7, ink); P(7, 7, ink); P(8, 7, ink); P(9, 7, ink); P(7, 8, ink2); P(8, 8, ink2);
    // 가운데 부적 글자 (붓끝은 옅은 먹)
    const gl = glyph(id); gl.forEach((row, yy) => row.forEach((v, xx) => { if (!v) return; const end = !(gl[yy + 1] || [])[xx]; P(5 + xx, 9 + yy > 17 ? 17 : 9 + yy, end && yy > 6 ? ink2 : ink); }));
    // 도장 (SSS 이상은 흰 글자)
    R(7, 18, 2, 2, '#e0201a'); P(6, 18, '#a01010'); P(9, 19, '#a01010'); if (gi >= 5) P(7, 18, '#ffffff');
    // 술 (등급색 · 매듭)
    R(6, 22, 4, 1, '#d8303a'); P(7, 22, '#ff6a6a');
    for (let i = 0; i < 4; i++) { const col = rainbow ? RB[i * 2] : i % 2 ? shade(gc, 0.72) : gc; P(6 + i, 23, col); P(6 + i, 24, col); if (i % 2 === 0) P(6 + i, 25, shade(col, 0.8)); }
    // 반짝임
    if (gi >= 4) { P(1, 6, '#ffffff'); P(14, 13, '#ffffff'); P(1, 18, rainbow ? '#b46bff' : '#fff0a0'); }
    if (dark) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(10,6,20,.85)'; x.fillRect(0, 0, W, H); }
    return (cache[k] = cv);
  }
  // 맵 · 저승탑에서 차사 곁에 떠다니는 작은 부적 (7x11 전용 그림)
  const minis = {};
  function mini(id) {   // 5x8: 끈 · 등급색 테두리 · 먹 글자 · 붉은 도장
    if (minis[id]) return minis[id]; const c = C(id); if (!c) return null;
    const cv = document.createElement('canvas'); cv.width = 5; cv.height = 8; const x = cv.getContext('2d'), P = (a, b, col) => { x.fillStyle = col; x.fillRect(a, b, 1, 1); };
    const gc = GCOL[c.g], rb = c.g === 'SSSS';
    P(2, 0, '#d8303a');
    for (let yy = 1; yy < 8; yy++) for (let xx = 0; xx < 5; xx++) { const edge = xx === 0 || xx === 4 || yy === 1 || yy === 7; P(xx, yy, edge ? (rb ? RB[(xx + yy) % 7] : gc) : c.paper); }
    P(2, 2, c.ink); P(1, 3, c.ink); P(2, 3, c.ink); P(3, 3, c.ink); P(2, 4, c.ink); P(2, 5, '#e0201a');
    return (minis[id] = cv);
  }

  return { ensure, star, own, val, dmgMul, towerMul, wraithMul, spawnMul, pull, adPull, adLeft, equip, starUp, starCost, fuse, fuseAll, spares, get FUSE_N() { return BAL.CHARM_FUSE_N; }, FUSE_UP, art, mini, C, GCOL, eqId };
})();
