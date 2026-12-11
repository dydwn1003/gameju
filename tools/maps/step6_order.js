// 지나온 지역 목록 순서(위 0환 → 아래 지금 환, 세계 안은 첫 계급 → 마지막 계급) · 처음 열 때 지금 세계가 보이는지 · 0환 이름 · 4개 언어 잘림
// node tools/maps/step6_order.js <hooks 붙은 시험 페이지> [스크린샷 폴더]
const { open, closeAll } = require('../qa/lib');
const path = require('path'), fs = require('fs');
const file = process.argv[2], dir = process.argv[3] || ''; if (dir) fs.mkdirSync(dir, { recursive: true });
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const NAME0 = { ko: '저승 입문 길', en: 'Path into the Underworld', ja: '冥途の入口道', zh: '冥途入门路' };
(async () => {
  for (const lang of ['ko', 'en', 'ja', 'zh']) for (const [rb, rank] of [[0, 3], [3, 5], [5, 8]]) {
    const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, dpr: dir && lang === 'ko' && rb === 5 ? 2 : 1, lang: lang === 'ko' ? '' : lang, maps: 1 });
    await p.evaluate(([rb, rank]) => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; Scene.setXmas(false); const S = Game.S; S.tut = 'done'; S.otut = 'done'; S.mtip = { ev: 1, sp: 1, npc: 1, rdex: 1, region: 1, hide: 1 }; S.reborn = rb; S.rank = rank; S.mapAt = null; Game.apply(); S.rbCatch = null; Game.save(); UI.render && UI.render(); }, [rb, rank]);
    await p.addStyleTag({ content: '#tp, #tp-tabs, .tp-btn, [id^="tp"] { display: none !important; } .toast, #toast, #toasts { display: none !important; }' });
    for (let k = 0; k < 4; k++) { await p.waitForTimeout(600); await closeAll(p); }
    await p.click('#region'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const d = document.getElementById('rgdrop'); if (!d) return null;
      const ws = [...d.querySelectorAll('[data-mw]')].map(e => +e.dataset.mw), names = [...d.querySelectorAll('[data-mw] .info b')].map(e => e.textContent);
      const regs = [...d.querySelectorAll('[data-mgo]')].map(e => e.dataset.mgo.split('_').map(Number));
      const at = Game.mapPos(), hw = d.querySelector(`[data-mw="${at.w}"]`), dr = d.getBoundingClientRect(), hr = hw.getBoundingClientRect();
      const clip = [...d.querySelectorAll('b, .mute, .mcnt, button')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').length;
      return { ws, names, regs, vis: hr.top >= dr.top - 1 && hr.bottom <= dr.bottom + 1, clip, at: at.w, over: d.scrollWidth > d.clientWidth + 1 }; });
    if (!r) { ok(false, `${lang} ${rb}환: 목록 안 열림`); await b.close(); continue; }
    const asc = r.ws.every((w, k) => k === 0 || w > r.ws[k - 1]), inAsc = r.regs.every((x, k) => k === 0 || x[1] > r.regs[k - 1][1]);
    ok(asc && r.ws[0] === 0 && r.ws[r.ws.length - 1] === rb, `${lang} ${rb}환: 세계 줄 위→아래 ${r.ws.join(',')}`);
    ok(inAsc && r.regs.length && r.regs[r.regs.length - 1][1] === (rb === 5 ? 8 : rank), `${lang} ${rb}환: 지역 첫 계급→마지막 ${r.regs.map(x => x[1] + 1).join(',')}`);
    ok(r.vis, `${lang} ${rb}환: 처음 열 때 지금 세계 줄이 보임`);
    ok(r.names[0] === NAME0[lang], `${lang} ${rb}환: 0환 이름 "${r.names[0]}"`);
    ok(!r.clip && !r.over, `${lang} ${rb}환: 글자 잘림 없음`);
    if (dir && lang === 'ko' && rb === 5) {
      await p.evaluate(() => { const d = document.getElementById('rgdrop'); d.scrollTop = d.scrollHeight; });
      await p.waitForTimeout(200); await p.screenshot({ path: path.join(dir, 'list_ko.png') });
      await p.evaluate(async () => { for (const w of [0, 3]) { document.querySelector(`#rgdrop [data-mw="${w}"]`).click(); await new Promise(z => setTimeout(z, 150)); } const d = document.getElementById('rgdrop'); d.scrollTop = 0; });
      await p.waitForTimeout(200); await p.screenshot({ path: path.join(dir, 'list_all_ko.png') });
    }
    // 맨 아래 지역으로 이동 → 다시 열면 그 세계 펼침
    const go = await p.evaluate(() => { const bs = [...document.querySelectorAll('#rgdrop [data-mgo]')].filter(x => !x.disabled); const x = bs[0]; if (!x) return 'none'; const t = x.dataset.mgo; x.click(); return t; });
    if (go !== 'none') { await p.waitForTimeout(400); const mp = await p.evaluate(() => Game.mapPos()); ok(`${mp.w}_${mp.i}` === go, `${lang} ${rb}환: 이동 ${go} → ${mp.w}_${mp.i}`); }
    ok(errs.length === 0, `${lang} ${rb}환: 콘솔 오류 ${errs.length}`);
    await b.close();
  }
  console.log(fail ? `FAIL ${fail}` : 'ALL OK'); process.exit(fail ? 1 : 0);
})();
