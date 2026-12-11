// 3. 보상: 지역 의뢰 · 지역 도감 완성 · 일일 의뢰를 '빠르게 두 번' · '다시 열어 또' 받기 시도 → 한 번만 들어오는지, 보상 팝업으로 뜨는지
// 사용: node tools/qa/reward.js <시험 html> <출력 폴더>
const { open, closeAll, shot } = require('./lib');
const [FILE, OUT] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#maps', maps: 1 });
  await closeAll(p);
  const J = () => p.evaluate(() => Game.S.jade);
  const tp = r => p.evaluate(r => document.querySelector(`#tp [data-r="${r}"]`).onclick(), r);
  for (const rb of [0, 2, 5]) {
    await p.evaluate(rb => { Game.S.reborn = rb; Game.S.rank = 3; Game.S.rq = null; Game.apply(); }, rb); await p.waitForTimeout(500); await closeAll(p);
    // 지역 의뢰
    await tp('mp_rqf'); await tp('mp_rqo'); await p.waitForTimeout(600);
    const j0 = await J();
    await p.evaluate(() => { const bt = document.querySelector('#modal.on [data-rq]'); if (bt) { bt.click(); bt.click(); } }); await p.waitForTimeout(600);
    const pop = await p.evaluate(() => (document.querySelector('#modal.on .got h2') || {}).textContent || '');
    await shot(p, OUT, `rq_${rb}`); await closeAll(p);
    await tp('mp_rqo'); await p.waitForTimeout(500); await p.evaluate(() => { const bt = document.querySelector('#modal.on [data-rq]'); if (bt) bt.click(); }); await p.waitForTimeout(500); await closeAll(p);
    const again = await p.evaluate(() => Life.rqClaim());
    const j1 = await J();
    console.log(`${rb}환 지역 의뢰: 옥 +${j1 - j0} (기대 ${await p.evaluate(() => BAL.rqJade)}) 팝업="${pop}" 다시받기=${JSON.stringify(again)}`);
    // 지역 도감 완성
    await tp('mp_dxa'); await p.waitForTimeout(300);
    const k0 = await J();
    const w = rb, i = await p.evaluate(() => regionNow().i);
    const c1 = await p.evaluate(([w, i]) => Life.rdexClaim(w, i), [w, i]); const c2 = await p.evaluate(([w, i]) => Life.rdexClaim(w, i), [w, i]);
    const k1 = await J();
    console.log(`   지역 도감: 첫 ${JSON.stringify(c1 && c1.jade)} 두번째 ${JSON.stringify(c2)} 옥 +${k1 - k0}`);
    // 도감 화면 완성 버튼 두 번
    await tp('mp_dx0'); await tp('mp_dxa'); await tp('mp_dxo'); await p.waitForTimeout(700);
    const k2 = await J();
    await p.evaluate(() => { const bt = document.querySelector('[data-rdc]'); if (bt) { bt.click(); bt.click(); } }); await p.waitForTimeout(700);
    const pop2 = await p.evaluate(() => (document.querySelector('#modal.on .got h2') || {}).textContent || ''); await shot(p, OUT, `dex_${rb}`); await closeAll(p);
    console.log(`   도감 화면 버튼(이미 받은 지역 포함): 옥 +${(await J()) - k2} 팝업="${pop2}"`);
    await tp('mp_dx0');
  }
  // 일일 의뢰 (기존): 다 채우고 두 번 누르기
  await p.evaluate(() => { Game.S.quest.list.forEach(q => { q.have = q.need; q.claimed = false; }); Game.S.quest.bonus = false; });
  const q0 = await J(); const r1 = await p.evaluate(() => [Life.qClaim(0), Life.qClaim(0)]); console.log('일일 의뢰 0번 두 번:', JSON.stringify(r1), '옥 +' + ((await J()) - q0));
  console.log('ERRORS', errs.length, errs.slice(0, 8));
  await b.close();
})();
