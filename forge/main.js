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
  function bake(w, h, colorAt, opts) {
    opts = opts || {};
    const cv = document.createElement('canvas');
    cv.width = w + 2; cv.height = h + 2;
    const g = cv.getContext('2d');
    const at = (r, c) => (r < 0 || c < 0 || r >= h || c >= w ? null : colorAt(r, c));
    // 외곽선
    if (!opts.noOutline) {
      g.fillStyle = opts.outline || OUTLINE;
      for (let r = -1; r <= h; r++) for (let c = -1; c <= w; c++) {
        if (at(r, c)) continue;
        if (at(r - 1, c) || at(r + 1, c) || at(r, c - 1) || at(r, c + 1)) g.fillRect(c + 1, r + 1, 1, 1);
      }
    }
    // 채우기 + 음영
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      const col = at(r, c);
      if (!col) continue;
      let amt = Math.round((0.5 - r / h) * 18);
      if (!at(r - 1, c)) amt += 38;
      else if (!at(r - 2, c)) amt += 12;
      if (!at(r, c - 1)) amt += 14;
      if (!at(r + 1, c)) amt -= 40;
      if (!at(r, c + 1)) amt -= 16;
      g.fillStyle = shade(col, amt);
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
  const SPR_PLAYER = mirror([
    '......rr',
    '....rrrr',
    '...rRRrr',
    '..rrrrrr',
    '..rbbbbb',
    '..bLlbss',
    '..ssssss',
    '...ssssm',
    '....ssss',
    '......ss',
    '...cccaa',
    '..ccccaa',
    '.cccdaaa',
    '.cc.aaaa',
    '.ss.aAaa',
    '....aaaa',
    '....pppp',
    '....pp..',
    '....pp..',
    '...BBB..',
  ]);
  const SPR_SLIME = mirror([
    '......gg',
    '....gggg',
    '...ggggg',
    '..gggggg',
    '.ggggggg',
    '.ggeEggg',
    '.ggeeggg',
    'gggggggm',
    'gggggggg',
    'GGgggggg',
    '.GGGGGGG',
    '..GGGGGG',
  ]);
  const SPR_ICESLIME = mirror(['....c...', '...cC.c.', '...cc.cc']).concat(SPR_SLIME);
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
    player: { r: '#9a4a24', R: '#e08a46', b: '#2b2b36', L: '#e8f8ff', l: '#59a6e0', s: '#f4c48e', m: '#a0503a', c: '#3b6fd1', d: '#2a4f9c', a: '#86532c', A: '#b37a44', p: '#3d3656', B: '#2a2030' },
    slime: { g: '#5fd46c', G: '#2f9147', e: '#123018', E: '#ffffff', m: '#1f5a2a', W: '#eaffe2' },
    iceslime: { g: '#6cbcff', G: '#2f6fc8', e: '#0a1d3a', E: '#ffffff', m: '#173f7a', W: '#eaf6ff', c: '#bfeaff', C: '#ffffff' },
    firebat: { w: '#8c2219', b: '#e0402e', E: '#ffe45c', f: '#ffffff' },
    skeleton: { w: '#efe8cf', x: '#3a3428', E: '#ffe45c' },
    golem: { s: '#7f7a72', S: '#aaa49a', G: '#4fffd8', x: '#2a2826', m: '#68973f', c: '#4a4743' },
    flamelord: { f: '#ff9a1a', F: '#ffe45c', c: '#ffcf4a', r: '#d8382c', E: '#fff3a0', x: '#3a0804', d: '#43181a', D: '#7a3024', o: '#ffb02e' },
  };
  const HI = [[2, 5, 'W'], [2, 6, 'W'], [3, 4, 'W']];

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
  const DECO = {};
  function deco(name) {
    if (!DECO[name]) {
      const [rows, pal] = DECO_SPEC[name];
      DECO[name] = upscale(bake(Math.max(...rows.map((r) => r.length)), rows.length, (r, c) => pal[rows[r][c]] || null), 2);
    }
    return DECO[name];
  }

  const THEMES = {
    grass: { tones: ['#2f5a2e', '#356534', '#2a5229', '#3c6e38'], deco: ['tuft', 'tuft', 'flower', 'pinkflower', 'rock'], tint: null, void: '#10170f' },
    volcano: { tones: ['#2a1f1f', '#332424', '#241a1a', '#3c2a26'], deco: ['darkrock', 'darkrock', 'lava'], tint: 'rgba(255,90,30,0.10)', void: '#120806', cracks: '#ff6a1a' },
    cave: { tones: ['#3a3228', '#42392d', '#332c23', '#4a3f31'], deco: ['rock', 'rock', 'mushroom', 'bones'], tint: 'rgba(20,10,40,0.18)', void: '#0e0b08' },
    ice: { tones: ['#a9d4ec', '#b6dcf0', '#9ccbe6', '#c6e6f6'], deco: ['crystal', 'snow', 'snow', 'crystal'], tint: 'rgba(120,180,255,0.10)', void: '#0b1622', cracks: '#7fb4d8' },
    ruins: { tones: ['#55505e', '#5d5866', '#4d4856', '#625d6c'], deco: ['pillar', 'rubble', 'rubble', 'tuft'], tint: 'rgba(40,30,80,0.12)', void: '#0f0d14', tiles: '#3a3642' },
    castle: { tones: ['#3a1f1f', '#432424', '#331b1b', '#4a2a26'], deco: ['brazier', 'bones', 'darkrock'], tint: 'rgba(255,60,20,0.12)', void: '#0c0505', tiles: '#241212' },
  };
  const tileCache = {};
  function themeTile(key) {
    if (tileCache[key]) return tileCache[key];
    const th = THEMES[key];
    const T = 64;
    const cv = document.createElement('canvas');
    cv.width = cv.height = T;
    const g = cv.getContext('2d');
    const R = rng(key.length * 977 + 13);
    g.fillStyle = th.tones[0];
    g.fillRect(0, 0, T, T);
    // 잔잔한 도트 노이즈
    for (let i = 0; i < 700; i++) {
      g.fillStyle = th.tones[1 + ((R() * 3) | 0)];
      const x = (R() * T) | 0, y = (R() * T) | 0;
      g.fillRect(x, y, R() < 0.3 ? 2 : 1, 1);
    }
    if (th.tiles) {
      g.fillStyle = th.tiles;
      for (let i = 0; i < T; i += 16) { g.fillRect(0, i, T, 1); }
      for (let r = 0; r < 4; r++) for (let x = (r % 2) * 8; x < T; x += 16) g.fillRect(x, r * 16, 1, 16);
    }
    if (key === 'grass') {
      for (let i = 0; i < 26; i++) {
        const x = (R() * T) | 0, y = (R() * T) | 0;
        g.fillStyle = '#4c8a42'; g.fillRect(x, y, 1, 2);
        g.fillStyle = '#5fae4a'; g.fillRect(x, y, 1, 1);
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
  // 무기 분석 — 그림이 곧 능력치 (16×16)
  // =====================================================================
  const N = 16;
  const idx = (r, c) => r * N + c;
  const inside = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const D8 = D4.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]);

  function analyze(g) {
    const el = [0, 0, 0, 0, 0];
    let n = 0;
    let r0 = N, r1 = -1, c0 = N, c1 = -1;
    for (let i = 0; i < N * N; i++) {
      if (!g[i]) continue;
      n++; el[ELEM_OF(g[i])]++;
      const r = (i / N) | 0, c = i % N;
      r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c);
    }
    if (n === 0) return null;

    // 조각 (대각선까지 이어진 덩어리)
    const seen = new Uint8Array(N * N);
    let comps = 0;
    for (let i = 0; i < N * N; i++) {
      if (!g[i] || seen[i]) continue;
      comps++;
      const st = [i]; seen[i] = 1;
      while (st.length) {
        const j = st.pop(), r = (j / N) | 0, c = j % N;
        for (const [dr, dc] of D8) {
          const rr = r + dr, cc = c + dc;
          if (inside(rr, cc) && g[idx(rr, cc)] && !seen[idx(rr, cc)]) { seen[idx(rr, cc)] = 1; st.push(idx(rr, cc)); }
        }
      }
    }

    // 빈 속 (테두리에서 닿을 수 없는 빈칸)
    const out = new Uint8Array(N * N);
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
    let enclosed = 0;
    for (let i = 0; i < N * N; i++) if (!g[i] && !out[i]) enclosed++;

    // 가장 긴 일자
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

    // 십자: 가운데 띠에 몰려 있고 네 귀퉁이는 비어 있는 모양
    let cross = false;
    const bh = r1 - r0 + 1, bw = c1 - c0 + 1;
    if (bh >= 5 && bw >= 5) {
      const cr = (r0 + r1) / 2, cc = (c0 + c1) / 2, band = Math.max(0.6, Math.min(bh, bw) / 6);
      let armIn = 0, armTot = 0, corner = 0, up = 0, dn = 0, lf = 0, rt = 0;
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const v = Math.abs(c - cc) <= band, h = Math.abs(r - cr) <= band, f = !!g[idx(r, c)];
        if (v || h) {
          armTot++;
          if (f) {
            armIn++;
            if (v && r < cr - band) up++;
            if (v && r > cr + band) dn++;
            if (h && c < cc - band) lf++;
            if (h && c > cc + band) rt++;
          }
        } else if (f) corner++;
      }
      cross = armIn / armTot > 0.6 && corner <= n * 0.12 && up >= 2 && dn >= 2 && lf >= 2 && rt >= 2;
    }

    // 대칭 (좌우/상하, 모양 기준, 약간의 오차 허용)
    let mLR = 0, mTB = 0;
    const cmid = c0 + c1, rmid = r0 + r1;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const f = !!g[idx(r, c)];
      if (f !== !!g[idx(r, cmid - c)]) mLR++;
      if (f !== !!g[idx(rmid - r, c)]) mTB++;
    }
    const tol = Math.max(1, Math.floor(n * 0.04));
    const sym = n >= 8 && (mLR <= tol || mTB <= tol);

    const u = n / 4; // 8×8 시절 기준 환산
    const w = {
      n, el, comps, enclosed, line, cross, sym,
      dmg: 3 + u * 0.55,
      cd: 0.24 + u * 0.014,
      range: 320, speed: 440, pierce: 0, shots: 1, dirs: 1, orbit: 0, crit: 0.05,
      knock: 40 + u * 3,
      fire: el[2] / n, ice: el[3] / n, bolt: el[4] / n,
      tags: [],
    };
    let best = 1;
    for (const k of [2, 3, 4]) if (el[k] > el[best]) best = k;
    w.elem = ELEMS[best].key;

    if (line >= 9) {
      w.pierce = Math.floor((line - 7) / 2);
      w.range += 25 * (line - 8);
      w.speed += 90;
      w.tags.push({ cls: 'shape', t: `관통 ${w.pierce} · 일자 ${line}칸` });
    }
    if (cross) {
      w.dirs = 4; w.dmg *= 0.75;
      w.tags.push({ cls: 'shape', t: '사방 발사 · 십자' });
    } else if (comps >= 3) {
      w.shots = Math.min(comps, 7); w.dmg *= 0.7;
      w.tags.push({ cls: 'shape', t: `산탄 ${w.shots}발 · 조각 ${comps}개` });
    }
    if (enclosed >= 2) {
      w.orbit = Math.min(1 + Math.floor(enclosed / 8), 6);
      w.tags.push({ cls: 'shape', t: `수호 고리 ${w.orbit}개 · 빈 속 ${enclosed}칸` });
    }
    if (sym) {
      w.dmg *= 1.25; w.crit = 0.2;
      w.tags.push({ cls: 'shape', t: '균형 · 대칭 피해+25% 치명 20%' });
    }
    if (n >= 120) w.tags.push({ cls: '', t: '묵직함 · 넉백 강화' });
    if (n <= 24) w.tags.push({ cls: '', t: '가벼움 · 빠른 연사' });
    if (el[2]) w.tags.push({ cls: 'fire', t: `화상 ${Math.round(w.fire * 100)}%` });
    if (el[3]) w.tags.push({ cls: 'ice', t: `빙결 감속 ${Math.round(w.ice * 100)}%` });
    if (el[4]) w.tags.push({ cls: 'bolt', t: `연쇄 번개 ${Math.round(w.bolt * 100)}%` });
    w.dps = (w.dmg * w.shots * w.dirs) / w.cd;

    // 그림 → 도트 이미지 (외곽선 + 음영)
    const baked = bake(bw, bh, (r, c) => (g[idx(r + r0, c + c0)] ? PIX[g[idx(r + r0, c + c0)]] : null));
    w.baked = baked;
    const target = 26 + Math.sqrt(n) * 2.4;
    w.sprite = upscale(baked, Math.max(2, Math.round(target / Math.max(baked.width, baked.height))));
    return w;
  }

  // =====================================================================
  // 스테이지 / 적
  // =====================================================================
  const ENEMIES = {
    slime: { hp: 10, speed: 46, dmg: 8, r: 13, elem: null, drop: 1, anim: 'hop' },
    firebat: { hp: 7, speed: 88, dmg: 6, r: 12, elem: 'fire', drop: 2, anim: 'flap' },
    iceslime: { hp: 17, speed: 38, dmg: 10, r: 14, elem: 'ice', drop: 3, anim: 'hop' },
    skeleton: { hp: 22, speed: 56, dmg: 12, r: 14, elem: 'bolt', drop: 4, anim: 'walk' },
    golem: { hp: 520, speed: 40, dmg: 20, r: 34, elem: null, drop: 1, boss: true, name: '돌 골렘', anim: 'walk' },
    flamelord: { hp: 900, speed: 50, dmg: 22, r: 34, elem: 'fire', drop: 2, boss: true, name: '화염 군주', anim: 'float' },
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
  const stageScale = (s) => Math.pow(1.3, s);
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
    const g = new Array(N * N).fill(0);
    const set = (r, c, v) => { if (inside(r, c)) g[idx(r, c)] = v; };
    // 기본 검: 두 줄 칼날(밝은 날 + 어두운 날) + 코등이 + 손잡이
    set(0, 15, 1);
    for (let t = 0; t < 9; t++) { set(1 + t, 14 - t, 1); set(2 + t, 14 - t, 2); }
    for (const [r, c] of [[9, 3], [10, 4], [11, 5], [12, 6], [13, 7]]) set(r, c, 2);
    for (const [r, c] of [[12, 4], [13, 3], [14, 2]]) set(r, c, 2);
    set(15, 1, 1); set(14, 1, 1); set(15, 2, 1);
    return g;
  })();

  const S = {
    mode: 'title',
    inv: { 1: 0, 2: 0, 3: 0, 4: 0 },
    grid: START_GRID.slice(),
    stage: 0, weapon: null,
    hp: 100, maxHp: 100,
    kills: 0, collected: 0,
  };
  let B = null;

  function usedEl(e) { let k = 0; for (const v of S.grid) if (v && ELEM_OF(v) === e) k++; return k; }
  function availEl(e) { return S.inv[e] - usedEl(e); }

  window.addEventListener('resize', resize);
  resize();

  // =====================================================================
  // 대장간 UI
  // =====================================================================
  const gridCv = $('grid');
  const gctx = gridCv.getContext('2d');
  let selColor = 1;
  let tool = 'pen'; // pen | erase | fill
  let mirrorOn = false;
  let stroke = null;
  const undoStack = [];

  function drawForgeGrid() {
    const rect = gridCv.getBoundingClientRect();
    if (!rect.width) return;
    const px = Math.round(rect.width * DPR);
    if (gridCv.width !== px) { gridCv.width = gridCv.height = px; }
    const s = px / N;
    gctx.imageSmoothingEnabled = false;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      gctx.fillStyle = (r + c) % 2 ? '#1c1726' : '#211b2d';
      gctx.fillRect(c * s, r * s, s + 1, s + 1);
    }
    // 4칸마다 안내선
    gctx.fillStyle = '#ffffff10';
    for (let k = 4; k < N; k += 4) {
      gctx.fillRect(k * s - DPR / 2, 0, DPR, px);
      gctx.fillRect(0, k * s - DPR / 2, px, DPR);
    }
    // 외곽선이 들어간 실제 모습으로 칸을 그림
    const at = (r, c) => (inside(r, c) && S.grid[idx(r, c)] ? PIX[S.grid[idx(r, c)]] : null);
    gctx.fillStyle = OUTLINE;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (!at(r, c)) continue;
      gctx.fillRect(c * s - 2 * DPR, r * s - 2 * DPR, s + 4 * DPR, s + 4 * DPR);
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
      gctx.fillStyle = '#ffffff22';
      gctx.fillRect(c * s, r * s, s, Math.max(1, s * 0.14));
    }
    if (mirrorOn) {
      gctx.fillStyle = '#ffcf4acc';
      gctx.fillRect(px / 2 - DPR, 0, DPR * 2, px);
    }
  }

  function drawPreview() {
    const pv = $('preview');
    const p = pv.getContext('2d');
    p.imageSmoothingEnabled = false;
    p.clearRect(0, 0, pv.width, pv.height);
    const w = S.weapon;
    if (!w) return;
    const b = w.baked;
    const sc = Math.max(1, Math.floor(Math.min((pv.width - 8) / b.width, (pv.height - 8) / b.height)));
    const dw = b.width * sc, dh = b.height * sc;
    const grd = p.createRadialGradient(pv.width / 2, pv.height / 2, 4, pv.width / 2, pv.height / 2, pv.width / 2);
    grd.addColorStop(0, ELEMS[ELEM_ID[w.elem]].hex + '55');
    grd.addColorStop(1, '#00000000');
    p.fillStyle = grd;
    p.fillRect(0, 0, pv.width, pv.height);
    p.drawImage(b, (pv.width - dw) / 2 | 0, (pv.height - dh) / 2 | 0, dw, dh);
  }

  function cellFromEvent(e) {
    const rect = gridCv.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) / rect.width) * N);
    const r = Math.floor(((e.clientY - rect.top) / rect.height) * N);
    return inside(r, c) ? [r, c] : null;
  }

  function paintCell(r, c) {
    const i = idx(r, c);
    if (tool === 'erase') { S.grid[i] = 0; return true; }
    const cur = S.grid[i];
    if (cur === selColor) return true;
    const e = ELEM_OF(selColor);
    const free = availEl(e) + (cur && ELEM_OF(cur) === e ? 1 : 0);
    if (free <= 0) return false;
    S.grid[i] = selColor;
    return true;
  }

  function applyAt(rc) {
    if (!rc) return;
    const [r, c] = rc;
    const targets = [[r, c]];
    if (mirrorOn && N - 1 - c !== c) targets.push([r, N - 1 - c]);
    for (const [rr, cc] of targets) {
      if (!paintCell(rr, cc)) {
        if (!stroke.warned) { toast(`${ELEMS[ELEM_OF(selColor)].name} 픽셀이 부족해요`); stroke.warned = true; }
        break;
      }
    }
    refreshForge();
  }

  function floodFill(r, c) {
    const from = S.grid[idx(r, c)];
    const to = tool === 'erase' ? 0 : selColor;
    if (from === to) return;
    const st = [[r, c]], seen = new Set([idx(r, c)]);
    let short = false;
    while (st.length) {
      const [rr, cc] = st.shift();
      if (to && !paintCell(rr, cc)) { short = true; break; }
      if (!to) S.grid[idx(rr, cc)] = 0;
      for (const [dr, dc] of D4) {
        const nr = rr + dr, nc = cc + dc, k = idx(nr, nc);
        if (inside(nr, nc) && !seen.has(k) && S.grid[k] === from) { seen.add(k); st.push([nr, nc]); }
      }
    }
    if (short) toast('픽셀이 모자라서 일부만 채웠어요');
    refreshForge();
  }

  gridCv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const rc = cellFromEvent(e);
    if (!rc) return;
    undoStack.push(S.grid.slice());
    if (undoStack.length > 40) undoStack.shift();
    if (tool === 'fill') { floodFill(rc[0], rc[1]); return; }
    gridCv.setPointerCapture(e.pointerId);
    stroke = { warned: false };
    applyAt(rc);
  });
  gridCv.addEventListener('pointermove', (e) => { if (stroke) applyAt(cellFromEvent(e)); });
  const endStroke = () => { stroke = null; };
  gridCv.addEventListener('pointerup', endStroke);
  gridCv.addEventListener('pointercancel', endStroke);

  // 팔레트: 속성마다 밝은/어두운 두 칸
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
      b.addEventListener('click', () => { selColor = v; if (tool === 'erase') tool = 'pen'; refreshForge(); });
      grp.querySelector('.sws').appendChild(b);
      swatches[v] = b;
    }
    paletteEl.appendChild(grp);
    counts[e] = grp;
  }

  const setTool = (t) => { tool = t; refreshForge(); };
  $('t-pen').addEventListener('click', () => setTool('pen'));
  $('t-erase').addEventListener('click', () => setTool('erase'));
  $('t-fill').addEventListener('click', () => setTool('fill'));
  $('t-mirror').addEventListener('click', () => { mirrorOn = !mirrorOn; refreshForge(); });
  $('t-undo').addEventListener('click', () => {
    if (!undoStack.length) { toast('되돌릴 것이 없어요'); return; }
    S.grid = undoStack.pop();
    refreshForge();
  });
  $('t-clear').addEventListener('click', () => { undoStack.push(S.grid.slice()); S.grid.fill(0); refreshForge(); });

  // 무기 코드 (16×16, 연속 칸 압축)
  function encodeGrid(g) {
    let s = 'PX2-', i = 0;
    while (i < g.length) {
      let j = i;
      while (j < g.length && g[j] === g[i]) j++;
      s += String.fromCharCode(97 + g[i]) + (j - i > 1 ? j - i : '');
      i = j;
    }
    return s;
  }
  function decodeGrid(s) {
    const m = /^PX2-([a-i0-9]+)$/.exec(s);
    if (!m) return null;
    const out = [];
    const re = /([a-i])(\d*)/g;
    let t;
    while ((t = re.exec(m[1]))) {
      const v = t[1].charCodeAt(0) - 97, k = t[2] ? Number(t[2]) : 1;
      for (let q = 0; q < k; q++) out.push(v);
    }
    return out.length === N * N ? out : null;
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
  $('t-share').addEventListener('click', () => openModal('내 무기 코드 — 친구에게 보내 보세요', encodeGrid(S.grid), '복사', null));
  $('t-load').addEventListener('click', () => {
    openModal('친구의 무기 코드를 붙여넣으세요', '', '불러오기', (code) => {
      const g = decodeGrid(code.trim());
      if (!g) { toast('올바른 코드가 아니에요'); return false; }
      const need = [0, 0, 0, 0, 0];
      for (const v of g) if (v) need[ELEM_OF(v)]++;
      const lack = [];
      for (const e of [1, 2, 3, 4]) if (need[e] > S.inv[e]) lack.push(`${ELEMS[e].name} ${need[e] - S.inv[e]}`);
      if (lack.length) { toast(`픽셀 부족: ${lack.join(', ')}개`); return false; }
      undoStack.push(S.grid.slice());
      S.grid = g;
      refreshForge();
      toast('무기를 불러왔어요');
      return true;
    });
  });

  $('btn-go').addEventListener('click', () => {
    if (!S.weapon) { toast('픽셀을 하나 이상 찍어야 해요'); return; }
    startBattle();
  });

  function refreshForge() {
    for (const v in swatches) swatches[v].classList.toggle('sel', tool !== 'erase' && selColor === Number(v));
    for (const e of [1, 2, 3, 4]) {
      const a = availEl(e);
      const grp = counts[e];
      grp.querySelector('.cnt').textContent = `${a} / ${S.inv[e]}`;
      grp.classList.toggle('empty', a <= 0);
    }
    for (const t of ['pen', 'erase', 'fill']) $('t-' + t).classList.toggle('sel', tool === t);
    $('t-mirror').classList.toggle('sel', mirrorOn);

    S.weapon = analyze(S.grid);
    const w = S.weapon;
    const st = $('stats');
    if (!w) {
      st.innerHTML = '<div class="dim">빈 칸을 눌러 픽셀을 찍어 보세요</div>';
    } else {
      st.innerHTML = `
        <div class="row"><span>주 속성</span><b style="color:${ELEMS[ELEM_ID[w.elem]].hex}">${ELEM_NAME[w.elem]}</b></div>
        <div class="row"><span>공격력</span><b>${w.dmg.toFixed(1)}${w.shots > 1 ? ' ×' + w.shots : ''}${w.dirs > 1 ? ' ×4방향' : ''}</b></div>
        <div class="row"><span>공격 간격</span><b>${w.cd.toFixed(2)}초</b></div>
        <div class="row"><span>초당 피해</span><b>${w.dps.toFixed(0)}</b></div>`;
    }
    $('tags').innerHTML = w && w.tags.length
      ? w.tags.map((t) => `<span class="tag ${t.cls}">${t.t}</span>`).join('')
      : '<span class="dim small">일자 · 십자 · 빈 속 · 대칭 · 여러 조각 모양에 특성이 붙어요</span>';

    $('next-stage').textContent = stageLabel(S.stage);
    const d = stageDef(S.stage);
    const e = stageElem(S.stage);
    let hint = d.boss ? `보스 ${ENEMIES[d.boss].name}` : '';
    if (e) hint += `${hint ? ' · ' : ''}<span class="resist">${ELEM_NAME[e]} 저항</span> · <span class="weak">${ELEM_NAME[WEAK[e]]}에 약함</span>`;
    else if (!d.boss) hint = '특별한 약점 없음';
    $('next-hint').innerHTML = hint;
    $('forge-hp').textContent = `${Math.ceil(S.hp)}/${S.maxHp}`;
    $('forge-hp-fill').style.width = (S.hp / S.maxHp) * 100 + '%';
    drawForgeGrid();
    drawPreview();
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
    if (!battle) { $('joy').classList.add('hidden'); $('banner').classList.add('hidden'); }
  }

  let toastTimer = 0;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), 1700);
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
    S.inv = { 1: 60, 2: 0, 3: 0, 4: 0 };
    S.grid = START_GRID.slice();
    S.stage = 0;
    S.hp = S.maxHp = 100;
    S.kills = 0; S.collected = 0;
    // 테스트용: ?stage=3 처럼 열면 해당 스테이지부터 (픽셀 넉넉히 지급)
    const dbg = Number(new URLSearchParams(location.search).get('stage'));
    if (dbg > 1) { S.stage = dbg - 1; S.inv = { 1: 120, 2: 48, 3: 48, 4: 48 }; }
    selColor = 1; tool = 'pen'; mirrorOn = false; undoStack.length = 0;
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
      iframe: 0, fireT: 0, hurtFx: 0,
      enemies: [], bullets: [], ebullets: [], drops: [], parts: [], texts: [], bolts: [],
      orbitA: 0, loot: { 1: 0, 2: 0, 3: 0, 4: 0 },
      shake: 0, boss: null, ending: 0,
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
      dmg: def.dmg * Math.pow(1.12, S.stage),
      speed: def.speed * (1 + Math.min(S.stage, 10) * 0.03),
      r: def.r, elem: def.elem,
      burn: 0, burnDps: 0, slow: 0, flash: 0, kx: 0, ky: 0,
      orbHit: -9, shootT: 2.5, spawnFx: 0.35,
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
  function burst(x, y, color, n, spd, up) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = rand(30, spd || 160);
      B.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (up || 0), life: rand(0.3, 0.7), t: 0, color, size: Math.random() < 0.3 ? 4 : 2, g: 260 });
    }
  }
  function floatText(x, y, txt, color, big) { B.texts.push({ x: x + rand(-6, 6), y, txt, color, big, t: 0 }); }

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
        if (hit.has(e) || e.dead) continue;
        const d = (e.x - x) ** 2 + (e.y - y) ** 2;
        if (d < bd) { bd = d; best = e; }
      }
      if (!best) break;
      hit.add(best);
      B.bolts.push({ x1: x, y1: y, x2: best.x, y2: best.y, t: 0, seed: Math.random() * 1000 });
      x = best.x; y = best.y;
      hurtEnemy(best, base * 0.6, { noProc: true });
    }
  }

  function killEnemy(e) {
    if (e.dead) return;
    e.dead = true;
    S.kills++;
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
    } else if (Math.random() < 0.4) {
      B.drops.push({ x: e.x, y: e.y, c: e.def.drop, t: Math.random() * 3 });
    }
  }

  const DROP_VALUE = 3;

  function fire() {
    const w = S.weapon;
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
        B.bullets.push({ x: B.px, y: B.py - 6, vx: Math.cos(a) * w.speed, vy: Math.sin(a) * w.speed, a, spin: 0, life: w.range / w.speed, pierce: w.pierce, hit: new Set() });
      }
    }
    return true;
  }

  function update(dt) {
    const w = S.weapon;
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

    if (B.ending <= 0 && B.t >= B.dur) {
      B.ending = 1.8;
      for (const e of B.enemies) burst(e.x, e.y, '#ffffff', 6, 120);
      B.enemies.length = 0;
      banner('스테이지 클리어!', '남은 픽셀을 모읍니다', 1700);
    }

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

    B.fireT -= dt;
    if (B.fireT <= 0 && B.ending <= 0) B.fireT = fire() ? w.cd : 0.05;

    B.orbitA += dt * 3.2;
    if (w.orbit) {
      for (let k = 0; k < w.orbit; k++) {
        const a = B.orbitA + (k / w.orbit) * Math.PI * 2;
        const ox = B.px + Math.cos(a) * 52, oy = B.py + Math.sin(a) * 52;
        for (const e of B.enemies) {
          if (e.dead || B.t - e.orbHit < 0.45) continue;
          if ((e.x - ox) ** 2 + (e.y - oy) ** 2 > (e.r + 10) ** 2) continue;
          e.orbHit = B.t;
          hurtEnemy(e, w.dmg * 0.6, { knock: true, fx: B.px, fy: B.py, noProc: true });
        }
      }
    }

    for (const b of B.bullets) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      for (const e of B.enemies) {
        if (e.dead || b.hit.has(e)) continue;
        const rr = e.r + 8;
        if ((e.x - b.x) ** 2 + (e.y - b.y) ** 2 > rr * rr) continue;
        b.hit.add(e);
        hurtEnemy(e, w.dmg, { knock: true, fx: b.x - b.vx * 0.05, fy: b.y - b.vy * 0.05 });
        if (b.pierce-- <= 0) { b.life = 0; break; }
      }
    }
    B.bullets = B.bullets.filter((b) => b.life > 0);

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
      const sp = e.speed * (e.slow > 0 ? 0.45 : 1);
      const a = Math.atan2(B.py - e.y, B.px - e.x);
      e.x += (Math.cos(a) * sp + e.kx) * dt;
      e.y += (Math.sin(a) * sp + e.ky) * dt;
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
      if (B.iframe <= 0 && (e.x - B.px) ** 2 + (e.y - B.py) ** 2 < (e.r + 12) ** 2) hurtPlayer(e.dmg);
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
    for (const t of B.texts) t.t += dt;
    B.texts = B.texts.filter((t) => t.t < 0.75);
    for (const l of B.bolts) l.t += dt;
    B.bolts = B.bolts.filter((l) => l.t < 0.16);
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
    S.hp -= dmg;
    B.iframe = 0.7; B.shake = 0.25; B.hurtFx = 0.35;
    burst(B.px, B.py, '#ff5a6e', 12);
    if (S.hp <= 0) { S.hp = 0; gameOver(); }
  }

  function finishStage() {
    for (const d of B.drops) collect(d);
    const gained = [1, 2, 3, 4].filter((k) => B.loot[k]).map((k) => `${ELEMS[k].name}+${B.loot[k]}`).join(' ');
    S.hp = Math.min(S.maxHp, S.hp + S.maxHp * 0.3);
    S.stage++;
    S.mode = 'forge';
    B = null;
    show('forge');
    refreshForge();
    toast(gained ? `획득 ${gained}` : '이번엔 픽셀을 못 주웠어요');
  }

  function gameOver() {
    S.mode = 'over';
    let best = S.stage + 1;
    try { best = Math.max(best, Number(localStorage.getItem(BEST_KEY) || 0)); localStorage.setItem(BEST_KEY, String(best)); } catch (err) { /* 저장 불가 */ }
    $('over-stats').innerHTML = `
      <div><span>도달 스테이지</span><b>${stageLabel(S.stage)}</b></div>
      <div><span>처치</span><b>${S.kills}</b></div>
      <div><span>모은 픽셀</span><b>${S.collected}</b></div>
      <div><span>최고 기록</span><b>${best}스테이지</b></div>`;
    const ov = $('over-weapon'), oc = ov.getContext('2d');
    oc.imageSmoothingEnabled = false;
    oc.clearRect(0, 0, ov.width, ov.height);
    if (S.weapon) {
      const b = S.weapon.baked;
      const sc = Math.max(1, Math.floor(Math.min((ov.width - 12) / b.width, (ov.height - 12) / b.height)));
      oc.drawImage(b, (ov.width - b.width * sc) / 2 | 0, (ov.height - b.height * sc) / 2 | 0, b.width * sc, b.height * sc);
    }
    $('over-code').textContent = encodeGrid(S.grid);
    show('over');
  }

  function updateHud() {
    if (!B) return;
    $('hp-fill').style.width = (S.hp / S.maxHp) * 100 + '%';
    $('hp-text').textContent = `${Math.ceil(S.hp)} / ${S.maxHp}`;
    $('hud-stage').textContent = stageLabel(S.stage);
    if (B.dur === Infinity) $('hud-timer').textContent = B.boss && !B.boss.dead ? '보스전' : '처치!';
    else {
      const left = Math.max(0, Math.ceil(B.dur - B.t));
      $('hud-timer').textContent = `${(left / 60) | 0}:${String(left % 60).padStart(2, '0')}`;
    }
    const html = [1, 2, 3, 4].map((k) =>
      `<span><i style="background:${ELEMS[k].hex}"></i>${S.inv[k]}${B.loot[k] ? `<em>+${B.loot[k]}</em>` : ''}</span>`).join('');
    if (html !== updateHud.last) { $('hud-loot').innerHTML = html; updateHud.last = html; }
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
    const tile = themeTile(B.theme);
    const pat = ctx.createPattern(tile, 'repeat');
    ctx.save();
    ctx.translate(-Math.round(cx), -Math.round(cy));
    ctx.fillStyle = pat;
    const x0 = Math.max(0, cx), y0 = Math.max(0, cy);
    ctx.fillRect(x0, y0, Math.min(WORLD, cx + W) - x0, Math.min(WORLD, cy + H) - y0);
    // 경계 벽
    ctx.fillStyle = '#00000066';
    ctx.fillRect(0, 0, WORLD, 6); ctx.fillRect(0, WORLD - 6, WORLD, 6);
    ctx.fillRect(0, 0, 6, WORLD); ctx.fillRect(WORLD - 6, 0, 6, WORLD);
    ctx.restore();
    // 장식물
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
    const w = S.weapon;
    const sp = sprites();
    let cx = B.px - W / 2, cy = B.py - H / 2;
    if (B.shake > 0) { cx += rand(-5, 5) * B.shake * 4; cy += rand(-5, 5) * B.shake * 4; }
    ctx.imageSmoothingEnabled = false;
    drawWorld(cx, cy);

    // 픽셀 드롭 (반짝이는 큐브)
    for (const d of B.drops) {
      const bob = Math.sin(d.t * 5) * 3;
      const x = Math.round(d.x - cx), y = Math.round(d.y - cy);
      ctx.fillStyle = '#0006'; ctx.fillRect(x - 5, y + 6, 10, 3);
      ctx.fillStyle = OUTLINE; ctx.fillRect(x - 7, y - 7 + bob, 14, 14);
      ctx.fillStyle = ELEMS[d.c].hex; ctx.fillRect(x - 6, y - 6 + bob, 12, 12);
      ctx.fillStyle = shade(ELEMS[d.c].hex, -50); ctx.fillRect(x - 6, y + 2 + bob, 12, 4); ctx.fillRect(x + 2, y - 6 + bob, 4, 12);
      ctx.fillStyle = '#ffffffcc'; ctx.fillRect(x - 4, y - 4 + bob, 4, 2);
      if (Math.sin(d.t * 3) > 0.94) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 3, y - 10 + bob, 2, 6); ctx.fillRect(x + 1, y - 8 + bob, 6, 2); }
    }

    // 캐릭터 정렬해서 그리기
    const actors = B.enemies.map((e) => ({ y: e.y, e }));
    actors.push({ y: B.py, p: true });
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) {
      if (a.p) { drawPlayer(cx, cy, sp); continue; }
      const e = a.e;
      const ex = Math.round(e.x - cx), ey = Math.round(e.y - cy);
      const t = B.t * (e.slow > 0 ? 0.45 : 1) + e.ph;
      let sx = 1, sy = 1, oy = 0, alpha = e.spawnFx > 0 ? 1 - e.spawnFx / 0.35 : 1;
      if (e.def.anim === 'hop') { const k = Math.abs(Math.sin(t * 5)); oy = -k * 6; sy = 0.88 + k * 0.16; sx = 1.1 - k * 0.12; }
      else if (e.def.anim === 'flap') { oy = -14 + Math.sin(t * 14) * 3; sy = 0.82 + Math.abs(Math.sin(t * 14)) * 0.22; }
      else if (e.def.anim === 'walk') { oy = -Math.abs(Math.sin(t * 7)) * 3; sx = 1 + Math.sin(t * 7) * 0.03; }
      else if (e.def.anim === 'float') { oy = -10 + Math.sin(t * 2) * 5; }
      const s = sp[e.type];
      const h = s.img.height;
      // 속성 오라
      if (e.type === 'skeleton' && Math.random() < 0.15) { ctx.fillStyle = '#ffe45c'; ctx.fillRect(ex + rand(-12, 12), ey - h / 2 + rand(-14, 14), 2, 6); }
      if (e.type === 'flamelord') {
        ctx.globalAlpha = 0.3; ctx.fillStyle = '#ff6a1a';
        ctx.beginPath(); ctx.arc(ex, ey - h / 2 + oy, h * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        if (Math.random() < 0.5) B.parts.push({ x: e.x + rand(-26, 26), y: e.y - h * 0.8 + oy, vx: 0, vy: -60, life: 0.5, t: 0, color: Math.random() < 0.5 ? '#ff9a1a' : '#ffe45c', size: 4, g: 0 });
      }
      drawSprite(s, ex, ey - h / 2 + oy + h / 2 - h / 2, e.face, e.flash > 0, sx, sy, alpha);
      if (e.slow > 0) {
        ctx.fillStyle = '#9fe0ff';
        for (let k = 0; k < 3; k++) ctx.fillRect(ex - 10 + k * 9, ey - h + 2 + oy + ((B.t * 20 + k * 5) % 8), 2, 2);
      }
      if (e.burn > 0) { ctx.fillStyle = '#ff6a3d55'; ctx.fillRect(ex - 2, ey - h + oy, 4, 4); }
      if (e.hp < e.maxHp && !e.def.boss) {
        ctx.fillStyle = OUTLINE; ctx.fillRect(ex - 13, ey - h - 10 + oy, 26, 5);
        ctx.fillStyle = '#ff5a6e'; ctx.fillRect(ex - 12, ey - h - 9 + oy, 24 * Math.max(0, e.hp / e.maxHp), 3);
      }
    }

    // 수호 고리 (내 무기의 축소판이 돈다)
    if (w.orbit) {
      for (let k = 0; k < w.orbit; k++) {
        const a = B.orbitA + (k / w.orbit) * Math.PI * 2;
        const ox = B.px - cx + Math.cos(a) * 52, oy = B.py - cy - 10 + Math.sin(a) * 52;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(a * 2);
        const s = w.sprite, k2 = 0.45;
        ctx.globalAlpha = 0.22; ctx.fillStyle = ELEMS[ELEM_ID[w.elem]].hex;
        ctx.beginPath(); ctx.arc(0, 0, Math.max(s.width, s.height) * k2 * 0.6, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.drawImage(s, -s.width * k2 / 2, -s.height * k2 / 2, s.width * k2, s.height * k2);
        ctx.restore();
      }
    }

    // 내 그림이 날아간다 (잔상 포함)
    for (const b of B.bullets) {
      for (let k = 2; k >= 0; k--) {
        ctx.save();
        ctx.globalAlpha = k === 0 ? 1 : 0.22 / k;
        ctx.translate(b.x - cx - b.vx * 0.02 * k, b.y - cy - b.vy * 0.02 * k);
        ctx.rotate(b.a + Math.PI / 4);
        ctx.drawImage(w.sprite, -w.sprite.width / 2, -w.sprite.height / 2);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;

    for (const b of B.ebullets) {
      const x = Math.round(b.x - cx), y = Math.round(b.y - cy);
      ctx.fillStyle = OUTLINE; ctx.fillRect(x - 7, y - 7, 14, 14);
      ctx.fillStyle = b.fl ? '#ff7a1a' : '#8f8a80'; ctx.fillRect(x - 6, y - 6, 12, 12);
      ctx.fillStyle = b.fl ? '#ffe45c' : '#c8c2b6'; ctx.fillRect(x - 4, y - 4, 6, 4);
    }

    // 연쇄 번개 (도트 지그재그)
    for (const l of B.bolts) {
      const R = rng(l.seed | 0);
      const steps = 6;
      let px = l.x1 - cx, py = l.y1 - cy;
      for (let i = 1; i <= steps; i++) {
        const nx = l.x1 + (l.x2 - l.x1) * (i / steps) - cx + (i < steps ? (R() - 0.5) * 22 : 0);
        const ny = l.y1 + (l.y2 - l.y1) * (i / steps) - cy + (i < steps ? (R() - 0.5) * 22 : 0);
        ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
        ctx.strokeStyle = '#ffe45c'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
        px = nx; py = ny;
      }
    }

    for (const p of B.parts) {
      ctx.globalAlpha = 1 - p.t / p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - cx - p.size / 2), Math.round(p.y - cy - p.size / 2), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // 테마 색감 + 비네트
    const th = THEMES[B.theme];
    if (th.tint) { ctx.fillStyle = th.tint; ctx.fillRect(0, 0, W, H); }
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, '#00000000');
    vg.addColorStop(1, B.hurtFx > 0 ? `rgba(200,20,40,${0.25 + B.hurtFx})` : '#000000aa');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    for (const t of B.texts) {
      const k = t.t / 0.75;
      ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      const pop = t.t < 0.08 ? 1.4 : 1;
      ctx.font = `${Math.round((t.big ? 17 : 13) * pop)}px Galmuri11, Galmuri9, sans-serif`;
      const x = Math.round(t.x - cx), y = Math.round(t.y - cy - t.t * 36);
      ctx.fillStyle = OUTLINE;
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) ctx.fillText(t.txt, x + ox, y + oy);
      ctx.fillStyle = t.color;
      ctx.fillText(t.txt, x, y);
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

  function drawPlayer(cx, cy, sp) {
    const w = S.weapon;
    const blink = B.iframe > 0 && Math.floor(B.t * 20) % 2;
    const x = Math.round(B.px - cx), y = Math.round(B.py - cy);
    const bob = B.moving ? -Math.abs(Math.sin(B.moving * 12)) * 3 : Math.sin(B.t * 2.5) * 1;
    const h = sp.player.img.height;
    const behind = Math.sin(B.aim) < 0;
    const drawWeapon = () => {
      if (!w) return;
      ctx.save();
      ctx.translate(x + Math.cos(B.aim) * 16, y - h * 0.45 + bob + Math.sin(B.aim) * 12);
      ctx.rotate(B.aim + Math.PI / 4);
      const s = 0.55;
      ctx.drawImage(w.sprite, -w.sprite.width * s / 2, -w.sprite.height * s / 2, w.sprite.width * s, w.sprite.height * s);
      ctx.restore();
    };
    if (behind) drawWeapon();
    if (!blink) drawSprite(sp.player, x, y - h / 2 + bob, B.face, false);
    if (!behind) drawWeapon();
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
    const sc = Math.floor((Wt * 0.72) / b.width);
    const y = Math.sin(t * 1.8) * 4;
    tctx.drawImage(b, (Wt - b.width * sc) / 2 | 0, ((Ht - b.height * sc) / 2 + y) | 0, b.width * sc, b.height * sc);
    if (Math.random() < 0.35) sparks.push({ x: Wt / 2 + rand(-40, 40), y: Ht * 0.6, vx: rand(-60, 60), vy: rand(-140, -60), t: 0 });
    for (const s of sparks) { s.t += 1 / 60; s.x += s.vx / 60; s.y += s.vy / 60; s.vy += 3; }
    while (sparks.length && sparks[0].t > 0.9) sparks.shift();
    for (const s of sparks) { tctx.fillStyle = s.t < 0.4 ? '#fff3a0' : '#ff9a1a'; tctx.fillRect(s.x | 0, s.y | 0, 3, 3); }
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
  if (best) $('best').textContent = `최고 기록 ${best}스테이지`;
  show('title');
})();
