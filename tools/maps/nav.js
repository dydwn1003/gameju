// 막힌 곳 피해 걷기 점검 (54개 지역): node tools/maps/nav.js <시험 페이지 html>
// 지역 사람 · 시설 앞 · 낚시 자리 · 소품이 걸어서 닿는지, 길 찾기가 막힌 칸을 안 지나는지, 실제로 걸려 보며 저승사자 · 졸개 · 원귀가 걷는 칸에만 있는지
const { open } = require('../qa/lib');
(async () => {
  const { b, page: p, errs } = await open(process.argv[2], { hash: '#vet', wait: 3000 });
  await p.evaluate(() => { window.__TEST = 1; });
  let bad = 0, tot = 0;
  for (let w = 0; w < 6; w++) for (let i = 0; i < 9; i++) {
    const r = await p.evaluate(([w, i]) => {
      const S = Game.S; S.reborn = w; S.rank = i; S.mapAt = null; Game.apply();
      const t = Scene._nav(), out = [], T = t.T; if (!t.nav) return { k: w + '-' + i, out: ['nav-null'] };
      let n = 0; for (let k = 0; k < t.nav.length; k++) n += t.nav[k];
      const near = (x, y, r) => { const q = t.navNear(x, y, r); return q && Math.hypot(q[0] - x, q[1] - y) <= r * T + 8; };
      const wk = (x, y) => [0, 1, 3, 6].includes(t.tileAt(x, y));
      t.NPCS.forEach(m => { if (!near(m.x, m.y, wk(m.x, m.y) ? 1 : 2.5)) out.push('npc ' + (m.rn ? m.rn.name : m.id || '?')); });   // 물 위(배 · 낚시 자리) 사람은 물가 2.5칸 안
      t.NPCS.filter(m => m.cond === 'xmas' || m.cond === 'ny').forEach(m => { if (!wk(m.x, m.y)) out.push('event-npc-on-water ' + m.id); });
      t.POIS.forEach(q => { if (![[q.x + q.w / 2, q.y + q.h + 6], [q.x + q.w / 2, q.y - 6], [q.x - 6, q.y + q.h / 2], [q.x + q.w + 6, q.y + q.h / 2]].some(([x, y]) => near(x, y, 2))) out.push('poi ' + q.id); });
      const L = WORLDS[w][i]; if (L && L.pos && L.pos.fish) { const F = L.pos.fish; if (!near(F[0] * T, F[1] * T, 2)) out.push('fish'); }
      let pfar = 0; t.objs.filter(o => o.prop).forEach(o => { if (!near(o.x + o.img.width / 2, o.base + 4, 3)) pfar++; });   // 소품은 멀리서 눌러도 살펴봄 → 숲 가장자리 나무는 정보로만
      // 길 찾기: 걸을 수 있는 칸끼리 40쌍
      const cells = []; for (let k = 0; k < t.nav.length; k++) if (t.nav[k]) cells.push(k);
      let pf = 0; for (let k = 0; k < 40; k++) { const a = cells[(k * 7919) % cells.length], c = cells[(k * 104729 + 13) % cells.length];
        const sx = (a % t.TW) * T + 8, sy = ((a / t.TW) | 0) * T + 8, ex = (c % t.TW) * T + 8, ey = ((c / t.TW) | 0) * T + 8, P = t.navPath(sx, sy, ex, ey);
        if (!P) { pf++; continue; } let px = sx, py = sy; for (const [qx, qy] of P) { const m = Math.ceil(Math.hypot(qx - px, qy - py) / 2); for (let s = 1; s <= m; s++) if (!t.navOk(px + (qx - px) * s / m, py + (qy - py) * s / m)) { pf++; s = m + 1; } px = qx; py = qy; } }
      if (pf) out.push('path-bad ' + pf);
      // 막힌 칸(물 · 바위)을 눌렀을 때 3칸 안에 걸을 곳이 없는 칸 수 (큰 호수 한가운데 등)
      let blk = 0, far = 0; for (let y = 0; y < t.TH; y++) for (let x = 0; x < t.TW; x++) { const tl = t.tileAt(x * T + 8, y * T + 8); if (tl === 2 || tl === 4 || tl === 5) { blk++; if (!t.navNear(x * T + 8, y * T + 8, 3)) far++; } }
      return { k: (L ? L.key : 'r0') + ' ' + w + '-' + i, n, blk, far, pfar, out };
    }, [w, i]);
    // 실제로 걸려 보기: 맵 반대쪽 끝을 여러 번 눌러 이동 · 원귀 소환
    const walk = await p.evaluate(async () => {
      const t0 = Scene._nav(), T = t0.T; Scene.spawnWraith(1, 22); let off = 0, moff = 0, woff = 0, samp = 0, moved = 0;
      const goals = [[2, 3], [23, 26], [23, 3], [2, 26], [13, 15]];
      for (const [gx, gy] of goals) { const t = Scene._nav(); t.reaper.manual = { x: gx * T + 8, y: gy * T + 8 }; const x0 = t.reaper.x, y0 = t.reaper.y;
        for (let k = 0; k < 14; k++) { await new Promise(r => setTimeout(r, 100)); const u = Scene._nav(); samp++;
          if (!u.navOk(u.reaper.x, u.reaper.y)) off++; u.minions.forEach(m => { if (!u.navOk(m.x, m.y)) moff++; }); if (u.wraith && !u.wraith.dead && !u.navOk(u.wraith.x, u.wraith.y + 10)) woff++; }
        const t2 = Scene._nav(); if (Math.hypot(t2.reaper.x - x0, t2.reaper.y - y0) > 8) moved++; }
      return { off, moff, woff, samp, moved };
    });
    if (walk.off) r.out.push('reaper-off ' + walk.off + '/' + walk.samp); if (walk.moff) r.out.push('minion-off ' + walk.moff); if (walk.woff) r.out.push('wraith-off ' + walk.woff); if (walk.moved < 3) r.out.push('stuck moved=' + walk.moved);
    tot++; if (r.out.length) bad++;
    console.log(r.k, 'walk=' + r.n, 'blocked=' + r.blk, 'far=' + r.far, 'edgeProps=' + r.pfar, r.out.join(' | ') || 'ok');
  }
  console.log('regions', tot, 'with issues', bad, 'errors', errs.length); errs.slice(0, 5).forEach(e => console.log(e));
  await b.close();
})();
