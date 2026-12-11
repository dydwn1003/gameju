// 지역 의뢰 · 지역 도감 창 4개 언어 확인: node rqlang.js <game.html> <출력 폴더>  (의뢰판 · 부탁하는 사람 · 랜드마크 · 지역 도감)
const { chromium } = require('playwright'); const path = require('path');
const { closeAll } = require('/home/user/gameju/tools/maps/rec_lib.js');
const GAME = process.argv[2], OUT = process.argv[3];
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { window.__TEST = 1; try { localStorage.clear(); } catch (e) {} });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto('file://' + path.resolve(GAME) + '#vet'); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: '#tp{display:none!important}#toasts{display:none!important}' });
  await p.evaluate(() => { document.querySelectorAll('body > button').forEach(b => { if (b.textContent.trim() === '🛠') b.remove(); }); Winter.active = () => false; Scene.setXmas(false); BAL.mapsOn = 1; });
  await closeAll(p, 10);
  const over = () => p.evaluate(() => { const bad = []; const root = document.querySelector('.modal') || document.body; const R = root.getBoundingClientRect();
    root.querySelectorAll('*').forEach(e => { if (!e.offsetParent || !e.textContent.trim()) return; const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'visible' && e.children.length === 0) bad.push('clip:' + e.textContent.trim().slice(0, 30));
      if (r.right > R.right + 1 || r.left < R.left - 1) bad.push('out:' + e.textContent.trim().slice(0, 30)); });
    return [...new Set(bad)].slice(0, 6); });
  const shots = [];
  for (const lg of ['ko', 'en', 'ja', 'zh']) {
    await p.evaluate(lg => I18N.choose(lg), lg); await p.waitForTimeout(400); await closeAll(p, 4);
    await p.evaluate(() => { Game.S.rank = RANKS.findIndex(r => r.region === 2); Game.S.reborn = 0; Scene.setReborn(0); Game.apply(); Life.ensure(); Game.S.rq = null; Life.rqNow(); Life.qEvent('soul', 40); });
    await p.waitForTimeout(500);
    await p.evaluate(() => Scene._t().hooks.poi('board')); await p.waitForTimeout(500); console.log(lg, 'board', await over()); await p.screenshot({ path: path.join(OUT, `_l_${lg}_1.png`), scale: 'css' }); await closeAll(p, 4);
    await p.evaluate(() => { const n = Scene._t().NPCS.find(x => x.rn && x.rn.k === 0); const im = document.createElement('canvas'); im.width = 16; im.height = 20; Scene._t().hooks.poi('rnpc', Object.assign({ img: im }, n.rn)); }); await p.waitForTimeout(500); console.log(lg, 'npc', await over()); await p.screenshot({ path: path.join(OUT, `_l_${lg}_2.png`), scale: 'css' }); await closeAll(p, 4);
    await p.evaluate(() => { Game.S.rank = RANKS.findIndex(r => r.region === 5); Game.S.reborn = 1; Scene.setReborn(1); Game.apply(); }); await p.waitForTimeout(500);
    await p.evaluate(() => Scene._t().hooks.poi('rlm', { key: 'w1falls' })); await p.waitForTimeout(500); console.log(lg, 'lm', await over()); await p.screenshot({ path: path.join(OUT, `_l_${lg}_3.png`), scale: 'css' }); await closeAll(p, 4);
    await p.evaluate(() => { const t = document.querySelector('[data-tab="life"]'); t && t.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('[data-sub="dex"]'); b && b.click(); }); await p.waitForTimeout(400);
    await p.evaluate(() => { const e = document.querySelector('[data-rdx="1_4"]') || document.querySelector('[data-rdx]'); e.click(); }); await p.waitForTimeout(500);
    console.log(lg, 'dex', await over()); await p.screenshot({ path: path.join(OUT, `_l_${lg}_4.png`), scale: 'css' }); await closeAll(p, 4);
  }
  await b.close(); })();
