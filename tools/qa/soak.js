// 오래 켜 두기(메모리 · DOM 늘어남) + 낚시 · 전설 출몰: node soak.js <시험 페이지> [분=10] [maps=1]
// 10분 동안 지역 · 세계를 바꾸고 백귀야행 · 지역 이벤트 · 특산물 · 원귀 · 지나온 지역 목록을 계속 돌리며, 처음과 끝의 JS 메모리(GC 뒤) · DOM 수 · 캔버스 수를 비교.
const { open, closeAll } = require('./lib');
(async () => {
  const [FILE, MIN = '10', MAPS = '1'] = process.argv.slice(2); const min = +MIN;
  const { b, page: p, errs, net } = await open(FILE, { hash: '#vet', maps: +MAPS }); await closeAll(p);
  const cdp = await p.context().newCDPSession(p); await cdp.send('HeapProfiler.enable');
  const meas = async () => { await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(300); const m = (await cdp.send('Performance.getMetrics')).metrics; await cdp.send('Performance.enable'); const g = k => (m.find(x => x.name === k) || {}).value || 0;
    const d = await p.evaluate(() => ({ dom: document.getElementsByTagName('*').length, cv: document.getElementsByTagName('canvas').length }));
    return { heapMB: +(g('JSHeapUsedSize') / 1048576).toFixed(1), nodes: g('Nodes'), listeners: g('JSEventListeners'), ...d }; };
  await cdp.send('Performance.enable');
  const tp = r => p.evaluate(r => { const e = document.querySelector(`#tp [data-r="${r}"]`); if (e) e.onclick(); }, r);
  // 낚시 · 전설 출몰 (대개편 켬/끔 모두)
  await tp('mp_ev'); await p.waitForTimeout(800); await closeAll(p); await tp('mp_fish'); await p.waitForTimeout(1500);
  const fish = await p.evaluate(() => { const m = document.querySelector('#modal.on'); return m ? m.textContent.replace(/\s+/g, ' ').slice(0, 80) : 'none'; }); console.log('낚시 창', fish); await closeAll(p);
  // 한 바퀴 돌려 캐시가 찬 뒤를 기준으로
  const cycle = async k => {
    await p.evaluate(k => { const rb = k % 6, rk = (k * 5) % 9; Game.S.reborn = rb; Game.S.rank = rk; Game.S.mapAt = null; Game.apply(); }, k); await p.waitForTimeout(1200); await closeAll(p, 4);
    if (MAPS === '1') { await tp('mp_rxe'); await tp('mp_rxs'); await p.evaluate(() => { const r = document.getElementById('region'); r && r.click(); }); await p.waitForTimeout(500); await p.evaluate(() => document.body.click()); }
    await tp('mp_wr'); if (k % 4 === 0) { await tp('mp_pa'); await p.waitForTimeout(6000); } await p.waitForTimeout(1500); await closeAll(p, 4);
  };
  for (let k = 0; k < 12; k++) await cycle(k);
  const m0 = await meas(); console.log('시작', JSON.stringify(m0));
  const t0 = Date.now(); let k = 12; while (Date.now() - t0 < min * 60e3) await cycle(k++);
  const m1 = await meas(); console.log('끝  ', JSON.stringify(m1), '바퀴', k - 12);
  const grow = m1.heapMB - m0.heapMB;
  console.log((grow < 8 && m1.dom - m0.dom < 300 && m1.cv - m0.cv < 5 ? 'ok   ' : 'WARN ') + `메모리 +${grow.toFixed(1)}MB · DOM +${m1.dom - m0.dom} · 캔버스 +${m1.cv - m0.cv}`);
  console.log(errs.length ? 'FAIL 콘솔 오류 ' + errs.slice(0, 5).join(' | ') : 'ok   콘솔 오류 0', '· 외부 요청', net.length);
  await b.close();
})();
