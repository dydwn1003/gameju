// ===== 가마솥 젓기 그림 (112×112 도트 캔버스) =====
// 무쇠 가마솥(하이라이트 · 그림자 · 리벳 띠 · 고리 손잡이 · 다리 3개) + 붉은 혼탕(소용돌이 · 기포 · 출렁임) + 김 + 장작불(여러 겹 불꽃 · 불티 · 솥 바닥 반사광) + 나무 자루 쇠 국자
// 몸통은 한 번만 구워 두고, 움직이는 것(물 · 불 · 김 · 불티 · 국자)만 매 프레임 픽셀로 그림
const PotArt = (() => {
  const W = 112, H = 112, CX = 56, RIM = 40;                  // 솥 입구 가운데 높이
  const IRON = ['#0b090d', '#141118', '#1d1922', '#28232e', '#353040', '#47414f', '#625a6a', '#867e8e'];
  const BROTH = ['#3e060e', '#640a16', '#8c1420', '#b8242a', '#de4436', '#f57a52', '#ffb48a', '#ffe0c8'];
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const hw = y => y < RIM ? 0 : 44 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 47) / 41, 2)));   // 몸통 반폭 (아래로 둥글게)
  let body = null;
  function bake() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    // 몸통: 왼쪽 위에서 빛 · 오른쪽 아래 그림자 · 디더로 단계 사이를 섞음
    for (let y = RIM + 2; y < 90; y++) { const h = hw(y); if (h < 1) continue; const x0 = Math.round(CX - h), x1 = Math.round(CX + h);
      for (let x = x0; x <= x1; x++) { const t = (x - CX) / h, v = (y - RIM) / 48; let s = 4.2 - t * 2.4 - v * 2.2 - Math.abs(t) * 1.4; if (t > -0.62 && t < -0.42 && v < 0.75) s += 1.6;   // 세로 하이라이트 띠
        s += (BAYER[y & 3][x & 3] / 16 - 0.5); r(x, y, 1, 1, IRON[Math.max(0, Math.min(7, Math.round(s)))]); }
      r(x0, y, 1, 1, IRON[0]); r(x1, y, 1, 1, IRON[0]); }
    // 장식 띠 + 리벳
    for (const by of [56, 70]) { const h = hw(by); for (let x = Math.round(CX - h) + 1; x < CX + h; x++) { const t = (x - CX) / h; r(x, by, 1, 1, IRON[t < -0.3 ? 5 : t < 0.4 ? 3 : 1]); r(x, by + 1, 1, 1, IRON[0]); }
      for (let k = -4; k <= 4; k++) { const x = Math.round(CX + k * h / 5); r(x, by - 1, 2, 2, k < 0 ? IRON[7] : IRON[5]); r(x + 1, by, 1, 1, IRON[0]); } }
    // 고리 손잡이 (양옆)
    for (const sx of [-1, 1]) { const hx = CX + sx * 47; for (let a = 0; a < 6.28; a += 0.25) { const x = Math.round(hx + Math.cos(a) * 5), y = Math.round(50 + Math.sin(a) * 6); r(x, y, 1, 1, a > 3.4 && a < 5.6 ? IRON[6] : IRON[2]); } r(hx - sx * 4 - 1, 45, 3, 3, IRON[3]); }
    // 입구 테두리 (두꺼운 립): 바깥 타원 → 안쪽은 비움
    for (let y = RIM - 11; y <= RIM + 11; y++) for (let x = CX - 48; x <= CX + 48; x++) { const o = Math.pow((x - CX) / 48, 2) + Math.pow((y - RIM) / 11, 2), i = Math.pow((x - CX) / 41, 2) + Math.pow((y - RIM) / 8, 2);
      if (o <= 1 && i > 1) { const top = y < RIM; r(x, y, 1, 1, o > 0.86 ? IRON[0] : top ? IRON[(x < CX ? 6 : 4) + (o < 0.95 && x < CX - 20 ? 1 : 0)] : IRON[x < CX ? 4 : 2]); } }
    // 안쪽 벽 (뒤쪽 깊이감)
    for (let y = RIM - 8; y <= RIM; y++) for (let x = CX - 41; x <= CX + 41; x++) { const i = Math.pow((x - CX) / 41, 2) + Math.pow((y - RIM) / 8, 2); if (i <= 1) r(x, y, 1, 1, i > 0.8 ? IRON[2] : IRON[1]); }
    body = c;
    // 다리 3개 (뒤 2 · 앞 1) — 불 뒤에 그려서 불꽃이 다리를 감싸게
    const l = document.createElement('canvas'); l.width = W; l.height = H; const lg = l.getContext('2d'), lr = (x, y, w, h, col) => { lg.fillStyle = col; lg.fillRect(x, y, w, h); };
    [[CX - 30, 80, 15], [CX + 30, 80, 15], [CX - 2, 86, 11]].forEach(([x, y, h]) => { lr(x - 3, y, 7, h, IRON[1]); lr(x - 2, y, 2, h - 1, IRON[4]); lr(x + 2, y, 1, h, IRON[0]); lr(x - 4, y + h - 2, 9, 3, IRON[0]); lr(x - 3, y + h - 2, 3, 1, IRON[5]); });
    legs = l;
  }
  let legs = null;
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
      for (let y = 74; y < 89; y++) { const h = hw(y) - 1, a = (y - 74) / 15 * (0.25 + I * 0.4) * (0.85 + Math.sin(t * 11 + y) * 0.15); g.globalAlpha = Math.min(0.8, a); for (let x = Math.round(CX - h); x <= CX + h; x += 1) if (BAYER[y & 3][x & 3] / 16 < a * 1.3) r(x, y, 1, 1, (x + y) % 3 ? '#ff6a1a' : '#ffb030'); } g.globalAlpha = 1;
      // 혼탕: 젓는 방향으로 도는 소용돌이 + 출렁이는 가장자리
      S.swirl = ang; const RX = 38, RY = 6.5, LY = RIM + 1.5;
      for (let y = Math.floor(LY - RY - 1); y <= LY + RY; y++) for (let x = CX - RX - 1; x <= CX + RX + 1; x++) {
        const dx = (x - CX) / RX, dy = (y - LY) / RY, rr = Math.sqrt(dx * dx + dy * dy), wob = 1 + Math.sin(Math.atan2(dy, dx) * 5 + t * 4) * 0.035; if (rr > wob) continue;
        const th = Math.atan2(dy, dx), v = Math.sin(th * 2 - S.swirl * 1 + rr * 7 - t * 1.5) * 0.9 + Math.sin(rr * 11 - t * 4) * 0.35 - rr * 1.6 + (dy < 0 ? 0.3 : 0);
        r(x, y, 1, 1, BROTH[Math.max(0, Math.min(6, Math.round(3.6 + v * 1.4 + (BAYER[y & 3][x & 3] / 16 - 0.5))))]); }
      // 기포: 올라와 부풀다 터지며 고리가 퍼짐
      if (Math.random() < dt * (4 + I * 14)) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * 0.85; S.bub.push({ x: CX + Math.cos(a) * RX * q, y: LY + Math.sin(a) * RY * q, t: 0, m: 0.5 + Math.random() * 0.5 }); }
      S.bub = S.bub.filter(b => (b.t += dt) < b.m + 0.25); S.bub.forEach(b => { if (b.t < b.m) { const s = Math.round(b.t / b.m * 2); r(b.x - s / 2, b.y - s, s + 1, s + 1, BROTH[5]); r(b.x - s / 2, b.y - s, 1, 1, BROTH[7]); } else { const k = (b.t - b.m) / 0.25 * 3 + 1; r(b.x - k, b.y, 1, 1, BROTH[6]); r(b.x + k, b.y, 1, 1, BROTH[6]); r(b.x, b.y - k * 0.5, 1, 1, BROTH[7]); } });
      // 국자: 쇠 머리는 혼탕 속을 돌고, 나무 자루는 위로
      const hx = CX + Math.cos(ang) * RX * 0.62, hy = LY + Math.sin(ang) * RY * 0.62, tx = hx + Math.cos(ang) * 14, ty = hy - 40;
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
