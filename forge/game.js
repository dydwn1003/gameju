(() => {
  'use strict';

  // =====================================================================
  // 기본 설정
  // =====================================================================
  const $ = (id) => document.getElementById(id);
  const canvas = $('game');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);
  resize();

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // 픽셀 색 (0 = 빈칸)
  const COLORS = {
    1: { key: 'steel', name: '강철', hex: '#c9cdd8', dark: '#7d8294' },
    2: { key: 'fire', name: '불', hex: '#ff5a4e', dark: '#a8241c' },
    3: { key: 'ice', name: '얼음', hex: '#4fb4ff', dark: '#1f64a8' },
    4: { key: 'bolt', name: '번개', hex: '#ffe14d', dark: '#b8901a' },
  };
  const ELEM_NAME = { steel: '강철', fire: '불', ice: '얼음', bolt: '번개' };
  const ELEM_COLOR_ID = { steel: 1, fire: 2, ice: 3, bolt: 4 };
  // 적 속성 → 약점 무기 속성
  const WEAK = { fire: 'ice', ice: 'fire', bolt: 'steel' };

  const BEST_KEY = 'pixelForgeBest';

  // =====================================================================
  // 도트 스프라이트
  // =====================================================================
  const HUMANOID = [
    '....OOOO....',
    '...OCCCCO...',
    '..OCCCCCCO..',
    '..OHEHHEHO..',
    '..OHHHHHHO..',
    '...OHHHHO...',
    '..OOBBBBOO..',
    '.OOBBBBBBOO.',
    '.OOBGGGBBOO.',
    '..OBBBBBBO..',
    '..OOLLLLOO..',
    '..OLL..LLO..',
    '..OLL..LLO..',
    '..OO....OO..',
  ];
  const SLIME = [
    '...OOOO...',
    '..OWCCCO..',
    '.OCCEECCO.',
    'OCCCCCCCCO',
    'OCCCCCCCCO',
    '.OCCCCCCO.',
    '..OCCCCO..',
    '...OOOO...',
  ];
  const BAT = [
    '..O....O..',
    '.OW....WO.',
    'OWWO..OWWO',
    '.OOBBBBOO.',
    '..OEBBEO..',
    '..OBBBBO..',
    '...OOOO...',
  ];

  const PAL = {
    player: { O: '#0c0c14', C: '#6b3a1f', H: '#f1c27d', B: '#3a6cc9', L: '#20223a', E: '#101018', G: '#ffcf4a' },
    slime: { O: '#0a2410', C: '#4caf50', E: '#123018', W: '#a8e6a0' },
    iceslime: { O: '#08182a', C: '#3f8ce0', E: '#0a1830', W: '#d8f0ff' },
    firebat: { O: '#1a0505', W: '#7a1c14', B: '#d8382c', E: '#ffd23f' },
    skeleton: { O: '#141414', C: '#ffe14d', H: '#e8e8e0', B: '#b8a040', L: '#5a5a52', E: '#ff3b3b', G: '#fff6a0' },
    golem: { O: '#121214', C: '#6d6a66', H: '#9a958c', B: '#7c776f', L: '#4a4743', E: '#4fffd8', G: '#3a3734' },
    flamelord: { O: '#1a0402', C: '#ff7a1a', H: '#ffcf9a', B: '#c22a14', L: '#5a1008', E: '#ffef5a', G: '#ffe14d' },
  };

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = clamp((n >> 16) + amt, 0, 255);
    const g = clamp(((n >> 8) & 255) + amt, 0, 255);
    const b = clamp((n & 255) + amt, 0, 255);
    return `rgb(${r},${g},${b})`;
  }

  const spriteCache = new Map();
  function sprite(name, grid, pal, scale) {
    const key = name + '|' + scale;
    if (spriteCache.has(key)) return spriteCache.get(key);
    const rows = grid.length, cols = grid[0].length;
    const c = document.createElement('canvas');
    c.width = Math.ceil(cols * scale);
    c.height = Math.ceil(rows * scale);
    const g = c.getContext('2d');
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        const ch = grid[r][k];
        let col = pal[ch];
        if (!col) continue;
        if (ch !== 'O' && ch !== 'E') {
          const v = r / rows;
          col = shade(col, v < 0.25 ? 28 : v < 0.5 ? 6 : v < 0.75 ? -14 : -32);
        }
        g.fillStyle = col;
        g.fillRect(Math.round(k * scale), Math.round(r * scale), Math.ceil(scale), Math.ceil(scale));
      }
    }
    // 피격 시 쓰는 흰 실루엣
    const f = document.createElement('canvas');
    f.width = c.width; f.height = c.height;
    const fg = f.getContext('2d');
    fg.drawImage(c, 0, 0);
    fg.globalCompositeOperation = 'source-in';
    fg.fillStyle = '#fff';
    fg.fillRect(0, 0, f.width, f.height);
    const out = { img: c, flash: f };
    spriteCache.set(key, out);
    return out;
  }

  function drawSprite(sp, x, y, facing, flash, alpha) {
    const w = sp.img.width, h = sp.img.height;
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(x, y + h * 0.45, w * 0.32, h * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.translate(x, y);
    if (facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(flash ? sp.flash : sp.img, -w / 2, -h / 2);
    ctx.restore();
  }

  // =====================================================================
  // 무기 분석 — 그림이 곧 능력치
  // =====================================================================
  const N = 8;
  const idx = (r, c) => r * N + c;
  const inside = (r, c) => r >= 0 && r < N && c >= 0 && c < N;

  function analyze(g) {
    const cnt = [0, 0, 0, 0, 0];
    for (const v of g) cnt[v]++;
    const n = 64 - cnt[0];
    if (n === 0) return null;

    // 조각 수 (대각선까지 이어진 덩어리)
    const seen = new Uint8Array(64);
    let comps = 0;
    for (let i = 0; i < 64; i++) {
      if (!g[i] || seen[i]) continue;
      comps++;
      const st = [i]; seen[i] = 1;
      while (st.length) {
        const j = st.pop(), r = (j / N) | 0, c = j % N;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const rr = r + dr, cc = c + dc;
          if (inside(rr, cc) && g[idx(rr, cc)] && !seen[idx(rr, cc)]) { seen[idx(rr, cc)] = 1; st.push(idx(rr, cc)); }
        }
      }
    }

    // 고리: 테두리에서 닿을 수 없는 빈칸
    const out = new Uint8Array(64);
    const st = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if ((r === 0 || c === 0 || r === N - 1 || c === N - 1) && !g[idx(r, c)]) { out[idx(r, c)] = 1; st.push(idx(r, c)); }
    }
    while (st.length) {
      const j = st.pop(), r = (j / N) | 0, c = j % N;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const rr = r + dr, cc = c + dc;
        if (inside(rr, cc) && !g[idx(rr, cc)] && !out[idx(rr, cc)]) { out[idx(rr, cc)] = 1; st.push(idx(rr, cc)); }
      }
    }
    let enclosed = 0;
    for (let i = 0; i < 64; i++) if (!g[i] && !out[i]) enclosed++;

    // 가장 긴 일자 (가로/세로/대각)
    let line = 0;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (!g[idx(r, c)]) continue;
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        if (inside(r - dr, c - dc) && g[idx(r - dr, c - dc)]) continue;
        let len = 0, rr = r, cc = c;
        while (inside(rr, cc) && g[idx(rr, cc)]) { len++; rr += dr; cc += dc; }
        line = Math.max(line, len);
      }
    }

    // 십자: 중심에서 4방향 팔이 2칸 이상, 대각선 이웃은 비어 있음
    let cross = false;
    for (let r = 1; r < N - 1 && !cross; r++) for (let c = 1; c < N - 1 && !cross; c++) {
      if (!g[idx(r, c)]) continue;
      if (g[idx(r - 1, c - 1)] || g[idx(r - 1, c + 1)] || g[idx(r + 1, c - 1)] || g[idx(r + 1, c + 1)]) continue;
      let ok = true;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let a = 0, rr = r + dr, cc = c + dc;
        while (inside(rr, cc) && g[idx(rr, cc)]) { a++; rr += dr; cc += dc; }
        if (a < 2) { ok = false; break; }
      }
      cross = ok;
    }

    // 대칭 (좌우 또는 상하, 모양 기준)
    let symLR = true, symTB = true;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (!!g[idx(r, c)] !== !!g[idx(r, N - 1 - c)]) symLR = false;
      if (!!g[idx(r, c)] !== !!g[idx(N - 1 - r, c)]) symTB = false;
    }
    const sym = n >= 4 && (symLR || symTB);

    // ---- 능력치 계산 ----
    const w = {
      n, cnt, comps, enclosed, line, cross, sym,
      dmg: 3 + n * 0.55,
      cd: 0.24 + n * 0.014,
      range: 320, speed: 430, pierce: 0, shots: 1, dirs: 1, orbit: 0, crit: 0.05,
      knock: 40 + n * 3,
      fire: cnt[2] / n, ice: cnt[3] / n, bolt: cnt[4] / n,
      tags: [],
    };
    // 주 속성 = 가장 많이 쓴 색
    let best = 1;
    for (const k of [2, 3, 4]) if (cnt[k] > cnt[best]) best = k;
    w.elem = COLORS[best].key;

    if (line >= 5) {
      w.pierce = line - 4;
      w.range += 50 * (line - 4);
      w.speed += 90;
      w.tags.push({ cls: 'shape', t: `관통 ${w.pierce} · 일자 ${line}칸` });
    }
    if (cross) {
      w.dirs = 4;
      w.dmg *= 0.75;
      w.tags.push({ cls: 'shape', t: '사방 발사 · 십자' });
    } else if (comps >= 3) {
      w.shots = Math.min(comps, 7);
      w.dmg *= 0.7;
      w.tags.push({ cls: 'shape', t: `산탄 ${w.shots}발 · 조각 ${comps}개` });
    }
    if (enclosed > 0) {
      w.orbit = Math.min(1 + Math.floor(enclosed / 2), 6);
      w.tags.push({ cls: 'shape', t: `수호 고리 ${w.orbit}개 · 빈 속 ${enclosed}칸` });
    }
    if (sym) {
      w.dmg *= 1.25;
      w.crit = 0.2;
      w.tags.push({ cls: 'shape', t: '균형 · 대칭 피해+25% 치명 20%' });
    }
    if (n >= 30) w.tags.push({ cls: '', t: '묵직함 · 넉백 강화' });
    if (n <= 6) w.tags.push({ cls: '', t: '가벼움 · 빠른 연사' });
    if (cnt[2]) w.tags.push({ cls: 'fire', t: `화상 ${Math.round(w.fire * 100)}%` });
    if (cnt[3]) w.tags.push({ cls: 'ice', t: `빙결 감속 ${Math.round(w.ice * 100)}%` });
    if (cnt[4]) w.tags.push({ cls: 'bolt', t: `연쇄 번개 ${Math.round(w.bolt * 100)}%` });

    w.dps = (w.dmg * w.shots * w.dirs) / w.cd;
    w.sprite = weaponSprite(g, n);
    return w;
  }

  // 그린 그림을 그대로 투사체 이미지로 만든다
  function weaponSprite(g, n) {
    let r0 = N, r1 = -1, c0 = N, c1 = -1;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (!g[idx(r, c)]) continue;
      r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c);
    }
    const rows = r1 - r0 + 1, cols = c1 - c0 + 1;
    const target = 12 + Math.sqrt(n) * 2.6;
    const px = Math.max(2, Math.round(target / Math.max(rows, cols)));
    const cv = document.createElement('canvas');
    cv.width = cols * px + 2; cv.height = rows * px + 2;
    const cg = cv.getContext('2d');
    // 외곽선
    cg.fillStyle = '#0b0910';
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      if (g[idx(r, c)]) cg.fillRect((c - c0) * px, (r - r0) * px, px + 2, px + 2);
    }
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const v = g[idx(r, c)];
      if (!v) continue;
      cg.fillStyle = COLORS[v].hex;
      cg.fillRect((c - c0) * px + 1, (r - r0) * px + 1, px, px);
      if (px >= 3) {
        cg.fillStyle = '#ffffff55';
        cg.fillRect((c - c0) * px + 1, (r - r0) * px + 1, px, 1);
      }
    }
    return cv;
  }

  function drawGridTo(cv, g) {
    const cg = cv.getContext('2d');
    cg.imageSmoothingEnabled = false;
    const s = cv.width / N;
    cg.fillStyle = '#191523';
    cg.fillRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < 64; i++) {
      if (!g[i]) continue;
      const r = (i / N) | 0, c = i % N;
      cg.fillStyle = COLORS[g[i]].hex;
      cg.fillRect(c * s, r * s, s, s);
      cg.fillStyle = COLORS[g[i]].dark;
      cg.fillRect(c * s, r * s + s - 2, s, 2);
    }
  }

  // =====================================================================
  // 스테이지 / 적
  // =====================================================================
  const ENEMIES = {
    slime: { sp: () => sprite('slime', SLIME, PAL.slime, 2.6), hp: 10, speed: 46, dmg: 8, r: 12, elem: null, drop: 1 },
    firebat: { sp: () => sprite('firebat', BAT, PAL.firebat, 2.6), hp: 7, speed: 88, dmg: 6, r: 11, elem: 'fire', drop: 2 },
    iceslime: { sp: () => sprite('iceslime', SLIME, PAL.iceslime, 3), hp: 17, speed: 38, dmg: 10, r: 14, elem: 'ice', drop: 3 },
    skeleton: { sp: () => sprite('skeleton', HUMANOID, PAL.skeleton, 2.2), hp: 22, speed: 56, dmg: 12, r: 13, elem: 'bolt', drop: 4 },
    golem: { sp: () => sprite('golem', HUMANOID, PAL.golem, 5), hp: 520, speed: 40, dmg: 20, r: 30, elem: null, drop: 1, boss: true, name: '돌 골렘' },
    flamelord: { sp: () => sprite('flamelord', HUMANOID, PAL.flamelord, 5), hp: 900, speed: 50, dmg: 22, r: 30, elem: 'fire', drop: 2, boss: true, name: '화염 군주' },
  };

  const STAGES = [
    { name: '초원', mix: [['slime', 0.75], ['firebat', 0.25]] },
    { name: '화산 입구', mix: [['firebat', 0.7], ['slime', 0.3]] },
    { name: '골렘의 둥지', boss: 'golem', mix: [['slime', 0.6], ['firebat', 0.4]] },
    { name: '얼음 동굴', mix: [['iceslime', 0.75], ['slime', 0.25]] },
    { name: '번개 폐허', mix: [['skeleton', 0.6], ['iceslime', 0.2], ['firebat', 0.2]] },
    { name: '화염 군주의 성', boss: 'flamelord', mix: [['firebat', 0.65], ['skeleton', 0.35]] },
  ];
  const stageDef = (s) => STAGES[s % STAGES.length];
  const stageScale = (s) => Math.pow(1.3, s);
  const stageLabel = (s) => `${s + 1}. ${stageDef(s).name}`;

  function pickEnemy(s) {
    const mix = stageDef(s).mix;
    let r = Math.random();
    for (const [k, p] of mix) { if ((r -= p) <= 0) return k; }
    return mix[0][0];
  }

  // 이번 스테이지의 대표 속성 (힌트용)
  function stageElem(s) {
    const d = stageDef(s);
    if (d.boss) return ENEMIES[d.boss].elem;
    const tally = {};
    for (const [k, p] of d.mix) { const e = ENEMIES[k].elem || 'none'; tally[e] = (tally[e] || 0) + p; }
    let best = 'none', bp = 0;
    for (const e in tally) if (tally[e] > bp) { bp = tally[e]; best = e; }
    return best === 'none' ? null : best;
  }

  // =====================================================================
  // 상태
  // =====================================================================
  const START_GRID = (() => {
    const g = new Array(64).fill(0);
    // 기본 검: 대각선 칼날 + 손잡이
    for (const [r, c] of [[0, 7], [1, 6], [2, 5], [3, 4], [4, 3], [5, 2], [4, 1], [6, 3], [6, 1], [7, 0]]) g[idx(r, c)] = 1;
    return g;
  })();

  const S = {
    mode: 'title', // title | forge | battle | over
    inv: { 1: 0, 2: 0, 3: 0, 4: 0 },
    grid: START_GRID.slice(),
    stage: 0,
    weapon: null,
    hp: 100, maxHp: 100,
    kills: 0, collected: 0,
  };

  let B = null; // 전투 상태

  function used(color) { let k = 0; for (const v of S.grid) if (v === color) k++; return k; }
  function avail(color) { return S.inv[color] - used(color); }

  // =====================================================================
  // 대장간 UI
  // =====================================================================
  const gridEl = $('grid');
  const cells = [];
  for (let i = 0; i < 64; i++) {
    const d = document.createElement('div');
    d.className = 'cell';
    gridEl.appendChild(d);
    cells.push(d);
  }

  let selColor = 1;
  let eraser = false;
  let strokeMode = null; // 'paint' | 'erase'

  function cellFromEvent(e) {
    const rect = gridEl.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) / rect.width) * N);
    const r = Math.floor(((e.clientY - rect.top) / rect.height) * N);
    return inside(r, c) ? idx(r, c) : -1;
  }

  function applyCell(i) {
    if (i < 0) return;
    if (strokeMode === 'erase') {
      if (S.grid[i]) { S.grid[i] = 0; }
    } else {
      if (S.grid[i] === selColor) return;
      if (avail(selColor) <= 0) { toast(`${COLORS[selColor].name} 픽셀이 부족해요`); strokeMode = 'none'; return; }
      S.grid[i] = selColor;
    }
    renderForge();
  }

  gridEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const i = cellFromEvent(e);
    if (i < 0) return;
    gridEl.setPointerCapture(e.pointerId);
    strokeMode = eraser || S.grid[i] === selColor ? 'erase' : 'paint';
    applyCell(i);
  });
  gridEl.addEventListener('pointermove', (e) => {
    if (!strokeMode || strokeMode === 'none') return;
    applyCell(cellFromEvent(e));
  });
  const endStroke = () => { strokeMode = null; };
  gridEl.addEventListener('pointerup', endStroke);
  gridEl.addEventListener('pointercancel', endStroke);

  const paletteEl = $('palette');
  const palBtns = {};
  for (const k of [1, 2, 3, 4]) {
    const b = document.createElement('button');
    b.className = 'btn pal';
    b.innerHTML = `<span class="sw" style="background:${COLORS[k].hex}"></span><span>${COLORS[k].name}</span><span class="cnt"></span>`;
    b.addEventListener('click', () => { selColor = k; eraser = false; renderForge(); });
    paletteEl.appendChild(b);
    palBtns[k] = b;
  }

  $('btn-erase').addEventListener('click', () => { eraser = !eraser; renderForge(); });
  $('btn-clear').addEventListener('click', () => { S.grid.fill(0); renderForge(); });
  // 코드 창 (브라우저 팝업 대신 게임 안 창)
  let modalOk = null;
  function openModal(title, text, okLabel, onOk) {
    $('modal-title').textContent = title;
    const ta = $('modal-text');
    ta.value = text;
    ta.readOnly = !onOk;
    $('modal-ok').textContent = okLabel;
    modalOk = onOk;
    $('modal').classList.remove('hidden');
    if (onOk) ta.focus(); else ta.select();
  }
  const closeModal = () => { $('modal').classList.add('hidden'); modalOk = null; };
  $('modal-cancel').addEventListener('click', closeModal);
  $('modal-ok').addEventListener('click', () => {
    const fn = modalOk;
    if (fn) { if (fn($('modal-text').value) !== false) closeModal(); return; }
    // 복사 모드
    const code = $('modal-text').value;
    const fallback = () => { $('modal-text').select(); toast('길게 눌러 직접 복사해 주세요'); };
    try {
      navigator.clipboard.writeText(code).then(() => { toast('무기 코드를 복사했어요'); closeModal(); }, fallback);
    } catch (e) { fallback(); }
  });

  $('btn-share').addEventListener('click', () => {
    openModal('내 무기 코드 — 친구에게 보내 보세요', encodeGrid(S.grid), '복사', null);
  });
  $('btn-load').addEventListener('click', () => {
    openModal('친구의 무기 코드를 붙여넣으세요', '', '불러오기', (code) => {
      const g = decodeGrid(code.trim());
      if (!g) { toast('올바른 코드가 아니에요'); return false; }
      const need = [0, 0, 0, 0, 0];
      for (const v of g) need[v]++;
      const lack = [];
      for (const k of [1, 2, 3, 4]) if (need[k] > S.inv[k]) lack.push(`${COLORS[k].name} ${need[k] - S.inv[k]}`);
      if (lack.length) { toast(`픽셀 부족: ${lack.join(', ')}개`); return false; }
      S.grid = g;
      renderForge();
      toast('무기를 불러왔어요');
      return true;
    });
  });
  $('btn-go').addEventListener('click', () => {
    if (!S.weapon) { toast('픽셀을 하나 이상 찍어야 해요'); return; }
    startBattle();
  });

  function encodeGrid(g) { return 'PX-' + g.join(''); }
  function decodeGrid(s) {
    const m = /^PX-([0-4]{64})$/.exec(s);
    return m ? m[1].split('').map(Number) : null;
  }

  function renderForge() {
    for (let i = 0; i < 64; i++) cells[i].className = 'cell' + (S.grid[i] ? ' c' + S.grid[i] : '');
    for (const k of [1, 2, 3, 4]) {
      const b = palBtns[k];
      const a = avail(k);
      b.querySelector('.cnt').textContent = `${a}/${S.inv[k]}`;
      b.classList.toggle('sel', !eraser && selColor === k);
      b.classList.toggle('empty', a <= 0);
    }
    $('btn-erase').classList.toggle('sel', eraser);

    S.weapon = analyze(S.grid);
    const w = S.weapon;
    const st = $('stats');
    if (!w) {
      st.innerHTML = '<div class="dim">빈 칸을 눌러 픽셀을 찍어 보세요</div>';
    } else {
      const elemTxt = ELEM_NAME[w.elem];
      st.innerHTML = `
        <div class="row"><span>주 속성</span><b>${elemTxt}</b></div>
        <div class="row"><span>공격력</span><b>${w.dmg.toFixed(1)}${w.shots > 1 ? ' ×' + w.shots : ''}${w.dirs > 1 ? ' ×4방향' : ''}</b></div>
        <div class="row"><span>공격 간격</span><b>${w.cd.toFixed(2)}초</b></div>
        <div class="row"><span>초당 피해</span><b>${w.dps.toFixed(0)}</b></div>
        <div class="tags">${w.tags.map((t) => `<span class="tag ${t.cls}">${t.t}</span>`).join('') || '<span class="dim small">모양을 바꾸면 특성이 생겨요 (일자·십자·고리·대칭·조각)</span>'}</div>`;
    }

    $('next-stage').textContent = stageLabel(S.stage);
    const d = stageDef(S.stage);
    const e = stageElem(S.stage);
    let hint = d.boss ? `보스: ${ENEMIES[d.boss].name}` : '';
    if (e) hint += `${hint ? ' · ' : ''}<span class="resist">${ELEM_NAME[e]} 저항</span> · <span class="weak">${ELEM_NAME[WEAK[e]]}에 약함</span>`;
    else if (!d.boss) hint = '특별한 약점 없음';
    $('next-hint').innerHTML = hint;
    $('forge-hp').textContent = `${Math.ceil(S.hp)}/${S.maxHp}`;
  }

  // =====================================================================
  // 화면 전환
  // =====================================================================
  const screens = ['title', 'forge', 'over'];
  function show(name) {
    for (const s of screens) $(s).classList.toggle('hidden', s !== name);
    const battle = name === 'battle';
    $('hud').classList.toggle('hidden', !battle);
    if (!battle) { $('joy').classList.add('hidden'); $('banner').classList.add('hidden'); }
  }

  let toastTimer = 0;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), 1600);
  }

  function banner(msg, ms) {
    const b = $('banner');
    b.textContent = msg;
    b.classList.remove('hidden');
    b.style.animation = 'none';
    void b.offsetWidth;
    b.style.animation = '';
    if (ms) setTimeout(() => b.classList.add('hidden'), ms);
  }

  function newRun() {
    S.inv = { 1: 14, 2: 0, 3: 0, 4: 0 };
    S.grid = START_GRID.slice();
    S.stage = 0;
    // 테스트용: index.html?stage=3 처럼 열면 해당 스테이지부터 (픽셀 넉넉히 지급)
    const dbg = Number(new URLSearchParams(location.search).get('stage'));
    if (dbg > 1) { S.stage = dbg - 1; S.inv = { 1: 30, 2: 12, 3: 12, 4: 12 }; }
    S.hp = S.maxHp = 100;
    S.kills = 0;
    S.collected = 0;
    selColor = 1; eraser = false;
    S.mode = 'forge';
    show('forge');
    renderForge();
  }

  $('btn-start').addEventListener('click', newRun);
  $('btn-retry').addEventListener('click', newRun);

  // =====================================================================
  // 전투
  // =====================================================================
  const WORLD = 1500;

  function startBattle() {
    S.mode = 'battle';
    const d = stageDef(S.stage);
    B = {
      t: 0,
      dur: d.boss ? Infinity : 40 + Math.min(S.stage, 8) * 2,
      spawnT: 0.5,
      px: WORLD / 2, py: WORLD / 2, face: 1, aim: 0,
      iframe: 0,
      fireT: 0,
      enemies: [], bullets: [], ebullets: [], drops: [], parts: [], texts: [], bolts: [],
      orbitA: 0,
      loot: { 1: 0, 2: 0, 3: 0, 4: 0 },
      shake: 0,
      boss: null,
      ending: 0,
      over: false,
    };
    if (d.boss) {
      B.boss = spawnEnemy(d.boss, WORLD / 2, WORLD / 2 - 320);
    }
    show('battle');
    banner(stageLabel(S.stage), 1300);
    updateHud();
  }

  function spawnEnemy(type, x, y) {
    const def = ENEMIES[type];
    const sc = stageScale(S.stage);
    if (x == null) {
      const a = Math.random() * Math.PI * 2;
      const dist = Math.max(W, H) * 0.6 + 40;
      x = clamp(B.px + Math.cos(a) * dist, 20, WORLD - 20);
      y = clamp(B.py + Math.sin(a) * dist, 20, WORLD - 20);
    }
    const e = {
      type, def, x, y,
      hp: def.hp * sc, maxHp: def.hp * sc,
      dmg: def.dmg * Math.pow(1.12, S.stage),
      speed: def.speed * (1 + Math.min(S.stage, 10) * 0.03),
      r: def.r, elem: def.elem,
      burn: 0, burnDps: 0, slow: 0, flash: 0, kx: 0, ky: 0,
      hitCd: new Map(), shootT: 2.5,
    };
    B.enemies.push(e);
    return e;
  }

  // --- 입력 ---
  const keys = new Set();
  window.addEventListener('keydown', (e) => keys.add(e.key.toLowerCase()));
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  const JR = 50;
  canvas.addEventListener('pointerdown', (e) => {
    if (S.mode !== 'battle' || joy.id !== null) return;
    joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.dx = joy.dy = 0;
    const j = $('joy');
    j.style.left = joy.ox + 'px'; j.style.top = joy.oy + 'px';
    j.classList.remove('hidden');
    $('joy-stick').style.transform = '';
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joy.id) return;
    let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy;
    const d = Math.hypot(dx, dy);
    if (d > JR) { dx *= JR / d; dy *= JR / d; }
    joy.dx = dx / JR; joy.dy = dy / JR;
    $('joy-stick').style.transform = `translate(${dx}px,${dy}px)`;
  });
  const joyEnd = (e) => {
    if (e.pointerId !== joy.id) return;
    joy.id = null; joy.dx = joy.dy = 0;
    $('joy').classList.add('hidden');
  };
  canvas.addEventListener('pointerup', joyEnd);
  canvas.addEventListener('pointercancel', joyEnd);

  function moveVec() {
    let x = joy.dx, y = joy.dy;
    if (keys.has('arrowleft') || keys.has('a')) x -= 1;
    if (keys.has('arrowright') || keys.has('d')) x += 1;
    if (keys.has('arrowup') || keys.has('w')) y -= 1;
    if (keys.has('arrowdown') || keys.has('s')) y += 1;
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    return [x, y];
  }

  // --- 이펙트 ---
  function burst(x, y, color, n, spd) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = rand(30, spd || 160);
      B.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.25, 0.6), t: 0, color, size: rand(2, 4) });
    }
  }
  function floatText(x, y, txt, color, big) {
    B.texts.push({ x: x + rand(-6, 6), y, txt, color, big, t: 0 });
  }

  function elemMult(e, elem) {
    if (!e.elem) return 1;
    if (e.elem === elem) return 0.5;
    if (WEAK[e.elem] === elem) return 1.6;
    return 1;
  }

  function hurtEnemy(e, base, opts) {
    const w = S.weapon;
    const m = elemMult(e, w.elem);
    const crit = Math.random() < w.crit;
    const dmg = base * m * (crit ? 2 : 1);
    e.hp -= dmg;
    e.flash = 0.08;
    const col = m > 1 ? '#7dff9a' : m < 1 ? '#a49cb8' : crit ? '#ffcf4a' : '#fff';
    floatText(e.x, e.y - e.r - 6, Math.round(dmg) + (crit ? '!' : ''), col, crit || m > 1);

    if (opts && opts.knock && !e.def.boss) {
      const a = Math.atan2(e.y - opts.fy, e.x - opts.fx);
      e.kx += Math.cos(a) * w.knock; e.ky += Math.sin(a) * w.knock;
    }
    if (!(opts && opts.noProc)) {
      if (w.fire && e.elem !== 'fire' && Math.random() < w.fire) { e.burn = 2.5; e.burnDps = w.dmg * 0.35; }
      if (w.ice && e.elem !== 'ice' && Math.random() < w.ice) { e.slow = 1.6; }
      if (w.bolt && Math.random() < w.bolt) chain(e, base);
    }
    if (e.hp <= 0) killEnemy(e);
  }

  function chain(from, base) {
    let x = from.x, y = from.y;
    const hit = new Set([from]);
    for (let k = 0; k < 2; k++) {
      let best = null, bd = 130 * 130;
      for (const e of B.enemies) {
        if (hit.has(e) || e.hp <= 0) continue;
        const d = (e.x - x) ** 2 + (e.y - y) ** 2;
        if (d < bd) { bd = d; best = e; }
      }
      if (!best) break;
      hit.add(best);
      B.bolts.push({ x1: x, y1: y, x2: best.x, y2: best.y, t: 0 });
      x = best.x; y = best.y;
      hurtEnemy(best, base * 0.6, { noProc: true });
    }
  }

  function killEnemy(e) {
    if (e.dead) return;
    e.dead = true;
    S.kills++;
    burst(e.x, e.y, COLORS[e.def.drop].hex, e.def.boss ? 60 : 10, e.def.boss ? 320 : 160);
    if (e.def.boss) {
      // 보스는 여러 색을 잔뜩 떨어뜨린다
      for (let i = 0; i < 14; i++) {
        const c = i < 6 ? e.def.drop : 1 + ((Math.random() * 4) | 0);
        B.drops.push({ x: e.x + rand(-40, 40), y: e.y + rand(-40, 40), c, t: 0 });
      }
      B.shake = 0.5;
      B.ending = 2.2;
      banner('보스 처치!', 1800);
    } else if (Math.random() < 0.38) {
      B.drops.push({ x: e.x, y: e.y, c: e.def.drop, t: 0 });
    }
  }

  function fire() {
    const w = S.weapon;
    // 가장 가까운 적 조준
    let target = null, bd = w.range * w.range;
    for (const e of B.enemies) {
      const d = (e.x - B.px) ** 2 + (e.y - B.py) ** 2;
      if (d < bd) { bd = d; target = e; }
    }
    if (!target) return false;
    const base = Math.atan2(target.y - B.py, target.x - B.px);
    B.aim = base;
    for (let d = 0; d < w.dirs; d++) {
      for (let s = 0; s < w.shots; s++) {
        const a = base + d * Math.PI / 2 + (s - (w.shots - 1) / 2) * 0.16;
        B.bullets.push({
          x: B.px, y: B.py, vx: Math.cos(a) * w.speed, vy: Math.sin(a) * w.speed, a,
          life: w.range / w.speed, pierce: w.pierce, hit: new Set(),
        });
      }
    }
    return true;
  }

  function update(dt) {
    const w = S.weapon;
    B.t += dt;

    // 종료 연출
    if (B.ending > 0) {
      B.ending -= dt;
      // 남은 픽셀은 자동으로 빨아들인다
      for (const d of B.drops) { d.x += (B.px - d.x) * Math.min(1, dt * 6); d.y += (B.py - d.y) * Math.min(1, dt * 6); }
      if (B.ending <= 0) { finishStage(); return; }
    }

    // 플레이어 이동
    const [mx, my] = moveVec();
    const spd = 155;
    B.px = clamp(B.px + mx * spd * dt, 14, WORLD - 14);
    B.py = clamp(B.py + my * spd * dt, 14, WORLD - 14);
    if (mx) B.face = mx > 0 ? 1 : -1;
    B.iframe = Math.max(0, B.iframe - dt);

    // 시간 종료
    if (B.ending <= 0 && B.t >= B.dur) {
      B.ending = 1.6;
      for (const e of B.enemies) { burst(e.x, e.y, '#fff', 4); }
      B.enemies.length = 0;
      banner('스테이지 클리어!', 1500);
    }

    // 스폰
    if (B.ending <= 0) {
      B.spawnT -= dt;
      const d = stageDef(S.stage);
      const interval = Math.max(0.28, (1.0 - S.stage * 0.06) * (d.boss ? 1.6 : 1));
      if (B.spawnT <= 0 && B.enemies.length < 80) {
        B.spawnT = interval;
        const k = 1 + Math.floor(B.t / 15);
        for (let i = 0; i < k; i++) spawnEnemy(pickEnemy(S.stage));
      }
    }

    // 공격
    B.fireT -= dt;
    if (B.fireT <= 0 && B.ending <= 0) {
      if (fire()) B.fireT = w.cd; else B.fireT = 0.05;
    }

    // 수호 고리
    B.orbitA += dt * 3.2;
    if (w.orbit) {
      for (let k = 0; k < w.orbit; k++) {
        const a = B.orbitA + (k / w.orbit) * Math.PI * 2;
        const ox = B.px + Math.cos(a) * 48, oy = B.py + Math.sin(a) * 48;
        for (const e of B.enemies) {
          if (e.dead) continue;
          if ((e.x - ox) ** 2 + (e.y - oy) ** 2 > (e.r + 9) ** 2) continue;
          const last = e.hitCd.get('orb') || 0;
          if (B.t - last < 0.45) continue;
          e.hitCd.set('orb', B.t);
          hurtEnemy(e, w.dmg * 0.6, { knock: true, fx: B.px, fy: B.py, noProc: true });
        }
      }
    }

    // 총알
    for (const b of B.bullets) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      for (const e of B.enemies) {
        if (e.dead || b.hit.has(e)) continue;
        const rr = e.r + 8;
        if ((e.x - b.x) ** 2 + (e.y - b.y) ** 2 > rr * rr) continue;
        b.hit.add(e);
        hurtEnemy(e, w.dmg, { knock: true, fx: b.x - b.vx, fy: b.y - b.vy });
        if (b.pierce-- <= 0) { b.life = 0; break; }
      }
    }
    B.bullets = B.bullets.filter((b) => b.life > 0);

    // 적
    for (const e of B.enemies) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt);
      if (e.burn > 0) {
        e.burn -= dt;
        e.hp -= e.burnDps * dt;
        if (Math.random() < dt * 8) B.parts.push({ x: e.x + rand(-6, 6), y: e.y, vx: 0, vy: -40, life: 0.4, t: 0, color: '#ff8a3a', size: 3 });
        if (e.hp <= 0) { killEnemy(e); continue; }
      }
      e.slow = Math.max(0, e.slow - dt);
      const sp = e.speed * (e.slow > 0 ? 0.45 : 1);
      const a = Math.atan2(B.py - e.y, B.px - e.x);
      e.x += (Math.cos(a) * sp + e.kx) * dt;
      e.y += (Math.sin(a) * sp + e.ky) * dt;
      e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt);
      e.face = Math.cos(a) >= 0 ? 1 : -1;

      // 보스 탄막
      if (e.def.boss) {
        e.shootT -= dt;
        if (e.shootT <= 0) {
          const fl = e.type === 'flamelord';
          e.shootT = fl ? 1.9 : 2.6;
          const n = fl ? 14 : 10;
          const off = Math.random() * Math.PI;
          for (let i = 0; i < n; i++) {
            const ang = off + (i / n) * Math.PI * 2;
            B.ebullets.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 140, vy: Math.sin(ang) * 140, life: 5, dmg: e.dmg * 0.6, c: fl ? '#ff7a1a' : '#9a958c' });
          }
        }
      }

      // 플레이어 접촉
      if (B.iframe <= 0 && (e.x - B.px) ** 2 + (e.y - B.py) ** 2 < (e.r + 11) ** 2) hurtPlayer(e.dmg);
    }
    B.enemies = B.enemies.filter((e) => !e.dead);

    for (const b of B.ebullets) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (B.iframe <= 0 && (b.x - B.px) ** 2 + (b.y - B.py) ** 2 < 14 * 14) { hurtPlayer(b.dmg); b.life = 0; }
    }
    B.ebullets = B.ebullets.filter((b) => b.life > 0);

    // 픽셀 줍기
    for (const d of B.drops) {
      d.t += dt;
      const dx = B.px - d.x, dy = B.py - d.y, dist = Math.hypot(dx, dy);
      if (dist < 90) { d.x += (dx / dist) * 320 * dt; d.y += (dy / dist) * 320 * dt; }
      if (dist < 14) {
        d.got = true;
        B.loot[d.c]++;
        S.inv[d.c]++;
        S.collected++;
        updateHud();
      }
    }
    B.drops = B.drops.filter((d) => !d.got);

    for (const p of B.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; }
    B.parts = B.parts.filter((p) => p.t < p.life);
    for (const t of B.texts) t.t += dt;
    B.texts = B.texts.filter((t) => t.t < 0.7);
    for (const l of B.bolts) l.t += dt;
    B.bolts = B.bolts.filter((l) => l.t < 0.15);
    B.shake = Math.max(0, B.shake - dt);

    updateHud();
  }

  function hurtPlayer(dmg) {
    if (B.ending > 0 || S.mode !== 'battle') return;
    S.hp -= dmg;
    B.iframe = 0.7;
    B.shake = 0.25;
    burst(B.px, B.py, '#ff5a6e', 10);
    if (S.hp <= 0) { S.hp = 0; gameOver(); }
  }

  function finishStage() {
    // 남은 픽셀 회수
    for (const d of B.drops) { B.loot[d.c]++; S.inv[d.c]++; S.collected++; }
    const gained = [1, 2, 3, 4].filter((k) => B.loot[k]).map((k) => `${COLORS[k].name}+${B.loot[k]}`).join(' ');
    S.hp = Math.min(S.maxHp, S.hp + S.maxHp * 0.3);
    S.stage++;
    S.mode = 'forge';
    B = null;
    show('forge');
    renderForge();
    toast(gained ? `획득: ${gained}` : '이번엔 픽셀을 못 주웠어요');
  }

  function gameOver() {
    S.mode = 'over';
    let best = S.stage + 1;
    try { best = Math.max(best, Number(localStorage.getItem(BEST_KEY) || 0)); localStorage.setItem(BEST_KEY, String(best)); } catch (e) { /* 저장 불가 환경 */ }
    $('over-stats').innerHTML = `
      도달 스테이지 <b>${stageLabel(S.stage)}</b><br/>
      처치 <b>${S.kills}</b> · 모은 픽셀 <b>${S.collected}</b><br/>
      최고 기록 <b>${best}스테이지</b>`;
    drawGridTo($('over-weapon'), S.grid);
    $('over-code').textContent = encodeGrid(S.grid);
    show('over');
  }

  function updateHud() {
    if (!B) return;
    $('hp-fill').style.width = (S.hp / S.maxHp) * 100 + '%';
    $('hp-text').textContent = `${Math.ceil(S.hp)} / ${S.maxHp}`;
    $('hud-stage').textContent = stageLabel(S.stage);
    if (B.dur === Infinity) $('hud-timer').textContent = B.boss && !B.boss.dead ? `보스 ${Math.ceil(Math.max(0, B.boss.hp))}` : '처치!';
    else {
      const left = Math.max(0, Math.ceil(B.dur - B.t));
      $('hud-timer').textContent = `${(left / 60) | 0}:${String(left % 60).padStart(2, '0')}`;
    }
    $('hud-loot').innerHTML = [1, 2, 3, 4].map((k) =>
      `<span><i style="background:${COLORS[k].hex}"></i>${S.inv[k]}${B.loot[k] ? `<small style="color:#7dff9a">+${B.loot[k]}</small>` : ''}</span>`).join('');
  }

  // =====================================================================
  // 그리기
  // =====================================================================
  function drawGround(cx, cy) {
    ctx.fillStyle = '#1c2a1e';
    ctx.fillRect(0, 0, W, H);
    const T = 32;
    const x0 = Math.floor(cx / T) * T, y0 = Math.floor(cy / T) * T;
    for (let y = y0; y < cy + H + T; y += T) {
      for (let x = x0; x < cx + W + T; x += T) {
        if (x < 0 || y < 0 || x >= WORLD || y >= WORLD) { ctx.fillStyle = '#0d0b12'; ctx.fillRect(x - cx, y - cy, T, T); continue; }
        const h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
        ctx.fillStyle = (x / T + y / T) % 2 ? '#213224' : '#1e2e21';
        ctx.fillRect(x - cx, y - cy, T, T);
        if (h % 7 === 0) { ctx.fillStyle = '#2d4630'; ctx.fillRect(x - cx + (h % 20), y - cy + ((h >> 5) % 20), 4, 2); }
        if (h % 23 === 0) { ctx.fillStyle = '#4a6a3a'; ctx.fillRect(x - cx + 10, y - cy + 12, 2, 4); ctx.fillRect(x - cx + 13, y - cy + 10, 2, 6); }
      }
    }
  }

  function render() {
    if (!B) return;
    const w = S.weapon;
    let cx = B.px - W / 2, cy = B.py - H / 2;
    if (B.shake > 0) { cx += rand(-5, 5); cy += rand(-5, 5); }
    ctx.imageSmoothingEnabled = false;
    drawGround(cx, cy);

    // 픽셀 드롭
    for (const d of B.drops) {
      const bob = Math.sin(d.t * 6) * 2;
      ctx.fillStyle = '#0008';
      ctx.fillRect(d.x - cx - 4, d.y - cy + 4, 8, 3);
      ctx.fillStyle = '#0b0910';
      ctx.fillRect(d.x - cx - 5, d.y - cy - 5 + bob, 10, 10);
      ctx.fillStyle = COLORS[d.c].hex;
      ctx.fillRect(d.x - cx - 4, d.y - cy - 4 + bob, 8, 8);
      ctx.fillStyle = '#fff8';
      ctx.fillRect(d.x - cx - 4, d.y - cy - 4 + bob, 3, 2);
    }

    // 적
    const sorted = B.enemies.slice().sort((a, b) => a.y - b.y);
    for (const e of sorted) {
      const sp = e.def.sp();
      let ex = e.x - cx, ey = e.y - cy;
      if (e.type === 'firebat') ey += Math.sin(B.t * 12 + e.x) * 3;
      else if (e.type.includes('slime')) ey += Math.abs(Math.sin(B.t * 5 + e.x)) * -3;
      drawSprite(sp, ex, ey, e.face, e.flash > 0);
      if (e.slow > 0) { ctx.fillStyle = '#4fb4ff55'; ctx.fillRect(ex - e.r, ey - e.r, e.r * 2, e.r * 2); }
      if (e.hp < e.maxHp && !e.def.boss) {
        ctx.fillStyle = '#000a'; ctx.fillRect(ex - 12, ey - e.r - 8, 24, 3);
        ctx.fillStyle = '#ff5a6e'; ctx.fillRect(ex - 12, ey - e.r - 8, 24 * Math.max(0, e.hp / e.maxHp), 3);
      }
    }

    // 플레이어 + 들고 있는 무기
    const psp = sprite('player', HUMANOID, PAL.player, 2.2);
    const blink = B.iframe > 0 && Math.floor(B.t * 20) % 2;
    if (!blink) drawSprite(psp, B.px - cx, B.py - cy, B.face, false);
    if (w && w.sprite) {
      ctx.save();
      ctx.translate(B.px - cx + Math.cos(B.aim) * 18, B.py - cy + Math.sin(B.aim) * 18);
      ctx.rotate(B.aim + Math.PI / 4);
      const s = 0.6;
      ctx.drawImage(w.sprite, -w.sprite.width * s / 2, -w.sprite.height * s / 2, w.sprite.width * s, w.sprite.height * s);
      ctx.restore();
    }

    // 수호 고리
    if (w.orbit) {
      for (let k = 0; k < w.orbit; k++) {
        const a = B.orbitA + (k / w.orbit) * Math.PI * 2;
        const ox = B.px - cx + Math.cos(a) * 48, oy = B.py - cy + Math.sin(a) * 48;
        ctx.fillStyle = '#0b0910'; ctx.fillRect(ox - 6, oy - 6, 12, 12);
        ctx.fillStyle = COLORS[ELEM_COLOR_ID[w.elem]].hex; ctx.fillRect(ox - 5, oy - 5, 10, 10);
        ctx.fillStyle = '#fff9'; ctx.fillRect(ox - 5, oy - 5, 4, 2);
      }
    }

    // 내 그림이 날아간다
    for (const b of B.bullets) {
      ctx.save();
      ctx.translate(b.x - cx, b.y - cy);
      ctx.rotate(b.a + Math.PI / 4);
      ctx.drawImage(w.sprite, -w.sprite.width / 2, -w.sprite.height / 2);
      ctx.restore();
    }

    for (const b of B.ebullets) {
      ctx.fillStyle = '#0b0910'; ctx.fillRect(b.x - cx - 6, b.y - cy - 6, 12, 12);
      ctx.fillStyle = b.c; ctx.fillRect(b.x - cx - 5, b.y - cy - 5, 10, 10);
    }

    // 연쇄 번개
    ctx.strokeStyle = '#ffe14d';
    ctx.lineWidth = 3;
    for (const l of B.bolts) {
      ctx.beginPath();
      ctx.moveTo(l.x1 - cx, l.y1 - cy);
      const mx = (l.x1 + l.x2) / 2 + rand(-12, 12), my = (l.y1 + l.y2) / 2 + rand(-12, 12);
      ctx.lineTo(mx - cx, my - cy);
      ctx.lineTo(l.x2 - cx, l.y2 - cy);
      ctx.stroke();
    }

    for (const p of B.parts) {
      ctx.globalAlpha = 1 - p.t / p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - cx - p.size / 2, p.y - cy - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    for (const t of B.texts) {
      ctx.globalAlpha = 1 - t.t / 0.7;
      ctx.font = `${t.big ? 16 : 12}px Galmuri11, sans-serif`;
      const y = t.y - cy - t.t * 40;
      ctx.fillStyle = '#000';
      ctx.fillText(t.txt, t.x - cx + 1, y + 1);
      ctx.fillStyle = t.color;
      ctx.fillText(t.txt, t.x - cx, y);
    }
    ctx.globalAlpha = 1;

    // 보스 체력바
    if (B.boss && !B.boss.dead) {
      const bw = Math.min(W - 40, 360), bx = (W - bw) / 2, by = H - 46;
      ctx.fillStyle = '#000b'; ctx.fillRect(bx - 2, by - 2, bw + 4, 14);
      ctx.fillStyle = '#c22a44'; ctx.fillRect(bx, by, bw * Math.max(0, B.boss.hp / B.boss.maxHp), 10);
      ctx.font = '12px Galmuri11, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(B.boss.def.name, W / 2, by - 6);
    }
  }

  // =====================================================================
  // 루프
  // =====================================================================
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (S.mode === 'battle' && B) {
      update(dt);
      render();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // 타이틀 그림
  drawGridTo($('title-art'), START_GRID);
  let best = null;
  try { best = localStorage.getItem(BEST_KEY); } catch (e) { /* 저장 불가 환경 */ }
  if (best) $('best').textContent = `최고 기록: ${best}스테이지`;
  show('title');
})();
