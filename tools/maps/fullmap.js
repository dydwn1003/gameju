// 지역 맵 전체 캡처: node fullmap.js <game.html> <출력 폴더> [grid] [지역번호들 예: 1,2,3]
// 세계 고르기: RB=1 node fullmap.js ... (환 번호, 기본 0)
// 결과: map_r1.png ~ map_r9.png (맵 416×480 을 3배로) · grid 를 주면 타일 번호 격자를 겹쳐 그림 (배치 확인용)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const [, , PAGE, OUT, GRID, ONLY] = process.argv; const RB = +(process.env.RB || 0);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 405, height: 720 } });
  await ctx.addInitScript(() => { window.__TEST = 1; try { if (!sessionStorage.getItem('c0')) { localStorage.clear(); sessionStorage.setItem('c0', 1); } } catch (e) {} });
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGEERR', e.message));
  await page.goto('file://' + path.resolve(PAGE) + '#vet'); await page.waitForTimeout(2500);
  const list = ONLY ? ONLY.split(',').map(Number) : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (const i of list) {
    const d = await page.evaluate(([i, grid, rb]) => {
      Winter.active = () => false; Scene.setXmas(false); BAL.mapsOn = 1; if (Game.S) Game.S.reborn = rb; Scene.setReborn(rb); Scene.config({ parade: false }); Scene.setRegion(i);
      const H = Scene._t().hooks, pr = H.propReady; H.propReady = () => false; const m = Scene.shotMap(4); H.propReady = pr; const z = 3, c = document.createElement('canvas'); c.width = m.width * z; c.height = m.height * z; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(m, 0, 0, c.width, c.height);
      if (grid) { x.strokeStyle = 'rgba(255,255,0,0.35)'; x.fillStyle = '#ff0'; x.font = '11px sans-serif'; for (let t = 0; t <= 26; t++) { x.beginPath(); x.moveTo(t * 48, 0); x.lineTo(t * 48, c.height); x.stroke(); x.fillText(t, t * 48 + 2, 11); } for (let t = 0; t <= 30; t++) { x.beginPath(); x.moveTo(0, t * 48); x.lineTo(c.width, t * 48); x.stroke(); x.fillText(t, 2, t * 48 + 22); } }
      return c.toDataURL();
    }, [i, GRID === 'grid', RB]);
    fs.writeFileSync(path.join(OUT, `map_r${i + 1}.png`), Buffer.from(d.split(',')[1], 'base64')); console.log('map', i + 1);
  }
  await browser.close();
})();
