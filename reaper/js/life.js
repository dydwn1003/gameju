// ===== 생활 콘텐츠: 저승 꽃밭 · 저승 주막 · 졸개 파견 · 혼령 도감 =====
const FLOWERS = [
  { id: 'mang', name: '망각초', grow: 10 * 60, yield: [3, 5], soul: 120, pal: { P: '#a8d8ff', p: '#5a8ad0', y: '#ffffff' }, desc: '망각의 강가에 피는 푸른 풀' },
  { id: 'lotus', name: '저승 연꽃', grow: 60 * 60, yield: [2, 4], soul: 600, pal: { P: '#ffa8d0', p: '#d05a90', y: '#ffe08a' }, desc: '삼도천 물가의 분홍 연꽃' },
  { id: 'honbul', name: '혼불꽃', grow: 4 * 3600, yield: [2, 3], jade: 30, pal: { P: '#7fe8ff', p: '#2a8ac0', y: '#ffffff' }, desc: '혼불을 머금고 피는 꽃' },
  { id: 'saengsa', name: '생사화', grow: 12 * 3600, yield: [1, 2], jade: 80, pal: { P: '#ff4a5a', p: '#a01828', y: '#ffd34a' }, desc: '삶과 죽음을 잇는 붉은 꽃' },
];
const RECIPES = [
  { id: 'mangtang', name: '망각탕', need: { mang: 3 }, buff: 'value', min: 30, get desc() { return `${this.min}분간 혼 수확 +50%`; } },
  { id: 'lotustea', name: '연꽃차', need: { lotus: 2, mang: 2 }, buff: 'spawn', min: 30, get desc() { return `${this.min}분간 혼령 출현·걸음 +40%`; } },
  { id: 'honju', name: '혼불주', need: { honbul: 2 }, buff: 'fight', min: 60, get desc() { return `${this.min}분간 원귀 퇴치 화력 ×3`; } },
  { id: 'saengdan', name: '생사단', need: { saengsa: 1, lotus: 2 }, instant: { hours: 3, jade: 20 }, get desc() { return `${this.instant.hours}시간치 혼 + 옥 ${this.instant.jade} 즉시 획득`; } },
];
const BUFF_NAME = { value: '망각탕', spawn: '연꽃차', fight: '혼불주' };
// 파견: 가장 짧은 것도 3시간. 보상(hours = 몇 시간치 혼)은 걸리는 시간의 약 1/8. 칸이 최대 5개라 동시에 돌리면 쌓이므로 낮게 잡음
const EXPEDITIONS = [
  { id: 'e0', name: '이승 마을 순찰', rank: 0, hrs: 3, minion: 1, seed: { mang: 4 }, hours: 0.15, jade: 3 },
  { id: 'e1', name: '서낭당 고갯길 수색', rank: 2, hrs: 6, minion: 3, seed: { lotus: 3, mang: 2 }, hours: 0.3, jade: 6 },
  { id: 'e2', name: '삼도천 뱃길 순찰', rank: 4, hrs: 9, minion: 6, seed: { honbul: 2, lotus: 1 }, hours: 0.4, jade: 10 },
  { id: 'e3', name: '저승문 경비', rank: 6, hrs: 14, minion: 10, seed: { saengsa: 1, honbul: 2 }, hours: 0.65, jade: 16 },
  { id: 'e4', name: '명부전 심부름', rank: 7, hrs: 24, minion: 15, seed: { saengsa: 2, honbul: 1 }, hours: 1.05, jade: 30, dex: 1 },
];
// 혼령 도감 이야기 (도감에서 혼령을 누르면 보여요)
const SPECIAL_LORE = ["서당 가는 길에 연을 쫓다 길을 잃은 아이예요. 아직도 끊어진 연줄을 찾아 저승 마을을 뛰어다녀요.",
  "손주에게 옛이야기를 들려주던 할아버지예요. 마지막 이야기를 끝맺지 못해 오래 이승을 맴돌았어요.",
  "과거 시험 전날 밤을 새우다 붓을 쥔 채 잠든 선비예요. 지금도 답안지를 고치고 있어요.",
  "혼례날 가마에서 내리지 못한 신부예요. 신랑에게 전하지 못한 말을 품고 있어요.",
  "성문을 지키다 쓰러진 병사예요. 교대해 줄 동료를 아직도 기다리고 있어요.",
  "풍랑에 배를 잃은 어부예요. 삼도천 물결 소리만 들리면 그물을 던지는 시늉을 해요.",
  "평생 장터에서 셈을 하던 상인이에요. 저승에서도 엽전 개수를 세느라 바빠요.",
  "산사에서 염주를 넘기던 스님이에요. 마지막 한 알을 아직 넘기지 못했대요.",
  "궁중 잔치에서 춤추던 무희예요. 장단 소리가 들리면 저도 모르게 부채를 펼쳐요.",
  "주막에서 마지막 잔을 비우지 못한 술꾼이에요. 혼불주 냄새만 나도 슬금슬금 따라와요.",
  "곳간을 지키던 고양이예요. 주인 곁을 떠나기 싫어 저승까지 따라왔어요.",
  "대문 앞에서 주인을 기다리던 강아지예요. 저승사자를 보면 꼬리부터 흔들어요.",
  "깊은 산에서 약초를 캐던 사람이에요. 머리에 돋은 잎은 마지막까지 찾던 영약이래요.",
  "수많은 싸움을 이긴 장군이에요. 금빛 투구를 쓴 채 지금도 명부전 앞을 지켜요.",
  "시와 노래로 이름난 기생이에요. 그녀의 시조 한 수에 원귀도 울음을 그쳤다고 해요.",
  "밤길 나그네와 씨름하던 도깨비예요. 이기면 보물을, 지면 장난을 선물해요.",
  "하늘로 오르지 못한 이무기의 혼이에요. 잃어버린 여의주를 찾아 저승 하늘을 떠돌아요.",
  "저승이 생기기 전부터 있던 혼이에요. 염라대왕조차 그 이름을 모른다고 해요."];
