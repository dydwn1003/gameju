// ===== 승진 마법진: 발밑에 깔리는 도트 마법진 (계급이 오를수록 고리·문양·빛이 늘어남) =====
const MAGIC = [
  null,
  { c: ['#8fa8d8', '#c8d8ff'], rings: 1, ticks: 4 },                                   // 말단 차사
  { c: ['#5aa8ff', '#bfe0ff'], rings: 2, ticks: 6 },                                   // 차사
  { c: ['#b8c4ff', '#ffffff'], rings: 2, runes: 8 },                                   // 선임 차사
  { c: ['#ffd34a', '#6fb0ff', '#fff3b0'], rings: 2, runes: 8, star: 3 },               // 차사장
  { c: ['#ff5a6a', '#ffc0c8', '#ffffff'], rings: 3, runes: 10, star: 6 },              // 판관
  { c: ['#ff3a5a', '#ffd34a', '#fff0b0'], rings: 3, runes: 12, star: 6, motes: 1 },    // 명부 판관
  { c: ['#7a8aff', '#ffd34a', '#ffffff', '#c0a0ff'], rings: 3, runes: 12, star: 6, outer: 1, motes: 2 }, // 시왕
  { c: ['#ffd34a', '#ff7a30', '#fff0a0', '#ff4a6a', '#7ad0ff'], rings: 4, runes: 16, star: 6, outer: 1, motes: 3, rays: 1 }, // 염라대왕
];
// ctx 위 (cx, cy)를 중심으로 그린다. t: 초 단위 시간. 반지름은 계급에 따라 커짐.
function drawMagic(ctx, cx, cy, rank, t, scale) {
  const M = MAGIC[Math.min(rank, 8)]; if (!M) return;
  const sc = scale || 1, R = (8 + rank * 1.1) * sc, E = 0.42;
  const px = (x, y, c, a) => { ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = c; ctx.fillRect(Math.round(cx + x), Math.round(cy + y * E), 1, 1); };
  const ring = (r, c, a, dash, rot) => { const n = Math.max(12, Math.round(r * 6.3)); for (let i = 0; i < n; i++) { if (dash && ((i + Math.floor(rot * 4)) % dash) === 0) continue; const q = i / n * Math.PI * 2 + (rot || 0); px(Math.cos(q) * r, Math.sin(q) * r, c, a); } };
  const line = (a1, a2, r, c, a) => { const x1 = Math.cos(a1) * r, y1 = Math.sin(a1) * r, x2 = Math.cos(a2) * r, y2 = Math.sin(a2) * r, n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)); for (let k = 0; k <= n; k++) px(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n, c, a); };
  const pulse = 0.75 + 0.25 * Math.sin(t * 3), c0 = M.c[0], c1 = M.c[1];
  // 바닥 빛 (도트 디더)
  ctx.globalAlpha = 0.16 + rank * 0.02; ctx.fillStyle = c0;
  for (let yy = -R * E; yy <= R * E; yy++) for (let xx = -R; xx <= R; xx++) { const d = Math.hypot(xx / R, yy / (R * E)); if (d < 1 && ((Math.round(xx) + Math.round(yy)) & 1) && d > 0.15) ctx.fillRect(Math.round(cx + xx), Math.round(cy + yy), 1, 1); }
  // 고리
  ring(R, c0, 0.95 * pulse, 0, 0);
  if (M.rings >= 2) ring(R - 3 * sc, c1, 0.8, 0, 0);
  if (M.rings >= 3) ring(R + 2 * sc, c0, 0.55, 3, -t * 0.6);
  if (M.rings >= 4) ring(R - 6 * sc, M.c[2], 0.7, 4, t * 0.8);
  // 눈금
  if (M.ticks) for (let i = 0; i < M.ticks; i++) { const q = i / M.ticks * Math.PI * 2 + t * 0.5; px(Math.cos(q) * (R - 1), Math.sin(q) * (R - 1), c1); px(Math.cos(q) * (R - 2), Math.sin(q) * (R - 2), c1, 0.7); }
  // 고리 사이를 도는 룬 문자
  if (M.runes) { const rr = R - 1.5 * sc; for (let i = 0; i < M.runes; i++) { const q = i / M.runes * Math.PI * 2 + t * 0.7, x = Math.cos(q) * rr, y = Math.sin(q) * rr, c = M.c[(i % (M.c.length - 1)) + 1], on = (i + Math.floor(t * 5)) % 4 !== 0; if (!on) continue; px(x, y, c); if (i % 2) px(x + 1, y, c, 0.8); else px(x, y - 1 / E, c, 0.8); } }
  // 안쪽 별 문양 (삼각형 → 육망성)
  if (M.star) { const sr = R - (M.rings >= 2 ? 4 : 2) * sc, rot = -t * 0.4, k = M.star === 3 ? 3 : 3; for (let s = 0; s < (M.star === 6 ? 2 : 1); s++) for (let i = 0; i < k; i++) { const a1 = rot + s * Math.PI / 3 + i / k * Math.PI * 2, a2 = rot + s * Math.PI / 3 + (i + 1) / k * Math.PI * 2; line(a1 - Math.PI / 2, a2 - Math.PI / 2, sr, s ? M.c[2] || c1 : c1, 0.75); } }
  // 바깥 반대로 도는 점선 고리 + 꼭짓점 보석
  if (M.outer) { ring(R + 4.5 * sc, M.c[2], 0.5, 2, t * 1.1); for (let i = 0; i < 4; i++) { const q = i / 4 * Math.PI * 2 - t * 1.1; px(Math.cos(q) * (R + 4.5 * sc), Math.sin(q) * (R + 4.5 * sc), '#ffffff'); } }
  // 빛줄기 (염라대왕)
  if (M.rays) for (let i = 0; i < 8; i++) { const q = i / 8 * Math.PI * 2 + t * 0.3, a = 0.25 + 0.25 * Math.sin(t * 4 + i); for (let d = R + 6 * sc; d < R + 9 * sc; d++) px(Math.cos(q) * d, Math.sin(q) * d, M.c[i % M.c.length], a); }
  ctx.globalAlpha = 1;
}
// 위로 피어오르는 빛가루를 낼지 (명부 판관 이상)
const magicMotes = rank => (MAGIC[Math.min(rank, 8)] || {}).motes || 0;

