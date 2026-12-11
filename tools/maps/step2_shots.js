// 맵 대개편 2단계 확인 그림: node tools/maps/step2_shots.js <새 시험 페이지> <예전 시험 페이지> <출력 폴더>
// souls_w0~5 (지역 혼 다듬기 전 · 후) · wraiths_before_after_w0~5 (원귀 전 · 후, 흔들림 4장면) · npcs_new (새 지역 사람 53명) · field_w* (부탁 표시가 뜬 실제 화면)
// 두 페이지 모두 hooks.js 를 붙인 시험 페이지여야 함 (Scene._wr · _wrP · _rn)
const { open, closeAll } = require('../qa/lib');
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [NEW, OLD, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const grab = async (file, fn, arg) => { const o = await open(file, { hash: '#vet', wait: 2500 }); await o.page.evaluate(() => { window.__TEST = 1; }); const r = await o.page.evaluate(fn, arg); await o.b.close(); return r; };
// 그림 → dataURL (원래 크기)
const souls = () => { const out = {}; const url = c => c.toDataURL(); WORLDS.forEach((W, w) => W.forEach((L, i) => { if (!L || !L.soul) return; const T = SP.SOUL_PAL.length - 1;
  out[L.key] = { w, name: L.sname, img: [0, Math.floor(T / 2), T].map(t => [0, 1, 2].map(f => url(Tiny.soulShape(L.soul, SP.SOUL_PAL[t], f)))) }; })); return out; };
const wraiths = (polish) => { const out = []; for (let v = 0; v < 49; v++) { if (!Scene._wrName[v]) break; out.push({ v, name: Scene._wrName[v], img: (polish ? [0, 1, 2, 3] : [0, 1]).map(f => (polish ? Scene._wrP(v, f) : Scene._wr(v, f)).toDataURL()) }); } return out; };
const npcs = () => { const out = []; WORLDS.forEach((W, w) => W.forEach(L => { if (!L) return; L.npcs.forEach((m, k) => { if (m[6]) out.push({ w, key: L.key, region: L.name, name: m[4], img: Scene._rn(m[0], 0).toDataURL() }); }); })); return out; };
(async () => {
  const sN = await grab(NEW, souls), sO = await grab(OLD, souls), wN = await grab(NEW, wraiths, true), wO = await grab(OLD, wraiths, false), nN = await grab(NEW, npcs);
  const b = await chromium.launch(), pg = await (await b.newContext({ deviceScaleFactor: 1 })).newPage(); await pg.setContent('<body style="margin:0;background:#120e1a"></body>');
  const draw = async (spec, name) => { const png = await pg.evaluate(async spec => {
      const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
      const c = document.createElement('canvas'); c.width = spec.W; c.height = spec.H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#120e1a'; x.fillRect(0, 0, c.width, c.height);
      x.font = 'bold 22px sans-serif'; x.fillStyle = '#ffe08a'; x.fillText(spec.title, 16, 32);
      for (const t of spec.text) { x.font = (t.b ? 'bold ' : '') + (t.s || 15) + 'px sans-serif'; x.fillStyle = t.c || '#e8e0f0'; x.fillText(t.t, t.x, t.y); }
      for (const m of spec.img) { const i = await load(m.u); x.drawImage(i, m.x, m.y, i.width * m.s, i.height * m.s); }
      return c.toDataURL(); }, spec); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(png.split(',')[1], 'base64')); };
  for (let w = 0; w < 6; w++) {
    const keys = Object.keys(sN).filter(k => sN[k].w === w), S = 4, cw = 54, img = [], text = [{ t: '다듬기 전', x: 190, y: 62, c: '#a89ab8', b: 1 }, { t: '다듬은 뒤 (빛 · 테두리 · 반짝이)', x: 700, y: 62, c: '#8ad0ff', b: 1 }];
    keys.forEach((k, r) => { const y = 80 + r * 150; text.push({ t: sN[k].name, x: 16, y: y + 70, b: 1 });
      sO[k] && sO[k].img.forEach((row, t) => row.forEach((u, f) => img.push({ u, x: 150 + (t * 3 + f) * cw, y: y + t * 0, s: S })));
      sN[k].img.forEach((row, t) => row.forEach((u, f) => img.push({ u, x: 660 + (t * 3 + f) * cw, y, s: S }))); });
    await draw({ W: 1180, H: 100 + keys.length * 150, title: `${w}환 지역 혼 (혼 등급 3가지 × 3장면)`, text, img }, `souls_w${w}`);
    const list = wN.filter(e => Math.min(5, Math.floor(e.v / 8)) === w), WS = 4, ww = 90, img2 = [], text2 = [{ t: '전 (2장면)', x: 200, y: 62, c: '#a89ab8', b: 1 }, { t: '후 (4장면 · 테두리 빛 · 그늘 · 눈빛 · 아랫자락 흔들림)', x: 420, y: 62, c: '#8ad0ff', b: 1 }];
    list.forEach((e, r) => { const y = 80 + r * 110; text2.push({ t: e.name, x: 16, y: y + 50, b: 1 }); const o = wO.find(q => q.v === e.v);
      o && o.img.forEach((u, f) => img2.push({ u, x: 170 + f * ww, y, s: WS })); e.img.forEach((u, f) => img2.push({ u, x: 420 + f * ww, y, s: WS })); });
    await draw({ W: 820, H: 100 + list.length * 110, title: `${w}환 원귀 다듬기 전 · 후`, text: text2, img: img2 }, `wraiths_before_after_w${w}`);
  }
  // 새 지역 사람 53명
  { const C = 6, cw = 190, ch = 150, img = [], text = []; nN.forEach((n, i) => { const x = 16 + (i % C) * cw, y = 60 + Math.floor(i / C) * ch; img.push({ u: n.img, x: x + 60, y, s: 4 }); text.push({ t: n.name, x, y: y + 118, s: 14, b: 1 }); text.push({ t: `${n.w}환 · ${n.region}`, x, y: y + 136, s: 12, c: '#a89ab8' }); });
    await draw({ W: 16 + C * cw, H: 80 + Math.ceil(nN.length / C) * ch, title: `새 지역 사람 ${nN.length}명 (지역마다 1명 · 부탁을 줌)`, text, img }, 'npcs_new'); }
  await b.close();
  // 실제 화면: 새 사람 머리 위 부탁 표시 (세계마다 한 곳)
  const o = await open(NEW, { hash: '#vet', wait: 3000, dpr: 2 }); const p = o.page; await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; }); await closeAll(p);
  for (const [w, i] of [[0, 1], [1, 2], [2, 4], [3, 6], [4, 3], [5, 7]]) {
    await p.evaluate(([w, i]) => { const S = Game.S; S.reborn = w; S.rank = RANKS.findIndex(r => r.region === i); S.mapAt = null; Scene.setReborn(w); Game.apply(); const t = Scene._nav(), n = t.NPCS.find(m => m.rn && m.rn.q); t.reaper.x = n.x - 30; t.reaper.y = n.y + 20; t.reaper.manual = null; }, [w, i]);
    await p.waitForTimeout(1500); await closeAll(p); await p.screenshot({ path: path.join(OUT, `field_w${w}.png`) });
  }
  console.log('errors', o.errs.length, o.errs.slice(0, 3)); await o.b.close();
})();
