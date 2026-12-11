// 지나온 지역 목록(세계별 접기 · 펴기) 그림: node tools/maps/step5_shots.js <시험 페이지 html> <폴더> [lang]
// 시험 패널 숨김 · window.__TEST=1 · 서버 기록 없음
const { open, closeAll } = require('../qa/lib');
const fs = require('fs'), path = require('path');
const file = process.argv[2], dir = process.argv[3], lang = process.argv[4] || 'ko'; fs.mkdirSync(dir, { recursive: true });
(async () => {
  const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, dpr: 2, lang: lang === 'ko' ? '' : lang, maps: 1 });
  await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; Scene.setXmas(false); const S = Game.S; S.tut = 'done'; S.otut = 'done'; S.mtip = { ev: 1, sp: 1, npc: 1, rdex: 1, region: 1, hide: 1 }; S.reborn = 3; S.rank = 5; S.mapAt = null; Game.apply(); S.rbCatch = null; Game.save(); UI.render && UI.render(); });
  await p.addStyleTag({ content: '#tp, #tp-tabs, .tp-btn, [id^="tp"] { display: none !important; }' });
  for (let k = 0; k < 4; k++) { await p.waitForTimeout(700); await closeAll(p); }
  await p.addStyleTag({ content: '.toast, #toast, #toasts { display: none !important; }' });
  await p.click('#region'); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(dir, `list_fold_${lang}.png`) });
  await p.evaluate(() => document.querySelector('#rgdrop [data-mw="1"]').click()); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(dir, `list_open1_${lang}.png`) });
  console.log(lang, 'errors', errs.length); await b.close();
})();
