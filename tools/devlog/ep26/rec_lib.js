const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, 'game.html');
const HIDE = `#tp{display:none!important}[data-bait="y"],#fev-again-y,#fev-shop{display:none!important}`;
async function open(hash, opts = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 2, hasTouch: false });
  await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('c0')) { localStorage.clear(); sessionStorage.setItem('c0', 1); } } catch (e) {} });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('PAGEERR', e.message));
  await page.goto(URL + (hash || ''));
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: HIDE });
  await page.evaluate(() => {
    document.querySelectorAll('body > button').forEach(b => { if (b.textContent.trim() === '🛠') b.remove(); });
    const clean = () => document.querySelectorAll('#modal p, #modal .mute, #modal div, #modal span, .toast, #toast').forEach(el => {
      if (el.children.length === 0 || el.tagName === 'P') { const t = el.textContent; if (/금빛|₩|월정액|구매|결제/.test(t)) el.style.visibility = 'hidden'; }
    });
    new MutationObserver(clean).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  return { browser, page };
}
module.exports = { open };
async function closeAll(page, n = 6) {
  for (let i = 0; i < n; i++) {
    const did = await page.evaluate(() => {
      const m = document.querySelector('#modal.on, #promo.on');
      if (!m) return false;
      const b = [...m.querySelectorAll('button')].find(b => /닫기|확인|나중에|좋아요|받기|다음/.test(b.textContent));
      if (b) { b.click(); return true; }
      if (window.UI && UI.closeModal) UI.closeModal(); return true;
    });
    if (!did) return;
    await page.waitForTimeout(500);
  }
}
async function tp(page, r) { await page.evaluate(r => { const t = UI.toast; UI.toast = () => {}; try { document.querySelector(`#tp [data-r="${r}"]`).click(); } finally { setTimeout(() => UI.toast = t, 50); } }, r); }
module.exports.closeAll = closeAll; module.exports.tp = tp;
async function autoReel(page) {
  await page.evaluate(() => {
    if (window.__ar) return; let cd = 0;
    window.__ar = setInterval(() => {
      const z = document.getElementById('fs-zone'), m = document.getElementById('fs-mk'), b = document.getElementById('fs-pull');
      if (!z || !m || !b || !/멈춰/.test(b.textContent)) return;
      if (Date.now() < cd) return;
      const zl = parseFloat(z.style.left), zw = parseFloat(z.style.width), ml = parseFloat((m.style.left.match(/calc\(([\d.]+)%/) || m.style.left.match(/([\d.]+)%/) || [0, -99])[1]);
      if (ml > zl + zw * 0.3 && ml < zl + zw * 0.7) { b.click(); cd = Date.now() + 350; }
    }, 8);
  });
}
module.exports.autoReel = autoReel;
