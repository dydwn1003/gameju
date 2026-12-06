// ===== 팔열지옥 토벌 =====
// 일일 토벌: 하루 BAL.raidN 번 (+ 광고 BAL.raidAd 번) 저승탑 무대에서 이번 주 대장과 싸움 (목숨 3 · 아주 어려운 패턴) → 깎은 체력 비율 = 토벌 점수 0~100 → 토벌패 · 혼
// 주간 토벌: 모든 플레이어의 점수 합이 이번 주 지옥 대장 체력을 깎음 (서버 raid_hit · raid_state · 월요일 raid_close 우편)
// 토벌패로 토벌 상점: 능력치 칭호 3단계 · SSS 영물 화견 · 매주 바뀌는 교환품
const HELLS = ['등활지옥', '흑승지옥', '중합지옥', '규환지옥', '대규환지옥', '초열지옥', '대초열지옥', '무간지옥'];
const Raid = (() => {
  const S = () => Game.S;
  const dayIdx = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
  function st() {
    const s = S(); if (!s) return null;
    const r = s.raid || (s.raid = { tok: 0, title: 0, day: '', n: 0, ad: 0, wk: 0, buy: {}, hsAcc: 0, got: 0 });
    const d = kstDay(); if (r.day !== d) { r.day = d; r.n = 0; r.ad = 0; }
    const w = Game.kstWeek(); if (r.wk !== w) { r.wk = w; r.buy = {}; }
    return r;
  }
  const on = () => !!BAL.raidOn;
  // 칭호 (단계식 · 가장 높은 것 하나만)
  const TITLES = () => [
    { lv: 1, name: '지옥 토벌꾼', cost: BAL.raidT1, val: BAL.raidV1, dmg: 0, hs: 0 },
    { lv: 2, name: '옥졸 사냥꾼', cost: BAL.raidT2, val: BAL.raidV2, dmg: BAL.raidD2, hs: 0 },
    { lv: 3, name: '팔열지옥 정복자', cost: BAL.raidT3, val: BAL.raidV3, dmg: BAL.raidD3, hs: BAL.raidHs3 },
  ];
  const title = () => { const r = st(); return r && r.title ? TITLES()[r.title - 1] : null; };
  const valBonus = () => { const t = title(); return t ? t.val : 0; };
  const petOn = () => { const s = S(); return !!(s && s.petEq === 'hwagyeon'); };
  const dmgMul = () => 1 + ((title() || {}).dmg || 0) + (petOn() ? BAL.raidPetDmg : 0);
  // 업화석 획득 + (3단계 칭호): 소수점은 모아 뒀다가 1개가 되면 줌
  function hs(n) { const t = title(); if (!t || !t.hs) return n; const r = st(); r.hsAcc = (r.hsAcc || 0) + n * t.hs; const extra = Math.floor(r.hsAcc); r.hsAcc -= extra; return n + extra; }
  // 오늘의 옥졸 · 이번 주 대장
  const FOES = ['oneeye', 'lavagolem', 'serpent'], BOSSES = ['gobking', 'foxqueen', 'deathking'];
  const foe = () => { const i = dayIdx(); return { art: FOES[i % FOES.length], name: HELLS[i % 8] + ' 옥졸' }; };
  const boss = () => { const w = Game.kstWeek(); return { art: BOSSES[w % BOSSES.length], name: HELLS[w % 8] + ' 대장' }; };
  // 남은 횟수
  const left = () => { const r = st(); return r ? Math.max(0, BAL.raidN - r.n) : 0; };
  const adLeft = () => { const r = st(); return r ? Math.max(0, BAL.raidAd - r.ad) : 0; };
  // 전투 체력 (저승탑 무대와 같은 피해 기준): 1초에 raidTps 번 터치 + 자동 공격으로 raidSec 초 내내 안 맞고 버텨야 다 깎이는 양 × raidHpMul
  const hp = () => Math.max(1, Game.wraithDps() * (BAL.towerTap * BAL.raidTps + 1) * BAL.raidSec * BAL.raidHpMul);
  const tap = () => Game.tapDmg() * Charms.wraithMul() * dmgMul();
  const dps = () => Game.wraithDps() * Charms.wraithMul() * dmgMul();
  // 전투 시작 (횟수 차감) · kind 'free' | 'ad'
  let fight = null;
  function start(kind) {
    const r = st(); if (!r || !on()) return null;
    if (kind === 'ad' ? adLeft() <= 0 : left() <= 0) return null;
    if (kind === 'ad') r.ad++; else r.n++;
    Game.save(); fight = { hp: hp(), dmg: 0, t0: Date.now(), kind }; return fight;
  }
  function hit(d) { if (!fight || fight.done) return 0; fight.dmg = Math.min(fight.hp, fight.dmg + d); return fight.dmg; }
  // 끝: 점수 → 토벌패 · 혼 (서버에 점수 보내기는 UI 가 send() 로)
  function finish() {
    if (!fight || fight.done) return null; fight.done = true;
    const pct = fight.dmg / fight.hp, score = Math.max(0, Math.min(100, Math.round(pct * 100)));
    const tok = score <= 0 ? 0 : BAL.raidTokMin + Math.round((BAL.raidTokMax - BAL.raidTokMin) * score / 100);
    const min = score <= 0 ? 0 : BAL.raidSoulMin + (BAL.raidSoulMax - BAL.raidSoulMin) * score / 100, souls = Game.incomePerSec(true) * 60 * min;
    const r = st(); r.tok += tok; r.got = (r.got || 0) + tok; if (souls > 0) Game.gain(souls); Game.save();
    const out = { score, tok, souls, kill: score >= 100 }; fight = null; return out;
  }
  // ----- 서버 (주간 토벌) -----
  let wkState = null;
  async function send(score) {
    if (!score || typeof Cloud === 'undefined' || !Cloud.ready() || !Cloud.signedIn()) return null;
    const d = await Cloud.rpcRows('raid_hit', { p_pts: score }); if (d && typeof d === 'object') wkState = d; return d;
  }
  async function load() {
    if (typeof Cloud === 'undefined' || !Cloud.ready()) return wkState;
    const d = await Cloud.rpcRows('raid_state', {}); if (d && typeof d === 'object') wkState = d; return wkState;
  }
  // ----- 토벌 상점 -----
  const WEEKLY = () => [
    { id: 'tk', name: '소환권 1장', cost: BAL.raidTkC, max: BAL.raidTkW },
    { id: 'boost', name: '2배 부적 30분', cost: BAL.raidBoostC, max: BAL.raidBoostW },
    { id: 'hstone', name: `업화석 ${BAL.raidHsN}개`, cost: BAL.raidHsC, max: BAL.raidHsW },
    { id: 'soul', name: '혼 1시간치', cost: BAL.raidSoulC, max: BAL.raidSoulW },
  ];
  const bought = id => (st().buy[id] || 0);
  const petOwned = () => !!(S().pets && S().pets.hwagyeon);
  function buyTitle(lv) {
    const r = st(), T = TITLES()[lv - 1]; if (!T || r.title !== lv - 1 || r.tok < T.cost) return false;
    r.tok -= T.cost; r.title = lv; Game.apply(); Game.save(); return true;
  }
  function buyPet() {
    const r = st(); if (petOwned() || r.tok < BAL.raidPet) return false;
    r.tok -= BAL.raidPet; Pets.grant('hwagyeon', 1); Game.save(); return true;
  }
  function buy(id) {
    const r = st(), it = WEEKLY().find(x => x.id === id); if (!it || bought(id) >= it.max || r.tok < it.cost) return null;
    const s = S(); let got = null;
    if (id === 'tk') { s.tickets = (s.tickets || 0) + 1; got = { tickets: 1 }; }
    else if (id === 'boost') { const now = Date.now(); s.boostUntil = Math.min(Math.max(now, s.boostUntil || 0) + 30 * 60000, now + BAL.BOOST_CAP_MIN * 60000); got = { boost: 30 }; }
    else if (id === 'hstone') { s.hellStone = (s.hellStone || 0) + BAL.raidHsN; got = { hstone: BAL.raidHsN }; }
    else if (id === 'soul') { const v = Game.incomePerSec(true) * 3600; Game.gain(v); got = { souls: v }; }
    r.tok -= it.cost; r.buy[id] = bought(id) + 1; Game.apply(); Game.save(); return got;
  }
  // 토벌패 아이콘 (붉은 끈이 달린 쇠 패 · 가운데 불꽃)
  const TOK = ['....RR....', '...R..R...', '..KKKKKK..', '.KGGGGGGK.', 'KGgYYYYgGK', 'KGYYOOYYGK', 'KGYOooOYGK', 'KGYOooOYGK', 'KGYYOOYYGK', 'KGgYYYYgGK', '.KGGGGGGK.', '..KKKKKK..'];
  const TOK_PAL = { K: '#1a0c08', R: '#d8302a', G: '#6a6a78', g: '#9a9aa8', Y: '#3a2a2a', O: '#ff6a1a', o: '#ffd34a' };
  let tokC = null; const tokArt = () => tokC || (tokC = bake(TOK, TOK_PAL));
  const urlC = {}; const icon = (sc = 2) => urlC[sc] || (urlC[sc] = toURL(tokArt(), sc));
  const addTok = n => { const r = st(); if (r && n > 0) { r.tok += n; Game.save(); } };
  return { fightHp: () => fight ? fight.hp : 1, icon, st, on, TITLES, title, valBonus, dmgMul, petOn, hs, foe, boss, left, adLeft, hp, tap, dps, start, hit, finish, send, load, state: () => wkState, WEEKLY, bought, petOwned, buyTitle, buyPet, buy, addTok, tok: () => (st() || {}).tok || 0 };
})();
