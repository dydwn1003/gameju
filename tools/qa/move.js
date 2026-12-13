// 지역 이동 전체 점검 (맵 대개편 mapsOn=1): 열려 있어야 하는 모든 지역으로 실제 버튼을 눌러 이동 → 도착 확인 → 내 자리로 복귀.
// 규칙: 지금 환 세계는 지금 계급까지(아래 계급 지역 전부), 지난 환 세계는 9곳 전부. 0환 말단 차사 → 첫 지역 이동 가능.
//  A. 0~5환(+6환) × 모든 계급 저장   B. 1.1.1 로 만든 기존 저장을 새 버전으로 열기   C. 진짜 새 계정(#reset → 튜토리얼 → 첫 승진)
//  D. 대개편 꺼짐(mapsOn=0): 이동 화면이 없음(1.1.1 그대로)
// 사용: node tools/qa/move.js <새 시험 html> [1.1.1 시험 html] [캡처 폴더]      FAST=1 이면 A 를 환마다 계급 0·1·4·8 만 · PART=B,C 처럼 일부만 (전체 약 25분)
const { open, closeAll, hitTop, shot, ready, reload } = require('./lib');
const [FILE, OLD = '', OUT = ''] = process.argv.slice(2);
const R = []; let fails = 0, moves = 0, combos = 0;
const ok = (c, m) => { if (!c) fails++; R.push((c ? 'ok   ' : 'FAIL ') + m); if (!c) console.log('FAIL ' + m); };
const NW = 6, NR = 9;
const expect = (rb, rank) => { const o = []; const cw = Math.min(rb, NW - 1); for (let w = 0; w <= cw; w++) for (let i = 0; i < NR; i++) if (w < cw || rb > w || i <= rank) o.push(w + '_' + i); return o; };
const setUp = (p, rb, rank) => p.evaluate(([rb, rank]) => { const S = Game.S; S.reborn = rb; S.rank = rank; S.mapAt = null; S.tut = 'done'; S.otut = 'done'; Game.apply(); Game.save(); UI.render && UI.render(); }, [rb, rank]);
const quiet = async p => { await closeAll(p); await p.evaluate(() => { const t = document.getElementById('tut'); if (t && Game.S.tut === 'done') t.remove(); }); };
// 지역 이름표를 눌러 목록 열기 (실제 누르기 · touch 면 손가락 탭)
async function openDrop(p, touch) {
  for (let k = 0; k < 4; k++) {
    if (await p.evaluate(() => !!document.getElementById('rgdrop'))) return true;
    await quiet(p);
    const r = await p.evaluate(() => { const e = document.getElementById('region').getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 }; });
    if (touch) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y);
    await p.waitForTimeout(120);
  }
  return p.evaluate(() => !!document.getElementById('rgdrop'));
}
// 접힌 세계 줄을 실제로 눌러 펼치기
async function unfold(p, w) {
  const st = await p.evaluate(w => { const r = document.querySelector(`#rgdrop [data-mw="${w}"]`); return r ? (r.classList.contains('open') ? 'open' : 'closed') : 'none'; }, w);
  if (st === 'closed') { await p.locator(`#rgdrop [data-mw="${w}"]`).click({ timeout: 4000 }); await p.waitForTimeout(40); }
  return st !== 'none';
}
const listAll = async p => { for (let w = 0; w < NW; w++) await unfold(p, w); return p.evaluate(() => [...document.querySelectorAll('#rgdrop .mlist [data-mgo]')].map(b => b.dataset.mgo)); };
// 목록에서 그 지역 버튼을 실제로 눌러 이동하고 도착 확인
const popups = {};   // 이동 도중 저절로 뜬 창 (닫고 다시 누름 · 무엇이 떴는지 기록)
async function goTo(p, key, touch) {
  let e = await goTo1(p, key, touch);
  for (let k = 0; k < 2 && /^(click|no-list|none|no-world)/.test(e); k++) {
    const t = await p.evaluate(() => { const m = document.querySelector('#promo.on, #modal.on, .tk-bg'); const h = m && m.querySelector('h2, h3, b'); return m ? ((h && h.textContent) || m.innerText || m.className || '').trim().split('\n')[0].slice(0, 30) : ''; });
    if (!t) break; popups[t] = (popups[t] || 0) + 1; await quiet(p); await p.waitForTimeout(200); e = await goTo1(p, key, touch);
  }
  return e;
}
async function goTo1(p, key, touch) {
  const [w, i] = key.split('_').map(Number);
  if (!await openDrop(p, touch)) return 'no-list';
  if (!await unfold(p, w)) return 'no-world';
  const sel = `#rgdrop .mlist [data-mgo="${key}"]`;
  const dis = await p.evaluate(sel => { const b = document.querySelector(sel); return !b ? 'none' : b.disabled ? 'disabled' : ''; }, sel);
  if (dis) return dis;
  try { if (touch) { await p.locator(sel).scrollIntoViewIfNeeded({ timeout: 3000 }); await p.locator(sel).tap({ timeout: 4000 }); } else await p.locator(sel).click({ timeout: 4000 }); } catch (e) { return 'click:' + String(e.message).split('\n')[0].slice(0, 80); }
  await p.waitForTimeout(60);
  const st = await p.evaluate(() => { const a = Game.mapPos(), n = typeof Scene !== 'undefined' && Scene._nav ? Scene._nav() : null; return { w: a.w, i: a.i, region: n ? n.region : null, drop: !!document.getElementById('rgdrop'), label: document.getElementById('region').textContent, name: typeof mapNameNow === 'function' ? mapNameNow() : '' }; });
  moves++;
  if (st.w !== w || st.i !== i) return `pos ${st.w}_${st.i}`;
  if (st.region != null && st.region !== i) return `scene ${st.region}`;
  if (st.drop) return 'list-open';
  return '';
}
// 한 상태에서: 목록 = 기대 목록, 모든 지역 왕복
const closeDrop = async p => { if (await p.evaluate(() => !!document.getElementById('rgdrop'))) { const r = await p.evaluate(() => { const e = document.getElementById('region').getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 }; }); await p.mouse.click(r.x, r.y); await p.waitForTimeout(80); } };
async function sweep(p, tag, rb, rank, touch, every) {
  combos++;
  await quiet(p); await closeDrop(p);   // 앞 상태에서 펼쳐 둔 목록은 닫고 새로 엶
  const top = await hitTop(p, '#region');
  if (!await openDrop(p, touch)) { ok(false, `${tag}: 지역 이름표를 눌러도 목록이 안 열림 (이름표 ${top})`); return; }
  const got = await listAll(p), exp = expect(rb, rank), home = Math.min(rb, NW - 1) + '_' + rank;
  ok(JSON.stringify(got) === JSON.stringify(exp), `${tag}: 갈 수 있는 지역 ${got.length}/${exp.length}` + (JSON.stringify(got) === JSON.stringify(exp) ? '' : ` 빠짐 ${exp.filter(k => !got.includes(k)).join(',')} · 남음 ${got.filter(k => !exp.includes(k)).join(',')}`));
  const bad = []; let n = 0;
  for (const k of exp) { if (k === home) continue; if (every && n++ % every) continue;
    const e = await goTo(p, k, touch); if (e) { bad.push(k + ':' + e); continue; }
    if (n % 9 === 1 || !every) { /* 내 자리로 복귀도 실제 버튼 */ } }
  const back = exp.length > 1 ? await goTo(p, home, touch) : '';
  const fin = await p.evaluate(() => ({ at: Game.S.mapAt, v: Game.mapPos().visit }));
  await closeDrop(p);
  ok(!bad.length && !back && !fin.at && !fin.v, `${tag}: 지역 ${exp.length - 1}곳 이동 · 내 자리 복귀` + (bad.length ? ` 실패 ${bad.slice(0, 6).join(' ')}` : '') + (back ? ` 복귀 실패 ${back}` : ''));
}
(async () => {
  const PART = process.env.PART || 'A,A2,B,C,D', on = k => PART.split(',').includes(k);
  // ---------- A. 환 × 계급 ----------
  if (on('A')) {
    const { b, page: p, errs } = await open(FILE, { hash: '#vet', wait: 3000, maps: 1 });
    await p.evaluate(() => { window.__TEST = 1; }); await closeAll(p);
    for (let rb = 0; rb <= 6; rb++) for (let rank = 0; rank < NR; rank++) {
      if (rb === 6 && rank !== 0 && rank !== 8) continue;
      if (process.env.FAST && ![0, 1, 4, 8].includes(rank)) continue;
      await setUp(p, rb, rank); await p.waitForTimeout(250); await quiet(p);
      await sweep(p, `A ${rb}환 ${rank + 1}번째 계급`, rb, rank, false, 0);
      // 이동한 채 승진 · 환생하면 새 자리로
      if (rank === 1 && rb < 6) { await goTo(p, Math.min(rb, NW - 1) + '_0', false); const at = await p.evaluate(() => { const S = Game.S; S.rank++; S.mapAt = null; Game.apply(); return Game.mapPos(); }); ok(!at.visit && at.i === 2, `A ${rb}환: 다녀오다 승진하면 새 자리 (${JSON.stringify(at)})`); }
    }
    // 0환 말단 차사 → 첫 지역: 가서 30초 머물러도 되돌아오지 않음 · 다시 열어도 그대로
    await setUp(p, 0, 1); await p.waitForTimeout(300); await quiet(p);
    ok((await goTo(p, '0_0', false)) === '', 'A 0환 말단 차사 → 첫 지역(수습 차사 지역) 이동');
    if (OUT) { await p.waitForTimeout(900); await quiet(p); await shot(p, OUT, 'after_rank1_at_region0'); await openDrop(p, false); await p.waitForTimeout(200); await shot(p, OUT, 'after_rank1_list'); await p.mouse.click(8, 500); }
    await p.waitForTimeout(30000); await quiet(p);
    let st = await p.evaluate(() => ({ a: Game.mapPos(), n: Scene._nav().region }));
    ok(st.a.visit && st.a.i === 0 && st.n === 0, `A 30초 머물러도 그 지역 (${JSON.stringify(st)})`);
    await p.evaluate(() => Game.save()); await reload(p); await ready(p); await p.waitForTimeout(1200); await quiet(p);
    st = await p.evaluate(() => ({ a: Game.mapPos(), n: Scene._nav().region, rk: Game.S.rank }));
    ok(st.rk === 1 && st.a.visit && st.a.i === 0 && st.n === 0, `A 다시 열어도 그 지역 (${JSON.stringify(st)})`);
    ok((await goTo(p, '0_1', false)) === '', 'A 내 자리로 돌아가기');
    ok(!errs.length, `A 콘솔 오류 ${errs.length}` + (errs.length ? ' ' + errs.slice(0, 3).join(' | ') : '')); await b.close();
  }
  // ---------- A2. 실제 기기 크기 · 손가락 탭 (360 · 390) × 4개 언어 ----------
  if (on('A2')) for (const [w, lang] of [[360, 'ko'], [390, 'en'], [360, 'ja'], [390, 'zh']]) {
    const { b, page: p, errs } = await open(FILE, { hash: '#vet', wait: 3000, maps: 1, w, h: w === 360 ? 640 : 844, touch: true, lang });
    await p.evaluate(() => { window.__TEST = 1; }); await closeAll(p);
    for (const [rb, rank] of [[0, 1], [0, 8], [2, 3], [5, 8]]) { await setUp(p, rb, rank); await p.waitForTimeout(250); await quiet(p); await sweep(p, `A2 ${w}폭 ${lang} 탭 ${rb}환 ${rank + 1}번째 계급`, rb, rank, true, 0); }
    ok(!errs.length, `A2 ${w} ${lang} 콘솔 오류 ${errs.length}`); await b.close();
  }
  // ---------- B. 1.1.1 로 만든 저장을 새 버전으로 ----------
  if (OLD && on('B')) {
    for (const [rb, rank] of [[0, 0], [0, 1], [0, 4], [0, 8], [1, 0], [1, 3], [3, 5], [5, 0], [5, 8]]) {
      const o = await open(OLD, { hash: '#vet', wait: 2500, maps: 0 });
      await o.page.evaluate(() => { window.__TEST = 1; }); await closeAll(o.page);
      await setUp(o.page, rb, rank); await o.page.waitForTimeout(1500);
      const raw = await o.page.evaluate(() => { Game.save(); return localStorage.getItem('jeoseung_v1'); }); await o.b.close();
      const has = /"mapAt":\{/.test(raw);   // 1.1.1 저장에는 다녀온 자리 기록이 없음
      const { b, page: p, errs } = await open(FILE, { wait: 1500, maps: 1 });
      // 새로고침할 때 게임이 지금 상태를 다시 저장하므로, 새 문서가 뜨기 전에 1.1.1 저장을 한 번 넣어 준다
      await p.context().addInitScript(raw => { try { if (localStorage.getItem('qaB') !== '1') { localStorage.setItem('jeoseung_v1', raw); localStorage.setItem('qaB', '1'); } } catch (e) {} }, raw);
      await p.reload(); await ready(p); await p.waitForTimeout(1500);
      await p.evaluate(() => { window.__TEST = 1; });
      for (let k = 0; k < 6; k++) { await quiet(p); await p.waitForTimeout(500); }
      const s = await p.evaluate(() => ({ rb: Game.S.reborn || 0, rank: Game.S.rank, on: BAL.mapsOn }));
      ok(s.rb === rb && s.rank === rank && s.on === 1 && !has, `B 1.1.1 저장(${rb}환 ${rank + 1}번째 계급)을 새 버전으로 엶 (다녀온 자리 기록 없음)`);
      await sweep(p, `B 1.1.1 저장 ${rb}환 ${rank + 1}번째 계급`, rb, rank, false, 0);
      ok(!errs.length, `B ${rb}환 ${rank + 1} 콘솔 오류 ${errs.length}` + (errs.length ? ' ' + errs.slice(0, 2).join(' | ') : '')); await b.close();
    }
  }
  // ---------- C. 진짜 새 계정 ----------
  if (on('C')) {
    const { b, page: p, errs } = await open(FILE, { hash: '#reset', wait: 3000, maps: 1 });
    await p.fill('#nm', '저승이'); await p.click('#modal.on [data-k="f"]'); await p.click('#modal.on #go'); await p.waitForTimeout(1500);
    const talk = async () => { for (let i = 0; i < 40; i++) { if (!await p.evaluate(() => !!document.querySelector('.tk-bg'))) break; await p.mouse.click(195, 600); await p.waitForTimeout(250); } };
    await talk(); await p.waitForTimeout(1500);
    for (let step = 0; step < 10; step++) {
      const st = await p.evaluate(() => ({ tut: Game.S.tut, has: !!document.getElementById('tut'), tk: !!document.querySelector('.tk-bg') }));
      if (st.tk) { await talk(); continue; } if (!st.has || st.tut === 'done') break;
      if (await p.evaluate(() => !!document.querySelector('#promo.on'))) { await p.evaluate(() => { const b = [...document.querySelectorAll('#promo.on button')].find(b => /확인|OK/.test(b.textContent)); if (b) b.click(); }); await p.waitForTimeout(600); continue; }
      const r = await p.evaluate(() => { const s = document.querySelector('#tut .tut-spot').getBoundingClientRect(); return { x: s.left + s.width / 2, y: s.top + s.height / 2 }; });
      if (st.tut === 6) await p.click('#tut-ok'); else await p.mouse.click(r.x, r.y);
      await p.waitForTimeout(st.tut === 5 ? 4500 : 1200);
      await p.evaluate(() => { const sk = document.querySelector('.pull-skip,[data-act="skip"]'); if (sk) sk.click(); });
    }
    await p.waitForTimeout(2000);
    const t = await p.evaluate(() => Game.S.tut); ok(t === 'done', `C 새 계정 튜토리얼 끝 (${t})`);
    for (let k = 0; k < 4; k++) { await closeAll(p); await p.waitForTimeout(700); }
    // 수습 차사(첫 계급): 이름표를 누르면 목록이 열리고 갈 곳은 내 자리뿐
    await sweep(p, 'C 새 계정 수습 차사', 0, 0, false, 0); await p.mouse.click(8, 500);
    // 첫 승진 (시험 전투는 건너뜀: 계급만 올림) → 뜨는 안내를 닫고 첫 지역으로
    await p.evaluate(() => { const S = Game.S; S.rank = 1; S.mapAt = null; Game.apply(); Game.save(); UI.render && UI.render(); });
    for (let k = 0; k < 8; k++) { await p.waitForTimeout(900); await talk(); await closeAll(p); }
    await sweep(p, 'C 새 계정 말단 차사(첫 승진 뒤)', 0, 1, false, 0);
    if (OUT) { await goTo(p, '0_0', false); await p.waitForTimeout(900); await quiet(p); await shot(p, OUT, 'new_account_rank1_at_region0'); }
    ok(!errs.length, `C 콘솔 오류 ${errs.length}` + (errs.length ? ' ' + errs.slice(0, 3).join(' | ') : '')); await b.close();
  }
  // ---------- D. 대개편 꺼짐: 이동 화면 없음 ----------
  if (on('D')) {
    const { b, page: p, errs } = await open(FILE, { hash: '#vet', wait: 3000, maps: 0 });
    await p.evaluate(() => { window.__TEST = 1; }); await closeAll(p); await setUp(p, 0, 1); await p.waitForTimeout(1200); await closeAll(p);
    const r = await p.evaluate(() => { const e = document.getElementById('region').getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 }; });
    await p.mouse.click(r.x, r.y); await p.waitForTimeout(400);
    const st = await p.evaluate(() => ({ go: document.getElementById('region').classList.contains('go'), drop: !!document.getElementById('rgdrop'), can: Game.mapCan(0, 0), modal: !!document.querySelector('#modal.on') }));
    ok(!st.go && !st.drop && !st.can && !st.modal, `D 꺼짐(mapsOn=0): 이름표 표시 · 목록 · 이동 없음 (${JSON.stringify(st)})`);
    if (OUT) await shot(p, OUT, 'flag0_rank1_no_travel');
    ok(!errs.length, `D 콘솔 오류 ${errs.length}`); await b.close();
  }
  console.log(R.join('\n'));
  if (Object.keys(popups).length) console.log('이동 도중 저절로 뜬 창(닫고 다시 누름): ' + JSON.stringify(popups));
  console.log(`\n조합 ${combos} · 이동 ${moves}회 · 항목 ${R.length} · 실패 ${fails}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log(R.join('\n')); console.error('ERR', e); process.exit(2); });
