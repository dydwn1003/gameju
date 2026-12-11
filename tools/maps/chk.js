// 지역 배치 확인: RB=5 node chk.js <game.html>  (낚시찌 물 위 · 뒷산/팔열지옥 줄 · 시설 겹침 · 걸어서 닿는지)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 405, height: 720 } })).newPage();
  await p.addInitScript(() => { window.__TEST = 1; }); p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto('file://' + path.resolve(process.argv[2]) + '#vet'); await p.waitForTimeout(2500);
  const rb = +(process.env.RB || 2);
  for (let i = 0; i < 9; i++) { const r = await p.evaluate(([i, rb]) => { BAL.mapsOn = 1; Game.S.reborn = rb; Scene.setReborn(rb); Scene.config({ parade: false }); Scene.setRegion(i); const t = Scene._t(), L = WORLDS[rb][i], T = 16, out = [];
      const wk = (x, y) => [0, 1, 3, 6].includes(t.tileAt(x, y));
      if (!wk(L.pos.spawn[0] * T, L.pos.spawn[1] * T)) out.push('spawn-not-walkable');
      const F = L.pos.fish; if (t.tileAt(F[0] * T + F[2] * 18, F[1] * T + F[3]) !== 2) out.push('float-not-water');
      if (!wk(34, L.pos.hell * T + 2) && !wk(34, L.pos.hell * T - 4)) out.push('hell-row ' + t.tileAt(34, L.pos.hell * T));
      if (!wk(416 - 54, L.pos.mt * T + 2) && !wk(416 - 54, L.pos.mt * T - 4)) out.push('mt-row ' + t.tileAt(416 - 54, L.pos.mt * T));
      const P = t.POIS; for (let a = 0; a < P.length; a++) for (let c = a + 1; c < P.length; c++) { const A = P[a], B = P[c]; if (A.x < B.x + B.w - 2 && B.x < A.x + A.w - 2 && A.y < B.y + B.h - 2 && B.y < A.y + A.h - 2) out.push('overlap ' + A.id + '/' + B.id); }
      P.forEach(q => { if (q.x < 0 || q.y < 0 || q.x + q.w > 416 || q.y + q.h > 480) out.push('outside ' + q.id); });
      t.NPCS.filter(n => n.rn).forEach(n => { if (n.x < 8 || n.x > 408 || n.y > 478) out.push('npc-edge ' + n.rn.name); });
      // 걸어서 닿는지: spawn 에서 BFS
      const TW = 26, TH = 30, seen = new Set(), q = [[Math.floor(L.pos.spawn[0]), Math.floor(L.pos.spawn[1])]]; seen.add(q[0].join());
      while (q.length) { const [x, y] = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (nx < 0 || ny < 0 || nx >= TW || ny >= TH || seen.has(k) || !wk(nx * T + 8, ny * T + 8)) return; seen.add(k); q.push([nx, ny]); }); }
      const reach = (x, y) => { for (let dy = -1; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (seen.has((Math.floor(x) + dx) + ',' + (Math.floor(y) + dy))) return true; return false; };
      ['office', 'tavern', 'stall', 'mudang', 'board', 'shrine', 'stele', 'gate'].forEach(k => { const v = L.pos[k]; if (!reach(v[0], v[1])) out.push('unreachable ' + k); });
      if (!reach(2.1, L.pos.hell)) out.push('unreachable hell'); if (!reach(22.6, L.pos.mt)) out.push('unreachable mt');
      if (!reach(L.pos.garden[0] + 3, L.pos.garden[1] + 6) && !reach(L.pos.garden[0] + 3, L.pos.garden[1] - 1)) out.push('unreachable garden');
      return L.key + ' ' + (out.join(' | ') || 'ok'); }, [i, rb]); console.log(r); }
  await b.close(); })();
