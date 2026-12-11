// 지역 대개편 확인 · 홍보용 캡처: node shots.js <game.html> <출력 폴더> [all|click|fish|p|npc|w|lang]
// 세계 고르기: RB=1 node shots.js ... (환 번호, 기본 0 · 1환 이상은 지역 9곳 모두 새 지역)
// game.html 은 mk.py 로 만든 시험 페이지 (window.__TEST=1 · 서버 저장 없음 · 시험 패널/크리스마스 숨김)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const { closeAll } = require('./rec_lib.js');
const [, , PAGE, OUT, ONLY0] = process.argv; const ONLY = ONLY0 || 'all';
const HIDE = `#tp{display:none!important}[data-bait="y"],#fev-again-y,#fev-shop{display:none!important}`;
const want = k => ONLY === 'all' || ONLY === k;
const RB = +(process.env.RB || 0), I0 = RB ? 0 : 1;   // 0환은 첫 지역(원래 마을)이 그대로라 1부터
const NPC_PICK = RB ? [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0], [5, 1], [6, 1], [7, 0], [8, 0]] : [[1, 0], [2, 1], [3, 0], [4, 3], [5, 0], [6, 0], [7, 1], [8, 0]];
const LANG_PICK = RB ? [[8, 0], [1, 1], [4, 1]] : [[6, 0], [2, 1], [5, 1]];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { window.__TEST = 1; try { if (!sessionStorage.getItem('c0')) { localStorage.clear(); sessionStorage.setItem('c0', 1); } } catch (e) {} });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => { errs.push(e.message); console.log('PAGEERR', e.message); });
  await page.goto('file://' + path.resolve(PAGE) + '#vet'); await page.waitForTimeout(2500);
  await page.addStyleTag({ content: HIDE });
  await page.evaluate(() => { document.querySelectorAll('body > button').forEach(b => { if (b.textContent.trim() === '🛠') b.remove(); }); Winter.active = () => false; Scene.setXmas(false); BAL.mapsOn = 1; });
  await closeAll(page, 10);
  const go = async (i, near) => { await page.evaluate(([i, near, rb]) => { Game.S.rank = i; Game.S.reborn = rb; Game.apply(); const t = Scene._t(); if (near) { t.reaper.x = near[0]; t.reaper.y = near[1]; } else { const b = t.POIS.find(p => p.id === 'board'); t.reaper.x = b.x + b.w / 2 + 14; t.reaper.y = b.y + b.h + 26; } }, [i, near, RB]); await page.waitForTimeout(1600); await closeAll(page, 4); };
  const shot = async (f, clip) => { await page.screenshot(Object.assign({ path: path.join(OUT, f) }, clip ? { clip } : {})); console.log('shot', f); };
  const toScreen = (wx, wy) => page.evaluate(([wx, wy]) => { const t = Scene._t(), cv = document.querySelector('canvas'), r = cv.getBoundingClientRect(), s = r.width / 195; return { x: r.left + (wx - t.camX) * s, y: r.top + (wy - t.camY) * s, top: document.elementFromPoint(r.left + (wx - t.camX) * s, r.top + (wy - t.camY) * s) === cv }; }, [wx, wy]);
  // 1) 모든 시설 · 사람 눌러 보기
  if (want('click')) for (let i = I0; i <= 8; i++) {
    await go(i);
    const ids = await page.evaluate(() => { const t = Scene._t(); return t.POIS.filter(p => p.id !== 'garden' && p.id !== 'office').map(p => 'P:' + p.id).concat(t.NPCS.filter(n => !n.cond && n.id !== 'kkachi').map(n => 'N:' + n.id)); });
    const row = [];
    for (const id of ids) {
      const [k, nm] = id.split(':');
      await page.evaluate(([k, nm]) => { const t = Scene._t(); if (k === 'P') { Scene.focus(nm); return; } const n = t.NPCS.find(q => q.id === nm); t.reaper.x = n.x + 30; t.reaper.y = n.y + 30; }, [k, nm]);
      await page.waitForTimeout(k === 'P' ? 400 : 1600);
      const wp = await page.evaluate(([k, nm]) => { const t = Scene._t(); if (k === 'P') { const p = t.POIS.find(q => q.id === nm); return [p.x + p.w / 2, p.y + p.h / 2]; } const n = t.NPCS.find(q => q.id === nm); return [n.x, n.y - 8]; }, [k, nm]);
      const c = await toScreen(wp[0], wp[1]);
      const before = await page.evaluate(() => [Scene.inOffice && Scene.inOffice(), Scene.inRoom && Scene.inRoom()].join());
      await page.mouse.click(c.x, c.y); await page.waitForTimeout(600);
      const res = await page.evaluate(() => { const m = document.querySelector('#modal.on, #promo.on, .sheet.on'); return m ? m.textContent.trim().replace(/\s+/g, ' ').slice(0, 22) : ([Scene.inOffice && Scene.inOffice(), Scene.inRoom && Scene.inRoom()].join() + ''); });
      row.push(`${id}${c.top ? '' : '(덮임)'}=${res === before ? '반응없음' : res}`);
      await closeAll(page, 4);
      await page.evaluate(() => { try { if (Scene.inOffice && Scene.inOffice()) Scene.exitOffice(); if (Scene.inRoom && Scene.inRoom()) Scene.exitRoom(); } catch (e) {} });
      await page.waitForTimeout(300); await closeAll(page, 3);
    }
    console.log('R' + (i + 1), row.join(' | '));
  }
  // 2) 낚시: 찌가 물(용암) 위에 뜨는지
  if (want('fish')) for (let i = I0; i <= 8; i++) { await go(i); await page.evaluate(() => Scene.fishOn()); await page.waitForTimeout(1500); await page.screenshot({ path: path.join(OUT, '_fish' + (i + 1) + '.png'), clip: { x: 0, y: 60, width: 405, height: 560 }, scale: 'css' }); await page.evaluate(() => Scene.fishOff && Scene.fishOff()); await page.waitForTimeout(300); await closeAll(page, 3); }
  // 3) 백귀야행
  if (want('p')) for (const [i, n] of [[1, '1'], [6, '2']]) { await go(i); await page.evaluate(() => Scene.config({ parade: true })); for (let k = 0; k < 60; k++) { await page.waitForTimeout(250); const n = await page.evaluate(() => Scene.ghostsOnScreen().filter(q => q.x > 40 && q.x < 365 && q.y > 260 && q.y < 640).length); if (k > 12 && n >= 7) break; } await shot('parade' + n + '.png'); await page.evaluate(() => Scene.config({ parade: false })); await page.waitForTimeout(500); }
  // 4) 지역 사람 가까이 + 말 건 창
  if (want('npc')) for (const [i, k] of NPC_PICK) {
    const n = await page.evaluate(([i, k, rb]) => { const N = WORLDS[rb][i].npcs, L = N[Math.min(k, N.length - 1)]; return [L[1] * 16, L[2] * 16]; }, [i, k, RB]);
    await go(i, [n[0] + 26, n[1] + 22]); await page.waitForTimeout(600);
    const c = await toScreen(n[0], n[1] - 8);
    await shot(`npc_r${i + 1}.png`, { x: Math.max(0, Math.min(405 - 300, c.x - 150)), y: Math.max(0, c.y - 200), width: 300, height: 300 });
    await page.mouse.click(c.x, c.y); await page.waitForTimeout(700); await shot(`npc_r${i + 1}_talk.png`); await closeAll(page, 4);
  }
  // 5) 원귀 8종 한 장 (크게 · 이름)
  if (want('w')) {
    const d = await page.evaluate((rb) => { const Z = 6, cw = 150, ch = 210, c = document.createElement('canvas'); const NW = rb >= 5 ? 9 : 8, NC = rb >= 5 ? 3 : 4; c.width = cw * NC + 40; c.height = ch * Math.ceil(NW / NC) + 110; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      x.fillStyle = '#14101c'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#ffd34a'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.fillText(rb >= 5 ? '윤회의 바다 원귀 9종' : rb >= 4 ? '나락 원귀 8종' : rb >= 3 ? '염라전 원귀 8종' : rb >= 2 ? '황천 숲 원귀 8종' : rb ? '삼도천 원귀 8종' : '지역별 원귀 8종', c.width / 2, 46);
      const RN = rb >= 5 ? ['구름 모래 해변', '산호 용궁 문', '해파리 등불 바다', '고래 등 섬', '별모래 섬', '무지개 호수', '천도복숭아 정원', '은하수 오작교', '윤회의 문'] : rb >= 4 ? ['도산 칼숲', '한빙 동굴', '독사 구렁', '톱니 골짜기', '메아리 협곡 · 지장 연화대', '무쇠 대장간', '흑암 동굴', '아귀 잔치마당'] : rb >= 3 ? ['천만 권 서고', '명부 접수 광장', '저승 옥사', '명패 회랑', '명부 재판정 · 용상 대전', '업의 저울 광장', '등롱 야시장', '저승사자 연무장'] : rb >= 2 ? ['저승꽃 숲길', '버섯 늪', '거미줄 고목숲', '반딧불 동굴', '구미호 사당 · 정령 성역', '이끼 폐사찰', '뿌리 지하계곡', '황금 은행숲'] : rb ? ['갈대 강어귀', '노을 징검다리', '안개 선착장 · 피안교', '연등 수상마을', '달빛 폭포골', '얼음 여울', '핏빛 늪', '거울 호수'] : ['도깨비 저잣거리', '구름재 고갯길', '대숲 연못', '삼도천 나루', '억새 들판', '귀문관', '화탕지옥', '염라궁'];
      for (let v = 0; v < NW; v++) { const vv = v + Math.min(rb, 5) * 8, im = Scene._wr(vv, 0), cx = 20 + (v % NC) * cw + cw / 2, cy = 70 + Math.floor(v / NC) * ch; x.fillStyle = '#211a2c'; x.fillRect(cx - cw / 2 + 6, cy, cw - 12, ch - 12); x.drawImage(im, Math.round(cx - im.width * Z / 2), cy + 12, im.width * Z, im.height * Z); x.fillStyle = '#fff'; x.font = 'bold 22px sans-serif'; x.fillText(Scene._wrName[vv], cx, cy + ch - 46); x.fillStyle = '#a89ac0'; x.font = '15px sans-serif'; x.fillText(RN[v], cx, cy + ch - 24); }
      return c.toDataURL(); }, RB);
    fs.writeFileSync(path.join(OUT, 'wraiths.png'), Buffer.from(d.split(',')[1], 'base64')); console.log('shot wraiths.png');
  }
  // 6) 4개 언어: 지역 사람 말 건 창 글자 잘림
  if (want('lang')) for (const lg of ['en', 'ja', 'zh']) {
    await page.evaluate(lg => { I18N.choose(lg); }, lg); await page.waitForTimeout(500);
    for (const [i, k] of LANG_PICK) {
      const n = await page.evaluate(([i, k, rb]) => { const L = WORLDS[rb][i].npcs[k]; return [L[1] * 16, L[2] * 16]; }, [i, k, RB]);
      await go(i, [n[0] + 26, n[1] + 22]); const c = await toScreen(n[0], n[1] - 8); await page.mouse.click(c.x, c.y); await page.waitForTimeout(700);
      const ov = await page.evaluate(() => { const m = document.querySelector('#modal.on'); if (!m) return 'no modal'; return [...m.querySelectorAll('h2,p,button')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 20)).join(',') || 'ok'; });
      console.log('lang', lg, i + 1, ov); await page.screenshot({ path: path.join(OUT, `_lang_${lg}_r${i + 1}.png`), scale: 'css' }); await closeAll(page, 4);
    }
    await page.evaluate(() => { I18N.choose('ko'); });
  }
  console.log('errors', errs.length);
  await browser.close();
})();
