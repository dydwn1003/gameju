// 저장 호환 · 오프라인 수입: node compat.js <1.1.1 시험 페이지> <새 시험 페이지>
// 1) 1.1.1 저장 → 새 코드(대개편 켬)로 열기  2) 새 코드(켬, 낮은 지역 방문 중) 저장 → 새 코드(끔)로 열기  3) 오프라인 수입이 켬/끔/방문 중 같은지
const { chromium } = require('playwright'); const path = require('path');
const K = 'jeoseung_v1';
async function page(b, file, pre, hash) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 780 } });
  await ctx.addInitScript(pre => { if (sessionStorage.getItem('c0')) return; sessionStorage.setItem('c0', 1); localStorage.clear(); for (const k in pre) localStorage.setItem(k, pre[k]); }, pre || {});
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(file) + (hash || '')); await p.waitForTimeout(3000); return { ctx, p, errs };
}
const ls = (p, k) => p.evaluate(k => localStorage.getItem(k), k);
const pick = s => { const o = JSON.parse(s); return { souls: Math.round(o.souls), jade: o.jade, tickets: o.tickets, rank: o.rank, reborn: o.reborn, pets: (o.pets || []).length, minions: JSON.stringify(o.minions || o.mins || '').length }; };
(async () => {
  const [OLD, NEW] = process.argv.slice(2); const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  // 1) 1.1.1 에서 놀던 저장
  const o = await page(b, OLD, { tmaps: '0' }, '#vet');
  await o.p.evaluate(() => { Game.S.souls += 12345; Game.save(); }); await o.p.waitForTimeout(8000); await o.p.evaluate(() => Game.save());
  const save0 = await ls(o.p, K); await o.ctx.close();
  const s0 = JSON.parse(save0); s0.last = Date.now() - 2 * 3600e3; const saveOff = JSON.stringify(s0);
  const res = {};
  for (const [name, maps] of [['켬', '1'], ['끔', '0']]) {
    const n = await page(b, NEW, { [K]: saveOff, tmaps: maps, reaper_lang: 'ko' });
    const st = await n.p.evaluate(() => ({ off: Game.S.offPend ? Math.round(Game.S.offPend.amt || 0) : null, offRaw: JSON.stringify(Game.S.offPend || null).slice(0, 120), region: (document.getElementById('region') || {}).textContent, maps: BAL.mapsOn }));
    const s1 = pick(await ls(n.p, K)); const p0 = pick(saveOff);
    ok(s1.jade === p0.jade && s1.tickets === p0.tickets && s1.rank === p0.rank && s1.reborn === p0.reborn && s1.pets === p0.pets, `1.1.1 저장 → 새 코드(${name}): 옥·소환권·계급·환·영물 그대로 ${JSON.stringify(p0)} → ${JSON.stringify(s1)}`);
    ok(s1.souls >= p0.souls, `  혼 줄지 않음 (${p0.souls} → ${s1.souls})`);
    ok(n.errs.length === 0, `  콘솔 오류 0 ${n.errs.join('|')}`); res[name] = st; console.log('     오프라인', st.offRaw, '지역', st.region);
    await n.ctx.close();
  }
  ok(Math.abs((res['켬'].off || 0) - (res['끔'].off || 0)) <= Math.max(1, (res['끔'].off || 0) * 0.02), '오프라인 수입: 대개편 켬/끔 같음');
  // 2) 새 코드(켬)에서 낮은 지역 방문 중 저장 → 오프라인 → 끔으로 열기
  const n2 = await page(b, NEW, { tmaps: '1' }, '#vet');
  const go = await n2.p.evaluate(() => { try { Game.mapGo(0, 2); } catch (e) { return 'err ' + e.message; } Game.save(); return JSON.stringify(Game.S.mapAt); });
  await n2.p.waitForTimeout(1500); await n2.p.evaluate(() => Game.save());
  const sv = JSON.parse(await ls(n2.p, K)); await n2.ctx.close(); ok(!!sv.mapAt, `켬: 낮은 지역 방문 저장 ${go}`);
  sv.last = Date.now() - 2 * 3600e3; const svs = JSON.stringify(sv); const off = {};
  for (const [name, maps] of [['켬', '1'], ['끔', '0']]) {
    const n = await page(b, NEW, { [K]: svs, tmaps: maps, reaper_lang: 'ko' });
    const st = await n.p.evaluate(() => ({ offRaw: JSON.stringify(Game.S.offPend || null).slice(0, 120), region: (document.getElementById('region') || {}).textContent, cap: typeof Game.mapCap === 'function' ? Game.mapCap() : null }));
    off[name] = st.offRaw; console.log(`     방문 중 저장 → ${name}: 오프라인 ${st.offRaw} 지역 ${st.region} 상한 ${st.cap}`);
    ok(n.errs.length === 0, `  방문 중 저장 → ${name} 열기 콘솔 오류 0 ${n.errs.join('|')}`);
    if (name === '끔') ok(st.cap === 1 || st.cap == null, '  끔이면 수입 상한 없음');
    await n.ctx.close();
  }
  { const a = JSON.parse(off['켬']) || {}, c = JSON.parse(off['끔']) || {}, ra = a.amt / (a.secs || 1), rc = c.amt / (c.secs || 1);   // 자리 비운 초가 열 때마다 조금씩 달라서 초당 수입으로 비교
    ok(Math.abs(ra - rc) <= rc * 1e-3, '방문 중 꺼도 오프라인 수입은 내 자리 기준 (켬/끔 같음)'); }
  await b.close(); console.log(bad ? `FAIL ${bad}` : 'ALL OK');
})();
