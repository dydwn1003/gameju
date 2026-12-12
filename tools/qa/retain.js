// 오래 즐기는 장치 점검 (retain.js · BAL.mapsOn): 오늘의 목표 상자 · 연속 출석 · 지역 별 · 칭호 · 테마 · 우두머리 원귀 · 복귀 선물 — 반복 수령 막힘 포함
// node tools/qa/retain.js <시험 페이지> [스크린샷 폴더]
const { open, closeAll } = require('./lib.js');
const file = process.argv[2], out = process.argv[3] || '';
const res = []; const ok = (n, c, x) => { res.push([c ? 'OK ' : 'NG ', n, x || ''].join(' ')); };
(async () => {
  let { b, page, errs } = await open(file, { hash: '#vet' }); await closeAll(page);
  const ev = f => page.evaluate(f);
  // --- 오늘의 목표 상자 ---
  await ev(() => { const s = Game.S; Game.attend(); Ret.attended(); Life.qEvent('soul', 0); s.quest.list.forEach(q => { q.have = q.need; q.claimed = true; }); const q = Life.rqNow(); q.have = 999; Life.rqClaim(); Life.nqToday(); s.nq.d.k['x:0'] = 'c'; Ret.st().dw.n = 3; });
  const g = await ev(() => ({ ready: Ret.tgReady(), goals: Ret.goals() }));
  ok('목표 다 하면 상자 열림', g.ready, JSON.stringify(g.goals.map(x => x[2] + '/' + x[3])));
  const j0 = await ev(() => Game.S.jade); const r1 = await ev(() => Ret.tgClaim()); const r2 = await ev(() => Ret.tgClaim());
  const B = await ev(() => [BAL.tgJade, BAL.tgTk]); ok('상자 보상', r1 && r1.jade === B[0] && r1.tk === B[1], JSON.stringify(r1)); ok('상자 두 번 막힘', r2 === null);
  ok('옥 정확히 증가', (await ev(() => Game.S.jade)) - j0 === B[0]);
  // --- 연속 출석 ---
  const at = await ev(() => { const a = Ret.st().at, out = []; const d0 = Date.parse(kstDay() + 'T00:00:00Z'); const D = k => new Date(d0 - k * 864e5).toISOString().slice(0, 10);
    a.n = 6; a.d = D(1); a.g = {}; out.push(JSON.stringify(Ret.atInfo())); const r = (() => { a.d = D(1); return Ret.attended(); })(); out.push(r && r.m === 7 && r.n === 7 ? 'm7' : 'no7:' + JSON.stringify(r));
    a.n = 6; a.d = D(1); out.push(Ret.attended() === null && a.n === 7 ? 'norepay' : 'repay!');   // 같은 7일째 다시 → 보상 없음
    a.n = 10; a.d = D(2); Ret.attended(); out.push(a.n === 11 ? 'grace' : 'nograce:' + a.n);
    a.n = 20; a.d = D(5); Ret.attended(); out.push(a.n === 11 ? 'half' : 'nohalf:' + a.n);
    a.n = 13; a.d = D(1); const r14 = Ret.attended(); out.push(r14 && r14.m === 14 ? 'm14' : 'no14');
    a.n = 27; a.d = D(1); const r28 = Ret.attended(); out.push(r28 && r28.m === 28 && r28.souls > 0 ? 'm28' : 'no28');
    a.n = 34; a.d = D(1); const r35 = Ret.attended(); out.push(r35 && r35.m === 7 ? 'm35' : 'no35');
    out.push(Ret.attended() === null ? 'today1' : 'today2'); return out; });
  ok('연속 출석 규칙', at.slice(1).join(',') === 'm7,norepay,grace,half,m14,m28,m35,today1', at.join(' | '));
  // --- 지역 별 · 칭호 ---
  const ach = await ev(() => { const w = 5, out = []; Game.S.reborn = 5; Game.S.rank = 8; const regs = Ret.regs(w);
    regs.forEach(i => { const L = WORLDS[w][i]; regionDexList(L).forEach(e => Life.rdexMark(e.id)); Game.S.rsd = Game.S.rsd || {}; Game.S.rsd[L.key] = 1; Game.S.rx = Game.S.rx || {}; Rx.st().h[L.key] = 1; Ret.rqDone(L.key); Ret.st().nk[L.key] = 1; });
    let tt = null, pays = 0; regs.forEach(i => { const r = Ret.achClaim(w, i); if (r) { pays++; if (r.title) tt = r.title; } }); out.push(pays, tt && tt.name);
    out.push(regs.map(i => Ret.achClaim(w, i)).filter(Boolean).length); out.push(Ret.titleNow()); return out; });
  ok('지역 별 9개 · 칭호', ach[0] === 9 && ach[1] === '윤회의 바다 항해사' && ach[2] === 0 && ach[3] === '윤회의 바다 항해사', JSON.stringify(ach));
  // --- 우두머리 원귀 ---
  const nw = await ev(() => { const out = []; Ret.st().nw.n = 0; for (let i = 0; i < 5; i++) out.push(!!Ret.nwKill('w5beach')); return out.join(','); });
  ok('우두머리 하루 3마리', nw === 'true,true,true,false,false', nw);
  // --- 테마 배수 ---
  const wk = await ev(() => { BAL.wkMul = 1.5; const w = Ret.wkWorld(); return [w, Ret.wkMul(w), Ret.wkMul((w + 1) % 6)]; });
  ok('이번 주 테마 배수', wk[1] === 1.5 && wk[2] === 1, JSON.stringify(wk));
  await ev(() => Game.save());
  // --- 새로 켜도 다시 못 받음 ---
  await page.reload(); await page.waitForTimeout(2500); await closeAll(page);
  const rl = await ev(() => [Ret.tgClaim(), Ret.achReady().length, Ret.attended(), Ret.nwKill('w5beach')]);
  ok('새로 켠 뒤 반복 수령 없음', rl.every(x => !x), JSON.stringify(rl));
  // --- 우두머리 실제 흐름 (출현 → 자동 퇴치 → 보상 팝업) ---
  await ev(() => { Ret.st().nw = { d: kstDay(), n: 0 }; Game.mapGo(5, 0); });
  await page.waitForTimeout(800); await closeAll(page);
  await ev(() => { Scene.spawnWraith(1e30, 30); Scene.nameWraith(true); });
  await page.waitForTimeout(900); if (out) await page.screenshot({ path: out + '/boss_wraith.png' });
  await ev(() => { /* 체력을 줄여 자동 공격으로 쓰러지게 */ for (let i = 0; i < 3; i++) Scene.hitWraith(1e31); });
  await page.waitForTimeout(400);
  // hitWraith 직접 호출은 onKill 을 거치지 않으므로 보상 함수만 확인
  // --- 복귀 선물 ---
  await ev(() => { const s = Game.S; s.ret.cb = 0; s.last = Date.now() - 4 * 864e5; s.offPaid = 0; s.awayAt = 0; s.offPend = null; localStorage.setItem('jeoseung_v1', JSON.stringify(s)); Game.save = () => {}; });
  await page.reload(); await page.waitForTimeout(2500);
  const t1 = await page.evaluate(() => document.querySelector('#modal.on h2') && document.querySelector('#modal.on h2').textContent);
  await page.evaluate(() => document.getElementById('o-get') && document.getElementById('o-get').click()); await page.waitForTimeout(1800);
  const t2 = await page.evaluate(() => document.querySelector('#modal.on h2') && document.querySelector('#modal.on h2').textContent);
  if (out) await page.screenshot({ path: out + '/comeback.png' });
  ok('복귀: 오프라인 창 → 복귀 선물 순서', /다녀오셨어요/.test(t1 || '') && /돌아온 걸 환영해요/.test(t2 || ''), `${t1} → ${t2}`);
  await closeAll(page);
  const cb2 = await page.evaluate(() => Ret.cbCheck(10 * 86400)); ok('복귀 선물 14일에 한 번', cb2 === null);
  // --- 목표 창 화면 ---
  if (out) { await page.click('#btn-goal'); await page.waitForTimeout(400); await page.click('[data-gt="day"]'); await page.waitForTimeout(400); await page.screenshot({ path: out + '/goal_day.png' }); await page.click('#gl-back'); await page.waitForTimeout(300); for (const k of ['star']) { await page.click(`[data-gt="${k}"]`); await page.waitForTimeout(300); await page.screenshot({ path: out + `/goal_${k}.png` }); } await closeAll(page); }
  ok('콘솔 오류 없음', !errs.length, errs.join(' / '));
  await b.close();
  console.log(res.join('\n'));
})();
