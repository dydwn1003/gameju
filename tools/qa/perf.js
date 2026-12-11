// 성능 대략 비교: 세계·지역마다 3초 동안 화면 갱신 횟수(fps)와 가장 긴 프레임 (헤드리스 CPU 기준, 상대 비교용)
// 사용: node tools/qa/perf.js <시험 html>
const { open, closeAll } = require('./lib');
(async () => {
  for (const maps of [0, 1]) {
    const { b, page: p } = await open(process.argv[2], { hash: '#maps', maps });
    await closeAll(p);
    const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.SLOW || 6) });   // 느린 폰 흉내
    const rows = [];
    for (const [rb, rk] of maps ? [[0, 0], [0, 4], [1, 5], [2, 3], [3, 7], [4, 7], [5, 3], [5, 8]] : [[0, 0], [0, 4], [3, 7]]) {
      await p.evaluate(([rb, rk]) => { Game.S.reborn = rb; Game.S.rank = rk; Game.apply(); }, [rb, rk]); await p.waitForTimeout(800); await closeAll(p);
      const r = await p.evaluate(() => new Promise(res => { let n = 0, last = performance.now(), worst = 0; const t0 = last; const f = t => { n++; worst = Math.max(worst, t - last); last = t; if (t - t0 < 3000) requestAnimationFrame(f); else res([Math.round(n / 3), Math.round(worst)]); }; requestAnimationFrame(f); }));
      rows.push(`${rb}환/${rk + 1} fps${r[0]} 최장${r[1]}ms`);
    }
    console.log('maps' + maps, rows.join(' | '));
    await b.close();
  }
})();
