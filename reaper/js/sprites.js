// ===== 저승사자 · 혼령 · 원귀 · 소품 도트 =====
const SP = (() => {
  // ---------- 꼬마 저승사자 (16x20) ----------
  // 모자: 직급에 따라 갓 → 사모 → 금관 → 면류관
  const HATS = {
    gat: ['........', '.....KKK', '.....KhH', '.....KHH', '.....KDD', '..KKKKDD', '.KGgGGGG', '..KKKKKK'],
    samo: ['........', '........', '......KK', '.....KHH', 'KK..KHhH', 'KhKKKHHH', 'KKKHHHHH', '..KKKKKK'],
    crown: ['........', '....K.Ky', '....KyKy', '....Kyyy', '...KybBy', '...Kyyyy', '...KHHHH', '...KKKKK'],
    myeon: ['........', '.KKKKKKK', '.KHhHHHH', '.KKKKKKK', '.b..KHHH', '.y..KHHH', '.b.KKyyy', '.y.KKKKK'],
  };
  const M_FACE = ['...KSSSS', '...KSSES', '...KSPSS', '....KKKK'];
  const F_FACE = ['..KAAAAA', '..KASSES', '..KAPSSS', '..KAKKKK'];
  const M_BODY = ['...KRRWR', '..KRLRRW', '..KRLBBB', '..KRLRRR', '..KSKRRR', '...KRRRR', '...KKKKK'];
  const F_BODY = ['..KAKRWR', '..KRLRRW', '..KRLRRR', '..KSKUUU', '...KUUuU', '..KUUUuU', '..KKKKKK'];
  // 직급별 옷차림 (색 + 소품)
  const LOOKS = [
    { hat: 'gat', R: '#55556a', L: '#7a7a92', r: '#36364a', B: '#55556a', c: '#36364a', U: '#4a4a60', u: '#66667e' }, // 수습: 회색 옷
    { hat: 'gat', R: '#2a2540', L: '#4a4468', r: '#191626', B: '#c3313e', c: '#7e1f2a', U: '#3a2d55', u: '#55447a' }, // 말단: 붉은 띠
    { hat: 'gat', beads: 1, R: '#2a2540', L: '#4a4468', r: '#191626', B: '#c3313e', c: '#7e1f2a', U: '#3a2d55', u: '#55447a' }, // 차사: 갓끈 구슬
    { hat: 'gat', beads: 1, lamp: 1, R: '#23203a', L: '#9a98b8', r: '#15131f', B: '#c3313e', c: '#7e1f2a', U: '#2e2848', u: '#8a88aa' }, // 선임: 은빛 단 + 초롱
    { hat: 'gat', beads: 1, lamp: 1, R: '#1f2c52', L: '#d4a843', r: '#121a36', B: '#c3313e', c: '#7e1f2a', U: '#24346a', u: '#d4a843' }, // 차사장: 남색 + 금박
    { hat: 'samo', badge: 1, R: '#8a2430', L: '#b8444c', r: '#561520', B: '#1d1a2a', c: '#0f0c18', U: '#7a1e2a', u: '#a83a44' }, // 판관: 붉은 관복 + 사모
    { hat: 'samo', badge: 1, book: 1, R: '#b0203a', L: '#e45a60', r: '#6a1222', B: '#e0b040', c: '#9a7020', U: '#9a1a32', u: '#d84a56' }, // 명부 판관
    { hat: 'crown', badge: 1, R: '#1e2c66', L: '#4a6ac0', r: '#101a40', B: '#e0b040', c: '#9a7020', U: '#22307a', u: '#4a6ac0' }, // 시왕: 금관
    { hat: 'myeon', badge: 1, aura: 1, R: '#b8202c', L: '#f0c040', r: '#701018', B: '#f0c040', c: '#a07010', U: '#a01c28', u: '#f0c040' }, // 염라대왕: 면류관
  ];
  function headRows(kind, look) {
    const h = HATS[look.hat].slice(), f = (kind === 'f' ? F_FACE : M_FACE).slice();
    if (look.beads && look.hat === 'gat') { f[0] = '..b' + f[0].slice(3); f[1] = '..y' + f[1].slice(3); }
    if (kind === 'f') { f[0] = '..KAAAAA'; if (look.beads && look.hat === 'gat') { f[0] = '.bKAAAAA'; f[1] = '.y' + f[1].slice(2); } }
    if (look.hat === 'myeon') { f[0] = '.b' + f[0].slice(2); f[1] = '.y' + f[1].slice(2); }
    return mirror(h.concat(f));
  }
  function bodyRows(kind, look) {
    let b = mirror(kind === 'f' ? F_BODY : M_BODY);
    if (kind === 'f') b = patch(b, 9, 1, ['B', 'Bc', 'B']); // 고름
    else b = patch(b, 10, 3, ['B', 'c']); // 띠 술
    if (look.badge) b = patch(b, 7, kind === 'f' ? 2 : 3, ['yy']);
    if (look.lamp) b = patch(b, 0, 3, ['.K', 'KQ', 'Kq']);
    return b;
  }
  const FOOT = ['KFK'];
  const ITEM = ['n', 'T', 'n'];
  const BOOK = ['KKK', 'KyK', 'KcK'];
  const ARM_UP = ['..KK', '.KRK', 'KRK.', 'KK..'];
  const SCROLL_OPEN = ['n...n', 'TTtTT', 'TtTTt', 'n...n'];
  const FW = 22, OX = 3;
  function reaperFrame(kind, rank, pose, i) {
    const look = LOOKS[Math.min(rank, LOOKS.length - 1)];
    const head = headRows(kind, look), body = bodyRows(kind, look);
    let bob = 0, lf = 0, rf = 0, hb = 0;
    if (pose === 'idle') { bob = 0; hb = [0, 0, 1, 1][i % 4]; }
    if (pose === 'walk') { bob = [0, 1, 0, 1][i % 4]; hb = bob; lf = i % 4 === 0 ? -1 : 0; rf = i % 4 === 2 ? -1 : 0; }
    if (pose === 'reap') { hb = i % 2 ? -1 : 0; }
    const top = 1, by = top + head.length; // 머리 12줄
    const parts = [
      [FOOT, OX + 4, by + body.length + lf],
      [FOOT, OX + 9, by + body.length + rf],
      [body, OX, by + bob],
      [head, OX, top + hb],
    ];
    if (pose !== 'reap') parts.push([look.book ? BOOK : ITEM, OX + 13, by + 3 + bob]);
    else { parts.push([ARM_UP, OX + 12, by - 3]); parts.push([SCROLL_OPEN, OX + 15, by - 7 + (i % 2)]); }
    return compose(FW, by + body.length + 2, parts, { R: look.R, L: look.L, r: look.r, B: look.B, c: look.c, U: look.U, u: look.u });
  }

  // ---------- 혼령 (8x9) ----------
  const SOUL_BASE = [
    '.....q..',
    '....qQ..',
    '...qQq..',
    '..qQzQq.',
    '.qQzzzQq',
    '.qzEzEzq',
    '.qQPzPQq',
    '..qQQQq.',
    '...qqq..',
  ];
  const SOUL = [
    SOUL_BASE,
    patch(SOUL_BASE, 0, 0, ['______q_', '_____qQ_', '____qQq_']),
    patch(SOUL_BASE, 0, 0, ['____q___', '___qQ___', '___qQq__']),
  ];
  const SOUL_PAL = [
    { q: '#3561c9', Q: '#6fb0ff', z: '#d8f6ff' },
    { q: '#1f8f79', Q: '#55e0b3', z: '#d9fff1' },
    { q: '#b07a12', Q: '#ffd34a', z: '#fff7cc' },
    { q: '#9c1c4a', Q: '#ff5d8f', z: '#ffe0ea' },
  ];

  // ---------- 원귀 (14x17) ----------
  const WRAITH = [
    '....KKKKK.....',
    '...KAAAAAK....',
    '..KAaAAAAAK...',
    '..KAaiiiAAAK..',
    '..KAieKiiAAK..',
    '..KAiiiiiAaK..',
    '..KAAijiAAaK..',
    '.KjKAiiiAKaAK.',
    'KjiiiiiiiiijK.',
    'KjjiiiijiiijK.',
    '.KKKiiijiiKK..',
    '...Kiiijiik...',
    '...Kjiijiik...',
    '....Kiijik....',
    '....Kjijk.....',
    '.....Kjk......',
    '......K.......',
  ];
  const WRAITH2 = patch(WRAITH, 0, 13, ['____Kiijik____', '_____Kjijk____', '______Kjk_____', '_______K______']);

  // ---------- 졸개 차사 (10x13) ----------
  const MINI = mirror(['...KK', '..KHH', '.KKKK', 'KGgGG', '.KKKK', '.KSSS', '.KSES', '..KKK', '.KRRW', '.KRBB', '.KRRR', '..KKK']);
  function miniFrame(pose, i) {
    const bob = pose === 'walk' ? [0, 1, 0, 1][i % 4] : [0, 0, 1, 1][i % 4];
    const lf = pose === 'walk' && i % 4 === 0 ? -1 : 0, rf = pose === 'walk' && i % 4 === 2 ? -1 : 0;
    return compose(10, 14, [[['K'], 3, 13 + lf], [['K'], 6, 13 + rf], [MINI, 0, 1 + bob]], { R: '#3b4a5e', L: '#5d7390', r: '#26303e', B: '#6a8fb0' });
  }

  // ---------- 소품 ----------
  const LANTERN = [
    '..KKK..',
    '...K...',
    '.KKKKK.',
    'KcBoBcK',
    'KBoyoBK',
    'KqQzQqK',
    'KqQQQqK',
    '.KKKKK.',
    '...b...',
    '...y...',
  ];
  const JANGSEUNG = [
    '..KKKKK..',
    '.KHhHHHK.',
    'KHHHHHHHK',
    'KnTTTTTnK',
    'KTEKTKETK',
    'KTTTTTTTK',
    'KTnTnTnTK',
    'KTTKKKTTK',
    'KTwTwTwTK',
    'KTTKKKTTK',
    '.KTTTTTK.',
    '.KtTTTtK.',
    '.KTxxxTK.',
    '.KTxTxTK.',
    '.KTxxxTK.',
    '.KTxTxTK.',
    '.KTxxxTK.',
    '.KtTTTtK.',
    '.KTTTTTK.',
    '.KtTTTtK.',
    '.KTTTTTK.',
    'KKKKKKKKK',
  ];
  const BOAT = [
    '..............K.......',
    '..............Kn......',
    '..............Kn......',
    'KK............Kn....KK',
    'KnKKKKKKKKKKKKKKKKKKnK',
    '.KnnnnTnnnnnnnnnTnnnK.',
    '..KxnnnnnnnnnnnnnnxK..',
    '...KKKKKKKKKKKKKKKK...',
  ];

  // ---------- 아이콘 ----------
  const IC_JADE = ['..KKKK..', '.KQQzzK.', 'KQQQQzZK', 'KqQQQQzK', 'KqqQQQQK', '.KqqQQK.', '..KKKK..'];
  const IC_SCROLL = ['nxxxxn', 'TTTTTt', 'TtTtTt', 'TTTTTt', 'TtTTtt', 'nxxxxn'];
  // 성장 메뉴 아이콘 (10px)
  const UI_IC = {
    sprout: ['.KK....KK.', 'K32K..K23K', 'K222KK222K', '.K221122K.', '..KK11KK..', '...K11K...', '.KKKKKKKK.', '.KBBBBBBK.', '..KccccK..', '...KKKK...'],   // 신입 차사 7일 수련
    pen: ['........KK', '.......KnK', '......KnK.', '.....KnK..', '....KnK...', '...KxK....', '..KAAK....', '.KAaK.....', 'KAAK......', 'KK........'],
    step: ['..........', '..........', '..KKKKK...', '.KTtTtTK..', 'KTtTtTtTK.', 'KtTtTtTtTK', 'KTtTtTtTtK', '.KKKKKKKK.'],
    call: ['....q.....', '...qQ.....', '...Qq.....', '..qQQq....', '.qQzzQq...', 'qQzzzzQq..', 'qQzEzEzQ..', 'qQzzzzQq..', '.qQQQQq...', '..qqqq....'],
    hand: ['nn......nn', 'xTTTTTTTTx', 'xTtTtTTtTx', 'xTTTTTTTTx', 'xTtTTtTtTx', 'xTTTTTTTTx', 'nn......nn'],
    luck: ['...KKKK...', '..KbybbK..', '...KBBK...', '..KBBBBK..', '.KBBoBBBK.', 'KBBoyoBBBK', 'KBBBoBBBcK', 'KcBBBBBccK', '.KccccccK.', '..KKKKKK..'],
    minion: ['....KK....', '...KHHK...', '.KKKDDKKK.', 'KGGgGGGGGK', '.KKKKKKKK.', '..KSSSSK..', '..KESSEK..', '..KPSSPK..', '...KKKK...', '..KRRWRK..'],
    drill: ['K.........', 'KBBBo.....', 'KBBBBBo...', 'KBcBBBBB..', 'KBBcBBBo..', 'KBBBBo....', 'K.........', 'K.........', 'K.........', 'K.........'],
    rod: ['........KK..', '.......KnnK.', '......KnxKj.', '.....KnxK.j.', '....KnxK..j.', '...KnxK...j.', '..KnxK...KKK', '.KxxK...KRRK', 'KxxK....KWWK', 'KKK......KK.'],   // 낚시 버튼 (낚싯대 · 찌)
    goal: ['....KK....', '...K5yK...', '...K55K...', 'KKKK55KKKK', 'K5y555554K', '.K555554K.', '..K5554K..', '.K554K54K.', '.K54K.K4K.', '.KKK...KK.'],   // 오늘의 목표 (별)
    ledger: ['KKKKKKKKK.', 'KcBBBBBBK.', 'KcBTTTTBK.', 'KcBBBBBBK.', 'KcBTTTBBK.', 'KcBBBBBBK.', 'KcByBBBBK.', 'KKKKKKKKK.'],
    gate: ['K.KKKKKK.K', 'KKBBBBBBKK', '.KBKKKKBK.', '.KB....BK.', '.KB....BK.', '.KB....BK.', '.KB....BK.', '.KB....BK.', '.KB....BK.', 'KKKK..KKKK'],
    gear: ['...KK.....', '.K.vvK.K..', 'KvKvvKvvK.', '.KvvvvvK..', 'KvvKKKvvK.', 'KvvK.KvvK.', '.KvvKvvK..', 'KvKvvKvK..', '.K.KvK.K..', '...KK.....'],
    wraith: ['..KKKKK...', '.KAAAAAK..', 'KAAiiiAAK.', 'KAieKiAAK.', 'KAiiiiAAK.', 'KiiiiiiiK.', 'KiijiijiK.', '.KiiiiiK..', '..KjiijK..', '...KKKK...'],
  };
  // 저승 월급 봉투: 옥이 삐죽 나온 봉투 + 붉은 봉인
  UI_IC.mpass = ['....KKKK....', '...K1223K...', '...K1122K...', '.KKKKKKKKKK.', 'KTTTTTTTTTTK', 'KtTTTTTTTTtK', 'KTtTTTTTTtTK', 'KTTtTBBTtTTK', 'KTTTtBotTTTK', 'KTTTTBBTTTTK', 'KttttttttttK', '.KKKKKKKKKK.'];
  // 낚시 경쟁: 혼불 미끼(푸른 불꽃 + 낚싯바늘) · 금빛 미끼(금빛 여의주 + 바늘) · 낚시왕 월정액(왕관 + 물고기)
  UI_IC.hbait = ['.....KK.....', '....KzQK....', '...KzZQK....', '...KQzQqK...', '..KQzZzQK...', '..KqQzQqK...', '...KqQqK....', '....KKK.....', '.....Kj.....', '..K..Kj.....', '..KjjjK.....', '...KKK......'];
  UI_IC.ybait = ['....KKKK....', '...K5yy5K...', '..K5yZy55K..', '..K5yy555K..', '..K55554bK..', '...K5544K...', '....KKKK....', '.....Kj.....', '.....Kj.....', '..K..Kj.....', '..KjjjK.....', '...KKK......'];
  UI_IC.fpass = ['.K..K..K..K.', '.K5K5KK5K5K.', '.K55555555K.', '..KKKKKKKK..', '............', '..KKKKK..K..', '.KQQQQQKKQK.', 'KQzEQQQQQQK.', 'KQQQQQQQQK..', '.KqqqqqKKqK.', '..KKKKK..K..', '............'];
  // 메뉴 묶음 아이콘: 도전(쌍칼) · 선물 상자(접속 선물 · 혜택)
  UI_IC.chal = ['.KK..........KK.', 'KijK........KjiK', '.KijK......KjiK.', '..KijK....KjiK..', '...KijK..KjiK...', '....KijKKjiK....', '.....KijKiK.....', '......KijK......', '..K..KjKijK..K..', '.K4KKjiKKijKK4K.', '..K5jiK..Kij5K..', '...KyK....KyK...', '..KxK5K..K5KxK..', '.KnK.K4KK4K.KnK.', 'KBK...K..K...KBK', '.K............K.'];   // 쌍칼 X
  UI_IC.gift = ['..KK....KK..', '.KBBK..KBBK.', '..KBBKKBBK..', 'KKKKKKKKKKKK', 'KBBBB55BBBBK', 'KccccyyccccK', '.KBBB55BBBK.', '.KBBB55BBBK.', '.KBBB55BBBK.', '.KcccyycccK.', '.KKKKKKKKKK.'];
  // 저승 시즌 패스: 금 막대에 걸린 붉은 깃발 + 금빛 훈장
  UI_IC.spass = ['.KKKKKKKKKK.', 'K4555555554K', '.KKKKKKKKKK.', '..KBBBBBBK..', '..KBo55oBK..', '..KB5yy5BK..', '..KB5yy5BK..', '..KBo55oBK..', '..KBBBBBBK..', '..KBBccBBK..', '..KBcKKcBK..', '..KKK..KKK..'];
  // 저승 뒷산 아이콘 (이모지 대신): 약수 · 명상 · 돌탑 · 정자 · 산
  UI_IC.spring = ['.....K......', '....KQK.....', '....KQK.....', '...KQzQK....', '...KQzQK....', '..KQQzQQK...', '..KQZQQQK...', '.KQZQQQQqK..', '.KQQQQQQqK..', '.KqQQQQqqK..', '..KqqqqqK...', '...KKKKK....'];
  UI_IC.med = ['....KKKK....', '...KSSSSK...', '...KSmmSK...', '...KSSSSK...', '....KKKK....', '..KKllllKK..', '.KllLLLLllK.', 'KSlLLLLLLlSK', 'KKlLLLLLLlKK', '.KLLLLLLLLK.', 'KLLLLLLLLLLK', '.KKKKKKKKKK.'];
  UI_IC.cairn = ['....KKKK....', '...KijjjK...', '....KKKK....', '...KKKKKK...', '..KijjjjkK..', '...KKKKKK...', '..KKKKKKKK..', '.KijjjjjjkK.', '..KKKKKKKK..', '.KKKKKKKKKK.', 'KijjjjjjjjkK', '.KKKKKKKKKK.'];
  UI_IC.riddle = ['.....55.....', '..KKKKKKKK..', '.KBBBBBBBBK.', 'KBBBBBBBBBBK', 'KKKKKKKKKKKK', '..Kc....cK..', '..Kc....cK..', '..Kc....cK..', '..Kc....cK..', '.KKKKKKKKKK.', '.KxxxxxxxxK.', '.KKKKKKKKKK.'];
  UI_IC.mtn = ['......K.....', '.....KWK....', '....KWiWK...', '....KjjiK...', '...KjjjjjK..', '..K11jjjjjK.', '..K121jjjjK.', '.K22112jjjjK', '.K221122jjjK', 'K22221112jjK', 'K222222111jK', 'KKKKKKKKKKKK'];
  // 주막 탕약 4종: 망각탕(사발 + 김) · 연꽃차(청자 찻잔 + 연꽃) · 혼불주(호리병 + 혼불) · 생사단(금 접시 위 붉은 단약)
  UI_IC.br_mangtang = ['...z..z..z..', '..z..z..z...', '...z..z..z..', 'KKKKKKKKKKKK', 'Kn22332222nK', 'KnnnnnnnnnnK', '.KnnnnnnnnK.', '.KxnnnnnnxK.', '..KxxxxxxK..', '...KKKKKK...'];
  UI_IC.br_lotustea = ['.....PP.....', '..P.PMMP.P..', '..PPPMMPPP..', 'KKKPPPPPPKKK', 'K3222222222K', '.K22222221K.', '..K222211K..', '...KKKKKK...', '...K1111K...', '...KKKKKK...'];
  UI_IC.br_honju = ['....QQ....', '...QzzQ...', '...QzZQ...', '....KK....', '...KxxK...', '..KTTttK..', '..KTTTtK..', '...KTtK...', '.KTTTTTtK.', 'KTTBBBBTtK', 'KTTBy5BTtK', 'KTTBBBBTtK', '.KTTTTttK.', '..KKKKKK..'];
  UI_IC.br_saengdan = ['.y..KKKK....', 'yWy.KoBBK.y.', '.yKoyBBBcK..', '..KBBBBBcK..', '..KBBBBccK..', '...KccccK...', '.KKKKKKKKKK.', 'K5555555554K', '.K44444444K.', '..KKKKKKKK..'];
  // 레벨업 한정 패키지: 금빛 위 화살표
  // 상점 상품 아이콘: 시간의 두루마리(모래시계) · 큰 두루마리(금 축) · 신입 차사 선물 상자 · 승진 응원 깃발 · 염라의 인장(옥새)
  UI_IC.tscroll = ['.KK......KK.', 'KxxKKKKKKxxK', 'KnxTTTTTTxnK', 'KnxTnnnnTxnK', 'KnxTt55tTxnK', 'KnxTTttTTxnK', 'KnxTTt5TTxnK', 'KnxTt55tTxnK', 'KnxTnnnnTxnK', 'KnxTTTTTTxnK', 'KxxKKKKKKxxK', '.KK......KK.'];
  UI_IC.tscroll2 = ['.KK......KK.', 'K44KKKKKK44K', 'K54TTTTTT45K', 'K54TnnnnT45K', 'K54Tt55tT45K', 'K54TTttTT45K', 'K54TTt5TT45K', 'K54Tt55tT45K', 'K54TnnnnT45K', 'K54TTTTTT45K', 'K44KKKKKK44K', '.KK......KK.'];
  UI_IC.starter = ['..KK....KK..', '.KBoK..KoBK.', '.KBBBKKBBBK.', '..KKBccBKK..', 'KKKKKKKKKKKK', 'K3222Bo2223K', 'K1111Bc1111K', 'KKKKKKKKKKKK', '.K222Bo222K.', '.K111Bc111K.', '.K111Bc111K.', '.KKKKKKKKKK.'];
  UI_IC.promo = ['K5K.........', 'KxKKKKKKKKKK', 'KxKBBBB5BBoK', 'KxKBBB555BBK', 'KxKBB55555BK', 'KxKBBB555BBK', 'KxKBBB555BBK', 'KxKccccccccK', 'KxKKcKKcKKcK', 'KxK.K..K..K.', 'KxK.........', 'KnK.........'];
  UI_IC.seal = ['....KKKK....', '...K5yy5K...', '...K5555K...', '....K44K....', '..KKK44KKK..', '.K55555555K.', '.K5y555554K.', '.K44444444K.', '.KBoBBBBoBK.', '.KBBWBBWBBK.', '.KccccccccK.', '..KKKKKKKK..'];
  UI_IC.noads = ['...K.....K....', '....K...K.....', '.....K.K......', 'KKKKKKKKKKK...', 'KjEEEEEEEjK...', 'KjEyEEyyEjK...', 'KjyEyEyEyjK...', 'KjyyyEyEyKKKK.', 'KjyEyEyyKeeeeK', 'KjEEEEEEKZZZZK', 'KKKKKKKKKeeeeK', '...KjjjK.KKKK.'];   // 광고 제거: 'AD' 화면 + 금지 표시
  UI_IC.lvp = ['....KK....', '...K55K...', '..K5yy5K..', '.K5yyyy5K.', 'K55yyyy55K', 'KKK5yy5KKK', '..K5yy5K..', '..K5yy5K..', '..K5445K..', '..KKKKKK..'];
  // 새 세계 도착 패키지: 붉은 세계 문 안에 푸른 소용돌이
  UI_IC.wpack = ['KKKKKKKKKKKK', 'KBBBBBBBBBBK', 'KKKKKKKKKKKK', '.KcK5555KcK.', '.KBKQzzQKBK.', '.KBKzQQzKBK.', '.KBKQzWQKBK.', '.KBKzQQzKBK.', '.KBKQzzQKBK.', '.KBKqQQqKBK.', 'KKBKKKKKKBKK', 'KccK....KccK'];
  UI_IC.lock = ['...KKKK...', '..KiKKiK..', '..Ki..iK..', '..Ki..iK..', '.KKKKKKKK.', '.K555555K.', '.K54KK45K.', '.K554455K.', '.K555555K.', '.KKKKKKKK.'];
  // 업화석: 검보랏빛 흑요석에 붉은 업화가 갈라져 빛남
  UI_IC.hstone = ['....KKKK....', '...KllLLK...', '..KlwLLLLK..', '.KllLoBLLLK.', 'KlLLLBoLLLLK', 'KlLLBoyBLLRK', 'KLLLLBoBLLRK', 'KLLLBoLLLLRK', '.KLLoBLLLRK.', '..KLLLLLRK..', '...KLLRRK...', '....KKKK....'];
  // 승진 기념 패키지: 금끈 묶은 보따리 + 가운데 계급 패 (계급마다 보따리 색)
  const RPACK = ['...KK..KK...', '...K5KK5K...', '....K55K....', '...KBBBBK...', '..KBBBBBBK..', '.KBBKKKKBBK.', '.KBK5555KBK.', 'KBBK5w55KBBK', 'KBBBKKKKBBBK', 'KcBBBBBBBBcK', '.KccBBBBccK.', '..KKKKKKKK..'];
  const rpk = (b, c) => RPACK.map(r => [...r].map(ch => ch === 'B' ? b : ch === 'c' ? c : ch).join(''));
  UI_IC.rp4 = rpk('Q', 'q');   // 차사장: 푸른 보따리
  UI_IC.rp5 = rpk('B', 'c');   // 판관: 붉은 보따리
  UI_IC.rp6 = rpk('l', 'L');   // 명부 판관: 보랏빛 보따리
  UI_IC.rp7 = rpk('5', '4').map(r => r.replace(/K5555K/, 'KBBBBK').replace(/K5w55K/, 'KBwBBK'));   // 시왕: 금 보따리 + 붉은 패
  // ---------- 꽃밭 (16x16: 흙두둑 + 단계별 식물) ----------
  const PLANT = [
    ['..........', '..........', '..........', '..........', '..........', '..........', '...g..g...', '....gg....', '....G.....', '....G.....'],
    ['..........', '..........', '....pP....', '....PP....', '....G.....', '..g.G.g...', '...gGg....', '....G.....', '....G.....', '....G.....'],
    ['..........', '...pPPp...', '..pPPPPp..', '...PPPP...', '....G.....', '.gg.G.gg..', '..ggGgg...', '....G.....', '....G.....', '....G.....'],
    ['..P...P...', '.PPP.PPP..', '..PPyPP...', '.PPyyyPP..', '..PPyPP...', '.PP.G.PP..', '..g.G.g...', '...gGg....', '....G.....', '....G.....'],
  ];
  const SOIL = ['................', '..nnnnnnnnnnnn..', '.nxnnxnnnxnnxnn.', 'nxxnxxnxnxxnxxnn', 'xxnxxxxnxxxnxxxx', '.xxxxxxxxxxxxxx.'];
  function plantFrame(stage, pal) {
    const parts = [[SOIL, 0, 10]];
    if (stage >= 0) parts.push([PLANT[stage], 3, 1]);
    return compose(16, 16, parts, Object.assign({ G: '#2f6a3a', g: '#5ec46a', n: '#6a4a2e', x: '#3e2a1a' }, pal));
  }

  // ---------- 특별 혼령 (도감, 10x11) ----------
  const PAD = SOUL_BASE.map(r => '.' + r + '.'); while (PAD.length < 11) PAD.unshift('..........');
  const SP_ACC = [
    [5, 1, ['BB', 'B.']], // 아이: 댕기
    [3, 9, ['iiii', '.ii.']], // 할아버지: 수염
    [2, 0, ['..KK..', 'KKKKKK']], // 선비: 갓
    [3, 0, ['y.y.', 'yByy']], // 신부: 족두리
    [3, 0, ['.B..', 'KKKK']], // 군졸: 전립
    [1, 1, ['..TTTT..', 'TTttTTTT']], // 어부: 삿갓
    [8, 7, ['Bb', 'BB']], // 상인: 주머니
    [2, 9, ['b.b.b.']], // 스님: 염주
    [0, 4, ['P.', 'PP', 'P.']], // 무희: 부채
    [8, 8, ['TT', '.T']], // 주정뱅이: 술잔
    [2, 1, ['q....q', 'qq..qq']], // 고양이: 귀
    [1, 4, ['n.......n', 'n.......n']], // 강아지: 귀
    [4, 0, ['g.', 'gg']], // 약초꾼: 잎
    [2, 0, ['.yyyy.', 'yyByyy']], // 장군: 투구
    [6, 1, ['y', 'yB']], // 기생: 비녀
    [2, 1, ['y....y', 'y....y']], // 도깨비: 뿔
    [1, 2, ['y......y', '.y....y.']], // 용: 뿔·수염
    [0, 0, []], // 태고: 큰 보랏빛
  ];
  const SP_PAL = [0, 0, 0, 3, 0, 1, 2, 0, 3, 3, 1, 0, 1, 2, 3, 1, 2, -1];
  function specialFrame(i) {
    const rows = SP_ACC[i][2].length ? patch(PAD, SP_ACC[i][0], SP_ACC[i][1], SP_ACC[i][2]) : PAD;
    const pal = SP_PAL[i] < 0 ? { q: '#5a2a9a', Q: '#a070ff', z: '#eadcff' } : SOUL_PAL[SP_PAL[i]];
    return bake(rows, Object.assign({}, pal, { n: '#d8c090' }));
  }

  // ---------- 주민 · 동물 ----------
  const NPC = {
    jumo: { rows: mirror(['..KKK', '.KAAA', '.KAaA', 'KAAAA', 'KASSS', 'KASES', '.KSPS', '..KKK', '.KWWW', 'KWWBB', 'KSKUU', '.KUWW', '.KUWW', 'KUUWW', 'KKKKK']), pal: { U: '#8a3a3a', W: '#efe6d8' } },
    elder: { rows: mirror(['.....', '..KKK', '.KiSS', '.KiSS', '.KSES', '.KSSS', '..Kii', '..Kii', '.KjjW', 'KjjjW', 'KSKjj', '.Kjjj', '.Kjjj', '.Kjjj', '.KKKK']), pal: { j: '#8a8aa0', i: '#f0f0f0' }, cane: 1 },
    gob: { rows: mirror(['.y...', '.yK..', '.KOOO', 'KOOOO', 'KOEOO', 'KOOwO', '.KOOO', '..KKK', '.KBBB', 'KBBcB', 'KOKBB', '.KTTT', '.KTTT', '.KTTT', '.KKKK']), pal: { O: '#5ec46a', B: '#3a6ab0', c: '#24447a', T: '#c8a060', w: '#ffffff', E: '#1a1024' } },
    mudang: { rows: mirror(['..K.K', '.KyKy', '.KBBB', 'KAAAA', 'KASSS', 'KASES', '.KSPS', '..KKK', '.KBWW', 'KBBRR', 'KSKRR', '.KRBR', '.KRBR', 'KRRBR', 'KKKKK']), pal: { B: '#3a6ae0', R: '#e04050', W: '#f0f0f0', y: '#ffd34a' } },
    sansin: { rows: mirror(['..KKK', '.KiiK', 'KiiSS', 'KiSES', 'KiSSS', '.Kiii', 'KWiii', 'KWWii', 'KWWWW', 'KSWWW', '.KWWW', '.KWWW', 'KWWWW', 'KWWWW', 'KKKKK']), pal: { W: '#e8eef8', i: '#ffffff' }, cane: 1 },
    boat: { rows: mirror(['.KKKK', 'KTTTT', 'KtTTT', '..KKK', '..KSS', '..KSE', '...KK', '..KRR', '.KRRR', '.KSRR', '..KRR', '..KRR', '..KRR', '..KRR', '..KKK']), pal: { R: '#3a4a5a', T: '#c8a860', t: '#9a7a40' } },
  };
  const CAT = [['.K..K...', 'KAKKAK..', 'KAEAEK..', 'KAAAAKK.', '.KAAAAAK', '.KKKKKK.'], ['.K..K...', 'KAKKAK..', 'KAKAKK..', 'KAAAAK.K', '.KAAAAAK', '.KKKKKK.']];
  const CROW = [['..KK..', '.KKEK.', 'KKKKKy', '.KKK..', '..y...'], ['K....K', 'KK..KK', '.KKKK.', '..KEKy', '..KK..']];

  // ---------- 펫 (10x9 몸통 4종 + 장식) ----------
  const PET_BODY = {
    bird: ['....KKKK..', '...KHHHHK.', '...KHHEHKy', '..KBBHHHK.', '.KBBBbBBK.', 'KBBBbbBBK.', 'KBBBBBBK..', '.KKbbKK...', '...y.y....'],
    quad: ['......K.K.', '.....KHKHK', '.....KHHHK', 'K....KHHEK', 'BK..KBBHHK', '.BKKBBBBK.', '..KBBbBBK.', '..KBbbBBK.', '..KK.KK...'],
    round: ['..........', '...KKKK...', '..KBBBBK..', '.KBEBBEBK.', '.KBBBBBBK.', 'KBBbbbbBBK', 'KBbbbbbbBK', '.KBBBBBBK.', '..KK..KK..'],
    dragon: ['.......y.y', '......KHHK', '.....KHHEK', '..KK.KHHHy', '.KBBKKBBK.', 'KBbBBBBbK.', 'KBBK.KbBBK', '.KK...KBBK', '........KK'],
  };
  const PET_ACC = {
    wing: [2, 0, ['.yy.yy', 'y..y..']], longear: [5, 0, ['.K.K', 'KHKH']], beak: [8, 3, ['y']], mask: [6, 2, ['bbbb']],
    shag: [4, 3, ['b.b.b']], tuft: [3, 0, ['K....K']], shell: [2, 2, ['.bbbb.', 'bBbbBb']], horn: [7, 0, ['y']],
    crest: [5, 0, ['.yy', 'y..']], stripe: [4, 5, ['b.b.']], fire: [0, 3, ['y', 'oy']],
  };
  function petFrame(pet, i, small) {
    if (!small && typeof PET_ART !== 'undefined' && PET_ART[pet.id]) { const A = PET_ART[pet.id]; return compose(16, 14, [[A.rows, 1, i % 2 ? 1 : 0]], Object.assign({ E: '#1a1024', w: '#ffffff', P: '#ff9ab0' }, A.pal)); }
    let rows = PET_BODY[pet.kind].slice();
    if (pet.acc && PET_ACC[pet.acc]) { const [x, y, r] = PET_ACC[pet.acc]; rows = patch(rows, x, y, r); }
    if (i % 2) rows = pet.kind === 'bird' || pet.kind === 'dragon' ? patch(rows, 0, 4, [pet.kind === 'bird' ? '.KbbbBBK..' : '.KBBKKBBK.']) : rows;
    return compose(12, 11, [[rows, 1, i % 2 ? 1 : 2]], Object.assign({ E: '#1a1024', o: '#ff7a30' }, pet.pal));
  }

  // 도감 그림(큰 그림)으로 걷는 두 프레임 만들기: 1번 프레임은 몸이 1칸 올라가고, 다리(맨 아래 3줄)가 앞뒤로 엇갈림
  function walkFrame(src, f) {
    if (!src) return null; if (!f) return src;
    const w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const d = src.getContext('2d').getImageData(0, 0, w, h).data; let bot = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) bot = y;
    const legTop = bot - 2, mid = Math.floor(w / 2);
    g.drawImage(src, 0, 0, w, legTop, 0, -1, w, legTop);                                   // 몸통: 1칸 위로
    g.drawImage(src, 0, legTop, mid, h - legTop, 1, legTop - 1, mid, h - legTop);          // 뒷다리: 앞으로
    g.drawImage(src, mid, legTop, w - mid, h - legTop, mid - 1, legTop - 1, w - mid, h - legTop); // 앞다리: 뒤로
    return c;
  }
  const cache = {};
  function get(key, fn) { return cache[key] || (cache[key] = fn()); }
  return {
    // 큰 저승사자 그림 (정보 · 승진 · 순위 · 대화): 게임 속 작은 저승사자를 2배로 키워 같은 모습으로 (꾸미기 포함)
    reaper: (kind, rank, pose, i, deco) => get(`R${kind}${rank}${pose}${i % 4}${deco || ''}`, () => {
      const t = Tiny.reaper(kind, rank, 'down', pose === 'reap' ? 'reap' : pose === 'walk' ? 'walk' : 'idle', i, deco), c = document.createElement('canvas'); c.width = 44; c.height = 51;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(t, Math.round((44 - t.width * 2) / 2), 51 - t.height * 2, t.width * 2, t.height * 2); return c; }),
    LOOKS,
    soul: (tier, i) => get(`s${tier}${i % 3}`, () => Art3.soul(SOUL_PAL[tier], i)),
    wraith: i => get(`w${i % 2}`, () => Art3.wraith(i)),
    plant: (stage, pal, key) => get(`p${key}${stage}`, () => plantFrame(stage, pal)),
    special: i => get(`sp${i}`, () => specialFrame(i)),
    npc: name => get(`n${name}`, () => Art3.npc(name)),
    cat: i => get(`cat${i}`, () => bake(CAT[i % 2], { A: '#3a3a4a', E: '#ffd34a' })),
    crow: i => get(`crow${i}`, () => bake(CROW[i % 2], { E: '#ff5a5a' })),
    pet: (pet, i) => get(`pet${pet.id}${i % 2}`, () => petArt3(pet.id, i) || petFrame(pet, i)),
    tinyReaper: (kind, rank, dir, pose, i, deco) => get(`tr${kind}${rank}${dir}${pose}${i % 4}${deco || ''}`, () => Tiny.reaper(kind, rank, dir, pose, i, deco)),
    minit: (dir, pose, i) => get(`tm${dir}${pose}${i % 4}`, () => Tiny.mini(dir, pose, i)),
    npct: (name, i) => get(`tn${name}${i % 4}`, () => Tiny.npc(name, i)),
    soult: (tier, i) => get(`ts${tier}${i % 3}`, () => Tiny.soul(SOUL_PAL[tier], i)),
    soulx: (shape, tier, i) => get(`tx${shape}${tier}${i % 3}`, () => Tiny.soulShape(shape, SOUL_PAL[tier], i)),   // 지역마다 다른 혼 모양 (BAL.mapsOn)
    wraitht: i => get(`tw${i % 2}`, () => Tiny.wraith(i)),
    petTiny: (pet, i) => get(`pt${pet.id}${i % 2}`, () => (pet.mapArt && typeof petArt3 === 'function' && (pet.mapBob ? petArt3(pet.id, i) : walkFrame(petArt3(pet.id, 0), i % 2))) || petFrame(pet, i, true)), // mapArt: 맵에서도 도감 그림 그대로 (이벤트 영물) + 걷는 프레임
    mini: (pose, i) => get(`m${pose}${i % 4}`, () => Art3.mini(pose, i)),
    lantern: (lit) => get(`l${lit}`, () => bake(LANTERN, lit === 2 ? { B: '#e8b030', c: '#9a6a10', o: '#fff0a0', q: '#c88a10', Q: '#ffd040' } : null)),
    jangseung: () => get('js', () => bake(JANGSEUNG, { E: '#c3313e' })),
    boat: () => get('boat', () => bake(BOAT)),
    ui: name => get(`u${name}`, () => bake(UI_IC[name])),
    icon: name => get(`i${name}`, () => name === 'soul' ? bake(SOUL_BASE) : bake(name === 'jade' ? IC_JADE : IC_SCROLL, { q: '#1f8f5a', Q: '#4fd68f', z: '#c8ffe0', Z: '#ffffff' })),
    SOUL_PAL,
  };
})();
