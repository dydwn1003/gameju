// ===== 원귀 탑 적 그림 (전용 도트) =====
// 일반: 외눈 도깨비(저승 입구) · 수귀 이무기(삼도천) · 용암 불가사리(불지옥)
// 보스: 도깨비 대장(10층) · 천년 구미호(20층) · 저승왕(30층) — 더 촘촘한 도트로 원래 크기(z 1)로 그림
// 글자 = 색 (K 외곽선). mirror(): 왼쪽 절반만 그리고 좌우 대칭
const TOWER_ART = (() => {
  const pad = (rows, w) => rows.map(r => (r + '.'.repeat(w)).slice(0, w));
  const A = {
    oneeye: { rows: mirror(['........K', '.......KY', '......KYY', '...KKKKYY', '..KAAAAKK', '.KAAAAAAA', '.KSSSSSSS', 'KSSSKKKKK', 'KSSKWWWWW', 'KSSKWWWEE', 'KSSKWWWWW', 'KSSSKKKKK', '.KSSSSSSS', '.KSskkkkk', '..KSkwkwk', '..KKSSSSS', '.KTTKTTTT', 'KSKTkTTkT', 'KSKTTTTTT', '.K.KSK.KS', '...KKK.KK']),
      pal: { K: '#120a0e', S: '#d8402a', s: '#8a2010', A: '#1a1014', Y: '#f0e0b0', W: '#ffffff', E: '#ffb020', k: '#2a0a0a', w: '#ffffff', T: '#e8a030' } },
    serpent: { rows: pad(['..............KKKK....', '.............KBBBBK...', '............KBBEBBBK..', '............KBBBBBBYK.', '.......F.....KBBBKKK..', '......FK......KBBK....', '.....FKKKK....KBBK....', '.....KKbbbKK..KBBBK...', '....KbbBBBbbKKBBBK....', '...KbBBKKKBBBBBBK.....', '..KbBBK...KKBBBBBK....', '..KbBK......KbBBBK....', '.KbBBK.......KbBBK....', '.KbBBBK.....KbBBBK....', '..KbBBBKKKKKbBBBK.....', '...KKbBBBBBBBBKK......', '.....KKKKKKKKK........'], 22),
      pal: { K: '#06141a', B: '#2a8a9a', b: '#9ae8e0', E: '#ffd34a', Y: '#ff4a5a', F: '#5ad0c8' } },
    lavagolem: { rows: mirror(['...KK.....', '..KRRK..KK', '..KRRRKKRR', '.KRRRRRRRR', '.KRrRRRRRR', 'KRREERRRRR', 'KRREERRRRR', 'KRRRRRRRRR', 'KRRKoooooo', 'KRRRKooooo', '.KRRRKKKKK', 'KRRLRRRRRR', 'KRLRRRLRRR', 'KRRRLRRRLR', 'KRRRRRRRRR', '.KRRK.KRRR', '.KRRK.KRRR', '.KKKK.KKKK']),
      pal: { K: '#120a08', R: '#4a3a3a', r: '#7a6a6a', E: '#ffd34a', o: '#ff6a1a', L: '#ff8a2a' } },
    gobking: { boss: 1, rows: mirror([".....K...........", "....KYK..........", "....KYYK.........", ".....KYYK........", ".....KYyYK..KKKKK", "......KYYKKKHHHHH", "......KKKHHHHHHHH", ".....KHHHHGGGGGGG", "....KHHHGgGGRGGGG", "....KHHKSSSSSSSSS", "...KHHKKKSSSSSSSS", "...KHKSSSKKKKSSSS", "...KHKSKWWWEKSSSS", "...KKSSKWWEEKSSSS", "....KSSSKKKKSSSsS", "....KSSSSSSSSSsss", "....KSSKkkkkkkkkk", ".....KSKTTkkkkkkk", ".....KSKTTkwkwkwk", "......KSKKKKKKKKK", "...KKKKSSSSSSSSSS", "..KSSSSSSsSSSSSSS", ".KSSSsSSSSKSSSSSS", "KSSsSSSSSSKSSSSSS", "KSSSKSSSSSSKKSSSS", "KSSKKSSSSSSSSSSSS", "KSSK.KAAAAAAAAAGG", "KSSK.KAAAAAAAAAGK", "KSSSKKTTkTTTkTTTk", "KSSSK.TkTTTkTTTkT", ".KKK.KKTTkTTTkTTT", ".....KSSSSK......", ".....KSSSSK......", "....KKKKKKK......"]),
      pal: { K: '#120a0e', S: '#d8402a', s: '#8a2010', H: '#1a1014', Y: '#f0e0b0', y: '#c8b080', G: '#ffd34a', g: '#c89020', R: '#3ad0ff', W: '#fff070', E: '#ff2020', k: '#2a0606', w: '#ffffff', T: '#e8a030', A: '#3a2418', M: '#5a5a6a', N: '#d8d8e8', n: '#7a4a2a' },
      extra: [[30, 3, ["...KK...", "..KMMK..", ".KMNMMK.", ".KMMMNK.", "KNMMMMNK", "KMMNMMMK", "KMMMMNMK", "KNMMMMNK", "KMMNMMMK", "KMNMMMNK", ".KMMNMK.", ".KMMMMK.", "..KMMK..", "..KnnK..", "..KnnK..", "..KnnK..", "..KnnK..", "..KnnK..", "..KnnK..", "..KnnK..", "..KnnK..", "..KnnK..", "..KnnK..", "..KSSSK.", ".KSSSSK.", ".KSSSSK.", "..KKKK.."]]], w: 38, h: 34 },
    foxqueen: { boss: 1, rows: mirror([".K..........", ".KK.........", ".KCK........", ".KCPK.......", ".KCCPK......", ".KCCPPKKKKKK", ".KCPPPPPPPPP", ".KPPPPPPPPPR", "KPPPPPPPPPRR", "KPRRRKPPPPPR", "KPPKEEKPPPPP", "KPPKEkRPPPPP", "KVPPPKPPPPPP", "KVVPPPPPPPPP", ".KVVVPPPPPPP", "..KKVVVVPPPV", "....KVVVVPVV", "....KKKVVVVV", "...KVVVKKVVV", "..KVVVVVVKCK", "..KVVVVVVKKK", ".KPVVVVVVVVV", ".KPPVVVRRRRR", "KPPPPVRRRRRG", "KPPPPPPPPPPG", "KPPCPPPPPPPP", "KPPPPPPPPPPV", "KPPPPKPPPPVV", ".KPPPKPPPKVV", ".KVVVKKVVKKK", "..KKK..KK..."]),
      pal: { K: '#2a0a20', P: '#c8b0ec', V: '#fbf6ff', C: '#ff6ad0', R: '#ff2e6a', G: '#ffd34a', E: '#ffd34a', k: '#7a1030' }, tails: 9 },
    deathking: { boss: 1, rows: mirror(["..KKKKKKKKKKKKKK", ".KYYYYYYYYYYYYYY", "..KKKKKKKKKKKKKK", "..KR.KR.KHHHHHHH", "..Ky.Ky.KHHHHHHH", "..KR.KR.KHYYYYYY", "..Ky.Ky.KHYRYYYY", "..KR.KR.KSSSSSSS", ".......KSSSSSSSS", ".......KSKKKSSSS", ".......KSKEEKSSS", ".......KSSKKSSSs", ".......KsSSSSSSS", ".......KSShhhSSS", "........KShhSkkk", "........KSSSShhh", ".........KKSKhhh", ".....KKKKKKKKhhh", "...KKYYYYYKKKKhh", "..KRRRRRYYYYKKKh", "..KRRRRRRRRYYYKK", ".KRRrRRRRRRRRYYK", ".KRRrRRRRRRRRRYK", "KRRRrRRRRRRRRRKV", "KRRRrRRRRRRRRRKV", "KRRRrRRRRRRRKSSV", "KRRRrRRRRRRRKSSV", "KRRRrRRRRRRRRRKV", "KRRRrRRRRRRRRRKV", "KRRRrRRRRRRRRYGG", "KRRRrRRRRRRRRYGG", "KRRRRRRRRRRRRYRR", "KYYYYYYYYYYYYYRR", ".KKKKKKKKKKKKKKK"]),
      pal: { K: '#0a0610', R: '#3a1450', r: '#200a30', Y: '#ffd34a', y: '#ff4a5a', H: '#140c1c', S: '#d8d0e8', s: '#a898c0', E: '#ff2e4a', k: '#3a1020', h: '#1a1424', V: '#f4ecd0', G: '#ff4a5a' } },
  };
  // 보는 방향 (faceDir)
  const FACE = {
    oneeye: { side: [[9, 9, 4, 13, 'E', 'W', 2]], up: [[7, 14, 3, 14, 'S'], [6, 6, 2, 15, 'A']] },
    lavagolem: { side: [[5, 6, 2, 17, 'E', 'R', 1]], up: [[4, 9, 2, 17, 'R']] },
    gobking: { side: [[12, 13, 8, 25, 'E', 'W', 1]], up: [[9, 16, 6, 27, 'H'], [17, 18, 7, 26, 'S']] },
    foxqueen: { side: [[11, 11, 4, 19, 'k', 'E', 1]], up: [[7, 16, 2, 21, 'P']] },
    deathking: { side: [[10, 10, 9, 22, 'E', 'K', 1]], up: [[8, 16, 8, 23, 'H']] },
    serpent: null,
  };
  // 옆모습 (오른쪽을 봄 · 왼쪽은 그릴 때 뒤집음)
  const SIDE = {
    oneeye: [".......KK.........", "......KYYK........", ".....KYYYYK.......", "..KKKKYYYYKKK.....", ".KAAAAKKKKAAAK....", "KAAAAAAAAAAAAAK...", "KSSSSSSSSSSSSSK...", "KSSSSSSSKKKKKSSK..", "KSSSSSSKWWWWWKSK..", "KSSSSSSKWWWEEKSK..", "KSSSSSSKWWWWWKSK..", "KSSSSSSSKKKKKSSK..", ".KSSSSSSSSSSSSSSK.", ".KSSSSSSSskkkkkK..", "..KSSSSSSkwkwkK...", "..KKSSSSSSSSSKK...", "..KTTKTTTTTTKTTK..", ".KTkTTkTTTkTTKSSK.", ".KTTTTTTTTTTTKSSK.", "..KSSK...KSSK.KK..", "..KKKK...KKKK....."],
    lavagolem: ["....KK..KKKK........", "...KRRKKRRRRK.......", "..KRRRRRRRRRRK......", ".KRrRRRRRRRRRRK.....", ".KRRRRRRRRRRRRRK....", "KRRRRRRRRRRREERK....", "KRRrRRRRRRRREERK....", "KRRRRRRRRRRRRRRRK...", "KRRRRRRRRRKoooooK...", "KRRRRRRRRRRKooooK...", ".KRRRRRRRRRRKKKK....", "KRRLRRRRRRRRRRRK....", "KRLRRRLRRRRRLKRRK...", "KRRRLRRRLRRRKRRRRK..", "KRRRRRRRRRRRKRRRRK..", ".KRRRRK.KRRRRKKKK...", ".KRRRRK.KRRRRK......", ".KKKKKK.KKKKKK......"],
    gobking: ["....................K.........", "...................KYK........", "..........K.......KYYK........", ".........KYK.....KYYK.........", ".........KYYK...KYyYK.........", "..........KYYKKKKYYK..........", ".......KKKKKHHHHKKK...........", ".....KKHHHHHHHHHHHHKK.........", "....KHHHHHHHGGGGGGGGGK........", "...KHHHHHHGgGGRGGGGGGK........", "...KHHHHHHKSSSSSSSSSSSK.......", "..KHHHHHHKSSSSSSKKKSSSSK......", "..KHHHHHKSSSSSSKWWEKSSSK......", "..KHHHHHKSSSSSSKWEEKSSSSK.....", "..KHHHHKSSSSSSSSKKKSSSSsK.....", "...KHHHKSSSSSSSSSSSSSsssK.....", "...KHHKSSSSSSSSKkkkkkkkkK.....", "....KKKSSSSSSSKTkkkkkkkK......", ".....KSSSSSSSKTTwkwkwkK.......", "......KKSSSSSSKKKKKKKK........", ".....KKSSSSSSSSSSSSK..........", "....KSSSSSSSSSSSSSSSKK........", "...KSSSSsSSSSSSSSKSSSSK.......", "...KSSSSSsSSSSSSKSSSSSSK......", "...KSSSSSSSSSSSKSSSSSSSK......", "...KSSSSSSSSSSSSKSSSSSK.......", "...KAAAAAAAAAGGAKKSSSK........", "...KAAAAAAAAAGKA.KSSK.........", "...KTTkTTTkTTTkK..KK..........", "...KTkTTTkTTTkTK..............", "...KKTTTkTTTkTTK..............", "....KSSSK..KSSSK..............", "....KSSSK..KSSSK..............", "...KKKKKK.KKKKKK.............."],
    foxqueen: [".............K..........", "............KK..K.......", "............KCK.KK......", "............KCPKKCK.....", "...........KPCPPKCK.....", "..........KPPPPPPPK.....", ".........KPPPPPPPPPK....", ".........KPPPRRPPPPPK...", "........KPPPPPRKEPPPPK..", "........KPPPPPPKEkPPPPKK", "........KPPVPPPPPPPPPVVK", "........KPVVVPPPPPVVVVKK", ".........KVVVVVVVVVVKK..", "..........KVVVVVVKKK....", ".........KVVVVVVK.......", "........KVVVVVVVK.......", ".......KPVVVRRRRK.......", "......KPPPVRRRRGK.......", ".....KPPPPPPPPPGK.......", "....KPPPPPPPPPPPK.......", "....KPPPPPPPPPPVK.......", "...KPPPPPCPPPPPVK.......", "...KPPPPCCPPPPPVK.......", "...KPPPPPPPPPPVVK.......", "...KPPPPPPPPKPVVK.......", "...KPPPPPPPKPPVVK.......", "...KPPPPPPKPPPVVK.......", "...KPPPPPKKVVVVVK.......", "....KKKKK.KKKKKKK......."],
    deathking: ["....KKKKKKKKKKKKKKKKKKKKKK......", "...KYYYYYYYYYYYYYYYYYYYYYYK.....", "....KKKKKKKKKKKKKKKKKKKKKK......", "....KR.....KHHHHHHHK....KR......", "....Ky.....KHHHHHHHK....Ky......", "....KR....KHYYYYYYYYK...KR......", "....Ky....KHYRYYYYYYK...Ky......", "....KR....KHHSSSSSSSSK..KR......", "..........KHHSSSSSSSSK..........", "..........KHHSSSKKKSSK..........", "..........KHHSSSKEESSSK.........", "..........KHHSSSSKKSSSK.........", "..........KHHSSSSSSSSSSK........", "...........KHSSSShhhSSK.........", "...........KHSSShhhhkkK.........", "...........KHSShhhhhhhK.........", "............KKShhhhhhhK.........", ".........KKKKKKhhhhhhhK.........", ".......KKYYYYYKKhhhhhK..........", "......KRRRRRYYYYKhhhK...........", ".....KRRRRRRRRRYYKKK............", "....KRRrRRRRRRRRRYYK............", "....KRRrRRRRRRRRRKKVK...........", "...KRRRrRRRRRRRRKSSVK...........", "...KRRRrRRRRRRRRKSSVK...........", "...KRRRrRRRRRRRRRKKVK...........", "...KRRRrRRRRRRRRRRKVK...........", "...KRRRrRRRRRRRRRRRKK...........", "..KRRRRrRRRRRRRRRRRK............", "..KRRRRrRRRRRRRRRRRRK...........", "..KRRRRrRRRRRRRRRRRRK...........", "..KRRRRRRRRRRRRRRRRRRK..........", "..KYYYYYYYYYYYYYYYYYYK..........", "...KKKKKKKKKKKKKKKKKK..........."],
  };
  const SIDE_EXTRA = { gobking: [16, 2] };   // 방망이 위치 (옆모습)
  const cache = {};
  // 구미호 꼬리 (부채꼴, 끝이 분홍)
  function tailsOn(x, n, cx, by) {
    const P = Math.PI, L = 21;
    for (let q = 0; q < n; q++) {
      const a = -P + 0.15 + (P - 0.3) * q / (n - 1), pts = [];
      for (let k = 0; k < L; k++) pts.push([cx + Math.cos(a) * k * 1.05, by + Math.sin(a) * k * 0.95, k]);
      pts.forEach(([px, py, k]) => { x.fillStyle = '#2a0a20'; const s = k < 3 ? 4 : 5; x.fillRect(Math.round(px - s / 2), Math.round(py - s / 2), s, s); });
      pts.forEach(([px, py, k]) => { x.fillStyle = k >= L - 3 ? '#ff6ad0' : '#f4e4f0'; const s = k < 3 ? 2 : 3; x.fillRect(Math.round(px - s / 2), Math.round(py - s / 2), s, s); });
    }
  }
  function art(id, i, dir) {
    const k = id + (i % 2) + (dir || 'down'); if (cache[k]) return cache[k];
    const D = A[id], pal = Object.assign({ K: '#120a0e' }, D.pal, D.xtraPal || {});
    const side = dir === 'side' && SIDE[id];
    let rows = side ? SIDE[id].slice() : faceDir(D.rows.slice(), FACE[id], dir);
    const w = side ? Math.max(rows[0].length, D.extra ? 24 : 0) : D.w || rows[0].length, h = D.h || rows.length;
    let c;
    if (D.tails) {   // 구미호: 꼬리 + 몸
      c = document.createElement('canvas'); c.width = 54; c.height = rows.length + 12; const x = c.getContext('2d');
      tailsOn(x, D.tails, side ? 19 : 27, rows.length + 4 + (i % 2));
      x.drawImage(bake(rows, pal), Math.round(27 - rows[0].length / 2), 12);
    } else c = compose(w, h, [[rows, 0, 0]].concat((D.extra || []).map(e => side && SIDE_EXTRA[id] ? [e[2], SIDE_EXTRA[id][0], SIDE_EXTRA[id][1]] : [e[2], e[0], e[1]])), pal);
    if (typeof shadeSprite === 'function' && D.boss) shadeSprite(c);   // 보스: 명암
    return (cache[k] = c);
  }
  return { art, ids: Object.keys(A) };
})();
