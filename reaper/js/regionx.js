// ===== 지역 콘텐츠 (맵 대개편 3차 · BAL.mapsOn 일 때만 보임) =====
// 숨은 장소(지역마다 상자 1개 · 계정당 1번) · 지역 이벤트(세계마다 다른 작은 사건 · 하루 횟수) · 지역 특산물(가끔 떨어짐 · 이어지는 부탁 재료 · 도감)
// · 이어지는 부탁(세계마다 지역 순서대로 · 마지막에 세계 완주 보상 계정당 1번)
// 기록: Game.S.rx = { h: {지역키:1}, sp: {지역키:개수}, spd: {지역키:1 처음 주움}, ch: {세계:마친 단계}, cd: {세계:1 완주 보상}, day, ev, spn }
// 보상은 기록 키(세계 · 지역 · 항목)로 한 번만 → 지나온 지역 왕복 · 재방문 · 윤회로 다시 받지 못함
// 특산물: [이름, 모양, 밝은 색, 어두운 색]
const RX_SP = {
  market: ['엿가락', 'stick', '#f0c878', '#b8803a'], pass: ['구름 산딸기', 'berry', '#e84860', '#7ac060'], bamboo: ['연잎 이슬', 'drop', '#8ad8ff', '#3a8a5a'], river: ['나루 조약돌', 'stone', '#b8c0d0', '#6a7488'],
  field: ['억새 이삭', 'grain', '#efe0a0', '#a08a50'], gate: ['귀문 쇠못', 'nail', '#b8b0b0', '#5a5050'], hell: ['유황 덩이', 'crystal', '#ffe040', '#c08010'], palace: ['명부 먹', 'block', '#5a5068', '#2a2032'],
  w1delta: ['갈대꽃', 'grain', '#e8dcc0', '#8a7a50'], w1stones: ['노을 단풍잎', 'leaf', '#ff7a40', '#c03a20'], w1pier: ['안개 진주', 'bead', '#eef4ff', '#9aa8c8'], w1lantern: ['연등 심지', 'wick', '#ffd060', '#a05a20'],
  w1falls: ['달빛 물방울', 'drop', '#c8e8ff', '#6a9ad8'], w1ice: ['얼음 조각', 'crystal', '#d8f4ff', '#7ab8d8'], w1mire: ['늪 연근', 'root', '#e8c8b0', '#8a5a4a'], w1mirror: ['거울 조각', 'crystal', '#f4f0ff', '#a090d0'], w1shore: ['피안 연꽃', 'flower', '#ffe080', '#d0a020'],
  w2lily: ['저승꽃 꽃잎', 'flower', '#f080b0', '#a03a6a'], w2shroom: ['빛버섯', 'mush', '#8af0d0', '#3a8a7a'], w2web: ['거미줄 실타래', 'ball', '#f0f0f8', '#9a9ab0'], w2cave: ['반딧불 수정', 'crystal', '#c8ff80', '#6aa030'],
  w2fox: ['여우 구슬', 'bead', '#ffb0e0', '#c05aa0'], w2temple: ['이끼 염주', 'bead', '#9ad070', '#4a6a3a'], w2roots: ['뿌리 새싹', 'shoot', '#a8e070', '#6a4a2a'], w2ginkgo: ['은행 열매', 'berry', '#f0d040', '#a08020'], w2sanct: ['정령 이슬', 'drop', '#b0ffe8', '#4ac0a0'],
  w3plaza: ['번호표', 'paper', '#f0e8d0', '#c04040'], w3archive: ['낡은 두루마리', 'scroll', '#e8d8b0', '#8a6a3a'], w3plaque: ['나무 명패', 'block', '#c89a60', '#6a4a2a'], w3prison: ['녹슨 열쇠', 'key', '#c8a868', '#6a5030'],
  w3court: ['판결 도장', 'block', '#e04848', '#7a2020'], w3market: ['엽전', 'coin', '#e8c050', '#8a6a20'], w3drill: ['깃발 조각', 'flag', '#e04848', '#f0e0c0'], w3scale: ['업의 깃털', 'feather', '#ffffff', '#a8b0c8'], w3throne: ['용상 금박', 'crystal', '#ffe070', '#c09020'],
  w4blade: ['칼날 조각', 'shard', '#dce4ec', '#6a7480'], w4frost: ['서리꽃', 'crystal', '#e0f8ff', '#88c8e8'], w4serpent: ['해독초', 'leaf', '#70d070', '#2a7a3a'], w4saw: ['톱니 조각', 'gear', '#b8b0a8', '#5a5048'],
  w4echo: ['메아리 돌', 'stone', '#c0a8d8', '#6a5a80'], w4forge: ['쇳물 방울', 'drop', '#ffa040', '#c04010'], w4dark: ['등잔 기름', 'drop', '#f0d080', '#8a6a30'], w4feast: ['쌀 한 줌', 'grain', '#f8f4e8', '#b0a890'], w4lotus: ['연화 씨앗', 'bead', '#f4c4d4', '#8a5a6a'],
  w5beach: ['구름 조개', 'shell', '#f8e8f0', '#c0a0b0'], w5coral: ['산호 가지', 'branch', '#ff7a8a', '#c03a4a'], w5jelly: ['해파리 빛', 'bead', '#c8a8ff', '#6a50c0'], w5whale: ['물보라 구슬', 'bead', '#a8e0ff', '#4a88c0'],
  w5star: ['별모래', 'star', '#fff0a0', '#c0a040'], w5rainbow: ['무지개 실', 'thread', '#ff6a6a', '#6a8aff'], w5peach: ['천도 꽃잎', 'flower', '#ffc0d0', '#e07090'], w5galaxy: ['까치 깃털', 'feather', '#3a3a4a', '#f0f0ff'], w5gate: ['윤회 구슬', 'bead', '#ffffff', '#a0c0ff'],
};
// 지역 사람 말투: 정해진 대사(하루 부탁 · 물건 받기 · 이어지는 부탁)를 그 사람 말투로 고름. 없으면 해요체 · 지역키:사람 번호
const RX_TONE = (() => { const t = {}, L = {
  hao: 'gate:0 hell:0 w1pier:0 w1falls:0 w1mirror:0 w1shore:0 w1stones:3 w2lily:0 w2roots:0 w2cave:3 w3plaque:0 w3prison:0 w3prison:1 w3market:0 w3scale:0 w3throne:0 w4echo:3 w4feast:4 w4lotus:0 w5whale:1',
  hage: 'market:0 market:3 pass:0 bamboo:2 gate:2 w1delta:0 w1stones:0 w1ice:0 w1mire:3 w2ginkgo:0 w4dark:3 w5star:3',
  ban: 'field:0 hell:3 w1mire:0 w2shroom:0 w2cave:0 w2sanct:0 w3plaque:2 w3drill:0 w4blade:0 w4frost:0 w4serpent:0 w4saw:0 w4saw:2 w4forge:0 w4dark:0 w4feast:0 w5beach:0 w5whale:0 w5star:0 w5gate:0' };
  for (const k in L) L[k].split(' ').forEach(x => { t[x] = k; }); return t; })();
