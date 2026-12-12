// 버튼 전수 점검: 창 · 메뉴마다 눌리는 요소를 모두 찾아 크기 · 가려짐 · 겹침을 재고, 하나씩 실제 마우스로 눌러 반응을 본다.
//  SMALL  터치 영역이 작음 (짧은 변 < 30px · 44px 미만은 수만 셈)      COVER  가운데가 다른 요소에 가려 안 눌림
//  LAP    눌리는 요소끼리 겹침                                           NOREACT 눌러도 아무 변화 · 소리 없음
//  DISREACT 비활성인데 반응                                              ERR    콘솔 오류
// 사용: node tools/qa/btn_audit.js <hooks 붙은 시험 페이지> [출력 폴더] [lang] [W] [H] [only]      (window.__TEST=1 · 서버 연결 없음)
const { open, closeAll } = require('./lib.js');
const fs = require('fs');
const [file, out = '', LANG = 'ko', W = '390', H = '780', ONLY = ''] = process.argv.slice(2);
const tabOpen = t => `(() => { const b = document.querySelector('#tabs [data-tab="${t}"]'); if (!document.getElementById('sheet').classList.contains('open') || !b.classList.contains('on')) b.click(); })()`;
// [이름, 여는 코드, 담는 곳 선택자, 누르지 않고 재기만 할지]
const WINS = [
  ['goal_menu', `document.getElementById('btn-goal').click()`, '#modal.on'],
  ['goal_daily', `document.getElementById('btn-goal').click(); setTimeout(() => document.querySelector('#modal.on [data-gt="day"]').click(), 350)`, '#modal.on'],
  ['goal_collect', `document.getElementById('btn-goal').click(); setTimeout(() => document.querySelector('#modal.on [data-gt="star"]').click(), 350)`, '#modal.on'],
  ['ql_main', `UI._qlist('main')`, '#modal.on'], ['ql_day', `UI._qlist('day')`, '#modal.on'], ['ql_run', `UI._qlist('run')`, '#modal.on'],
  ['chal_menu', `document.querySelector('#g-chal .mg-btn').click()`, '#g-chal'],
  ['region_drop', `document.getElementById('region').click()`, '#rgdrop'],
  ['board', `document.getElementById('btn-quest').click()`, '#modal.on'],
  ['settings', `document.getElementById('btn-set').click()`, '#modal.on'],
  ['news', `document.getElementById('btn-set').click(); setTimeout(() => document.getElementById('s-news').click(), 350)`, '#modal.on, #promo.on'],
  ['fish', `UI._fish()`, '#modal.on'], ['fish_ev', `UI._ev()`, '#modal.on'], ['bounty', `UI._bounty()`, '#modal.on'], ['fish_dex', `UI._dex()`, '#modal.on'],
  ['rank', `UI._rank()`, '#modal.on'], ['tower', `document.querySelector('#g-chal .mg-btn').click(); setTimeout(() => document.getElementById('btn-tower').click(), 300)`, '#modal.on'],
  ['wpack', `UI._iap('wp1')`, '#modal.on'], ['starter', `UI._iap('starter')`, '#modal.on'],
  ['mail', `document.getElementById('btn-mail').click()`, '#modal.on'], ['notice', `document.getElementById('btn-notice').click()`, '#modal.on'],
  ['me', `document.getElementById('me-card').click()`, '#modal.on'], ['attend', `(document.getElementById('btn-attend')).click()`, '#modal.on'],
  ['hud', ``, '#hud'], ['side', ``, '#side'],
  ...['grow', 'minion', 'life', 'pet', 'rank', 'shop'].map(t => ['tab_' + t, tabOpen(t), '#panel']),
];
(async () => {
  const { b, page: p, errs } = await open(file, { hash: '#vet', lang: LANG, w: +W, h: +H });
  if (out) fs.mkdirSync(out, { recursive: true });
  await closeAll(p);
  await p.evaluate(() => { const s = Game.S; s.reborn = Math.max(s.reborn || 0, 2); s.tut = 'done'; s.festUntil = 0; if (s.story) s.story.intro = true; s.jade = 5000; Game.save(); window.__snd = 0; const o = Sound.play; Sound.play = function () { window.__snd++; return o.apply(this, arguments); }; });
  await p.waitForTimeout(500); await closeAll(p);
  const reset = async () => { await p.evaluate(() => { document.querySelectorAll('.mgrp.open').forEach(x => x.classList.remove('open')); const d = document.getElementById('rgdrop'); if (d) document.getElementById('region').click(); document.querySelectorAll('#toasts .toast').forEach(t => t.remove()); const g = document.getElementById('guide'); if (g) g.remove(); const ex = [...document.querySelectorAll('#hud button, #stage button')].find(b => b.offsetParent && /나가기|Leave|Exit|出る|离开|退出/.test(b.textContent)); if (ex) ex.click(); }); for (let k = 0; k < 12; k++) { const m = await p.evaluate(() => { const ok = document.getElementById('mem-ok'); if (ok) { ok.click(); return 1; } const t = document.querySelector('.tk-bg'); if (t) { (document.querySelector('.tk-skip') || t).click(); return 1; } return 0; }); if (!m) break; await p.waitForTimeout(250); } await closeAll(p, 6); };
  const list = sel => p.evaluate(sel => {
    const roots = [...document.querySelectorAll(sel)]; const seen = new Set(), o = [];
    for (const R of roots) for (const e of R.querySelectorAll('*')) {
      const cs = getComputedStyle(e); const tag = e.tagName === 'BUTTON' || e.classList.contains('btn') || e.classList.contains('x') || e.hasAttribute('data-act') || (cs.cursor === 'pointer' && getComputedStyle(e.parentElement).cursor !== 'pointer');
      if (!tag || seen.has(e)) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
      if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;   // 스크롤 밖은 건너뜀
      // 스크롤 상자에 잘려 안 보이는 것도 건너뜀
      let clip = false; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const ac = getComputedStyle(a); if (/auto|scroll|hidden/.test(ac.overflowY)) { const ar = a.getBoundingClientRect(); if (r.top + r.height / 2 < ar.top || r.top + r.height / 2 > ar.bottom) { clip = true; break; } } }
      if (clip) continue; seen.add(e);
      const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)); const top = document.elementFromPoint(cx, cy);
      o.push({ t: (e.id ? '#' + e.id + ' ' : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] + ' ' : '') + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 22), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), cx, cy, dis: !!e.disabled || cs.pointerEvents === 'none', cover: !(top && (e === top || e.contains(top) || top.contains(e))) ? (top ? (top.id ? '#' + top.id : '.' + String(top.className).split(' ')[0]) : 'none') : '' });
    }
    return o;
  }, sel);
  const sig = () => p.evaluate(() => { const g = s => [...document.querySelectorAll(s)].map(e => e.className + '|' + e.innerText).join('¶'); return [g('#modal'), g('#promo'), g('#toasts'), g('#panel'), g('#sheet'), g('#rgdrop'), g('.mgrp.open'), g('#tut'), g('#guide'), document.body.className, (typeof regionNow === 'function' ? regionNow().key : ''), location.hash].join('§').replace(/\d/g, ''); });
  const tot = { wins: 0, btn: 0, click: 0, small: 0, u44: 0, cover: 0, lap: 0, noreact: 0, disreact: 0 }; const bad = [];
  for (const [name, code, sel, measureOnly] of WINS) {
    if (ONLY && !ONLY.split(',').includes(name)) continue;
    const openW = async () => { await reset(); if (code) { try { await p.evaluate(code); } catch (e) { return false; } } await p.waitForTimeout(code ? 900 : 200); return true; };
    if (!(await openW())) { bad.push(`OPENFAIL ${name}`); continue; }
    const L = await list(sel); if (!L.length) { bad.push(`EMPTY ${name}`); continue; }
    tot.wins++; tot.btn += L.length; if (out) await p.screenshot({ path: `${out}/${name}_${LANG}_${W}.png` });
    L.forEach(e => { if (Math.min(e.w, e.h) < 30) { tot.small++; bad.push(`SMALL ${name} ${e.w}x${e.h} ${e.t}`); } else if (Math.min(e.w, e.h) < 44) tot.u44++; if (e.cover) { tot.cover++; bad.push(`COVER ${name} ${e.t} ← ${e.cover}`); } });
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], c = L[j]; const ix = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), iy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y); if (ix > 3 && iy > 3) { const inA = c.x >= a.x - 1 && c.y >= a.y - 1 && c.x + c.w <= a.x + a.w + 1 && c.y + c.h <= a.y + a.h + 1, inC = a.x >= c.x - 1 && a.y >= c.y - 1 && a.x + a.w <= c.x + c.w + 1 && a.y + a.h <= c.y + c.h + 1; if (!inA && !inC) { tot.lap++; bad.push(`LAP ${name} [${a.t}] × [${c.t}] ${ix}x${iy}`); } } }
    if (measureOnly) continue;
    for (let i = 0; i < L.length; i++) {
      if (i) { if (!(await openW())) break; }
      const L2 = await list(sel); const e = L2[i]; if (!e || e.cover) continue;
      const s0 = await sig(), n0 = await p.evaluate(() => window.__snd), e0 = errs.length;
      await p.mouse.click(e.cx, e.cy); await p.waitForTimeout(450); tot.click++;
      const s1 = await sig(), n1 = await p.evaluate(() => window.__snd); const react = s0 !== s1 || n1 > n0;
      if (!e.dis && !react) { tot.noreact++; bad.push(`NOREACT ${name} ${e.t}`); }
      if (e.dis && s0 !== s1) { tot.disreact++; bad.push(`DISREACT ${name} ${e.t}`); }
      if (errs.length > e0) bad.push(`ERR ${name} ${e.t} ${errs.slice(e0).join(' / ').slice(0, 160)}`);
    }
  }
  bad.forEach(x => console.log(x));
  console.log('SUM', JSON.stringify(tot), 'ERRORS', errs.length);
  await b.close();
})();
