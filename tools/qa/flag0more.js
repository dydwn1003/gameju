// 1.1.1 과 화면별 비교 (필드 밖): 상점 · 의뢰판 · 도감 · 설정 · 낚시 · 내 정보
// ① 대개편을 끈 새 페이지(fishBtn 0)와 1.1.1 페이지의 창 내용(HTML)이 같은지  ② 대개편 켬/끔/1.1.1 을 나란히 캡처
// 사용: node tools/qa/flag0more.js <새 시험 html (fishBtn 0)> <1.1.1 시험 html> <새 시험 html (기본)> <출력 폴더>
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const [NB, OLD, NEW, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const SCR = [
  ['shop', `document.querySelector('[data-tab="shop"]').click()`, '#panel'],
  ['board', `Scene._t().hooks.poi('board')`, '#modal'],
  ['dex', `document.querySelector('[data-tab="life"]').click(); setTimeout(() => { const b = document.querySelector('[data-sub="dex"]'); b && b.click(); }, 300)`, '#panel'],
  ['settings', `document.getElementById('btn-set').click()`, '#modal'],
  ['fishing', `document.querySelector('#tp [data-r="fish"]').click()`, '#modal'],
  ['myinfo', `document.getElementById('me-card').click()`, '#modal'],
];
const closeAll = async p => { for (let i = 0; i < 8; i++) { const d = await p.evaluate(() => { if (document.querySelector('.tk-bg')) { document.getElementById('promo').click(); return 1; } const m = document.querySelector('#promo.on') || document.querySelector('#modal.on'); if (!m) return 0; const b = m.querySelector('[data-act="close"]') || m.querySelector('.x'); if (b) b.click(); else m.classList.remove('on'); return 1; }); if (!d) break; await p.waitForTimeout(350); } };
const grab = async (b, f, maps, tag) => { const ctx = await b.newContext({ viewport: { width: 390, height: 780 } });
  await ctx.addInitScript(maps => { window.__TEST = 1; let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; try { localStorage.clear(); localStorage.setItem('tmaps', String(maps)); localStorage.setItem('tshop', '0'); } catch (e) {} }, maps);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(f) + '#vet'); await p.waitForTimeout(2500);
  await p.evaluate(maps => { Winter.active = () => false; Scene.setXmas(false); BAL.mapsOn = maps; }, maps); await p.addStyleTag({ content: '#tp,#tp-tg{opacity:0!important;pointer-events:none!important}' }); await closeAll(p);
  const out = {};
  for (const [n, code, sel] of SCR) { try { await p.evaluate(code); } catch (e) { out[n] = 'ERR ' + String(e).slice(0, 80); continue; } await p.waitForTimeout(1100);
    out[n] = await p.evaluate(sel => { const m = document.querySelector(sel); return m ? m.innerHTML.replace(/\d{1,2}:\d{2}(:\d{2})?/g, 'T').replace(/\d+(시간|분|초)( \d+(분|초))?/g, 'T') : 'none'; }, sel);
    await p.screenshot({ path: path.join(OUT, `${n}_${tag}.png`) }); await closeAll(p); await p.evaluate(() => { const t = document.querySelector('[data-tab="grow"], #tabs button'); t && t.click(); }); await p.waitForTimeout(300); }
  out.err = errs.join('|'); await ctx.close(); return out; };
(async () => { const b = await chromium.launch(); let bad = 0;
  const A = await grab(b, NB, 0, 'off'), B = await grab(b, OLD, 0, '111'); await grab(b, NEW, 1, 'on');
  for (const [n] of SCR) { const same = A[n] === B[n]; if (!same) { bad++; let i = 0; while (i < A[n].length && A[n][i] === B[n][i]) i++; console.log('DIFF', n, '| 새:', A[n].slice(Math.max(0, i - 60), i + 120).replace(/data:image[^"]{20,}/g, 'IMG'), '| 1.1.1:', B[n].slice(Math.max(0, i - 60), i + 120).replace(/data:image[^"]{20,}/g, 'IMG')); } else console.log('same', n, A[n].length); }
  console.log('오류', A.err || '없음', B.err || '없음'); await b.close(); console.log(bad ? 'DIFF ' + bad : 'ALL SAME'); })();
