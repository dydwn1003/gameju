// ===== 저승 뒷산 · 팔열지옥 골짜기: 하루 할 거리 (보상량 · 횟수는 모두 BAL 값) =====
// 상태: S.rm (하루 단위, 한국 시간 0시에 새로 채워짐) · 업화석: S.hellStone
// 장면(scene.js)은 Rooms.things(방) 으로 지금 보일 것들을 받아 그리고, 누르면 UI 가 여기 함수를 부름
const RIDDLES = [
  ['저승사자가 쓰는 모자는?', ['갓', '면류관', '족두리'], 0],
  ['저승에서 죽은 이를 심판하는 왕은 모두 몇 명일까?', ['열 명', '세 명', '일곱 명'], 0],
  ['열 왕 가운데 다섯 번째 왕으로, 가장 널리 알려진 왕은?', ['염라대왕', '진광대왕', '전륜대왕'], 0],
  ['이승과 저승 사이를 흐르는 강의 이름은?', ['삼도천', '한강', '은하수'], 0],
  ['마을 어귀에서 마을을 지키는 나무 기둥은?', ['장승', '솟대', '당산나무'], 0],
  ['장대 끝에 새를 깎아 올려 마을을 지키는 것은?', ['솟대', '장승', '돌탑'], 0],
  ['도깨비가 두드리면 무엇이든 나오는 물건은?', ['도깨비방망이', '요술 부채', '복주머니'], 0],
  ['산을 지키는 신령은?', ['산신령', '용왕', '조왕신'], 0],
  ['부엌을 지키는 신은?', ['조왕신', '성주신', '산신령'], 0],
  ['집을 지키는 가장 큰 가신은?', ['성주신', '조왕신', '측신'], 0],
  ['바다 깊은 곳 용궁의 주인은?', ['용왕', '옥황상제', '염라대왕'], 0],
  ['하늘나라를 다스리는 임금은?', ['옥황상제', '염라대왕', '산신령'], 0],
  ['동짓날 나쁜 기운을 쫓으려고 먹는 음식은?', ['팥죽', '떡국', '송편'], 0],
  ['설날 아침에 먹고 한 살 더 먹는 음식은?', ['떡국', '팥죽', '삼계탕'], 0],
  ['추석에 빚어 먹는 반달 모양 떡은?', ['송편', '인절미', '가래떡'], 0],
  ['구미호의 꼬리는 몇 개일까?', ['아홉 개', '일곱 개', '열 개'], 0],
  ['밤에 떠다니는 푸른 도깨비불을 부르는 다른 이름은?', ['혼불', '반딧불', '등잔불'], 0],
  ['굿을 하며 신과 사람을 잇는 사람은?', ['무당', '사공', '판관'], 0],
  ['정월 대보름에 부럼으로 깨물어 먹는 것은?', ['호두 · 땅콩', '사탕', '떡'], 0],
  ['나쁜 기운을 막으려고 붙이는 붉은 글씨의 종이는?', ['부적', '족자', '편지'], 0],
  ['죽은 이의 이름이 적혀 있다는 저승의 장부는?', ['명부', '족보', '일기'], 0],
  ['물에 빠져 죽은 원혼을 부르는 말은?', ['물귀신', '처녀귀신', '달걀귀신'], 0],
  ['얼굴이 없이 달걀처럼 생겼다는 귀신은?', ['달걀귀신', '몽달귀신', '물귀신'], 0],
  ['하회탈로 유명한 탈놀이가 열리는 마을은?', ['안동 하회마을', '경주', '전주'], 0],
  ['저승 가는 길에 노잣돈을 받는다는 뱃사공의 강은?', ['삼도천', '낙동강', '압록강'], 0],
];
const Rooms = (() => {
  const S = () => Game.S;
  const day = () => kstDay();
  function st() {
    const s = S(); if (!s) return null;
    const d = day();
    if (!s.rm || s.rm.day !== d) s.rm = { day: d, spring: 0, herb: [], hide: [], med: 0, medAt: 0, rid: -1, ridOk: 0, pot: 0, karma: 0, free: [], tk: 0, hideBonus: 0, cairn: 0, mirror: 0 };
    s.rm.cairn = s.rm.cairn || 0; s.rm.mirror = s.rm.mirror || 0; s.rm.ex = s.rm.ex || {};   // 예전 저장에는 없던 칸
    if (s.hellStone == null) s.hellStone = 0;
    return s.rm;
  }
  // 날마다 바뀌는 자리 (하루 동안은 같은 자리)
  function seededDay(salt) { let h = 2166136261; const str = day() + salt; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  function pick(n, total, salt) { const rr = seededDay(salt), a = Array.from({ length: total }, (_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, Math.min(n, total)); }
  const rank = () => (S() ? Game.roomRank() : 0);
  const soulsMin = m => Game.incomePerSec(true) * 60 * m;

  // 장면에 보일 것: { kind, i } — 자리는 장면의 자리 목록(spots[kind][i])에서 고름
  // spotN: 장면이 가진 자리 개수 (방 크기마다 같음)
  function things(room, spotN) {
    const r = st(); if (!r) return [];
    const out = [];
    if (room === 'mountain') {
      pick(BAL.HERB_N, spotN.herb || 0, 'herb').forEach(i => { if (!r.herb.includes(i)) out.push({ kind: 'herb', i, f: herbId(i) }); });
      if (r.cairn < BAL.CAIRN_N) out.push({ kind: 'cairn', i: 0 });
      pick(BAL.HIDE_N, spotN.hide || 0, 'hide').forEach(i => { if (!r.hide.includes(i)) out.push({ kind: 'hide', i }); });
    } else if (room === 'hell') {
      pick(BAL.FREE_N, spotN.chain || 0, 'free').forEach(i => { if (!r.free.includes(i)) out.push({ kind: 'prisoner', i }); });
      if (r.karma < BAL.KARMA_N) { const k = karmaNow(spotN.karma || 1); out.push({ kind: 'karma', i: k.spot, hp: k.hp, max: k.max, hit: k.hit }); }
    }
    return out;
  }
  // ---------- 저승 뒷산 ----------
  const springLeft = () => Math.max(0, ((S() && S().springUntil) || 0) - Date.now()) / 1000;
  const valueMul = () => (springLeft() > 0 ? 1 + BAL.SPRING_PCT : 1);
  function drink() { const r = st(); if (rank() < 4 || r.spring >= BAL.SPRING_N) return false; r.spring++; S().springUntil = Math.max(Date.now(), S().springUntil || 0) + BAL.SPRING_MIN * 60e3; Game.save(); return true; }
  const herbId = i => seededDay('hl' + i)() < 0.25 ? 'lotus' : 'mang';   // 그 자리에서 캘 꽃 (하루 동안 같음)
  function herb(i) {
    const r = st(); if (rank() < 4 || r.herb.includes(i) || r.herb.length >= BAL.HERB_N) return null;
    r.herb.push(i); const s = S(); s.flowers = s.flowers || {};
    const id = herbId(i), lotus = id === 'lotus', n = lotus ? 1 : BAL.HERB_GET;
    s.flowers[id] = (s.flowers[id] || 0) + n; Game.save(); return { id, n };
  }
  function findSoul(i) {
    const r = st(); if (rank() < 4 || r.hide.includes(i) || r.hide.length >= BAL.HIDE_N) return null;
    r.hide.push(i); const v = soulsMin(BAL.HIDE_MIN); Game.gain(v); let jade = 0;
    if (r.hide.length >= BAL.HIDE_N && !r.hideBonus) { r.hideBonus = 1; jade = BAL.HIDE_JADE; S().jade += jade; }
    Game.save(); return { souls: v, jade, found: r.hide.length };
  }
  // 명상: 시작하고 MED_SEC 초 동안 뒷산에 머물면 끝 (방을 나가면 취소)
  function medStart() { const r = st(); if (rank() < 4 || r.med >= 1 || r.medAt) return false; r.medAt = Date.now(); return true; }
  function medCancel() { const r = st(); if (r && r.medAt) { r.medAt = 0; return true; } return false; }
  const medLeft = () => { const r = st(); return r && r.medAt ? Math.max(0, BAL.MED_SEC - (Date.now() - r.medAt) / 1000) : -1; };
  function medDone() { const r = st(); if (!r.medAt || medLeft() > 0 || r.med >= 1) return 0; r.medAt = 0; r.med = 1; S().jade += BAL.MED_JADE; Game.save(); return BAL.MED_JADE; }
  // 수수께끼: 오늘의 문제 (하루 1번)
  function riddle() { const rr = seededDay('rid'), q = RIDDLES[Math.floor(rr() * RIDDLES.length)], order = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } return { q: q[0], opts: order.map(k => q[1][k]), ans: order.indexOf(q[2]) }; }
  function answer(k) {
    const r = st(); if (rank() < 7 || r.rid >= 0) return null; const q = riddle(); r.rid = k; r.ridOk = k === q.ans ? 1 : 0;
    let out; if (r.ridOk) { const v = soulsMin(BAL.RIDDLE_OK_MIN); Game.gain(v); out = { ok: true, souls: v }; } else { const v = soulsMin(BAL.RIDDLE_MIN); Game.gain(v); out = { ok: false, souls: v, right: q.opts[q.ans] }; }
    Game.save(); return out;
  }
  // ---------- 팔열지옥 ----------
  const potCd = () => Math.max(0, ((S() && S().potAt) || 0) + BAL.POT_CD * 60e3 - Date.now()) / 1000;   // 다음 젓기까지 남은 초 (날이 바뀌어도 이어짐)
  function potStart() { const r = st(); if (rank() < 4 || r.pot >= BAL.POT_N || potCd() > 0) return false; r.pot++; S().potAt = Date.now(); Game.save(); return true; }   // 시작할 때 횟수를 씀 (창을 닫아도 다시 못 함)
  // 바퀴 수 → 혼 (한 번에 POT_MAX 바퀴 · 제한 시간 × 초당 POT_TPS 바퀴까지만 인정)
  const potCap = () => Math.min(BAL.POT_MAX, Math.floor(BAL.POT_SEC * BAL.POT_TPS));
  const potValue = turns => Game.incomePerSec(true) * BAL.POT_TURN * Math.max(0, Math.min(potCap(), Math.floor(turns || 0)));
  function potEnd(turns) { const v = potValue(turns); if (v > 0) Game.gain(v); Game.save(); return v; }
  // 소원 돌탑 (하루 CAIRN_N 번): 시작할 때 횟수를 쓰고, 끝나면 층수만큼 보상
  function cairnStart() { const r = st(); if (rank() < 4 || r.cairn >= BAL.CAIRN_N) return false; r.cairn++; Game.save(); return true; }
  function cairnEnd(floors) { const n = Math.max(0, Math.min(BAL.CAIRN_TOP, Math.floor(floors || 0))), v = soulsMin(BAL.CAIRN_MIN * n), jade = n >= BAL.CAIRN_JADE_AT ? BAL.CAIRN_JADE : 0; if (v > 0) Game.gain(v); S().jade += jade; Game.save(); return { souls: v, jade, n }; }
  // 업경대 (하루 MIRROR_N 번): 혼 40% · 업화석 25% · 버프 25% · 꽝 10%
  function mirror() {
    const r = st(); if (rank() < 4 || r.mirror >= BAL.MIRROR_N) return null; r.mirror++; const x = Math.random(), s = S(); let out;
    if (x < 0.4) { const v = soulsMin(BAL.MIRROR_MIN); Game.gain(v); out = { kind: 'soul', souls: v }; }
    else if (x < 0.65) { s.hellStone += (typeof Raid !== 'undefined' ? Raid.hs(BAL.MIRROR_STONE) : BAL.MIRROR_STONE); out = { kind: 'stone', stone: BAL.MIRROR_STONE }; }
    else if (x < 0.9) { s.buffs = s.buffs || {}; s.buffs.spawn = Math.min(Date.now() + 4 * 3600e3, Math.max(Date.now(), s.buffs.spawn || 0) + BAL.MIRROR_BUFF * 60e3); out = { kind: 'buff', min: BAL.MIRROR_BUFF }; }
    else out = { kind: 'none' };
    Game.save(); return out;
  }
  // 업보 원귀: 하루 KARMA_N 마리가 하나씩 나옴 · 체력 = 원귀 퇴치 화력 × KARMA_HP 초
  let kw = null;
  function karmaNow(spotN) {
    const r = st();
    if (!kw || kw.day !== r.day || kw.n !== r.karma) { const max = Math.max(1, Game.wraithDps() * BAL.KARMA_HP); kw = { day: r.day, n: r.karma, spot: pick(BAL.KARMA_N, Math.max(BAL.KARMA_N, spotN), 'karma')[r.karma] % spotN, hp: max, max, hit: false }; }
    return kw;
  }
  // dmg: 이번에 준 피해 · 쓰러뜨리면 보상 객체
  function karmaHit(dmg) {
    const r = st(); if (rank() < 4 || r.karma >= BAL.KARMA_N || !kw) return null;
    kw.hit = true; kw.hp -= dmg; if (kw.hp > 0) return { hp: kw.hp, max: kw.max };
    r.karma++; S().hellStone += (typeof Raid !== 'undefined' ? Raid.hs(BAL.KARMA_STONE) : BAL.KARMA_STONE); const v = soulsMin(BAL.KARMA_MIN); Game.gain(v); kw = null; Game.save();
    return { dead: true, stone: BAL.KARMA_STONE, souls: v, left: BAL.KARMA_N - r.karma };
  }
  const karmaOn = () => !!(kw && kw.hit && st() && st().karma < BAL.KARMA_N);
  function free(i) { const r = st(); if (rank() < 4 || r.free.includes(i) || r.free.length >= BAL.FREE_N) return null; r.free.push(i); S().hellStone += (typeof Raid !== 'undefined' ? Raid.hs(BAL.FREE_STONE) : BAL.FREE_STONE); Game.save(); return { stone: BAL.FREE_STONE }; }
  // 지옥 상인 교환
  const SHOP = () => [
    { id: 'soul', name: `혼 ${BAL.EX_SOUL_MIN >= 60 ? BAL.EX_SOUL_MIN / 60 + '시간' : BAL.EX_SOUL_MIN + '분'}치`, cost: BAL.EX_SOUL, day: BAL.EX_SOUL_DAY },
    { id: 'jade', name: `옥 ${BAL.EX_JADE_N}개`, cost: BAL.EX_JADE, day: BAL.EX_JADE_DAY },
    { id: 'tk', name: '소환권 1장', cost: BAL.EX_TK, day: BAL.EX_TK_DAY },
    { id: 'hellpot', name: '작은 지옥 가마솥', cost: BAL.EX_POT, decor: 1 },
    { id: 'skullcandle', name: '해골 촛대', cost: BAL.EX_SKULL, decor: 1 },
  ];
  const exUsed = id => { const r = st(); return id === 'tk' ? r.tk : (r.ex[id] || 0); };   // 오늘 바꾼 횟수
  function canEx(it) { const r = st(), s = S(); if (rank() < 4 || (s.hellStone || 0) < it.cost) return false; if (it.day && exUsed(it.id) >= it.day) return false; if (it.decor && Decor.owned(it.id) > 0) return false; return true; }
  function exchange(id) {
    const it = SHOP().find(x => x.id === id), r = st(), s = S(); if (!it || !canEx(it)) return false;
    if (it.decor) { if (!Decor.addHell(id)) return false; }
    else if (id === 'tk') { r.tk++; s.tickets = (s.tickets || 0) + 1; }
    else if (id === 'soul') { r.ex.soul = (r.ex.soul || 0) + 1; Game.gain(soulsMin(BAL.EX_SOUL_MIN)); }
    else if (id === 'jade') { r.ex.jade = (r.ex.jade || 0) + 1; s.jade += BAL.EX_JADE_N; }
    else return false;
    s.hellStone -= it.cost; Game.save(); return true;
  }
  // 오늘 남은 것 (방 위 막대 · 안내)
  function left() {
    const r = st(); if (!r) return {};
    return { spring: BAL.SPRING_N - r.spring, herb: BAL.HERB_N - r.herb.length, hide: BAL.HIDE_N - r.hide.length, med: 1 - r.med, rid: r.rid < 0 ? 1 : 0, pot: BAL.POT_N - r.pot, karma: BAL.KARMA_N - r.karma, free: BAL.FREE_N - r.free.length, tk: BAL.EX_TK_DAY - r.tk, cairn: BAL.CAIRN_N - r.cairn, mirror: BAL.MIRROR_N - r.mirror };
  }
  return { st, things, springLeft, valueMul, drink, herb, findSoul, medStart, medCancel, medLeft, medDone, riddle, answer, potStart, potCd, potEnd, potCap, potValue, cairnStart, cairnEnd, mirror, karmaHit, karmaOn, karmaNow, free, SHOP, soulEx: () => soulsMin(BAL.EX_SOUL_MIN), canEx, exchange, exUsed, left, stone: () => (S() && S().hellStone) || 0 };
})();
