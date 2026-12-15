// 26편 녹화 (1.1.2 업데이트 · 작은 것까지 챙긴 이야기)
// 시험 페이지(tools/testpage/build.py)로 연다: window.__TEST=1 · mapsOn=1 · 서버 연결 없음 · 서버에 아무것도 쓰지 않음
// 누르는 곳은 녹화 화면 안에 노란 고리(tap)로 표시 · 강조 네모 좌표(405×720)와 장면 안 시각(mark)은 rec/rects.json 에 저장
const { open, closeAll, tp } = require('./rec_lib');
const fs = require('fs');
const W = ms => new Promise(r => setTimeout(r, ms));
const R = fs.existsSync('rec/rects.json') ? JSON.parse(fs.readFileSync('rec/rects.json', 'utf8')) : {};
const saveR = () => fs.writeFileSync('rec/rects.json', JSON.stringify(R, null, 1));
function recorder(page, name) {
  const dir = `rec/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let stop = false, n = 0; const t0 = Date.now(); R[name] = {};
  const loop = (async () => { while (!stop) { const f = `${dir}/${String(n).padStart(4, '0')}.jpg`; try { await page.screenshot({ path: f, type: 'jpeg', quality: 92 }); n++; } catch (e) {} } })();
  return {
    mark(k) { R[name]['t_' + k] = (Date.now() - t0) / 1000; },
    async rect(k, fn) { const v = await page.evaluate(fn); R[name][k] = v; if (!v) console.log('NO RECT', name, k); return v; },
    async end() { stop = true; await loop; const s = (Date.now() - t0) / 1000; R[name].n = n; R[name].s = s; fs.writeFileSync(`${dir}/info.json`, JSON.stringify({ n, s })); saveR(); console.log(name, n, 'frames', s.toFixed(1), 's'); }
  };
}
const BX = "const bx=e=>{if(typeof e==='string')e=document.querySelector(e);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.x*10)/10,Math.round(r.y*10)/10,Math.round(r.width*10)/10,Math.round(r.height*10)/10];};";
const F = body => new Function(BX + body);
// 광고 표시 · 토스트 숨김 + 누르는 곳 고리
const CSS = `#fev-ad em,#btn-boost em,.sbtn em{display:none!important}#toasts{display:none!important}
.__tap{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border:4px solid #ffe14a;border-radius:50%;pointer-events:none;z-index:2147483647;animation:__tp .7s ease-out forwards;box-shadow:0 0 14px #ffe14a,inset 0 0 10px #ffe14a}
@keyframes __tp{0%{transform:scale(.35);opacity:1}100%{transform:scale(1.6);opacity:0}}`;
async function prep(page) {
  await page.addStyleTag({ content: CSS });
  await page.evaluate(() => { document.querySelectorAll('body > button').forEach(b => { if (b.textContent.trim() === '🛠') b.remove(); }); BAL.worldPackOn = 0; I18N.choose && I18N.choose('ko'); });
}
async function tap(page, target, after = 600) {
  const p = typeof target === 'string' ? await page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, target)
    : typeof target === 'function' ? await page.evaluate(target) : target;
  if (!p) { console.log('NO TARGET', String(target).slice(0, 140)); return false; }
  await page.evaluate(p => { const d = document.createElement('div'); d.className = '__tap'; d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 800); }, p);
  await W(280); await page.mouse.click(p.x, p.y); await W(after); return true;
}
const pt = sel => new Function(`const b=${sel};if(!b)return null;b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};`);
const btn = (re, n = 0) => pt(`[...document.querySelectorAll('#modal.on button, .overlay button, #rgdrop button')].filter(b=>b.offsetParent&&${re}.test(b.textContent))[${n}]`);
const tabBtn = t => pt(`[...document.querySelectorAll('#modal.on button')].find(b=>b.textContent.trim()==='${t}')`);
const setS = (page, o) => page.evaluate(o => { const S = Game.S; Object.assign(S, o); S.name = '저승이'; S.nickSet = true; S.wPack = { seen: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, at: {}, got: {} }; Game.apply(); Game.save(); }, o);
const go = (page, w, i) => page.evaluate(([w, i]) => { Game.mapGo(w, i); UI.render && UI.render(); }, [w, i]);
const BASE = { story: { ch: 99, q: 0, intro: true }, souls: 4.2e9, jade: 1280, tickets: 12 };
const FISH = { d: '', n: 0, ad: 0, dex: { pirami: 2, bungeo: 1, mikku: 1, jaga: 1 }, big: { pirami: 12, bungeo: 25, mikku: 14, jaga: 31 }, total: 30 };
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, want = n => !ONLY || ONLY.includes(n);
// 가장 짧은 글자 요소 (모달 안)
const shortest = re => `const e=[...document.querySelectorAll('#modal.on *')].filter(x=>x.offsetParent&&${re}.test(x.textContent)).sort((a,b)=>a.textContent.length-b.textContent.length)[0];return bx(e);`;
const SEC = {
  // H1 · E1 새 세계 필드
  async field(page) { await setS(page, { ...BASE, reborn: 5, rank: 5 }); await W(3000); await closeAll(page);
    const r = recorder(page, 'field'); await W(7000); await r.end(); },
  // P1 곧 5환: 4환 염라대왕
  async town(page) { await setS(page, { ...BASE, reborn: 4, rank: 8, souls: 8.6e11, fish: FISH }); await W(3500); await closeAll(page);
    const r = recorder(page, 'town');
    await r.rect('rank', F("const e=[...document.querySelectorAll('body *')].filter(x=>x.offsetParent&&x.children.length===0&&/4환|염라대왕/.test(x.textContent)&&!x.closest('#modal')).sort((a,b)=>a.getBoundingClientRect().y-b.getBoundingClientRect().y)[0];return bx(e);"));
    await W(5000); await r.end(); },
  // P1 윤회 → 새 세계(삼도천) 도착
  async reborn(page) { await setS(page, { ...BASE, reborn: 0, rank: 8, souls: 3.1e12 }); await W(2500); await closeAll(page);
    const r = recorder(page, 'reborn');
    await W(400); await tap(page, '#tabs [data-tab="rank"]', 800);
    await page.evaluate(() => document.querySelector('[data-act="reborn"]').scrollIntoView({ block: 'center' })); await W(400);
    await tap(page, '[data-act="reborn"]', 800);
    await tap(page, btn('/확인/'), 3600);
    await tap(page, '#rb-go', 500); r.mark('arrive');
    await page.evaluate(() => document.querySelector('#tabs [data-tab="rank"]').click());
    await W(3000); await r.rect('region', F("return bx('#region');")); await r.end(); },
  // P1 지나온 지역 → 지도 → 세계 탭
  async atlas(page) { await setS(page, { ...BASE, reborn: 5, rank: 3 }); await W(2500); await closeAll(page);
    const r = recorder(page, 'atlas');
    await W(300); await tap(page, '#region', 1100);
    await tap(page, '[data-atlas]', 800); r.mark('map');
    await r.rect('tabs', F("const bs=[...document.querySelectorAll('#modal.on button')].filter(b=>/삼도천|황천 숲|염라전|나락|윤회의 바다/.test(b.textContent.trim())&&b.textContent.trim().length<8);if(!bs.length)return null;const a=bs[0].getBoundingClientRect(),z=bs[bs.length-1].getBoundingClientRect();const x=Math.min(a.x,z.x),y=Math.min(a.y,z.y);return [x,y,Math.max(a.right,z.right)-x,Math.max(a.bottom,z.bottom)-y];"));
    for (const w of ['삼도천', '황천 숲', '염라전', '나락', '윤회의 바다']) await tap(page, tabBtn(w), 600);
    await W(700); await r.end(); },
  // P1 지역 이름표 → 목록 → 이동 (지역 이름 · 음악이 바뀜) 두 번
  async move(page) { await setS(page, { ...BASE, reborn: 5, rank: 8 }); await W(2500); await closeAll(page);
    const r = recorder(page, 'move');
    await r.rect('region', F("return bx('#region');"));
    await W(400); await tap(page, '#region', 800);
    await tap(page, pt(`document.querySelector('[data-mgo="5_2"]')`), 300); r.mark('go1'); await W(2400); await closeAll(page);
    await r.rect('region2', F("return bx('#region');"));
    await tap(page, '#region', 800);
    await tap(page, pt(`document.querySelector('[data-mgo="5_4"]')`), 300); r.mark('go2'); await W(2600);
    await r.rect('region3', F("return bx('#region');"));
    await r.end(); },
  // P2 걷기 힘든 지역 (3세계 4번)
  async hard(page) { await setS(page, { ...BASE, reborn: 5, rank: 8 }); await W(1500); await closeAll(page);
    await go(page, 3, 3); await W(3000); await closeAll(page);
    const r = recorder(page, 'hard'); await W(6500); await r.end(); },
  // P3 별 버튼 → (일일 퀘스트 · 수집 · 퀘스트 목록) → 퀘스트 목록 → 이동 → 도착
  async qlist(page) { await setS(page, { ...BASE, reborn: 5, rank: 5 }); await W(2500); await closeAll(page);
    const r = recorder(page, 'qlist');
    await r.rect('star', F("return bx('#btn-goal');"));
    await W(1600); await tap(page, '#btn-goal', 700); r.mark('menu');
    await r.rect('rows', F("const bs=[...document.querySelectorAll('#modal.on button')].filter(b=>b.offsetParent&&/보기/.test(b.textContent));return bs.slice(0,3).map(b=>bx(b.closest('.qrow,.row,.pbox')||b.parentElement));"));
    await W(2600); await tap(page, btn('/보기/', 2), 900); r.mark('list');
    await tap(page, tabBtn('일일'), 900);
    await tap(page, tabBtn('미진행'), 700);
    await r.rect('go', F("const b=[...document.querySelectorAll('#modal.on button')].filter(b=>b.offsetParent&&/이동/.test(b.textContent))[2];if(b)b.scrollIntoView({block:'nearest'});return bx(b);"));
    r.mark('gotap'); await tap(page, btn('/이동/', 2), 300); r.mark('arrive'); await W(2800);
    await r.end(); },
  // P4 18:00 · 도전 ▾ → 낚시 (전설 출몰 표시) → 낚시꾼 창
  async chal(page) { await setS(page, { ...BASE, reborn: 2, rank: 6, fish: FISH }); await W(2000); await closeAll(page);
    await tp(page, 'mp_ev'); await W(1500); await closeAll(page);
    const r = recorder(page, 'chal');
    await r.rect('chal', F("return bx('#g-chal > button');"));
    await W(1800); await tap(page, '#g-chal > button', 300); r.mark('menu'); await W(700);
    await r.rect('fish', F("return bx('#btn-fish');"));
    await W(1300); await tap(page, '#btn-fish', 300); r.mark('fisher'); await W(900);
    await r.rect('ev', F("const e=[...document.querySelectorAll('#modal.on button')].find(b=>/전설 출몰/.test(b.textContent));return bx(e);"));
    await W(1600); await tap(page, btn('/전설 출몰/'), 300); r.mark('live'); await W(900);
    await r.rect('time', F(shortest('/18:00/')));
    await r.rect('clk', F("const e=document.querySelector('#fev-clk');return bx(e&&e.parentElement);"));
    console.log((await page.evaluate(() => (document.querySelector('#modal.on') || {}).innerText || '')).replace(/\n+/g, ' / ').slice(0, 400));
    await W(2600); await r.end(); await closeAll(page); },
  // P5 낚시: 처음 잡는 물고기를 칸 한가운데서 멈춰 '완벽' → 한 마리 · NEW · 완벽 (둘 다 나올 때까지 다시)
  async fish(page) {
    for (let a = 0; a < 12; a++) {
      await setS(page, { ...BASE, reborn: 2, rank: 6, fish: { d: '', n: 0, ad: 0, dex: {}, big: {}, total: 0 } }); await W(1200); await closeAll(page);
      await page.evaluate(() => UI._poi('fisher')); await W(1000);
      const r = recorder(page, 'fish');
      await tap(page, '#fs-go', 200);
      for (let i = 0; i < 100; i++) { await W(60); const t = await page.evaluate(() => document.querySelector('#modal.on')?.textContent || ''); if (/지금 당겨/.test(t)) break; }
      await W(150); await page.click('#fs-pull').catch(() => {}); r.mark('reel');
      await page.evaluate(() => { clearInterval(window.__ar); let cd = 0;
        window.__ar = setInterval(() => { const z = document.getElementById('fs-zone'), m = document.getElementById('fs-mk'), b = document.getElementById('fs-pull');
          if (!z || !m || !b || !/멈춰/.test(b.textContent) || Date.now() < cd) return;
          const zl = parseFloat(z.style.left), zw = parseFloat(z.style.width), ml = parseFloat((m.style.left.match(/calc\(([\d.]+)%/) || m.style.left.match(/([\d.]+)%/) || [0, -99])[1]);
          if (Math.abs(ml - (zl + zw / 2)) <= zw * 0.08) { b.click(); cd = Date.now() + 350; } }, 2); });
      let ok = false;
      for (let i = 0; i < 150; i++) { await W(80); const s = await page.evaluate(() => ({ t: document.querySelector('#modal.on')?.textContent || '', pf: !!document.querySelector('#modal.on .fs-tag.pf'), nw: !!document.querySelector('#modal.on .fs-tag.new') }));
        if (s.pf && s.nw) { ok = true; break; } if (/놓쳤|달아났|늦었/.test(s.t) || (/NEW|cm/.test(s.t) && !/멈춰/.test(s.t) && i > 30)) break; }
      if (ok) { r.mark('done'); await W(300);
        await r.rect('art', F("const a=[...document.querySelectorAll('#modal.on canvas, #modal.on img')].filter(x=>x.offsetParent).sort((a,b)=>b.getBoundingClientRect().width*b.getBoundingClientRect().height-a.getBoundingClientRect().width*a.getBoundingClientRect().height)[0];return bx(a);"));
        await r.rect('tags', F("const a=document.querySelector('#modal.on .fs-tag.new'),b=document.querySelector('#modal.on .fs-tag.pf');if(!a||!b)return null;const A=a.getBoundingClientRect(),B=b.getBoundingClientRect();const x=Math.min(A.x,B.x),y=Math.min(A.y,B.y);return [x,y,Math.max(A.right,B.right)-x,Math.max(A.bottom,B.bottom)-y];")); }
      await W(ok ? 3200 : 200); await r.end(); await page.evaluate(() => clearInterval(window.__ar));
      console.log('fish try', a, ok); await closeAll(page);
      if (ok) break;
    } },
  // P6 주간 순위: 예시 데이터(화면 안 가짜 · 실제 유저 닉네임 아님) · 주간 원귀 → 주간 콤보
  async rank(page) { await setS(page, { ...BASE, reborn: 3, rank: 6 }); await W(1500); await closeAll(page);
    await page.evaluate(() => {
      const NM = ['달빛차사', '새벽등불', '먹구름', '초록부적', '고구마차사', '반딧불', '수습이', '연꽃잎'];
      Board.online = () => true;
      Board.weekTop = async by => { const base = by === 'wc' ? 412 : 3860; const rows = NM.map((n, i) => ({ id: 'ex' + i, name: n, nick: n, rb: 5 - (i % 4), rank: 8 - (i % 3), kind: i % 2 ? 'b' : 'a', lv: 300 - i * 20, [by]: Math.round(base * Math.pow(0.86, i)), wc: Math.round(412 * Math.pow(0.86, i)), ww: Math.round(3860 * Math.pow(0.86, i)), dc: '' }));
        return { rows, my: 14, total: 268 }; };
    });
    const r = recorder(page, 'rank');
    await page.evaluate(() => UI._rank('ww')); await W(900);
    await r.rect('tabs', F("const a=document.querySelector('[data-rkby=\"wc\"]'),b=document.querySelector('[data-rkby=\"ww\"]');if(!a||!b)return null;const A=a.getBoundingClientRect(),B=b.getBoundingClientRect();return [A.x,A.y,B.right-A.x,A.height];"));
    await r.rect('week', F("return bx(document.querySelector('#modal.on .rk-week span'));"));
    await r.rect('list', F("return bx('#rk-list');"));
    await W(2600); await tap(page, '[data-rkby="wc"]', 300); r.mark('wc'); await W(900);
    await r.rect('week2', F("return bx(document.querySelector('#modal.on .rk-week span'));"));
    await W(3800); await r.end(); await closeAll(page); },
  // P7 같은 창(퀘스트 목록)을 한국어 → English → 日本語 → 中文 으로
  async lang(page) { await setS(page, { ...BASE, reborn: 5, rank: 5 }); await W(2000); await closeAll(page);
    await page.click('#btn-goal'); await W(800);
    await page.evaluate(() => { const b = [...document.querySelectorAll('#modal.on button')].filter(b => /보기/.test(b.textContent))[2]; b && b.click(); }); await W(1000);
    await page.evaluate(() => { const b = [...document.querySelectorAll('#modal.on button')].find(b => b.textContent.trim() === '일일'); b && b.click(); }); await W(800);
    const r = recorder(page, 'lang'); await W(900);
    for (const l of ['en', 'ja', 'zh']) { await page.evaluate(l => I18N.choose(l), l); await W(1000); }
    await r.end(); await page.evaluate(() => I18N.choose('ko')); await W(500); await closeAll(page); },
  // P7 집무실 수족관 · 뒷산 약방
  async tank(page) { await setS(page, { ...BASE, reborn: 2, rank: 6, fish: FISH, journey: { tank: ['pirami', 'bungeo', 'mikku', 'jaga'], seals: 2, passed: {}, talisman: 0 }, flowers: { mang: 30, lotus: 12 } }); await W(2500); await closeAll(page);
    await page.evaluate(() => UI._poi('office')); await W(2500); await closeAll(page);
    let r = recorder(page, 'tank'); await W(900); await tap(page, { x: 112, y: 172 }, 2200); await r.end();
    await closeAll(page);
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /나가기/.test(b.textContent)); b && b.click(); }); await W(1500); await closeAll(page);
    await page.evaluate(() => UI._room('mountain')); await W(1200);
    r = recorder(page, 'craft'); await W(700); await tap(page, '.jr-local', 2200); await r.end();
    await closeAll(page); await page.click('#rm-out').catch(() => {}); await W(1500); await closeAll(page); },
  // E1 우편: 업데이트 기념 선물 (화면 확인용 시험 데이터 · 서버에 쓰지 않음)
  async mail(page) { await setS(page, { ...BASE, reborn: 2, rank: 6 }); await W(1500); await closeAll(page);
    await page.evaluate(() => { const at = Date.now() - 3600e3; Game.S.created = at - 30 * 864e5; Game.save();
      Board.online = () => true; Board.checkOwner = async () => false; Board.canMail = () => true;
      Board.mails = async () => [{ id: 'up112', title: '1.1.2 업데이트 기념 선물', body: '새 저승에서 만나요!', at, until: Date.now() + 7 * 864e5, jade: 200, tickets: 10, hours: 2, to: 'old' }]; });
    await page.click('#btn-mail'); await W(900); await page.click('#mh-gen').catch(() => {}); await W(1000);
    const r = recorder(page, 'mail'); await W(1100);
    await r.rect('item', F(shortest('/업데이트 기념 선물/')));
    await tap(page, btn('/^받기$/'), 300); r.mark('got'); await W(700);
    await r.rect('gift', F("const rs=[...document.querySelectorAll('#modal.on *')].filter(x=>x.offsetParent&&/옥 ?200|소환권 ?10/.test(x.textContent)&&x.textContent.length<30);rs.sort((a,b)=>a.textContent.length-b.textContent.length);const a=rs.filter(x=>/옥/.test(x.textContent))[0],b=rs.filter(x=>/소환권/.test(x.textContent))[0];if(!a||!b)return null;const A=a.getBoundingClientRect(),B=b.getBoundingClientRect();const x=Math.min(A.x,B.x),y=Math.min(A.y,B.y);return [x,y,Math.max(A.right,B.right)-x,Math.max(A.bottom,B.bottom)-y];"));
    await W(2400); await r.end(); },
};
(async () => {
  fs.mkdirSync('rec', { recursive: true });
  const { browser, page } = await open('#maps'); await W(2500); await closeAll(page); await prep(page);
  for (const k of Object.keys(SEC)) if (want(k)) { try { await SEC[k](page); } catch (e) { console.log('ERR', k, e.message); } }
  saveR(); await browser.close();
})();