// 지역 이벤트: 세계마다 하나 (그림 종류 · 이름 · 말 · 버튼)
const RX_EV = [
  { id: 'ssireum', name: '도깨비 씨름판', line: '「도깨비들이 씨름판을 벌였어요! 한 판 응원해 볼까요?」', btn: '응원하기', thx: '도깨비들이 신이 나서 혼불을 나눠 줬어요!' },
  { id: 'procession', name: '망자 행렬', line: '「망자 행렬이 나루로 건너가요. 길을 밝혀 주면 고마워할 거예요.」', btn: '길 밝혀 주기', thx: '망자들이 고개 숙여 인사하고 지나갔어요!' },
  { id: 'foxfire', name: '여우불', line: '「여우불이 숲길을 맴돌아요. 따라가 보면 무언가 떨어뜨릴지도 몰라요.」', btn: '따라가 보기', thx: '여우불이 사라진 자리에 혼불이 남았어요!' },
  { id: 'trial', name: '억울한 망자 재판', line: '「억울하다는 망자가 재판을 청하고 있어요. 사연을 들어 줄까요?」', btn: '사연 들어 주기', thx: '억울함이 풀린 망자가 웃으며 떠났어요!' },
  { id: 'pillar', name: '불기둥', line: '「땅에서 불기둥이 솟았어요! 안에 갇힌 혼을 꺼내 줄까요?」', btn: '혼 꺼내 주기', thx: '불기둥 속에서 혼을 무사히 꺼냈어요!' },
  { id: 'whale', name: '고래 물보라', line: '「혼 고래가 물보라를 뿜어요. 물보라 속에 혼불이 반짝여요.」', btn: '혼불 건지기', thx: '물보라 속 혼불을 건져 올렸어요!' },
];
// 이어지는 부탁: 세계마다 하나 (지역 순서대로 · 지역 첫 사람이 그 지역 특산물 3개를 부탁 · 다음 지역 첫 사람에게 이어짐)
const RX_CH = ['저승길 꾸러미', '삼도천 등불 잇기', '숲의 약속', '명부 탄원서', '나락의 참회록', '윤회의 선물'];

