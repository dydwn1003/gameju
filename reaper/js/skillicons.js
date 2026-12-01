// ===== 원귀 탑 스킬 아이콘 (캔버스로 그림 · 빛 · 그라데이션) =====
// 누르는 스킬: 둥근 네모 보석 테두리 · 늘 켜지는 스킬(강화): 동그란 메달
const SkillIcon = (() => {
  // 옛 아이폰(iOS 15 이하)은 roundRect가 없어서 직접 그림
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
  const S = 72, cache = {};
  const TH = {   // [바탕 위, 바탕 아래, 빛, 테두리]
    sweep: ['#5a3ad0', '#1a0e48', '#b8a8ff', '#d8ccff'], shield: ['#1a8ac8', '#062a48', '#8ae8ff', '#c8f4ff'],
    freeze: ['#3a6ad8', '#0a1848', '#a8d0ff', '#e0f0ff'], rapid: ['#e0a018', '#4a2a04', '#fff070', '#fff2b0'],
    spirit: ['#e8502a', '#4a0a06', '#ffb04a', '#ffd8a0'], chain: ['#6a6a88', '#16141e', '#d0d0e8', '#e8e8f8'],
    eye: ['#c89018', '#3a1a04', '#ffe080', '#fff0c0'], bomb: ['#d02a3a', '#3a0408', '#ff8a4a', '#ffc0a0'],
    p_tap: ['#3aa06a', '#062a18', '#a8ffc8', '#c8ffe0'], p_auto: ['#2a7ad0', '#06183a', '#8ac8ff', '#c8e4ff'],
    p_boss: ['#c89018', '#3a2004', '#ffe070', '#fff0b0'], p_time: ['#8a5ad0', '#1e0e3a', '#d8b8ff', '#ecdcff'],
    p_tough: ['#8a6a4a', '#2a1a0e', '#e8c8a0', '#f4e0c8'], p_imp: ['#5a4a8a', '#140e2a', '#d8d0ff', '#ece8ff'],
    p_weak: ['#d0a020', '#3a2a04', '#fff0a0', '#fff8d0'], p_cd: ['#2aa0a0', '#062a2a', '#a0ffff', '#d0ffff'],
  };
  function frame(x, id) {
    const [a, b, gl, bd] = TH[id], round = !id.startsWith('p_');
    const gr = x.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, a); gr.addColorStop(1, b);
    x.save(); x.beginPath(); if (round) x.roundRect(3, 3, S - 6, S - 6, 16); else x.arc(S / 2, S / 2, S / 2 - 3, 0, Math.PI * 2); x.fillStyle = gr; x.fill(); x.clip();
    const rg = x.createRadialGradient(S / 2, S * 0.42, 2, S / 2, S * 0.42, S * 0.5); rg.addColorStop(0, gl + 'aa'); rg.addColorStop(1, gl + '00'); x.fillStyle = rg; x.fillRect(0, 0, S, S);
    // 반짝이 별가루
    for (let i = 0; i < 9; i++) { const px = (i * 37 + id.length * 11) % (S - 12) + 6, py = (i * 23 + id.length * 7) % (S - 12) + 6; x.fillStyle = '#ffffff' + (i % 2 ? '66' : '33'); x.fillRect(px, py, 2, 2); }
    // 위쪽 유리 광택
    x.fillStyle = 'rgba(255,255,255,0.13)'; x.beginPath(); x.ellipse(S / 2, 6, S * 0.48, S * 0.22, 0, 0, Math.PI * 2); x.fill();
    x.restore();
    x.lineWidth = 3; x.strokeStyle = bd; x.beginPath(); if (round) x.roundRect(3, 3, S - 6, S - 6, 16); else x.arc(S / 2, S / 2, S / 2 - 3, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 1.5; x.strokeStyle = 'rgba(0,0,0,0.55)'; x.beginPath(); if (round) x.roundRect(6, 6, S - 12, S - 12, 13); else x.arc(S / 2, S / 2, S / 2 - 6, 0, Math.PI * 2); x.stroke();
    return gl;
  }
  // 빛나는 붓 (그림자 빛 + 흰 속)
  const lit = (x, col, blur) => { x.shadowColor = col; x.shadowBlur = blur || 10; };
  const off = x => { x.shadowBlur = 0; };
  const D = {
    sweep(x, gl) {   // 초승달 낫날 + 휘두른 자국
      lit(x, gl, 14); x.strokeStyle = gl; x.lineWidth = 3; x.lineCap = 'round';
      for (let k = 0; k < 3; k++) { x.globalAlpha = 0.35 + k * 0.2; x.beginPath(); x.arc(36, 38, 22 - k * 5, Math.PI * 0.95, Math.PI * 1.85); x.stroke(); }
      x.globalAlpha = 1; x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(16, 22); x.quadraticCurveTo(44, 6, 58, 30); x.quadraticCurveTo(42, 18, 22, 28); x.closePath(); x.fill();
      off(x); x.strokeStyle = '#6a4a2a'; x.lineWidth = 4; x.beginPath(); x.moveTo(20, 26); x.lineTo(46, 60); x.stroke(); x.strokeStyle = '#c89a5a'; x.lineWidth = 2; x.beginPath(); x.moveTo(20, 26); x.lineTo(46, 60); x.stroke();
    },
    shield(x, gl) {   // 육각 결계 + 부적 글자
      lit(x, gl, 16); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.fillStyle = 'rgba(160,240,255,0.35)';
      x.beginPath(); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + k * Math.PI / 3; x.lineTo(36 + Math.cos(a) * 24, 37 + Math.sin(a) * 24); } x.closePath(); x.fill(); x.stroke();
      x.lineWidth = 1.5; x.beginPath(); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + k * Math.PI / 3; x.lineTo(36 + Math.cos(a) * 15, 37 + Math.sin(a) * 15); } x.closePath(); x.stroke();
      x.fillStyle = '#ffffff'; x.fillRect(34, 26, 4, 22); x.fillRect(27, 32, 18, 3); x.fillRect(29, 41, 14, 3); off(x);
    },
    freeze(x, gl) {   // 시계판 + 모래시계
      lit(x, gl, 12); x.strokeStyle = '#e8f4ff'; x.lineWidth = 2;
      x.beginPath(); x.arc(36, 37, 25, 0, Math.PI * 2); x.stroke();
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; x.beginPath(); x.moveTo(36 + Math.cos(a) * 21, 37 + Math.sin(a) * 21); x.lineTo(36 + Math.cos(a) * 25, 37 + Math.sin(a) * 25); x.stroke(); }
      x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(26, 22); x.lineTo(46, 22); x.lineTo(37, 37); x.lineTo(46, 52); x.lineTo(26, 52); x.lineTo(35, 37); x.closePath(); x.fill();
      off(x); x.fillStyle = '#ffd34a'; x.beginPath(); x.moveTo(29, 25); x.lineTo(43, 25); x.lineTo(36, 34); x.closePath(); x.fill(); x.beginPath(); x.moveTo(30, 50); x.lineTo(42, 50); x.lineTo(36, 44); x.closePath(); x.fill();
      x.fillStyle = '#a8e0ff'; [[14, 16], [56, 18], [58, 54], [13, 54]].forEach(([a, b]) => { x.fillRect(a - 1, b - 4, 2, 8); x.fillRect(a - 4, b - 1, 8, 2); });
    },
    rapid(x, gl) {   // 엇갈린 번개 베기 두 줄
      lit(x, gl, 14); x.fillStyle = '#ffffff';
      const bolt = (sx, sy, ex, ey, s) => { x.beginPath(); x.moveTo(sx, sy); x.lineTo((sx + ex) / 2 + s, (sy + ey) / 2 - 3); x.lineTo((sx + ex) / 2 - s * 0.3, (sy + ey) / 2 + 1); x.lineTo(ex, ey); x.lineTo((sx + ex) / 2 - s, (sy + ey) / 2 + 4); x.lineTo((sx + ex) / 2 + s * 0.3, (sy + ey) / 2); x.closePath(); x.fill(); };
      bolt(14, 14, 58, 58, 5); x.fillStyle = '#fff070'; bolt(58, 14, 14, 58, -5); off(x);
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(36, 36, 4, 0, Math.PI * 2); x.fill();
    },
    spirit(x, gl) {   // 혼불 세 개
      const fl = (cx, cy, s, c1, c2) => { lit(x, c1, 14); const gr = x.createLinearGradient(cx, cy - s * 1.6, cx, cy + s); gr.addColorStop(0, c2); gr.addColorStop(1, c1); x.fillStyle = gr; x.beginPath(); x.moveTo(cx, cy - s * 1.7); x.bezierCurveTo(cx + s * 1.1, cy - s * 0.6, cx + s, cy + s, cx, cy + s); x.bezierCurveTo(cx - s, cy + s, cx - s * 1.1, cy - s * 0.4, cx, cy - s * 1.7); x.fill(); off(x); x.fillStyle = '#fff8e0'; x.beginPath(); x.arc(cx, cy + s * 0.2, s * 0.35, 0, Math.PI * 2); x.fill(); };
      fl(20, 44, 9, '#ff5a2a', '#ffd04a'); fl(52, 44, 9, '#ff5a2a', '#ffd04a'); fl(36, 36, 14, '#ff3a1a', '#fff070');
    },
    chain(x, gl) {   // 대각선 사슬 + 자물쇠
      lit(x, gl, 8); x.lineWidth = 5; x.strokeStyle = '#e8e8f8';
      for (let k = 0; k < 4; k++) { const cx = 16 + k * 13, cy = 16 + k * 13; x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4 + (k % 2) * Math.PI / 2); x.beginPath(); x.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2); x.stroke(); x.restore(); }
      off(x); x.fillStyle = '#ffd34a'; x.fillRect(44, 44, 16, 13); x.strokeStyle = '#ffd34a'; x.lineWidth = 3; x.beginPath(); x.arc(52, 44, 5, Math.PI, 0); x.stroke(); x.fillStyle = '#3a2a04'; x.fillRect(51, 48, 2, 5);
    },
    eye(x, gl) {   // 빛나는 눈 + 퍼지는 빛살
      lit(x, gl, 16); x.strokeStyle = gl; x.lineWidth = 2;
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; x.beginPath(); x.moveTo(36 + Math.cos(a) * 20, 37 + Math.sin(a) * 20); x.lineTo(36 + Math.cos(a) * 29, 37 + Math.sin(a) * 29); x.stroke(); }
      x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(12, 37); x.quadraticCurveTo(36, 14, 60, 37); x.quadraticCurveTo(36, 60, 12, 37); x.fill(); off(x);
      const rg = x.createRadialGradient(36, 37, 1, 36, 37, 11); rg.addColorStop(0, '#fff070'); rg.addColorStop(0.5, '#ff9a1a'); rg.addColorStop(1, '#a03a0a'); x.fillStyle = rg; x.beginPath(); x.arc(36, 37, 11, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#1a0a04'; x.beginPath(); x.ellipse(36, 37, 2.5, 8, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(39, 31, 3, 3);
    },
    bomb(x, gl) {   // 혼 폭탄 + 불꽃 심지
      lit(x, '#ff6a3a', 16); const rg = x.createRadialGradient(31, 38, 2, 34, 42, 20); rg.addColorStop(0, '#8a6aa8'); rg.addColorStop(1, '#1a0e24'); x.fillStyle = rg; x.beginPath(); x.arc(34, 42, 19, 0, Math.PI * 2); x.fill(); off(x);
      x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.arc(27, 35, 5, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#6a6a78'; x.fillRect(40, 20, 9, 7); x.strokeStyle = '#c89a5a'; x.lineWidth = 2; x.beginPath(); x.moveTo(45, 20); x.quadraticCurveTo(50, 10, 56, 13); x.stroke();
      lit(x, '#fff070', 14); x.fillStyle = '#fff070'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.beginPath(); x.moveTo(57, 12); x.lineTo(57 + Math.cos(a) * 8, 12 + Math.sin(a) * 8); x.lineTo(57 + Math.cos(a + 0.4) * 3, 12 + Math.sin(a + 0.4) * 3); x.fill(); } off(x);
      x.fillStyle = '#ff5a7a'; x.font = 'bold 14px sans-serif'; x.textAlign = 'center'; x.fillText('魂', 34, 47);
    },
    p_tap(x, gl) { lit(x, gl, 10); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(50, 14); x.lineTo(56, 18); x.lineTo(26, 50); x.lineTo(20, 46); x.closePath(); x.fill(); off(x); x.fillStyle = '#c89a5a'; x.fillRect(14, 48, 12, 5); x.save(); x.translate(20, 50); x.rotate(-Math.PI / 4); x.fillStyle = '#ffd34a'; x.fillRect(-9, -2, 18, 4); x.restore(); },
    p_auto(x, gl) { lit(x, gl, 16); const rg = x.createRadialGradient(33, 33, 2, 36, 36, 18); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.5, '#8ac8ff'); rg.addColorStop(1, '#2a5ad0'); x.fillStyle = rg; x.beginPath(); x.arc(36, 36, 17, 0, Math.PI * 2); x.fill(); off(x); x.strokeStyle = '#c8e4ff'; x.lineWidth = 2; x.beginPath(); x.ellipse(36, 36, 25, 9, -0.5, 0, Math.PI * 2); x.stroke(); },
    p_boss(x, gl) { lit(x, gl, 12); x.fillStyle = '#ffd34a'; x.beginPath(); x.moveTo(14, 48); x.lineTo(16, 22); x.lineTo(27, 34); x.lineTo(36, 16); x.lineTo(45, 34); x.lineTo(56, 22); x.lineTo(58, 48); x.closePath(); x.fill(); off(x); x.fillStyle = '#c87a10'; x.fillRect(14, 46, 44, 6); [[22, 40, '#ff3a5a'], [36, 38, '#3ad0ff'], [50, 40, '#3aff8a']].forEach(([a, b, c]) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, 3.5, 0, Math.PI * 2); x.fill(); }); },
    p_time(x, gl) { lit(x, gl, 12); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.arc(36, 38, 20, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(36, 38); x.lineTo(36, 24); x.moveTo(36, 38); x.lineTo(46, 42); x.stroke(); off(x); x.fillStyle = '#3aff8a'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.fillText('+', 56, 22); },
    p_tough(x, gl) { lit(x, gl, 8); x.fillStyle = '#e8c8a0'; x.beginPath(); x.moveTo(36, 12); x.lineTo(58, 20); x.lineTo(54, 46); x.lineTo(36, 60); x.lineTo(18, 46); x.lineTo(14, 20); x.closePath(); x.fill(); off(x); x.strokeStyle = '#6a4a2a'; x.lineWidth = 2; for (let r = 0; r < 4; r++) { x.beginPath(); x.moveTo(17, 24 + r * 9); x.lineTo(55, 24 + r * 9); x.stroke(); for (let c = 0; c < 3; c++) { const xx = 24 + c * 12 + (r % 2) * 6; x.beginPath(); x.moveTo(xx, 24 + r * 9); x.lineTo(xx, 33 + r * 9); x.stroke(); } } },
    p_imp(x, gl) { lit(x, gl, 14); x.fillStyle = '#f2f4f8'; x.beginPath(); x.arc(36, 32, 15, Math.PI, 0); x.lineTo(51, 52); x.lineTo(46, 47); x.lineTo(41, 52); x.lineTo(36, 47); x.lineTo(31, 52); x.lineTo(26, 47); x.lineTo(21, 52); x.closePath(); x.fill(); off(x); x.fillStyle = '#1a1424'; x.fillRect(29, 28, 4, 6); x.fillRect(39, 28, 4, 6); lit(x, '#ff5a7a', 10); x.fillStyle = '#ff5a7a'; x.beginPath(); x.arc(56, 18, 6, 0, Math.PI * 2); x.fill(); off(x); },
    p_weak(x, gl) { lit(x, gl, 14); x.fillStyle = '#fff4c0'; x.fillRect(24, 14, 24, 44); off(x); x.strokeStyle = '#d02a3a'; x.lineWidth = 2; x.strokeRect(27, 17, 18, 38); x.fillStyle = '#d02a3a'; x.font = 'bold 15px serif'; x.textAlign = 'center'; x.fillText('破', 36, 42); lit(x, '#ffffff', 10); x.fillStyle = '#ffffff'; [[16, 20], [56, 52]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a, b - 7); x.lineTo(a + 2, b - 2); x.lineTo(a + 7, b); x.lineTo(a + 2, b + 2); x.lineTo(a, b + 7); x.lineTo(a - 2, b + 2); x.lineTo(a - 7, b); x.lineTo(a - 2, b - 2); x.fill(); }); off(x); },
    p_cd(x, gl) { lit(x, gl, 14); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); for (let t = 0; t < 22; t += 0.2) { const r = 3 + t * 1.05, a = t * 0.9; x.lineTo(36 + Math.cos(a) * r, 36 + Math.sin(a) * r); } x.stroke(); off(x); },
  };
  function url(id) {
    if (cache[id]) return cache[id]; if (!TH[id]) return '';
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    const gl = frame(x, id); x.save(); x.beginPath(); if (!id.startsWith('p_')) x.roundRect(4, 4, S - 8, S - 8, 15); else x.arc(S / 2, S / 2, S / 2 - 4, 0, Math.PI * 2); x.clip(); D[id](x, gl); x.restore();
    return (cache[id] = c.toDataURL());
  }
  const img = (id, cls) => `<img class="sk-ic ${cls || ''}" src="${url(id)}" alt="">`;
  return { url, img };
})();
