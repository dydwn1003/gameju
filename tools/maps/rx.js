// 지역 콘텐츠 점검 (맵 대개편 3차 · BAL.mapsOn): node tools/maps/rx.js <hooks 붙은 시험 페이지 html> [스크린샷 폴더]
// 숨은 장소 53곳(걸어서 닿는지 · 가리지 않는지 · 실제로 걸어가 열기) · 지역 이벤트 · 특산물 · 이어지는 부탁 흐름 · 반복 수령 막힘(다시 누르기 · 지역 오가기 · 새로 켜기 · 환생)
// 지역 이름표 드롭다운(4개 언어 · 화면 안 · 바깥 누르면 닫힘 · 숨김/백귀야행 중 안 열림) · 게시판/노인 판정 · 콘솔 오류
// window.__TEST=1 · 서버 연결 없음 (tools/qa/lib.js) · 스크린샷에는 시험 패널이 안 나옴
const { open, closeAll } = require('../qa/lib');
const fs = require('fs'), path = require('path');
const file = process.argv[2], dir = process.argv[3];
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const goRegion = (p, w, i) => p.evaluate(([w, i]) => { const S = Game.S; S.reborn = Math.max(S.reborn || 0, w); S.rank = RANKS.length - 1; Game.apply(); if (!Game.mapGo(w, i)) { S.reborn = w; S.rank = RANKS.findIndex(r => r.region === i); S.mapAt = null; Scene.setReborn(w); Game.apply(); } }, [w, i]);
const modalTxt = p => p.evaluate(() => { const m = document.querySelector('#modal.on'); return m ? m.innerText : ''; });
const click = (p, sel) => p.evaluate(sel => { const b = document.querySelector('#modal.on ' + sel); if (!b || b.disabled) return false; b.click(); return true; }, sel);
const snap = async (p, n) => { if (!dir) return; fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, n + '.png') }); };
const overflow = (p, sel = '#modal.on') => p.evaluate(sel => { const m = document.querySelector(sel); if (!m) return []; const out = [], R = m.getBoundingClientRect();
  m.querySelectorAll('button, .qrow b, .ph h3, .ph .sub, .rm-npc h2').forEach(e => { if (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > R.right + 1) out.push(e.textContent.trim().slice(0, 30)); }); return out; }, sel);