const SPECIALS = [
  ['아이 혼', '댕기를 맨 꼬마 혼령', 0], ['할아버지 혼', '하얀 수염의 혼령', 0], ['선비 혼', '갓을 쓴 글공부 혼령', 1], ['신부 혼', '족두리를 쓴 혼령', 1],
  ['군졸 혼', '전립을 쓴 병사 혼령', 2], ['어부 혼', '삿갓 쓴 뱃사람 혼령', 4], ['상인 혼', '돈주머니를 찬 혼령', 1], ['스님 혼', '염주를 건 혼령', 2],
  ['무희 혼', '부채를 든 춤꾼 혼령', 3], ['주정뱅이 혼', '술잔을 든 혼령', 1], ['고양이 혼', '귀가 쫑긋한 혼령', 0], ['강아지 혼', '귀가 늘어진 혼령', 3],
  ['약초꾼 혼', '머리에 잎이 난 혼령', 5], ['장군 혼', '금빛 투구의 혼령', 6], ['기생 혼', '비녀를 꽂은 혼령', 5],
  ['도깨비 혼', '뿔 달린 장난꾸러기 혼령', 7], ['용의 혼', '용의 뿔이 난 혼령', 8], ['태고의 혼', '아주 오래된 보랏빛 혼령', 8],
].map(([name, desc, region], i) => ({ i, name, desc, region, lore: SPECIAL_LORE[i] }));
// 겨울 이벤트 전용 혼령 (팥 영혼을 처음 거두면 도감에 들어옴 · 평소에는 나오지 않음)
SPECIALS.push({ i: SPECIALS.length, name: '팥 영혼', desc: '동짓날에만 나타나는 붉은 팥알 혼령', region: 0, ev: 'w26', lore: '동짓날 밤, 팥죽 냄새를 따라 저승까지 굴러온 팥알이에요. 잡귀를 쫓는 붉은 기운 덕분에 다른 혼령들이 슬금슬금 피해 다녀요.' });
const SP_PAT = SPECIALS.length - 1;
SPECIALS.push({ i: SPECIALS.length, name: '복주머니 영혼', desc: '정미년 새해에만 나타나는 붉은 복주머니 혼령', region: 0, ev: 'n27', lore: '새해 첫날, 세뱃돈을 받지 못한 아이들의 아쉬움이 모여 생긴 혼령이에요. 거두어 주면 한 해의 복을 나눠 주고 떠나요.' });
const SP_BOK = SPECIALS.length - 1;
const PLOT_COST = [0, 0, 0, 100, 200, 400]; // 옥으로 여는 밭
// 일일 의뢰 (게시판): 하루 4개, 모두 끝내면 보너스 — 하루 약 옥 150
const QUEST_POOL = [ // 모두 쉽게: 어느 계급이든 하루에 가볍게 끝낼 수 있는 양 (office: 집무실이 열린 뒤에만 나옴)
  { id: 'soul', name: '혼 거두기', need: [200, 300], jade: 25 },
  { id: 'tap', name: '혼령을 직접 터치해서 거두기', need: [15, 25], jade: 25 },
  { id: 'wraith', name: '원귀 퇴치하기', need: [1, 2], jade: 30 },
  { id: 'harvest', name: '꽃밭에서 꽃 수확하기', need: [1, 2], jade: 30 },
  { id: 'brew', name: '주막에서 탕약 달이기', need: [1], jade: 30 },
  { id: 'send', name: '졸개 파견 보내기', need: [1], jade: 30 },
  { id: 'buy', name: '수련 올리기', need: [5], jade: 25 }, // 고레벨일수록 한 번 올리기가 비싸서 5번만
  { id: 'ad', name: '2배 부적 쓰기', need: [1], jade: 35 },
  { id: 'judge', name: '집무실에서 망자 심판하기', need: [2], jade: 30, office: 1 },
  { id: 'docs', name: '집무실 결재 서류 처리하기', need: [1], jade: 30, office: 1 },
];
// BAL.QUEST_BONUS: BAL.QUEST_BONUS (서버로 조정)
// 무당 운세 (하루 1번 무료 + 광고로 1번 더)
// 운세 글은 숫자(mul · min · jade)에서 만들어요
const fortuneTxt = (head, f) => `${head} ${f.min >= 60 ? `${f.min / 60}시간` : `${f.min}분`} 동안 혼 수확 ${f.mul >= 2 ? `${f.mul}배` : `+${Math.round((f.mul - 1) * 100)}%`}`;
const FORTUNES = [
  { name: '대길', p: 0.06, mul: 2, min: 60, get text() { return fortuneTxt('하늘이 돕는 날!', this); } },
  { name: '길', p: 0.24, mul: 1.5, min: 60, get text() { return fortuneTxt('좋은 기운이 감도네.', this); } },
  { name: '소길', p: 0.4, mul: 1.25, min: 60, get text() { return fortuneTxt('소소한 복이 있겠어.', this); } },
  { name: '평', p: 0.25, mul: 1.2, min: 30, get text() { return fortuneTxt('무난한 하루.', this); } },
  { name: '흉', p: 0.05, mul: 1, min: 0, jade: 30, get text() { return `액운이 끼었으니 부적값을 주지. 옥 ${this.jade}개`; } },
];
const MAIL_EVERY = 4 * 3600e3, MAIL_MAX = 3;
// 도깨비 상인 (가끔 노점에 들름)
const MERCHANT_POOL = [
  { id: 'm_honbul', get name() { return `혼불꽃 씨앗 ×${this.seed.honbul}`; }, jade: 35, seed: { honbul: 2 } },
  { id: 'm_saengsa', get name() { return `생사화 씨앗 ×${this.seed.saengsa}`; }, jade: 50, seed: { saengsa: 1 } },
  { id: 'm_mang', get name() { return `망각초 씨앗 ×${this.seed.mang}`; }, soul: 200, seed: { mang: 5 } },
  { id: 'm_lotus', get name() { return `저승 연꽃 씨앗 ×${this.seed.lotus}`; }, soul: 900, seed: { lotus: 3 } },
  { id: 'm_time', get name() { return `${this.hours}시간치 혼 보따리`; }, jade: 60, hours: 2 },
  { id: 'm_jade', get name() { return `옥 ${this.jadeGet}개`; }, soul: 1500, jadeGet: 15 },
  { id: 'm_honju', get name() { return `혼불주 한 병 (${this.buff[1]}분 화력 ×3)`; }, jade: 40, buff: ['fight', 60] },
  { id: 'm_mangtang', get name() { return `망각탕 한 사발 (${this.buff[1]}분 수확 +50%)`; }, soul: 600, buff: ['value', 30] },
];


// ===== 망자 심판: 하루 5명, 생전 기록을 보고 극락/지옥을 가린다 =====
const JUDGE_CASES = [
  ['나루터 김 영감', 72, '평생 나룻배로 사람들을 건네주며 뱃삯을 한 번도 받지 않았다.', 1],
  ['장터 박 서방', 45, '저울 밑에 돌을 붙여 30년 동안 손님을 속였다.', 0],
  ['이 총각', 30, '불난 초가에 뛰어들어 아이 둘을 구하고 숨을 거뒀다.', 1],
  ['최 부자', 60, '병든 부모를 헛간에 내쫓고 곳간 열쇠만 챙겼다.', 0],
  ['정 할머니', 80, '혼자 마을 우물을 파고 누구든 물을 길어 가게 했다.', 1],
  ['강 씨', 38, '남의 논물을 몰래 끌어다 쓰고 들키자 이웃에게 뒤집어씌웠다.', 0],
  ['윤 진사', 55, '흉년이 들자 곳간을 열어 마을 사람들에게 쌀을 나눴다.', 1],
  ['장 한량', 41, '노름으로 집을 날리고 아내의 혼수 패물까지 들고 나갔다.', 0],
  ['한 훈장', 66, '가난한 집 아이들을 서당에 공짜로 받아 글을 가르쳤다.', 1],
  ['오 대감', 50, '비싼 이자로 돈을 빌려주고 과부의 집을 빼앗았다.', 0],
  ['서 소녀', 19, '병든 어머니에게 드릴 약초를 캐러 벼랑에 올랐다가 떨어졌다.', 1],
  ['신 아전', 47, '뇌물을 받고 죄 없는 사람을 옥에 가뒀다.', 0],
  ['권 노인', 70, '길 잃은 강아지와 고아를 가리지 않고 거둬 키웠다.', 1],
  ['황 씨', 35, '이웃집 소를 훔쳐 팔고는 도둑이 들었다며 함께 울어 줬다.', 0],
  ['안 보살', 58, '마을 개울에 돌다리를 놓으려고 전 재산을 내놓았다.', 1],
  ['송 씨', 44, '친구를 보증 세워 큰돈을 빌린 뒤 밤에 몰래 달아났다.', 0],
  ['류 의원', 63, '역병이 돌 때 모두 떠난 마을에 남아 끝까지 환자를 돌봤다.', 1],
  ['가짜 박수', 52, '무당 행세를 하며 굿값으로 아픈 사람들의 돈을 뜯었다.', 0],
  ['전 효자', 29, '아버지 무덤 옆에 움막을 짓고 3년 동안 시묘살이를 했다.', 1],
  ['고 씨', 39, '담뱃불로 산불을 내고 모른 척 도망쳤다.', 0],
  ['문 할아버지', 75, '평생 짚신을 삼아 지나가는 길손에게 나눠 줬다.', 1],
  ['양 도굴꾼', 48, '남의 조상 묘를 파헤쳐 부장품을 훔쳐 팔았다.', 0],
  ['허 서방', 51, '저승사자에게 "노잣돈을 두 배로 줄 테니 극락으로 보내 달라"고 속삭였다.', 0],
  ['남 주모', 57, '돈 없는 나그네에게도 국밥 한 그릇은 꼭 말아 줬다.', 1],
  ['배 장군', 46, '전쟁터에서 부하들을 먼저 피신시키고 마지막까지 성문을 지켰다.', 1],
  ['구 씨', 33, '물에 빠진 사람을 보고도 옷이 젖는다며 그냥 지나쳤다.', 0],
];

