// 백귀야행 동안 연출 · 토스트 미루기 점검: 행렬 중 토스트 · 지역 도감 연출이 안 뜨고, 끝 창을 닫은 뒤 순서대로 뜨는지 · 우두머리 안 나오는지
// node tools/qa/parade_hold.js <시험 페이지> [maps 0|1]
const { open, closeAll } = require('./lib.js');
const [file, MAPS = '1'] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(file, { hash: '#maps', maps: +MAPS });
  await closeAll(p);
  await p.evaluate(() => { const S = Game.S; S.reborn = 1; S.rank = 2; S.tut = 'done'; Game.apply(); Game.save(); });
  await p.waitForTimeout(5000); await closeAll(p);
  await p.evaluate(() => document.querySelector('#tp [data-r="mp_pa"]').onclick()); await p.waitForTimeout(2500);
  const par = await p.evaluate(() => document.body.classList.contains('parading'));
  // 행렬 중: 토스트(도깨비 상인과 같은 길) + 지역 도감 연출(랜드마크 · 도감 등록과 같은 길)
  await p.evaluate(() => { UI.toast('시험 토스트 (행렬 중)', 3000, [{ label: '보러 가기', cls: '', fn: () => {} }]); UI.__ret('lm'); });
  await p.waitForTimeout(1500);
  const mid = await p.evaluate(() => ({ toasts: document.querySelectorAll('#toasts .toast').length, rbn: !!document.getElementById('rbn'), boss: Scene.wraithNamed && Scene.wraithNamed() }));
  for (let i = 0; i < 60; i++) { if (!(await p.evaluate(() => document.body.classList.contains('parading')))) break; await p.waitForTimeout(500); }
  await p.waitForTimeout(800);
  await closeAll(p); const seen = { toast: 0, rbn: 0 };
  for (let i = 0; i < 16; i++) { const s = await p.evaluate(() => ({ t: document.querySelectorAll('#toasts .toast').length, r: !!document.getElementById('rbn') })); if (s.t) seen.toast = 1; if (s.r) seen.rbn = 1; await p.waitForTimeout(400); }
  console.log(JSON.stringify({ maps: +MAPS, parading: par, mid, after: seen }));
  console.log('ERRORS', errs.length, JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
