// 낚시 버튼('도전 ▾' 묶음 안) 점검: node fish_btn.js <시험 페이지> [캡처 폴더]
const { open, closeAll, hitTop } = require('./lib.js');
const fs = require('fs');
const [file, out] = process.argv.slice(2);
(async () => {
  if (out) fs.mkdirSync(out, { recursive: true });
  let bad = 0; const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (x && !c ? ' → ' + x : '')); if (!c) bad++; };
  // 낚시는 '도전 ▾' 묶음 안의 세 번째 항목 (백귀야행 · 저승탑 · 낚시)
  const vis = p => p.evaluate(() => {
    const b = document.getElementById('btn-fish'), g = document.getElementById('g-chal'); if (!b || !g) return null;
    const side = getComputedStyle(document.getElementById('side')), gs = getComputedStyle(g), gr = g.getBoundingClientRect();
    const items = [...g.querySelectorAll('.mg-pop > *')].filter(e => e.style.display !== 'none' && !e.hidden).map(e => e.id);
    return { inPop: b.parentNode.classList.contains('mg-pop'), on: b.style.display !== 'none', grp: gs.display !== 'none' && gs.visibility !== 'hidden' && gr.width > 0 && +side.opacity > 0 && side.display !== 'none' && side.visibility !== 'hidden',
      items, dot: b.querySelector('.dot').classList.contains('on'), act: b.classList.contains('active'), gdot: g.querySelector('.mg-btn > .dot').classList.contains('on'), glive: g.classList.contains('live'),
      kids: [...g.querySelectorAll('.mg-pop > *')].some(e => e.style.display !== 'none' && !e.hidden && (e.querySelector('.dot.on') || e.classList.contains('active'))), txt: b.querySelector('span').textContent,
      ft: (document.getElementById('fish-t') || {}).textContent || '', ct: (document.getElementById('chal-t') || {}).textContent || '' };
  });
  // '전설 출몰' 꼬리표: 한 줄 · 화면 안 · 다른 버튼 글자와 안 겹침
  const tagBox = (p, id) => p.evaluate(id => {
    const e = document.getElementById(id); if (!e || !e.textContent || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect();
    const host = e.closest('.sbtn'), others = [...document.querySelectorAll('#side .sbtn, #side #btn-goal')].filter(x => x !== host && !x.contains(host) && !host.contains(x) && x.getBoundingClientRect().width > 0 && getComputedStyle(x).visibility !== 'hidden');
    const hit = others.filter(x => { const q = x.getBoundingClientRect(); return r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1; }).map(x => x.id || x.className);
    return { t: e.textContent, w: Math.round(r.width), h: Math.round(r.height), l: Math.round(r.left), r: Math.round(r.right), vw: innerWidth, hit };
  }, id);
  const tagOk = t => !!t && t.h <= 16 && t.l >= 0 && t.r <= t.vw && !t.hit.length;
  const toLive = (p, hh, mm, ss) => p.evaluate(([hh, mm, ss]) => { const KST = 9 * 3600e3, t = Date.now(), d = new Date(t + KST); window.__tShift = (window.__tShift || 0) + (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hh, mm, ss) - KST - t); }, [hh, mm, ss]);
  const openMenu = async p => { await p.evaluate(() => { const g = document.getElementById('g-chal'); if (!g.classList.contains('open')) g.querySelector('.mg-btn').click(); }); await p.waitForTimeout(300); };
  const shut = p => p.evaluate(() => document.querySelectorAll('.mgrp.open').forEach(x => x.classList.remove('open')));
  const all = [];
  // 1) 처음 시작(안내 중)부터 낚시 항목이 보임 (낚시는 처음부터 할 수 있음) · 안내 중에는 빨간 점 · 꼬리표 없음 · 눌러도 안내가 이어짐
  for (const maps of [1, 0]) {
    const { b, page: p, errs } = await open(file, { hash: '#reset', maps, w: 360, h: 640 }); await p.waitForTimeout(1500);
    let v = await vis(p); const tut0 = await p.evaluate(() => Game.S.tut);
    ok(`처음 시작(maps=${maps}): 도전 묶음 안에 낚시 항목 보임 · 빨간 점 · 꼬리표 없음`, v && v.inPop && v.on && v.items.join() === 'btn-parade,btn-tower,btn-fish' && !v.dot && !v.act && !v.glive && !v.ft && !v.ct && tut0 !== 'done', JSON.stringify(v) + tut0);
    await p.evaluate(() => document.getElementById('btn-fish').click()); await p.waitForTimeout(700);
    const mo = await p.evaluate(() => { const m = document.querySelector('#modal.on'); return m ? m.innerText.slice(0, 40) : ''; }); ok(`처음 시작(maps=${maps}): 낚시 항목을 누르면 낚시 창`, /낚시|삼도천/.test(mo), mo);
    if (out) await p.screenshot({ path: `${out}/new_maps${maps}_fish.png` });
    await p.evaluate(() => { const x = document.querySelector('#modal.on [data-act="close"], #modal.on .x'); if (x) x.click(); }); await p.waitForTimeout(700);
    const aft = await p.evaluate(() => ({ modal: !!document.querySelector('#modal.on'), tut: Game.S.tut, el: !!document.getElementById('tut'), under: !!document.querySelector('#tut.under') }));
    ok(`처음 시작(maps=${maps}): 낚시 창을 닫으면 안내가 그대로 이어짐`, !aft.modal && aft.tut === tut0 && (!aft.el || !aft.under), JSON.stringify(aft));
    if (out) await p.screenshot({ path: `${out}/new_maps${maps}_360.png` });
    all.push(...errs); await b.close();
  }
  // 2) 열린 뒤: 도전 ▾ 안에 세 항목 · 빨간 점 · 누르면 낚시 창 · 겹침
  for (const maps of [1, 0]) for (const [w, h] of [[360, 640], [390, 780]]) {
    const { b, page: p, errs } = await open(file, { hash: '#vet', maps, w, h }); await toLive(p, 12, 0, 0); await closeAll(p); await p.waitForTimeout(1300); await closeAll(p); await p.waitForTimeout(400);
    let v = await vis(p);
    ok(`maps=${maps} ${w}: 도전 묶음 안 세 항목 (백귀야행 · 저승탑 · 낚시)`, v && v.inPop && v.grp && v.on && v.items.join() === 'btn-parade,btn-tower,btn-fish' && v.txt === '낚시', JSON.stringify(v));
    ok(`maps=${maps} ${w}: 오늘 낚시가 남아 낚시 · 도전 버튼 빨간 점`, v.dot && !v.act && v.gdot && !v.glive, JSON.stringify(v));
    const side0 = await p.evaluate(() => !document.querySelector('#side > #btn-fish')); ok(`maps=${maps} ${w}: 버튼 줄에 따로 선 낚시 버튼 없음`, side0);
    const lay = await p.evaluate(() => {
      const bs = [...document.querySelectorAll('#side > *')].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0).map(e => { const r = e.getBoundingClientRect(); return { id: e.id || e.className, t: Math.round(r.top), b: Math.round(r.bottom), l: Math.round(r.left), r: Math.round(r.right) }; });
      let ov = ''; for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) if (bs[i].t < bs[j].b - 1 && bs[j].t < bs[i].b - 1 && bs[i].l < bs[j].r - 1 && bs[j].l < bs[i].r - 1) ov += bs[i].id + '×' + bs[j].id + ' ';
      const side = document.getElementById('side').getBoundingClientRect(); return { n: bs.length, ov, vw: innerWidth, right: Math.round(side.right) };
    });
    ok(`maps=${maps} ${w}: 버튼 줄 겹침 없음 · 화면 안`, !lay.ov && lay.right <= lay.vw, JSON.stringify(lay));
    if (out) await p.screenshot({ path: `${out}/closed_maps${maps}_${w}.png` });
    await openMenu(p);
    const pop = await p.evaluate(() => {
      const g = document.getElementById('g-chal'), pr = g.querySelector('.mg-pop').getBoundingClientRect();
      const it = [...g.querySelectorAll('.mg-pop > *')].filter(e => e.style.display !== 'none' && !e.hidden).map(e => { const r = e.getBoundingClientRect(), sp = e.querySelector('span'); return { id: e.id, l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), clip: sp.scrollWidth > sp.clientWidth + 1 }; });
      let ov = ''; for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) if (it[i].t < it[j].b - 1 && it[j].t < it[i].b - 1 && it[i].l < it[j].r - 1 && it[j].l < it[i].r - 1) ov += it[i].id + '×' + it[j].id + ' ';
      return { open: g.classList.contains('open'), l: Math.round(pr.left), r: Math.round(pr.right), t: Math.round(pr.top), b: Math.round(pr.bottom), vw: innerWidth, vh: innerHeight, ov, clip: it.some(x => x.clip), it };
    });
    ok(`maps=${maps} ${w}: 펼친 목록이 화면 안 · 항목 겹침 · 글자 잘림 없음`, pop.open && pop.l >= 0 && pop.r <= pop.vw && pop.t >= 0 && pop.b <= pop.vh && !pop.ov && !pop.clip, JSON.stringify(pop));
    ok(`maps=${maps} ${w}: 낚시 항목이 맨 위에 있어 눌림`, (await hitTop(p, '#btn-fish')) === 'top', await hitTop(p, '#btn-fish'));
    if (out) await p.screenshot({ path: `${out}/open_maps${maps}_${w}.png` });
    await p.evaluate(() => document.getElementById('btn-fish').click()); await p.waitForTimeout(700);
    const mo = await p.evaluate(() => { const m = document.querySelector('#modal.on'); return (m ? m.innerText.slice(0, 60) : '') + '|' + document.getElementById('g-chal').classList.contains('open'); });
    ok(`maps=${maps} ${w}: 누르면 낚시 창 · 목록 닫힘`, /낚시|삼도천/.test(mo) && /\|false$/.test(mo), mo); if (out && w === 360) await p.screenshot({ path: `${out}/fish_maps${maps}_${w}.png` }); await closeAll(p);
    // 오늘 낚시를 다 쓰면 낚시 점 없음 · 도전 점은 다른 항목 따라
    await p.evaluate(() => { const f = Fish.st(); f.n = 99; f.ad = 99; BAL.fishEvOn = 0; }); await p.waitForTimeout(1600); v = await vis(p);
    const left = await p.evaluate(() => Fish.left());
    ok(`maps=${maps} ${w}: 오늘 낚시를 다 쓰면 낚시 빨간 점 없음 (도전 점은 다른 항목 따라)`, left <= 0 && v.on && !v.dot && !v.act && !v.glive && v.gdot === v.kids, JSON.stringify(v) + left);
    // 전설 출몰 중이면 빨간 점 + 켜진 모양 + 도전 버튼 테두리
    await p.evaluate(() => { BAL.fishEvOn = 1; const KST = 9 * 3600e3, t = Date.now(), d = new Date(t + KST); window.__tShift = (window.__tShift || 0) + (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 18, 0, 5) - KST - t); }); await p.waitForTimeout(1900); await closeAll(p); await p.waitForTimeout(900); v = await vis(p);
    ok(`maps=${maps} ${w}: 전설 출몰 중이면 낚시 · 도전 빨간 점 + 도전 버튼 밝게`, v.on && v.dot && v.act && v.gdot && v.glive, JSON.stringify(v));
    await p.waitForTimeout(6000); await p.evaluate(() => document.querySelectorAll('.toast').forEach(e => e.remove()));
    { const ct = await tagBox(p, 'chal-t'); ok(`maps=${maps} ${w}: 전설 출몰 중 닫힌 도전 버튼에 '전설 출몰' 꼬리표 (한 줄 · 화면 안 · 안 겹침)`, v.ct === '전설 출몰' && tagOk(ct), JSON.stringify(ct));
      if (out) await p.screenshot({ path: `${out}/live_closed_maps${maps}_${w}.png` }); await openMenu(p);
      const ft = await tagBox(p, 'fish-t'); ok(`maps=${maps} ${w}: 전설 출몰 중 낚시 항목에 '전설 출몰' 꼬리표 (한 줄 · 화면 안)`, v.ft === '전설 출몰' && !!ft && ft.h <= 16 && ft.l >= 0 && ft.r <= ft.vw, JSON.stringify(ft));
      if (out) await p.screenshot({ path: `${out}/live_maps${maps}_${w}.png` }); await shut(p); }
    // 출몰 중이어도 fishEvOn 0 이면 꼬리표 없음 · 다시 켜면 돌아옴
    await p.evaluate(() => { BAL.fishEvOn = 0; }); await p.waitForTimeout(1300); v = await vis(p); ok(`maps=${maps} ${w}: fishEvOn 0 이면 출몰 시간에도 꼬리표 · 밝게 없음`, !v.ft && !v.ct && !v.glive && !v.act, JSON.stringify(v));
    await p.evaluate(() => { BAL.fishEvOn = 1; }); await p.waitForTimeout(1300); v = await vis(p); ok(`maps=${maps} ${w}: fishEvOn 1 로 돌리면 꼬리표 다시 보임`, v.ft === '전설 출몰' && v.ct === '전설 출몰' && v.glive, JSON.stringify(v));
    // 출몰이 끝나면(23:00) 바로 사라짐 · 끝나기 직전(22:59:57)에는 있음
    await toLive(p, 22, 59, 57); await p.waitForTimeout(900); v = await vis(p); const pre = v.ft === '전설 출몰' && v.ct === '전설 출몰';
    await p.waitForTimeout(4600); v = await vis(p); ok(`maps=${maps} ${w}: 출몰이 끝나면(23:00) 꼬리표 · 밝게가 바로 사라짐`, pre && !v.ft && !v.ct && !v.glive && !v.act && !(await tagBox(p, 'chal-t')), JSON.stringify(v) + pre);
    if (out && w === 360) await p.screenshot({ path: `${out}/ended_maps${maps}_${w}.png` });
    await toLive(p, 18, 0, 5); await p.waitForTimeout(1500); await closeAll(p);
    // 화면 숨김 · 백귀야행 중에는 숨김
    for (const c of ['ui-off', 'parading']) { await p.evaluate(c => document.body.classList.add(c), c); await p.waitForTimeout(500); v = await vis(p); const ht = await hitTop(p, '#g-chal .mg-btn'), hf = await hitTop(p, '#btn-fish'); ok(`maps=${maps} ${w}: ${c} 때 도전 · 낚시 숨김 · 눌리지 않음`, (!v.grp || ht !== 'top') && hf !== 'top', JSON.stringify(v) + ht + hf); await p.evaluate(c => document.body.classList.remove(c), c); }
    // 끄기 값: 1.1.1 과 같은 두 항목
    await p.evaluate(() => { BAL.fishBtn = 0; }); await p.waitForTimeout(1300); await openMenu(p); v = await vis(p);
    ok(`maps=${maps} ${w}: fishBtn 0 이면 도전 목록이 두 항목 (백귀야행 · 저승탑)`, !v.on && v.items.join() === 'btn-parade,btn-tower' && !v.glive && !v.ct && !(await tagBox(p, 'chal-t')) && (await hitTop(p, '#btn-fish')) !== 'top', JSON.stringify(v));
    if (out && w === 360) await p.screenshot({ path: `${out}/off_maps${maps}_${w}.png` });
    all.push(...errs); await b.close();
  }
  // 3) 4개 언어 글자
  for (const lang of ['ko', 'en', 'ja', 'zh']) for (const w of [360, 390]) {
    const { b, page: p, errs } = await open(file, { hash: '#vet', maps: 1, w, h: w === 360 ? 640 : 780, lang }); await closeAll(p); await p.waitForTimeout(1500); await closeAll(p); await openMenu(p);
    const t = await p.evaluate(() => { const g = document.getElementById('g-chal'), pr = g.querySelector('.mg-pop').getBoundingClientRect(); const it = [...g.querySelectorAll('.mg-pop > *')].filter(e => e.style.display !== 'none' && !e.hidden).map(e => { const s = e.querySelector('span'), r = s.getBoundingClientRect(); return { id: e.id, txt: s.textContent, clip: s.scrollWidth > s.clientWidth + 1, h: Math.round(r.height), l: Math.round(e.getBoundingClientRect().left), r: Math.round(e.getBoundingClientRect().right) }; }); let ov = false; for (let i = 1; i < it.length; i++) if (it[i].l < it[i - 1].r - 1 && it[i - 1].l < it[i].r - 1) ov = true; return { it, l: Math.round(pr.left), r: Math.round(pr.right), vw: innerWidth, ov, ko: /[가-힣]/.test(g.innerText) }; });
    const f = t.it.find(x => x.id === 'btn-fish');
    ok(`${lang} ${w}: 도전 목록 세 항목 · '${f && f.txt}' 잘림 · 겹침 없음`, t.it.length === 3 && f && { ko: '낚시', en: 'Fishing', ja: '釣り', zh: '钓鱼' }[lang] === f.txt && !t.it.some(x => x.clip) && !t.ov && t.l >= 0 && t.r <= t.vw && (lang === 'ko' || !t.ko), JSON.stringify(t));
    if (out) await p.screenshot({ path: `${out}/lang_${lang}_${w}.png` }); await shut(p);
    await p.evaluate(() => { BAL.fishEvOn = 1; }); await toLive(p, 18, 0, 5); await p.waitForTimeout(1900); await closeAll(p); await p.waitForTimeout(7000); await closeAll(p); await p.evaluate(() => document.querySelectorAll('.toast').forEach(e => e.remove()));
    const want = { ko: '전설 출몰', en: 'Legend Rising', ja: '伝説出現', zh: '传说现身' }[lang];
    const ct = await tagBox(p, 'chal-t'); if (out) await p.screenshot({ path: `${out}/lang_live_closed_${lang}_${w}.png` }); await openMenu(p); const ft = await tagBox(p, 'fish-t');
    const nb = await p.evaluate(() => { const f = document.getElementById('fish-t').getBoundingClientRect(), o = [...document.querySelectorAll('#g-chal .mg-pop > .sbtn')].filter(x => x.id !== 'btn-fish' && x.style.display !== 'none').map(x => x.querySelector('span').getBoundingClientRect()); return o.some(q => f.left < q.right - 1 && q.left < f.right - 1 && f.top < q.bottom - 1 && q.top < f.bottom - 1); });
    ok(`${lang} ${w}: 출몰 중 '${want}' 꼬리표 (도전 버튼 · 낚시 항목) 한 줄 · 화면 안 · 안 겹침`, tagOk(ct) && ct.t === want && !!ft && ft.t === want && ft.h <= 16 && ft.l >= 0 && ft.r <= ft.vw && !nb, JSON.stringify({ ct, ft, nb }));
    if (out) await p.screenshot({ path: `${out}/lang_live_${lang}_${w}.png` }); all.push(...errs); await b.close();
  }
  ok('콘솔 오류 0', all.length === 0, all.slice(0, 3).join(' / '));
  console.log(bad ? `FAIL ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
