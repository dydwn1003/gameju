// 전체 점검 공용 도구 — 시험 페이지(tools/testpage/build.py 결과)를 연다.
// window.__TEST=1 · 서버 연결 없음(SDK 미포함) · 저장은 브라우저 localStorage 뿐.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
async function open(file, o = {}) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 780 }, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.touch, isMobile: !!o.touch });
  const maps = o.maps == null ? 1 : o.maps;
  // 처음 한 번만 저장 비우기: 표시는 localStorage 에 이번 실행 번호로 (file:// 에서 sessionStorage 가 새로고침 때 가끔 비어
  // 저장 전체가 지워지던 것 — shop.js '새로고침 뒤에도 1개' 단계 간헐 실패 원인)
  const run = String(Date.now()) + Math.random();
  await ctx.addInitScript(([maps, lang, keep, shop, run]) => {
    try {
      if (window.name !== 'qa' + run) { if (!keep) localStorage.clear(); localStorage.setItem('qa0', run); window.name = 'qa' + run; }   // 처음 문서에서만 비움: window.name 은 새로고침 뒤에도 남음 (file:// localStorage 가 새로고침 직후 잠깐 비어 보여 전체를 지우던 문제)
      localStorage.setItem('tmaps', String(maps)); if (shop != null) localStorage.setItem('tshop', String(shop)); else localStorage.removeItem('tshop'); if (lang) localStorage.setItem('reaper_lang', lang);
    } catch (e) {}
  }, [maps, o.lang || '', !!o.keep, o.shop == null ? null : o.shop, run]);
  // 시험 패널 숨김은 새로고침 뒤에도 유지 (travel.js 등에서 새로고침 후 패널이 지역 이름표 클릭을 가로채던 불안정 원인)
  if (o.hidePanel !== false) await ctx.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#tp,#tp-tg{display:none!important}'; document.head.appendChild(s); }); });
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
// 새로고침 뒤 저장을 다 불러올 때까지 기다림 (고정 대기만 하면 무거울 때 빈 상태를 읽어 간헐 실패)
const ready = (p, ms = 20000) => p.waitForFunction(() => { const L = document.getElementById('loading'); return typeof Game !== 'undefined' && Game.S && Game.S.kind && document.getElementById('cv') && (!L || !L.isConnected || getComputedStyle(L).display === 'none' || L.classList.contains('out') || +getComputedStyle(L).opacity === 0); }, null, { timeout: ms, polling: 250 }).catch(() => {});
// 새로고침: file:// 에서는 새로고침 직후 localStorage 가 가끔 통째로 비어 보인다(크로미움 · 실제 기기와 무관).
// 새로고침 직전 저장 내용을 기억해 두고, 새 문서가 비어 있을 때만 그대로 되돌려 놓는다 (저장이 남아 있으면 건드리지 않음).
let _rl = 0;
async function reload(page, wait) {
  const n = ++_rl;
  const snap = await page.evaluate(n => { localStorage.setItem('qaSnap', String(n)); return Object.entries(localStorage); }, n);
  await page.context().addInitScript(([n, snap]) => {
    try { if ((+localStorage.getItem('qaSnap') || 0) < n) { localStorage.clear(); snap.forEach(([k, v]) => localStorage.setItem(k, v)); } } catch (e) {}
  }, [n, snap]);
  await page.reload(); await page.waitForTimeout(wait || 2600);
}
module.exports = { open, closeAll, modalOn, hitTop, shot, ready, reload };
