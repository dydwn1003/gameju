// ===== 효과음 · 배경음 (WebAudio 합성, 가야금 느낌의 5음계) =====
const Sound = (() => {
  let ac = null, master = null, bus = null, on = true, bgmOn = true, bgmT = null, away = false, bgmKey = 'village', beat = 0, bed = null, song = null, pv = null;   // song: 맵 대개편 지역 곡(BgmMaps) · pv: 시험 패널 미리듣기 // away: 앱이 뒤로 감 (홈 버튼 · 다른 앱)
  const PENTA = [261.6, 293.7, 329.6, 392, 440];
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination); bus = ac.createGain(); bus.gain.value = 1; bus.connect(master); } catch (e) { return null; } }
    if (away) return null; // 뒤에 있을 땐 소리를 내지도, 다시 켜지도 않음
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function pluck(f, t0, dur, vol, type, dest) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + (t0 || 0), o = a.createOscillator(), gn = a.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f * 1.02, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.008); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); gn.connect(dest || master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, hp, dest) {
    const a = ctx(); if (!a) return;
    const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), gn = a.createGain();
    f.type = 'highpass'; f.frequency.value = hp || 800; gn.gain.value = vol;
    s.buffer = b; s.connect(f); f.connect(gn); gn.connect(dest || master); s.start();
  }
  const note = (i, oct) => PENTA[i % 5] * Math.pow(2, Math.floor(i / 5) + (oct || 0));
  const SFX = {
    collect: tier => { pluck(note(Math.floor(Math.random() * 5) + 5, 0), 0, 0.35, 0.12); if (tier) [0, 2, 4].forEach((n, i) => pluck(note(n + 10, 0), 0.06 * (i + 1), 0.4, 0.1)); },
    tap: () => pluck(note(7 + Math.floor(Math.random() * 3)), 0, 0.2, 0.1, 'square'),
    reap: () => noise(0.18, 0.04, 2500),
    buy: () => { pluck(note(5), 0, 0.15, 0.12, 'square'); pluck(note(9), 0.07, 0.25, 0.12, 'square'); },
    no: () => { pluck(196, 0, 0.15, 0.1, 'square'); pluck(174, 0.08, 0.2, 0.1, 'square'); },
    wraith: () => { const a = ctx(); if (!a) return; const o = a.createOscillator(), gn = a.createGain(), l = a.createOscillator(), lg = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, a.currentTime); o.frequency.exponentialRampToValueAtTime(180, a.currentTime + 1.2); l.frequency.value = 7; lg.gain.value = 18; l.connect(lg); lg.connect(o.frequency); gn.gain.setValueAtTime(0.0001, a.currentTime); gn.gain.exponentialRampToValueAtTime(0.12, a.currentTime + 0.1); gn.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 1.3); o.connect(gn); gn.connect(master); o.start(); l.start(); o.stop(a.currentTime + 1.4); l.stop(a.currentTime + 1.4); },
    hit: () => { noise(0.08, 0.08, 600); pluck(110, 0, 0.1, 0.1, 'square'); },
    kill: () => { noise(0.3, 0.08, 300); [0, 2, 4, 7].forEach((n, i) => pluck(note(n + 5), 0.08 * i, 0.4, 0.11)); },
    promote: () => [0, 1, 2, 3, 4, 5, 7, 9].forEach((n, i) => pluck(note(n + 3), 0.09 * i, 0.6, 0.12)),
    open: () => pluck(note(6), 0, 0.12, 0.06),
    region: () => { [0, 2, 4, 7].forEach((n, i) => pluck(note(n + 5), 0.11 * i, 0.8, 0.07)); pluck(note(2), 0, 1.2, 0.05, 'triangle'); },   // 지역 첫 방문 · 세계 완주 연출
  };
  // ---------- 배경음: 장소마다 다른 곡 (모두 소리 합성 · 파일 없음) ----------
  // village 마을(가야금 5음계) · mountain 뒷산(대금 느낌 + 바람 · 물소리) · hell 지옥(낮은 울림 · 북 · 징 · 단조)
  const MT = [220, 261.6, 293.7, 329.6, 392, 440, 523.3];                  // 뒷산: 라 단조 5음계
  const HL = [55, 58.27, 65.41, 69.3, 73.42];                              // 지옥: 낮은 반음 진행
  // 마을 곡: 5음계 번호(0=도 · 1=레 · 2=미 · 3=솔 · 4=라 · 5=높은 도 …), null = 쉼 · 8칸 = 한 마디 · A A' B B'
  const SONG = [5, null, 4, 3, 4, null, 7, null, 6, null, 5, 4, 3, null, null, null,
                5, null, 4, 3, 4, null, 2, null, 3, null, 2, 1, 0, null, null, null,
                7, null, 8, 7, 6, null, 5, null, 6, 7, 6, 5, 4, null, null, null,
                5, null, 6, 7, 8, null, 7, 6, 5, null, 4, 2, 3, null, 0, null];
  const BASS = [0, 3, 0, 4, 3, 0, 4, 0];
  function flute(f, dur, vol) {   // 대금: 숨소리 섞인 부드러운 소리 + 떨림
    const a = ctx(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain(), gn = a.createGain();
    o.type = 'sine'; o.frequency.value = f; lfo.frequency.value = 5.2; lg.gain.value = f * 0.012; lfo.connect(lg); lg.connect(o.frequency);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.25); gn.gain.setValueAtTime(vol, t + dur * 0.6); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); gn.connect(bus); o.start(t); lfo.start(t); o.stop(t + dur + 0.1); lfo.stop(t + dur + 0.1);
  }
  function drum(vol) {   // 북: 낮게 떨어지는 울림 + 짧은 잡음
    const a = ctx(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), gn = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.35);
    gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(gn); gn.connect(bus); o.start(t); o.stop(t + 0.7);
  }
  function gong(vol) {   // 징: 어긋난 배음이 길게 울림
    const a = ctx(); if (!a) return; const t = a.currentTime;
    [1, 1.47, 2.09, 2.76].forEach((m, i) => { const o = a.createOscillator(), gn = a.createGain(); o.type = 'sine'; o.frequency.value = 98 * m; gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol / (i + 1), t + 0.03); gn.gain.exponentialRampToValueAtTime(0.0001, t + 4 - i * 0.6); o.connect(gn); gn.connect(bus); o.start(t); o.stop(t + 4.2); });
  }
  // 깔리는 소리: 지옥 = 낮은 울림(드론) · 뒷산 = 바람과 물소리. 장소를 떠나면 서서히 꺼짐
  function bedStart(key) {
    const a = ctx(); if (!a || bed) return; const t = a.currentTime, gn = a.createGain(), nodes = []; gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(1, t + 1.5); gn.connect(bus);
    if (key === 'hell') { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.connect(gn);
      [[55, 0.05], [55.6, 0.04], [82.4, 0.02]].forEach(([f, v]) => { const o = a.createOscillator(), og = a.createGain(); o.type = 'sawtooth'; o.frequency.value = f; og.gain.value = v; o.connect(og); og.connect(lp); o.start(t); nodes.push(o); }); }
    else if (key === 'mountain') { const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      [[500, 0.025], [2200, 0.012]].forEach(([fq, v]) => { const s = a.createBufferSource(), bp = a.createBiquadFilter(), og = a.createGain(); s.buffer = b; s.loop = true; bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = 0.8; og.gain.value = v; s.connect(bp); bp.connect(og); og.connect(gn); s.start(t); nodes.push(s); }); }
    else { gn.disconnect(); return; }
    bed = { gn, nodes, key };
  }
  function bedStop() { if (!bed || !ac) { bed = null; return; } const b = bed, t = ac.currentTime; bed = null; b.gn.gain.cancelScheduledValues(t); b.gn.gain.setValueAtTime(Math.max(0.0001, b.gn.gain.value), t); b.gn.gain.exponentialRampToValueAtTime(0.0001, t + 1.2); b.nodes.forEach(n => { try { n.stop(t + 1.3); } catch (e) {} }); }
  function bgmStep() {
    if (!on || !bgmOn || away) return;
    const a = ctx(); if (!a || a.state !== 'running') { bgmT = setTimeout(bgmStep, 1000); return; }
    if (bgmKey.startsWith('map:')) {   // 맵 대개편: 지역마다 다른 곡 (bgm_maps.js) — 미리 0.4초씩 박자에 맞춰 넣어 둠
      if (bed) bedStop();
      const k = bgmKey.slice(4); if (!song || song.key !== k || !song.alive()) { if (song) song.stop(1.5); song = BgmMaps.start(a, bus, k); }
      if (song) song.tick(); bgmT = setTimeout(bgmStep, 120); return;
    }
    if (song) { song.stop(1.5); song = null; }
    if (bgmKey === 'mountain' || bgmKey === 'hell') { if (!bed || bed.key !== bgmKey) { bedStop(); bedStart(bgmKey); } } else if (bed) bedStop();
    beat++; const r = Math.random();
    if (bgmKey === 'hell') {   // 북 둥 · 둥둥, 가끔 징, 낮은 단조 음
      if (beat % 8 === 0 || beat % 8 === 3) drum(0.14); else if (beat % 8 === 6 && r < 0.6) drum(0.08);
      if (beat % 32 === 0) gong(0.05);
      if (r < 0.35) pluck(HL[Math.floor(Math.random() * HL.length)] * 2, 0, 1.4, 0.035, 'triangle', bus);
      bgmT = setTimeout(bgmStep, 380); return;
    }
    if (bgmKey === 'mountain') {   // 느린 대금 가락 + 가끔 낮은 가야금
      if (beat % 3 === 0) flute(MT[Math.floor(Math.random() * MT.length)] * (r < 0.3 ? 2 : 1), 1.6 + Math.random(), 0.03);
      if (r < 0.15) pluck(MT[Math.floor(Math.random() * 3)] / 2, 0.1, 2.4, 0.04, 'triangle', bus);
      bgmT = setTimeout(bgmStep, 700); return;
    }
    // 마을: 64칸(8마디) 되풀이되는 가야금 가락 + 낮은 거문고 베이스 + 장구(덩 · 따) · 집무실: 같은 곡을 느리고 잔잔하게
    const off = bgmKey === 'office', i = (beat - 1) % SONG.length, m = SONG[i], bar = Math.floor(i / 8), sw = i % 2 ? 0.04 : 0;   // sw: 살짝 늘어지는 장단
    if (m != null) pluck(note(m, off ? -1 : 0), sw, off ? 1.8 : 1.3, off ? 0.04 : 0.05, 'triangle', bus);
    if (i % 8 === 0) pluck(note(BASS[bar], -2), 0, off ? 3 : 2.4, off ? 0.05 : 0.06, 'sine', bus);
    else if (i % 8 === 4) pluck(note(BASS[bar] + 2, -2), 0, 1.6, 0.035, 'sine', bus);
    if (!off) { if (i % 8 === 0) drum(0.05); if (i % 8 === 3 || i % 8 === 6) noise(0.05, 0.016, 2800, bus); if (i % 16 === 14) noise(0.04, 0.01, 4000, bus); }
    if (!off && i % 32 === 31 && Math.random() < 0.5) pluck(note(m != null ? m + 5 : 7), 0.15, 1.2, 0.025, 'triangle', bus);   // 가끔 높은 꾸밈음
    bgmT = setTimeout(bgmStep, off ? 430 : 330);
  }
  // 장소 바꾸기: 지금 곡을 0.6초 동안 줄이고 → 새 곡을 1초 동안 키움 (크로스페이드)
  function setBgm(key) {
    const isMap = k => typeof k === 'string' && k.startsWith('map:') && typeof BgmMaps !== 'undefined' && BgmMaps.has(k.slice(4));
    key = ['mountain', 'hell', 'office'].includes(key) || isMap(key) ? key : 'village'; if (key === bgmKey) return;
    if (isMap(key) || bgmKey.startsWith('map:')) {   // 지역 곡이 끼면: 지금 곡은 1.5초 동안 줄이고 새 곡은 2초 동안 키움 (전체 소리는 안 줄임)
      bgmKey = key; beat = 0; if (song) { song.stop(1.5); song = null; } bedStop();
      if (on && bgmOn && !away && ac) { clearTimeout(bgmT); bgmT = setTimeout(bgmStep, isMap(key) ? 200 : 600); } return;
    }
    const same = (key === 'office' || key === 'village') && (bgmKey === 'office' || bgmKey === 'village'); bgmKey = key; if (same) return;   // 마을 ↔ 집무실은 같은 곡이라 끊지 않고 이어서 (빠르기 · 음높이만 바뀜)
    beat = 0;
    if (!ac || !bus) return; const t = ac.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), t); bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); bus.gain.exponentialRampToValueAtTime(1, t + 1.6);
    bedStop(); if (on && bgmOn && !away) { clearTimeout(bgmT); bgmT = setTimeout(bgmStep, 600); }
  }
  return {
    init() {
      const unlock = () => { ctx(); if (!bgmT) bgmStep(); };
      window.addEventListener('pointerdown', unlock, { once: true });
      document.addEventListener('visibilitychange', () => (document.hidden ? this.pause() : this.resume()));
      window.addEventListener('pagehide', () => this.pause());
    },
    setBgm(k) { if (!pv) setBgm(k); }, bgmKey: () => bgmKey,
    // 시험 패널: 지역 곡 미리듣기 (null 이면 원래 장소 곡으로)
    preview(k) { pv = null; ctx(); setBgm(k ? 'map:' + k : 'village'); pv = k || null; if (on && bgmOn && !bgmT) bgmStep(); },
    songOn: () => !!(song && song.alive()),
    play(name, arg) { if (on && !away && SFX[name]) SFX[name](arg); },
    // 앱이 뒤로 가면 소리를 완전히 멈추고, 돌아오면 다시 켬
    pause() { away = true; clearTimeout(bgmT); bgmT = null; bedStop(); if (ac && ac.state === 'running') ac.suspend().catch(() => {}); },
    resume() { if (!away) return; away = false; if (ac) { ac.resume().catch(() => {}); if (on && bgmOn) bgmStep(); } },
    set(sfx, bgm) { on = sfx; bgmOn = bgm; clearTimeout(bgmT); bgmT = null; if (!(on && bgmOn)) { bedStop(); if (song) { song.stop(0.5); song = null; } } if (on && bgmOn && ac) bgmStep(); },
  };
})();
