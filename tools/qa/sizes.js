// 화면 크기별 비교: 대개편 새 화면을 360×640 / 390×844 / 412×915 / 768×1024 로 찍고, 대개편 끔(1.1.1 모습) 필드도 같이 찍는다.
// 사용: node tools/qa/sizes.js <시험 html(훅 붙은 것)> <출력 폴더> [lang] [hash=#vet]
const { open, closeAll, shot } = require('./lib');
const [FILE, OUT, LANG = 'ko', HASH = '#vet'] = process.argv.slice(2);
const SIZES = [[360, 640], [390, 844], [412, 915], [768, 1024]];
const WINS = [
  ['goalmenu', `document.getElementById('btn-goal').click()`],
  ['daily', `document.getElementById('btn-goal').click(); setTimeout(() => document.querySelector('#modal.on [data-gt="day"]').click(), 350)`],
  ['collect', `document.getElementById('btn-goal').click(); setTimeout(() => document.querySelector('#modal.on [data-gt="star"]').click(), 350)`],
  ['qlmain', `UI._qlist('main')`], ['qlday', `UI._qlist('day')`], ['qlrun', `UI._qlist('run')`],
  ['chal', `document.querySelector('#g-chal .mg-btn').click()`],
  ['region', `document.getElementById('region').click()`],
  ['board', `document.getElementById('btn-quest').click()`],
  ['news', `document.getElementById('btn-set').click(); setTimeout(() => document.getElementById('s-news').click(), 350)`],
  ['fish', `UI._fish()`], ['fishev', `UI._ev()`], ['wpack', `UI._iap('wp1')`], ['starter', `UI._iap('starter')`],
  ['dex', `document.querySelector('#tabs button[data-tab="life"]').click()`],
  ['shop', `document.querySelector('#tabs button[data-tab="shop"]').click()`],
];
(async () => {
  let errN = 0;
  for (const [w, h] of SIZES) {
    for (const maps of [0, 1]) {
      const { b, page: p, errs } = await open(FILE, { w, h, hash: HASH, maps, lang: LANG, shop: maps, wait: 3500 });
      await closeAll(p, 12); await p.waitForTimeout(800); await closeAll(p, 6);
      await shot(p, OUT, `field_m${maps}_${LANG}_${w}`);
      if (maps) for (const [name, code] of WINS) {
        try { await p.evaluate(code); } catch (e) { console.log('OPENFAIL', name, w, String(e).slice(0, 80)); }
        await p.waitForTimeout(1100);
        await shot(p, OUT, `${name}_${LANG}_${w}`);
        // 넘침 점검: 창 안에서 글자가 잘린 요소
        const over = await p.evaluate(() => [...document.querySelectorAll('#modal.on *, #rgdrop *, #g-chal *, #panel *')].filter(e => e.offsetParent && e.children.length === 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').map(e => (e.className || e.tagName) + ':' + e.textContent.slice(0, 20)).slice(0, 5));
        if (over.length) console.log('CLIP', name, w, JSON.stringify(over));
        await p.evaluate(() => { const d = document.getElementById('rgdrop'); if (d) d.remove(); const g = document.querySelector('#g-chal.on .mg-btn'); if (g) g.click(); });
        await closeAll(p, 8); await p.waitForTimeout(300);
      }
      errN += errs.length; if (errs.length) console.log('ERR', w, maps, errs.slice(0, 3));
      await b.close();
    }
  }
  console.log('ERRORS', errN);
})();
