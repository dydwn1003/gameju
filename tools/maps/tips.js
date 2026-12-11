// 지역 안내(맵 대개편 첫 만남 안내) 점검: node tools/maps/tips.js <hooks 붙은 시험 페이지 html> [스크린샷 폴더] [lang]
// 안내 6가지(지역 이벤트 · 특산물 · ! 사람 · 지역 도감 · 지나온 지역 이름표 · 숨은 장소)가 그 상황이 화면에 생길 때 한 번씩만 뜨는지,
// UI 숨김 · 다른 창 · 백귀야행 중엔 미뤄지는지, 다 본 뒤 같은 상황에서 다시 안 뜨는지, 안내 상자 글자 넘침 · 번역 빠짐 · 콘솔 오류
// window.__TEST=1 · 서버 연결 없음 (tools/qa/lib.js) · 스크린샷에는 시험 패널이 안 나옴
const { open, closeAll } = require('../qa/lib');
const fs = require('fs'), path = require('path');
const file = process.argv[2], dir = process.argv[3], lang = process.argv[4] || 'ko';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const snap = async (p, n) => { if (!dir) return; fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, n + '.png') }); };
const mt = p => p.evaluate(() => UI._mt());
const box = p => p.evaluate(() => { const b = document.querySelector('#tut .tut-box'); if (!b) return null; const t = b.querySelector('p').textContent, r = b.getBoundingClientRect();
  const over = [...b.querySelectorAll('p, button, .tut-n')].some(e => e.scrollWidth > e.clientWidth + 1) || r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1;
  return { t, ko: /[가-힣]/.test(t + b.querySelector('button').textContent + b.querySelector('.tut-n').textContent), over, btn: b.querySelector('button').textContent }; });
