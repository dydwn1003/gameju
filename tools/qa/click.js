// 2. 클릭: 위 HUD · 옆 버튼 · 아래 탭을 실제 마우스로 눌러 창이 열리고 닫히는지, 오류가 없는지.
// 사용: node tools/qa/click.js <시험 html> <출력 폴더> [maps] [lang] [rb] [rank]
const { open, closeAll, hitTop, shot } = require('./lib');
const [FILE, OUT, MAPS = '1', LANG = 'ko', RB = '0', RANK = '5'] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs, net } = await open(FILE, { hash: '#maps', maps: +MAPS, lang: LANG });
  await p.evaluate(([rb, rk]) => { const s = Game.S; s.reborn = rb; s.rank = rk; s.otut = 'done'; try { Scene.setReborn && Scene.setReborn(rb); Game.apply(); } catch (e) {} }, [+RB, +RANK]);
  await p.waitForTimeout(1500); await closeAll(p);
  const what = () => p.evaluate(() => {
    const m = document.querySelector('#promo.on') || document.querySelector('#modal.on');
    const sh = document.querySelector('#sheet'); const so = sh && getComputedStyle(sh).transform !== 'none' && sh.getBoundingClientRect().top < innerHeight - 60;
    const ov = document.querySelector('.ov, .overlay.on, #tw-ov');
    const ca = document.getElementById('cafe-ask'); if (ca) return 'cafe-ask';
    return m ? 'modal:' + ((m.querySelector('h2,h3,.title-logo') || {}).textContent || m.innerText.slice(0, 20)).trim().replace(/\n/g, ' ') : so ? 'sheet:' + ((document.querySelector('#panel h2, #panel h3, #panel .ttl') || {}).textContent || '').trim().slice(0, 20) : '';
  });
  const res = [];
  const ids = ['#btn-notice', '#btn-cafe', '#btn-mail', '#btn-rankb', '#btn-set', '#me-card', '#rk-chip', '#story-bar', '#btn-tgift', '#btn-month', '#btn-boost', '#btn-nb', '#btn-attend', '#btn-parade', '#btn-tower', '#btn-quest', '#btn-office', '#cur-jade i', '#buffs > *'];
  for (const sel of ids) {
    await closeAll(p); const h = await hitTop(p, sel);
    if (h !== 'top') { res.push([sel, h]); continue; }
    await p.click(sel, { timeout: 3000 }).catch(e => res.push([sel, 'clickerr']));
    await p.waitForTimeout(900);
    const w = await what(); res.push([sel, w || '(아무 창 없음)']);
    await shot(p, OUT, 'c_' + sel.replace(/[^a-z0-9]/gi, '_'));
    await closeAll(p);
    await p.evaluate(() => { if (window.UI && UI.closeSheet) UI.closeSheet(); if (Scene.inOffice && Scene.inOffice()) { const x = document.querySelector('#btn-office'); } });
    // 집무실에 들어갔으면 나오기
    await p.evaluate(() => { try { if (Scene.inOffice()) document.querySelector('#btn-office').click(); } catch (e) {} });
    await p.waitForTimeout(500); await closeAll(p);
  }
  for (const t of ['grow', 'life', 'minion', 'pet', 'rank', 'shop']) {
    await closeAll(p);
    await p.click(`#tabs [data-tab="${t}"]`).catch(() => res.push(['tab ' + t, 'clickerr']));
    await p.waitForTimeout(800); res.push(['tab ' + t, await what()]); await shot(p, OUT, 'tab_' + t);
    // 탭 안 버튼 수 · 넘침(가로 스크롤) 확인
    res.push(['  overflow ' + t, await p.evaluate(() => { const o = []; document.querySelectorAll('#panel *').forEach(e => { if (e.children.length === 0 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible' && e.textContent.trim()) o.push(e.textContent.trim().slice(0, 16)); }); return o.slice(0, 8); })]);
    await closeAll(p);
  }
  await p.click(`#tabs [data-tab="shop"]`).catch(() => {}); await p.waitForTimeout(500); await p.click(`#tabs [data-tab="shop"]`).catch(() => {}); await p.waitForTimeout(600);
  res.push(['tab again closes', await what()]);
  for (const r of res) console.log(JSON.stringify(r));
  console.log('ERRORS', errs.length, errs.slice(0, 8)); console.log('NET', net.length);
  await b.close();
})();
