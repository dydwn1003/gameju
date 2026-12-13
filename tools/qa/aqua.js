// 집무실 수족관 자리: 9개 집무실 등급 × (벽 소품 없음 / 예전 수족관 자리에 벽 소품을 걸어 둔 저장)
// 수족관이 창·책장·병풍·명부·기둥·등, 걸어 둔 벽 소품과 겹치지 않는지 확인하고 캡처한다.
// 사용: node tools/qa/aqua.js <시험 html> <출력 폴더> [W=390] [H=780]
const { open, closeAll } = require('./lib');
const fs = require('fs');
const [FILE, OUT, W = '390', H = '780'] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { b, page: p, errs } = await open(FILE, { w: +W, h: +H, maps: 1 });
  await closeAll(p);
  let bad = 0;
  for (const deco of [0, 1, 2]) {
    for (let t = 0; t < 9; t++) {
      const r = await p.evaluate(([t, deco]) => {
        const S = Game.S; S.rank = t; const d = Decor.ensure();
        d.placed = [];
        if (deco) {   // 1.1.1 때 벽 끝 아래쪽(예전 수족관 자리 · 오른쪽 끝)에 족자를 걸어 둔 저장: 고정 물건과 안 겹치는 칸만
          Scene.enterOffice(t); const inf = Scene.officeInfo(), hit = (a, c) => a.x < c.x + c.w && c.x < a.x + a.w && a.y < c.y + c.h && c.y < a.y + a.h;
          const fixed = (inf.wallB || []).filter(q => q !== inf.tank), maxX = Math.floor(inf.W / DECOR_G) - 1;
          const sides = deco === 1 ? [[0, 1, 2, 3, 4]] : [[0, 1, 2, 3, 4], [maxX, maxX - 1, maxX - 2, maxX - 3, maxX - 4]];
          for (const xs of sides) { let done = false; for (const gx of xs) { for (let gy = Math.floor((inf.wallH - 22) / DECOR_G); gy >= 1 && !done; gy--) { const r = { x: gx * DECOR_G, y: gy * DECOR_G, w: DECOR_G, h: 20 }; if (r.x + r.w > inf.W || fixed.some(f => hit(r, f)) || d.placed.some(q => hit(r, { x: q.gx * DECOR_G, y: q.gy * DECOR_G, w: 10, h: 20 }))) continue; d.placed.push({ id: 'sansu', gx, gy }); done = true; } if (done) break; } }
        }
        Scene.enterOffice(t);
        const inf = Scene.officeInfo(), tk = inf.tank, hit = (a, c) => a.x < c.x + c.w && c.x < a.x + a.w && a.y < c.y + c.h && c.y < a.y + a.h;
        const deco2 = d.placed.filter(q => Decor.D(q.id) && Decor.D(q.id).wall).map(q => { const D = Decor.D(q.id); return { x: q.gx * DECOR_G, y: q.gy * DECOR_G, w: D.fw * DECOR_G, h: D.fh * DECOR_G }; });
        const over = deco2.filter(c => hit(tk, c)).length;
        return { t, tank: tk, W: inf.W, wallH: inf.wallH, decoN: deco2.length, over, inside: tk.x >= 0 && tk.x + tk.w <= inf.W };
      }, [t, deco]);
      await p.waitForTimeout(500);
      const ok = r.over === 0 && r.inside;
      if (!ok) bad++;
      console.log(`${ok ? 'OK ' : 'BAD'} 집무실 ${r.t} 소품${['없음', '왼쪽', '양쪽'][deco]} tank=(${r.tank.x},${r.tank.y},${r.tank.w}x${r.tank.h}) W=${r.W} 벽높이=${r.wallH} 벽소품 ${r.decoN}개 · 겹침 ${r.over}`);
      await p.screenshot({ path: `${OUT}/office_${r.t}_${['plain', 'left', 'both'][deco]}.png` });
    }
  }
  console.log('BAD', bad, 'ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
