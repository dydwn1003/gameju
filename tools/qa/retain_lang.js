// 오래 즐기는 장치 화면 4개 언어: 번역 빠짐(한글 남음) · 글자 넘침 확인 + 캡처
// node tools/qa/retain_lang.js <시험 페이지> [스크린샷 폴더]
const { open, closeAll } = require('./lib.js');
const file = process.argv[2], out = process.argv[3] || '';
const left = () => { const r = [], w = document.createTreeWalker(document.querySelector('#modal.on') || document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.textContent.trim(); if (/[가-힣]/.test(t) && n.parentElement.closest('#modal.on, #rbn')) r.push(t); } const b = document.getElementById('rbn'); if (b && /[가-힣]/.test(b.textContent)) r.push('[rbn] ' + b.textContent); return r; };
const over = () => [...document.querySelectorAll('#modal.on *, #rbn *, #btn-goal *')].filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible' && !/gl-body|mbox|wv-hd/.test(e.className)).map(e => e.className + ':' + e.textContent.slice(0, 30));
(async () => {
  const miss = new Set(), ovs = [];
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const { b, page, errs } = await open(file, { hash: '#vet', lang }); await closeAll(page);
    const snap = async name => { await page.waitForTimeout(350); if (lang !== 'ko') (await page.evaluate(left)).forEach(x => miss.add(x)); (await page.evaluate(over)).forEach(x => ovs.push(lang + ' ' + name + ' ' + x)); if (out) await page.screenshot({ path: `${out}/${name}_${lang}.png` }); };
    await page.evaluate(() => { Ret.st().at = { n: 6, d: new Date(Date.parse(kstDay() + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10), g: {} }; });
    await page.click('#btn-goal'); await snap('goal_menu');
    await page.click('[data-gt="day"]'); await snap('goal_day');
    await page.click('#gl-back'); await page.click('[data-gt="star"]'); await snap('goal_star');
    await closeAll(page);
    await page.evaluate(() => UI.__ret && UI.__ret('attend')); await snap('attend');
    await page.evaluate(() => { const b = document.getElementById('a-go'); b && b.click(); }); await page.waitForTimeout(300); await snap('attend_got'); await closeAll(page, 1); await page.waitForTimeout(1600); await snap('streak7'); await closeAll(page);
    await page.evaluate(() => UI.__ret && UI.__ret('set')); await snap('settings'); await closeAll(page);
    for (const k of ['big', 'boss', 'lm', 'world', 'box', 'star', 'title', 'cb', 'nw', 'rqdone', 'small']) { await page.evaluate(k => UI.__ret && UI.__ret(k), k); await snap('pop_' + k); await closeAll(page); await page.waitForTimeout(200); }
    await page.evaluate(() => document.getElementById('me-card').click()); await snap('stats'); await closeAll(page);
    if (errs.length) console.log(lang, errs);
    await b.close();
  }
  console.log('MISS', JSON.stringify([...miss], null, 0)); console.log('OVER', ovs.join('\n'));
})();