const Life = (() => {
  const S = () => Game.S;
  const now = () => Date.now();
  function ensure() {
    const s = S();
    s.plots = s.plots || 3;
    s.garden = s.garden || [];
    while (s.garden.length < 6) s.garden.push(null);
    s.seeds = s.seeds || { mang: 3 };
    s.flowers = s.flowers || {};
    s.buffs = s.buffs || {};
    s.expe = s.expe || [];
    s.dex = s.dex || {};
    s.merchant = s.merchant || { next: now() + 3 * 60e3, until: 0, offers: [], bought: [] };
    questDay();
    s.fortune = s.fortune || { day: '', n: 0, mul: 1, until: 0, last: '' };
    s.offer = s.offer || { day: '', small: 0, big: 0 };
    s.mail = s.mail || { last: now() - MAIL_EVERY };
    s.docs = s.docs || { last: now() - 2 * 3600e3 };
  }
  const dayStr = () => kstDay();

  // ---------- 무당: 오늘의 운세 ----------
  function fortuneLeft() { const f = S().fortune; if (f.day !== dayStr()) { f.day = dayStr(); f.n = 0; } return 2 - f.n; }
  function drawFortune() {
    if (fortuneLeft() <= 0) return null;
    const f = S().fortune; f.n++;
    let r = Math.random(), F = FORTUNES[FORTUNES.length - 1];
    for (const x of FORTUNES) { if (r < x.p) { F = x; break; } r -= x.p; }
    if (F.min) { f.mul = F.mul; f.until = now() + F.min * 60e3; }
    if (F.jade) S().jade += F.jade;
    f.last = F.name; qEvent('fortune'); Game.apply(); Game.save(); return F;
  }
  const fortuneMul = () => { const f = S() && S().fortune; return f && now() < f.until ? f.mul : 1; };

  // ---------- 산신령: 공양 (혼 → 옥) ----------
  function offerState() { const o = S().offer; if (o.day !== dayStr()) { o.day = dayStr(); o.small = 0; o.big = 0; } return { small: BAL.OFFER_S_N - o.small, big: BAL.OFFER_B_N - o.big, smallCost: Math.max(200, Math.ceil(Game.incomePerSec(true) * 600)), bigCost: Math.max(1000, Math.ceil(Game.incomePerSec(true) * 3600)) }; }
  function offer(kind) {
    const st = offerState(), s = S();
    if (kind === 'small') { if (st.small <= 0 || s.souls < st.smallCost) return null; s.souls -= st.smallCost; s.offer.small++; s.jade += BAL.OFFER_S_JADE; qEvent('offer'); Game.save(); return { jade: BAL.OFFER_S_JADE }; }
    if (st.big <= 0 || s.souls < st.bigCost) return null; s.souls -= st.bigCost; s.offer.big++; s.jade += BAL.OFFER_B_JADE; s.tickets = (s.tickets || 0) + BAL.OFFER_B_TK; qEvent('offer'); Game.save(); return { jade: BAL.OFFER_B_JADE, ticket: BAL.OFFER_B_TK };
  }

  // ---------- 까치 우체부: 4시간마다 선물 (최대 3통) ----------
  const mailCount = () => { const m = S() && S().mail; return m ? Math.min(MAIL_MAX, Math.floor((now() - m.last) / MAIL_EVERY)) : 0; };
  function openMail() {
    const n = mailCount(); if (!n) return null;
    const s = S(), gifts = [];
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      if (r < 0.1) { s.tickets = (s.tickets || 0) + 1; gifts.push('펫 소환권 1장'); }
      else if (r < 0.4) { const j = 10 + Math.floor(Math.random() * 11); s.jade += j; gifts.push(`옥 ${j}개`); }
      else if (r < 0.7) { const f = ['mang', 'lotus', 'honbul'][Math.floor(Math.random() * 3)], k = f === 'honbul' ? 1 : 3; s.seeds[f] = (s.seeds[f] || 0) + k; gifts.push(`${FLOWERS.find(x => x.id === f).name} 씨앗 ${k}개`); }
      else { const a = Game.incomePerSec(true) * 1800; Game.gain(a); gifts.push(`혼 ${fmt(a)} (30분치)`); }
    }
    s.mail.last = Math.max(s.mail.last + n * MAIL_EVERY, now() - MAIL_EVERY * (MAIL_MAX - 1));
    if (n >= MAIL_MAX) s.mail.last = now();
    Game.save(); return gifts;
  }
  // ---------- 집무실 결재함: 2시간마다 서류 1건 (최대 3건), 계급이 높을수록 보상 큼 ----------
  // 결재 서류 간격: BAL.DOC_EVERY
  // 서류 1건 보상 = 몇 초치 혼. 처음엔 적게, 계급이 오를수록 늘어남 (2시간마다 1건, 최대 3건 쌓임)
  const DOC_SEC = [21, 35, 53, 77, 105, 133, 168, 210, 252]; // 결재 1건 = 몇 초치 혼
  const docsCount = () => { const d = S() && S().docs; return d ? Math.min(3, Math.floor((now() - d.last) / BAL.DOC_EVERY)) : 0; };
  function claimDocs() {
    const n = docsCount(); if (!n) return null;
    const s = S(), souls = Game.incomePerSec(true) * DOC_SEC[Math.min(8, s.rank)] * n, jade = (2 + s.rank) * n;
    Game.gain(souls); s.jade += jade;
    s.docs.last = n >= 3 ? now() : s.docs.last + n * BAL.DOC_EVERY; Game.save(); return { n, souls, jade };
  }
  const docsNext = () => Math.max(0, BAL.DOC_EVERY - ((now() - S().docs.last) % BAL.DOC_EVERY)) / 1000;
  const mailNext = () => { const m = S().mail; return Math.max(0, MAIL_EVERY - ((now() - m.last) % MAIL_EVERY)) / 1000; };

  // ---------- 지도 소품 살펴보기: 나무·항아리·장승·돌탑·석상·석등·가마솥·나룻배 ----------
  const PROP = {
    tree: { cd: 15 * 60, name: '나무' }, jars: { cd: 30 * 60, name: '항아리' }, jangseung: { cd: 4 * 3600, name: '장승' },
    cairn: { cd: 6 * 3600, name: '돌탑' }, statue: { cd: 2 * 3600, name: '망각의 석상' }, lamp: { cd: 3600, name: '석등' },
    cauldron: { cd: 3600, name: '가마솥' }, boat: { cd: 3600, name: '빈 나룻배' },
  };
  const STATUE_LINES = ['"…이름을 잃은 혼이 여기 서서 오래 울었지…"', '"…먹물이 번지는 밤엔 혼들이 사라진다…"', '"…기다림도 미련이다. 그러나 다정한 미련이다…"', '"…강 건너에서 누군가 아직 네 이름을 부른다…"', '"…가장 무거운 짐은 내려놓은 기억이다…"'];
  const propReady = key => now() >= ((S().props || {})[key] || 0);
  const propLeft = key => Math.max(0, (((S().props || {})[key] || 0) - now()) / 1000);
  // 결과: { msg, souls, jade, ticket, seed, buff, wraith, lit }
  function useProp(kind, key, lampsLit, lampsAll) {
    const s = S(), P = PROP[kind]; if (!P || !propReady(key)) return null;
    s.props = s.props || {}; s.props[key] = now() + P.cd * 1000;
    const inc = Game.incomePerSec(true), r = Math.random(), out = { msg: '' };
    const souls = sec => { out.souls = inc * sec; Game.gain(out.souls); };
    const jade = n => { out.jade = n; s.jade += n; };
    const seed = (f, n) => { s.seeds[f] = (s.seeds[f] || 0) + n; out.seed = `${FLOWERS.find(x => x.id === f).name} 씨앗 ${n}`; };
    const buff = (k, min) => { s.buffs[k] = Math.min(now() + 4 * 3600e3, Math.max(now(), s.buffs[k] || 0) + min * 60e3); out.buff = k; };
    if (kind === 'tree') {
      if (r < 0.03) { souls(300); out.msg = '✨ 황금 열매가 떨어졌다!'; }
      else if (r < 0.13) { jade(1 + (Math.random() < 0.4 ? 1 : 0)); out.msg = '나뭇가지에 옥이 걸려 있었다'; }
      else if (r < 0.33) { seed(Math.random() < 0.8 ? 'mang' : 'lotus', 1); out.msg = '씨앗이 툭 떨어졌다'; }
      else { souls(45); out.msg = '숨어 있던 혼령들이 우수수!'; }
    } else if (kind === 'jars') {
      if (r < 0.02) { s.tickets = (s.tickets || 0) + 1; out.ticket = 1; out.msg = '🎉 항아리 속에 소환권이!'; }
      else if (r < 0.22) { jade(3); out.msg = '항아리 바닥에 옥이 있었다'; }
      else if (r < 0.3) out.msg = '텅 비었다… 도깨비가 먼저 다녀갔나 보다';
      else { souls(120); out.msg = '항아리에 갇힌 혼령들을 풀어 줬다'; }
    } else if (kind === 'jangseung') { buff('spawn', 10); out.msg = '장승에게 절했다. 10분 동안 혼령이 더 자주 나타난다'; }
    else if (kind === 'cairn') {
      if (r < 0.1) { s.tickets = (s.tickets || 0) + 1; out.ticket = 1; out.msg = '돌탑에 소원을 빌었다… 소원이 이루어졌다!'; }
      else if (r < 0.5) { jade(5); out.msg = '돌탑 사이에서 옥을 찾았다'; }
      else { souls(300); out.msg = '돌을 하나 얹자 혼령들이 모여들었다'; }
    } else if (kind === 'statue') { jade(2); out.msg = '석상이 속삭인다. ' + STATUE_LINES[Math.floor(Math.random() * STATUE_LINES.length)]; }
    else if (kind === 'lamp') {
      out.lit = true;
      if (lampsLit + 1 >= lampsAll) { buff('spawn', 15); jade(5); out.msg = `🏮 석등 ${lampsAll}개에 모두 불이 켜졌다! 15분 동안 혼령이 더 자주 나타난다`; }
      else out.msg = `석등에 불을 밝혔다 (${lampsLit + 1}/${lampsAll}) · 모두 켜면 축복이 내린다`;
    } else if (kind === 'cauldron') { out.wraith = true; out.msg = '가마솥에서 갇혀 있던 원귀가 튀어나왔다!'; }
    else if (kind === 'boat') {
      if (r < 0.3) { seed('honbul', 1); out.msg = '배 안에서 유실물을 건졌다'; }
      else if (r < 0.6) { jade(3); out.msg = '뱃삯으로 남겨진 옥을 찾았다'; }
      else { souls(180); out.msg = '배에 남아 있던 혼령들을 거뒀다'; }
    }
    qEvent('prop'); Game.save(); return out;
  }

  // ---------- 시간 단축 (옥: 10분당 20개 · 광고: 30분 단축) ----------
  // kind: plot(밭 i) · expe(파견 i) · docs(결재) · mail(까치 우편) · parade(백귀야행)
  function timerLeft(kind, i) {
    const s = S();
    if (kind === 'plot') { const st = plotState(i); return st.empty ? 0 : st.left; }
    if (kind === 'expe') return s.expe[i] ? expeLeft(s.expe[i]) : 0;
    if (kind === 'docs') return docsCount() >= 3 ? 0 : docsNext();
    if (kind === 'mail') return mailCount() >= MAIL_MAX ? 0 : mailNext();
    if (kind === 'parade') return s.parade ? Math.max(0, (s.parade.next - now()) / 1000) : 0;
    return 0;
  }
  function shiftTimer(kind, i, secs) {
    const s = S(), ms = secs * 1000;
    if (kind === 'plot' && s.garden[i]) s.garden[i].t -= ms;
    else if (kind === 'expe' && s.expe[i]) s.expe[i].t -= ms;
    else if (kind === 'docs') s.docs.last -= ms;
    else if (kind === 'mail') s.mail.last -= ms;
    else if (kind === 'parade') s.parade.next -= ms;
    Game.save();
  }
  const skipCost = secs => Math.max(BAL.SKIP_JADE, Math.ceil(secs / 600) * BAL.SKIP_JADE); // 10분당 옥 20개
  // 결재 서류는 옥 단축을 하루 5번까지 (무제한이면 옥으로 서류를 계속 뽑아 혼 · 옥을 무한히 벌 수 있었음) · 한국 시간 자정에 초기화
  // 결재 옥 하루 한도: BAL.DOCS_JADE_DAY
  function docsJadeDay() { const s = S(), d = kstDay(); if (!s.docsJade || s.docsJade.day !== d) s.docsJade = { day: d, n: 0 }; return s.docsJade; }
  const docsJadeLeft = () => Math.max(0, BAL.DOCS_JADE_DAY - docsJadeDay().n);
  // units: 10분 몇 칸을 줄일지 (없으면 전부 = 바로 완료). 10분당 옥 20개 · 마지막 칸은 남은 시간이 10분보다 짧아도 한 칸
  const skipUnits = secs => Math.max(1, Math.ceil(secs / 600));
  function skipJade(kind, i, units) {
    if (kind === 'mail') return false; // 까치 우편은 옥으로 단축할 수 없음 (광고 단축만)
    if (kind === 'docs' && docsJadeLeft() <= 0) return false;
    const l = timerLeft(kind, i); if (l <= 0) return false;
    const max = skipUnits(l), u = units ? Math.max(1, Math.min(max, Math.floor(units))) : max, c = u * 20;
    if (S().jade < c) return false;
    S().jade -= c; if (kind === 'docs') docsJadeDay().n++; shiftTimer(kind, i, u >= max ? l + 1 : u * 600); return c;
  }
  const SKIP_AD = 30 * 60;
  function skipAd(kind, i) { if (kind === 'mail') return false; const l = timerLeft(kind, i); if (l <= 0) return false; shiftTimer(kind, i, Math.min(l + 1, SKIP_AD)); return true; }

  // ---------- 망자 심판 ----------
  // 하루 심판 수: BAL.JUDGE_MAX
  // 심판 1건 보상 = 몇 초치 혼 (맞히면). 처음엔 적게, 계급이 오를수록 늘어남 (틀리면 1/5)
  const JUDGE_SEC = [10, 18, 28, 42, 56, 74, 95, 116, 140]; // 심판 1건(정답) = 몇 초치 혼
  function judgeDay() { const s = S(), day = kstDay(); if (!s.judge || s.judge.day !== day) s.judge = { day, n: 0, ok: 0, total: (s.judge && s.judge.total) || 0, seen: (s.judge && s.judge.seen) || [] }; return s.judge; }
  const judgeLeft = () => S() ? BAL.JUDGE_MAX - judgeDay().n : 0;
  function judgeCase() {
    const j = judgeDay(); if (j.n >= BAL.JUDGE_MAX) return null;
    if (j.cur == null && typeof JUDGE_STORY !== 'undefined') { const ch = S().story ? S().story.ch : 0, k = JUDGE_STORY.findIndex(x => ch >= x.ch && !j.seen.includes('s' + JUDGE_STORY.indexOf(x))); if (k >= 0) j.cur = 's' + k; }
    if (j.cur == null) { let pool = JUDGE_CASES.map((_, i) => i).filter(i => !j.seen.includes(i)); if (!pool.length) { j.seen = j.seen.filter(x => typeof x === 'string'); pool = JUDGE_CASES.map((_, i) => i); } j.cur = pool[Math.floor(Math.random() * pool.length)]; }
    const st = typeof j.cur === 'string', c = st ? JUDGE_STORY[+j.cur.slice(1)].c : JUDGE_CASES[j.cur]; return { i: j.cur, name: c[0], age: c[1], text: c[2], ans: c[3], story: st };
  }
  function judge(choice) {
    const j = judgeDay(), c = judgeCase(); if (!c) return null;
    const ok = choice === c.ans, s = S();
    const sec = JUDGE_SEC[Math.min(8, s.rank)], souls = Game.incomePerSec(true) * (ok ? sec : sec * 0.2), jade = ok ? 3 : 0;
    Game.gain(souls); s.jade += jade; j.n++; if (ok) { j.ok++; j.total++; } j.seen.push(c.i); j.cur = null;
    let bonus = 0; if (j.n >= BAL.JUDGE_MAX && j.ok >= BAL.JUDGE_MAX) { bonus = BAL.JUDGE_BONUS; s.jade += bonus; }
    Game.save(); return { ok, souls, jade, bonus, ans: c.ans, left: BAL.JUDGE_MAX - j.n, streak: j.ok };
  }

  // ---------- 일일 의뢰 ----------
  function questDay() {
    const s = S(), day = kstDay();
    if (s.quest && s.quest.day === day) { // 오늘 받은 의뢰도 바뀐 목표(더 낮아진 것)에 맞춤
      s.quest.list.forEach(q => { const P = QUEST_POOL.find(x => x.id === q.id); if (!P) return; const mx = Math.max(...P.need); if (q.need > mx) q.need = mx; if (q.have > q.need) q.have = q.need; });
      return;
    }
    let seed = [...day].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pool = QUEST_POOL.filter(q => !q.office || (s.rank || 0) >= 1), list = []; // 집무실(말단 차사 승진) 전에는 집무실 의뢰 빼기
    while (list.length < 4) { const q = pool.splice(Math.floor(r() * pool.length), 1)[0]; list.push({ id: q.id, need: q.need[Math.floor(r() * q.need.length)], have: 0, claimed: false }); }
    s.quest = { day, list, bonus: false };
  }
  function qEvent(id, n = 1) {
    const s = S(); if (!s) return; s.cnt = s.cnt || {}; s.cnt[id] = (s.cnt[id] || 0) + n;
    try { nqEvent(id, n); } catch (e) {}
    if (!s.quest) return; questDay();
    s.quest.list.forEach(q => { if (q.id === id && q.have < q.need) q.have = Math.min(q.need, q.have + n); });
    rqEvent(id, n);
  }
  function qClaim(i) {
    const s = S(), q = s.quest.list[i]; if (!q || q.claimed || q.have < q.need) return 0;
    const P = QUEST_POOL.find(x => x.id === q.id); q.claimed = true; s.jade += P.jade; Game.passXp('quest'); Game.save(); return P.jade;
  }
  function qBonus() { const s = S(); if (s.quest.bonus || !s.quest.list.every(q => q.claimed)) return 0; s.quest.bonus = true; s.jade += BAL.QUEST_BONUS; Game.passXp('qbonus'); Game.save(); return BAL.QUEST_BONUS; }
  const qReady = () => { const s = S(); return !!(s && s.quest) && (s.quest.list.some(q => !q.claimed && q.have >= q.need) || (!s.quest.bonus && s.quest.list.every(q => q.claimed)) || rqReady() || nqReady()); };

  // ---------- 지역 의뢰 (BAL.mapsOn · 하루 1번): 지금 지역의 지역 사람이 주는 부탁 ----------
  // 그날 처음 본 지역의 부탁으로 정해짐. 아직 하나도 안 했으면 승진해서 지역이 바뀌면 새 지역 부탁으로 바뀜. 받으면 그날은 끝.
  function rqNow() {
    const s = S(), r = typeof regionNow === 'function' ? regionNow() : null, day = typeof Ret !== 'undefined' ? Ret.day() : kstDay();
    if (!s) return null;
    if (s.rq && s.rq.day === day) {
      if (!s.rq.claimed && !s.rq.have && r && r.L.rq && s.rq.key !== r.key) s.rq = { day, key: r.key, w: r.w, i: r.i, have: 0, claimed: false };
      return typeof BAL !== 'undefined' && BAL.mapsOn ? s.rq : null;
    }
    if (!r || !r.L.rq) return null;
    s.rq = { day, key: r.key, w: r.w, i: r.i, have: 0, claimed: false }; return s.rq;
  }
  const rqDef = q => { const L = q && WORLDS[q.w] && WORLDS[q.w][q.i]; return L && L.key === q.key && L.rq ? { L, ev: L.rq[0], need: L.rq[1], giver: L.npcs && L.npcs[L.rq[2]], line: L.rq[3] } : null; };
  function rqEvent(id, n) { const q = rqNow(); if (!q || q.claimed) return; const d = rqDef(q); if (d && d.ev === id && q.have < d.need) q.have = Math.min(d.need, q.have + n); }
  const rqReady = () => { try { const q = rqNow(), d = rqDef(q); return !!(q && d && !q.claimed && q.have >= d.need); } catch (e) { return false; } };
  function rqClaim() {
    const s = S(), q = rqNow(), d = rqDef(q); if (!q || !d || q.claimed || q.have < d.need) return null;
    q.claimed = true; const wm = typeof Ret !== 'undefined' ? Ret.wkMul(q.w) : 1, jade = Math.round((BAL.rqJade || 0) * wm), souls = Game.incomePerSec(true) * 3600 * (BAL.rqHrs || 0) * wm; if (typeof Ret !== 'undefined') Ret.rqDone(q.key);
    s.jade += jade; if (souls > 0) Game.gain(souls); Game.save(); return { jade, souls };
  }

  // ---------- 지역 도감 (BAL.mapsOn): 원귀(퇴치) · 지역 사람(말 걸기) · 랜드마크(누르기) — 지역마다 다 모으면 한 번 보상 ----------
  const ob = v => v && typeof v === 'object' && !Array.isArray(v);   // 깨진 저장(형식이 다른 칸)은 새로 만듦
  function rdex() { const s = S(); if (!ob(s.rdex)) s.rdex = { s: {}, c: {} }; if (!ob(s.rdex.s)) s.rdex.s = {}; if (!ob(s.rdex.c)) s.rdex.c = {}; return s.rdex; }
  function rdexMark(id) { if (!id) return false; const d = rdex(); if (d.s[id]) return false; d.s[id] = 1; Game.save(); return true; }
  const rdexHas = id => !!rdex().s[id];
  const rdexCount = L => { const list = regionDexList(L); return [list.filter(e => rdexHas(e.id)).length, list.length]; };
  const rdexFull = L => { const [a, b] = rdexCount(L); return a >= b; };
  const rdexDone = key => !!rdex().c[key];
  function rdexClaim(w, i) {
    const L = WORLDS[w] && WORLDS[w][i]; if (!L || !rdexFull(L)) return null; const d = rdex(); if (d.c[L.key]) return null;
    d.c[L.key] = 1; const jade = BAL.rdexJade || 0, souls = Game.incomePerSec(true) * 3600 * (BAL.rdexHrs || 0);
    S().jade += jade; if (souls > 0) Game.gain(souls); Game.save(); return { jade, souls };
  }
  const rdexReady = () => { if (!(typeof BAL !== 'undefined' && BAL.mapsOn) || typeof WORLDS === 'undefined') return false; const d = rdex(); return WORLDS.some(W => W.some(L => L && !d.c[L.key] && rdexFull(L))); };

  // ---------- 지역 사람 부탁 (BAL.mapsOn): 지역마다 새 사람(npcq.js)의 이야기 부탁(계정당 한 번) · 그 뒤로 하루 부탁(모든 사람 합쳐 하루 BAL.nqDay 번) ----------
  // S.nq = { s: { id: 1 받음 · 2 끝 }, p: { id: 진행 }, d: { day, k: { id: 진행 · 'c' 받음 } } } · id = 지역 key + ':' + 사람 번호 → 다시 와도 · 다시 켜도 · 환생해도 한 번
  // 지역 의뢰(rq) · 지역 도감(rdex)과 따로 셈 (같은 행동이 셋 다 오를 수는 있어도 보상은 각자 한 번)
  const nqOn = () => typeof BAL !== 'undefined' && !!BAL.mapsOn && typeof WORLDS !== 'undefined';
  function nq() { const s = S(); if (!ob(s.nq)) s.nq = {}; const n = s.nq; if (!ob(n.s)) n.s = {}; if (!ob(n.p)) n.p = {}; const day = typeof Ret !== 'undefined' ? Ret.day() : kstDay(); if (!ob(n.d) || n.d.day !== day) n.d = { day, k: {} }; if (!ob(n.d.k)) n.d.k = {}; return n; }
  function nqFind(key) { for (const W of WORLDS) for (const L of W) if (L && L.key === key) return L; return null; }
  const NQ_DAILY = [['soul', 100], ['tap', 10], ['wraith', 1]];
  function nqDaily(id) { let h = 7; for (const c of kstDay() + id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const [t, n] = NQ_DAILY[h % 3]; return { t, n }; }
  // 이 사람의 지금 부탁: mode story(이야기) · day(하루) / st new(받을 수 있음) · run(하는 중) · ready(끝, 보상 받기) · done(오늘 끝) · full(오늘 하루 부탁을 다 받음)
  function nqState(key, k) {
    if (!nqOn() || !S()) return null; const L = nqFind(key), m = L && L.npcs && L.npcs[k], q = m && m[6]; if (!q) return null;
    const d = nq(), id = key + ':' + k, base = { id, key, k, L, name: m[4], q };
    if (d.s[id] !== 2) { const n = q.t === 'give' || q.t === 'look' ? 1 : q.n, have = Math.min(n, d.p[id] || 0); return Object.assign(base, { mode: 'story', t: q.t, n, have, st: !d.s[id] ? 'new' : have >= n ? 'ready' : 'run' }); }
    const dq = nqDaily(id), v = d.d.k[id];
    if (v === 'c') return Object.assign(base, { mode: 'day', t: dq.t, n: dq.n, have: dq.n, st: 'done' });
    if (v == null) return Object.assign(base, { mode: 'day', t: dq.t, n: dq.n, have: 0, st: Object.keys(d.d.k).length >= (BAL.nqDay || 0) ? 'full' : 'new' });
    return Object.assign(base, { mode: 'day', t: dq.t, n: dq.n, have: Math.min(dq.n, v), st: v >= dq.n ? 'ready' : 'run' });
  }
  function nqAccept(key, k) { const st = nqState(key, k); if (!st || st.st !== 'new') return false; const d = nq();
    if (st.mode === 'story') { d.s[st.id] = 1; d.p[st.id] = 0; } else d.d.k[st.id] = 0; Game.save(); return true; }
  // 혼 거두기 · 직접 누르기 · 원귀 퇴치: 지금 서 있는 지역 사람에게 받은 부탁만 오름
  function nqEvent(ev, n) {
    if (!nqOn()) return; const r = typeof regionNow === 'function' ? regionNow() : null; if (!r || !r.L.npcs) return; const d = nq();
    r.L.npcs.forEach((m, k) => { if (!m[6]) return; const st = nqState(r.key, k); if (!st || st.st !== 'run' || st.t !== ev) return;
      const v = Math.min(st.n, st.have + n); if (st.mode === 'story') d.p[st.id] = v; else d.d.k[st.id] = v; });
  }
  // 물건 전하기: 받을 사람에게 말을 걸면 전해짐 → 부탁한 사람에게 돌아가 보상
  function nqTalk(key, k) {
    if (!nqOn()) return null; const L = nqFind(key); if (!L || !L.npcs) return null; let got = null;
    L.npcs.forEach((m, j) => { const q = m[6]; if (!q || q.t !== 'give' || q.to !== k) return; const st = nqState(key, j); if (st && st.mode === 'story' && st.st === 'run') { nq().p[st.id] = 1; got = { item: q.item, from: m[4] }; } });
    if (got) Game.save(); return got;
  }
  // 큰 랜드마크 살펴보기
  function nqLook(key) {
    if (!nqOn()) return ''; const L = nqFind(key); if (!L || !L.npcs) return ''; let ch = '';
    L.npcs.forEach((m, j) => { const q = m[6]; if (!q || q.t !== 'look') return; const st = nqState(key, j); if (st && st.mode === 'story' && st.st === 'run') { nq().p[st.id] = 1; ch = m[4]; } });
    if (ch) Game.save(); return ch;
  }
  function nqClaim(key, k) {
    const st = nqState(key, k); if (!st || st.st !== 'ready') return null; const d = nq(), s = S();
    if (st.mode === 'story') { d.s[st.id] = 2; delete d.p[st.id]; const jade = BAL.nqJade || 0, tk = BAL.nqTk || 0; s.jade += jade; if (tk) s.tickets = (s.tickets || 0) + tk; Game.save(); return { story: true, jade, tk }; }
    d.d.k[st.id] = 'c'; const souls = Game.incomePerSec(true) * 3600 * (BAL.nqDayHrs || 0); if (souls > 0) Game.gain(souls); Game.save(); return { story: false, souls };
  }
  // 받은 부탁 (게시판 · 하는 중 + 보상 받을 것)
  function nqList() {
    if (!nqOn() || !S()) return []; const d = nq(), out = [], ids = Object.keys(d.s).filter(id => d.s[id] === 1).concat(Object.keys(d.d.k).filter(id => d.d.k[id] !== 'c'));
    ids.forEach(id => { const c = id.lastIndexOf(':'), st = nqState(id.slice(0, c), +id.slice(c + 1)); if (st && (st.st === 'run' || st.st === 'ready')) out.push(st); }); return out;
  }
  const nqReady = () => { try { return nqList().some(x => x.st === 'ready'); } catch (e) { return false; } };
  const nqToday = () => { if (!nqOn() || !S()) return [0, 0]; return [Object.keys(nq().d.k).length, BAL.nqDay || 0]; };
  // 머리 위 표시: 1 이야기 부탁(노란 !) · 2 하루 부탁(파란 !) · 3 보상 받기(?) · 4 물건을 받을 사람 · 0 없음
  function nqMark(key, k) {
    const st = nqState(key, k);
    if (st) return st.st === 'ready' ? 3 : st.st === 'new' ? (st.mode === 'story' ? 1 : 2) : 0;
    if (!nqOn()) return 0; const L = nqFind(key); if (!L || !L.npcs) return 0;
    return L.npcs.some((m, j) => { const q = m[6]; if (!q || q.t !== 'give' || q.to !== k) return false; const s2 = nqState(key, j); return s2 && s2.mode === 'story' && s2.st === 'run'; }) ? 4 : 0;
  }

  // ---------- 도깨비 상인 ----------
  function merchantTick() {
    const m = S().merchant, t = now();
    if (t >= m.next && t >= m.until) {
      const pool = MERCHANT_POOL.slice(); m.offers = [];
      while (m.offers.length < 3) m.offers.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
      m.until = t + 5 * 60e3; m.next = m.until + (15 + Math.random() * 10) * 60e3; m.bought = []; Game.save();
      return 'arrive';
    }
    return null;
  }
  const merchantHere = () => { const m = S() && S().merchant; return !!m && now() < m.until; };
  const offerPrice = o => o.jade ? { jade: o.jade } : { soul: Math.max(100, Math.ceil(Game.incomePerSec(true) * o.soul)) };
  function merchantBuy(id) {
    const s = S(), m = s.merchant, o = MERCHANT_POOL.find(x => x.id === id);
    if (!merchantHere() || m.bought.includes(id)) return false;
    const pr = offerPrice(o);
    if (pr.jade) { if (s.jade < pr.jade) return false; s.jade -= pr.jade; } else { if (s.souls < pr.soul) return false; s.souls -= pr.soul; }
    if (o.seed) Object.entries(o.seed).forEach(([k, v]) => (s.seeds[k] = (s.seeds[k] || 0) + v));
    if (o.hours) Game.gain(Game.incomePerSec(true) * 3600 * o.hours);
    if (o.jadeGet) s.jade += o.jadeGet;
    if (o.buff) s.buffs[o.buff[0]] = Math.min(now() + 4 * 3600e3, Math.max(now(), s.buffs[o.buff[0]] || 0) + o.buff[1] * 60e3);
    m.bought.push(id); Game.apply(); Game.save(); return true;
  }
  const F = id => FLOWERS.find(f => f.id === id);

  // ---------- 꽃밭 ----------
  function plotState(i) {
    const p = S().garden[i]; if (!p) return { empty: true };
    const f = F(p.f), el = (now() - p.t) / 1000, k = Math.min(1, el / f.grow);
    return { f, k, left: Math.max(0, f.grow - el), ready: k >= 1, stage: k >= 1 ? 3 : k < 0.34 ? 0 : k < 0.67 ? 1 : 2 };
  }
  function plant(i, fid) {
    const s = S(); if (i >= s.plots || s.garden[i] || !(s.seeds[fid] > 0)) return false;
    s.seeds[fid]--; s.garden[i] = { f: fid, t: now() }; Game.save(); return true;
  }
  function harvest(i) {
    const st = plotState(i); if (!st.ready) return 0;
    const n = st.f.yield[0] + Math.floor(Math.random() * (st.f.yield[1] - st.f.yield[0] + 1));
    S().flowers[st.f.id] = (S().flowers[st.f.id] || 0) + n; S().garden[i] = null; Game.save(); return n;
  }
  const seedSoulCost = f => Math.max(50, Math.ceil(Game.incomePerSec(true) * f.soul));
  function buySeed(fid, n) {
    const f = F(fid), s = S();
    if (f.soul) { const c = seedSoulCost(f) * n; if (s.souls < c) return false; s.souls -= c; }
    else { const c = f.jade * n; if (s.jade < c) return false; s.jade -= c; }
    s.seeds[fid] = (s.seeds[fid] || 0) + n; Game.save(); return true;
  }
  function unlockPlot() {
    const s = S(), c = PLOT_COST[s.plots]; if (s.plots >= 6 || s.jade < c) return false;
    s.jade -= c; s.plots++; Game.save(); return true;
  }

  // ---------- 주막 ----------
  const canBrew = r => Object.entries(r.need).every(([k, v]) => (S().flowers[k] || 0) >= v);
  function brew(id) {
    const r = RECIPES.find(x => x.id === id), s = S(); if (!canBrew(r)) return false;
    Object.entries(r.need).forEach(([k, v]) => (s.flowers[k] -= v));
    let got = null;
    if (r.buff) { s.buffs[r.buff] = Math.min(now() + 4 * 3600e3, Math.max(now(), s.buffs[r.buff] || 0) + r.min * 60e3); }
    if (r.instant) { got = Game.incomePerSec(true) * 3600 * r.instant.hours; Game.gain(got); s.jade += r.instant.jade; }
    Game.apply(); Game.save(); return got || true;
  }
  const buffLeft = k => Math.max(0, ((S().buffs || {})[k] || 0) - now()) / 1000;

  // ---------- 파견 ----------
  const SLOT_JADE = [200, 400]; // 옥으로 늘리는 파견 칸 (최대 2칸 · 예전에 더 산 칸은 그대로 인정)
  const slots = () => 1 + Math.floor(S().rank / 2) + (S().expeSlots || 0); // 집무실 부하가 늘수록 파견 칸 증가 (1~5) + 옥으로 늘린 칸 (최대 +2)
  const slotCost = () => SLOT_JADE[S().expeSlots || 0] || 0; // 0이면 더 못 늘림
  function buySlot() { const s = S(), c = slotCost(); if (!c || s.jade < c) return false; s.jade -= c; s.expeSlots = (s.expeSlots || 0) + 1; Game.save(); return true; }
  // BAL.EXPE_DAY: 순찰지마다 하루에 보낼 수 있는 횟수
  function expeDay() { const s = S(), d = kstDay(); if (!s.expeDay || s.expeDay.day !== d) s.expeDay = { day: d, n: {} }; return s.expeDay; }
  const expeTodayLeft = id => Math.max(0, BAL.EXPE_DAY - (expeDay().n[id] || 0));
  function send(id) {
    const E = EXPEDITIONS.find(e => e.id === id), s = S();
    if (s.expe.length >= slots() || s.rank < E.rank || Game.minions() < E.minion || expeTodayLeft(id) <= 0) return false;
    const d = expeDay(); d.n[id] = (d.n[id] || 0) + 1;
    s.expe.push({ id, t: now() }); Game.save(); return true;
  }
  const expeLeft = x => Math.max(0, EXPEDITIONS.find(e => e.id === x.id).hrs * 3600 - (now() - x.t) / 1000);
  function claim(idx) {
    const s = S(), x = s.expe[idx]; if (!x || expeLeft(x) > 0) return null;
    const E = EXPEDITIONS.find(e => e.id === x.id), r = { seeds: E.seed, jade: E.jade, souls: Game.incomePerSec(true) * 3600 * E.hours, dex: null };
    Object.entries(E.seed).forEach(([k, v]) => (s.seeds[k] = (s.seeds[k] || 0) + v));
    s.jade += E.jade; Game.gain(r.souls);
    if (E.dex) { const base = SPECIALS.filter(p => !p.ev), pool = base.filter(p => !s.dex[p.i]); const pick = (pool.length ? pool : base)[Math.floor(Math.random() * (pool.length || base.length))]; s.dex[pick.i] = (s.dex[pick.i] || 0) + 1; r.dex = pick; }
    s.expe.splice(idx, 1); Game.save(); return r;
  }

  // ---------- 도감 ----------
  function rollSpecial(region, luck) {
    if (Math.random() > 0.012 * (1 + luck * 0.05)) return -1;
    const pool = SPECIALS.filter(p => p.region <= region && !p.ev);
    return pool[Math.floor(Math.random() * pool.length)].i;
  }
  function catchSpecial(i) { const s = S(), first = !s.dex[i]; s.dex[i] = (s.dex[i] || 0) + 1; Game.save(); return first; }
  // 등록 1종당 혼 수확 +2%, 10마리 모으면 +1% 더
  const dexBonus = () => Object.values(S().dex || {}).reduce((a, n) => a + (n > 0 ? 0.02 : 0) + (n >= 10 ? 0.01 : 0), 0) + rsdBonus();
  // 지역 혼령 (BAL.mapsOn): 지역마다 그 지역에만 떠다니는 혼 · 그 지역에서 처음 거두면 등록 (S.rsd · 특별 혼령 S.dex 와 따로) · 1종마다 혼 수확 +BAL.rsdB
  const rsdOk = key => typeof WORLDS !== 'undefined' && WORLDS.some(W => W.some(L => L && L.key === key && L.soul));
  function rsdMark(key) { if (!BAL.mapsOn || !key || !rsdOk(key)) return false; const s = S(); s.rsd = s.rsd || {}; const first = !s.rsd[key]; s.rsd[key] = (s.rsd[key] || 0) + 1; if (first) Game.save(); return first; }
  const rsdCount = key => (S().rsd && S().rsd[key]) || 0;
  const rsdHas = key => rsdCount(key) > 0;
  const rsdN = () => Object.keys(S().rsd || {}).filter(k => S().rsd[k] > 0).length;
  const rsdBonus = () => (BAL.mapsOn ? rsdN() * (BAL.rsdB || 0) : 0);

  // ---------- 효과 ----------
  function mul(kind) {
    if (!S()) return 1;
    if (kind === 'value') return (1 + dexBonus()) * (buffLeft('value') > 0 ? 1.5 : 1);
    if (kind === 'spawn') return buffLeft('spawn') > 0 ? 1.4 : 1;
    if (kind === 'fight') return buffLeft('fight') > 0 ? 3 : 1;
    return 1;
  }
  // 알림 점: 수확할 꽃, 끝난 파견
  function alerts() {
    const s = S(); if (!s || !s.garden) return { garden: false, expe: false, brew: false };
    return {
      garden: s.garden.some((p, i) => i < s.plots && p && plotState(i).ready),
      expe: s.expe.some(x => expeLeft(x) <= 0),
      brew: RECIPES.some(canBrew),
    };
  }
  return { BALREF: { DOC_SEC, JUDGE_SEC, SLOT_JADE, PROP }, slotCost, buySlot, SLOT_JADE, PROP, propReady, propLeft, useProp, timerLeft, skipCost, skipUnits, skipJade, docsJadeLeft, get DOCS_JADE_DAY() { return BAL.DOCS_JADE_DAY; }, skipAd, SKIP_AD, judgeLeft, judgeCase, judge, get JUDGE_MAX() { return BAL.JUDGE_MAX; }, docsCount, claimDocs, docsNext, fortuneLeft, drawFortune, fortuneMul, offerState, offer, mailCount, openMail, mailNext, qEvent, qClaim, qBonus, qReady, rqNow, rqDef, rqClaim, rqReady, rdexMark, rdexHas, rdexCount, rdexFull, rdexDone, rdexClaim, rdexReady, nqState, nqAccept, nqTalk, nqLook, nqClaim, nqList, nqReady, nqToday, nqMark, merchantTick, merchantHere, offerPrice, merchantBuy, ensure, plotState, plant, harvest, seedSoulCost, buySeed, unlockPlot, canBrew, brew, buffLeft, slots, send, expeTodayLeft, get EXPE_DAY() { return BAL.EXPE_DAY; }, expeLeft, claim, rollSpecial, catchSpecial, dexBonus, rsdMark, rsdCount, rsdHas, rsdN, rsdBonus, mul, alerts };
})();
