// 24편 P4 재녹화: 6환 프로필(prof) · 저승탑 창(towerwin) — 강조 대상 DOM 위치를 rects.json 에 기록
const { open, closeAll, tp } = require('./lib');
const fs = require('fs');
const W = ms => new Promise(r => setTimeout(r, ms));
function recorder(page, name) {
  const dir = `rec/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let stop = false, n = 0; const t0 = Date.now(); const log = [];
  const loop = (async () => { while (!stop) { const t = Date.now() - t0; const f = `${dir}/${String(n).padStart(4, '0')}.jpg`; try { await page.screenshot({ path: f, type: 'jpeg', quality: 92 }); log.push([f, t]); n++; } catch (e) {} } })();
  return { async end() { stop = true; await loop; fs.writeFileSync(`${dir}/log.json`, JSON.stringify(log)); console.log(name, n, 'frames', (Date.now() - t0) / 1000, 's'); } };
}
const rect = (page, fn) => page.evaluate(fn);
const NOAD = '#btn-boost em,.sbtn em{display:none!important}';
(async () => {
  const R = {};
  { // 6환 프로필
    const { browser, page } = await open('#vet'); await W(1500); await closeAll(page);
    await tp(page, 'rb'); await W(800); await closeAll(page); await W(800);
    await page.addStyleTag({ content: NOAD });
    R.prof_card = await rect(page, () => { const b = document.querySelector('#me-card').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
    R.prof_rbt = await rect(page, () => { const b = document.querySelector('#me-rbt').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
    R.prof_rbt_txt = await rect(page, () => document.querySelector('#me-rbt').textContent.trim());
    const r = recorder(page, 'prof'); await W(3500); await r.end(); await browser.close();
  }
  { // 저승탑 창
    const { browser, page } = await open('#vet'); await W(1500); await closeAll(page);
    await page.addStyleTag({ content: NOAD });
    await tp(page, 'mug'); await W(300);
    await page.evaluate(() => UI._tw()); await W(1200);
    R.tw_row = await rect(page, () => {
      const c = [...document.querySelectorAll('#modal *')].filter(e => /무간지옥/.test(e.textContent) && /60/.test(e.textContent) && !/도전/.test(e.textContent));
      c.sort((a, b) => a.textContent.length - b.textContent.length); const e = c[0];
      const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height, e.tagName, e.textContent.trim().slice(0, 40)];
    });
    R.tw_go = await rect(page, () => { const b = document.querySelector('#tw-go').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
    const r = recorder(page, 'towerwin'); await W(3500); await r.end(); await browser.close();
  }
  fs.writeFileSync('rec/rects_p4.json', JSON.stringify(R, null, 1)); console.log(JSON.stringify(R));
})();
