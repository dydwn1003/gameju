// 세계 한 장 모음: node sheets.js <game.html> <출력 폴더>   (RB=2 → 그 환 세계)
// maps_all.png (지역 9곳 맵을 이름과 함께 3×3) · souls.png (지역 혼 모양 9종, 혼 등급 색 3가지)
// map_r1~9.png 가 출력 폴더에 먼저 있어야 함 (fullmap.js 로 만듦)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const [, , PAGE, OUT] = process.argv; const RB = +(process.env.RB || 0);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 405, height: 720 } });
  await ctx.addInitScript(() => { window.__TEST = 1; });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto('file://' + path.resolve(PAGE) + '#vet'); await p.waitForTimeout(2500);
  const maps = []; for (let i = 1; i <= 9; i++) maps.push('data:image/png;base64,' + fs.readFileSync(path.join(OUT, `map_r${i}.png`)).toString('base64'));
  const d = await p.evaluate(async ([rb, maps]) => {
    const load = s => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = s; });
    const ims = await Promise.all(maps.map(load)), w = 416, h = 480, gap = 18, top = 70, lab = 34, c = document.createElement('canvas');
    c.width = w * 3 + gap * 4; c.height = top + (h + lab + gap) * 3; const x = c.getContext('2d'); x.imageSmoothingEnabled = true;
    x.fillStyle = '#14101c'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#ffd34a'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center';
    x.fillText(`${WORLD_NAME[rb]} · 지역 9곳`, c.width / 2, 48);
    ims.forEach((im, i) => { const cx = gap + (i % 3) * (w + gap), cy = top + Math.floor(i / 3) * (h + lab + gap); x.drawImage(im, cx, cy + lab, w, h); x.fillStyle = '#fff'; x.font = 'bold 22px sans-serif'; x.fillText(`${i + 1}. ${WORLDS[rb][i].name}`, cx + w / 2, cy + 25); });
    const all = c.toDataURL();
    const Z = 8, cw = 210, ch = 190, s = document.createElement('canvas'); s.width = cw * 3 + 40; s.height = 80 + ch * 3; const y = s.getContext('2d'); y.imageSmoothingEnabled = false;
    y.fillStyle = '#14101c'; y.fillRect(0, 0, s.width, s.height); y.fillStyle = '#ffd34a'; y.font = 'bold 30px sans-serif'; y.textAlign = 'center'; y.fillText(`${WORLD_NAME[rb]} 지역 혼 9종`, s.width / 2, 48);
    WORLDS[rb].forEach((L, i) => { const cx = 20 + (i % 3) * cw + cw / 2, cy = 70 + Math.floor(i / 3) * ch; y.fillStyle = '#211a2c'; y.fillRect(cx - cw / 2 + 6, cy, cw - 12, ch - 12);
      [0, 1, 2].forEach((tier, k) => { const im = SP.soulx(L.soul, tier, k); y.drawImage(im, Math.round(cx - 75 + k * 55 - im.width * Z / 4 + 18), cy + 20, im.width * Z / 2, im.height * Z / 2); });
      const big = SP.soulx(L.soul, 3, 0); y.drawImage(big, Math.round(cx - big.width * Z / 2), cy + 64, big.width * Z, big.height * Z);
      y.fillStyle = '#fff'; y.font = 'bold 20px sans-serif'; y.fillText(L.sname, cx, cy + ch - 22); });
    return [all, s.toDataURL()];
  }, [RB, maps]);
  fs.writeFileSync(path.join(OUT, 'maps_all.png'), Buffer.from(d[0].split(',')[1], 'base64'));
  fs.writeFileSync(path.join(OUT, 'souls.png'), Buffer.from(d[1].split(',')[1], 'base64'));
  console.log('ok'); await b.close();
})();
