// 전체 점검 공용 도구 — 시험 페이지(tools/testpage/build.py 결과)를 연다.
// window.__TEST=1 · 서버 연결 없음(SDK 미포함) · 저장은 브라우저 localStorage 뿐.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
async function open(file, o = {}) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 780 }, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.touch, isMobile: !!o.touch });
  const maps = o.maps == null ? 1 : o.maps;
  await ctx.addInitScript(([maps, lang, keep, shop]) => {
    try {
      if (!sessionStorage.getItem('qa0')) { if (!keep) localStorage.clear(); sessionStorage.setItem('qa0', 1); }
      localStorage.setItem('tmaps', String(maps)); if (shop != null) localStorage.setItem('tshop', String(shop)); else localStorage.removeItem('tshop'); if (lang) localStorage.setItem('reaper_lang', lang);
    } catch (e) {}
  }, [maps, o.lang || '', !!o.keep, o.shop == null ? null : o.shop]);
  const page = await ctx.newPage();
  const errs = [], net = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  page.on('request', r => { const u = r.url(); if (!/^(file|data|blob):/.test(u)) net.push(u); });
  await page.goto('file://' + path.resolve(file) + (o.hash || ''));
  await page.waitForTimeout(o.wait || 2500);
  if (o.hidePanel !== false) await page.addStyleTag({ content: '#tp,#tp-tg{display:none!important}' });
  return { b, page, errs, net };
}
const modalOn = p => p.evaluate(() => !!document.querySelector('#modal.on, #promo.on'));
async function closeAll(p, n = 8) {
  for (let i = 0; i < n; i++) {
    const did = await p.evaluate(() => {
      const ca = document.getElementById('cafe-ask'); if (ca) { ca.remove(); return true; }
      if (document.querySelector('.tk-bg')) { document.getElementById('promo').click(); return true; }
      const m = document.querySelector('#promo.on') || document.querySelector('#modal.on');
      if (!m) return false;
      const b = m.querySelector('[data-act="close"]') || m.querySelector('.x') || [...m.querySelectorAll('button')].find(b => /닫기|확인|나중에|받기|좋아요|Close|OK/.test(b.textContent));
      if (b) { b.click(); return true; }
      m.classList.remove('on'); return true;
    });
    if (!did) return; await p.waitForTimeout(350);
  }
}
// 화면 위 요소가 실제로 눌릴 수 있는지(가장 위에 있는지) 확인
const hitTop = (p, sel) => p.evaluate(sel => {
  const e = document.querySelector(sel); if (!e) return 'none';
  const r = e.getBoundingClientRect(); if (!r.width || !r.height) return 'zero';
  const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return 'hidden';
  const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return t && (t === e || e.contains(t)) ? 'top' : 'covered:' + (t ? (t.id || t.className || t.tagName) : 'null');
}, sel);
const shot = async (p, dir, n) => { if (!dir) return; fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, n + '.png') }); };
module.exports = { open, closeAll, modalOn, hitTop, shot };
