// BAL.starterOn = 0 · BAL.shopTabs = 0 일 때 상점 화면이 예전 페이지와 똑같은지 (상점 탭 HTML 비교 · 0환/3환/1환 · 신입 패키지 산 계정/안 산 계정)
// 사용: node tools/qa/shop_flag0.js <새 시험 html> <예전 시험 html>
const { open, closeAll } = require('./lib');
const [NEW, OLD] = process.argv.slice(2);
const grab = async f => {
  const { b, page: p, errs } = await open(f, { maps: 1, shop: 0 });
  await p.evaluate(() => { Winter.active = () => false; }); await closeAll(p);
  const out = {};
  for (const [rb, rank, st] of [[0, 0, 0], [0, 3, 0], [1, 3, 1], [1, 5, 0]]) {
    await p.evaluate(([rb, rank, st]) => { const s = Game.S; s.reborn = rb; s.rank = rank; s.bought = s.bought || {}; if (st) s.bought.starter = 1; else delete s.bought.starter; delete s.stIntro; delete s.stOffer; Game.apply(); Game.save(); }, [rb, rank, st]);
    await p.waitForTimeout(2000); await closeAll(p);
    await p.evaluate(() => document.querySelector('#tabs button[data-tab="shop"]').click()); await p.waitForTimeout(700);
    out[`${rb}_${rank}_${st}`] = await p.evaluate(() => ({ html: document.getElementById('panel').innerHTML.replace(/\s+/g, ' ').replace(/\d{1,2}:\d{2}(:\d{2})?/g, 'T').replace(/> </g, '><').replace(/grid2 one/g, 'grid2').replace(/(--soul\)">)\+[^<]*/g, '$1+N'), modal: !!document.querySelector('#modal.on'), lamp: Decor.owned('st_lamp') }));
    await p.evaluate(() => document.querySelector('#tabs button[data-tab="grow"]').click()); await p.waitForTimeout(300);
  }
  await b.close(); return { out, errs };
};
(async () => {
  const a = await grab(NEW), o = await grab(OLD); let bad = 0;
  for (const k of Object.keys(a.out)) {
    const x = a.out[k], y = o.out[k];
    const same = x.html === y.html && x.modal === y.modal && !x.lamp;
    if (!same) { bad++; let i = 0; while (i < x.html.length && x.html[i] === y.html[i]) i++; console.log('DIFF', k, 'modal', x.modal, y.modal, 'lamp', x.lamp, '\n new:', x.html.slice(Math.max(0, i - 80), i + 120), '\n old:', y.html.slice(Math.max(0, i - 80), i + 120)); }
    else console.log('SAME', k);
  }
  console.log('ERRORS', a.errs.length + o.errs.length, a.errs.concat(o.errs).slice(0, 3));
  console.log(bad ? 'FAIL' : 'ALL SAME');
})();
