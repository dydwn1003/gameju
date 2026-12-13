// 새 세계 도착 패키지: mapsOn 0 은 안 보임 · 1환 도착 → 상점 맨 위 · 창 · 모의 결제 1번 지급 · 다시 안 열림 · 24시간 뒤 닫힘
// 사용: node tools/qa/wpack.js <시험 html> [maps 0|1]
const { open, closeAll } = require('./lib');
const [FILE, MAPS = '1'] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(FILE, { maps: +MAPS });
  const log = (...a) => console.log(...a);
  await p.evaluate(() => { BAL.worldPackOn = 1; Game.wpCheck(); });
  await closeAll(p);
  const st = () => p.evaluate(() => ({ jade: Game.S.jade, tk: Game.S.tickets, souls: Math.round(Game.S.souls), wp: Game.wpActive(), got: (Game.S.wPack || {}).got, decor: JSON.stringify((Game.S.decor && Game.S.decor.own) || Decor.ensure().own || {}).match(/wp_\w+/g) }));
  await p.evaluate(() => { Game.S.reborn = 1; Game.S.rank = 0; Game.save(); });
  await p.waitForTimeout(2500);
  log('after arrive', JSON.stringify(await st()), 'modal:', await p.evaluate(() => (document.querySelector('#modal.on h2') || {}).textContent || ''));
  await closeAll(p);
  await p.evaluate(() => document.querySelector('#tabs button[data-tab="shop"]').click()); await p.waitForTimeout(600);
  const card = await p.evaluate(() => { const s = [...document.querySelectorAll('#panel .sec')].map(e => e.textContent); return { first: s[0], hasWp: s.includes('새 세계 도착 패키지') }; });
  log('shop', JSON.stringify(card));
  if (MAPS === '1') {
    const s0 = await st();
    await p.evaluate(() => { const c = [...document.querySelectorAll('#panel [data-iap], #panel .pbox')].find(e => /도착 패키지/.test(e.textContent)); c && (c.querySelector('button') || c).click(); });
    await p.waitForTimeout(600);
    log('box', await p.evaluate(() => (document.querySelector('#modal.on h2') || {}).textContent || 'none'));
    await p.evaluate(() => { const bt = document.getElementById('rp-buy'); bt && bt.click(); });
    await p.waitForTimeout(2500); await closeAll(p);
    const s1 = await st(); log('bought', JSON.stringify(s1), 'dJade', s1.jade - s0.jade, 'dTk', s1.tk - s0.tk);
    // 두 번째 시도 · 결제 함수 직접 재호출
    const again = await p.evaluate(() => { const r = Game.iap('wp1'); return { r, wp: Game.wpActive() }; });
    log('again', JSON.stringify(again), JSON.stringify(await st()));
    // 다른 계정 상태: 도착 후 24시간 지나면 닫힘
    await p.evaluate(() => { Game.S.reborn = 2; Game.save(); }); await p.waitForTimeout(2000); await closeAll(p);
    log('w2 open', JSON.stringify(await p.evaluate(() => Game.wpActive())), 'w1 seen', JSON.stringify(await p.evaluate(() => Game.S.wPack.seen)));
    await p.evaluate(() => { window.__tShift = (window.__tShift || 0) + 24.1 * 3600e3; }); await p.waitForTimeout(1500);
    log('after 24h', JSON.stringify(await p.evaluate(() => Game.wpActive())));
  }
  log('ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
})();
