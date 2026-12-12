// 온보딩 눈 점검 (사람이 캡처를 한 장씩 보며 확인하는 용도): 새 계정으로 처음부터 단계마다 캡처를 남긴다.
// 이름 · 이야기 → 튜토리얼 5단계 → 입문 축제 → 첫 승진 → 집무실 안내 4단계 → 0환 지역 2~9 도착(지역 이름 연출 · ! 사람)
// → 지역 사람 말 걸기 · 의뢰판 → 첫 윤회(1환 도착 · 도착 패키지) → 목표 창 → 상점(신입 소개)
// 창이 두 개 이상 겹치면 OVERLAP, 토스트는 TOAST, 안내 상자(#tut)가 가리키는 대상이 없거나 화면 밖이면 TUTBAD 로 찍는다.
// 사용: node tools/qa/onboard_eye.js <시험 html> <출력 폴더> [lang] [maps 0|1]
const { open, shot } = require('./lib');
const [FILE, OUT, LANG = 'ko', MAPS = '1'] = process.argv.slice(2);
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#reset', maps: +MAPS, lang: LANG, wait: 3000 });
  const log = (...a) => console.log(...a);
  // 한국어가 아니면 캡처할 때마다 화면에 남은 한글(번역 빠짐)과 칸 밖으로 넘친 글자를 찍는다
  const hang = new Set(), ovf = new Set();
  const scan = async tag => { if (LANG === 'ko') return; const r = await p.evaluate(() => { const h = [], o = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) { const t = x.textContent.trim(); if (!t) continue; const e = x.parentElement; if (!e || e.closest('#tp,#tp-tg,script,style')) continue; let a = e, hid = false; while (a) { const c = getComputedStyle(a); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) { hid = true; break; } a = a.parentElement; } const rc = e.getBoundingClientRect(); if (hid || !rc.width || rc.bottom < 0 || rc.top > innerHeight) continue; if (/[가-힣]/.test(t) && !/저승이/.test(t)) h.push(t.slice(0, 60)); if (e.matches('button, .btn, .qrow b, h2, .tut-box p') && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') o.push(t.slice(0, 40)); } const m = document.querySelector('#modal.on'); if (m) { const x = m.querySelector('.m-x'); const hh = m.querySelector('h2'); if (x && hh && hh.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(hh); const a = rg.getBoundingClientRect(), c = x.getBoundingClientRect(); if (c.width && a.right > c.left + 1 && a.left < c.right && a.bottom > c.top && a.top < c.bottom) o.push('TITLE×: ' + hh.textContent.trim().slice(0, 30)); } } return { h, o }; }); r.h.forEach(t => { if (!hang.has(t)) { hang.add(t); log('  HANGUL', tag, t); } }); r.o.forEach(t => { if (!ovf.has(t)) { ovf.add(t); log('  OVERFLOW', tag, t); } }); };
  let n = 0; const snap = async t => { n++; await scan(t); await shot(p, OUT, String(n).padStart(2, '0') + '_' + t); };
  await p.evaluate(() => { window.__toasts = []; new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(x => x.classList && x.classList.contains('toast') && window.__toasts.push(x.textContent.trim().slice(0, 90))))).observe(document.getElementById('toasts'), { childList: true }); });
  const toasts = async tag => { const t = await p.evaluate(() => { const a = window.__toasts || []; window.__toasts = []; return a; }); t.forEach(x => log('  TOAST', tag, x)); };
  const vis = () => p.evaluate(() => { const o = []; const m = document.querySelector('#modal.on'); if (m) o.push('modal:' + (m.querySelector('h2,.ttl,b') || m).textContent.trim().slice(0, 24)); const pr = document.querySelector('#promo.on'); if (pr) o.push('promo:' + pr.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)); if (document.querySelector('.tk-bg')) o.push('talk'); if (document.getElementById('tut')) o.push('tut'); if (document.getElementById('mtip')) o.push('mtip'); return o; });
  const tutChk = async tag => { const r = await p.evaluate(() => { const t = document.getElementById('tut'); if (!t) return null; const s = t.querySelector('.tut-spot').getBoundingClientRect(), bx = t.querySelector('.tut-box').getBoundingClientRect(); return { s: [s.left, s.top, s.width, s.height].map(Math.round), box: [bx.top, bx.bottom].map(Math.round), txt: t.querySelector('.tut-box p').textContent.slice(0, 50), H: innerHeight, W: innerWidth }; }); if (!r) return; const [x, y, w, h] = r.s; const off = w < 5 || x < -5 || y < -5 || x + w > r.W + 5 || y + h > r.H + 5; const cover = r.box[0] < y + h && r.box[1] > y; log(off || cover ? '  TUTBAD' : '  tut', tag, JSON.stringify(r)); };
  async function drain(tag, secs = 10, shotEach = true) {
    const t0 = Date.now(); let idle = 0, last = '';
    while (Date.now() - t0 < secs * 1000) {
      const o = (await vis()).filter(x => x !== 'tut' && x !== 'mtip');
      if (o.length > 1) log('  OVERLAP', tag, JSON.stringify(o));
      if (!o.length) { if (++idle > 8) break; await p.waitForTimeout(500); continue; }
      idle = 0; const k = o.join('|'); if (k !== last) { last = k; log('  pop', tag, k); if (shotEach) await snap(tag + '_' + o[0].replace(/[^가-힣a-zA-Z0-9]/g, '').slice(0, 12)); }
      await p.evaluate(() => { if (document.querySelector('.tk-bg')) { document.querySelector('.tk-bg').click(); document.getElementById('promo') && document.getElementById('promo').click(); return; } const m = document.querySelector('#promo.on') || document.querySelector('#modal.on'); if (!m) return; const bt = [...m.querySelectorAll('button')].find(b => /확인|닫기|나중에|받기|좋아요|시작|OK|Close|Later|Claim|Got|Start/i.test(b.textContent)) || m.querySelector('[data-act="close"],.x'); if (bt) bt.click(); else m.classList.remove('on'); });
      await p.waitForTimeout(500);
    }
  }
  const levelTo = () => p.evaluate(() => { const S = Game.S; for (let k = 0; k < 3000 && !Game.canTest(); k++) { S.souls = 1e300; UPGRADES.forEach(U => { const m = Game.maxBuy(U.id).n; if (m > 0) Game.buy(U.id, Math.min(m, 10)); }); } S.souls = Math.min(S.souls, 5000); return Game.level(); });   // 남은 혼은 줄여 화면(빨간 점 등)을 실제와 비슷하게
  const promote = async tag => { await p.evaluate(() => document.querySelector('#tabs button[data-tab="rank"]').click()); await p.waitForTimeout(500); const r = await p.evaluate(() => { const bt = document.querySelector('[data-act="test"]'); if (!bt || bt.disabled) return 'no'; bt.click(); return 'ok'; }); await p.waitForTimeout(1600); await snap(tag + '_promo'); return r; };
  // 1) 이름 창
  await snap('name');
  await p.fill('#nm', '저승이'); await p.click('#modal.on [data-k="f"]'); await p.click('#modal.on #go'); await p.waitForTimeout(1800);
  // 2) 이야기
  let ti = 0; for (let i = 0; i < 40; i++) { if (!await p.evaluate(() => !!document.querySelector('.tk-bg'))) break; if (ti++ < 2 || i % 4 === 0) await snap('story'); await p.mouse.click(195, 600); await p.waitForTimeout(300); }
  await p.waitForTimeout(1500);
  // 3) 튜토리얼 단계마다
  for (let step = 0; step < 10; step++) {
    const st = await p.evaluate(() => ({ tut: Game.S.tut, has: !!document.getElementById('tut') }));
    if (!st.has || st.tut === 'done') break;
    if (await p.evaluate(() => !!document.querySelector('#promo.on'))) { await snap('tut_promo'); await p.evaluate(() => { const b = [...document.querySelectorAll('#promo.on button')].find(b => /확인|OK|닫기|確認|确认|閉じる|关闭/.test(b.textContent)) || document.querySelector('#promo.on'); b && b.click(); }); await p.waitForTimeout(700); continue; }
    await tutChk('tut' + st.tut); await snap('tut' + (st.tut + 1));
    if (st.tut === 4) await p.click('#tut-ok'); else { const r = await p.evaluate(() => { const s = document.querySelector('#tut .tut-spot').getBoundingClientRect(); return [s.left + s.width / 2, s.top + s.height / 2]; }); await p.mouse.click(r[0], r[1]); }
    await p.waitForTimeout(st.tut === 3 ? 1500 : 1200);
    if (st.tut === 3) { await snap('tut4_pull'); await p.waitForTimeout(3000); await p.evaluate(() => { const sk = document.querySelector('.pull-skip,[data-act="skip"]'); if (sk) sk.click(); }); await p.waitForTimeout(800); await snap('tut4_result'); }
  }
  log('tut', await p.evaluate(() => Game.S.tut));
  await drain('aftertut', 14); await toasts('aftertut'); await snap('field_fest');
  log('goalBtn(fest)', await p.evaluate(() => { const e = document.getElementById('btn-goal'); return !!(e && e.offsetParent); }));
  // 입문 축제 동안의 화면 (1분 놀기)
  await p.waitForTimeout(4000); await drain('fest', 6); await snap('field_fest2');
  // 4) 첫 승진
  log('lv', await levelTo()); await drain('lv0', 8);
  log('promote0', await promote('rank1')); await drain('rank1', 25); await toasts('rank1');
  // 입문 축제 끝 (10분 지난 것으로) → 집무실 안내 · 목표 버튼
  await p.evaluate(() => { if (Game.S.fest) Game.S.fest.s = (Game.S.playSec || 0) - 99999; }); await p.waitForTimeout(3000); await drain('festend', 8); await snap('festend');
  // 집무실 안내
  for (let i = 0; i < 8; i++) {
    await p.waitForTimeout(1500); const t = await p.evaluate(() => ({ ot: Game.S.otut, has: !!document.getElementById('tut') }));
    if (!t.has) { await drain('ot', 4); if (t.ot === 'done') break; continue; }
    await tutChk('otut' + t.ot); await snap('otut' + t.ot);
    const r = await p.evaluate(() => { const s = document.querySelector('#tut .tut-spot').getBoundingClientRect(); return [s.left + s.width / 2, s.top + s.height / 2]; });
    await p.mouse.click(r[0], r[1]); await p.waitForTimeout(1500); await drain('otut' + t.ot, 5);
  }
  log('otut', await p.evaluate(() => Game.S.otut)); await toasts('otut');
  await p.evaluate(() => { if (Scene.inOffice && Scene.inOffice()) { const b = document.querySelector('#of-out'); b && b.click(); } }); await p.waitForTimeout(1500); await drain('afteroffice', 6);
  log('goalBtn(rank1)', await p.evaluate(() => { const e = document.getElementById('btn-goal'); return !!(e && e.offsetParent); }));
  await snap('field_rank1');
  // 5) 0환 지역 2~9 도착 (승진 연출 뒤 지역 이름 연출)
  for (let r = 2; r < 10; r++) {
    const can = await p.evaluate(() => Game.S.rank < RANKS.length - 1); if (!can) break;
    await levelTo(); await drain('lv' + r, 6);
    const ok = await promote('rank' + r); if (ok !== 'ok') { log('promote fail', r); break; }
    await drain('rank' + r, 20, r <= 3); await p.waitForTimeout(800); await snap('region_r' + r); await toasts('rank' + r);
  }
  log('rank', await p.evaluate(() => Game.S.rank), 'region', await p.evaluate(() => JSON.stringify(Game.mapCur ? Game.mapCur() : null)));
  // 6) 지역 사람 말 걸기 (지금 지역 첫 사람) · 의뢰판
  if (+MAPS) {
    const t = await p.evaluate(() => { const nav = Scene._nav(); const n = nav.NPCS.find(m => m.rn); if (!n) return null; Scene._t().hooks.poi('rnpc', { name: n.rn.name, line: n.rn.line, img: Scene._rn(n.rn.who, 0), key: n.rn.key, k: n.rn.k }); return n.rn.name; });
    await p.waitForTimeout(600); log('npc', t); await snap('npc_talk'); await drain('npc', 4, false);
    await p.evaluate(() => Scene._t().hooks.poi('board')); await p.waitForTimeout(600); await snap('board'); await drain('board', 3, false);
    // 지나온 지역 목록
    await p.evaluate(() => { const e = document.getElementById('region'); e && e.click(); }); await p.waitForTimeout(700); await snap('region_drop');
    await p.evaluate(() => { const e = document.getElementById('region'); e && e.click(); }); await p.waitForTimeout(400);
  }
  // 7) 첫 윤회
  await p.evaluate(() => { Game.S.rank = RANKS.length - 1; Game.save && Game.save(); });
  await p.evaluate(() => document.querySelector('#tabs button[data-tab="rank"]').click()); await p.waitForTimeout(600); await snap('reborn_tab');
  await p.evaluate(() => { const bt = document.querySelector('[data-act="reborn"]'); bt && bt.click(); }); await p.waitForTimeout(800); await snap('reborn_ask');
  await p.evaluate(() => { const m = document.querySelector('#modal.on'); const bt = m && [...m.querySelectorAll('button')].find(b => /윤회|Reborn|転生|轮回|Yes|예/i.test(b.textContent) && !/취소|Cancel|キャンセル|取消/.test(b.textContent)); bt && bt.click(); });
  await p.waitForTimeout(800); await p.evaluate(() => { const m = document.querySelector('#modal.on'); const bt = m && [...m.querySelectorAll('button')].find(b => /확인|OK|Confirm|確認|确认/i.test(b.textContent)); bt && bt.click(); });
  await p.waitForTimeout(2500); log('reborn', await p.evaluate(() => JSON.stringify({ rb: Game.S.reborn, rank: Game.S.rank })));
  await drain('reborn', 30); await toasts('reborn'); await p.waitForTimeout(1500); await snap('world1');
  // 8) 목표 창 · 상점
  if (+MAPS) { await p.evaluate(() => { const e = document.getElementById('btn-goal'); e && e.click(); }); await p.waitForTimeout(700); await snap('goal'); await drain('goal', 3, false); }
  await p.evaluate(() => document.querySelector('#tabs button[data-tab="shop"]').click()); await p.waitForTimeout(1200); await snap('shop_first'); await drain('shop', 5); await snap('shop');
  await toasts('end');
  log('HANGUL-count', hang.size, 'OVERFLOW-count', ovf.size);
  log('ERRORS', errs.length, errs.slice(0, 6));
  await b.close();
})();
