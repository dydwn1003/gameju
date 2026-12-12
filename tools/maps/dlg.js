// 맵 대개편 대사 · 문구 전체 표 (한국어 + 日本語 · 中文 · English): node tools/maps/dlg.js <시험 페이지 html> <출력 .tsv> [chNeed]
// 지역 이름 · 사람 이름 · 한마디 · 지역 의뢰 · 이웃의 부탁(이야기 · 하루) · 이어지는 부탁 · 랜드마크 · 특산물 · 이벤트 · 도감 · 보상 팝업 문구를
// 실제 게임 번역기(I18N.t)로 돌려서 한 줄씩 뽑는다. 끝 칸 flags: ko-left(번역 안 된 한국어) · en-count?(영어 '3 Lotus seed' 처럼 숫자 뒤 이름 — 복수형 깨짐 의심) · ja/zh:latin?(영어가 섞임)
// 지역 사람 말투별 대사(하루 부탁 · 물건 받기 · 이어지는 부탁)는 UI._toneL 로 실제 그 사람 말투 그대로 뽑음. chNeed 를 바꿔(세 번째 인자) 틀 번역이 깨지지 않는지 볼 수 있음
// window.__TEST=1 · 서버 연결 없음 (tools/qa/lib.js)
const { open } = require('../qa/lib');
const fs = require('fs');
const file = process.argv[2], out = process.argv[3], need = +(process.argv[4] || 0);
(async () => {
  const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 2500 });
  const rows = await p.evaluate((need) => {
    if (need) BAL.chNeed = need;
    const N = Math.max(1, BAL.chNeed || 3), R = [];
    const add = (cat, w, i, who, ko) => { if (ko && /[가-힣]/.test(ko)) R.push([cat, w, i, who || '', ko]); };
    const wr = v => Scene.wrName(v), TL = UI._toneL;   // 지역 사람 말투별 대사 (ui.js TONE_L 와 같은 함수)
    WORLD_NAME.forEach((n, w) => add('world', w, '', '', n));
    RX_CH.forEach((n, w) => add('chain-title', w, '', '', n));
    RX_EV.forEach((e, w) => { add('ev-name', w, '', '', e.name); add('ev-line', w, '', e.name, e.line); add('ev-btn', w, '', e.name, e.btn); add('ev-thx', w, '', e.name, e.thx); });
    for (let w = 0; w < WORLDS.length; w++) {
      const regs = WORLDS[w].map((L, i) => ({ L, i })).filter(x => x.L && x.L.key);
      regs.forEach(({ L, i }, ri) => {
        add('region', w, i, '', L.name);
        if (L.sname) add('soul-name', w, i, '', L.sname);
        if (L.wv != null) add('wraith', w, i, '', wr(L.wv));
        if (L.lmName) { add('lm-name', w, i, '', L.lmName); add('lm-lore', w, i, L.lmName, L.lmLore); add('nq-task', w, i, '', `${L.lmName} 살펴보기`); }
        if (L.rq) {
          add('rq-line', w, i, L.npcs[L.rq[2]] ? L.npcs[L.rq[2]][4] : '', L.rq[3]);
          const t = L.rq[0] === 'wraith' ? `${wr(L.wv)} ${L.rq[1]}마리 퇴치하기` : L.rq[0] === 'tap' ? `${L.sname} 직접 눌러 ${L.rq[1]}개 거두기` : `${L.sname} ${L.rq[1]}개 거두기`;
          add('rq-task', w, i, '', t);
        }
        (L.npcs || []).forEach((m, k) => {
          add('npc-name', w, i, '', m[4]); add('npc-line', w, i, m[4], m[5]);
          const q = m[6]; if (!q) return;
          add('nq-ask', w, i, m[4], q.ask); add('nq-thx', w, i, m[4], q.thx);
          if (q.item) { add('nq-item', w, i, m[4], q.item); add('nq-task', w, i, m[4], `${L.npcs[q.to][4]}에게 ${q.item} 전해 주기`);
            add('nq-recv', w, i, L.npcs[q.to][4], TL('recv', L.key, q.to, q.item)); add('nq-toast', w, i, m[4], `전해 줬어요! ${m[4]}에게 알려 주세요`); }
          if (q.t === 'look') add('nq-toast', w, i, m[4], `살펴봤어요! ${m[4]}에게 알려 주세요`);
          if (q.t === 'wraith') add('nq-task', w, i, m[4], `${wr(L.wv)} ${q.n}마리 퇴치하기`);
          if (q.t === 'soul') add('nq-task', w, i, m[4], `${L.sname} ${q.n}개 거두기`);
          if (q.t === 'tap') add('nq-task', w, i, m[4], `${L.sname} 직접 눌러 ${q.n}개 거두기`);
          ['dayAsk', 'dayFull', 'dayThx'].forEach(id => add('nq-' + id, w, i, m[4], TL(id, L.key, k)));
        });
        // 하루 부탁 줄 (혼 100 · 직접 10 · 원귀 1)
        add('nq-day', w, i, '', `${L.sname} 100개 거두기`); add('nq-day', w, i, '', `${L.sname} 직접 눌러 10개 거두기`); add('nq-day', w, i, '', `${wr(L.wv)} 1마리 퇴치하기`);
        // 특산물 · 이어지는 부탁
        const sp = (RX_SP[L.key] || [''])[0];
        if (sp) {
          add('sp-name', w, i, '', sp); add('ch-row', w, i, '', `${sp} 전해 주기`);
          const nx = regs[ri + 1], giver = L.npcs[0][4], title = RX_CH[w];
          if (nx) { add('ch-ask', w, i, giver, TL('chAsk', L.key, 0, sp, N, nx.L.name, nx.L.npcs[0][4])); add('ch-thx', w, i, giver, TL('chThx', L.key, 0, nx.L.npcs[0][4])); }
          else { add('ch-ask', w, i, giver, TL('chLast', L.key, 0, sp, N, title)); add('ch-thx', w, i, giver, TL('chFin', L.key, 0, title)); add('ch-fin', w, i, '', `${title} 완주!`); }
        }
        add('popup', w, i, '', `${L.name} 도감 완성! 옥 +30 · 혼 +1.2만`);
        add('toast', w, i, '', `지역 도감 등록! ${L.name}`);
      });
    }
    // 고정 문구 (화면 틀)
    ['지나온 지역', '내 자리', '혼 거두기 그대로', '혼 거두기 3.5%', '지금 여기', '돌아가기', '이동', '지나온 지역에 다시 가서 지역 도감과 지역 의뢰를 할 수 있어요. 낮은 지역에서는 혼을 그 지역 계급 · 환만큼만 거둬요. 오프라인 수입은 그대로예요.',
      '들어줄게요', '완료', '받음', '부탁', '한 번뿐인 부탁', '오늘 1/3', '이웃의 하루 부탁', '이어지는 부탁', '지역 의뢰', '하루 1번', '지역 이벤트', '오늘은 다 했어요', '숨은 상자', '숨은 장소', '지역 사람', '랜드마크', '특산물', '원귀', '완성 보상 받기', '7/9 · 완성 보상을 받았어요', '지역 안내', '알겠어요', ...UI._mtTexts(),
      '부탁을 받았어요', '오늘 하루 부탁은 다 들어줬어요. 내일 또 와요', '부탁 완료! 혼 +1.2만', '부탁 완료! 옥 +20 · 소환권 +1', '부탁 완료! 옥 +20',
      '특산물은 이 지역 땅에 가끔 반짝이며 떨어져요. 눌러서 주워요.', '숨은 장소를 찾았어요!', '옥 +20 · 혼 +1.2만', '이어지는 부탁 2/9! 옥 +10', '지역 의뢰 완료! 옥 +30 · 혼 +1.2만',
      `지역마다 가끔 작은 사건이 생겨요. 하루 ${BAL.revDay}번까지 함께할 수 있어요. 보상: 혼 15분치 · 옥 ${BAL.revJade}`,
      `세계마다 지역 순서대로 이어지는 부탁이에요. 지역 첫 사람에게 그 지역 특산물을 모아 가면 다음 지역으로 이어지고, 끝까지 마치면 한 번 보상을 받아요 (옥 ${BAL.chJade} · 소환권 ${BAL.chTk}장).`,
      `머리 위에 느낌표가 뜬 지역 사람은 부탁이 있어요. 사람마다 이야기 부탁은 한 번, 그 뒤로는 하루 부탁을 하루 3번까지 들어줄 수 있어요.`,
      `지역 사람에게 말을 걸고, 원귀를 퇴치하고, 큰 랜드마크를 누르면 지역 도감에 올라요. 한 지역을 다 모으면 한 번 보상을 받아요 (옥 ${BAL.rdexJade} · 혼 ${BAL.rdexHrs}시간치).`, '지역 특산물을 처음 줍거나 구석에 숨은 상자를 찾아도 지역 도감에 올라요.',
    ].forEach(s => add('ui', '', '', '', s));
    WORLD_NAME.forEach((n, w) => add('ui', w, '', '', `지역 도감 · ${n}`));
    // 번역
    const seen = new Set(), U = R.filter(r => { const k = r[0] + '|' + r[4] + '|' + r[3]; if (seen.has(k)) return false; seen.add(k); return true; });
    const T = {};
    for (const l of ['ja', 'zh', 'en']) { I18N.choose(l); T[l] = U.map(r => I18N.t(r[4])); }
    I18N.choose('ko');
    return U.map((r, j) => {
      const f = [];
      ['ja', 'zh', 'en'].forEach(l => { if (/[가-힣]/.test(T[l][j])) f.push(l + ':ko-left'); });
      // 영어 개수: '3 Lotus seed' 처럼 숫자 뒤 이름 (×개수 · 시간 · 'Up to 3 a day' 는 괜찮음)
      const en = T.en[j]; if (/\b(\d+) (?!a day|times|hours?|minutes?|days?\b)[A-Za-z]/.test(en.replace(/(Jade|Souls|Tickets|Ticket|souls of|Summon ticket) \+?\d+/g, ''))) f.push('en-count?');
      ['ja', 'zh'].forEach(l => { if (/[A-Za-z]{3,}/.test(T[l][j].replace(/\{\d\}/g, ''))) f.push(l + ':latin?'); });
      return [...r, T.ja[j], T.zh[j], en, f.join(' ')];
    });
  }, need);
  fs.writeFileSync(out, ['cat\tw\ti\twho\tko\tja\tzh\ten\tflags', ...rows.map(r => r.map(x => String(x).replace(/\t|\n/g, ' ')).join('\t'))].join('\n'));
  const fl = rows.filter(r => r[8]);
  console.log(`rows ${rows.length} · flagged ${fl.length} · errors ${errs.length}`);
  const cnt = {}; fl.forEach(r => r[8].split(' ').forEach(x => cnt[x] = (cnt[x] || 0) + 1)); console.log(JSON.stringify(cnt));
  await b.close();
})();