// ===== 영물 기운: S 은은한 기운 · SS 일렁이는 불꽃 · SSS 초사이어인처럼 치솟는 기운 =====
// SSS 는 ★ 에 따라 1단계(★1~2) · 2단계(★3~4, 번개) · 3단계(★5, 더 크고 붉은 불꽃 + 솟는 불티)
// (cx, by): 영물 발밑 가운데, w·h: 영물 그림 크기, sc: 도트 1칸 크기
const PET_AURA = {
  S: { c: ['#c070ff', '#f0d8ff'], fl: 0.35, n: 10, a: 0.8 },
  SS: { c: ['#ffb030', '#fff0a0', '#ff7a30'], fl: 0.6, n: 9, a: 0.6 },
  SSS: { c: ['#ffd34a', '#fff6c0', '#ff9a30'], fl: 0.95, n: 11, a: 0.75 },
  SSSS: { c: ['#ff6a8a', '#ffd34a', '#6affb0', '#6ac8ff', '#c88aff', '#ffffff'], fl: 1, n: 14, a: 0.85 },
};
function petAuraStage(grade, star) { return grade === 'SSSS' ? 3 : grade !== 'SSS' ? 0 : star >= 5 ? 3 : star >= 3 ? 2 : 1; }
function drawPetAura(ctx, cx, by, w, h, grade, star, t, sc, id) {
  const A = PET_AURA[grade]; if (!A) return;
  sc = sc || 1; const st = petAuraStage(grade, star || 1), big = st === 3 ? 1.35 : st === 2 ? 1.15 : 1;
  const rb = grade === 'SSSS', cols = rb ? [A.c[Math.floor(t * 3) % 5], A.c[(Math.floor(t * 3) + 2) % 5], '#ffffff'] : st === 3 ? ['#ff4a3a', '#ffd34a', '#fff6c0'] : A.c;
  if (rb && (star || 1) >= 2) ssssUnder(ctx, cx, by, w, h, star || 1, t, sc);
  const rx = w * 0.55 * big, top = by - h * (1 + A.fl * big), cy = by - h * 0.45;
  const px = (x, y, c, a, s) => { ctx.globalAlpha = a; ctx.fillStyle = c; const q = (s || 1) * sc; ctx.fillRect(Math.round(x / sc) * sc, Math.round(y / sc) * sc, q, q); };
  // 몸을 감싸는 은은한 빛 (도트 디더)
  const ry = h * 0.7 * big;
  for (let yy = -ry; yy <= ry; yy += sc) for (let xx = -rx; xx <= rx; xx += sc) { const d = Math.hypot(xx / rx, yy / ry); if (d < 1 && ((Math.round(xx / sc) + Math.round(yy / sc)) & 1)) px(cx + xx, cy + yy, cols[0], A.a * 0.35 * (1 - d)); }
  if (grade === 'S') { // 은은하게 도는 빛 알갱이
    for (let i = 0; i < A.n; i++) { const q = i / A.n * Math.PI * 2 + t * 1.6, x = cx + Math.cos(q) * rx, y = cy + Math.sin(q) * ry * 0.8; px(x, y, cols[i % 2], 0.55 + 0.4 * Math.sin(t * 5 + i), 2); }
    ctx.globalAlpha = 1; return;
  }
  // 위로 치솟는 불꽃 (SS · SSS): 몸 둘레를 빈틈없이 감싸고, 가운데가 가장 높게 일렁임
  for (let x = cx - rx; x <= cx + rx; x += sc) {
    const f = (x - cx) / rx, edge = Math.max(0, 1 - f * f), col = Math.round(x / sc);
    const flick = 0.6 + 0.25 * Math.sin(t * 11 + col * 1.3) + 0.15 * Math.sin(t * 23 + col * 0.7);
    const hh = (by - top) * (0.25 + 0.75 * edge) * flick;
    for (let k = 0; k < hh; k += sc) { const r = k / hh, c = r < 0.45 ? cols[0] : r < 0.8 ? (cols[2] || cols[0]) : cols[1]; px(x, by - k, c, A.a * (r < 0.85 ? 0.9 - r * 0.5 : 0.35)); }
    if (((col + Math.floor(t * 8)) % 4) === 0) px(x, by - hh - sc * (1 + (col % 3)), cols[1], 0.7); // 끝에서 튀는 불꽃
  }
  if (st >= 2) { // 번개 (2단계부터)
    for (let b = 0; b < (st === 3 ? 3 : 2); b++) { if (Math.sin(t * 7 + b * 2.1) < 0.2) continue; let x = cx + (b - 1) * rx * 0.8, y = top + h * 0.1; for (let k = 0; k < 6; k++) { const nx = x + (((k + b + Math.floor(t * 10)) % 3) - 1) * 2 * sc, ny = y + h * 0.18; for (let s = 0; s <= 4; s++) px(x + (nx - x) * s / 4, y + (ny - y) * s / 4, '#bfe8ff', 0.95); x = nx; y = ny; } }
  }
  if (st === 3) { // 솟구치는 불티
    for (let i = 0; i < 10; i++) { const life = (t * 0.9 + i * 0.37) % 1, x = cx + Math.sin(i * 12.9) * rx * 1.1, y = by - life * (by - top) * 1.3; px(x, y, i % 2 ? '#fff6c0' : '#ff7a30', 1 - life); }
  }
  ctx.globalAlpha = 1;
  if (rb) ssssOver(ctx, cx, by, w, h, star || 1, t, sc, id);
}

