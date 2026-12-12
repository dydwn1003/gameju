// 낚아 올리는 순간 프레임 캡처: node frames.js <page> <out.png> — 마지막 손맛 성공 직후(hit → catch) 0.05초 간격 12장을 한 장에
const { open, closeAll } = require('./lib.js');
const fs = require('fs');
const [file, out] = process.argv.slice(2);
(async () => {
  const { b, page, errs } = await open(file, { hash: '#vet', maps: 0, w: 390, h: 780 }); await closeAll(page);
  const r = await page.evaluate(() => {
    const ids = ['C', 'A', 'SS', 'L'].map(g => (Fish.LIST.find(x => x.g === g) || Fish.LIST[0]));
    const SC = 3, N = 12, sheet = document.createElement('canvas'); sheet.width = 160 * SC * 4; sheet.height = (84 * SC + 14) * ids.length * 1 * 3; const g = sheet.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#111'; g.fillRect(0, 0, sheet.width, sheet.height); g.font = '11px sans-serif';
    const cnt = [];
    ids.forEach((F, fi) => {
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 84; const art = UI._fishArt(cv, Object.assign({}, F, { zone: 0.3, sp: 1 }));
      art.set('wait'); for (let k = 0; k < 10; k++) art.draw(0.05); art.set('bite'); art.draw(0.05); art.set('reel'); for (let k = 0; k < 6; k++) art.draw(0.05);
      art.hit(0.4); for (let k = 0; k < 12; k++) art.draw(0.05); art.hit(0.8); art.set('catch');   // 마지막 손맛 성공 → 바로 끌어올림 (실제 흐름과 같은 순서)
      const both = [];
      for (let k = 0; k < N; k++) { art.draw(0.05); const col = k % 4, row = fi * 3 + Math.floor(k / 4), y = row * (84 * SC + 14); g.drawImage(cv, col * 160 * SC, y + 14, 160 * SC, 84 * SC); g.fillStyle = '#fff'; g.fillText(`${F.g} ${F.name} · ${(0.05 * (k + 1)).toFixed(2)}s · leap=${art.A.leap >= 0 ? 'Y' : 'N'}`, col * 160 * SC + 4, y + 11); both.push(art.A.leap >= 0 ? 1 : 0); }
      cnt.push([F.g, both.reduce((a, c) => a + c, 0)]);
    });
    return { url: sheet.toDataURL('image/png'), cnt };
  });
  fs.writeFileSync(out, Buffer.from(r.url.split(',')[1], 'base64'));
  console.log('두 마리 겹친 프레임 수(등급별, 12장 중):', JSON.stringify(r.cnt), errs.slice(0, 2).join('/'));
  await b.close();
})();
