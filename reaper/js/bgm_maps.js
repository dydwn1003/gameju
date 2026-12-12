// ===== 맵 대개편: 지역마다 다른 배경음 (BAL.mapsOn 일 때만 · WebAudio 합성 · 음원 파일 없음) =====
// 지역 하나 = 곡 하나. 표(SONGS)의 값으로 가락(음계 · 선율) · 빠르기 · 장단 · 주 악기 · 받는 악기 · 낮은 악기 · 배경 소리를 정한다.
// 선율은 지역 이름으로 정해진 씨앗에서 만들어서 늘 같은 곡이 나오고, 8마디가 한 바퀴 돌 때마다 조금씩 바뀐다(꾸밈 · 악기 바꿔 받기 · 쉬는 마디).
// 0환 1지역(이승 마을)과 대개편이 꺼진 상태는 audio.js 의 원래 곡 그대로.
const BgmMaps = (() => {
  // ---------- 음계 (반음 수 · 5음) ----------
  const SC = {
    pyeong: [0, 2, 5, 7, 9],    // 평조 · 맑고 담백
    gye: [0, 3, 5, 7, 10],      // 계면조 · 슬프고 애틋
    maj: [0, 2, 4, 7, 9],       // 밝은 5음계
    kumoi: [0, 2, 3, 7, 9],     // 아련함
    hira: [0, 2, 3, 7, 8],      // 기묘함
    yo: [0, 2, 5, 7, 10],       // 탁 트임
    in: [0, 1, 5, 7, 8],        // 어둡고 무거움
    dark: [0, 1, 3, 7, 8],      // 음산함
    lyd: [0, 4, 6, 7, 11],      // 몽환 · 반짝임
    mix: [0, 2, 4, 7, 10],      // 씩씩함
  };
  // ---------- 장단 (한 글자 = 한 칸) J 덩 · K 쿵 · T 따 · D 큰북 · b 박 · m 목탁 · A 모루 · M 쇠바퀴 · G 징(4마디마다) ----------
  const JD = {
    semachi: 'J..K.TT..', gutgeori: 'J.TK.TJ.TKT.', jungmori: 'J..K..T..K..', jajin: 'J.KT.KJ.KTK.', hwimori: 'J.T.K.T.',
    jinyang: 'J.....K.....', eotmori: 'J..T.K..T.', dodeuri: 'J.TK.T', taryeong: 'J..TK.J..TK.', gong: 'm...m...m.m.',
    court: 'D...b...D.bG', march: 'D.T.D.TT', heart: 'K..K........', fog: '...........G', none: '........', machine: 'D.M.K.M.',
    forge: 'A..A.AK.', waves: 'K.....T.....', temple: 'm.....m...G.', ritual: 'D..b..D..b.G',
  };
  // ---------- 지역별 곡 ----------
  // [음계, 으뜸음(MIDI), 한 칸 길이(초), 주 악기, 받는 악기, 낮은 악기, 장단, 배경 소리, 음 밀도, 울림, 옵션, 분위기]
  // 옵션: drone 깔리는 생황 · echo 받는 악기가 메아리처럼 따라 함 · hi 주 악기를 4도 위 · lo 4도 아래
  const S = (s, r, sp, lead, l2, bass, jd, amb, dens, rev, opt, mood) => ({ s, r, sp, lead, l2, bass, jd, amb, dens, rev, opt: opt || '', mood });
  const SONGS = {
    // 0환 저승 입문 길 — 마을 곡처럼 가야금 · 대금 중심의 국악풍, 지역 성격대로
    market: S('maj', 62, 0.17, 'yanggeum', 'gayageum', 'geomungo', 'jajin', ['murmur'], 0.7, 0.12, '', '신명 나는 도깨비 장터'),
    pass: S('pyeong', 57, 0.30, 'daegeum', 'gayageum', 'geomungo', 'semachi', ['wind'], 0.45, 0.22, '', '바람 부는 고갯마루'),
    bamboo: S('kumoi', 60, 0.34, 'danso', 'gayageum', 'none', 'none', ['wind_soft', 'water', 'drip'], 0.38, 0.3, 'hi', '고요한 대숲 연못'),
    river: S('gye', 55, 0.38, 'haegeum', 'gayageum', 'ajaeng', 'jinyang', ['water'], 0.42, 0.28, '', '쓸쓸한 나루 뱃노래'),
    field: S('yo', 58, 0.32, 'piri', 'daegeum', 'geomungo', 'eotmori', ['wind', 'insects'], 0.5, 0.2, '', '억새가 일렁이는 들판'),
    gate: S('hira', 53, 0.26, 'haegeum', 'pyeongyeong', 'geomungo', 'taryeong', ['wind'], 0.5, 0.2, '', '긴장감 도는 성벽길'),
    hell: S('in', 48, 0.24, 'piri', 'geomungo', 'ajaeng', 'hwimori', ['fire'], 0.55, 0.18, '', '부글부글 끓는 가마골'),
    palace: S('pyeong', 55, 0.40, 'pyeonjong', 'daegeum', 'ajaeng', 'court', [], 0.42, 0.4, 'drone', '장엄한 명부 대궐'),
    // 1환 삼도천 — 해금 · 물소리
    w1delta: S('pyeong', 57, 0.30, 'haegeum', 'gayageum', 'geomungo', 'semachi', ['water', 'wind_soft'], 0.45, 0.25, '', '잔잔한 갈대 강바람'),
    w1stones: S('maj', 60, 0.25, 'haegeum', 'yanggeum', 'geomungo', 'dodeuri', ['stream'], 0.55, 0.2, '', '노을 진 징검다리 건너기'),
    w1pier: S('gye', 52, 0.42, 'haegeum', 'daegeum', 'ajaeng', 'fog', ['water', 'fog'], 0.38, 0.4, 'drone', '안개 낀 선착장'),
    w1lantern: S('maj', 64, 0.22, 'gayageum', 'haegeum', 'geomungo', 'gutgeori', ['water', 'chimes'], 0.6, 0.22, '', '연등 축제 물 위 마을'),
    w1falls: S('kumoi', 59, 0.34, 'haegeum', 'danso', 'geomungo', 'jungmori', ['falls'], 0.45, 0.3, '', '달빛 아래 폭포'),
    w1ice: S('lyd', 64, 0.36, 'haegeum', 'yanggeum', 'none', 'none', ['stream', 'ice'], 0.4, 0.38, 'hi', '차갑게 반짝이는 여울'),
    w1mire: S('dark', 50, 0.40, 'haegeum', 'geomungo', 'ajaeng', 'heart', ['bubbles', 'insects_low'], 0.42, 0.3, 'lo', '음산한 핏빛 늪'),
    w1mirror: S('yo', 62, 0.44, 'danso', 'danso', 'none', 'none', ['water', 'chimes'], 0.36, 0.45, 'echo', '거울처럼 고요한 호수'),
    w1shore: S('maj', 57, 0.28, 'haegeum', 'gayageum', 'geomungo', 'dodeuri', ['water', 'birds'], 0.5, 0.3, '', '따스한 피안의 다리'),
    // 2환 황천 숲 — 대금 · 풀벌레
    w2lily: S('gye', 57, 0.32, 'daegeum', 'gayageum', 'geomungo', 'semachi', ['insects', 'wind_soft'], 0.45, 0.25, '', '붉은 저승꽃 숲길'),
    w2shroom: S('hira', 60, 0.24, 'yanggeum', 'daegeum', 'geomungo', 'dodeuri', ['frogs', 'bubbles'], 0.55, 0.2, '', '통통 튀는 버섯 늪'),
    w2web: S('dark', 54, 0.36, 'daegeum', 'pyeongyeong', 'geomungo', 'eotmori', ['insects', 'creak'], 0.42, 0.3, 'lo', '으스스한 거미줄 숲'),
    w2cave: S('lyd', 62, 0.40, 'danso', 'yanggeum', 'none', 'none', ['cave', 'drip'], 0.36, 0.5, 'hi', '반딧불 반짝이는 동굴'),
    w2fox: S('in', 59, 0.28, 'piri', 'gayageum', 'geomungo', 'gutgeori', ['insects', 'chimes'], 0.5, 0.25, '', '홀리는 듯한 여우 사당'),
    w2temple: S('pyeong', 52, 0.46, 'daegeum', 'pyeonjong', 'ajaeng', 'temple', ['wind_soft', 'birds'], 0.36, 0.4, 'drone', '고즈넉한 이끼 절터'),
    w2roots: S('gye', 50, 0.38, 'daegeum', 'geomungo', 'ajaeng', 'jungmori', ['drip', 'stream'], 0.42, 0.35, 'lo', '깊은 뿌리 땅속 계곡'),
    w2ginkgo: S('maj', 62, 0.26, 'daegeum', 'gayageum', 'geomungo', 'jajin', ['birds', 'wind_soft'], 0.55, 0.2, '', '황금빛 가을 은행숲'),
    w2sanct: S('kumoi', 57, 0.42, 'daegeum', 'pyeonjong', 'none', 'jinyang', ['insects', 'chimes'], 0.38, 0.42, 'drone', '신성한 고목 정령 성역'),
    // 3환 염라전 — 편종 · 북 · 장중함
    w3plaza: S('pyeong', 55, 0.30, 'pyeonjong', 'piri', 'geomungo', 'taryeong', ['murmur'], 0.48, 0.3, '', '분주한 명부 접수 광장'),
    w3archive: S('kumoi', 57, 0.44, 'pyeongyeong', 'daegeum', 'none', 'none', ['cave', 'pages'], 0.36, 0.42, '', '조용한 천만 권 서고'),
    w3plaque: S('gye', 53, 0.36, 'pyeonjong', 'haegeum', 'geomungo', 'jungmori', ['wind_soft'], 0.42, 0.38, '', '길고 쓸쓸한 명패 회랑'),
    w3prison: S('dark', 48, 0.40, 'haegeum', 'pyeongyeong', 'ajaeng', 'heart', ['drip', 'chains'], 0.4, 0.35, 'lo', '무거운 저승 옥사'),
    w3court: S('in', 50, 0.34, 'pyeonjong', 'piri', 'ajaeng', 'court', [], 0.42, 0.45, 'drone', '엄숙한 명부 재판정'),
    w3market: S('maj', 60, 0.20, 'yanggeum', 'piri', 'geomungo', 'gutgeori', ['murmur', 'chimes'], 0.65, 0.18, '', '흥겨운 등롱 야시장'),
    w3drill: S('mix', 55, 0.22, 'piri', 'pyeonjong', 'geomungo', 'march', [], 0.55, 0.25, '', '씩씩한 저승사자 연무장'),
    w3scale: S('yo', 57, 0.38, 'pyeongyeong', 'daegeum', 'geomungo', 'semachi', ['wind_soft'], 0.42, 0.35, '', '균형 잡힌 저울 광장'),
    w3throne: S('pyeong', 50, 0.46, 'pyeonjong', 'daegeum', 'ajaeng', 'ritual', [], 0.38, 0.5, 'drone', '장중한 용상 대전'),
    // 4환 나락 — 징 · 불길 · 낮고 무겁게
    w4blade: S('in', 45, 0.26, 'piri', 'pyeongyeong', 'ajaeng', 'hwimori', ['wind', 'metal'], 0.5, 0.25, '', '날 선 칼숲'),
    w4frost: S('dark', 52, 0.48, 'danso', 'pyeongyeong', 'none', 'fog', ['ice', 'wind'], 0.34, 0.45, 'hi', '얼어붙은 한빙 동굴'),
    w4serpent: S('hira', 47, 0.30, 'piri', 'geomungo', 'ajaeng', 'eotmori', ['hiss', 'bubbles'], 0.48, 0.3, '', '꿈틀대는 독사 구렁'),
    w4saw: S('in', 43, 0.20, 'piri', 'geomungo', 'geomungo', 'machine', ['metal', 'fire_soft'], 0.5, 0.2, '', '맞물려 도는 톱니 골짜기'),
    w4echo: S('gye', 50, 0.40, 'daegeum', 'daegeum', 'ajaeng', 'jinyang', ['wind'], 0.38, 0.55, 'echo', '메아리 울리는 협곡'),
    w4forge: S('dark', 45, 0.27, 'haegeum', 'geomungo', 'ajaeng', 'forge', ['fire', 'metal'], 0.45, 0.25, 'lo', '쇠망치 울리는 대장간'),
    w4dark: S('in', 41, 0.52, 'danso', 'pyeongyeong', 'ajaeng', 'heart', ['cave', 'drip'], 0.28, 0.5, 'drone', '칠흑 같은 흑암 동굴'),
    w4feast: S('dark', 52, 0.23, 'haegeum', 'yanggeum', 'geomungo', 'jajin', ['murmur', 'fire_soft'], 0.55, 0.2, '', '기괴한 아귀 잔치'),
    w4lotus: S('kumoi', 52, 0.44, 'pyeongyeong', 'danso', 'ajaeng', 'gong', ['fire_soft', 'chimes'], 0.38, 0.45, 'drone', '지옥 속 자비의 연화대'),
    // 5환 윤회의 바다 — 가야금 · 파도 · 맑게
    w5beach: S('maj', 60, 0.30, 'gayageum', 'daegeum', 'geomungo', 'semachi', ['waves', 'gulls'], 0.5, 0.25, '', '맑은 구름 모래 해변'),
    w5coral: S('lyd', 62, 0.28, 'yanggeum', 'haegeum', 'geomungo', 'gutgeori', ['waves_soft', 'bubbles'], 0.52, 0.3, '', '반짝이는 산호 용궁'),
    w5jelly: S('kumoi', 64, 0.44, 'pyeongyeong', 'danso', 'none', 'none', ['under', 'bubbles'], 0.36, 0.45, '', '둥실 떠도는 해파리 등불'),
    w5whale: S('pyeong', 48, 0.40, 'gayageum', 'haegeum', 'ajaeng', 'jungmori', ['waves'], 0.42, 0.4, 'lo', '웅장한 고래 등 섬'),
    w5star: S('lyd', 67, 0.26, 'yanggeum', 'pyeonjong', 'geomungo', 'dodeuri', ['waves_soft', 'ice'], 0.5, 0.35, '', '반짝이는 별모래 밤바다'),
    w5rainbow: S('maj', 62, 0.24, 'gayageum', 'danso', 'geomungo', 'gutgeori', ['water', 'birds'], 0.55, 0.25, '', '화사한 무지개 호수'),
    w5peach: S('mix', 60, 0.30, 'yanggeum', 'saenghwang', 'geomungo', 'taryeong', ['birds', 'wind_soft'], 0.5, 0.25, '', '풍요로운 천도 정원'),
    w5galaxy: S('lyd', 59, 0.46, 'danso', 'pyeonjong', 'none', 'none', ['chimes', 'waves_soft'], 0.34, 0.5, 'drone', '꿈결 같은 은하수 다리'),
    w5gate: S('yo', 55, 0.36, 'gayageum', 'pyeonjong', 'ajaeng', 'ritual', ['waves'], 0.42, 0.45, 'drone', '다시 태어나는 윤회의 문'),
  };
  // 곡마다 소리 크기 맞춤 (마을 곡과 체감 크기를 맞춘 값 · tools/maps/bgm_rec.js 로 잼)
  const TRIM = {bamboo:0.57,field:0.86,gate:2.09,hell:1.33,market:0.98,palace:1.55,pass:0.8,river:2.11,w1delta:1.86,w1falls:1.45,w1ice:1.5,w1lantern:1.62,w1mire:3.0,w1mirror:0.48,w1pier:2.48,w1shore:2.11,w1stones:1.76,w2cave:0.58,w2fox:1.36,w2ginkgo:1.17,w2lily:1.12,w2roots:2.32,w2sanct:1.2,w2shroom:1.15,w2temple:1.45,w2web:1.16,w3archive:1.33,w3court:1.93,w3drill:1.46,w3market:1.26,w3plaque:1.4,w3plaza:1.51,w3prison:3.0,w3scale:1.12,w3throne:2.29,w4blade:1.91,w4dark:1.8,w4echo:1.64,w4feast:2.32,w4forge:2.63,w4frost:1.1,w4lotus:1.41,w4saw:1.93,w4serpent:1.74,w5beach:1.97,w5coral:1.2,w5galaxy:0.6,w5gate:1.91,w5jelly:1.07,w5peach:1.43,w5rainbow:1.57,w5star:1.05,w5whale:3.0};
  // 악기마다 기본 옥타브 (주 악기 기준 · 반음)
  const OCT = { gayageum: 0, yanggeum: 12, geomungo: -12, haegeum: 0, daegeum: 0, danso: 12, piri: 0, pyeonjong: 0, pyeongyeong: 12, saenghwang: -12, ajaeng: -12 };

  // ---------- 씨앗 난수 ----------
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  // ---------- 컨텍스트마다 하나: 잡음 버퍼 · 울림(리버브) ----------
  const shared = new WeakMap();
  function sh(a) {
    let o = shared.get(a); if (o) return o;
    const nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const len = Math.floor(a.sampleRate * 2.2), ir = a.createBuffer(2, len, a.sampleRate);
    for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    o = { nb, ir }; shared.set(a, o); return o;
  }

  // ---------- 악기 (a 컨텍스트 · out 보낼 곳 · t 시각 · f 주파수 · dur 길이 · v 크기) ----------
  function env(a, g, t, v, at, dur, rel) { g.gain.value = 0; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + at); if (rel != null) { g.gain.setValueAtTime(v, t + Math.max(at, dur)); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(at, dur) + rel); } else g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(at + 0.05, dur)); }
  function osc(a, type, f, t, end, dest) { const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(end + 0.05); return o; }
  function vib(a, o, t, end, rate, depth, delay) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = rate; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(depth, t + (delay || 0.2)); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(end + 0.05); }
  const INS = {
    gayageum(a, out, t, f, dur, v) { const d = Math.max(0.6, dur * 1.4), g = a.createGain(); env(a, g, t, v, 0.006, d); g.connect(out); const o = osc(a, 'triangle', f * 1.012, t, t + d, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.06); const g2 = a.createGain(); g2.gain.value = 0.22; g2.connect(g); osc(a, 'sine', f * 2, t, t + d * 0.6, g2); },
    yanggeum(a, out, t, f, dur, v) { const d = Math.min(0.9, Math.max(0.35, dur)), g = a.createGain(); env(a, g, t, v * 0.8, 0.004, d); g.connect(out); osc(a, 'triangle', f, t, t + d, g); osc(a, 'triangle', f * 1.004, t, t + d, g); },
    geomungo(a, out, t, f, dur, v) { const d = Math.max(1.0, dur * 1.3), g = a.createGain(), lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; env(a, g, t, v, 0.008, d); lp.connect(g); g.connect(out); const o = osc(a, 'triangle', f * 1.05, t, t + d, lp); o.frequency.exponentialRampToValueAtTime(f, t + 0.04); osc(a, 'sine', f, t, t + d, lp); },
    haegeum(a, out, t, f, dur, v) { const d = Math.max(0.25, dur), g = a.createGain(), lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(2200, f * 4); lp.Q.value = 0.6; env(a, g, t, v * 0.5, 0.1, d, 0.2); lp.connect(g); g.connect(out); const o = osc(a, 'sawtooth', f * 0.97, t, t + d + 0.25, lp); o.frequency.exponentialRampToValueAtTime(f, t + 0.09); vib(a, o, t, t + d + 0.25, 5.5, f * 0.009, 0.25); },
    daegeum(a, out, t, f, dur, v) { const d = Math.max(0.35, dur), g = a.createGain(); env(a, g, t, v, 0.14, d, 0.25); g.connect(out); const o = osc(a, 'sine', f, t, t + d + 0.3, g); vib(a, o, t, t + d + 0.3, 5, f * 0.01, 0.3); const g2 = a.createGain(); g2.gain.value = 0.28; g2.connect(g); osc(a, 'triangle', f, t, t + d + 0.3, g2); breath(a, out, t, f * 2, v * 0.35); },
    danso(a, out, t, f, dur, v) { const d = Math.max(0.3, dur), g = a.createGain(); env(a, g, t, v * 0.9, 0.08, d, 0.3); g.connect(out); const o = osc(a, 'sine', f, t, t + d + 0.35, g); vib(a, o, t, t + d + 0.35, 4.5, f * 0.006, 0.3); breath(a, out, t, f * 3, v * 0.2); },
    piri(a, out, t, f, dur, v) { const d = Math.max(0.25, dur), g = a.createGain(), bp = a.createBiquadFilter(), lp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(2400, f * 2.2); bp.Q.value = 1.1; lp.type = 'lowpass'; lp.frequency.value = 2600; env(a, g, t, v * 0.9, 0.05, d, 0.15); bp.connect(lp); lp.connect(g); g.connect(out); const o = osc(a, 'square', f, t, t + d + 0.2, bp); vib(a, o, t, t + d + 0.2, 6, f * 0.012, 0.18); },
    pyeonjong(a, out, t, f, dur, v) { [[1, 1, 2.6], [2.76, 0.32, 1.2], [5.4, 0.1, 0.6]].forEach(([m, k, dd]) => { if (f * m > 4200) return; const g = a.createGain(); env(a, g, t, v * k, 0.004, dd); g.connect(out); osc(a, 'sine', f * m, t, t + dd, g); }); },
    pyeongyeong(a, out, t, f, dur, v) { [[1, 1, 1.3], [2.32, 0.38, 0.7], [4.25, 0.12, 0.3]].forEach(([m, k, dd]) => { if (f * m > 4200) return; const g = a.createGain(); env(a, g, t, v * k, 0.003, dd); g.connect(out); osc(a, 'sine', f * m, t, t + dd, g); }); },
    saenghwang(a, out, t, f, dur, v) { const d = Math.max(0.8, dur), g = a.createGain(); env(a, g, t, v * 0.6, 0.5, d, 0.7); g.connect(out); [1, 1.5, 2].forEach((m, i) => osc(a, i ? 'sine' : 'triangle', f * m, t, t + d + 0.75, g)); },
    ajaeng(a, out, t, f, dur, v) { const d = Math.max(0.6, dur), g = a.createGain(), lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650; env(a, g, t, v * 0.6, 0.25, d, 0.4); lp.connect(g); g.connect(out); const o = osc(a, 'sawtooth', f, t, t + d + 0.45, lp); vib(a, o, t, t + d + 0.45, 4, f * 0.006, 0.4); },
  };
  function noiseHit(a, out, t, dur, v, type, fq, q) { const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = sh(a).nb; fl.type = type; fl.frequency.value = fq; if (q) fl.Q.value = q; g.gain.value = 0; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02); }
  function breath(a, out, t, fq, v) { noiseHit(a, out, t, 0.12, v * 0.5, 'bandpass', Math.min(3000, fq), 1); }
  function thump(a, out, t, f0, f1, dur, v) { const g = a.createGain(); g.gain.value = 0; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(out); const o = osc(a, 'sine', f0, t, t + dur, g); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6); }
  // ---------- 장단 소리 ----------
  const PERC = {
    J: (a, o, t) => { thump(a, o, t, 120, 55, 0.5, 0.075); noiseHit(a, o, t, 0.05, 0.012, 'highpass', 1800); },
    K: (a, o, t) => thump(a, o, t, 85, 45, 0.45, 0.06),
    T: (a, o, t) => noiseHit(a, o, t, 0.05, 0.016, 'highpass', 2600),
    D: (a, o, t) => thump(a, o, t, 95, 38, 0.65, 0.11),
    b: (a, o, t) => noiseHit(a, o, t, 0.06, 0.02, 'bandpass', 1700, 2),
    m: (a, o, t) => { const g = a.createGain(); env(a, g, t, 0.05, 0.002, 0.14); g.connect(o); const x = osc(a, 'triangle', 820, t, t + 0.14, g); x.frequency.exponentialRampToValueAtTime(640, t + 0.1); },
    A: (a, o, t) => { [[1150, 1, 0.45], [1790, 0.5, 0.3], [2650, 0.25, 0.18]].forEach(([f, k, d]) => { const g = a.createGain(); env(a, g, t, 0.022 * k, 0.002, d); g.connect(o); osc(a, 'sine', f, t, t + d, g); }); },
    M: (a, o, t) => noiseHit(a, o, t, 0.09, 0.02, 'bandpass', 420, 1.5),
    G: (a, o, t) => [1, 1.47, 2.09, 2.76].forEach((m, i) => { const g = a.createGain(), d = 3.6 - i * 0.6; env(a, g, t, 0.04 / (i + 1), 0.03, d); g.connect(o); osc(a, 'sine', 98 * m, t, t + d, g); }),
  };
  // ---------- 배경 소리 ----------
  // 깔리는 잡음: [필터, 주파수, Q, 크기, 출렁임 빠르기(Hz), 출렁임 깊이(0~1)]
  const BED = {
    water: ['bandpass', 700, 0.6, 0.018, 0.15, 0.5], stream: ['bandpass', 2100, 0.8, 0.011, 0.4, 0.3], falls: ['highpass', 900, 0.5, 0.016, 0.05, 0.2],
    waves: ['lowpass', 700, 0.7, 0.034, 0.11, 0.9], waves_soft: ['lowpass', 520, 0.7, 0.02, 0.09, 0.8], under: ['lowpass', 260, 0.7, 0.04, 0.07, 0.4],
    wind: ['bandpass', 450, 0.9, 0.02, 0.07, 0.7], wind_soft: ['bandpass', 620, 1, 0.01, 0.05, 0.6], fog: ['lowpass', 180, 0.7, 0.03, 0.05, 0.5],
    cave: ['lowpass', 120, 1, 0.032, 0.03, 0.3], fire: ['lowpass', 220, 0.7, 0.034, 0.2, 0.5], fire_soft: ['lowpass', 200, 0.7, 0.018, 0.2, 0.5],
    murmur: ['bandpass', 520, 2.5, 0.014, 0.6, 0.6],
  };
  // 띄엄띄엄 나는 소리: [초당 횟수, 소리]
  const EV = {
    drip: [0.35, (a, o, t, r) => { const g = a.createGain(); env(a, g, t, 0.022, 0.003, 0.18); g.connect(o); const x = osc(a, 'sine', 1400 + r() * 1200, t, t + 0.18, g); x.frequency.exponentialRampToValueAtTime(700, t + 0.12); }],
    water: [0.25, (a, o, t, r) => { const g = a.createGain(); env(a, g, t, 0.012, 0.003, 0.12); g.connect(o); const x = osc(a, 'sine', 900 + r() * 700, t, t + 0.12, g); x.frequency.exponentialRampToValueAtTime(1600, t + 0.1); }],
    bubbles: [0.5, (a, o, t, r) => { const g = a.createGain(); env(a, g, t, 0.016, 0.004, 0.1); g.connect(o); const x = osc(a, 'sine', 280 + r() * 200, t, t + 0.1, g); x.frequency.exponentialRampToValueAtTime(900, t + 0.09); }],
    insects: [1.2, (a, o, t, r) => { const f = 3800 + r() * 900; for (let i = 0; i < 3; i++) { const g = a.createGain(), tt = t + i * 0.055; env(a, g, tt, 0.0045, 0.005, 0.04); g.connect(o); osc(a, 'sine', f, tt, tt + 0.04, g); } }],
    insects_low: [0.8, (a, o, t, r) => { const f = 2300 + r() * 400; for (let i = 0; i < 5; i++) { const g = a.createGain(), tt = t + i * 0.04; env(a, g, tt, 0.004, 0.004, 0.03); g.connect(o); osc(a, 'sine', f, tt, tt + 0.03, g); } }],
    frogs: [0.4, (a, o, t, r) => { const g = a.createGain(), lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; env(a, g, t, 0.018, 0.01, 0.12); lp.connect(g); g.connect(o); const x = osc(a, 'square', 120 + r() * 50, t, t + 0.12, lp); x.frequency.exponentialRampToValueAtTime(90, t + 0.12); }],
    birds: [0.3, (a, o, t, r) => { for (let i = 0; i < 2; i++) { const g = a.createGain(), tt = t + i * 0.13, f = 2000 + r() * 700; env(a, g, tt, 0.009, 0.01, 0.09); g.connect(o); const x = osc(a, 'sine', f, tt, tt + 0.09, g); x.frequency.exponentialRampToValueAtTime(f * 1.35, tt + 0.08); } }],
    gulls: [0.12, (a, o, t, r) => { const g = a.createGain(); env(a, g, t, 0.01, 0.05, 0.5); g.connect(o); const x = osc(a, 'sine', 1500 + r() * 200, t, t + 0.5, g); x.frequency.exponentialRampToValueAtTime(900, t + 0.45); vib(a, x, t, t + 0.5, 9, 40, 0.05); }],
    chimes: [0.3, (a, o, t, r) => { const f = [1568, 1760, 2093, 2349, 2637][Math.floor(r() * 5)], g = a.createGain(); env(a, g, t, 0.008, 0.003, 1.4); g.connect(o); osc(a, 'sine', f, t, t + 1.4, g); }],
    ice: [0.6, (a, o, t, r) => { const g = a.createGain(); env(a, g, t, 0.005, 0.002, 0.5); g.connect(o); osc(a, 'sine', 2600 + r() * 1400, t, t + 0.5, g); }],
    fire: [2.5, (a, o, t, r) => noiseHit(a, o, t, 0.02 + r() * 0.02, 0.014 + r() * 0.01, 'highpass', 2200)],
    fire_soft: [1.2, (a, o, t, r) => noiseHit(a, o, t, 0.02, 0.008, 'highpass', 2400)],
    metal: [0.25, (a, o, t, r) => { const f = 1700 + r() * 600; [[1, 1], [1.53, 0.5]].forEach(([m, k]) => { const g = a.createGain(); env(a, g, t, 0.007 * k, 0.002, 0.35); g.connect(o); osc(a, 'sine', f * m, t, t + 0.35, g); }); }],
    chains: [0.12, (a, o, t, r) => { for (let i = 0; i < 4; i++) noiseHit(a, o, t + i * 0.07, 0.04, 0.008, 'bandpass', 3000 + r() * 800, 3); }],
    hiss: [0.15, (a, o, t, r) => { const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = sh(a).nb; fl.type = 'highpass'; fl.frequency.value = 3800; g.gain.value = 0; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.006, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8); s.connect(fl); fl.connect(g); g.connect(o); s.start(t, r()); s.stop(t + 0.85); }],
    pages: [0.15, (a, o, t, r) => noiseHit(a, o, t, 0.08, 0.006, 'bandpass', 1500, 1.2)],
    creak: [0.1, (a, o, t, r) => { const g = a.createGain(), lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; env(a, g, t, 0.008, 0.08, 0.6); lp.connect(g); g.connect(o); const x = osc(a, 'sawtooth', 90 + r() * 30, t, t + 0.6, lp); x.frequency.linearRampToValueAtTime(130, t + 0.55); }],
  };

  // ---------- 선율 만들기 ----------
  function motif(r, n, P, lo, hi, start) {
    const m = new Array(n).fill(null), beat = n % 3 === 0 ? 3 : 2; let d = start;
    for (let i = 0; i < n; i++) {
      const strong = i % beat === 0, p = i === 0 ? 0.92 : strong ? Math.min(0.95, P.dens + 0.3) : P.dens * 0.7;
      if (r() < p) { const st = [-2, -1, -1, 0, 1, 1, 2][Math.floor(r() * 7)]; d = Math.max(lo, Math.min(hi, d + st)); m[i] = { d, len: strong && r() < 0.4 ? 2 + Math.floor(r() * 2) : 1 }; }
    }
    return m;
  }
  const vary = (r, m, k, lo, hi) => m.map(x => x && r() < k ? { d: Math.max(lo, Math.min(hi, x.d + (r() < 0.5 ? -1 : 1))), len: x.len } : x ? { ...x } : (r() < k * 0.3 ? null : null));
  function cadence(m, tonic) { const c = m.map(x => x && { ...x }); for (let i = c.length - 1; i >= 0; i--) if (c[i]) { c[i] = { d: tonic, len: Math.max(2, Math.min(4, c.length - i)) }; break; } return c; }

  // ---------- 곡 하나 시작 ----------
  // a: AudioContext · dest: 보낼 곳 · key: 지역 key · o.t0 시작 시각 · o.fade 키우는 시간
  function start(a, dest, key, o) {
    const P = SONGS[key]; if (!P) return null; o = o || {};
    const sc = SC[P.s], pat = (JD[P.jd] || JD.none), n = pat.length, base = hash(key), r0 = rnd(base);
    const lo = 3, hi = 11, tonic = 5;   // 음 번호(0 = 으뜸음에서 5음 아래) · 5 = 으뜸음
    const M = { A: motif(r0, n, P, lo, hi, tonic), B: motif(r0, n, P, lo + 1, hi, tonic + 2), C: motif(r0, n, P, lo, hi - 1, tonic + 1) };
    const prog = [0, 0, [3, 4, 2][Math.floor(r0() * 3)], 0, [4, 3, 1][Math.floor(r0() * 3)], [4, 2, 3][Math.floor(r0() * 3)], [3, 1, 4][Math.floor(r0() * 3)], 0];
    const t0 = o.t0 != null ? o.t0 : a.currentTime + 0.05, fade = o.fade != null ? o.fade : 2;
    const out = a.createGain(), vol = (TRIM[key] || 1) * (o.vol || 1);
    out.gain.value = 0; out.gain.setValueAtTime(0, t0); out.gain.linearRampToValueAtTime(vol, t0 + Math.max(0.02, fade)); out.connect(dest);   // 겹쳐 바꾸기는 직선으로 (지수로 키우면 처음 1초가 거의 안 들려 빈틈이 생김)
    const dry = a.createGain(); dry.connect(out);
    const send = a.createGain(), conv = a.createConvolver(); conv.buffer = sh(a).ir; send.gain.value = P.rev; send.connect(conv); conv.connect(out);
    const pan = v => { const g = a.createGain(); if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = v; g.connect(p); p.connect(dry); p.connect(send); } else { g.connect(dry); g.connect(send); } return g; };
    const leadOut = pan(-0.12), l2Out = pan(0.28), lowOut = pan(0), percOut = pan(0.05), ambOut = pan(-0.2);
    const persist = [out, dry, send, conv, leadOut, l2Out, lowOut, percOut, ambOut];
    // 깔리는 배경 소리
    const beds = [];
    (P.amb || []).forEach(k => { const b = BED[k]; if (!b) return; const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), l = a.createOscillator(), lg = a.createGain();
      s.buffer = sh(a).nb; s.loop = true; fl.type = b[0]; fl.frequency.value = b[1]; fl.Q.value = b[2]; g.gain.value = b[3]; l.frequency.value = b[4]; lg.gain.value = b[3] * b[5]; l.connect(lg); lg.connect(g.gain);
      s.connect(fl); fl.connect(g); g.connect(ambOut); s.start(t0, Math.random() * 1.5); l.start(t0); beds.push(s, l); persist.push(fl, g, lg); });
    const evs = (P.amb || []).filter(k => EV[k]).map(k => EV[k]);
    const note = (d, oct) => { const deg = ((d % 5) + 5) % 5, ov = Math.floor(d / 5); return mtof(P.r + sc[deg] + 12 * (ov - 1) + (oct || 0)); };
    const capF = f => { while (f > 1700) f /= 2; return f; };
    const st = { t: t0, step: 0, bar: 0, cyc: 0, plan: null, alive: true };
    const optHi = P.opt.includes('hi') ? 5 : 0, optLo = P.opt.includes('lo') ? -5 : 0, echo = P.opt.includes('echo'), drone = P.opt.includes('drone');
    function planCycle(c) {
      const r = rnd(base + c * 7919);
      const v = k => vary(r, M[k], 0.18 + (c % 3) * 0.06, lo, hi);
      const bars = [M.A, v('A'), M.B, v('A'), M.C, v('C'), v('B'), cadence(v('A'), tonic)];
      return { bars, r, swap: c % 2 === 1, rest: c > 0 && c % 3 === 0, up: c % 4 === 2 ? 12 : 0 };
    }
    const LEADV = 0.07, L2V = 0.042, LOWV = 0.04;
    function playStep(t) {
      const i = st.step % n, bar = st.bar % 8;
      if (i === 0 && bar === 0) { st.plan = planCycle(st.cyc); }
      const pl = st.plan, r = pl.r, line = pl.bars[bar], x = line[i];
      const leadIns = pl.swap && bar >= 4 && !echo ? P.l2 : P.lead, otherIns = leadIns === P.lead ? P.l2 : P.lead;
      const mute = pl.rest && bar < 2;
      // 주 선율
      if (x && !mute) { const up = bar >= 2 && bar <= 3 ? pl.up : 0; INS[leadIns](a, leadOut, t, capF(note(x.d, OCT[leadIns] + optHi + optLo + up)), x.len * P.sp, LEADV); }
      // 받는 선율: 메아리 · 쉬는 칸 채우기
      if (P.l2 && P.l2 !== 'none') {
        if (echo) { const j = i - 2, y = j >= 0 ? line[j] : null; if (y) INS[P.l2](a, l2Out, t, capF(note(y.d + 5, OCT[P.l2] + optHi + optLo)), y.len * P.sp, L2V * 0.7); }
        else if (!x && i % 2 === 1 && r() < P.dens * 0.45) { let pd = tonic; for (let k = i; k >= 0; k--) if (line[k]) { pd = line[k].d; break; } INS[otherIns](a, l2Out, t, capF(note(pd + 2, OCT[otherIns] + optLo)), P.sp * 1.5, L2V); }
      }
      // 낮은 악기
      if (P.bass !== 'none') {
        if (i === 0) INS[P.bass](a, lowOut, t, note(prog[bar], OCT[P.bass]), P.sp * n * 0.6, LOWV);
        else if (i === Math.floor(n / 2) && r() < 0.7) INS[P.bass](a, lowOut, t, note(prog[bar] + 3, OCT[P.bass]), P.sp * n * 0.35, LOWV * 0.7);
      }
      // 생황 깔기 (2마디마다)
      if (drone && i === 0 && bar % 2 === 0) INS.saenghwang(a, lowOut, t, note(prog[bar] + 5, -24), P.sp * n * 2, 0.03);
      // 장단
      const c = pat[i]; if (c && c !== '.' && PERC[c] && !(c === 'G' && bar % 4 !== 3)) PERC[c](a, percOut, t);
      // 배경 소리
      evs.forEach(([cps, fn]) => { if (r() < cps * P.sp) fn(a, ambOut, t + r() * P.sp * 0.8, r); });
      // 다음 칸
      st.step++; if (st.step % n === 0) { st.bar++; if (st.bar % 8 === 0) st.cyc++; }
    }
    const swing = i => (i % 2 ? 1.08 : 0.92);
    return {
      key,
      // horizon: 이 시각까지 미리 넣어 둠 (실시간은 지금 + 0.4초)
      tick(horizon) { if (!st.alive) return; const h = horizon != null ? horizon : a.currentTime + 0.4; while (st.t < h) { playStep(st.t); st.t += P.sp * swing(st.step); } },
      stop(sec, at) {
        if (!st.alive) return; st.alive = false; const t = at != null ? at : a.currentTime, s = Math.max(0.05, sec == null ? 1.5 : sec);
        const g0 = t >= t0 + fade ? vol : Math.max(0, vol * (t - t0) / Math.max(0.02, fade)); out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(g0, t); out.gain.linearRampToValueAtTime(0, t + s);
        beds.forEach(b => { try { b.stop(t + s + 0.05); } catch (e) {} });
        if (!(a instanceof (window.OfflineAudioContext || Object))) setTimeout(() => persist.forEach(nd => { try { nd.disconnect(); } catch (e) {} }), (s + 3) * 1000);   // 울림 꼬리(약 2초)까지 끝난 뒤 연결 끊기
      },
      alive: () => st.alive,
    };
  }
  // 시험용: 지역 곡을 OfflineAudioContext 로 sec 초 녹음 → AudioBuffer
  function render(key, sec, sr) {
    sr = sr || 44100; const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, a = new C(2, Math.ceil(sec * sr), sr);
    const m = a.createGain(); m.gain.value = 0.5; m.connect(a.destination);   // audio.js 의 master 크기와 같게
    const s = start(a, m, key, { t0: 0, fade: 0.02 }); s.tick(sec); return a.startRendering();
  }
  // 시험용: 지역 A 를 sw 초 듣다가 B 로 바꾸는 장면을 녹음 (게임과 같은 겹쳐 바꾸기 1.5초 · 새 곡 0.2초 뒤 시작)
  function renderSwitch(ka, kb, sw, sec, sr) {
    sr = sr || 44100; const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, a = new C(2, Math.ceil(sec * sr), sr);
    const m = a.createGain(); m.gain.value = 0.5; m.connect(a.destination);
    const A = start(a, m, ka, { t0: 0, fade: 0.02 }); A.tick(sw); A.stop(1.5, sw); const B = start(a, m, kb, { t0: sw + 0.2 }); B.tick(sec); return a.startRendering();
  }
  return { _ins: INS, _perc: PERC, start, render, renderSwitch, has: k => !!SONGS[k], keys: () => Object.keys(SONGS), info: k => SONGS[k], SONGS, TRIM };
})();
