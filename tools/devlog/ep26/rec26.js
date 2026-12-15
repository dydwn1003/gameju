// 26편 녹화: 1.1.2 대규모 업데이트 (새 세계 · 지역 · 수집 · 퀘스트 목록 · 즐길 거리 · 낚시 · 우편)
// 시험 페이지(tools/testpage/build.py)로 연다: window.__TEST=1 · mapsOn=1 · 서버 연결 없음
// 누르는 곳은 녹화 화면 안에 노란 고리(tap)로 표시한다
const { open, closeAll, tp, autoReel } = require('./rec_lib');
const fs = require('fs');
const W = ms => new Promise(r => setTimeout(r, ms));
function recorder(page, name) {
  const dir = `rec/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let stop = false, n = 0; const t0 = Date.now();
  const loop = (async () => { while (!stop) { const f = `${dir}/${String(n).padStart(4, '0')}.jpg`; try { await page.screenshot({ path: f, type: 'jpeg', quality: 92 }); n++; } catch (e) {} } })();
  return { async end() { stop = true; await loop; const s = (Date.now() - t0) / 1000; fs.writeFileSync(`${dir}/info.json`, JSON.stringify({ n, s })); console.log(name, n, 'frames', s.toFixed(1), 's'); } };
}
// 광고 표시 · 토스트 숨김 + 누르는 곳 고리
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
// 모달 안 글자로 버튼 찾기
const btn = (re, n = 0) => new Function(`const b=[...document.querySelectorAll('#modal.on button, .overlay button, #rgdrop button')].filter(b=>b.offsetParent&&${re}.test(b.textContent))[${n}];if(!b)return null;b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};`);
const setS = (page, o) => page.evaluate(o => { const S = Game.S; Object.assign(S, o); S.wPack = { seen: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, at: {}, got: {} }; Game.apply(); Game.save(); }, o);
const BASE = { story: { ch: 99, q: 0, intro: true }, souls: 4.2e9, jade: 1280, tickets: 12 };
const FISH = { d: '', n: 0, ad: 0, dex: { pirami: 2, bungeo: 1, mikku: 1, jaga: 1 }, big: { pirami: 12, bungeo: 25, mikku: 14, jaga: 31 }, total: 30 };
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, want = n => !ONLY || ONLY.includes(n);
const pt = (sel) => new Function(`const b=${sel};if(!b)return null;b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};`);
const tabBtn = t => pt(`[...document.querySelectorAll('#modal.on button')].find(b=>b.textContent.trim()==='${t}')`);
const SEC = {
  // H1 마을: 4환 염라대왕 (곧 5환)
  async town(page) { await setS(page, { ...BASE, reborn: 4, rank: 8, souls: 8.6e11, fish: FISH }); await W(3500); await closeAll(page);
    const r = recorder(page, 'town'); await W(5200); await r.end(); },
  // P1 윤회 → 새 세계 도착
  async reborn(page) { await setS(page, { ...BASE, reborn: 0, rank: 8, souls: 3.1e12 }); await W(2500); await closeAll(page);
    const r = recorder(page, 'reborn');
    await W(500); await tap(page, '#tabs [data-tab="rank"]', 900);
    await page.evaluate(() => document.querySelector('[data-act="reborn"]').scrollIntoView({ block: 'center' })); await W(500);
    await tap(page, '[data-act="reborn"]', 900);
    await tap(page, btn('/확인/'), 3800);
    await tap(page, '#rb-go', 500);
    await page.evaluate(() => document.querySelector('#tabs [data-tab="rank"]').click());
    await W(3200); await r.end(); },
  // P1 세계 지도: 지나온 지역 → 지도 → 세계 탭
  async atlas(page) { await setS(page, { ...BASE, reborn: 5, rank: 3 }); await W(2500); await closeAll(page);
    const r = recorder(page, 'atlas');
    await W(400); await tap(page, '#region', 1300);
    await tap(page, '[data-atlas]', 900);
    for (const w of ['삼도천', '황천 숲', '염라전', '나락', '윤회의 바다']) await tap(page, tabBtn(w), 650);
    await W(800); await r.end(); },
  // P2 지역마다 다른 풍경
  async rg(page) { for (const [nm, rb, rk] of [['rg1', 1, 6], ['rg2', 2, 4], ['rg3', 3, 3], ['rg4', 5, 5]]) {
    await setS(page, { ...BASE, reborn: rb, rank: rk }); await W(400);
    const r = recorder(page, nm); await W(2400); await r.end(); await closeAll(page); } },
  // P2 지역 사람 부탁 (머리 위 !)
  async npc(page) { await setS(page, { ...BASE, reborn: 5, rank: 5 }); await W(2500); await closeAll(page);
    const r = recorder(page, 'npc');
    let sp = null; for (let i = 0; i < 20 && !sp; i++) { sp = await page.evaluate(() => Scene.tipSpot('npc')); if (!sp) await W(150); }
    console.log('npc spot', sp); await W(900);
    if (sp) await tap(page, { x: sp.x, y: sp.y + 14 }, 1200);
    if (!(await page.evaluate(() => !!document.querySelector('#modal.on')))) { await tp(page, 'mp_nqo'); await W(1200); }
    await tap(page, btn('/들어줄게요/'), 1500);
    await r.end(); },
  // P2 숨은 장소 (상자): 화면 가운데쯤 오는 지역
  async hide(page) { await setS(page, { ...BASE, reborn: 4, rank: 2 }); await W(2500); await closeAll(page);
    await tp(page, 'mp_rxh'); await W(2000);
    const r = recorder(page, 'hide');
    let sp = null; for (let i = 0; i < 20 && !sp; i++) { sp = await page.evaluate(() => Scene.tipSpot('hide')); if (!sp) await W(150); }
    console.log('hide spot', sp); await W(700);
    if (sp) await tap(page, { x: sp.x, y: sp.y }, 2600);
    await r.end(); },
  // P3 별 버튼 → 수집 → 모두 받기 → 칭호
  async col(page) { await setS(page, { ...BASE, reborn: 1, rank: 8, rsd: {}, ret: null }); await W(2500); await closeAll(page);
    await tp(page, 'mp_cl'); await W(400);
    let r = recorder(page, 'col');
    await W(400); await tap(page, '#btn-goal', 900);
    await tap(page, btn('/보기/', 1), 1200);
    await tap(page, btn('/모두 받기/'), 2400);
    await r.end();
    r = recorder(page, 'title');
    await tap(page, btn('/확인/'), 1600);
    await tap(page, btn('/확인/'), 900);
    await tap(page, '#btn-goal', 700); await tap(page, btn('/보기/', 1), 700);
    await page.evaluate(() => { const m = [...document.querySelectorAll('#modal.on *')].find(e => /칭호 효과/.test(e.textContent) && e.children.length < 4); if (m) m.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    await W(2600); await r.end(); },
  // P4 퀘스트 목록 (탭) → 이동
  async qlist(page) { await setS(page, { ...BASE, reborn: 5, rank: 5 }); await W(2500); await closeAll(page);
    const r = recorder(page, 'qlist');
    await W(300); await tap(page, '#btn-goal', 800);
    await tap(page, btn('/보기/', 2), 1100);
    await tap(page, tabBtn('일일'), 1100);
    await tap(page, tabBtn('미진행'), 1200);
    await tap(page, btn('/이동/', 2), 3200);
    await r.end(); },
  // P5 집무실 수족관 · 뒷산 약방 · 팔열지옥 여덟 문
  async tank(page) { await setS(page, { ...BASE, reborn: 2, rank: 6, fish: FISH, journey: { tank: ['pirami', 'bungeo', 'mikku', 'jaga'], seals: 2, passed: {}, talisman: 0 }, flowers: { mang: 30, lotus: 12 } }); await W(2500); await closeAll(page);
    await page.evaluate(() => UI._poi('office')); await W(2500); await closeAll(page);
    let r = recorder(page, 'tank'); await W(1500); await tap(page, { x: 112, y: 172 }, 2200); await r.end();
    await closeAll(page);
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /나가기/.test(b.textContent)); b && b.click(); }); await W(1500); await closeAll(page);
    await page.evaluate(() => UI._room('mountain')); await W(1200);
    r = recorder(page, 'craft'); await W(900); await tap(page, '.jr-local', 2000); await r.end();
    await closeAll(page); await page.click('#rm-out'); await W(1500); await closeAll(page);
    await page.evaluate(() => UI._room('hell')); await W(1200);
    r = recorder(page, 'gates'); await W(900); await tap(page, '.jr-local', 2000); await r.end();
    await closeAll(page); await page.click('#rm-out'); await W(1500); await closeAll(page); },
  // P6 도전 ▾ → 낚시 (전설 출몰 표시) → 낚시꾼
  async chal(page) { await setS(page, { ...BASE, reborn: 2, rank: 6, fish: FISH }); await W(2000); await closeAll(page);
    await tp(page, 'mp_ev'); await W(1500); await closeAll(page);
    const r = recorder(page, 'chal');
    await W(600); await tap(page, '#g-chal > button', 1600);
    await tap(page, '#btn-fish', 2200);
    await r.end(); await closeAll(page); },
  // P7 낚시: 물고기 한 마리 · NEW / 완벽 표시
  async fish(page) { await setS(page, { ...BASE, reborn: 2, rank: 6, fish: FISH }); await W(2000); await closeAll(page);
    await page.evaluate(() => UI._poi('fisher')); await W(1000);
    const r = recorder(page, 'fish');
    await tap(page, '#fs-go', 200);
    for (let i = 0; i < 100; i++) { await W(80); const t = await page.evaluate(() => document.querySelector('#modal.on')?.textContent || ''); if (/지금 당겨/.test(t)) break; }
    await W(200); await page.click('#fs-pull').catch(() => {}); await autoReel(page);
    for (let i = 0; i < 120; i++) { await W(100); const t = await page.evaluate(() => document.querySelector('#modal.on')?.textContent || ''); if (/NEW|cm/.test(t) && !/멈춰/.test(t)) break; }
    await W(3000); await r.end(); await closeAll(page); },
  // E1 우편: 업데이트 기념 선물 (화면 확인용 시험 데이터 · 서버에 쓰지 않음)
  async mail(page) { await setS(page, { ...BASE, reborn: 2, rank: 6 }); await W(1500); await closeAll(page);
    await page.evaluate(() => { const at = Date.now() - 3600e3; Game.S.created = at - 30 * 864e5; Game.save();
      Board.online = () => true; Board.checkOwner = async () => false; Board.canMail = () => true;
      Board.mails = async () => [{ id: 'up112', title: '대개편 업데이트 기념 선물', body: '새 저승에서 만나요!', at, until: Date.now() + 7 * 864e5, jade: 200, tickets: 10, hours: 2, to: 'old' }]; });
    await page.click('#btn-mail'); await W(900); await page.click('#mh-gen'); await W(1000);
    const r = recorder(page, 'mail'); await W(1300); await tap(page, btn('/^받기$/'), 2600); await r.end(); },
};
(async () => {
  fs.mkdirSync('rec', { recursive: true });
  let { browser, page } = await open('#maps'); await W(2500); await closeAll(page); await prep(page);
  for (const k of Object.keys(SEC)) if (want(k)) await SEC[k](page);
  await browser.close();
  // P6 야간 근무 보고서 (4일 비운 뒤 다시 켜기 · 새로 열어서)
  if (want('report')) {
    ({ browser, page } = await open('#maps')); await W(2500); await closeAll(page); await prep(page);
    await setS(page, { ...BASE, reborn: 3, rank: 5 }); await W(1500); await closeAll(page);
    await tp(page, 'mp_cb'); await W(1200); await page.waitForLoadState(); await W(300);
    await prep(page); await page.addStyleTag({ content: '#tp{display:none!important}#modal.on .acts button em{display:none!important}' }); await W(1800);
    const r = recorder(page, 'report'); await W(3500); await r.end();
    console.log((await page.evaluate(() => (document.querySelector('#modal.on') || {}).innerText || '')).replace(/\n+/g, ' / '));
    await browser.close();
  }
})();
