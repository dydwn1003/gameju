    // ---- 확인용 (tools/maps/mk.py 가 시험 페이지에만 붙임) ----
    _wr: (v, f) => wr2Img(v, f), _wrName: WR2_NAME, _gama: (gold) => gamaImg(0, gold, lay), _rn: (who, f) => rnImg(who, f),
    _tap(x, y) { const r = cv.getBoundingClientRect(); tap({ clientX: r.left + (x - camX) * S, clientY: r.top + (y - camY) * S, pointerId: 1 }); },
    _wrP: (v, f) => typeof wrPolish === 'function' ? (f >= 2 ? wrWave(wrPolish(wr2Img(v, f % 2), WR2[v].pal), f === 2 ? 1 : -1) : wrPolish(wr2Img(v, f), WR2[v].pal)) : wr2Img(v, f % 2),   // 원귀 다듬기 전후 비교 (2단계)
    _t: () => ({ POIS, NPCS, camX, camY, lay: lay && lay.key, reaper, tileAt, hooks, objs, groundC, lanterns, tiles }),
    // 맵 전체를 한 장으로 (실제 그리기 함수를 맵 크기로 한 번 돌림)
    shotMap(sec) {
      const c = document.createElement('canvas'); c.width = MW; c.height = MH;
      const sv = [g, W, H, camX, camY, follow, shake]; g = c.getContext('2d'); g.imageSmoothingEnabled = false; W = MW; H = MH; camX = 0; camY = 0; follow = false; shake = 0;
      try { for (let i = 0; i < (sec || 0) * 30; i++) { update(1 / 30); camX = 0; camY = 0; } render(); } finally { [g, W, H, camX, camY, follow, shake] = sv; }
      return c;
    },
    _souls: () => souls, _cam: () => ({ camX, camY, W, H, MW, MH }), _cfg: () => cfg,   // 혼 수확 측정 (tools/qa/soul_rate.js)
    _step(n, dt) { for (let i = 0; i < n; i++) update(dt || 1 / 30); },   // 시간을 빨리 돌림 (길 찾기 점검 nav2.js)
