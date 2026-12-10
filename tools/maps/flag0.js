// BAL.mapsOn = 0 일 때 예전과 똑같은지: 두 시험 페이지의 9개 지역에서 땅 그림 · 타일 · 건물/소품 그림과 자리 · 시설 · NPC · 불빛을 비교
// 사용: node flag0.js <새 game.html> <예전 game.html>
const { chromium } = require('playwright'); const path = require('path');
const grab = async (browser, file) => { const page = await browser.newPage(); page.on('pageerror', e => console.log('PAGEERR', e.message));
  await page.addInitScript(() => { window.__TEST = 1; let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; try { localStorage.clear(); } catch (e) {} });
  await page.goto('file://' + path.resolve(file) + '#vet'); await page.waitForTimeout(2500);
  const out = []; for (let i = 0; i < 9; i++) out.push(await page.evaluate(i => { Winter.active = () => false; Scene.setXmas(false); BAL.mapsOn = 0; Scene.config({ parade: false }); Scene.setRegion(i); const t = Scene._t(); return JSON.stringify({ g: t.groundC.toDataURL(), tiles: t.tiles, o: t.objs.map(o => [o.x, o.y, o.base, o.prop, o.key, o.img.toDataURL()]), P: t.POIS, N: t.NPCS.map(n => [n.id, n.x, n.y, n.face, n.cond]), L: t.lanterns }); }, i));
  await page.close(); return out; };
(async () => { const b = await chromium.launch(); const A = await grab(b, process.argv[2]), B = await grab(b, process.argv[3]);
  A.forEach((a, i) => console.log('region', i + 1, a === B[i] ? 'same' : 'DIFF ' + Object.keys(JSON.parse(a)).filter(k => JSON.stringify(JSON.parse(a)[k]) !== JSON.stringify(JSON.parse(B[i])[k])).join(','))); await b.close(); })();
