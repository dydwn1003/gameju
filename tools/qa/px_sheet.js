// 도트 모음: 세계마다 지역 9곳의 원귀 · 지역 사람 · 랜드마크 · 특산물을 한 장에 (3배 확대) — 다듬기 전/후 비교용
// 사용: node tools/qa/px_sheet.js <시험 html> <출력 폴더> [꼬리표=after]
const { open, closeAll } = require('./lib'); const fs = require('fs'); const path = require('path');
const [FILE, OUT, TAG = 'after'] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(FILE, { w: 390, h: 780, hash: '#vet', maps: 1, lang: 'ko', wait: 3000 });
  await closeAll(p, 10);
  for (let w = 0; w < 6; w++) {
    const url = await p.evaluate(w => {
      const S = 3, rows = [];
      for (let i = 0; i < 10; i++) { const r = []; let a = null; try { a = Scene.rdexArt(w, i, 'w'); } catch (e) {} if (a) r.push(a);
        for (let k = 0; k < 8; k++) { let c = null; try { c = Scene.rdexArt(w, i, 'n', k); } catch (e) {} if (c) r.push(c); }
        for (const kd of ['sp', 'lm']) { let c = null; try { c = Scene.rdexArt(w, i, kd); } catch (e) {} if (c) r.push(c); }
        if (r.length) rows.push(r); }
      const H = rows.map(r => Math.max(...r.map(c => c.height)) * S + 10), W = Math.max(...rows.map(r => r.reduce((a, c) => a + c.width * S + 10, 10)));
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H.reduce((a, b) => a + b, 10); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      g.fillStyle = '#4a6a5a'; g.fillRect(0, 0, cv.width, cv.height); let y = 5;
      rows.forEach((r, ri) => { let x = 10; r.forEach(c => { g.drawImage(c, x, y + H[ri] - 10 - c.height * S, c.width * S, c.height * S); x += c.width * S + 10; }); y += H[ri]; });
      return cv.toDataURL();
    }, w);
    fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, `world${w}_${TAG}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('ERRORS', errs.length, errs.slice(0, 2)); await b.close();
})();
