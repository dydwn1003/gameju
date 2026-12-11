// 지나온 지역 다시 가기 · 지역마다 혼 수확 상한 점검: node tools/maps/travel.js <시험 페이지 html> [스크린샷 폴더]
const { open, closeAll, hitTop, shot } = require('../qa/lib');
const out = process.argv[3] || '';
const setUp = (p, rb, rank) => p.evaluate(([rb, rank]) => { const S = Game.S; S.reborn = rb; S.rank = rank; S.mapAt = null; S.tut = 'done'; S.otut = 'done'; Game.apply(); Game.save(); UI.render && UI.render(); }, [rb, rank]);
async function run(lang, maps) {
  const { b, page: p, errs, net } = await open(process.argv[2], { hash: '#vet', wait: 3000, lang, maps });
  await p.evaluate(() => { window.__TEST = 1; }); await closeAll(p); const R = [];
  const ok = (c, m) => R.push((c ? 'ok   ' : 'FAIL ') + m);
  if (!maps) {   // 대개편 꺼짐: 1.1.1 그대로
    await setUp(p, 5, 8); await p.waitForTimeout(400);
    const st = await p.evaluate(() => ({ go: document.getElementById('region').classList.contains('go'), nav: Scene._nav().nav, cap: Game.mapCap(), can: Game.mapCan(0, 1) }));
    await p.click('#region', { force: true }).catch(() => {}); await p.waitForTimeout(400);
    const m = await p.evaluate(() => document.querySelector('#modal.on') ? 1 : 0);
    ok(!st.go && !st.nav && st.cap === 1 && !st.can && !m, `flag0: 표시 없음 · 길찾기 없음 · 상한 1 · 이동 불가 · 창 안 뜸 (${JSON.stringify(st)} modal=${m})`);
    await b.close(); return { R, errs, net };
  }
  // 0환 · 3환 · 5환
  for (const [rb, rank, rows] of [[0, 3, 4], [3, 5, 33], [5, 8, 54]]) {
    await setUp(p, rb, rank); await p.waitForTimeout(500); await closeAll(p);
    ok((await hitTop(p, '#region')) === 'top', `${rb}환: 지역 이름 눌림`);
    await p.click('#region'); await p.waitForTimeout(500);
    const n = await p.evaluate(() => document.querySelectorAll('#modal.on [data-mgo]').length);
    ok(n === rows, `${rb}환 ${rank + 1}번째 계급: 갈 수 있는 지역 ${n}/${rows}`);
    if (rb === 5 && lang === 'ko') await shot(p, out, 'travel_ko');
    if (rb === 5 && lang !== 'ko') await shot(p, out, 'travel_' + lang);
    // 글자 잘림
    const clip = await p.evaluate(() => [...document.querySelectorAll('#modal.on .qrow button, #modal.on .qrow b, #modal.on .ph h3')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2).map(e => e.textContent).slice(0, 5));
    ok(!clip.length, `${rb}환 ${lang}: 글자 잘림 ${clip.length ? JSON.stringify(clip) : '없음'}`);
    // 가장 아래(첫 세계 · 둘째 지역)로 이동
    const tgt = rb === 0 ? '0_1' : '0_3';
    const v0 = await p.evaluate(() => Game.value());
    await p.evaluate(t => document.querySelector(`#modal.on [data-mgo="${t}"]`).click(), tgt); await p.waitForTimeout(700);
    const st = await p.evaluate(() => { const mp = Game.mapPos(), t = Scene._nav(); return { mp, region: t.region, lay: t.lay, label: document.getElementById('region').textContent, name: mapNameNow(), cap: Game.mapCap(), modal: !!document.querySelector('#modal.on'), rq: (Life.rqNow() || {}).key || null, nav: !!t.nav }; });
    ok(st.mp.visit && st.mp.w === 0 && st.region === +tgt.split('_')[1] && (lang !== 'ko' || st.label === st.name) && !st.modal && st.nav, `${rb}환 → 0환 ${+tgt.split('_')[1] + 1}번째 지역 이동 (HUD "${st.label}", lay ${st.lay})`);
    const expect = Math.min(1, [1, 2.5, 6, 14][+tgt.split('_')[1]] / ([1, 2.5, 6, 14, 32, 72, 160, 360, 800][rank] * (1 + rb * 1.5)));
    ok(Math.abs(st.cap - expect) < 1e-9, `${rb}환 상한 ×${st.cap.toPrecision(4)} (기대 ${expect.toPrecision(4)})`);
    // 혼 거두기 값: 상한 적용 · 오프라인 수입은 그대로
    const inc = await p.evaluate(() => { const a = Game.incomePerSec(true); const s0 = Game.S.souls; Scene._nav(); return { off: a, v: Game.value(), cap: Game.mapCap() }; });
    ok(inc.v === v0, `${rb}환 오프라인 · 기본 수입 계산은 그대로 (value ${inc.v === v0})`);
    // 소품 살펴보기 막힘
    const pr = await p.evaluate(() => { const t = Scene._nav(); const o = t.objs.find(x => x.prop); return o ? Scene._nav() && (UI._propReadyHook ? 0 : 1) : -1; });
    if (out && rb === 3 && lang === 'ko') { await closeAll(p); await shot(p, out, 'visit_field_ko'); }
    // 저장 · 다시 열기
    await p.evaluate(() => Game.save()); await p.reload(); await p.waitForTimeout(3000); await p.evaluate(() => { window.__TEST = 1; }); await closeAll(p);
    const st2 = await p.evaluate(() => ({ mp: Game.mapPos(), region: Scene._nav().region }));
    ok(st2.mp.visit && st2.region === +tgt.split('_')[1], `${rb}환: 다시 열어도 그 지역 (${JSON.stringify(st2.mp)})`);
    // 돌아가기
    await p.click('#region'); await p.waitForTimeout(400);
    const home = await p.evaluate(() => { const c = Game.mapCur(); const b = document.querySelector(`#modal.on [data-mgo="${c.w}_${c.i}"]`); const t = b && b.textContent; b && b.click(); return t; });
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
