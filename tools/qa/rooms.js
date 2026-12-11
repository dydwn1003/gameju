// 뒷산 · 팔열지옥 들어갔다 나오기 (세계마다): 지역으로 돌아왔을 때 맵·이름표·버튼이 원래대로인지
// 사용: node tools/qa/rooms.js <시험 html> <출력 폴더> [maps]
const { open, closeAll, shot } = require('./lib');
const [FILE, OUT, MAPS = '1'] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#maps', maps: +MAPS });
  await closeAll(p);
  for (const rb of [0, 1, 2, 3, 4, 5]) for (const k of ['mountain', 'hell']) {
    await p.evaluate(rb => { Game.S.reborn = rb; Game.S.rank = 7; Game.apply(); }, rb); await p.waitForTimeout(500); await closeAll(p);
    const r0 = await p.evaluate(() => document.getElementById('region').textContent);
    await p.evaluate(k => UI._poi(k === 'mountain' ? 'mtgate' : 'hellgate'), k);
    // hooks 가 밖에 없으면 화면 흐름 대신 직접 (같은 함수)
    const inRoom = await p.evaluate(() => Scene.inRoom());
    if (!inRoom) await p.evaluate(k => { const m = document.querySelector('#rm-out'); }, k);
    await p.waitForTimeout(1200); await closeAll(p); await shot(p, OUT, `room_${rb}_${k}`);
    const st1 = await p.evaluate(() => ({ room: Scene.inRoom(), cls: document.body.classList.contains('in-room') }));
    await p.evaluate(() => { const o = document.getElementById('rm-out'); if (o) o.click(); }); await p.waitForTimeout(1200); await closeAll(p);
    const st2 = await p.evaluate(() => ({ room: Scene.inRoom(), cls: document.body.classList.contains('in-room'), side: document.getElementById('side').style.display, region: document.getElementById('region').textContent }));
    console.log(`${rb}환 ${k}`, 'in', JSON.stringify(st1), 'out', JSON.stringify(st2), st2.region === r0 ? '' : '!! 지역 이름 바뀜 ' + r0);
  }
  console.log('ERRORS', errs.length, errs.slice(0, 8));
  await b.close();
})();
