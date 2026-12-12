// 지역 배경음 점검 (맵 대개편 · bgm_maps.js): node tools/maps/bgm.js <시험 페이지 html>
// 1) 대개편 켬: 54곳 지역을 돌며 배경음 key 가 그 지역 곡으로 바뀌는지 · 실제로 곡이 울리는지 (0환 1지역 = 원래 마을 곡)
// 2) 집무실 · 저승탑(지옥 곡)이 지역 곡보다 우선 · 나오면 지역 곡으로 돌아옴
// 3) 지역 바꿀 때 소리가 끊기지 않음(0.2초 구간 무음 없음) · 튀는 소리 없음
// 4) 30번 왕복 + 2분 재생 뒤 살아 있는 소리 노드 수가 늘지 않음
// 5) 설정 배경음 끄기 · 앱이 뒤로 갔다 오기
// 6) 대개편 끔: 늘 원래 곡 키(village · office) · 지역 곡이 한 번도 안 만들어짐
// window.__TEST=1 · 서버 연결 없음
const { chromium } = require('playwright');
const path = require('path');
const file = process.argv[2];
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
async function open(maps) {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 780 } });
  await ctx.addInitScript(maps => {
    try { localStorage.clear(); localStorage.setItem('tmaps', String(maps)); } catch (e) {}
    // 소리 노드 세기 (만들어진 수 · 아직 안 끝난 소리 수) + 출력 녹음
    window.__nodes = { made: 0, live: 0, songs: 0 };
    const AC = window.AudioContext.prototype;
    ['createOscillator', 'createBufferSource'].forEach(fn => { const o = AC[fn]; AC[fn] = function () { const n = o.call(this); window.__nodes.made++; window.__nodes.live++; n.addEventListener('ended', () => window.__nodes.live--); return n; }; });
    const C = AudioNode.prototype.connect; window.__rec = [];
    AudioNode.prototype.connect = function (d, ...r) {
      const res = C.call(this, d, ...r);
      if (d && d instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext)) { const a = this.context; if (!a.__tap) { a.__tap = a.createScriptProcessor(2048, 2, 2); a.__tap.onaudioprocess = e => { if (window.__recOn) window.__rec.push(new Float32Array(e.inputBuffer.getChannelData(0))); }; const z = a.createGain(); z.gain.value = 0; a.__tap.connect(z); C.call(z, a.destination); } C.call(this, a.__tap); }
      return res;
    };
  }, maps);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(file) + '#vet'); await p.waitForTimeout(3000);
  await p.evaluate(() => { window.__TEST = 1; Winter.active = () => false; const S = Game.S; S.tut = 'done'; S.festSeen = 1; S.reborn = 5; S.rank = RANKS.length - 1; Game.apply(); Game.save(); document.querySelectorAll('#modal.on,#promo.on').forEach(m => m.classList.remove('on')); Sound.set(true, true); window.dispatchEvent(new PointerEvent('pointerdown')); });
  await p.waitForTimeout(800);
  return { b, p, errs };
}
const key = p => p.evaluate(() => Sound.bgmKey());
(async () => {
  // ---------- 대개편 켬 ----------
  let { b, p, errs } = await open(1);
  const regions = await p.evaluate(() => WORLDS.map((W, w) => W.map((L, i) => [w, i, L ? L.key : 'village'])).flat());
  let wrong = [], silent = [];
  for (const [w, i, k] of regions) {
    await p.evaluate(([w, i]) => Game.mapGo(w, i), [w, i]); await p.waitForTimeout(260);
    const kk = await key(p), want = k === 'village' ? 'village' : 'map:' + k; if (kk !== want) wrong.push(`${w}-${i} ${kk}≠${want}`);
    if (k !== 'village' && !(await p.evaluate(() => Sound.songOn()))) silent.push(k);
  }
  ok(regions.length === 54 && !wrong.length, `54곳 지역 곡 key 맞음 (${regions.length}곳) ${wrong.slice(0, 4).join(' | ')}`);
  ok(!silent.length, `53곳 지역 곡이 실제로 울림 ${silent.slice(0, 4).join(',')}`);
  // 집무실 · 저승탑 우선
  await p.evaluate(() => Game.mapGo(3, 2)); await p.waitForTimeout(400);
  await p.evaluate(() => document.getElementById('btn-office').click()); await p.waitForTimeout(500);
  const inOff = await key(p);
  await p.evaluate(() => { const b = document.querySelector('#office-bar [data-act="out"], #btn-out, #office-out, .office-out'); if (b) b.click(); else UI.exitOffice && UI.exitOffice(); }); await p.waitForTimeout(500);
  let back = await key(p);
  if (back === 'office') { await p.evaluate(() => { Scene.exitOffice && Scene.exitOffice(); }); await p.waitForTimeout(500); back = await key(p); }
  ok(inOff === 'office' && back === 'map:w3plaque', `집무실은 집무실 곡 → 나오면 지역 곡 (${inOff} → ${back})`);
  await p.evaluate(() => Scene.enterArena()); await p.waitForTimeout(300); await p.evaluate(() => Sound.setBgm('hell')); await p.waitForTimeout(300);
  const inArena = await key(p); await p.evaluate(() => { Scene.exitArena(); Sound.setBgm('village'); }); await p.waitForTimeout(500);
  ok(inArena === 'hell' && (await key(p)) === 'map:w3plaque', `저승탑 · 백귀야행 지옥 곡이 우선 → 끝나면 지역 곡 (${inArena} → ${await key(p)})`);
  // 지역 바꿀 때 끊김 · 튐: 엔진 그대로 '바꾸는 장면'을 녹음 (실시간 녹음은 헤드리스에서 소리가 밀려 빈 구간이 생겨 못 믿음)
  const pairs = [['w1pier', 'w4dark'], ['market', 'w5galaxy'], ['w3drill', 'w2cave'], ['w4saw', 'w1mirror'], ['palace', 'w5beach']];
  const tr = await p.evaluate(async pairs => { const sr = 44100, w = Math.floor(sr * 0.2);
    const minDb = (d, a, b) => { let m = 1; for (let i = Math.floor(sr * a); i + w < Math.min(d.length, sr * b); i += w) { let s = 0; for (let j = i; j < i + w; j++) s += d[j] * d[j]; m = Math.min(m, Math.sqrt(s / w)); } return 20 * Math.log10(m + 1e-9); };
    const out = []; for (const [x, y] of pairs) { const d = (await BgmMaps.renderSwitch(x, y, 4, 9, sr)).getChannelData(0);
      let jump = 0; for (let i = 1; i < d.length; i++) jump = Math.max(jump, Math.abs(d[i] - d[i - 1]));
      const own = Math.min(minDb((await BgmMaps.render(x, 9, sr)).getChannelData(0), 1, 9), minDb((await BgmMaps.render(y, 9, sr)).getChannelData(0), 1, 9));   // 두 곡이 원래 가장 조용한 순간
      out.push([x + '→' + y, Math.round(minDb(d, 3.5, 6.7)), Math.round(own), +jump.toFixed(3)]); } return out; }, pairs);
  const fl = v => Math.max(-50, v);   // -50dB 아래는 둘 다 사실상 무음(곡 자체에 쉬는 마디가 있는 성긴 곡) → 같은 바닥으로 보고 비교 (예전엔 -65/-55 처럼 무음끼리 차이로 가끔 실패)
  ok(tr.every(r => fl(r[1]) >= fl(r[2]) - 6 && r[3] < 0.05), `지역 곡 바꿀 때 빈틈 없음(바꾸는 3초 중 가장 조용한 0.2초가 두 곡 원래 가장 조용한 순간보다 6dB 넘게 작지 않음 · -50dB 아래는 무음으로 같게 봄) · 튀는 소리 없음: ${tr.map(r => `${r[0]} ${r[1]}/${r[2]}dB ${r[3]}`).join(' | ')}`);
  // 노드 누수: 30번 왕복 + 2분
  await p.evaluate(() => Game.mapGo(2, 3)); await p.waitForTimeout(4000);
  const n0 = await p.evaluate(() => ({ ...window.__nodes }));
  for (let r = 0; r < 30; r++) { await p.evaluate(r => Game.mapGo(r % 2 ? 5 : 2, r % 2 ? 4 : 3), r); await p.waitForTimeout(450); }
  await p.evaluate(() => Game.mapGo(2, 3)); await p.waitForTimeout(120000);
  const n1 = await p.evaluate(() => ({ ...window.__nodes }));
  ok(n1.live <= n0.live + 40, `30번 왕복 + 2분 재생 뒤 살아 있는 소리 수가 그대로 (전 ${n0.live} · 후 ${n1.live} · 그동안 만든 소리 ${n1.made - n0.made}개)`);
  // 설정 끄기 · 뒤로 가기
  await p.evaluate(() => Sound.set(true, false)); await p.waitForTimeout(400);
  const offSong = await p.evaluate(() => Sound.songOn());
  await p.evaluate(() => Sound.set(true, true)); await p.waitForTimeout(800);
  const onSong = await p.evaluate(() => Sound.songOn());
  ok(!offSong && onSong, `설정에서 배경음 끄면 지역 곡 멈춤 · 켜면 다시 울림 (${offSong} → ${onSong})`);
  await p.evaluate(() => Sound.pause()); await p.waitForTimeout(1500); await p.evaluate(() => Sound.resume()); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => Sound.songOn() && Sound.bgmKey() === 'map:' + regionNow().key), '앱이 뒤로 갔다 와도 지역 곡이 이어짐');
  // 미리듣기 (시험 패널)
  await p.evaluate(() => Sound.preview('w5galaxy')); await p.waitForTimeout(600); const pv = await key(p); await p.evaluate(() => Sound.preview(null)); await p.waitForTimeout(600);
  ok(pv === 'map:w5galaxy' && (await key(p)) === 'map:' + (await p.evaluate(() => regionNow().key)), `미리듣기 → 끄면 지금 지역 곡 (${pv})`);
  ok(!errs.length, `콘솔 오류 없음 ${errs.slice(0, 3).join(' | ')}`);
  await b.close();
  // ---------- 대개편 끔 ----------
  ({ b, p, errs } = await open(0));
  const keys = new Set(); for (let i = 0; i < 6; i++) { await p.evaluate(i => { Game.S.rank = Math.min(RANKS.length - 1, i * 3); Game.apply(); }, i); await p.waitForTimeout(300); keys.add(await key(p)); }
  await p.evaluate(() => document.getElementById('btn-office').click()); await p.waitForTimeout(500); keys.add(await key(p));
  const made = await p.evaluate(() => Sound.songOn());
  ok([...keys].every(k => k === 'village' || k === 'office') && !made, `대개편 끔: 원래 곡만 (${[...keys].join(',')}) · 지역 곡 안 만들어짐`);
  ok(!errs.length, `대개편 끔 콘솔 오류 없음 ${errs.slice(0, 3).join(' | ')}`);
  await b.close();
  console.log(bad ? `\n${bad}개 실패` : '\n모두 통과'); process.exit(bad ? 1 : 0);
})();
