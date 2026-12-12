// 창 순서 점검 2: (1) 차사장 직후 다시 켜면 '새 장소' 안내와 이야기 장 제목이 겹치지 않는지
// (2) 한정 패키지 창이 떠 있는 동안 저절로 뜨는 알림이 미뤄지는지  (3) 계절 창이 열린 채로는 승진 버튼이 눌리지 않는지
// node tools/qa/order2.js <시험 페이지> [캡처 폴더]
const L = require('./lib'); const [,, P, OUT] = process.argv; let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  for (const maps of [1, 0]) {
    const { b, page, errs } = await L.open(P, { maps, hash: '#reset' });
    // (1)
    await page.evaluate(() => { const s = Game.S; Object.assign(s, { kind: 'm', name: '저승이', nickSet: true, tut: 'done', otut: 'done', rank: 4, reborn: 0, souls: 1e12, story: { ch: 1, q: 0, intro: false }, noticeHide: Date.now() + 864e5, noticeMute: 9e15, created: Date.now() - 864e6, newsG: 1, mapHi: 1 }); delete s.rmGuide; delete s.newbie; delete s.fest; Game.save(); localStorage.removeItem('reaper_rmguide'); });
    await L.reload(page, 400);
    let over = 0, sawGuide = 0, sawCard = 0, seq = [];
    for (let i = 0; i < 60; i++) {
      const st = await page.evaluate(() => ({ g: !!document.querySelector('#modal.on .rg-card'), c: !!document.querySelector('#promo.on .ch-card, #promo.on .tk-box'), m: !!document.querySelector('#modal.on') }));
      if (st.c && st.m) over++; if (st.g) sawGuide = 1; if (st.c) sawCard = 1;
      const k = st.c ? 'story' : st.g ? 'guide' : st.m ? 'modal' : '-'; if (seq[seq.length - 1] !== k) seq.push(k);
      if (i === 8 && OUT) await L.shot(page, OUT, `order_guide_maps${maps}`);
      if (st.c) await page.evaluate(() => document.getElementById('promo').click());
      else if (st.m && i > 10) await page.evaluate(() => { const m = document.querySelector('#modal.on'); const x = m.querySelector('[data-act="close"]') || m.querySelector('#got-ok') || m.querySelector('.m-x'); if (x) x.click(); });
      await page.waitForTimeout(400);
    }
    ok(over === 0, `maps${maps} 새 장소 안내와 이야기 장 제목이 겹치지 않음 (겹친 횟수 ${over}) · 순서 ${seq.join('>')}`);
    ok(sawGuide && sawCard, `maps${maps} 둘 다 뜸 (안내 ${sawGuide} · 이야기 ${sawCard})`);
    // (2) 패키지 창 + 알림
    await L.closeAll(page);
    const r2 = await page.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms));
      UI._test && 0; const m = document.getElementById('modal');
      m.innerHTML = '<div class="mbox pbox"><div class="rp-head"><span class="rp-tag">30분 한정</span></div><button class="btn" data-act="close">닫기</button></div>'; m.classList.add('on');
      return 1;
    });
    const hasAuto = await page.evaluate(() => typeof UI !== 'undefined' && typeof UI.toastAuto === 'function');
    if (hasAuto) {
      await page.evaluate(() => UI.toastAuto('알림 시험', 2500)); await page.waitForTimeout(1200);
      const during = await page.evaluate(() => [...document.querySelectorAll('#toasts .toast')].filter(t => /알림 시험/.test(t.textContent)).length);
      await page.evaluate(() => { document.getElementById('modal').classList.remove('on'); document.getElementById('modal').innerHTML = ''; }); await page.waitForTimeout(1400);
      const after = await page.evaluate(() => [...document.querySelectorAll('#toasts .toast')].some(t => /알림 시험/.test(t.textContent)));
      ok(during === 0 && after, `maps${maps} 패키지 창 동안 알림 미룸 (동안 ${during} · 닫은 뒤 ${after})`);
    } else ok(false, 'UI.toastAuto 없음');
    // (3) 계절 창이 열린 채 승진 버튼
    const r3 = await page.evaluate(() => { const m = document.getElementById('modal'); m.innerHTML = '<div class="mbox pbox"><h2>계절 창</h2><button class="btn" data-act="close">닫기</button></div>'; m.classList.add('on'); const out = []; document.querySelectorAll('.tabs button, #side .sbtn, #story-bar, #hud button').forEach(e => { const r = e.getBoundingClientRect(); if (!r.width) return; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (t && (t === e || e.contains(t))) out.push(e.id || e.className || e.textContent.slice(0, 8)); }); m.classList.remove('on'); m.innerHTML = ''; return out; });
    ok(r3.length === 0, `maps${maps} 창이 열린 동안 뒤 버튼이 눌리지 않음 (${r3.join(',')})`);
    ok(errs.length === 0, `maps${maps} 콘솔 오류 0 (${errs.slice(0, 2).join(' | ')})`);
    await b.close();
  }
  console.log(bad ? `FAIL ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
