// 소품 골라 보기: 지정한 지역의 소품 중 크기(가로x세로)가 맞는 그림만 크게 한 줄로 — 다시 그리기 전/후 비교용.
// 사용: node tools/qa/px_pick.js <hooks 붙은 시험 html> <출력 png> '<[[세계,지역,가로,세로],…]>' [배율=10]
const { open, closeAll } = require('./lib'); const fs = require('fs');
const [FILE, OUT, LIST, SC = '10'] = process.argv.slice(2); const want = JSON.parse(LIST);
const tp = (p, r) => p.evaluate(r => document.querySelector(`#tp [data-r="${r}"]`).click(), r);
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#maps', maps: 1, lang: 'ko', wait: 3000, hidePanel: false }); await closeAll(p, 10);
  const got = []; let cw = -1;
  for (const [w, i, ww, hh] of want) { if (w !== cw) { await tp(p, 'mp_rb' + w); await p.waitForTimeout(900); await closeAll(p, 6); cw = w; } await tp(p, 'mp_r' + i); await p.waitForTimeout(700); await closeAll(p, 4);
    const u = await p.evaluate(([ww, hh]) => { try { Scene.setXmas(false); } catch (e) {} const seen = new Set(), out = []; for (const ob of Scene._t().objs) { const c = ob.img; if (!c || c.width !== ww || c.height !== hh) continue; const d = document.createElement('canvas'); d.width = ww; d.height = hh; d.getContext('2d').drawImage(c, 0, 0); const u = d.toDataURL(); if (!seen.has(u)) { seen.add(u); out.push(u); } } return out.slice(0, 4); }, [ww, hh]);
    got.push({ name: `${w + 1}세계 ${i + 1}번 ${ww}x${hh}`, u }); }
  const url = await p.evaluate(async ([got, S]) => { const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; }); let W = 8, H = 0; const cells = []; for (const g0 of got) for (const u of g0.u) { const i = await load(u); cells.push([i, g0.name, W]); W += Math.max(i.width * S, 90) + 12; H = Math.max(H, i.height * S); }
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H + 30; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#4a6a5a'; g.fillRect(0, 0, W, H + 30); for (const [i, n, x] of cells) { g.drawImage(i, x, 8 + H - i.height * S, i.width * S, i.height * S); g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.fillText(n, x, H + 24); } return cv.toDataURL(); }, [got, +SC]);
  fs.writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); console.log('ERRORS', errs.length, errs.slice(0, 2), got.map(g => g.name + ':' + g.u.length).join(' ')); await b.close();
})();
