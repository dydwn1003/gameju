const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 405, height: 720 } });
 await p.addInitScript(() => { window.__TEST = 1; try { localStorage.clear(); } catch (e) {} });
 await p.goto('file://' + path.resolve(process.argv[2]) + '#vet'); await p.waitForTimeout(2500);
 const r = await p.evaluate(([rb, ri]) => { Winter.active = () => false; BAL.mapsOn = 1; Game.S.reborn = rb; Scene.setReborn(rb); Scene.config({ parade: false }); Scene.setRegion(ri); const t = Scene._t();
  return { npcs: t.NPCS.map(n => [n.id, n.rn ? n.rn.name : '', Math.round(n.x), Math.round(n.y), n.cond ? 'cond' : '', n.perch ? 'perch' : '']), pois: t.POIS.map(p => [p.id, Math.round(p.x), Math.round(p.y), p.w, p.h]) }; }, [+process.argv[3], +process.argv[4]]);
 console.log(JSON.stringify(r)); await b.close(); })();
