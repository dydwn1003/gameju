// 26편(디테일) 녹화: 지역 음악 · 혼 밸런스 · 창/버튼 · 낚시 표시 · 번역 · 필드
// 시험 페이지(tools/testpage/build.py)로 연다: window.__TEST=1 · mapsOn=1 · 서버 연결 없음
// 누르는 곳은 녹화 화면 안에 노란 고리(tap)로 표시한다 · 우편(mail)은 26편 녹화(rec26.js)를 그대로 쓴다
const { open, closeAll } = require('./rec_lib');
const fs = require('fs');
const W = ms => new Promise(r => setTimeout(r, ms));
function recorder(page, name) {
  const dir = `rec/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let stop = false, n = 0; const t0 = Date.now();
  const loop = (async () => { while (!stop) { const f = `${dir}/${String(n).padStart(4, '0')}.jpg`; try { await page.screenshot({ path: f, type: 'jpeg', quality: 92 }); n++; } catch (e) {} } })();
  return { async end() { stop = true; await loop; const s = (Date.now() - t0) / 1000; fs.writeFileSync(`${dir}/info.json`, JSON.stringify({ n, s })); console.log(name, n, 'frames', s.toFixed(1), 's'); } };
}
const CSS = `#fev-ad em,#btn-boost em,.sbtn em{display:none!important}#toasts{display:none!important}
.__tap{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border:4px solid #ffe14a;border-radius:50%;pointer-events:none;z-index:2147483647;animation:__tp .7s ease-out forwards;box-shadow:0 0 14px #ffe14a,inset 0 0 10px #ffe14a}
@keyframes __tp{0%{transform:scale(.35);opacity:1}100%{transform:scale(1.6);opacity:0}}`;
async function prep(page) {
  await page.addStyleTag({ content: CSS });
  await page.evaluate(() => { document.querySelectorAll('body > button').forEach(b => { if (b.textContent.trim() === '🛠') b.remove(); }); BAL.worldPackOn = 0; });
}
async function tap(page, target, after = 600) {
  const p = typeof target === 'string' ? await page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, target)
    : typeof target === 'function' ? await page.evaluate(target) : target;
  if (!p) { console.log('NO TARGET', String(target).slice(0, 120)); return false; }
  await page.evaluate(p => { const d = document.createElement('div'); d.className = '__tap'; d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 800); }, p);
  await W(280); await page.mouse.click(p.x, p.y); await W(after); return true;
}
const pt = (sel) => new Function(`const b=${sel};if(!b)return null;b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};`);
const btn = (re, n = 0) => pt(`[...document.querySelectorAll('#modal.on button, .overlay button, #rgdrop button')].filter(b=>b.offsetParent&&${re}.test(b.textContent))[${n}]`);
const setS = (page, o) => page.evaluate(o => { const S = Game.S; Object.assign(S, o); S.wPack = { seen: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, at: {}, got: {} }; Game.apply(); Game.save(); }, o);
const BASE = { story: { ch: 99, q: 0, intro: true }, souls: 4.2e9, jade: 1280, tickets: 12 };
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, want = n => !ONLY || ONLY.includes(n);
const go = (page, w, i) => page.evaluate(([w, i]) => { Game.mapGo(w, i); UI.render && UI.render(); }, [w, i]);
const SEC = {
  // H1 · E1 새 세계 필드
  async field(page) { await setS(page, { ...BASE, reborn: 5, rank: 5 }); await W(3000); await closeAll(page);
    const r = recorder(page, 'field'); await W(7000); await r.end(); },
  // P1 지역 이름표 → 목록 → 이동 (지역 이름 · 음악이 바뀜) 두 번
  async move(page) { await setS(page, { ...BASE, reborn: 5, rank: 8 }); await W(2500); await closeAll(page);
    const r = recorder(page, 'move');
    await W(500); await tap(page, '#region', 900);
    await tap(page, pt(`document.querySelector('[data-mgo="5_2"]')`), 3000); await closeAll(page);
    await tap(page, '#region', 1000);
    await tap(page, pt(`document.querySelector('[data-mgo="5_4"]')`), 3000);
    await r.end(); },
  // P3 걷기 힘든 지역 (3세계 4번)
  async hard(page) { await setS(page, { ...BASE, reborn: 5, rank: 8 }); await W(1500); await closeAll(page);
    await go(page, 3, 3); await W(3000); await closeAll(page);
    const r = recorder(page, 'hard'); await W(5000); await r.end(); },
  // P4 지역 목록: 다른 창 없이 깔끔하게 → 다른 세계 펼쳐 이동
  async rglist(page) { await setS(page, { ...BASE, reborn: 5, rank: 8 }); await W(1500); await closeAll(page);
    await go(page, 5, 5); await W(2500); await closeAll(page);
    const r = recorder(page, 'rglist');
    await W(500); await tap(page, '#region', 1200);
    await tap(page, pt(`document.querySelector('[data-mw="4"]')`), 900);
    await tap(page, pt(`document.querySelector('[data-mgo="4_4"]')`), 2400);
    await r.end(); },
  // P5 낚시: 처음 잡는 물고기를 칸 한가운데서 멈춰 '완벽' → NEW · 완벽 표시 (둘 다 나올 때까지 다시)
  async fish(page) {
    for (let a = 0; a < 12; a++) {
      await setS(page, { ...BASE, reborn: 2, rank: 6, fish: { d: '', n: 0, ad: 0, dex: {}, big: {}, total: 0 } }); await W(1200); await closeAll(page);
      await page.evaluate(() => UI._poi('fisher')); await W(1000);
      const r = recorder(page, 'fish');
      await tap(page, '#fs-go', 200);
      for (let i = 0; i < 100; i++) { await W(60); const t = await page.evaluate(() => document.querySelector('#modal.on')?.textContent || ''); if (/지금 당겨/.test(t)) break; }
      await W(150); await page.click('#fs-pull').catch(() => {});
      await page.evaluate(() => { clearInterval(window.__ar); let cd = 0;
        window.__ar = setInterval(() => { const z = document.getElementById('fs-zone'), m = document.getElementById('fs-mk'), b = document.getElementById('fs-pull');
          if (!z || !m || !b || !/멈춰/.test(b.textContent) || Date.now() < cd) return;
          const zl = parseFloat(z.style.left), zw = parseFloat(z.style.width), ml = parseFloat((m.style.left.match(/calc\(([\d.]+)%/) || m.style.left.match(/([\d.]+)%/) || [0, -99])[1]);
          if (Math.abs(ml - (zl + zw / 2)) <= zw * 0.08) { b.click(); cd = Date.now() + 350; } }, 2); });
      let ok = false;
      for (let i = 0; i < 150; i++) { await W(80); const s = await page.evaluate(() => ({ t: document.querySelector('#modal.on')?.textContent || '', pf: !!document.querySelector('#modal.on .fs-tag.pf'), nw: !!document.querySelector('#modal.on .fs-tag.new') }));
        if (s.pf && s.nw) { ok = true; break; } if (/놓쳤|달아났|늦었/.test(s.t) || (/NEW|cm/.test(s.t) && !/멈춰/.test(s.t) && i > 30)) break; }
      await W(ok ? 3000 : 200); await r.end(); await page.evaluate(() => clearInterval(window.__ar));
      console.log('fish try', a, ok); await closeAll(page);
      if (ok) break;
    } },
  // P6 같은 창(퀘스트 목록)을 한국어 → English → 日本語 → 中文 으로
  async lang(page) { await setS(page, { ...BASE, reborn: 5, rank: 5 }); await W(2000); await closeAll(page);
    await page.click('#btn-goal'); await W(800);
    await page.evaluate(() => { const b = [...document.querySelectorAll('#modal.on button')].filter(b => /보기/.test(b.textContent))[2]; b && b.click(); }); await W(1000);
    await page.evaluate(() => { const b = [...document.querySelectorAll('#modal.on button')].find(b => b.textContent.trim() === '일일'); b && b.click(); }); await W(800);
    const r = recorder(page, 'lang'); await W(1200);
    for (const l of ['en', 'ja', 'zh']) { await page.evaluate(l => I18N.choose(l), l); await W(1300); }
    await r.end(); await page.evaluate(() => I18N.choose('ko')); await W(500); await closeAll(page); },
};
(async () => {
  fs.mkdirSync('rec', { recursive: true });
  const { browser, page } = await open('#maps'); await W(2500); await closeAll(page); await prep(page);
  await page.evaluate(() => I18N.choose('ko'));
  for (const k of Object.keys(SEC)) if (want(k)) await SEC[k](page);
  await browser.close();
})();
