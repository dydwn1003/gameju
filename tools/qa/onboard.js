// 1. 온보딩: 진짜 처음 상태(#reset)에서 캐릭터 만들기 → 이야기 → 튜토리얼 5단계 → 끝. 단계마다 막힘·가림 확인.
// 사용: node tools/qa/onboard.js <시험 html> <출력 폴더> [maps 0|1] [lang]
const { open, closeAll, hitTop, shot } = require('./lib');
const [FILE, OUT, MAPS = '1', LANG = 'ko'] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#reset', maps: +MAPS, lang: LANG, wait: 3000 });
  const log = (...a) => console.log(...a);
  await shot(p, OUT, '00_title');
  log('title modal', await p.evaluate(() => !!document.querySelector('#modal.on #go')), 'go:', await hitTop(p, '#modal.on #go'));
  await p.fill('#nm', '저승이'); await p.click('#modal.on [data-k="f"]'); await p.click('#modal.on #go');
  await p.waitForTimeout(1500); await shot(p, OUT, '01_story');
  // 이야기 대사 넘기기
  for (let i = 0; i < 40; i++) {
    const tk = await p.evaluate(() => !!document.querySelector('.tk-bg'));
    if (!tk) break; await p.mouse.click(195, 600); await p.waitForTimeout(250);
  }
  await p.waitForTimeout(1500); await shot(p, OUT, '02_tut0');
  // 튜토리얼 단계
  for (let step = 0; step < 8; step++) {
    const st = await p.evaluate(() => ({ tut: Game.S.tut, has: !!document.getElementById('tut'), box: (document.querySelector('#tut .tut-box p') || {}).textContent, modal: !!document.querySelector('#modal.on'), tk: !!document.querySelector('.tk-bg') }));
    log('step', step, JSON.stringify(st));
    if (st.tk) { for (let i = 0; i < 20; i++) { if (!await p.evaluate(() => !!document.querySelector('.tk-bg'))) break; await p.mouse.click(195, 600); await p.waitForTimeout(250); } continue; }
    if (!st.has || st.tut === 'done') break;
    // 소환 결과 창(#promo)이 열려 있으면 사람처럼 '확인'을 먼저 누른다
    if (await p.evaluate(() => !!document.querySelector('#promo.on'))) { await shot(p, OUT, '03_promo' + st.tut); const ok = await p.evaluate(() => { const b = [...document.querySelectorAll('#promo.on button')].find(b => /확인|OK/.test(b.textContent)); if (b) { b.click(); return true; } return false; }); log('  promo close', ok); await p.waitForTimeout(800); continue; }
    await shot(p, OUT, '03_tut' + st.tut);
    // 안내가 가리키는 곳(스포트) 가운데를 실제로 누른다
    const r = await p.evaluate(() => { const s = document.querySelector('#tut .tut-spot').getBoundingClientRect(); return { x: s.left + s.width / 2, y: s.top + s.height / 2, w: s.width }; });
    const target = await p.evaluate(() => { const e = document.elementFromPoint(...(() => { const s = document.querySelector('#tut .tut-spot').getBoundingClientRect(); return [s.left + s.width / 2, s.top + s.height / 2]; })()); return e ? (e.id || e.className || e.tagName) : null; });
    log('  tap at', Math.round(r.x), Math.round(r.y), 'hits', target);
    if (st.tut === 4) { await p.click('#tut-ok'); } else await p.mouse.click(r.x, r.y);
    await p.waitForTimeout(st.tut === 3 ? 4500 : 1200);
    // 소환 연출 등 창이 뜨면 닫기
    if (await p.evaluate(() => !!document.querySelector('#modal.on')) && await p.evaluate(() => Game.S.tut) !== 4) { await shot(p, OUT, '04_after' + st.tut); }
    await p.evaluate(() => { const sk = document.querySelector('.pull-skip,[data-act="skip"]'); if (sk) sk.click(); });
  }
  await p.waitForTimeout(2000); await shot(p, OUT, '05_done');
  log('final', JSON.stringify(await p.evaluate(() => ({ tut: Game.S.tut, jade: Game.S.jade, tk: Game.S.tickets, pets: Object.keys(Game.S.pets || {}).length, modal: !!document.querySelector('#modal.on'), promo: !!document.querySelector('#promo.on'), mtxt: (document.querySelector('#modal.on, #promo.on') || {}).innerText }))));
  // 이후 60초 동안 자동으로 뜨는 창들 (축제·공지·리뷰 등) 순서 확인
  for (let i = 0; i < 6; i++) { await p.waitForTimeout(5000); const m = await p.evaluate(() => { const e = document.querySelector('#modal.on, #promo.on, #tut, .tk-bg'); return e ? (e.id || e.className) + ':' + (e.innerText || '').slice(0, 60).replace(/\n/g, ' ') : ''; }); if (m) { log('auto', i, m); await shot(p, OUT, '06_auto' + i); await closeAll(p); } }
  log('ERRORS', errs.length, errs.slice(0, 8));
  await b.close();
})();
