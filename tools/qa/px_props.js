// 지역 소품 확대 시트: 세계마다 지역 9곳의 소품 · 랜드마크(서로 다른 그림만)를 5배로, 지역 이름 · 소품 id 와 함께.
// 맨 윗줄은 1.1.1(대개편 끔) 소품 — 외곽선 · 팔레트 · 크기 비교 기준.
// 사용: node tools/qa/px_props.js <hooks 붙은 시험 html> <출력 폴더> [꼬리표=after] [세계 번호들=1,2,3,4,5] [배율=5]
const { open, closeAll } = require('./lib'); const fs = require('fs'); const path = require('path');
const [FILE, OUT, TAG = 'after', WS = '1,2,3,4,5', SC = '5'] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const tp = (p, r) => p.evaluate(r => document.querySelector(`#tp [data-r="${r}"]`).click(), r);
const grab = skip => { try { Scene.setXmas(false); } catch (e) {} const t = Scene._t(), seen = new Set(skip || []), out = [];   // 겨울 장식 나무는 끄고 원래 나무로 · 앞에서 이미 나온 그림(공용 시설 등)은 건너뜀
  for (const ob of t.objs || []) { const c = ob.img; if (!c || !c.width || ob.npc || ob.rn) continue; let u; try { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); u = d.toDataURL(); } catch (e) { continue; } if (seen.has(u)) continue; seen.add(u); out.push({ u, id: String(ob.id || ob.kind || ''), w: c.width, h: c.height }); }
  return { name: t.lay || '1.1.1', props: out }; };
const sheet = async (rows, S, maxW) => { const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
  const lines = []; for (const r of rows) { let line = { name: r.name, cells: [], w: 8, h: 0 }; for (const pr of r.props) { const i = await load(pr.u), cw = Math.max(i.width * S, 30) + 10; if (line.w + cw > maxW && line.cells.length) { lines.push(line); line = { name: '', cells: [], w: 8, h: 0 }; } line.cells.push([i, pr.id]); line.w += cw; line.h = Math.max(line.h, i.height * S); } lines.push(line); }
  const cv = document.createElement('canvas'); cv.width = maxW; cv.height = lines.reduce((a, l) => a + l.h + 34, 8); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#4a6a5a'; g.fillRect(0, 0, cv.width, cv.height);
  let y = 4; for (const l of lines) { if (l.name) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, y, cv.width, 15); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(l.name, 6, y + 12); } let x = 8; for (const [i, id] of l.cells) { g.drawImage(i, x, y + 18 + l.h - i.height * S, i.width * S, i.height * S); g.fillStyle = '#e8e8c8'; g.font = '9px sans-serif'; g.fillText(id.slice(0, Math.max(5, Math.floor(i.width * S / 5))), x, y + 30 + l.h); x += Math.max(i.width * S, 30) + 10; } y += l.h + 34; }
  return cv.toDataURL(); };
(async () => {
  let base; { const { b, page: p } = await open(FILE, { hash: '#vet', maps: 0, lang: 'ko', wait: 3000, hidePanel: false }); await closeAll(p, 10); base = await p.evaluate(grab); base.name = '1.1.1 기준 (대개편 끔)'; await b.close(); }
  const { b, page: p, errs } = await open(FILE, { hash: '#maps', maps: 1, lang: 'ko', wait: 3000, hidePanel: false }); await closeAll(p, 10);
  for (const w of WS.split(',').map(Number)) { await tp(p, 'mp_rb' + w); await p.waitForTimeout(900); await closeAll(p, 6); const rows = [base], skip = base.props.map(x => x.u);
    for (let i = 0; i < 9; i++) { await tp(p, 'mp_r' + i); await p.waitForTimeout(700); await closeAll(p, 4); const a = await p.evaluate(grab, skip); for (const x of a.props) skip.push(x.u); rows.push(a); }
    const url = await p.evaluate(`(${sheet})(${JSON.stringify(rows)}, ${+SC}, 1900)`); fs.writeFileSync(path.join(OUT, `world${w + 1}_${TAG}.png`), Buffer.from(url.split(',')[1], 'base64'));
    fs.writeFileSync(path.join(OUT, `world${w + 1}_${TAG}.json`), JSON.stringify(rows.slice(1).map(r => ({ name: r.name, props: r.props.map(x => [x.id, x.w, x.h]) }))));
    console.log('world', w + 1, rows.slice(1).map(r => r.name + ':' + r.props.length).join(' ')); }
  console.log('ERRORS', errs.length, errs.slice(0, 2)); await b.close();
})();
