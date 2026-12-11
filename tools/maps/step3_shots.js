// 맵 대개편 3차 그림: node tools/maps/step3_shots.js <hooks 붙은 시험 페이지 html> <폴더>
// 지역 이벤트 6종 · 숨은 상자(닫힘 · 열림) 몇 곳 · 땅에 떨어진 특산물 · 특산물 53종 한 장 (시험 패널 없음 · window.__TEST=1)
const { open, closeAll } = require('../qa/lib');
const fs = require('fs'), path = require('path');
const file = process.argv[2], dir = process.argv[3]; fs.mkdirSync(dir, { recursive: true });
const go = (p, w, i) => p.evaluate(([w, i]) => { const S = Game.S; S.reborn = 5; S.rank = RANKS.length - 1; Game.apply(); if (!Game.mapGo(w, i)) { S.mapAt = null; Game.apply(); Game.mapGo(w, i); } }, [w, i]);
// 월드 좌표 (x, y) 둘레를 잘라 찍기 (차사를 옆에 세우고 카메라가 따라온 뒤)
async function crop(p, name, x, y, w = 300, h = 230) {
  await p.evaluate(([x, y]) => { const t = Scene._t(); t.reaper.x = x + 34; t.reaper.y = y + 14; t.reaper.manual = null; }, [x, y]); await p.waitForTimeout(1600);
  const r = await p.evaluate(([x, y]) => { const c = Scene.rxInfo().cam, R = document.getElementById('cv').getBoundingClientRect(); return { sx: R.left + (x - c.x) * c.s, sy: R.top + (y - c.y) * c.s }; }, [x, y]);
  const vw = p.viewportSize(); const cx = Math.max(0, Math.min(vw.width - w, r.sx - w / 2)), cy = Math.max(0, Math.min(vw.height - h, r.sy - h * 0.62));
  await p.screenshot({ path: path.join(dir, name + '.png'), clip: { x: cx, y: cy, width: w, height: h } });
}
(async () => {
  const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, dpr: 2 });
  await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; BAL.revDay = 99; Scene.setXmas(false); }); await closeAll(p);
  await p.addStyleTag({ content: '#hud,#side,#menu,#labels,#story-bar,#toasts,#btn-tgift,#btn-month{visibility:hidden!important}' });
  // 지역 이벤트 6종 (세계마다 하나)
  const EV = [[0, 2], [1, 2], [2, 4], [3, 4], [4, 5], [5, 3]];
  for (const [w, i] of EV) { await go(p, w, i); await closeAll(p); await p.waitForTimeout(400);
    const e = await p.evaluate(() => { Scene.rxEvDone(); Scene.rxForce('ev'); return Scene.rxInfo().ev; }); if (!e) { console.log('no event', w); continue; }
    await crop(p, `ev_${w}_${RX_EVID(w)}`, e.x, e.y - 8); await p.evaluate(() => Scene.rxEvDone()); }
  // 숨은 상자: 닫힘 4곳 + 열림 1곳
  for (const [w, i] of [[0, 4], [2, 1], [4, 6], [5, 6]]) { await go(p, w, i); await closeAll(p); const h = await p.evaluate(() => Scene.rxInfo().hide); await crop(p, `hide_${w}_${i}`, h.x, h.y - 6); }
  { await go(p, 3, 2); await closeAll(p); const h = await p.evaluate(() => { const h = Scene.rxInfo().hide; Rx.st().h[h.key] = 1; return h; }); await crop(p, 'hide_open_3_2', h.x, h.y - 6); }
  // 땅에 떨어진 특산물 (주우면 글자가 떠오름)
  for (const [w, i] of [[2, 1], [5, 4]]) { await go(p, w, i); await closeAll(p); const s = await p.evaluate(() => { Rx.st().spn = 0; Scene.rxForce('sp'); return Scene.rxInfo().sp; }); if (s) await crop(p, `sp_${w}_${i}`, s.x, s.y - 6); }
  // 특산물 53종 한 장 (지역 이름과 함께)
  await p.evaluate(() => { const keys = WORLDS.flat().filter(Boolean).map(L => L.key), Z = 4, cw = 92, chh = 70, cols = 9, c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(keys.length / cols) * chh; const x = c.getContext('2d');
    x.fillStyle = '#19152f'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; x.font = '10px Galmuri11, sans-serif'; x.textAlign = 'center';
    keys.forEach((k, n) => { const cx = (n % cols) * cw, cy = ((n / cols) | 0) * chh, im = Rx.spImg(k); x.drawImage(im, cx + cw / 2 - 20, cy + 6, im.width * Z, im.height * Z); x.fillStyle = '#ffe08a'; x.fillText(RX_SP[k][0], cx + cw / 2, cy + 58); });
    const im = document.createElement('img'); im.id = 'spsheet'; im.src = c.toDataURL(); im.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:' + c.width / 2 + 'px'; document.body.appendChild(im); });
  await p.waitForTimeout(300); const sz = await p.evaluate(() => { const e = document.getElementById('spsheet').getBoundingClientRect(); return [e.width, e.height]; });
  await p.setViewportSize({ width: Math.ceil(sz[0]), height: Math.max(780, Math.ceil(sz[1])) }); await p.screenshot({ path: path.join(dir, 'sp_all.png'), clip: { x: 0, y: 0, width: sz[0], height: sz[1] } });
  await p.evaluate(() => document.getElementById('spsheet').remove()); await p.setViewportSize({ width: 390, height: 780 });
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close();
})();
function RX_EVID(w) { return ['ssireum', 'procession', 'foxfire', 'trial', 'pillar', 'whale'][w]; }
