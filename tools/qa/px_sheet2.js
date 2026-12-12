// 도트 모음 2: 지역 혼(3프레임) · 백귀야행 귀신/탈것(프레임) · 지역 소품 · 새 아이콘 · 새 소품 을 1.1.1 도트와 나란히 (확대)
// 시험 페이지 복사본에만 살펴보기용 구멍(_dbg)을 넣어 그림 함수를 직접 부른다 — 게임 코드는 바꾸지 않음.
// 사용: node tools/qa/px_sheet2.js <hooks 붙은 시험 html> <출력 폴더> [꼬리표=after]
const { open, closeAll } = require('./lib'); const fs = require('fs'); const path = require('path');
const [FILE, OUT, TAG = 'after'] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
let html = fs.readFileSync(FILE, 'utf8');
const inj = (a, b) => { if (html.split(a).length !== 2) throw new Error('끼울 자리를 못 찾음: ' + a); html = html.replace(a, b + a); };
inj('    init(canvas, h) {', '    _dbg(c) { return eval(c); },\n'); inj('toastAuto: (h, ms) =>', '_dbg: c => eval(c), ');
const TMP = path.join(OUT, '_px_tmp.html'); fs.writeFileSync(TMP, html);
const save = (n, url) => fs.writeFileSync(path.join(OUT, `${n}_${TAG}.png`), Buffer.from(url.split(',')[1], 'base64'));
const tp = (p, r) => p.evaluate(r => document.querySelector(`#tp [data-r="${r}"]`).click(), r);
// 한 지역에서 뽑기: 혼 3프레임 · 원귀 2 · 행렬 귀신 2(+금빛) · 탈것 2 · 소품(크기 72 이하, 겹치지 않게)
const grab = () => { const D = c => { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); return d.toDataURL(); };
  const T = c => { try { return Scene._dbg(c); } catch (e) { return null; } }; const o = { name: T('lay && lay.name') || '1.1.1', soul: [], pr: [], cart: [], props: [] };
  for (let i = 0; i < 3; i++) { const c = T(`lay && lay.soul && SP.soulx ? SP.soulx(lay.soul, 1, ${i}) : SP.soult(1, ${i})`); if (c) o.soul.push(D(c)); }
  for (const a of ['wrImg(0)', 'wrImg(1)', 'prImg(0)', 'prImg(1)', 'prImg(0, 1)']) { const c = T(a); if (c) o.pr.push(D(c)); }
  const k = T('lay.prKind'), fn = { boat: 'boatImg', fox: 'foxGamaImg', court: 'courtGamaImg', oxhead: 'fireCartImg', dragon: 'turtleCartImg' }[k] || 'gamaImg';
  for (let i = 0; i < 4; i++) { const c = T(`${fn}(${i}, 0, lay.pr)`); if (c) { const u = D(c); if (!o.cart.includes(u)) o.cart.push(u); } }
  const seen = new Set(); for (const ob of T('objs') || []) { const c = ob.img; if (!c || !c.width || c.width > 72 || c.height > 80 || ob.npc || ob.rn) continue; const u = D(c); if (seen.has(u)) continue; seen.add(u); o.props.push(u); }
  return o; };
const sheet = (rows, bg) => new Promise(async res => { const S = 4, load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
  const R = []; for (const r of rows) { const cells = []; for (const [sc, list] of [[6, r.soul], [5, r.pr], [4, r.cart], [3, r.props.slice(0, 26)]]) { for (const u of list) cells.push([sc, await load(u)]); cells.push(null); } R.push({ name: r.name, cells }); }
  const hs = R.map(r => Math.max(40, ...r.cells.filter(Boolean).map(([sc, i]) => i.height * sc)) + 26), W = Math.max(...R.map(r => r.cells.reduce((a, c) => a + (c ? c[1].width * c[0] + 8 : 18), 16)));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = hs.reduce((a, b) => a + b, 8); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
  let y = 4; R.forEach((r, ri) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, cv.width, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(r.name, 6, y + 12); let x = 8; for (const c of r.cells) { if (!c) { x += 18; continue; } const [sc, i] = c; g.drawImage(i, x, y + hs[ri] - 6 - i.height * sc, i.width * sc, i.height * sc); x += i.width * sc + 8; } y += hs[ri]; });
  res(cv.toDataURL()); });
(async () => {
  // 1.1.1 (대개편 끔) 기준 줄
  let base; { const { b, page: p } = await open(TMP, { hash: '#vet', maps: 0, lang: 'ko', wait: 3000, hidePanel: false }); await closeAll(p, 10); base = await p.evaluate(grab); base.name = '1.1.1 기준 (대개편 끔)';
    // 아이콘 · 소품: 새것 / 1.1.1 것
    const ic = await p.evaluate(() => { const I = n => { try { return UI._dbg(`IC('${n}', 1)`); } catch (e) { return null; } }, Dc = id => { try { return UI._dbg(`toURL(Decor.img('${id}'), 1)`); } catch (e) { return null; } };
      const ids = UI._dbg('Decor.list ? Decor.list() : []'); return { nw: ['goal', 'rod', 'wpack'].map(I), old: ['jade', 'soul', 'scroll', 'flower', 'lvp', 'spass', 'minion', 'luck', 'ledger', 'ybait'].map(I).filter(Boolean), dn: ['st_lamp', 'wp_boat', 'wp_foxlamp', 'wp_mirror', 'wp_brazier', 'wp_shell'].map(Dc), dold: ['chorong', 'fan', 'mask', 'tiger'].map(Dc).filter(Boolean), n: (ids || []).length }; });
    const url = await p.evaluate(async ic => { const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; }); const rows = [['새 아이콘 (목표 별 · 낚싯대 · 도착 패키지)', ic.nw, 8], ['1.1.1 아이콘', ic.old, 8], ['새 소품 (갓등 · 등불 배 · 여우불 등롱 · 업경대 · 화로 · 소라 등대)', ic.dn, 8], ['1.1.1 소품', ic.dold, 8]];
      const cv = document.createElement('canvas'); cv.width = 1100; cv.height = 4 * 250; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#241c3a'; g.fillRect(0, 0, cv.width, cv.height); let y = 0;
      for (const [t, list, sc] of rows) { g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(t, 8, y + 18); let x = 10; for (const u of list) { if (!u) continue; const i = await load(u); g.drawImage(i, x, y + 240 - i.height * sc, i.width * sc, i.height * sc); x += i.width * sc + 14; } y += 250; }
      return cv.toDataURL(); }, ic); save('icons', url); await b.close(); }
  const { b, page: p, errs } = await open(TMP, { hash: '#maps', maps: 1, lang: 'ko', wait: 3000, hidePanel: false }); await closeAll(p, 10);
  for (let w = 0; w < 6; w++) { await tp(p, 'mp_rb' + w); await p.waitForTimeout(900); await closeAll(p, 6); const rows = [base];
    for (let i = 0; i < 9; i++) { await tp(p, 'mp_r' + i); await p.waitForTimeout(700); await closeAll(p, 4); rows.push(await p.evaluate(grab)); }
    save('world' + w, await p.evaluate(`(${sheet})(${JSON.stringify(rows)}, '#4a6a5a')`)); console.log('world', w, rows.slice(1).map(r => r.name + ':' + r.props.length).join(' ')); }
  console.log('ERRORS', errs.length, errs.slice(0, 2)); await b.close(); fs.unlinkSync(TMP);
})();
