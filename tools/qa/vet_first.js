// 기존 유저 업데이트 첫 접속: 대개편을 끈 상태(=1.1.1과 같은 화면)에서 놀던 저장을 만들고, 2시간 뒤 대개편을 켠 새 코드로 연다.
// 0환 중간(계급 4) · 3환 · 5환. 첫 접속에 뜨는 창 순서 · 겹침 · 토스트 · 지역 이름 연출 · 목표 버튼을 찍고 캡처한다.
// 사용: node tools/qa/vet_first.js <시험 html> <출력 폴더> [lang]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [FILE, OUT, LANG = 'ko'] = process.argv.slice(2); const K = 'jeoseung_v1';
(async () => {
  const b = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
  for (const [tag, rb, rk] of [['0w_r4', 0, 4], ['3w_r2', 3, 2], ['5w_r6', 5, 6]]) {
    // 1) 1.1.1 처럼(대개편 끔) 놀던 저장
    let ctx = await b.newContext({ viewport: { width: 390, height: 780 } });
    await ctx.addInitScript(([lang]) => { if (sessionStorage.getItem('v0')) return; sessionStorage.setItem('v0', 1); localStorage.clear(); localStorage.setItem('tmaps', '0'); localStorage.setItem('reaper_lang', lang); }, [LANG]);
    let p = await ctx.newPage(); await p.goto('file://' + path.resolve(FILE) + '#vet'); await p.waitForTimeout(3000);
    await p.evaluate(([rb, rk]) => { const S = Game.S; S.reborn = rb; S.rank = rk; S.tut = 'done'; S.otut = 'done'; delete S.mapHi; delete S.newsG; delete S.ret; S.last = Date.now() - 2 * 3600e3; S.awayAt = S.last; Game.save(); }, [rb, rk]);
    await p.waitForTimeout(600); const save = await p.evaluate(k => localStorage.getItem(k), K); await ctx.close();
    // 2) 새 코드(대개편 켬)로 첫 접속
    ctx = await b.newContext({ viewport: { width: 390, height: 780 } });
    await ctx.addInitScript(([k, save, lang]) => { if (sessionStorage.getItem('v1')) return; sessionStorage.setItem('v1', 1); localStorage.clear(); localStorage.setItem(k, save); localStorage.setItem('tmaps', '1'); localStorage.setItem('tshop', '1'); localStorage.setItem('reaper_lang', lang); }, [K, save, LANG]);
    await ctx.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#tp,#tp-tg{display:none!important}'; document.head.appendChild(s); }); });
    p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('file://' + path.resolve(FILE)); await p.waitForTimeout(2500);
    await p.evaluate(() => { window.__toasts = []; new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(x => x.classList && x.classList.contains('toast') && window.__toasts.push(x.textContent.trim().slice(0, 80))))).observe(document.getElementById('toasts'), { childList: true }); });
    console.log('==', tag, await p.evaluate(() => JSON.stringify({ rb: Game.S.reborn, rank: Game.S.rank, maps: BAL.mapsOn })));
    let n = 0, last = '', idle = 0; const t0 = Date.now();
    while (Date.now() - t0 < 90000) {
      const o = await p.evaluate(() => { const o = []; const m = document.querySelector('#modal.on'); if (m) o.push('modal:' + (m.querySelector('h2,.ttl,b') || m).textContent.trim().slice(0, 26)); const pr = document.querySelector('#promo.on'); if (pr) o.push('promo:' + pr.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)); if (document.getElementById('tut')) o.push('tut'); if (document.getElementById('mtip')) o.push('mtip'); const rb = document.getElementById('rbn'); if (rb) o.push('rbn:' + rb.textContent.trim().slice(0, 20)); return o; });
      const pops = o.filter(x => /^(modal|promo)/.test(x)); if (pops.length > 1) console.log('  OVERLAP', JSON.stringify(o));
      const k = o.join('|'); if (k && k !== last) { last = k; n++; console.log('  ', k); await p.screenshot({ path: path.join(OUT, `${tag}_${String(n).padStart(2, '0')}.png`) }); }
      if (!pops.length) { if (++idle > 24) break; await p.waitForTimeout(500); continue; } idle = 0;
      await p.waitForTimeout(900);
      await p.evaluate(() => { const m = document.querySelector('#promo.on') || document.querySelector('#modal.on'); if (!m) return; const bt = [...m.querySelectorAll('button')].find(b => /확인|닫기|나중에|받기|좋아요|시작|OK|Close|Later|Claim|Got|Start|閉じる|关闭|確認|确认|受け取る|领取/i.test(b.textContent)) || m.querySelector('[data-act="close"],.x'); if (bt) bt.click(); else m.classList.remove('on'); });
      await p.waitForTimeout(500);
    }
    await p.screenshot({ path: path.join(OUT, `${tag}_field.png`) });
    console.log('  goalBtn', await p.evaluate(() => { const e = document.getElementById('btn-goal'); return !!(e && e.offsetParent); }), 'toasts', JSON.stringify(await p.evaluate(() => window.__toasts)));
    console.log('  ERRORS', errs.length, errs.slice(0, 4)); await ctx.close();
  }
  await b.close();
})();
