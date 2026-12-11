// 맵 대개편 4차 그림: node tools/maps/step4_shots.js <hooks 붙은 시험 페이지 html> <폴더> [lang]
// 고친 대사 예시(지역 사람 창 · 이어지는 부탁 말 · 말투) + 커진 지역 이벤트 그림 (시험 패널 없음 · window.__TEST=1)
const { open, closeAll } = require('../qa/lib');
const fs = require('fs'), path = require('path');
const file = process.argv[2], dir = process.argv[3], lang = process.argv[4] || 'ko'; fs.mkdirSync(dir, { recursive: true });
const where = (p, key) => p.evaluate(key => { for (let w = 0; w < WORLDS.length; w++) for (let i = 0; i < WORLDS[w].length; i++) if (WORLDS[w][i] && WORLDS[w][i].key === key) return [w, i]; return null; }, key);
const go = (p, w, i) => p.evaluate(([w, i]) => { const S = Game.S; S.reborn = 5; S.rank = RANKS.length - 1; Game.apply(); if (!Game.mapGo(w, i)) { S.mapAt = null; Game.apply(); Game.mapGo(w, i); } }, [w, i]);
async function npc(p, key, k, name) {
  const at = await where(p, key); if (!at) return console.log('no region', key);
  await go(p, ...at); await closeAll(p); await p.waitForTimeout(300);
  await p.evaluate(k => { const r = regionNow(), m = r.L.npcs[k]; UI._poi('rnpc', { name: m[4], line: m[5], img: SP.npct(m[0], 0), k, key: r.key }); }, k);
  await p.waitForTimeout(500); const m = await p.$('#modal .box') || await p.$('#modal');
  await m.screenshot({ path: path.join(dir, `dlg_${name}_${lang}.png`) }); await closeAll(p);
}
(async () => {
  const { b, page: p, errs } = await open(file, { hash: '#vet', wait: 3000, dpr: 2, lang: lang === 'ko' ? '' : lang });
  await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; BAL.mapsOn = 1; BAL.revDay = 99; Scene.setXmas(false); const S = Game.S; S.tut = 'done'; S.mtip = { ev: 1, sp: 1, npc: 1, rdex: 1, region: 1, hide: 1 }; Game.save(); }); await closeAll(p);
  // 망자의 나루: 망자 셋이 서로 다른 말
  for (const k of [0, 1, 2]) await npc(p, 'river', k, `river${k}`);
  await npc(p, 'hell', 0, 'hell_hao');                    // 하오체 (옥졸 대장)
  // 이어지는 부탁: 세계 0 · 3 첫 단계 (주는 사람 말투 그대로)
  for (const w of [0, 3]) { const key = await p.evaluate(w => { Rx.st().ch[w] = 0; return WORLDS[w].find(Boolean).key; }, w); await npc(p, key, 0, `chain_w${w}`); }
  // 마지막 단계 말
  { const key = await p.evaluate(() => { const regs = WORLDS[1].map((L, i) => (L ? i : -1)).filter(i => i >= 0); Rx.st().ch[1] = regs.length - 1; return WORLDS[1][regs[regs.length - 1]].key; }); await npc(p, key, 0, 'chain_last'); }
  // 커진 지역 이벤트 (사람 옆에 두고)
  if (lang === 'ko') {
    await p.addStyleTag({ content: '#hud,#side,#menu,#labels,#story-bar,#toasts,#btn-tgift,#btn-month{visibility:hidden!important}' });
    for (const [w, i] of [[0, 2], [3, 4], [5, 3]]) { await go(p, w, i); await closeAll(p); await p.waitForTimeout(400);
      const e = await p.evaluate(() => { Scene.rxEvDone(); Scene.rxForce('ev'); return Scene.rxInfo().ev; }); if (!e) { console.log('no event', w); continue; }
      await p.evaluate(([x, y]) => { const t = Scene._t(); t.reaper.x = x + 40; t.reaper.y = y + 6; t.reaper.manual = null; }, [e.x, e.y]); await p.waitForTimeout(1600);
      const r = await p.evaluate(([x, y]) => { const c = Scene.rxInfo().cam, R = document.getElementById('cv').getBoundingClientRect(); return { sx: R.left + (x - c.x) * c.s, sy: R.top + (y - c.y) * c.s }; }, [e.x, e.y]);
      const vw = p.viewportSize(), W = 320, H = 240; await p.screenshot({ path: path.join(dir, `ev_big_${w}.png`), clip: { x: Math.max(0, Math.min(vw.width - W, r.sx - W / 2 + 20)), y: Math.max(0, Math.min(vw.height - H, r.sy - H * 0.65)), width: W, height: H } });
      await p.evaluate(() => Scene.rxEvDone()); }
  }
  console.log(errs.length ? 'ERRORS ' + errs.length + '\n' + errs.join('\n') : 'ERRORS 0'); await b.close();
})();
