// 시험 페이지 확인: 오류 0 · 맵 대개편 탭 버튼이 하나씩 동작하는지 · 서버로 나가는 요청이 없는지
// 사용: node tools/testpage/check.js <시험 페이지 html> [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const FILE = path.resolve(process.argv[2]), OUT = process.argv[3];
(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 405, height: 760 }, deviceScaleFactor: 1 });
  const errs = [], net = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  page.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) net.push(u); });
  await page.goto('file://' + FILE); await page.waitForTimeout(3500);
  const close = async () => { for (let i = 0; i < 6; i++) { const c = await page.$('#modal.on [data-act="close"], #promo.on [data-act="close"], #modal.on .x, #promo.on .x'); if (!c) break; await c.click().catch(() => {}); await page.waitForTimeout(250); } await page.evaluate(() => { try { document.getElementById('modal').classList.remove('on'); document.getElementById('promo').classList.remove('on'); } catch (e) {} }); };
  await close();
  const click = async r => { await page.evaluate(r => { const b = document.querySelector(`#tp [data-r="${r}"]`); b.onclick(); }, r); await page.waitForTimeout(700); };
  const st = () => page.evaluate(() => ({ on: BAL.mapsOn, rb: Game.S.reborn, rank: Game.S.reborn != null ? Game.S.rank : -1, lay: Scene._t ? null : null, txt: (document.querySelector('#tp [data-st]') || {}).textContent, modal: !!document.querySelector('#modal.on'), lang: I18N.lang }));
  const log = [];
  const shot = async n => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, n + '.png') }); } };
  log.push(['start', await st()]); await shot('0_start');
  for (const r of ['mp_rb1', 'mp_r4', 'mp_next', 'mp_prev', 'mp_rb5', 'mp_r8', 'mp_rb0', 'mp_r1']) { await click(r); log.push([r, await st()]); }
  await page.waitForTimeout(1200); await shot('1_region');
  await click('mp_wr'); log.push(['wraith', await page.evaluate(() => !!document.querySelector('canvas'))]); await page.waitForTimeout(800); await shot('2_wraith');
  await click('mp_rqf'); log.push(['rqf', await page.evaluate(() => { const q = Life.rqNow(), d = Life.rqDef(q); return q && d ? [q.have, d.need, q.claimed] : null; })]);
  await click('mp_rqo'); log.push(['rqo modal', await page.evaluate(() => !!document.querySelector('#modal.on [data-rq]'))]); await shot('3_quest');
  await page.evaluate(() => { const b = document.querySelector('#modal.on [data-rq]'); if (b) b.click(); }); await page.waitForTimeout(800); log.push(['rq claimed', await page.evaluate(() => Life.rqNow() && Life.rqNow().claimed)]); await shot('4_quest_claim'); await close();
  await click('mp_rq0'); log.push(['rq0', await page.evaluate(() => Life.rqNow() && [Life.rqNow().have, Life.rqNow().claimed])]);
  await click('mp_dx1'); log.push(['dx1', await page.evaluate(() => { const r = regionNow(); return r ? Life.rdexCount(r.L) : null; })]);
  await click('mp_dxa'); log.push(['dxa ready', await page.evaluate(() => Life.rdexReady())]);
  await click('mp_dxo'); await page.waitForTimeout(600); log.push(['dex panel', await page.evaluate(() => !!document.querySelector('[data-rdc]'))]); await shot('5_dex');
  await click('mp_dx0'); log.push(['dx0', await page.evaluate(() => Object.keys(Game.S.rdex.s).length)]);
  await page.evaluate(() => { const t = document.querySelector('[data-tab="grow"]'); if (t) t.click(); });
  await click('mp_rich'); log.push(['rich', await page.evaluate(() => [Game.S.jade, Game.S.tickets])]);
  await click('mp_lang'); log.push(['lang', await page.evaluate(() => I18N.lang)]); await shot('6_lang'); await click('mp_lang'); await click('mp_lang'); await click('mp_lang'); log.push(['lang back', await page.evaluate(() => I18N.lang)]);
  await click('mp_pa'); await page.waitForTimeout(1500); log.push(['parade', await page.evaluate(() => document.body.classList.contains('parading'))]); await shot('7_parade');
  await page.waitForTimeout(27000); await close();
  await click('mp_ev'); await click('mp_fish'); await page.waitForTimeout(800); log.push(['fish modal', await page.evaluate(() => !!document.querySelector('#modal.on'))]); await shot('8_fish'); await close();
  await click('mp_on'); await page.waitForTimeout(3500); await close(); log.push(['after off', await st()]); await shot('9_off');
  await page.evaluate(() => { document.querySelector('#tp [data-g="map"]').click(); }); await click('mp_on'); await page.waitForTimeout(3500); await close(); log.push(['after on', await st()]);
  await click('mp_reset'); await page.waitForTimeout(3500); await close(); log.push(['after reset', await st()]);
  for (const l of log) console.log(JSON.stringify(l));
  console.log('ERRORS', errs.length, errs.slice(0, 10));
  console.log('NET', net.length, [...new Set(net)].slice(0, 10));
  await b.close();
})();
