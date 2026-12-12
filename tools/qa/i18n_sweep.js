// 최종 번역 점검: 맵 대개편 · 지속 장치 · 상점 탭 화면을 세계(0·1·3·5환)마다 4개 언어로 열어
// 화면에 남은 한글(번역 빠짐) · 글자 넘침을 모은다. 캡처는 ko·en 만 (출력 폴더를 주면).
// 사용: node tools/qa/i18n_sweep.js <hooks 붙은 시험 html> [출력 폴더] [언어들 en,ja,zh]
const { open, closeAll } = require('./lib.js');
const fs = require('fs');
const [FILE, OUT = '', LANGS = 'ko,en,ja,zh'] = process.argv.slice(2);
const left = () => {
  const r = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const t = n.textContent.trim(); if (!/[가-힣]/.test(t) || /저승이/.test(t)) continue;
    const e = n.parentElement; if (!e || e.closest('#tp,#tp-tg,script,style,#toasts')) continue;
    let a = e, hid = false; while (a) { const c = getComputedStyle(a); if (c.display === 'none' || c.visibility === 'hidden') { hid = true; break; } a = a.parentElement; }
    const rc = e.getBoundingClientRect(); if (hid || !rc.width || rc.bottom < 0 || rc.top > innerHeight) continue;
    r.push(t.slice(0, 70));
  }
  return r;
};
const over = () => [...document.querySelectorAll('#modal.on *, #promo.on *, #panel *, #hud *, #rgdrop *, #rbn *')].filter(e => e.clientWidth && e.offsetParent && e.scrollWidth > e.clientWidth + 2 && !['visible', ''].includes(getComputedStyle(e).overflowX) && !/gl-body|mbox|wv-hd|panel|scroll|dex\b|subtabs/.test(e.className) && e.textContent.trim() && !/\?\?\?/.test(e.textContent)).map(e => (e.className || e.tagName) + ':' + e.textContent.trim().slice(0, 30));
(async () => {
  const miss = {}, ovs = [], errAll = [];
  for (const lang of LANGS.split(',')) {
    const { b, page: p, errs } = await open(FILE, { hash: '#vet', lang, shop: 1 }); await closeAll(p);
    await p.evaluate(() => { BAL.starterOn = 1; BAL.shopTabs = 1; if (typeof Winter !== 'undefined') Winter.active = () => false; });
    const snap = async (name, cap) => {
      await p.waitForTimeout(400);
      if (lang !== 'ko') (await p.evaluate(left)).forEach(x => { (miss[x] = miss[x] || new Set()).add(lang + ':' + name); });
      (await p.evaluate(over)).forEach(x => ovs.push(lang + ' ' + name + ' ' + x));
      if (OUT && cap && (lang === 'ko' || lang === 'en')) { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/${name}_${lang}.png` }); }
    };
    for (const w of [0, 1, 3, 5]) {
      await closeAll(p);
      await p.evaluate(w => { const S = Game.S; S.rank = RANKS.findIndex(r => r.region === 4); if (S.rank < 0) S.rank = 4; S.reborn = w; S.tut = 'done'; Scene.setReborn(w); Game.apply(); Life.ensure(); S.rq = null; Life.rqNow && Life.rqNow(); }, w);
      await p.waitForTimeout(900); await closeAll(p);
      await snap(`w${w}_field`, w === 1);
      await p.evaluate(() => document.getElementById('region').click()); await snap(`w${w}_drop`, w === 5);
      await p.evaluate(() => { const r = document.querySelector('#rgdrop .mworld'); r && r.click(); }); await snap(`w${w}_drop2`, false);
      await p.evaluate(() => document.getElementById('region').click());
      await p.evaluate(() => document.getElementById('btn-quest').click()); await snap(`w${w}_board`, w === 1); await closeAll(p);
      await p.evaluate(() => document.getElementById('btn-goal').click()); await snap(`w${w}_goal_menu`, w === 0);
      for (const t of ['day', 'star']) { await p.evaluate(() => { const e = document.querySelector('#gl-back'); e && e.click(); }); await p.waitForTimeout(350); await p.evaluate(t => { const e = document.querySelector(`#modal.on [data-gt="${t}"]`); e && e.click(); }, t); await snap(`w${w}_goal_${t}`, w === 0); }
      await closeAll(p);
      await p.evaluate(() => document.querySelector('#tabs [data-tab="life"]').click()); await p.waitForTimeout(300);
      await p.evaluate(() => { const e = document.querySelector('#panel [data-sub="dex"]'); e && e.click(); }); await p.waitForTimeout(400);
      const cats = await p.evaluate(() => [...document.querySelectorAll('#panel [data-dcat]')].map(e => e.dataset.dcat));
      for (const c of cats) { await p.evaluate(c => document.querySelector(`#panel [data-dcat="${c}"]`).click(), c); await snap(`w${w}_dex_${c}`, w === 3); await p.evaluate(() => { const e = document.querySelector('#panel [data-rdx], #panel [data-rsi], #panel .dex .pbox'); e && e.click(); }); await snap(`w${w}_dex_${c}_info`, false); await closeAll(p); }
      if (w === 1) {
        await p.evaluate(() => document.querySelector('#tabs [data-tab="shop"]').click()); await p.waitForTimeout(600); await closeAll(p);
        for (const t of ['rec', 'lim', 'pack', 'jade', 'month']) { await p.evaluate(t => { const e = document.querySelector(`#panel [data-stab="${t}"]`); e && e.click(); }, t); await snap(`shop_${t}`, true); }
        await p.evaluate(() => UI.__ret && UI.__ret('set')); await snap('settings', true); await closeAll(p);
      }
      await p.evaluate(() => document.querySelector('#tabs button').click()); await p.waitForTimeout(300);
    }
    errAll.push(...errs.map(e => lang + ' ' + e));
    await b.close();
  }
  const ks = Object.keys(miss); console.log('MISS', ks.length); ks.forEach(k => console.log('  ' + k + '  <- ' + [...miss[k]].slice(0, 4).join(' ')));
  console.log('OVER', ovs.length); ovs.slice(0, 60).forEach(x => console.log('  ' + x));
  console.log('ERRORS', errAll.length, errAll.slice(0, 6));
})();
