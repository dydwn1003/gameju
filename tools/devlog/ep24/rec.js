const { open, closeAll, tp, autoReel } = require('./rec_lib');
const fs = require('fs');
function recorder(page, name) {
  const dir = `rec/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let stop = false, n = 0; const t0 = Date.now(); const log = [];
  const loop = (async () => { while (!stop) { const t = Date.now() - t0; const f = `${dir}/${String(n).padStart(4, '0')}.jpg`; try { await page.screenshot({ path: f, type: 'jpeg', quality: 92 }); log.push([f, t]); n++; } catch (e) {} } })();
  return { async end() { stop = true; await loop; fs.writeFileSync(`${dir}/log.json`, JSON.stringify(log)); console.log(name, n, 'frames', (Date.now() - t0) / 1000, 's'); } };
}
const W = ms => new Promise(r => setTimeout(r, ms));
async function cleanUI(page) {
  await page.addStyleTag({ content: '#tp{display:none!important}[data-bait="y"],#fev-again-y,#fev-shop{display:none!important}' });
  await page.evaluate(() => document.querySelectorAll('body > button').forEach(b => { if (b.textContent.trim() === '🛠') b.remove(); }));
}
(async () => {
  const which = process.argv[2] || 'all';
  // 0) intro: main town
  if (which === 'all' || which === 'intro') {
    const { browser, page } = await open('#vet'); await W(1500); await closeAll(page); await W(1500);
    const r = recorder(page, 'intro'); await W(3500); await r.end(); await browser.close();
  }
  // 1) legend fishing
  if (which === 'all' || which === 'fish') {
    const { browser, page } = await open('#vet'); await W(1500); await closeAll(page);
    await tp(page, 'ev_fakes'); await tp(page, 'ev_start'); await tp(page, 'ev_h'); await W(7000);
    await tp(page, 'ev_fish'); await W(1200);
    const r = recorder(page, 'fish');
    await page.click('#fev-open'); await W(1800);
    await page.evaluate(() => window.__forceIm = 1);
    await page.click('.fev-cast[data-bait="h"]');
    for (let i = 0; i < 80; i++) { await W(80); const t = await page.evaluate(() => document.querySelector('#modal.on')?.textContent || ''); if (/지금 당겨/.test(t)) break; }
    await W(250); await page.click('#fs-pull'); await autoReel(page);
    for (let i = 0; i < 100; i++) { await W(100); const t = await page.evaluate(() => document.querySelector('#modal.on h2')?.textContent || ''); if (/이무기/.test(t)) break; }
    await W(2600); await r.end();
    // ranking
    await closeAll(page); await tp(page, 'ev_fish'); await W(1000);
    const r2 = recorder(page, 'rank'); await page.click('#fev-rk'); await W(4200); await r2.end();
    await closeAll(page); await tp(page, 'ev_fish'); await W(1000);
    const r3 = recorder(page, 'bounty'); await page.click('#fev-bty'); await W(3800); await r3.end();
    await browser.close();
  }
  // 4) newbie
  if (which === 'all' || which === 'newbie') {
    const { browser, page } = await open('');
    await page.evaluate(() => { localStorage.setItem('jeoseung_v1', JSON.stringify({ kind: 'm', name: '저승이', nickSet: true, tut: 'done', otut: 'done', story: { ch: 1, q: 0, intro: true }, noticeHide: Date.now() + 864e5, noticeMute: 9e15, rank: 0, reborn: 0, jade: 100, tickets: 1, souls: 500, newbie: 1, created: Date.now(), rmGuide: { rooms: 1, riddle: 1 } })); });
    await page.reload(); await W(1500); await cleanUI(page);
    await page.evaluate(() => [...document.querySelectorAll('#modal.on *')].find(e => /게스트로 시작/.test(e.textContent) && e.children.length < 2)?.click());
    await W(900);
    await page.evaluate(() => { const i = document.querySelector('#modal.on input'); if (i) { i.value = '저승이'; i.dispatchEvent(new Event('input', { bubbles: true })); } const g = document.querySelector('#modal.on #go, #modal.on button.go, #modal.on [id$=go]'); if (g) g.click(); });
    await W(1200); await closeAll(page); await W(500);
    await page.evaluate(() => { Game.S.newbie = 1; Game.S.tickets = 1; delete Game.S.fpet; Game.S.name = '저승이'; try { Game.festStart && Game.festStart(); } catch (e) {} Game.save(); });
    const r = recorder(page, 'newbie');
    await page.evaluate(() => UI._festStart()); await W(2000);
    await closeAll(page); await W(400);
    await page.evaluate(() => document.querySelector('[data-tab="grow"]').click()); await W(200);
    await page.evaluate(() => document.querySelector('[data-tab="pet"]').click()); await W(900);
    await page.evaluate(() => document.querySelector('[data-pull="ticket10"]').click()); await W(4200);
    await page.evaluate(() => document.querySelector('#ga-close')?.click()); await W(400); await closeAll(page);
    await page.evaluate(() => UI._nb()); await W(2200);
    await r.end(); await browser.close();
  }
  // 5) tower
  if (which === 'all' || which === 'tower') {
    const { browser, page } = await open('#vet'); await W(1500); await closeAll(page);
    await tp(page, 'mug'); await W(300);
    await page.evaluate(() => UI._tw()); await W(800);
    const r = recorder(page, 'tower'); await W(1300);
    await page.click('#tw-go'); await W(700);
    await page.evaluate(() => document.querySelector('#al-done')?.click());
    await W(4500); await r.end(); await browser.close();
  }
})();
