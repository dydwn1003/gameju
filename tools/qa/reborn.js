// 윤회: 0환 염라대왕 → 실제 화면 흐름(직급 탭 '윤회' 확인창 → 연출 → 새로운 생 시작)으로 1환이 되면 세계·지역 이름·지역 의뢰·도감이 바뀌는지
// 사용: node tools/qa/reborn.js <시험 html> <출력 폴더> [maps]
const { open, closeAll, shot } = require('./lib');
const [FILE, OUT, MAPS = '1'] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#maps', maps: +MAPS });
  await closeAll(p);
  for (let k = 0; k < 6; k++) {
    await p.evaluate(() => { Game.S.rank = 8; Game.apply(); Game.save(); }); await p.waitForTimeout(500); await closeAll(p);
    const before = await p.evaluate(() => ({ rb: Game.S.reborn, region: document.getElementById('region').textContent, rq: Game.S.rq && Game.S.rq.key, claimed: Game.S.rq && Game.S.rq.claimed }));
    // 직급 탭 → 윤회 버튼
    await p.click('#tabs [data-tab="rank"]'); await p.waitForTimeout(700);
    const hasBtn = await p.evaluate(() => { const bt = document.querySelector('#panel [data-act="reborn"]'); if (bt) { bt.click(); return true; } return false; });
    await p.waitForTimeout(600); await shot(p, OUT, `rb${k}_confirm`);
    await p.evaluate(() => { const ok = [...document.querySelectorAll('#modal.on button')].find(b => /윤회|확인|네/.test(b.textContent) && !/취소/.test(b.textContent)); if (ok) ok.click(); });
    await p.waitForTimeout(3200); await shot(p, OUT, `rb${k}_scene`);
    await p.evaluate(() => { const g = document.getElementById('rb-go'); if (g) g.click(); }); await p.waitForTimeout(1500); await closeAll(p);
    const after = await p.evaluate(() => ({ rb: Game.S.reborn, rank: Game.S.rank, region: document.getElementById('region').textContent, rq: (Life.rqNow() || {}).key, rqClaimed: (Life.rqNow() || {}).claimed, parading: document.body.classList.contains('parading') }));
    await shot(p, OUT, `rb${k}_after`);
    console.log('윤회', k, 'btn', hasBtn, JSON.stringify(before), '→', JSON.stringify(after));
  }
  console.log('ERRORS', errs.length, errs.slice(0, 8));
  await b.close();
})();