const Rx = (() => {
  const on = () => typeof BAL !== 'undefined' && !!BAL.mapsOn && typeof WORLDS !== 'undefined' && typeof Game !== 'undefined' && !!Game.S;
  const need = () => Math.max(1, BAL.chNeed || 3);
  function st() {
    const s = Game.S, ob = v => v && typeof v === 'object' && !Array.isArray(v); if (!ob(s.rx)) s.rx = {}; const r = s.rx; ['h', 'sp', 'spd', 'ch', 'cd'].forEach(k => { if (!ob(r[k])) r[k] = {}; });   // 깨진 저장(형식이 다른 칸)은 새로 만듦
    const d = typeof Ret !== 'undefined' ? Ret.day() : kstDay(); if (r.day !== d) { r.day = d; r.ev = 0; r.spn = 0; }
    return r;
  }
  const soulsH = h => (h > 0 ? Game.incomePerSec(true) * 3600 * h : 0);
  function pay(jade, tk, hrs) { const s = Game.S, souls = soulsH(hrs); if (jade) s.jade += jade; if (tk) s.tickets = (s.tickets || 0) + tk; if (souls > 0) Game.gain(souls); Game.save(); return { jade, tk, souls }; }
  const findL = key => { for (let w = 0; w < WORLDS.length; w++) { const i = WORLDS[w].findIndex(L => L && L.key === key); if (i >= 0) return { w, i, L: WORLDS[w][i] }; } return null; };

  // ---------- 숨은 장소 ----------
  const hideHas = key => !!(on() && st().h[key]);
  function hideFind(key) {
    if (!on() || !RX_SP[key] && !findL(key)) return null; const r = st(); if (r.h[key]) return null;
    r.h[key] = 1; if (typeof Life !== 'undefined' && Life.rdexMark) Life.rdexMark(key + ':h');
    return pay(BAL.rhJade || 0, BAL.rhTk || 0, BAL.rhHrs || 0);
  }
  // ---------- 지역 이벤트 ----------
  const evLeft = () => (on() ? Math.max(0, (BAL.revDay || 0) - st().ev) : 0);
  const evDef = w => RX_EV[Math.max(0, Math.min(RX_EV.length - 1, w | 0))];
  function evClaim() { if (!evLeft()) return null; st().ev++; const rn = typeof regionNow === 'function' ? regionNow() : null, m = rn && typeof Ret !== 'undefined' ? Ret.wkMul(rn.w) : 1; return pay(Math.round((BAL.revJade || 0) * m), 0, (BAL.revHrs || 0) * m); }
  // ---------- 특산물 ----------
  const spHave = key => (on() ? st().sp[key] || 0 : 0);
  const spCap = () => Math.max(need(), BAL.rspCap || 5);
  const spLeft = () => (on() ? Math.max(0, (BAL.rspDay || 0) - st().spn) : 0);
  const spCan = key => !!(on() && RX_SP[key] && spLeft() > 0 && spHave(key) < spCap());
  function spPick(key) {
    if (!spCan(key)) return null; const r = st(); r.sp[key] = (r.sp[key] || 0) + 1; r.spn++;
    if (!r.spd[key]) { r.spd[key] = 1; if (typeof Life !== 'undefined' && Life.rdexMark) Life.rdexMark(key + ':sp'); }
    Game.save(); return { name: RX_SP[key][0], n: r.sp[key] };
  }
  // ---------- 이어지는 부탁 ----------
  const chRegs = w => WORLDS[w].map((L, i) => (L ? i : -1)).filter(i => i >= 0);
  // 세계 w 의 지금 단계: { w, s(0부터), n(전체), i(지역), L, giver, have, need, last, done, open(그 지역에 갈 수 있음) }
  function chState(w) {
    if (!on() || !WORLDS[w]) return null; const r = st(), regs = chRegs(w), s = Math.min(r.ch[w] || 0, regs.length);
    if (s >= regs.length) return { w, s, n: regs.length, done: true, title: RX_CH[w] };
    const i = regs[s], L = WORLDS[w][i], nx = s + 1 < regs.length ? WORLDS[w][regs[s + 1]] : null;
    return { w, s, n: regs.length, i, L, key: L.key, giver: L.npcs && L.npcs[0], next: nx, have: spHave(L.key), need: need(), last: !nx, done: false, title: RX_CH[w], open: !!(Game.mapCan && Game.mapCan(w, i)) };
  }
  const chList = () => (on() ? WORLDS.map((_, w) => chState(w)).filter(c => c && !c.done && c.open) : []);
  // 지역 사람 k 가 지금 이어지는 부탁을 주는 사람인지
  function chAt(key, k) { if (!on() || k !== 0) return null; const f = findL(key); if (!f) return null; const c = chState(f.w); return c && !c.done && c.key === key ? c : null; }
  function chMark(key, k) { const c = chAt(key, k); return c ? (c.have >= c.need ? 3 : 1) : 0; }
  function chGive(w) {
    const c = chState(w); if (!c || c.done || !c.open || c.have < c.need) return null; const r = st();
    r.sp[c.key] = c.have - c.need; r.ch[w] = c.s + 1;
    const out = pay(BAL.chStepJade || 0, 0, 0); out.step = c.s + 1; out.n = c.n; out.c = c;
    if (c.last && !r.cd[w]) { r.cd[w] = 1; const f = pay(BAL.chJade || 0, BAL.chTk || 0, 0); out.fin = f; }
    return out;
  }
  // 오늘 보이는 숫자 (테스트 · 화면)
  const today = () => (on() ? { ev: st().ev, evMax: BAL.revDay || 0, sp: st().spn, spMax: BAL.rspDay || 0 } : null);

  // ---------- 그림 (특산물 · 숨은 상자) ----------
  const cache = {};
  function cnv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f((px, py, pw, ph, col) => { x.fillStyle = col; x.fillRect(px, py, pw, ph); }); return c; }
  // 9×9 특산물 (검은 테두리 + 밝은 색 + 어두운 색 + 흰 반짝)
  const SHAPE = {
    stick: [' kkk     ', ' kAAk    ', '  kAAk   ', '   kAAk  ', '    kAAk ', '     kBBk', '      kk '],
    berry: ['    kGk  ', '   kGGk  ', '  kkkkkk ', ' kAWAAAAk', ' kAAAAABk', ' kAAAABBk', '  kABBBk ', '   kkkk  '],
    drop: ['    k    ', '   kAk   ', '   kAk   ', '  kAWAk  ', ' kAWAAAk ', ' kAAAABk ', ' kAAABBk ', '  kBBBk  ', '   kkk   '],
    stone: ['         ', '  kkkkk  ', ' kAWAAAk ', 'kAAAAAABk', 'kAAAAABBk', ' kABBBBk ', '  kkkkk  '],
    grain: ['    k    ', '   kAk   ', '  kAWk   ', '   kAAk  ', '  kAAk   ', '   kABk  ', '    kGk  ', '    kGk  ', '    kGk  '],
    nail: ['  kkkkk  ', '  kAWAk  ', '  kkAkk  ', '   kAk   ', '   kAk   ', '   kBk   ', '   kBk   ', '    k    '],
    crystal: ['    k    ', '   kWk   ', '  kAWAk  ', ' kAAWAAk ', ' kAAAABk ', '  kAABk  ', '   kBk   ', '    k    '],
    block: ['  kkkkk  ', ' kAWAAAk ', ' kAAAAAk ', ' kAAAAAk ', ' kAAAABk ', ' kBBBBBk ', '  kkkkk  '],
    leaf: ['      kk ', '    kkAk ', '   kAWAk ', '  kAAAAk ', ' kAAABk  ', ' kABBk   ', ' kGkk    ', 'kGk      '],
    bead: ['         ', '   kkk   ', '  kWAAk  ', ' kWAAAAk ', ' kAAAABk ', ' kAAABBk ', '  kBBBk  ', '   kkk   '],
    wick: ['    k    ', '   kWk   ', '   kAk   ', '  kkGkk  ', '  kBBBk  ', ' kBBBBBk ', '  kkkkk  '],
    root: ['   kk    ', '  kAAk   ', ' kAWAAk  ', ' kAAAAk  ', '  kABAk  ', '   kAABk ', '    kBBk ', '     kk  '],
    flower: ['   k k   ', '  kAkAk  ', ' kAAWAAk ', '  kWYWk  ', ' kAAWAAk ', '  kBkBk  ', '   kGk   ', '   kGk   '],
    mush: ['  kkkkk  ', ' kAWAAAk ', 'kAAAWAAAk', 'kBBBBBBBk', ' kkkWkkk ', '   kWk   ', '   kWk   ', '   kkk   '],
    ball: ['   kkk   ', '  kWAAk  ', ' kAkAkAk ', ' kAAkAAk ', ' kAkAkBk ', '  kABBk  ', '   kkk   '],
    shoot: ['   k  k  ', '  kGk kGk', '  kGkkGk ', '   kGGk  ', '    kGk  ', '   kBBk  ', '  kBBBBk ', '   kkkk  '],
    paper: [' kkkkkkk ', ' kAAAAAk ', ' kABBBAk ', ' kAAAAAk ', ' kABBAAk ', ' kAAAAAk ', ' kkkkkkk '],
    scroll: [' kkkkkkk ', 'kBAAAAABk', ' kAkkkAk ', ' kAAAAAk ', ' kAkkAAk ', 'kBAAAAABk', ' kkkkkkk '],
    key: ['  kkk    ', ' kAWAk   ', ' kA kAk  ', ' kAAAk   ', '  kkAk   ', '   kAkk  ', '   kAAk  ', '   kBk   ', '    k    '],
    coin: ['   kkk   ', '  kAWAk  ', ' kAAAAAk ', ' kAkkkAk ', ' kAkkkBk ', ' kAAABBk ', '  kBBBk  ', '   kkk   '],
    flag: [' k       ', ' kkkkkk  ', ' kAAAAAk ', ' kAWAAk  ', ' kAAAAAk ', ' kkkkkk  ', ' kG      ', ' kG      ', ' k       '],
    feather: ['      kk ', '     kWk ', '    kWAk ', '   kWAAk ', '  kAAABk ', ' kAABBk  ', ' kGkkk   ', 'kGk      '],
    shard: ['     kk  ', '    kWAk ', '   kWAk  ', '  kAAk   ', ' kABk    ', ' kBk     ', '  k      '],
    gear: ['  k k k  ', ' kkAkAkk ', ' kAWAAAk ', 'kAAkkkAAk', ' kAkkkAk ', 'kAAkkkBBk', ' kkBBBkk ', '  k k k  '],
    shell: ['         ', '   kkk   ', '  kAWAk  ', ' kAkAkAk ', 'kAAkAkAAk', 'kBAkAkABk', ' kkBBBkk ', '   kkk   '],
    branch: [' k   k   ', 'kAk kAk k', ' kAkAk kAk', '  kAAkAk ', '   kAAk  ', '   kABk  ', '   kBBk  ', '  kkkkk  '],
    star: ['    k    ', '   kAk   ', 'kkkAWAkkk', ' kAAAAAk ', '  kAAAk  ', ' kAkkkAk ', ' kk   kk '],
    thread: ['   kkk   ', '  kAAAk  ', ' kRRRRRk ', ' kYYYYYk ', ' kGGGGGk ', ' kBBBBBk ', '  kPPPk  ', '   kkk   '],
  };
  function spImg(key) {
    if (cache['sp' + key]) return cache['sp' + key]; const d = RX_SP[key] || ['', 'bead', '#ffffff', '#a0a0a0'], rows = SHAPE[d[1]] || SHAPE.bead;
    const P = { k: '#0f0c18', A: d[2], B: d[3], W: '#ffffff', G: '#5aa84a', Y: '#ffe060', R: '#ff6a6a', P: '#c070ff' };
    return (cache['sp' + key] = cnv(10, 10, p => rows.forEach((row, y) => { for (let x = 0; x < row.length && x < 10; x++) { const ch = row[x]; if (P[ch]) p(x, y + (9 - rows.length >> 1), 1, 1, P[ch]); } })));
  }
  // 숨은 상자 (열림 · 닫힘) 13×10
  function chestImg(open) {
    const ck = 'chest' + (open ? 1 : 0); if (cache[ck]) return cache[ck];
    return (cache[ck] = cnv(13, 10, p => {
      const k = '#0f0c18', w1 = '#8a5a2a', w2 = '#5a3818', b = '#e8c050', b2 = '#a07820';
      if (open) { p(1, 0, 11, 3, k); p(2, 1, 9, 1, w2); p(1, 3, 11, 7, k); p(2, 4, 9, 5, w1); p(2, 4, 9, 1, '#2a1a10'); p(3, 4, 7, 1, '#ffe8a0'); p(2, 7, 9, 1, b2); p(6, 6, 1, 2, b); }
      else { p(1, 1, 11, 9, k); p(2, 2, 9, 3, w1); p(2, 2, 9, 1, '#b07a3a'); p(2, 5, 9, 1, b2); p(2, 6, 9, 3, w2); p(2, 5, 9, 1, b); p(5, 4, 3, 3, k); p(6, 5, 1, 1, '#ffe8a0'); p(3, 2, 1, 7, b2); p(9, 2, 1, 7, b2); }
    }));
  }
  const tone = (key, k) => RX_TONE[key + ':' + k] || 'yo';
  return { tone, on, st, hideHas, hideFind, evLeft, evDef, evClaim, spHave, spCan, spPick, spLeft, chState, chList, chAt, chMark, chGive, today, spImg, chestImg, findL };
})();
