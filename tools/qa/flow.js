// 온보딩 전체 흐름: 처음 시작 → 튜토리얼 → 입문 축제 → 첫 승진 2번 → 첫 윤회 → 다음 날 첫 접속.
// 단계마다 뜨는 창을 순서대로 기록하고, 창이 2개 이상 겹치면 OVERLAP 으로 표시.
// 사용: node tools/qa/flow.js <시험 html> <출력 폴더> [maps 0|1] [lang]
const { open, shot } = require('./lib');
const [FILE, OUT, MAPS = '1', LANG = 'ko'] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#reset', maps: +MAPS, lang: LANG, wait: 3000 });
  const log = (...a) => console.log(...a);
  let overlap = 0, pops = [];
  const vis = () => p.evaluate(() => {
    const o = [];
    const m = document.querySelector('#modal.on'); if (m) o.push('modal:' + (m.querySelector('h2,.ttl,b') || m).textContent.trim().slice(0, 30));
    const pr = document.querySelector('#promo.on'); if (pr) o.push('promo:' + pr.textContent.trim().replace(/\s+/g, ' ').slice(0, 30));
    if (document.querySelector('.tk-bg')) o.push('talk');
    if (document.getElementById('tut')) o.push('tut');
    return o;
  });
  // 창을 기록하며 하나씩 닫는다 (사람처럼 확인/닫기)
  async function drain(tag, secs = 12) {
    const t0 = Date.now(); let idle = 0;
    while (Date.now() - t0 < secs * 1000) {
      const o = await vis();
      if (o.length > 1 && !(o.length === 2 && o.includes('tut'))) { overlap++; log('  OVERLAP', tag, JSON.stringify(o)); }
      if (!o.length) { if (++idle > 16) break; await p.waitForTimeout(500); continue; }
      idle = 0; const k = o.join('|'); if (pops[pops.length - 1] !== tag + ' ' + k) { pops.push(tag + ' ' + k); log('  pop', tag, k); }
      await p.evaluate(() => {
        if (document.querySelector('.tk-bg')) { const e = document.querySelector('.tk-bg'); e.click(); document.getElementById('promo') && document.getElementById('promo').click(); return; }
        const m = document.querySelector('#promo.on') || document.querySelector('#modal.on'); if (!m) return;
        const bt = [...m.querySelectorAll('button')].find(b => /확인|닫기|나중에|받기|좋아요|OK|Close|Later|Claim|Got/i.test(b.textContent)) || m.querySelector('[data-act="close"],.x');
        if (bt) bt.click(); else m.classList.remove('on');
      });
      await p.waitForTimeout(450);
    }
  }
  // 1) 시작 + 이야기 + 튜토리얼
  await p.fill('#nm', '저승이'); await p.click('#modal.on [data-k="f"]'); await p.click('#modal.on #go');
  await p.waitForTimeout(1500);
  for (let i = 0; i < 40; i++) { if (!await p.evaluate(() => !!document.querySelector('.tk-bg'))) break; await p.mouse.click(195, 600); await p.waitForTimeout(250); }
  await p.waitForTimeout(1200);
  for (let step = 0; step < 10; step++) {
    const st = await p.evaluate(() => ({ tut: Game.S.tut, has: !!document.getElementById('tut') }));
    if (!st.has || st.tut === 'done') break;
    if (await p.evaluate(() => !!document.querySelector('#promo.on'))) { await p.evaluate(() => { const b = [...document.querySelectorAll('#promo.on button')].find(b => /확인|OK/.test(b.textContent)); b && b.click(); }); await p.waitForTimeout(600); continue; }
    if (st.tut === 4) await p.click('#tut-ok'); else { const r = await p.evaluate(() => { const s = document.querySelector('#tut .tut-spot').getBoundingClientRect(); return [s.left + s.width / 2, s.top + s.height / 2]; }); await p.mouse.click(r[0], r[1]); }
    await p.waitForTimeout(st.tut === 3 ? 4500 : 1200);
    await p.evaluate(() => { const sk = document.querySelector('.pull-skip,[data-act="skip"]'); if (sk) sk.click(); });
  }
  log('tut', await p.evaluate(() => Game.S.tut));
  await drain('after-tut', 20);
  log('fest', await p.evaluate(() => JSON.stringify({ fest: Game.S.fest, left: Game.festLeft ? Game.festLeft() : 'n/a' })));
  await shot(p, OUT, '01_after_tut');
  // 2) 승진 2번 (레벨을 실제 구매로 올림)
  for (let r = 0; r < 2; r++) {
    const lv = await p.evaluate(() => { const S = Game.S; for (let k = 0; k < 400 && !Game.canTest(); k++) { S.souls = 1e15; UPGRADES.forEach(U => { const n = Game.maxBuy(U.id).n; if (n > 0) Game.buy(U.id, Math.min(n, 5)); }); } return Game.level(); });
    log('rank', r, 'level', lv, 'canTest', await p.evaluate(() => Game.canTest()));
    await drain('lv-' + r, 8);
    await p.evaluate(() => document.querySelector('#tabs button[data-tab="rank"]').click()); await p.waitForTimeout(500);
    const ok = await p.evaluate(() => { const bt = document.querySelector('[data-act="test"]'); if (!bt || bt.disabled) return 'no-btn'; bt.click(); return 'clicked'; });
    await p.waitForTimeout(1500); log('promote', r, ok, 'rank=', await p.evaluate(() => Game.S.rank));
    await drain('promo-' + r, 25); await shot(p, OUT, '02_rank' + (r + 1));
  }
  // 3) 첫 윤회 (최고 계급으로 옮긴 뒤 버튼으로)
  await p.evaluate(() => { Game.S.rank = RANKS.length - 1; Game.save && Game.save(); });
  await p.evaluate(() => document.querySelector('#tabs button[data-tab="rank"]').click()); await p.waitForTimeout(600);
  await p.evaluate(() => { const bt = document.querySelector('[data-act="reborn"]'); bt && bt.click(); });
  await p.waitForTimeout(700);
  await p.evaluate(() => { const m = document.querySelector('#modal.on'); const bt = m && [...m.querySelectorAll('button')].find(b => /윤회|Reborn|確認|确认|Yes|예/i.test(b.textContent) && !/취소|Cancel/.test(b.textContent)); bt && bt.click(); });
  await p.waitForTimeout(700);
  await p.evaluate(() => { const m = document.querySelector('#modal.on'); const bt = m && [...m.querySelectorAll('button')].find(b => /확인|OK|Confirm/i.test(b.textContent)); bt && bt.click(); });
  await p.waitForTimeout(2000);
  log('reborn', await p.evaluate(() => JSON.stringify({ rb: Game.S.reborn, rank: Game.S.rank, wp: Game.wpActive ? Game.wpActive() : 'n/a' })));
  await drain('reborn', 30); await shot(p, OUT, '03_reborn');
  // 4) 다음 날 첫 접속 (시계 +26시간)
  await p.evaluate(() => Game.save && Game.save());
  await p.addInitScript(() => { const o = Date.now.bind(Date), sh = 26 * 3600e3; Date.now = () => o() + sh; const D = Date; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(o() + sh); } static now() { return o() + sh; } }; });
  await p.reload(); await p.waitForTimeout(3500);
  await drain('day2', 40); await shot(p, OUT, '04_day2');
  log('SUMMARY pops', pops.length, 'overlap', overlap);
  log('ERRORS', errs.length, errs.slice(0, 8));
  await b.close();
})();
