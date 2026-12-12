// BAL.mapsOn = 0 일 때 의뢰판 · 도감 화면 · 저장(rq · rdex)이 예전과 같은지: node flag0ui.js <새 game.html> <예전 game.html>
const { chromium } = require('playwright'); const path = require('path');
const { closeAll } = require('/home/user/gameju/tools/maps/rec_lib.js');
const grab = async (b, f) => { const ctx = await b.newContext({ viewport: { width: 405, height: 720 } });
  await ctx.addInitScript(() => { window.__TEST = 1; let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; try { localStorage.clear(); localStorage.setItem('tmaps', '0'); localStorage.setItem('tshop', '0'); } catch (e) {} });   // 처음부터 꺼짐으로 열기 (켜짐으로 열린 뒤 끄면 rq · rdex 기록이 먼저 생겨 DIFF 로 보이던 것)
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(f) + '#vet'); await p.waitForTimeout(2500);
  await p.evaluate(() => { Winter.active = () => false; Scene.setXmas(false); BAL.mapsOn = 0; }); await closeAll(p, 10);
  const out = {};
  for (const rb of [0, 1]) for (const reg of [2, 5]) {
    await p.evaluate(([rb, reg]) => { Game.S.rank = RANKS.findIndex(r => r.region === reg); Game.S.reborn = rb; Scene.setReborn(rb); Game.apply(); Life.ensure(); Life.qEvent('soul', 50); Life.qEvent('tap', 5); }, [rb, reg]);
    await p.evaluate(() => Scene._t().hooks.poi('board')); await p.waitForTimeout(400);
    out[`board${rb}_${reg}`] = await p.evaluate(() => { const m = document.querySelector('.modal, #modal'); return m ? m.innerHTML.replace(/\d{1,2}:\d{2}(:\d{2})?/g, 'T') : 'none'; }); await closeAll(p, 4);
    await p.evaluate(() => { const t = document.querySelector('[data-tab="life"]'); t && t.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('[data-sub="dex"]'); b && b.click(); }); await p.waitForTimeout(400);
    out[`dex${rb}_${reg}`] = await p.evaluate(() => { const m = document.querySelector('#panel, .panel, .sheet'); return m ? m.innerHTML : 'none'; });
    out[`S${rb}_${reg}`] = await p.evaluate(() => JSON.stringify([Game.S.rq, Game.S.rdex]));
  }
  out.err = errs.join('|'); await ctx.close(); return out; };
(async () => { const b = await chromium.launch(); const A = await grab(b, process.argv[2]), B = await grab(b, process.argv[3]);
  Object.keys(A).forEach(k => { console.log(k, A[k] === B[k] ? 'same' : 'DIFF'); }); await b.close(); })();