const jade = p => p.evaluate(() => Game.S.jade);
(async () => {
  const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, dpr: 2, keep: 1 });   // keep: 새로 켜기 점검 때 저장이 지워지지 않게
  await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; Game.S.reborn = 5; Game.S.rank = RANKS.length - 1; Game.apply(); }); await closeAll(p);

  // ---- 1) 숨은 장소 53곳: 자리 · 닿는지 · 가리지 않는지 ----
  let hn = 0, hok = 0; const far = [];
  for (let w = 0; w < 6; w++) for (let i = 0; i < 9; i++) {
    if (!WORLDS_OK(w, i)) continue;
    await goRegion(p, w, i);
    const r = await p.evaluate(() => { const t = Scene._nav(), h = Scene.rxInfo().hide, L = t.lay; if (!h) return { L, err: 'no-spot' };
      const sp = WORLDS.flat().find(x => x && x.key === L).pos.spawn, P = t.navPath(sp[0] * 16, sp[1] * 16, h.x, h.y), out = [];
      if (!h.ok) out.push('not-walkable'); if (!P) out.push('no-path');
      if (t.objs.some(o => o.img.height >= 8 && h.x > o.x - 4 && h.x < o.x + o.img.width + 4 && h.y > o.y && h.y < o.base + 6)) out.push('covered');
      if (t.NPCS.some(n => Math.hypot(n.x - h.x, n.y - h.y) < 20)) out.push('npc-near');
      return { L, h, d: Math.hypot(sp[0] * 16 - h.x, sp[1] * 16 - h.y) | 0, err: out.join(',') }; });
    hn++; if (!r.err) hok++; else console.log('     ', r.L, r.err);
    far.push(r.d);
  }
  ok(hn === 53 && hok === 53, `숨은 장소 53곳 걸어서 닿음 · 가리지 않음 (${hok}/${hn}) · 시작 자리에서 평균 ${Math.round(far.reduce((a, c) => a + c, 0) / far.length / 16)}칸`);

  // ---- 2) 실제로 걸어가 열기 (0환 저잣거리) → 보상 팝업 · 반복 막힘 ----
  await goRegion(p, 0, 1); await closeAll(p);
  const j0 = await jade(p);
  await p.evaluate(() => { const h = Scene.rxInfo().hide; Scene._tap(h.x, h.y - 4); });
  let opened = false; for (let k = 0; k < 40 && !opened; k++) { await p.waitForTimeout(500); opened = /숨은 장소를 찾았어요/.test(await modalTxt(p)); }
  ok(opened, '숨은 상자를 누르면 저승사자가 걸어가서 열고 보상 팝업');
  await snap(p, 'rx_hide_got');
  const j1 = await jade(p); ok(j1 - j0 === await p.evaluate(() => BAL.rhJade), `숨은 장소 옥 +${j1 - j0}`);
  ok(await p.evaluate(() => Life.rdexHas('market:h')), '지역 도감에 숨은 장소 등록');
  await closeAll(p); await p.waitForTimeout(300); await snap(p, 'rx_hide_open');
  await p.evaluate(() => { const h = Scene.rxInfo().hide; Scene._t().reaper.x = h.x; Scene._t().reaper.y = h.y + 6; Scene._tap(h.x, h.y - 4); }); await p.waitForTimeout(500);
  ok(!/숨은 장소를 찾았어요/.test(await modalTxt(p)) && await jade(p) === j1, '열린 상자는 다시 눌러도 보상 없음');
  ok(await p.evaluate(() => Rx.hideFind('market') === null), '같은 숨은 장소 직접 다시 받기 막힘');
  await goRegion(p, 0, 2); await goRegion(p, 0, 1); ok(await p.evaluate(() => Rx.hideFind('market') === null && Rx.hideHas('market')), '지역 오갔다 와도 막힘 (열린 상자 그대로)');

  // ---- 3) 지역 이벤트: 생김 → 참여 → 보상 → 하루 3번 ----
  await goRegion(p, 0, 1); await closeAll(p);
  const e0 = await p.evaluate(() => Rx.today().ev);
  for (let n = 0; n < 4; n++) {
    const s = await p.evaluate(() => Scene.rxForce('ev')); const info = await p.evaluate(() => Scene.rxInfo().ev);
    if (n < 3) { ok(s && !!info, `이벤트 ${n + 1}번째 생김`); if (!info) continue; const jb = await jade(p);
      await p.evaluate(e => Scene._tap(e.x, e.y - 8), info); await p.waitForTimeout(400); const tx = await modalTxt(p);
      ok(/도깨비 씨름판/.test(tx), '이벤트를 누르면 창 (도깨비 씨름판)'); if (n === 0) await snap(p, 'rx_ev_modal_w0');
      ok((await overflow(p)).length === 0, '이벤트 창 넘침 없음');
      await click(p, '[data-rxe]'); await p.waitForTimeout(400); ok(/혼불을 나눠/.test(await modalTxt(p)), '참여하면 기존 보상 팝업'); if (n === 0) await snap(p, 'rx_ev_got');
      ok(await jade(p) - jb === await p.evaluate(() => BAL.revJade), '이벤트 옥'); await closeAll(p);
      ok(!(await p.evaluate(() => Scene.rxInfo().ev)), '참여한 이벤트는 사라짐'); }
    else ok(!s && !(await p.evaluate(() => Scene.rxInfo().ev)), '하루 3번 뒤엔 이벤트가 안 생김');
  }
  ok(await p.evaluate(() => Rx.evClaim() === null), '하루 한도 뒤 직접 받기 막힘');
  // 세계마다 이벤트 그림 (보상 없이 그림만): 한도를 잠시 풀고 생기게
  for (let w = 1; w < 6; w++) { await goRegion(p, w, 3); await closeAll(p); await p.evaluate(() => { BAL.revDay = 99; Scene.rxForce('ev'); const e = Scene.rxInfo().ev, t = Scene._t(); t.reaper.x = e.x + 30; t.reaper.y = e.y + 10; }); await p.waitForTimeout(900); await snap(p, 'rx_ev_w' + w);
    await p.evaluate(() => { const e = Scene.rxInfo().ev; Scene._tap(e.x, e.y - 8); }); await p.waitForTimeout(300); if (w === 5) await snap(p, 'rx_ev_modal_w5'); ok((await overflow(p)).length === 0, `세계 ${w} 이벤트 창 넘침 없음`); await closeAll(p); await p.evaluate(() => { Scene.rxEvDone(); BAL.revDay = 3; }); }
  await p.evaluate(() => { BAL.revDay = 3; });

  // ---- 4) 특산물 · 이어지는 부탁 (1환 세계: 갈대 강어귀 → 노을 징검다리) ----
  await goRegion(p, 1, 0); await closeAll(p);
  const st0 = await p.evaluate(() => Rx.chState(1)); ok(st0 && st0.s === 0 && st0.key === 'w1delta', '1환 이어지는 부탁 1단계 = 갈대 강어귀 첫 사람');
  ok(await p.evaluate(() => Rx.chMark('w1delta', 0) === 1), '부탁 주는 사람 머리 위 ! 표시');
  const talk0 = async () => { await p.evaluate(() => { const n = Scene._nav().NPCS.find(m => m.rn && m.rn.k === 0); Scene._t().hooks.poi('rnpc', { name: n.rn.name, line: n.rn.line, img: Scene._rn(n.rn.who, 0), k: 0, key: n.rn.key }); }); await p.waitForTimeout(300); };
  await talk0(); ok(/이어지는 부탁/.test(await modalTxt(p)) && /갈대꽃 전해 주기/.test(await modalTxt(p)), '첫 사람 창에 이어지는 부탁 (갈대꽃 전해 주기)'); await snap(p, 'rx_ch_1_ask'); ok((await overflow(p)).length === 0, '부탁 창 넘침 없음'); await closeAll(p);
  for (let n = 0; n < 3; n++) { await p.evaluate(() => Scene.rxForce('sp')); const s = await p.evaluate(() => Scene.rxInfo().sp); if (!s) { ok(false, '특산물 생김'); continue; }
    if (n === 0) { await p.evaluate(s => { const t = Scene._t(); t.reaper.x = s.x + 26; t.reaper.y = s.y + 6; }, s); await p.waitForTimeout(700); await snap(p, 'rx_sp_ground'); }
    await p.evaluate(s => Scene._tap(s.x, s.y - 5), s); await p.waitForTimeout(n === 0 ? 250 : 50); if (n === 0) await snap(p, 'rx_sp_pick'); }
  ok(await p.evaluate(() => Rx.spHave('w1delta')) === 3, '특산물 3개 주움 (토스트 없이 땅 위 글자)');
  ok(await p.evaluate(() => Life.rdexHas('w1delta:sp')), '특산물 처음 주우면 지역 도감 등록');
  ok(await p.evaluate(() => Rx.chMark('w1delta', 0) === 3), '다 모으면 ? 표시');
  await talk0(); const jc = await jade(p); await snap(p, 'rx_ch_2_ready'); ok(await click(p, '[data-chg]'), '전해 주기 버튼'); await p.waitForTimeout(400);
  ok(/잘 받았/.test(await modalTxt(p)) && /이어지는 부탁 1\/9/.test(await modalTxt(p)), '전하면 보상 팝업 (1/9)'); await snap(p, 'rx_ch_3_got');
  ok(await jade(p) - jc === await p.evaluate(() => BAL.chStepJade), '단계 옥'); await closeAll(p);
  ok(await p.evaluate(() => Rx.chState(1).s === 1 && Rx.chState(1).key === 'w1stones' && Rx.spHave('w1delta') === 0), '다음 단계 = 노을 징검다리 · 특산물 3개 씀');
  ok(await p.evaluate(() => Rx.chGive(1) === null), '재료 없으면 다음 단계 막힘');
  // 게시판에 이어지는 부탁
  await p.evaluate(() => Scene._t().hooks.poi('board')); await p.waitForTimeout(400); ok(/이어지는 부탁/.test(await modalTxt(p)), '게시판에 이어지는 부탁'); await snap(p, 'rx_ch_4_board'); ok((await overflow(p)).length === 0, '게시판 넘침 없음'); await closeAll(p);
  // 마지막 단계까지 (특산물을 직접 채워 흐름만) → 세계 완주 보상 1번
  const fin = await p.evaluate(() => { const r = Rx.st(), out = []; let j = Game.S.jade, tk = Game.S.tickets || 0;
    for (let k = 0; k < 20; k++) { const c = Rx.chState(1); if (c.done) break; r.sp[c.key] = 3; const g = Rx.chGive(1); out.push(!!g); }
    return { steps: out.length, jade: Game.S.jade - j, tk: (Game.S.tickets || 0) - tk, done: Rx.chState(1).done, again: Rx.chGive(1) }; });
  ok(fin.done && fin.steps === 8 && fin.again === null, `1환 9단계 모두 마침 (남은 ${fin.steps}단계) · 다시 받기 막힘`);
  ok(fin.jade === 8 * (await p.evaluate(() => BAL.chStepJade)) + (await p.evaluate(() => BAL.chJade)) && fin.tk === await p.evaluate(() => BAL.chTk), `세계 완주 보상 한 번 (옥 +${fin.jade} · 소환권 +${fin.tk})`);
  // 마지막 단계 팝업 보기 (2환 마지막 직전까지 채우고 실제 버튼으로)
  await p.evaluate(() => { const r = Rx.st(); r.ch[2] = 8; r.sp.w2sanct = 3; });
  await goRegion(p, 2, 8); await closeAll(p); await talk0(); await click(p, '[data-chg]'); await p.waitForTimeout(400); ok(/이야기가 끝났/.test(await modalTxt(p)), '마지막 단계 고마움 팝업'); await snap(p, 'rx_ch_5_last');
  await p.evaluate(() => document.querySelector('#modal.on .btn') && document.querySelector('#modal.on .btn').click()); await p.waitForTimeout(400); ok(/숲의 약속 완주/.test(await modalTxt(p)), '이어서 세계 완주 팝업 (순서대로)'); await snap(p, 'rx_ch_6_fin'); await closeAll(p);

  // ---- 5) 특산물 하루 한도 · 지역 가방 한도 ----
  const lim = await p.evaluate(() => { const r = Rx.st(); r.spn = 0; let n = 0; for (const k of ['w3plaza', 'w3archive', 'w3plaque', 'w3prison']) for (let i = 0; i < 10; i++) if (Rx.spPick(k)) n++; return { n, day: BAL.rspDay, cap: Rx.spHave('w3plaza') }; });
  ok(lim.n === lim.day && lim.cap <= 5, `특산물 하루 ${lim.n}개 · 지역마다 최대 ${lim.cap}개`);

  // ---- 6) 새로 켜기 · 환생해도 다시 못 받음 ----
  await p.evaluate(() => Game.save()); await p.goto(p.url().replace(/#.*$/, '') + '?r=1'); await p.waitForFunction(() => typeof Game !== 'undefined' && Game.S, null, { timeout: 30000 }); await p.waitForTimeout(1500); await p.evaluate(() => { window.__TEST = 1; BAL.mapsOn = 1; }); await closeAll(p);
  ok(await p.evaluate(() => Rx.hideFind('market') === null && Rx.chState(1).done && Rx.chGive(1) === null && Rx.chState(2).done), '새로 켜도 숨은 장소 · 완주 기록 그대로');
  ok(await p.evaluate(() => { const S = Game.S; S.reborn = 5; S.rank = RANKS.length - 1; S.souls = 1e30; try { Game.reborn(); } catch (e) {} return Rx.hideFind('market') === null && Rx.chGive(1) === null && !!Game.S.rx.h.market; }), '환생해도 기록 그대로 (다시 받기 막힘)');

  // ---- 7) 지역 이름표 드롭다운 · 4개 언어 ----
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const { b: b2, page: q, errs: e2 } = await open(file, { hash: '#vet', wait: 3000, dpr: 2, lang });
    await q.evaluate(() => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; const S = Game.S; S.reborn = 2; S.rank = RANKS.findIndex(r => r.region === 5); S.mapAt = null; S.mtip = { ev: 1, sp: 1, npc: 1, rdex: 1, region: 1, hide: 1 }; Game.apply(); }); await closeAll(q); await q.waitForTimeout(600);
    const btn = await q.evaluate(() => { const e = document.getElementById('region'), r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { w: r.width, h: r.height, x: r.left, r: r.right, bg: cs.backgroundImage.slice(0, 20), cut: e.scrollHeight > e.clientHeight + 2, vw: innerWidth }; });
    ok(btn.bg.startsWith('linear-gradient') && btn.r <= btn.vw && !btn.cut, `${lang} 지역 이름표가 버튼 모양 · 잘림 없음`);
    if (dir && (lang === 'ko' || lang === 'en')) await q.screenshot({ path: path.join(dir, `rx_drop_${lang}_0.png`), clip: { x: 0, y: 0, width: 390, height: 140 } }).catch(() => {});
    await q.click('#region'); await q.waitForTimeout(300);
    const d = await q.evaluate(() => { const e = document.getElementById('rgdrop'); if (!e) return null; const r = e.getBoundingClientRect(), g = document.getElementById('region').getBoundingClientRect(); return { top: r.top, gb: g.bottom, l: r.left, r: r.right, b: r.bottom, vw: innerWidth, vh: innerHeight, rows: e.querySelectorAll('.qrow').length, sc: e.scrollHeight > e.clientHeight }; });
    ok(d && d.top >= d.gb && d.top - d.gb < 16 && d.l >= 0 && d.r <= d.vw && d.b <= d.vh, `${lang} 누르면 이름표 바로 밑에 목록 (화면 안 · ${d && d.rows}줄${d && d.sc ? ' · 스크롤' : ''})`);
    ok((await overflow(q, '#rgdrop')).length === 0, `${lang} 목록 글자 넘침 없음`);
    if (dir && (lang === 'ko' || lang === 'en')) await q.screenshot({ path: path.join(dir, `rx_drop_${lang}_1.png`) });
    await q.mouse.click(12, 520); await q.waitForTimeout(200); ok(!(await q.evaluate(() => !!document.getElementById('rgdrop'))), `${lang} 바깥을 누르면 닫힘`);
    await closeAll(q);   // 바깥을 누른 자리에 지역 사람 · 이벤트가 있으면 창이 열림
    await q.click('#region'); await q.waitForTimeout(200); await q.click('#region'); await q.waitForTimeout(200); ok(!(await q.evaluate(() => !!document.getElementById('rgdrop'))), `${lang} 이름표를 다시 누르면 닫힘`);
    // 지역 이벤트 창 · 이어지는 부탁 창 · 숨은 장소 팝업: 글자 넘침 · 번역 빠짐 (세계마다)
    const hang = () => q.evaluate(() => { const m = document.querySelector('#modal.on'); if (!m) return ['(창 없음)']; const out = [], w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/[가-힣]/.test(n.nodeValue)) out.push(n.nodeValue.trim().slice(0, 24)); return out; });
    const miss = [], ovf = [];
    for (let w = 0; w < 6; w++) { const i = w === 0 ? 1 : 0;
      await q.evaluate(([w, i]) => { const S = Game.S; S.reborn = 5; S.rank = RANKS.length - 1; Game.apply(); Game.mapGo(w, i); const r = Rx.st(); r.ch[w] = 0; r.ev = 0; Scene.rxEvDone(); Scene.rxForce('ev'); }, [w, i]); await closeAll(q);
      await q.evaluate(() => { const e = Scene.rxInfo().ev; if (e) Scene._tap(e.x, e.y - 8); }); await q.waitForTimeout(300); if (lang !== 'ko') miss.push(...(await hang()).map(x => 'ev' + w + ' ' + x)); ovf.push(...await overflow(q)); await closeAll(q);
      await q.evaluate(() => { const n = Scene._nav().NPCS.find(m => m.rn && m.rn.k === 0); Scene._t().hooks.poi('rnpc', { name: n.rn.name, line: n.rn.line, img: Scene._rn(n.rn.who, 0), k: 0, key: n.rn.key }); }); await q.waitForTimeout(300);
      if (lang !== 'ko') miss.push(...(await hang()).map(x => 'ch' + w + ' ' + x)); ovf.push(...await overflow(q)); if (dir && w === 2) await q.screenshot({ path: path.join(dir, `rx_ch_${lang}.png`) }); await closeAll(q); }
    await closeAll(q); await q.evaluate(() => { const S = Game.S; S.reborn = 2; S.rank = RANKS.findIndex(r => r.region === 5); S.mapAt = null; Game.apply(); }); await q.waitForTimeout(300);
    ok(ovf.length === 0, `${lang} 이벤트 · 이어지는 부탁 창 넘침 없음 ${ovf.slice(0, 3).join(' / ')}`);
    if (lang !== 'ko') ok(miss.length === 0, `${lang} 이벤트 · 이어지는 부탁 번역 빠짐 없음 ${miss.slice(0, 4).join(' / ')}`);
    if (lang === 'ko') {
      await q.click('#region'); await q.waitForTimeout(200); const mv = await q.evaluate(() => { const b = [...document.querySelectorAll('#rgdrop [data-mgo]')].find(x => !x.disabled && x.dataset.mgo === '2_3'); if (!b) return null; b.click(); return Game.mapPos(); });
      ok(mv && mv.w === 2 && mv.i === 3 && !(await q.evaluate(() => !!document.getElementById('rgdrop'))), '목록에서 이동 → 그 지역으로 · 목록 닫힘');
      await q.evaluate(() => document.body.classList.add('ui-off')); await q.evaluate(() => document.getElementById('region').click()); await q.waitForTimeout(200);
      ok(!(await q.evaluate(() => !!document.getElementById('rgdrop'))), '화면 숨김 중엔 안 열림'); await q.evaluate(() => document.body.classList.remove('ui-off'));
      await q.evaluate(() => document.body.classList.add('parading')); await q.evaluate(() => document.getElementById('region').click()); await q.waitForTimeout(200);
      ok(!(await q.evaluate(() => !!document.getElementById('rgdrop'))), '백귀야행 중엔 안 열림'); await q.evaluate(() => document.body.classList.remove('parading'));
      // 게시판 / 노인 판정 (대개편 지역마다 게시판 가운데를 누르면 게시판)
      let bok = 0, btot = 0; const miss = [];
      for (let w = 0; w < 6; w++) for (let i = 0; i < 9; i++) { if (!WORLDS_OK(w, i)) continue; const r = await q.evaluate(([w, i]) => { const S = Game.S; S.reborn = w; S.rank = RANKS.findIndex(r => r.region === i); S.mapAt = null; Scene.setReborn(w); Game.apply();
          const t = Scene._t(), bp = t.POIS.find(x => x.id === 'board'); if (!bp) return null; let got = null; const H = t.hooks, sv = H.poi; H.poi = id => { got = id; };
          const pts = [[bp.x + bp.w / 2, bp.y + 6], [bp.x + 4, bp.y + bp.h / 2], [bp.x + bp.w - 4, bp.y + bp.h / 2]]; let n = 0; for (const [x, y] of pts) { got = null; t.camX; Scene._tap(x, y); if (got === 'board') n++; } H.poi = sv; return { n, key: t.lay }; }, [w, i]);
        if (!r) continue; btot++; if (r.n === 3) bok++; else miss.push(r.key + ':' + r.n); }
      ok(bok === btot, `게시판 판정 (${bok}/${btot})${miss.length ? ' ' + miss.join(' ') : ''}`);
    }
    ok(e2.length === 0, `${lang} 콘솔 오류 0` + (e2.length ? ' ' + e2.slice(0, 3).join(' | ') : ''));
    await b2.close();
  }
  ok(errs.length === 0, '콘솔 오류 0' + (errs.length ? ' ' + errs.slice(0, 5).join(' | ') : ''));
  console.log(bad ? `FAIL ${bad}` : 'ALL OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
function WORLDS_OK(w, i) { return !(w === 0 && i === 0); }
