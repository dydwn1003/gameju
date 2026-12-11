// 1단계 스크린샷: node tools/maps/step1_shots.js <시험 페이지 html> <폴더>  (길 따라 걷기 · 수확 비교)
const { open, closeAll, shot } = require('../qa/lib');
(async () => {
  const dir = process.argv[3]; const { b, page: p, errs } = await open(process.argv[2], { hash: '#vet', wait: 3000, dpr: 2 });
  await p.evaluate(() => { window.__TEST = 1; }); await closeAll(p);
  const walk = async (rb, rank, gx, gy, name) => {
    await p.evaluate(([rb, rank]) => { const S = Game.S; S.reborn = rb; S.rank = rank; S.mapAt = null; S.tut = 'done'; Game.apply(); }, [rb, rank]); await p.waitForTimeout(600); await closeAll(p);
    await p.evaluate(([gx, gy]) => { const t = Scene._nav(); t.reaper.manual = { x: gx * 16 + 8, y: gy * 16 + 8 }; window.__trail = []; window.__trI = setInterval(() => { const r = Scene._nav().reaper; window.__trail.push([r.x, r.y]); }, 100); }, [gx, gy]);
    for (let k = 0; k < 3; k++) { await p.waitForTimeout(1300); await shot(p, dir, `${name}_${k + 1}`); }
    return p.evaluate(() => { clearInterval(window.__trI); const t = Scene._nav(); return window.__trail.filter(([x, y]) => !t.navOk(x, y)).length + '/' + window.__trail.length; });
  };
  console.log('walk river off-path', await walk(0, 4, 22, 4, 'walk_river'));
  console.log('walk lantern off-path', await walk(1, 3, 3, 26, 'walk_lantern'));
  // 수확 비교: 5환 염라대왕 내 자리 vs 0환 4번째 지역
  const cmp = async (go, name) => { await p.evaluate(go => { const S = Game.S; S.reborn = 5; S.rank = 8; S.mapAt = null; Game.apply(); if (go) Game.mapGo(0, 3); }, go); await p.waitForTimeout(700); await closeAll(p);
    const r = await p.evaluate(() => { const v = Game.value() * Game.mapCap(); UI.toast(`${mapNameNow()} · 혼 1개 ${fmt(v)} · 오프라인 ${fmt(Game.incomePerSec(true))}/초`, 6000); return { name: mapNameNow(), cap: Game.mapCap(), soul: v, off: Game.incomePerSec(true) }; });
    await p.waitForTimeout(400); await shot(p, dir, name); return r; };
  console.log('home', JSON.stringify(await cmp(false, 'income_home')));
  console.log('visit', JSON.stringify(await cmp(true, 'income_visit')));
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
