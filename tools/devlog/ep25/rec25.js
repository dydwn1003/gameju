// 25편 녹화: 낚시꾼 → 전설 출몰 → 미끼 → 이무기 · 한 번 더 → 낚시왕 순위 · 우편 → 현상수배
// 강조 네모 좌표는 녹화 때 getBoundingClientRect 로 재서 rec/rects.json 에 저장 (405×720 기준)
const { open, closeAll, tp, autoReel } = require('./rec_lib');
const fs = require('fs');
const W = ms => new Promise(r => setTimeout(r, ms));
function recorder(page, name) {
  const dir = `rec/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let stop = false, n = 0; const t0 = Date.now();
  const loop = (async () => { while (!stop) { const f = `${dir}/${String(n).padStart(4, '0')}.jpg`; try { await page.screenshot({ path: f, type: 'jpeg', quality: 92 }); n++; } catch (e) {} } })();
  return { async end() { stop = true; await loop; const s = (Date.now() - t0) / 1000; fs.writeFileSync(`${dir}/info.json`, JSON.stringify({ n, s })); console.log(name, n, 'frames', s, 's'); } };
}
const NOAD = '#fev-ad em,#btn-boost em,.sbtn em{display:none!important}';
const R = {};
const rect = (page, key, fn) => page.evaluate(fn).then(v => { R[key] = v; return v; });
const bx = sel => { const e = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!e) return null; const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; };
// 이 함수 안에서 쓰기 위해 문자열로 넘김
const BX = 'const bx=' + bx.toString() + ';';
const setT = (page, h, m, s) => page.evaluate(([h, m, s]) => { const KST = 9 * 3600e3, t = Date.now(), d = new Date(t + KST); const base = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m, s) - KST; window.__tShift = (window.__tShift || 0) + (base - t); localStorage.setItem('fevshift', String(window.__tShift)); FishEv.refresh(true); }, [h, m, s]);
(async () => {
  const { browser, page } = await open('#vet'); await W(1500); await closeAll(page);
  await page.addStyleTag({ content: NOAD });
  await tp(page, 'ev_fakes'); await W(300);
  // 0) 마을
  await setT(page, 21, 50, 0); await W(800);
  { const r = recorder(page, 'town'); await W(3200); await r.end(); }
  // 1) 낚시꾼 창 → 전설 출몰 (출몰 전)
  await tp(page, 'ev_fish'); await W(1200);
  await rect(page, 'fisher_ev', new Function(BX + "const e=[...document.querySelectorAll('#modal.on button')].find(b=>/전설 출몰/.test(b.textContent));return bx(e);"));
  { const r = recorder(page, 'fisher'); await W(2200); await page.click('#fev-open'); await W(2600); await r.end(); }
  await rect(page, 'pre_clk', new Function(BX + "return bx(document.querySelector('#fev-clk').parentElement);"));
  await closeAll(page); await W(300);
  // 2) 출몰 시작 (22:00) · 미끼
  await setT(page, 22, 0, 5); await W(1500);
  await tp(page, 'ev_fish'); await W(1000); await page.click('#fev-open'); await W(1800);
  await rect(page, 'live_clk', new Function(BX + "return bx(document.querySelector('#fev-clk')?.parentElement||[...document.querySelectorAll('#modal.on .fs-top span')][0]);"));
  await rect(page, 'cast_h', new Function(BX + "return bx('.fev-cast[data-bait=\"h\"]');"));
  await rect(page, 'cast_n', new Function(BX + "return bx('.fev-cast[data-bait=\"h\"] em');"));
  await rect(page, 'ad', new Function(BX + "return bx('#fev-ad');"));
  await rect(page, 'feed', new Function(BX + "const e=[...document.querySelectorAll('#modal.on *')].filter(x=>/이무기/.test(x.textContent)&&/낚았어요/.test(x.textContent)).sort((a,b)=>a.textContent.length-b.textContent.length)[0];return bx(e);"));
  R.cast_txt = await page.evaluate(() => document.querySelector('.fev-cast[data-bait="h"]').textContent.trim());
  { const r = recorder(page, 'live'); await W(4500); await r.end(); }
  // 3) 던지기 → 이무기 → 한 번 더 던지기
  await page.evaluate(() => window.__forceIm = 1);
  { const r = recorder(page, 'cast');
    await page.click('.fev-cast[data-bait="h"]');
    for (let i = 0; i < 80; i++) { await W(80); const t = await page.evaluate(() => document.querySelector('#modal.on')?.textContent || ''); if (/지금 당겨/.test(t)) break; }
    await W(250); await page.click('#fs-pull'); await autoReel(page);
    for (let i = 0; i < 100; i++) { await W(100); const t = await page.evaluate(() => document.querySelector('#modal.on h2')?.textContent || ''); if (/이무기/.test(t)) break; }
    await W(3800); await r.end(); }
  await rect(page, 'again', new Function(BX + "const e=[...document.querySelectorAll('#modal.on button')].find(b=>/한 번 더/.test(b.textContent));return bx(e);"));
  R.again_txt = await page.evaluate(() => [...document.querySelectorAll('#modal.on button')].find(b => /한 번 더/.test(b.textContent))?.textContent.trim());
  // 4) 오늘의 낚시왕
  await closeAll(page); await tp(page, 'ev_fish'); await W(1000); await page.click('#fev-open'); await W(1200);
  await page.click('#fev-rk'); await W(1500);
  await rect(page, 'rk_desc', new Function(BX + "const e=[...document.querySelectorAll('#modal.on *')].filter(x=>/가장 큰/.test(x.textContent)).sort((a,b)=>a.textContent.length-b.textContent.length)[0];return bx(e);"));
  await rect(page, 'rk_settle', new Function(BX + "const e=[...document.querySelectorAll('#modal.on *')].filter(x=>/22:31/.test(x.textContent)).sort((a,b)=>a.textContent.length-b.textContent.length)[0];return bx(e);"));
  await rect(page, 'rk_top', new Function(BX + "const rs=[...document.querySelectorAll('#modal.on .rk-row, #modal.on li, #modal.on .row')];const a=rs[0],b=rs[Math.min(rs.length-1,9)];if(!a)return null;const A=a.getBoundingClientRect(),B=b.getBoundingClientRect();return [A.x,A.y,A.width,B.bottom-A.y,rs.length];"));
  R.rk_html = await page.evaluate(() => document.querySelector('#modal.on').innerHTML.slice(0, 1500));
  { const r = recorder(page, 'rank'); await W(3000); await page.evaluate(() => { const l = document.querySelector('#modal.on .rk-list, #modal.on .list, #modal.on ul'); if (l) l.scrollTo({ top: 200, behavior: 'smooth' }); }); await W(1500); await r.end(); }
  // 5) 정산 우편
  await closeAll(page); await W(300);
  await setT(page, 22, 31, 0); await W(800);
  { const r = recorder(page, 'mail'); await tp(page, 'ev_settle'); await W(4500); await r.end(); }
  R.mail_txt = await page.evaluate(() => document.querySelector('#modal.on')?.innerText.slice(0, 600));
  await rect(page, 'mail_k', new Function(BX + "const e=[...document.querySelectorAll('#modal.on *')].filter(x=>/낚시왕/.test(x.textContent)&&/위/.test(x.textContent)).sort((a,b)=>a.textContent.length-b.textContent.length)[0];return bx(e);"));
  // 6) 현상수배
  await closeAll(page); await W(300); await setT(page, 22, 5, 0); await W(500);
  await tp(page, 'ev_fish'); await W(1000); await page.click('#fev-open'); await W(1200);
  await page.click('#fev-bty'); await W(1500);
  await rect(page, 'bt_desc', new Function(BX + "const e=[...document.querySelectorAll('#modal.on p, #modal.on .mute')].find(x=>/10명/.test(x.textContent));return bx(e);"));
  await rect(page, 'bt_rows', new Function(BX + "const rs=[...document.querySelectorAll('#modal.on *')].filter(x=>/^(A|S|SS)\\s/.test(x.textContent.trim())&&x.children.length<8&&x.getBoundingClientRect().height>30&&x.getBoundingClientRect().height<80);rs.sort((a,b)=>a.getBoundingClientRect().y-b.getBoundingClientRect().y);return rs.map(x=>bx(x));"));
  R.bt_txt = await page.evaluate(() => document.querySelector('#modal.on')?.innerText.slice(0, 600));
  { const r = recorder(page, 'bounty'); await W(4200); await r.end(); }
  fs.writeFileSync('rec/rects.json', JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1).slice(0, 3000));
  await browser.close();
})();
