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
    if (S && S.mode === 'forge') drawForgeGrid();
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = clamp((n >> 16) + amt, 0, 255);
    const g = clamp(((n >> 8) & 255) + amt, 0, 255);
    const b = clamp((n & 255) + amt, 0, 255);
    return `rgb(${r},${g},${b})`;
  }

  // 픽셀 색: 속성마다 밝은 톤 / 어두운 톤
  const PIX = {
    1: '#dfe4ee', 2: '#8a93a6', // 강철
    3: '#ff6a3d', 4: '#b8261b', // 불
    5: '#62ccff', 6: '#2b6fd6', // 얼음
    7: '#ffe45c', 8: '#d98d16', // 번개
  };
  const ELEM_OF = (v) => (v + 1) >> 1; // 1..4
  const ELEMS = {
    1: { key: 'steel', name: '강철', hex: '#dfe4ee' },
    2: { key: 'fire', name: '불', hex: '#ff6a3d' },
    3: { key: 'ice', name: '얼음', hex: '#62ccff' },
    4: { key: 'bolt', name: '번개', hex: '#ffe45c' },
  };
  const ELEM_NAME = { steel: '강철', fire: '불', ice: '얼음', bolt: '번개' };
  const ELEM_ID = { steel: 1, fire: 2, ice: 3, bolt: 4 };
  const WEAK = { fire: 'ice', ice: 'fire', bolt: 'steel' };
  const BEST_KEY = 'pixelForgeBest';
  const OUTLINE = '#120c18';

  // =====================================================================
  // 도트 굽기: 외곽선 + 자동 입체 음영
  // =====================================================================
  // colorAt(r,c) → hex 또는 null
  // 색 램프: 밝을수록 노란빛, 어두울수록 푸른 보랏빛으로 색상을 틀어 준다 (도트 장인식 음영)
  const rampCache = new Map();
  function hexRgb(hex) {
    if (hex[0] !== '#') { const m = hex.match(/\d+/g).map(Number); return m; }
    const n = parseInt(hex.slice(1, 7), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  function mixHex(a, b, t) {
    const x = hexRgb(a), y = hexRgb(b);
    return `rgb(${Math.round(x[0] + (y[0] - x[0]) * t)},${Math.round(x[1] + (y[1] - x[1]) * t)},${Math.round(x[2] + (y[2] - x[2]) * t)})`;
  }
  function ramp(hex, k) {
    const key = hex + k;
    let v = rampCache.get(key);
    if (v) return v;
    let [r, g, b] = hexRgb(hex).map((x) => x / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, sat = 0, l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    const target = k > 0 ? 50 : 250;
    let dh = ((target - h + 540) % 360) - 180;
    const amt = sat < 0.08 ? 0 : Math.min(0.22, Math.abs(k) * 0.09);
    h = (h + dh * amt + 360) % 360;
    l = clamp(l + k * (k > 0 ? 0.075 : 0.095), 0.03, 0.97);
    sat = clamp(sat + (k > 0 ? -0.03 * k : 0.06 * -k), 0, 1);
    const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat, p = 2 * l - q;
    const hue = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    const hh = h / 360;
    v = `rgb(${Math.round(hue(hh + 1 / 3) * 255)},${Math.round(hue(hh) * 255)},${Math.round(hue(hh - 1 / 3) * 255)})`;
    rampCache.set(key, v);
    return v;
  }

  // 도트 굽기: 색이 스며든 외곽선 + 위왼쪽 빛 + 아래 그림자 + 반사광
  function bake(w, h, colorAt, opts) {
    opts = opts || {};
    const cv = document.createElement('canvas');
    cv.width = w + 2; cv.height = h + 2;
    const g = cv.getContext('2d');
    const at = (r, c) => (r < 0 || c < 0 || r >= h || c >= w ? null : colorAt(r, c));
    if (!opts.noOutline) {
      for (let r = -1; r <= h; r++) for (let c = -1; c <= w; c++) {
        if (at(r, c)) continue;
        const n = at(r + 1, c) || at(r - 1, c) || at(r, c - 1) || at(r, c + 1);
        if (!n) continue;
        // 아래쪽 외곽선은 더 어둡게
        g.fillStyle = mixHex(n, at(r - 1, c) ? '#0c0714' : '#1a1028', 0.72);
        g.fillRect(c + 1, r + 1, 1, 1);
      }
    }
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      const col = at(r, c);
      if (!col) continue;
      const up = !at(r - 1, c), dn = !at(r + 1, c), lf = !at(r, c - 1), rt = !at(r, c + 1);
      let L = (0.5 - r / h) * 0.9;
      if (up) L += 1.2; else if (!at(r - 2, c)) L += 0.45;
      if (lf) L += 0.5;
      if (dn) L -= 1.1; else if (!at(r + 2, c)) L -= 0.35;
      if (rt) L -= 0.5;
      if (up && lf) L += 0.4;
      // 아래 가장자리 바로 위 한 줄은 바닥 반사광
      if (!dn && !at(r + 2, c) && at(r + 1, c) && r > h * 0.55) L += 0.25;
      L = Math.round(clamp(L, -2, 2) * 2) / 2;
      g.fillStyle = L === 0 ? col : ramp(col, L);
      g.fillRect(c + 1, r + 1, 1, 1);
    }
    return cv;
  }

  // 정수 배율로 미리 키운 캔버스 (선명한 도트)
  function upscale(src, s) {
    const cv = document.createElement('canvas');
    cv.width = src.width * s; cv.height = src.height * s;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(src, 0, 0, cv.width, cv.height);
    return cv;
  }
  function whiteOf(src) {
    const cv = document.createElement('canvas');
    cv.width = src.width; cv.height = src.height;
    const g = cv.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#fff';
    g.fillRect(0, 0, cv.width, cv.height);
    return cv;
  }

  // 반쪽만 그리고 좌우 대칭으로 펼친다
  const mirror = (half) => half.map((row) => row + row.split('').reverse().join(''));

  function makeSprite(rows, pal, scale, overrides) {
    rows = rows.slice();
    if (overrides) for (const [r, c, ch] of overrides) rows[r] = rows[r].slice(0, c) + ch + rows[r].slice(c + 1);
    const h = rows.length, w = Math.max(...rows.map((r) => r.length));
    const base = bake(w, h, (r, c) => pal[rows[r][c]] || null);
    const img = upscale(base, scale);
    return { img, flash: whiteOf(img) };
  }

  // ---------------------------------------------------------------------
  // 캐릭터 도트 (고해상도)
  // ---------------------------------------------------------------------
  // 대장장이 견습생 (오른쪽을 본다, 큰 머리 치비 비율)
  const SPR_PLAYER = [
    '......hhhhh.....',
    '....hhHHHhhhh...',
    '...hHHhhhhhhhh..',
    '..hhhhhhhhhhhhh.',
    '..rrrrrrrrrrrrr.',
    'RRrhhhkkhhhkkhh.',
    '.R.hkkkkkkkkkkh.',
    '...hkkkwekkwekh.',
    '...hkkkeekkeekh.',
    '...hkkcckkkkcck.',
    '....kkkkkmmkkk..',
    '.....KkkkkkkK...',
    '....ttTaaaaTtt..',
    '...tTtaaAaaattt.',
    '..ggtaaaaaaatgg.',
    '..gg.bbBbbbb.gg.',
    '.....aaaaaaa....',
    '.....ppaaapp....',
    '.....pp...pp....',
    '....sSs..sSs....',
    '....sss..sss....',
  ];
  const SPR_SLIME = mirror([
    '......ggg',
    '....ggggg',
    '...gggggg',
    '..ggggggg',
    '.gggggggg',
    '.ggwegggg',
    'gggeegggg',
    'gggeeggcg',
    'ggggggggm',
    'Ggggggggg',
    '.GGgggggg',
    '..GGGGGGG',
  ]);
  const SPR_ICESLIME = mirror(['.....c...', '....cC.c.', '....cc.cc']).concat(SPR_SLIME);
  const SPR_BAT = mirror([
    'w.......',
    'ww......',
    'www...b.',
    'wwww..bb',
    '.wwwwbbb',
    '.wwwbbbb',
    '..wwbEbb',
    '...wbbbb',
    '....bfbb',
    '......bb',
  ]);
  const SPR_SKEL = mirror([
    '......ww',
    '....wwww',
    '...wwwww',
    '...wxEww',
    '...wwwww',
    '....wxwx',
    '.....www',
    '......ww',
    '..wwwwww',
    '.w.wxwxw',
    '.w..wwww',
    '.w.wxwxw',
    '.E..wwww',
    '.....www',
    '....ww..',
    '....w...',
    '....w...',
    '...ww...',
  ]);
  const SPR_GOLEM = mirror([
    '........ssss',
    '......sSSsss',
    '.....sSsssss',
    '.....ssGGsss',
    '.....sssssss',
    '......sxxsss',
    '...sss.sssss',
    '..sSSSssssss',
    '.sSssssssmss',
    '.ssssssssscs',
    'sssss.ssssss',
    'ssss..sscsss',
    'ssss..ssssss',
    'sSss..ssmsss',
    'ssss..ssssss',
    '.ss...ssssss',
    '......ssss..',
    '.....sssss..',
    '.....sSsss..',
    '....ssssss..',
  ]);
  const SPR_FLAME = mirror([
    '........f...',
    '.......fF.f.',
    '.......fFfFf',
    '........cccc',
    '........rrrr',
    '........rEEr',
    '........rrrr',
    '.........rxx',
    '...DDD..dddd',
    '..DddDdddddd',
    '..ddddddddoo',
    '.rrd.ddddddo',
    '.rr..ddddddd',
    '.....ddddddd',
    '....dddddddd',
    '...ddddddddd',
    '..dddddddddd',
    '..fff.fff.ff',
  ]);

  const PAL = {
    player: { h: '#7a4026', H: '#b8683a', r: '#ff4a46', R: '#c8302e', k: '#ffd2a6', K: '#eaa87e', w: '#ffffff', e: '#2a1e44', c: '#ff9a92', m: '#b0483a', t: '#3f86ff', T: '#8cc4ff', a: '#94603a', A: '#c8884c', B: '#ffd24a', b: '#4a2e1c', g: '#6a4428', p: '#3c3a6a', s: '#5a3a26', S: '#8a5a3a' },
    slime: { g: '#62e07a', G: '#2fa055', e: '#14301c', w: '#ffffff', c: '#ff9ab0', m: '#1f5a2a', W: '#f2fff0' },
    iceslime: { g: '#74c8ff', G: '#3a78d8', e: '#0a1d3a', w: '#ffffff', m: '#173f7a', W: '#f0faff', c: '#bfeaff', C: '#ffffff' },
    firebat: { w: '#8c2219', b: '#e0402e', E: '#ffe45c', f: '#ffffff' },
    skeleton: { w: '#efe8cf', x: '#3a3428', E: '#ffe45c' },
    golem: { s: '#7f7a72', S: '#aaa49a', G: '#4fffd8', x: '#2a2826', m: '#68973f', c: '#4a4743' },
    goldslime: { g: '#ffd84a', G: '#d8901a', e: '#4a2a00', w: '#ffffff', c: '#ff9a6a', m: '#7a4a00', W: '#fffbe0', y: '#ffe45c' },
    flamelord: { f: '#ff9a1a', F: '#ffe45c', c: '#ffcf4a', r: '#d8382c', E: '#fff3a0', x: '#3a0804', d: '#43181a', D: '#7a3024', o: '#ffb02e' },
  };
  const HI = [[2, 5, 'W'], [2, 6, 'W'], [3, 4, 'W'], [1, 6, 'W']];

  const SPR = {};
  function sprites() {
    if (SPR.player) return SPR;
    SPR.player = makeSprite(SPR_PLAYER, PAL.player, 2);
    SPR.slime = makeSprite(SPR_SLIME, PAL.slime, 2, HI);
    SPR.iceslime = makeSprite(SPR_ICESLIME, PAL.iceslime, 2, HI.map(([r, c, ch]) => [r + 3, c, ch]));
    SPR.firebat = makeSprite(SPR_BAT, PAL.firebat, 2);
    SPR.skeleton = makeSprite(SPR_SKEL, PAL.skeleton, 2);
    SPR.golem = makeSprite(SPR_GOLEM, PAL.golem, 3);
    SPR.flamelord = makeSprite(SPR_FLAME, PAL.flamelord, 3);
    SPR.goldslime = makeSprite(mirror(['.....y..y', '.....yyyy']).concat(SPR_SLIME), PAL.goldslime, 2, HI.map(([r, c, ch]) => [r + 2, c, ch]));
    return SPR;
  }

  // ---------------------------------------------------------------------
  // 스테이지 배경 테마
  // ---------------------------------------------------------------------
  const DECO_SPEC = {
    tuft: [['g...g', 'g.g.g', '.ggg.'], { g: '#5fae4a' }],
    flower: [['.y.', 'yWy', '.y.', '.g.'], { y: '#ffd84a', W: '#ffffff', g: '#5fae4a' }],
    pinkflower: [['.p.', 'pWp', '.p.', '.g.'], { p: '#ff8ac8', W: '#ffffff', g: '#5fae4a' }],
    rock: [['.sss.', 'sSsss', 'sssss', '.sss.'], { s: '#7c776f', S: '#aaa49a' }],
    darkrock: [['..ss..', '.sSss.', 'ssssss', 'ssssss'], { s: '#3a302e', S: '#5a4a44' }],
    lava: [['.ooo.', 'oOOOo', 'ooooo'], { o: '#ff6a1a', O: '#ffe45c' }],
    crystal: [['..c..', '.cCc.', '.cCc.', 'ccCcc', 'ccccc'], { c: '#5cc8ff', C: '#e6f8ff' }],
    snow: [['.www.', 'wwwww'], { w: '#f2fbff' }],
    pillar: [['sSss', 'sSss', 'sSss', 'sSss', 'ssss', 'xxxx'], { s: '#8a8494', S: '#b4aec0', x: '#4a4652' }],
    rubble: [['.s..', 'sSs.', 'ssss'], { s: '#8a8494', S: '#b4aec0' }],
    mushroom: [['.rrr.', 'rWrWr', '..s..', '..s..'], { r: '#d8382c', W: '#ffffff', s: '#f0e0c0' }],
    bones: [['w...w', 'wwwww', 'w...w'], { w: '#e8e0c8' }],
    brazier: [['.f.', 'fFf', 'ooo', '.o.', 'ooo'], { f: '#ff9a1a', F: '#ffe45c', o: '#5a4a44' }],
  };
  const GEMS = {};
  function gem(e) {
    if (!GEMS[e]) {
      const rows = ['...a...', '..aWa..', '.aWaaa.', 'aWaaaab', 'aaaaabb', '.aaabb.', '..abb..', '...b...'];
      const col = ELEMS[e].hex;
      const pal = { a: col, W: '#ffffff', b: ramp(col, -1.5) };
      GEMS[e] = upscale(bake(7, 8, (r, c) => pal[rows[r][c]] || null), 2);
    }
    return GEMS[e];
  }
  const DECO = {};
  function deco(name) {
    if (!DECO[name]) {
      const [rows, pal] = DECO_SPEC[name];
      DECO[name] = upscale(bake(Math.max(...rows.map((r) => r.length)), rows.length, (r, c) => pal[rows[r][c]] || null), 2);
    }
    return DECO[name];
  }

  const THEMES = {
    grass: { tones: ['#5cae54', '#62b45a', '#57a650', '#66b95d'], blade: '#3f8a3c', bladeHi: '#8ad874', deco: ['tuft', 'tuft', 'flower', 'pinkflower', 'rock'], tint: null, void: '#1f3a1c' },
    volcano: { tones: ['#4e3532', '#583b37', '#45302d', '#634540'], deco: ['darkrock', 'darkrock', 'lava'], tint: 'rgba(255,90,30,0.06)', void: '#1a0c0a', cracks: '#ff7a2a' },
    cave: { tones: ['#6e5d4a', '#786652', '#635342', '#84715a'], deco: ['rock', 'rock', 'mushroom', 'bones'], tint: 'rgba(20,10,40,0.08)', void: '#16110c' },
    ice: { tones: ['#bfe2f4', '#cbe9f8', '#b0d9ef', '#dcf1fb'], deco: ['crystal', 'snow', 'snow', 'crystal'], tint: null, void: '#122234', cracks: '#8cc0e0' },
    ruins: { tones: ['#7c768a', '#857f94', '#726c80', '#908aa0'], deco: ['pillar', 'rubble', 'rubble', 'tuft'], tint: 'rgba(40,30,80,0.06)', void: '#18151f', tiles: '#5c5668' },
    castle: { tones: ['#5c3636', '#663c3c', '#532f2f', '#714644'], deco: ['brazier', 'bones', 'darkrock'], tint: 'rgba(255,60,20,0.06)', void: '#140808', tiles: '#3e1e1e' },
  };
  const tileCache = {};
  function themeTile(key) {
    if (tileCache[key]) return tileCache[key];
    const th = THEMES[key];
    const T = 96;
    const cv = document.createElement('canvas');
    cv.width = cv.height = T;
    const g = cv.getContext('2d');
    const R = rng(key.length * 977 + 13);
    g.fillStyle = th.tones[0];
    g.fillRect(0, 0, T, T);
    // 밝고 어두운 얼룩 (가장자리는 체크 무늬로 번지게)
    for (let k = 0; k < 5; k++) {
      const bx = R() * T, by = R() * T, rad = 7 + R() * 9, col = th.tones[k % 2 ? 3 : 2];
      g.fillStyle = col;
      for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) {
        if (Math.hypot(x, y * 1.4) < rad) g.fillRect(((bx + x) % T + T) % T | 0, ((by + y) % T + T) % T | 0, 1, 1);
      }
    }
    // 잔잔한 도트 노이즈
    for (let i = 0; i < 360; i++) {
      g.fillStyle = th.tones[1 + ((R() * 3) | 0)];
      const x = (R() * T) | 0, y = (R() * T) | 0;
      g.fillRect(x, y, R() < 0.3 ? 2 : 1, 1);
    }
    if (th.tiles) {
      g.fillStyle = th.tiles;
      for (let i = 0; i < T; i += 16) { g.fillRect(0, i, T, 1); }
      for (let r = 0; r < 4; r++) for (let x = (r % 2) * 8; x < T; x += 16) g.fillRect(x, r * 16, 1, 16);
    }
    if (th.blade) {
      // 풀잎 (V자 세 가닥)
      for (let i = 0; i < 34; i++) {
        const x = (R() * (T - 4)) | 0, y = (R() * (T - 4)) | 0;
        g.fillStyle = th.blade;
        g.fillRect(x, y + 1, 1, 2); g.fillRect(x + 1, y, 1, 3); g.fillRect(x + 2, y + 1, 1, 2);
        g.fillStyle = th.bladeHi; g.fillRect(x + 1, y, 1, 1);
      }
    }
    if (th.cracks) {
      g.fillStyle = th.cracks;
      for (let k = 0; k < 3; k++) {
        let x = (R() * T) | 0, y = (R() * T) | 0;
        for (let s = 0; s < 10; s++) {
          g.fillRect(x % T, y % T, 1, 1);
          x += R() < 0.5 ? 1 : 0; y += R() < 0.6 ? 1 : 0;
        }
      }
    }
    const big = upscale(cv, 2);
    tileCache[key] = big;
    return big;
  }

  // =====================================================================
  // 무기 분석 — 그림이 곧 능력치 (32×32)
  // =====================================================================
  const N = 32;
  const NN = N * N;
  const idx = (r, c) => r * N + c;
  const inside = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const D8 = D4.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]);

  // 도감에 실리는 특성 (secret = 숨겨진 특성)
  const TRAITS = [
    { id: 'pierce', name: '관통', desc: '가늘고 길게 그리면 적을 꿰뚫는다' },
    { id: 'multi', name: '발사구', desc: '뾰족한 선 끝(1칸 굵기) 하나마다 탄이 하나씩 나간다' },
    { id: 'orbit', name: '수호 구슬', desc: '막힌 구멍 하나마다 구슬이 몸 주위를 돈다' },
    { id: 'split', name: '분열탄', desc: '떨어진 조각이 있으면 맞는 순간 탄이 쪼개진다' },
    { id: 'sym', name: '균형', desc: '좌우나 상하 대칭이면 치명타가 잘 터진다' },
    { id: 'blunt', name: '뭉툭함', desc: '꽉 채운 덩어리는 사거리가 짧고 느리다 (약점)' },
    { id: 'needle', name: '바늘', secret: true, hint: '아주아주 작게…', desc: '10칸 이하: 엄청난 연사와 탄속' },
    { id: 'star', name: '별', secret: true, hint: '끝이 많고 반듯한 모양…', desc: '끝 5개 이상 + 대칭: 탄이 적을 쫓아간다' },
    { id: 'eye', name: '눈', secret: true, hint: '구멍 안에 무언가를…', desc: '구멍 속에 떠 있는 조각: 맞은 자리에서 폭발' },
    { id: 'prism', name: '프리즘', secret: true, hint: '네 가지 색을 고르게…', desc: '네 속성이 각각 12% 이상: 저항을 무시' },
    { id: 'pure', name: '순수', secret: true, hint: '딱 한 가지 색만으로…', desc: '한 색만 60칸 이상: 피해 +30%' },
    { id: 'stardust', name: '별가루', secret: true, hint: '점을 흩뿌리듯…', desc: '외톨이 점 12개 이상: 치명타 +25%' },
  ];
  // 무기 형태: 그림을 보고 무엇인지 알아본다
  const FORMS = {
    sword: { name: '칼', act: '근접 베기', how: '긴 칼날 + 짧은 가로막이(코등이)', desc: '앞쪽을 크게 휘둘러 여럿을 벤다' },
    spear: { name: '창', act: '던져서 관통', how: '긴 막대 끝에 뾰족한 촉, 또는 아주 긴 막대', desc: '멀리 던져 줄줄이 꿰뚫는다' },
    gun: { name: '총', act: '빠른 연사', how: '굵기 2칸 이상 가로 총열 + 뒤쪽 아래 손잡이', desc: '작은 총알을 빠르게 쏜다' },
    bow: { name: '활', act: '화살 사격', how: '곧은 시위 + 둥글게 휜 활대 (D 모양)', desc: '화살이 멀리 날아가 꿰뚫는다' },
    staff: { name: '지팡이', act: '유도 마법', how: '막대 끝에 고리(구멍)', desc: '적을 쫓아가 터지는 마법 구슬' },
    hammer: { name: '망치', act: '내려찍기', how: '막대 끝에 크고 무거운 머리', desc: '내려찍어 주변을 한꺼번에 강타' },
    shield: { name: '방패', act: '밀쳐내기', how: '꽉 찬 둥근 덩어리', desc: '주변을 밀쳐내고 받는 피해를 줄인다' },
    charm: { name: '부적', act: '던지기', how: '그 밖의 모든 모양', desc: '그림 그대로 날아가며 모양 특성을 모두 받는다' },
  };
  for (const [k, f] of Object.entries(FORMS)) if (k !== 'charm') TRAITS.unshift({ id: 'form_' + k, name: `${f.name} · ${f.act}`, form: true, desc: `${f.how} → ${f.desc}` });
  const TRAIT = Object.fromEntries(TRAITS.map((t) => [t.id, t]));


  // 무기 하나에 찍을 수 있는 최대 칸 (스테이지마다 늘어난다)
  const weightCap = (stage) => Math.min(320, 100 + stage * 20);

  // 그림 → 무기 형태 판별
  function classifyForm(g, N, info) {
    const { n, holes, elong, density } = info;
    const idx = (r, c) => r * N + c;
    const cells = [];
    for (let i = 0; i < N * N; i++) if (g[i]) cells.push([(i / N) | 0, i % N]);
    let r0 = N, r1 = -1, c0 = N, c1 = -1;
    for (const [r, c] of cells) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); }
    const H = r1 - r0 + 1, W = c1 - c0 + 1;
    // 잘라낸 격자의 8방향 변형 (변형 좌표 → 원래 좌표)
    const maps = [
      [H, W, (r, c) => [r, c]], [H, W, (r, c) => [r, W - 1 - c]], [H, W, (r, c) => [H - 1 - r, c]], [H, W, (r, c) => [H - 1 - r, W - 1 - c]],
      [W, H, (r, c) => [c, r]], [W, H, (r, c) => [H - 1 - c, r]], [W, H, (r, c) => [c, W - 1 - r]], [W, H, (r, c) => [H - 1 - c, W - 1 - r]],
    ];
    const variants = maps.map(([h, w, f]) => {
      const m = Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, c) => { const [or, oc] = f(r, c); return !!g[idx(or + r0, oc + c0)]; }));
      const [a0, b0] = f(0, 0), [a1, b1] = f(0, 1);
      m.fwd = Math.atan2(a1 - a0, b1 - b0); // 변형에서 오른쪽(+c)이 원래 그림에서 가리키는 방향
      return m;
    });
    // 총: 위쪽 가로 총열 + 뒤쪽 아래로 손잡이 (Γ 모양)
    const isGun = (m) => {
      const h = m.length, w = m[0].length;
      if (w < 7 || h < 4 || w < h * 1.15) return false;
      const fill = m.map((row) => row.filter(Boolean).length);
      let a = -1;
      for (let r = 0; r < Math.ceil(h * 0.4); r++) if (fill[r] >= w * 0.55) { a = r; break; }
      if (a < 0) return false;
      let b = a;
      while (b + 1 < h && fill[b + 1] >= w * 0.55) b++;
      if (b - a + 1 < 2 || b - a + 1 > Math.max(2, Math.ceil(h * 0.45))) return false;
      let above = 0, below = 0, gc = 0, rowsBelow = 0, front = 0;
      for (let r = 0; r < a; r++) above += fill[r];
      for (let r = b + 1; r < h; r++) {
        let any = false;
        for (let c = 0; c < w; c++) if (m[r][c]) { below++; gc += c; any = true; if (c > w * 0.6) front++; }
        if (any) rowsBelow++;
      }
      if (rowsBelow < Math.max(2, h * 0.3) || below < 3) return false;
      return above <= n * 0.12 && front <= below * 0.12 && gc / below <= w * 0.42;
    };
    // 활: 한쪽은 곧은 시위, 반대쪽은 둥글게 휜 활대 (D 모양)
    const isBow = (m) => {
      const h = m.length, w = m[0].length;
      if (h < 8 || w < 3 || h < w * 1.2 || density > 0.5) return false;
      let str = 0;
      for (let r = 0; r < h; r++) if (m[r][0] || (w > 4 && m[r][1])) str++;
      if (str < h * 0.6) return false;
      const right = m.map((row) => { for (let c = w - 1; c >= 0; c--) if (row[c]) return c; return -1; });
      let mid = -1;
      for (let r = Math.floor(h * 0.3); r <= Math.ceil(h * 0.7) && r < h; r++) mid = Math.max(mid, right[r]);
      const ends = Math.max(right[0], right[h - 1]);
      let asym = 0, fat = 0;
      for (let r = 0; r < h; r++) { asym += Math.abs(right[r] - right[h - 1 - r]); if (m[r].filter(Boolean).length > 4) fat++; }
      return mid >= w * 0.6 && ends <= w * 0.5 && mid >= 3 && asym / h <= 1.2 && fat <= h * 0.2;
    };
    const DEF = -Math.PI / 4;
    const gv = variants.find(isGun);
    if (gv) return { form: 'gun', sub: elong >= 3.5 ? 'rifle' : 'pistol', fwd: gv.fwd };
    const bv = variants.find(isBow);
    if (bv) return { form: 'bow', fwd: bv.fwd };
    if (elong < 1.8 && density >= 0.5 && n >= 25) return { form: 'shield', fwd: DEF };
    if (elong < 1.35) return { form: 'charm', fwd: DEF };

    // 주축을 따라 두께 측정
    let mr = 0, mc = 0;
    for (const [r, c] of cells) { mr += r; mc += c; }
    mr /= n; mc /= n;
    let vrr = 0, vcc = 0, vrc = 0;
    for (const [r, c] of cells) { vrr += (r - mr) ** 2; vcc += (c - mc) ** 2; vrc += (r - mr) * (c - mc); }
    const tr = vrr + vcc, det = vrr * vcc - vrc * vrc, lam = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det));
    let ar = vrc, ac = lam - vrr;
    if (Math.abs(ar) + Math.abs(ac) < 1e-6) { if (vrr >= vcc) { ar = 1; ac = 0; } else { ar = 0; ac = 1; } }
    const al = Math.hypot(ar, ac); ar /= al; ac /= al;
    const bs = 1 / Math.max(Math.abs(ar), Math.abs(ac)); // 대각선이면 칸 간격이 넓다
    const pts = cells.map(([r, c]) => ({ t: ((r - mr) * ar + (c - mc) * ac) / bs, u: (-(r - mr) * ac + (c - mc) * ar) / bs }));
    const tmin = Math.min(...pts.map((p) => p.t));
    const L = Math.round(Math.max(...pts.map((p) => p.t)) - tmin) + 1;
    const lo = new Array(L).fill(Infinity), hi = new Array(L).fill(-Infinity), cnt = new Array(L).fill(0), usum = new Array(L).fill(0);
    for (const p of pts) {
      const b = Math.min(L - 1, Math.round(p.t - tmin));
      lo[b] = Math.min(lo[b], p.u); hi[b] = Math.max(hi[b], p.u); cnt[b]++; usum[b] += p.u;
    }
    const wd = lo.map((v, b) => (cnt[b] ? hi[b] - v + 1 : 0));
    const axA = Math.atan2(ar, ac); // +t 방향
    // 무게가 덜 실린 쪽(가는 끝)을 앞쪽으로
    let half = 0; for (const p of pts) half += p.t > 0 ? 1 : -1;
    const thinFwd = half > 0 ? axA + Math.PI : axA;
    const sorted = wd.filter((v) => v > 0).sort((a, b) => a - b);
    const wm = sorted[Math.floor(sorted.length / 2)];
    const thr = Math.max(wm * 1.7, wm + 2.2);
    // 두꺼운 구간 찾기
    const runs = [];
    for (let b = 0; b < L; b++) {
      if (wd[b] < thr) continue;
      let e = b;
      while (e + 1 < L && (wd[e + 1] >= thr || (e + 2 < L && wd[e + 2] >= thr && wd[e + 1] >= wm * 1.5))) e++;
      runs.push({ s: b, e, mx: Math.max(...wd.slice(b, e + 1)) });
      b = e;
    }
    if (!runs.length && elong < 2.3) return { form: 'charm', fwd: DEF };
    if (!runs.length) {
      if (elong >= 5) return { form: 'spear', sub: 'javelin', fwd: thinFwd, len: L };
      return { form: 'sword', sub: 'dagger', fwd: thinFwd, len: L };
    }
    const run = runs.reduce((a, b) => (b.e - b.s > a.e - a.s || (b.e - b.s === a.e - a.s && b.mx > a.mx) ? b : a));
    const before = run.s, after = L - 1 - run.e; // 양쪽 남은 길이
    const nearSide = before <= after ? 'start' : 'end';
    const headFwd = nearSide === 'start' ? axA + Math.PI : axA; // 머리 쪽
    const tailFwd = nearSide === 'start' ? axA : axA + Math.PI; // 머리 반대쪽
    const outer = Math.min(before, after), inner = Math.max(before, after);
    const ext = run.e - run.s + 1;
    const outerW = nearSide === 'start' ? wd.slice(0, run.s) : wd.slice(run.e + 1).reverse(); // 끝 → 안쪽 순서
    // 끝에 붙은 머리: 망치 / 도끼 / 지팡이
    if (outer <= 1 && ext <= L * 0.5 && inner >= L * 0.35) {
      if (holes >= 1) return { form: 'staff', fwd: headFwd, len: L };
      // 머리 바로 옆 손잡이 중심선을 기준으로 머리가 한쪽으로 쏠렸으면 도끼
      const hb = before <= after ? [run.e + 1, run.e + 2, run.e + 3] : [run.s - 1, run.s - 2, run.s - 3];
      let hu = 0, hc = 0;
      for (const b of hb) if (b >= 0 && b < L && cnt[b]) { hu += usum[b]; hc += cnt[b]; }
      hu = hc ? hu / hc : 0;
      let sideA = 0, sideB = 0;
      for (let b = run.s; b <= run.e; b++) if (cnt[b]) { sideA = Math.max(sideA, hi[b] - hu); sideB = Math.max(sideB, hu - lo[b]); }
      const off = Math.min(sideA, sideB) / Math.max(1, Math.max(sideA, sideB)) < 0.45 ? 1 : 0;
      return { form: 'hammer', sub: off ? 'axe' : 'hammer', fwd: headFwd, len: L };
    }
    // 바깥쪽이 점점 넓어지는 삼각형 촉: 창
    const tapered = outerW.length >= 2 && outerW.every((v, i) => i === 0 || v >= outerW[i - 1] - 0.6) && outerW[outerW.length - 1] >= wm * 1.3;
    if (tapered && outer <= L * 0.4 && inner >= L * 0.45) return { form: 'spear', sub: 'spear', fwd: headFwd, len: L };
    // 짧고 넓은 가로막이 + 긴 칼날: 칼
    if (outer >= 1 && outer / L >= 0.05 && outer / L <= 0.45 && ext <= Math.max(4, L * 0.25) && inner >= L * 0.45) return { form: 'sword', sub: L * Math.max(1, wm) >= 36 ? 'great' : 'sword', fwd: tailFwd, len: L };
    if (holes >= 1 && outer <= L * 0.25) return { form: 'staff', fwd: headFwd, len: L };
    if (elong >= 5) return { form: 'spear', sub: 'javelin', fwd: thinFwd, len: L };
    return { form: 'charm', fwd: DEF };
  }

  function analyze(g) {
    const el = [0, 0, 0, 0, 0];
    const vals = new Set();
    let n = 0, sr = 0, sc = 0;
    let r0 = N, r1 = -1, c0 = N, c1 = -1;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      n++; el[ELEM_OF(g[i])]++; vals.add(g[i]);
      const r = (i / N) | 0, c = i % N;
      sr += r; sc += c;
      r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c);
    }
    if (n === 0) return null;
    const filled = (r, c) => inside(r, c) && !!g[idx(r, c)];

    // 바깥과 이어진 빈칸 표시
    const out = new Uint8Array(NN);
    const st = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if ((r === 0 || c === 0 || r === N - 1 || c === N - 1) && !g[idx(r, c)]) { out[idx(r, c)] = 1; st.push(idx(r, c)); }
    }
    while (st.length) {
      const j = st.pop(), r = (j / N) | 0, c = j % N;
      for (const [dr, dc] of D4) {
        const rr = r + dr, cc = c + dc;
        if (inside(rr, cc) && !g[idx(rr, cc)] && !out[idx(rr, cc)]) { out[idx(rr, cc)] = 1; st.push(idx(rr, cc)); }
      }
    }
    // 구멍 개수 (막힌 빈칸 덩어리, 2칸 이상)
    const hseen = new Uint8Array(NN);
    let holes = 0;
    for (let i = 0; i < NN; i++) {
      if (g[i] || out[i] || hseen[i]) continue;
      let size = 0;
      const q = [i]; hseen[i] = 1;
      while (q.length) {
        const j = q.pop(), r = (j / N) | 0, c = j % N;
        size++;
        for (const [dr, dc] of D4) {
          const rr = r + dr, cc = c + dc, k = idx(rr, cc);
          if (inside(rr, cc) && !g[k] && !out[k] && !hseen[k]) { hseen[k] = 1; q.push(k); }
        }
      }
      if (size >= 2) holes++;
    }

    // 조각, 외톨이 점, 구멍 속 섬(눈)
    const seen = new Uint8Array(NN);
    let comps = 0, lonely = 0, island = false;
    for (let i = 0; i < NN; i++) {
      if (!g[i] || seen[i]) continue;
      let size = 0, touchesOut = false;
      const q = [i]; seen[i] = 1;
      while (q.length) {
        const j = q.pop(), r = (j / N) | 0, c = j % N;
        size++;
        if (r === 0 || c === 0 || r === N - 1 || c === N - 1) touchesOut = true;
        for (const [dr, dc] of D8) {
          const rr = r + dr, cc = c + dc;
          if (!inside(rr, cc)) continue;
          const k = idx(rr, cc);
          if (g[k]) { if (!seen[k]) { seen[k] = 1; q.push(k); } }
          else if (out[k]) touchesOut = true;
        }
      }
      if (size >= 3) comps++;
      if (size === 1) lonely++;
      if (!touchesOut) island = true;
    }

    // 뾰족한 끝: 이웃이 딱 하나인 칸
    let tips = 0;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      if (!g[idx(r, c)]) continue;
      let k = 0;
      for (const [dr, dc] of D8) if (filled(r + dr, c + dc)) k++;
      if (k === 1) tips++;
    }

    // 길쭉함 (주축 길이 / 두께)
    const mr = sr / n, mc = sc / n;
    let vrr = 0, vcc = 0, vrc = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const dr = ((i / N) | 0) - mr, dc = (i % N) - mc;
      vrr += dr * dr; vcc += dc * dc; vrc += dr * dc;
    }
    vrr /= n; vcc /= n; vrc /= n;
    const tr = vrr + vcc, det = vrr * vcc - vrc * vrc;
    const disc = Math.sqrt(Math.max(0, tr * tr / 4 - det));
    const len = Math.sqrt(12 * (tr / 2 + disc)) + 1;
    const wid = Math.sqrt(12 * Math.max(0, tr / 2 - disc)) + 1;
    const elong = len / wid;

    const bh = r1 - r0 + 1, bw = c1 - c0 + 1;
    const density = n / (bh * bw);

    // 대칭
    let mLR = 0, mTB = 0;
    const cmid = c0 + c1, rmid = r0 + r1;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const f = !!g[idx(r, c)];
      if (f !== !!g[idx(r, cmid - c)]) mLR++;
      if (f !== !!g[idx(rmid - r, c)]) mTB++;
    }
    const sym = n >= 16 && Math.min(mLR, mTB) <= Math.max(1, Math.floor(n * 0.04));

    const w = {
      n, el, comps, holes, tips, elong, density, sym, lonely, island,
      dmg: 4 + n * 0.2,
      cd: 0.32 + n * 0.0055,
      range: 300, speed: 420, pierce: 0, shots: 1, fan: 0, orbit: 0, split: 0, crit: 0.05,
      knock: 40 + n * 0.6, homing: false, explode: false, prism: false,
      fire: el[2] / n, ice: el[3] / n, bolt: el[4] / n,
      traits: [], tags: [],
    };
    let best = 1;
    for (const k of [2, 3, 4]) if (el[k] > el[best]) best = k;
    w.elem = ELEMS[best].key;
    const add = (id, cls, t) => { w.traits.push(id); w.tags.push({ cls, t }); };

    // 그림이 무엇인지 알아보고 공격 방식을 정한다
    const F = n <= 10 ? { form: 'charm', fwd: -Math.PI / 4 } : classifyForm(g, N, { n, holes, elong, density });
    w.form = F.form; w.sub = F.sub || ''; w.fwd = F.fwd; w.arc = 0; w.aoe = 0;
    const flen = F.len || len;
    const proj = ['charm', 'spear', 'bow', 'staff', 'gun'].includes(w.form);
    if (w.form !== 'charm') {
      w.traits.push('form_' + w.form);
      w.tags.push({ cls: 'form', t: `${FORMS[w.form].name} · ${FORMS[w.form].act}` });
    }
    if (w.form === 'sword') {
      w.dmg *= 1.6; w.cd *= 0.95; w.knock *= 1.3;
      w.range = clamp(40 + flen * 3.4, 64, 150); w.arc = w.sub === 'great' ? 2.6 : 2.1;
    } else if (w.form === 'hammer') {
      w.dmg *= 2.0; w.cd *= 1.45; w.knock *= 2.2;
      w.range = clamp(40 + flen * 2.6, 64, 130); w.aoe = 56 + Math.sqrt(n) * 3;
    } else if (w.form === 'shield') {
      w.dmg *= 0.7; w.knock *= 3; w.aoe = 66 + Math.sqrt(n) * 2; w.range = w.aoe; w.armor = 0.15;
    } else if (w.form === 'spear') {
      w.dmg *= 1.25; w.cd *= 1.1; w.speed = 640; w.range = 520; w.pierce = Math.max(3, Math.min(8, Math.floor(elong - 1)));
    } else if (w.form === 'gun') {
      const rifle = w.sub === 'rifle';
      w.dmg *= rifle ? 0.48 : 0.34; w.cd *= rifle ? 0.42 : 0.3; w.speed = 950; w.range = rifle ? 520 : 420; w.pierce = rifle ? 1 : 0;
    } else if (w.form === 'bow') {
      w.speed = 720; w.range = 560; w.pierce = 1;
    } else if (w.form === 'staff') {
      w.speed = 300; w.range = 400; w.cd *= 1.15; w.homing = true; w.explode = true;
    }

    const blunt = w.form === 'charm' && density >= 0.7 && n >= 30 && Math.min(bw, bh) >= 5;
    if (blunt) {
      w.range = 150; w.speed = 280; w.dmg *= 0.8; w.cd *= 1.15; w.knock *= 2;
      add('blunt', 'bad', `뭉툭함 · 밀도 ${Math.round(density * 100)}% 사거리 반토막`);
    }
    if (w.form === 'charm' && elong >= 3.5 && !blunt) {
      w.pierce = Math.min(6, Math.floor(elong - 2));
      w.speed += 120; w.range += 60;
      add('pierce', 'shape', `관통 ${w.pierce} · 길쭉함 ${elong.toFixed(1)}`);
    }
    if (tips >= 2 && ['charm', 'bow', 'staff'].includes(w.form)) {
      w.shots = Math.min(tips, w.form === 'charm' ? 8 : 5);
      w.dmg *= (1 + 0.22 * (w.shots - 1)) / w.shots;
      w.fan = Math.min(1.7, 0.28 * (w.shots - 1));
      add('multi', 'shape', `발사구 ${w.shots}개 · 끝 ${tips}개`);
    }
    if (holes >= 1 && w.form !== 'staff' && w.form !== 'bow') { w.orbit = Math.min(holes, 6); add('orbit', 'shape', `수호 구슬 ${w.orbit}개 · 구멍 ${holes}개`); }
    if (comps >= 2 && proj && w.form !== 'gun') { w.split = Math.min(comps, 5); add('split', 'shape', `분열탄 ${w.split}갈래 · 조각 ${comps}개`); }
    if (sym) { w.crit += 0.2; w.dmg *= 1.1; add('sym', 'shape', '균형 · 치명 +20%'); }
    // 숨겨진 특성
    if (n <= 10) { w.cd *= 0.45; w.dmg *= 0.6; w.speed += 250; add('needle', 'secret', '바늘 · 초고속 연사'); }
    if (tips >= 5 && sym && proj) { w.homing = true; add('star', 'secret', '별 · 유도탄'); }
    if (island && proj) { w.explode = true; add('eye', 'secret', '눈 · 폭발탄'); }
    if (el[1] >= n * 0.12 && el[2] >= n * 0.12 && el[3] >= n * 0.12 && el[4] >= n * 0.12) { w.prism = true; add('prism', 'secret', '프리즘 · 저항 무시'); }
    if (vals.size === 1 && n >= 60 && !blunt) { w.dmg *= 1.3; add('pure', 'secret', '순수 · 피해 +30%'); }
    if (lonely >= 12) { w.crit += 0.25; add('stardust', 'secret', '별가루 · 치명 +25%'); }

    if (el[2]) w.tags.push({ cls: 'fire', t: `화상 ${Math.round(w.fire * 100)}%` });
    if (el[3]) w.tags.push({ cls: 'ice', t: `빙결 감속 ${Math.round(w.ice * 100)}%` });
    if (el[4]) w.tags.push({ cls: 'bolt', t: `연쇄 번개 ${Math.round(w.bolt * 100)}%` });
    w.dps = (w.dmg * w.shots) / w.cd;

    // 명장 감정
    const secrets = w.traits.filter((t) => TRAIT[t].secret).length;
    const shapes = w.traits.filter((t) => !TRAIT[t].secret && t !== 'blunt').length; // 형태도 +1
    w.stars = clamp(1 + shapes + secrets * 2 - (blunt ? 2 : 0), 1, 5);
    const elemAdj = w.prism ? '무지개' : { steel: '강철', fire: '화염', ice: '서리', bolt: '뇌전' }[w.elem];
    const adjOrder = [['eye', '심연의'], ['star', '별빛'], ['stardust', '별가루'], ['pure', '순수한'], ['split', '갈라지는'], ['pierce', '꿰뚫는'], ['orbit', '수호의'], ['sym', '균형잡힌'], ['blunt', '투박한']];
    const adj = (adjOrder.find(([id]) => w.traits.includes(id)) || [null, ''])[1];
    let noun;
    const formNoun = {
      sword: { dagger: '단검', sword: '검', great: '대검' }[w.sub], spear: w.sub === 'javelin' ? '투창' : '창',
      gun: w.sub === 'rifle' ? '소총' : '권총', bow: '활', staff: '지팡이', hammer: w.sub === 'axe' ? '도끼' : '망치', shield: '방패',
    }[w.form];
    if (formNoun) noun = formNoun;
    else if (n <= 10) noun = '바늘';
    else if (blunt) noun = '벽돌';
    else if (tips >= 5) noun = '별';
    else if (tips >= 3) noun = '삼지창';
    else if (island) noun = '눈';
    else if (holes >= 1) noun = holes >= 3 ? '방패' : '고리';
    else if (elong >= 3.5) noun = n < 50 ? '단검' : n < 130 ? '장검' : '창';
    else if (comps >= 2) noun = '파편';
    else noun = n < 60 ? '부적' : '도끼';
    w.name = `${adj ? adj + ' ' : ''}${elemAdj} ${noun}`;

    const baked = bake(bw, bh, (r, c) => (g[idx(r + r0, c + c0)] ? PIX[g[idx(r + r0, c + c0)]] : null));
    w.baked = baked;
    const target = 26 + Math.sqrt(n) * 1.4;
    w.sprite = upscale(baked, clamp(Math.round(target / Math.max(baked.width, baked.height)), 1, 3));
    return w;
  }

  // 스킬: 무기의 주 속성이 정한다. 게이지가 차면 버튼 한 번으로 장착한 모든 무기의 스킬이 터진다.
  const SKILLS = {
    steel: { name: '칼날 폭풍', desc: '무기가 사방으로 16자루 날아간다' },
    fire: { name: '화염 폭발', desc: '주변을 크게 태워 버린다' },
    ice: { name: '눈보라', desc: '화면의 적을 3초간 얼린다' },
    bolt: { name: '천둥', desc: '가까운 적 10마리에 벼락' },
  };
  const SKILL_CHARGE = 14; // 초

  // =====================================================================
  // 스테이지 / 적
  // =====================================================================
  const ENEMIES = {
    slime: { hp: 15, speed: 50, dmg: 10, r: 13, elem: null, drop: 1, anim: 'hop' },
    firebat: { hp: 11, speed: 92, dmg: 8, r: 12, elem: 'fire', drop: 2, anim: 'flap' },
    iceslime: { hp: 26, speed: 42, dmg: 13, r: 14, elem: 'ice', drop: 3, anim: 'hop' },
    skeleton: { hp: 34, speed: 60, dmg: 15, r: 14, elem: 'bolt', drop: 4, anim: 'walk' },
    goldslime: { hp: 30, speed: 72, dmg: 0, r: 13, elem: null, drop: 4, anim: 'hop', flee: true, life: 9 },
    golem: { hp: 900, speed: 44, dmg: 24, r: 34, elem: null, drop: 1, boss: true, name: '돌 골렘', anim: 'walk' },
    flamelord: { hp: 1600, speed: 54, dmg: 26, r: 34, elem: 'fire', drop: 2, boss: true, name: '화염 군주', anim: 'float' },
  };

  const STAGES = [
    { name: '초원', theme: 'grass', mix: [['slime', 0.75], ['firebat', 0.25]] },
    { name: '화산 입구', theme: 'volcano', mix: [['firebat', 0.7], ['slime', 0.3]] },
    { name: '골렘의 둥지', theme: 'cave', boss: 'golem', mix: [['slime', 0.6], ['firebat', 0.4]] },
    { name: '얼음 동굴', theme: 'ice', mix: [['iceslime', 0.75], ['slime', 0.25]] },
    { name: '번개 폐허', theme: 'ruins', mix: [['skeleton', 0.6], ['iceslime', 0.2], ['firebat', 0.2]] },
    { name: '화염 군주의 성', theme: 'castle', boss: 'flamelord', mix: [['firebat', 0.65], ['skeleton', 0.35]] },
  ];
  const stageDef = (s) => STAGES[s % STAGES.length];
  const stageScale = (s) => Math.pow(1.35, s);
  const stageLabel = (s) => `${s + 1}. ${stageDef(s).name}`;

  function pickEnemy(s) {
    const mix = stageDef(s).mix;
    let r = Math.random();
    for (const [k, p] of mix) { if ((r -= p) <= 0) return k; }
    return mix[0][0];
  }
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
    const g = new Array(NN).fill(0);
    const set = (r, c, v) => { if (inside(r, c)) g[idx(r, c)] = v; };
    // 기본 검: 두 줄 칼날 + 뾰족한 끝 + 두꺼운 코등이 + 손잡이
    set(1, 30, 1); set(2, 29, 1);
    for (let t = 0; t < 16; t++) { set(3 + t, 28 - t, 1); set(4 + t, 28 - t, 2); }
    for (let k = -4; k <= 4; k++) { set(20 + k, 11 + k, 2); set(20 + k, 12 + k, 2); }
    for (let t = 0; t < 5; t++) { set(22 + t, 9 - t, 2); set(23 + t, 9 - t, 2); }
    for (const [r, c] of [[27, 3], [28, 3], [27, 4], [28, 4], [28, 2], [29, 2], [29, 3]]) set(r, c, 1);
    return g;
  })();

  const S = {
    mode: 'title',
    inv: { 1: 0, 2: 0, 3: 0, 4: 0 },
    slots: [START_GRID.slice(), new Array(NN).fill(0), new Array(NN).fill(0)],
    cur: 0,
    stage: 0, weapons: [],
    hp: 100, maxHp: 100,
    kills: 0, collected: 0, bestCombo: 0,
  };
  let B = null;
  const slotsOpen = () => 1 + (S.stage >= 1 ? 1 : 0) + (S.stage >= 3 ? 1 : 0);
  const SLOT_UNLOCK = [0, 1, 3];
  const grid = () => S.slots[S.cur];

  function usedEl(e) {
    let k = 0;
    for (const g of S.slots) for (const v of g) if (v && ELEM_OF(v) === e) k++;
    return k;
  }
  function availEl(e) { return S.inv[e] - usedEl(e); }

  // 도감
  const DEX_KEY = 'pixelForgeDex';
  let dex = new Set();
  try { dex = new Set(JSON.parse(localStorage.getItem(DEX_KEY) || '[]').filter((id) => TRAIT[id])); } catch (err) { /* 저장 불가 */ }
  function discover(ids) {
    const fresh = ids.filter((id) => !dex.has(id));
    if (!fresh.length) return;
    for (const id of fresh) dex.add(id);
    try { localStorage.setItem(DEX_KEY, JSON.stringify([...dex])); } catch (err) { /* 저장 불가 */ }
    const sec = fresh.find((id) => TRAIT[id].secret);
    toast(sec ? `숨겨진 특성 발견! ${TRAIT[sec].name}` : `새 특성 발견! ${TRAIT[fresh[0]].name}`, !!sec);
    $('t-dex').textContent = `도감 ${dex.size}/${TRAITS.length}`;
  }

  window.addEventListener('resize', resize);
  resize();

  // =====================================================================
  // 대장간 UI
  // =====================================================================
  const gridCv = $('grid');
  const gctx = gridCv.getContext('2d');
  const scroller = $('grid-scroll');
  let selColor = 1;
  let tool = 'pen'; // pen | erase | fill | pan
  let mirrorOn = false;
  let brush = 1;
  let zoom = false;
  let stroke = null;
  let undoStack = [];
  let curWeapon = null;

  function drawForgeGrid() {
    const rect = gridCv.getBoundingClientRect();
    if (!rect.width) return;
    const px = Math.round(rect.width * DPR);
    if (gridCv.width !== px) gridCv.width = gridCv.height = px;
    const s = px / N;
    const g = grid();
    gctx.imageSmoothingEnabled = false;
    gctx.fillStyle = '#1a2148';
    gctx.fillRect(0, 0, px, px);
    gctx.fillStyle = '#212a56';
    for (let r = 0; r < N; r++) for (let c = (r % 2); c < N; c += 2) gctx.fillRect(c * s, r * s, s, s);
    gctx.fillStyle = '#ffffff12';
    for (let k = 8; k < N; k += 8) {
      gctx.fillRect(k * s - DPR / 2, 0, DPR, px);
      gctx.fillRect(0, k * s - DPR / 2, px, DPR);
    }
    const at = (r, c) => (inside(r, c) && g[idx(r, c)] ? PIX[g[idx(r, c)]] : null);
    const o = Math.max(1, Math.round(s * 0.18));
    gctx.fillStyle = OUTLINE;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (at(r, c)) gctx.fillRect(c * s - o, r * s - o, s + 2 * o, s + 2 * o);
    }
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const col = at(r, c);
      if (!col) continue;
      let amt = 0;
      if (!at(r - 1, c)) amt += 30;
      if (!at(r + 1, c)) amt -= 30;
      if (!at(r, c + 1)) amt -= 12;
      gctx.fillStyle = shade(col, amt);
      gctx.fillRect(c * s, r * s, s + 0.5, s + 0.5);
    }
    if (mirrorOn) { gctx.fillStyle = '#ffcf4acc'; gctx.fillRect(px / 2 - DPR, 0, DPR * 2, px); }
  }

  function drawWeaponTo(cv, w, pad) {
    const p = cv.getContext('2d');
    p.imageSmoothingEnabled = false;
    p.clearRect(0, 0, cv.width, cv.height);
    if (!w) return;
    const b = w.baked;
    const fit = Math.floor(Math.min((cv.width - pad) / b.width, (cv.height - pad) / b.height));
    const sc = Math.max(1, Math.min(fit, Math.floor((cv.width - pad) / 20)));
    const dw = b.width * sc, dh = b.height * sc;
    const grd = p.createRadialGradient(cv.width / 2, cv.height / 2, 2, cv.width / 2, cv.height / 2, cv.width / 2);
    grd.addColorStop(0, ELEMS[ELEM_ID[w.elem]].hex + '55');
    grd.addColorStop(1, '#00000000');
    p.fillStyle = grd;
    p.fillRect(0, 0, cv.width, cv.height);
    p.drawImage(b, (cv.width - dw) / 2 | 0, (cv.height - dh) / 2 | 0, dw, dh);
  }

  function cellFromEvent(e) {
    const rect = gridCv.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) / rect.width) * N);
    const r = Math.floor(((e.clientY - rect.top) / rect.height) * N);
    return inside(r, c) ? [r, c] : null;
  }

  function paintCell(r, c) {
    if (!inside(r, c)) return true;
    const g = grid();
    const i = idx(r, c);
    if (tool === 'erase') { g[i] = 0; return true; }
    const cur = g[i];
    if (cur === selColor) return true;
    if (!cur) { let k = 0; for (const v of g) if (v) k++; if (k >= weightCap(S.stage)) return 'cap'; }
    const e = ELEM_OF(selColor);
    const free = availEl(e) + (cur && ELEM_OF(cur) === e ? 1 : 0);
    if (free <= 0) return false;
    g[i] = selColor;
    return true;
  }

  function stamp(r, c) {
    const off = -Math.floor((brush - 1) / 2);
    const cells = [];
    for (let dr = 0; dr < brush; dr++) for (let dc = 0; dc < brush; dc++) {
      cells.push([r + off + dr, c + off + dc]);
      if (mirrorOn) cells.push([r + off + dr, N - 1 - (c + off + dc)]);
    }
    for (const [rr, cc] of cells) {
      const ok = paintCell(rr, cc);
      if (ok !== true) {
        if (!stroke.warned) { toast(ok === 'cap' ? `무게 한도 ${weightCap(S.stage)}칸을 넘을 수 없어요` : `${ELEMS[ELEM_OF(selColor)].name} 픽셀이 부족해요`); stroke.warned = true; }
        return;
      }
    }
  }

  function strokeTo(rc) {
    if (!rc) return;
    const [r1, c1] = rc;
    const [r0, c0] = stroke.last || rc;
    const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
    for (let k = stroke.last ? 1 : 0; k <= steps; k++) {
      const t = steps ? k / steps : 0;
      stamp(Math.round(r0 + (r1 - r0) * t), Math.round(c0 + (c1 - c0) * t));
    }
    stroke.last = rc;
    refreshForge(true);
  }

  function floodFill(r, c) {
    const g = grid();
    const from = g[idx(r, c)];
    const to = selColor;
    if (from === to) return;
    const q = [[r, c]], seen = new Set([idx(r, c)]);
    let short = false;
    while (q.length) {
      const [rr, cc] = q.shift();
      if (paintCell(rr, cc) !== true) { short = true; break; }
      for (const [dr, dc] of D4) {
        const nr = rr + dr, nc = cc + dc, k = idx(nr, nc);
        if (inside(nr, nc) && !seen.has(k) && g[k] === from) { seen.add(k); q.push([nr, nc]); }
      }
    }
    if (short) toast('픽셀이나 무게 한도가 모자라서 일부만 채웠어요');
    refreshForge();
  }

  function pushUndo() {
    undoStack.push(grid().slice());
    if (undoStack.length > 40) undoStack.shift();
  }

  gridCv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    gridCv.setPointerCapture(e.pointerId);
    if (tool === 'pan') { stroke = { pan: true, x: e.clientX, y: e.clientY, sl: scroller.scrollLeft, st: scroller.scrollTop }; return; }
    const rc = cellFromEvent(e);
    if (!rc) return;
    pushUndo();
    if (tool === 'fill') { floodFill(rc[0], rc[1]); return; }
    stroke = { warned: false, last: null };
    strokeTo(rc);
  });
  gridCv.addEventListener('pointermove', (e) => {
    if (!stroke) return;
    if (stroke.pan) {
      scroller.scrollLeft = stroke.sl - (e.clientX - stroke.x);
      scroller.scrollTop = stroke.st - (e.clientY - stroke.y);
      return;
    }
    strokeTo(cellFromEvent(e));
  });
  const endStroke = () => { if (stroke && !stroke.pan) refreshForge(); stroke = null; };
  gridCv.addEventListener('pointerup', endStroke);
  gridCv.addEventListener('pointercancel', endStroke);

  // 팔레트
  const paletteEl = $('palette');
  const swatches = {};
  const counts = {};
  for (const e of [1, 2, 3, 4]) {
    const grp = document.createElement('div');
    grp.className = 'pal';
    grp.innerHTML = `<div class="sws"></div><div class="pname">${ELEMS[e].name}</div><div class="cnt"></div>`;
    for (const v of [e * 2 - 1, e * 2]) {
      const b = document.createElement('button');
      b.className = 'sw';
      b.style.background = PIX[v];
      b.setAttribute('aria-label', `${ELEMS[e].name} ${v % 2 ? '밝은' : '어두운'} 색`);
      b.addEventListener('click', () => { selColor = v; if (tool === 'erase' || tool === 'pan') tool = 'pen'; refreshForge(); });
      grp.querySelector('.sws').appendChild(b);
      swatches[v] = b;
    }
    paletteEl.appendChild(grp);
    counts[e] = grp;
  }

  // 무기 거치대 탭
  const slotEls = [];
  for (let k = 0; k < 3; k++) {
    const b = document.createElement('button');
    b.className = 'btn slot';
    b.innerHTML = `<canvas width="56" height="56"></canvas><span class="slot-label"></span>`;
    b.addEventListener('click', () => {
      if (k >= slotsOpen()) { toast(`${SLOT_UNLOCK[k] + 1}스테이지를 깨면 열려요`); return; }
      S.cur = k; undoStack = []; refreshForge();
    });
    $('slots').appendChild(b);
    slotEls.push(b);
  }

  const setTool = (t) => { tool = t; refreshForge(); };
  $('t-pen').addEventListener('click', () => setTool('pen'));
  $('t-erase').addEventListener('click', () => setTool('erase'));
  $('t-fill').addEventListener('click', () => setTool('fill'));
  $('t-pan').addEventListener('click', () => { if (!zoom) { toast('확대한 상태에서 화면을 옮길 수 있어요'); return; } setTool('pan'); });
  $('t-mirror').addEventListener('click', () => { mirrorOn = !mirrorOn; refreshForge(); });
  $('t-brush').addEventListener('click', () => { brush = brush === 1 ? 2 : brush === 2 ? 3 : 1; refreshForge(); });
  $('t-zoom').addEventListener('click', () => {
    zoom = !zoom;
    gridCv.classList.toggle('zoomed', zoom);
    if (!zoom && tool === 'pan') tool = 'pen';
    requestAnimationFrame(() => {
      scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
      scroller.scrollTop = (scroller.scrollHeight - scroller.clientHeight) / 2;
      refreshForge();
    });
  });
  $('t-undo').addEventListener('click', () => {
    if (!undoStack.length) { toast('되돌릴 것이 없어요'); return; }
    S.slots[S.cur] = undoStack.pop();
    refreshForge();
  });
  $('t-clear').addEventListener('click', () => { pushUndo(); grid().fill(0); refreshForge(); });

  // 무기 코드 (연속 칸 압축)
  function encodeGrid(g) {
    let s = 'PX3-', i = 0;
    while (i < g.length) {
      let j = i;
      while (j < g.length && g[j] === g[i]) j++;
      s += String.fromCharCode(97 + g[i]) + (j - i > 1 ? j - i : '');
      i = j;
    }
    return s;
  }
  function decodeGrid(s) {
    const m = /^PX3-([a-i0-9]+)$/.exec(s);
    if (!m) return null;
    const outp = [];
    const re = /([a-i])(\d*)/g;
    let t;
    while ((t = re.exec(m[1]))) {
      const v = t[1].charCodeAt(0) - 97, k = t[2] ? Number(t[2]) : 1;
      if (outp.length + k > NN) return null;
      for (let q = 0; q < k; q++) outp.push(v);
    }
    return outp.length === NN ? outp : null;
  }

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
    const code = $('modal-text').value;
    const fallback = () => { $('modal-text').select(); toast('길게 눌러 직접 복사해 주세요'); };
    try {
      navigator.clipboard.writeText(code).then(() => { toast('무기 코드를 복사했어요'); closeModal(); }, fallback);
    } catch (err) { fallback(); }
  });
  $('t-share').addEventListener('click', () => openModal('내 무기 코드 — 친구에게 보내 보세요', encodeGrid(grid()), '복사', null));
  $('t-load').addEventListener('click', () => {
    openModal('친구의 무기 코드를 붙여넣으세요', '', '불러오기', (code) => {
      const g = decodeGrid(code.trim());
      if (!g) { toast('올바른 코드가 아니에요'); return false; }
      const need = [0, 0, 0, 0, 0];
      for (const v of g) if (v) need[ELEM_OF(v)]++;
      const lack = [];
      for (const e of [1, 2, 3, 4]) {
        const have = availEl(e) + grid().filter((v) => v && ELEM_OF(v) === e).length;
        if (need[e] > have) lack.push(`${ELEMS[e].name} ${need[e] - have}`);
      }
      if (lack.length) { toast(`픽셀 부족: ${lack.join(', ')}개`); return false; }
      const cnt = g.filter((v) => v).length;
      if (cnt > weightCap(S.stage)) { toast(`무게 ${cnt}칸 · 지금 한도는 ${weightCap(S.stage)}칸이에요`); return false; }
      pushUndo();
      S.slots[S.cur] = g;
      refreshForge();
      toast('무기를 불러왔어요');
      return true;
    });
  });

  // 도감 창
  $('t-dex').addEventListener('click', () => {
    $('dex-list').innerHTML = TRAITS.map((t) => {
      const got = dex.has(t.id);
      return `<li class="${got ? 'got' : ''} ${t.secret ? 'secret' : ''}">
        <b>${got || !t.secret ? t.name : '???'}</b>
        <span>${got ? t.desc : t.secret ? '힌트: ' + t.hint : t.desc}</span></li>`;
    }).join('');
    $('dex-count').textContent = `${dex.size} / ${TRAITS.length}`;
    $('dex').classList.remove('hidden');
  });
  $('dex-close').addEventListener('click', () => $('dex').classList.add('hidden'));

  $('btn-go').addEventListener('click', () => {
    const ws = S.slots.slice(0, slotsOpen()).map(analyze).filter(Boolean);
    if (!ws.length) { toast('픽셀을 하나 이상 찍어야 해요'); return; }
    S.weapons = ws;
    startBattle();
  });

  function refreshForge(light) {
    curWeapon = analyze(grid());
    drawForgeGrid();
    for (const e of [1, 2, 3, 4]) {
      const a = availEl(e);
      counts[e].querySelector('.cnt').textContent = `${a} / ${S.inv[e]}`;
      counts[e].classList.toggle('empty', a <= 0);
    }
    if (light) return; // 그리는 도중에는 가볍게

    for (const v in swatches) swatches[v].classList.toggle('sel', (tool === 'pen' || tool === 'fill') && selColor === Number(v));
    for (const t of ['pen', 'erase', 'fill', 'pan']) $('t-' + t).classList.toggle('sel', tool === t);
    $('t-mirror').classList.toggle('sel', mirrorOn);
    $('t-zoom').classList.toggle('sel', zoom);
    $('t-brush').textContent = `붓 ${brush}×${brush}`;
    $('t-dex').textContent = `도감 ${dex.size}/${TRAITS.length}`;

    const open = slotsOpen();
    slotEls.forEach((b, k) => {
      const locked = k >= open;
      b.classList.toggle('sel', k === S.cur);
      b.classList.toggle('locked', locked);
      const w = locked ? null : k === S.cur ? curWeapon : analyze(S.slots[k]);
      drawWeaponTo(b.querySelector('canvas'), w, 4);
      b.querySelector('.slot-label').textContent = locked ? `${SLOT_UNLOCK[k] + 1}단계 후` : w ? '★'.repeat(w.stars) : '비어 있음';
    });

    const w = curWeapon;
    const st = $('stats');
    if (!w) {
      $('wname').innerHTML = '<span class="dim">빈 모루</span>';
      st.innerHTML = '<div class="dim">빈 칸을 눌러 픽셀을 찍어 보세요</div>';
    } else {
      $('wname').innerHTML = `<span class="stars s${w.stars}">${'★'.repeat(w.stars)}${'☆'.repeat(5 - w.stars)}</span> ${w.name}`;
      st.innerHTML = `
        <div class="row"><span>주 속성</span><b style="color:${w.prism ? '#ffffff' : ELEMS[ELEM_ID[w.elem]].hex}">${w.prism ? '무지개' : ELEM_NAME[w.elem]}</b></div>
        <div class="row"><span>형태</span><b class="form-name">${FORMS[w.form].name} · ${FORMS[w.form].act}</b></div>
        <div class="row"><span>무게</span><b>${w.n} / ${weightCap(S.stage)}칸</b></div>
        <div class="row"><span>공격력</span><b>${w.dmg.toFixed(1)}${w.shots > 1 ? ' ×' + w.shots + '발' : ''}</b></div>
        <div class="row"><span>공격 간격</span><b>${w.cd.toFixed(2)}초</b></div>
        <div class="row"><span>초당 피해</span><b>${w.dps.toFixed(0)}</b></div>
        <div class="row" title="${SKILLS[w.elem].desc}"><span>스킬</span><b class="skill-name ${w.elem}">${SKILLS[w.elem].name}</b></div>`;
      discover(w.traits);
    }
    $('tags').innerHTML = w && w.tags.length
      ? w.tags.map((t) => `<span class="tag ${t.cls}">${t.t}</span>`).join('')
      : '<span class="dim small">칼 · 창 · 총 · 활 · 지팡이 · 망치 · 방패를 그려 보세요. 그린 모양대로 공격해요</span>';
    drawWeaponTo($('preview'), w, 8);

    $('next-stage').textContent = stageLabel(S.stage);
    const d = stageDef(S.stage);
    const e = stageElem(S.stage);
    let hint = d.boss ? `보스 ${ENEMIES[d.boss].name}` : '';
    if (e) hint += `${hint ? ' · ' : ''}<span class="resist">${ELEM_NAME[e]} 저항</span> · <span class="weak">${ELEM_NAME[WEAK[e]]}에 약함</span>`;
    else if (!d.boss) hint = '특별한 약점 없음';
    $('next-hint').innerHTML = hint;
    $('forge-hp').textContent = `${Math.ceil(S.hp)}/${S.maxHp}`;
    $('forge-hp-fill').style.width = (S.hp / S.maxHp) * 100 + '%';
  }

  // =====================================================================
  // 화면 전환
  // =====================================================================
  const screens = ['title', 'forge', 'over'];
  function show(name) {
    for (const s of screens) $(s).classList.toggle('hidden', s !== name);
    const battle = name === 'battle';
    $('hud').classList.toggle('hidden', !battle);
    canvas.classList.toggle('hidden', !battle);
    $('skill').classList.toggle('hidden', !battle);
    if (!battle) { $('joy').classList.add('hidden'); $('banner').classList.add('hidden'); $('combo').classList.add('hidden'); }
  }

  let toastTimer = 0;
  function toast(msg, special) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.toggle('special', !!special);
    t.classList.remove('hidden');
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), special ? 2600 : 1800);
  }
  function banner(msg, sub, ms) {
    const b = $('banner');
    b.innerHTML = '';
    const m = document.createElement('div'); m.textContent = msg; b.appendChild(m);
    if (sub) { const s2 = document.createElement('small'); s2.textContent = sub; b.appendChild(s2); }
    b.classList.remove('hidden');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(banner.t);
    if (ms) banner.t = setTimeout(() => b.classList.add('hidden'), ms);
  }

  function newRun() {
    S.inv = { 1: 240, 2: 0, 3: 0, 4: 0 };
    S.slots = [START_GRID.slice(), new Array(NN).fill(0), new Array(NN).fill(0)];
    S.cur = 0;
    S.stage = 0;
    S.hp = S.maxHp = 100;
    S.kills = 0; S.collected = 0; S.bestCombo = 0;
    // 테스트용: ?stage=3 처럼 열면 해당 스테이지부터 (픽셀 넉넉히 지급)
    const dbg = Number(new URLSearchParams(location.search).get('stage'));
    if (dbg > 1) { S.stage = dbg - 1; S.inv = { 1: 960, 2: 400, 3: 400, 4: 400 }; }
    selColor = 1; tool = 'pen'; mirrorOn = false; brush = 1; undoStack = [];
    if (zoom) $('t-zoom').click();
    S.mode = 'forge';
    show('forge');
    refreshForge();
  }
  $('btn-start').addEventListener('click', newRun);
  $('btn-retry').addEventListener('click', newRun);

  // =====================================================================
  // 전투
  // =====================================================================
  const WORLD = 1500;
  const DROP_VALUE = 12;

  function startBattle() {
    S.mode = 'battle';
    const d = stageDef(S.stage);
    const R = rng(S.stage * 7919 + 3);
    const th = THEMES[d.theme];
    const decos = [];
    for (let i = 0; i < 260; i++) decos.push({ x: R() * WORLD, y: R() * WORLD, k: th.deco[(R() * th.deco.length) | 0], f: R() < 0.5 });
    decos.sort((a, b) => a.y - b.y);
    B = {
      t: 0, dur: d.boss ? Infinity : 40 + Math.min(S.stage, 8) * 2,
      spawnT: 0.5,
      px: WORLD / 2, py: WORLD / 2, face: 1, aim: -Math.PI / 4, moving: 0,
      iframe: 0, hurtFx: 0,
      fireT: S.weapons.map(() => 0),
      armor: Math.min(0.45, S.weapons.reduce((a, w) => a + (w.armor || 0), 0)),
      enemies: [], bullets: [], ebullets: [], drops: [], parts: [], texts: [], bolts: [], rings: [], slashes: [],
      orbitA: 0, loot: { 1: 0, 2: 0, 3: 0, 4: 0 },
      shake: 0, boss: null, ending: 0,
      combo: 0, comboT: 0, charge: 0.35, skillFx: 0, kills: 0,
      goldT: rand(8, 16), golds: 0,
      theme: d.theme, decos,
    };
    if (d.boss) B.boss = spawnEnemy(d.boss, WORLD / 2, WORLD / 2 - 320);
    show('battle');
    banner(stageLabel(S.stage), d.boss ? `보스 ${ENEMIES[d.boss].name} 등장!` : `${B.dur}초 동안 버티세요`, 1600);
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
      type, def, x, y, face: 1, ph: Math.random() * 6,
      hp: def.hp * sc, maxHp: def.hp * sc,
      dmg: def.dmg * Math.pow(1.15, S.stage),
      speed: def.speed * (1 + Math.min(S.stage, 10) * 0.03),
      r: def.r, elem: def.elem,
      burn: 0, burnDps: 0, slow: 0, flash: 0, kx: 0, ky: 0,
      orbHit: -9, shootT: 2.5, spawnFx: 0.35, life: def.life || 0, size: 1,
    };
    if (!def.boss && !def.flee && S.stage >= 1 && Math.random() < 0.05 + S.stage * 0.01) {
      e.elite = true; e.size = 1.5; e.r *= 1.4;
      e.hp *= 4; e.maxHp *= 4; e.dmg *= 1.5; e.speed *= 0.9;
    }
    B.enemies.push(e);
    return e;
  }

  // --- 입력 ---
  const keys = new Set();
  window.addEventListener('keydown', (e) => { keys.add(e.key.toLowerCase()); if ((e.key === ' ' || e.key.toLowerCase() === 'e') && S.mode === 'battle') { e.preventDefault(); castSkill(); } });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  $('skill').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); castSkill(); });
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
  function burst(x, y, color, n, spd, up) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = rand(30, spd || 160);
      B.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (up || 0), life: rand(0.3, 0.7), t: 0, color, size: Math.random() < 0.3 ? 4 : 2, g: 260 });
    }
  }
  function floatText(x, y, txt, color, big) {
    if (B.texts.length > 60) B.texts.shift();
    B.texts.push({ x: x + rand(-6, 6), y, txt, color, big, t: 0 });
  }

  function elemMult(e, w) {
    if (w.prism) return 1.2;
    if (!e.elem) return 1;
    if (e.elem === w.elem) return 0.5;
    if (WEAK[e.elem] === w.elem) return 1.6;
    return 1;
  }

  function hurtEnemy(e, base, w, opts) {
    if (e.dead) return;
    const m = elemMult(e, w);
    const crit = Math.random() < w.crit;
    const dmg = base * m * (crit ? 2 : 1);
    e.hp -= dmg;
    e.flash = 0.09;
    const col = m > 1 ? '#7dff9a' : m < 1 ? '#a49cb8' : crit ? '#ffcf4a' : '#ffffff';
    floatText(e.x, e.y - e.r - 8, Math.round(dmg) + (crit ? '!' : ''), col, crit || m > 1);
    if (opts && opts.knock && !e.def.boss) {
      const a = Math.atan2(e.y - opts.fy, e.x - opts.fx);
      e.kx += Math.cos(a) * w.knock; e.ky += Math.sin(a) * w.knock;
    }
    if (opts && opts.fx != null) {
      for (let i = 0; i < 4; i++) B.parts.push({ x: e.x, y: e.y, vx: rand(-120, 120), vy: rand(-140, 20), life: 0.25, t: 0, color: ELEMS[ELEM_ID[w.elem]].hex, size: 2, g: 300 });
    }
    if (!(opts && opts.noProc)) {
      if (w.fire && e.elem !== 'fire' && Math.random() < w.fire) { e.burn = 2.5; e.burnDps = w.dmg * 0.35; }
      if (w.ice && e.elem !== 'ice' && Math.random() < w.ice) e.slow = 1.6;
      if (w.bolt && Math.random() < w.bolt) chain(e, base, w);

    }
    if (e.hp <= 0) killEnemy(e);
  }

  function onScreen(e, pad) {
    return Math.abs(e.x - B.px) < W / 2 + pad && Math.abs(e.y - B.py) < H / 2 + pad;
  }
  function castSkill() {
    if (!B || S.mode !== 'battle' || B.charge < 1 || B.ending > 0) return;
    B.charge = 0; B.skillFx = 0.5;
    B.shake = Math.max(B.shake, 0.35);
    const names = [];
    for (const w of S.weapons) {
      const p = Math.max(8, w.dps);
      names.push(SKILLS[w.elem].name);
      if (w.elem === 'steel') {
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          B.bullets.push({ w, x: B.px, y: B.py - 6, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, a, life: 0.9, pierce: 4, hit: new Set(), dmgMul: p * 0.9 / w.dmg });
        }
      } else if (w.elem === 'fire') {
        B.rings.push({ x: B.px, y: B.py, t: 0, R: 190, col: '#ff8a3a', dur: 0.45 });
        burst(B.px, B.py, '#ff8a3a', 40, 320, 40);
        for (const e of B.enemies) {
          if (e.dead || (e.x - B.px) ** 2 + (e.y - B.py) ** 2 > 190 * 190) continue;
          if (e.elem !== 'fire') { e.burn = 4; e.burnDps = p * 0.6; }
          hurtEnemy(e, p * 2.4, w, { knock: true, fx: B.px, fy: B.py, noProc: true });
        }
      } else if (w.elem === 'ice') {
        B.rings.push({ x: B.px, y: B.py, t: 0, R: Math.max(W, H) * 0.7, col: '#8ee8ff', dur: 0.5 });
        B.freezeFx = 0.6;
        for (const e of B.enemies) {
          if (e.dead || !onScreen(e, 40)) continue;
          if (e.elem !== 'ice') { e.freeze = e.def.boss ? 1.2 : 3; e.slow = Math.max(e.slow, 4.5); }
          hurtEnemy(e, p * 0.8, w, { noProc: true });
        }
      } else {
        const tg = B.enemies.filter((e) => !e.dead && onScreen(e, 20))
          .sort((a, b) => ((a.x - B.px) ** 2 + (a.y - B.py) ** 2) - ((b.x - B.px) ** 2 + (b.y - B.py) ** 2)).slice(0, 10);
        for (const e of tg) {
          B.bolts.push({ x1: e.x + rand(-30, 30), y1: e.y - 420, x2: e.x, y2: e.y, t: -Math.random() * 0.1, seed: Math.random() * 1000, big: true });
          hurtEnemy(e, p * 2.2, w, { noProc: true });
        }
      }
    }
    banner([...new Set(names)].join(' + '), '스킬 발동!', 900);
  }

  function shockwave(x, y, dmg, w, skip) {
    B.rings.push({ x, y, t: 0 });
    B.shake = Math.max(B.shake, 0.1);
    for (const o of B.enemies) {
      if (o === skip || o.dead) continue;
      if ((o.x - x) ** 2 + (o.y - y) ** 2 < 75 * 75) hurtEnemy(o, dmg, w, { noProc: true });
    }
  }

  function chain(from, base, w) {
    let x = from.x, y = from.y;
    const hit = new Set([from]);
    for (let k = 0; k < 2; k++) {
      let best = null, bd = 130 * 130;
      for (const e of B.enemies) {
        if (hit.has(e) || e.dead) continue;
        const d = (e.x - x) ** 2 + (e.y - y) ** 2;
        if (d < bd) { bd = d; best = e; }
      }
      if (!best) break;
      hit.add(best);
      B.bolts.push({ x1: x, y1: y, x2: best.x, y2: best.y, t: 0, seed: Math.random() * 1000 });
      x = best.x; y = best.y;
      hurtEnemy(best, base * 0.6, w, { noProc: true });
    }
  }

  function killEnemy(e, escaped) {
    if (e.dead) return;
    e.dead = true;
    if (escaped) {
      burst(e.x, e.y, '#ffe45c', 16, 140);
      floatText(e.x, e.y - 20, '도망쳤다!', '#ffe45c', true);
      return;
    }
    S.kills++; B.kills++;
    B.combo++; B.comboT = 2;
    B.charge = Math.min(1, B.charge + (e.elite ? 0.08 : e.def.boss ? 0 : 0.012));
    S.bestCombo = Math.max(S.bestCombo, B.combo);
    burst(e.x, e.y, ELEMS[e.def.drop].hex, e.def.boss ? 70 : 12, e.def.boss ? 340 : 170, 60);
    burst(e.x, e.y, '#ffffff', e.def.boss ? 20 : 4, 120);
    if (e.def.boss) {
      for (let i = 0; i < 14; i++) {
        const c = i < 6 ? e.def.drop : 1 + ((Math.random() * 4) | 0);
        B.drops.push({ x: e.x + rand(-50, 50), y: e.y + rand(-50, 50), c, t: Math.random() * 3 });
      }
      B.shake = 0.6;
      B.ending = 2.4;
      banner('보스 처치!', '대장간으로 돌아갑니다', 2000);
    } else if (e.type === 'goldslime') {
      for (let i = 0; i < 8; i++) B.drops.push({ x: e.x + rand(-40, 40), y: e.y + rand(-40, 40), c: 1 + (i % 4), t: Math.random() * 3 });
      burst(e.x, e.y, '#ffe45c', 40, 260, 80);
      banner('황금 슬라임 처치!', '픽셀이 쏟아진다', 1400);
    } else if (e.elite) {
      for (let i = 0; i < 3; i++) B.drops.push({ x: e.x + rand(-24, 24), y: e.y + rand(-24, 24), c: e.def.drop, t: Math.random() * 3 });
      B.shake = Math.max(B.shake, 0.2);
    } else if (Math.random() < 0.35 + Math.min(0.35, B.combo * 0.01)) {
      B.drops.push({ x: e.x, y: e.y, c: e.def.drop, t: Math.random() * 3 });
    }
  }

  function fire(w, k) {
    const melee = w.form === 'sword' || w.form === 'hammer' || w.form === 'shield';
    const reach = melee ? w.range + 24 : w.range;
    let target = null, bd = reach * reach;
    for (const e of B.enemies) {
      if (e.dead) continue;
      const d = (e.x - B.px) ** 2 + (e.y - B.py) ** 2;
      if (d < bd) { bd = d; target = e; }
    }
    if (!target) return false;
    const base = Math.atan2(target.y - B.py, target.x - B.px) + (k && !melee ? rand(-0.08, 0.08) : 0);
    if (k === 0) B.aim = base;

    if (w.form === 'sword') {
      B.slashes.push({ w, k, kind: 'slash', a: base, t: 0, dur: 0.22, dir: (B.swingDir = -(B.swingDir || 1)) });
      for (const e of B.enemies) {
        if (e.dead) continue;
        const dx = e.x - B.px, dy = e.y - B.py, d = Math.hypot(dx, dy);
        if (d > w.range + e.r) continue;
        let da = Math.atan2(dy, dx) - base; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) <= w.arc / 2 || d < 22) hurtEnemy(e, w.dmg, w, { knock: true, fx: B.px, fy: B.py });
      }
      return true;
    }
    if (w.form === 'hammer') {
      const d = Math.min(Math.sqrt(bd), w.range);
      const x = B.px + Math.cos(base) * d, y = B.py + Math.sin(base) * d;
      B.slashes.push({ w, k, kind: 'slam', a: base, x, y, t: 0, dur: 0.28, hit: false });
      return true;
    }
    if (w.form === 'shield') {
      B.slashes.push({ w, k, kind: 'bash', a: base, t: 0, dur: 0.3 });
      B.rings.push({ x: B.px, y: B.py, t: 0, R: w.aoe, col: '#cfe8ff', dur: 0.3 });
      for (const e of B.enemies) {
        if (e.dead || (e.x - B.px) ** 2 + (e.y - B.py) ** 2 > (w.aoe + e.r) ** 2) continue;
        hurtEnemy(e, w.dmg, w, { knock: true, fx: B.px, fy: B.py });
      }
      return true;
    }
    const kind = { gun: 'bullet', bow: 'arrow', staff: 'orb' }[w.form] || 'sprite';
    const mx = B.px + Math.cos(base) * 18, my = B.py - 8 + Math.sin(base) * 18;
    if (w.form === 'gun') {
      for (let q = 0; q < 3; q++) B.parts.push({ x: mx, y: my, vx: Math.cos(base) * rand(60, 160) + rand(-30, 30), vy: Math.sin(base) * rand(60, 160) + rand(-30, 30), life: 0.12, t: 0, color: '#fff3a0', size: 3, g: 0 });
      B.muzzle = 0.06;
    }
    for (let k2 = 0; k2 < w.shots; k2++) {
      const a = base + (w.shots > 1 ? (k2 / (w.shots - 1) - 0.5) * w.fan : 0) + (w.form === 'gun' ? rand(-0.06, 0.06) : 0);
      B.bullets.push({ w, kind, x: mx, y: my, vx: Math.cos(a) * w.speed, vy: Math.sin(a) * w.speed, a, life: (w.range / w.speed) * (w.homing ? 1.5 : 1), pierce: w.pierce, hit: new Set() });
    }
    return true;
  }

  // 근접 공격 진행 (망치는 내려찍는 순간 타격)
  function updateSlashes(dt) {
    for (const s of B.slashes) {
      s.t += dt;
      if (s.kind === 'slam' && !s.hit && s.t >= s.dur * 0.55) {
        s.hit = true;
        B.rings.push({ x: s.x, y: s.y, t: 0, R: s.w.aoe, col: '#ffffff', dur: 0.32 });
        B.shake = Math.max(B.shake, 0.18);
        burst(s.x, s.y, '#d8c8a8', 14, 200);
        for (const e of B.enemies) {
          if (e.dead || (e.x - s.x) ** 2 + (e.y - s.y) ** 2 > (s.w.aoe + e.r) ** 2) continue;
          hurtEnemy(e, s.w.dmg, s.w, { knock: true, fx: s.x, fy: s.y });
        }
      }
    }
    B.slashes = B.slashes.filter((s) => s.t < s.dur);
    B.muzzle = Math.max(0, (B.muzzle || 0) - dt);
  }

  function update(dt) {
    B.t += dt;

    if (B.ending > 0) {
      B.ending -= dt;
      for (const d of B.drops) { d.x += (B.px - d.x) * Math.min(1, dt * 5); d.y += (B.py - d.y) * Math.min(1, dt * 5); }
      if (B.ending <= 0) { finishStage(); return; }
    }

    const [mx, my] = moveVec();
    B.px = clamp(B.px + mx * 155 * dt, 16, WORLD - 16);
    B.py = clamp(B.py + my * 155 * dt, 16, WORLD - 16);
    if (mx) B.face = mx > 0 ? 1 : -1;
    B.moving = Math.hypot(mx, my) > 0.1 ? B.moving + dt : 0;
    B.iframe = Math.max(0, B.iframe - dt);
    B.hurtFx = Math.max(0, B.hurtFx - dt);
    if (B.moving && Math.random() < dt * 10) B.parts.push({ x: B.px + rand(-6, 6), y: B.py + 20, vx: rand(-15, 15), vy: rand(-20, -5), life: 0.35, t: 0, color: '#ffffff40', size: 3, g: 0 });

    updateSlashes(dt);

    // 스킬 게이지
    if (B.ending <= 0) B.charge = Math.min(1, B.charge + dt / SKILL_CHARGE);
    B.skillFx = Math.max(0, B.skillFx - dt);

    // 콤보
    if (B.comboT > 0) { B.comboT -= dt; if (B.comboT <= 0) B.combo = 0; }

    if (B.ending <= 0 && B.t >= B.dur) {
      B.ending = 1.8;
      for (const e of B.enemies) burst(e.x, e.y, '#ffffff', 6, 120);
      B.enemies.length = 0;
      banner('스테이지 클리어!', '남은 픽셀을 모읍니다', 1700);
    }

    if (B.ending <= 0) {
      B.spawnT -= dt;
      const d = stageDef(S.stage);
      const interval = Math.max(0.22, (0.85 - S.stage * 0.06) * (d.boss ? 1.5 : 1));
      if (B.spawnT <= 0 && B.enemies.length < 80) {
        B.spawnT = interval;
        const k = 1 + Math.floor(B.t / 12);
        for (let i = 0; i < k; i++) spawnEnemy(pickEnemy(S.stage));
      }
      // 황금 슬라임
      B.goldT -= dt;
      if (B.goldT <= 0 && B.golds < 2) {
        B.golds++;
        B.goldT = rand(14, 22);
        const a = Math.random() * Math.PI * 2;
        spawnEnemy('goldslime', clamp(B.px + Math.cos(a) * 130, 30, WORLD - 30), clamp(B.py + Math.sin(a) * 130, 30, WORLD - 30));
        banner('황금 슬라임!', '도망치기 전에 잡으세요', 1300);
      }
    }

    S.weapons.forEach((w, k) => {
      B.fireT[k] -= dt;
      if (B.fireT[k] <= 0 && B.ending <= 0) B.fireT[k] = fire(w, k) ? w.cd : 0.05;
    });

    B.orbitA += dt * 3.2;
    S.weapons.forEach((w, wi) => {
      if (!w.orbit) return;
      const rad = 52 + wi * 20;
      for (let k = 0; k < w.orbit; k++) {
        const a = B.orbitA * (wi % 2 ? -1 : 1) + (k / w.orbit) * Math.PI * 2;
        const ox = B.px + Math.cos(a) * rad, oy = B.py + Math.sin(a) * rad;
        for (const e of B.enemies) {
          if (e.dead || B.t - e.orbHit < 0.45) continue;
          if ((e.x - ox) ** 2 + (e.y - oy) ** 2 > (e.r + 10) ** 2) continue;
          e.orbHit = B.t;
          hurtEnemy(e, w.dmg * 0.6, w, { knock: true, fx: B.px, fy: B.py, noProc: true });
        }
      }
    });

    const newFrags = [];
    for (const b of B.bullets) {
      if (b.w.homing && !b.frag) {
        let tg = null, bd = 260 * 260;
        for (const e of B.enemies) { if (e.dead || b.hit.has(e)) continue; const d = (e.x - b.x) ** 2 + (e.y - b.y) ** 2; if (d < bd) { bd = d; tg = e; } }
        if (tg) {
          const want = Math.atan2(tg.y - b.y, tg.x - b.x);
          let diff = want - b.a; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          b.a += clamp(diff, -5 * dt, 5 * dt);
          const sp = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(b.a) * sp; b.vy = Math.sin(b.a) * sp;
        }
      }
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      for (const e of B.enemies) {
        if (e.dead || b.hit.has(e)) continue;
        const rr = e.r + 8;
        if ((e.x - b.x) ** 2 + (e.y - b.y) ** 2 > rr * rr) continue;
        b.hit.add(e);
        hurtEnemy(e, b.w.dmg * (b.frag ? 0.4 : 1) * (b.dmgMul || 1), b.w, { knock: !b.frag, fx: b.x - b.vx * 0.05, fy: b.y - b.vy * 0.05, noProc: b.frag });
        if (!b.frag && b.w.explode) shockwave(b.x, b.y, b.w.dmg * 0.6, b.w, e);
        if (!b.frag && b.w.split && !b.didSplit) {
          b.didSplit = true;
          for (let q = 0; q < b.w.split; q++) {
            const a = b.a + Math.PI + (q / b.w.split - 0.5) * 2.4 + Math.PI;
            newFrags.push({ w: b.w, frag: true, x: b.x, y: b.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, a, life: 0.35, pierce: 0, hit: new Set([e]) });
          }
        }
        if (b.pierce-- <= 0) { b.life = 0; break; }
      }
    }
    B.bullets = B.bullets.filter((b) => b.life > 0).concat(newFrags);

    for (const e of B.enemies) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt);
      e.spawnFx = Math.max(0, e.spawnFx - dt);
      if (e.burn > 0) {
        e.burn -= dt;
        e.hp -= e.burnDps * dt;
        if (Math.random() < dt * 10) B.parts.push({ x: e.x + rand(-8, 8), y: e.y - 4, vx: rand(-10, 10), vy: -50, life: 0.45, t: 0, color: Math.random() < 0.5 ? '#ff8a3a' : '#ffe45c', size: 3, g: 0 });
        if (e.hp <= 0) { killEnemy(e); continue; }
      }
      e.slow = Math.max(0, e.slow - dt);
      e.freeze = Math.max(0, (e.freeze || 0) - dt);
      const sp = e.freeze > 0 ? 0 : e.speed * (e.slow > 0 ? 0.45 : 1);
      let a = Math.atan2(B.py - e.y, B.px - e.x);
      if (e.def.flee) {
        a += Math.PI + Math.sin(B.t * 2 + e.ph) * 0.6;
        e.life -= dt;
        if (Math.random() < dt * 12) B.parts.push({ x: e.x + rand(-10, 10), y: e.y - rand(0, 20), vx: 0, vy: -30, life: 0.5, t: 0, color: '#fff3a0', size: 2, g: 0 });
        if (e.life <= 0) { killEnemy(e, true); continue; }
      }
      e.x = clamp(e.x + (Math.cos(a) * sp + e.kx) * dt, 10, WORLD - 10);
      e.y = clamp(e.y + (Math.sin(a) * sp + e.ky) * dt, 10, WORLD - 10);
      e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt);
      e.face = Math.cos(a) >= 0 ? 1 : -1;

      if (e.def.boss) {
        e.shootT -= dt;
        if (e.shootT <= 0) {
          const fl = e.type === 'flamelord';
          e.shootT = fl ? 1.9 : 2.6;
          const n = fl ? 14 : 10;
          const off = Math.random() * Math.PI;
          for (let i = 0; i < n; i++) {
            const ang = off + (i / n) * Math.PI * 2;
            B.ebullets.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 140, vy: Math.sin(ang) * 140, life: 5, dmg: e.dmg * 0.6, fl });
          }
          B.shake = Math.max(B.shake, 0.12);
        }
      }
      if (!e.def.flee && B.iframe <= 0 && (e.x - B.px) ** 2 + (e.y - B.py) ** 2 < (e.r + 12) ** 2) hurtPlayer(e.dmg);
    }
    B.enemies = B.enemies.filter((e) => !e.dead);

    for (const b of B.ebullets) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (B.iframe <= 0 && (b.x - B.px) ** 2 + (b.y - B.py) ** 2 < 15 * 15) { hurtPlayer(b.dmg); b.life = 0; }
    }
    B.ebullets = B.ebullets.filter((b) => b.life > 0);

    for (const d of B.drops) {
      d.t += dt;
      const dx = B.px - d.x, dy = B.py - d.y, dist = Math.hypot(dx, dy);
      if (dist < 100 && dist > 0) { d.x += (dx / dist) * 340 * dt; d.y += (dy / dist) * 340 * dt; }
      if (dist < 16) collect(d);
    }
    B.drops = B.drops.filter((d) => !d.got);

    for (const p of B.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.vx *= 0.96; }
    B.parts = B.parts.filter((p) => p.t < p.life);
    if (B.parts.length > 600) B.parts.splice(0, B.parts.length - 600);
    for (const t of B.texts) t.t += dt;
    B.texts = B.texts.filter((t) => t.t < 0.75);
    for (const l of B.bolts) l.t += dt;
    B.bolts = B.bolts.filter((l) => l.t < (l.big ? 0.3 : 0.16));
    for (const r of B.rings) r.t += dt;
    B.rings = B.rings.filter((r) => r.t < (r.dur || 0.3));
    B.freezeFx = Math.max(0, (B.freezeFx || 0) - dt);
    B.shake = Math.max(0, B.shake - dt);
    updateHud();
  }

  function collect(d) {
    if (d.got) return;
    d.got = true;
    B.loot[d.c] += DROP_VALUE;
    S.inv[d.c] += DROP_VALUE;
    S.collected += DROP_VALUE;
    for (let i = 0; i < 5; i++) B.parts.push({ x: B.px, y: B.py - 10, vx: rand(-60, 60), vy: rand(-90, -30), life: 0.3, t: 0, color: ELEMS[d.c].hex, size: 2, g: 200 });
  }

  function hurtPlayer(dmg) {
    if (B.ending > 0 || S.mode !== 'battle') return;
    S.hp -= dmg * (1 - B.armor);
    B.iframe = 0.7; B.shake = 0.25; B.hurtFx = 0.35;
    B.combo = 0; B.comboT = 0;
    burst(B.px, B.py, '#ff5a6e', 12);
    if (S.hp <= 0) { S.hp = 0; gameOver(); }
  }

  function finishStage() {
    for (const d of B.drops) collect(d);
    const gained = [1, 2, 3, 4].filter((k) => B.loot[k]).map((k) => `${ELEMS[k].name}+${B.loot[k]}`).join(' ');
    const before = slotsOpen();
    S.hp = Math.min(S.maxHp, S.hp + S.maxHp * 0.15);
    S.stage++;
    S.mode = 'forge';
    B = null;
    show('forge');
    refreshForge();
    if (slotsOpen() > before) { S.cur = slotsOpen() - 1; refreshForge(); toast(`무기 거치대 ${slotsOpen()}번 칸이 열렸어요! 새 무기를 그려 보세요`, true); }
    else toast(gained ? `획득 ${gained}` : '이번엔 픽셀을 못 주웠어요');
  }

  function gameOver() {
    S.mode = 'over';
    let best = S.stage + 1;
    try { best = Math.max(best, Number(localStorage.getItem(BEST_KEY) || 0)); localStorage.setItem(BEST_KEY, String(best)); } catch (err) { /* 저장 불가 */ }
    const top = S.weapons.slice().sort((a, b) => b.stars - a.stars)[0];
    $('over-name').textContent = top ? `${'★'.repeat(top.stars)} ${top.name}` : '';
    $('over-stats').innerHTML = `
      <div><span>도달 스테이지</span><b>${stageLabel(S.stage)}</b></div>
      <div><span>처치</span><b>${S.kills}</b></div>
      <div><span>최고 콤보</span><b>${S.bestCombo}</b></div>
      <div><span>모은 픽셀</span><b>${S.collected}</b></div>
      <div><span>도감</span><b>${dex.size} / ${TRAITS.length}</b></div>
      <div><span>최고 기록</span><b>${best}스테이지</b></div>`;
    drawWeaponTo($('over-weapon'), top, 12);
    $('over-code').textContent = encodeGrid(S.slots[Math.max(0, S.weapons.indexOf(top))] || S.slots[0]);
    show('over');
  }

  function updateHud() {
    if (!B) return;
    const sk = $('skill');
    const ready = B.charge >= 1;
    sk.style.setProperty('--p', (B.charge * 100).toFixed(1) + '%');
    sk.classList.toggle('ready', ready);
    const lbl = ready ? '스킬!' : Math.round(B.charge * 100) + '%';
    if (sk.dataset.v !== lbl) { sk.dataset.v = lbl; sk.querySelector('b').textContent = lbl; }
    $('hp-text').textContent = Math.ceil(S.hp);
    $('hud-kills').textContent = B.kills;
    const prog = B.dur === Infinity ? (B.boss ? 1 - Math.max(0, B.boss.hp) / B.boss.maxHp : 1) : Math.min(1, B.t / B.dur);
    $('prog-fill').style.width = (prog * 100).toFixed(1) + '%';
    $('prog-fill').classList.toggle('boss', B.dur === Infinity);
    $('hud-stage').textContent = stageLabel(S.stage);
    if (B.dur === Infinity) $('hud-timer').textContent = B.boss && !B.boss.dead ? '보스전' : '처치!';
    else {
      const left = Math.max(0, Math.ceil(B.dur - B.t));
      $('hud-timer').textContent = `${(left / 60) | 0}:${String(left % 60).padStart(2, '0')}`;
    }
    const html = [1, 2, 3, 4].map((k) =>
      `<span><i style="background:${ELEMS[k].hex}"></i>${S.inv[k]}${B.loot[k] ? `<em>+${B.loot[k]}</em>` : ''}</span>`).join('');
    if (html !== updateHud.last) { $('hud-loot').innerHTML = html; updateHud.last = html; }
    const cb = $('combo');
    if (B.combo >= 5) {
      cb.classList.remove('hidden');
      const txt = `${B.combo} 콤보`;
      if (cb.dataset.v !== txt) {
        cb.dataset.v = txt;
        cb.innerHTML = `<b>${txt}</b><small>픽셀 확률 +${Math.round(Math.min(0.35, B.combo * 0.01) * 100)}%</small>`;
        cb.style.animation = 'none'; void cb.offsetWidth; cb.style.animation = '';
      }
      cb.style.opacity = Math.min(1, B.comboT / 0.6);
    } else cb.classList.add('hidden');
  }

  // =====================================================================
  // 그리기
  // =====================================================================
  function drawSprite(sp, x, y, facing, flash, sx, sy, alpha) {
    const img = flash ? sp.flash : sp.img;
    const w = img.width, h = img.height;
    ctx.save();
    ctx.globalAlpha = 0.28 * (alpha == null ? 1 : alpha);
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(x, y + h * 0.46, w * 0.34, Math.max(3, h * 0.08), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.translate(x, y + h / 2);
    ctx.scale((facing < 0 ? -1 : 1) * (sx || 1), sy || 1);
    ctx.drawImage(img, -w / 2 | 0, -h | 0);
    ctx.restore();
  }

  function drawWorld(cx, cy) {
    const th = THEMES[B.theme];
    ctx.fillStyle = th.void;
    ctx.fillRect(0, 0, W, H);
    const pat = ctx.createPattern(themeTile(B.theme), 'repeat');
    ctx.save();
    ctx.translate(-Math.round(cx), -Math.round(cy));
    ctx.fillStyle = pat;
    const x0 = Math.max(0, cx), y0 = Math.max(0, cy);
    ctx.fillRect(x0, y0, Math.min(WORLD, cx + W) - x0, Math.min(WORLD, cy + H) - y0);
    ctx.fillStyle = '#00000066';
    ctx.fillRect(0, 0, WORLD, 6); ctx.fillRect(0, WORLD - 6, WORLD, 6);
    ctx.fillRect(0, 0, 6, WORLD); ctx.fillRect(WORLD - 6, 0, 6, WORLD);
    ctx.restore();
    for (const d of B.decos) {
      const img = deco(d.k);
      const sx = d.x - cx, sy = d.y - cy;
      if (sx < -40 || sy < -40 || sx > W + 40 || sy > H + 40) continue;
      if (d.k === 'lava' || d.k === 'brazier') {
        ctx.globalAlpha = 0.12 + 0.06 * Math.sin(B.t * 4 + d.x);
        ctx.fillStyle = '#ff7a1a';
        ctx.beginPath(); ctx.arc(sx, sy - 4, 13, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.save();
      ctx.translate(Math.round(sx), Math.round(sy));
      if (d.f) ctx.scale(-1, 1);
      ctx.drawImage(img, -img.width / 2 | 0, -img.height | 0);
      ctx.restore();
    }
  }

  function render() {
    if (!B) return;
    const sp = sprites();
    let cx = B.px - W / 2, cy = B.py - H / 2;
    if (B.shake > 0) { cx += rand(-5, 5) * B.shake * 4; cy += rand(-5, 5) * B.shake * 4; }
    ctx.imageSmoothingEnabled = false;
    drawWorld(cx, cy);

    for (const d of B.drops) {
      const bob = Math.sin(d.t * 5) * 3;
      const x = Math.round(d.x - cx), y = Math.round(d.y - cy);
      ctx.globalAlpha = 0.25; ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.ellipse(x, y + 10, 6 - bob * 0.4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.22; ctx.fillStyle = ELEMS[d.c].hex;
      ctx.beginPath(); ctx.arc(x, y + bob, 12, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      const gi = gem(d.c);
      ctx.drawImage(gi, x - gi.width / 2, y - gi.height / 2 + bob);
      if (Math.sin(d.t * 3) > 0.94) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 4, y - 12 + bob, 2, 6); ctx.fillRect(x + 2, y - 10 + bob, 6, 2); }
    }

    // 충격파 고리
    for (const r of B.rings) {
      const dur = r.dur || 0.3, k = r.t / dur;
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = r.col || '#ffffff'; ctx.lineWidth = r.R ? 6 : 3;
      ctx.beginPath(); ctx.arc(r.x - cx, r.y - cy, r.R ? 20 + (r.R - 20) * Math.sqrt(k) : 20 + r.t * 200, 0, Math.PI * 2); ctx.stroke();
      if (r.R) { ctx.globalAlpha = (1 - k) * 0.25; ctx.fillStyle = r.col; ctx.fill(); }
    }
    ctx.globalAlpha = 1;

    const actors = B.enemies.map((e) => ({ y: e.y, e }));
    actors.push({ y: B.py, p: true });
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) {
      if (a.p) { drawPlayer(cx, cy, sp); continue; }
      const e = a.e;
      const ex = Math.round(e.x - cx), ey = Math.round(e.y - cy);
      const t = B.t * (e.slow > 0 ? 0.45 : 1) + e.ph;
      let sx = 1, sy = 1, oy = 0;
      const alpha = e.spawnFx > 0 ? 1 - e.spawnFx / 0.35 : 1;
      if (e.def.anim === 'hop') { const k = Math.abs(Math.sin(t * (e.def.flee ? 9 : 5))); oy = -k * 6; sy = 0.88 + k * 0.16; sx = 1.1 - k * 0.12; }
      else if (e.def.anim === 'flap') { oy = -14 + Math.sin(t * 14) * 3; sy = 0.82 + Math.abs(Math.sin(t * 14)) * 0.22; }
      else if (e.def.anim === 'walk') { oy = -Math.abs(Math.sin(t * 7)) * 3; sx = 1 + Math.sin(t * 7) * 0.03; }
      else if (e.def.anim === 'float') { oy = -10 + Math.sin(t * 2) * 5; }
      const s = sp[e.type];
      const h = s.img.height;
      if (e.type === 'goldslime') {
        ctx.globalAlpha = 0.25 + 0.1 * Math.sin(B.t * 8); ctx.fillStyle = '#ffe45c';
        ctx.beginPath(); ctx.arc(ex, ey - h / 2 + oy, h * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
      if (e.type === 'skeleton' && Math.random() < 0.15) { ctx.fillStyle = '#ffe45c'; ctx.fillRect(ex + rand(-12, 12), ey - h / 2 + rand(-14, 14), 2, 6); }
      if (e.type === 'flamelord') {
        ctx.globalAlpha = 0.3; ctx.fillStyle = '#ff6a1a';
        ctx.beginPath(); ctx.arc(ex, ey - h / 2 + oy, h * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        if (Math.random() < 0.5) B.parts.push({ x: e.x + rand(-26, 26), y: e.y - h * 0.8 + oy, vx: 0, vy: -60, life: 0.5, t: 0, color: Math.random() < 0.5 ? '#ff9a1a' : '#ffe45c', size: 4, g: 0 });
      }
      if (e.elite) {
        ctx.globalAlpha = 0.35 + 0.15 * Math.sin(B.t * 6); ctx.strokeStyle = '#ff4a6a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(ex, ey + 2, h * 0.6, h * 0.2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      }
      drawSprite(s, ex, ey - h * e.size / 2 + oy, e.face, e.flash > 0, sx * e.size, sy * e.size, alpha);
      if (e.slow > 0) {
        ctx.fillStyle = '#9fe0ff';
        for (let k = 0; k < 3; k++) ctx.fillRect(ex - 10 + k * 9, ey - h + 2 + oy + ((B.t * 20 + k * 5) % 8), 2, 2);
      }
      if (e.hp < e.maxHp && !e.def.boss) {
        ctx.fillStyle = OUTLINE; ctx.fillRect(ex - 13, ey - h - 10 + oy, 26, 5);
        ctx.fillStyle = e.def.flee ? '#ffe45c' : '#ff5a6e'; ctx.fillRect(ex - 12, ey - h - 9 + oy, 24 * Math.max(0, e.hp / e.maxHp), 3);
      }
    }

    // 수호 고리
    S.weapons.forEach((w, wi) => {
      if (!w.orbit) return;
      const rad = 52 + wi * 20;
      for (let k = 0; k < w.orbit; k++) {
        const a = B.orbitA * (wi % 2 ? -1 : 1) + (k / w.orbit) * Math.PI * 2;
        const ox = B.px - cx + Math.cos(a) * rad, oy = B.py - cy - 10 + Math.sin(a) * rad;
        const s = w.sprite, k2 = Math.min(0.6, 30 / Math.max(s.width, s.height));
        ctx.save();
        ctx.translate(ox, oy);
        ctx.globalAlpha = 0.22; ctx.fillStyle = ELEMS[ELEM_ID[w.elem]].hex;
        ctx.beginPath(); ctx.arc(0, 0, Math.max(s.width, s.height) * k2 * 0.6, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.rotate(a * 2);
        ctx.drawImage(s, -s.width * k2 / 2, -s.height * k2 / 2, s.width * k2, s.height * k2);
        ctx.restore();
      }
    });

    for (const b of B.bullets) {
      const bx = b.x - cx, by = b.y - cy;
      if (b.kind === 'bullet') {
        const col = b.w.elem === 'steel' ? '#fff3a0' : ELEMS[ELEM_ID[b.w.elem]].hex;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(b.a);
        ctx.fillStyle = OUTLINE; ctx.fillRect(-9, -3, 16, 6);
        ctx.globalAlpha = 0.5; ctx.fillStyle = col; ctx.fillRect(-20, -1, 12, 2); ctx.globalAlpha = 1;
        ctx.fillStyle = col; ctx.fillRect(-8, -2, 14, 4);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, -1, 5, 2);
        ctx.restore();
        continue;
      }
      if (b.kind === 'arrow') {
        const ai = arrowSprite(b.w.elem);
        ctx.save(); ctx.translate(bx, by); ctx.rotate(b.a);
        ctx.drawImage(ai, -ai.width / 2, -ai.height / 2);
        ctx.restore();
        continue;
      }
      if (b.kind === 'orb') {
        const col = ELEMS[ELEM_ID[b.w.elem]].hex;
        const pulse = 1 + Math.sin(B.t * 20 + b.x) * 0.15;
        ctx.globalAlpha = 0.3; ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(bx, by, 13 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = OUTLINE;
        ctx.fillRect(bx - 7, by - 5, 14, 10); ctx.fillRect(bx - 5, by - 7, 10, 14);
        ctx.fillStyle = col; ctx.fillRect(bx - 6, by - 4, 12, 8); ctx.fillRect(bx - 4, by - 6, 8, 12);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - 3, by - 3, 4, 4);
        if (Math.random() < 0.5) B.parts.push({ x: b.x, y: b.y, vx: rand(-20, 20), vy: rand(-20, 20), life: 0.3, t: 0, color: col, size: 3, g: 0 });
        continue;
      }
      const img = b.w.sprite;
      const fs = b.frag ? 0.4 : 1;
      for (let k = 2; k >= 0; k--) {
        ctx.save();
        ctx.globalAlpha = k === 0 ? 1 : 0.22 / k;
        ctx.translate(b.x - cx - b.vx * 0.02 * k, b.y - cy - b.vy * 0.02 * k);
        ctx.rotate(b.a - b.w.fwd);
        ctx.drawImage(img, -img.width * fs / 2, -img.height * fs / 2, img.width * fs, img.height * fs);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;

    for (const s of B.slashes) drawSlash(s, cx, cy);

    for (const b of B.ebullets) {
      const x = Math.round(b.x - cx), y = Math.round(b.y - cy);
      ctx.fillStyle = OUTLINE; ctx.fillRect(x - 7, y - 7, 14, 14);
      ctx.fillStyle = b.fl ? '#ff7a1a' : '#8f8a80'; ctx.fillRect(x - 6, y - 6, 12, 12);
      ctx.fillStyle = b.fl ? '#ffe45c' : '#c8c2b6'; ctx.fillRect(x - 4, y - 4, 6, 4);
    }

    for (const l of B.bolts) {
      const R = rng(l.seed | 0);
      const steps = 6;
      let px = l.x1 - cx, py = l.y1 - cy;
      for (let i = 1; i <= steps; i++) {
        const nx = l.x1 + (l.x2 - l.x1) * (i / steps) - cx + (i < steps ? (R() - 0.5) * 22 : 0);
        const ny = l.y1 + (l.y2 - l.y1) * (i / steps) - cy + (i < steps ? (R() - 0.5) * 22 : 0);
        ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = l.big ? 9 : 4;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
        ctx.strokeStyle = '#ffe45c'; ctx.lineWidth = l.big ? 4 : 2;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
        px = nx; py = ny;
      }
    }

    if (B.freezeFx > 0) { ctx.globalAlpha = B.freezeFx * 0.5; ctx.fillStyle = '#bff4ff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    for (const p of B.parts) {
      ctx.globalAlpha = 1 - p.t / p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - cx - p.size / 2), Math.round(p.y - cy - p.size / 2), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    const th = THEMES[B.theme];
    if (th.tint) { ctx.fillStyle = th.tint; ctx.fillRect(0, 0, W, H); }
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, '#00000000');
    vg.addColorStop(1, B.hurtFx > 0 ? `rgba(220,20,40,${0.3 + B.hurtFx})` : '#00000055');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    for (const t of B.texts) {
      const k = t.t / 0.75;
      ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      const pop = t.t < 0.08 ? 1.4 : 1;
      ctx.font = `bold ${Math.round((t.big ? 20 : 15) * pop)}px Galmuri11, Galmuri9, sans-serif`;
      const x = Math.round(t.x - cx), y = Math.round(t.y - cy - t.t * 36);
      ctx.fillStyle = OUTLINE;
      for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 3], [1, 3]]) ctx.fillText(t.txt, x + ox, y + oy);
      ctx.fillStyle = t.color;
      ctx.fillText(t.txt, x, y);
    }
    ctx.globalAlpha = 1;

    // 화면 밖 황금 슬라임 화살표
    for (const e of B.enemies) {
      if (!e.def.flee) continue;
      const sx = e.x - cx, sy = e.y - cy;
      if (sx > 10 && sy > 10 && sx < W - 10 && sy < H - 10) continue;
      const a = Math.atan2(sy - H / 2, sx - W / 2);
      const ax = clamp(sx, 26, W - 26), ay = clamp(sy, 110, H - 70);
      ctx.save();
      ctx.translate(ax, ay); ctx.rotate(a);
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(B.t * 10);
      ctx.fillStyle = OUTLINE;
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -11); ctx.lineTo(-10, 11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe45c';
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -8); ctx.lineTo(-7, 8); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    if (B.boss && !B.boss.dead) {
      const bw = Math.min(W - 40, 360), bx = (W - bw) / 2 | 0, by = H - 52;
      ctx.fillStyle = OUTLINE; ctx.fillRect(bx - 3, by - 3, bw + 6, 16);
      ctx.fillStyle = '#3a1020'; ctx.fillRect(bx, by, bw, 10);
      ctx.fillStyle = '#e0304a'; ctx.fillRect(bx, by, bw * Math.max(0, B.boss.hp / B.boss.maxHp), 10);
      ctx.fillStyle = '#ff8a9a'; ctx.fillRect(bx, by, bw * Math.max(0, B.boss.hp / B.boss.maxHp), 3);
      ctx.font = '13px Galmuri11, sans-serif';
      ctx.fillStyle = OUTLINE; ctx.fillText(B.boss.def.name, W / 2 + 1, by - 7);
      ctx.fillStyle = '#fff'; ctx.fillText(B.boss.def.name, W / 2, by - 8);
    }
  }

  const ARROWS = {};
  function arrowSprite(elem) {
    if (!ARROWS[elem]) {
      const rows = ['ff.........h..', '.ffsssssssshHh.', 'ff.........h..'];
      const pal = { f: '#ff5a5a', s: '#b07a44', h: ELEMS[ELEM_ID[elem]].hex, H: '#ffffff' };
      ARROWS[elem] = upscale(bake(15, 3, (r, c) => pal[rows[r][c]] || null), 2);
    }
    return ARROWS[elem];
  }

  function drawHeld(w, x, y, ang, scale) {
    const s = Math.min(scale, 40 / Math.max(w.sprite.width, w.sprite.height));
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang - w.fwd);
    ctx.drawImage(w.sprite, -w.sprite.width * s / 2, -w.sprite.height * s / 2, w.sprite.width * s, w.sprite.height * s);
    ctx.restore();
  }

  function drawSlash(s, cx, cy) {
    const k = s.t / s.dur, px = B.px - cx, py = B.py - cy - 10;
    const col = s.w.elem === 'steel' ? '#ffffff' : ELEMS[ELEM_ID[s.w.elem]].hex;
    if (s.kind === 'slash') {
      const e = 1 - (1 - k) * (1 - k);
      const half = s.w.arc / 2, from = s.a - half * s.dir, cur = from + s.w.arc * s.dir * e;
      // 초승달 궤적
      ctx.save();
      ctx.globalAlpha = 0.85 * (1 - k);
      ctx.strokeStyle = col; ctx.lineWidth = 12 * (1 - k * 0.5); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(px, py, s.w.range * 0.78, Math.min(from, cur), Math.max(from, cur));
      ctx.stroke();
      ctx.globalAlpha = 0.5 * (1 - k); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(px, py, s.w.range * 0.86, Math.min(from, cur), Math.max(from, cur)); ctx.stroke();
      ctx.restore();
      drawHeld(s.w, px + Math.cos(cur) * s.w.range * 0.42, py + Math.sin(cur) * s.w.range * 0.42, cur, 0.9);
    } else if (s.kind === 'slam') {
      const k2 = Math.min(1, k / 0.55);
      const ang = s.a - 1.6 * (1 - k2 * k2);
      const d = Math.hypot(s.x - B.px, s.y - B.py) * 0.6;
      drawHeld(s.w, px + Math.cos(ang) * d, py + Math.sin(ang) * d, ang, 1);
    } else if (s.kind === 'bash') {
      drawHeld(s.w, px + Math.cos(s.a) * (16 + 14 * Math.sin(k * Math.PI)), py + Math.sin(s.a) * (16 + 14 * Math.sin(k * Math.PI)), s.a, 0.8);
    }
  }

  function drawPlayer(cx, cy, sp) {
    const w = S.weapons[0];
    const blink = B.iframe > 0 && Math.floor(B.t * 20) % 2;
    const x = Math.round(B.px - cx), y = Math.round(B.py - cy);
    const bob = B.moving ? -Math.abs(Math.sin(B.moving * 12)) * 3 : Math.sin(B.t * 2.5) * 1;
    const h = sp.player.img.height;
    const behind = Math.sin(B.aim) < 0;
    const drawWeapon = () => {
      if (!w || B.slashes.some((s) => s.k === 0)) return;
      const gunKick = w.form === 'gun' && B.muzzle > 0 ? -3 : 0;
      const hx = x + Math.cos(B.aim) * (16 + gunKick), hy = y - h * 0.45 + bob + Math.sin(B.aim) * 12;
      drawHeld(w, hx, hy, B.aim, w.form === 'gun' || w.form === 'bow' ? 0.75 : 0.55);
      if (w.form === 'gun' && B.muzzle > 0) {
        ctx.fillStyle = '#fff3a0';
        const fx = hx + Math.cos(B.aim) * 18, fy = hy + Math.sin(B.aim) * 18;
        ctx.fillRect(fx - 5, fy - 5, 10, 10); ctx.fillStyle = '#ffffff'; ctx.fillRect(fx - 2, fy - 2, 4, 4);
      }
    };
    if (B.armor > 0) {
      ctx.globalAlpha = 0.18; ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y - h / 2 + bob, 26, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
    if (behind) drawWeapon();
    if (!blink) drawSprite(sp.player, x, y - h / 2 + bob, B.face, false);
    if (!behind) drawWeapon();
    // 발밑 체력바
    const hpk = clamp(S.hp / S.maxHp, 0, 1);
    ctx.fillStyle = OUTLINE; ctx.fillRect(x - 22, y + 12, 44, 8);
    ctx.fillStyle = '#4a1420'; ctx.fillRect(x - 20, y + 14, 40, 4);
    ctx.fillStyle = hpk > 0.5 ? '#5ae05a' : hpk > 0.25 ? '#ffc23a' : '#ff4a4a';
    ctx.fillRect(x - 20, y + 14, Math.round(40 * hpk), 4);
    ctx.fillStyle = '#ffffff66'; ctx.fillRect(x - 20, y + 14, Math.round(40 * hpk), 1);
  }

  // =====================================================================
  // 타이틀 화면 연출
  // =====================================================================
  const titleCv = $('title-art');
  const tctx = titleCv.getContext('2d');
  const titleWeapon = analyze(START_GRID);
  const sparks = [];
  function renderTitle(t) {
    const Wt = titleCv.width, Ht = titleCv.height;
    tctx.imageSmoothingEnabled = false;
    tctx.clearRect(0, 0, Wt, Ht);
    const glow = tctx.createRadialGradient(Wt / 2, Ht / 2, 10, Wt / 2, Ht / 2, Wt / 2);
    glow.addColorStop(0, `rgba(255,170,60,${0.35 + 0.08 * Math.sin(t * 3)})`);
    glow.addColorStop(1, 'rgba(255,120,40,0)');
    tctx.fillStyle = glow; tctx.fillRect(0, 0, Wt, Ht);
    const b = titleWeapon.baked;
    const sc = Math.floor((Wt * 0.8) / b.width);
    const y = Math.sin(t * 1.8) * 4;
    tctx.drawImage(b, (Wt - b.width * sc) / 2 | 0, ((Ht - b.height * sc) / 2 + y) | 0, b.width * sc, b.height * sc);
    if (Math.random() < 0.35) sparks.push({ x: Wt / 2 + rand(-40, 40), y: Ht * 0.6, vx: rand(-60, 60), vy: rand(-140, -60), t: 0 });
    for (const s of sparks) { s.t += 1 / 60; s.x += s.vx / 60; s.y += s.vy / 60; s.vy += 3; }
    while (sparks.length && sparks[0].t > 0.9) sparks.shift();
    for (const s of sparks) { tctx.fillStyle = s.t < 0.4 ? '#fff3a0' : '#ff9a1a'; tctx.fillRect(s.x | 0, s.y | 0, 3, 3); }
    // 주인공과 슬라임
    const sp = sprites();
    const hero = sp.player.img, sl = sp.slime.img;
    tctx.globalAlpha = 0.3; tctx.fillStyle = '#000';
    tctx.beginPath(); tctx.ellipse(52, Ht - 8, 22, 5, 0, 0, Math.PI * 2); tctx.fill();
    tctx.beginPath(); tctx.ellipse(Wt - 46, Ht - 8, 24, 5, 0, 0, Math.PI * 2); tctx.fill();
    tctx.globalAlpha = 1;
    const hb = Math.abs(Math.sin(t * 3)) * 3;
    tctx.drawImage(hero, 52 - hero.width * 1.5 / 2 | 0, Ht - 8 - hero.height * 1.5 - hb | 0, hero.width * 1.5, hero.height * 1.5);
    const k = Math.abs(Math.sin(t * 4.5)), sw = sl.width * 1.5 * (1.08 - k * 0.1), sh = sl.height * 1.5 * (0.9 + k * 0.14);
    tctx.save(); tctx.translate(Wt - 46, Ht - 8 - k * 8); tctx.scale(-1, 1);
    tctx.drawImage(sl, -sw / 2 | 0, -sh | 0, sw, sh); tctx.restore();
  }

  // =====================================================================
  // 루프
  // =====================================================================
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (S.mode === 'battle' && B) { update(dt); render(); }
    else if (S.mode === 'title') renderTitle(now / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  let best = null;
  try { best = localStorage.getItem(BEST_KEY); } catch (err) { /* 저장 불가 */ }
  $('best').textContent = `${best ? `최고 기록 ${best}스테이지 · ` : ''}도감 ${dex.size}/${TRAITS.length}`;
  // 픽셀 아이콘 (SVG)
  const ICONS = {
    skull: [['.wwwww.', 'wwwwwww', 'wxxwxxw', 'wxxwxxw', 'wwwxwww', '.wwwww.', '.w.w.w.'], { w: '#f4f0e6', x: '#2a1e3a' }],
    heart: [['.rr.rr.', 'rWrrrrr', 'rrrrrrr', 'rrrrrrd', '.rrrrd.', '..rrd..', '...d...'], { r: '#ff4a5e', W: '#ffd0d6', d: '#c02a40' }],
  };
  document.querySelectorAll('[data-icon]').forEach((el) => {
    const [rows, pal] = ICONS[el.dataset.icon];
    let r = '';
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]}"/>`; }));
    el.innerHTML = `<svg viewBox="-1 -1 9 9" shape-rendering="crispEdges"><g stroke="none">${r}</g></svg>`;
  });

  show('title');
  if (location.search.includes('sheet')) window.__dbg = { sprites, deco, THEMES, themeTile, analyze, START_GRID };
})();
