// 도감 개편(수집 화면) 점검: node tools/maps/dex2.js <시험 페이지 html> [스크린샷 폴더]
// 대개편 켬 × 4개 언어: 요약 카드 · 종류 탭 3개 · 칸 · 상세 창 · 지역 도감 완성 보상(기존 보상 팝업) · 글자 넘침 · 번역 빠짐 · 콘솔 오류
// 대개편 끔: 예전 혼령 도감 화면 그대로(요약 카드 · 종류 탭 없음) · window.__TEST=1
const { open, closeAll } = require('../qa/lib');
const fs = require('fs'), path = require('path');
const file = process.argv[2], dir = process.argv[3];
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const snap = async (p, n) => { if (!dir) return; fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, n + '.png') }); };
const openDex = async p => { await closeAll(p); await p.evaluate(() => document.querySelector('#tabs [data-tab="life"]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#panel [data-sub="dex"]').click()); await p.waitForTimeout(500); };
const SEL = '#panel .dxsum *, #panel .dxcat button *, #panel .dxset *, #panel .dxc b, #panel .dxc small, #panel .mworld b, #panel .mworld .mcnt, #panel .ph h3, #panel .ph .sub, #panel .dxr b, #modal.on h2, #modal.on .dxtbl *, #modal.on .dxc b, #modal.on .dxc small';
const over = p => p.evaluate(S => [...document.querySelectorAll(S)].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1 && !/\?\?\?/.test(e.textContent)).map(e => e.textContent).slice(0, 5), SEL);
const korean = p => p.evaluate(() => [...document.querySelectorAll('#panel .dxsum, #panel .dxcat, #panel .dxset, #panel .dxc, #panel .mworld, #panel .ph, #panel .note, #panel .dxr, #modal.on')].filter(e => e.offsetParent && /[가-힣]/.test(e.innerText)).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 40)).slice(0, 4));
(async () => {
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, lang: lang === 'ko' ? '' : lang, keep: 1, h: 844 });
    await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; const S = Game.S; S.reborn = 2; S.rank = RANKS.length - 1; S.tut = 'done'; S.festSeen = 1;
      S.dex = { 0: 12, 1: 3, 4: 1 }; Game.apply(); Game.mapGo(1, 3); Game.save(); });
    await p.waitForTimeout(1200); await closeAll(p);
    const key = await p.evaluate(() => { const rn = regionNow(); Life.rsdMark(rn.key); Life.rsdMark('w1pier'); regionDexList(rn.L).forEach(e => Life.rdexMark(e.id)); return rn.key; });
    await p.evaluate(() => { UI.toast = () => {}; });
    await openDex(p);
    const s1 = await p.evaluate(() => ({ sum: !!document.querySelector('#panel .dxsum'), cats: [...document.querySelectorAll('#panel [data-dcat]')].map(e => e.dataset.dcat).join(), on: (document.querySelector('#panel [data-dcat].on') || {}).dataset?.dcat, cells: document.querySelectorAll('#panel .dxc[data-dexi]').length, star: document.querySelectorAll('#panel .dxc.star').length, dot: !!document.querySelector('#panel [data-dcat="rd"] .dot.on') }));
    ok(s1.sum && s1.cats === 'sp,rs,rd' && s1.cells > 0 && s1.star === 1, `[${lang}] 요약 카드 · 탭 3개 · 혼령 칸 ${s1.cells} · 금테 1`);
    ok(s1.dot, `[${lang}] 받을 보상이 있으면 지역 도감 탭에 빨간 점`);
    let o = await over(p); ok(!o.length, `[${lang}] 혼령 도감 글자 넘침 없음 ${o.join(' | ')}`);
    if (lang !== 'ko') { const k = await korean(p); ok(!k.length, `[${lang}] 번역 빠짐 없음 ${k.join(' | ')}`); }
    await snap(p, `dex_${lang}_1sp`);
    await p.evaluate(() => document.querySelector('#panel .dxc[data-dexi]').click()); await p.waitForTimeout(400);
    o = await over(p); ok(await p.evaluate(() => !!document.querySelector('#modal.on .dxtbl')) && !o.length, `[${lang}] 혼령 상세 창 · 넘침 없음 ${o.join(' | ')}`);
    if (lang !== 'ko') { const k = await korean(p); ok(!k.length, `[${lang}] 상세 창 번역 ${k.join(' | ')}`); }
    await snap(p, `dex_${lang}_1sp_info`); await closeAll(p);
    // 지역 혼령
    await p.evaluate(() => document.querySelector('#panel [data-dcat="rs"]').click()); await p.waitForTimeout(400);
    const s2 = await p.evaluate(() => ({ w: document.querySelectorAll('#panel [data-rsw]').length, c: document.querySelectorAll('#panel [data-rsi]').length, sp: document.querySelectorAll('#panel [data-dexi]').length }));
    ok(s2.w === 3 && s2.c === 9 && s2.sp === 0, `[${lang}] 지역 혼령 탭: 세계 3줄 · 펼친 9칸 · 다른 탭 칸 없음 (${JSON.stringify(s2)})`);
    o = await over(p); ok(!o.length, `[${lang}] 지역 혼령 넘침 없음 ${o.join(' | ')}`);
    if (lang !== 'ko') { const k = await korean(p); ok(!k.length, `[${lang}] 지역 혼령 번역 ${k.join(' | ')}`); }
    await snap(p, `dex_${lang}_2rs`);
    await p.evaluate(() => document.querySelector('#panel [data-rsi]:not(.unk)').click()); await p.waitForTimeout(400);
    o = await over(p); ok(!o.length, `[${lang}] 지역 혼령 상세 넘침 없음 ${o.join(' | ')}`);
    if (lang !== 'ko') { const k = await korean(p); ok(!k.length, `[${lang}] 지역 혼령 상세 번역 ${k.join(' | ')}`); }
    await snap(p, `dex_${lang}_2rs_info`); await closeAll(p);
    // 지역 도감 · 완성 보상 (기존 보상 팝업)
    await p.evaluate(() => document.querySelector('#panel [data-dcat="rd"]').click()); await p.waitForTimeout(400);
    o = await over(p); ok(!o.length, `[${lang}] 지역 도감 넘침 없음 ${o.join(' | ')}`);
    if (lang !== 'ko') { const k = await korean(p); ok(!k.length, `[${lang}] 지역 도감 번역 ${k.join(' | ')}`); }
    await p.evaluate(() => { const e = document.querySelector('#panel .dxr.can'); if (e) { e.scrollIntoView({ block: 'center' }); } }); await p.waitForTimeout(300);
    await snap(p, `dex_${lang}_3rd`);
    await p.evaluate(() => document.querySelector('#panel .dxr.can').click()); await p.waitForTimeout(400);
    o = await over(p); ok(!o.length, `[${lang}] 지역 칸 창 넘침 없음 ${o.join(' | ')}`);
    await snap(p, `dex_${lang}_3rd_region`);
    const j0 = await p.evaluate(() => Game.S.jade);
    await p.evaluate(() => document.querySelector('#modal.on [data-rdc2]').click()); await p.waitForTimeout(600);
    const pop = await p.evaluate(() => !!document.querySelector('#modal.on, #promo.on'));
    const j1 = await p.evaluate(() => Game.S.jade);
    ok(j1 - j0 === 20 && pop, `[${lang}] 완성 보상 옥 +20 · 보상 팝업 (${j1 - j0})`);
    await snap(p, `dex_${lang}_3rd_got`); await closeAll(p);
    const again = await p.evaluate(k => { const r = (() => { for (let w = 0; w < WORLDS.length; w++) for (let i = 0; i < WORLDS[w].length; i++) if (WORLDS[w][i] && WORLDS[w][i].key === k) return Life.rdexClaim(w, i); })(); return r; }, key);
    ok(!again, `[${lang}] 두 번 받기 안 됨`);
    ok(await p.evaluate(() => !document.querySelector('#panel [data-dcat="rd"] .dot.on')), `[${lang}] 받은 뒤 빨간 점 꺼짐`);
    // 숨김 상태에서 패널 칸 눌리지 않음
    const hid = await p.evaluate(() => { document.body.classList.add('ui-off'); const e = document.querySelector('#panel [data-dcat]'); const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); document.body.classList.remove('ui-off'); return !e.offsetParent || !e.contains(top) ? 1 : (getComputedStyle(document.querySelector('#panel')).pointerEvents === 'none' ? 1 : 0); });
    ok(hid, `[${lang}] UI 숨김일 때 도감 탭 안 눌림`);
    ok(errs.length === 0, `[${lang}] 콘솔 오류 0 ${errs.slice(0, 2).join(' | ')}`);
    await b.close();
  }
  { const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, maps: 0, keep: 1, h: 844 });
    await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 0; Game.S.dex = { 0: 12, 1: 3 }; Game.save(); }); await p.waitForTimeout(800);
    await openDex(p);
    const r = await p.evaluate(() => ({ sum: !!document.querySelector('#panel .dxsum, #panel [data-dcat], #panel .dxc'), cells: document.querySelectorAll('#panel .dex [data-dexi]').length }));
    ok(!r.sum && r.cells > 0, `대개편 끔: 예전 혼령 도감 화면 그대로 (칸 ${r.cells})`);
    await p.evaluate(() => document.querySelector('#panel [data-dexi]').click()); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !document.querySelector('#modal.on .dxtbl') && !!document.querySelector('#modal.on .dexinfo')), '대개편 끔: 예전 상세 창 그대로');
    await snap(p, 'dex_off'); await closeAll(p);
    ok(errs.length === 0, `끔 콘솔 오류 0 ${errs.slice(0, 2).join(' | ')}`); await b.close(); }
  console.log(bad ? `FAIL ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
