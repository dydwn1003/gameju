// 혼령 도감 지역 혼령 점검 (맵 대개편 7차 · BAL.mapsOn): node tools/maps/rsd.js <시험 페이지 html> [스크린샷 폴더]
// 지역에서 혼을 거두면 그 지역 혼이 처음 한 번 등록(토스트) · 두 번째부터는 개수만 · 다른 지역 칸은 그대로 실루엣 · 혼 수확 보너스(BAL.rsdB)가 1종씩만 붙는지
// 세계 줄 접기/펼치기 · 칸 누르면 설명 창 · 4개 언어 글자 넘침 · 번역 빠짐 · 대개편 끔이면 지역 혼령 칸이 없고 S.rsd 도 안 생기는지 · 콘솔 오류
// window.__TEST=1 · 서버 연결 없음 (tools/qa/lib.js) · 스크린샷에는 시험 패널이 안 나옴
const { open, closeAll } = require('../qa/lib');
const fs = require('fs'), path = require('path');
const file = process.argv[2], dir = process.argv[3];
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const snap = async (p, n) => { if (!dir) return; fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, n + '.png') }); };
const openDex = async p => { await closeAll(p); await p.evaluate(() => { document.querySelector('#tabs [data-tab="life"]').click(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const b = document.querySelector('#panel [data-sub="dex"]'); if (b) b.click(); }); await p.waitForTimeout(500);
  await p.evaluate(() => { const b = document.querySelector('#panel [data-dcat="rs"]'); if (b) b.click(); }); await p.waitForTimeout(300); };   // 도감 개편: 지역 혼령 탭
const over = p => p.evaluate(() => [...document.querySelectorAll('#panel .dex > div b, #panel .dex > div small, #panel .mworld b, #panel .mworld .mute, #panel .mworld .mcnt, #panel .ph h3, #panel .ph .sub')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent).slice(0, 5));
(async () => {
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, lang: lang === 'ko' ? '' : lang, keep: 1, h: 844 });
    await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; const S = Game.S; S.reborn = 2; S.rank = RANKS.length - 1; S.tut = 'done'; S.festSeen = 1; S.rsd = {}; Game.apply(); Game.mapGo(1, 3); Game.save(); });
    await p.waitForTimeout(1200); await closeAll(p);
    // 1) 거두기 → 등록
    const r = await p.evaluate(() => { Game.S.rsd = {}; const rn = regionNow(), b0 = Life.dexBonus();
      const a = Life.rsdMark(rn.key), a2 = Life.rsdMark(rn.key); return { key: rn.key, sname: rn.L.sname, first: a, second: a2, cnt: Life.rsdCount(rn.key), n: Life.rsdN(), db: +(Life.dexBonus() - b0).toFixed(4), rb: BAL.rsdB }; });
    if (lang === 'ko') { ok(r.first === true && r.second === false, `처음 거두면 등록 · 두 번째는 등록 아님 (${r.sname})`); ok(r.n === 1 && r.cnt === 2, `등록 1종 · 거둔 수 2 (${r.n} · ${r.cnt})`); ok(Math.abs(r.db - r.rb) < 1e-9, `혼 수확 보너스 1종만큼 (+${r.db})`); }
    // 실제 필드 수확 경로: 다른 지역으로 가서 혼이 거둬질 때까지
    await p.evaluate(() => { Game.mapGo(2, 5); }); await p.waitForTimeout(500);
    let got = false; for (let i = 0; i < 40 && !got; i++) { await p.waitForTimeout(500); got = await p.evaluate(() => Life.rsdHas(regionNow().key)); }
    if (lang === 'ko') ok(got, '필드에서 혼을 거두면 그 지역 혼이 등록됨 (2환 6번째 지역)');
    const keys = await p.evaluate(() => Object.keys(Game.S.rsd));
    if (lang === 'ko') ok(keys.length === 2, `등록된 지역만 칸이 밝아짐 (${keys.join(', ')})`);
    // 2) 도감 화면
    await p.evaluate(() => Game.mapGo(1, 3)); await openDex(p);
    const ui = await p.evaluate(() => ({ worlds: [...document.querySelectorAll('#panel [data-rsw]')].map(e => e.dataset.rsw), open: [...document.querySelectorAll('#panel [data-rsw].open')].map(e => e.dataset.rsw), cells: document.querySelectorAll('#panel [data-rsi]').length, known: document.querySelectorAll('#panel [data-rsi]:not(.unk)').length, h3: [...document.querySelectorAll('#panel .ph h3')].map(e => e.textContent) }));
    ok(ui.worlds.join() === '0,1,2' && ui.open.join() === '1', `[${lang}] 세계 줄 0 · 1 · 2환, 지금 세계만 펼침 (${ui.worlds} / ${ui.open})`);
    ok(ui.cells === 9 && ui.known === 1, `[${lang}] 펼친 세계 9칸 · 아는 칸 1 (${ui.cells} · ${ui.known})`);
    await p.evaluate(() => { const e = document.querySelector('#panel [data-rsw]'); e.scrollIntoView({ block: 'start' }); document.querySelector('#panel').scrollTop -= 60; }); await p.waitForTimeout(300);
    let o = await over(p); ok(!o.length, `[${lang}] 글자 넘침 없음 ${o.join(' | ')}`);
    if (lang !== 'ko') { const ko = await p.evaluate(() => [...document.querySelectorAll('#panel .dex > div b, #panel .dex > div small, #panel .mworld, #panel .ph, #panel .note')].filter(e => e.offsetParent && /[가-힣]/.test(e.textContent)).map(e => e.textContent.slice(0, 30)).slice(0, 4)); ok(!ko.length, `[${lang}] 번역 빠짐 없음 ${ko.join(' | ')}`); }
    await snap(p, `rsd_${lang}_1`);
    // 2환 펼치기 (실루엣 + 등록 1칸)
    await p.evaluate(() => document.querySelector('#panel [data-rsw="2"]').click()); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.querySelectorAll('#panel [data-rsi]').length === 18), `[${lang}] 2환 줄 누르면 펼쳐짐`);
    await p.evaluate(() => { const e = document.querySelector('#panel [data-rsw="2"]'); e.scrollIntoView({ block: 'start' }); document.querySelector('#panel').scrollTop -= 60; }); await p.waitForTimeout(300);
    o = await over(p); ok(!o.length, `[${lang}] 2환 펼친 화면 글자 넘침 없음 ${o.join(' | ')}`);
    await snap(p, `rsd_${lang}_2`);
    // 3) 칸 누르면 설명 창
    await p.evaluate(() => document.querySelector('#panel [data-rsi]:not(.unk)').click()); await p.waitForTimeout(400);
    const md = await p.evaluate(() => { const m = document.querySelector('#modal.on .dexinfo'); if (!m) return null; return { t: m.innerText, over: [...m.querySelectorAll('h2, p, span')].some(e => e.scrollWidth > e.clientWidth + 1) }; });
    ok(md && !md.over, `[${lang}] 설명 창 열림 · 넘침 없음`); if (lang !== 'ko') ok(md && !/[가-힣]/.test(md.t), `[${lang}] 설명 창 번역 ${md ? md.t.replace(/\n/g, ' ').slice(0, 60) : ''}`);
    await snap(p, `rsd_${lang}_info`); await closeAll(p);
    await p.evaluate(() => document.querySelector('#panel [data-rsi].unk').click()); await p.waitForTimeout(300);
    ok(await p.evaluate(() => /\?\?\?/.test((document.querySelector('#modal.on h2') || {}).textContent || '')), `[${lang}] 모르는 칸은 ??? · 실루엣`); await closeAll(p);
    ok(errs.length === 0, `[${lang}] 콘솔 오류 0 ${errs.slice(0, 2).join(' | ')}`);
    await b.close();
  }
  // 4) 대개편 끔: 지역 혼령 칸 없음 · 저장에 rsd 안 생김 · 혼 수확 그대로
  { const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, maps: 0, keep: 1 });
    await p.evaluate(() => { window.__TEST = 1; BAL.mapsOn = 0; delete Game.S.rsd; Game.save(); });
    for (let i = 0; i < 12; i++) await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ rsd: 'rsd' in Game.S, mark: Life.rsdMark('w1pier'), bonus: Life.rsdBonus() }));
    await openDex(p); const cells = await p.evaluate(() => document.querySelectorAll('#panel [data-rsi], #panel [data-rsw]').length);
    ok(!r.rsd && r.mark === false && r.bonus === 0 && cells === 0, `대개편 끔: 지역 혼령 없음 · 저장 그대로 (${JSON.stringify(r)} · 칸 ${cells})`);
    ok(errs.length === 0, `끔 콘솔 오류 0 ${errs.slice(0, 2).join(' | ')}`); await b.close(); }
  console.log(bad ? `FAIL ${bad}` : 'ALL OK');
})();
