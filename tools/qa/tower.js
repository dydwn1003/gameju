// 6. 저승탑 · 집무실 · 뒷산/팔열지옥 들어갔다 나오기: 화면 버튼 숨김/복구 · 오류 확인 (맵 대개편 켬, UI 숨김 켬/끔)
// 사용: node tools/qa/tower.js <시험 html> <출력 폴더> [maps]
const { open, closeAll, shot } = require('./lib');
const [FILE, OUT, MAPS = '1'] = process.argv.slice(2);
const st = p => p.evaluate(() => ({ tw: document.body.classList.contains('towering'), pa: document.body.classList.contains('parading'), room: document.body.classList.contains('in-room'), menu: getComputedStyle(document.getElementById('menu')).visibility, side: getComputedStyle(document.getElementById('side')).display, modal: (document.querySelector('#modal.on h2') || {}).textContent || '' }));
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#maps', maps: +MAPS });
  await closeAll(p);
  for (const uioff of [false, true]) {
    for (const rb of [0, 3, 5]) {
      await p.evaluate(([rb, u]) => { const S = Game.S; S.reborn = rb; S.rank = 6; Game.towerRec().runs.n = 0; Game.apply(); document.body.classList.toggle('ui-off', u); }, [rb, uioff]);
      await p.waitForTimeout(600); await closeAll(p);
      await p.evaluate(() => document.getElementById('btn-tower').click()); await p.waitForTimeout(700);
      const go = await p.evaluate(() => { const g = document.querySelector('#tw-go'); if (g) { g.click(); return true; } return false; });
      await p.waitForTimeout(2500); const s1 = await st(p); await shot(p, OUT, `tw_${rb}_${uioff ? 'off' : 'on'}`);
      await p.evaluate(() => { const q = document.getElementById('tw-quit'); if (q) q.click(); }); await p.waitForTimeout(1500);
      const s2 = await st(p); await closeAll(p); const s3 = await st(p);
      console.log(`${rb}환 uioff=${uioff} go=${go}`, 'in', JSON.stringify(s1), '\n   end', JSON.stringify(s2), '\n   after', JSON.stringify(s3));
    }
  }
  console.log('ERRORS', errs.length, errs.slice(0, 8));
  await b.close();
})();
