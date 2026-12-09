// 카페 공지 1.1.1 캡처: node cap.js → shots/*.png (810×1440)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const URL = 'file://' + path.resolve(__dirname, 'game.html');
const W = ms => new Promise(r => setTimeout(r, ms));
const HIDE = '#tp{display:none!important}#btn-boost em,.sbtn em{display:none!important}#fev-ad{display:none!important}.toast,#toast,#toasts{display:none!important}';
const HIDE_PAY = '[data-bait="y"],#fev-again-y,#fev-shop{display:none!important}';
fs.mkdirSync('shots', { recursive: true });
async function open(hash, pay) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('c0')) { localStorage.clear(); sessionStorage.setItem('c0', 1); } } catch (e) {} window.__TEST = 1; });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('PAGEERR', e.message));
  await page.goto(URL + (hash || '')); await W(1500);
  await page.addStyleTag({ content: HIDE + (pay ? '' : HIDE_PAY) });
  await page.evaluate(() => document.querySelectorAll('body > button').forEach(b => { if (b.textContent.trim() === '🛠') b.remove(); }));
  return { browser, page };
}
async function closeAll(page, n = 6) {
  for (let i = 0; i < n; i++) {
    const did = await page.evaluate(() => {
      const m = document.querySelector('#modal.on, #promo.on'); if (!m) return false;
      const b = [...m.querySelectorAll('button')].find(b => /닫기|확인|나중에|좋아요|받기|다음/.test(b.textContent));
      if (b) { b.click(); return true; } if (window.UI && UI.closeModal) UI.closeModal(); return true;
    });
    if (!did) return; await W(500);
  }
}
async function tp(page, r) { await page.evaluate(r => { const t = UI.toast; UI.toast = () => {}; try { document.querySelector(`#tp [data-r="${r}"]`).click(); } finally { setTimeout(() => UI.toast = t, 50); } }, r); }
const shot = async (page, n) => {
  const r = await page.evaluate(() => { const m = document.querySelector('#modal.on .mbox'); if (!m) return null; const b = m.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
  fs.writeFileSync(`shots/${n}.json`, JSON.stringify(r)); await page.screenshot({ path: `shots/${n}.png` }); };
async function autoReel(page) {
  await page.evaluate(() => { let cd = 0; window.__ar = setInterval(() => {
    const z = document.getElementById('fs-zone'), m = document.getElementById('fs-mk'), b = document.getElementById('fs-pull');
    if (!z || !m || !b || !/멈춰/.test(b.textContent) || Date.now() < cd) return;
    const zl = parseFloat(z.style.left), zw = parseFloat(z.style.width), ml = parseFloat((m.style.left.match(/calc\(([\d.]+)%/) || m.style.left.match(/([\d.]+)%/) || [0, -99])[1]);
    if (ml > zl + zw * 0.3 && ml < zl + zw * 0.7) { b.click(); cd = Date.now() + 350; } }, 8); });
}
(async () => {
  const which = process.argv[2] || 'all', on = k => which === 'all' || which === k;
  if (on('fish')) {
    const { browser, page } = await open('#vet');
    await closeAll(page); await tp(page, 'ev_fakes'); await tp(page, 'ev_start'); await tp(page, 'ev_h'); await W(7000);
    await tp(page, 'ev_fish'); await W(1200); await shot(page, 'fisher');
    await page.click('#fev-open'); await W(1800); await shot(page, 'legend');
    await page.evaluate(() => window.__forceIm = 1);
    await page.click('.fev-cast[data-bait="h"]');
    for (let i = 0; i < 80; i++) { await W(80); const t = await page.evaluate(() => document.querySelector('#modal.on')?.textContent || ''); if (/지금 당겨/.test(t)) break; }
    await W(250); await page.click('#fs-pull'); await autoReel(page);
    for (let i = 0; i < 120; i++) { await W(100); const t = await page.evaluate(() => document.querySelector('#modal.on h2')?.textContent || ''); if (/이무기/.test(t)) break; }
    await W(1800); await shot(page, 'imugi');
    await closeAll(page); await tp(page, 'ev_fish'); await W(900);
    await page.click('#fev-rk'); await W(2500); await shot(page, 'rank');
    await closeAll(page); await tp(page, 'ev_fish'); await W(900);
    await page.click('#fev-bty'); await W(2500); await shot(page, 'bounty');
    await browser.close();
  }
  if (on('newbie')) {
    const { browser, page } = await open('');
    await page.evaluate(() => { localStorage.setItem('jeoseung_v1', JSON.stringify({ kind: 'm', name: '저승이', nickSet: true, tut: 'done', otut: 'done', story: { ch: 1, q: 0, intro: true }, noticeHide: Date.now() + 864e5, noticeMute: 9e15, rank: 0, reborn: 0, jade: 100, tickets: 1, souls: 500, newbie: 1, created: Date.now(), rmGuide: { rooms: 1, riddle: 1 } })); });
    await page.reload(); await W(1500);
    await page.addStyleTag({ content: HIDE + HIDE_PAY });
    await page.evaluate(() => document.querySelectorAll('body > button').forEach(b => { if (b.textContent.trim() === '🛠') b.remove(); }));
    await page.evaluate(() => [...document.querySelectorAll('#modal.on *')].find(e => /게스트로 시작/.test(e.textContent) && e.children.length < 2)?.click()); await W(900);
    await page.evaluate(() => { const i = document.querySelector('#modal.on input'); if (i) { i.value = '저승이'; i.dispatchEvent(new Event('input', { bubbles: true })); } const g = document.querySelector('#modal.on #go, #modal.on button.go, #modal.on [id$=go]'); if (g) g.click(); });
    await W(1200); await closeAll(page); await W(500);
    await page.evaluate(() => { Game.S.newbie = 1; Game.S.tickets = 1; delete Game.S.fpet; Game.S.name = '저승이'; try { Game.festStart && Game.festStart(); } catch (e) {} Game.save(); });
    await page.evaluate(() => UI._festStart()); await W(1800); await shot(page, 'fest');
    await closeAll(page); await W(600); await shot(page, 'festchip');
    await page.evaluate(() => document.querySelector('[data-tab="grow"]').click()); await W(200);
    await page.evaluate(() => document.querySelector('[data-tab="pet"]').click()); await W(900);
    await page.evaluate(() => document.querySelector('[data-pull="ticket10"]').click()); await W(6000); await shot(page, 'pull10');
    await page.evaluate(() => document.querySelector('#ga-close')?.click()); await W(400); await closeAll(page);
    await page.evaluate(() => UI._nb()); await W(1500); await shot(page, 'nb');
    await browser.close();
  }
  if (on('star')) {
    const { browser, page } = await open('#vet');
    await closeAll(page); await tp(page, 'rb'); await W(800); await closeAll(page); await W(1000);
    const r = await page.evaluate(() => { const b = document.querySelector('#me-card').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
    await shot(page, 'prof'); fs.writeFileSync('shots/prof.json', JSON.stringify(r));
    await browser.close();
  }
  if (on('tower')) {
    const { browser, page } = await open('#vet');
    await closeAll(page); await tp(page, 'mug'); await W(300);
    await page.evaluate(() => UI._tw()); await W(1200); await shot(page, 'towerwin');
    await page.click('#tw-go'); await W(700);
    await page.evaluate(() => document.querySelector('#al-done')?.click());
    await W(3500); await shot(page, 'tower31');
    await browser.close();
  }
  if (on('shop')) {
    const { browser, page } = await open('#vet', true);
    await closeAll(page); await tp(page, 'ev_start'); await W(1500);
    await tp(page, 'ev_fish'); await W(900); await page.click('#fev-open'); await W(1500);
    await page.click('#fev-shop'); await W(1500); await shot(page, 'baitshop');
    await closeAll(page); await W(500);
    await tp(page, 'ev_fp'); await W(1500); await shot(page, 'fpass');
    await browser.close();
  }
})();
