// 지역 사람 부탁 점검 (BAL.mapsOn): node tools/maps/nq.js <시험 페이지 html> [스크린샷 폴더]
// 받기 → 진행 → 완료 → 보상 팝업 · 다시 받기 막힘(다시 오기 · 지역 오가기 · 새로 켜기 · 환생) · 하루 부탁 한도 · 53명 전부 이야기 부탁 합계 · 4개 언어 글자 넘침
// window.__TEST=1 · 서버 연결 없음 (tools/qa/lib.js) · 스크린샷에는 시험 패널이 안 나옴
const { open, closeAll, ready, reload } = require('../qa/lib');
const fs = require('fs'), path = require('path');
const file = process.argv[2], dir = process.argv[3];
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const goRegion = (p, w, i) => p.evaluate(([w, i]) => { const S = Game.S; S.reborn = w; S.rank = RANKS.findIndex(r => r.region === i); S.mapAt = null; Scene.setReborn(w); Game.apply(); }, [w, i]);
const talk = (p, key, k) => p.evaluate(([key, k]) => { const n = Scene._nav().NPCS.find(m => m.rn && m.rn.key === key && m.rn.k === k); if (!n) return false; Scene._t().hooks.poi('rnpc', { name: n.rn.name, line: n.rn.line, img: Scene._rn(n.rn.who, 0), k: n.rn.k, key: n.rn.key }); return true; }, [key, k]);
const modalTxt = p => p.evaluate(() => { const m = document.querySelector('#modal.on'); return m ? m.innerText : ''; });
const click = (p, sel) => p.evaluate(sel => { const b = document.querySelector('#modal.on ' + sel); if (!b || b.disabled) return false; b.click(); return true; }, sel);
const snap = async (p, n) => { if (!dir) return; fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, n + '.png') }); };
// 글자 넘침: 창 안 버튼 · 줄 제목이 칸 밖으로 나가는지
const overflow = p => p.evaluate(() => { const m = document.querySelector('#modal.on'); if (!m) return []; const out = [];
  m.querySelectorAll('button, .qrow b, .ph h3, .ph .sub, .rm-npc h2').forEach(e => { if (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > m.getBoundingClientRect().right + 1) out.push(e.textContent.trim().slice(0, 30)); }); return out; });
