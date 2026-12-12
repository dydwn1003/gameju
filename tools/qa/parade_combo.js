// 백귀야행 콤보 측정: 귀신이 보이면 바로 누르는 자동 플레이 (PAN=1 이면 화면 밖 귀신 쪽으로 화면을 끌어 찾아감)
// node tools/qa/parade_combo.js <시험 페이지> <maps 0|1> <[[환,계급],...]> [판 수] [누르기 간격 ms]
// usage: node meas.js <html> <maps 0|1> <cfgs json [[rb,rank],...]> <runs> <tapMs>
const { open, closeAll } = require('./lib.js');
const [FILE, MAPS, CFG, RUNS = '3', TAP = '120'] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#maps', maps: +MAPS });
  await closeAll(p);
  for (const [rb, rk] of JSON.parse(CFG)) {
    for (let run = 0; run < +RUNS; run++) {
      await p.evaluate(([rb, rk]) => { const S = Game.S; S.reborn = rb; S.rank = rk; S.tut = 'done'; Game.apply(); Game.save(); }, [rb, rk]);
      await p.waitForTimeout(1500); await closeAll(p); await p.waitForTimeout(3500); await closeAll(p);
      await p.evaluate(() => { const r = document.getElementById('rbn'); if (r) r.remove(); });
      await p.evaluate(() => document.querySelector('#tp [data-r="mp_pa"]').onclick()); await p.waitForTimeout(300);
      const cv = await p.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
      let max = 0, caught = 0, blocked = 0, samples = 0, aliveSum = 0, visSum = 0, popups = new Set(), empty = 0, misses = 0, pans = 0, breaks = 0, prevCb = 0;
      const seen = new Set();
      for (let i = 0; i < 400; i++) {
        const s = await p.evaluate(() => ({ par: document.body.classList.contains('parading'), cb: +((document.querySelector('#parade-bar .cb') || {}).textContent || 0), g: Scene.ghostsOnScreen(), rbn: (document.getElementById('rbn') || {}).className ? document.getElementById('rbn').className + ':' + document.getElementById('rbn').textContent.slice(0,30) : '', modal: (() => { const m = document.querySelector('#modal.on,#promo.on'); return m ? (m.id + ':' + (m.textContent || '').replace(/\s+/g,' ').slice(0, 60)) : ''; })(), toast: !!document.querySelector('.toast.on, #toast.on') }));
        if (!s.par && i > 3) break;
        if (s.cb < prevCb && prevCb > 0 && s.par) breaks++; prevCb = s.cb; max = Math.max(max, s.cb); samples++; aliveSum += s.g.length;
        if (s.rbn) popups.add('rbn ' + s.rbn); if (s.modal) popups.add('modal ' + s.modal);
        const vis = s.g.filter(g => g.x > 8 && g.x < cv.w - 8 && g.y > 60 && g.y < cv.h - 20);
        visSum += vis.length;
        if (!vis.length) { empty++;
          if (process.env.PAN && s.g.length) { const cx = cv.w / 2, cy = cv.h / 2; s.g.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)); const t = s.g[0];
            const dx = Math.max(-cv.w * 0.8, Math.min(cv.w * 0.8, cx - t.x)), dy = Math.max(-cv.h * 0.6, Math.min(cv.h * 0.6, cy - t.y));
            await p.mouse.move(cv.x + cx, cv.y + cy); await p.mouse.down(); await p.mouse.move(cv.x + cx + dx / 2, cv.y + cy + dy / 2, { steps: 3 }); await p.mouse.move(cv.x + cx + dx, cv.y + cy + dy, { steps: 3 }); await p.mouse.up(); pans++; continue; }
          await p.waitForTimeout(+TAP); continue; }
        vis.sort((a, b) => a.x - b.x); const t = vis[0];
        const X = cv.x + t.x, Y = cv.y + t.y;
        const top = await p.evaluate(([X, Y]) => { const e = document.elementFromPoint(X, Y); return e ? (e.id || e.className || e.tagName) : 'null'; }, [X, Y]);
        if (top !== 'cv') blocked++;
        const n0 = s.g.length; await p.mouse.click(X, Y);
        const n1 = await p.evaluate(() => Scene.ghostsOnScreen().length);
        if (n1 < n0) caught++; else misses++;
        await p.waitForTimeout(+TAP);
      }
      console.log(JSON.stringify({ maps: +MAPS, rb, rk, run, max, caught, misses, blocked, avgAlive: +(aliveSum / samples).toFixed(1), avgVis: +(visSum / samples).toFixed(1), breaks, emptyPct: Math.round(empty / samples * 100), pans, popups: [...popups] }));
      for (let k = 0; k < 20; k++) { if (!(await p.evaluate(() => document.body.classList.contains('parading')))) break; await p.waitForTimeout(500); }
      await p.waitForTimeout(800); await closeAll(p);
      await p.evaluate(() => { const pr = Game.S.parade; if (pr) { pr.next = 0; if (pr.day) { pr.day.n = 0; pr.day.buy = 0; } } Game.save(); });
    }
  }
  console.log('ERRORS', errs.length, JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
