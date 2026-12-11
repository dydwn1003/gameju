// 길 찾기 자세히 점검 (54개 지역): node tools/maps/nav2.js <hooks 붙은 시험 페이지> [지역당 쌍 수]
// 걸을 수 있는 칸 두 곳을 골라 실제로 걸려 봄(시간을 빨리 돌림) → 멈춤(2초 넘게 제자리) · 막힌 칸/물 위 · 지그재그(급하게 되돌아 꺾음) · 돌아가기(최단 길보다 많이 김) · 늦게 도착
const { open } = require('../qa/lib');
const PAIRS = +(process.argv[3] || 24);
(async () => {
  const { b, page: p, errs } = await open(process.argv[2], { hash: '#vet', wait: 3000 });
  let bad = 0;
  for (let w = 0; w < 6; w++) for (let i = 0; i < 9; i++) {
    const r = await p.evaluate(([w, i, PAIRS]) => {
      const S = Game.S; S.reborn = w; S.rank = i; S.mapAt = null; Game.apply(); Scene.config({ parade: false });
      const t = Scene._nav(), T = t.T, TW = t.TW, out = { stuck: 0, off: 0, water: 0, zig: 0, detour: 0, slow: 0, fail: 0, n: 0, ex: [] };
      if (!t.nav) return { k: w + '-' + i, nonav: 1 };
      const cells = []; for (let k = 0; k < t.nav.length; k++) if (t.nav[k]) cells.push(k);
      // 칸 사이 최단 거리 (BFS 8방향, 대각선 1.414)
      const geo = (a, c) => { const N = t.nav.length, d = new Float32Array(N).fill(1e9), q = [a]; d[a] = 0; let h = 0; while (h < q.length) { const u = q[h++], x = u % TW, y = (u / TW) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= TW || ny * TW >= N) continue; const j = ny * TW + nx; if (!t.nav[j]) continue; if (dx && dy && (!t.nav[y * TW + nx] || !t.nav[ny * TW + x])) continue; const nd = d[u] + (dx && dy ? 1.414 : 1); if (nd < d[j] - 1e-3) { d[j] = nd; q.push(j); } } } return d[c] * T; };
      let seed = 7 + w * 31 + i; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < PAIRS; k++) {
        const a = cells[(rnd() * cells.length) | 0], c = cells[(rnd() * cells.length) | 0]; if (a === c) continue;
        const sx = (a % TW) * T + 8, sy = ((a / TW) | 0) * T + 8, ex = (c % TW) * T + 8, ey = ((c / TW) | 0) * T + 8;
        const u = Scene._nav().reaper; u.x = sx; u.y = sy; u.np = null; u.target = null; u.manual = { x: ex, y: ey }; out.n++;
        const P = t.navPath(sx, sy, ex, ey); if (!P) { out.fail++; continue; }
        let L = 0, px = sx, py = sy, zig = 0, pdx = 0, pdy = 0; for (const [qx, qy] of P) { const dx = qx - px, dy = qy - py, l = Math.hypot(dx, dy); if (l > 0.5) { if ((pdx || pdy) && (dx * pdx + dy * pdy) / (l * Math.hypot(pdx, pdy)) < -0.2) zig++; pdx = dx; pdy = dy; } L += l; px = qx; py = qy; }
        const G = geo(a, c); if (zig) { out.zig++; if (out.ex.length < 4) out.ex.push('zig ' + [a % TW, (a / TW) | 0, c % TW, (c / TW) | 0].join(',')); }
        if (L > G * 1.12 + 12) { out.detour++; if (out.ex.length < 4) out.ex.push('detour ' + Math.round(L) + '/' + Math.round(G) + ' ' + [a % TW, (a / TW) | 0, c % TW, (c / TW) | 0].join(',')); }
        let still = 0, lx = sx, ly = sy, f = 0, arrived = false;
        for (f = 0; f < 30 * 60; f++) { Scene._step(1, 1 / 30); const v = Scene._nav(), q = v.reaper;
          if (!v.navOk(q.x, q.y)) out.off++; if (v.tileAt(q.x, q.y) === 2) out.water++;
          if (!q.manual) { arrived = true; break; }
          if (Math.hypot(q.x - lx, q.y - ly) < 0.3) { still++; if (still > 60) break; } else still = 0; lx = q.x; ly = q.y; }
        if (!arrived) { out.stuck++; if (out.ex.length < 4) out.ex.push('stuck ' + [a % TW, (a / TW) | 0, c % TW, (c / TW) | 0].join(',') + ' at ' + Math.round(Scene._nav().reaper.x / T) + ',' + Math.round(Scene._nav().reaper.y / T)); Scene._nav().reaper.manual = null; }
        else if (f / 30 > L / 30 * 1.0 + 3 && out.ex.length < 4) { out.slow++; out.ex.push('slow ' + (f / 30).toFixed(1) + 's L=' + Math.round(L)); }
      }
      return { k: (t.lay || 'r0') + ' ' + w + '-' + i, ...out };
    }, [w, i, PAIRS]);
    const issues = r.nonav ? 'nonav' : ['stuck', 'off', 'water', 'zig', 'detour', 'fail'].filter(k => r[k]).map(k => k + '=' + r[k]).join(' ');
    if (issues) bad++;
    console.log(r.k, 'pairs=' + r.n, issues || 'ok', (r.ex || []).join(' | '));
  }
  console.log('bad regions', bad, 'errors', errs.length); errs.slice(0, 5).forEach(e => console.log(e));
  await b.close();
})();
