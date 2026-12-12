// 보상 받기 버튼 연타 점검: 같은 상태를 세 번 만들어 (한 번 누름 / 실제 더블탭 / 같은 순간 5번) 들어온 재화가 같은지 본다.
// + 창이 뜬 직후 0.25초 클릭 막기 뒤 첫 누름(0.3초)이 먹는지.
// node tools/qa/dtap.js <hooks 붙은 시험 페이지> [only]      (window.__TEST=1 · 서버 연결 없음)
const L = require('./lib'); const [,, P, ONLY = ''] = process.argv; let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const tp = (p, r) => p.evaluate(r => { const b = document.querySelector(`#tp [data-r="${r}"]`); if (!b) throw new Error('no panel ' + r); b.click(); }, r);
const goal = k => async p => { await p.evaluate(() => document.getElementById('btn-goal').click()); await p.waitForTimeout(500); await p.evaluate(k => document.querySelector(`#modal.on [data-gt="${k}"]`).click(), k); };
// [이름, 준비, 창 열기, 누를 버튼 고르는 정규식]
const SC = [
  ['의뢰판 일일 의뢰', p => tp(p, 'mp_qlf'), p => p.evaluate(() => document.getElementById('btn-quest').click()), /^(옥 )?\d+$/],
  ['퀘스트 목록 일일', p => tp(p, 'mp_qlf'), p => p.evaluate(() => UI._qlist('day')), /^(옥 )?\d+$/],
  ['퀘스트 목록 미진행', p => tp(p, 'mp_qlf'), p => p.evaluate(() => UI._qlist('run')), /^(옥 )?\d+$/],
  ['퀘스트 목록 메인', p => p.evaluate(() => { const c = Story.cur(); if (!c.end) { Game.S.cnt = Game.S.cnt || {}; for (let i = 0; i < 40 && !Story.cur().done; i++) Object.keys(Game.S.cnt).forEach(k => Game.S.cnt[k] = (Game.S.cnt[k] || 0) * 10 + 1e6); } }), p => p.evaluate(() => UI._qlist('main')), /받기/],
  ['일일 퀘스트 상자', p => tp(p, 'mp_glf'), goal('day'), /열기|받기/],
  ['수집 모두 받기', p => tp(p, 'mp_cl'), goal('star'), /모두 받기/],
  ['지역 사람 부탁', async p => { await tp(p, 'mp_nqo'); await p.waitForTimeout(500); await p.evaluate(() => { const b = [...document.querySelectorAll('#modal.on button, #promo.on button')].find(b => /들어줄|맡|받|수락|도와/.test(b.textContent) && !b.disabled); if (b) b.click(); }); await p.waitForTimeout(500); await L.closeAll(p); await tp(p, 'mp_nqf'); }, p => tp(p, 'mp_nqo'), /^[\d,.]+\S{0,2}$/],
  ['지역 도감 완성', async p => { await p.evaluate(() => { Game.S.rank = 8; Game.save(); }); await tp(p, 'mp_dxa'); }, async p => { await tp(p, 'mp_dxo'); await p.waitForTimeout(900); await p.evaluate(() => { const c = [...document.querySelectorAll('#panel button, #panel [data-dxs], #panel .pbox, #panel div')].filter(e => /^지역 도감\s*\d+\/\d+$/.test(e.textContent.trim())).pop(); if (c) c.click(); }); }, /^받기$/, '#panel'],
  ['출석', p => p.evaluate(() => 0), p => p.evaluate(() => document.getElementById('btn-attend').click()), /출석|받기/],
  ['연속 출석 7일', p => tp(p, 'mp_at6'), p => p.evaluate(() => document.getElementById('btn-attend').click()), /출석|받기/],
  ['까치 우편', p => p.evaluate(() => 0), async p => { await p.evaluate(() => { Math.random = () => 0.42; document.getElementById('btn-mail').click(); }); }, /까치 우편/],
  ['새 세계 패키지 모의 구매', p => p.evaluate(() => 0), p => tp(p, 'mp_wpo'), /₩|구매|사기/],
  ['신입 패키지 모의 구매', p => p.evaluate(() => 0), p => p.evaluate(() => UI._iap('starter')), /₩|구매|사기/],
];
const snap = p => p.evaluate(() => { const s = Game.S; return { souls: s.souls || 0, jade: s.jade || 0, tk: s.tickets || 0, hs: s.hstone || 0, dec: Object.values((s.decor && s.decor.own) || s.decoOwn || {}).reduce((a, b) => a + (+b || 0), 0), bought: JSON.stringify(s.bought || {}), min: (s.minions && s.minions.length) || s.minion || 0 }; });
async function run(sc, mode) {
  const [name, prep, openW, re, root = ''] = sc;
  const { b, page: p, errs } = await L.open(P, { hash: '#maps', maps: 1 });
  try {
    await L.closeAll(p); await p.evaluate(() => { Game.S.reborn = 1; Game.S.rank = 2; Game.apply && Game.apply(); Game.save(); }); await p.waitForTimeout(400); await L.closeAll(p);
    await prep(p); await p.waitForTimeout(500); await L.closeAll(p);
    const s0 = await snap(p);
    await openW(p); await p.waitForTimeout(900);
    const pos = await p.evaluate(([src, root]) => { const re = new RegExp(src); const R = root ? document.querySelector(root) : document.querySelector('#promo.on') || document.querySelector('#modal.on'); if (!R) return null; const b = [...R.querySelectorAll('button, .btn')].find(b => re.test(b.textContent.trim()) && !b.disabled && b.getBoundingClientRect().width > 0 && !/닫기|나중/.test(b.textContent)); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); b.setAttribute('data-dt', '1'); return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: b.textContent.trim().slice(0, 16) }; }, [re.source, root]);
    if (!pos) return { skip: 1 };
    if (mode === 'one') await p.mouse.click(pos.x, pos.y);
    else if (mode === 'dbl') { await p.mouse.click(pos.x, pos.y); await p.waitForTimeout(40); await p.mouse.click(pos.x, pos.y); await p.waitForTimeout(60); await p.mouse.click(pos.x, pos.y); }
    else await p.evaluate(() => { const b = document.querySelector('[data-dt]'); for (let i = 0; i < 5; i++) b.click(); });
    await p.waitForTimeout(700);
    // 모의 구매 확인 창이 뜨면 그 버튼도 같은 방식으로
    for (let k = 0; k < 2; k++) { const c = await p.evaluate(() => { const R = document.querySelector('#modal.on'); if (!R) return null; const b = [...R.querySelectorAll('button')].find(b => /결제|구매하기|시험 구매|사기/.test(b.textContent) && !b.disabled); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); if (!c) break; await p.mouse.click(c.x, c.y); if (mode !== 'one') { await p.waitForTimeout(40); await p.mouse.click(c.x, c.y); } await p.waitForTimeout(900); }
    await p.waitForTimeout(900);
    const pops = await p.evaluate(() => (document.querySelector('#modal.on .got') ? 1 : 0));
    for (let i = 0; i < 6; i++) { await L.closeAll(p, 3); await p.waitForTimeout(700); }
    const s1 = await snap(p);
    return { t: pos.t, souls: s1.souls - s0.souls, d: { jade: s1.jade - s0.jade, tk: s1.tk - s0.tk, hs: s1.hs - s0.hs, dec: s1.dec - s0.dec, min: s1.min - s0.min, bought: s1.bought }, pops, errs: errs.slice(0, 2) };
  } catch (e) { return { err: String(e).slice(0, 120) }; } finally { await b.close(); }
}
(async () => {
  for (const sc of SC) {
    if (ONLY && !sc[0].includes(ONLY)) continue;
    const [a, d, m] = await Promise.all([run(sc, 'one'), run(sc, 'dbl'), run(sc, 'multi')]);
    if (a.skip || a.err) { console.log(`skip ${sc[0]} (${a.err || '누를 버튼 없음'})`); continue; }
    const j = x => JSON.stringify(x.d);
    ok(!d.err && !m.err && j(a) === j(d) && j(a) === j(m), `${sc[0]} [${a.t}] 한 번 ${j(a)}${j(a) === j(d) ? '' : ' ≠ 더블탭 ' + (d.err || j(d))}${j(a) === j(m) ? '' : ' ≠ 5연타 ' + (m.err || j(m))}`);
    const N = parseFloat(String(a.t).replace(/,/g, '')); if (N > 0 && !a.d.jade && !a.d.tk) ok(Math.abs(d.souls - a.souls) < N * .5 && Math.abs(m.souls - a.souls) < N * .5, `${sc[0]} 혼 보상 한 번만 (한 번 ${Math.round(a.souls)} · 더블탭 ${Math.round(d.souls)} · 5연타 ${Math.round(m.souls)})`);
    ok(!(a.errs || []).length && !(d.errs || []).length && !(m.errs || []).length, `${sc[0]} 콘솔 오류 0 ${[...(a.errs || []), ...(d.errs || []), ...(m.errs || [])].join('|')}`);
  }
  // 창이 뜬 뒤 0.3초에 누른 첫 탭이 먹는지 (0.25초 막기) · 0.1초에 누르면 막히는지
  if (!ONLY) {
    const { b, page: p } = await L.open(P, { hash: '#maps', maps: 1 }); await L.closeAll(p);
    const W = [['설정', `document.getElementById('btn-set').click()`], ['의뢰판', `document.getElementById('btn-quest').click()`], ['별 메뉴', `document.getElementById('btn-goal').click()`], ['내 정보', `document.getElementById('me-card').click()`], ['낚시', `UI._fish()`]];
    for (const [n, code] of W) for (const dl of [300, 100]) {
      let hit = 0;
      for (let k = 0; k < 4; k++) {
        await L.closeAll(p); await p.waitForTimeout(250); await p.evaluate(code);
        await p.waitForTimeout(dl);
        const c = await p.evaluate(() => { const x = document.querySelector('#modal.on .m-x') || document.querySelector('#modal.on [data-act="close"]'); if (!x) return null; const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
        if (!c) continue; await p.mouse.click(c.x, c.y); await p.waitForTimeout(120);
        if (!(await p.evaluate(() => !!document.querySelector('#modal.on')))) hit++;
      }
      if (dl === 300) ok(hit === 4, `${n}: 창 뜬 뒤 0.3초 첫 누름 4번 모두 먹음 (${hit}/4)`); else console.log(`info ${n}: 0.1초에 누르면 ${hit}/4 닫힘 (막혀야 정상: 0)`);
    }
    // 창 빠르게 여닫기 20번 뒤 상태
    for (let k = 0; k < 20; k++) { await p.evaluate(() => document.getElementById('btn-set').click()); await p.waitForTimeout(280); await p.evaluate(() => { const x = document.querySelector('#modal.on .m-x'); if (x) x.click(); }); await p.waitForTimeout(60); }
    ok(!(await p.evaluate(() => !!document.querySelector('#modal.on, .mopen'))), '빠르게 20번 여닫은 뒤 남은 창 · 막힘 없음');
    await b.close();
  }
  console.log(bad ? `FAIL ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
