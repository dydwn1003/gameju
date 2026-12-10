// 지역마다 시설 · 사람을 맵 좌표로 바로 눌러서 맞는 창이 열리는지(hooks.poi 로 들어온 id) 확인
// 사용: node taps.js <game.html>   (1환 세계: RB=1 node taps.js ...)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 405, height: 720 } }); page.on('pageerror', e => console.log('PAGEERR', e.message));
  await page.addInitScript(() => { window.__TEST = 1; try { localStorage.clear(); } catch (e) {} });
  await page.goto('file://' + path.resolve(process.argv[2]) + '#vet'); await page.waitForTimeout(2500);
  for (let i = 0; i < 9; i++) {
    const r = await page.evaluate(([i, rb]) => { Winter.active = () => false; Scene.setXmas(false); BAL.mapsOn = 1; if (Game.S) Game.S.reborn = rb; Scene.setReborn(rb); Scene.config({ parade: false }); Scene.setRegion(i); const t = Scene._t(), H = t.hooks, got = []; const sv = [H.poi, H.propReady]; H.poi = (id) => got.push(id); H.propReady = () => false;
      const bad = [], all = [];
      t.POIS.filter(p => p.id !== 'garden').forEach(p => { got.length = 0; Scene._tap(p.x + p.w / 2, p.y + p.h * 0.6); const want = p.id === 'stall' ? null : p.id; all.push(p.id); if (want && got[0] !== want) bad.push(`${p.id}→${got[0] || '없음'}`); });
      t.NPCS.filter(n => !n.cond && !n.perch).forEach(n => { got.length = 0; Scene._tap(n.x, n.y - 8); const want = n.rn ? 'rnpc' : n.id; all.push(n.id); if (got[0] !== want) bad.push(`${n.rn ? n.rn.name : n.id}→${got[0] || '없음'}`); });
      [H.poi, H.propReady] = sv; return { n: all.length, bad }; }, [i, +(process.env.RB || 0)]);
    console.log('지역', i + 1, '눌러 본 곳', r.n, r.bad.length ? '어긋남: ' + r.bad.join(', ') : '모두 정상');
  }
  await b.close();
})();
