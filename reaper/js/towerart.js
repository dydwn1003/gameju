// ===== 원귀 탑 적 그림 (전용 도트) =====
// 일반: 외눈 도깨비(저승 입구) · 수귀 이무기(삼도천) · 용암 불가사리(불지옥)
// 보스: 도깨비 대장(10층) · 천년 구미호(20층) · 저승왕(30층)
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
    gobking: { rows: mirror(['..K........', '.KYK.......', '.KYYK......', '..KYYK.....', '...KYYKKKKK', '...KKAAAAAA', '..KAAGGGGGG', '..KAGgGgGgG', '.KSSSSSSSSS', '.KSKKKSSSSS', '.KSSEESSSSS', '.KSSEESSSSS', '.KSSSSSSsss', '.KSKkkkkkkk', '.KSKwkwkwkw', '..KSKAAAAAA', '...KAAAAAAA', '.KKTTKAAAAA', 'KTTkTTKAAAA', 'KTkTTkTKKKK', 'KSSKTTkTTkT', 'KSSKTkTTkTT', '.KK.KSSK.KS', '....KKKK.KK']),
      pal: { K: '#120a0e', S: '#e0402a', s: '#9a2414', A: '#2a1a14', Y: '#ffd34a', G: '#ffd34a', g: '#ff3a4a', E: '#fff070', k: '#2a0606', w: '#ffffff', T: '#e8a030' },
      extra: [[18, 6, ['..KK..', '.KMMK.', 'KMYMMK', 'KMMYMK', 'KMYMMK', '.KMMK.', '..KnK.', '..KnK.', '..KnK.', '..KnK.', '..KKK.']]], w: 25, h: 24, xtraPal: { M: '#6a6a78', n: '#7a4a2a' } },
    foxqueen: { rows: mirror(['.K......', '.KK.....', '.KPK....', '.KCPK...', '.KCPPKKK', '.KPPPPPP', 'KPPVVPPP', 'KPVKEVPP', 'KPVVVVPP', '.KPVVVVV', '..KPVVVK', '..KPPVVV', '.KPPPPPV', 'KPPPPPPP', 'KPPPCCPP', 'KPPCCCCP', '.KPPKKPP', '.KKK..KK']),
      pal: { K: '#2a0a20', P: '#f4e4f0', V: '#ffffff', C: '#ff6ad0', E: '#ff2e8a' }, tails: 9 },
    deathking: { rows: mirror(['..KKKKKKKKK', '.KYYYYYYYYY', '..KKKKKKKKK', '..Yy.KHHHHH', '..y..KHHHHH', '..Y.KSSSSSS', '....KSSSSSS', '....KSEESSS', '....KSSSSSS', '....KSSsSSS', '.....KSkkkk', '.....KKSSSS', '..KKKRRRRRR', '.KRRRRYRRRR', 'KRRRRRYRRRR', 'KRRRRRYGGGG', 'KRRRRRYRRRR', 'KRRrRRYRRRR', 'KRRrRRYRRRR', 'KRRrRRRRRRR', 'KRRrRRRRRRR', '.KRRRRRRRRR', '.KKKKKKKKKK']),
      pal: { K: '#0a0610', R: '#2a1040', r: '#140820', Y: '#ffd34a', y: '#ff4a5a', H: '#08060c', S: '#d8d0e8', s: '#a898c0', E: '#ff2e4a', k: '#3a1020', G: '#ffd34a' } },
  };
  const cache = {};
  // 구미호 꼬리 (부채꼴, 끝이 분홍)
  function tailsOn(x, n, cx, by) {
    const P = Math.PI, L = 11;
    for (let q = 0; q < n; q++) {
      const a = -P + 0.15 + (P - 0.3) * q / (n - 1), pts = [];
      for (let k = 0; k < L; k++) pts.push([cx + Math.cos(a) * k * 1.05, by + Math.sin(a) * k * 0.95, k]);
      pts.forEach(([px, py, k]) => { x.fillStyle = '#2a0a20'; const s = k < 3 ? 4 : 5; x.fillRect(Math.round(px - s / 2), Math.round(py - s / 2), s, s); });
      pts.forEach(([px, py, k]) => { x.fillStyle = k >= L - 3 ? '#ff6ad0' : '#f4e4f0'; const s = k < 3 ? 2 : 3; x.fillRect(Math.round(px - s / 2), Math.round(py - s / 2), s, s); });
    }
  }
  function art(id, i) {
    const k = id + (i % 2); if (cache[k]) return cache[k];
    const D = A[id], pal = Object.assign({ K: '#120a0e' }, D.pal, D.xtraPal || {});
    let rows = D.rows.slice();
    const w = D.w || rows[0].length, h = D.h || rows.length;
    let c;
    if (D.tails) {   // 구미호: 꼬리 + 몸
      c = document.createElement('canvas'); c.width = 34; c.height = rows.length + 10; const x = c.getContext('2d');
      tailsOn(x, D.tails, 17, rows.length - 4 + (i % 2));
      x.drawImage(bake(rows, pal), Math.round(17 - rows[0].length / 2), 10);
    } else c = compose(w, h, [[rows, 0, 0]].concat((D.extra || []).map(e => [e[2], e[0], e[1]])), pal);
    return (cache[k] = c);
  }
  return { art, ids: Object.keys(A) };
})();
