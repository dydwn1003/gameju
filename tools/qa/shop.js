// 상점 탭(BAL.shopTabs) · 신입 차사 패키지 강화(BAL.starterOn) 점검
// - shop 0: 예전 한 줄 목록 (탭 없음 · 가치 표시 없음 · 소개 창 없음)
// - shop 1: 탭 5개 · 상품이 모두 어느 탭엔가 있음 · 처음 상점 열 때 소개 한 번 · 모의 결제 1번 지급(전용 소품 포함) · 다시 못 삼 · 산 뒤 숨김
//           예전에 산 계정은 전용 소품만 한 번 (다시 켜도 또 안 줌)
// 사용: node tools/qa/shop.js <시험 html> [shop 0|1] [lang] [스크린샷 폴더]
const { open, ready, closeAll } = require('./lib');
const fs = require('fs');
const [FILE, SHOP = '1', LANG = 'ko', OUT = ''] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(FILE, { maps: 1, shop: +SHOP, lang: LANG, dpr: OUT ? 2 : 1 });
  const log = (...a) => console.log(...a);
  const shot = async n => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/${n}_${LANG}.png` }); } };
  const fails = [];
  const ok = (c, m) => { if (!c) fails.push(m); log(c ? 'OK  ' : 'FAIL', m); };
  await closeAll(p);
  await p.evaluate(() => { const s = Game.S; s.bought = s.bought || {}; delete s.bought.starter; delete s.stOffer; delete s.stIntro; s.reborn = 1; s.rank = 3; Game.save(); });
  await p.waitForTimeout(2500); await closeAll(p);
  const flags = await p.evaluate(() => ({ st: BAL.starterOn, tb: BAL.shopTabs }));
  log('flags', JSON.stringify(flags));
  const openShop = async () => { await p.evaluate(() => document.querySelector('#tabs button[data-tab="shop"]').click()); await p.waitForTimeout(900); };
  await openShop();
  const intro = await p.evaluate(() => (document.querySelector('#modal.on h2') || {}).textContent || '');
  if (SHOP === '0') {
    ok(!intro, 'shop0: 소개 창 없음');
    ok(!(await p.evaluate(() => !!document.querySelector('.shop-tabs'))), 'shop0: 탭 없음');
    ok(!(await p.evaluate(() => /가치 \d/.test(document.getElementById('panel').textContent))), 'shop0: 가치 표시 없음');
    ok(!(await p.evaluate(() => Decor.owned('st_lamp'))), 'shop0: 소품 없음');
    await p.evaluate(() => { Game.S.bought.starter = 1; Game.save(); }); await p.waitForTimeout(5000);
    ok(!(await p.evaluate(() => Decor.owned('st_lamp'))), 'shop0: 산 계정도 소품 자동 지급 없음');
  } else {
    ok(/신입 차사 패키지/.test(await p.evaluate(() => (document.querySelector('#modal.on') || {}).innerText || '')) || !!intro, 'shop1: 처음 상점 열면 소개 창: ' + intro);
    ok(await p.evaluate(() => !!document.querySelector('#modal.on img') && /갓등|lamp|笠|灯/i.test(document.querySelector('#modal.on').innerText)), 'shop1: 소개 창에 전용 소품');
    await shot('intro');
    await closeAll(p);
    await p.evaluate(() => document.querySelector('#tabs button[data-tab="grow"]').click()); await p.waitForTimeout(400); await openShop();
    ok(!(await p.evaluate(() => !!document.querySelector('#modal.on'))), 'shop1: 두 번째 열 때 소개 안 뜸');
    const tabs = await p.evaluate(() => [...document.querySelectorAll('.shop-tabs button')].map(x => x.dataset.stab));
    ok(tabs.join() === 'rec,lim,pack,jade,month', 'shop1: 탭 5개 ' + tabs.join());
    // 모든 상품이 어느 탭엔가 있음
    const seen = new Set();
    for (const t of tabs) {
      await p.evaluate(t => document.querySelector(`.shop-tabs [data-stab="${t}"]`).click(), t); await p.waitForTimeout(400);
      const ids = await p.evaluate(() => [...document.querySelectorAll('#panel [data-iap]')].map(x => x.dataset.iap));
      ids.forEach(i => seen.add(i));
      const ov = await p.evaluate(() => { document.querySelectorAll('.shop-tabs .dot').forEach(d => d.style.display = 'none'); const r = [...document.querySelectorAll('#panel .nm, #panel .ds, #panel button, .shop-tabs button')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 30)); document.querySelectorAll('.shop-tabs .dot').forEach(d => d.style.display = ''); return r; });
      ok(!ov.length, `shop1: ${t} 탭 글자 넘침 없음 ${ov.slice(0, 3).join(' | ')}`);
      log(t, ids.join(','), '| 가치:', await p.evaluate(() => [...document.querySelectorAll('#panel .ds')].filter(e => /\d+(\.\d)?/.test(e.textContent) && e.style.color).map(e => e.textContent).filter(x => /가치|Value|価値|价值/.test(x)).join(' ')));
      await shot('tab_' + t);
    }
    const need = await p.evaluate(() => SHOP_IAP.filter(P => !P.lvPack && !P.wPack && (!P.fev || FishEv.on())).map(P => P.id));
    const miss = need.filter(i => !seen.has(i));
    ok(!miss.length, 'shop1: 빠진 상품 없음 ' + miss.join(','));
    // 추천 탭 맨 위가 신입 패키지
    await p.evaluate(() => document.querySelector('.shop-tabs [data-stab="rec"]').click()); await p.waitForTimeout(400);
    ok(await p.evaluate(() => ([...document.querySelectorAll('#panel [data-iap]')].find(x => !/^wp/.test(x.dataset.iap)) || {}).dataset.iap === 'starter'), 'shop1: 추천 맨 위(세계 패키지 다음) 신입 패키지');
    // 모의 결제
    const s0 = await p.evaluate(() => ({ j: Game.S.jade, m: Game.lv('minion') }));
    await p.evaluate(() => document.querySelector('#panel [data-iap="starter"]').click()); await p.waitForTimeout(500);
    await p.evaluate(() => { const bt = document.getElementById('rp-buy'); bt && bt.click(); }); await p.waitForTimeout(1500);
    const pop = await p.evaluate(() => (document.querySelector('#modal.on') || {}).innerText || '');
    await shot('paid');
    ok(/갓등|lamp|笠|灯/i.test(pop), 'shop1: 지급 팝업에 소품');
    await closeAll(p);
    const s1 = await p.evaluate(() => ({ j: Game.S.jade, m: Game.lv('minion'), d: Decor.owned('st_lamp'), b: Game.S.bought.starter }));
    ok(s1.j - s0.j === 200 && s1.d === 1 && s1.b === 1, 'shop1: 지급 옥 ' + (s1.j - s0.j) + ' 소품 ' + s1.d);
    ok(!(await p.evaluate(() => Game.iap('starter'))), 'shop1: 다시 못 삼(일반)');
    ok(!(await p.evaluate(() => Game.iap('starter', true))), 'shop1: 다시 못 삼(결제 확인 경로)');
    ok(await p.evaluate(() => Decor.owned('st_lamp')) === 1, 'shop1: 소품 1개 그대로');
    await openShop();
    ok(await p.evaluate(() => !document.querySelector('#panel [data-iap="starter"]')), 'shop1: 산 뒤 추천에서 빠짐');
    // 예전에 산 계정: 소품만 한 번
    await p.evaluate(() => { const d = Decor.ensure(); delete d.own.st_lamp; delete d.got.st_lamp; Game.save(); });
    await p.waitForTimeout(5000);
    const gp = await p.evaluate(() => (document.querySelector('#modal.on h2') || {}).textContent || '');
    await shot('retro');
    ok(/갓등|lamp|笠|灯/i.test(gp) && await p.evaluate(() => Decor.owned('st_lamp')) === 1, 'shop1: 예전 구매자 소품 지급 창 ' + gp);
    await closeAll(p);
    await p.waitForTimeout(4000);
    ok(!(await p.evaluate(() => !!document.querySelector('#modal.on'))) && await p.evaluate(() => Decor.owned('st_lamp')) === 1, 'shop1: 다시 안 줌');
    // 소품 상점에 보이는지 (얻는 법)
    log('pre-reload', JSON.stringify(await p.evaluate(() => [!!localStorage.getItem('jeoseung_v1'), (document.querySelector('#modal.on') || {}).innerText || '', location.hash, sessionStorage.getItem('qa0')])));
    await p.evaluate(() => Game.save()); await p.waitForTimeout(1200); await p.reload(); await ready(p); await p.waitForTimeout(2500); await closeAll(p);   // 무거울 때 저장을 불러오기 전에 읽어 빈 상태로 보이던 것 (간헐 실패 원인)
    { const v = await p.evaluate(() => [Decor.owned('st_lamp'), (localStorage.getItem('jeoseung_v1') || '').includes('st_lamp'), !!Game.S.bought.starter, Game.S.reborn]); ok(v[0] === 1, 'shop1: 새로고침 뒤에도 1개 ' + JSON.stringify(v)); }
  }
  log('ERRORS', errs.length, errs.slice(0, 5));
  log(fails.length ? `FAILS ${fails.length}` : 'ALL PASS');
  await b.close();
})();
