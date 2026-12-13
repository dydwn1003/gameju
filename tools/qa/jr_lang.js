// 1.1.2 새 창(세계 지도 · 수족관 · 성불 명부 · 저승탑 금주의 기운 · 팔열지옥 여덟 문 · 뒷산 약방 · 방 도움말 · 출근부 · 명상 확인)에
// 번역 안 된 한국어가 남는지 4개 언어로 확인하고 캡처한다.
// 사용: node tools/qa/jr_lang.js <hooks 붙은 시험 html> <출력 폴더> [언어들 en,ja,zh] [W=360] [H=640]
const { open, closeAll } = require('./lib');
const fs = require('fs');
const [FILE, OUT, LANGS = 'en,ja,zh', W = '360', H = '640'] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); let bad = 0, clip = 0;
  for (const lang of LANGS.split(',')) {
    const { b, page: p, errs } = await open(FILE, { hash: '#vet', lang, w: +W, h: +H, wait: 3000 });
    await closeAll(p);
    await p.evaluate(() => { const s = Game.S; s.fish = s.fish || {}; s.fish.dex = Object.assign(s.fish.dex || {}, { pirami: 2, bungeo: 1 }); s.fish.big = Object.assign(s.fish.big || {}, { pirami: 12, bungeo: 25 });
      s.dex = Object.assign(s.dex || {}, { 0: 1, 1: 1 }); s.flowers = { mang: 30, lotus: 12 }; s.journey = { tank: ['pirami'], seals: 1, passed: { 0: 1 }, talisman: 0 }; Game.save(); });
    const left = async name => {
      await p.waitForTimeout(500);
      const r = await p.evaluate(() => {
        const roots = [...document.querySelectorAll('#modal.on, #roombar, .rmbar, #toast, .toast')];
        const out = [], cl = [];
        roots.forEach(el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.textContent.trim(); if (/[가-힣]/.test(t) && n.parentElement && n.parentElement.offsetParent !== null) out.push(t.slice(0, 60)); } });
        document.querySelectorAll('#modal.on button, #modal.on b, #modal.on em').forEach(e => { if (e.offsetParent && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') cl.push(e.textContent.trim().slice(0, 30)); });
        return { out: [...new Set(out)], cl };
      });
      await p.screenshot({ path: `${OUT}/${lang}_${name}.png` });
      if (r.out.length) { bad += r.out.length; console.log(`KO  ${lang} ${name}: ${r.out.join(' | ')}`); }
      if (r.cl.length) { clip += r.cl.length; console.log(`CLIP ${lang} ${name}: ${r.cl.join(' | ')}`); }
      if (!r.out.length && !r.cl.length) console.log(`ok   ${lang} ${name}`);
    };
    const click = sel => p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);
    // 세계 지도 (지나온 지역 목록의 '지도')
    await click('#region'); await p.waitForTimeout(600);
    if (await click('[data-atlas]')) { await left('atlas'); await click('[data-jr="p1"]'); await left('atlas_sel'); } else console.log('MISS atlas');
    await closeAll(p);
    // 저승탑 금주의 기운
    await p.evaluate(() => UI._tw()); await p.waitForTimeout(800);
    await left('tower_go');
    if (await click('#tw-week')) await left('tower_week'); else console.log('MISS tower_week');
    await closeAll(p);
    // 방: 뒷산(약방 · 도움말) · 팔열지옥(여덟 문 · 관문)
    await p.evaluate(() => UI._room('mountain')); await p.waitForTimeout(1500); await closeAll(p);
    await left('room_mountain');
    if (await click('#rm-help')) { await left('room_help'); await closeAll(p); }
    if (await click('.jr-local')) { await left('craft'); await closeAll(p); }
    await click('#rm-out'); await p.waitForTimeout(1200); await closeAll(p);
    await p.evaluate(() => UI._room('hell')); await p.waitForTimeout(1500); await closeAll(p);
    if (await click('.jr-local')) { await left('hell'); if (await click('[data-jr="1"]')) await left('trial'); await closeAll(p); }
    await click('#rm-out'); await p.waitForTimeout(1200); await closeAll(p);
    // 수족관 (집무실 수조 누르기와 같은 함수)
    await p.evaluate(() => { const h = Scene._t().hooks; h && h.openTank && h.openTank(); }); await left('tank'); await closeAll(p);
    // 성불 명부 (도감 → 성불 명부)
    await p.evaluate(() => UI._poi('stele')); await p.waitForTimeout(800); await click('[data-sub="dex"]'); await p.waitForTimeout(400); await click('[data-dcat="sp"]'); await p.waitForTimeout(400);
    if (await click('#soul-records')) { await left('souls'); if (await click('[data-jr="1"]')) await left('farewell'); await closeAll(p); } else console.log('MISS souls');
    // 출근부
    await p.evaluate(() => { Game.S.attend = { day: '2020-01-01', streak: 2 }; }); await click('#btn-attend') || await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /출석|출근|Attend|出勤|签到/.test(x.textContent)); if (b) b.click(); });
    await left('attend'); await closeAll(p);
    // 야간 근무 보고서 (자리 비움 보상): 8시간 전에 나간 것으로 저장 → 다시 열기
    await p.evaluate(() => { const s = Game.S; s.last = Date.now() - 8 * 3600e3; s.offPaid = 0; s.awayAt = 0; s.offPend = null; localStorage.setItem('jeoseung_v1', JSON.stringify(s)); Game.save = () => {}; });
    await p.goto(p.url().split('#')[0]); await p.waitForTimeout(3500);
    if (await p.evaluate(() => !!document.getElementById('o-get'))) await left('offline'); else console.log('MISS offline');
    if (errs.length) { bad += errs.length; console.log(lang, 'errors', errs); }
    await b.close();
  }
  console.log(`DONE untranslated=${bad} clipped=${clip}`);
})();
