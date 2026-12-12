// 사람 눈 점검용 화면 모음: 화면 크기 × 상태(기존 5환 유저 #vet · 새 유저 #maps) × 대개편 끔/켬 으로 주요 화면을 찍는다.
// 사용: node tools/qa/eye.js <시험 html> <출력 폴더> [lang]
const { open, closeAll, shot } = require('./lib');
const [FILE, OUT, LANG = 'ko'] = process.argv.slice(2);
const SIZES = [[360, 640], [390, 780], [412, 915], [768, 1024]];
(async () => {
  for (const [w, h] of SIZES) for (const hash of ['#vet', '#maps']) for (const maps of [0, 1]) {
    const tag = `${w}x${h}_${hash.slice(1)}_m${maps}`;
    const { b, page: p, errs } = await open(FILE, { w, h, hash, maps, lang: LANG, shop: maps, wait: 3500 });
    await closeAll(p, 12); await p.waitForTimeout(800); await closeAll(p, 6);
    await shot(p, OUT, tag + '_1field');
    if (w === 390) {
      await p.evaluate(() => document.querySelector('#tabs button[data-tab="shop"]').click()); await p.waitForTimeout(900); await closeAll(p, 4);
      await shot(p, OUT, tag + '_2shop');
      await p.evaluate(() => document.querySelector('#tabs button[data-tab="shop"]').click()); await p.waitForTimeout(500);
      { await p.click('#region', { force: true }).catch(() => {}); await p.waitForTimeout(700); await shot(p, OUT, tag + '_3region'); await closeAll(p, 3); await p.mouse.click(10, 400); await p.waitForTimeout(400); }
    }
    console.log(tag, 'errors', errs.length, errs.slice(0, 3));
    await b.close();
  }
})();
