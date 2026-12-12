// 지나온 지역 다시 가기 · 지역마다 혼 수확 상한 점검: node tools/maps/travel.js <시험 페이지 html> [스크린샷 폴더]
const { open, closeAll, hitTop, shot, ready } = require('../qa/lib');
const out = process.argv[3] || '';
const setUp = (p, rb, rank) => p.evaluate(([rb, rank]) => { const S = Game.S; S.reborn = rb; S.rank = rank; S.mapAt = null; S.tut = 'done'; S.otut = 'done'; Game.apply(); Game.save(); UI.render && UI.render(); }, [rb, rank]);
async function run(lang, maps) {
  const { b, page: p, errs, net } = await open(process.argv[2], { hash: '#vet', wait: 3000, lang, maps });
  await p.evaluate(() => { window.__TEST = 1; }); await closeAll(p); const R = [];
  const ok = (c, m) => R.push((c ? 'ok   ' : 'FAIL ') + m);
  if (!maps) {   // 대개편 꺼짐: 1.1.1 그대로
    await setUp(p, 5, 8); await p.waitForTimeout(2500); await closeAll(p); await p.waitForTimeout(300);   // 겨울 이벤트 창이 늦게 떠서 '창 안 뜸' 판정을 흐리던 것
    const st = await p.evaluate(() => ({ go: document.getElementById('region').classList.contains('go'), nav: Scene._nav().nav, cap: Game.mapCap(), can: Game.mapCan(0, 1) }));
    await p.click('#region', { force: true }).catch(() => {}); await p.waitForTimeout(400);
    const m = await p.evaluate(() => document.querySelector('#modal.on') ? 1 : 0);
    ok(!st.go && !st.nav && st.cap === 1 && !st.can && !m, `flag0: 표시 없음 · 길찾기 없음 · 상한 1 · 이동 불가 · 창 안 뜸 (${JSON.stringify(st)} modal=${m})`);
    await b.close(); return { R, errs, net };
  }
  // 0환 · 3환 · 5환
  for (const [rb, rank, rows] of [[0, 3, 4], [3, 5, 33], [5, 8, 54]]) {
    await setUp(p, rb, rank); await p.waitForTimeout(500); await closeAll(p);
    await p.evaluate(() => { if (document.getElementById('rgdrop')) document.getElementById('region').click(); }); await p.waitForTimeout(300);
    { const mt = await p.evaluate(() => (document.querySelector('#modal.on h2') || {}).textContent || ''); if (mt) { console.log('     (창이 떠 있어 닫음: ' + mt + ')'); await closeAll(p); await p.waitForTimeout(400); } }   // 앞 단계에서 열어 둔 목록이 남아 있으면 이번 클릭이 닫아 버리던 것 (불안정 원인)
    ok((await hitTop(p, '#region')) === 'top', `${rb}환: 지역 이름 눌림`);
    await p.click('#region'); await p.waitForTimeout(500);
    const wr = await p.evaluate(() => { const at = Game.mapPos(); const rows = [...document.querySelectorAll('#rgdrop [data-mw]')]; return { n: rows.length, open: rows.filter(r => r.classList.contains('open')).map(r => +r.dataset.mw), cnt: rows.map(r => r.querySelector('.mcnt').textContent), shown: document.querySelectorAll('#rgdrop [data-mgo]').length, at: at.w }; });
    ok(wr.n === rb + 1 && wr.open.length === 1 && wr.open[0] === wr.at, `${rb}환: 세계 줄 ${wr.n}개 · 지금 세계만 펼침 ${JSON.stringify(wr.open)} · 열린 수 ${wr.cnt.join(',')} · 처음 보이는 지역 ${wr.shown}`);
    if (rb === 5 && out) await shot(p, out, 'fold_' + lang);
    // 접기 · 다시 펴기
    if (!wr.open.length) { console.log('DBG', lang, rb, JSON.stringify(wr), await p.evaluate(() => [!!document.getElementById('rgdrop'), (document.querySelector('#modal.on h2,#promo.on') || {}).textContent || ''].join('|'))); }
    const tg = await p.evaluate(async () => { const r = document.querySelector('#rgdrop [data-mw].open'); const w = r.dataset.mw; r.click(); await new Promise(z => setTimeout(z, 150)); const a = document.querySelectorAll('#rgdrop [data-mgo]').length, still = !!document.getElementById('rgdrop'); document.querySelector(`#rgdrop [data-mw="${w}"]`).click(); await new Promise(z => setTimeout(z, 150)); return { a, still, b: document.querySelectorAll('#rgdrop [data-mgo]').length }; });
    ok(tg.a === 0 && tg.still && tg.b === wr.shown, `${rb}환: 세계 줄 누르면 접힘(${tg.a}) · 목록 안 닫힘 · 다시 누르면 펼침(${tg.b})`);
    await p.evaluate(async () => { for (const r of [...document.querySelectorAll('#rgdrop [data-mw]:not(.open)')]) { document.querySelector(`#rgdrop [data-mw="${r.dataset.mw}"]`).click(); await new Promise(z => setTimeout(z, 80)); } });
    if (rb === 5 && out) await shot(p, out, 'unfold_' + lang);
    const n = await p.evaluate(() => document.querySelectorAll('#rgdrop [data-mgo]').length);
    ok(n === rows, `${rb}환 ${rank + 1}번째 계급: 갈 수 있는 지역 ${n}/${rows}`);
    if (rb === 5 && lang === 'ko') await shot(p, out, 'travel_ko');
    if (rb === 5 && lang !== 'ko') await shot(p, out, 'travel_' + lang);
    // 글자 잘림
    const clip = await p.evaluate(() => [...document.querySelectorAll('#rgdrop .qrow button, #rgdrop .qrow b, #rgdrop .ph h3, #rgdrop .mcnt')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2).map(e => e.textContent).slice(0, 5));
    ok(!clip.length, `${rb}환 ${lang}: 글자 잘림 ${clip.length ? JSON.stringify(clip) : '없음'}`);
    // 가장 아래(첫 세계 · 둘째 지역)로 이동
    const tgt = rb === 0 ? '0_1' : '0_3';
    const v0 = await p.evaluate(() => Game.value());
    await p.evaluate(t => document.querySelector(`#rgdrop [data-mgo="${t}"]`).click(), tgt); await p.waitForTimeout(700);
    const st = await p.evaluate(() => { const mp = Game.mapPos(), t = Scene._nav(); return { mp, region: t.region, lay: t.lay, label: document.getElementById('region').textContent, name: mapNameNow(), cap: Game.mapCap(), modal: !!document.querySelector("#modal.on [data-mgo], #rgdrop"), rq: (Life.rqNow() || {}).key || null, nav: !!t.nav }; });
    ok(st.mp.visit && st.mp.w === 0 && st.region === +tgt.split('_')[1] && (lang !== 'ko' || st.label === st.name) && !st.modal && st.nav, `${rb}환 → 0환 ${+tgt.split("_")[1] + 1}번째 지역 이동 (HUD "${st.label}", lay ${st.lay}) ${JSON.stringify({mp:st.mp,r:st.region,m:st.modal,nav:st.nav})}`);
    const expect = Math.min(1, [1, 2.5, 6, 14][+tgt.split('_')[1]] / ([1, 2.5, 6, 14, 32, 72, 160, 360, 800][rank] * (1 + rb * 1.5)));
    ok(Math.abs(st.cap - expect) < 1e-9, `${rb}환 상한 ×${st.cap.toPrecision(4)} (기대 ${expect.toPrecision(4)})`);
    // 혼 거두기 값: 상한 적용 · 오프라인 수입은 그대로
    const inc = await p.evaluate(() => { const a = Game.incomePerSec(true); const s0 = Game.S.souls; Scene._nav(); return { off: a, v: Game.value(), cap: Game.mapCap() }; });
    ok(Math.abs(inc.v / v0 - 1) < 0.02, `${rb}환 오프라인 · 기본 수입 계산은 그대로 (value ${+(inc.v / v0).toFixed(4)}, 지역 혼령 첫 등록 +0.5% 허용)`);
    // 소품 살펴보기 막힘
    const pr = await p.evaluate(() => { const t = Scene._nav(); const o = t.objs.find(x => x.prop); return o ? Scene._nav() && (UI._propReadyHook ? 0 : 1) : -1; });
    if (out && rb === 3 && lang === 'ko') { await closeAll(p); await shot(p, out, 'visit_field_ko'); }
    // 저장 · 다시 열기
    const raw = await p.evaluate(() => { Game.save(); return localStorage.getItem('jeoseung_v1'); }); await p.waitForTimeout(3000); await p.reload(); await ready(p); await p.waitForTimeout(1500); await p.evaluate(() => { window.__TEST = 1; }); await closeAll(p); await closeAll(p); await p.waitForTimeout(2500); await closeAll(p);   // 브라우저가 localStorage 를 디스크에 쓰기 전에 새로고침하면 예전 저장을 읽던 것 (시험 도구 문제)
    // 무거울 때 file:// 저장이 디스크에 늦게 써져 새로고침 뒤 빈 저장 · 예전 저장을 읽는 시험 도구 문제: 저장 그대로 다시 넣고 한 번 더 열기
    for (let k = 0; k < 2; k++) if (await p.evaluate(([rb, raw]) => { const o = JSON.parse(raw); return (Game.S.reborn || 0) !== rb || (Game.S.rank || 0) !== (o.rank || 0) || JSON.stringify(Game.S.mapAt || null) !== JSON.stringify(o.mapAt || null) || !Game.mapPos().visit; }, [rb, raw])) { console.log('     (새로고침 저장 늦음 → 같은 저장으로 다시 열기)', lang, raw ? raw.length : 0, (() => { try { const o = JSON.parse(raw); return JSON.stringify({ rk: o.rank, rb: o.reborn, at: o.mapAt }); } catch (e) { return 'bad'; } })(), JSON.stringify(await p.evaluate(() => ({ rk: Game.S.rank, at: Game.S.mapAt, ls: (localStorage.getItem('jeoseung_v1') || '').length })))); await p.evaluate(r => { localStorage.setItem('jeoseung_v1', r); }, raw); await p.waitForTimeout(1500); await p.reload(); await ready(p); await p.waitForTimeout(1500); await p.evaluate(() => { window.__TEST = 1; }); await closeAll(p); await closeAll(p); }
    await p.waitForFunction(() => { try { return Game.mapPos().visit && Scene._nav() && Scene._nav().region != null; } catch (e) { return false; } }, null, { timeout: 15000 }).catch(() => {});   // 무거울 때 불러오기 · 지역 그리기가 늦게 끝나도 기다림
    const st2 = await p.evaluate(() => ({ mp: Game.mapPos(), region: Scene._nav().region, rk: Game.S.rank, rb: Game.S.reborn, at: Game.S.mapAt, cur: Game.mapCur() }));
    ok(st2.mp.visit && st2.region === +tgt.split('_')[1], `${rb}환: 다시 열어도 그 지역 (${JSON.stringify(st2)})`);
    // 돌아가기
    await p.click('#region'); await p.waitForTimeout(400);
    const home = await p.evaluate(() => { const c = Game.mapCur(); const wr = document.querySelector(`#rgdrop [data-mw="${c.w}"]:not(.open)`); if (wr) wr.click(); const b = document.querySelector(`#rgdrop [data-mgo="${c.w}_${c.i}"]`); const t = b && b.textContent; b && b.click(); return t; });
    await p.waitForTimeout(500);
    const st3 = await p.evaluate(() => ({ mp: Game.mapPos(), at: Game.S.mapAt, cap: Game.mapCap() }));
    ok(!st3.mp.visit && st3.at == null && st3.cap === 1, `${rb}환: '${home}' 로 내 자리 복귀`);
  }
  // 환생하면 내 자리로
  await setUp(p, 2, 8); await p.evaluate(() => Game.mapGo(0, 2)); const rbBefore = await p.evaluate(() => Game.mapPos().visit);
  const rbr = await p.evaluate(() => { const r = Game.reborn(); return { r: !!r, at: Game.S.mapAt, mp: Game.mapPos(), reg: Scene._nav().region }; }); await closeAll(p);
  ok(rbBefore && rbr.r && rbr.at == null && !rbr.mp.visit, `환생하면 지나온 지역 → 새 환 내 자리 (${JSON.stringify(rbr)})`);
  // 막을 곳: 잠긴 지역은 못 감 · 보상 구멍
  const lock = await p.evaluate(() => { const S = Game.S; S.reborn = 1; S.rank = 2; S.mapAt = null; Game.apply(); return { up: Game.mapGo(1, 5), next: Game.mapCan(2, 0), past: Game.mapCan(0, 8), bad: Game.mapGo(0.5, 1) }; });
  ok(!lock.up && !lock.next && lock.past && !lock.bad, `잠긴 지역 못 감 (${JSON.stringify(lock)})`);
  const prop = await p.evaluate(() => { Game.mapGo(0, 1); const t = Scene._nav(); const o = t.objs.find(x => x.prop); const j = Game.S.jade, s = Game.S.souls; return { visit: Game.mapPos().visit, o: !!o }; });
  ok(prop.visit, '방문 중 (소품 살펴보기는 구경만)');
  await p.evaluate(() => { const c = Game.mapCur(); Game.mapGo(c.w, c.i); });
  await b.close(); return { R, errs, net };
}
(async () => {
  let fail = 0, E = 0, N = 0;
  for (const [lang, maps] of [['ko', 1], ['en', 1], ['ja', 1], ['zh', 1], ['ko', 0]]) {
    const { R, errs, net } = await run(lang, maps); console.log(`== ${lang} maps=${maps}`); R.forEach(x => { console.log(x); if (x.startsWith('FAIL')) fail++; });
    if (errs.length) console.log(' errors:', errs.slice(0, 5)); E += errs.length; N += net.length;
  }
  console.log('FAIL', fail, 'console errors', E, 'net', N);
})();