// ===== SSSS 영물: 별마다 하나씩 더해지는 이펙트 =====
// ★1 무지개 기운 · ★2 발밑 무지개 마법진 · ★3 고유 장식(제비 금빛 박꽃잎 · 까치호랑이 까치) · ★4 반짝이는 별가루 · ★5 가끔 내려오는 무지개 빛기둥
const RAINBOW = ['#ff6a8a', '#ffd34a', '#6affb0', '#6ac8ff', '#c88aff'];
function ssssUnder(ctx, cx, by, w, h, star, t, sc) {
  const px = (x, y, c, a, s) => { ctx.globalAlpha = a; ctx.fillStyle = c; const q = (s || 1) * sc; ctx.fillRect(Math.round(x / sc) * sc, Math.round(y / sc) * sc, q, q); };
  if (star >= 5) { const k = (t % 8) / 8; if (k < 0.22) { const a = Math.sin(k / 0.22 * Math.PI), bw = w * 0.9; for (let i = 0; i < 5; i++) { ctx.globalAlpha = a * 0.22; ctx.fillStyle = RAINBOW[i]; ctx.fillRect(Math.round(cx - bw / 2 + i * bw / 5), 0, Math.ceil(bw / 5), by); } ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(cx - sc), 0, 2 * sc, by); } }
  const rx = w * 0.95, ry = rx * 0.38, n = 22;   // 발밑 무지개 마법진 (천천히 돎)
  for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2 + t * 0.8; px(cx + Math.cos(q) * rx, by + Math.sin(q) * ry, RAINBOW[i % 5], 0.85); }
  for (let i = 0; i < 8; i++) { const q = i / 8 * Math.PI * 2 - t * 1.4; px(cx + Math.cos(q) * rx * 0.6, by + Math.sin(q) * ry * 0.6, '#ffffff', 0.6); }
  ctx.globalAlpha = 1;
}
function ssssOver(ctx, cx, by, w, h, star, t, sc, id) {
  const px = (x, y, c, a, s) => { ctx.globalAlpha = a; ctx.fillStyle = c; const q = (s || 1) * sc; ctx.fillRect(Math.round(x / sc) * sc, Math.round(y / sc) * sc, q, q); };
  const cy = by - h * 0.5;
  if (star >= 3) {
    if (id === 'kkachiho') { // 까치 한 마리가 둘레를 날아다님
      const q = t * 1.7, x = cx + Math.cos(q) * w * 0.9, y = cy - h * 0.35 + Math.sin(q * 2) * h * 0.15, f = Math.floor(t * 8) % 2;
      [[0, 0, '#1a1828'], [1, 0, '#1a1828'], [2, 0, '#3a5cc0'], [0, 1, '#ffffff'], [1, 1, '#1a1828'], [2, 1, '#1a1828'], [-1, f ? -1 : 1, '#1a1828'], [3, 1, '#1a1828']].forEach(([dx, dy, c]) => px(x + dx * sc, y + dy * sc, c, 1));
    } else { // 금빛 박꽃잎이 흩날림
      for (let i = 0; i < 7; i++) { const life = (t * 0.35 + i * 0.143) % 1, x = cx + Math.sin(i * 7.3 + t * 1.5) * w * 0.8, y = cy - h * 0.6 + life * h * 1.3; px(x, y, i % 2 ? '#ffd34a' : '#fff6c0', 1 - life * 0.8, 2); }
    }
  }
  if (star >= 4) { // 반짝이는 별가루 (십자 반짝이)
    for (let i = 0; i < 5; i++) { const ph = (t * 1.3 + i * 0.29) % 1, a = Math.sin(ph * Math.PI); if (a < 0.2) continue; const x = cx + Math.cos(i * 2.4) * w * 0.75, y = cy + Math.sin(i * 1.7) * h * 0.55, c = RAINBOW[i % 5];
      px(x, y, '#ffffff', a); px(x - sc, y, c, a * 0.8); px(x + sc, y, c, a * 0.8); px(x, y - sc, c, a * 0.8); px(x, y + sc, c, a * 0.8); }
  }
  ctx.globalAlpha = 1;
}