const panel = (p, r) => p.evaluate(r => { const b = document.querySelector(`#tp [data-r="${r}"]`); if (b && b.onclick) b.onclick(); else if (b) b.click(); }, r);
async function waitTip(p, ms) { await p.evaluate(() => UI._mtGap()); for (let t = 0; t < ms; t += 300) { const m = await mt(p); if (m.on) return m.on; await p.waitForTimeout(300); } return null; }
(async () => {
  const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, lang: lang === 'ko' ? '' : lang, keep: 1 });
  await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; BAL.mapTipsOn = 1; const S = Game.S; S.reborn = 1; S.rank = RANKS.length - 1; S.tut = 'done'; S.festSeen = 1; S.rdex = { s: {}, c: {} }; Game.apply(); Game.mapGo(1, 3); Game.save(); });
  await p.waitForTimeout(1500); await closeAll(p);
  await p.evaluate(() => UI._mtReset({ fast: 1, nocap: 1 }));   // 접속 뒤 기다림 · 개수 한도는 tips_sim.js 에서 따로 점검
  const got = {}, order = [];
  const accept = async (k, tag) => { got[k] = (got[k] || 0) + 1; order.push(k); const bx = await box(p);
    ok(bx && !bx.over, `${tag} 안내 상자 넘침 없음 (${k})`); if (lang !== 'ko') ok(bx && !bx.ko, `${tag} 번역 빠짐 없음 (${k}) ${bx ? bx.t.slice(0, 40) : ''}`);
    await snap(p, `tip_${k}_${lang}`); await p.evaluate(() => { const b = document.getElementById('mt-ok'); if (b) b.click(); }); await p.waitForTimeout(400);
    ok(!(await mt(p)).on, `${tag} 알겠어요 누르면 닫힘 (${k})`); };

  // 1) 미루기: UI 숨김 · 다른 창이 떠 있을 때는 안 뜸
  await p.evaluate(() => { document.body.classList.add('ui-off'); Scene.rxForce('ev'); });
  ok(!(await waitTip(p, 3500)), 'UI 숨김 중엔 안내가 안 뜸');
  await p.evaluate(() => { document.body.classList.remove('ui-off'); const r = regionNow(), m = r.L.npcs[0]; UI._poi('rnpc', { name: m[4], line: m[5], img: SP.npct(m[0], 0), k: 0, key: r.key }); });
  ok(!(await waitTip(p, 3000)), '다른 창이 떠 있으면 안내가 안 뜸 (창 닫힌 뒤 차례로)');
  await closeAll(p);
  // 2) 상황마다 한 번씩
  const want = ['ev', 'sp', 'npc', 'rdex', 'region', 'hide'];
  for (let round = 0; round < 10 && want.some(k => !got[k]); round++) {
    await closeAll(p);   // 그사이 뜬 보상 팝업 (안내는 그 뒤 차례)
    await p.evaluate(() => { if (!Scene.tipSpot('ev')) Scene.rxForce('ev'); });
    const s = await p.evaluate(() => UI._mt().seen);
    if (s.ev && s.sp && !s.npc) await p.evaluate(() => { const t = Scene._t(), n = t.NPCS.find(n => n.rn && [1, 2].includes(Life.nqMark(n.rn.key, n.rn.k) || Rx.chMark(n.rn.key, n.rn.k))); if (n) { t.reaper.x = n.x + 24; t.reaper.y = n.y + 4; t.reaper.manual = null; } });   // ! 사람이 화면에 오게
    if (s.ev && !s.sp) await p.evaluate(() => Scene.rxForce('sp'));
    await p.evaluate(s => { const i = Scene.rxInfo(), t = Scene._t(), o = !s.ev ? i.ev : !s.sp ? i.sp : null; if (o) { t.reaper.x = o.x + 20; t.reaper.y = o.y + 6; t.reaper.manual = null; } }, s);
    if (s.ev && s.sp && s.npc && s.rdex && s.region && !s.hide) { await panel(p, 'mp_rxh'); await p.waitForTimeout(1200); await p.evaluate(() => { const i = Scene.rxInfo(), t = Scene._t(); if (i.hide) { t.reaper.x = i.hide.x + 24; t.reaper.y = i.hide.y + 6; t.reaper.manual = null; } }); await p.waitForTimeout(800); }
    const k = await waitTip(p, 20000);
    if (!k) { console.log('  (이번엔 안내 없음)', JSON.stringify(s)); if (!s.npc) { await p.evaluate(() => { Game.mapGo(1, 4); }); await p.waitForTimeout(1500); } continue; }
    await accept(k, `[${round}]`);
  }
  want.forEach(k => ok(got[k] === 1, `${k} 안내 정확히 한 번 (${got[k] || 0})`));
  console.log('  순서', order.join(' → '));
  // 3) 다 본 뒤 같은 상황 → 다시 안 뜸
  await p.evaluate(() => { Scene.rxForce('ev'); Scene.rxForce('sp'); });
  ok(!(await waitTip(p, 18000)), '다 본 뒤엔 같은 상황에서도 다시 안 뜸');
  // 4) 새로 켜도 기록 유지
  const ls = await p.evaluate(() => { Game.save(); let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + localStorage.getItem(k).length; } return { n, seen: Object.keys(UI._mt().seen).length, stored: Object.keys(JSON.parse(localStorage.getItem('jeoseung_v1') || '{}').mtip || {}).length }; });
  await p.reload(); await p.waitForFunction(() => typeof Game !== 'undefined' && Game.S, null, { timeout: 30000 }); await p.waitForTimeout(1500); await closeAll(p);
  { const sn = (await mt(p)).seen; ok(Object.keys(sn).length === 6, '새로 켜도 본 기록 유지' + (Object.keys(sn).length === 6 ? '' : ' ' + JSON.stringify({ after: sn, before: ls }))); }
  // 5) 백귀야행 중엔 안 뜸
  await p.evaluate(() => UI._mtReset({ fast: 1, nocap: 1 })); await panel(p, 'mp_pa'); await p.waitForTimeout(1500);
  const par = await p.evaluate(() => document.body.classList.contains('parading'));
  if (par) { await p.evaluate(() => Scene.rxForce('ev')); ok(!(await waitTip(p, 4000)), '백귀야행 중엔 안내가 안 뜸'); }
  else console.log('  (백귀야행이 시작되지 않아 건너뜀)');
  ok(errs.length === 0, `콘솔 오류 0 (${errs.length}) ${errs.slice(0, 3).join(' | ')}`);
  console.log(bad ? `FAIL ${bad}` : 'ALL OK');
  await b.close();
})();
