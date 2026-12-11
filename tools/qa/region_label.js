// 지역 이름표(#region)가 4개 언어 · 0~5환 · 지역 9곳에서 잘리거나 옆 HUD 와 겹치지 않는지
// 사용: node tools/qa/region_label.js <시험 html> [maps]
const { open, closeAll } = require('./lib');
const [FILE, MAPS = '1'] = process.argv.slice(2);
(async () => {
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const { b, page: p, errs } = await open(FILE, { hash: '#maps', maps: +MAPS, lang, w: 360 });
    await closeAll(p);
    const bad = [];
    for (let rb = 0; rb <= 5; rb++) for (let rk = 0; rk <= 8; rk++) {
      const r = await p.evaluate(([rb, rk]) => { const S = Game.S; S.reborn = rb; S.rank = rk; Game.apply(); UI.hud && UI.hud(); return null; }, [rb, rk]);
      await p.waitForTimeout(1000);   // 영어 글자 맞춤이 몇 번에 걸쳐 끝나므로 잠깐 기다림
      const m = await p.evaluate(() => { const e = document.getElementById('region'); if (!e) return null; const r = e.getBoundingClientRect(); const out = e.scrollWidth > e.clientWidth + 1; const others = ['#me-card', '#btn-boost', '#side', '#rk-chip'].map(s => document.querySelector(s)).filter(Boolean).filter(o => { const q = o.getBoundingClientRect(); return q.width && !(q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom); }).map(o => o.id); return { t: e.textContent.trim(), out, w: Math.round(r.width), right: Math.round(r.right), over: others }; });
      if (m && (m.out || m.over.length || m.right > 360)) bad.push(`${rb}환/${rk + 1} "${m.t}" w${m.w} r${m.right} ${m.out ? '잘림' : ''} ${m.over.join(',')}`);
    }
    console.log(lang, bad.length ? bad.join('\n   ') : '모두 정상', errs.length ? errs.slice(0, 3) : '');
    await b.close();
  }
})();
