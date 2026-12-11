// 맵 디테일(11단계) 가까이 보기: node step11_fx.js <hooks 붙은 시험 페이지> <출력 폴더>
// 세계마다 물가가 있는 지역 하나를 골라 물가 둘레 140×200 을 3배로 (물가 거품 · 물 반짝임 · 소품 그림자 · 세계 분위기)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const [, , PAGE, OUT] = process.argv;
const PICK = [[0, 4], [1, 0], [2, 1], [3, 2], [4, 1], [5, 0]];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 405, height: 720 } });
  await ctx.addInitScript(() => { window.__TEST = 1; try { if (!sessionStorage.getItem('c0')) { localStorage.clear(); sessionStorage.setItem('c0', 1); } } catch (e) {} });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto('file://' + path.resolve(PAGE) + '#vet'); await p.waitForTimeout(2500);
  for (const [w, i] of PICK) for (const on of [1]) {
    const d = await p.evaluate(([w, i, on]) => {
      Winter.active = () => false; Scene.setXmas(false); BAL.mapsOn = 1; Game.S.reborn = w; Scene.setReborn(w); Scene.config({ parade: false }); Scene.setRegion(i);
      const t = Scene._t(), T = 16, tiles = t.tiles; let best = null, bd = 1e9;
      for (let y = 4; y < tiles.length - 4; y++) for (let x = 3; x < tiles[0].length - 3; x++) if (tiles[y][x] === 2 && tiles[y][x - 1] !== 2) { const dd = Math.abs(x - 13) + Math.abs(y - 15); if (dd < bd) { bd = dd; best = [x, y]; } }
      const H = t.hooks, pr = H.propReady; H.propReady = () => false; const m = Scene.shotMap(3); H.propReady = pr;
      const [cx, cy] = best ? [best[0] * T, best[1] * T] : [208, 240], W0 = 140, H0 = 200, sx = Math.max(0, Math.min(m.width - W0, cx - W0 / 2)), sy = Math.max(0, Math.min(m.height - H0, cy - H0 / 2));
      const c = document.createElement('canvas'); c.width = W0 * 3; c.height = H0 * 3; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(m, sx, sy, W0, H0, 0, 0, c.width, c.height); return c.toDataURL();
    }, [w, i, on]);
    fs.writeFileSync(path.join(OUT, `fx_w${w}_r${i + 1}.png`), Buffer.from(d.split(',')[1], 'base64')); console.log('fx', w, i + 1);
  }
  await b.close();
})();
