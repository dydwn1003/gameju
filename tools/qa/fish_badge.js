// 낚시 결과 창 NEW · 완벽 배지 크기 비교: node badge.js <page> <out> <tag>
const { open, closeAll } = require('./lib.js');
const [file, out, tag] = process.argv.slice(2);
(async () => {
  const res = [];
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const { b, page, errs } = await open(file, { hash: '#vet', lang, maps: 0, w: 390, h: 780 }); await closeAll(page);
    const combos = [['new', { first: 1 }], ['pf', { perfect: 1 }], ['both', { first: 1, perfect: 1 }], ['none', {}], ['all', { first: 1, perfect: 1, big: 1, rec: 1 }], ['tr_new', { first: 1, tr: 1 }], ['tr_both', { first: 1, perfect: 1, tr: 1 }], ['nodesc_both', { first: 1, perfect: 1, nodesc: 1 }], ['ev_both', { first: 1, perfect: 1, ev: 1 }], ['ev_lg', { first: 1, perfect: 1, ev: 1, legend: 1 }]];
    for (const [n, o] of combos) {
      const m = await page.evaluate(o => {
        const F0 = o.tr ? Fish.LIST.find(x => x.g === 'T') || Fish.LIST[0] : o.legend ? Fish.LIST.find(x => x.id === 'imugi') || Fish.LIST[0] : Fish.LIST[3];
        const F = o.nodesc ? Object.assign({}, F0, { desc: '' }) : F0;
        const r = { fish: F, cm: 42, first: !!o.first, perfect: !!o.perfect, big: !!o.big, rec: !!o.rec, tr: !!o.tr, legend: !!o.legend, souls: 12345, jade: o.first ? 5 : 0, ms: [], lvUp: 0 };
        if (o.ev) r.ev = { score: 10, bounty: null };
        UI._fishDone(r);
        const q = s => [...document.querySelectorAll('#modal.on ' + s)].map(e => { const b = e.getBoundingClientRect(); return [e.className.replace('fs-tag ', ''), Math.round(b.width * 10) / 10, Math.round(b.height * 10) / 10, Math.round(b.top * 10) / 10]; });
        const tg = document.querySelector('#modal.on .fs-tags').getBoundingClientRect();
        return { tags: q('.fs-tag'), cm: q('.fs-cm'), row: [Math.round(tg.width), Math.round(tg.height * 10) / 10] };
      }, o);
      await page.waitForTimeout(350);
      const el = await page.$('#modal.on .mbox'); if (out) await el.screenshot({ path: `${out}/${tag}_${lang}_${n}.png` });
      res.push(`${lang} ${n} row=${m.row} cm=${JSON.stringify(m.cm)} tags=${JSON.stringify(m.tags)}`);
      await page.evaluate(() => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML = ''; });
    }
    if (errs.length) res.push('ERR ' + errs.slice(0, 3).join(' / '));
    await b.close();
  }
  console.log(res.join('\n'));
})();
