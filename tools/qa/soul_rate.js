// 지역마다 걸어서 거두는 혼 측정 (맵 대개편 지역 길 보정 BAL.regMul 확인)
// 같은 캐릭터 · 같은 시간 동안 저승사자 · 졸개가 거둔 혼 개수(per)와 지역 길 보정(mul)을 지역마다 잼 · 1.1.1(mapsOn 0) 9지역 평균과 비교
// 사용: node tools/qa/soul_rate.js <시험 페이지> <maps 0|1> [초=240] [auto|tap] [early|mid|late]  → 한 줄에 지역 하나씩 JSON
//      node tools/qa/soul_rate.js report <m0.jsonl> <m1.jsonl>  → 지역별 1.1.1 대비 % (보정 전 · 후)
if (process.argv[2] === 'report') {
  const fs = require('fs'), rd = f => fs.readFileSync(f, 'utf8').split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l));
  const m0 = rd(process.argv[3]), m1 = rd(process.argv[4]), base = m0.reduce((a, r) => a + r.per, 0) / m0.length, by = {};
  m1.forEach(r => { const k = r.w + '-' + r.i; (by[k] = by[k] || []).push(r); });
  const rows = Object.entries(by).map(([k, v]) => { const per = v.reduce((a, r) => a + r.per, 0) / v.length, mul = v[0].mul; return [k, v[0].name, ((per / base - 1) * 100).toFixed(1), mul, ((per * mul / base - 1) * 100).toFixed(1)]; });
  rows.forEach(r => console.log(r.join('\t'))); const a = rows.map(r => +r[4]);
  console.log('base', base.toFixed(1), 'after min', Math.min(...a), 'max', Math.max(...a), 'avg', (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1));
  process.exit(0);
}
const { open } = require('./lib.js');
const MAPS = +process.argv[3], SEC = +(process.argv[4] || 240), MODE = process.argv[5] || 'auto', PROF = process.argv[6] || 'mid';
(async () => {
  const { b, page: p, errs } = await open(process.argv[2], { hash: '#vet', wait: 3000, maps: MAPS });
  const regs = []; const W0 = MAPS ? 6 : 1;
  for (let w = 0; w < W0; w++) for (let i = 0; i < 9; i++) regs.push([w, i]);
  for (const [w, i] of regs) {
    for (let rep = 0; rep < 2; rep++) {
    const r = await p.evaluate(([w, i, SEC, MODE, PROF, rep]) => {
      const S = Game.S; S.reborn = w; S.rank = i; S.mapAt = null; S.boostUntil = 0; Game.apply();
      const PR = { early: { spawn: 0.49, walk: 45, reap: 0.62, minions: 3, mWalk: 29, mReap: 1.2, maxSouls: 20, reapR: 16, reapMax: 3 },
        mid: { spawn: 0.16, walk: 80, reap: 0.25, minions: 12, mWalk: 45, mReap: 0.6, maxSouls: 28, reapR: 22, reapMax: 5 },
        late: { spawn: 0.1, walk: 120, reap: 0.12, minions: 30, mWalk: 56, mReap: 0.35, maxSouls: 36, reapR: 26, reapMax: 8 } };
      const P = PR[PROF];
      Scene.config(Object.assign({ parade: false, speed: 1 }, P));
      const t = Scene._t(), H = t.hooks, orig = H.collect, origW = H.wraith; let cnt = { main: 0, minion: 0, tap: 0 };
      H.collect = (s, who) => { cnt[who] = (cnt[who] || 0) + 1; };
      Scene._souls().length = 0; let sl = Scene._souls();
      let seed = 11 + w * 97 + i * 13 + rep * 7; Math.random = (() => () => (seed = (seed * 16807) % 2147483647) / 2147483647)();
      const seen = new WeakSet(); let spawned = 0, floatSum = 0, frames = 0, idle = 0, mObs = 0, tapT = 0, posS = [];
      const dt = 1 / 30;
      for (let f = 0; f < 30 * (SEC + 20); f++) {
        Scene._step(1, dt); sl = Scene._souls();
        const warm = f < 600; if (warm) { if (f === 599) cnt = { main: 0, minion: 0, tap: 0 }; for (const s of sl) seen.add(s); continue; }
        for (const s of sl) if (!seen.has(s)) { seen.add(s); spawned++; if (posS.length < 400) posS.push([s.x, s.y]); }
        frames++; floatSum += sl.filter(s => s.st === 'float').length;
        const n = Scene._nav(); if (n) for (const m of n.minions || []) { mObs++; if (m.st === 'idle' || m.st === 'wander') idle++; }
        if (MODE === 'tap') { tapT += dt; if (tapT >= 0.5) { tapT = 0; const c = Scene._cam(); const v = sl.find(s => s.st === 'float' && s.x > c.camX + 4 && s.x < c.camX + c.W - 4 && s.y - s.h > c.camY + 4 && s.y < c.camY + c.H - 4 && s.a > 0.6); if (v) Scene._tap(v.x, v.y - v.h); } }
      }
      H.collect = orig;
      // 지형 지표
      const n = Scene._nav(); let geo = null;
      if (n && n.nav) {
        const T = n.T, TW = n.TW, N = n.nav.length; let walk = 0, narrow = 0;
        for (let k = 0; k < N; k++) if (n.nav[k]) { walk++; const x = k % TW, y = (k / TW) | 0; let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = (y + dy) * TW + x + dx; if (j >= 0 && j < N && n.nav[j]) c++; } if (c <= 5) narrow++; }
        const bfs = a => { const d = new Float32Array(N).fill(1e9), q = [a]; d[a] = 0; let h = 0; while (h < q.length) { const u = q[h++], x = u % TW, y = (u / TW) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= TW || ny * TW >= N) continue; const j = ny * TW + nx; if (!n.nav[j]) continue; if (dx && dy && (!n.nav[y * TW + nx] || !n.nav[ny * TW + x])) continue; const nd = d[u] + (dx && dy ? 1.414 : 1); if (nd < d[j] - 1e-3) { d[j] = nd; q.push(j); } } } return d; };
        const cell = (x, y) => ((y / T) | 0) * TW + ((x / T) | 0);
        let gs = 0, ss = 0, cn = 0; const pts = posS.filter(([x, y]) => n.nav[cell(x, y)]);
        for (let a = 0; a < Math.min(25, pts.length); a++) { const d = bfs(cell(...pts[a])); for (let c = 0; c < pts.length; c += 7) { const g = d[cell(...pts[c])]; if (g > 1e8) continue; const st = Math.hypot(pts[a][0] - pts[c][0], pts[a][1] - pts[c][1]) / T; if (st < 2) continue; gs += g; ss += st; cn++; } }
        geo = { walkR: walk / N, narrowR: narrow / walk, geo: gs / cn * T, detour: gs / ss, N };
      } else { let ss = 0, cn = 0; for (let a = 0; a < Math.min(25, posS.length); a++) for (let c = 0; c < posS.length; c += 7) { const st = Math.hypot(posS[a][0] - posS[c][0], posS[a][1] - posS[c][1]); if (st < 32) continue; ss += st; cn++; } geo = { walkR: null, narrowR: null, geo: ss / cn, detour: 1 }; }
      const c = Scene._cam();
      return { mul: Game.walkMul ? Game.walkMul() : 1, w, i, lay: n && n.lay, name: (window.WORLDS && WORLDS[w] && WORLDS[w][i] && WORLDS[w][i].name) || '', per: (cnt.main + cnt.minion + cnt.tap) / SEC * 60, main: cnt.main, minion: cnt.minion, tap: cnt.tap, spawned, avgFloat: floatSum / frames, idle: mObs ? idle / mObs : 0, MW: c.MW, MH: c.MH, ...geo };
    }, [w, i, SEC, MODE, PROF, rep]);
    console.log(JSON.stringify(r));
    }
  }
  console.error('errors', errs.length, errs.slice(0, 3));
  await b.close();
})();
