// 지역 안내 시간표 시뮬레이션 (맵 대개편 7차): node tools/maps/tips_sim.js <hooks 붙은 시험 페이지 html> <new|old> [스크린샷 폴더] [분]
// new = 새 사용자(튜토리얼 → 입문 축제 → 0환 첫 지역 → 승진 → 두 번째 지역) · old = 1.1.1 기존 사용자 저장(2환 · 높은 계급 · 안내 기록 없음)으로 접속
// 시험 페이지의 시계 옮기기(window.__tShift)로 시간을 빨리 감음: 한 칸 = 10초. 안내가 뜬 시각 · 그때 상황 조건이 맞았는지 · 다른 일과 겹쳤는지를 표로 찍음
// 같은 시나리오를 예전 페이지(git HEAD 로 만든 시험 페이지)에 돌리면 고치기 전 시간표 (예전 안내 함수가 없으면 건너뜀)
// 맵 안내는 BAL.mapTipsOn(기본 0 = 끔)일 때 안 뜸 → 이 시뮬은 기본으로 켜고 돌림, TIPS=0 이면 0개인지 확인
// window.__TEST=1 · 서버 연결 없음 (tools/qa/lib.js) · 스크린샷에는 시험 패널이 안 나옴
const { open, closeAll } = require('../qa/lib');
const fs = require('fs'), path = require('path');
const file = process.argv[2], mode = process.argv[3] || 'new', dir = process.argv[4], MIN = +(process.argv[5] || (mode === 'new' ? 40 : 15));   // new: 첫 접속 30분 + 다음 접속 10분
const STEP = 10;   // 가상 초
const snap = async (p, n) => { if (!dir) return; fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, n + '.png') }); };
const fmtT = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
(async () => {
  const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, keep: 1 });
  const TIPS = process.env.TIPS === '0' ? 0 : 1;   // 맵 안내 플래그(BAL.mapTipsOn): 기본 1로 켜고 돌림 · TIPS=0 이면 꺼진 상태(실제 기본값) 확인
  await p.addInitScript(t => { window.__tipsOn = t; }, TIPS); await p.evaluate(t => { window.__tipsOn = t; }, TIPS);
  await p.evaluate(m => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; BAL.mapTipsOn = window.__tipsOn; const S = Game.S; S.mtip = {}; delete S.mtipD; S.rdex = { s: {}, c: {} }; S.rx = {}; S.mapAt = null;
    if (m === 'new') { S.reborn = 0; S.rank = 0; S.tut = 2; S.newbie = 1; S.festSeen = 0; S.nq = {}; }
    else { S.reborn = 2; S.rank = RANKS.length - 3; S.tut = 'done'; S.festSeen = 1; delete S.newbie; delete S.fest; }
    Game.apply(); Game.save(); }, mode);
  await p.reload(); await p.waitForFunction(() => typeof Game !== 'undefined' && Game.S && typeof UI !== 'undefined', null, { timeout: 30000 }); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: '#tp,#tp-tg{display:none!important}' });
  await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; BAL.mapTipsOn = window.__tipsOn; });
  // 다른 창(공지 · 오프라인 보상 등)은 그때그때 닫음 · 튜토리얼 상자는 시뮬레이션이 상태로 대신함
  const watch = () => p.evaluate(() => { window.__mtLog = []; new MutationObserver(() => { const e = document.getElementById('tut'); if (!e || e.__seen || !UI._mt().on) return; e.__seen = 1; const k = UI._mt().on; let c;
    try { c = k === 'region' ? (() => { const g = Game.mapCur(); let n = 0; for (let w = g.w; w >= 0; w--) REGIONS.forEach((_, i) => { if (Game.mapCan(w, i)) n++; }); return n >= 2; })() : k === 'rdex' ? !!(Game.S.rdex && Object.keys(Game.S.rdex.s || {}).length) : k === 'sp' ? !!(Scene.tipSpot('sp') || Scene.tipSpot('me')) : !!Scene.tipSpot(k); } catch (er) { c = 'err'; }
    window.__mtLog.push({ k, c }); }).observe(document.body, { childList: true }); });
  await watch();
  let vt = 0; const rows = [], log = [];
  const near = (o, dx = 20) => p.evaluate(([o, dx]) => { const t = Scene._t(); if (o) { t.reaper.x = o.x + dx; t.reaper.y = o.y + 6; t.reaper.manual = null; } }, [o, dx]);
  const promote = () => p.evaluate(() => { const S = Game.S, old = S.rank, R0 = RANKS[old].region; S.rank++; S.mapAt = null; Game.apply(); Game.save(); UI._promoted(RANKS[S.rank].region !== R0, old); });   // 승진 시험을 이긴 것과 같은 연출
  const cond = k => p.evaluate(k => { try { if (k === 'region') return true; if (k === 'rdex') return true; if (k === 'sp') return !!(Scene.tipSpot('sp') || Scene.tipSpot('me')); return !!Scene.tipSpot(k); } catch (e) { return 'err'; } }, k);
  const busy = () => p.evaluate(() => ({ modal: !!document.querySelector('#modal.on'), promo: !!document.querySelector('#promo.on'), tutS: Game.S.tut, hold: !!(Game.S.newbie && !Game.S.festSeen && !Game.S.reborn), got: !!document.querySelector('.tk-bg') }));
  const plan = mode === 'new' ? {
    0: ['튜토리얼 진행 중 (0환 첫 지역)', async () => {}],
    180: ['튜토리얼 끝 (완료 보상 팝업) · 입문 축제 시작', async () => p.evaluate(() => UI._tutEnd())],
    480: ['입문 축제 끝', async () => p.evaluate(() => { Game.S.festSeen = 1; delete Game.S.newbie; Game.save(); })],
    600: ['첫 승진 → 두 번째 지역(0환) · 승진 연출', promote],
    620: ['승진 연출 닫음', async () => closeAll(p)],
    720: ['지역 이벤트 생김 (저승사자 옆)', async () => { await p.evaluate(() => Scene.rxForce('ev')); await near(await p.evaluate(() => Scene.rxInfo().ev)); }],
    900: ['특산물 떨어짐 (저승사자 옆)', async () => { await p.evaluate(() => Scene.rxForce('sp')); await near(await p.evaluate(() => Scene.rxInfo().sp)); }],
    1080: ['지역 사람에게 말 걸기 (지역 도감 첫 등록)', async () => { await p.evaluate(() => { const r = regionNow(), m = r.L.npcs[0]; UI._poi('rnpc', { name: m[4], line: m[5], img: SP.npct(m[0], 0), k: 0, key: r.key }); }); }],
    1090: ['말 걸기 창 닫음', async () => closeAll(p)],
    1320: ['숨은 상자 근처로 걸어감', async () => near(await p.evaluate(() => Scene.rxInfo().hide), 24)],
    1500: ['두 번째 승진 · 승진 연출', promote],
    1520: ['승진 연출 닫음', async () => closeAll(p)],
    1800: ['게임을 껐다가 다시 접속 (다음 접속)', async () => { const sh = await p.evaluate(() => window.__tShift || 0); await p.reload(); await p.waitForFunction(() => typeof Game !== 'undefined' && Game.S && typeof UI !== 'undefined', null, { timeout: 30000 }); await p.waitForTimeout(1500); await p.addStyleTag({ content: '#tp,#tp-tg{display:none!important}' }); await p.evaluate(sh => { window.__tShift = sh; Winter.active = () => false; BAL.mapsOn = 1; BAL.mapTipsOn = window.__tipsOn; }, sh); await watch(); }],
    1920: ['특산물 떨어짐 (저승사자 옆)', async () => { await p.evaluate(() => Scene.rxForce('sp')); await near(await p.evaluate(() => Scene.rxInfo().sp)); }],
    2100: ['숨은 상자 근처로 걸어감', async () => near(await p.evaluate(() => Scene.rxInfo().hide), 24)],
  } : {
    0: ['1.1.1 저장으로 접속 (2환 · ! 사람 화면에 보임)', async () => {}],
    20: ['지역 이벤트 생김 (저승사자 옆)', async () => { await p.evaluate(() => Scene.rxForce('ev')); await near(await p.evaluate(() => Scene.rxInfo().ev)); }],
    40: ['숨은 상자 근처로 걸어감', async () => near(await p.evaluate(() => Scene.rxInfo().hide), 24)],
    240: ['특산물 떨어짐 (저승사자 옆)', async () => { await p.evaluate(() => Scene.rxForce('sp')); await near(await p.evaluate(() => Scene.rxInfo().sp)); }],
    420: ['원귀 소환 → 퇴치 (지역 도감 첫 등록)', async () => { await p.evaluate(() => { const r = regionNow(); UI._poi('rnpc', { name: r.L.npcs[0][4], line: r.L.npcs[0][5], img: SP.npct(r.L.npcs[0][0], 0), k: 0, key: r.key }); }); }],
    430: ['창 닫음', async () => closeAll(p)],
    600: ['지역 이벤트 생김 (저승사자 옆)', async () => { await p.evaluate(() => Scene.rxForce('ev')); await near(await p.evaluate(() => Scene.rxInfo().ev)); }],
  };
  let shots = 0;
  for (vt = 0; vt <= MIN * 60; vt += STEP) {
    if (plan[vt]) { log.push(`${fmtT(vt)} ${plan[vt][0]}`); await plan[vt][1](); }
    else if (!plan[vt - STEP] && !(await p.evaluate(() => !!document.querySelector('#promo.on')))) { const t0 = await p.evaluate(() => { const m = document.querySelector('#modal.on'); return m ? m.innerText.slice(0, 30).replace(/\n/g, ' ') : ''; }); if (t0) { log.push(`${fmtT(vt)}   (다른 창 닫음: ${t0})`); await closeAll(p); } }   // 사람이 다른 창을 읽고 닫는 데 10초쯤
    await p.evaluate(s => { window.__tShift = (window.__tShift || 0) + s * 1000; }, STEP);
    await p.waitForTimeout(450);
    const m = await p.evaluate(() => UI._mt());
    if (process.env.DBG && vt % 60 === 0) console.log(fmtT(vt), await p.evaluate(() => JSON.stringify({ m: UI._mt(), now: Date.now(), rn: regionNow() && regionNow().key, ev: Scene.tipSpot('ev'), npc: Scene.tipSpot('npc'), sp: Scene.tipSpot('sp'), modal: !!document.querySelector('#modal.on'), promo: !!document.querySelector('#promo.on'), tk: !!document.querySelector('.tk-bg'), cls: document.body.className, tut: !!document.getElementById('tut') })));
    if (m.on) {
      const lg = await p.evaluate(() => (window.__mtLog || []).slice(-1)[0]), c = lg && lg.k === m.on ? lg.c : await cond(m.on), bz = await busy();
      rows.push({ t: fmtT(vt), k: m.on, cond: c, busy: bz.modal || bz.promo || bz.tutS !== 'done' || bz.hold || bz.got, sess: m.sess, day: m.day });
      if (shots < 6) { await snap(p, `sim_${mode === "old" ? "existing" : mode}_${String(++shots).padStart(2, '0')}_${m.on}`); }
      await p.evaluate(() => { const b = document.getElementById('mt-ok'); if (b) b.click(); });
      await p.waitForTimeout(200);
    }
  }
  if (process.env.DBG) console.log(await p.evaluate(() => JSON.stringify({ mt: UI._mt(), now: Date.now(), story: typeof Story !== 'undefined' && Story.cur(), fest: Game.S.fest, newbie: Game.S.newbie, festSeen: Game.S.festSeen, tut: Game.S.tut, rn: regionNow() && regionNow().key, modal: !!document.querySelector('#modal.on'), sheet: document.body.className })));
  const seen = (await p.evaluate(() => UI._mt())).seen;
  console.log(`== ${mode} (${MIN}분 · 한 칸 ${STEP}초) ==`);
  log.forEach(l => console.log('  ' + l));
  console.log('| 시각 | 안내 | 조건 맞음 | 다른 일과 겹침 | 이번 접속 | 오늘 |');
  rows.forEach(r => console.log(`| ${r.t} | ${r.k} | ${r.cond === true ? 'O' : r.cond} | ${r.busy ? '겹침' : '-'} | ${r.sess != null ? r.sess : '-'} | ${r.day != null ? r.day : '-'} |`));
  const cnt = {}; rows.forEach(r => cnt[r.k] = (cnt[r.k] || 0) + 1);
  const dup = Object.entries(cnt).filter(([, n]) => n > 1), badc = rows.filter(r => r.cond !== true), bz = rows.filter(r => r.busy);
  console.log(`seen ${JSON.stringify(seen)}`);
  console.log(`${dup.length ? 'FAIL 두 번 뜬 안내 ' + JSON.stringify(dup) : 'ok   안내마다 한 번'} · ${badc.length ? 'FAIL 조건 안 맞음 ' + badc.length : 'ok   조건 맞을 때만'} · ${bz.length ? 'FAIL 다른 일과 겹침 ' + bz.length : 'ok   겹침 없음'} · 콘솔 오류 ${errs.length}${errs.length ? ' ' + errs.slice(0, 3).join(' | ') : ''}`);
  await b.close();
})();
