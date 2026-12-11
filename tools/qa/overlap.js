// 모든 세계(0~5환) · 지역 9곳에서 서로 너무 가까운 사람(NPC)끼리 · 사람과 시설 겹침을 찾는다 (잘못 눌림 원인)
// 사용: node tools/qa/overlap.js <hooks 붙은 game.html (tools/maps/mk.py)>
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 405, height: 720 } });
 await p.addInitScript(() => { window.__TEST = 1; try { localStorage.clear(); } catch (e) {} });
 await p.goto('file://' + path.resolve(process.argv[2]) + '#vet'); await p.waitForTimeout(2500);
 for (let rb = 0; rb <= 5; rb++) for (let ri = 0; ri < 9; ri++) {
  const r = await p.evaluate(([rb, ri]) => { Winter.active = () => false; BAL.mapsOn = 1; Game.S.reborn = rb; Scene.setReborn(rb); Scene.config({ parade: false }); Scene.setRegion(ri); const t = Scene._t();
   const N = t.NPCS.filter(n => !n.cond && !n.perch), out = [];
   for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const d = Math.hypot(N[i].x - N[j].x, N[i].y - N[j].y); if (d < 16) out.push(`${N[i].rn ? N[i].rn.name : N[i].id}~${N[j].rn ? N[j].rn.name : N[j].id} ${d.toFixed(0)}px`); }
   return out; }, [rb, ri]);
  if (r.length) console.log(rb + '환 지역' + (ri + 1), r.join(', '));
 }
 await b.close(); })();