(async () => {
  const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, dpr: 2, keep: 1 })   // keep: 새로 켜기 점검 때 저장이 지워지지 않게 (새 브라우저라 처음엔 비어 있음);
  await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; }); await closeAll(p);
  // 0환 도깨비 저잣거리: 방망이 장인(물건 전하기 → 엿장수)
  await goRegion(p, 0, 1);
  const g = await p.evaluate(() => { const L = WORLDS[0][1], k = L.npcs.findIndex(n => n[6]); return { key: L.key, k, to: L.npcs[k][6].to, name: L.npcs[k][4] }; });
  const j0 = await p.evaluate(() => [Game.S.jade, Game.S.tickets || 0]);
  await talk(p, g.key, g.k); await p.waitForTimeout(300);
  ok(/들어줄게요/.test(await modalTxt(p)), '이야기 부탁: 처음엔 받기 버튼'); await snap(p, 'nq_1_ask');
  ok((await overflow(p)).length === 0, '부탁 창 넘침 없음 (ko)');
  await click(p, '[data-nqa]'); await p.waitForTimeout(300);
  ok(await p.evaluate(g => Life.nqState(g.key, g.k).st === 'run', g), '받으면 하는 중');
  ok(await p.evaluate(g => Life.nqMark(g.key, g.to) === 4, g), '받을 사람 머리 위 표시');
  await closeAll(p); await snap(p, 'nq_2_marks');
  await talk(p, g.key, g.to); await p.waitForTimeout(300); ok(/잘 받았/.test(await modalTxt(p)), '받을 사람에게 전함'); await snap(p, 'nq_3_deliver'); await closeAll(p);
  ok(await p.evaluate(g => Life.nqState(g.key, g.k).st === 'ready' && Life.nqMark(g.key, g.k) === 3, g), '전한 뒤 보상 받기(?)');
  // 게시판 목록
  await p.evaluate(() => Scene._t().hooks.poi('board')); await p.waitForTimeout(400); ok(/이웃의 하루 부탁/.test(await modalTxt(p)), '게시판에 이웃의 하루 부탁'); await snap(p, 'nq_4_board');
  ok((await overflow(p)).length === 0, '게시판 넘침 없음 (ko)'); await closeAll(p);
  await talk(p, g.key, g.k); await p.waitForTimeout(300);
  // 두 번 빨리 누르기
  await p.evaluate(() => { const b = document.querySelector('#modal.on [data-nqc]'); b.click(); b.click(); }); await p.waitForTimeout(400);
  ok(/부탁 완료/.test(await modalTxt(p)), '보상 팝업'); await snap(p, 'nq_5_reward');
  const j1 = await p.evaluate(() => [Game.S.jade, Game.S.tickets || 0]);
  ok(j1[0] - j0[0] === await p.evaluate(() => BAL.nqJade) && j1[1] - j0[1] === await p.evaluate(() => BAL.nqTk), `이야기 보상 옥 +${j1[0] - j0[0]} 소환권 +${j1[1] - j0[1]}`);
  await closeAll(p);
  // 다시 받기 시도
  const again = async (why) => { const r = await p.evaluate(g => { const st = Life.nqState(g.key, g.k); return { mode: st.mode, claim: !!Life.nqClaim(g.key, g.k), s: Game.S.nq.s[g.key + ':' + g.k] }; }, g); ok(r.mode === 'day' && !r.claim && r.s === 2, '다시 못 받음: ' + why + (r.mode === 'day' && !r.claim && r.s === 2 ? '' : ' ' + JSON.stringify(r))); };
  await talk(p, g.key, g.k); await p.waitForTimeout(200); ok(!/한 번뿐인/.test(await modalTxt(p)), '다시 말 걸면 하루 부탁'); await closeAll(p); await again('다시 말 걸기');
  await goRegion(p, 0, 3); await goRegion(p, 0, 1); await again('지역 오가기');
  await p.evaluate(() => Game.save()); await p.waitForTimeout(3000); await reload(p, 1); await ready(p); await p.waitForTimeout(1500);   // 저장이 디스크에 쓰이기 전에 새로고침하거나, 불러오기 화면 중에 읽으면 예전 상태로 보이던 것 (간헐 실패)
     // 불러오기 화면이 느릴 때가 있어 게임이 켜질 때까지 기다림
  await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; }); await closeAll(p);
  await goRegion(p, 0, 1); await again('새로 켜기');
  const rb = await p.evaluate(() => { const S = Game.S, nq = JSON.stringify(S.nq.s); S.reborn = 0; S.rank = RANKS.length - 1; S.souls = 1e300; const done = Game.reborn ? Game.reborn() : false; if (!done) { S.reborn++; S.rank = 0; S.souls = 0; S.upg = {}; S.mapAt = null; } Game.apply(); return { done, same: JSON.stringify(S.nq.s) === nq }; });
  ok(rb.same, '환생해도 부탁 기록 그대로' + (rb.done ? '' : ' (환생 조건 대신 같은 값 바꾸기)'));
  await p.evaluate(() => { const S = Game.S; S.reborn = 0; Scene.setReborn(0); }); await goRegion(p, 0, 1); await again('환생 뒤');
  // 혼 거두기 부탁: 다른 지역에서는 안 오름
  await goRegion(p, 0, 3);
  const bam = await p.evaluate(() => { const L = WORLDS[0][3], k = L.npcs.findIndex(n => n[6]); Life.nqAccept(L.key, k); const r = { key: L.key, k };
    return r; });
  await goRegion(p, 0, 2); await p.evaluate(() => Life.qEvent('soul', 500));
  ok(await p.evaluate(b => Life.nqState(b.key, b.k).have === 0, bam), '다른 지역 혼은 안 셈');
  await goRegion(p, 0, 3); await p.evaluate(() => Life.qEvent('soul', 500));
  ok(await p.evaluate(b => Life.nqState(b.key, b.k).st === 'ready', bam), '그 지역 혼은 셈');
  // 랜드마크 살펴보기 (구름재 고갯길)
  await goRegion(p, 0, 2);
  const ps = await p.evaluate(() => { const L = WORLDS[0][2], k = L.npcs.findIndex(n => n[6]); Life.nqAccept(L.key, k); Scene._t().hooks.poi('rlm', { key: L.key }); return Life.nqState(L.key, k).st; });
  ok(ps === 'ready', '랜드마크를 누르면 살펴보기 끝'); await closeAll(p);
  // 하루 부탁 한도: 이야기 부탁을 끝낸 사람 셋 + 하나
  const day = await p.evaluate(() => { const S = Game.S, ids = []; WORLDS.forEach(W => W.forEach(L => { if (!L) return; const k = L.npcs.findIndex(n => n[6]); if (k >= 0) ids.push([L.key, k]); }));
    ids.forEach(([key, k]) => { S.nq.s[key + ':' + k] = 2; }); S.nq.d = { day: '', k: {} };
    const r = []; ids.slice(0, 4).forEach(([key, k]) => r.push(Life.nqAccept(key, k))); return { r, full: Life.nqState(ids[4][0], ids[4][1]).st, today: Life.nqToday(), first: ids[0] }; });
  ok(day.r.join() === 'true,true,true,false' && day.full === 'full' && day.today[0] === 3, '하루 부탁 하루 3번까지 ' + JSON.stringify(day.r));
  await goRegion(p, 0, 1);
  const dc = await p.evaluate(() => { const L = WORLDS[0][1], k = L.npcs.findIndex(n => n[6]), st = Life.nqState(L.key, k); Life.qEvent(st.t, 999); const s0 = Game.S.souls; const r1 = Life.nqClaim(L.key, k), r2 = Life.nqClaim(L.key, k); return { r1: !!r1, r2: !!r2, gain: Game.S.souls > s0, after: Life.nqState(L.key, k).st }; });
  ok(dc.r1 && !dc.r2 && dc.gain && dc.after === 'done', '하루 부탁 보상 한 번 · 혼 받음');
  await talk(p, 'market', await p.evaluate(() => WORLDS[0][1].npcs.findIndex(n => n[6]))); await p.waitForTimeout(200); await snap(p, 'nq_6_daily_done'); await closeAll(p);
  // 53명 이야기 부탁 합계 (새로 시작)
  const tot = await p.evaluate(() => { const S = Game.S; S.nq = null; const j0 = S.jade, t0 = S.tickets || 0; let n = 0, twice = 0;
    WORLDS.forEach((W, w) => W.forEach((L, i) => { if (!L) return; const k = L.npcs.findIndex(m => m[6]); if (k < 0) return; n++;
      Life.nqAccept(L.key, k); const q = L.npcs[k][6]; S.nq.p[L.key + ':' + k] = q.t === 'give' || q.t === 'look' ? 1 : q.n; Life.nqClaim(L.key, k); if (Life.nqClaim(L.key, k)) twice++; if (Life.nqAccept(L.key, k) && Life.nqState(L.key, k).mode === 'story') twice++; }));
    return { n, jade: S.jade - j0, tk: (S.tickets || 0) - t0, twice, bj: BAL.nqJade, bt: BAL.nqTk }; });
  ok(tot.n === 53 && tot.jade === 53 * tot.bj && tot.tk === 53 * tot.bt && tot.twice === 0, `53명 이야기 부탁 합계: ${tot.n}명 옥 ${tot.jade} 소환권 ${tot.tk}`);
  // 받을 사람이 걸어서 닿는지 (물건 전하기 18곳)
  const reach = await p.evaluate(() => { const out = []; WORLDS.forEach((W, w) => W.forEach((L, i) => { if (!L) return; const k = L.npcs.findIndex(m => m[6]); if (k < 0 || L.npcs[k][6].t !== 'give') return;
    const S = Game.S; S.reborn = w; S.rank = RANKS.findIndex(r => r.region === i); S.mapAt = null; Scene.setReborn(w); Game.apply(); const t = Scene._nav(), T = t.T;
    [k, L.npcs[k][6].to].forEach(j => { const n = t.NPCS.find(m => m.rn && m.rn.k === j); const q = n && t.navNear(n.x, n.y, 2); if (!q || Math.hypot(q[0] - n.x, q[1] - n.y) > 2 * T + 8) out.push(L.key + ':' + j); }); })); return out; });
  ok(reach.length === 0, '물건 전하기 두 사람 모두 걸어서 닿음 ' + reach.join(','));
  ok(errs.length === 0, '콘솔 오류 ' + errs.length); errs.slice(0, 5).forEach(e => console.log('  ' + e));
  await b.close();
  // 4개 언어: 부탁 창 · 게시판 넘침
  for (const lang of ['ko', 'ja', 'zh', 'en']) {
    const o = await open(file, { hash: '#vet', wait: 3000, lang, dpr: 2 }); const q = o.page;
    await q.evaluate(() => { window.__TEST = 1; Winter.active = () => false; }); await closeAll(q);
    const out = [];
    for (const [w, i] of [[0, 1], [2, 7], [4, 4], [5, 8]]) {
      await goRegion(q, w, i); const key = await q.evaluate(([w, i]) => WORLDS[w][i].key, [w, i]), k = await q.evaluate(([w, i]) => WORLDS[w][i].npcs.findIndex(n => n[6]), [w, i]);
      await talk(q, key, k); await q.waitForTimeout(300); out.push(...(await overflow(q)).map(x => key + ' ' + x)); if (w === 0) await snap(q, 'nq_lang_' + lang + '_ask');
      await click(q, '[data-nqa]'); await q.waitForTimeout(300); out.push(...(await overflow(q)).map(x => key + ' ' + x)); await closeAll(q);
    }
    await q.evaluate(() => Scene._t().hooks.poi('board')); await q.waitForTimeout(400); out.push(...(await overflow(q)).map(x => 'board ' + x)); await snap(q, 'nq_lang_' + lang + '_board');
    const hang = lang === 'ko' ? [] : await q.evaluate(() => { const m = document.querySelector('#modal.on'); return m ? (m.innerText.match(/[가-힣][가-힣 ]*/g) || []) : []; });
    ok(out.length === 0, `${lang} 넘침 없음 ${out.join(' / ')}`); if (lang !== 'ko') ok(hang.length === 0, `${lang} 게시판 번역 빠짐 없음 ${hang.slice(0, 6).join(' / ')}`);
    ok(o.errs.length === 0, `${lang} 콘솔 오류 ${o.errs.length}`); await o.b.close();
  }
  // 53명 전부 · 3개 언어: 부탁 창 · 받은 뒤 · 물건 받은 사람 말 · 보상 팝업 · 하루 부탁 창 · 알림에 한국어가 남지 않는지
  for (const lang of ['ja', 'zh', 'en']) {
    const o = await open(file, { hash: '#vet', wait: 3000, lang }); const q = o.page;
    await q.evaluate(() => { window.__TEST = 1; Winter.active = () => false; }); await closeAll(q);
    const left = await q.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms)), out = new Set();
      const grab = () => { ['#modal.on', '#toasts'].forEach(sel => { const m = document.querySelector(sel); if (!m) return; const w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/[가-힣]/.test(n.nodeValue)) out.add(n.nodeValue.trim()); }); };
      const talk = (L, k) => { const m = L.npcs[k]; Scene._t().hooks.poi('rnpc', { name: m[4], line: m[5], img: Scene._rn(m[0], 0), k, key: L.key }); };
      const close = () => { const b = document.querySelector('#modal.on [data-act="close"], #modal.on #got-ok'); if (b) b.click(); };
      for (const W of WORLDS) for (const L of W) { if (!L) continue; const k = L.npcs.findIndex(m => m[6]); if (k < 0) continue; const Q = L.npcs[k][6];
        talk(L, k); await wait(60); grab(); document.querySelector('#modal.on [data-nqa]').click(); await wait(60); grab(); close();
        if (Q.t === 'give') { talk(L, Q.to); await wait(60); grab(); close(); }
        else { Game.S.nq.p[L.key + ':' + k] = Q.t === 'look' ? 1 : Q.n; }
        talk(L, k); await wait(60); grab(); document.querySelector('#modal.on [data-nqc]').click(); await wait(60); grab(); close(); await wait(30); close();
        Game.S.nq.d = { day: '', k: {} }; talk(L, k); await wait(60); grab(); close();
        document.querySelectorAll('#toasts .toast').forEach(t => t.remove()); }
      return [...out]; });
    ok(left.length === 0, `${lang} 53명 부탁 글 번역 빠짐 없음 ${left.slice(0, 8).join(' / ')}`);
    ok(o.errs.length === 0, `${lang} 53명 점검 콘솔 오류 ${o.errs.length}`); await o.b.close();
  }
  console.log(bad ? `FAIL ${bad}` : 'ALL OK');
})();
