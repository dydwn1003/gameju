// 기기 시계 조작 점검 (맵 대개편 하루 보상): 시계를 앞으로 돌려 받은 뒤 되돌렸을 때 다시 받지 못하는지
// 오늘의 목표 상자 · 연속 출석 · 지역 의뢰 · 지역 이벤트 · 특산물 · 지역 사람 하루 부탁 · 우두머리 원귀 · 복귀 선물
// 사용: node tools/qa/clock.js <시험 html>
const { open, closeAll } = require('./lib.js');
(async () => {
  const { b, page: p, errs } = await open(process.argv[2], { hash: '#vet', maps: 1 }); await closeAll(p);
  let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  const shift = d => p.evaluate(d => { window.__tShift = d * 864e5; }, d);
  // 목표 다 채운 상태로 만드는 도구
  const fill = () => p.evaluate(() => { const s = Game.S, r = Ret.st(); Game.attend(); Ret.attended(); Life.questDay && Life.questDay(); if (s.quest && s.quest.list) s.quest.list.forEach(q => { q.have = q.need; q.claimed = true; }); s.quest.day = kstDay(); const q = Life.rqNow(); if (q) { q.have = 999; } Life.rqClaim(); r.dw.n = 9; const n = Life.nqToday ? Life.nqToday() : null; if (s.nq && s.nq.d) { (Object.keys(s.nq.d.k).length ? 0 : (s.nq.d.k.x = 9)); s.nq.d.n = 9; } return Ret.goals().map(g => g[0] + g[2] + '/' + g[3]).join(' '); });
  await shift(0);
  const d0 = await p.evaluate(() => [Ret.day(), kstDay()]); ok(d0[0] === d0[1], '평소: 기준 날 = 오늘 ' + d0);
  // 1) 시계 +1.5일(이틀 안쪽) → 하루 보상 받기
  await shift(1.5); await p.waitForTimeout(200);
  const g = await fill(); console.log('     goals', g);
  const box1 = await p.evaluate(() => { const ready = Ret.tgReady(); const r = Ret.tgClaim(); return [ready, !!r, Ret.st().tg, Ret.day()]; });
  console.log('     box(+1.5d)', JSON.stringify(box1));
  const ev1 = await p.evaluate(() => { BAL.revDay = BAL.revDay || 3; const a = []; for (let i = 0; i < 9; i++) a.push(!!Rx.evClaim()); return a.filter(Boolean).length; });
  const at1 = await p.evaluate(() => JSON.stringify(Ret.st().at));
  const nw1 = await p.evaluate(() => { let n = 0; for (let i = 0; i < 9; i++) if (Ret.nwKill('w0x')) n++; return n; });
  // 2) 시계 되돌리기 (0일) → 같은 것 다시 받기 시도
  await shift(0); await p.waitForTimeout(200);
  const d1 = await p.evaluate(() => [Ret.day(), kstDay()]); ok(d1[0] > d1[1], `되돌린 뒤 기준 날은 앞선 날 그대로 (${d1})`);
  const box2 = await p.evaluate(() => [Ret.tgReady(), !!Ret.tgClaim()]); ok(box1[1] ? !box2[1] : true, `목표 상자 다시 받기 막힘 ${JSON.stringify(box2)}`);
  const rq2 = await p.evaluate(() => { const q = Life.rqNow(); if (q) q.have = 999; return !!Life.rqClaim(); }); ok(!rq2, '지역 의뢰 다시 받기 막힘');
  const ev2 = await p.evaluate(() => { const a = []; for (let i = 0; i < 9; i++) a.push(!!Rx.evClaim()); return a.filter(Boolean).length; }); ok(ev2 === 0, `지역 이벤트 하루 한도 그대로 (+1.5일에 ${ev1}번, 되돌린 뒤 ${ev2}번)`);
  const at2 = await p.evaluate(() => { const a = JSON.stringify(Ret.st().at); Game.S.attend.day = ''; Ret.attended(); return [a, JSON.stringify(Ret.st().at)]; }); ok(at2[0] === at2[1], `연속 출석 일수 그대로 ${at2[1]}`);
  const nw2 = await p.evaluate(() => { let n = 0; for (let i = 0; i < 9; i++) if (Ret.nwKill('w0x')) n++; return n; }); ok(nw2 === 0, `우두머리 원귀 하루 한도 그대로 (+1.5일 ${nw1}, 되돌린 뒤 ${nw2})`);
  const sp2 = await p.evaluate(() => Rx.today()); ok(sp2 && sp2.ev >= ev1, '지역 콘텐츠 하루 기록 유지 ' + JSON.stringify(sp2));
  // 3) 복귀 선물: 시계 +20일 → 받음 → 되돌림 → 또 +20일(같은 시각) 은 막힘
  const cb = await p.evaluate(() => { Game.S.tut = 'done'; Game.S.kind = Game.S.kind || 'm'; window.__tShift = 20 * 864e5; const a = Ret.cbCheck(20 * 86400); window.__tShift = 0; const b = Ret.cbCheck(20 * 86400); window.__tShift = 20 * 864e5; const c = Ret.cbCheck(20 * 86400); window.__tShift = 0; return [!!a, !!b, !!c]; });
  ok(cb[0] && !cb[1] && !cb[2], '복귀 선물: 앞당겨 한 번 받은 뒤 되돌리거나 다시 같은 시각으로 가도 막힘 ' + JSON.stringify(cb));
  // 4) 진짜 다음 날이 오면 다시 받을 수 있음 (기준 날보다 뒤)
  await shift(4); await p.waitForTimeout(200);
  const d4 = await p.evaluate(() => [Ret.day(), Ret.tgGot()]); ok(!d4[1], `기준 날 다음 날에는 새로 받을 수 있음 (${d4[0]})`);
  // 4-2) 시계를 이틀 넘게 앞당겼다(실수 · 깨진 값) 되돌리면 기준 날이 오늘로 돌아옴 → 일일 보상이 며칠씩 막히지 않음
  await shift(0); await p.waitForTimeout(200);
  const d5 = await p.evaluate(() => [Ret.day(), kstDay()]); ok(d5[0] === d5[1], `이틀 넘게 앞선 시계를 되돌리면 기준 날 = 오늘 (${d5})`);
  // 5) 대개편 꺼짐: 기록을 만들지 않음 (1.1.1 그대로)
  const off = await p.evaluate(() => { BAL.mapsOn = 0; const s = JSON.stringify(Game.S); const r = [Ret.day() === kstDay(), Ret.on()]; BAL.mapsOn = 1; return r; }); ok(off[0] && !off[1], '대개편 꺼짐: 기준 날 = 기기 날짜, 기능 꺼짐');
  ok(!errs.length, 'console errors ' + errs.length + ' ' + errs.slice(0, 3));
  console.log(bad ? `FAIL ${bad}` : 'ALL OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
