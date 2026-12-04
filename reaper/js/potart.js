// ===== 가마솥 젓기 그림 (112×112 캔버스 · 솥과 혼탕은 반 해상도 큰 도트) =====
// 무쇠 가마솥(하이라이트 · 그림자 · 리벳 띠 · 고리 손잡이 · 다리 3개) + 붉은 혼탕(소용돌이 · 기포 · 출렁임) + 김 + 장작불(여러 겹 불꽃 · 불티 · 솥 바닥 반사광) + 나무 자루 쇠 국자
// 몸통은 한 번만 구워 두고, 움직이는 것(물 · 불 · 김 · 불티 · 국자)만 매 프레임 픽셀로 그림
const PotArt = (() => {
  const W = 112, H = 112, CX = 56, RIM = 40;                  // 솥 입구 가운데 높이
  const IRON = ['#0b090d', '#141118', '#1d1922', '#28232e', '#353040', '#47414f', '#625a6a', '#867e8e'];
  const BROTH = ['#3e060e', '#640a16', '#8c1420', '#b8242a', '#de4436', '#f57a52', '#ffb48a', '#ffe0c8'];
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const hw = y => y < RIM ? 0 : 44 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 47) / 41, 2)));   // 몸통 반폭 (아래로 둥글게)
  // 솥은 반 해상도(56칸)로 그리고 2배로 키움 → 한 칸이 화면 4px 짜리 큰 도트
  // 팔레트 6색: 외곽선 · 어두운면 · 중간 · 밝은면 · 하이라이트 · 불빛 반사
  const P6 = { O: '#140a18', D: '#221a2a', M: '#342b3e', L: '#4e4459', H: '#7a6e8c', R: '#7a3222' };
  const hc = 28, hr = 20, hhw = y => 22 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 23.5) / 20.5, 2)));   // 반 해상도 몸통 반폭
  let body = null, legs = null;
  // 칸 그림(56×56 색 배열) → 1px 진한 외곽선 두르기 → 2배 캔버스
  function toCanvas(grid) {
    const N = 56, out = grid.map(row => row.slice());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!grid[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => grid[y + dy] && grid[y + dy][x + dx] && grid[y + dy][x + dx] !== 'O')) out[y][x] = 'O';
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (out[y][x]) { g.fillStyle = P6[out[y][x]]; g.fillRect(x * 2, y * 2, 2, 2); }
    return c;
  }
  const blank = () => Array.from({ length: 56 }, () => Array(56).fill(null));
  function bake() {
    const G = blank(), set = (x, y, k) => { if (x >= 0 && x < 56 && y >= 0 && y < 56) G[y][x] = k; };
    // 몸통: 단색 띠 3단 (밝은면 · 중간 · 어두운면) + 오른쪽 가장자리 반사 + 아래쪽 불빛
    for (let y = 21; y <= 44; y++) { const h = hhw(y); if (h < 1) continue; const x0 = Math.round(hc - h), x1 = Math.round(hc + h);
      for (let x = x0; x <= x1; x++) { const t = (x - hc) / h; let k = t < -0.5 ? 'L' : t < 0.3 ? 'M' : 'D'; if (t > -0.45 && t < -0.3 && y < 38) k = 'H'; if (x === x1 && y > 24 && y < 40) k = 'M'; if (y >= 43 || (y === 42 && Math.abs(t) < 0.8)) k = 'R'; set(x, y, k); } }   // 바닥 가장자리만 불빛 반사
    // 띠 2줄 + 큼직한 리벳
    for (const by of [28, 35]) { const h = hhw(by); for (let x = Math.round(hc - h); x <= Math.round(hc + h); x++) set(x, by, 'O'); [-0.7, -0.35, 0, 0.35, 0.7].forEach(q => { const x = Math.round(hc + q * h); set(x, by - 1, q < 0 ? 'H' : 'L'); }); }
    // 고리 손잡이 (네모 고리)
    for (const sx of [-1, 1]) { const x0 = sx < 0 ? hc - 27 : hc + 24; for (let y = 22; y <= 27; y++) for (let x = x0; x < x0 + 4; x++) { const edge = y === 22 || y === 27 || x === x0 || x === x0 + 3; if (edge) set(x, y, sx < 0 ? 'L' : 'M'); } }
    // 입구 테두리 (두꺼운 립) + 안쪽 벽
    for (let y = 13; y <= 27; y++) for (let x = 2; x <= 54; x++) { const o = Math.pow((x - hc) / 24.5, 2) + Math.pow((y - hr) / 5.8, 2), i = Math.pow((x - hc) / 20.5, 2) + Math.pow((y - hr) / 4.2, 2);
      if (o <= 1 && i > 1) set(x, y, y < hr ? (x < hc - 8 ? 'H' : x < hc + 10 ? 'L' : 'M') : (x < hc ? 'M' : 'D'));
      else if (i <= 1 && y <= hr) set(x, y, 'O'); }   // 안쪽 뒤 벽은 거의 검게 (혼탕이 그 위에 그려짐)
    body = toCanvas(G);
    // 다리 3개 (굵고 짧게) — 불 뒤에 그림
    const Lg = blank(), sl = (x, y, k) => { Lg[y][x] = k; };
    [[hc - 15, 40, 8], [hc + 14, 40, 8], [hc - 1, 43, 6]].forEach(([x, y, h]) => { for (let yy = y; yy < y + h; yy++) { sl(x - 1, yy, 'L'); sl(x, yy, 'M'); sl(x + 1, yy, 'D'); } sl(x - 2, y + h - 1, 'M'); sl(x + 2, y + h - 1, 'D'); });
    legs = toCanvas(Lg);
  }
  // 장작 3개 (구워 둠)
  let logs = null;
  function bakeLogs() {
    const c = document.createElement('canvas'); c.width = W; c.height = 16; const g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const log = (x0, y0, len, dy) => { for (let k = 0; k < len; k++) { const x = x0 + k, y = Math.round(y0 + k * dy); r(x, y, 1, 5, '#5a3420'); r(x, y, 1, 1, '#8a5a34'); r(x, y + 4, 1, 1, '#2e1a10'); if (k % 5 === 2) r(x, y + 2, 2, 1, '#3e2414'); }   // 나무 결
      r(x0 - 1, Math.round(y0), 2, 5, '#c89a5a'); r(x0 - 1, Math.round(y0) + 2, 1, 1, '#8a5a34'); };            // 나이테 단면
    log(18, 8, 40, -0.12); log(52, 4, 40, 0.12); log(34, 9, 44, 0); return (logs = c);
  }
  // 상태: 소용돌이 각 · 기포 · 김 · 불티 · 물방울
  function create() {
    if (!body) bake(); if (!logs) bakeLogs();
    const S = { swirl: 0, inten: 0.5, bub: [], steam: [], spark: [], drop: [], souls: [] };
    S.splash = n => { for (let i = 0; i < (n || 10); i++) S.drop.push({ x: CX + (Math.random() - 0.5) * 30, y: RIM + 1, vx: (Math.random() - 0.5) * 50, vy: -40 - Math.random() * 50, l: 0.7 }); };
    S.soul = () => { S.souls.push({ t: 0, x: CX + (Math.random() - 0.5) * 24 }); S.splash(12); };
    S.draw = (g, t, dt, ang, spd) => {   // spd: 젓는 빠르기 (바퀴/초)
      const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
      S.inten += ((0.55 + Math.min(1, spd / 2.5) * 0.85) - S.inten) * Math.min(1, dt * 3); const I = S.inten;
      g.clearRect(0, 0, W, H); g.drawImage(legs, 0, 0);
      // 불: 장작 뒤 → 여러 겹 불꽃(빨강 → 주황 → 노랑 → 흰 심), 젓는 빠르기만큼 세게
      const fireTop = 92, N = 8;
      for (let i = 0; i < N; i++) { const fx = 26 + i * 60 / (N - 1), n = Math.sin(t * 7.3 + i * 2.1) * 0.5 + Math.sin(t * 13.1 + i * 0.7) * 0.3, fh = (11 + n * 4) * (0.7 + I * 0.75) * (i % 2 ? 1 : 0.85), fw = 5 + (i % 3);
        for (let k = 0; k < fh; k++) { const q = k / fh, sway = Math.sin(t * 9 + i + q * 4) * q * 2.4, w0 = fw * Math.pow(1 - q, 0.75), y = fireTop + 8 - k;
          [[1, '#b81c0c'], [0.72, '#ff5a12'], [0.46, '#ffb030'], [0.2, '#fff2c8']].forEach(([m, col], li) => { if (li === 3 && q > 0.45) return; const w = Math.max(li < 2 ? 1 : 0, Math.round(w0 * m)); if (w > 0) r(fx + sway - w, y, w * 2, 1, col); }); } }
      g.drawImage(logs, 0, 96); for (let i = 0; i < 7; i++) if (Math.sin(t * 5 + i * 3) > 0.2) r(24 + i * 10, 100 + (i % 3) * 2, 2, 1, i % 2 ? '#ff7a1a' : '#ffd04a');   // 숯 빛
      // 불티
      if (Math.random() < dt * (6 + I * 18)) S.spark.push({ x: 30 + Math.random() * 52, y: 92, vx: (Math.random() - 0.5) * 12, vy: -20 - Math.random() * 30 * I, l: 0.8 + Math.random() * 0.6 });
      S.spark = S.spark.filter(p => (p.l -= dt) > 0); S.spark.forEach(p => { p.x += (p.vx + Math.sin(t * 8 + p.y) * 6) * dt; p.y += p.vy * dt; r(p.x, p.y, 1, 1, p.l > 0.5 ? '#fff0a0' : '#ff7a1a'); });
      // 몸통 + 바닥 반사광 (불이 셀수록 밝게)
      g.drawImage(body, 0, 0);
      { const f = 0.25 + I * 0.45 + Math.sin(t * 11) * 0.08; g.globalAlpha = Math.min(0.85, f); for (let y = 42; y <= 44; y++) { const h = hhw(y) - 1; for (let x = Math.round(hc - h); x <= Math.round(hc + h); x++) if ((x + Math.floor(t * 6)) % 3 === 0 || y >= 43) { g.fillStyle = y >= 43 ? '#ff7a2a' : '#ffb040'; g.fillRect(x * 2, y * 2, 2, 2); } } g.globalAlpha = 1; }   // 솥 바닥 불빛 (불이 셀수록 밝게)
      // 혼탕: 젓는 방향으로 도는 소용돌이 + 출렁이는 가장자리
      S.swirl = ang; const RX = 38, RY = 6.5, LY = RIM + 1.5, BR = ['#5a0a14', '#9a1622', '#d0322e', '#f57a52', '#ffc8a0'];
      for (let y = 17; y <= 24; y++) for (let x = 8; x <= 48; x++) {   // 반 해상도 칸마다 (큰 도트)
        const dx = (x - hc) / 19.5, dy = (y - 20.6) / 3.4, rr = Math.sqrt(dx * dx + dy * dy), wob = 1 + Math.sin(Math.atan2(dy, dx) * 4 + t * 4) * 0.05; if (rr > wob) continue;
        const th = Math.atan2(dy, dx), v = Math.sin(th * 2 - S.swirl + rr * 6 - t * 1.5) * 0.9 + Math.sin(rr * 9 - t * 4) * 0.3 - rr * 1.4 + (dy < 0 ? 0.25 : 0);
        g.fillStyle = BR[Math.max(0, Math.min(3, Math.round(1.8 + v)))]; g.fillRect(x * 2, y * 2, 2, 2); }
      // 기포: 올라와 부풀다 터지며 고리가 퍼짐
      if (Math.random() < dt * (3 + I * 10)) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * 0.8; S.bub.push({ x: Math.round(hc + Math.cos(a) * 18 * q), y: Math.round(20.6 + Math.sin(a) * 3 * q), t: 0, m: 0.5 + Math.random() * 0.5 }); }
      S.bub = S.bub.filter(b => (b.t += dt) < b.m + 0.2); S.bub.forEach(b => { const R = (x, y, k) => { g.fillStyle = BR[k]; g.fillRect(x * 2, y * 2, 2, 2); };   // 기포: 1칸 → 2칸 덩어리로 부풀다 터지면 옆으로 튐
        if (b.t < b.m) { const big = b.t > b.m * 0.5; R(b.x, b.y, 3); if (big) { R(b.x + 1, b.y, 3); R(b.x, b.y - 1, 4); R(b.x + 1, b.y - 1, 3); } } else { R(b.x - 1, b.y, 4); R(b.x + 2, b.y, 4); } });
      // 국자: 쇠 머리는 혼탕 속을 돌고, 나무 자루는 위로
      const hx = CX + Math.cos(ang) * RX * 0.62, hy = LY + Math.sin(ang) * RY * 0.62, tx = hx + Math.cos(ang) * 14, ty = hy - 40; S.tip = [tx, ty]; S.grip = [tx + (hx - tx) * 0.3, ty + (hy - ty) * 0.3];   // 자루 끝 (돌리기 안내 화살표 자리)
      r(hx - 4, hy - 1, 9, 3, IRON[2]); r(hx - 3, hy - 1, 6, 1, IRON[6]); r(hx - 4, hy + 1, 9, 1, BROTH[2]);                          // 쇠 국자 머리 (아랫부분은 잠김)
      for (let k = 0; k <= 40; k++) { const q = k / 40, x = hx + (tx - hx) * q, y = hy - 1 + (ty - hy) * q; r(x, y, 2, 1, k % 7 === 3 ? '#6a4224' : '#9a6a3a'); r(x, y, 1, 1, '#c89058'); }   // 나무 자루 + 결
      r(tx - 1, ty - 2, 4, 3, '#6a4224'); r(tx, ty - 2, 2, 1, '#c89058');
      // 물방울 · 솟는 혼
      S.drop = S.drop.filter(p => (p.l -= dt) > 0 && p.y < RIM + 4); S.drop.forEach(p => { p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt; r(p.x, p.y, 1, 1, p.l > 0.4 ? BROTH[6] : BROTH[4]); });
      S.souls = S.souls.filter(s => (s.t += dt) < 1.4); S.souls.forEach(s => { const k = s.t / 1.4, im = SP.soult(1, Math.floor(t * 6)); g.globalAlpha = 1 - k * k; g.drawImage(im, Math.round(s.x - im.width / 2), Math.round(LY - 4 - k * 34 - im.height)); g.globalAlpha = 1; });
      // 김: 위로 피어오르며 흩어짐 (점점 성기게)
      if (Math.random() < dt * (3 + I * 4)) S.steam.push({ x: CX + (Math.random() - 0.5) * 56, y: LY - 3, l: 0, m: 1.8 + Math.random(), s: 3 + Math.floor(Math.random() * 2) });
      S.steam = S.steam.filter(p => (p.l += dt) < p.m); S.steam.forEach(p => { const k = p.l / p.m; p.y -= dt * 13; p.x += Math.sin(t * 1.6 + p.m * 9) * dt * 7; const s = p.s + Math.floor(k * 4);   // 둥근 김 덩이가 커지며 옅어짐
        g.globalAlpha = 0.32 * (1 - k) * Math.min(1, p.l * 4); r(p.x - s / 2 + 1, p.y, s - 2, s, '#f4e8f0'); r(p.x - s / 2, p.y + 1, s, s - 2, '#f4e8f0'); g.globalAlpha = 0.2 * (1 - k); r(p.x - s / 2 + 1, p.y + 1, 1, 1, '#ffffff'); g.globalAlpha = 1; });
    };
    return S;
  }
  return { create, W, H, RIM };
})();
