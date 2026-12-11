// ===== 탑다운 맵용 작은 도트 (16x20): 앞 · 뒤 · 옆 3방향 + 걷기 =====
const TINY_PAL = Object.assign({}, R2_PAL, { U: '#22202a', u: '#3a3846', Y: '#ffe08a', O: '#c89a30', G: '#e83a3a', I: '#d8d4cc' });
const Tiny = (() => {
  const HAT = {
    gat: mirror(['.....KKK', '.....KHh', '.....KHH', '..KKKKjj', '.KHHHHHH', '..KKKKKK']),
    samo: mirror(['........', '.....KKK', '....KHhH', 'KK..KHHH', 'KHKKjjjj', 'KK.KKKKK']),
    crown: mirror(['.....K.K', '....KYKY', '....KYYY', '....KOGY', '....KYYY', '....KKKK']),
    myeon: mirror(['.KKKKKKK', '.KHHHHHH', '.KKKKKKK', '.O..KHHH', '.Y..KYYY', '.O..KKKK']),
    none: mirror(['', '', '', '', '', '']).map(() => '................'),
    bun: mirror(['', '', '......KK', '.....KAA', '....KKAA', '....KAAA']),
    topknot: mirror(['', '', '.......K', '......KA', '....KKKK', '....KAAA']),
    straw: mirror(['.......K', '.....KKT', '...KKTTT', '.KKTTxTT', 'KKKKKKKK', '....KAAA']),
    horns: mirror(['', '', '...KY...', '....KY..', '....KAAA', '...KAAAA']),
    feather: mirror(['......GY', '.....KKK', '....KHHH', '..KKKjjj', '.KHHHHHH', '..KKKKKK']),
  };
  // 옆모습 모자 (오른쪽을 봄): 머리(6~10칸) 위에 맞추고, 사모 날개는 뒤쪽에 하나만, 왕관 보석은 앞쪽에
  const HAT_SIDE = {
    gat: ['......KKKK......', '......KHhK......', '......KHHK......', '...KKKKjjKKKK...', '..KHHHHHHHHHHK..', '...KKKKKKKKKK...'],
    samo: ['................', '......KKKK......', '.....KHhHHK.....', '.KK..KHHHHK.....', '.KHKKjjjjjK.....', '.KK.KKKKKKK.....'],
    crown: ['......K.K.K.....', '.....KYKYKYK....', '.....KYYYYYK....', '.....KYYYOGK....', '.....KYYYYYK....', '.....KKKKKKK....'],
    myeon: ['.KKKKKKKKKKKKK..', '.KHHHHHHHHHHHK..', '.KKKKKKKKKKKKK..', '.O...KHHHHK..O..', '.Y...KYYYYK..Y..', '.O...KKKKKK..O..'],
    feather: ['.......GY.......', '......KKKK......', '......KHHK......', '...KKKKjjKKKK...', '..KHHHHHHHHHHK..', '...KKKKKKKKKK...'],
  };
  const pad16 = r => (r + '................').slice(0, 16);
  const FACE_D = mirror(['....KAAA', '...bKSSS', '...yKSES', '...bKsSS', '....bKKK']);
  const FACE_DF = mirror(['...KAAAA', '...KASSS', '...KASES', '...KAsSS', '...KAKKK']);
  const FACE_U = mirror(['....KAAA', '...bKAAA', '...yKAaA', '...bKAAA', '....bKKK']);
  const FACE_UF = mirror(['...KAAAA', '...KAAAA', '...KAaAA', '...KAAAA', '...KAAAA']);
  const BODY_D = patch(mirror(['....KRRR', '...KRRLR', '..KRRLRR', '..KRRBBB', '..KSRRRR', '...KRRRR', '...KRrRr', '...KKKKK']), 7, 0, ['WW', '.W']);
  const BODY_DF = mirror(['...KARRR', '...KRRLR', '..KRRLRR', '..KRRRRR', '..KSUUUU', '...KUUuU', '..KUuUUu', '..KKKKKK']);
  const BODY_U = patch(mirror(['....KRRR', '...KRRLR', '..KRRLRR', '..KRRBBB', '..KSRRRR', '...KRRRR', '...KRrRr', '...KKKKK']), 6, 1, ['KmNK', 'mNNn', 'KnnK']);
  const BODY_UF = patch(mirror(['...KAAAA', '...KAAAA', '..KRAAAA', '..KRRAAR', '..KSUUUU', '...KUUuU', '..KUuUUu', '..KKKKKK']), 6, 1, ['KmNK', 'mNNn']);
  // 옆모습 (오른쪽을 봄)
  const SIDE_HEAD = ['......KAAAK.....', '.....bKAASSK....', '.....yKAASEK....', '.....bKAsSSK....', '......KKKKK.....'];
  const SIDE_HEAD_F = ['.....KAAAAK.....', '....KAAASSK.....', '....KAAASEK.....', '....KAAsSSK.....', '....KAAKKKK.....'];
  const SIDE_BODY = ['.....KRRWK......', '....KRRLRK......', '...KmKRLRRK.....', '...KNKBBBBK.....', '...KnKRRSK......', '.....KRRRK......', '.....KrRrK......', '.....KKKKK......'];
  const SIDE_BODY_F = ['....KAKRWK......', '....KAKRLK......', '...KmKRLRRK.....', '...KNKRRRRK.....', '...KnKUUSK......', '....KUUuUK......', '....KUuUUUK.....', '....KKKKKKK.....'];
  const LOOKS = Art3.LOOKS;
  function head(dir, kind, hatName, beads) {
    let face = dir === 'up' ? (kind === 'f' ? FACE_UF : FACE_U) : dir === 'side' ? (kind === 'f' ? SIDE_HEAD_F : SIDE_HEAD) : (kind === 'f' ? FACE_DF : FACE_D);
    if (!beads) face = face.map(r => r.replace(/[by]/g, '.'));
    return (dir === 'side' && HAT_SIDE[hatName] ? HAT_SIDE[hatName] : HAT[hatName]).map(pad16).concat(face.map(pad16));
  }
  function body(dir, kind) {
    if (dir === 'side') return (kind === 'f' ? SIDE_BODY_F : SIDE_BODY).map(pad16);
    if (dir === 'up') return (kind === 'f' ? BODY_UF : BODY_U).map(pad16);
    return (kind === 'f' ? BODY_DF : BODY_D).map(pad16);
  }
  // pose: idle · walk(0~3) · reap
  function person(spec, dir, pose, i) {
    const hd = head(dir, spec.kind, spec.hat, spec.beads), bd = body(dir, spec.kind);
    const k = i % 4, bob = pose === 'walk' ? k % 2 : pose === 'idle' && k >= 2 ? 1 : 0;
    let lf = 0, rf = 0;
    if (pose === 'walk') { lf = k === 0 ? -1 : 0; rf = k === 2 ? -1 : 0; }
    const fy = 11 + bd.length - 1;
    const feet = dir === 'side' ? [[['KF'], 6 + (k === 0 ? -1 : k === 2 ? 1 : 0), fy + 1], [['KF'], 8 + (k === 0 ? 1 : k === 2 ? -1 : 0), fy + 1]] : [[['KF'], 5, fy + 1 + lf], [['FK'], 9, fy + 1 + rf]];
    const dp = spec.deco ? decoParts(dir, spec.deco, spec.hat) : { back: [], front: [] };
    let parts = feet.concat([[bd, 0, 11 + bob]], dp.back.map(p => [p[0], p[1], p[2] + bob]), [[hd, 0, bob]], dp.front.map(p => [p[0], p[1], p[2] + bob]));
    const pad = Math.max(0, -Math.min(0, ...dp.back.concat(dp.front).map(p => p[2])));   // 꾸미기가 그림 위로 나가면 그만큼 위를 늘림 (발 위치는 그대로)
    if (pad) parts = parts.map(p => [p[0], p[1], p[2] + pad]);
    if (spec.extra) spec.extra.forEach(e => parts.push([e[2], e[0], e[1] + bob]));
    if (pose === 'reap' && dir !== 'up') parts.push([['KTK', 'TxT', 'KTK'], dir === 'side' ? 11 : 12, 12]);
    return compose(16, fy + 3 + pad, parts, Object.assign({}, TINY_PAL, spec.deco ? DECO_PAL : {}, spec.pal || {}));
  }
  // 이벤트 꾸미기 (deco 글자: s = 목도리 · a = 사슴뿔 머리띠 · b = 복주머니) — 지금 옷 · 모자 위에 살짝 더함
  const DECO_PAL = { Q: '#d8323c', q: '#9a1c28', Z: '#f4ecdc', V: '#d8a878', v: '#8a5a34' };
  const ANTLER = ['v.v', 'vVv', '.v.', '.V.'];
  function decoParts(dir, deco, hat) {
    const back = [], front = [];
    if (deco.includes('a')) { if (hat === 'myeon') { if (dir === 'side') back.push([ANTLER, 5, -3], [ANTLER, 9, -3]); else back.push([ANTLER, 3, -3], [ANTLER, 10, -3]); } // 면류관: 판 위로 솟게 (그림을 위로 3칸 늘림)
      else if (dir === 'side') back.push([ANTLER, 5, 0], [ANTLER, 9, 0]); else back.push([ANTLER, 2, 0], [ANTLER, 11, 0]); } // 보통은 모자 뒤(모자가 뿔 밑동을 덮음)
    if (deco.includes('s')) {
      if (dir === 'side') front.push([['KQZQQK', '.KqqK.'], 4, 11], [['Qq.', '.qQ', '..Z'], 2, 12]);          // 옆: 뒤로 날리는 끝자락
      else if (dir === 'up') front.push([['KQQZQQZQQK', '.KqqqqqqK.'], 3, 11], [['Qq', 'qQ', '.Z'], 7, 13]); // 뒤: 등 가운데로
      else front.push([['KQQZQQZQQK', '.KqqqqqqK.'], 3, 11], [['qQ', 'Qq', 'Z.'], 9, 13]);                // 앞: 가슴 쪽으로
    }
    if (deco.includes('b')) {   // 새해 복주머니: 손에 든 빨간 주머니 (금빛 매듭 · 복 자 무늬)
      const BAG = ['.YY.', 'KqqK', 'KQYK', 'KQQK', '.KK.'];
      if (dir === 'side') front.push([BAG, 6, 12]); else if (dir === 'up') front.push([BAG, 11, 12]); else front.push([BAG, 0, 12]);
    }
    return { back, front };
  }
  function reaper(kind, rank, dir, pose, i, deco) {
    const look = LOOKS[Math.min(rank, 8)];
    return person({ kind, hat: look.hat, beads: look.beads && look.hat === 'gat', pal: look, deco: deco || '' }, dir, pose, i);
  }
  const NPC_SPEC = {
    jumo: { kind: 'f', hat: 'bun', pal: { R: '#e8dfd2', r: '#bcae9a', L: '#ffffff', l: '#ffffff', W: '#ffffff', U: '#8a2e30', u: '#b04446' } },
    elder: { kind: 'm', hat: 'topknot', pal: { R: '#7c7c8c', r: '#5a5a6a', L: '#9a9aaa', B: '#4a4a5a', A: '#eeeeee', a: '#c8c8d4' }, extra: [[6, 8, ['iiii', '.ii.']]] },
    gob: { kind: 'm', hat: 'horns', pal: { R: '#3a5a9a', r: '#24406e', L: '#5a7ac0', B: '#c83a3a', A: '#26381e', S: '#78c484', s: '#4e9a5a', Y: '#f0d070' } },
    fisher: { kind: 'm', hat: 'straw', pal: { R: '#2e6a6a', r: '#1e4a4a', L: '#4a8a86', B: '#c8b48a', T: '#e0cfa0', x: '#a8946a' } },
    boat: { kind: 'm', hat: 'straw', pal: { R: '#3e5a76', r: '#283e54', L: '#5a7896', B: '#b89050', T: '#d4b46a', x: '#a8884a' } },
    mudang: { kind: 'f', hat: 'feather', pal: { R: '#2f5ad0', r: '#1e3c94', L: '#5a7ae6', U: '#c83444', u: '#e85666', H: '#2a2030', h: '#4a3a50', j: '#1a1420', J: '#3a3046' } },
    // 저승 뒷산 · 팔열지옥 사람들
    halmeom: { kind: 'f', hat: 'bun', pal: { R: '#d8d0c0', r: '#b0a890', L: '#f0ead8', U: '#4a4a6a', u: '#62628a', A: '#e8e8ee', a: '#c8c8d4', H: '#e8e8ee', h: '#c8c8d4' } },
    monk: { kind: 'm', hat: 'straw', pal: { R: '#6a6a72', r: '#4a4a52', L: '#8a8a94', B: '#c89a3a', T: '#c8a860', x: '#9a7a40' } },
    sinseon: { kind: 'm', hat: 'topknot', pal: { R: '#bcd8ec', r: '#8aaccc', L: '#e8f4ff', B: '#6a8ab0', A: '#ffffff', a: '#dce2ee' }, extra: [[6, 8, ['iiii', 'iiii', 'iiii', '.ii.']]] },
    okjol: { kind: 'm', hat: 'horns', pal: { R: '#2a2a32', r: '#18181e', L: '#44444e', B: '#c8a040', A: '#1a1010', S: '#d0503a', s: '#9a2a22', Y: '#f0e0c0' } },
    hmerch: { kind: 'm', hat: 'horns', pal: { R: '#6a1a1a', r: '#4a1010', L: '#8a2a2a', B: '#ffd04a', A: '#1a1020', S: '#9a6ac0', s: '#6a4090', Y: '#ffe08a' } },
    sanjigi: { kind: 'm', hat: 'straw', pal: { R: '#4a6a3a', r: '#344e28', L: '#6a8a4a', B: '#8a5a2a', T: '#c8a860', x: '#9a7a40' } },
    prisoner: { kind: 'm', hat: 'topknot', pal: { R: '#d8dce8', r: '#aab0c4', L: '#f0f2f8', B: '#8a8a9a', A: '#3a3a4a', a: '#5a5a6a', S: '#c8d0e0', s: '#a0aac0' } },
    woodgob: { kind: 'm', hat: 'horns', pal: { R: '#7a5a32', r: '#5a4024', L: '#9a7444', B: '#3a2a1a', A: '#2a1a10', S: '#c8a050', s: '#9a7a38', Y: '#f0e0c0' } },
    sansin: { kind: 'm', hat: 'topknot', pal: { R: '#e4eaf4', r: '#b8c2d2', L: '#ffffff', B: '#c8a060', A: '#ffffff', a: '#dce2ee' }, extra: [[6, 8, ['iiii', 'iiii', '.ii.']]] },
    // 지역 대개편 (BAL.mapsOn): 지역마다 사는 사람들 (누르면 한마디)
    yeot: { kind: 'm', hat: 'straw', pal: { R: '#c8782a', r: '#9a5418', L: '#e8a050', B: '#5a3a1a', T: '#e0cfa0', x: '#a8946a' }, extra: [[0, 12, ['KKKKKK', 'KYOYOK', 'KKKKKK']]] },
    dkid: { kind: 'm', hat: 'horns', pal: { R: '#d8a030', r: '#a87418', L: '#f0c050', B: '#2a1a10', A: '#2a3a1a', S: '#7ac06a', s: '#4e8a44', Y: '#f0e0c0', E: '#ffe040' }, extra: [[12, 9, ['.KK.', 'KYYK', 'KOYK', '.KOK', '..KK']]] },
    tteok: { kind: 'f', hat: 'bun', pal: { R: '#8a6aa8', r: '#6a4a88', L: '#b090d0', U: '#4a3a5a', u: '#6a5a7a', A: '#e8e8ee', a: '#c8c8d4' }, extra: [[10, 14, ['KKKKKK', 'KWPWPK', '.KKKK.']]] },
    dosa: { kind: 'm', hat: 'topknot', pal: { R: '#e8e0c8', r: '#c0b498', L: '#fffaf0', B: '#6a8a5a', A: '#ffffff', a: '#dce2ee' }, extra: [[6, 8, ['iiii', 'iiii', '.ii.']], [13, 3, ['KOK', 'OYO', 'KOK', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.']]] },
    herb: { kind: 'm', hat: 'straw', pal: { R: '#5a7a4a', r: '#3e5a32', L: '#7a9a62', B: '#8a6a3a', T: '#d4c08a', x: '#9a8452' }, extra: [[11, 10, ['.G.G.', 'KKKKK', 'KnTnK', 'KTnTK', 'KKKKK']]] },
    seonnyeo: { kind: 'f', hat: 'bun', pal: { R: '#f4c8d8', r: '#d89ab0', L: '#fff0f6', U: '#9ad0f0', u: '#c8ecff', A: '#1a1424', a: '#3a3046', G: '#ff6a9a' }, extra: [[0, 11, ['z.', 'zz', '.z', '.z', 'z.', 'z.']], [14, 11, ['.z', 'zz', 'z.', 'z.', '.z', '.z']], [9, 2, ['G']]] },
    piri: { kind: 'm', hat: 'topknot', pal: { R: '#3a6aa8', r: '#284c7a', L: '#5a8ac8', B: '#e0c040' }, extra: [[8, 9, ['KOOOOOK']]] },
    mangja: { kind: 'm', hat: 'topknot', pal: { R: '#e8ecf4', r: '#b8c0d0', L: '#ffffff', B: '#8a8a9a', A: '#3a3a4a', a: '#5a5a6a', S: '#c8d0e0', s: '#a0aac0', E: '#5a6070' }, extra: [[12, 11, ['.y.', '.Y.', 'KWK', 'KWK', 'KKK']]] },
    deung: { kind: 'f', hat: 'bun', pal: { R: '#2a4a6a', r: '#1a3048', L: '#4a6a8a', U: '#c83444', u: '#e85666' }, extra: [[12, 9, ['.K.', 'KYK', 'KyK', 'KYK', '.K.']]] },
    nageune: { kind: 'm', hat: 'gat', pal: { R: '#8a8a7a', r: '#6a6a5a', L: '#aaaa98', B: '#4a4a3a', H: '#2a2a30', h: '#4a4a54' }, extra: [[13, 6, ['.K.', 'KxK', '.x.', '.x.', '.x.', '.x.', '.x.', '.x.', '.x.', '.x.', '.x.', '.x.', '.x.', '.x.']]] },
    mangja2: { kind: 'f', hat: 'bun', pal: { R: '#c8ccd8', r: '#9aa0b0', L: '#e8eaf0', U: '#8a90a0', u: '#a8aebc', A: '#4a4a58', a: '#6a6a78', S: '#d0d4e0', s: '#a8b0c0', E: '#6a7080' } },
    janggun: { kind: 'm', hat: 'gat', pal: { R: '#8a1a1a', r: '#5a1010', L: '#c84040', B: '#ffd34a', H: '#3a3a44', h: '#6a6a78', j: '#c8a040' }, extra: [[13, 0, ['.YY', 'YYK', '.YK', '..K', '..K', '..K', '..K', '..K', '..K', '..K', '..K', '..K', '..K', '..K', '..K', '..K', '..K', '..K', '..K']]] },
    sumun: { kind: 'm', hat: 'horns', pal: { R: '#3a2a3a', r: '#241a24', L: '#5a4a5a', B: '#c83030', S: '#6a7ac0', s: '#4a5a9a', A: '#1a1020', Y: '#f0e0c0', E: '#ffe040' }, extra: [[13, 0, ['.I.', 'III', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.']]] },
    okjang: { kind: 'm', hat: 'horns', pal: { R: '#3a1a14', r: '#24100c', L: '#5a2a20', B: '#ffb03a', A: '#1a0a08', S: '#d0503a', s: '#9a2a22', Y: '#f0e0c0', E: '#ffe040' }, extra: [[11, 0, ['I.I.I', 'IIIII', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..']]] },
    bulgob: { kind: 'm', hat: 'horns', pal: { R: '#5a3a1a', r: '#3a2410', L: '#7a5226', B: '#2a1a10', A: '#3a1a08', S: '#e8803a', s: '#b05a20', Y: '#f0e0c0', E: '#ffe040' }, extra: [[11, 13, ['KKKK.', 'KxxKK', 'KxxxK', 'KKKK.']]] },
    joein: { kind: 'm', hat: 'topknot', pal: { R: '#d8dce8', r: '#aab0c4', L: '#f0f2f8', B: '#8a8a9a', A: '#3a3a4a', a: '#5a5a6a', S: '#c8d0e0', s: '#a0aac0' }, extra: [[0, 11, ['KKKKKKKKKKKKKKKK', 'KnTTTTT..TTTTTnK', 'KKKKKKKKKKKKKKKK']]] },
    sagwan: { kind: 'm', hat: 'samo', pal: { R: '#2a4a8a', r: '#1a3060', L: '#4a6ab0', B: '#c8a040' }, extra: [[10, 13, ['KKKKKK', 'KTTxTK', 'KTxTTK', 'KKKKKK']]] },
    gungnyeo: { kind: 'f', hat: 'bun', pal: { R: '#3a7a5a', r: '#28583e', L: '#5a9a7a', U: '#a02a3a', u: '#c8404e' } },
    // 1환 세계 '삼도천' 지역 사람들
    eobu: { kind: 'm', hat: 'straw', pal: { R: '#4a5a4a', r: '#344234', L: '#6a7a62', B: '#8a6a3a', T: '#c8b48a', x: '#9a8a5a', A: '#e8e8ee', a: '#c8c8d4', d: '#7ab0c8', D: '#4a7a98' }, extra: [[6, 8, ['iiii', '.ii.']], [12, 11, ['..K.', '.KdK', 'KddK', 'KDdK', '.KdK', '.KDK', '..K.']]] },
    ppallae: { kind: 'f', hat: 'bun', pal: { R: '#e8e4dc', r: '#bcb4a4', L: '#ffffff', U: '#3a5a8a', u: '#5a7aaa', W: '#f4f4f0', w: '#c8d0dc' }, extra: [[0, 14, ['KKKKK', 'KWwWK', 'KwWwK', '.KKK.']]] },
    mulkid: { kind: 'f', hat: 'bun', pal: { R: '#c8a048', r: '#9a7830', L: '#e8c068', U: '#4a6a3a', u: '#6a8a4a', n: '#8a5a3a', N: '#b07a4a', d: '#7ad0ff' }, extra: [[11, 11, ['.KKK.', 'KNdNK', 'KNNNK', 'KnNnK', '.KKK.']]] },
    jipsin: { kind: 'm', hat: 'straw', pal: { R: '#7a5a3a', r: '#5a4024', L: '#9a7a52', B: '#3a2a1a', T: '#d8c070', x: '#a8904a', z: '#e0c878' }, extra: [[11, 10, ['K...K', 'zK.Kz', 'zzKzz', 'KzKzK', '.K.K.']]] },
    hwagong: { kind: 'm', hat: 'gat', pal: { R: '#5a6a8a', r: '#3e4a66', L: '#7a8aaa', B: '#c83a3a', H: '#2a2a30', h: '#4a4a54', W: '#f4ecd8' }, extra: [[11, 12, ['KKKKK', 'KWWWK', 'KWGWK', 'KWWWK', 'KKKKK']], [0, 10, ['.K', 'KO', 'K.', 'K.']]] },
    yeonkid: { kind: 'm', hat: 'topknot', pal: { R: '#3a8a6a', r: '#2a6a4a', L: '#5aaa8a', B: '#e0c040', W: '#ffffff', x: '#e8e0c8' }, extra: [[11, 0, ['..K..', '.KGK.', 'KGWGK', '.KGK.', '..K..', '..x..', '..x..', '.x...', '.x...', 'x....', 'x....', 'x....', 'x....']]] },
    seonju: { kind: 'm', hat: 'gat', pal: { R: '#2a3a6a', r: '#1a2648', L: '#4a5a8a', B: '#ffd34a', H: '#1a1a20', h: '#3a3a44' }, extra: [[12, 12, ['KKKK', 'KOYK', 'KYOK', 'KOYK', 'KKKK']]] },
    jimgob: { kind: 'm', hat: 'horns', pal: { R: '#6a4a2a', r: '#4a3018', L: '#8a6a3a', B: '#c83a3a', A: '#1a1a10', S: '#6a9ac8', s: '#4a7aa8', Y: '#f0e0c0', E: '#ffe040', n: '#6a4428', N: '#9a7044' }, extra: [[10, 5, ['KKKKKK', 'KNNNNK', 'KnNNnK', 'KNNNNK', 'KnnnnK', 'KKKKKK']]] },
    yeonmonk: { kind: 'm', hat: 'none', pal: { R: '#8a8a92', r: '#6a6a72', L: '#a8a8b0', B: '#c89a3a', A: '#d8b8a0', a: '#c0a088', P: '#f0a0c8', p: '#c86a98' }, extra: [[11, 10, ['..Y..', '.KYK.', 'KPPPK', 'PpPpP', '.KKK.']], [4, 12, ['O.O.O.O.O']]] },
    lotusgirl: { kind: 'f', hat: 'bun', pal: { R: '#f4b8d0', r: '#d88aa8', L: '#ffe0ee', U: '#3a8a4a', u: '#5aaa6a', P: '#ff8ac8', p: '#c86a98' }, extra: [[0, 12, ['.P.P.', 'PpPpP', '.PPP.', '..K..']], [9, 2, ['P']]] },
    halmi: { kind: 'f', hat: 'bun', pal: { R: '#d8c8a8', r: '#b0a080', L: '#f0e4c8', U: '#6a3a4a', u: '#8a5a6a', A: '#e8e8ee', a: '#c8c8d4', H: '#e8e8ee' }, extra: [[13, 7, ['.K.', 'KYK', 'KOK', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.']]] },
    millman: { kind: 'm', hat: 'topknot', pal: { R: '#c8b898', r: '#a09070', L: '#e8dcc0', B: '#6a4a2a', A: '#3a2a1a', W: '#f4f0e8', w: '#d8d0c0' }, extra: [[10, 10, ['.KKKK.', 'KWWWWK', 'KWwWWK', 'KWWwWK', 'KWWWWK', '.KKKK.']]] },
    moonsonbi: { kind: 'm', hat: 'gat', pal: { R: '#e8ecf4', r: '#b8c0d0', L: '#ffffff', B: '#4a6aa8', H: '#1a1a24', h: '#3a3a48' }, extra: [[11, 11, ['.KKK.', 'KYOYK', 'KOYOK', '.KOK.', '..K..']]] },
    pokmonk: { kind: 'm', hat: 'topknot', pal: { R: '#c8c0a8', r: '#a09880', L: '#e8e0c8', B: '#3a6aa8', A: '#2a2a30', a: '#4a4a54' }, extra: [[6, 8, ['iiii', '.ii.']], [0, 7, ['.K', 'KO', 'KO', '.O', '.O', '.O', '.O', '.O', '.O', '.O', '.O', '.O', '.O']]] },
    icefisher: { kind: 'm', hat: 'straw', pal: { R: '#4a6a8a', r: '#344e6a', L: '#6a8aaa', B: '#e8e8ee', T: '#eef4fa', x: '#b8c4d0', A: '#3a2a1a' }, extra: [[11, 3, ['....K', '...K.', '...K.', '..K..', '..K..', '.K...', '.K...', 'K....', 'K....', 'K....', 'KK...']]] },
    sledkid: { kind: 'm', hat: 'topknot', pal: { R: '#c83a3a', r: '#9a2a2a', L: '#e85a5a', B: '#f0c040', n: '#6a4428', N: '#9a7044' }, extra: [[12, 11, ['.KK.', 'KNNK', 'KnNK', 'KNNK', 'KNnK', 'KNNK', '.KK.']]] },
    nupmudang: { kind: 'f', hat: 'feather', pal: { R: '#6a1a2a', r: '#4a1020', L: '#8a2a3a', U: '#2a1a2a', u: '#4a2a3a', H: '#1a1014', h: '#3a2028', j: '#1a1014', J: '#3a2028', G: '#c02a3a' }, extra: [[12, 8, ['.Y.', 'YYY', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.']]] },
    wetghost: { kind: 'm', hat: 'topknot', pal: { R: '#8aa0b0', r: '#6a8090', L: '#a8bcc8', B: '#4a6a7a', A: '#2a3a44', a: '#4a5a64', S: '#b8ccd4', s: '#8aa4b0', E: '#3a5060', d: '#5ac8ff' }, extra: [[3, 12, ['d']], [12, 15, ['d']], [7, 20, ['d']], [5, 6, ['d']]] },
    byeoljigi: { kind: 'm', hat: 'gat', pal: { R: '#3a2a6a', r: '#24184a', L: '#5a4a8a', B: '#ffd34a', H: '#1a1424', h: '#3a3048', W: '#ffffff' }, extra: [[12, 2, ['.Y.', 'YWY', '.Y.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.']]] },
    geoulnangja: { kind: 'f', hat: 'bun', pal: { R: '#c8b0e8', r: '#a088c8', L: '#e8dcff', U: '#4a3a8a', u: '#6a5aaa', M: '#d8e8ff', m: '#8aa0c8' }, extra: [[11, 10, ['.KKK.', 'KMMmK', 'KMmMK', '.KKK.', '..O..', '..O..']]] },
    pian: { kind: 'm', hat: 'straw', pal: { R: '#e8e0c8', r: '#c0b498', L: '#fffaf0', B: '#c8a040', T: '#ffd34a', x: '#c8a040' }, extra: [[13, 5, ['.K.', '.O.', '.O.', '.O.', '.O.', '.O.', '.O.', '.O.', '.O.', '.O.', '.O.', '.O.', 'KOK', 'KOK', 'KOK', '.K.']]] },
    geumdongja: { kind: 'm', hat: 'topknot', pal: { R: '#ffd34a', r: '#c8a040', L: '#fff0a0', B: '#e04050', A: '#1a1424', P: '#ff8ac8' }, extra: [[11, 11, ['.P.', 'PYP', '.P.', '.K.']]] },
    // 2환 세계 '황천 숲' 지역 사람들
    kkotjigi: { kind: 'f', hat: 'bun', pal: { R: '#5a1a22', r: '#3e1018', L: '#7a2a32', U: '#2a2a1e', u: '#3e3e2a', A: '#e8e8ee', a: '#c8c8d4', H: '#e8e8ee', G: '#e8302a', g: '#2a5a2a' }, extra: [[0, 12, ['G.G.G', 'GgGgG', 'KOOOK', 'KOxOK', '.KKK.']], [9, 2, ['G']]] },
    namukkun: { kind: 'm', hat: 'topknot', pal: { R: '#a8b0a0', r: '#7a8274', L: '#c8d0c0', B: '#5a4a32', A: '#3a3a3a', a: '#5a5a5a', S: '#c8d4cc', s: '#a0b0a8', E: '#4a5a54', x: '#8a5a32', X: '#c8c8d0' }, extra: [[0, 2, ['.x..x.', '.xxxx.', '.x..x.', '.xxxx.', '.x..x.', '.x..x.', '.x..x.', '.x..x.']], [12, 9, ['XX.', 'XXK', '.xK', '..x', '..x', '..x']]] },
    beoseotnopa: { kind: 'f', hat: 'bun', pal: { R: '#5a3a6a', r: '#3e2848', L: '#7a5a8a', U: '#2a2030', u: '#3e3248', A: '#d8d8e0', a: '#b0b0c0', H: '#d8d8e0', P: '#c84ae0', p: '#6affe0', n: '#8a6a3a', N: '#b08a4a' }, extra: [[11, 12, ['.PpP.', 'PPPPP', 'KNNNK', 'KnNnK', '.KKK.']]] },
    yaksa: { kind: 'm', hat: 'gat', pal: { R: '#2a6a6a', r: '#1a4a4a', L: '#4a8a86', B: '#c8a040', H: '#1a1a20', h: '#3a3a44', n: '#c89a4a', N: '#e8c070' }, extra: [[12, 12, ['.K.', 'KNK', 'KnK', 'KNNK', 'KnNK', '.KK.']]] },
    siljat: { kind: 'f', hat: 'bun', pal: { R: '#6a7a8a', r: '#4a5a6a', L: '#8a9aaa', U: '#3a4250', u: '#525a6a', W: '#f4f4f8', w: '#c8ccd8' }, extra: [[12, 8, ['.W.', 'WwW', '.K.', 'KOK', 'KOK', 'KOK', '.K.']], [0, 10, ['W...', '.W..', '..W.', '...W']]] },
    stuck: { kind: 'm', hat: 'gat', pal: { R: '#8a6a4a', r: '#6a4a32', L: '#aa8a62', B: '#3a2a1a', H: '#2a2a30', h: '#4a4a54', W: '#f4f4f8', w: '#c8ccd8' }, extra: [[1, 11, ['W..W....W..W.W', '.W..W..W..W.W.', 'WwWwWwWwWwWwWw', '.W..W..W..W..W', 'W.W..W..W..W..', '.wWwWwWwWwWwW.']], [0, 6, ['W', '.W', '..W']], [13, 6, ['..W', '.W.', 'W..']]] },
    gwangbu: { kind: 'm', hat: 'horns', pal: { R: '#6a5a3a', r: '#4a3e28', L: '#8a7a52', B: '#3a2a1a', A: '#1a1a10', S: '#7ab0a8', s: '#4a8a84', Y: '#f0e0c0', E: '#ffe040', C: '#6affe8', c: '#2ac8d0' }, extra: [[12, 6, ['KKKK.', 'KxxxK', '..Kx.', '..Kx.', '..Kx.', '..Kx.', '..Kx.', '..Kx.']], [6, 3, ['KCK', '.c.']]] },
    tamheom: { kind: 'm', hat: 'gat', pal: { R: '#2a4a7a', r: '#1a3256', L: '#4a6a9a', B: '#c8a040', H: '#1a1a20', h: '#3a3a44', Y: '#ffe08a', O: '#ff8a2a' }, extra: [[12, 6, ['.Y.', 'YOY', 'KOK', '.x.', '.x.', '.x.', '.x.', '.x.', '.x.', '.x.']]] },
    munyeo: { kind: 'f', hat: 'bun', pal: { R: '#f4f0f0', r: '#c8c0c8', L: '#ffffff', U: '#c8283a', u: '#e04a5a', A: '#1a1424', a: '#3a3046', W: '#f4f4f8', G: '#e8302a' }, extra: [[10, 1, ['K...K.', 'KWKKWK', 'KWWWWK', 'KGWWGK', '.KWWK.', '..KK..']]] },
    hollin: { kind: 'm', hat: 'gat', pal: { R: '#5a7a5a', r: '#3e5a3e', L: '#7a9a72', B: '#c8a040', H: '#1a1a20', h: '#3a3a44', E: '#c84ae0', g: '#5aaa4a', G: '#7ac85a' }, extra: [[7, 0, ['.g.', 'gGg', '.K.']]] },
    noseung: { kind: 'm', hat: 'none', pal: { R: '#6a6a62', r: '#4a4a44', L: '#8a8a82', B: '#a83a2a', A: '#d8b8a0', a: '#c0a088', I: '#d8c8a0', i: '#f8f8fc' }, extra: [[6, 8, ['iiii', 'iiii', '.ii.']], [0, 4, ['.K', 'KO', '.O', '.O', '.O', '.O', '.O', '.O', '.O', '.O', '.O', '.O', '.O', '.O', '.O', '.O']], [4, 11, ['O.O.O.O.O']]] },
    dongja: { kind: 'm', hat: 'none', pal: { R: '#c87a2a', r: '#9a5418', L: '#e89a4a', B: '#6a3a1a', A: '#e8c8a8', a: '#d0b090', n: '#8a5a2a', N: '#b07a3a' }, extra: [[11, 12, ['.KKK.', 'KNNNK', 'KNKNK', 'KnNnK', '.KKK.']]] },
    ppuri: { kind: 'm', hat: 'straw', pal: { R: '#4a3a5a', r: '#322640', L: '#6a5a7a', B: '#8a6a3a', T: '#a8987a', x: '#7a6a52', n: '#6a4a2a', N: '#9a7044', b: '#6a9aff' }, extra: [[0, 6, ['..n...', '.nNn..', 'nNbNn.', '.nNnN.', 'nNnbn.', '.nNn..', '..n...']]] },
    eunhaeng: { kind: 'm', hat: 'topknot', pal: { R: '#a8884a', r: '#806430', L: '#c8a862', B: '#5a3a1a', A: '#eeeeee', a: '#c8c8d4', Y: '#ffd34a', y: '#c89a20' }, extra: [[6, 8, ['iiii', 'iiii', '.ii.']], [11, 12, ['.yYy.', 'YyYyY', 'KOOOK', 'KOxOK', '.KKK.']]] },
    eungirl: { kind: 'f', hat: 'bun', pal: { R: '#e8b830', r: '#b88a18', L: '#ffd860', U: '#6a4a2a', u: '#8a6a3a', A: '#2a1a10', a: '#4a3020', Y: '#ffd34a', y: '#c89a20', G: '#ffd34a' }, extra: [[0, 10, ['.Y.Y', 'YyYy', '.YyY', '..K.', '..K.']], [9, 2, ['G']]] },
    // 3환 세계 '염라전' 지역 사람들
    seori: { kind: 'm', hat: 'samo', pal: { R: '#3a6a4a', r: '#264a32', L: '#5a8a6a', B: '#c8a040', W: '#efe6d8', x: '#3a3040' }, extra: [[11, 12, ['KKKKK', 'KWWWK', 'KWxWK', 'KWWWK', 'KKKKK']]] },
    beonho: { kind: 'm', hat: 'topknot', pal: { R: '#d86a2a', r: '#a84a18', L: '#f08a4a', B: '#3a2a6a', W: '#f4ecdc', Q: '#c83a2a' }, extra: [[11, 11, ['KKKK', 'KWQK', 'KWWK', 'KQWK', 'KKKK']]] },
    sunbeon: { kind: 'm', hat: 'topknot', pal: { R: '#d8d4c8', r: '#aca698', L: '#f0ece0', B: '#6a6a7a', A: '#4a4a52', a: '#6a6a72', S: '#d0d4dc', s: '#a8aeb8', E: '#5a6070', W: '#f4ecdc', Q: '#c83a2a' }, extra: [[6, 14, ['KKKK', 'KWQK', 'KKKK']]] },
    seoji: { kind: 'm', hat: 'topknot', pal: { R: '#6a4a2a', r: '#4a321a', L: '#8a6a42', B: '#2a1a10', A: '#eeeeee', a: '#c8c8d4', W: '#efe6d8', Q: '#a02a2a', O: '#c8e0ff' }, extra: [[6, 8, ['iiii', 'iiii', '.ii.']], [5, 6, ['OKKO']], [11, 11, ['.KK.', 'KQQK', 'KWWK', 'KWWK', 'KQQK', '.KK.']]] },
    jangin: { kind: 'm', hat: 'topknot', pal: { R: '#5a5a4a', r: '#3e3e32', L: '#7a7a68', B: '#a02a2a', Y: '#e8dcc0', y: '#c8b890', X: '#c8ccd8' }, extra: [[11, 9, ['KKK', 'KYK', 'KyK', 'KYK', 'KyK', 'KYK', 'KKK']], [0, 11, ['.K', 'KX', 'KX', '.K']]] },
    chatneun: { kind: 'f', hat: 'bun', pal: { R: '#e4e4ec', r: '#b8bcc8', L: '#ffffff', U: '#8a8aa0', u: '#a8a8bc', A: '#4a4a58', a: '#6a6a78', S: '#d4d8e0', s: '#aab0bc', E: '#5a6070', W: '#e8dcc0' }, extra: [[12, 11, ['KKK', 'KWK', 'KWK', 'KWK', 'KKK']]] },
    yeolsoe: { kind: 'm', hat: 'gat', pal: { R: '#3a4a4a', r: '#263434', L: '#5a6a6a', B: '#8a6a3a', H: '#1a1e20', h: '#3a4044', X: '#d8b860', x: '#a8883a' }, extra: [[10, 12, ['.KKKK.', 'KX..XK', 'KxXXxK', '.KXxK.', '..KXK.', '..KxK.']]] },
    talok: { kind: 'm', hat: 'topknot', pal: { R: '#8a8a80', r: '#5a5a52', L: '#aaa8a0', B: '#4a4a44', A: '#2a2a2a', a: '#4a4a4a', S: '#c8c4b8', s: '#a09c90', W: '#d8dce4', T: '#5a5a52' }, extra: [[3, 13, ['T.T.T.T.T.']], [12, 12, ['.K.', 'KWK', 'KWK', '.W.', '.W.']]] },
    seogi: { kind: 'm', hat: 'samo', pal: { R: '#7a1a3a', r: '#5a1028', L: '#9a3a5a', B: '#e0b040', T: '#e8dcc0', x: '#c83a2a' }, extra: [[10, 12, ['KKKKKK', 'KTTTTK', 'KTxxTK', 'KTTTTK', 'KKKKKK']]] },
    najol: { kind: 'm', hat: 'gat', pal: { R: '#2a4a8a', r: '#1a3060', L: '#4a6ab0', B: '#c83a2a', H: '#2a2a30', h: '#4a4a54', j: '#c83a2a', Q: '#a02020', W: '#e8dcc0', n: '#6a4428' }, extra: [[10, 12, ['.KKK.', 'KQWQK', 'KWWWK', 'KQWQK', '.KKK.']], [0, 8, ['n.', '.n', '.n', '..']]] },
    eogul: { kind: 'm', hat: 'topknot', pal: { R: '#eceae4', r: '#bcb8ac', L: '#ffffff', B: '#8a8a9a', A: '#2a2a30', a: '#4a4a54', S: '#d4d8e0', s: '#aab0bc', E: '#4a5060', d: '#6ac8ff' }, extra: [[5, 10, ['d']], [10, 11, ['d']], [0, 9, ['K.', 'SK', 'SK']], [14, 9, ['.K', 'KS', 'KS']]] },
    deungrong: { kind: 'm', hat: 'straw', pal: { R: '#8a3a6a', r: '#6a2a4a', L: '#aa5a8a', B: '#ffd34a', T: '#e0cfa0', x: '#a8946a', C: '#e8402a', c: '#ffb04a' }, extra: [[12, 1, ['.K.', 'KCK', 'KcK', 'KCK', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.']]] },
    hwanjeon: { kind: 'm', hat: 'gat', pal: { R: '#4a2a6a', r: '#32184a', L: '#6a4a8a', B: '#ffd34a', H: '#1a1424', h: '#3a3048', Y: '#ffd34a', O: '#a87a20' }, extra: [[11, 11, ['.K.', 'KYK', 'YOY', 'KYK', 'YOY', 'KYK', '.K.']]] },
    gyogwan: { kind: 'm', hat: 'gat', pal: { R: '#1a1824', r: '#0e0c14', L: '#2e2a3a', B: '#c8283a', H: '#0a0810', h: '#2a2436', j: '#c8283a', X: '#c8ccd8', x: '#8a8ea0' }, extra: [[11, 0, ['XXXX.', 'xxXXK', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.', '...K.']]] },
    sincham: { kind: 'm', hat: 'gat', pal: { R: '#24202e', r: '#14121c', L: '#3a3448', B: '#e8e0d0', H: '#14101c', h: '#2e2a3c', S: '#e8ecf0', s: '#c0c8d0', Q: '#c8283a' }, extra: [[4, 9, ['Q', 'Q', '.', 'Q']], [11, 9, ['Q', '.', 'Q', 'Q']]] },
    jeoul: { kind: 'm', hat: 'samo', pal: { R: '#2a3a6a', r: '#1a264a', L: '#4a5a8a', B: '#c8a040', Y: '#ffd34a', y: '#a87a20', W: '#ffffff' }, extra: [[10, 10, ['..K..', 'YYYYY', 'Y.K.Y', 'yy.yy']], [10, 9, ['W']]] },
    gitteol: { kind: 'f', hat: 'bun', pal: { R: '#f0f0f8', r: '#c8c8d8', L: '#ffffff', U: '#4a5ab0', u: '#6a7ad0', W: '#ffffff', w: '#c8c8e8' }, extra: [[12, 6, ['..W', '.WW', 'WWw', 'Ww.', 'W..', 'K..']]] },
    mugae: { kind: 'm', hat: 'topknot', pal: { R: '#7a6a5a', r: '#5a4a3a', L: '#9a8a72', B: '#3a2a1a', A: '#3a3a3a', a: '#5a5a5a', n: '#6a4428', N: '#9a7044', Y: '#e8c070' }, extra: [[0, 9, ['.KKK.', 'KNnNK', 'KNYNK', 'KnNnK', '.KKK.']]] },
    geumgun: { kind: 'm', hat: 'gat', pal: { R: '#a01a1a', r: '#6a1010', L: '#c83a3a', B: '#ffd34a', H: '#2a2a30', h: '#5a5a64', j: '#ffd34a', Y: '#ffd34a', X: '#c8ccd8' }, extra: [[13, 0, ['.X.', 'XXX', '.X.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.', '.K.']], [4, 13, ['YYYYYYYY']]] },
    hyangji: { kind: 'm', hat: 'none', pal: { R: '#7a7a8a', r: '#5a5a6a', L: '#9a9aaa', B: '#c8a040', A: '#d8b8a0', a: '#c0a088', O: '#ff8a3a', Y: '#a85a3a', W: '#d8d0e0' }, extra: [[11, 6, ['W.W', '.W.', 'O.O', 'Y.Y', 'Y.Y', 'KKK']]] },
    // 4환 세계 '나락' 지역 사람들
    sharpjol: { kind: 'm', hat: 'horns', pal: { R: '#3a3a48', r: '#24242e', L: '#5a5a6a', B: '#c83a2a', S: '#c87a5a', s: '#a85a3a', A: '#1a1a1a', W: '#e8ecf4', X: '#e8ecf4', n: '#5a3a22' }, extra: [[12, 5, ['.X', 'KX', 'KX', 'KX', 'KX', 'YY', 'Kn']]] },
    pilgrim: { kind: 'm', hat: 'straw', pal: { R: '#c8b890', r: '#a0906a', L: '#e0d4b0', B: '#6a4a2a', T: '#d8b868', x: '#a88a40', F: '#e8c8a8', n: '#6a4428' }, extra: [[1, 6, ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n']]] },
    icejol: { kind: 'm', hat: 'horns', pal: { R: '#2a4a6a', r: '#1a3048', L: '#4a6a8a', B: '#c8ecff', S: '#8ab0d0', s: '#6a90b0', A: '#e8f4fc', Y: '#c8ecff', X: '#c8ccd8', n: '#5a3a22' }, extra: [[11, 8, ['KKK', 'KXK', '.n.', '.n.', '.n.', '.n.', '.n.']]] },
    shiver: { kind: 'm', hat: 'none', pal: { R: '#8ab0d0', r: '#6a90b0', L: '#c8e0f0', B: '#5a7a98', S: '#c8d8e8', s: '#a8b8c8', E: '#3a4a6a', A: '#4a4a58', I: '#e8f8ff', W: '#e8f8ff' }, extra: [[4, 4, ['I..I..I.']], [3, 12, ['W', 'W']], [12, 12, ['W', 'W']]] },
    snakecatch: { kind: 'm', hat: 'straw', pal: { R: '#4a6a2a', r: '#2e4a1a', L: '#6a8a3a', B: '#3a2a1a', T: '#c8a868', x: '#8a6a3a', S: '#d8a878', G: '#3a8a2a', Y: '#ffe040' }, extra: [[11, 10, ['.GG', 'GYG', '.G.', 'G..', '.G.', '..G']]] },
    uiwon: { kind: 'm', hat: 'gat', pal: { R: '#e8e0d0', r: '#c0b8a8', L: '#ffffff', B: '#3a6a4a', H: '#1a1a1a', h: '#3a3a3a', j: '#3a6a4a', Q: '#5a8a3a', Z: '#eaffb0' }, extra: [[11, 12, ['KKKK', 'KQQK', 'KQZK', 'KKKK']]] },
    gearimp: { kind: 'm', hat: 'horns', pal: { R: '#c86a2a', r: '#a04a18', L: '#e88a4a', B: '#3a2a1a', S: '#d85a3a', s: '#a83a2a', A: '#1a1a1a', Y: '#ffe08a', X: '#a8703a' }, extra: [[11, 11, ['.KKK.', 'KXXXK', 'KX.XK', 'KXXXK', '.KKK.']]] },
    carpenter: { kind: 'm', hat: 'topknot', pal: { R: '#8a6a4a', r: '#6a4a32', L: '#a88a6a', B: '#4a3a2a', W: '#e8dcc0', X: '#c8ccd8', x: '#8a8ea0', n: '#6a4428' }, extra: [[11, 11, ['nK...', 'nXXXX', '.XxXx']]] },
    silentmonk: { kind: 'm', hat: 'none', pal: { R: '#7a7a80', r: '#5a5a60', L: '#9a9aa0', B: '#a85a3a', A: '#d8a878', a: '#c89868', W: '#e8dcc0', O: '#c89a30' }, extra: [[5, 13, ['O.O.O.O']]] },
    echoboy: { kind: 'm', hat: 'topknot', pal: { R: '#8a5ac8', r: '#6a3aa8', L: '#aa7ae8', B: '#ffd34a', Y: '#ffd34a' }, extra: [[11, 10, ['KK.', 'KYK', 'KYYK']]] },
    gossip: { kind: 'f', hat: 'bun', pal: { R: '#c86a8a', r: '#a04a6a', L: '#e88aaa', U: '#5a3a5a', u: '#7a5a7a', A: '#2a1a1a', Q: '#ffd0e0', n: '#6a4428' }, extra: [[11, 11, ['.KK.', 'KQQK', 'KQQK', '.Kn.']]] },
    smith: { kind: 'm', hat: 'horns', pal: { R: '#5a3a2a', r: '#3a2418', L: '#7a5a3a', B: '#2a2a2a', S: '#c86a4a', s: '#a04a2a', A: '#1a1a1a', X: '#5a5a62', n: '#6a4428' }, extra: [[11, 7, ['KKKK', 'KXXK', 'KXXK', 'KKnK', '..n.', '..n.', '..n.']]] },
    moltenimp: { kind: 'm', hat: 'horns', pal: { R: '#3a3a42', r: '#24242a', L: '#5a5a62', S: '#e84a2a', s: '#b83a1a', A: '#2a1a1a', O: '#ffd04a', X: '#5a5a62' }, extra: [[11, 12, ['K...K', 'KKKKK', 'KOOOK', 'KXXXK', '.KKK.']]] },
    chainbreak: { kind: 'm', hat: 'topknot', pal: { R: '#8a8a80', r: '#6a6a60', L: '#aaaaa0', B: '#4a4a44', X: '#8a8a94' }, extra: [[11, 14, ['X.X', '.X.', 'X..']], [2, 14, ['.X.X', 'X.X.']]] },
    lampgran: { kind: 'f', hat: 'bun', pal: { R: '#4a4a5a', r: '#2e2e3a', L: '#6a6a7a', U: '#3a3a48', u: '#5a5a6a', A: '#e8e8f0', a: '#c8c8d4' }, extra: [[11, 10, ['.Y.', 'KOK', 'KYK', 'KKK']]] },
    blindfold: { kind: 'm', hat: 'topknot', pal: { R: '#a8a8b8', r: '#8a8a98', L: '#c8c8d8', B: '#5a5a6a', Q: '#e8dcc0' }, extra: [[4, 8, ['QQQQQQQQ']]] },
    ricegran: { kind: 'f', hat: 'bun', pal: { R: '#e8dcc8', r: '#c8b8a0', L: '#fff4e8', U: '#8a3a2a', u: '#a85a4a', A: '#c8c8d0', a: '#a8a8b0', W: '#f4f0e8', n: '#8a6a3a' }, extra: [[11, 9, ['.WW', '.WW', '.nK', '.n.', '.n.']]] },
    longspoon: { kind: 'm', hat: 'topknot', pal: { R: '#c8a8a0', r: '#a08a80', L: '#e8c8c0', B: '#8a2a2a', X: '#c8a868' }, extra: [[11, 1, ['.XX', 'XXX', '.X.', '.X.', '.X.', '.X.', '.X.', '.X.', '.X.', '.X.', '.X.', '.X.', '.X.']]] },
    jijang: { kind: 'm', hat: 'none', pal: { R: '#c84a2a', r: '#a03a1a', L: '#e86a4a', B: '#ffd34a', W: '#e8dcc0', A: '#e8c8a0', a: '#d8b890', S: '#e8c8a0', Y: '#ffd34a', n: '#8a5a2a', Z: '#ffe08a', z: '#fff4c8' }, extra: [[12, 0, ['.Y.', 'YKY', '.Y.', 'YnY', '.n.', '.n.', '.n.', '.n.', '.n.', '.n.', '.n.', '.n.', '.n.', '.n.', '.n.', '.n.', '.n.', '.n.', '.n.']], [1, 12, ['.Z.', 'ZzZ', '.Z.']]] },
    lotusboy: { kind: 'm', hat: 'topknot', pal: { R: '#f0a0c0', r: '#c87a9a', L: '#ffc8dc', B: '#ffd34a', P: '#ff8ab8', Z: '#ffe08a' }, extra: [[11, 10, ['.P.', 'PZP', 'KPK']]] },
    saved: { kind: 'm', hat: 'topknot', pal: { R: '#f4f0e8', r: '#d8d0c0', L: '#ffffff', B: '#ffd34a', A: '#5a4a3a', P: '#ffb0d0', Z: '#ffe08a', n: '#3a8a3a' }, extra: [[11, 11, ['.P', 'PZ', '.n', '.n']]] },
    // 5환 세계 '윤회의 바다' 지역 사람들
    haenyeo: { kind: 'f', hat: 'none', pal: { R: '#2a2a3a', r: '#1a1a26', L: '#4a4a5a', U: '#2a2a3a', u: '#3a3a4a', A: '#3a3a3a', S: '#d8a878', W: '#f4f0e8', O: '#ff7a2a', Q: '#c8e8f0' }, extra: [[4, 3, ['KWWWWWWK', 'KQQKKQQK']], [11, 12, ['KOOK', 'OOOO', 'KOOK']]] },
    cloudpost: { kind: 'm', hat: 'straw', pal: { R: '#5a8ac8', r: '#3a6aa8', L: '#8ab0e8', B: '#f4f0e8', T: '#e8eef8', x: '#b8c4dc', W: '#ffffff', n: '#c8a868' }, extra: [[10, 11, ['KWWWK', 'KWnWK', 'KWWWK']]] },
    palacemaid: { kind: 'f', hat: 'bun', pal: { R: '#f08aa0', r: '#c86a80', L: '#ffb8c8', U: '#3aa8a8', u: '#2a8a8a', A: '#1a1a2a', Y: '#ffd34a', P: '#ffffff' }, extra: [[6, 3, ['.Y..Y.', 'YPY.PY']]] },
    lamplighter: { kind: 'm', hat: 'gat', pal: { R: '#3a4a7a', r: '#24305a', L: '#5a6a9a', B: '#c8a040', H: '#1a1a2a', h: '#3a3a4a', j: '#5a8aff', n: '#6a4428', Y: '#ffe08a', Q: '#8ab0ff' }, extra: [[12, 4, ['.n', '.n', '.n', '.n', '.n', 'KQK', 'QYQ', 'KQK']]] },
    nightrower: { kind: 'f', hat: 'bun', pal: { R: '#8a6ac8', r: '#6a4aa8', L: '#aa8ae8', U: '#2a2a5a', u: '#3a3a6a', A: '#2a1a3a', n: '#8a5a34', N: '#c89a5a' }, extra: [[12, 6, ['.n', '.n', '.n', '.n', '.n', '.n', '.n', 'NN', 'NN']]] },
    whalekeeper: { kind: 'm', hat: 'straw', pal: { R: '#3a6a7a', r: '#24485a', L: '#5a8a9a', B: '#c8b08a', T: '#c8b080', x: '#9a8458', A: '#eeeeee', a: '#c8c8d4', n: '#8a6a3a' }, extra: [[6, 8, ['iiii', 'iiii', '.ii.']], [1, 6, ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n']]] },
    islandkid: { kind: 'm', hat: 'none', pal: { R: '#e8a040', r: '#c87a20', L: '#ffc870', B: '#3a8ab0', A: '#2a1a1a', S: '#c8905a', G: '#4ac86a', g: '#2a8a4a' }, extra: [[3, 2, ['..GG.GG...', '.GgGGgGG..', 'GG..G..GG.']]] },
    stargran: { kind: 'f', hat: 'bun', pal: { R: '#2a2a5a', r: '#1a1a3a', L: '#4a4a7a', U: '#4a3a7a', u: '#5a4a8a', A: '#e8e8ee', a: '#c8c8d4', Y: '#ffe08a', n: '#8a6a3a' }, extra: [[1, 4, ['.Y.', 'YYY', '.Y.']], [11, 10, ['KnnK', 'nYYn', 'KnnK']]] },
    sandkid: { kind: 'm', hat: 'topknot', pal: { R: '#6a5aa8', r: '#4a3a88', L: '#8a7ac8', B: '#ffe08a', Q: '#c8e8ff', Y: '#ffe08a' }, extra: [[11, 11, ['KQK', 'QYQ', 'QYQ', 'KKK']]] },
    dyer: { kind: 'f', hat: 'bun', pal: { R: '#f4f0e8', r: '#d8d0c0', L: '#ffffff', U: '#c84a8a', u: '#a83a6a', A: '#3a2a1a', G: '#e83a3a', O: '#ff9a3a', Y: '#ffe060', P: '#4ac86a', Q: '#4a8ae8', V: '#8a5ac8' }, extra: [[10, 11, ['GOYPQV', 'GOYPQV', 'G.Y.Q.']]] },
    cloudherd: { kind: 'm', hat: 'straw', pal: { R: '#8ab0d0', r: '#6a90b0', L: '#b8d0e8', B: '#f4f0e8', T: '#e8eef8', x: '#b8c4dc', n: '#8a5a34' }, extra: [[13, 2, ['nn', 'n.', 'n.', 'n.', 'n.', 'n.', 'n.', 'n.', 'n.', 'n.', 'n.', 'n.', 'n.', 'n.']]] },
    peachmaid: { kind: 'f', hat: 'bun', pal: { R: '#a8d880', r: '#7ab05a', L: '#c8f0a8', U: '#f0a0b0', u: '#d07a90', A: '#2a1a1a', P: '#ffb0b8', p: '#e8707a', G: '#4a8a3a' }, extra: [[11, 11, ['.G..', 'KPPK', 'PpPP', 'KPPK']]] },
    goimmortal: { kind: 'm', hat: 'topknot', pal: { R: '#e8f0f4', r: '#c0ccd8', L: '#ffffff', B: '#4a7a6a', A: '#ffffff', a: '#dce2ee', n: '#c8a868', N: '#1a1a1a', W: '#ffffff' }, extra: [[6, 8, ['iiii', 'iiii', 'iiii', '.ii.']], [10, 13, ['nnnnn', 'nNnWn', 'nnnnn']]] },
    gyeonu: { kind: 'm', hat: 'straw', pal: { R: '#4a6a8a', r: '#2e4a6a', L: '#6a8aaa', B: '#c8a868', T: '#d8c088', x: '#a8905a', n: '#6a4428' }, extra: [[12, 8, ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n']]] },
    jiknyeo: { kind: 'f', hat: 'bun', pal: { R: '#c8b8f0', r: '#a898d0', L: '#e8e0ff', U: '#3a3a8a', u: '#4a4a9a', A: '#1a1a2a', Y: '#ffe08a', W: '#ffffff', Q: '#a8c8ff' }, extra: [[6, 3, ['.Y..Y.']], [10, 11, ['QWQWQ', 'WQWQW', 'QWQWQ']]] },
    samsin: { kind: 'f', hat: 'bun', pal: { R: '#f4ecdc', r: '#d8ccb8', L: '#ffffff', U: '#c83a4a', u: '#a82a3a', A: '#e8e8ee', a: '#c8c8d4', P: '#ffc0d0', Y: '#ffd34a' }, extra: [[10, 11, ['.KKK.', 'KPPPK', 'KPYPK', '.KKK.']]] },
    waitsoul: { kind: 'm', hat: 'none', pal: { R: '#f0eaf8', r: '#d0c8e0', L: '#ffffff', B: '#c8b0ff', A: '#e8e0f4', a: '#c8c0dc', S: '#f4ecf8', s: '#d8d0e8', Y: '#ffe08a' }, extra: [[6, 0, ['YYYY', 'Y..Y']]] },
  };
  function npc(name, i) {
    const S = NPC_SPEC[name];
    return person(Object.assign({}, S, { pal: Object.assign({ E: '#2a1a14', i: '#f8f8fc' }, S.pal) }), 'down', 'idle', i || 0);
  }
  // 졸개 (12x16)
  const MINI_D = mirror(['....KK', '....KH', '.KKKjj', 'KHHHHH', '.KKKKK', '...KSS', '...KES', '....KK', '...KRW', '..KRBB', '..KSRR', '...KRR', '...KKK']);
  const MINI_U = mirror(['....KK', '....KH', '.KKKjj', 'KHHHHH', '.KKKKK', '...KAA', '...KAA', '....KK', '...KRR', '..KRBB', '..KSRR', '...KRR', '...KKK']);
  function mini(dir, pose, i) {
    const k = i % 4, bob = pose === 'walk' ? k % 2 : 0, lf = pose === 'walk' && k === 0 ? -1 : 0, rf = pose === 'walk' && k === 2 ? -1 : 0;
    return compose(12, 16, [[['K'], 4, 13 + lf], [['K'], 7, 13 + rf], [dir === 'up' ? MINI_U : MINI_D, 0, bob]], Object.assign({}, TINY_PAL, { R: '#3a4456', r: '#262c38', L: '#56627a', B: '#5a7a9a', E: '#2a1a14' }));
  }
  const WRAITH = ['....KKKK....', '...KAAAAK...', '..KAAiiiAK..', '..KAieKiAK..', '..KAiiiiAK..', '..KAAiiAAK..', '.KAAiiiiAAK.', '.KAiiiiiiAK.', '.KAiiiiiiAK.', '..KiiiiiiK..', '..KiiiiiiK..', '...KiiiiK...', '...KiKiK....', '....K.K.....'];
  const WRAITH_S = ["...KKKK.....", "..KAAAAKK...", ".KAAAAiiK...", ".KAAAiieK...", ".KAAAiiiK...", ".KAAAAiiK...", "KAAAiiiiK...", "KAAiiiiiiK..", ".KAiiiiiiK..", "..KiiiiiiK..", "..KiiiiiK...", "...KiiiiK...", "...KiKiK....", "....K.K....."];   // 옆모습
  const WRAITH_F = { side: [[3, 3, 4, 7, 'eK', 'i', 1]], up: [[2, 5, 4, 7, 'A']] };
  function wraith(i, dir) { return bake(dir === 'side' ? WRAITH_S : faceDir(i % 2 ? patch(WRAITH, 0, 12, ['___KiiK_____', '____KK______']) : WRAITH, WRAITH_F, dir), Object.assign({}, TINY_PAL, { A: '#16141a', i: '#f2f4f8', e: '#ff2e4a' })); }
  const SOUL = [['...q...', '..qQ...', '..qQq..', '.qQzQ..', '.qQzQq.', 'qQzZzQ.', 'qQzzzQq', '.qQzQq.', '..qqq..'], ['....q..', '...qQ..', '..qQq..', '.qQzQ..', '.qQzQq.', 'qQzZzQ.', 'qQzzzQq', '.qQzQq.', '..qqq..'], ['..q....', '..qQ...', '..qQq..', '.qQzQ..', '.qQzQq.', 'qQzZzQ.', 'qQzzzQq', '.qQzQq.', '..qqq..']];
  function soul(pal, i) { return bake(SOUL[i % 3], Object.assign({ Z: '#ffffff' }, pal)); }
  // 지역마다 다른 혼 모양 (BAL.mapsOn): 혼 등급 색(q 어둠 · Q 바탕 · z 밝음)은 그대로, 모양만 지역 느낌 · 3장면 · k 눈/심지
  const SHAPE = {
    wisp: [['...q....', '..qQq...', '..qQQq..', '.qQzzQ..', 'qQzkzkQ.', 'qQzzzzQq', '.qQzZzQ.', '..qQQq..', '...qq...'], ['....q...', '...qQ...', '..qQQq..', '.qQzzQ..', 'qQzkzkQ.', 'qQzzzzQq', '.qQzZzQ.', '..qQQq..', '...qq...'], ['..q.....', '..qQ....', '..qQQq..', '.qQzzQq.', 'qQkzkzQ.', 'qQzzzzQq', '.qQzZzQ.', '..qQQq..', '...qq...']],
    cloud: [['.........', '...qqq...', '..qzZzq..', '.qzZZzqq.', 'qQzzzzzQq', 'qQZzzzzzq', 'qQQzzzQQq', '.qqqqqqq.'], ['.........', '..qqq....', '.qzZzqq..', '.qzZZzzq.', 'qQzzzzzQq', 'qQZzzzzzq', 'qQQzzzQQq', '.qqqqqqq.'], ['.........', '....qqq..', '..qqzZzq.', '.qzzZZzq.', 'qQzzzzzQq', 'qQZzzzzzq', 'qQQzzzQQq', '.qqqqqqq.']],
    lotus: [['....q....', '...qzq...', '...qZq...', '.q.qzq.q.', 'qzqQzQqzq', 'qQzQzQzQq', '.qQzzzQq.', '..qqqqq..'], ['....q....', '...qzq...', '...qzq...', '.q.qZq.q.', 'qzqQzQqzq', 'qQzQzQzQq', '.qQzzzQq.', '..qqqqq..'], ['...q.....', '...qzq...', '...qZq...', '.q.qzq.q.', 'qzqQzQqzq', 'qQzQzQzQq', '.qQzzzQq.', '..qqqqq..']],
    lantern: [['..kkkk..', '...qq...', '..qQQq..', '.qQzzQq.', '.qzZZzq.', '.qzZZzq.', '.qQzzQq.', '..qQQq..', '..kkkk..', '...qq...'], ['..kkkk..', '...qq...', '..qQQq..', '.qQzzQq.', '.qzZZzq.', '.qzZzzq.', '.qQzzQq.', '..qQQq..', '..kkkk..', '....q...'], ['..kkkk..', '...qq...', '..qQQq..', '.qQzzQq.', '.qzzZzq.', '.qzZZzq.', '.qQzzQq.', '..qQQq..', '..kkkk..', '...q....']],
    fluff: [['...z.z...', '..zqzqz..', '.zqzZzqz.', 'zqzZZZzqz', '.zqzZzqz.', '..zqzqz..', '...zkz...', '....k....', '...k.....'], ['..z...z..', '...zqz...', '.zqzZzqz.', 'zqzZZZzqz', '.zqzZzqz.', '...zqz...', '..z.k.z..', '....k....', '....k....'], ['....z....', '.z.zqz.z.', '.zqzZzqz.', 'zqzZZZzqz', '.zqzZzqz.', '.z.zqz.z.', '....k....', '....k....', '.....k...']],
    ember: [['....z....', '...qZq...', '..qzZzq..', '.qQzZzQq.', '..qQzQq..', '...qQq...', '....q....', 'z......z.', '...z.....'], ['.z.......', '....q....', '...qZq...', '..qzZzq..', '.qQzZzQq.', '..qQzQq..', '...qQq...', '....q..z.', '.........'], ['.......z.', '....z....', '...qZq...', '..qzZzq..', '.qQzZzQq.', '..qQzQq..', '...qQq...', '....q....', '.z.......']],
    spark: [['...q.....', '..qQ..q..', '..qQq.Qq.', '.qQzQqzQ.', '.qzZzQzq.', 'qQzZZzQq.', 'qQzzzzQq.', '.kqQQqk..', '..kkkk...'], ['.....q...', '..q..Qq..', '.qQ.qQq..', '.qzQqzQq.', '.qzZzQzq.', 'qQzZZzQq.', 'qQzzzzQq.', '.kqQQqk..', '..kkkk...'], ['....q....', '..q.qQ...', '.qQqQzq..', '.qzQzzQq.', '.qzZzQzq.', 'qQzZZzQq.', 'qQzzzzQq.', '.kqQQqk..', '..kkkk...']],
    petal: [['.qq...qq.', 'qQQq.qQQq', 'qQzQqQzQq', 'qQQzQzQQq', '.qQQZQQq.', '..qQzQq..', '..qQQQq..', '...qQq...', '....q....'], ['..qq...qq', '.qQQq.qQQ', '.qQzQqQzQ', '.qQQzQzQQ', '..qQQZQQq', '...qQzQq.', '...qQQQq.', '....qQq..', '.....q...'], ['.qq...qq.', 'qQQq.qQQq', 'qQzQqQzQq', 'qQQzQzQQq', '.qQQZQQq.', '..qQzQq..', '..qQQQq..', '...qQq...', '....q....']],
    firefly: [['..k.k...', '...k....', '..kkk...', '.zkkkz..', '..qQq...', '.qzZzq..', '.qZZZq..', '.qzZzq..', '..qqq...'], ['.k...k..', '..k.k...', '..kkk...', 'z.kkk.z.', '..qQq...', '.qzZzq..', '.qZZZq..', '.qzZzq..', '..qqq...'], ['..k.k...', '...k....', '..kkk...', '.zkkkz..', '..qQq...', '.qQzQq..', '.qzZzq..', '.qQzQq..', '..qqq...']],
    leaf: [['....q....', '.q..q..q.', '.qq.q.qq.', 'qzQqZqQzq', '.qzQZQzq.', '..qzZzq..', '.qzQzQzq.', '..qq.qq..', '....k....'], ['....q....', '.q..q..q.', '.qq.q.qq.', 'qzQqzqQzq', '.qzQZQzq.', '..qzZzq..', '.qzQzQzq.', '..qq.qq..', '.....k...'], ['....q....', '.q..q..q.', '.qq.q.qq.', 'qzQqZqQzq', '.qzQZQzq.', '..qzzzq..', '.qzQZQzq.', '..qq.qq..', '...k.....']],
    drop: [['...q...', '...q...', '..qQq..', '..qQq..', '.qQzQq.', 'qQzZzQq', 'qQZzzQq', '.qQzQq.', '..qqq..'], ['.......', '...q...', '..qQq..', '..qQq..', '.qQzQq.', 'qQzZzQq', 'qQZzzQq', '.qQzQq.', '..qqq..'], ['...q...', '..qQq..', '..qQq..', '.qQzQq.', '.qQzQq.', 'qQzZzQq', 'qQZzzQq', '.qQzQq.', '..qqq..']],
    moon: [['..qqqq...', '.qzZq.q..', 'qzZq.....', 'qzZq.....', 'qzZq.....', 'qzZzq....', '.qzZzqqq.', '..qqqq...', '.........'], ['..qqqq...', '.qzZq....', 'qzZq...z.', 'qzZq.....', 'qzZq.....', 'qzZzq....', '.qzZzqqq.', '..qqqq...', '.........'], ['..qqqq...', '.qzZq....', 'qzZq.....', 'qzZq..z..', 'qzZq.....', 'qzZzq..z.', '.qzZzqqq.', '..qqqq...', '.........']],
    snow: [['....q....', '..q.z.q..', '...qzq...', 'qz.qZq.zq', '.zzZZZzz.', 'qz.qZq.zq', '...qzq...', '..q.z.q..', '....q....'], ['....z....', '..q.q.q..', '...qzq...', 'zq.qZq.qz', '.zzZZZzz.', 'zq.qZq.qz', '...qzq...', '..q.q.q..', '....z....'], ['....q....', '..z.z.z..', '...qzq...', 'qz.qZq.zq', '.zzZZZzz.', 'qz.qZq.zq', '...qzq...', '..z.z.z..', '....q....']],
    bubble: [['..qqqq....', '.qzZ.Qq...', 'qzZ...Qq..', 'qZ.....q..', 'q......q..', '.q....q...', '..qqqq....', '..........', '.......qq.', '......q..q', '.......qq.'], ['..qqqq....', '.qzZ.Qq...', 'qzZ...Qq..', 'qZ.....q..', 'q......q..', '.q....q...', '..qqqq....', '......qq..', '.....q..q.', '......qq..', '..........'], ['..qqqq....', '.qZz.Qq...', 'qzZ...Qq..', 'qZ.....q..', 'q......q..', '.q....q...', '..qqqq....', '..........', '......qq..', '.....q..q.', '......qq..']],
    star: [['....q....', '....q....', '...qzq...', 'qqqzZzqqq', '.qzZZZzq.', '..qzZzq..', '.qzq.qzq.', '.qq...qq.', '.........'], ['....q....', '...qzq...', '...qZq...', 'qqqzZzqqq', '.qzZZZzq.', '..qzZzq..', '.qzq.qzq.', '.qq...qq.', '.........'], ['....q....', '....q....', '...qzq...', 'qqqzZzqqq', '.qzZzZzq.', '..qzZzq..', '.qzq.qzq.', '.qq...qq.', '.........']],
    // 2환 세계 '황천 숲' 혼 모양: 저승꽃 · 버섯 · 이슬 · 반딧불 애벌레 · 여우불 · 여우구슬 · 새싹 · 은행잎 · 숲 정령
    lily: [['q..q.q..q', '.q.qzq.q.', '..qzZzq..', 'qqzZZZzqq', '..qzZzq..', '.q.qQq.q.', '....k....', '....k....', '...k.....'], ['.q..q..q.', '..qqzqq..', '.qqzZzqq.', 'qqzZZZzqq', '..qzZzq..', '..q.Q.q..', '....k....', '....k....', '....k....'], ['q..q.q..q', '.q.qzq.q.', '..qzZzq..', 'qqzZzZzqq', '..qzZzq..', '.q.qQq.q.', '....k....', '....k....', '.....k...']],
    shroom: [['..qqqqq..', '.qQzQzQq.', 'qQzZQQzQq', 'qQQQQzQQq', '.qqqqqqq.', '...qzq...', '...qZq...', '...qzq...', '..qqqqq..'], ['..qqqqq..', '.qQzQzQq.', 'qQzZQQzQq', 'qQQQQzQQq', '.qqqqqqq.', '...qzq...', '...qZq...', '..qqzqq..', '..qqqqq..'], ['..qqqqq..', '.qQQzQQq.', 'qQzQQZzQq', 'qQQzQQQQq', '.qqqqqqq.', '...qzq...', '...qZq...', '...qzq...', '..qqqqq..']],
    dew: [['....k....', '....k....', 'k...k...k', '.k..k..k.', '..kqQq.k.', '..qzZzq..', '.qzZZZzq.', '.qQzZzQq.', '..qqqqq..'], ['....k....', '....k....', '.k..k..k.', 'k...k...k', '..kqQq.k.', '..qzZzq..', '.qzZZZzq.', '.qQzZzQq.', '..qqqqq..'], ['....k....', '....k....', 'k...k...k', '.k..k..k.', '..kqQqk..', '..qzZzq..', '.qzZzZzq.', '.qQzZzQq.', '..qqqqq..']],
    glowworm: [['.........', '..qqq....', '.qzZzq...', '.qZkZq...', '..qzq.qq.', '...qQqzQq', '....qzZzq', '...qQzZq.', '....qqq..'], ['.........', '...qqq...', '..qzZzq..', '..qZkZq..', '...qzq.q.', '..qQqqzQq', '...qzZzZq', '..qQzZzq.', '...qqqq..'], ['.........', '..qqq....', '.qzZzq...', '.qZkZq.q.', '..qzqqzQq', '...qQzZzq', '....qzZq.', '...qQqq..', '....qq...']],
    foxfire: [['...q.....', '..qz..q..', '..qzq.qq.', '.qzZqqzq.', '.qzZZzZq.', 'qzZZZZzq.', 'qQzZZzQq.', '.qQzzQq..', '..qqqq...'], ['....q....', '...qz.q..', '..qzq.zq.', '.qzZqqzq.', '.qzZZzZq.', 'qzZZZZzq.', 'qQzZZzQq.', '.qQzzQq..', '..qqqq...'], ['..q......', '..qz...q.', '..qzq.qz.', '.qzZqqzq.', '.qzZZzZq.', 'qzZZZZzq.', 'qQzZZzQq.', '.qQzzQq..', '..qqqq...']],
    bead: [['...qqq...', '..qzZzq..', '.qzZZQzq.', 'qzZZQQzQq', 'qzZQQzzQq', 'qQQQzzQQq', '.qQzzQQq.', '..qQQQq..', '...qqq...'], ['...qqq...', '..qzZzq..', '.qzZQQzq.', 'qzZQQzzQq', 'qzZQzzQQq', 'qQQzzQQQq', '.qQQQQQq.', '..qQQQq..', '...qqq...'], ['...qqq...', '..qzZzq..', '.qzZZzQq.', 'qzZZzQQzq', 'qzZQQQzzq', 'qQQQQzzQq', '.qQQzzQq.', '..qQQQq..', '...qqq...']],
    sprout: [['.qq...qq.', 'qzZq.qZzq', 'qQzZqZzQq', '.qQzqzQq.', '..qqzqq..', '....q....', '...kqk...', '..k.k.k..', '.k..k..k.'], ['.........', 'qq.....qq', 'qzZq.qZzq', 'qQzZqZzQq', '.qQzqzQq.', '..qqzqq..', '...kqk...', '..k.k.k..', '.k..k..k.'], ['.qq...qq.', 'qzZq.qZzq', 'qQzZqZzQq', '.qQzqzQq.', '..qqzqq..', '....q....', '...kqk...', '.k..k..k.', 'k...k...k']],
    ginkgo: [['qqq...qqq', 'qzZq.qZzq', 'qQzZqZzQq', '.qQzZzQq.', '..qQzQq..', '...qQq...', '....q....', '....k....', '...k.....'], ['.qqq.qqq.', 'qzZZqZZzq', 'qQzZqZzQq', '.qQzZzQq.', '..qQzQq..', '...qQq...', '....q....', '....k....', '....k....'], ['qqq...qqq', 'qzZq.qZzq', 'qQzZqZzQq', '.qQzZzQq.', '..qQzQq..', '...qQq...', '....q....', '....k....', '.....k...']],
    sprite: [['....qq...', '...qzq...', '..qqqq...', '.qzZZzq..', 'qzZkZkzq.', 'qzZZZZzq.', '.qzZZzq..', '.qQ..Qq..', '.........'], ['...qq....', '...qzq...', '..qqqq...', '.qzZZzq..', 'qzZkZkzq.', 'qzZZZZzq.', '.qzZZzq..', '..qQQq...', '.........'], ['....qq...', '....qzq..', '..qqqq...', '.qzZZzq..', 'qzkZkZzq.', 'qzZZZZzq.', '.qzZZzq..', '.qQ..Qq..', '.........']],
    ticket: [['.........', '.qqqqqqq.', '.qzzzzzq.', '.qzkzZzq.', '.qzzzzzq.', '.qzkkkzq.', '.qzzzzzq.', '.qqqqqqq.', '.........'], ['..qqqqqq.', '.qzzzzzq.', '.qzkzZzq.', '.qzzzzzq.', '.qzkkkzq.', '.qzzzzzq.', '.qqqqqqq.', '.........', '.........'], ['.........', '.qqqqqq..', '.qzzzzzq.', '.qzkzZzq.', '.qzzzzzq.', '.qzkkkzq.', '.qzzzzzq.', '..qqqqqq.', '.........']],
    scroll: [['.........', 'qq.....qq', 'qQqqqqqQq', 'qQzzzzzQq', 'qQzkkkzQq', 'qQzzZzzQq', 'qQqqqqqQq', 'qq.....qq', '.........'], ['.........', '.qq...qq.', '.qQqqqQq.', '.qQzzzQq.', '.qQzkzQq.', '.qQzZzQq.', '.qQqqqQq.', '.qq...qq.', '.........'], ['.........', 'qq.....qq', 'qQqqqqqQq', 'qQzzzzzQq', 'qQzkkkzQq', 'qQzzzZzQq', 'qQqqqqqQq', 'qq.....qq', '.........']],
    plaque: [['...qqq...', '..qzzzq..', '..qzkzq..', '..qzzzq..', '..qzkzq..', '..qzzzq..', '..qzkzq..', '.qqQQQqq.', '.qQQQQQq.'], ['...qqq...', '..qzZzq..', '..qzkzq..', '..qzzzq..', '..qzkzq..', '..qzzzq..', '..qzkzq..', '.qqQQQqq.', '.qQQQQQq.'], ['...qqq...', '..qzzzq..', '..qzkzq..', '..qzzZq..', '..qzkzq..', '..qzzzq..', '..qzkzq..', '.qqQQQqq.', '.qQQQQQq.']],
    key: [['..qqq....', '.qzZzq...', '.qz.zq...', '.qzzzq...', '..qQq....', '..qQq....', '..qQqq...', '..qQq....', '..qQqqq..'], ['...qqq...', '..qzZzq..', '..qz.zq..', '..qzzzq..', '...qQq...', '...qQq...', '...qQqq..', '...qQq...', '...qQqqq.'], ['..qqq....', '.qzzZq...', '.qz.zq...', '.qzzzq...', '..qQq....', '..qQq....', '..qQqq...', '..qQq....', '..qQqqq..']],
    seal: [['...qqq...', '..qQQQq..', '..qQZQq..', '...qQq...', '..qqQqq..', '.qQQQQQq.', '.qzkzkzq.', '.qzzkzzq.', '.qqqqqqq.'], ['...qqq...', '..qQZQq..', '..qQQQq..', '...qQq...', '..qqQqq..', '.qQQQQQq.', '.qzkzkzq.', '.qzzkzzq.', '.qqqqqqq.'], ['.........', '...qqq...', '..qQQQq..', '..qQZQq..', '..qqQqq..', '.qQQQQQq.', '.qzkzkzq.', '.qzzkzzq.', '.qqqqqqq.']],
    coin: [['..qqqqq..', '.qQzzzQq.', 'qQzzZzzQq', 'qzzkkkzzq', 'qzzk.kzzq', 'qzzkkkzzq', 'qQzzzzzQq', '.qQzzzQq.', '..qqqqq..'], ['...qqq...', '..qQzQq..', '..qzZzq..', '..qzkzq..', '..qzkzq..', '..qzkzq..', '..qzzzq..', '..qQzQq..', '...qqq...'], ['....q....', '...qQq...', '...qzq...', '...qkq...', '...qkq...', '...qkq...', '...qzq...', '...qQq...', '....q....']],
    flag: [['q........', 'qqqqqqq..', 'qQzzzzQq.', 'qQzkkzzQq', 'qQzzzzQq.', 'qqqqqqq..', 'q........', 'q........', 'q........'], ['q........', 'qqqqqqqq.', 'qQzzzzzQq', 'qQzkkzQq.', 'qQzzzzzQq', 'qqqqqqqq.', 'q........', 'q........', 'q........'], ['q........', 'qqqqqq...', 'qQzzzQqq.', 'qQzkkzzQq', 'qQzzzQqq.', 'qqqqqq...', 'q........', 'q........', 'q........']],
    feather: [['......qq.', '.....qzq.', '....qzZq.', '...qzZq..', '..qzZq...', '.qzzq....', '.qzq.....', '.kq......', 'k........'], ['.....qq..', '....qzq..', '...qzZq..', '...qzZq..', '..qzZq...', '..qzzq...', '.qzq.....', '.kq......', 'k........'], ['.......qq', '......qzq', '.....qzZq', '....qzZq.', '...qzZq..', '..qzzq...', '.qzq.....', '.kq......', 'k........']],
    sunorb: [['....q....', '.q.qQq.q.', '..qQzQq..', '.qQzZzQq.', 'qQzZkZzQq', '.qQzZzQq.', '..qQzQq..', '.q.qQq.q.', '....q....'], ['.q..q..q.', '...qQq...', '..qQzQq..', 'qqQzZzQqq', '.QzZkZzQ.', 'qqQzZzQqq', '..qQzQq..', '...qQq...', '.q..q..q.'], ['....q....', '.q.qQq.q.', '..qQzQq..', '.qQzZzQq.', 'qQzZkZzQq', '.qQzZzQq.', '..qQzQq..', '.q.qQq.q.', '....q....']],
    shard: [['....q....', '...qzq...', '...qZq...', '..qzZQq..', '..qzQQq..', '..qzQQq..', '...qQq...', '...qkq...', '....q....'], ['....q....', '...qzq...', '...qzq...', '..qzZQq..', '..qZQQq..', '..qzQQq..', '...qQq...', '...qkq...', '....q....'], ['....q....', '...qZq...', '...qzq...', '..qzzQq..', '..qzQQq..', '..qZQQq..', '...qQq...', '...qkq...', '....q....']],
    frost: [['....Q....', '.Q..z..Q.', '..QzZzQ..', '.zzZZZzz.', '..QzZzQ..', '.Q..z..Q.', '....Q....', '.........', '.........'], ['.........', '....Q....', '.Q..z..Q.', '..QzZzQ..', '.zzZZZzz.', '..QzZzQ..', '.Q..z..Q.', '....Q....', '.........'], ['....Q....', '.Q..Z..Q.', '..QzZzQ..', '.zZZzZZz.', '..QzZzQ..', '.Q..Z..Q.', '....Q....', '.........', '.........']],
    venom: [['....q....', '...qzq...', '...qzq...', '..qzZzq..', '.qzZzzQq.', '.qzzzzQq.', '.qQzzQQq.', '..qQQQq..', '...qqq...'], ['.........', '....q....', '...qzq...', '..qzZzq..', '.qzZzzQq.', '.qzzzzQq.', '.qQzzQQq.', '..qQQQq..', '...qqq...'], ['....q....', '...qzq...', '...qZq...', '..qzzzq..', '.qzzZzQq.', '.qzzzzQq.', '.qQzzQQq.', '..qQQQq..', '...qqq...']],
    gear: [['...q.q...', '..qQqQq..', '.qQzzzQq.', 'qQzZzzzQq', '.qzzkzzq.', 'qQzzzzzQq', '.qQzzzQq.', '..qQqQq..', '...q.q...'], ['..q...q..', '.qQqqqQq.', '..qzZzzq.', '.qzzzzzq.', 'qQzzkzzQq', '.qzzzzzq.', '..qzzzq..', '.qQqqqQq.', '..q...q..'], ['...q.q...', '..qQqQq..', '.qQzzzQq.', 'qQzzzzZQq', '.qzzkzzq.', 'qQzzzzzQq', '.qQzzzQq.', '..qQqQq..', '...q.q...']],
    echo: [['..qqqqq..', '.q.....q.', 'q..QQQ..q', 'q.Q...Q.q', 'q.Q.Z.Q.q', 'q.Q...Q.q', 'q..QQQ..q', '.q.....q.', '..qqqqq..'], ['.........', '..QQQQQ..', '.Q.....Q.', '.Q.zzz.Q.', '.Q.zZz.Q.', '.Q.zzz.Q.', '.Q.....Q.', '..QQQQQ..', '.........'], ['..zzzzz..', '.z.....z.', 'z..qqq..z', 'z.q...q.z', 'z.q.Z.q.z', 'z.q...q.z', 'z..qqq..z', '.z.....z.', '..zzzzz..']],
    ingot: [['.........', '.........', '...qqqq..', '..qzZzzq.', '.qzzzzzQq', '.qQQQQQQq', '.qqqqqqqq', '.........', '.........'], ['.........', '.........', '...qqqq..', '..qzzZzq.', '.qzzzzzQq', '.qQQQQQQq', '.qqqqqqqq', '.........', '.........'], ['.........', '..Z......', '...qqqq..', '..qZzzzq.', '.qzzzzzQq', '.qQQQQQQq', '.qqqqqqqq', '.........', '.........']],
    wick: [['....z....', '...zZz...', '...zZz...', '..qzZzq..', '..qQzQq..', '...qQq...', '....k....', '...kkk...', '.........'], ['...z.....', '...zZz...', '..zZZz...', '..qzZzq..', '..qQzQq..', '...qQq...', '....k....', '...kkk...', '.........'], ['.....z...', '...zZz...', '...zZZz..', '..qzZzq..', '..qQzQq..', '...qQq...', '....k....', '...kkk...', '.........']],
    rice: [['..zZzZz..', '.zZZZZZz.', '.zzZZZzz.', 'qqqqqqqqq', '.qQQQQQq.', '.qQQQQQq.', '..qQQQq..', '...qqq...', '.........'], ['...zZz...', '.zZZZZZz.', '.zzZZZzz.', 'qqqqqqqqq', '.qQQQQQq.', '.qQQQQQq.', '..qQQQq..', '...qqq...', '.........'], ['..z.Z.z..', '.zZZZZZz.', '.zzZZZzz.', 'qqqqqqqqq', '.qQQQQQq.', '.qQQQQQq.', '..qQQQq..', '...qqq...', '.........']],
    jewel: [['.z.....z.', '...qqq...', '..qzZzq..', '.qzZZzzq.', '.qzZzzQq.', '.qzzzQQq.', '..qQQQq..', '...qqq...', '.z.....z.'], ['....z....', '...qqq...', '..qzZzq..', 'zqzZZzzqz', '.qzZzzQq.', '.qzzzQQq.', '..qQQQq..', '...qqq...', '....z....'], ['z.......z', '...qqq...', '..qzZzq..', '.qzZZzzq.', '.qzZzzQq.', '.qzzzQQq.', '..qQQQq..', '...qqq...', 'z.......z']],
    shell: [['.........', '....q....', '..qqZqq..', '.qzqZqzq.', 'qzZqzqZzq', 'qzzqzqzzq', '.qQqQqQq.', '..qqkqq..', '.........'], ['.........', '....q....', '..qqzqq..', '.qZqzqZq.', 'qzzqZqzzq', 'qzzqzqzzq', '.qQqQqQq.', '..qqkqq..', '.........'], ['.........', '....q....', '..qqzqq..', '.qzqZqzq.', 'qzzqzqzZq', 'qZzqzqzzq', '.qQqQqQq.', '..qqkqq..', '.........']],
    pearl: [['.........', '...qqq...', '..qzZzq..', '.qzZZzzq.', '.qzZzzQq.', '.qzzzQQq.', '..qQQQq..', '...qqq...', '.........'], ['....Z....', '...qqq...', '..qzZzq..', '.qzZZzzq.', '.qzZzzQq.', '.qzzzQQq.', '..qQQQq..', '...qqq...', '.........'], ['.........', '...qqq...', '..qzZzq..', '.qZZzzzq.', '.qzzzzQq.', '.qzzzQQq.', '..qQQQq..', '...qqq...', '......Z..']],
    jelly: [['...qqq...', '..qzZzq..', '.qzZZzzq.', '.qzzzzzq.', '.qqqqqqq.', '.q.q.q.q.', '..q.q.q..', '.q.q.q.q.', '.........'], ['.........', '...qqq...', '..qzZzq..', '.qzZZzzq.', '.qzzzzzq.', '.qqqqqqq.', '..q.q.q..', '.q.q.q.q.', '..q.q.q..'], ['...qqq...', '..qzZzq..', '.qzZZzzq.', '.qzzzzzq.', '.qqqqqqq.', '..q.q.q..', '.q.q.q.q.', '..q.q.q..', '.........']],
    fin: [['.........', '.q.......', '.qq......', '.qzq..qq.', '.qzZqqzq.', '.qzZzzzq.', '.qzzzQq..', '.qqqqq...', '.........'], ['.........', '.q.......', '.qq...qq.', '.qzq.qzq.', '.qzZqzZq.', '.qzZzzq..', '.qzzQq...', '.qqqq....', '.........'], ['.........', '.........', '.q....qq.', '.qq..qzq.', '.qzqqzZq.', '.qzZzzzq.', '.qzzzQq..', '.qqqqq...', '.........']],
    seastar: [['....q....', '...qzq...', '...qZq...', 'qqqzZzqqq', '.qzzZzzq.', '..qzkzq..', '.qzq.qzq.', '.qq...qq.', '.........'], ['....q....', '...qZq...', '...qzq...', 'qqqzZzqqq', '.qzZzzzq.', '..qzkzq..', '.qzq.qzq.', '.qq...qq.', '.........'], ['.........', '....q....', '...qzq...', 'qqqzZzqqq', '.qzzzZzq.', '..qzkzq..', '.qzq.qzq.', '.qq...qq.', '.........']],
    prism: [['....q....', '...qZq...', '..qzZzq..', '..qzZQq..', '.qzZzQQq.', '.qzZzQQq.', 'qzzZzQQQq', 'qqqqqqqqq', '.........'], ['....q....', '...qzq...', '..qZzzq..', '..qzZQq..', '.qzzZQQq.', '.qzZzQQq.', 'qzzzZQQQq', 'qqqqqqqqq', '.........'], ['....q....', '...qzq...', '..qzzzq..', '..qZzQq..', '.qzzzQQq.', '.qzzZQQq.', 'qzZzzQQQq', 'qqqqqqqqq', '.........']],
    peach: [['.....kk..', '....k.QQ.', '..qqkqQ..', '.qzZzzqq.', 'qzZZzzzQq', 'qzZzzzQQq', 'qzzzzQQQq', '.qQQQQQq.', '..qqqqq..'], ['....kk...', '....kQQ..', '..qqkqQ..', '.qzZzzqq.', 'qzZZzzzQq', 'qzZzzzQQq', 'qzzzzQQQq', '.qQQQQQq.', '..qqqqq..'], ['.....k...', '....kQQQ.', '..qqkq...', '.qzZzzqq.', 'qzZZzzzQq', 'qzZzzzQQq', 'qzzzzQQQq', '.qQQQQQq.', '..qqqqq..']],
    magpie: [['.........', '..qqq....', '.qkZkq...', 'qQqkkkq..', '..qkzzkqq', '..qkzzzkQ', '...qkkkq.', '....q.q..', '.........'], ['.qq...qq.', '.qzq.qzq.', '..qqqqq..', '..qkZkq..', '.qqkkkqq.', '..qkzzkq.', '...qkkq..', '....q.q..', '.........'], ['.........', '..qqq....', '.qkZkq...', 'qQqkkkq..', '..qkzzkqq', '..qkzzzkQ', '...qkkkq.', '...q..q..', '.........']],
    wheel: [['...qqq...', '.qq.z.qq.', '.q.qzq.q.', 'q.qzZzq.q', 'qzzZkZzzq', 'q.qzZzq.q', '.q.qzq.q.', '.qq.z.qq.', '...qqq...'], ['...qqq...', '.qqz.zqq.', '.qzqqqzq.', 'q.qzZzq.q', 'q.zZkZz.q', 'q.qzZzq.q', '.qzqqqzq.', '.qqz.zqq.', '...qqq...'], ['...qqq...', '.qq.z.qq.', '.q.qzq.q.', 'q.qzZzq.q', 'qzzZkZzzq', 'q.qzZzq.q', '.q.qzq.q.', '.qq.z.qq.', '...qqq...']],
  };
  function soulShape(shape, pal, i) { const R = SHAPE[shape]; if (!R) return soul(pal, i); return soulPolish(bake(R[i % 3], Object.assign({ Z: '#ffffff', k: '#0f0c18' }, pal)), pal, i); }
  // 지역 혼 다듬기 (BAL.mapsOn 의 지역 혼만): 테두리 안쪽 왼쪽 위는 밝게 · 오른쪽 아래는 그늘 · 바깥 1칸 은은한 빛 · 장면마다 자리를 바꾸는 반짝이 (sprites 캐시에 한 번만 그림)
  const hexRGB = h => { const n = parseInt((h || '#ffffff').slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  function soulPolish(c, pal, i) {
    const w = c.width, h = c.height, PD = 1, W = w + PD * 2, H = h + PD * 2, o = document.createElement('canvas'); o.width = W; o.height = H;
    const src = c.getContext('2d').getImageData(0, 0, w, h).data, x = o.getContext('2d'), out = x.createImageData(W, H), d = out.data;
    const A = (sx, sy) => sx < 0 || sy < 0 || sx >= w || sy >= h ? 0 : src[(sy * w + sx) * 4 + 3];
    const eq = (sx, sy, rgb) => { if (!A(sx, sy)) return false; const k = (sy * w + sx) * 4; return src[k] === rgb[0] && src[k + 1] === rgb[1] && src[k + 2] === rgb[2]; };
    const Q = hexRGB(pal.Q), q = hexRGB(pal.q), Z = hexRGB(pal.z || '#ffffff'), edge = (sx, sy) => !A(sx, sy) || eq(sx, sy, q);
    for (let oy = 0; oy < H; oy++) for (let ox = 0; ox < W; ox++) {
      const sx = ox - PD, sy = oy - PD, j = (oy * W + ox) * 4;
      if (A(sx, sy)) { const k = (sy * w + sx) * 4; let r = src[k], g = src[k + 1], b = src[k + 2], f = 1, lt = 0;
        if (eq(sx, sy, Q)) { if (edge(sx - 1, sy) || edge(sx, sy - 1)) lt = 0.34; else if (edge(sx + 1, sy) || edge(sx, sy + 1)) f = 0.8; }
        else if (eq(sx, sy, q) && (!A(sx + 1, sy) || !A(sx, sy + 1))) f = 0.72;
        r = (r + (255 - r) * lt) * f; g = (g + (255 - g) * lt) * f; b = (b + (255 - b) * lt) * f;
        d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = src[k + 3]; continue; }
      const orth = A(sx - 1, sy) || A(sx + 1, sy) || A(sx, sy - 1) || A(sx, sy + 1), diag = A(sx - 1, sy - 1) || A(sx + 1, sy - 1) || A(sx - 1, sy + 1) || A(sx + 1, sy + 1);
      if (!orth && !diag) continue; d[j] = Q[0]; d[j + 1] = Q[1]; d[j + 2] = Q[2]; d[j + 3] = orth ? 70 : 28;
    }
    // 반짝이: 세 장면이 돌며 자리를 바꿈 (밝은 색 작은 십자)
    const sp = [[W - 2, 1], [1, (H / 2) | 0], [W - 2, H - 3]][i % 3], put = (px, py, a) => { if (px < 0 || py < 0 || px >= W || py >= H) return; const j = (py * W + px) * 4; if (d[j + 3] > 200) return; d[j] = Z[0]; d[j + 1] = Z[1]; d[j + 2] = Z[2]; d[j + 3] = a; };
    put(sp[0], sp[1], 255); put(sp[0] - 1, sp[1], 110); put(sp[0] + 1, sp[1], 110); put(sp[0], sp[1] - 1, 110); put(sp[0], sp[1] + 1, 110);
    x.putImageData(out, 0, 0); return o;
  }
  const addNpc = (k, spec) => { NPC_SPEC[k] = spec; };   // 지역 사람 부탁(npcq.js)의 새 사람
  return { reaper, npc, mini, wraith, soul, soulShape, person, addNpc, SOUL_SHAPES: Object.keys(SHAPE) };
})();
