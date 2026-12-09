const { open, closeAll, tp, autoReel } = require('./rec_lib');
const fs = require('fs');
function recorder(page, name) {
  const dir = `rec/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let stop = false, n = 0; const t0 = Date.now(); const log = [];
  const loop = (async () => { while (!stop) { const t = Date.now() - t0; const f = `${dir}/${String(n).padStart(4, '0')}.jpg`; try { await page.screenshot({ path: f, type: 'jpeg', quality: 92 }); log.push([f, t]); n++; } catch (e) {} } })();
  return { async end() { stop = true; await loop; fs.writeFileSync(`${dir}/log.json`, JSON.stringify(log)); console.log(name, n, 'frames', (Date.now() - t0) / 1000, 's'); } };
}
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { browser, page } = await open('#vet'); await W(1500); await closeAll(page);
  await tp(page, 'ev_fakes'); await tp(page, 'ev_start'); await tp(page, 'ev_h'); await W(7000);
  await tp(page, 'ev_fish'); await W(1200);
  await page.click('#fev-open'); await W(1800);
  await page.evaluate(() => window.__forceIm = 1);
  await page.click('.fev-cast[data-bait="h"]');
  for (let i = 0; i < 80; i++) { await W(80); const t = await page.evaluate(() => document.querySelector('#modal.on')?.textContent || ''); if (/지금 당겨/.test(t)) break; }
  await W(250); await page.click('#fs-pull'); await autoReel(page);
  for (let i = 0; i < 100; i++) { await W(100); const t = await page.evaluate(() => document.querySelector('#modal.on h2')?.textContent || ''); if (/이무기/.test(t)) break; }
  await W(1500);
  await closeAll(page); await tp(page, 'ev_fish'); await W(1000);
  const r2 = recorder(page, 'rank'); await page.click('#fev-rk'); await W(4200); await r2.end();
  // 6환 ★
  await closeAll(page); await W(300);
  await tp(page, 'rb'); await W(800); await closeAll(page); await W(800);
  await page.evaluate(() => { try { Game.save(); } catch (e) {} });
  const r3 = recorder(page, 'star'); await W(1800);
  await tp(page, 'ev_fish'); await W(700); await page.click('#fev-rk'); await W(3000); await r3.end();
  await page.screenshot({ path: 'star_last.png' });
  await browser.close();
})();
