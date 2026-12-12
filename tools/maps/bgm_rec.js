// 지역 배경음 녹음 · 크기 측정 (맵 대개편 · bgm_maps.js)
// node tools/maps/bgm_rec.js <시험 페이지 html> <wav 폴더> [초=15] [key,key...]
// - 지역 곡마다 OfflineAudioContext 로 N초 녹음 → <폴더>/<key>.wav · 크기(RMS · 최대값) 표 → <폴더>/loud.json
// - 마을 곡(audio.js 원래 곡)은 실시간으로 같은 시간 녹음해서 기준 크기로 씀 (village.wav)
// window.__TEST=1 · 서버 연결 없음
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const file = process.argv[2], dir = process.argv[3], sec = +(process.argv[4] || 15), only = process.argv[5] ? process.argv[5].split(',') : null;
fs.mkdirSync(dir, { recursive: true });
function wav(f32L, f32R, sr) {
  const n = f32L.length, b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(f32L[i] * 32767))), 44 + i * 4); b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(f32R[i] * 32767))), 46 + i * 4); }
  return b;
}
const stats = (L, R) => { let s = 0, pk = 0; for (let i = 0; i < L.length; i++) { const v = (L[i] + R[i]) / 2; s += v * v; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); } return { rms: Math.sqrt(s / L.length), peak: pk }; };
const db = x => +(20 * Math.log10(Math.max(1e-9, x))).toFixed(1);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 780 } });
  // 마을 곡 실시간 녹음: 모든 AudioContext 의 destination 연결을 녹음 노드에도 이어 줌
  await ctx.addInitScript(() => {
    localStorage.setItem('tmaps', '0');
    const C = AudioNode.prototype.connect; window.__rec = [];
    AudioNode.prototype.connect = function (d, ...r) {
      const res = C.call(this, d, ...r);
      if (d && d instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext)) { const a = this.context; if (!a.__tap) { a.__tap = a.createScriptProcessor(4096, 2, 2); a.__tap.onaudioprocess = e => { if (window.__recOn) window.__rec.push([new Float32Array(e.inputBuffer.getChannelData(0)), new Float32Array(e.inputBuffer.getChannelData(1))]); }; const z = a.createGain(); z.gain.value = 0; a.__tap.connect(z); C.call(z, a.destination); } C.call(this, a.__tap); }
      return res;
    };
  });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(file) + '#reset'); await p.waitForTimeout(3000);
  const out = {};
  if (!only || only.includes('village')) {
    await p.evaluate(() => { window.__TEST = 1; Sound.set(true, true); Sound.preview(null); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); window.dispatchEvent(new PointerEvent('pointerdown')); });
    await p.waitForTimeout(2500); await p.evaluate(() => { window.__rec = []; window.__recOn = true; });
    await p.waitForTimeout(sec * 1000);
    const r = await p.evaluate(() => { window.__recOn = false; const ch = [0, 1].map(c => { const n = window.__rec.reduce((s, x) => s + x[c].length, 0), o = new Float32Array(n); let k = 0; window.__rec.forEach(x => { o.set(x[c], k); k += x[c].length; }); return o; }); const a = [...window.__rec][0]; return { L: Array.from(ch[0]), R: Array.from(ch[1]), sr: (window.__srate || 48000) }; });
    const sr = await p.evaluate(() => { const a = new AudioContext(); const s = a.sampleRate; a.close(); return s; });
    const L = Float32Array.from(r.L), R = Float32Array.from(r.R); fs.writeFileSync(path.join(dir, 'village.wav'), wav(L, R, sr)); out.village = stats(L, R);
    console.log('village', db(out.village.rms), 'dB rms', db(out.village.peak), 'dB peak', (L.length / sr).toFixed(1) + 's');
  }
  const keys = (only || await p.evaluate(() => BgmMaps.keys())).filter(k => k !== 'village');
  for (const k of keys) {
    const r = await p.evaluate(async ([k, sec]) => { const buf = await BgmMaps.render(k, sec, 44100); const L = buf.getChannelData(0), R = buf.getChannelData(1); const q = x => { const o = new Int16Array(x.length); for (let i = 0; i < x.length; i++) o[i] = Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))); let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }; return { L: q(L), R: q(R) }; }, [k, sec]);
    const toF = s => { const bb = Buffer.from(s, 'base64'), i16 = new Int16Array(bb.buffer, bb.byteOffset, bb.length / 2), f = new Float32Array(i16.length); for (let i = 0; i < i16.length; i++) f[i] = i16[i] / 32767; return f; };
    const L = toF(r.L), R = toF(r.R); fs.writeFileSync(path.join(dir, k + '.wav'), wav(L, R, 44100)); out[k] = stats(L, R);
    console.log(k.padEnd(10), db(out[k].rms), 'dB rms', db(out[k].peak), 'dB peak');
  }
  fs.writeFileSync(path.join(dir, 'loud.json'), JSON.stringify(out, null, 1));
  console.log(errs.length ? 'ERR ' + errs.join(' | ') : 'no page errors');
  await b.close();
})();
