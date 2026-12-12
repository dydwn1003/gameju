// 낚시 버튼(오른쪽 버튼 줄) 점검: node fish_btn.js <시험 페이지> [캡처 폴더]
const { open, closeAll, hitTop } = require('./lib.js');
const fs = require('fs');
const [file, out] = process.argv.slice(2);
(async () => {
  if (out) fs.mkdirSync(out, { recursive: true });
  let bad = 0; const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (x && !c ? ' → ' + x : '')); if (!c) bad++; };
  const vis = p => p.evaluate(() => { const b = document.getElementById('btn-fish'); if (!b) return null; const r = b.getBoundingClientRect(), cs = getComputedStyle(b); return { show: cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && +getComputedStyle(document.getElementById('side')).opacity > 0 && getComputedStyle(document.getElementById('side')).display !== 'none' && getComputedStyle(document.getElementById('side')).visibility !== 'hidden', dot: b.querySelector('.dot').classList.contains('on'), act: b.classList.contains('active'), txt: b.querySelector('span').textContent }; });
  const all = [];
  // 1) 처음 시작(안내 중)에는 안 보임
  for (const maps of [1, 0]) {
    const { b, page: p, errs } = await open(file, { hash: '#reset', maps, w: 360, h: 640 }); await p.waitForTimeout(1500);
    const v = await vis(p); ok(`처음 시작(maps=${maps}): 낚시 버튼 숨김 · 눌리지 않음`, v && !v.show, JSON.stringify(v)); all.push(...errs); await b.close();
  }
  // 2) 열린 뒤: 보임 · 빨간 점 · 누르면 낚시 창 · 화면별 겹침
  for (const maps of [1, 0]) for (const [w, h] of [[360, 640], [390, 780]]) {
    const { b, page: p, errs } = await open(file, { hash: '#vet', maps, w, h }); await closeAll(p); await p.waitForTimeout(1300); await closeAll(p); await p.waitForTimeout(400);
    let v = await vis(p);
    ok(`maps=${maps} ${w}: 보임 · 오늘 낚시가 남아 빨간 점`, v && v.show && v.dot && !v.act && v.txt === '낚시', JSON.stringify(v));
    ok(`maps=${maps} ${w}: 맨 위에 있어 눌림`, (await hitTop(p, '#btn-fish')) === 'top', await hitTop(p, '#btn-fish'));
    const lay = await p.evaluate(() => {
      const bs = [...document.querySelectorAll('#side > *')].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0).map(e => { const r = e.getBoundingClientRect(); return { id: e.id || e.className, t: Math.round(r.top), b: Math.round(r.bottom), l: Math.round(r.left), r: Math.round(r.right) }; });
      let ov = ''; for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) if (bs[i].t < bs[j].b - 1 && bs[j].t < bs[i].b - 1 && bs[i].l < bs[j].r - 1 && bs[j].l < bs[i].r - 1) ov += bs[i].id + '×' + bs[j].id + ' ';
      const side = document.getElementById('side').getBoundingClientRect();
      const under = ['#nav', '#bottom', '.tabs', '#tabs', '#dock'].map(s => document.querySelector(s)).filter(Boolean).map(e => Math.round(e.getBoundingClientRect().top)).filter(t => t > 200);
      const fb = document.getElementById('btn-fish').getBoundingClientRect(), sp = document.querySelector('#btn-fish span');
      return { n: bs.length, ov, bottom: Math.round(side.bottom), under, vw: innerWidth, vh: innerHeight, right: Math.round(side.right), clip: sp.scrollWidth > sp.clientWidth + 1, fb: [Math.round(fb.top), Math.round(fb.bottom)] };
    });
    ok(`maps=${maps} ${w}: 버튼끼리 겹침 없음 · 화면 안`, !lay.ov && lay.right <= lay.vw && lay.fb[1] <= (lay.under.length ? Math.min(...lay.under) : lay.vh) && !lay.clip, JSON.stringify(lay));
    if (out) await p.screenshot({ path: `${out}/btn_maps${maps}_${w}.png` });
    await p.evaluate(() => document.getElementById('btn-fish').click()); await p.waitForTimeout(700);
    const mo = await p.evaluate(() => { const m = document.querySelector('#modal.on'); return m ? m.innerText.slice(0, 60) : ''; });
    ok(`maps=${maps} ${w}: 누르면 낚시 창`, /낚시|삼도천/.test(mo), mo); if (out && w === 360) await p.screenshot({ path: `${out}/open_maps${maps}_${w}.png` }); await closeAll(p);
    // 오늘 낚시를 다 쓰면 점 없음
    await p.evaluate(() => { const f = Fish.st(); f.n = 99; f.ad = 99; BAL.fishEvOn = 0; }); await p.waitForTimeout(1300); v = await vis(p);
    const left = await p.evaluate(() => Fish.left());
    ok(`maps=${maps} ${w}: 오늘 낚시를 다 쓰면 빨간 점 없음`, left <= 0 && v.show && !v.dot && !v.act, JSON.stringify(v) + left);
    // 전설 출몰 중이면 빨간 점 + 켜진 모양
    await p.evaluate(() => { BAL.fishEvOn = 1; const KST = 9 * 3600e3, t = Date.now(), d = new Date(t + KST); window.__tShift = (window.__tShift || 0) + (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 18, 0, 5) - KST - t); }); await p.waitForTimeout(1600); await closeAll(p); await p.waitForTimeout(600); v = await vis(p);
    ok(`maps=${maps} ${w}: 전설 출몰 중이면 빨간 점`, v.show && v.dot && v.act, JSON.stringify(v)); if (out) await p.screenshot({ path: `${out}/live_maps${maps}_${w}.png` });
    // 화면 숨김 · 백귀야행 중에는 숨김
    for (const c of ['ui-off', 'parading']) { await p.evaluate(c => document.body.classList.add(c), c); await p.waitForTimeout(500); v = await vis(p); const ht = await hitTop(p, '#btn-fish'); ok(`maps=${maps} ${w}: ${c} 때 숨김 · 눌리지 않음`, !v.show || ht !== 'top', JSON.stringify(v) + ht); await p.evaluate(c => document.body.classList.remove(c), c); }
    // 끄기 값
    await p.evaluate(() => { BAL.fishBtn = 0; }); await p.waitForTimeout(1300); v = await vis(p); ok(`maps=${maps} ${w}: fishBtn 0 이면 숨김`, !v.show, JSON.stringify(v));
    all.push(...errs); await b.close();
  }
  // 3) 4개 언어 글자
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const { b, page: p, errs } = await open(file, { hash: '#vet', maps: 1, w: 360, h: 640, lang }); await closeAll(p); await p.waitForTimeout(1500);
    const t = await p.evaluate(() => { const s = document.querySelector('#btn-fish span'), r = s.getBoundingClientRect(), b = document.getElementById('btn-fish').getBoundingClientRect(); return { txt: s.textContent, w: Math.round(r.width), bw: Math.round(b.width), clip: s.scrollWidth > s.clientWidth + 1, lines: Math.round(r.height) }; });
    ok(`${lang}: 글자 '${t.txt}' 잘림 없음 · 한 줄`, { ko: '낚시', en: 'Fishing', ja: '釣り', zh: '钓鱼' }[lang] === t.txt && !t.clip && t.lines <= 16, JSON.stringify(t));
    if (out) await p.screenshot({ path: `${out}/lang_${lang}_360.png` }); all.push(...errs); await b.close();
  }
  ok('콘솔 오류 0', all.length === 0, all.slice(0, 3).join(' / '));
  console.log(bad ? `FAIL ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
