// ===== 저승탑 스킬 아이콘 (도트) =====
// 18x18 도트: 누르는 스킬은 둥근 네모 틀, 강화(늘 켜짐)는 동그란 메달 · 그림은 12x12, 바깥선은 자동
const SkillIcon = (() => {
  const N = 18, Z = 4, cache = {};
  // 틀 색: [밝은 테두리, 바탕 위, 바탕 아래, 어두운 아래, 그림 밝은색 a, 그림 중간색 b, 그림 어두운색 c]
  const TH = {
    sweep: ['#d8ccff', '#5a3ad0', '#3a2498', '#1a0e48', '#b8a8ff', '#7a5aff', '#3a2a8a'], shield: ['#c8f4ff', '#1a8ac8', '#10609a', '#062a48', '#8ae8ff', '#3ab0e8', '#1a6a9a'],
    freeze: ['#e0f0ff', '#3a6ad8', '#24489a', '#0a1848', '#a8d0ff', '#6a9aff', '#2a4a9a'], rapid: ['#fff2b0', '#d89010', '#9a5a08', '#4a2a04', '#fff070', '#ffc020', '#a06008'],
    spirit: ['#ffd8a0', '#d8401a', '#9a2410', '#4a0a06', '#ffb04a', '#ff6a1a', '#a02a0a'], chain: ['#e8e8f8', '#5a5a78', '#3a3a50', '#16141e', '#e8e8f8', '#a8a8c0', '#5a5a70'],
    eye: ['#fff0c0', '#c08a10', '#8a5a08', '#3a1a04', '#ffe080', '#ff9a1a', '#a04a0a'], bomb: ['#ffc0a0', '#c82a3a', '#8a1424', '#3a0408', '#8a6aa8', '#4a3a68', '#1a0e24'],
    p_tap: ['#c8ffe0', '#2a9a5a', '#1a6a3a', '#062a18', '#e8fff0', '#a8e8c8', '#5aa080'], p_auto: ['#c8e4ff', '#2a6ad0', '#1a4a9a', '#06183a', '#c8e8ff', '#5aa8ff', '#2a5ad0'],
    p_boss: ['#fff0b0', '#b8800a', '#7a5008', '#3a2004', '#ffe070', '#ffc020', '#c87a10'], p_time: ['#ecdcff', '#7a4ac8', '#542e98', '#1e0e3a', '#ffffff', '#d8b8ff', '#8a5ad0'],
    p_tough: ['#f4e0c8', '#7a5a3a', '#54402a', '#2a1a0e', '#e8c8a0', '#c89a6a', '#6a4a2a'], p_imp: ['#ece8ff', '#4a3a7a', '#32285a', '#140e2a', '#ffffff', '#d8d0f0', '#8a80b0'],
    p_weak: ['#fff8d0', '#c09018', '#8a6a10', '#3a2a04', '#fff4c0', '#ffd34a', '#d02a3a'], p_cd: ['#d0ffff', '#1a9090', '#106868', '#062a2a', '#d0ffff', '#6ae8e8', '#2a9a9a'],
  };
  const FIX = { W: '#ffffff', Y: '#ffd34a', O: '#ff8a1a', R: '#e8303a', G: '#b8b8c8', B: '#8a5a2a', K: '#140c1a', X: '#ff5a9a', E: '#3aff8a' };
  // 그림 (12x12) — a b c 는 스킬 색, 나머지는 FIX 색
  const ART = {
    sweep: ['...WWWWWW...', '.WWaaaaaaWB.', 'WaabbbbbbBB.', 'Wab.....BB..', 'Wa.....BB...', 'W......BB...', '......BB....', '.....BB.....', '....BB......', '...BB.......', '..BB........', '..B.........'],
    shield: ['....WWWW....', '..WWaaaaWW..', '.WaaaaWaaaW.', '.WaaaaWaaaW.', '.WaWWWWWWaW.', '.WaaaaWaaaW.', '.WaaWWWWaaW.', '.WbaaaWaaaW.', '.WbbaaaaaaW.', '..WWbbaaWW..', '....WWWW....', '............'],
    freeze: ['.GGGGGGGGGG.', '..WaaaaaaW..', '..WYYYYYYW..', '...WYYYYW...', '....WYYW....', '.....WW.....', '.....WW.....', '....WaYW....', '...WaYYaW...', '..WYYYYYYW..', '.GGGGGGGGGG.', '............'],
    rapid: ['W.........aW', '.Wa......aW.', '..WY....YW..', '...YW..WY...', '....YWWY....', '.....WW.....', '....YWWY....', '...WY..YW...', '..YW....WY..', '.YW......aW.', 'Wa........aW', '............'],
    spirit: ['.....Y......', '.....OY.....', '....OYO.....', '..Y.OYYO.Y..', '..O.OYYO.O..', '.OYOOWYOOYO.', '.OYOOWWYOYO.', '.RYYOWWYOYR.', '.ROYWWWWYOR.', '..RYYWWYYR..', '...RRYYRR...', '....RRRR....'],
    chain: ['aaa.........', 'a.b.........', 'abba........', '..b.a.......', '...aabb.....', '.....a.b....', '.....abba...', '.......b.a..', '.......aab..', '........YYY.', '.......YKKY.', '.......YYYY.'],
    eye: ['............', 'Y....Y....Y.', '.Y..WWWW.Y..', '...WWWWWWW..', '..WWbbbbWWW.', '.WWbaKKabWW.', 'WWWbaKKabWWW', '.WWbaKKabWW.', '..WWbbbbWW..', '...WWWWWW...', '.Y..WWWW..Y.', 'Y....Y.....Y'],
    bomb: ['........Y.Y.', '.........Y..', '.......GBY.Y', '......GG....', '...KKKKK....', '..KccccaK...', '.KcccaWaaK..', '.KccXXccaK..', '.KccXXcccK..', '.KcccccccK..', '..KcccccK...', '...KKKKK....'],
    p_tap: ['.........WW.', '........WaW.', '.......WaW..', '......WaW...', '.....WaW....', '....WaW.....', '.Y.WaW......', '..YYW.......', '..BYY.......', '.BB..Y......', 'BB..........', '............'],
    p_auto: ['....bbbb....', '..bbWWbbbb..', '.bWWWbbbbbb.', '.bWWbbbbbbb.', 'aaaaaaaaaaaa', 'bbbbbbbbbbbb', '.bbbbbbbbbb.', '.bbbbbbbbcb.', '..bbbbbbcc..', '....bbcc....', '............', '............'],
    p_boss: ['............', '............', '.Y...Y...Y..', '.YY.YYY.YY..', '.YYYYWYYYY..', '.YYRYYEYXY..', '.YYYYYYYYY..', '.OOOOOOOOO..', '............', '............', '............', '............'],
    p_time: ['...WWWW...E.', '.WW....WWEEE', '.W...K..W.E.', 'W....K...W..', 'W....KKK.W..', 'W........W..', '.W......W...', '.WW....WW...', '...WWWW.....', '............', '............', '............'],
    p_tough: ['.BBBBBBBBBB.', '.BaaBaaaBaB.', '.BBBBBBBBBB.', '.BaBaaaBaaB.', '.BBBBBBBBBB.', '..BaaBaaaB..', '..BBBBBBBB..', '...BaaBaB...', '....BBBB....', '............', '............', '............'],
    p_imp: ['....WWWW....', '..WWWWWWWW..', '.WWWWWWWWWW.', '.WWKKWWKKWW.', '.WWKKWWKKWW.', '.WWWWWWWWWW.', '.WWWWXXWWWW.', '.WWWWWWWWWW.', '.WWWWWWWWWW.', '.WW.WW.WW.W.', '.W..W..W..W.', '............'],
    p_weak: ['..YYYYYYYY..', '..YccccccY..', '..YcYYYYcY..', '..YcYccYcY..', '..YcYYYYcY..', '..YcYccYcY..', '..YcYYYYcY..', '..YccccccY..', '..YYYYYYYY..', 'W........W..', '............', '............'],
    p_cd: ['...aaaaaa...', '.aa......a..', '.a..aaaa..a.', 'a..a....a.a.', 'a.a..aa.a.a.', 'a.a.a..aa.a.', 'a.a..aa...a.', 'a..a.....a..', '.a..aaaaa...', '.aa.........', '...aaaaaaa..', '............'],
  };
  function draw(id) {
    const T = TH[id], round = !id.startsWith('p_'), px = Array.from({ length: N }, () => Array(N).fill(null));
    // 틀 모양
    const inside = (x, y) => { if (round) { const cx = Math.min(x, N - 1 - x), cy = Math.min(y, N - 1 - y); return !(cx + cy < 3); } const dx = x - 8.5, dy = y - 8.5; return dx * dx + dy * dy <= 8.6 * 8.6; };
    const edge = (x, y) => inside(x, y) && (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1) || x === 0 || y === 0 || x === N - 1 || y === N - 1);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!inside(x, y)) continue;
      if (edge(x, y)) { px[y][x] = y > N * 0.6 ? T[2] : T[0]; continue; }
      const t = y / N, dith = (x + y) % 2;
      px[y][x] = t < 0.35 ? T[1] : t < 0.55 ? (dith ? T[1] : T[2]) : t < 0.8 ? T[2] : (dith ? T[2] : T[3]);
    }
    // 안쪽 어두운 선 (입체감)
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (inside(x, y) && !edge(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => edge(x + a, y + b))) px[y][x] = T[3];
    // 위쪽 반짝 광택
    [[4, 2], [5, 2], [3, 3]].forEach(([x, y]) => { if (inside(x, y) && !edge(x, y)) px[y][x] = '#ffffff'; });
    // 그림 + 자동 바깥선
    const A = ART[id];
    // 그림을 가운데로 (12x12 안에서 실제로 칠한 칸의 상자를 기준으로 맞춤 · 강화 메달 아이콘이 위로 치우치던 것)
    let x0 = 12, x1 = -1, y0 = 12, y1 = -1; for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) if (A[y][x] !== '.') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const ox = 3 + Math.floor((12 - (x1 - x0 + 1)) / 2) - x0, oy = 3 + Math.floor((12 - (y1 - y0 + 1)) / 2) - y0, col = c => c === 'a' ? T[4] : c === 'b' ? T[5] : c === 'c' ? T[6] : FIX[c];
    const has = (x, y) => y >= 0 && y < 12 && x >= 0 && x < 12 && A[y][x] !== '.';
    for (let y = -1; y <= 12; y++) for (let x = -1; x <= 12; x++) if (!has(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => has(x + a, y + b))) { const X = x + ox, Y = y + oy; if (px[Y] && px[Y][X] !== undefined && px[Y][X] !== null && inside(X, Y) && !edge(X, Y)) px[Y][X] = '#0c0814'; }
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) if (has(x, y)) px[y + oy][x + ox] = col(A[y][x]);
    const c = document.createElement('canvas'); c.width = c.height = N * Z; const g = c.getContext('2d');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (px[y][x]) { g.fillStyle = px[y][x]; g.fillRect(x * Z, y * Z, Z, Z); }
    return c;
  }
  function url(id) { if (cache[id]) return cache[id]; if (!TH[id]) return ''; return (cache[id] = draw(id).toDataURL()); }
  const img = (id, cls) => `<img class="sk-ic ${cls || ''}" src="${url(id)}" alt="">`;
  return { url, img };
})();
