// ===== 화면 UI: HUD · 메뉴 탭 · 모달 · 광고/결제(테스트) =====
const UI = (() => {
  // 받침 있으면 '을', 없으면 '를'
  const eul = w => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 ? '을' : '를'; };
  const $ = s => document.querySelector(s);
  const urls = {};
  // 승진 기념 패키지 그림: 그 계급 옷차림의 저승사자 + 발치에 계급 색 보따리 (마법진 없음)
  function rankPackArt(rank) {
    const im = SP.reaper(S().kind || 'm', rank, 'idle', 0, ''), pk = SP.ui('rp' + rank);
    const c = document.createElement('canvas'); c.width = im.width + 10; c.height = Math.max(im.height, pk.height + 6);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(im, 0, c.height - im.height); g.drawImage(pk, c.width - pk.width, c.height - pk.height); return c;
  }
  const IC = (name, sc = 3) => /^rp[4-7]$/.test(name) ? (urls[name + sc + (S().kind || 'm')] || (urls[name + sc + (S().kind || 'm')] = toURL(rankPackArt(+name[2]), sc))) : urls[name + sc] || (urls[name + sc] = toURL(name === 'petic' ? SP.pet(PETS.find(p => p.id === 'heukmyo'), 0) : name === 'flower' ? SP.plant(3, FLOWERS[1].pal, 'lotus') : ['soul', 'jade', 'scroll'].includes(name) ? SP.icon(name) : SP.ui(name), sc));
  const FIC = (fid, stage = 3, sc = 2) => { const k = 'f' + fid + stage + sc; return urls[k] || (urls[k] = toURL(SP.plant(stage, FLOWERS.find(f => f.id === fid).pal, fid), sc)); };
  const SPIC = (i, known, sc = 4) => { const k = 'sp' + i + known + sc; if (urls[k]) return urls[k]; let c = SPECIALS[i] && SPECIALS[i].ev ? patImgOf(SPECIALS[i].ev) : SP.special(i); if (!known) { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const g = d.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a2444'; g.fillRect(0, 0, d.width, d.height); c = d; } return (urls[k] = toURL(c, sc)); };
  let sub = 'garden', lifeSig = '', lifeT = 0, buffSig = '', parade = null, buffChips = '', buffLive = new Set();
  const BUFF_EFF = { value: '×1.5', spawn: '×1.4', fight: '×3' };
  const S = () => Game.S;
  let wTapped = false, tower = null;   // tower: 저승탑 진행 중 { f: 층, t0: 이 층 시작, total, taps: [] }   // 이번 원귀를 직접 터치했는지 (주간 원귀 순위는 직접 잡은 것만)
  let tab = 'grow', mult = 1, nextWraith = 45, test = null, autoAcc = 0, hitSnd = 0, sndT = 0, stuckT = 0, previews = [];
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- 로그인 (Supabase) ----------
  const PROV = { google: ['G', '구글로 시작', 'pv-google'], kakao: ['💬', '카카오로 시작', 'pv-kakao'], naver: ['N', '네이버로 시작', 'pv-naver'], apple: ['', 'Apple로 시작', 'pv-apple'] };
  // iOS 앱은 다른 소셜 로그인이 있으면 Apple 로그인도 꼭 있어야 함 (App Store 심사 4.8)
  const loginProviders = () => { const ios = Native.platform() === 'ios', l = CLOUD.providers.filter(x => x !== 'apple'); if (ios) l.push('apple'); return l; }; // Apple 로그인은 iOS 에서만 (아이폰 기본 로그인 창)
  function loginScreen(fromSettings) {
    const box = modal(`${fromSettings ? '' : '<button class="lg-back" id="lg-back" translate="no">‹ 🌏 Language</button>'}${fromSettings ? '<h2>계정 연동</h2><p class="mute">지금까지의 기록을 계정에 저장해 다른 기기에서도 이어 해요</p><p class="mute" style="font-size:11px">⚠️ 이미 기록이 있는 계정으로 로그인하면 그 계정의 기록을 불러와요</p>' : '<div class="title-logo">저승사자 키우기</div><div class="title-sub">로그인하면 기록이 서버에 저장돼 기기를 바꿔도 이어 할 수 있어요</div>'}
      <div class="lg-list">${loginProviders().map(p => `<button class="lg-btn ${PROV[p][2]}" data-lg="${p}"><i>${PROV[p][0]}</i><span>${PROV[p][1]}</span></button>`).join('')}</div>
      ${fromSettings ? '<div class="acts"><button class="btn dark" data-act="close">닫기</button></div>' : '<button class="lg-guest" id="lg-guest">게스트로 시작 <small>(이 기기에만 저장돼요)</small></button>'}`, !fromSettings);
    box.querySelectorAll('[data-lg]').forEach(b => b.onclick = async () => { S().pendingLink = !!S().kind; Game.save(); if (!Cloud.ready() && !(await Cloud.init())) return toast('서버에 연결하지 못했어요. 인터넷 연결을 확인하거나 게스트로 시작해 주세요', 3000); toast('로그인 화면으로 이동해요…', 2000); Promise.resolve(Cloud.signIn(b.dataset.lg)).catch(() => toast('로그인을 시작하지 못했어요. 인터넷 연결을 확인해 주세요', 2600)); });
    const bk = box.querySelector('#lg-back'); if (bk) bk.onclick = () => langPicker(true); // 처음 화면: 언어를 잘못 골랐으면 다시 고르기
    const g = box.querySelector('#lg-guest'); if (g) g.onclick = () => { S().guest = true; Game.save(); closeModal(); charSelect(true); };
  }
  // 저승 월급 봉투: 하루 한 번 서버에 옥 100 을 받으러 감 (서버가 결제 기록 · 오늘 받았는지 확인)
  function monthBox() {
    const s = S(), P = SHOP_IAP.find(p => p.id === 'monthly'), on = Game.monthOn(), got = s.monthGot === kstDay(), can = Game.iapLeft('monthly') > 0;
    if (!s.monthSeen) { s.monthSeen = 1; Game.save(); monthHud(); }
    const days = on ? Game.monthBoard() : Array.from({ length: 30 }, (_, i) => ({ n: i + 1 }));
    const cell = d => { const st = !on ? 'lock' : d.got ? 'got' : d.today ? 'now' : d.past ? 'miss' : 'lock';
      return `<div class="mp-d ${st}"><small>${d.n}일</small><img class="px" src="${IC('jade', 2)}"><b>${P.mJade}</b>${st === 'got' ? '<i>✔</i>' : st === 'miss' ? '<i>✕</i>' : ''}</div>`; };
    const gotN = on ? days.filter(d => d.got).length : 0;
    const box = modal(`<h2><img class="px mp-hic" src="${IC('mpass', 3)}" alt="">${P.name}</h2>
      <div class="mp-top"><div class="mp-d big ${on ? 'got' : 'lock'}"><small>바로</small><img class="px" src="${IC('jade', 3)}"><b>${P.jade}</b>${on ? '<i>✔</i>' : ''}</div>
        <div class="mp-sum"><span>30일 동안 매일 옥 ${P.mJade}</span><b>총 옥 ${fmt(P.jade + P.mJade * P.month)}</b>${on ? `<small>남은 기간 ${Game.monthDays()}일 · 받은 날 ${gotN}/30</small>` : '<small>접속한 날만 받아요</small>'}</div></div>
      <div class="mp-grid">${days.map(cell).join('')}</div>
      ${on ? `<p class="mp-st">${got ? '오늘 옥 받음 ✔' : '오늘 옥 받기 전'}</p>` : `<p class="mute">게임에 접속하면 그날의 옥 ${P.mJade}개가 자동으로 들어와요. 접속하지 않은 날의 옥은 쌓이지 않아요.</p>`}
      ${on && can ? `<p class="mute">남은 기간이 ${Game.MONTH_RE}일 이하라 다시 살 수 있어요. 다시 사면 30일이 이어서 붙어요.</p>` : ''}
      <div class="acts">${on && !got ? '<button class="btn jade" id="mp-claim">오늘 옥 받기</button>' : ''}${can ? `<button class="btn red" id="mp-buy">${priceOf('monthly')}</button>` : ''}<button class="btn dark" data-act="close">닫기</button></div>`);
    const c = box.querySelector('#mp-claim'); if (c) c.onclick = async () => { c.disabled = true; c.textContent = '받는 중…'; await monthClaim(true, true); if ($('#modal.on .mp-grid')) monthBox(); };
    const b = box.querySelector('#mp-buy'); if (b) b.onclick = () => { closeModal(); buyConfirm('monthly'); };
  }
  // ---------- 저승 시즌 패스 ----------
  const passRew = w => [w.jade ? `<span><img class="px" src="${IC('jade', 2)}">${fmt(w.jade)}</span>` : '', w.tk ? `<span><img class="px" src="${ticketIc(2)}">${w.tk}</span>` : '', w.hours ? `<span><img class="px" src="${IC('scroll', 2)}">혼 ${w.hours < 1 ? w.hours * 60 + '분' : w.hours + '시간'}</span>` : '', w.boost ? `<span><img class="px" src="${IC('luck', 2)}">2배 ${w.boost}분</span>` : ''].join('');
  function passBox(synced) {
    const p = Game.passSt(), lv = Game.passLv(), PS = Game.PASS, P = SHOP_IAP.find(x => x.id === 'spass'), full = lv >= PS.LV, xp = full ? PS.XP : p.xp - lv * PS.XP, left = Game.passDaysLeft(), canBuy = Game.iapLeft('spass') > 0;
    if (!S().passSeen) { S().passSeen = 1; Game.save(); passHud(); }
    const cell = (l, tr) => { const got = (tr === 'f' ? p.f : p.p).includes(l), lock = tr === 'p' && !p.paid, can = !got && !lock && l <= lv;
      return `<div class="ps-c ${tr} ${got ? 'got' : can ? 'can' : 'wait'}${lock ? ' lock' : ''}"${can ? ` data-pc="${l}${tr}"` : ''}>${passRew(Game.PASS_REW(l, tr))}${got ? '<i>✔</i>' : lock ? `<i class="lk"><img class="px" src="${IC('lock', 2)}"></i>` : ''}</div>`; };
    const rows = Array.from({ length: PS.LV }, (_, i) => i + 1).map(l => `<div class="ps-r ${l <= lv ? 'on' : ''}" data-lv="${l}"><b class="ps-lv">${l}</b>${cell(l, 'f')}${cell(l, 'p')}</div>`).join('');
    const box = modal(`<h2><img class="px mp-hic" src="${IC('spass', 3)}" alt="">${P.name} <small class="ps-mon">${+p.s.slice(5)}월 시즌</small></h2>
      <div class="ps-top"><div class="ps-lvbig"><small>단계</small><b>${lv}</b><small>/ ${PS.LV}</small></div>
        <div class="ps-info"><div class="ps-bar"><i style="width:${Math.round(xp / PS.XP * 100)}%"></i><span>${full ? '모든 단계 달성!' : `다음 단계까지 ${fmt(xp)}/${fmt(PS.XP)}`}</span></div>
        <small>출석 +${PS.SRC.attend} · 일일 의뢰 1개 +${PS.SRC.quest} · 의뢰 모두 끝내기 +${PS.SRC.qbonus} · 원귀 1마리 +${PS.SRC.wraith}(하루 ${PS.WRAITH_DAY}마리) · 저승탑 1층 +${PS.SRC.tower} · 백귀야행 +${PS.SRC.parade} · 접속 선물 +${PS.SRC.tgift} · 소환 1회 +${PS.SRC.pull}</small>
        <small class="ps-left">남은 기간 ${left}일 · 말일 밤 12시에 끝나요 (받지 않은 보상은 사라져요)</small></div></div>
      <div class="ps-head"><b></b><span>무료</span><span class="p">시즌 패스</span></div>
      <div class="ps-list">${rows}</div>
      ${p.paid ? '<p class="mp-st">시즌 패스 열림 ✔</p>' : canBuy ? `<p class="mute ps-note">시즌 패스를 열면 지금까지 도달한 단계의 유료 보상도 모두 받을 수 있어요 · 옥 ${Game.passSum().jade.toLocaleString()} · 소환권 ${Game.passSum().tk} · 혼 ${Game.passSum().hours}시간치 · 2배 부적 ${Game.passSum().boost}분</p>` : '<p class="mute ps-note">이번 시즌이 곧 끝나서 시즌 패스는 다음 달 1일에 새로 열려요</p>'}
      <div class="acts">${Game.passCan() ? '<button class="btn jade" id="ps-claim">모두 받기</button>' : ''}${!p.paid && canBuy ? `<button class="btn red" id="ps-buy">${priceOf('spass')}</button>` : ''}<button class="btn dark" data-act="close">닫기</button></div>`);
    const L = box.querySelector('.ps-list'), cur = box.querySelector(`.ps-r[data-lv="${Math.max(1, Math.min(PS.LV, lv))}"]`); if (L && cur) L.scrollTop = Math.max(0, cur.offsetTop - L.offsetTop - 60);
    const c = box.querySelector('#ps-claim'); if (c) c.onclick = async () => { c.disabled = true; c.textContent = '받는 중…'; await passClaim(true); };
    box.querySelectorAll('[data-pc]').forEach(el => el.onclick = async () => { if (el.classList.contains('busy')) return; el.classList.add('busy'); const v = el.dataset.pc; await passClaim(true, null, +v.slice(0, -1), v.slice(-1)); });
    const b = box.querySelector('#ps-buy'); if (b) b.onclick = () => { closeModal(); confirmBox(`<h2>${P.name}</h2><p>${P.desc}</p><p class="mute">${+p.s.slice(5)}월 시즌 · 남은 기간 ${left}일 · 이번 달 말일에 끝나요</p><div class="big" style="color:var(--gold)">${priceOf('spass')}</div>${payNote()}`, () => pay('spass'), '구매'); };
    if (!synced && !testPay()) passClaim(false, 0);   // 서버에 산 기록 · 받은 단계 맞추기 (다른 기기 · 다시 설치)
  }
  // ---------- 메뉴 묶음 (드롭다운): 혜택(접속 선물 · 출석 · 월급 봉투 · 시즌 패스 · 겨울 출석) · 도전(백귀야행 · 저승탑 · 낚시) ----------
  function mgOpen(g, on = true) { document.querySelectorAll('.mgrp.open').forEach(x => { if (x !== g) x.classList.remove('open'); }); g.classList.toggle('open', on); }
  function menuGroups() {
    if ($('#g-perk')) return;
    const mk = (id, cls, head, ids, at, before) => {
      const g = document.createElement('div'); g.className = 'mgrp ' + cls; g.id = id;
      g.innerHTML = `${head}<div class="mg-pop"></div>`; const pop = g.querySelector('.mg-pop');
      if (before) at.insertBefore(g, before); else at.appendChild(g);
      ids.forEach(i => { const e = $('#' + i); if (e) pop.appendChild(e); });
      g.querySelector('.mg-btn').addEventListener('click', e => { e.stopPropagation(); mgOpen(g, !g.classList.contains('open')); Sound.play('tap'); });
      pop.addEventListener('click', e => { if (e.target.closest('button')) setTimeout(() => g.classList.remove('open'), 0); });
      return g; };
    const tg = $('#btn-tgift');
    mk('g-perk', 'perk', `<button class="tgift-b mg-btn"><img class="px" src="${IC('gift', 2)}" alt=""><span>혜택</span><u>▾</u><i class="dot"></i></button>`, ['btn-nb', 'btn-tgift', 'btn-attend', 'btn-quest', 'btn-month', 'btn-fpass', 'btn-pass'], tg.parentNode, tg);
    mk('g-ev', 'perk ev', '<button class="tgift-b mg-btn"><img class="px" alt=""><span>이벤트</span><u>▾</u><i class="dot"></i></button>', ['btn-winter', 'btn-wattend'], $('#g-perk').parentNode, $('#g-perk').nextSibling);
    mk('g-chal', 'chal', `<button class="sbtn mg-btn"><img class="px" src="${IC('chal', 3)}" alt=""><span>도전 ▾</span><i class="dot"></i></button>`, ['btn-parade', 'btn-tower', 'btn-fish'], $('#side'), $('#btn-office'));   // 낚시는 BAL.fishBtn 일 때만 보임 (fishHud)
    document.addEventListener('click', e => { if (!e.target.closest('.mgrp')) document.querySelectorAll('.mgrp.open').forEach(x => x.classList.remove('open')); });
    const dots = () => document.querySelectorAll('.mgrp').forEach(g => { const on = [...g.querySelectorAll('.mg-pop > *')].some(b => b.style.display !== 'none' && !b.hidden && (b.querySelector('.dot.on') || b.classList.contains('on') || b.classList.contains('active'))); g.querySelector('.mg-btn > .dot').classList.toggle('on', on); });
    const evSync = () => { const g = $('#g-ev'), w = $('#btn-winter'); if (!g || !w) return; const on = w.style.display !== 'none' && !w.hidden; g.style.display = on ? '' : 'none'; if (!on) g.classList.remove('open'); const im = g.querySelector('.mg-btn img'), src = $('#winter-ic') && $('#winter-ic').src; if (src && im.src !== src) im.src = src; };
    evSync(); dots(); setInterval(() => { evSync(); dots(); }, 700);
  }
  // ---------- 아이콘을 누르면 설명 (출석 · 이벤트 · 상점 · 뽑기 · 꽃 등) ----------
  const IC_TIPS = {
    jade: ['옥', '영물 · 부적 소환, 소품, 상점, 시간 단축에 쓰는 보석이에요'], soul: ['혼', '거둔 혼으로 수련을 올리고 계급을 높여요'], scroll: ['시간치 혼', '그 시간 동안 모을 혼을 한 번에 받아요'],
    luck: ['2배 부적', '정해진 시간 동안 혼 수확이 2배가 돼요'], hstone: ['업화석', '지옥도에서 원귀를 물리치거나 영혼을 풀어 주면 얻어요 · 지옥 상인에게 바꿔요'], tk: ['소환권', '영물 · 부적을 한 번 공짜로 소환해요'],
    spass: ['저승 시즌 패스', '이번 달 30단계 보상 · 출석 · 의뢰 · 원귀 · 백귀야행으로 점수를 모아요'], mpass: ['저승 월급 봉투', '30일 동안 매일 옥 100'], ledger: ['출석', '매일 들어오면 보상을 받아요'],
    minion: ['졸개', '혼을 대신 거둬 주는 졸개'], wraith: ['원귀', '나타나면 눌러서 물리쳐요'], lock: ['잠김', '조건을 채우면 열려요'], spring: ['약수', '마시면 잠시 혼 수확이 늘어요'], med: ['폭포 명상', '뒷산에 머물면 옥을 받아요'],
    cairn: ['소원 돌탑', '돌을 높이 쌓으면 옥을 받아요'], riddle: ['신선의 수수께끼', '맞히면 옥을 받아요'], gift: ['선물', '받을 수 있는 선물이에요'], chal: ['도전', '백귀야행 · 저승탑'],
  };
  function tipOf(img) {
    if (img.dataset.tip) { const [a, b] = img.dataset.tip.split('|'); return [a, b || '']; }
    const k = Object.keys(urls).find(x => urls[x] === img.src); if (!k) return null; let m;
    if ((m = k.match(/^pi(.+?)(true|false)$/))) { const p = PETS.find(x => x.id === m[1]); return p && (m[2] === 'true' ? [`${p.name} · ${p.g}등급 영물`, p.desc || ''] : ['???', '아직 만나지 못한 영물이에요']); }
    if ((m = k.match(/^f(.+?)\d\d$/))) { const f = FLOWERS.find(x => x.id === m[1]); return f && [f.name, f.desc || '꽃밭에서 키우는 꽃']; }
    if ((m = k.match(/^dc(.+?)\d+$/))) { const d = Decor.D(m[1]); return d && [d.name, (d.desc || '') + ' · 집무실 소품']; }
    if ((m = k.match(/^sp(\d+)/))) { const x = SPECIALS[+m[1]]; return x && [x.name || x[0], x.desc || x[1] || '']; }
    if ((m = k.match(/^br_(.+?)\d+$/))) { const R = RECIPES.find(x => x.id === m[1]); return R && [R.name, R.desc]; }
    if (/^tk\d/.test(k)) return IC_TIPS.tk;
    const n = k.replace(/\d+[mf]?$/, ''); if (n === 'chal' && $('#btn-fish') && $('#btn-fish').style.display !== 'none') return ['도전', '백귀야행 · 저승탑 · 낚시'];
    return IC_TIPS[n] || null;
  }
  let tipEl = null, tipT = 0;
  function showTip(img, t) {
    if (tipEl) tipEl.remove(); tipEl = document.createElement('div'); tipEl.className = 'ic-tip'; tipEl.innerHTML = `<b>${esc(t[0])}</b>${esc(t[1])}`; document.body.appendChild(tipEl);
    const r = img.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    tipEl.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px'; tipEl.style.top = (r.top - h - 6 < 6 ? r.bottom + 6 : r.top - h - 6) + 'px';
    clearTimeout(tipT); tipT = setTimeout(() => { if (tipEl) { tipEl.remove(); tipEl = null; } }, 2600);
  }
  document.addEventListener('click', e => {
    const img = e.target.closest && e.target.closest('img'); if (!img || !img.closest('#modal, #panel, .sheet, #promo, .ov')) { if (tipEl) { tipEl.remove(); tipEl = null; } return; }
    for (let el = img; el && el !== document.body; el = el.parentElement) { if (el.id === 'modal' || el.id === 'panel' || el.classList.contains('mbox')) break; if (el.tagName === 'BUTTON' || el.onclick || el.dataset.pc || getComputedStyle(el).cursor === 'pointer') return; }
    if (img.closest('#panel') && !img.closest('#modal') && (tab === 'grow' || tab === 'minion')) return;   // 성장 · 졸개 탭은 설명 없음
    const t = tipOf(img); if (t) showTip(img, t);
  }, true);
  let passBusy = false;
  async function passClaim(manual, upto, one, tr) {
    const s = S(); if (passBusy || !s.kind) return; const lv = upto == null ? Game.passLv() : upto, say = t => { if (manual) toast(t, 3200); };
    const sig = () => { const q = Game.passSt(); return JSON.stringify([q.s, q.paid, q.f, q.p, q.xp]); }, sig0 = sig(), redo = () => { if ((manual || sig() !== sig0) && $('#modal.on .ps-list')) passBox(true); };   // 열 때 하는 조용한 동기화는 바뀐 게 있을 때만 창을 다시 그림 (창이 두 번 뜨지 않게)
    let r = null;
    if (testPay()) r = Game.passLocal(lv, one, tr);
    else {
      if (!Cloud.ready()) { try { await Cloud.init(); } catch (e) {} }
      if (!Cloud.ready()) { say('서버에 연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요'); redo(); return; }
      passBusy = true; try { r = await Cloud.rpcRows('pass_claim', one ? { p_dev: Stats.devId(), p_upto: lv, p_lv: one, p_track: tr } : { p_dev: Stats.devId(), p_upto: lv }); } finally { passBusy = false; }
    }
    if (!r || typeof r !== 'object' || !r.ok) { say('서버 응답이 없어요. 잠시 뒤 다시 눌러 주세요'); redo(); return; }
    const g = Game.passGrant(r); passHud(); const open = $('#modal.on .ps-list');
    if (g && g.n) { Sound.play('buy'); hud(); render(); if (Cloud.signedIn()) Cloud.pushSave(S(), true);
      const t = [g.jade ? `옥 +${fmt(g.jade)}` : '', g.tk ? `소환권 +${g.tk}` : '', g.hours ? `혼 ${g.hours}시간치` : '', g.boost ? `2배 부적 ${g.boost}분` : ''].filter(Boolean).join(' · ');
      if (manual || open) got(`<span>시즌 패스 보상 ${g.n}개</span><br><span>${t}</span>`, { ic: 'spass', then: () => passBox(true) }); }
    else { if (manual) say('지금 받을 보상이 없어요'); if (open) redo(); }
  }
  function passHud() {
    const b = $('#btn-pass'); if (!b || !S()) return; const lv = Game.passLv();
    $('#pass-t').textContent = `${lv}단계`; b.classList.toggle('act', Game.passPaid()); b.querySelector('.dot').classList.toggle('on', Game.passCan() || !S().passSeen);
  }
  let monthBusy = false;
  let monthRetry = 0;
  async function monthClaim(force, manual) {
    const s = S(); if (monthBusy || !s.kind) return;
    if (!force && !(s.bought || {}).monthly && !Game.monthOn()) return;   // 산 적 없는 사람은 서버에 묻지 않음
    if (!force && s.monthGot === kstDay()) return;
    const say = t => { if (manual) toast(t, 3200); };
    if (!Cloud.ready()) { try { await Cloud.init(); } catch (e) {} }
    if (!Cloud.ready()) { say('서버에 연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요'); return; }
    monthBusy = true;
    try {
      const r = await Cloud.rpcRows('month_claim', { p_dev: Stats.devId() });
      if (!r || typeof r !== 'object') {   // 서버 응답 없음: 잠시 뒤 한 번 더 (자동)
        say('서버 응답이 없어요. 잠시 뒤 다시 눌러 주세요');
        clearTimeout(monthRetry); monthRetry = setTimeout(() => monthClaim(true), 60e3); return;
      }
      const j = Game.monthGrant(r); monthHud();
      if (j) { Sound.play('buy'); hud(); render(); if (Cloud.signedIn()) Cloud.pushSave(S(), true); const open = !!$('#modal.on .mp-grid'); gotQ(`<span>저승 월급 봉투 · 오늘의 옥</span><br><span class="pg-list"><span class="pg-row">${RIC('jade', 2)}<b>옥 +${fmt(j)}</b></span></span><small class="mute">남은 기간 ${Game.monthDays()}일</small>`, { ic: 'mpass', title: '오늘의 월급!', then: open ? () => monthBox() : null }, open); }
      else if (r.claimed) say('오늘 옥은 이미 받았어요. 내일 다시 들어와 주세요');
      else if (!(r.until > 0)) say('결제 확인이 아직 안 됐어요. 잠시 뒤 다시 눌러 주세요 (계속 안 되면 설정의 1:1 문의로 알려 주세요)');
      else say('월급 봉투 기간이 끝났어요');
    } finally { monthBusy = false; }
  }

  function afterLoad() {
    checkOffline(); setTimeout(monthClaim, 6000);
    if (!Story.cur().end && !Story.cur().intro) setTimeout(storyIntro, 600);
    // 튜토리얼 도중에 앱을 껐다 켰으면 그 단계부터 이어서
    else if (typeof S().tut === 'number') setTimeout(() => { if (!tutEl && typeof S().tut === 'number') { TL = TUT; TK = 'tut'; tutShow(); } }, 1500);
    else setTimeout(askPush, 4000);
  }
  // 앱 알림 허락 받기: 튜토리얼이 끝난 뒤, 게임 안 안내창으로 먼저 물어보고 OK 하면 휴대폰 권한 창
  async function askPush() {
    const s = S(); if (!Native.isApp() || s.pushAsked || s.tut !== 'done' || $('#modal').classList.contains('on') || $('#promo').classList.contains('on')) return;
    if ((await Native.notifyPerm()) === 'granted') { s.pushAsked = true; Game.save(); return; }
    s.pushAsked = true; Game.save();
    confirmBox('<h2>🔔 알림을 받을까요?</h2><p>저승 장부가 가득 차거나, 파견이 끝나거나, 꽃이 피면 알려 드려요.<br><small class="mute">밤 11시 ~ 아침 8시에는 울리지 않아요 · 설정에서 언제든 끌 수 있어요</small></p>', async () => {
      const ok = await Native.notifyAsk(); s.push = ok; Game.save(); Push.back(); if (ok) remotePush(); toast(ok ? '🔔 알림을 켰어요' : '알림이 꺼져 있어요. 설정에서 다시 켤 수 있어요', 2400);
    }, '알림 받기');
  }
  // 로그인 직후: 서버 기록과 이 기기 기록 맞추기
  const saveSummary = d => d && d.kind ? `${esc(d.name || '')} · ${RANKS[Math.min(8, d.rank || 0)].name}${d.reborn ? ` · 윤회 ${d.reborn}` : ''}<br>누적 혼 ${fmt(d.total || 0)} · 옥 ${fmt(d.jade || 0)}` : '기록 없음';
  let syncRetry = 0;
  async function cloudSync(retry) {
    let cloud = null;
    try { cloud = await Cloud.pullSave(); }
    catch (e) { // 서버를 못 읽음: 이 기기 기록으로 계속하되 서버에는 올리지 않고, 잠시 뒤 다시 맞춤
      Cloud.setSynced(false); closeModal(); if (!retry) afterLoad();
      clearTimeout(syncRetry); syncRetry = setTimeout(() => { if (Cloud.signedIn() && !Cloud.isSynced()) cloudSync(true); }, 60e3); return;
    }
    const after = () => { if (!retry) afterLoad(); };
    const local = S(), hasLocal = !!local.kind, hasCloud = !!(cloud && cloud.data && cloud.data.kind);
    const useCloud = quiet => { Cloud.setSynced(true); Game.replace(cloud.data); Cloud.setSyncBase(Game.fingerprint(cloud.data)); closeModal(); render(); hud(); Board.init(); if (!quiet) toast('☁️ 서버에 저장된 기록을 불러왔어요', 2600); afterLoad(); };
    const useLocal = quiet => { Cloud.setSynced(true); Cloud.pushSave(S(), true); closeModal(); Board.init(); if (!quiet) toast('☁️ 이 기기 기록을 계정에 저장했어요', 2600); after(); };
    if (hasCloud && !hasLocal) return useCloud();
    if (!hasCloud && hasLocal) return useLocal();
    if (!hasCloud && !hasLocal) { Cloud.setSynced(true); closeModal(); charSelect(true); return; }
    // 로그인한 사람은 고르기 창 없이 '서버 기록' 기준으로 맞춤 (기기 기록은 게스트만 씀)
    // 예외 하나: 같은 게임이고 서버가 이 기기가 마지막으로 올린 그대로면 → 이 기기가 그 뒤를 이어 한 것(닫을 때 못 올린 몇 초~분)이라 이 기기 것을 올림
    if ((cloud.data.created || 0) === (local.created || 0)) {
      const base = Cloud.syncBase(), lf = Game.loadedFp(), cf = Game.fingerprint(cloud.data);
      if (cf === lf) return useLocal(true);                                   // 똑같음
      if (base ? cf === base.fp : (local.total || 0) > (cloud.data.total || 0)) return useLocal(true); // 서버가 뒤처짐 (같은 기기에서 이어서 함)
      return useCloud(true);                                                   // 그 밖에는 서버 기록
    }
    // 다른 게임(예: 게스트로 하다가 이미 기록이 있는 계정으로 로그인): 계정(서버) 기록을 불러옴
    // 이 기기의 게스트 기록은 혹시 몰라 기기에 따로 보관 (문의 오면 되살릴 수 있게)
    try { localStorage.setItem('reaper_guest_backup', JSON.stringify({ at: Date.now(), data: local })); } catch (e) {}
    useCloud(true); toast('☁️ 계정에 저장된 기록을 불러왔어요', 2800);
  }
  // ---------- 로딩 화면 ----------
  const TIPS = ['혼령은 직접 터치하면 더 많이 거둬요', '승진할 때마다 발밑 마법진이 화려해져요', '집무실 결재 서류는 2시간마다 한 건씩 쌓여요', '백귀야행 때 금빛 귀신을 잡으면 5배!', '이웃 집무실에 하루 3곳 놀러 가면 옥을 받아요', '지도의 반짝이는 나무와 소품을 눌러 보세요', '망자 심판을 모두 맞히면 보너스 옥!', '같은 등급 영물 3마리로 합성할 수 있어요', '책상 뒤 파란 칸에 의자를 놓으면 앉아서 근무해요'];
  async function init() {
    const L = $('#loading'), fill = $('#ld-fill'), msg = $('#ld-msg'), t0 = performance.now();
    if (!L) { initGame(); return; }
    $('#ld-tip').textContent = '💡 ' + TIPS[Math.floor(Math.random() * TIPS.length)];
    // 걷는 꼬마 저승사자
    const wc = $('#ld-walker'), wg = wc.getContext('2d'); wg.imageSmoothingEnabled = false; let wf = 0;
    const walk = setInterval(() => { wg.clearRect(0, 0, 16, 20); try { wg.drawImage(SP.tinyReaper('m', 0, 'side', 'walk', wf++), 0, 0); } catch (e) {} }, 110);
    const step = async (p, text, fn) => { msg.textContent = text; fill.style.width = p + '%'; wc.style.left = `calc(${p}% - 8px)`; await new Promise(r => setTimeout(r, 30)); try { await fn(); } catch (e) {} };
    await step(10, '글꼴을 불러오는 중…', () => Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 1500))]));
    await step(30, '저승사자 옷을 입히는 중…', () => { for (const k of ['m', 'f']) for (let r = 0; r <= 8; r++) { SP.reaper(k, r, 'idle', 0); for (const d of ['down', 'up', 'side']) SP.tinyReaper(k, r, d, 'walk', 0); } });
    await step(55, '혼령을 불러 모으는 중…', () => { for (let t = 0; t < 4; t++) for (let i = 0; i < 3; i++) SP.soult(t, i); });
    await step(75, '집무실 소품을 닦는 중…', async () => { for (let i = 0; i < DECOR.length; i += 20) { DECOR.slice(i, i + 20).forEach(d => Decor.img(d.id)); await new Promise(r => setTimeout(r, 0)); } });
    await step(80, '저승 문을 여는 중…', async () => { await Native.init(); Native.hideSplash(); });
    await step(82, '저승 서버에 접속하는 중…', () => Cloud.init());
    await step(90, '명부를 펼치는 중…', () => initGame());
    await step(93, '저승 문이 열렸는지 확인하는 중…', () => Promise.race([Promise.all([linksLoad(), maintCheck(), balLoad()]), new Promise(r => setTimeout(r, 3000))]));
    if (Cloud.signedIn()) await step(96, '내 기록을 불러오는 중…', () => cloudSync());
    banCheck();
    eventCfg();
    const wait = Math.max(0, 1200 - (performance.now() - t0)); await new Promise(r => setTimeout(r, wait));
    fill.style.width = '100%'; wc.style.left = 'calc(100% - 8px)'; msg.textContent = '근무 시작!';
    await new Promise(r => setTimeout(r, 250)); clearInterval(walk);
    L.classList.add('out'); setTimeout(() => L.remove(), 600);
    setTimeout(updateCheck, 1500);
  }
  // ---------- 서버 점검: 서버 config/maintenance 가 켜지면 게임 위에 점검 화면 (운영자는 그대로 이용) ----------
  // 켜기: SQL select set_maintenance(true, '안내 문구', 60);  끄기: select set_maintenance(false);
  // 점검 중에는 서버로 저장을 올리지 않음 (이 기기에는 그대로 저장). 1분마다 · 앱으로 돌아올 때 다시 확인
  let maintAdminToast = false;
  // ---------- 결제 검증: 서버(config/iap.verify)가 켜져 있으면 구글 · 애플에 진짜 결제인지 확인한 뒤에만 지급 ----------
  // 켜기: SQL select set_iap_verify(true);  끄기: select set_iap_verify(false);
  const IAPV = 'reaper_iapv';
  async function iapVerifyOn() {
    let on = null;
    try { if (Cloud.ready()) { const doc = await Cloud.db.doc('config/iap').get(); on = !!(doc.exists && (doc.data() || {}).verify); } } catch (e) { on = null; }
    try { if (on !== null) localStorage.setItem(IAPV, on ? '1' : '0'); else on = localStorage.getItem(IAPV) === '1' ? 'cached' : false; } catch (e) { if (on === null) on = false; }
    return on;
  }
  // 다른 설치에서 이미 지급한 한 번만 사는 상품(앱 재설치 후 '구매 복원'): 보유만 표시, 내용물은 다시 안 줌
  function ownedVerified(gid) {
    const s = S(); if (gid === 'noads') s.noAds = true; s.bought[gid] = Math.max(1, s.bought[gid] || 0); if (s.ownedOnly) delete s.ownedOnly[gid];
    Game.save(); render(); toast('구매 기록을 복원했어요 (이미 받은 패키지 내용물은 다시 지급되지 않아요)', 3200);
  }
  // ---------- 환불 회수: 구글 · 애플에서 환불된 결제는 지급했던 것을 되돌림 (서버 iap_refunds → my_refunds) ----------
  let refundAt = 0;
  async function refundCheck() {
    if (!Native.isApp() || !Cloud.ready() || !S().kind || Date.now() - refundAt < 600e3) return; refundAt = Date.now();
    const rows = await Cloud.rpcRows('my_refunds', { p_dev: Stats.devId() }); if (!rows || !rows.length) return;
    const s = S(), ids = [], names = []; s.refunded = s.refunded || [];
    for (const r of rows) {
      ids.push(r.tx_id); if (s.refunded.includes(r.tx_id)) continue; s.refunded.push(r.tx_id); if (s.refunded.length > 200) s.refunded = s.refunded.slice(-200);
      const gid = Native.gidOf(r.product); if (!gid) continue;
      if (gid.startsWith('decor:')) {
        const id = gid.slice(6), dc = Decor.ensure(), d = Decor.D(id); dc.own[id] = Math.max(0, (dc.own[id] || 0) - 1);
        let extra = dc.placed.filter(p => p.id === id).length - dc.own[id]; dc.placed = dc.placed.filter(p => !(p.id === id && extra-- > 0));
        names.push(d ? d.name : id); continue;
      }
      const P = SHOP_IAP.find(p => p.id === gid); if (!P) continue;
      if (P.jade) { s.jade -= P.jade; if (s.jade < 0) s.refundStrike = (s.refundStrike || 0) + 1; }   // 이미 써 버렸으면 마이너스로 남음 (갚을 때까지) · 쓰고 나서 환불 = 경고 1회
      if (P.seal) s.sealUntil = Math.max(0, (s.sealUntil || 0) - P.seal * 86400e3);
      if (P.month) s.monthUntil = Math.max(0, (s.monthUntil || 0) - P.month * 86400e3);
      if (P.minion) s.upg.minion = Math.max(0, (s.upg.minion || 0) - P.minion);
      if (P.tickets) s.tickets = Math.max(0, (s.tickets || 0) - P.tickets);
      if (P.boost) s.boostUntil = Math.max(0, (s.boostUntil || 0) - P.boost * 60e3);
      if (P.noAds) s.noAds = false;
      if (P.once) s.bought[gid] = 0;
      if (P.perLife && s.rpLife) delete s.rpLife[gid];
      names.push(P.name);
    }
    const repeat = names.length && ((s.refundStrike || 0) >= 2 || s.refunded.length >= 3);   // 쓰고 나서 환불 2회 또는 환불 3회 이상이면 이용 제한 (안 쓴 상품 환불은 회수만)
    Game.apply(); Game.save(); if (Cloud.signedIn()) Cloud.pushSave(s, true); hud(); render();
    await Cloud.rpc('ack_refunds', { p_dev: Stats.devId(), p_ids: ids });
    if (repeat) { const reason = '사용한 유료 상품을 반복해서 환불받음'; try { localStorage.setItem(BANK, JSON.stringify({ reason })); } catch (e) {} showBan(reason); return; }
    if (names.length) modal(`<div class="got"><div class="got-ic">↩️</div><h2>환불된 결제</h2><p class="got-t">환불된 결제가 있어 지급했던 것을 회수했어요</p><p>${names.map(esc).join('<br>')}</p><p class="mute">옥이 모자라면 마이너스로 남아요. 문의는 설정 › 1:1 문의로 보내 주세요</p></div>
      <div class="acts"><button class="btn red" data-act="close">확인</button></div>`, true);
  }
  async function verifyPay(gid, info) {
    const on = await iapVerifyOn();
    if (on === false && localStorage.getItem(IAPV) === '0') return 'skip';   // 서버 설정을 읽었고 검증이 꺼져 있을 때만 바로 지급
    return Cloud.verifyPurchase(Object.assign({ dev: Stats.devId() }, info));       // 그 밖(켜짐 · 설정을 못 읽음 · 처음 설치 후 오프라인)은 항상 서버 확인 → 못 닿으면 'retry' (확인 전엔 지급 안 함)
  }
  // ---------- 계정 정지: 서버 bans 에 오른 계정은 게임을 막음 (정지: SQL select ban_user('회원 코드', '사유');) ----------
  const BANK = 'reaper_ban';
  let banned = false;
  async function banCheck() {
    if (!Cloud.signedIn()) { try { const c = JSON.parse(localStorage.getItem(BANK) || 'null'); if (c) showBan(c.reason); } catch (e) {} return; } // 정지된 기기에서 로그아웃해 게스트로 하는 것도 막음
    const r = await Cloud.myBan();
    if (r === null) { try { const c = JSON.parse(localStorage.getItem(BANK) || 'null'); if (c && c.uid === Cloud.uid()) showBan(c.reason); } catch (e) {} return; } // 서버 확인 실패 → 기억해 둔 정지 그대로
    try { if (r) localStorage.setItem(BANK, JSON.stringify({ uid: Cloud.uid(), reason: r })); else localStorage.removeItem(BANK); } catch (e) {}
    if (r) showBan(r); else if (banned) { banned = false; Cloud.hold(!!(gMaint || gWall || gForce)); const el = $('#banned'); if (el) el.classList.remove('on'); }
  }
  function showBan(reason) {
    banned = true; Cloud.hold(true);
    let el = $('#banned'); if (!el) { el = document.createElement('div'); el.id = 'banned'; document.body.appendChild(el); }
    el.innerHTML = `<div class="mt-box"><div class="mt-ic">⛔</div><h2>이용이 제한된 계정이에요</h2><p>${esc(reason || '운영 정책 위반')}</p>${Cloud.uid() ? `<p class="mt-t">회원 코드 <b>${esc(Cloud.uid().replace(/-/g, '').slice(0, 8).toUpperCase())}</b></p>` : ''}<p class="mute" style="font-size:11px">문의는 설정 → 1:1 문의 또는 스토어의 개발자 이메일로 보내 주세요.</p></div>`;
    el.classList.add('on');
  }
  // ---------- 공식 카페 링크: 서버 config/links { cafe, notice } (SQL select set_cafe('카페 주소', '카페 공지 게시판 주소')) ----------
  // 앱을 다시 내지 않아도 주소를 바꿀 수 있음. 주소가 없으면 카페 버튼은 숨김
  // 기본 카페 주소 (서버 설정을 못 읽어도 cafe 버튼이 늘 보이게). SQL set_cafe 로 넣은 주소가 있으면 그걸 씀
  const CAFE_HOME = 'https://cafe.naver.com/jeoseungsaja';   // 카페 첫 화면은 항상 이 주소 (서버 설정과 상관없이)
  const LINKS0 = { cafe: CAFE_HOME, notice: 'https://cafe.naver.com/f-e/cafes/31825127/menus/2?viewType=L', update: 'https://cafe.naver.com/f-e/cafes/31825127/menus/8', event: 'https://cafe.naver.com/f-e/cafes/31825127/menus/7' };
  let LINKS = Object.assign({}, LINKS0), linksAt = 0;
  const safeUrl = u => (typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u.trim()) ? u.trim() : '');
  // config/links { cafe: 카페 첫 화면, notice: 공지 게시판, update: 업데이트 게시판, event: 이벤트 게시판 }
  const cafeUrl = () => CAFE_HOME, cafeNoticeUrl = () => safeUrl(LINKS.notice) || cafeUrl();
  const cafeLink = k => (k === 'notice' ? cafeNoticeUrl() : k === 'update' ? safeUrl(LINKS.update) || cafeNoticeUrl() : k === 'event' ? safeUrl(LINKS.event) || cafeUrl() : cafeUrl());
  function openCafe(k) { const u = cafeLink(k === true ? 'notice' : k || 'cafe'); if (!u) { toast('공식 카페를 준비하고 있어요'); return; } cafeGo(u); }
  const CAFE_IC = '<i class="cafe-ic">cafe</i>';
  // 카페로 나가기 전에 한 번 묻기 (점검 화면 위에서도 보이게 따로 띄움)
  function cafeGo(u) {
    Sound.play('open'); const old = $('#cafe-ask'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'cafe-ask';
    d.innerHTML = `<div class="ca-box">${CAFE_IC}<h3>네이버 카페로 이동할까요?</h3><p>게임 밖 네이버 카페 화면이 열려요.<br>다 보고 닫으면 게임으로 돌아와요.</p><div class="ca-acts"><button class="btn dark" id="ca-no">취소</button><button class="btn ca-go" id="ca-ok">이동하기</button></div></div>`;
    document.body.appendChild(d);
    d.querySelector('#ca-no').onclick = () => d.remove();
    d.onclick = e => { if (e.target === d) d.remove(); };
    d.querySelector('#ca-ok').onclick = () => { d.remove(); Native.openUrl(u); };
  }
  // 서버 밸런스 다시 받기 → 바뀌었으면 바로 적용
  async function balLoad() { try { if (await Remote.load()) { Game.apply(); if (typeof render === 'function') render(); } } catch (e) {} }
  async function linksLoad() {
    if (!Cloud.ready()) return;
    try { const doc = await Cloud.db.doc('config/links').get(); LINKS = doc.exists ? (doc.data() || {}) : Object.assign({}, LINKS0); linksAt = Date.now(); } catch (e) { return; }
    const b = $('#btn-cafe'); if (b) b.hidden = !cafeUrl();
    const g = $('#maint'); if (g && g.classList.contains('on')) { g.dataset.k = ''; renderGate(); }
  }
  // 업데이트 벽(SQL force_update): config/maintenance 에 below:{android,ios} 가 같이 들어감
  //  - 옛 버전(1.0.4 이하)은 below 를 몰라서 그냥 '점검 화면'이 뜸 → 안내 문구로 업데이트하라고 알림
  //  - 이 코드가 있는 버전은 내 빌드가 below 이상이면 통과, 낮으면 '필수 업데이트' 화면
  let gMaint = null, gWall = null, gForce = null, gTimer = 0, myBuild = 0;
  const buildNo = async () => myBuild || (myBuild = Native.isApp() ? (+(await Native.appBuild()) || 0) : 0);
  async function maintCheck() {
    if (!Cloud.ready()) return;
    let d = null; try { const doc = await Cloud.db.doc('config/maintenance').get(); d = doc.exists ? doc.data() : null; } catch (e) { return; } // 서버에 못 닿으면 그대로 (게임은 이 기기에서 계속)
    let on = !!(d && d.on), wall = null;
    if (on && d.below) { on = false; const need = +(d.below[Native.platform()] || 0), b = await buildNo(); if (Native.isApp() && need && b && b < need) wall = d; }
    if ((on || wall) && Cloud.signedIn() && await Board.checkOwner()) { // 운영자는 통과
      if (!maintAdminToast) { maintAdminToast = true; toast(on ? '🔧 점검 중이에요 (운영자라 계속 이용할 수 있어요)' : '🔒 업데이트 벽이 켜져 있어요 (운영자라 통과)', 3000); }
      on = false; wall = null;
    }
    const was = !!gMaint; gMaint = on ? d : null; gWall = wall;
    renderGate();
    if (was && !gMaint && !gWall && !gForce) { toast('🎉 점검이 끝났어요! 다시 근무를 시작해 볼까요?', 3000); if (S().kind) Cloud.pushSave(S(), true); }
  }
  // 점검 · 필수 업데이트 화면 (둘 다 닫을 수 없음, 업데이트가 점검보다 먼저)
  function renderGate() {
    const up = gWall || gForce, kind = up ? 'up' : gMaint ? 'mt' : null;
    let el = $('#maint');
    Cloud.hold(!!kind || banned);
    if (!kind) { if (el) { el.classList.remove('on'); el.dataset.k = ''; } clearInterval(gTimer); gTimer = 0; return; }
    if (!el) { el = document.createElement('div'); el.id = 'maint'; document.body.appendChild(el); }
    const d = up || gMaint, sig = kind + '|' + (d.msg || '') + '|' + (d.until || '');
    if (el.dataset.k === sig && el.classList.contains('on')) return;
    el.dataset.k = sig;
    const lines = String(d.msg || '').split('\n').map(x => x.trim()).filter(Boolean);
    const head = lines[0] || (kind === 'up' ? '더 나아진 저승사자 키우기를 만나 보세요!' : '더 좋은 저승을 만들고 있어요. 잠시만 기다려 주세요!'), notes = lines.slice(1).map(x => x.replace(/^[-•·]\s*/, ''));
    const plat = Native.platform(), until = kind === 'mt' && d.until ? new Date(+d.until) : null;
    const hh = t => `${t.getMonth() + 1}/${t.getDate()} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
    el.innerHTML = `<div class="gt-box gt-${kind}">
      <div class="up-hd gt-hd"><div class="up-sn">${Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:-${(i * 13) % 6}s;animation-duration:${4 + (i % 4)}s"></i>`).join('')}</div>
        <span class="up-tag ${kind === 'up' ? 'must' : 'gt-mt-tag'}">${kind === 'up' ? '🔒 필수 업데이트' : '🔧 서버 점검'}</span>
        <div class="up-stage">${kind === 'mt' ? '<div class="gt-tools"><i>🔨</i><i>🪛</i><i>🏮</i></div>' : ''}<div class="up-ring"></div><canvas id="gt-cv" width="44" height="51"></canvas></div>
        <h2>${kind === 'up' ? '새 버전으로 업데이트해 주세요' : '서버 점검 중이에요'}</h2><p>${esc(head)}</p></div>
      ${notes.length ? `<div class="up-notes"><h4>${kind === 'up' ? '새로워진 점' : '점검 내용'}</h4><ul>${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
      ${until ? `<div class="gt-time"><span>예상 종료 <b>${hh(until)}</b></span><span>남은 시간 <b id="gt-left">-</b></span></div>` : ''}
      <p class="up-sub">${kind === 'up' ? '이 버전은 더 이상 이용할 수 없어요.<br>업데이트하면 저장된 기록 그대로 이어서 할 수 있어요.' : '점검이 끝나면 자동으로 다시 열려요.<br>진행은 이 기기에 그대로 저장돼요.'}</p>
      <button class="up-go" id="gt-go"><span>${kind === 'up' ? `${plat === 'ios' ? 'App Store' : 'Google Play'}에서 업데이트` : '다시 확인'}</span></button>
      <div class="gt-sub"><button class="btn dark" id="gt-news">📋 업데이트 내용 보기</button></div>
      <div class="gt-news" id="gt-nl" hidden></div>
      ${kind === 'up' ? '<p class="gt-tip">업데이트 버튼이 안 보이면 스토어 앱을 껐다 켜 주세요.</p>' : ''}</div>`;
    el.querySelector('#gt-go').onclick = () => { Sound.play('open'); if (kind === 'up') Native.openStore(); else maintCheck(); };
    el.querySelector('#gt-news').onclick = async () => {   // 최근 공지 3개를 이 화면 안에서 펼쳐 보기 (카페 공지 게시판 링크도)
      if (cafeUrl()) { openCafe('update'); return; }   // 카페가 있으면 업데이트 게시판으로 바로
      Sound.play('open'); const nl = el.querySelector('#gt-nl'); if (!nl) return;
      if (!nl.hidden) { nl.hidden = true; return; }
      nl.hidden = false; nl.innerHTML = '<p class="mute">불러오는 중…</p>';
      const list = (await loadNotices()).slice(0, 3);
      nl.innerHTML = (list.length ? list.map(n => `<div class="gt-n"><b>${esc(n.title)}</b><small>${fmtDate(n.at)}</small><p>${esc(n.body || '').replace(/\n/g, '<br>')}</p></div>`).join('') : '<p class="mute">아직 공지가 없어요</p>')
        ;
    };
    previews = previews.filter(p => p.c.id !== 'gt-cv');
    previews.push({ c: el.querySelector('#gt-cv'), kind: S().kind || 'm', rank: S().rank || 0, pose: kind === 'up' ? 'reap' : 'idle', dc: 1, keep: 1 });
    clearInterval(gTimer); gTimer = 0;
    if (until) { const tickT = () => { const l = $('#gt-left'); if (!l) return; const ms = until - Date.now(); l.textContent = ms <= 0 ? '곧 열려요' : ms >= 3600e3 ? `${Math.floor(ms / 3600e3)}시간 ${Math.floor(ms % 3600e3 / 60e3)}분` : `${Math.ceil(ms / 60e3)}분`; }; tickT(); gTimer = setInterval(tickT, 1000); }
    el.classList.add('on');
  }
  // 운영자가 보낸 예약 알림: 게임을 켜 둔 사람에게는 그 시각에 게임 안에서 보여 줌
  // 원격 푸시: 알림이 허용돼 있으면 토큰을 서버에 올려 둠 (운영자 우편 · 이벤트 소식이 폰으로 옴)
  function remotePush() {
    if (!Native.isApp() || !Cloud.ready()) return;
    Native.pushInit(tok => { const k = tok + '|' + (Cloud.uid() || ''); if (S().pushTok === k) return; Cloud.rpc('save_push', { p_token: tok, p_dev: Stats.devId(), p_platform: Native.platform(), p_lang: I18N.lang || 'ko' }).then(ok => { if (ok) { S().pushTok = k; Game.save(); } }); },
      (m, tapped) => { const kind = (m && m.data && m.data.kind) || ''; if (kind === 'mail') { refreshMail(); if (tapped) setTimeout(mailModal, 600); }
        if (!tapped && m && m.title) toast(`${esc(m.title)}${m.body ? `<br><small>${esc(m.body)}</small>` : ''}`, 3200); });
  }
  function opNotices() { Push.dueNow().forEach(x => got(`<b>${esc(x.title)}</b>${x.body ? `<br>${esc(x.body)}` : ''}`, { emo: '📣', soft: true })); }
  // ---------- 새 버전 안내: 서버의 config/version 과 내 앱 빌드 번호를 비교 ----------
  // data: { android: { latest, min }, ios: { latest, min }, msg } — latest 보다 낮으면 안내(닫기 가능), min 보다 낮으면 '필수 업데이트' 화면(닫기 없음)
  // 게임을 켤 때 + 홈에서 돌아올 때 + 1분마다 확인 (홈에 내려 둔 옛 버전도 바로 막힘). 닫기 가능한 안내는 12시간에 한 번만
  let upSoftAt = 0;
  if (!Native.isApp()) window.__recheck = () => { upSoftAt = 0; linksLoad(); maintCheck(); updateCheck(); };   // 웹 미리보기(테스트 페이지)에서만: 점검 · 업데이트 · 카페 설정 다시 읽기
  async function updateCheck() {
    if (!Native.isApp() || !Cloud.ready()) return;
    try {
      const plat = Native.platform(), mine = await buildNo(); if (!mine) return;
      const doc = await Cloud.db.doc('config/version').get();
      const d = (doc.exists && doc.data()) || {}, v = d[plat] || {}, latest = +v.latest || 0, min = +v.min || 0;
      const force = mine < min, wasF = !!gForce;
      gForce = force ? { msg: d.msg } : null;
      if (force || wasF) { renderGate(); return; }
      if (mine >= latest) return;
      if (Date.now() - upSoftAt < 12 * 3600e3 || $('#modal').classList.contains('on')) return;
      upSoftAt = Date.now();
      const lines = String(d.msg || '').split('\n').map(x => x.trim()).filter(Boolean), head = lines.length ? lines[0] : '더 나아진 저승사자 키우기를 만나 보세요!', notes = lines.slice(1).map(x => x.replace(/^[-•·]\s*/, ''));
      const box = modal(`<div class="up">
        <div class="up-hd"><div class="up-sn">${Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:-${(i * 13) % 6}s;animation-duration:${4 + (i % 4)}s"></i>`).join('')}</div>
          <span class="up-tag">✨ 새 버전</span>
          <div class="up-stage"><div class="up-ring"></div><canvas id="up-cv" width="44" height="51"></canvas></div>
          <h2>새 버전이 나왔어요</h2><p>${esc(head)}</p></div>
        ${notes.length ? `<div class="up-notes"><h4>새로워진 점</h4><ul>${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
        <p class="up-sub">업데이트해도 저장된 기록은 그대로 남아요.</p>
        <button class="up-go" id="up-go"><span>${plat === 'ios' ? 'App Store' : 'Google Play'}에서 업데이트</span></button>
        <button class="up-later" data-act="close">나중에 할게요</button></div>`, true);
      box.classList.add('up-box');
      previews.push({ c: box.querySelector('#up-cv'), kind: S().kind || 'm', rank: S().rank || 0, pose: 'reap', dc: 1 });
      box.querySelector('#up-go').onclick = () => Native.openStore();
    } catch (e) { /* 서버에 못 닿으면 조용히 넘어감 */ }
  }
  // ---------- 시작 ----------
  function initGame() {
    Remote.boot();   // 서버 밸런스(config/balance): 기기에 기억해 둔 값 먼저
    Game.load();
    Scene.init($('#cv'), { openTank: () => journey('tank'), roomLocked: (k, need) => { if (need) toast(`${RANKS[need].name} 승진 후 열려요`, 2200); }, roomThings: (k, n) => Rooms.things(k, n), roomTap: (k, t, p) => roomTap(k, t, p), patImg, reaperDeco: () => evDeco(), trail: () => NewYear.wearing('bujeok'), collect, wraithTap, wraithGone, impTap, impHit, impKill, charm: () => { const id = Charms.eqId(); return id ? { im: Charms.mini(id), col: Charms.GCOL[Charms.C(id).g], paper: Charms.C(id).paper, gi: PET_ORDER.indexOf(Charms.C(id).g) } : null; }, weakTap, twTap, twClear, twHurt, twLoot, tick, poi, npcHot, docsCount: () => Life.docsCount(), ghostTap, decorPlaced: () => (visiting ? visiting.placed : Decor.ensure().placed).filter(p => Decor.D(p.id)), decorTap, decorPick, decorDrop, pendTap, pendMoved, decorLift: () => { closePendPop(); invDim(true); }, propReady: k => !Game.mapPos().visit && Life.propReady(k), clue: () => Story.clueActive(), moved: () => tutEv('move'), gardenReady: () => Life.alerts().garden });
    setTimeout(() => { const h = $('#drag-hint'); if (h) h.classList.add('gone'); }, 6000);
    $('#labels').innerHTML = Object.entries(POI_LABEL).map(([k, v]) => `<span class="plabel" id="lb-${k}">${v}</span>`).join('');
    Game.apply(); if (S().kind) { Decor.grantRank(S().rank); Decor.grantStory(Math.max(-1, (S().story || {}).ch - 1)); }
    Sound.set(S().sound, S().bgm); Sound.init();
    document.querySelectorAll('img[data-ic]').forEach(i => (i.src = IC(i.dataset.ic, 3)));
    document.querySelectorAll('img[data-ui]').forEach(i => (i.src = IC(i.dataset.ui, 3)));
    document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => { if (sheetDrag.moved) return; if (tab === b.dataset.tab && sheetOpen()) { closeSheet(); Sound.play('open'); return; } goTab(b.dataset.tab); Sound.play('open'); tutEv('tab:' + tab); }));
    $('#sheet-h').addEventListener('click', () => { if (sheetDrag.moved) return; closeSheet(); Sound.play('open'); });
    sheetSwipe(); document.addEventListener('dragstart', e => e.preventDefault()); // 아이콘 이미지가 끌려가며 터치가 취소되지 않게
    $('#btn-tgift').addEventListener('click', tgiftBox); $('#btn-month').addEventListener('click', monthBox); $('#month-ic').src = IC('mpass', 2); $('#btn-fpass').addEventListener('click', () => fpassBox()); $('#fpass-ic').src = IC('fpass', 2); $('#btn-pass').addEventListener('click', () => passBox()); $('#pass-ic').src = IC('spass', 2);
    $('#btn-boost').addEventListener('click', boostAsk);
    $('#btn-attend').addEventListener('click', attendModal);
    $('#btn-nb').addEventListener('click', () => { Sound.play('open'); nbModal(); });
    $('#region').addEventListener('click', () => { if (!BAL.mapsOn || !mapDropOk()) return; Sound.play('open'); mapDrop(); });   // 지나온 지역 다시 가기: 이름표 바로 밑에 목록이 펼쳐짐
    document.addEventListener('pointerdown', e => { const d = $('#rgdrop'); if (d && !d.contains(e.target) && !$('#region').contains(e.target)) mapDropClose(); }, true);   // 바깥을 누르면 닫힘
    $('#btn-quest').addEventListener('click', questModal); $('#btn-goal').addEventListener('click', () => { Sound.play('open'); goalModal(); });
    $('#btn-parade').addEventListener('click', paradeAsk);
    $('#btn-fish').addEventListener('click', () => { Sound.play('open'); fishModal(); });
    // 눈 버튼 도트 아이콘 (눈 / 사선 친 눈)
    const HUDI = {
      mail: [['............', '.KKKKKKKKKK.', '.KWWWWWWWWK.', '.KRWWWWWWRK.', '.KWRWWWWRWK.', '.KWWRRRRWWK.', '.KWWWWWWWWK.', '.KWWWWWWWWK.', '.KKKKKKKKKK.', '............'], { K: '#2a1a14', W: '#f4ecd8', R: '#d8403a' }],
      rank: [['.KKKKKKKKKK.', 'KYYYYYYYYYYK', 'KYKYWYYYYKYK', 'KYKYWYYYYKYK', '.KKYYYYYYKK.', '..KKYYYYKK..', '....KYYK....', '.....KK.....', '....KYYK....', '...KOOOOK...', '...KKKKKK...'], { K: '#3a2408', Y: '#ffd34a', W: '#fff4c0', O: '#c87a10' }],
      eye: [['............', '....KKKK....', '..KKWWWWKK..', '.KWWWKKWWWK.', 'KWWWKBBKWWWK', 'KWWWKBBKWWWK', '.KWWWKKWWWK.', '..KKWWWWKK..', '....KKKK....', '............'], { K: '#14101e', W: '#f4f0ff', B: '#5a7aff' }],
      eyeoff: [['..........RR', '....KKKK.RR.', '..KKWWWWRRK.', '.KWWWKKRRWK.', 'KWWWKBRRKWWK', 'KWWWKRRKWWWK', '.KWWRRKWWWK.', '..KRRWWWKK..', '.RRKKKK.....', 'RR..........'], { K: '#14101e', W: '#9a96a8', B: '#5a5a7a', R: '#ff4a5a' }],
    };
    const hudIc = k => { const [rows, pal] = HUDI[k]; return bake(rows, pal).toDataURL(); };
    // 화면 버튼 숨기기/보이기 (설정에서 켜고 끔 · 맵을 넓게 보고 소품을 누르기 쉽게) · 이 기기에 기억
    try { if (localStorage.getItem('reaper_uioff') === '1') document.body.classList.add('ui-off'); } catch (e) {}
    $('#btn-tower').addEventListener('click', () => { if (!parade && !tower) towerAsk(); });
    { const im = $('#btn-tower img'); if (im && typeof TOWER_ART !== 'undefined') { im.removeAttribute('data-ui'); im.src = TOWER_ART.icon().toDataURL(); } }   // 탑 아이콘 (저승왕 + 탑)
    $('#btn-winter').addEventListener('click', winterBox); $('#btn-wattend').addEventListener('click', winterAttBox); Winter.onSpawn(() => { winterHud(true); Sound.play('open'); }); NewYear.onSpawn(() => { winterHud(true); Sound.play('open'); });
    $('#btn-office').addEventListener('click', enterOffice);
    menuGroups();
    $('#btn-rankb').addEventListener('click', rankModal);
    $('#me-card').addEventListener('click', statsModal);
    { const ni = $('#notice-ic'); if (ni) ni.src = megaIc(3); }
    { const cb = $('#btn-cafe'); if (cb) cb.hidden = !cafeUrl(); }
    $('#btn-notice').addEventListener('click', () => noticeModal(false));
    $('#btn-cafe').addEventListener('click', () => openCafe(false));
    $('#btn-mail').addEventListener('click', mailHub);
    setTimeout(noticeStartup, 1500); setInterval(refreshMail, 60e3); setTimeout(refreshMail, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(refreshMail, 800); }); // 새 우편 · 공지 N 표시: 1분마다 + 게임으로 돌아올 때
    Board.listen(applyPlace); Board.init();
    $('#story-bar').addEventListener('click', storyTap);
    $('#buffs').addEventListener('click', e => { const c = e.target.closest('[data-bf]'); if (c && c.classList.contains('bf-fev')) { e.stopPropagation(); Sound.play('open'); return evModal(); } if (c && c.classList.contains('bf-lvp')) { e.stopPropagation(); return c.dataset.bf === 'list' ? lvpDrop(c) : lvPackBox(+c.dataset.bf); } if (c) toast(`${c.dataset.nm} · ${c.dataset.bf} · ⏱ ${c.querySelector('b').textContent}`, 2400); });
    $('#btn-set').addEventListener('click', settings);
    $('#cur-jade').addEventListener('click', () => { goTab('shop'); });
    $('#panel').addEventListener('click', onPanel);
    setInterval(hud, 200);
    setInterval(() => { if (!document.hidden) { Game.save(); Board.push(); Stats.send(); if (S().kind) Cloud.pushSave(S()); } }, 5000);
    setTimeout(() => Stats.session(), 3000); // 이번 접속 기록 (익명 이용 통계)
    setTimeout(remotePush, 4000); // 원격 푸시 토큰 등록
    setInterval(drawPreviews, 160);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!Native.adActive()) Game.markAway(); Game.save(); if (S().kind) Cloud.pushSave(S(), true); } else { checkOffline(); setTimeout(monthClaim, 2000); } });
    window.addEventListener('pagehide', () => { Game.save(); if (S().kind) Cloud.pushSave(S(), true); });
    // 앱: 뒤로가기 = 열린 창 닫기, 백그라운드로 갈 때 저장, 결제 완료 → 지급
    Native.setBack(() => { if ($('#modal').classList.contains('on')) { const c = $('#modal [data-act="close"]'); if (c) c.click(); else if ($('#modal #lg-back')) langPicker(true); else if (!$('#modal .lg-list')) closeModal(); return true; } if ($('#promo').classList.contains('on')) { const c = $('#promo [data-act="close"], #promo #gs-skip:not(:disabled), #promo #ga-close'); if (c) c.click(); else closeOverlay(); return true; } return false; });
    Native.setPause(() => { Sound.pause(); Stats.send(true); if (!Native.adActive()) Game.markAway(); Game.save(); if (S().kind) Cloud.pushSave(S(), true); Push.leave(); });
    Native.setResume(() => { Sound.resume(); eventCfg(); setTimeout(refundCheck, 3000); setTimeout(remotePush, 2000); Push.back().then(opNotices); linksLoad(); balLoad(); maintCheck(); setTimeout(updateCheck, 600); banCheck(); setTimeout(refreshMail, 800); setTimeout(checkOffline, 300); }); // 아이폰에서 '다시 보임' 신호가 늦거나 안 와도 보상
    Push.back(); setInterval(() => { if (!document.hidden) { Push.keep().then(opNotices); maintCheck(); updateCheck(); banCheck(); if (Date.now() - linksAt > 10 * 60e3) { linksLoad(); balLoad(); } } }, 60e3); // 앱을 켜면 곧 울릴 알림은 지우고, 켜 둔 동안에도 알림을 미리 예약
    let retryNoteAt = 0;
    Native.setVerifier(verifyPay, () => toast('결제를 확인할 수 없어요. 문제가 있으면 1:1 문의로 알려 주세요', 3200), () => { if (Date.now() - retryNoteAt > 60e3) { retryNoteAt = Date.now(); toast('⏳ 결제를 확인하는 중이에요. 확인되면 바로 지급돼요 (인터넷 연결을 확인해 주세요)', 3600); } }, ownedVerified);
    setTimeout(refundCheck, 9000);
    Native.setPay((gid, key) => grantPaid(gid, key), gid => { if (gid === 'noads') S().noAds = true; if (!S().bought[gid]) { S().bought[gid] = 1; S().ownedOnly = S().ownedOnly || {}; S().ownedOnly[gid] = 1; } Game.save(); }, () => { if (tab === 'shop') render(); }, key => !!(S().txDone || []).includes(key));   // ownedOnly: 스토어가 '가지고 있음'만 알려 준 상태 → 나중에 검증된 거래가 오면 내용물(옥 · 졸개)을 지급
    render(); hud();
    // 로그인 성공 → 다시 켜지 않고 그 자리에서 서버 기록을 맞춤
    Cloud.setOnLogin(() => { Cloud.setSynced(false); closeModal(); toast('☁️ 로그인했어요', 1600); Board.init(); cloudSync(); setTimeout(eventCfg, 1500); });
    if (!S().kind && !I18N.chosen()) { langPicker(true); } // 처음 켜면 언어부터 고르기
    else if (!S().kind) startFlow();
    else if (!Cloud.signedIn()) afterLoad(); // 로그인했으면 서버 기록을 맞춘 뒤에
  }

  // ---------- 수확 / 원귀 ----------
  function collect(s, who, x, y) {
    if (!S().kind) return;
    if (s.pat) { patCollected(x, y); return; } // 겨울 이벤트 팥 영혼
    const v = Game.collect(s.tier, who);
    if (who === 'tap') tutEv('tap');
    Life.qEvent('soul'); if (who === 'tap') Life.qEvent('tap');
    if (s.sp >= 0) { const first = Life.catchSpecial(s.sp); if (!first && BAL.mapsOn && (who !== 'tap' || $('#modal').classList.contains('on') || sheetOpen() || $('#rgdrop'))) { if (x != null) float(x, y, `✨ ${I18N.on ? I18N.t(SPECIALS[s.sp].name) : SPECIALS[s.sp].name}`, 't2'); } else toastCalm(first ? `📖 도감 등록! ${SPECIALS[s.sp].name}을 거뒀다 (혼 수확 +2%)` : `✨ ${SPECIALS[s.sp].name}을 거뒀다`, 3000); }
    else if (BAL.mapsOn && !parade && !visiting) { const rn = regionNow(); if (rn && rn.L.soul && Life.rsdMark(rn.key)) { Sound.play('collect', 2); rbanner('lm', rn.L.sname, `혼령 도감 등록 · 혼 수확 +${+(BAL.rsdB * 100).toFixed(1)}%`); } }   // 지역 혼령: 그 지역에서 처음 거두면
    let shown = v;
    if (parade) { parade.gained += v; if (who === 'tap') { parade.combo++; parade.comboT = 1.6; parade.max = Math.max(parade.max, parade.combo); const bonus = v * Math.min(4, parade.combo * 0.1); Game.gain(bonus); parade.gained += bonus; shown += bonus; } }
    if (who !== 'minion' || Math.random() < 0.7) float(x, y, '+' + fmt(shown), 't' + s.tier + (who === 'tap' ? ' tap' : ''));
    const now = performance.now();
    if (who !== 'minion' || now - sndT > 400) { Sound.play('collect', s.tier); sndT = now; }
    // (황금 · 불꽃 혼 알림은 없앰 — 화면에 떠오르는 숫자로만)
  }
  // 부적 '팡!': 원귀 · 탑 적을 때릴 때 0.7초에 한 번 부적을 날림
  let zapT = 0;
  function charmZap() { if (!Charms.eqId()) return; const now = performance.now(); if (now - zapT < 700) return; zapT = now; Scene.charmFire(); }
  function hitW(dmg, x, y, tap) {
    if (!Scene.wraithAlive()) return; dmg *= Charms.wraithMul(); charmZap();   // 부적: 원귀 퇴치 피해 + 팡!
    const killed = Scene.hitWraith(dmg);
    const p = Scene.wraithPos();
    float(x != null ? x : p.x + rnd(-20, 20), y != null ? y : p.y - 30 + rnd(-10, 10), '-' + fmt(dmg), 'dmg');
    const now = performance.now();
    if (tap || now - hitSnd > 300) { Sound.play('hit'); hitSnd = now; }
    if (killed) onKill(p);
  }
  // 저승탑: 쫄따구 (누르면 원귀에게 1.5배 피해 · 저승사자에게 닿으면 1.5초 깎임) · 약점 부적 (누르면 5배)
  const towerTapOk = () => { const now = performance.now(); tower.taps = tower.taps.filter(q => now - q < 1000); if (tower.taps.length >= 10) return false; tower.taps.push(now); return true; };
  function impTap(x, y) { if (!tower || tower.done || !towerTapOk()) return; Sound.play('collect', 1); impKill(); const d = Game.towerTap() * 1.5 * twTapMul(); float(x, y - 10, '-' + fmt(d), 'dmg'); Scene.twAuto(d, true); }
  function impKill() { if (!tower || tower.done) return; const n = twP('p_imp'); if (n) tower.el = Math.max(0, tower.el - BAL.TWX.pImp * n); }
  function impHit() { twHurt(); }
  function weakTap(x, y) { if (!tower || !towerTapOk()) return; Sound.play('promote'); float(x, y - 20, '약점!', 'big'); hitW(Game.towerTap() * 5, x, y, true); }
  function wraithTap(x, y) {
    if (tower) { if (towerTapOk()) hitW(Game.towerTap(), x, y, true); return; }   // 탑: 1초에 10번까지만 셈
    if (Scene.wraithAlive()) wTapped = true; hitW(Game.tapDmg(), x, y, true);
  }
  // ---------- 입문 축제 (첫 생애 처음 10분 · 혼 ×5) ----------
  let festWas = -1, funAcc = 0;
  // 차사 승진 뒤 신입 차사 패키지: 다른 창이 떠 있으면 닫힐 때까지 기다렸다가 한 번만
  function starterTry() {
    const s = S(); if (!s.stPend) return;
    if (s.stOffer || s.reborn || Game.iapLeft('starter') <= 0) { s.stPend = 0; return; }
    if ($('#modal').classList.contains('on') || tutEl || mtEl || $('#promo').classList.contains('on') || document.querySelector('.tk-bg, .overlay.on, #overlay.on')) return;
    s.stPend = 0; s.stOffer = 1; Game.save(); iapBox('starter');
  }
  // 새 계정(이번 업데이트 뒤 만든 0환): 축제 종료 창을 볼 때까지 공지 · 집무실 안내 · 이벤트 소개는 뒤로 미룸
  const isNewb = () => !!(S().newbie || S().fest) && !S().reborn;
  const festEndDue = () => isNewb() && !!S().fest && !S().festSeen && Game.festLeft() <= 0;
  const newbHold = () => isNewb() && !S().festSeen;
  const vipPend = () => !!S().stPend || festEndDue();   // 신입 패키지 · 축제 종료 창이 기다리는 중
  const popFree = () => !$('#modal').classList.contains('on') && !tutEl && !mtEl && !$('#promo').classList.contains('on') && !document.querySelector('.tk-bg') && !parade && !$('#rgdrop');
  function festStartBox() {
    if (!popFree()) { setTimeout(festStartBox, 1500); return; }
    Sound.play('promote');
    got(`<b>지금부터 10분 동안 혼 수확 ×${BAL.festMul}!</b><br>${RIC('soul')}시작 선물 혼 +${fmt(BAL.festSouls)}<br><small>남은 시간은 왼쪽 위에서 볼 수 있어요</small>`, { art: festArt('flame'), title: '입문 축제 시작!' });
  }
  function festTick(dt) {
    const L = Game.festLeft();
    if (L > 0) {
      // 첫 원귀는 튜토리얼이 끝나면 곧바로
      if (!S().fw && S().tut === 'done' && nextWraith > 8) nextWraith = 8;
    }
    festWas = L;
    // 차례: 신입 차사 패키지 → 축제 종료 창 → 내일 선물
    if (S().stPend) { if (Date.now() - promoAt > 1500) starterTry(); }
    else if (festEndDue()) { if (popFree()) { S().festSeen = 1; Game.fun('festEnd'); Game.save(); festEndBox(); } }
    else if (Game.d2Ready() && popFree()) { const r = Game.d2Claim(); if (r) { Game.fun('d2'); Sound.play('promote'); render(); got(`어제 약속한 선물이에요!<br>${RIC('jade')}옥 +${r.jade} · ${RIC('tk')}소환권 +${r.tickets}`, { art: festArt('gift'), title: '다시 와 줘서 고마워요!' }); } }
    else if (newsDue() && popFree() && !$('#rbn') && !gotList.length && !visiting) { S().newsG = 1; Game.save(); newsGuide(0); }
    funAcc += dt; if (funAcc > 20) { funAcc = 0; Stats.fun(); }
  }
  // 이번 업데이트 새 기능 안내: 모든 계정 한 번 (기존 차사는 업데이트 첫 접속 때 '다녀오셨어요' 뒤 · 새 계정은 튜토리얼 · 입문 축제 · 첫 승진 뒤) · 설정에서 다시 보기
  const newsDue = () => !!BAL.mapsOn && !S().newsG && !!S().kind && S().tut === 'done' && !newbHold() && ((S().rank || 0) >= 1 || (S().reborn || 0) > 0);
  const NEWS = [
    ['gate', '새로운 저승 지도', '지역마다 모습 · 길 · 배경음악이 달라졌어요', '벽과 물은 돌아서 걸어가요'],
    ['call', '지역 사람과 도감', '머리 위에 ! 가 뜬 사람에게 말을 걸어 보세요', '부탁을 들어주고 지역 도감을 채우면 보상을 받아요'],
    ['goal', '일일 퀘스트 · 수집', '오른쪽 별 버튼을 누르면 일일 퀘스트와 수집을 골라 볼 수 있어요', '빨간 점은 받을 보상이 있다는 뜻 · 칭호를 모으면 혼 수입이 늘어요'],
    ['step', '지나온 지역 다시 가기', '지역 이름표를 누르면 지나온 지역에 다시 갈 수 있어요', '남은 도감 · 의뢰를 마저 해 보세요'],
  ];
  function newsGuide(i) {
    const N = NEWS.length, c = NEWS[i], html = `<div class="got"><div class="got-ic"><img class="px" src="${IC(c[0], 5)}" alt=""></div><h2>${c[1]}</h2><p class="got-t">${c[2]}<br><small>${c[3]}</small></p><p class="mute nw-pg">${i + 1} / ${N}</p></div><div class="acts">${i > 0 ? '<button class="btn dark" id="nw-prev">이전</button>' : ''}<button class="btn red" id="nw-next">${i < N - 1 ? '다음' : '확인'}</button></div>`;
    if (i === 0 && !$('#modal').classList.contains('on')) Sound.play('promote');
    const box = $('#modal').classList.contains('on') && $('#nw-next') ? modalSwap(html) : modal(html);
    const pv = box.querySelector('#nw-prev'); if (pv) pv.onclick = () => { Sound.play('tap'); newsGuide(i - 1); };
    box.querySelector('#nw-next').onclick = () => { if (i < N - 1) { Sound.play('tap'); newsGuide(i + 1); } else closeModal(); };
  }
  function festEndBox() {
    const a = Game.attendState(), nb = typeof Game.nbOn === 'function' && Game.nbOn();
    Sound.play('promote');
    const box = modal(`<div class="got-ic">${festArt('flame')}</div><h2>입문 축제 끝!</h2><p class="mute" style="text-align:center">처음 10분, 수고 많았어요. 이제부터 진짜 근무예요!</p>
      <div class="fest-gift"><b>${festGiftIc()}내일 다시 오면</b><span>${RIC('jade')}옥 ${BAL.d2Jade} + ${RIC('tk')}소환권 ${BAL.d2Tk}장</span><small>내일(한국 시간) 접속하면 바로 받아요${a && a.reward ? ` · 출석 보상 옥 ${a.reward}도 함께` : ''}</small></div>
      <p class="note" style="text-align:center">자리를 비워도 저승 장부에 혼이 쌓여요. 다음 승진: <b>${Game.nextRank() ? Game.nextRank().name + ' · Lv.' + Game.nextRank().lv : '-'}</b></p>
      <div class="acts">${nb ? '<button class="btn" id="fe-nb">신입 수련 보기</button>' : ''}<button class="btn red" data-act="close">계속 근무</button></div>`);
    const b = box.querySelector('#fe-nb'); if (b) b.onclick = () => { closeModal(); nbModal(); };
  }
  function onKill(p) {
    Sound.play('kill');
    const nwOn = Scene.wraithNamed(); S().stats.wraith++; Ret.wraithKill(); Life.qEvent('wraith'); { const rn = typeof regionNow === 'function' ? regionNow() : null; if (rn && rn.L.wv != null) rdexGot(rn.key + ':w', Scene.wrName(rn.L.wv)); } Game.passXp('wraith'); if (wTapped) { Game.weekWraith(); fevDrop('w'); } wTapped = false;
    const amt = Math.max(Game.incomePerSec() * 8, Game.value() * 10) * Game.mapCap(); // 원귀 퇴치 보상 (지나온 지역에선 그 지역 상한)
    Game.gain(amt);
    let jade = 0;
    if (!S().fw && S().newbie) { S().fw = 1; Game.fun('wraith'); jade += BAL.fwJade; S().jade += BAL.fwJade; }   // 첫 원귀: 옥 듬뿍
    else if (Math.random() < BAL.WRAITH_JADE_P) { jade = BAL.WRAITH_JADE_MIN + Math.floor(Math.random() * (BAL.WRAITH_JADE_MAX - BAL.WRAITH_JADE_MIN + 1)); S().jade += jade; }
    float(p.x, p.y - 40, '+' + fmt(amt), 'big');
    if (nwOn) { const rn = regionNow(), r = rn && Ret.nwKill(rn.key); if (r) popNw(Scene.wrName(rn.L.wv), r); }
    got(`👻 원귀 퇴치! +${fmt(amt)} 혼${jade ? ` · 옥 +${jade}` : ''}`, { soft: true, emo: '👻', actions: Game.adLeft('wraith') > 0 ? [{ label: `광고 보고 3배 (${Game.adLeft('wraith')})`, cls: 'jade', fn: () => { if (Game.adLeft('wraith') <= 0) return; ad(() => { Game.useAd('wraith'); Game.gain(amt * 2); got(`보상 3배! +${fmt(amt * 2)}`, { ic: 'soul' }); }); } }] : [] });
    Game.save();
  }
  function wraithGone() {}
  let lastTickAt = 0;
  // 이벤트 끝나는 시각을 서버에서 바꿀 수 있게: docs 'config/event' { winterEnd: '2026-12-31T23:59:59+09:00' }
  let evCfgTry = 0;
  async function eventCfg() { try { if (!Cloud.ready()) return; const doc = await Cloud.db.doc('config/event').get(); const d = doc.exists ? doc.data() || {} : {}; if (d.winterEnd) Winter.setEnd(Date.parse(d.winterEnd)); if (d.nyEnd) NewYear.setEnd(Date.parse(d.nyEnd));
      // 미리 켜서 시험: { winterStart · nyStart: ISO 시각, test: 'owner' 면 운영자 계정에만 } — 지우면 원래 날짜로
      let me = true; if (d.test === 'owner') { me = Cloud.signedIn() ? await Cloud.user.isOwner() : null; if (me === null && evCfgTry++ < 6) setTimeout(eventCfg, 5000); me = !!me; }   // 로그인 · 확인이 늦으면 5초 뒤 다시   // 순위판(Board) 준비를 기다리지 않고 서버에 바로 확인
      Winter.setStart(me && d.winterStart ? Date.parse(d.winterStart) : 0); NewYear.setStart(me && d.nyStart ? Date.parse(d.nyStart) : 0);
      // 그 날짜인 것처럼 보기: { now: '2027-02-01T09:00:00+09:00' } — 이벤트 시계만 옮김 (예: 이벤트가 다 끝난 2월 화면)
      const sh = me && d.now ? Date.parse(d.now) - Date.now() : 0; Winter.setShift(sh > 0 || sh < 0 ? sh : 0); NewYear.setShift(sh > 0 || sh < 0 ? sh : 0); winterHud(); } catch (e) {} }
  // ---------- 겨울 이벤트 '동짓날 팥죽' ----------
  let winterAcc = 0, winterIntro = false;
  // 팥 영혼 그림 (팥알 모양 혼불 · 작은 눈)
  let patC = null, bokC = null; const patImgOf = id => id === 'n27' ? (bokC || (bokC = bokCanvas())) : (patC || (patC = patCanvas()));
  const patImg = () => patImgOf(EvNow().id);
  const patIcon = sc => { const k = 'pat' + EvNow().id + sc; return urls[k] || (urls[k] = toURL(patImg(), sc)); };
  // 복주머니 영혼 그림 (붉은 복주머니 · 금빛 매듭 · 작은 눈)
  function bokCanvas() { const c = document.createElement('canvas'); c.width = 12; c.height = 14; const g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    r(5, 0, 2, 1, '#fff4c0'); r(4, 1, 4, 2, '#ffd34a'); r(3, 2, 1, 1, '#ffd34a'); r(8, 2, 1, 1, '#ffd34a');                 // 금빛 매듭 · 끈
    r(3, 3, 6, 1, '#1a0a0c'); r(2, 4, 8, 1, '#1a0a0c'); r(1, 5, 10, 6, '#1a0a0c'); r(2, 11, 8, 1, '#1a0a0c'); r(3, 12, 6, 1, '#1a0a0c'); // 외곽선
    r(3, 4, 6, 1, '#ff5a5a'); r(2, 5, 8, 6, '#d8323c'); r(3, 11, 6, 1, '#8a1a26');                                        // 주머니
    r(2, 5, 2, 2, '#ff8a7a'); r(4, 9, 4, 1, '#ffd34a'); r(5, 8, 2, 3, '#ffd34a');                                        // 윤기 · 복 무늬
    r(4, 6, 1, 2, '#ffffff'); r(7, 6, 1, 2, '#ffffff');                                                                  // 눈
    return c; }
  function patCanvas() { return (() => {
    const c = document.createElement('canvas'); c.width = 12; c.height = 14; const g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    r(5, 0, 2, 2, '#ff9a6a'); r(4, 1, 1, 2, '#ff9a6a'); r(6, 2, 2, 1, '#ffc8a0');                         // 위로 피어오르는 불꽃 끝
    r(3, 3, 6, 1, '#1a0a0c'); r(2, 4, 8, 1, '#1a0a0c'); r(1, 5, 10, 6, '#1a0a0c'); r(2, 11, 8, 1, '#1a0a0c'); r(3, 12, 6, 1, '#1a0a0c'); // 외곽선
    r(3, 4, 6, 1, '#a8343a'); r(2, 5, 8, 6, '#8a1e26'); r(3, 11, 6, 1, '#6a141a');                         // 팥알 몸통
    r(3, 5, 3, 1, '#c84a4a'); r(2, 6, 2, 2, '#c84a4a'); r(4, 6, 1, 1, '#ffd0c0');                          // 윤기
    r(4, 8, 1, 2, '#ffffff'); r(7, 8, 1, 2, '#ffffff'); r(5, 10, 2, 1, '#ffb0b0');                          // 눈 · 볼
    r(5, 4, 2, 1, '#f4ecdc');                                                                             // 팥 눈(흰 줄)
    return c; })(); }
  const dleft = ms => { const d = Math.ceil(ms / 86400e3); return d > 1 ? `${d}일` : `${Math.max(1, Math.ceil(ms / 3600e3))}시간`; };
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  // 카카오톡처럼 내리는 눈: 크기가 다른 동그란 눈송이가 좌우로 살랑이며 천천히 내려옴 (큰 눈은 가깝게 · 빠르게, 작은 눈은 멀리 · 느리게)
  let flakes = null;
  function snowTick(dt) {
    const c = $('#snow'); if (!c || c.hidden || document.hidden) return;
    const W = c.clientWidth, H = c.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (!W || !H) return;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mk = top => { const z = Math.random(); return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: 1 + z * z * 3.2, z, vy: 14 + z * 30, sw: 6 + Math.random() * 18, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.1, o: 0.55 + z * 0.4 }; };
    if (!flakes) flakes = Array.from({ length: 70 }, () => mk(false));
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const step = reduce ? 0 : Math.min(dt, 0.1);
    for (const f of flakes) {
      f.y += f.vy * step; f.ph += f.sp * step; const x = f.x + Math.sin(f.ph) * f.sw;
      if (f.y > H + 6) Object.assign(f, mk(true));
      const gr = g.createRadialGradient(x, f.y, 0, x, f.y, f.r * 1.8);
      gr.addColorStop(0, `rgba(255,255,255,${f.o})`); gr.addColorStop(0.55, `rgba(255,255,255,${f.o * 0.85})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, f.y, f.r * 1.8, 0, 6.2832); g.fill();
    }
  }
  let attDay = '', winterLate = {}, introShown = {};
  function winterHud(spawned) {
    const dNow = kstDay(Date.now() + (Native.isApp() ? 0 : window.__evShift || 0));                       // 한국 시간 0시가 지나면 출석 창 · 빨간 점을 바로 새로 고침
    if (attDay && dNow !== attDay && document.querySelector('#modal.on .wa')) winterAttBox();
    attDay = dNow;
    const E = EvNow(), on = E.active(), b = $('#btn-winter'); if (!b) return;
    b.hidden = !on; b.style.display = on ? '' : 'none'; $('#snow').hidden = !Winter.active() || Scene.inOffice() || Scene.inRoom() === 'hell' || !!S().snowOff;   // 눈은 겨울 이벤트에만 · 설정에서 끌 수 있음
    Scene.setXmas(Winter.active()); Scene.setNy && Scene.setNy(NewYear.active());
    const wch = E.ITEMS[E.attGoals[0].id].ch;
    const wa = $('#btn-wattend'); if (wa) { wa.hidden = !on; wa.style.display = on ? '' : 'none'; wa.querySelector('.dot').classList.toggle('on', on && (E.canAttend() || E.canMakeup())); if (on && wa.dataset.ev !== E.id) { wa.dataset.ev = E.id; $('#wattend-ic').src = toURL(SP.tinyReaper(S().kind || 'm', S().rank, 'down', 'idle', 0, wch), 2); } }
    document.body.classList.toggle('ev-ny', on && E.T.theme === 'ny');
    // 끝난 이벤트: 모았는데 못 받은 보상은 자동으로 지급 (이벤트마다 한 번)
    [Winter, NewYear].forEach(X => { if (X.active() || X.left() > 0 || !S().kind || winterLate[X.id]) return; const e0 = (S().ev || {})[X.id]; if (!e0 || !e0.n) return; winterLate[X.id] = true;
      const gs = X.goals.map((g, i) => X.claimable(g) ? X.claim(i) : null).filter(Boolean);
      if (gs.length) { render(); setTimeout(() => toast(`🎁 ${X.T.name} 보상을 받지 않아 자동으로 넣어 드렸어요: ${gs.map(g => g.kind === 'decor' ? Decor.D(g.id).name : Pets.P(g.id).name).join(' · ')}`, 4200), 1500); } });
    if (!on) { if (Scene.patCount()) Scene.clearPat(); return; }
    const e = E.st();
    if (b.dataset.ev !== E.id) { b.dataset.ev = E.id; $('#winter-ic').src = patIcon(2); Scene.clearPat(); b.querySelector('span').textContent = E.T.btn; const ws = $('#btn-wattend span'); if (ws) ws.textContent = E.T.att; }
    $('#winter-t').textContent = `${e.n}/${EvNow().max}`;
    b.querySelector('.dot').classList.toggle('on', EvNow().hasDot());
    if (!Scene.inOffice() && !(Scene.inArena && Scene.inArena())) { if (Scene.patCount() > e.pend) Scene.clearPat(); let k = e.pend - Scene.patCount(); while (k-- > 0) Scene.spawnPat(); } // 맵에 진짜 혼령처럼 나타남 → 저승사자가 거두거나 눌러서 거둠
    const nx = $('#wv-next'); if (nx) nx.textContent = EvNow().room() <= 0 ? (EvNow().done() ? '모두 모았어요' : '맵에 나타났어요!') : mmss(EvNow().nextIn());
    // 이벤트가 현재 행동을 가로채지 않도록 배너 대신 짧은 알림만 표시한다.
    if (!introShown[E.id] && !e.seen && S().tut === 'done' && !newbHold() &&
        popFree() && !Scene.inRoom() && !Scene.inOffice() && !document.querySelector('#rgdrop,.mgrp.open,#sheet.open')) {
      introShown[E.id] = true; e.seen = true; Game.save();
      toastAuto('이벤트 메뉴에서 ' + E.T.btn + ' 보상을 확인하세요', 2800);
    }
  }
  function patCollected(x, y) {
    const E = EvNow(), n = E.collect(); if (!n) return; const first = Life.catchSpecial(E.id === 'n27' ? SP_BOK : SP_PAT); if (first) setTimeout(() => toastAuto(`📖 도감 등록! ${E.T.soul}을 거뒀다 (혼 수확 +2%)`, 3200), 2700); Sound.play('buy'); winterHud(); if (x != null) float(x, y, `+1 ${E.T.soul}`, 't2');
    const reward = EvNow().goals.find(g => g.n === n);
    if (!reward) { toast(`<img class="px" src="${patIcon(2)}" style="width:16px;vertical-align:-3px"> ${E.T.soul} ${n}/${E.max}`, 2600); return; }
    got(`<b>${n}/${EvNow().max}</b><br>🎁 보상을 받을 수 있어요!`, { src: patIcon(5), title: `${E.T.soul} +1`, actions: [{ label: '보상 받으러 가기', cls: 'red', fn: winterBox }] });
  }
  // ---------- 겨울 출석 (동짓날 팥죽 창 맨 위) ----------
  const attTxt = r => r.hours ? `${r.hours}시간치 혼` : r.jade ? `옥 ${r.jade}개` : r.tickets ? `소환권 ${r.tickets}장` : Object.keys(r.seed).map(k => `${FLOWERS.find(f => f.id === k).name} 씨앗 ${r.seed[k]}개`).join(' · ');
  const TICKET = ['.KKKKKKKKKK.', 'KRRRRRRRRRRK', 'KRYYRRRRYYRK', '.RRRRWWRRRR.', 'KRYYRRRRYYRK', 'KRRRRRRRRRRK', '.KKKKKKKKKK.'];   // 소환권 도트
  const ticketIc = sc => urls['tk' + sc] || (urls['tk' + sc] = (() => { const c = document.createElement('canvas'); c.width = 12; c.height = 7; const g = c.getContext('2d'), P = { K: '#3a1018', R: '#d8323c', Y: '#ffd76a', W: '#fff4e0' };
    TICKET.forEach((row, y) => [...row].forEach((ch, x) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(x, y, 1, 1); } })); return toURL(c, sc); })());
  // 공지 나팔 (빨간 도트 · 아이폰 📢 이모지는 회색이라 직접 그림)
  const MEGA = ['..........K.', '........KKRK', '......KKRRRK', '.KKKKKRRWRRK', 'KYYKRRRWRRRK', 'KYYKRRRRRRRK', 'KYYKRRRRRRDK', '.KKKKKRRRDDK', '...KK.KKDDDK', '...KYK..KKDK', '...KKK....K.'];
  const megaIc = sc => urls['mg' + sc] || (urls['mg' + sc] = (() => { const c = document.createElement('canvas'); c.width = 12; c.height = 11; const g = c.getContext('2d'), P = { K: '#3a1018', R: '#e8343e', D: '#a81e2a', W: '#ffd0c8', Y: '#ffd76a' };
    MEGA.forEach((row, y) => [...row].forEach((ch, x) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(x, y, 1, 1); } })); return toURL(c, sc); })());
  // 옥 · 혼 · 소환권은 어디서나 게임 속 도트 아이콘으로 (이모지 💎 🔥 🎫 대신)
  const MIC = k => `<img class="px ric" src="${k === 'herb' ? FIC('mang') : IC(k, 2)}" alt="">`;   // 뒷산 도트 아이콘 (이모지 대신)
  const TIC = (sc = 2) => `<img class="px ric" src="${Raid.icon(sc)}" alt="">`;   // 토벌패
  const RIC = (k, sc = 2) => `<img class="px ric" src="${k === 'tk' ? ticketIc(sc) : IC(k, sc)}" alt="">`;
  const attIc = (r, sc = 2) => r.hours ? IC('soul', sc) : r.jade ? IC('jade', sc) : r.tickets ? ticketIc(sc) : FIC(Object.keys(r.seed)[0], 0, sc);
  // 이벤트 꾸미기 아이콘: 그림이 있는 건 저승사자에 입혀서, 부적 날리기는 부적 그림으로
  // 부적 날리기 아이콘: 정면 저승사자 + 양옆으로 날아오르는 부적 · 파란 영혼 빛과 빛 꼬리 (실제 효과 그대로)
  const bujeokIc = sc => { const k = 'bj4' + (S().kind || 'm') + S().rank + sc; return urls[k] || (urls[k] = (() => {
    const im = SP.tinyReaper(S().kind || 'm', S().rank, 'down', 'idle', 0, ''), W = im.width + 18, H = im.height + 4, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), R = (col, x, y, w, h, al) => { g.globalAlpha = al == null ? 1 : al; g.fillStyle = col; g.fillRect(x, y, w, h); };
    const ox = 9, oy = H - im.height, cx = Math.floor(W / 2);
    const trail = (pts, al) => pts.forEach(([x, y], i) => { const kk = (i + 1) / pts.length; R('#3a9cff', x - 1, y - 1, 3, 3, al * kk * 0.3); R(kk > 0.7 ? '#ffffff' : '#9af0ff', x, y, 1, 1, al * kk * 0.95); });
    const wisp = (x, y) => { R('#3a9cff', x - 2, y - 2, 4, 4, 0.3); R('#9af0ff', x - 1, y - 1, 2, 2, 1); R('#ffffff', x, y - 1, 1, 1, 1); };
    const paper = (x, y) => { R('#8a6020', x, y, 4, 6, 1); R('#fff0a8', x + 1, y + 1, 2, 4, 1); R('#d8323c', x + 1, y + 2, 2, 1, 1); R('#d8323c', x + 2, y + 4, 1, 1, 1); };
    // 등 뒤에서 양옆 위로 휘어 날아가는 빛 꼬리 (좌우 대칭)
    const L1 = [[cx - 4, 14], [cx - 6, 12], [cx - 8, 10], [cx - 9, 8], [cx - 10, 6], [cx - 11, 5], [cx - 12, 4]];
    const L2 = [[cx - 5, 20], [cx - 7, 19], [cx - 9, 18], [cx - 11, 17], [cx - 12, 16], [cx - 13, 15]];
    [L1, L2].forEach((L, j) => { trail(L, j ? 0.7 : 0.9); trail(L.map(([x, y]) => [W - 1 - x, y]), j ? 0.7 : 0.9); });
    wisp(cx - 12, 3); wisp(W - 1 - (cx - 12), 3); wisp(cx - 14, 14);
    paper(W - 1 - (cx - 14) - 2, 11);                                    // 막 날아오른 노란 부적 (곧 영혼 빛으로)
    g.globalAlpha = 1; g.drawImage(im, ox, oy);
    return toURL(c, sc); })()); };
  const evItemIc = (X, id, sc) => X.ITEMS[id].ch ? toURL(SP.tinyReaper(S().kind || 'm', S().rank, 'down', 'idle', 0, X.ITEMS[id].ch), sc) : bujeokIc(sc);
  const evDays = X => Math.round((X.endAt() - X.startAt) / 864e5);
  function winterAttHtml() {
    const a = EvNow().att(), can = EvNow().canAttend(), nx = a.n + 1;
    const cell = d => { const g = EvNow().attGoals.find(x => x.n === d), r = EvNow().attReward(d), done = d <= a.n, today = can && d === nx;
      const ic = g ? evItemIc(EvNow(), g.id, 2) : attIc(r, 2);
      const q = r.hours ? r.hours + 'h' : r.jade || r.tickets || Object.values(r.seed)[0];
      return `<div class="wa-c ${done ? 'done' : ''} ${today ? 'now' : ''} ${g ? 'big' : ''}"><small>${d}</small><img class="px" src="${ic}">${g ? '' : `<em>${q}</em>`}${done ? '<i>✓</i>' : ''}</div>`; };
    const goal = g => `<span class="${a.n >= g.n ? 'on' : ''}">${g.n}일 · ${EvNow().ITEMS[g.id].name}${a.n >= g.n ? ' ✓' : ''}</span>`;
    return `<div class="wa"><div class="wa-hd"><h4>${EvNow().T.attEmo} 출석부</h4><span><span>출석한 날</span> <b>${a.n}</b>/${EvNow().attMax}</span></div>
      <div class="wa-goal">${EvNow().attGoals.map(goal).join('')}</div>
      <div class="wa-grid">${Array.from({ length: EvNow().attMax }, (_, i) => cell(i + 1)).join('')}</div>
      <div class="wa-ft"><button class="btn ${can ? 'red' : 'dark'}" id="wa-go" ${can ? '' : 'disabled'}>${a.n >= EvNow().attMax ? '모두 받았어요' : can ? `출석하기<small class="wa-r">${attTxt(EvNow().attReward(nx))}</small>` : '내일 또 만나요'}</button>
      ${a.n < EvNow().attMax && EvNow().missed() > 0 ? `<div class="wa-mk"><span><b>놓친 날 ${EvNow().missed()}일</b><small>옥으로 하루씩 채울 수 있어요</small></span><button class="btn jade" id="wa-mk" ${EvNow().canMakeup() ? '' : 'disabled'}><span>${a.n + 1}일차 출석하기</span><em><img class="px" src="${IC('jade', 2)}">${EvNow().mkJade}</em></button></div>` : ''}
      <small>하루 한 번 · 기간은 ${evDays(EvNow())}일이라 ${evDays(EvNow()) - EvNow().attMax}일은 빠져도 괜찮아요 · 놓친 날은 옥으로 모두 채울 수 있어요</small></div></div>`;
  }
  function winterAttBox() {
    if (!EvNow().active()) return;
    const box = modal(`<div class="wv"><div class="wv-hd wa-top ${EvNow().T.theme}"><div class="wv-sn">${Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 53) % 100}%;width:${2 + (i % 3)}px;height:${2 + (i % 3)}px;animation-duration:${5 + (i * 7) % 5}s;animation-delay:-${(i * 11) % 7}s"></i>`).join('')}</div><span class="wv-tag">${EvNow().T.range}</span><h2>${EvNow().T.att}</h2><p>매일 출석하고 저승사자 꾸미기를 받아요</p></div>
      ${winterAttHtml()}</div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`, true);
    box.classList.add('wv-box');
    const done = r => { if (!r) return; Sound.play('buy'); closeModal(); hud(); winterHud(); render();
      const after = () => r.item ? got(`<b>${EvNow().ITEMS[r.item].name}</b><br>${EvNow().T.att} ${r.d}일 달성! ${EvNow().ITEMS[r.item].trail ? '이제 걸을 때마다 지나간 자리에 부적이 흩날려요.' : '저승사자가 바로 착용했어요.'}<br>내 정보에서 언제든 쓰기 · 벗기를 고를 수 있어요`, { src: evItemIc(EvNow(), r.item, 5), title: `${EvNow().T.season} 꾸미기 획득!`, then: winterAttBox }) : winterAttBox();
      got(`<b>${attTxt(r.r)}</b>${r.souls ? `<br>혼 +${fmt(r.souls)}` : ''}`, { src: attIc(r.r, 5), title: `${EvNow().T.att} ${r.d}일째!`, then: after }); };
    const ab = box.querySelector('#wa-go'); if (ab) ab.onclick = () => done(EvNow().attend());
    const mk = box.querySelector('#wa-mk'); if (mk) mk.onclick = () => { closeModal(); if (S().jade < EvNow().mkJade) { buyPage('jade'); return; } askBuy(`${EvNow().att().n + 1}일차 출석하기`, '놓친 날 하루를 출석한 것으로 채워요. 그날 보상도 받아요.', EvNow().mkJade, 0, () => done(EvNow().attend(true)), winterAttBox); };
  }
  function winterBox() {
    if (!EvNow().active()) return;
    const e = EvNow().st(), pct = Math.min(100, e.n / EvNow().max * 100);
    const goal = (g, i) => {
      const got_ = !!e.got[g.id], can = EvNow().claimable(g), d = g.kind === 'decor' ? Decor.D(g.id) : Pets.P(g.id);
      const img = g.kind === 'decor' ? decoThumb(g.id, 3) : petIcon(d, true);
      return `<div class="wv-goal ${got_ ? 'done' : can ? 'can' : ''}"><div class="wv-th"><img class="px" src="${img}"></div><div class="wv-gi"><b>${g.kind === 'pet' ? `<span class="gb" style="background:${PET_GRADES[d.g].col}">${d.g}</span> ` : ''}${d.name}</b><small>${g.kind === 'decor' ? `${EvNow().T.season} 한정 소품 · 집무실 꾸미기` : `${EvNow().T.season} 한정 영물 · 모든 수확 증가`}</small><span class="wv-req"><img class="px" src="${patIcon(2)}"> ${g.n}개</span></div>
        <button class="btn ${can ? 'red' : 'dark'}" data-wg="${i}" ${can ? '' : 'disabled'}>${got_ ? '받음 ✓' : can ? '받기' : `${Math.min(e.n, g.n)}/${g.n}`}</button></div>`;
    };
    const box = modal(`<div class="wv"><div class="wv-hd ${EvNow().T.theme}"><div class="wv-sn">${Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 53) % 100}%;width:${2 + (i % 3)}px;height:${2 + (i % 3)}px;animation-duration:${5 + (i * 7) % 5}s;animation-delay:-${(i * 11) % 7}s"></i>`).join('')}</div><span class="wv-tag">${EvNow().T.tag}</span><h2>${EvNow().T.name}</h2><p>남은 기간 ${dleft(EvNow().left())} · ${EvNow().T.until}</p></div>
      <div class="wv-how"><img class="px" src="${patIcon(4)}"><p><b>게임을 켜 두면 30분마다 ${EvNow().T.soul}이 나타나요</b><br>맵에 나타난 ${EvNow().T.soul}을 눌러서 모아 보세요<small>접속하지 않은 동안에는 1개까지만 모여요</small></p></div>
      <div class="wv-prog"><div class="wv-top"><span><img class="px" src="${patIcon(2)}"> <b>${e.n}</b> / ${EvNow().max}</span><span class="wv-nx">다음 ${EvNow().T.soul} <b id="wv-next">${EvNow().room() <= 0 ? (EvNow().done() ? '모두 모았어요' : '맵에 나타났어요!') : mmss(EvNow().nextIn())}</b></span></div>
        <div class="wv-bar"><i style="width:${pct}%"></i><em style="left:50%" class="${e.n >= 20 ? 'on' : ''}">20</em><em style="left:100%" class="${e.n >= 40 ? 'on' : ''}">40</em></div></div>
      <div class="wv-goals">${EvNow().goals.map(goal).join('')}</div>
      <div class="wv-shop"><h4>${EvNow().T.shop} <small>${EvNow().T.until}</small></h4>
        <div class="wv-item"><div class="wv-th"><img class="px" src="${patIcon(4)}"></div><div class="wv-gi"><b>${EvNow().T.bowl}</b><small>${EvNow().T.soul} 1개가 바로 나타나요 · 오늘 ${EvNow().bowlLeft()}/${EvNow().SHOP.bowl.day}번 남음</small></div>
          <button class="btn jade" id="wv-bowl" ${EvNow().bowlLeft() > 0 && EvNow().room() > 0 ? '' : 'disabled'}><img class="px" src="${IC('jade', 2)}">${EvNow().bowlLeft() > 0 ? EvNow().SHOP.bowl.jade : '내일'}</button></div>
      </div></div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`, true);
    box.classList.add('wv-box');
    const bb = box.querySelector('#wv-bowl'); if (bb) bb.onclick = () => { closeModal(); if (S().jade < EvNow().SHOP.bowl.jade) { buyPage('jade'); return; } askBuy(EvNow().T.bowl, `${EvNow().T.soul} 1개가 바로 맵에 나타나요. (하루 ${EvNow().SHOP.bowl.day}번)`, EvNow().SHOP.bowl.jade, 0, () => { if (EvNow().buyBowl()) { Sound.play('buy'); hud(); winterHud(true); toast(EvNow().T.bowlToast, 2600); } else toast('지금은 살 수 없어요'); }, winterBox); };
    box.querySelectorAll('[data-wg]').forEach(bt => bt.onclick = () => {
      const g = EvNow().claim(+bt.dataset.wg); if (!g) return; Sound.play('buy'); closeModal(); render(); winterHud();
      if (g.kind === 'decor') got(`<b>${Decor.D(g.id).name}</b><br>집무실 꾸미기에서 놓을 수 있어요`, { src: decoThumb(g.id, 5), title: `${EvNow().T.season} 소품 획득!`, then: winterBox });
      else { const p = Pets.P(g.id); got(`<b><span class="gb" style="background:${PET_GRADES[p.g].col}">${p.g}</span> ${p.name}</b><br>영물 도감에 들어왔어요. 소환 탭에서 함께 다닐 수 있어요`, { src: petIcon(p, true), title: `${EvNow().T.season} 한정 영물 획득!`, then: winterBox }); }
    });
  }
  function tick(dt) {
    // 화면이 1분 넘게 멈췄다가 다시 돌면(앱이 뒤에 있다 돌아옴) 그 사이를 자리 비운 시간으로 봄 — 신호가 하나도 안 와도 보상
    const nowT = Date.now(); if (lastTickAt && nowT - lastTickAt > 60e3 && S().kind && !Native.adActive()) { Game.markAway(lastTickAt); setTimeout(checkOffline, 0); } lastTickAt = nowT;
    placeLabels(); tutPlace(); mtPlace(); roomTick(dt);
    if (Scene.inRoom()) Sound.setBgm(Scene.inRoom()); else if (Scene.inOffice()) Sound.setBgm('office'); else if (!Scene.inArena()) { const rn = typeof regionNow === 'function' ? regionNow() : null; Sound.setBgm(rn ? 'map:' + rn.key : 'village'); }   // 장소마다 배경음 (저승탑은 지옥 곡 · 맵 대개편이면 지역마다 다른 곡)
    paradeTick(dt); towerTick(dt);
    if (!S().kind) return;
    Winter.tick(dt); NewYear.tick(dt); snowTick(dt); winterAcc += dt; if (winterAcc > 0.5) { winterAcc = 0; winterHud(); tgiftHud(); }
    if (!document.hidden && dt < 1) S().playSec = (S().playSec || 0) + dt; // 실제로 켜 둔 시간
    Stats.tick(dt); festTick(dt);
    if (Scene.inRoom() || Scene.inOffice()) { /* 다른 장소에 있는 동안은 마을 원귀가 나오지도, 깎이지도 않음 */ }
    else if (Scene.wraithAlive()) {
      autoAcc += dt;
      if (autoAcc >= 0.5) { autoAcc = 0; hitW(Game.wraithDps() * 0.5); }
    } else if (!test && !tower) {
      nextWraith -= dt;
      if (nextWraith <= 0) { nextWraith = rnd(70, 110); wTapped = false; const nw = !visiting && !parade && Game.festLeft() <= 0 && Ret.nwRoll(); Scene.spawnWraith(Math.max(Game.value() * 50, Game.incomePerSec() * 8) * (nw ? BAL.nwHp || 1 : 1), nw ? 30 : 22); if (nw) { Scene.nameWraith(true); bossBanner(); } }
    }
  }
  // 승진은 시험 없이: 레벨을 채우면 승진 탭의 '승진하기'로 바로 승진

  // ---------- HUD ----------
  // 우편함 N: 운영자 우편(새 우편) 또는 까치 우편(편지가 있으면)
  let generalNew = false;
  function mailWatch() { const d = $('#btn-mail .dot'); if (d) d.classList.toggle('on', generalNew || (!!S() && !!S().kind && Life.mailCount() > 0)); }
  // 📮 우편함: 일반 우편 / 까치 우편 고르기
  function mailHub() {
    const n = Life.mailCount(), nx = Life.mailNext();
    const box = modal(`<h2>📮 우편함</h2><div class="mh">
      <button class="mh-b pbox" id="mh-gen"><span class="mh-ic">📜</span><b>일반 우편${generalNew ? ' <span class="new-tag">N</span>' : ''}</b><small>운영자가 보낸 선물 · 이벤트 보상</small></button>
      <button class="mh-b pbox" id="mh-kk"><span class="mh-ic">🐦</span><b>까치 우편${n ? ' <span class="new-tag">N</span>' : ''}</b><small>${n ? `편지 ${n}통이 와 있어요` : `다음 편지까지 ${fmtTime(nx)}`} · 4시간마다 1통</small></button></div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    let used = 0;   // 같은 순간 여러 번 눌려도 한 번만 (까치 선물 목록이 '다음 편지' 창으로 덮이던 것)
    box.querySelector('#mh-gen').onclick = () => { if (used++) return; closeModal(); mailModal(); };
    box.querySelector('#mh-kk').onclick = () => { if (used++) return; closeModal(); mailOpen(); };
  }
  function hud() {
    if (!S()) return;
    mailWatch();
    $('#v-soul').textContent = fmt(S().souls);
    $('#v-jade').textContent = fmt(S().jade);
    // (초당 혼 표시는 없앰 — 실제 수확량은 혼령을 거둘 때마다 들어와 예상치와 차이가 나서)
    const R = RANKS[S().rank], badge = $('#rank-badge');
    badge.textContent = R.name; badge.classList.remove('reborn'); badge.dataset.r = '';
    { const w = $('#me-wkt'); if (w) { const ks = Board.champOf(Board.myId()), c = ks.length ? champText(ks) : null, txt = c ? c.t + (c.more > 0 ? ` +${c.more}` : '') : ''; if (w.textContent !== txt) w.textContent = txt; w.className = 'me-wkt' + (c && c.g ? ' g' : ''); w.hidden = !c; } }
    { const t = $('#me-rbt'); if (t) { const rb = S().reborn || 0, txt = rbTitle(rb), cls = 'me-rbt ' + rbCls(rb); if (t.textContent !== txt) t.textContent = txt; if (t.className !== cls) t.className = cls; t.hidden = !rb; } }   // 닉네임 바로 아래 윤회 칭호 (칭호 색)
    { const e = $('#region'), txt = (typeof mapNameNow === 'function' && mapNameNow()) || regionName(R.region), k = txt + '|' + R.name + '|' + (S().reborn || 0); if (e.dataset.k !== k) { e.dataset.k = k; e.textContent = txt; e.style.fontSize = ''; } e.classList.toggle('go', !!BAL.mapsOn); if ($('#rgdrop') && !mapDropOk()) mapDropClose();
      setTimeout(() => { if (e.clientWidth && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) { const f = parseFloat(getComputedStyle(e).fontSize); if (f > 7.5) e.style.fontSize = f - 0.5 + 'px'; } }); }   // 긴 지역 이름(영어)은 넘치면 글자를 조금씩 줄임 (번역·글꼴이 적용된 뒤에 재서 맞춤)
    const b = Game.boosting();
    const bo = $('#boost-on'); if (bo) bo.classList.toggle('on', b);
    $('#btn-boost').classList.toggle('active', b);
    $('#boost-t').textContent = b ? fmtClock((S().boostUntil - Date.now()) / 1000) : '';
    $('#btn-attend .dot').classList.toggle('on', Game.attendState().can);
    goalHud(); fishHud(); rbnTick();
    // 탭 알림 점
    const can = ids => ids.some(id => { const U = UPGRADES.find(u => u.id === id); return Game.lv(id) < Game.umax(id) && Game.cost(id) <= S().souls; });
    dot('grow', can(['pen', 'step', 'call', 'hand', 'luck', 'ledger']));
    dot('minion', can(['minion', 'drill']));
    dot('rank', Game.canTest() || Game.canReborn());
    $('#v-lv').textContent = 'Lv.' + Game.level();
    $('#me-nick').textContent = S().name || ''; { const c = rbCls(S().reborn || 0); if ($('#me-nick').className !== c) $('#me-nick').className = c; }   // 닉네임도 환 색
    if (!previews.some(p => p.c === $('#me-por'))) previews.push({ c: $('#me-por'), kind: S().kind || 'm', pose: 'idle', keep: 1, me: 1, dc: 1 });
    previews.forEach(p => { if (p.me) p.kind = S().kind || 'm'; });
    // 승진할 수 있게 되면: 처음 두 번은 놓치지 않게 창으로 (첫 승진 전에 그만두는 사람이 많았음) · 그 뒤로는 알림만
    if (Game.canTest() && S().notified !== S().rank) {
      const busy = $('#modal').classList.contains('on') || tutEl || document.querySelector('.tk-bg') || parade;
      if (S().rank <= 1 && !busy) { S().notified = S().rank; Sound.play('promote'); got(`레벨 <b>${Game.nextRank().lv}</b> 달성!<br><b>${RANKS[S().rank + 1].name}</b>(으)로 승진하면 혼 수확이 크게 늘어요`, { art: canPromoArt(), title: '승진할 수 있어요!', actions: [{ label: '승진하러 가기', cls: 'red', fn: () => goTab('rank') }] }); canPromoGo(); }
      else if (S().rank > 1) { S().notified = S().rank; toastAuto(`📜 레벨 ${Game.nextRank().lv} 달성! 승진할 수 있어요 (승진 탭)`, 3500); }
    }
    { const w = Game.wpCheck(); if (w) { wpQ = w; if (tab === 'shop') render(); } }   // 새 세계 도착 패키지 (BAL.mapsOn): 환생으로 새 세계에 처음 오면 24시간 · 다른 창이 없을 때 띄움
    if (wpQ && !lvpQ && !vipPend() && Date.now() - promoAt > 3000 && !$('#modal').classList.contains('on') && !$('#promo').classList.contains('on') && !tutEl && !mtEl && !parade && !document.querySelector('.tk-bg')) { const w = wpQ; wpQ = 0; wPackBox(w); }
    { let end = 0; document.querySelectorAll('[data-wpl]').forEach(el => { const l = Game.wpLeft(+el.dataset.wpl); el.textContent = fmtHms(l); if (l <= 0) end = 1; }); if (end && tab === 'shop') render(); }
    if (BAL.starterOn && (S().bought || {}).starter && Decor.D('st_lamp') && !Decor.owned('st_lamp') && popFree() && !vipPend() && Date.now() - promoAt > 3000 && !S().stLampTry) { S().stLampTry = 1; const gr = Decor.grantId('st_lamp'); Game.save(); if (gr && Decor.owned('st_lamp')) { Sound.play('promote'); got(`신입 차사 패키지에 전용 소품이 더해졌어요.<br>이미 사 주신 분께도 똑같이 드려요!<br><small>집무실 꾸미기에서 놓을 수 있어요 · 품격 0</small>`, { src: decoThumb('st_lamp', 4), title: `${Decor.D('st_lamp').name} 소품 도착!` }); } }   // 신입 차사 패키지 전용 소품 (BAL.starterOn · 예전에 산 계정도 한 번)
    { const t = Game.lvpCheck(); if (t) lvpQ = t; }   // 레벨업 한정 패키지: 다른 창이 없을 때 띄움 (못 띄우면 위쪽 칩으로 다시 열 수 있음)
    if (lvpQ && !vipPend() && Date.now() - promoAt > 3000 && !$('#modal').classList.contains('on') && !$('#promo').classList.contains('on') && !tutEl && !mtEl && !parade && !document.querySelector('.tk-bg')) { const t = lvpQ; lvpQ = 0; lvPackBox(t); }
    if (roomGuideDue() && (Story.cur().end || Story.cur().intro) && Date.now() - promoAt > 8000 && !$('#modal').classList.contains('on') && !$('#promo').classList.contains('on') && !tutEl && !mtEl && !parade && !(Scene.inRoom && Scene.inRoom()) && !(Scene.inOffice && Scene.inOffice())) roomGuide();   // 이미 차사장 이상인 사람도 한 번 안내
    mtCheck();
    dot('shop', Game.adLeft('jfree') > 0 || Game.adLeft('jade') > 0);
    dot('pet', Pets.adLeft() > 0 || S().jade >= PULL_COST[1] || S().tickets > 0);
    storyBar();
    const pr = S().parade || (S().parade = { next: Date.now() + 3 * 60e3, ad: { day: '', n: 0 } }), pl = (pr.next - Date.now()) / 1000;
    const pdn = paradeDay().n >= BAL.PARADE_FREE;
    $('#parade-t').textContent = parade ? '진행 중' : pdn ? (BAL.PARADE_BUY - paradeDay().buy > 0 ? `+${BAL.PARADE_BUY - paradeDay().buy}` : '내일') : pl > 0 ? fmtClock(pl) : '';
    $('#btn-parade .dot').classList.toggle('on', !parade && pl <= 0);
    $('#btn-parade').classList.toggle('active', !!parade);
    { const b = $('#btn-nb'), on = Game.nbOn(); b.style.display = on ? '' : 'none'; b.hidden = !on; b.querySelector('.dot').classList.toggle('on', on && Game.nbAny()); }
    { const tw = Game.towerRec(); $('#tower-t').textContent = tower ? '도전 중' : ''; $('#btn-tower .dot').classList.toggle('on', !tower && !!Game.towerNext() && Game.towerRunsLeft() > 0); $('#btn-tower').classList.toggle('active', !!tower); }
    const al = Life.alerts(); dot('life', al.garden || al.expe);
    $('#btn-quest .dot').classList.toggle('on', Life.qReady());
    $('#btn-office .dot').classList.toggle('on', Life.docsCount() > 0 || Life.judgeLeft() > 0);
    if (Life.merchantTick() === 'arrive' && S().kind) toast('👺 도깨비 상인이 마을에 왔어요! (5분)', 5000, [{ label: '보러 가기', cls: '', fn: () => { Scene.focus('stall'); merchantModal(); } }]);
    Scene.config({ merchant: Life.merchantHere() });
    // 버프 표시 + 만료 시 설정 다시 적용
    const bs = ['value', 'spawn', 'fight'].filter(k => Life.buffLeft(k) > 0);
    // 효과 중인 것 모두 남은 시간과 함께 (2배 부적 · 탕약 · 운세 · 염라의 인장) — 누르면 설명
    const chips = [];
    { const L = Game.lvpActive();   // 레벨업 한정 패키지는 늘 맨 앞 · 여러 개면 하나로 묶고 누르면 목록(드롭박스)
      if (L.length === 1) chips.push(['lvp', MIC('lvp'), '한정 패키지', fmtClock(Game.lvpLeft(L[0])), String(L[0])]);
      else if (L.length > 1) chips.push(['lvp', MIC('lvp'), `한정 패키지 ${L.length}개 ▾`, fmtClock(Math.min(...L.map(t => Game.lvpLeft(t)))), 'list']);
      lvpDDFill(); }
    if (FishEv.on() && S().kind && S().tut === 'done') { if (FishEv.live()) chips.unshift(['fev', '🐉', '전설 출몰 중', fevLeft(FishEv.secLeft()), 'open']); else if (FishEv.secToStart() <= 600) chips.unshift(['fev', '🐉', '곧 전설 출몰', fmtClock(FishEv.secToStart()), 'open']);
      if (FishEv.kingLeft() > 0) chips.push(['fking', fevIc('fpass'), `낚시왕 S·SS ×${FishEv.RATE.kingMul}`, fmtDays(FishEv.kingLeft()), '오늘의 낚시왕: 24시간 동안 하루 낚시 · 전설 출몰의 S · SS 물고기 확률 1.5배']); }
    if (Game.festLeft() > 0) chips.push(['fest', festChipIc(), `입문 축제 혼 ×${BAL.festMul}`, fmtClock(Game.festLeft()), `처음 ${Math.round(BAL.festSec / 60)}분 동안 혼 수확 ${BAL.festMul}배`]);
    if (Game.boosting()) chips.push(['boost', '🧧', '2배 부적 ×2', fmtClock((S().boostUntil - Date.now()) / 1000), '수확량 · 화력 2배']);
    bs.forEach(k => chips.push(['b-' + k, MIC({ value: 'br_mangtang', spawn: 'br_lotustea', fight: 'br_honju' }[k]), `${BUFF_NAME[k]} ${BUFF_EFF[k]}`, fmtClock(Life.buffLeft(k)), { value: '혼 가치 1.5배', spawn: '혼령이 1.4배 빨리 나타나요', fight: '원귀 퇴치 화력 3배' }[k]]));
    if (Rooms.springLeft() > 0) chips.push(['spring', MIC('spring'), `약수 +${Math.round(BAL.SPRING_PCT * 100)}%`, fmtClock(Rooms.springLeft()), `혼 수확 +${Math.round(BAL.SPRING_PCT * 100)}%`]);
    if (Life.fortuneMul() > 1) chips.push(['fortune', '🔮', `운세 ${S().fortune.last} ×${Life.fortuneMul()}`, fmtClock((S().fortune.until - Date.now()) / 1000), '오늘의 운세 효과']);
    if (Winter.giftOn()) chips.push(['gift', '🎁', '산타의 선물 +10%', fmtClock(Winter.giftLeft()), '혼 수확 10% 증가']);
    if (NewYear.giftOn()) chips.push(['gift', '🥣', '떡국 한 그릇 +10%', fmtClock(NewYear.giftLeft()), '혼 수확 10% 증가']);
    { const cb = Game.champBonus(); if (cb > 0) { const W = 7 * 864e5, left = Math.max(0, ((Game.weekRec().id + 1) * W - 9 * 36e5 - 3 * 864e5 - Date.now()) / 1000); chips.push(['champ', '👑', `주간 순위 보상 +${Math.round(cb * 100)}%`, fmtDays(left), `혼 수확량 ${Math.round(cb * 100)}% 증가 (다음 주간 보상까지)`]); } }
    if (Game.sealLeft() > 0) chips.push(['seal', MIC('seal'), '염라의 인장 ×2', fmtDays(Game.sealLeft()), '모든 혼 수확 2배']);
    const bsig = chips.map(c => c[0] + c[2]).join('|');
    if (bsig !== buffChips) { buffChips = bsig; $('#buffs').innerHTML = chips.map(c => `<span class="bf bf-${c[0]}" data-bf="${c[4]}" data-nm="${c[2]}"><i>${c[1]}</i>${c[2]} <b>${c[3]}</b></span>`).join(''); }
    else chips.forEach((c, i) => { const el = $('#buffs').children[i]; if (el) { const t = el.querySelector('b'); if (t.textContent !== c[3]) t.textContent = c[3]; } });
    // 효과가 끝나면 알려 주기
    const live = new Set(chips.map(c => c[0])); buffLive.forEach(k => { if (false) toast(''); }); buffLive = live;
    const sig = bs.join() + Game.boosting() + (Game.sealLeft() > 0) + Winter.giftOn() + NewYear.giftOn(); if (sig !== buffSig) { buffSig = sig; Game.apply(); }
    refresh(); officeBar(); officeTutCheck(); fevTick();
    if (++stuckT % 25 === 0) checkStuck();
    if (stuckT % 5 === 0) { checkRbCatch(); checkUpdGift(); }
  }
  const dot = (t, on) => $(`#tabs [data-tab="${t}"] .dot`).classList.toggle('on', on);
  const fmtDays = t => t >= 86400 ? `${Math.floor(t / 86400)}일 ${Math.floor(t % 86400 / 3600)}시간` : fmtTime(t);
  const fmtClock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const fevLeft = s => (s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}` : fmtClock(s));   // 전설 출몰 남은 시간: 1시간 넘으면 시:분:초
  const fmtHms = s => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };   // 시:분:초 (새 세계 도착 패키지 24시간)
  // 캔 꽃 그림이 통통 튀어 오르며 사라짐 (+개수)
  function floatImg(x, y, src, label) {
    const box = $('#floats'), e = document.createElement('div'); e.className = 'fl-img'; e.innerHTML = `<img class="px" src="${src}" alt=""><b>${label}</b>`;
    e.style.left = x + 'px'; e.style.top = y + 'px'; box.appendChild(e); setTimeout(() => e.remove(), 1400);
  }
  function float(x, y, text, cls) {
    if (cls === 'dmg' && Scene.inOffice()) return;
    const box = $('#floats'); if (box.children.length > 28) box.firstChild.remove();
    const e = document.createElement('span'); e.className = 'fl ' + (cls || ''); e.textContent = text;
    e.style.left = x + 'px'; e.style.top = y + 'px'; box.appendChild(e);
    setTimeout(() => e.remove(), 950);
  }

  // ---------- 메뉴 ----------
  function upRow(U) {
    return `<div class="row pbox" id="row-${U.id}">
      <div class="ic"><img class="px" src="${IC(U.icon, 3)}"></div>
      <div class="info"><div class="nm">${U.name}<small id="lv-${U.id}"></small><small class="xpt" id="xt-${U.id}"></small></div><div class="ds"><span id="de-${U.id}">${U.desc}</span> · <b id="ef-${U.id}"></b></div><div class="xpb"><i id="xp-${U.id}"></i></div></div>
      <button class="btn" data-buy="${U.id}"><span class="c"><img class="px" src="${IC('soul', 2)}"><span id="co-${U.id}"></span></span><span class="l" id="bl-${U.id}"></span></button>
    </div>`;
  }
  // 아래 메뉴: 탭을 누르면 시트가 올라오고, 같은 탭이나 ▼를 누르면 내려간다
  const sheetOpen = () => $('#menu').classList.contains('open');
  function goTab(t) { if (t !== tab || !sheetOpen()) $('#panel').scrollTop = 0; tab = t; $('#menu').classList.add('open'); render(); }
  // 손가락으로 끌어 올리기 / 내리기: 손잡이 · 탭 줄은 어디서든, 시트 안쪽은 맨 위까지 스크롤된 상태에서 아래로 끌면 닫힘
  // 시트 안쪽은 터치 이벤트로 처리: 포인터 이벤트는 브라우저가 스크롤로 가져가면 취소돼서, 손잡이를 정확히 잡아야만 내려갔음
  // 빠르게 휙 내리면(플릭) 조금만 끌어도 닫힘 · 안쪽을 스크롤해서 맨 위에 닿은 뒤 계속 내리면 그때부터 시트가 따라 내려감
  const sheetDrag = { on: false, moved: false };
  function sheetSwipe() {
    const sh = $('#sheet'), P = $('#panel');
    const dragStart = (y, x, from) => { Object.assign(sheetDrag, { on: true, moved: false, from, y0: y, x0: x, dy: 0, open: sheetOpen(), ly: y, lt: performance.now(), v: 0 }); };
    const dragMove = (y, x) => {
      if (!sheetDrag.on) return false;
      const dy = y - sheetDrag.y0;
      if (!sheetDrag.moved && Math.abs(dy) < 6) return false;
      if (!sheetDrag.moved && Math.abs(x - sheetDrag.x0) > Math.abs(dy)) { sheetDrag.on = false; return false; }
      if (!sheetDrag.moved && sheetDrag.from === 'sheet' && dy < 0) { sheetDrag.on = false; return false; } // 위로 끌면 그냥 스크롤
      const now = performance.now(), dt = now - sheetDrag.lt; if (dt > 0) sheetDrag.v = sheetDrag.v * 0.4 + ((y - sheetDrag.ly) / dt) * 0.6; sheetDrag.ly = y; sheetDrag.lt = now;
      sheetDrag.moved = true; sheetDrag.dy = dy;
      const h = sh.offsetHeight;
      if (sheetDrag.open) { sh.style.transition = 'none'; sh.style.transform = `translateY(${Math.max(0, dy)}px)`; }
      else if (dy < 0) { $('#menu').classList.add('open', 'dragging'); sh.style.transition = 'none'; sh.style.transform = `translateY(${Math.max(0, h + dy)}px)`; }
      return true;
    };
    const dragEnd = () => {
      if (!sheetDrag.on) return;
      sheetDrag.on = false;
      sh.style.transition = ''; sh.style.transform = ''; $('#menu').classList.remove('dragging');
      if (!sheetDrag.moved) return;
      const dy = sheetDrag.dy, v = performance.now() - sheetDrag.lt < 120 ? sheetDrag.v : 0; // 손을 멈췄다 떼면 플릭 아님
      if (sheetDrag.open) { if (dy > Math.min(60, sh.offsetHeight * 0.15) || (dy > 14 && v > 0.3)) { closeSheet(); Sound.play('open'); } }
      else { if (dy < -40 || (dy < -12 && v < -0.3)) { goTab(tab); Sound.play('open'); } else closeSheet(); }
      setTimeout(() => (sheetDrag.moved = false), 50);
    };
    // 마우스 · 펜 (PC) + 손잡이 · 탭 줄 (터치도 touch-action: none 이라 취소되지 않음)
    $('#sheet-h').addEventListener('pointerdown', e => dragStart(e.clientY, e.clientX, 'handle'));
    $('#tabs').addEventListener('pointerdown', e => dragStart(e.clientY, e.clientX, 'tabs'));
    sh.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.target.closest('#sheet-h')) return; if (P.scrollTop <= 0) dragStart(e.clientY, e.clientX, 'sheet'); });
    addEventListener('pointermove', e => { if (sheetDrag.from !== 'touch') dragMove(e.clientY, e.clientX); });
    addEventListener('pointerup', e => { if (sheetDrag.from !== 'touch') dragEnd(); });
    addEventListener('pointercancel', e => { if (sheetDrag.from === 'touch' || !sheetDrag.on) return; if (!e.target.closest || !e.target.closest('#menu')) return; sheetDrag.moved = false; dragEnd(); });
    // 시트 안쪽 터치: 안쪽 목록(꾸미기 가방 등)이 아직 위로 스크롤할 게 있으면 그 목록 스크롤이 먼저
    const innerCanScrollUp = t => { for (let el = t; el && el !== P && el !== sh; el = el.parentElement) { if (el.scrollTop > 0 && el.scrollHeight > el.clientHeight + 1) return true; } return false; };
    let tc = null;
    sh.addEventListener('touchstart', e => {
      if (e.touches.length !== 1 || e.target.closest('#sheet-h')) { tc = null; return; }
      const t = e.touches[0]; tc = { y: t.clientY, x: t.clientX, py: t.clientY, mode: null, inner: innerCanScrollUp(e.target) };
    }, { passive: true });
    sh.addEventListener('touchmove', e => {
      if (!tc || e.touches.length !== 1) return;
      const t = e.touches[0], dy = t.clientY - tc.y, dx = t.clientX - tc.x, down = t.clientY > tc.py; tc.py = t.clientY;
      if (!tc.mode) {
        if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
        if (Math.abs(dx) > Math.abs(dy)) { tc = null; return; } // 가로 끌기 (가로 목록) 는 건드리지 않음
        tc.mode = 'scroll';
      }
      if (tc.mode === 'scroll') {
        // 맨 위에 닿은 상태에서 아래로 끌면 그 지점부터 시트를 끌어 내림 (스크롤하다 이어서 내려도 됨)
        if (down && P.scrollTop <= 0 && !tc.inner && !innerCanScrollUp(e.target)) { tc.mode = 'drag'; dragStart(t.clientY, t.clientX, 'touch'); sheetDrag.moved = true; }
        else return;
      }
      if (e.cancelable) e.preventDefault(); // 시트를 끄는 동안은 화면이 스크롤되지 않게
      const y0 = sheetDrag.y0; sheetDrag.moved = true; dragMove(t.clientY, sheetDrag.x0); if (t.clientY < y0) { sheetDrag.dy = 0; sh.style.transform = 'translateY(0px)'; }
    }, { passive: false });
    const tEnd = () => { if (tc && tc.mode === 'drag') dragEnd(); tc = null; };
    sh.addEventListener('touchend', tEnd); sh.addEventListener('touchcancel', tEnd);
  }
  function closeSheet() { $('#menu').classList.remove('open'); document.querySelectorAll('#tabs button').forEach(b => b.classList.remove('on')); }
  function render() {
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', sheetOpen() && b.dataset.tab === tab));
    const P = $('#panel'); previews = previews.filter(p => p.keep && document.body.contains(p.c));
    const seg = `<div class="seg">${[1, 10, 'max'].map(m => `<button data-mult="${m}" class="${mult === m ? 'on' : ''}">${m === 'max' ? 'MAX' : '×' + m}</button>`).join('')}</div>`;
    if (tab === 'grow') {
      P.innerHTML = `<div class="ph"><h3>저승사자 수련 <span class="sub" id="main-boost">위세 ×${Game.mainBoost().toFixed(2)}</span></h3>${seg}</div>${S().rank <= 1 && !S().reborn ? '<p class="lv-tip">💡 차사 레벨은 업그레이드마다 오른 레벨을 더한 값이에요. 명부 필력만 올리지 말고 축지법 · 혼불 부르기 · 거둠의 손길도 고루 올리면 승진이 훨씬 빨라요!</p>' : ''}` + ['pen', 'call', 'hand', 'step', 'luck', 'ledger'].map(id => upRow(UPGRADES.find(u => u.id === id))).join('') + '<p class="note">수련 업그레이드 레벨이 1 오를 때마다 저승사자 본인의 수확이 18%씩 늘어요 (위세). 졸개에게는 붙지 않아요.</p>';
    } else if (tab === 'minion') {
      const n = Game.minions();
      P.innerHTML = `<div class="ph"><h3>졸개 차사 <span class="sub">${n}/${Game.minionCap()}명</span></h3>${seg}</div>
        <div class="minions-view pbox" id="mview">${n ? '' : '<span class="empty">아직 졸개가 없어요. 고용하면 혼을 대신 거두고, 자리를 비워도 일해요.</span>'}</div>
        ${upRow(UPGRADES.find(u => u.id === 'minion'))}${(() => { const mc = Game.minionCapCost(), cap = Game.minionCap(); return `<div class="row pbox ${mc ? '' : 'maxed'}"><div class="ic"><img class="px" src="${IC('jade', 3)}"></div><div class="info"><div class="nm">졸개 정원 늘리기<small>${cap}/40명</small></div><div class="ds">옥으로 정원을 5명 늘려요 · 21번째부터는 <b>정예 졸개</b> (1명이 졸개 1.75명 몫)</div></div>${mc ? `<button class="btn jade" data-mcap="1" ${S().jade >= mc ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">${mc}</button>` : '<button class="btn" disabled>MAX</button>'}</div>`; })()}${upRow(UPGRADES.find(u => u.id === 'drill'))}
        <p class="note">화면에는 졸개가 최대 4명까지 보이고, 나머지는 보이지 않는 곳에서 함께 일합니다.<br>졸개는 처음 20명까지 고용할 수 있고, 옥으로 정원을 늘리면 최대 40명까지 늘어나요. 21번째부터는 정예 졸개라 1명이 졸개 1.75명 몫을 거둬요.</p>`;
      const mv = $('#mview');
      for (let i = 0; i < n; i++) { const c = document.createElement('canvas'); c.width = 14; c.height = 19; mv.appendChild(c); previews.push({ c, mini: true, ph: i }); }
    } else if (tab === 'rank') {
      renderRank(P);
    } else if (tab === 'shop') {
      renderShop(P);
    } else if (tab === 'pet') {
      if (petSub === 'charm') renderCharm(P); else renderPet(P);
      P.insertAdjacentHTML('afterbegin', `<div class="subtabs pet-sub"><button data-psub="pet" class="${petSub === 'pet' ? 'on' : ''}">🐾 영물</button><button data-psub="charm" class="${petSub === 'charm' ? 'on' : ''}">📜 부적</button></div>`);
      P.querySelectorAll('[data-psub]').forEach(b => b.onclick = () => { if (petSub === b.dataset.psub) return; petSub = b.dataset.psub; Sound.play('open'); render(); });
    } else if (tab === 'life') {
      renderLife(P);
    }
    refresh(true);
  }
  function renderRank(P) {
    const N = Game.nextRank(), s = S(), L = Game.level();
    previews = previews.filter(p => p.keep);
    let html = '';
    if (N) {
      const prev = s.rank ? Game.rankLv(s.rank) : 1, pct = Math.max(0, Math.min(100, ((L - prev) / (N.lv - prev)) * 100)), ok = Game.canTest();
      html += `<div class="promo pbox">
        <div class="looks"><div><div class="lk-w"><canvas class="mg" id="mg-now" width="48" height="20"></canvas><canvas id="lk-now" width="44" height="51"></canvas></div><span>${RANKS[s.rank].name}</span></div><b>▶</b><div><div class="lk-w"><canvas class="mg" id="mg-next" width="48" height="20"></canvas><canvas id="lk-next" width="44" height="51"></canvas></div><span class="nx">${N.name}</span></div></div><div class="mg-note">승진하면 발밑 <b>마법진</b>이 ${s.rank ? '더 화려해져요' : '생겨요'} ✨</div>
        <div class="prog"><i style="width:${pct}%"></i></div>
        <div class="d">레벨 <b style="color:var(--soul)">${L}</b> / ${N.lv} <span style="color:var(--mute)">(업그레이드를 강화하면 경험치가 쌓여 업그레이드 레벨이 오르고, 그만큼 차사 레벨 +1 · 최대 99)</span><br>
        승진하면 옷차림이 바뀌고 수확량 <b style="color:var(--gold)">×${(N.mult / RANKS[s.rank].mult).toFixed(1)}</b>${RANKS[s.rank].region !== N.region ? ` · 새 지역 <b style="color:var(--gold)">${regionName(N.region)}</b>` : ''}</div>
        <button class="btn red" data-act="test" ${ok ? '' : 'disabled'}>${ok ? '승진하기' : `레벨 ${N.lv}에 승진할 수 있어요`}</button></div>`;
    } else {
      html += `<div class="promo pbox"><div class="looks"><div><div class="lk-w"><canvas class="mg" id="mg-now" width="48" height="20"></canvas><canvas id="lk-now" width="44" height="51"></canvas></div><span>염라대왕</span></div></div><div class="t">염라대왕에 올랐다!</div>
        <div class="d">윤회하면 직급과 수련이 처음으로 돌아가지만<br>모든 수확량이 영구히 <b style="color:var(--gold)">×${(1 + (s.reborn + 1) * BAL.rbMulStep).toFixed(1)}</b> (지금 ×${Game.rebornMult().toFixed(1)})가 된다.<br>옥과 구매한 상품은 유지된다.</div>
        <div class="rb-next">${rbNextHtml()}</div>
        <button class="btn red" data-act="reborn">윤회하기</button></div>`;
    }
    { const has = s.reborn || s.rbStone; html += `<div class="sec">윤회</div><div class="rb-perk pbox"><div><b class="${rbCls(s.reborn)}">${rbTitle(s.reborn) || '윤회 전'}</b><small>${has ? `윤회석 ${s.rbStone || 0}개 · 영구 능력을 찍을 수 있어요` : '염라대왕이 되면 윤회할 수 있어요'}</small></div><div class="rb-btns"><button class="btn dark" data-act="rbpv">미리보기</button>${has ? '<button class="btn" data-act="perks">특성 보기</button>' : ''}</div></div>`; }
    html += `<div class="sec">내 집무실</div><div class="offices pbox"><div><canvas id="of-now" width="150" height="104"></canvas><span>${Scene.officeName(s.rank)}</span></div>${N ? `<b>▶</b><div class="nx"><canvas id="of-next" width="150" height="104"></canvas><span>${Scene.officeName(s.rank + 1)}</span></div>` : ''}</div>
      <p class="note" style="margin-top:-4px">승진하면 집무실이 넓어지고 부하가 늘어나요. 결재 서류도 더 두둑해져요.</p>
      <div style="text-align:center;margin-bottom:14px"><button class="btn" data-act="office">집무실 들어가기${Life.docsCount() ? ` · 결재 ${Life.docsCount()}건` : ''}</button></div>`;
    html += `<div class="sec">저승 직급표</div><div class="ladder pbox">` + RANKS.map((R, i) => `<div class="lad ${i < s.rank ? 'done' : i === s.rank ? 'now' : i === s.rank + 1 ? 'next' : ''}">
      <canvas width="44" height="51" data-rank="${i}"></canvas><span class="nm">${R.name} <small style="color:var(--mute)">· ${regionName(R.region)}</small></span><span class="lvreq">${i ? 'Lv.' + Game.rankLv(i) : ''}</span><span class="m">×${fmt(R.mult)}</span></div>`).join('') + '</div>';
    P.innerHTML = html;
    const add = (c, r, pose) => c && previews.push({ c, kind: s.kind || 'm', rank: r, pose, dc: 1 });
    add($('#lk-now'), s.rank, 'idle'); if (N) add($('#lk-next'), s.rank + 1, 'idle');
    if ($('#mg-now')) previews.push({ c: $('#mg-now'), magic: s.rank, anchor: $('#lk-now') }); if ($('#mg-next')) previews.push({ c: $('#mg-next'), magic: s.rank + 1, anchor: $('#lk-next') });
    P.querySelectorAll('canvas[data-rank]').forEach(c => add(c, +c.dataset.rank, 'idle'));
    P.querySelectorAll('.ladder .lad').forEach((el, i) => { el.classList.add('tap'); el.onclick = () => { Sound.play('open'); rankPreview(i); }; });
    [['#of-now', s.rank], ['#of-next', s.rank + 1]].forEach(([q, t]) => { const c = $(q); if (!c) return; const g2 = c.getContext('2d'); g2.imageSmoothingEnabled = false; g2.drawImage(Scene.officeThumb(t, 150, 104), 0, 0); });
  }
  // 상점 조각 (예전 한 줄 목록 · BAL.shopTabs 탭 화면이 같은 모양을 같이 씀)
  const shopWp = WP => (WP.length ? `<div class="sec">새 세계 도착 패키지</div><div class="grid2${WP.length === 1 ? ' one' : ''}">${WP.map(w => { const P = SHOP_IAP.find(p => p.wPack === w); return P ? `<div class="card pbox"><span class="tag">${P.tag}</span><img class="px" src="${IC(P.icon, 3)}"><div class="nm">${P.name}</div><div class="ds">${P.desc}</div><div class="ds" style="color:var(--gold)">남은 시간 <b data-wpl="${w}">${fmtHms(Game.wpLeft(w))}</b></div><button class="btn red" data-iap="${P.id}">${priceOf(P.id)}</button></div>` : ''; }).join('')}</div>` : '');
  const shopFree = () => `<div class="sec">무료 보상</div><div class="grid2">
      <div class="card pbox"><img class="px" src="${IC('luck', 3)}"><div class="nm">2배 부적 ${BAL.AD_BOOST_MIN}분</div><div class="ds">광고를 보면 ${BAL.AD_BOOST_MIN}분 동안 혼 수확 · 화력 2배 · 하루 ${AD_LIMIT.boost}번</div>
        <button class="btn" data-act="boostAd" ${Game.adLeft('boost') > 0 ? '' : 'disabled'}>광고 보기<em>${Game.adLeft('boost')}/${AD_LIMIT.boost}</em></button></div>
      <div class="card pbox"><img class="px" src="${IC('jade', 4)}"><div class="nm">옥 ${BAL.FREE_JADE}개</div><div class="ds">매일 무료 ${AD_LIMIT.jfree}번 · 광고 ${AD_LIMIT.jade}번 · 자정에 다시 채워져요</div>
        ${Game.adLeft('jfree') > 0 ? `<button class="btn jade" data-act="jadeFree">무료 받기<em>${Game.adLeft('jfree')}/${AD_LIMIT.jfree}</em></button>` : `<button class="btn jade" data-act="jadeAd" ${Game.adLeft('jade') > 0 ? '' : 'disabled'}>광고 보기<em>${Game.adLeft('jade')}/${AD_LIMIT.jade}</em></button>`}</div>`;
  const shopJade = s => JADE_SHOP.map(J => `<div class="card pbox"><img class="px" src="${IC(J.hours ? (J.hours > 1 ? 'tscroll2' : 'tscroll') : J.boost ? 'luck' : 'minion', 3)}"><div class="nm">${J.name}</div><div class="ds">${J.desc}${J.minion ? ` · ${Game.minions()}/${Game.minionCap()}명` : ''}${J.hours ? `<br><b style="color:var(--soul)">+${fmt(Game.incomePerSec(true) * 3600 * J.hours)}</b>` : ''}</div>
      ${J.day ? `<div class="ds" style="color:var(--gold)">오늘 ${Game.jadeLeft(J.id)}/${J.day}회 남음</div>` : ''}${Game.jadeMaxed(J.id) ? (Game.minionCapCost() ? `<div class="ds" style="color:var(--gold)">정원이 가득 찼어요</div><button class="btn jade" data-mcap="1"><img class="px" src="${IC('jade', 2)}">정원 +5 · ${Game.minionCapCost()}</button>` : '<div class="ds" style="color:var(--gold)">졸개가 최대예요 (40명)</div>') : ''}${J.minion && Game.jadeMaxed(J.id) && Game.minionCapCost() ? '' : `<button class="btn jade" data-jade="${J.id}" ${Game.jadeCost(J.id) == null || Game.jadeMaxed(J.id) ? 'disabled' : s.jade >= Game.jadeCost(J.id) ? '' : 'data-short="jade"'}>${Game.jadeMaxed(J.id) ? '최대' : Game.jadeCost(J.id) == null ? '내일 다시' : `<img class="px" src="${IC('jade', 2)}">${Game.jadeCost(J.id)}`}</button>`}</div>`).join('');
  const shopCard = P => { const left = Game.iapLeft(P.id), own = left <= 0, sl = P.seal ? Game.sealLeft() : 0; return `<div class="card pbox ${own ? 'owned' : ''}">${P.tag ? `<span class="tag">${P.tag}</span>` : ''}<img class="px${P.rankReq ? ' rpimg' : ''}" src="${IC(P.icon, P.icon === 'jade' ? 4 : 3)}"><div class="nm">${P.name}</div><div class="ds">${P.desc || '보석함에 바로 지급'}</div>${BAL.shopTabs && shopVal(P) ? `<div class="ds" style="color:var(--gold)">가치 ${shopVal(P).toFixed(1)}배</div>` : ''}
      ${P.daily ? `<div class="ds" style="color:var(--gold)">하루 ${P.daily}번 · 오늘 ${Math.max(0, left)}번 남음</div>` : ''}${sl > 0 ? `<div class="ds" style="color:var(--jade)">효과 남은 기간 ${fmtDays(sl)}</div>` : ''}
      ${P.seal ? `<div class="ds" style="color:var(--mute)">최대 ${Game.SEAL_MAX}개(${Game.SEAL_MAX * 7}일)까지 쌓여요 · 지금 ${Game.sealCount()}개</div>` : ''}
      <button class="btn red" data-iap="${P.id}" ${own ? 'disabled' : ''}>${own ? (P.pass ? (Game.passPaid() ? '이번 달 구매 완료' : '다음 달에 열려요') : P.rankReq && Game.rankPackBought(P) ? '구매 완료' : P.rankReq && !Game.rankPackOpen(P) ? `${RANKS[P.rankReq].name} 승진 후 구매` : P.seal ? `최대 ${Game.SEAL_MAX}개 활성화 중` : P.month ? '구매 완료' : P.daily ? '내일 다시' : '구매 완료') : priceOf(P.id)}</button></div>`; };
  // 가치 ○배 (BAL.shopTabs): 옥 100개 = 1,200원 기준 · 소환권 45옥(10회 소환 값) · 혼 1시간 120옥 · 2배 부적 1분 8옥 · 졸개 300옥(옥 상점 가격) · 소품은 넣지 않음
  // 옥으로 값을 매길 수 없는 상품(인장 · 광고 제거 · 금빛 미끼 · 낚시왕)과 1.5배 미만(옥 상품)은 표시 안 함
  function shopVal(P) {
    if (P.seal || P.noAds || P.fev) return 0;
    const krw = +String(P.price).replace(/[^0-9]/g, ''); if (!krw) return 0;
    let j = (P.jade || 0) + (P.month ? P.month * (P.mJade || 0) : 0) + (P.tickets || 0) * 45 + (P.hours || 0) * 120 + (P.boost || 0) * 8 + (P.minion || 0) * 300;
    if (P.pass) { const T = (typeof PASS_T !== 'undefined' && PASS_T.p) || []; j = 0; T.forEach(r => { if (r) j += (r.jade || 0) + (r.tk || 0) * 45 + (r.hours || 0) * 120 + (r.boost || 0) * 8; }); }
    const x = Math.floor(j * 12 / krw * 10) / 10; return x >= 1.5 ? x : 0;
  }
  // 상점 탭 (BAL.shopTabs): 추천 · 한정 · 패키지 · 옥 · 월정액 · 상품 · 가격 · 지급량은 예전과 같음 (정렬만)
  let shopTab = 'rec';
  function renderShopTabs(P) {
    const s = S(), WP = Game.wpActive(), fev = x => !x.fev || FishEv.on();
    const L = SHOP_IAP.filter(x => !x.lvPack && !x.wPack && fev(x)), left = x => Game.iapLeft(x.id) > 0;
    const grid = (title, list) => list.length ? `<div class="sec">${title}</div><div class="grid2${list.length === 1 ? ' one' : ''}">${list.map(shopCard).join('')}</div>` : '';
    const tabs = [['rec', '추천'], ['lim', '한정'], ['pack', '패키지'], ['jade', '옥'], ['month', '월정액']];
    const limKey = [...WP.map(w => 'w' + w), ...L.filter(x => (x.rankReq || x.id === 'starter') && left(x)).map(x => x.id + '@' + (s.reborn || 0))].join(',');
    if (shopTab === 'lim' && limKey && s.limSeen !== limKey) { s.limSeen = limKey; Game.save(); }
    const limDot = !!limKey && (limKey.split(',').some(k => !(s.limSeen || '').split(',').includes(k)));
    let h = `<div class="subtabs shop-tabs">${tabs.map(([k, n]) => `<button data-stab="${k}" class="${shopTab === k ? 'on' : ''}">${n}${k === 'lim' && limDot ? '<i class="dot on"></i>' : ''}</button>`).join('')}</div>`;
    if (shopTab === 'rec') {
      const st = L.find(x => x.id === 'starter' && left(x));
      const rank = L.filter(x => x.rankReq && left(x));
      const rest = L.filter(x => left(x) && x !== st && !rank.includes(x) && shopVal(x)).sort((a, b) => shopVal(b) - shopVal(a)).slice(0, 4);
      h += shopWp(WP) + shopFree() + '</div>' + (st && BAL.starterOn ? grid('첫 구매 추천', [st]) : '') + grid('지금 살 수 있어요', [...(st && !BAL.starterOn ? [st] : []), ...rank, ...rest]);
    } else if (shopTab === 'lim') {
      const lim = L.filter(x => x.id === 'starter' || x.rankReq || (x.once && !x.noAds));
      h += shopWp(WP) + grid('한정 패키지', lim);
      if (!WP.length && !lim.some(left)) h += '<p class="note">지금 열린 한정 패키지가 없어요. 승진하거나 새 세계에 도착하면 열려요.</p>';
    } else if (shopTab === 'pack') {
      h += grid('패키지', L.filter(x => !x.rankReq && x.id !== 'starter' && !x.month && !x.pass && !x.fpass && x.icon !== 'jade'));
    } else if (shopTab === 'jade') {
      h += grid('옥 충전', L.filter(x => x.icon === 'jade')) + `<div class="sec">옥 상점</div><div class="grid2">${shopJade(s)}</div>`;
    } else {
      h += grid('월정액', L.filter(x => x.month || x.pass || x.fpass));
    }
    h += `${testPay() ? '<p class="note">테스트 버전: 실제 결제·광고 없이 바로 지급됩니다.</p>' : ''}`;
    P.innerHTML = h;
    P.querySelectorAll('[data-stab]').forEach(b => b.onclick = () => { if (shopTab === b.dataset.stab) return; shopTab = b.dataset.stab; Sound.play('open'); $('#panel').scrollTop = 0; render(); });
  }
  // 처음 상점을 열면 신입 차사 패키지를 한 번만 소개 (BAL.starterOn · 아직 안 산 계정 · 승진 때 이미 본 사람은 다시 안 띄움)
  function starterIntro() {
    const s = S(); if (!BAL.starterOn || s.stIntro || s.stOffer || Game.iapLeft('starter') <= 0) return;
    s.stIntro = 1; Game.save();
    setTimeout(() => { if (tab === 'shop' && popFree()) { S().stOffer = 1; Game.save(); starterBox(); } else S().stIntro = 0; }, 400);
  }
  function renderShop(P) {
    const s = S();
    starterIntro();
    if (BAL.shopTabs) { renderShopTabs(P); return; }
    const WP = Game.wpActive();   // 새 세계 도착 패키지: 열려 있으면 상점 맨 위 (남은 시간)
    let h = shopWp(WP) + shopFree() + `</div><div class="sec">옥 상점</div><div class="grid2">`;
    h += shopJade(s);
    h += `</div><div class="sec">패키지</div><div class="grid2">`;
    h += SHOP_IAP.filter(P => !P.lvPack && !P.wPack && (!P.fev || FishEv.on())).sort((a, b) => !!b.pass - !!a.pass).map(shopCard).join('');
    h += `</div>${testPay() ? '<p class="note">테스트 버전: 실제 결제·광고 없이 바로 지급됩니다.</p>' : ''}`;
    P.innerHTML = h;
  }
  // 버튼 상태만 갱신 (DOM을 다시 만들지 않아 터치가 끊기지 않음)
  function refresh(force) {
    const s = S(); if (!s) return;
    const mb = document.getElementById('main-boost'); if (mb) { const t = `위세 ×${Game.mainBoost().toFixed(2)}`; if (mb.dataset.k !== t) { mb.dataset.k = t; mb.textContent = t; } }
    UPGRADES.forEach(U => {
      const btn = document.querySelector(`[data-buy="${U.id}"]`); if (!btn) return;
      const L = Game.lv(U.id), um = Game.umax(U.id), maxed = L >= um;
      let n = mult === 'max' ? Math.max(1, Game.maxBuy(U.id).n) : Math.min(mult, um - L);
      const c = maxed ? 0 : Game.cost(U.id, n);
      const X = Game.uxp(U.id); $(`#lv-${U.id}`).textContent = `Lv.${X.lv}`;
      const xt = $(`#xt-${U.id}`); if (xt) xt.textContent = X.need ? `레벨업까지 ${X.need - X.cur}번` : '최대 레벨';
      const xb = $(`#xp-${U.id}`); if (xb) xb.style.width = (X.need ? Math.round(X.cur / X.need * 100) : 100) + '%';
      const de = $(`#de-${U.id}`), dt = U.cap && L >= U.cap && ['step', 'call', 'hand', 'luck'].includes(U.id) ? '숙련: 강화마다 혼 가치 +1%' : U.desc; if (de && de.textContent !== dt && de.dataset.k !== dt) { de.dataset.k = dt; de.textContent = dt; }
      $(`#ef-${U.id}`).textContent = maxed ? Game.eff(U.id, L) + ' (최대)' : `${Game.eff(U.id, L)} → ${Game.eff(U.id, L + n)}`;
      $(`#co-${U.id}`).textContent = maxed ? '최대' : c === 0 ? '무료' : fmt(c);
      $(`#bl-${U.id}`).textContent = maxed ? '' : `+${n}`;
      btn.disabled = maxed; if (!maxed && c > s.souls) btn.dataset.short = 'souls'; else btn.removeAttribute('data-short');
      $(`#row-${U.id}`).classList.toggle('maxed', maxed);
    });


    if (tab === 'rank' && !force) {
      const bar = document.querySelector('.prog i'), N = Game.nextRank();
      if (bar && N) { const b = document.querySelector('[data-act="test"]'); const ok = Game.canTest(); if (b && b.disabled === ok) renderRank($('#panel')); }
    }
    if (tab === 'life' && !force) lifeTick();
    if (tab === 'shop' && !force) document.querySelectorAll('[data-jade]').forEach(b => { const c = Game.jadeMaxed(b.dataset.jade) ? null : Game.jadeCost(b.dataset.jade); b.disabled = c == null; b.toggleAttribute('data-short', c != null && s.jade < c); if (c != null && s.jade < c) b.dataset.short = 'jade'; });
  }
  function onPanel(e) {
    const t = e.target.closest('button, [data-dexi], [data-rdx], [data-rsi], [data-rsw]'); if (!t) return;
    if (t.dataset.mult) { mult = t.dataset.mult === 'max' ? 'max' : +t.dataset.mult; render(); return; }
    if (t.dataset.mcap) { const c = Game.minionCapCost(); askBuy('졸개 정원 늘리기', '고용할 수 있는 졸개를 5명 늘릴까요?', c, 0, () => { if (Game.buyMinionCap()) { Sound.play('buy'); got(`졸개 정원이 ${Game.minionCap()}명으로 늘었어요!`, { ic: 'minion' }); } else { Sound.play('no'); toast('옥이 부족해요'); } render(); }); return; }
    if (t.dataset.buy) {
      const id = t.dataset.buy;
      const L0 = Game.lv(id), u0 = Game.ulv(id), g0 = Game.level();
      if (Game.buy(id, mult)) {
        tutEv('buy');
        Life.qEvent('buy', Game.lv(id) - L0);
        Sound.play('buy');
        const r = t.getBoundingClientRect(), st = $('#stage').getBoundingClientRect();
        const u1 = Game.ulv(id), g1 = Game.level(), UU = UPGRADES.find(x => x.id === id);
        if (g1 > g0) { float(st.width / 2, st.height * 0.42, `Lv.${g1}`, 'lvup'); toast(`🎉 ${UU.name} Lv.${u1}! 차사 레벨 ${g1}`); }
        else float(st.width / 2, st.height * 0.42, `강화 +${Game.lv(id) - L0}`, 'lvup');
        if (id === 'minion') {
          render();
          if (!L0 && !S().reborn) toast('차사님! 이제 제가 함께 혼을 거두겠습니다!', 2400);
        }
        refresh(true);
      } else Sound.play('no');
      return;
    }
    if (t.dataset.jade) {
      const J = JADE_SHOP.find(j => j.id === t.dataset.jade);
      if (Game.jadeMaxed(J.id)) { toast(Game.minionCapCost() ? '정원이 가득 찼어요. 정원을 늘리면 더 고용할 수 있어요' : '졸개가 이미 최대예요 (40명)'); return; }
      if (Game.jadeCost(J.id) == null) { toast('오늘은 다 샀어요. 내일 다시 살 수 있어요'); return; }
      confirmBox(`<h2>${J.name}</h2><p>${J.desc}</p><p>옥 ${Game.jadeCost(J.id)}개를 사용할까요?${J.day ? `<br><small style="color:var(--mute)">하루 ${J.day}회 · 오늘 ${Game.jadeLeft(J.id)}회 남음</small>` : ''}</p>`, () => {
        const r = Game.jadeBuy(J.id);
        if (r) { Sound.play('buy'); got(typeof r === 'number' ? `+${fmt(r)} 혼` : `${J.name} 사용!`, { ic: typeof r === 'number' ? 'soul' : 'luck' }); render(); } else { Sound.play('no'); render(); }
      });
      return;
    }
    if (t.dataset.iap) { iapBox(t.dataset.iap); return; }
    if (t.dataset.pull) { doPull(t.dataset.pull); return; }
    if (t.dataset.pet) { petInfo(t.dataset.pet); return; }
    if (t.dataset.fuse) { const [g, n] = t.dataset.fuse.split(':'); const r = Pets.fuse(g, +n); if (r) { gachaShow(r, { fuse: g }); render(); } return; }
    if (t.dataset.fuseall) { fuseAllGo(t.dataset.fuseall === 'ALL' ? Object.keys(Pets.FUSE_UP) : [t.dataset.fuseall]); return; }
    if (t.dataset.eq) { if (Pets.equip(t.dataset.eq)) { Sound.play('buy'); toast(`${Pets.P(t.dataset.eq).name}을(를) 소환했어요`); render(); } else toast('아직 만나지 못한 영물이에요'); return; }
    if (lifeClick(t)) return;
    act(t.dataset.act);
  }
  function act(a) {
    if (a === 'office') { enterOffice(); return; }
    if (a === 'test') { if (!Game.canTest()) return; const old = S().rank, R0 = RANKS[old].region; if (Game.promote()) { Scene.pillar(); promoted(RANKS[S().rank].region !== R0, old); Board.push(true); if (S().kind && Cloud.signedIn()) Cloud.pushSave(S(), true); } render(); }
    else if (a === 'reborn') confirmBox(`<h2>윤회</h2><p>직급·수련·보유한 혼이 처음으로 돌아갑니다.<br>모든 수확량이 영구히 ×${(1 + (S().reborn + 1) * BAL.rbMulStep).toFixed(1)}가 됩니다.</p><div class="rb-next">${rbNextHtml()}</div>`, () => rebornScene());
    else if (a === 'perks') perkModal();
    else if (a === 'rbpv') rbPreview();
    else if (a === 'boostAd') { closeModal(); boostAd(); }
    else if (a === 'jadeFree') { if (Game.adLeft('jfree') <= 0) return; Game.useAd('jfree'); S().jade += BAL.FREE_JADE; Game.save(); Sound.play('buy'); got(`옥 +${BAL.FREE_JADE}`, { ic: 'jade' }); render(); }
    else if (a === 'jadeAd') { if (Game.adLeft('jade') <= 0) return; ad(() => { Game.useAd('jade'); S().jade += BAL.FREE_JADE; Game.save(); got(`옥 +${BAL.FREE_JADE}`, { ic: 'jade' }); render(); }); }
    else if (a === 'close') closeModal();
  }



  // ---------- 맵 건물 ----------
  function placeLabels() {
    const al = Life.alerts ? Life.alerts() : {};
    if (Scene.inArena && Scene.inArena()) { document.querySelectorAll('.plabel').forEach(e => e.classList.add('hide')); return; }
    Scene.labels().forEach(l => {
      const e = document.getElementById('lb-' + l.id); if (!e) return;
      const dup = l.id === 'stall';   // '노점' 글자는 쓰지 않음 (도깨비 상인이 오면 상인 이름표만)
      e.classList.toggle('hide', !l.vis || dup);
      if (!l.vis || dup) return;
      e.style.left = l.x + 'px'; e.style.top = l.y + 'px';
      const hot = l.id.startsWith('n_') ? npcHot(l.id.slice(2)) : (l.id === 'garden' && al.garden) || (l.id === 'stall' && Life.merchantHere()) || (l.id === 'office' && Life.docsCount() > 0);
      e.classList.toggle('hot', !!hot);
      if (l.id === 'stall') e.textContent = '노점';
    });
  }
  function npcHot(id) {
    const s = S(); if (!s || !s.kind) return false;
    if (id === 'santa') return Winter.active() && Winter.giftWait() <= 0;   // 산타의 선물을 받을 수 있으면 노란 이름표
    if (id === 'ddeok') return NewYear.active() && NewYear.giftWait() <= 0;  // 떡국을 받을 수 있으면 노란 이름표
    if (id === 'mudang') return Life.fortuneLeft() >= 2;
    if (id === 'sansin') { const o = Life.offerState(); return (o.small > 0 && s.souls >= o.smallCost) || (o.big > 0 && s.souls >= o.bigCost); }
    if (id === 'kkachi') return Life.mailCount() > 0;
    if (id === 'elder') return Life.qReady();
    if (id === 'judge') return Game.canTest();
    if (id === 'jumo') return Life.alerts().brew;
    if (id === 'boat') return Life.alerts().expe;
    if (id === 'fisher') return typeof Fish !== 'undefined' && Fish.left() > 0;
    if (id === 'gob') return true;
    return false;
  }
  // ---------- 삼도천 낚시 (낚시꾼 노인) ----------
  const fishGo = () => { if (Fish.left() > 0) fishPlay(false); else if (Fish.adLeft() > 0) { closeModal(); ad(() => fishPlay(true)); } };
  const fishAgain = () => { const l = Fish.left(), a = Fish.adLeft(); return l > 0 ? '낚싯대 던지기' : a > 0 ? `한 번 더 던지기 (${a})<em>AD</em>` : ''; };
  function fishLvBar() { const lv = Fish.lv(), nx = Fish.lvNext(), t = Fish.st().total || 0, p0 = Fish.LV[lv - 1];
    return `<div class="fs-lv"><div><b>Lv.${lv} ${Fish.lvName()}</b><small>${nx ? `다음 레벨까지 ${nx - t}마리` : '최고 레벨!'} · 혼 +${(lv - 1) * 5}%${Fish.bonusN() ? ` · 하루 +${Fish.bonusN()}번` : ''}</small></div><i style="width:${nx ? Math.round((t - p0) / (nx - p0) * 100) : 100}%"></i></div>`; }
  function fishModal() {
    const left = Fish.left(), adl = Fish.adLeft(), got = Fish.got(), nm = Fish.nextMs(), nt = Fish.night(), lv = Fish.lv();
    const say = nt ? '"밤 물은 깊고 차지. 밤에만 올라오는 녀석들이 있다네."' : '"허허, 젊은 차사 양반. 낚싯대 하나 빌려 줌세."';
    fishScene(); const box = modal(`<h2>낚시꾼 · 삼도천 낚시<i class="fs-k"></i></h2>${fevHub()}<p>${say}</p>${fishLvBar()}
      <div class="fs-top"><span>${nt ? '🌙 밤' : '☀️ 낮'} <small>${nt ? '밤 물고기' : '낮 물고기'}가 나와요</small></span><span>오늘 <b>${left}</b>/${Fish.dayN()}번</span><span>도감 <b>${got}</b>/${Fish.LIST.length}</span></div>
      ${nm ? `<p class="fs-ms">도감 ${nm[0]}종 모으면 ${RIC('soul')}혼 ${nm[1]}시간치${nm[2] ? ` · ${RIC('jade')}${nm[2]}` : ''}${nm[3] ? ` · 혼 수확 +${Math.round(BAL.fishDexMul * 100)}% · 소품 「혼령 어항」` : ''} <small>(${got}/${nm[0]})</small></p>` : `<p class="fs-ms">✦ 도감 완성! 혼 수확 +${Math.round(BAL.fishDexMul * 100)}% 적용 중 · 이제 월척 기록에 도전해 보게</p>`}
      <p class="mute" style="font-size:10px"><b>① 찌가 잠기면 당기기 → ② 빛나는 칸에서 멈추기</b><br>높은 등급은 여러 번 · 모두 흰 줄에서 멈추면 <b style="color:var(--gold)">완벽</b> 혼 ×1.3<br>클수록 혼을 더 · 처음 잡는 물고기 옥 +${BAL.fishNew} · 가끔 보물이 걸려요</p>
      <div class="acts"><button class="btn red" id="fs-go" ${left > 0 || adl > 0 ? '' : 'disabled'}>${fishAgain() || '내일 또 오게'}</button><button class="btn" id="fs-dex">물고기 도감</button><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelector('#fs-go').onclick = fishGo;
    box.querySelector('#fs-dex').onclick = () => fishDex();
    fevBind(box); if (FishEv.on() && FishEv.ready() && !FishEv.st()) FishEv.refresh().then(() => { const b = box.querySelector('#fev-bty'); if (b && document.body.contains(b) && FishEv.bounty()) b.innerHTML = `📜 현상수배<em>${['A', 'S', 'SS'].filter(k => FishEv.myWin(k)).length}/3</em>`; });
  }
  // 낚시 창이 열려 있는 동안만 마을의 내 저승사자가 낚시 자세 (창이 닫히면 다시 움직임)
  let fishWatch = 0;
  function fishScene() { Scene.fishOn && Scene.fishOn(); if (fishWatch) return; fishWatch = setInterval(() => { if (!document.querySelector('#modal.on .fs-k')) { clearInterval(fishWatch); fishWatch = 0; Scene.fishOff && Scene.fishOff(); } }, 400); }
  // 미니게임 그림: 물가에 선 내 저승사자 · 낚시꾼 노인 · 낚싯대 · 찌 · 물속 그림자 · 물보라 · 잡히면 물고기가 튀어 오름
  function fishArt(cv, fish) {
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, nt = Fish.night(), sz = { C: 0.7, B: 0.9, A: 1.1, S: 1.35, SS: 1.7, T: 0.8 }[fish.g];
    x.imageSmoothingEnabled = false;
    const r = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const reeds = Array.from({ length: 14 }, () => [Math.floor(rnd() * W), 2 + Math.floor(rnd() * 5)]), trees = Array.from({ length: 5 }, () => [Math.floor(rnd() * W), 6 + Math.floor(rnd() * 7)]);
    const A = { st: 'cast', t: 0, T: 0, ang: rnd() * 6, rad: 46, parts: [], sx: 0, sy: 0, gone: 0, p: 0, leap: -1, jerk: 0 };
    const BX = 108, BY = 50, HX = 31, HY = 50;
    const sky = nt ? ['#070a1c', '#141a3a'] : ['#2a2450', '#5a4a8a'], wat = nt ? ['#0e1638', '#16224a', '#1c2c5a'] : ['#1c2a5a', '#24407a', '#2e4e8e'];
    function bob() { let bx = BX, by = BY; if (A.st === 'cast') { const q = Math.min(1, Math.max(0, (A.t - 0.35) / 0.5)); return [HX + 26 + (BX - HX - 26) * q, HY - 37 + (BY - HY + 37) * q - Math.sin(q * Math.PI) * 18]; }
      if (A.st === 'wait') by += Math.round(Math.sin(A.T * 2.4)); if (A.st === 'nib') by += 1; if (A.st === 'bite') by += 2 + Math.round(Math.sin(A.t * 24)); if (A.st === 'reel') { bx = BX - (BX - 64) * A.p + Math.round(Math.sin(A.t * 10) * 3); by += 1 + A.p * 2; } return [bx, by]; }
    function splash(n, px, py, col, pw) { for (let k = 0; k < n; k++) A.parts.push({ x: px + (Math.random() - 0.5) * 6, y: py, vx: (Math.random() - 0.5) * pw, vy: -Math.random() * pw * 0.9, l: 0.7, c: col || (Math.random() < 0.5 ? '#c9f2ff' : '#ffffff') }); }
    function draw(dt) {
      A.t += dt; A.T += dt; A.jerk = Math.max(0, A.jerk - dt * 4);
      if (A.st === 'cast' && A.t >= 0.85 && !A.landed) { A.landed = 1; splash(8, BX, BY, null, 34); }
      // 하늘 · 건너편 강가
      for (let y = 0; y < 22; y++) r(0, y, W, 1, y < 11 ? sky[0] : sky[1]);
      if (nt) { r(132, 4, 7, 7, '#fff3c0'); r(133, 3, 5, 9, '#fff3c0'); r(131, 5, 9, 5, '#fff3c0'); r(135, 5, 2, 2, '#e8dca0'); for (const [sx, sy] of [[20, 5], [48, 9], [70, 3], [96, 7], [150, 12]]) r(sx, sy, 1, 1, A.T % 2 < 1.6 ? '#ffffff' : '#8a8ab0'); }
      else { r(18, 6, 8, 8, '#ffb070'); r(17, 7, 10, 6, '#ffb070'); r(19, 8, 4, 2, '#ffd8a0'); }
      for (const [tx, th] of trees) { r(tx - 3, 22 - th, 7, th, nt ? '#0a0c18' : '#1e1a34'); r(tx - 4, 22 - th + 2, 9, th - 3, nt ? '#0a0c18' : '#1e1a34'); }
      r(0, 20, W, 3, nt ? '#0c0e20' : '#241e3e');
      // 물: 띠 + 움직이는 물결 반짝임
      for (let y = 23; y < H; y++) r(0, y, W, 1, y < 34 ? wat[0] : y < 54 ? wat[1] : wat[2]);
      for (let k = 0; k < 18; k++) { const yy = 26 + (k * 7) % 52, xx = ((k * 37 + A.T * (8 + k % 3 * 4)) % (W + 20)) - 10; r(xx, yy, 4 + k % 3 * 2, 1, 'rgba(160,200,255,0.25)'); }
      if (nt) for (let k = 0; k < 6; k++) r(130 + Math.sin(A.T * 2 + k) * 3, 26 + k * 4, 10 - k, 1, 'rgba(255,243,192,0.35)');
      for (const [rx, rh] of reeds) if (rx > 40) { r(rx, 23 - rh, 1, rh + 1, nt ? '#1a2a1a' : '#2a4a2a'); }
      // 물속 그림자 (등급이 높을수록 큼)
      const [bx, by] = bob();
      if (A.st !== 'cast' && A.leap < 0 && (A.st !== 'catch' || A.t < 0.1)) { let sx, sy;   // 물고기가 물 밖에 있을 땐 그림자 숨김 (한 마리만 보이게)
        if (A.st === 'wait' || A.st === 'nib') { A.rad = Math.max(10, A.rad - dt * 8); A.ang += dt * (A.st === 'nib' ? 3 : 1.2); sx = BX + Math.cos(A.ang) * A.rad; sy = BY + 8 + Math.sin(A.ang) * A.rad * 0.25; }
        else if (A.st === 'miss') { A.gone += dt; sx = A.sx + A.gone * 90; sy = A.sy + A.gone * 10; }
        else { sx = bx + Math.sin(A.t * (A.st === 'reel' ? 13 : 6)) * (A.st === 'reel' ? 6 : 2); sy = by + 6; }
        A.sx = sx; A.sy = sy; const sm = A.st === 'reel' || A.st === 'bite' ? 0.6 : 0.85, w = Math.round(12 * sz * sm), h = Math.max(2, Math.round(3.4 * sz * sm)), al = A.st === 'miss' ? Math.max(0, 0.5 - A.gone) : 0.5;
        x.fillStyle = `rgba(5,5,20,${al})`; for (let yy = -h; yy <= h; yy++) { const ww = Math.round(w / 2 * Math.sqrt(1 - (yy / (h + 0.5)) ** 2)); x.fillRect(Math.round(sx - ww), Math.round(sy + yy / 2), ww * 2, 1); } x.fillRect(Math.round(sx + w / 2), Math.round(sy - 1), 3, 3); }
      // 물가 · 낚시꾼 노인 · 내 저승사자
      x.fillStyle = nt ? '#1a2418' : '#2a3a26'; x.beginPath(); x.moveTo(0, 44); x.lineTo(30, 46); x.lineTo(40, 54); x.lineTo(44, H); x.lineTo(0, H); x.fill();
      r(0, 44, 30, 2, nt ? '#2a3a26' : '#4a6a3a'); r(30, 46, 6, 2, nt ? '#2a3a26' : '#4a6a3a'); for (let k = 0; k < 6; k++) r(4 + k * 5, 42 - (k % 2), 1, 2, nt ? '#2a3a26' : '#5a8a4a');
      const fr = Math.floor(A.T * 2.5);
      try { const nm = SP.npct('fisher', fr); x.drawImage(nm, 2, 46 - nm.height); } catch (e) {}
      try { const me = SP.tinyReaper(S().kind || 'm', S().rank || 0, 'side', 'idle', fr, evDeco()); x.drawImage(me, 18 - Math.round(A.jerk * 3) - (A.st === 'reel' ? (Math.floor(A.T * 8) % 2) : 0), 48 - me.height); } catch (e) {}
      // 낚싯대 (당길 때 휨) · 줄 (기다릴 땐 처짐 · 당길 땐 팽팽)
      const bend = A.st === 'reel' ? 7 + Math.sin(A.t * 10) * 2 + A.jerk * 6 : A.st === 'bite' ? 4 : 0, taut = A.st === 'reel' || A.st === 'bite';
      const sw = A.st === 'cast' ? (A.t < 0.35 ? -A.t / 0.35 * 1.6 : Math.max(0, -1.6 + (A.t - 0.35) * 8)) : 0;   // 던질 때 낚싯대를 뒤로 젖혔다가 휙
      let tx = HX, ty = HY - 14; const ca = Math.cos(sw), sa = Math.sin(sw);
      for (let k = 0; k <= 26; k++) { const q = k / 26, ux = k * (1 - bend * 0.012), uy = -k * 0.9 + bend * q * q * 3; tx = HX - Math.round(A.jerk * 3) + ux * ca - uy * sa * 0.6; ty = HY - 14 + ux * sa * 0.9 + uy * ca; r(tx, ty, 1, k < 8 ? 2 : 1, '#7a5430'); }
      if (A.st !== 'catch') { x.fillStyle = 'rgba(230,230,240,0.75)'; for (let k = 0; k <= 40; k++) { const q = k / 40, sag = taut ? 0 : Math.sin(q * Math.PI) * 6; x.fillRect(Math.round(tx + (bx - tx) * q), Math.round(ty + (by - ty) * q + sag), 1, 1); } }
      // 찌 · 물결 고리
      if (A.st === 'wait' || A.st === 'nib') { r(bx - 1, by - 3, 3, 1, '#ffffff'); r(bx - 1, by - 2, 3, 2, '#ff4a4a'); r(bx - 2, by, 5, 1, 'rgba(201,242,255,0.5)'); }
      if (A.st === 'bite' || A.st === 'reel' || A.st === 'nib') { const rr = 3 + (A.t * 10) % 7; x.fillStyle = 'rgba(201,242,255,0.55)'; for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; x.fillRect(Math.round(bx + Math.cos(a) * rr), Math.round(by + 1 + Math.sin(a) * rr * 0.35), 1, 1); } }
      if ((A.st === 'bite' && Math.random() < dt * 14) || (A.st === 'reel' && Math.random() < dt * 22)) splash(2, bx, by, null, 30);
      // 버티던 물고기가 물 위로 펄쩍 (손맛 한 번 성공할 때마다)
      if (A.leap >= 0) { A.leap += dt; const q = A.leap / 0.55; if (q >= 1) { A.leap = -1; splash(6, bx, by, null, 30); } else { const im = Fish.art(fish.id); x.save(); x.translate(Math.round(bx + 4 * q), Math.round(by - Math.sin(q * Math.PI) * 16)); x.rotate(-0.6 + q * 1.2); x.scale(0.55, 0.55); x.drawImage(im, -12, -7); x.restore(); } }
      // 잡혔다: 물고기가 물보라와 함께 튀어 올라 물가로
      if (A.st === 'catch') { const q = Math.min(1, A.t / 0.85), sx0 = BX - (BX - 64) * A.p, fx = sx0 + (24 - sx0) * q, fy = BY - Math.sin(q * Math.PI) * 30 + (30 - BY) * q, im = Fish.art(fish.id);
        x.fillStyle = 'rgba(230,230,240,0.75)'; for (let k = 0; k <= 30; k++) { const qq = k / 30; x.fillRect(Math.round(tx + (fx - tx) * qq), Math.round(ty + (fy - 4 - ty) * qq), 1, 1); }
        x.save(); x.translate(Math.round(fx), Math.round(fy)); x.rotate(Math.sin(A.t * 18) * 0.25 - 0.3 + q * 0.6); x.scale(0.65, 0.65); x.drawImage(im, -12, -7); x.restore();
        if (Math.random() < dt * 30) A.parts.push({ x: fx + (Math.random() - 0.5) * 10, y: fy + (Math.random() - 0.5) * 6, vx: 0, vy: -6, l: 0.4, c: Fish.GCOL[fish.g] }); }
      A.parts.forEach(p => { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 110 * dt; r(p.x, p.y, 1, 1, p.c); }); A.parts = A.parts.filter(p => p.l > 0 && p.y < H);
      // 앞쪽 갈대 (그림 앞)
      for (const [rx, rh] of reeds) if (rx < 40) { r(rx, H - rh - 4, 1, rh + 4, nt ? '#1a2a1a' : '#3a5a30'); r(rx, H - rh - 6, 1, 2, nt ? '#3a2a1a' : '#6a4a2a'); }
    }
    return { A, draw, hit(p) { A.p = p; A.jerk = 1; A.leap = 0; splash(10, BX - (BX - 64) * p, BY, null, 44); }, miss() { A.jerk = 0.5; A.p = Math.max(0, A.p - 0.12); splash(4, BX - (BX - 64) * A.p, BY, '#8ab8ff', 26); }, set(st) { A.st = st; A.t = 0; if (st === 'catch' || st === 'miss') A.leap = -1; /* 마지막 손맛 성공 직후 끌어올릴 때 '펄쩍' 물고기가 같이 그려져 두 마리로 보이던 것 */ Scene.fishSt && Scene.fishSt(st === 'cast' ? 'wait' : st); if (st === 'bite') splash(6, BX, BY, null, 40); if (st === 'catch') splash(16, BX, BY, null, 60); if (st === 'miss') { splash(5, BX, BY, '#8ab8ff', 30); } } };
  }
  function fishPlay(isAd, ev) {   // ev: 전설 출몰 (서버가 정한 결과) — 줄이 끊어지거나 놓쳐도 미끼 값은 해서 끌어올림 (완벽 보너스만 없음)
    const fish = ev ? Fish.castEv(ev) : Fish.cast(isAd); if (!fish) { ev ? evModal(true) : fishModal(); return; }
    if (!ev && Journey.use('tonic')) {
      fish.zone = Math.min(1, fish.zone + 0.10);
      toast('달빛 환약 · 성공 구간 +10%p');
    }
    Sound.play('open'); fishScene();
    const need = { C: 1, B: 2, A: 2, S: 3, SS: 3, T: 1, L: 4 }[fish.g];   // 끌어올리려면 막대를 몇 번 맞혀야 하는지
    const box = modal(`<h2>${ev ? '🐉 전설 출몰' : '삼도천 낚시'}<i class="fs-k${ev ? ' fev-k' : ''}"></i></h2><div class="fs-scene"><canvas id="fs-cv" width="160" height="84"></canvas><div class="fs-say" id="fs-say">휘익… 낚싯대를 던졌다!</div></div>
      <div class="fs-hud" id="fs-hud" style="visibility:hidden"><span>손맛 <b id="fs-prog"></b></span><span>줄 <b id="fs-ten"></b></span></div>
      <div class="fs-bar" id="fs-bar" style="visibility:hidden"><div class="fs-zone" id="fs-zone"><i></i></div><div class="fs-mk" id="fs-mk"></div></div>
      <div class="acts"><button class="btn red fs-btn" id="fs-pull">당기기!</button></div>`, true);
    const say = box.querySelector('#fs-say'), btn = box.querySelector('#fs-pull'), bar = box.querySelector('#fs-bar'), zone = box.querySelector('#fs-zone'), mk = box.querySelector('#fs-mk'), cv = box.querySelector('#fs-cv'), hud = box.querySelector('#fs-hud'), prog = box.querySelector('#fs-prog'), ten = box.querySelector('#fs-ten');
    const art = fishArt(cv, fish);
    let st = 'cast', line = 3, hits = 0, allPf = true, t0 = 0, raf = 0, pos = 0, zl = 0, zw = fish.zone, sp = fish.sp, last = performance.now(); const timers = [];
    const alive = () => document.body.contains(box) && box.querySelector('#fs-pull') === btn;
    const later = (fn, ms) => timers.push(setTimeout(() => alive() && fn(), ms));
    const hudSet = () => { prog.textContent = '●'.repeat(hits) + '○'.repeat(need - hits); ten.textContent = '♥'.repeat(line) + '♡'.repeat(3 - line); ten.className = line <= 1 ? 'low' : ''; };
    const newZone = () => { zl = 0.05 + Math.random() * (0.9 - zw); zone.style.left = zl * 100 + '%'; zone.style.width = zw * 100 + '%'; zone.style.background = Fish.GCOL[fish.g]; t0 = performance.now() - Math.random() * 900; };
    const loop = now => { if (!alive()) { cancelAnimationFrame(raf); return; } const dt = Math.min(0.05, (now - last) / 1000); last = now; art.draw(dt);
      if (st === 'reel') { const k = (((now - t0) / 1000) * sp * 0.9) % 2; pos = k < 1 ? k : 2 - k; mk.style.left = `calc(${pos * 100}% - 2px)`; }
      raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    const end = (ok, perfect) => { st = 'end'; timers.forEach(clearTimeout); btn.disabled = true; bar.style.visibility = 'hidden';
      let saved = false; if (!ok && fish.ev) { ok = true; perfect = false; saved = true; say.textContent = '놓칠 뻔했지만… 겨우 끌어올렸다!'; }
      if (!ok) { Fish.lose(); Sound.play('no'); art.set('miss'); setTimeout(() => { if (alive()) { cancelAnimationFrame(raf); fishDone(null); } }, 1000); return; }
      const r = Fish.land(fish.id, perfect); art.set('catch'); if (!saved) say.textContent = r && r.tr ? '어라, 보물이다!' : r && r.legend ? '이무기다!! 전설을 낚았다!' : perfect ? '완벽하다!' : '끌어올렸다!'; say.classList.add('hot');
      setTimeout(() => { if (alive()) { cancelAnimationFrame(raf); fishDone(r); } }, 1100); };
    // 1) 던지기 → 2) 입질 기다리기 (가짜 입질 0~2번)
    later(() => { if (st !== 'cast') return; st = 'wait'; art.set('wait'); say.textContent = '찌를 지켜보는 중…';
      const wait = 1500 + Math.random() * 2500, fakes = Math.floor(Math.random() * 3);
      for (let k = 0; k < fakes; k++) later(() => { if (st !== 'wait') return; art.set('nib'); say.textContent = '톡… 톡…'; setTimeout(() => { if (st === 'wait' && alive()) { art.set('wait'); say.textContent = '찌를 지켜보는 중…'; } }, 300); }, wait * (k + 1) / (fakes + 1.5));
      later(() => { if (st !== 'wait') return; st = 'bite'; art.set('bite'); say.textContent = '입질이다! 지금 당겨!'; say.classList.add('hot'); Sound.play('buy'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
        later(() => { if (st === 'bite') { say.textContent = '너무 늦었어요… 미끼만 먹고 달아났어요'; say.classList.remove('hot'); end(false); } }, 1000); }, wait); }, 1000);
    btn.onclick = () => {
      if (st === 'cast') return;
      if (st === 'wait') { say.textContent = '너무 빨리 당겼어요… 물고기가 놀라 달아났어요'; end(false); return; }
      if (st !== 'bite') return;
      // 3) 챔질 성공 → 줄다리기: 막대를 빛나는 칸에서 need번 멈추면 끌어올림 · 빗나가면 줄이 상함(3번이면 끊어짐)
      st = 'reel'; art.set('reel'); say.classList.remove('hot'); Sound.play('tap');
      say.textContent = fish.tr ? '어라, 뭔가 묵직한데…?' : fish.g === 'L' ? '거대한 그림자가… 강 전체가 끌려온다!' : fish.g === 'SS' || fish.g === 'S' ? '엄청난 손맛이다…! 버텨!' : '걸렸다! 끌어당겨!';
      newZone(); hudSet(); bar.style.visibility = ''; hud.style.visibility = ''; btn.textContent = '멈춰!';
      btn.onclick = () => { if (st !== 'reel') return;
        if (pos >= zl && pos <= zl + zw) { const pf = Math.abs(pos - (zl + zw / 2)) <= zw * 0.18; allPf = allPf && pf; hits++; hudSet(); art.hit(hits / (need + 0.6));
          if (hits >= need) { Sound.play('promote'); end(true, allPf); return; }
          Sound.play('buy'); if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
          say.textContent = pf ? ['완벽해! 조금만 더!', '그렇지! 한 번 더!'][hits % 2] : ['좋아, 끌려온다!', '버텨! 한 번 더!'][hits % 2];
          sp *= 1.12; zw = Math.max(0.1, zw * 0.92); newZone(); return; }
        line--; allPf = false; hudSet(); art.miss();
        if (line <= 0) { say.textContent = '툭! 줄이 끊어졌어요… 놓쳤다!'; end(false); return; }
        Sound.play('no'); say.textContent = line === 1 ? '줄이 끊어지기 직전이야! 조심!' : '아깝다! 물고기가 버틴다!'; bar.classList.remove('shake'); void bar.offsetWidth; bar.classList.add('shake'); newZone(); };
    };
  }
  function fishDone(r) {
    if (r && r.ev) return evDone(r);
    if (r && FishEv.on()) FishEv.bountyCheck(r).then(x => { if (!x) return; if (x.ok) { Sound.play('promote'); gotQ(`📜 현상수배 ${x.slot}급 달성! ${x.n}번째 · 현상금 옥 ${x.jade} · 소환권 5장은 우편으로`, { title: '현상수배 달성!', emo: '📜', actions: [{ label: '수배서 보기', cls: 'dark', fn: () => bountyModal() }] }); } else if (x.full) toast('📜 수배 물고기지만 이번 주 자리가 다 찼어요', 3200); });
    const again = fishAgain(), left = Fish.left();
    let body;
    if (!r) body = `<div class="fs-got miss">💧</div><p>${again ? '아깝구먼! 다시 던져 보게' : '오늘은 여기까지. 내일 또 오게'}</p>`;
    else { const F = r.fish, tags = [r.first && '<span class="fs-tag new">NEW</span>', r.big && '<span class="fs-tag wol">월척!</span>', r.perfect && '<span class="fs-tag pf">완벽</span>', r.rec && '<span class="fs-tag rec">최고 기록</span>'].filter(Boolean).join('');
      body = `<div class="fs-got ${r.big ? 'wb' : ''}" style="--gc:${Fish.GCOL[F.g]}"><img class="px" src="${Fish.url(F.id, 5)}"><div class="fs-g">${r.tr ? '보물' : F.g}</div></div>
        <div class="big" style="font-size:20px;color:${Fish.GCOL[F.g]}">${F.name}</div><div class="fs-tags">${r.tr ? '' : `<span class="fs-cm">${r.cm}cm</span>`}${tags}</div><p class="mute" style="font-size:11px">${F.desc}</p>
        <p>${RIC('soul')}혼 +${fmt(r.souls)}${r.jade ? ` · ${RIC('jade')}옥 +${r.jade}` : ''}</p>
        ${r.ms.map(m => `<p class="fs-msgot">✦ 도감 ${m.k}종 달성! ${RIC('soul')}+${fmt(m.souls)}${m.jade ? ` · ${RIC('jade')}+${m.jade}` : ''}${m.k === 20 ? ` · 혼 수확 +${Math.round(BAL.fishDexMul * 100)}% (영구)` : ''}${m.decor ? ' · 소품 「혼령 어항」' : ''}</p>`).join('')}
        ${r.lvUp ? `<p class="fs-msgot">🎣 낚시 Lv.${r.lvUp} 「${Fish.lvName()}」! 혼 +5%${r.lvUp === 5 || r.lvUp === 10 ? ' · 하루 낚시 +1번' : ''}</p>` : ''}`; }
    const box = modal(`<h2>${r ? (r.tr ? '보물이다!' : r.big ? '월척이다!' : '낚았다!') : '놓쳤다…'}<i class="fs-k"></i></h2>${body}<p class="mute" style="font-size:10px">오늘 남은 낚시 ${left}/${Fish.dayN()}</p>
      <div class="acts">${again ? `<button class="btn red" id="fs-again">${again}</button>` : ''}<button class="btn" id="fs-dex">도감</button><button class="btn dark" data-act="close">닫기</button></div>`);
    if (r && (r.ms.length || r.lvUp || r.big)) Sound.play('promote');
    const a = box.querySelector('#fs-again'); if (a) a.onclick = fishGo;
    box.querySelector('#fs-dex').onclick = () => fishDex();
  }
  function fishDex(sel) {
    const f = Fish.st(), n = Fish.got(), tm = x => x.t === 'n' ? '🌙' : x.t === 'd' ? '☀️' : '';
    const cells = Fish.LIST.map(x => { const c = f.dex[x.id] || 0;
      return `<button class="fs-cell ${c ? '' : 'no'} ${sel === x.id ? 'on' : ''}" data-fid="${x.id}" style="--gc:${Fish.GCOL[x.g]}"><b class="fs-cg">${x.g}</b><span class="fs-ct">${tm(x)}</span><img class="px" src="${Fish.url(x.id, 3)}"><div>${c ? x.name : '???'}</div><small>${c ? `${f.big[x.id] || '-'}cm` : ''}</small></button>`; }).join('');
    const ms = Fish.MS.map(m => `<span class="fs-mc ${f.ms[m[0]] ? 'ok' : n >= m[0] ? '' : 'lock'}">${f.ms[m[0]] ? '✓' : ''}${m[0]}종</span>`).join('');
    const X = sel && Fish.F(sel), xc = X && f.dex[X.id];
    const info = X ? `<div class="fs-info" style="--gc:${Fish.GCOL[X.g]}"><b>${xc ? X.name : '???'}</b> <small>${X.g} · ${X.t === 'n' ? '밤(18~6시)에만' : X.t === 'd' ? '낮(6~18시)에만' : '언제나'} · ${X.cm[0]}~${X.cm[1]}cm</small><br>${xc ? `${X.desc}<br><small>잡은 수 ${xc}마리 · 최고 ${f.big[X.id] || '-'}cm</small>` : '<small>아직 못 잡았어요</small>'}</div>` : '<div class="fs-info mute">물고기를 누르면 자세히 볼 수 있어요</div>';
    const box = modal(`<h2>물고기 도감 ${n}/${Fish.LIST.length}<i class="fs-k"></i></h2><div class="fs-mss">${ms}</div><div class="fs-dex">${cells}</div>${info}
      <p class="mute" style="font-size:10px">지금까지 ${f.total || 0}마리 · 🌙 밤에만 · ☀️ 낮에만 (한국 시간)</p>
      <div class="acts"><button class="btn" id="fs-back">돌아가기</button><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-fid]').forEach(b => b.onclick = () => { Sound.play('tap'); fishDex(b.dataset.fid); });
    box.querySelector('#fs-back').onclick = fishModal;
  }
  // ---------- 낚시 경쟁: 전설 출몰 (매일 18:00~23:00) · 오늘의 낚시왕 · 현상수배 · 금빛 미끼 ----------
  const fevIc = (k, sc = 2) => `<img class="px ric" src="${IC(k, sc)}" alt="">`;
  const fevSz = (kind, cm) => (kind === 'im' ? `${(cm / 100).toFixed(1)}m` : `${cm}cm`);
  const FEV_WHY = { get time() { return `전설 출몰 시간이 아니에요 (매일 ${FishEv.timeTxt()})`; }, empty: '미끼가 없어요', get cap() { return `오늘은 최대 ${FishEv.cap()}번까지 던질 수 있어요`; }, off: '지금은 전설 출몰을 쉬고 있어요', net: '서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요', ban: '이용이 제한된 계정이에요', bait: '미끼를 골라 주세요' };
  // 낚시 경쟁 메뉴 한 줄 (낚시꾼 창 · 출몰 창 위쪽에 똑같이): 전설 출몰 · 현상수배 · 오늘의 낚시왕
  const fevClk = () => (FishEv.live() ? fevLeft(FishEv.secLeft()) : fmtTime(FishEv.secToStart()));
  function fevHub(inEv) {
    if (!FishEv.on()) return '';
    const lv = FishEv.live(), b = FishEv.bounty(), n = b ? ['A', 'S', 'SS'].filter(k => FishEv.myWin(k)).length : 0;
    return `<div class="acts fev-hub">${inEv ? '' : `<button class="btn ${lv ? 'red' : 'dark'}" id="fev-open">🐉 전설 출몰<em id="fev-bclk">${fevClk()}</em></button>`}<button class="btn dark" id="fev-bty">📜 현상수배<em id="fev-btyn">${n}/3</em></button><button class="btn dark" id="fev-rk">🏆 오늘의 낚시왕</button></div>`;
  }
  function fevBind(box) {
    const o = box.querySelector('#fev-open'); if (o) o.onclick = () => { Sound.play('open'); evModal(); };
    const b = box.querySelector('#fev-bty'); if (b) b.onclick = () => { Sound.play('open'); bountyModal(); };
    const r = box.querySelector('#fev-rk'); if (r) r.onclick = () => { Sound.play('open'); rankModal('fk'); };
    const c = box.querySelector('#fev-bclk'); if (c) { const iv = setInterval(() => { if (!document.body.contains(c)) return clearInterval(iv); c.textContent = fevClk(); }, 1000); }
  }
  // 전설 출몰 창 (처음 한 번만 띄우고, 서버 값이 오면 같은 창 안에서 내용만 바꿈)
  let evBusy = false;
  const fevNews = n => `🐉 <b translate="no">${esc(n.nick)}</b>님이 이무기 <b>${(n.cm / 100).toFixed(1)}m</b>를 낚았어요!`;
  function evModal(loaded) {
    if (!FishEv.on()) { toast('지금은 전설 출몰을 쉬고 있어요'); return; }
    const lv = FishEv.live(), st = FishEv.st(), rd = FishEv.ready();
    if (!rd) {
      const box = modal(`<h2>🐉 전설 출몰<i class="fs-k"></i></h2><p>매일 밤 <b>${FishEv.timeTxt()}</b> 삼도천에 전설의 이무기가 나타나요.</p><p class="mute">전설 출몰 · 오늘의 낚시왕 · 현상수배는 로그인한 차사만 참여할 수 있어요.</p><div class="acts">${loginBtn()}<button class="btn dark" data-act="close">닫기</button></div>`);
      setTimeout(bindLogin, 0); return box;
    }
    if (!loaded) FishEv.refresh(true).then(() => { if (document.querySelector('#modal.on .fev-k')) evModal('swap'); });
    const used = st ? st.used : 0, cap = FishEv.cap(), full = used >= cap, best = st && st.best, k = FishEv.kingMe(), feed = FishEv.feed();
    const castBtn = (b, n, cls, nm) => `<button class="btn ${cls} fev-cast" data-bait="${b}" ${lv && st && n > 0 && !full ? '' : 'disabled'}>${fevIc(b === 'h' ? 'hbait' : 'ybait')}${nm}<em>${st ? n : '…'}</em></button>`;
    const html = `<h2>🐉 전설 출몰<i class="fs-k fev-k"></i></h2>${fevHub(true)}
      <p>${lv ? '"물빛이 붉어졌어… 이무기가 올라왔다네!"' : '"해가 지면 삼도천이 붉게 끓어오르지. 그때 오게."'}</p>
      <div class="fs-top"><span>${lv ? '남은 시간' : '다음 출몰까지'} <b id="fev-clk">${fevClk()}</b></span><span>오늘 <b>${used}</b>/${cap}번</span></div>
      ${k ? `<p class="fs-ms">👑 낚시왕 버프 · S·SS 확률 ×${FishEv.RATE.kingMul}</p>` : ''}
      <p class="fs-ms">${best ? `오늘 내 최고 <b style="color:${Fish.GCOL[best.g] || '#fff'}">${esc(FishEv.recText(best))}</b>` : lv && feed.length ? fevNews(feed[0]) : '오늘 아직 기록이 없어요'}</p>
      <div class="acts">${castBtn('h', st ? st.h : 0, '', '혼불 미끼로 던지기')}${castBtn('y', st ? st.y : 0, 'red', '금빛 미끼로 던지기')}</div>
      <p class="mute" style="font-size:10px">혼불 미끼: 매일 무료 ${FishEv.RATE.free}개 · 광고로 하루 ${FishEv.RATE.ad}개<br>금빛 미끼: 이무기 확률 3배 · 기한 없음</p>
      <div class="acts"><button class="btn" id="fev-ad" ${st && st.adLeft > 0 ? '' : 'disabled'}>혼불 +1<em>AD ${st ? st.adLeft : 0}/${FishEv.RATE.ad}</em></button><button class="btn jade" id="fev-shop">금빛 미끼 사기</button></div>
      <div class="acts"><button class="btn dark" id="fev-rate">확률 보기</button><button class="btn dark" data-act="close">닫기</button></div>`;
    fishScene(); const box = loaded ? modalSwap(html) : modal(html);
    const clk = box.querySelector('#fev-clk'); const iv = setInterval(() => { if (!document.body.contains(clk)) return clearInterval(iv); if (FishEv.live() !== lv) { clearInterval(iv); evModal('swap'); return; } clk.textContent = fevClk(); }, 1000);
    fevBind(box);
    box.querySelectorAll('.fev-cast').forEach(b => b.onclick = () => evCast(b.dataset.bait));
    box.querySelector('#fev-ad').onclick = () => ad(async () => { const r = await FishEv.adBait(); if (r && r.ok) { Sound.play('buy'); got(`<span class="pg-list"><span class="pg-row">${fevIc('hbait')}<b>혼불 미끼 +1</b></span></span><small class="mute">남은 혼불 미끼 ${r.h != null ? r.h : (FishEv.st() || {}).h || 0}개</small>`, { ic: 'hbait', then: () => evModal(true) }); return; } toast(r ? '오늘 광고 미끼는 모두 받았어요' : FEV_WHY.net); evModal(true); });
    box.querySelector('#fev-shop').onclick = () => { Sound.play('open'); baitShop(); };
    box.querySelector('#fev-rate').onclick = () => { Sound.play('open'); fevRates(); };
    return box;
  }
  async function evCast(bait) {
    if (evBusy) return; evBusy = true;
    document.querySelectorAll('#modal .fev-cast, #modal #fev-again-h, #modal #fev-again-y').forEach(b => (b.disabled = true));
    try {
      const r = await FishEv.cast(bait);
      if (!r || !r.ok) { Sound.play('no'); toast(FEV_WHY[(r && r.why) || 'net'] || FEV_WHY.net, 2600); evModal(true); return; }
      fishPlay(false, r);
    } finally { evBusy = false; }
  }
  // 전설 출몰에서 잡은 결과
  function evDone(r) {
    const F = r.fish, e = r.ev, st = FishEv.st(), lv = FishEv.live();
    const isBest = st && st.best && e.score >= st.best.score && !r.tr;
    const tags = [r.legend && '<span class="fs-tag lg">전설</span>', r.first && '<span class="fs-tag new">NEW</span>', r.big && '<span class="fs-tag wol">월척!</span>', r.perfect && '<span class="fs-tag pf">완벽</span>', isBest && '<span class="fs-tag rec">오늘 내 최고</span>'].filter(Boolean).join('');
    const bt = e.bounty, btMsg = bt && bt.ok ? `<p class="fs-msgot">📜 현상수배 ${bt.slot}급 달성! ${bt.n}번째 · 현상금 옥 ${bt.jade} · 소환권 5장은 우편으로</p>` : bt && bt.full ? '<p class="mute" style="font-size:11px">📜 수배 물고기지만 이번 주 자리가 다 찼어요</p>' : '';
    const box = modal(`<h2>${r.legend ? '전설이다! 이무기!' : r.tr ? '보물이다!' : r.big ? '월척이다!' : '낚았다!'}<i class="fs-k fev-k"></i></h2>
      <div class="fs-got ${r.big || r.legend ? 'wb' : ''} ${r.legend ? 'fev-lg' : ''}" style="--gc:${Fish.GCOL[F.g]}"><img class="px" src="${Fish.url(F.id, r.legend ? 6 : 5)}"><div class="fs-g">${r.legend ? '전설' : r.tr ? '보물' : F.g}</div></div>
      <div class="big" style="font-size:20px;color:${Fish.GCOL[F.g]}">${F.name}</div><div class="fs-tags">${r.tr ? '' : `<span class="fs-cm">${fevSz(r.legend ? 'im' : 'f', r.cm)}</span>`}${tags}</div><p class="mute" style="font-size:11px">${F.desc}</p>
      <p>${RIC('soul')}혼 +${fmt(r.souls)}${r.jade ? ` · ${RIC('jade')}옥 +${r.jade}` : ''}</p>${btMsg}
      ${r.ms.map(m => `<p class="fs-msgot">✦ 도감 ${m.k}종 달성! ${RIC('soul')}+${fmt(m.souls)}${m.jade ? ` · ${RIC('jade')}+${m.jade}` : ''}</p>`).join('')}
      <p class="mute" style="font-size:10px">남은 미끼 혼불 ${st ? st.h : 0} · 금빛 ${st ? st.y : 0} · 오늘 ${st ? st.used : 0}/${FishEv.cap()}번</p>
      <div class="acts fev-acts">${lv && st && st.used < FishEv.cap() ? `${st.h > 0 ? `<button class="btn" id="fev-again-h">${fevIc('hbait')}<span>한 번 더 던지기</span><em>혼불 미끼 ${st.h}개 남음</em></button>` : ''}${st.y > 0 ? `<button class="btn red" id="fev-again-y">${fevIc('ybait')}<span>한 번 더 던지기</span><em>금빛 미끼 ${st.y}개 남음</em></button>` : ''}` : ''}</div>
      <div class="acts"><button class="btn" id="fev-back">출몰 화면</button><button class="btn dark" data-act="close">닫기</button></div>`);
    if (r.legend || r.big || r.ms.length || (bt && bt.ok)) Sound.play('promote');
    const a = box.querySelector('#fev-again-h'); if (a) a.onclick = () => evCast('h');
    const b = box.querySelector('#fev-again-y'); if (b) b.onclick = () => evCast('y');
    box.querySelector('#fev-back').onclick = () => evModal(true);
  }
  // 확률표 (보상표와 같은 표 모양)
  function fevRates() {
    const R = FishEv.RATE, rest = 100 - R.tr, pct = (b, g) => +(((100 - R[b].im) / 100) * rest * R[b][g] / 100).toFixed(2);
    const row = (nm, a, b) => `<tr><th>${nm}</th><td>${a}%</td><td>${b}%</td></tr>`;
    const box = modal(`<h2>전설 출몰 확률</h2><table class="rk-rwt fev-rt"><tbody><tr><th></th><td>${fevIc('hbait')}혼불</td><td>${fevIc('ybait')}금빛</td></tr>
      ${row('<b style="color:#ff5a3a">이무기</b>', R.h.im, R.y.im)}${['SS', 'S', 'A', 'B', 'C'].map(g => row(`<b style="color:${Fish.GCOL[g]}">${g}</b>`, pct('h', g), pct('y', g))).join('')}${row('보물', +((100 - R.h.im) / 100 * R.tr).toFixed(2), +((100 - R.y.im) / 100 * R.tr).toFixed(2))}</tbody></table>
      <p class="mute" style="font-size:10px">한 번 던질 때마다 따로 정해져요 (천장 · 확정 없음)<br>이무기 크기 8~20m · 금빛 미끼는 크기도 조금 더 크게 (평균 +11%)<br>출몰은 밤이라 밤 · 언제나 나오는 물고기만 나와요<br>오늘의 낚시왕은 24시간 동안 S · SS 확률 ×${R.kingMul} (이무기 확률은 그대로)</p>
      <div class="acts"><button class="btn" id="fev-back">돌아가기</button></div>`);
    box.querySelector('#fev-back').onclick = () => evModal(true);
  }
  // 금빛 미끼 상점
  function baitShop() {
    const L = SHOP_IAP.filter(P => P.fev), on = FishEv.passOn();
    const row = P => `<div class="bp-row"><img class="px" src="${IC(P.icon, 3)}"><div><b>${P.name}</b><small>${P.desc}${P.fpass && on ? ` · <span style="color:var(--jade)">${FishEv.passDays()}일 남음</span>` : ''}</small></div>${P.tag ? `<em>${P.tag}</em>` : ''}<button class="btn red" data-bp="${P.id}" ${Game.iapLeft(P.id) > 0 ? '' : 'disabled'}>${Game.iapLeft(P.id) > 0 ? priceOf(P.id) : '이용 중'}</button></div>`;
    const box = modal(`<h2>${fevIc('ybait', 3)} 금빛 미끼</h2><p class="mute" style="font-size:11px">전설 출몰(매일 ${FishEv.timeTxt()})에서 쓰는 미끼예요 · 계정에 저장되고 기한이 없어요<br>이무기 확률 ${FishEv.RATE.h.im}% → ${FishEv.RATE.y.im}% · S ${FishEv.RATE.h.S}% → ${FishEv.RATE.y.S}% · SS ${FishEv.RATE.h.SS}% → ${FishEv.RATE.y.SS}%</p>
      <div class="bp-list">${L.map(row).join('')}</div>${on ? '' : '<p class="mute" style="font-size:10px">낚시왕 월정액: 왼쪽 위 혜택 메뉴에서 매일 금빛 미끼 5개를 받아요 (받지 않은 날은 쌓이지 않아요)</p>'}
      <div class="acts"><button class="btn" id="fev-back">돌아가기</button><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-bp]').forEach(b => b.onclick = () => { closeModal(); buyConfirm(b.dataset.bp); });
    box.querySelector('#fev-back').onclick = () => evModal(true);
  }
  // 낚시왕 월정액 (월급 봉투와 같은 모양): 바로 금빛 미끼 10 · 30일 동안 혜택 메뉴에서 매일 5개 직접 받기
  function fpassBox(loaded) {
    const P = SHOP_IAP.find(p => p.id === 'fpass'), s = S();
    if (!s.fpSeen) { s.fpSeen = 1; Game.save(); fpassHud(); }
    if (!FishEv.ready()) {
      const box = modal(`<h2><img class="px mp-hic" src="${IC('fpass', 3)}" alt="">${P.name}</h2><p>${P.desc}</p><p class="mute">낚시왕 월정액은 로그인한 차사만 받을 수 있어요.</p><div class="acts">${loginBtn()}<button class="btn dark" data-act="close">닫기</button></div>`);
      setTimeout(bindLogin, 0); return box;
    }
    if (!loaded) FishEv.refresh(true).then(() => { if (document.querySelector('#modal.on .fp-k')) fpassBox('swap'); });
    const on = FishEv.passOn(), gotT = FishEv.passGot(), can = Game.iapLeft('fpass') > 0;
    const days = on ? FishEv.passBoard() : Array.from({ length: 30 }, (_, i) => ({ n: i + 1 }));
    const cell = d => { const st = !on ? 'lock' : d.got ? 'got' : d.today ? 'now' : d.past ? 'miss' : 'lock';
      return `<div class="mp-d ${st}"><small>${d.n}일</small><img class="px" src="${IC('ybait', 2)}"><b>${P.dBait}</b>${st === 'got' ? '<i>✔</i>' : st === 'miss' ? '<i>✕</i>' : ''}</div>`; };
    const gotN = on ? days.filter(d => d.got).length : 0;
    const html = `<h2><img class="px mp-hic" src="${IC('fpass', 3)}" alt="">${P.name}<i class="fp-k"></i></h2>
      <div class="mp-top"><div class="mp-d big ${on ? 'got' : 'lock'}"><small>바로</small><img class="px" src="${IC('ybait', 3)}"><b>${P.bait}</b>${on ? '<i>✔</i>' : ''}</div>
        <div class="mp-sum"><span>30일 동안 매일 금빛 미끼 ${P.dBait}</span><b>총 금빛 미끼 ${P.bait + P.dBait * P.fpass}개</b><small>현상수배 현상금 옥 1.5배</small>${on ? `<small>남은 기간 ${FishEv.passDays()}일 · 받은 날 ${gotN}/30</small>` : '<small>받은 날만 쌓여요</small>'}</div></div>
      <div class="mp-grid">${days.map(cell).join('')}</div>
      ${on ? `<p class="mp-st">${gotT ? '오늘 미끼 받음 ✔' : '오늘 미끼 받기 전'}</p>` : `<p class="mute">여기서 매일 금빛 미끼 ${P.dBait}개를 받아요. 받지 않은 날의 미끼는 쌓이지 않아요.</p>`}
      ${on && can ? `<p class="mute">남은 기간이 ${Game.MONTH_RE}일 이하라 다시 살 수 있어요. 다시 사면 30일이 이어서 붙어요.</p>` : ''}
      <div class="acts">${on && !gotT ? '<button class="btn jade" id="fp-claim">오늘 미끼 받기</button>' : ''}${can ? `<button class="btn red" id="fp-buy">${priceOf('fpass')}</button>` : ''}<button class="btn dark" data-act="close">닫기</button></div>`;
    const box = loaded ? modalSwap(html) : modal(html);
    const c = box.querySelector('#fp-claim'); if (c) c.onclick = async () => { c.disabled = true; c.textContent = '받는 중…'; await fpassClaim(); };
    const b = box.querySelector('#fp-buy'); if (b) b.onclick = () => { closeModal(); buyConfirm('fpass'); };
    return box;
  }
  async function fpassClaim() {
    const P = SHOP_IAP.find(p => p.id === 'fpass'), r = await FishEv.passClaim(); fpassHud();
    if (r && r.ok) { Sound.play('buy'); const st = FishEv.st(); got(`<span>낚시왕 월정액 · 오늘의 미끼</span><br><span class="pg-list"><span class="pg-row">${fevIc('ybait')}<b>금빛 미끼 +${r.bait || P.dBait}개</b></span></span><small class="mute">가진 금빛 미끼 ${r.y != null ? r.y : st ? st.y : 0}개 · 남은 기간 ${FishEv.passDays()}일</small>`, { ic: 'fpass', title: '오늘의 미끼!', then: () => fpassBox(true) }); return; }
    toast(!r ? FEV_WHY.net : r.claimed ? '오늘 미끼는 이미 받았어요. 내일 다시 받아 주세요' : r.ban ? FEV_WHY.ban : !(r.until > 0) ? '결제 확인이 아직 안 됐어요. 잠시 뒤 다시 눌러 주세요' : '낚시왕 월정액 기간이 끝났어요', 3000);
    if ($('#modal.on .fp-k')) fpassBox(true);
  }
  // 현상수배 (상점 목록과 같은 줄 모양 · 처음 한 번만 띄우고 내용만 바꿈)
  function bountyModal(loaded) {
    if (!FishEv.on()) return;
    if (!FishEv.ready()) { evModal(); return; }
    if (!loaded) FishEv.refresh(true).then(() => { if (document.querySelector('#modal.on .fev-bty-k')) bountyModal('swap'); });
    const b = FishEv.bounty(), pass = FishEv.passOn();
    const row = k => { const id = b && b[k], F = id && Fish.F(id); if (!F) return '';
      const win = (b.win && b.win[k]) || [], mine = win.some(w => w.me), left = Math.max(0, 10 - win.length), tm = F.t === 'n' ? '🌙 밤에만' : F.t === 'd' ? '☀️ 낮에만' : '언제나';
      return `<div class="bp-row fev-bp"><img class="px" src="${Fish.url(F.id, 3)}"><div><b><span style="color:${Fish.GCOL[F.g]}">${F.g}</span> ${F.name}</b><small>${Fish.bigMin(F.id)}cm 이상 (상위 10%) · ${tm}</small><small>${RIC('jade')}${pass ? 300 : 200} · ${RIC('tk')}5${win.length ? ` · ${win.slice(0, 3).map(w => `<i translate="no" class="${w.me ? 'me' : ''}">${esc(w.nick)}</i>`).join(', ')}${win.length > 3 ? ` 외 ${win.length - 3}명` : ''}` : ''}</small></div><em class="${mine ? 'ok' : left ? '' : 'off'}">${mine ? '✔ 달성' : left ? `${left}/10` : '마감'}</em></div>`; };
    const html = `<h2>📜 이번 주 현상수배<i class="fs-k fev-bty-k"></i></h2><p class="mute" style="font-size:11px">수배서마다 먼저 낚은 10명에게 현상금 (우편) · 하루 낚시 · 전설 출몰 모두 인정<br>매주 월요일 0시 새 수배서 · 남은 시간 <b>${fmtDays(FishEv.weekLeft())}</b>${pass ? ' · 👑 월정액 옥 1.5배' : ''}</p>
      ${b ? `<div class="bp-list">${['A', 'S', 'SS'].map(row).join('')}</div>` : '<div class="rkload">수배서를 불러오는 중…</div>'}
      <div class="acts"><button class="btn" id="fev-go">낚시하러 가기</button><button class="btn dark" data-act="close">닫기</button></div>`;
    const box = loaded ? modalSwap(html) : modal(html);
    box.querySelector('#fev-go').onclick = () => { closeModal(); fishModal(); };
  }
  // 순위 보상표
  const fkRewardTable = () => `<table class="rk-rwt"><tbody>${[['1위', 200, 20, 2, 1], ['2~3위', 150, 5], ['4~10위', 50, 3], ['참여', 0, 1]].map(([n, j, k, h, t]) => `<tr><th>${n}</th><td>${t ? '<span class="wk-t g">🎣 오늘의 낚시왕</span> ' : ''}${j ? `<span class="rw-i">${RIC('jade')}${j}</span> ` : ''}<span class="rw-i">${RIC('tk')}${k}</span>${h ? ` <span class="rw-i">${RIC('soul')}혼 ${h}시간</span> <span class="rw-i">S·SS 확률 ×${FishEv.RATE.kingMul} (24시간)</span>` : ''}</td></tr>`).join('')}</tbody></table>`;
  const fkTag = r => { const k = FishEv.on() && FishEv.kingId(); return k && k === String(r.me ? FishEv.myId() : r.id) ? '<small class="wk-t g">🎣 오늘의 낚시왕</small>' : ''; };
  // 마을: 출몰 시작 알림 · 이무기 소식 · 월정액 미끼 (hud 에서 1초마다)
  let fevLive = null, fevT = 0, fevLoad = 0;
  function fevTick() {
    if (!FishEv.on() || !S() || !S().kind || Date.now() - fevT < 1000) return; fevT = Date.now();
    const lv = FishEv.live();
    if (FishEv.ready() && Date.now() - fevLoad > (lv ? 60e3 : 600e3)) { fevLoad = Date.now(); FishEv.refresh(); }
    if (lv && FishEv.ready()) FishEv.pollFeed();
    if (fevLive === false && lv) { Sound.play('promote'); toast(`🐉 전설 출몰이 시작됐어요! ${FishEv.endTxt()}까지 이무기를 낚아 보세요`, 6000, [{ label: '참여하기', cls: '', fn: () => evModal() }]); }
    fevLive = lv;
  }
  FishEv.setNews(n => { if (!document.querySelector('#modal.on .fev-k')) toast(fevNews(n), 4200, [{ label: '보러 가기', cls: '', fn: () => evModal() }]); });
  // 원귀 · 백귀야행 · 저승탑에서 가끔 혼불 미끼
  const fevDrop = src => { if (!FishEv.on()) return; FishEv.drop(src).then(r => { if (r) { Sound.play('buy'); gotQ(`<span class="pg-list"><span class="pg-row">${fevIc('hbait')}<b>혼불 미끼 +1</b></span></span><small class="mute">매일 밤 ${FishEv.timeTxt()} 전설 출몰에서 써요</small>`, { ic: 'hbait', title: '혼불 미끼를 주웠어요!' }); } }); };
  function fortuneModal() {
    const left = Life.fortuneLeft(), f = S().fortune, on = Life.fortuneMul() > 1;
    const box = modal(`<h2>무당 · 오늘의 운세</h2><p>"어디 보자… 오늘 자네 운수를 봐 주지."</p>
      ${on ? `<p>지금 운세 <b style="color:var(--gold)">${f.last}</b> · 혼 수확 ×${f.mul} (${fmtTime((f.until - Date.now()) / 1000)} 남음)</p>` : ''}
      <p class="mute" style="font-size:10px">대길 6% · 길 24% · 소길 40% · 평 25% · 흉 5%(옥 30)</p>
      <div class="acts"><button class="btn red" id="ft-go" ${left > 0 ? '' : 'disabled'}>${left >= 2 ? '운세 보기 (무료)' : left === 1 ? '한 번 더 보기' : '내일 또 오게'}${left === 1 ? '<em>AD</em>' : ''}</button><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelector('#ft-go').onclick = () => {
      const go = () => { const F = Life.drawFortune(); if (!F) return; Sound.play(F.mul >= 1.5 ? 'promote' : 'buy');
        modal(`<h2>오늘의 운세</h2><div class="big" style="color:${F.name === '흉' ? '#ff8a9a' : 'var(--gold)'};font-size:34px">${F.name}</div><p>${F.text}</p><div class="acts"><button class="btn red" data-act="close">고맙습니다</button></div>`); };
      if (left === 1) { closeModal(); ad(go); } else go();
    };
  }
  function offerModal() {
    const o = Life.offerState(), s = S();
    const box = modal(`<h2>산신령 · 공양</h2><p>"혼을 바치면 옥으로 보답하마."</p>
      <div class="offer pbox"><div class="info"><b>작은 공양</b><div class="mute" style="font-size:10px">10분치 혼 → 옥 ${BAL.OFFER_S_JADE} · 오늘 ${o.small}/${BAL.OFFER_S_N}번</div></div><button class="btn" id="of-s" ${o.small <= 0 ? 'disabled' : s.souls >= o.smallCost ? '' : 'data-short="souls"'}><img class="px" src="${IC('soul', 2)}">${fmt(o.smallCost)}</button></div>
      <div class="offer pbox"><div class="info"><b>큰 공양</b><div class="mute" style="font-size:10px">1시간치 혼 → 옥 ${BAL.OFFER_B_JADE} + 소환권 ${BAL.OFFER_B_TK} · 오늘 ${o.big}/${BAL.OFFER_B_N}번</div></div><button class="btn red" id="of-b" ${o.big <= 0 ? 'disabled' : s.souls >= o.bigCost ? '' : 'data-short="souls"'}><img class="px" src="${IC('soul', 2)}">${fmt(o.bigCost)}</button></div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelector('#of-s').onclick = () => { closeModal(); askBuy('작은 공양', `혼을 바치고 옥 ${BAL.OFFER_S_JADE}개를 받을까요?`, 0, Life.offerState().smallCost, () => { if (Life.offer('small')) { Sound.play('buy'); got('공양을 올렸다. 옥 +10', { ic: 'jade' }); } else { Sound.play('no'); toast('혼이 부족해요'); } offerModal(); }, offerModal); };
    box.querySelector('#of-b').onclick = () => { closeModal(); askBuy('큰 공양', `혼을 바치고 옥 ${BAL.OFFER_B_JADE}개 + 소환권 ${BAL.OFFER_B_TK}장을 받을까요?`, 0, Life.offerState().bigCost, () => { if (Life.offer('big')) { Sound.play('promote'); got('큰 공양! 옥 +50 · 소환권 +1', { ic: 'jade' }); } else { Sound.play('no'); toast('혼이 부족해요'); } offerModal(); }, offerModal); };
  }
  // ---------- 접속 선물: 왼쪽 위 🎁 버튼(늘 보임) → 시간별 버튼. 한국 시간 8~9시 · 12~13시 · 18~19시에만 받기 (하루 3번) ----------
  const TG_SLOTS = { 8: '아침 선물', 12: '점심 선물', 18: '저녁 선물' }, TG_RANGE = { 8: '아침 8시 ~ 9시', 12: '낮 12시 ~ 1시', 18: '저녁 6시 ~ 7시' }, TG = { jade: 30, mins: 30, tickets: 1 }; Remote.addRef('TG', TG);
  let tgShown = '';
  const tgNow = () => Date.now() + (Native.isApp() ? 0 : window.__evShift || 0);   // 미리보기(웹)에서만 시간 옮겨 시험
  const tgK = () => new Date(tgNow() + 9 * 3600e3);   // 한국 시간 (getUTC* 로 읽음)
  function tgSlot() { const h = tgK().getUTCHours(); return TG_SLOTS[h] ? h : null; }
  function tgState() {
    const s = S(), d = kstDay(tgNow()); s.tgift = s.tgift || { day: d, got: {} };
    if (s.tgift.day < d) s.tgift = { day: d, got: {} };   // 날짜가 바뀌면 새로 (시계를 뒤로 돌린 경우엔 그대로 두어 다시 못 받게)
    return s.tgift;
  }
  // 칸 상태: 'got' 받음 · 'can' 지금 받기 · 'wait' 아직 · 'past' 지났음
  function tgStat(h) { const st = tgState(); if (st.day !== kstDay(tgNow())) return 'got'; if (st.got[h]) return 'got'; const k = tgK(), m = k.getUTCHours() * 60 + k.getUTCMinutes(); return m < h * 60 ? 'wait' : m < (h + 1) * 60 ? 'can' : 'past'; }
  const tgCan = () => !!S().kind && Object.keys(TG_SLOTS).some(h => tgStat(+h) === 'can');
  function monthHud() {
    const b = $('#btn-month'); if (!b) return; const on = Game.monthOn(), need = on && S().monthGot !== kstDay();
    b.classList.toggle('act', on); $('#month-t').textContent = on ? `${Game.monthDays()}일` : ''; b.querySelector('.dot').classList.toggle('on', need || (!on && !S().monthSeen));
  }
  function fpassHud() {
    const b = $('#btn-fpass'); if (!b) return; const show = FishEv.on() && !!S().kind; b.style.display = show ? '' : 'none'; if (!show) return;
    const on = FishEv.passOn(); b.classList.toggle('act', on); $('#fpass-t').textContent = on ? `${FishEv.passDays()}일` : ''; b.querySelector('.dot').classList.toggle('on', FishEv.passCan() || (!on && !S().fpSeen));
  }
  function tgiftHud() {
    monthHud(); passHud(); fpassHud();
    const b = $('#btn-tgift'); if (!b) return;
    const can = tgCan(); b.classList.toggle('on', can); b.querySelector('.dot').classList.toggle('on', can);
    const h = tgSlot(), k = tgK(), left = 3600 - k.getUTCMinutes() * 60 - k.getUTCSeconds();
    $('#tgift-t').textContent = can && h != null ? mmss(left) : '';
    if (can && h != null) { const key = kstDay(tgNow()) + ':' + h; if (tgShown !== key) { tgShown = key; toast(`🎁 ${TG_SLOTS[h]}을 받을 수 있어요! 왼쪽 위 선물 버튼을 눌러 주세요`, 3600); } }
    const box = document.querySelector('#modal.on .tg-list'); if (box && box.dataset.sig !== tgSig()) tgiftBox();   // 창이 열려 있으면 시간이 바뀔 때 새로 고침
  }
  const tgSig = () => Object.keys(TG_SLOTS).map(h => tgStat(+h)).join();
  function tgWaitTxt(h) { const k = tgK(), m = k.getUTCHours() * 60 + k.getUTCMinutes(), d = h * 60 - m; return d >= 60 ? `${Math.floor(d / 60)}시간 ${d % 60}분 뒤` : `${d}분 뒤`; }
  function tgiftBox() {
    const sig = tgSig();
    const row = h => { const st = tgStat(h);
      const btn = st === 'can' ? `<button class="btn red" data-tg="${h}">받기</button>` : st === 'got' ? '<button class="btn dark" disabled>받았어요 ✓</button>' : st === 'wait' ? `<button class="btn dark" disabled>${tgWaitTxt(h)}</button>` : '<button class="btn dark" disabled>지났어요</button>';
      return `<div class="tg-row pbox ${st}"><div class="tg-i"><b>${TG_SLOTS[h]}</b><small>${TG_RANGE[h]}</small></div>${btn}</div>`; };
    const box = modal(`<h2>🎁 접속 선물</h2><p class="mute">정해진 시간에 접속해 있으면 받을 수 있어요 (한국 시간)<br><span class="ric-row"><span>${RIC('jade')}옥 ${TG.jade}</span><span>${RIC('tk')}소환권 ${TG.tickets}</span><span>${RIC('soul')}혼 ${TG.mins / 60}시간치</span></span></p>
      <div class="tg-list" data-sig="${sig}">${Object.keys(TG_SLOTS).map(h => row(+h)).join('')}</div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-tg]').forEach(b => b.onclick = () => tgiftClaim(+b.dataset.tg));
  }
  function tgiftClaim(h) {
    if (tgStat(h) !== 'can') { tgiftBox(); return; }
    const s = S(), st = tgState(), v = Game.incomePerSec(true) * 60 * TG.mins;
    st.got[h] = Date.now(); Game.passXp('tgift'); s.jade += TG.jade; s.tickets = (s.tickets || 0) + TG.tickets; Game.gain(v); Game.save();
    Sound.play('promote'); hud(); render(); tgiftHud(); closeModal();
    got(`<span class="ml-got">${gainLines({ jade: TG.jade, tickets: TG.tickets, souls: v, hours: TG.mins / 60 }).map(x => `<span>${x}</span>`).join('')}</span>`, { emo: '🎁', title: `${TG_SLOTS[h]}을 받았어요!`, then: tgiftBox });
  }
  // ---------- 시간 단축 창 (모든 타이머 공통) ----------
  const SKIP_NAME = { plot: '꽃이 자라는', expe: '파견에서 돌아오는', docs: '다음 결재 서류가 올라오는', mail: '다음 까치 편지가 오는', parade: '다음 백귀야행까지 남은' };
  // 시간 단축: +10분 · +30분 · +1시간 버튼을 누를 때마다 단축할 시간이 쌓이고(옥 20개 = 10분), '단축하기'를 누르면 옥 사용량을 보여 주고 한 번 더 묻기
  const fmtMin = m => (m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`);
  function speedUp(kind, i, after) {
    const l = Life.timerLeft(kind, i); if (l <= 0) { after && after(); return; }
    const max = Life.skipUnits(l);
    let u = 0;   // 고른 단축 칸 (1칸 = 10분 = 옥 20개)
    const docsOut = kind === 'docs' && Life.docsJadeLeft() <= 0;
    const box = modal(`<h2>⏩ 시간 단축</h2><p>${SKIP_NAME[kind]} 시간<br><b class="big" style="color:var(--gold)" id="sk-left">${fmtTime(l)}</b></p>
      <div class="sk-opts"><button class="btn" id="sk-ad" ${Game.adLeft('skip') > 0 ? '' : 'disabled'}><span>📺 광고 보고 30분 단축</span><em>${Math.max(0, Game.adLeft('skip'))}/${AD_LIMIT.skip}</em></button>
      ${kind === 'mail' ? '' : docsOut ? `<button class="btn jade" disabled><span>옥으로 단축</span><em>오늘은 다 썼어요 (하루 ${Life.DOCS_JADE_DAY}번)</em></button>` : `
        <div class="sk-card pbox" id="sk-card">
          <div class="sk-res" id="sk-res"></div>
          <div class="sk-adds"><button class="sk-add" data-sk="1">+10분</button><button class="sk-add" data-sk="3">+30분</button><button class="sk-add" data-sk="6">+1시간</button></div>
          <div class="sk-sub"><button class="sk-max" id="sk-clr">초기화</button><span>옥 ${BAL.SKIP_JADE}개 = 10분</span><button class="sk-max" id="sk-all">전부</button></div>
          <div class="sk-cost"><img class="px" src="${IC('jade', 3)}"><b id="sk-j">0</b><small id="sk-have"></small></div>
          <button class="btn jade sk-go" id="sk-jade"><span id="sk-lb">단축하기</span></button>
          ${kind === 'docs' ? `<small class="sk-note">결재 서류 옥 단축 오늘 ${Life.docsJadeLeft()}/${Life.DOCS_JADE_DAY}번 남음</small>` : ''}
        </div>`}</div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    const paint = () => { const jb = box.querySelector('#sk-jade'); if (!jb) return;
      const full = u >= max, c = u * 20, rest = Math.max(0, l - u * 600);
      box.querySelector('#sk-j').textContent = fmt(c);
      box.querySelector('#sk-have').textContent = `보유 ${fmt(S().jade)}`;
      box.querySelector('#sk-res').innerHTML = !u ? `<b class="sk-zero">단축할 시간을 골라 주세요</b><small>남은 시간 ${fmtTime(l)}</small>` : full ? `<b>바로 완료</b><small>${fmtTime(l)} 전부 단축</small>` : `<b>${fmtMin(u * 10)} 단축</b><small>단축 뒤 남은 시간 ${fmtTime(rest)}</small>`;
      box.querySelector('#sk-lb').textContent = u ? `옥 ${fmt(c)}개로 단축하기` : '단축하기';
      jb.disabled = !u;
      if (u && S().jade < c) jb.setAttribute('data-short', 'jade'); else jb.removeAttribute('data-short');
      box.querySelectorAll('[data-sk]').forEach(b => { b.disabled = u >= max; });
      box.querySelector('#sk-all').disabled = u >= max; box.querySelector('#sk-clr').disabled = !u; };
    paint();
    box.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { Sound.play('tap'); u = Math.min(max, u + (+b.dataset.sk)); paint(); });
    { const a = box.querySelector('#sk-all'); if (a) a.onclick = () => { u = max; paint(); }; const c = box.querySelector('#sk-clr'); if (c) c.onclick = () => { u = 0; paint(); }; }
    const done = msg => { closeModal(); Sound.play('promote'); toast(msg); if (tab === 'life') renderLife($('#panel')); officeBar(); hud(); const left = Life.timerLeft(kind, i); if (left <= 0) after && after(); };
    const run = () => { const r = Life.skipJade(kind, i, u); if (r) { const left = Life.timerLeft(kind, i); done(left > 0 ? `옥 ${r}개로 ${fmtMin(u * 10)} 단축! 남은 시간 ${fmtTime(left)}` : `옥 ${r}개로 시간을 건너뛰었어요!`); } else { Sound.play('no'); toast(kind === 'docs' && Life.docsJadeLeft() <= 0 ? `결재 서류는 옥으로 하루 ${Life.DOCS_JADE_DAY}번까지 단축할 수 있어요` : '옥이 부족해요'); } };
    const jb = box.querySelector('#sk-jade');
    if (jb) jb.onclick = () => {
      if (!u) return; const c = u * 20;
      if (S().jade < c) { Sound.play('no'); closeModal(); buyPage('jade'); return; }
      // 한 번 더 묻기: 옥 사용량 · 단축 시간 · 남는 옥
      const card = box.querySelector('#sk-card'), keep = card.innerHTML, full = u >= max;
      card.innerHTML = `<div class="sk-ask"><img class="px" src="${IC('jade', 4)}"><b>옥 ${fmt(c)}개를 사용할까요?</b>
        <p>${full ? `${fmtTime(l)}을 모두 건너뛰고 바로 완료해요` : `${fmtMin(u * 10)}을 단축해요<br><small>단축 뒤 남은 시간 ${fmtTime(Math.max(0, l - u * 600))}</small>`}</p>
        <small>보유 옥 ${fmt(S().jade)} → ${fmt(S().jade - c)}</small>
        <div class="sk-ask-b"><button class="btn dark" id="sk-no">취소</button><button class="btn jade" id="sk-yes">사용하기</button></div></div>`;
      card.querySelector('#sk-no').onclick = () => { card.innerHTML = keep; speedRebind(); };
      card.querySelector('#sk-yes').onclick = run;
    };
    // 취소로 되돌아왔을 때 버튼 다시 연결
    function speedRebind() {
      box.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { Sound.play('tap'); u = Math.min(max, u + (+b.dataset.sk)); paint(); });
      box.querySelector('#sk-all').onclick = () => { u = max; paint(); }; box.querySelector('#sk-clr').onclick = () => { u = 0; paint(); };
      box.querySelector('#sk-jade').onclick = jb.onclick; paint();
    }
    box.querySelector('#sk-ad').onclick = () => { if (Game.adLeft('skip') <= 0) { Sound.play('no'); toast('오늘 광고 단축을 모두 썼어요. 옥으로 단축할 수 있어요', 2600); return; } closeModal(); ad(() => { if (Game.adLeft('skip') <= 0) return; Game.useAd('skip'); Life.skipAd(kind, i); const left = Life.timerLeft(kind, i); Sound.play('buy'); toast(left > 0 ? `30분 단축! 남은 시간 ${fmtTime(left)}` : '완료됐어요!'); if (tab === 'life') renderLife($('#panel')); officeBar(); if (left > 0) speedUp(kind, i, after); else after && after(); }); };
  }
  function mailOpen() {
    const n = Life.mailCount();
    if (!n) { // 까치 우편은 단축 없이 4시간마다
      modal(`<div class="got"><div class="got-ic">🐦</div><h2>까치 우편</h2><p class="got-t">다음 편지까지 <b>${fmtTime(Life.mailNext())}</b></p><p class="mute">까치는 4시간마다 편지를 1통씩 물어 와요 (최대 3통)</p></div><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
      return;
    }
    const g = Life.openMail(); Sound.play('promote');
    modal(`<h2>까치 우편 ${g.length}통</h2><p>까치가 저승 곳곳에서 선물을 물어 왔어요.</p>${g.map(x => `<div class="offer pbox"><div class="info"><b>🎁 ${x}</b></div></div>`).join('')}<p class="mute" style="font-size:10px">4시간마다 1통, 최대 3통까지 쌓여요</p><div class="acts"><button class="btn red" data-act="close">받기</button></div>`);
  }
  // ---------- 집무실 ----------
  function enterOffice() {
    { const g = Decor.grantRank(S().rank); if (g.length) setTimeout(() => toast(g.length === 1 ? `🎁 「${g[0].name}」을(를) 선물로 받았어요! 꾸미기에서 놓아 보세요` : `🎁 직급 선물 ${g.length}개를 받았어요! (의자 ${g.filter(d => d.chair).length}개 포함) 꾸미기에서 놓아 보세요`, 3600), 600); }
    if (!Scene.inOffice()) { Scene.enterOffice(S().rank); Sound.play('open'); }
    let bar = $('#office-bar'); if (!bar) { bar = document.createElement('div'); bar.id = 'office-bar'; $('#stage').appendChild(bar); }
    const N = Game.nextRank();
    bar.innerHTML = `<div class="of-top"><button class="btn dark" id="of-out">◀ 나가기</button><div><b>${Scene.officeName(S().rank)}</b><small>${N ? `다음: ${Scene.officeName(S().rank + 1)} (Lv.${N.lv})` : '저승 최고의 집무실'}</small></div>${Board.online() ? `<button class="btn dark of-gb" id="of-gb">👍 ${S().officeLikes || 0} · 📜</button>` : ''}</div>`;
    let acts = $('#office-acts'); if (!acts) { acts = document.createElement('div'); acts.id = 'office-acts'; $('#stage').appendChild(acts); }
    acts.innerHTML = `<div class="of-acts"><button id="of-docs"><span>📜</span>결재<i></i></button><button id="of-judge"><span>⚖️</span>망자 심판<i></i></button><button id="of-expe"><span>🚣</span>부하 파견<i></i></button><button id="of-deco"><span>🏮</span>꾸미기<i></i></button><button id="of-nb"><span>🏘️</span>놀러 가기<i></i></button></div>`;
    bar.classList.add('on'); acts.classList.add('on'); $('#side').style.display = 'none'; $('#stage').classList.add('in-office'); document.body.classList.add('in-office-t');
    bar.querySelector('#of-out').onclick = exitOffice;
    const gb = bar.querySelector('#of-gb'); if (gb) gb.onclick = () => guestbookModal(Board.myId(), true);
    $('#of-docs').onclick = () => { claimDocs(); tutEv('docs'); };
    $('#of-judge').onclick = () => { judgeModal(); tutEv('judge'); };
    $('#of-expe').onclick = () => { openLife('expe'); tutEv('expe'); };
    $('#of-deco').onclick = () => decoStart();
    $('#of-nb').onclick = () => neighborsModal();
    Board.pushOffice();
    officeBar(); tutEv('office');
  }
  // 집무실 버튼의 숫자 갱신
  function officeBar() {
    const bar = $('#office-bar'); if (!bar || !bar.classList.contains('on') || visiting) return;
    const d = Life.docsCount(), j = Life.judgeLeft(), e = S().expe || [], ed = e.filter(x => Life.expeLeft(x) <= 0).length;
    const set = (q, txt, hot) => { const b = $(q); if (!b) return; b.querySelector('i').textContent = txt; b.classList.toggle('hot', hot); };
    const dn = Life.docsNext(); set('#of-docs', d ? d + '건' : `${Math.floor(dn / 3600)}:${String(Math.floor(dn % 3600 / 60)).padStart(2, '0')}`, d > 0);
    set('#of-judge', `${j}/${Life.JUDGE_MAX}`, j > 0);
    set('#of-expe', ed ? '완료!' : `${e.length}/${Life.slots()}`, ed > 0 || e.length < Life.slots());
    set('#of-deco', `품격 ${Decor.score()}`, DECOR.some(d => Decor.spare(d.id) > 0) && Decor.ensure().placed.length < Decor.maxPlace());
  }
  function exitOffice() { decoEnd(true); if (visiting) { visiting = null; } Scene.exitOffice(); const bar = $('#office-bar'); if (bar) bar.classList.remove('on'); $('#office-acts') && $('#office-acts').classList.remove('on'); $('#side').style.display = ''; $('#stage').classList.remove('in-office'); document.body.classList.remove('in-office-t'); Sound.play('open'); }
  // ---------- 다른 장소: 저승 뒷산 · 팔열지옥 골짜기 (마을 길 끝 입구) ----------
  const ROOM_NAME = { mountain: '저승 뒷산', hell: '팔열지옥 골짜기' };
  function enterRoom(k) {
    const need = Scene.roomNeed(k); if (Game.roomRank() < need) { Sound.play('no'); toast(`${RANKS[need].name} 승진 후 열려요`, 2600); return; }
    if (Scene.inRoom()) return;
    mapDropClose();
    const banner = $('#rbn'); if (banner) banner.remove();
    Scene.enterRoom(k); Sound.setBgm(k);
    let bar = $('#room-bar'); if (!bar) { bar = document.createElement('div'); bar.id = 'room-bar'; $('#stage').appendChild(bar); }
    bar.innerHTML = `<button class="btn dark" id="rm-out">◀ 마을로</button><div><button id="rm-help">${ROOM_NAME[k]}  ⓘ</button><small id="rm-sub"></small></div>${k === 'hell' && Raid.on() ? '<button class="btn red" id="rm-raid">⚔️ 토벌</button>' : ''}`; roomSub = '';
    const local = document.createElement('button');
    local.className = 'btn dark jr-local';
    local.textContent = k === 'mountain' ? '약방' : '팔문';
    local.onclick = () => journey(k === 'mountain' ? 'craft' : 'hell');
    bar.appendChild(local);
    bar.querySelector('#rm-help').onclick = () => {
      const left = Rooms.left();
      const tips = k === 'mountain'
        ? [`약초 ${left.herb}개 남음 · 길가에 빛나는 꽃을 누르세요.`,
           '약수터 할멈에게 약수를 받아 혼 수확을 늘려요.',
           '폭포 아래 스님과 명상을 시작하면 끝날 때까지 산에 머물러요.']
        : [`오늘 구출할 수 있는 혼 ${left.free}명 · 쇠사슬에 묶인 혼을 눌러요.`,
           '붉은 원귀를 한 번 누르면 자동으로 싸워요. 더 눌러 빨리 끝낼 수 있어요.',
           `모은 업화석 ${Rooms.stone()}개 · 지옥 상인에게서 교환해요.`];
      modal(`<h2>${ROOM_NAME[k]}</h2>${tips.map(t => `<p class="pbox shift-report">${t}</p>`).join('')}<div class="acts"><button class="btn red" data-act="close">돌아가기</button></div>`);
    };
    if (bar.querySelector('#rm-raid')) bar.querySelector('#rm-raid').onclick = raidModal;
    bar.classList.add('on'); $('#side').style.display = 'none'; document.body.classList.add('in-room');
    bar.querySelector('#rm-out').onclick = () => {
      if (k !== 'mountain' || Rooms.medLeft() <= 0) return exitRoom();
      const box = modal(`<h2>명상 중이에요</h2><p>지금 나가면 명상을 처음부터 다시 해야 해요.</p><div class="acts"><button class="btn dark" data-act="close">계속 명상</button><button class="btn red" id="leave-med">마을로</button></div>`);
      box.querySelector('#leave-med').onclick = () => { closeModal(); exitRoom(); };
    };
    let sg = $('#room-signs'); if (!sg) { sg = document.createElement('div'); sg.id = 'room-signs'; $('#stage').appendChild(sg); }
  }
  function exitRoom() { if (!Scene.inRoom()) return; if (Rooms.medCancel()) toast(`${MIC('med')}명상이 끊겼어요 (뒷산을 나가면 다시 해야 해요)`, 2600); Scene.roomMed(false); Scene.exitRoom(); Sound.setBgm('village'); Sound.play('open'); const bar = $('#room-bar'); if (bar) bar.classList.remove('on'); const sg = $('#room-signs'); if (sg) sg.innerHTML = ''; $('#side').style.display = ''; document.body.classList.remove('in-room'); }
  function roomTick(dt) {
    if (!Scene.inRoom || !Scene.inRoom()) return;
    if (S().kind) Game.gain(Game.incomePerSec() * dt);   // 다른 장소에 있어도 마을에서 거두던 만큼 계속 쌓임
    const k = Scene.inRoom(), L = Rooms.left(), rk = Game.roomRank();
    // 폭포 명상 · 업보 원귀(한 번 건드리면 화력으로 계속 깎임)
    if (k === 'mountain' && Rooms.medLeft() === 0) { const j = Rooms.medDone(); Scene.roomMed(false); if (j) { Sound.play('promote'); got(`폭포 소리에 마음이 맑아졌어요.<br>옥 +${j}`, { ic: 'med', title: '명상 완료' }); } }
    if (k === 'hell' && Rooms.karmaOn()) karmaRes(Rooms.karmaHit(Game.wraithDps() * Charms.wraithMul() * dt));
    const sub = k === 'mountain' ? [`${MIC('herb')}남은 약초 ${L.herb}/${BAL.HERB_N}`, rk >= 4 ? `${MIC('soul')}숨은 혼 ${L.hide}/${BAL.HIDE_N}` : '', Rooms.medLeft() >= 0 ? `${MIC('med')}명상 ${Math.ceil(Rooms.medLeft())}초` : '', Rooms.springLeft() > 0 ? `${MIC('spring')}약수 ${fmtClock(Rooms.springLeft())}` : '']
      : [`${RIC('hstone')}업화석 ${Rooms.stone()}`, `👹 남은 원귀 ${L.karma}/${BAL.KARMA_N}`, `⛓ 구출 ${L.free}/${BAL.FREE_N}`, Rooms.potCd() > 0 && L.pot > 0 ? `🍲 가마솥 ${fmtClock(Rooms.potCd())} 뒤` : `🍲 가마솥 ${L.pot}/${BAL.POT_N}`];
    const subH = sub.filter(Boolean).map(t => `<span>${t}</span>`).join(' · ');
    if (subH !== roomSub) { roomSub = subH; const el = $('#rm-sub'); if (el) el.innerHTML = subH; }
    const sg = $('#room-signs'); if (!sg) return;
    const html = Scene.roomSigns().filter(z => z.vis).map(z => `<span class="rm-sign" style="left:${Math.round(z.x)}px;top:${Math.round(z.y)}px">${MIC('lock')}${RANKS[z.need].name} 승진 후 열려요</span>`).join('')
      + Scene.roomNames().map(n => `<span class="rm-name" style="left:${Math.round(n.x)}px;top:${Math.round(n.y)}px">${n.name}</span>`).join('');
    if (sg.dataset.h !== html) { sg.dataset.h = html; sg.innerHTML = html; }
  }
  // ---------- 방 안의 할 거리 (Rooms) ----------
  let roomSub = '';
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  const WALK_TALK = { woodgob: ['오늘은 장작이 잘 패지는구먼!', '이 산 나무는 저승 나무라 단단해.', '혼불에 구운 감자 먹어 볼 텨?'], squirrel: ['도토리를 볼에 가득 물고 있다', '찍찍! 대숲 쪽을 가리킨다', '꼬리를 흔들며 도망간다'], magpie: ['깍깍! 반가운 손님이 왔네!', '깍! 정자 신선님은 수수께끼를 좋아해!', '깍깍! 오늘은 좋은 일이 생길 거야!'] };
  const PRISON_TALK = ['고맙소… 이제야 삼도천을 건널 수 있겠구려.', '사슬이 풀렸어! 차사님 은혜 잊지 않겠소.', '이 업화석을 받아 주시오… 내가 가진 전부라오.', '드디어 자유다! 차사님 복 받으실 거요.'];
  function karmaRes(r) {
    if (!r || !r.dead) return;
    Sound.play('kill'); got(`업보 원귀를 물리쳤어요!<br>업화석 +${r.stone} · 혼 +${fmt(r.souls)}${r.left ? `<br><small>오늘 남은 업보 원귀 ${r.left}마리</small>` : ''}`, { soft: true, emo: '👹', title: '퇴치!' });
  }
  function roomTap(k, t, p) {
    const fp = (txt, cls) => float(p.x, p.y - 24, txt, cls || 'big');
    if (t.kind === 'herb') { const r = Rooms.herb(t.i); if (!r) return null; Sound.play('collect'); toast(`<span><img class="px ric" src="${FIC(r.id)}" alt="">${fname(r.id)} +${r.n}</span> · <span>꽃밭에서 쓸 수 있어요</span>`, 2200); floatImg(p.x, p.y - 26, FIC(r.id), `${fname(r.id)} +${r.n}`); return '#8aff8a'; }
    if (t.kind === 'hide') { const r = Rooms.findSoul(t.i); if (!r) return null; Sound.play('collect', 1); fp('+' + fmt(r.souls)); toast(`<span>${MIC('soul')}숨은 혼을 찾았어요 (${r.found}/${BAL.HIDE_N})</span> · <span>혼 +${fmt(r.souls)}</span>`, 2400);
      if (r.jade) got(`대숲에 숨은 혼을 모두 찾았어요!<br>옥 +${r.jade}`, { ic: 'soul', title: '숨바꼭질 끝!' }); return '#a8e0ff'; }
    if (t.kind === 'prisoner') { const r = Rooms.free(t.i); if (!r) return null; Sound.play('buy'); fp(`업화석 +${r.stone}`); toast(`<span>⛓ 「${pickOne(PRISON_TALK)}」</span> · <span>업화석 +${r.stone}</span>`, 3200); return '#c8d8ff'; }
    if (t.kind === 'karma') { const d = Game.tapDmg() * Charms.wraithMul(), r = Rooms.karmaHit(d); if (!r) return null; Sound.play('hit'); float(p.x, p.y - 20, '-' + fmt(d), 'dmg'); karmaRes(r); return r.dead ? '#ff6a2a' : null; }
    if (t.kind === 'pot') { potModal(); return null; }
    if (t.kind === 'cairn') { cairnModal(); return null; }
    if (t.kind === 'mirror') { mirrorModal(); return null; }
    if (t.kind === 'walker') { const L = WALK_TALK[t.id]; if (L) toast(`<span>${{ woodgob: '나무꾼 도깨비', squirrel: '다람쥐', magpie: '까치' }[t.id]}</span> · <span>${pickOne(L)}</span>`, 2600); return null; }
    if (t.kind === 'npc') { ({ sanjigi: sanjigiModal, halmeom: springModal, monk: medModal, sinseon: riddleModal, okjol: okjolModal, hmerch: hellShop })[t.id](); return null; }
    return null;
  }
  function springModal() {
    const L = Rooms.left(), on = Rooms.springLeft() > 0;
    const box = modal(`<div class="rm-npc"><img class="px" src="${toURL(SP.npct('halmeom', 0), 4)}"><div><h2>약수터 할멈</h2><p>「이 약수 한 모금이면 혼을 거두는 손이 가벼워지지. 하루 한 번만이여.」</p></div></div>
      <p class="mute">마시면 ${BAL.SPRING_MIN}분 동안 혼 수확 +${Math.round(BAL.SPRING_PCT * 100)}%</p>${on ? `<p>${MIC('spring')}약수 효과 남은 시간 ${fmtClock(Rooms.springLeft())}</p>` : ''}
      <div class="acts">${L.spring > 0 ? `<button class="btn red" id="rm-drink">${MIC('spring')}약수 마시기</button>` : '<button class="btn dark" disabled>오늘은 이미 마셨어요</button>'}<button class="btn dark" data-act="close">닫기</button></div>`);
    const b = box.querySelector('#rm-drink'); if (b) b.onclick = () => { if (!Rooms.drink()) return; closeModal(); Sound.play('promote'); toast(`${MIC('spring')}시원하다! ${BAL.SPRING_MIN}분 동안 혼 수확 +${Math.round(BAL.SPRING_PCT * 100)}%`, 3000); };
  }
  function medModal() {
    const L = Rooms.left(), ml = Rooms.medLeft();
    const box = modal(`<div class="rm-npc"><img class="px" src="${toURL(SP.npct('monk', 0), 4)}"><div><h2>폭포 수행승</h2><p>「물소리에 귀를 맡기게. 잠시 머무르면 마음이 맑아진다네.」</p></div></div>
      <p class="mute"><span>${BAL.MED_SEC}초 동안 뒷산에 머무르면 옥 +${BAL.MED_JADE} (하루 1번)</span> · <span>마을로 나가면 처음부터</span></p>${ml >= 0 ? `<p>${MIC('med')}명상 중… ${Math.ceil(ml)}초 남음</p>` : ''}
      <div class="acts">${L.med > 0 && ml < 0 ? `<button class="btn red" id="rm-med">${MIC('med')}명상하기</button>` : `<button class="btn dark" disabled>${ml >= 0 ? '명상 중이에요' : '오늘 명상은 끝났어요'}</button>`}<button class="btn dark" data-act="close">닫기</button></div>`);
    const b = box.querySelector('#rm-med'); if (b) b.onclick = () => { if (!Rooms.medStart()) return; closeModal(); Scene.roomMed(true); Sound.play('open'); toast(`<span>${MIC('med')}명상을 시작했어요</span> · <span>${BAL.MED_SEC}초 동안 뒷산에 머물러 주세요</span>`, 3000); };
  }
  function riddleModal() {
    const r = Rooms.st(), q = Rooms.riddle();
    if (r.rid >= 0) { modal(`<div class="rm-npc"><img class="px" src="${toURL(SP.npct('sinseon', 0), 4)}"><div><h2>정자 신선</h2><p>「오늘 문제는 이미 풀었지. ${r.ridOk ? '허허, 제법이었네!' : '아쉬웠구먼.'} 내일 또 오게.」</p></div></div><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`); return; }
    const box = modal(`<div class="rm-npc"><img class="px" src="${toURL(SP.npct('sinseon', 0), 4)}"><div><h2>정자 신선의 수수께끼</h2><p>「맞히면 혼 ${BAL.RIDDLE_OK_MIN}분치, 틀려도 ${BAL.RIDDLE_MIN}분치를 주지. 하루 한 문제라네.」</p></div></div>
      <p class="rm-q">${q.q}</p><div class="rm-opts">${q.opts.map((o, i) => `<button class="btn dark" data-rq="${i}">${o}</button>`).join('')}</div>`);
    box.querySelectorAll('[data-rq]').forEach(b => b.onclick = () => { const res = Rooms.answer(+b.dataset.rq); if (!res) return; closeModal();
      if (res.ok) { Sound.play('promote'); got(`「허허, 정답일세!」<br>혼 +${fmt(res.souls)}`, { ic: 'riddle', title: '정답!' }); } else { Sound.play('no'); got(`「아깝구먼. 답은 '${res.right}'일세.」<br>혼 +${fmt(res.souls)}`, { ic: 'riddle', title: '아쉬워요' }); } });
  }
  function okjolModal() {
    const L = Rooms.left();
    modal(`<div class="rm-npc"><img class="px" src="${toURL(SP.npct('okjol', 0), 4)}"><div><h2>옥졸</h2><p>「여긴 죄 많은 혼이 끓는 팔열지옥이오. 차사님, 일손 좀 거들어 주시겠소?」</p></div></div>
      <ul class="rm-list"><li>👹 업보 원귀 물리치기 · <span>업화석 +${BAL.KARMA_STONE}</span></li><li>⛓ 사슬에 묶인 영혼 풀어 주기 · <span>업화석 +${BAL.FREE_STONE}</span></li><li>🍲 가마솥 젓기 · <span>${BAL.POT_SEC}초 동안 시계 방향으로 빙글빙글</span> · <span>한 번 저으면 ${BAL.POT_CD >= 60 ? BAL.POT_CD / 60 + '시간' : BAL.POT_CD + '분'} 쉬어요</span>${Rooms.potCd() > 0 && L.pot > 0 ? ` · <span>다음 ${fmtClock(Rooms.potCd())} 뒤</span>` : ''}</li><li>${RIC('hstone')}업화석은 지옥 상인에게 바꿀 수 있어요</li></ul>
      <div class="acts">${Raid.on() ? '<button class="btn red" id="oj-raid">⚔️ 토벌하러 가기</button>' : ''}<button class="btn dark" data-act="close">닫기</button></div>`);
    const rb = $('#oj-raid'); if (rb) rb.onclick = raidModal;
  }

  // ---------- 팔열지옥 토벌 (raid.js) ----------
  const towerImg = (id, i, sc) => toURL(TOWER_ART.art(id, i), sc);
  async function raidModal() {
    if (!Raid.on()) { toast('토벌은 지금 쉬는 중이에요', 2200); return; }
    let opened = true;
    const draw = () => {
      const f = Raid.foe(), b = Raid.boss(), w = Raid.state(), T = Raid.title(), login = Cloud.signedIn && Cloud.signedIn();
      const pct = w && w.hp ? Math.min(100, (w.total || 0) / w.hp * 100) : 0;
      const top = w && w.top && w.top.length ? `<div class="rd-top">${w.top.slice(0, 3).map((t, i) => `<span>${['🥇', '🥈', '🥉'][i]} ${esc(t.nick || '?')} <b>${fmt(t.pts)}</b></span>`).join('')}</div>` : '';
      const box = modal(`<h2>⚔️ 팔열지옥 토벌</h2>
        <div class="rd-card rd-wk"><img class="px" src="${towerImg(b.art, 0, 3)}"><div><b>이번 주 · ${b.name}</b>
          ${w ? `<div class="rd-hp"><i style="width:${100 - pct}%"></i>${[25, 50, 75].map(p => `<em class="${pct >= p ? 'ok' : ''}" style="left:${100 - p}%"></em>`).join('')}</div>
            <small>${pct >= 100 ? '처치 완료!' : `${pct.toFixed(1)}% 토벌`} · 참여 ${fmt(w.n || 0)}명 · 내 점수 <b>${fmt(w.my || 0)}</b></small>
            <small class="mute">25 · 50 · 75% ${TIC()}각 ${w.st || 10} · 처치 ${TIC()}${w.sk || 20} · 월요일 우편 (1점이라도 기여)</small>`
          : `<small>${login ? '불러오는 중…' : '로그인하면 모두 함께 대장을 쓰러뜨려요 (일일 토벌은 그대로 할 수 있어요)'}</small>`}</div></div>${top}
        <div class="rd-card"><div><b>⚔️ 오늘의 토벌 · ${b.name}에게 도전</b><small>저승탑처럼 움직이며 탄 · 장판을 피하고 대장을 공격! ${BAL.raidSec}초 · 목숨 ${BAL.raidHearts}개</small><small>체력이 깎일수록 패턴이 빨라지고 겹쳐요 · 깎은 만큼 점수 (최대 100)</small><small>${TIC()}토벌패 ${BAL.raidTokMin}~${BAL.raidTokMax} · 혼 ${BAL.raidSoulMin}~${BAL.raidSoulMax}분치</small></div></div>
        <p class="rm-stone">${TIC(3)}토벌패 <b>${fmt(Raid.tok())}</b>${T ? ` · <span class="rd-title">👑 ${T.name}</span>` : ''}${Raid.dmgMul() > 1 ? ` · <span>토벌 피해 +${Math.round((Raid.dmgMul() - 1) * 100)}%</span>` : ''}</p>
        <div class="acts">${Raid.left() > 0 ? `<button class="btn red" id="rd-go">⚔️ 토벌하기 (${Raid.left()})</button>` : Raid.adLeft() > 0 ? `<button class="btn jade" id="rd-ad">광고 보고 한 번 더 (${Raid.adLeft()})</button>` : '<button class="btn dark" disabled>오늘 토벌 끝 · 내일 0시</button>'}
          <button class="btn" id="rd-shop">${TIC()}토벌 상점</button><button class="btn dark" data-act="close">닫기</button></div>`);
      const go = box.querySelector('#rd-go'); if (go) go.onclick = () => raidFight('free');
      const ab = box.querySelector('#rd-ad'); if (ab) ab.onclick = () => { closeModal(); ad(() => raidFight('ad')); };
      box.querySelector('#rd-shop').onclick = raidShop;
      return box;
    };
    const box = draw();
    if (Cloud.signedIn && Cloud.signedIn()) { await Raid.load(); if (opened && document.body.contains(box)) draw(); }
  }
  // 토벌 전투: 저승탑 무대에서 이번 주 대장과 싸움 · 목숨 BAL.raidHearts 개 · BAL.raidSec 초 · 깎은 체력 비율 = 점수
  function raidFight(kind) {
    if (tower) return; const F = Raid.start(kind); if (!F) { toast('오늘은 더 토벌할 수 없어요', 2200); return; }
    closeModal(); if (sheetOpen()) closeSheet();
    const back = Scene.inRoom() ? 'hell' : null; if (back) exitRoom();   // 지옥도 안에서 시작했으면 끝나고 다시 지옥도로
    const b = Raid.boss();
    tower = { raid: 1, back, f: 30, el: 0, taps: [], cleared: 0, auto: 0, cd: {}, act: {}, hearts: BAL.raidHearts, limit: BAL.raidSec, type: 'boss', done: false, inv: 0 };
    document.body.classList.add('parading', 'towering'); const bar = $('#tower-bar'); bar.classList.add('on');
    bar.innerHTML = '<b class="tw-f">⚔️ 토벌</b><i class="tw-b"></i> · <b class="tw-l"></b><span class="tw-hp"><i></i></span><span class="tw-x"></span><button id="tw-quit">포기</button>';
    bar.querySelector('#tw-quit').onclick = () => raidEnd('quit');
    Scene.enterArena(); Sound.setBgm('hell');
    Scene.twStage({ f: 30, zone: 2, type: 'boss', raid: 1, imps: true, weakOn: true, foes: [{ kind: 'art', id: b.art, pat: 'raid', z: 1, name: b.name, aura: '#ff3a1a', hp: F.hp, main: 1, boss: 1 }] });
    Scene.twMods({ all: 1, boss: 1, freeze: 1, chain: 1 });
    const bn = document.createElement('div'); bn.className = 'pa-banner tw-banner boss'; bn.innerHTML = `<b>${b.name}</b><small>${BAL.raidSec}초 · 목숨 ${BAL.raidHearts}개 · 깎은 만큼 점수!</small>`; $('#stage').appendChild(bn); setTimeout(() => bn.remove(), 1900);
    Sound.play('promote');
  }
  function raidTick(dt) {
    const t = tower; if (!t || t.done || t.ending) return;
    t.el += dt; t.inv = Math.max(0, t.inv - dt);
    t.auto += dt; if (t.auto >= 0.5) { t.auto = 0; Scene.twAuto(Game.wraithDps() * 0.5 * Raid.dmgMul()); }
    const bar = $('#tower-bar'), left = Math.max(0, t.limit - t.el), inf = Scene.twInfo();
    const l = bar.querySelector('.tw-l'); l.textContent = left.toFixed(1) + '초'; l.classList.toggle('warn', left < 8);
    const hpI = bar.querySelector('.tw-hp i'); hpI.style.width = Math.max(0, Math.min(1, left / t.limit)) * 100 + '%'; hpI.parentNode.classList.toggle('low', left < 8);
    const sc = inf && inf.max ? Math.floor((1 - inf.hp / inf.max) * 100) : 0;
    bar.querySelector('.tw-x').textContent = '❤️'.repeat(Math.max(0, t.hearts)) + '🖤'.repeat(Math.max(0, BAL.raidHearts - t.hearts)) + ` ${sc}점`;
    if (left <= 0) raidEnd('time');
  }
  function raidHurt() {
    const t = tower; if (!t || t.done || t.ending || t.inv > 0) return; t.inv = 1; t.hearts--; Sound.play('no');
    float(innerWidth / 2, innerHeight * 0.55, '💔', 'big'); if (t.hearts <= 0) { t.ending = 1; setTimeout(() => raidEnd('dead'), 0); }   // 화면 갱신 도중에 무대를 지우지 않게 한 박자 뒤에
  }
  function raidEnd(why) {
    const t = tower; if (!t || !t.raid || t.done) return; t.done = true;
    const inf = Scene.twInfo(); if (inf && inf.max) Raid.hit((inf.max - inf.hp) / inf.max * Raid.fightHp());
    tower = null;
    Scene.exitArena(); Sound.setBgm('village'); document.body.classList.remove('parading', 'towering'); $('#tower-bar').classList.remove('on'); $('#tower-bar').innerHTML = ''; if (t.back) enterRoom(t.back);
    const r = Raid.finish(); if (!r) return;
    Raid.send(r.score); Sound.play(r.kill ? 'promote' : 'kill');
    const head = r.kill ? '대장을 쓰러뜨렸어요!' : why === 'dead' ? '목숨을 모두 잃었어요' : why === 'quit' ? '토벌을 그만뒀어요' : '시간이 다 됐어요';
    setTimeout(() => got(`${head}<br>토벌 점수 <b>${r.score}</b>점${Cloud.signedIn && Cloud.signedIn() ? ' (이번 주 대장에게!)' : ''}<br>${TIC()}토벌패 +${r.tok} · 혼 +${fmt(r.souls)}`, { src: Raid.icon(5), title: r.kill ? '토벌 성공!' : '토벌 끝', then: raidModal }), r.kill ? 600 : 300);
  }
  function raidShop() {
    const r = Raid.st(), T = Raid.TITLES(), P = PETS.find(p => p.id === 'hwagyeon'), tok = Raid.tok();
    const btn = (attr, cost, ok, label) => label ? `<button class="btn dark" disabled>${label}</button>` : `<button class="btn ${ok && tok >= cost ? 'red' : 'dark'}" ${attr} ${ok && tok >= cost ? '' : 'disabled'}>${TIC()}${fmt(cost)}</button>`;
    const tRow = t => `<div class="rm-it"><i>👑</i><span><b>${t.name}</b><small>혼 수확 +${Math.round(t.val * 100)}%${t.dmg ? ` · 토벌 피해 +${Math.round(t.dmg * 100)}%` : ''}${t.hs ? ` · 업화석 +${Math.round(t.hs * 100)}%` : ''}</small>${r.title < t.lv - 1 ? `<small>앞 단계 칭호를 먼저 얻어요</small>` : ''}</span>${btn(`data-rt="${t.lv}"`, t.cost, r.title === t.lv - 1, r.title >= t.lv ? '보유' : '')}</div>`;
    const W = Raid.WEEKLY(), wic = id => id === 'boost' ? '<i>🧧</i>' : `<img class="px" src="${id === 'tk' ? ticketIc(2) : IC(id === 'hstone' ? 'hstone' : 'soul', 2)}">`;
    const box = modal(`<h2>${TIC(3)}토벌 상점</h2><p class="rm-stone">${TIC(3)}토벌패 <b>${fmt(tok)}</b></p>
      <h3 class="rd-h">👑 토벌 칭호 <small>가장 높은 칭호 하나만 적용</small></h3><div class="rm-shop">${T.map(tRow).join('')}</div>
      <h3 class="rd-h">🐾 전용 영물</h3><div class="rm-shop"><div class="rm-it"><img class="px" src="${toURL(SP.pet(P, 0), 2)}"><span><b>${P.name} <em style="color:${PET_GRADES.SSS.col};font-style:normal">SSS</em></b><small>데리고 있으면 토벌 피해 +${Math.round(BAL.raidPetDmg * 100)}%</small><small class="mute">${P.desc}</small></span>${btn('id="rd-pet"', BAL.raidPet, true, Raid.petOwned() ? '보유' : '')}</div></div>
      <h3 class="rd-h">🔁 매주 교환 <small>월요일 0시에 다시</small></h3><div class="rm-shop">${W.map(it => `<div class="rm-it">${wic(it.id)}<span>${it.name}<small>이번 주 ${Raid.bought(it.id)}/${it.max}</small></span>${btn(`data-rw="${it.id}"`, it.cost, Raid.bought(it.id) < it.max, Raid.bought(it.id) >= it.max ? '이번 주 끝' : '')}</div>`).join('')}</div>
      <div class="acts"><button class="btn dark" id="rd-back">◀ 토벌</button><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelector('#rd-back').onclick = raidModal;
    box.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { const t = T[+b.dataset.rt - 1];
      confirmBox(`<h2>👑 ${t.name}</h2><p>토벌패 <b>${fmt(t.cost)}개</b>로 칭호를 얻을까요?</p><p class="mute">혼 수확 +${Math.round(t.val * 100)}% (영구)</p>`, () => { if (Raid.buyTitle(t.lv)) { Sound.play('promote'); got(`칭호 「${t.name}」을(를) 얻었어요!<br>혼 수확 +${Math.round(t.val * 100)}%`, { emo: '👑', title: '칭호 획득', then: raidShop }); } else raidShop(); }); });
    const pb = box.querySelector('#rd-pet'); if (pb) pb.onclick = () => confirmBox(`<h2>🐾 ${P.name}</h2><p>토벌패 <b>${fmt(BAL.raidPet)}개</b>로 SSS 영물 ${P.name}을(를) 데려올까요?</p>`, () => { if (Raid.buyPet()) { Sound.play('promote'); got(`SSS 영물 「${P.name}」이(가) 함께해요!<br><small>영물 창에서 데리고 다닐 수 있어요</small>`, { src: toURL(SP.pet(P, 0), 5), title: '영물 획득', then: raidShop }); } else raidShop(); });
    box.querySelectorAll('[data-rw]').forEach(b => b.onclick = () => { const g = Raid.buy(b.dataset.rw); if (!g) return; Sound.play('buy');
      toast(g.tickets ? `${RIC('tk')}소환권 +1` : g.boost ? '2배 부적 30분이 켜졌어요' : g.hstone ? `${RIC('hstone')}업화석 +${g.hstone}` : `${RIC('soul')}혼 +${fmt(g.souls)}`, 2200); raidShop(); });
  }
  function hellShop() {
    const draw = () => { const items = Rooms.SHOP(), st = Rooms.stone(), L = Rooms.left();
      const box = modal(`<div class="rm-npc"><img class="px" src="${toURL(SP.npct('hmerch', 0), 4)}"><div><h2>지옥 상인</h2><p>「업화석만 있으면 뭐든 바꿔 드리지. 크흐흐.」</p></div></div><p class="rm-stone">${RIC('hstone')}업화석 <b>${st}</b></p>
        <div class="rm-shop">${items.map(it => { const why = it.decor && Decor.owned(it.id) > 0 ? '보유 중' : it.day && Rooms.exUsed(it.id) >= it.day ? '오늘 교환함' : '';
          return `<div class="rm-it"><img class="px" src="${it.decor ? decoThumb(it.id, 2) : it.id === 'tk' ? ticketIc(2) : IC(it.id, 2)}"><span>${it.name}${it.id === 'soul' ? `<small class="rm-amt"><img class="px" src="${IC('soul', 2)}">지금 받으면 +${fmt(Rooms.soulEx())}</small>` : ''}${it.day ? `<small>하루 ${it.day}번</small>` : it.decor ? '<small>집무실 소품</small>' : ''}</span><button class="btn ${why || st < it.cost ? 'dark' : 'red'}" data-ex="${it.id}" ${why || st < it.cost ? 'disabled' : ''}>${why || `<span>업화석 ${it.cost}개</span>`}</button></div>`; }).join('')}</div>
        <p class="mute rm-note">매일 한국 시간 0시에 다시 바꿀 수 있어요</p><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
      box.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { const it = Rooms.SHOP().find(x => x.id === b.dataset.ex); if (!it) return;
        confirmBox(`<h2>지옥 상인</h2><p><b>${it.name}</b>을(를) 업화석 <b>${it.cost}개</b>로 바꿀까요?</p><p class="mute">${RIC('hstone')}업화석 ${Rooms.stone()}개 → ${Rooms.stone() - it.cost}개</p>`, () => { if (Rooms.exchange(it.id)) { Sound.play('buy'); got(it.name, { title: '교환 완료!', src: it.decor ? decoThumb(it.id, 4) : it.id === 'tk' ? ticketIc(4) : IC(it.id, 4), then: hellShop }); return; } hellShop(); }, '바꾸기'); }); };
    draw();
  }
  // 작은 도트 캔버스 (CSS 로 키워서 보여 줌)
  function pixCanvas(box, sel, w, h) { const c = box.querySelector(sel); c.width = w; c.height = h; const x2 = c.getContext('2d'); x2.imageSmoothingEnabled = false; return { c, x2, r: (x, y, ww, hh, col) => { x2.fillStyle = col; x2.fillRect(Math.round(x), Math.round(y), ww, hh); } }; }
  // 가마솥 젓기: 화면을 빙글빙글 돌려 국자로 저음 · 한 바퀴마다 혼이 솟음
  function potModal() {
    const L = Rooms.left();
    if (L.pot <= 0) { toast('🍲 오늘은 가마솥을 다 저었어요', 2200); return; }
    if (Rooms.potCd() > 0) { Sound.play('no'); toast(`<span>🍲 가마솥이 아직 뜨거워요</span> · <span>${fmtClock(Rooms.potCd())} 뒤에 다시 저을 수 있어요</span>`, 2600); return; }
    const box = modal(`<h2>🍲 가마솥 젓기</h2><p class="mute" id="pot-left">오늘 남은 횟수 ${L.pot}/${BAL.POT_N}</p>
      <div class="pot-game"><div class="pot-bar"><i id="pot-t"></i></div><div class="pot-wrap"><canvas id="pot-cv"></canvas><div class="pot-spin" id="pot-spin" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M8 50A42 42 0 1 1 26 84.4"/><path class="hd" d="M14 74L35 77 20 94z"/></svg></div><div class="pot-hint" id="pot-hint">↻ 시계 방향으로 빙글빙글 저어요!</div></div>
      <div class="pot-cnt"><b id="pot-n">나온 혼 0개</b><small id="pot-v">혼 +0</small></div><button class="btn red" id="pot-go">시작 (${BAL.POT_SEC}초)</button></div><div class="acts"><button class="btn dark" data-act="close" id="pot-x">닫기</button></div>`);
    const P = pixCanvas(box, '#pot-cv', PotArt.W, PotArt.H), cv = P.c, go = box.querySelector('#pot-go'), tEl = box.querySelector('#pot-t'), nEl = box.querySelector('#pot-n'), vEl = box.querySelector('#pot-v');
    let run = false, done = false, t0 = 0, sum = 0, last = null, ang = -Math.PI / 2, turns = 0, raf = 0, prevT = 0, prevSum = 0, spd = 0;
    const cap = Rooms.potCap(), art = PotArt.create(), spin = box.querySelector('#pot-spin');
    function frame(now) {
      if (!document.body.contains(cv)) return; const dt = prevT ? Math.min(0.1, (now - prevT) / 1000) : 0.016; prevT = now;
      spd += ((dt > 0 ? Math.abs(sum - prevSum) / (2 * Math.PI) / dt : 0) - spd) * Math.min(1, dt * 4); prevSum = sum;   // 젓는 빠르기 (바퀴/초) → 불 세기
      art.draw(P.x2, now / 1000, dt, ang, spd);
      if (run) { const left = BAL.POT_SEC - (now - t0) / 1000; tEl.style.width = Math.max(0, left / BAL.POT_SEC * 100) + '%'; if (left <= 0) finish(); }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    const angOf = e => { const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left - rc.width / 2, y = e.clientY - rc.top - rc.height * 0.37; return Math.hypot(x, y) < rc.width * 0.08 ? null : Math.atan2(y, x); };
    function move(e) {
      if (!run) return; e.preventDefault(); const a = angOf(e); if (a == null) return; ang = a;
      if (last != null) { let d = a - last; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; if (Math.abs(d) < Math.PI / 2) sum += d; }   // 한 번에 크게 튄 것은 무시
      last = a;
      const ok = Math.min(cap, Math.floor(Math.abs(sum) / (2 * Math.PI)), Math.floor((performance.now() - t0) / 1000 * BAL.POT_TPS) + 1);   // 초당 POT_TPS 바퀴까지만
      if (ok > turns) { turns = ok; art.soul(); Sound.play('collect'); nEl.textContent = `나온 혼 ${turns}개`; vEl.textContent = `혼 +${fmt(Rooms.potValue(turns))}`; }
    }
    cv.addEventListener('pointerdown', e => { if (!run) return; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); last = angOf(e); });
    cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', () => { last = null; });
    function finish() {
      if (done) return; done = true; run = false; const v = Rooms.potEnd(turns); box.querySelector('#pot-x').style.visibility = ''; const mx = box.parentNode.querySelector('.m-x'); if (mx) mx.style.display = '';
      Sound.play('promote'); closeModal(); cancelAnimationFrame(raf);
      got(`<span>${turns}바퀴 저었어요</span><br><span>나온 혼 ${turns}개</span> · <span>혼 +${fmt(v)}</span>`, { emo: '🍲', title: '가마솥 젓기 끝!' });
    }
    go.onclick = () => { if (run || done) return; if (!Rooms.potStart()) return; run = true; t0 = performance.now(); go.style.display = 'none'; box.querySelector('#pot-hint').classList.add('on'); setTimeout(() => box.querySelector('#pot-spin').classList.add('dim'), 3000);
      box.querySelector('#pot-left').textContent = `오늘 남은 횟수 ${Rooms.left().pot}/${BAL.POT_N}`; box.querySelector('#pot-x').style.visibility = 'hidden'; const mx = box.parentNode.querySelector('.m-x'); if (mx) mx.style.display = 'none'; };
  }
  // 소원 돌탑: 좌우로 흔들리는 돌을 눌러 떨어뜨려 쌓기
  function cairnModal() {
    const L = Rooms.left();
    if (L.cairn <= 0) { toast(`${MIC('cairn')}오늘은 소원 돌탑을 쌓았어요. 내일 또 와요`, 2400); return; }
    const box = modal(`<h2>${MIC('cairn')}소원 돌탑</h2><p class="mute">흔들리는 돌을 눌러 떨어뜨려 쌓아요 · <span>${BAL.CAIRN_JADE_AT}층 이상이면 옥 +${BAL.CAIRN_JADE}</span></p>
      <div class="pot-game"><div class="pot-wrap"><canvas id="cr-cv" class="cr-cv"></canvas></div><div class="pot-cnt"><b id="cr-n">0층</b></div><button class="btn red" id="cr-go">시작 (하루 ${BAL.CAIRN_N}번)</button></div><div class="acts"><button class="btn dark" data-act="close" id="cr-x">닫기</button></div>`);
    const P = pixCanvas(box, '#cr-cv', 64, 80), cv = P.c, go = box.querySelector('#cr-go'), nEl = box.querySelector('#cr-n');
    const STONE = ['#8a8478', '#a8a294', '#7a7468', '#9a9488'];
    let run = false, done = false, t0 = 0, stack = [{ x: 32, w: 22 }], fall = null, raf = 0, base = 0, prevT = 0, land = 0, dust = [];
    const cur = () => { const n = stack.length, w = Math.max(8, 18 - n), sp = 1.6 + n * 0.22; return { w, x: 32 + Math.sin((performance.now() - t0) / 1000 * sp * 2) * (24 - w / 2) }; };
    const G = 320;   // 중력 (픽셀/초²) — 처음엔 천천히, 점점 빨라지며 떨어짐
    function stoneAt(x, y, w, col, sq) { const r = P.r, h = 4 - sq, ww = w + sq * 2; r(x - ww / 2 + 1, y + sq, ww - 2, 1, '#c8c2b4'); r(x - ww / 2, y + sq + 1, ww, h - 2, col); r(x - ww / 2 + 1, y + sq + h - 1, ww - 2, 1, '#5a564e'); }   // 모서리를 깎은 납작 돌 · sq = 내려앉으며 눌림
    function frame(now) {
      if (!document.body.contains(cv)) return; const r = P.r, dt = prevT ? Math.min(0.05, (now - prevT) / 1000) : 0.016; prevT = now; P.x2.clearRect(0, 0, 64, 80);
      for (let y = 0; y < 80; y++) r(0, y, 64, 1, `rgb(${30 + y / 3 | 0},${44 + y / 2 | 0},${70 + y / 4 | 0})`);
      const top = 76 - stack.length * 5; base += ((top < 30 ? 30 - top : 0) - base) * Math.min(1, dt * 6);   // 높아지면 화면이 부드럽게 따라 올라감
      r(0, 76 + base, 64, 4, '#3c6a46');
      land = Math.max(0, land - dt);
      stack.forEach((s, i) => { const y = 72 - i * 5 + base, last = i === stack.length - 1 && i > 0; stoneAt(s.x, y, s.w, STONE[i % 4], last && land > 0.06 ? 1 : 0); });
      if (run && !fall) { const c = cur(), y = 8; r(c.x - 0.5, 0, 1, y, '#5a564e'); stoneAt(c.x, y, c.w, '#b8b2a4', 0); }
      if (fall) {
        fall.vy += G * dt; fall.y += fall.vy * dt; fall.x += fall.vx * dt;
        if (!fall.miss) {
          const ty = 72 - stack.length * 5;   // 내려앉을 자리 (돌탑 위)
          if (fall.y >= ty) { const topS = stack[stack.length - 1], off = fall.x - topS.x;
            if (Math.abs(off) > (topS.w + fall.w) / 2 * 0.7) { const edge = Math.abs(off) <= (topS.w + fall.w) / 2; run = false; fall.miss = 1; fall.vx = (off > 0 ? 1 : -1) * (edge ? 26 : 6); if (edge) fall.vy *= -0.25; fall.spin = (off > 0 ? 1 : -1) * (edge ? 7 : 2); Sound.play('no'); }   // 가장자리에 걸려 튕기며 굴러떨어짐
            else { stack.push({ x: fall.x, w: fall.w }); land = 0.12; Sound.play('tap'); for (let k = 0; k < 6; k++) dust.push({ x: fall.x + (k < 3 ? -1 : 1) * (fall.w / 2), y: ty + 4, vx: (k < 3 ? -1 : 1) * (8 + k * 3), vy: -10 - (k % 3) * 6, t: 0.4 });
              fall = null; const n = stack.length - 1; nEl.textContent = `${n}층`; if (n >= BAL.CAIRN_TOP) { run = false; setTimeout(finish, 400); } }
          }
        }
        if (fall) { const y = fall.y + base;
          if (fall.miss) { fall.rot = (fall.rot || 0) + fall.spin * dt; const x2 = P.x2; x2.save(); x2.translate(fall.x, y + 2); x2.rotate(fall.rot); x2.fillStyle = '#8a8478'; x2.fillRect(-fall.w / 2, -2, fall.w, 4); x2.fillStyle = '#c8c2b4'; x2.fillRect(-fall.w / 2, -2, fall.w, 1); x2.restore(); }
          else stoneAt(fall.x, y, fall.w, '#b8b2a4', 0);
          if (fall.y + base > 92) { fall = null; if (!run) setTimeout(finish, 250); } }
      }
      dust = dust.filter(d => (d.t -= dt) > 0); dust.forEach(d => { d.vy += 60 * dt; d.x += d.vx * dt; d.y += d.vy * dt; r(d.x, d.y + base, 1, 1, `rgba(220,214,200,${Math.min(1, d.t * 3)})`); });   // 내려앉을 때 흙먼지
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    function drop() {
      if (!run || fall) return; const c = cur();
      fall = { x: c.x, y: 8 - base, vy: 0, vx: 0, w: c.w }; Sound.play('open');   // 줄을 놓으면 중력으로 떨어짐 · 맞았는지는 내려앉을 때 판정
    }
    cv.addEventListener('pointerdown', e => { e.preventDefault(); drop(); });
    function finish() { if (done) return; done = true; cancelAnimationFrame(raf); const res = Rooms.cairnEnd(stack.length - 1); closeModal(); Sound.play('promote');
      got(`<span>돌을 ${res.n}층 쌓았어요</span><br><span>혼 +${fmt(res.souls)}</span>${res.jade ? ` · <span>옥 +${res.jade}</span>` : ''}`, { ic: 'cairn', title: res.n >= BAL.CAIRN_JADE_AT ? '소원이 이루어질 거예요!' : '돌탑 완성' }); }
    go.onclick = () => { if (run || done) return; if (!Rooms.cairnStart()) return; run = true; t0 = performance.now(); go.textContent = '돌 떨어뜨리기!'; go.onclick = drop; box.querySelector('#cr-x').style.visibility = 'hidden'; const mx = box.parentNode.querySelector('.m-x'); if (mx) mx.style.display = 'none'; };
  }
  // 업경대: 하루 한 번 비춰 보기 → 혼 · 업화석 · 버프 · 꽝
  function mirrorModal() {
    const L = Rooms.left();
    if (L.mirror <= 0) { toast('🪞 업경대는 오늘 이미 비춰 봤어요', 2200); return; }
    const box = modal(`<h2>🪞 업경대</h2><p class="mute">살아온 업을 비추는 거울이에요. 하루 ${BAL.MIRROR_N}번 비춰 볼 수 있어요.</p>
      <div class="pot-game"><div class="pot-wrap mir"><canvas id="mr-cv" class="cr-cv"></canvas></div><b id="mr-res" class="mr-res"></b><button class="btn red" id="mr-go">🪞 비춰 보기</button></div><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    const P = pixCanvas(box, '#mr-cv', 48, 60), go = box.querySelector('#mr-go'); let flash = 0, raf = 0, res = null;
    function frame(now) { if (!document.body.contains(P.c)) return; const r = P.r, t = now / 1000; P.x2.clearRect(0, 0, 48, 60);
      r(8, 2, 32, 44, '#3a2a18'); r(10, 4, 28, 40, '#5a4028'); r(12, 6, 24, 36, flash > 0 ? '#ffffff' : '#7ab8c8'); r(14, 8, 6, 14, '#c8f0ff'); r(13 + Math.round(Math.sin(t) * 2), 26, 3, 8, '#a8e0f0');
      if (res) { const col = { soul: '#a8e0ff', stone: '#ff7a2a', buff: '#d8ff7a', none: '#8a8a94' }[res.kind]; P.x2.globalAlpha = 0.5 + Math.sin(t * 4) * 0.2; r(16, 14, 16, 22, col); P.x2.globalAlpha = 1; }
      r(22, 46, 4, 8, '#3a2a18'); r(14, 54, 20, 4, '#3a2a18'); r(16, 0, 16, 3, '#c8a040'); flash = Math.max(0, flash - 0.03); raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    go.onclick = () => { const r = Rooms.mirror(); if (!r) return; go.disabled = true; flash = 1; Sound.play('open');
      setTimeout(() => { res = r; Sound.play(r.kind === 'none' ? 'no' : 'promote'); go.style.display = 'none';
        box.querySelector('#mr-res').innerHTML = r.kind === 'soul' ? `<span>거울 속에 지난 선행이 비쳤어요</span><br><span>혼 +${fmt(r.souls)}</span>` : r.kind === 'stone' ? `<span>거울 속 업보가 굳어 업화석이 되었어요</span><br><span>업화석 +${r.stone}</span>` : r.kind === 'buff' ? `<span>거울이 길을 비춰 줘요</span><br><span>${r.min}분 동안 혼령이 더 자주 나타나요</span>` : '<span>거울이 뿌옇게 흐려졌어요… 내일 다시 비춰 봐요</span>'; }, 900); };
  }
  function sanjigiModal() {
    const rk = Game.roomRank(), lock = n => rk < n ? `<em>${MIC('lock')}${RANKS[n].name} 승진 후 열려요</em>` : '';
    modal(`<div class="rm-npc"><img class="px" src="${toURL(SP.npct('sanjigi', 0), 4)}"><div><h2>산지기</h2><p>「저승 뒷산에 잘 왔소. 머리 위에 화살표가 통통 뛰는 것은 오늘 해 볼 수 있는 것이오. 다 하면 화살표가 사라지지.」</p></div></div>
      <ul class="rm-list sj-list">
        <li><b>${MIC('spring')}약수터 할멈</b> 왼쪽 약수터의 할멈을 누르면 약수를 마셔요 · ${BAL.SPRING_MIN}분 동안 혼 수확 +${Math.round(BAL.SPRING_PCT * 100)}%</li>
        <li><b>${MIC('herb')}약초 캐기</b> 산길의 <u>초록 화살표</u> 풀을 누르면 망각초(가끔 연꽃)를 얻어요 · 꽃밭에서 탕 · 차를 끓일 때 써요</li>
        <li><b>${MIC('cairn')}소원 돌탑</b> 왼쪽 <u>노란 화살표</u> 돌탑을 누르고, 흔들리는 돌을 눌러 쌓아요 · ${BAL.CAIRN_JADE_AT}층 이상이면 옥 +${BAL.CAIRN_JADE}</li>
        <li><b>${MIC('soul')}숨은 혼 찾기</b> 중간 대숲 양쪽의 <u>파란 화살표</u> 혼을 누르면 혼을 얻어요 · 모두 찾으면 옥 +${BAL.HIDE_JADE}${lock(4)}</li>
        <li><b>${MIC('med')}폭포 명상</b> 폭포 옆 수행승을 누르고 ${BAL.MED_SEC}초 동안 뒷산에 머물면 옥 +${BAL.MED_JADE}${lock(4)}</li>
        <li><b>${MIC('riddle')}정자 신선</b> 맨 위 정자의 신선이 하루 한 문제 수수께끼를 내요 · 맞히면 혼 ${BAL.RIDDLE_OK_MIN}분치${lock(7)}</li>
      </ul><p class="mute rm-note">매일 한국 시간 0시에 다시 채워져요</p>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
  }
  // ---------- 내 정보 (왼쪽 위 초상화를 누르면) ----------
  // 내 정보 → 꾸미기 (기간 없이 언제든 쓰기 · 벗기): 겨울 목도리 · 사슴뿔 머리띠
  const ITEMS = [['rscarf', '저승사자 목도리', 's', 'w26'], ['antler', '사슴뿔 머리띠', 'a', 'w26'], ['bokbag', '복주머니', 'b', 'n27'], ['bujeok', '부적 날리기', '', 'n27']];
  const evOf = ev => (ev === 'n27' ? NewYear : Winter);
  function itemsSection() {
    // 이벤트가 시작된 뒤부터 보임 (겨울 12/3 · 새해 1/1) · 끝난 뒤에도 계속 보이고, 받은 꾸미기는 언제든 쓰기 · 벗기
    const list = ITEMS.filter(([id, , , ev]) => evOf(ev).owns(id) || evOf(ev).started() || (ev === 'w26' && NewYear.started()));   // 새해가 열렸으면 지난 겨울 꾸미기 칸도 (미리 켜기 시험 포함)
    if (!list.length) return '';
    return `<div class="st-sec">🎒 착용 아이템</div><div class="it-grid">${list.map(([id, nm, ch, ev]) => { const X = evOf(ev), own = X.owns(id), on = X.wearing(id), g = X.attGoals.find(x => x.id === id);
      return `<div class="it-card ${own ? '' : 'lock'}"><img class="px" src="${evItemIc(X, id, 2)}"><b>${nm}</b>${own ? `<button class="btn ${on ? 'red' : 'dark'}" data-itw="${ev}:${id}">${on ? (ch ? '쓰는 중' : '켜짐') : (ch ? '벗음' : '꺼짐')}</button>` : `<small>${X.active() ? `${X.T.att} ${g ? g.n : 28}일 보상` : `${ev === 'n27' ? '2027 새해' : '2026 겨울'} 출석 한정`}</small>`}</div>`; }).join('')}</div>`;
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-itw]'); if (!b) return; const [ev, id] = b.dataset.itw.split(':'), X = evOf(ev), on = X.toggleWear(id), ch = X.ITEMS[id].ch; Sound.play('open'); b.textContent = on ? (ch ? '쓰는 중' : '켜짐') : (ch ? '벗음' : '꺼짐'); b.className = 'btn ' + (on ? 'red' : 'dark'); });
  function statsModal() {
    const s = S(), R = RANKS[s.rank], N = Game.nextRank(), pct = x => `${x >= 1 ? '+' : ''}${Math.round((x - 1) * 100)}%`, f1 = x => (Math.round(x * 100) / 100).toString();
    const pet = s.petEq && s.pets && s.pets[s.petEq] ? Pets.P(s.petEq) : null, pst = pet ? Pets.stats(pet.id) : [0, 0, 0];
    const buffs = [Game.boosting() ? `2배 부적 ×2` : '', Game.sealLeft() > 0 ? `염라의 인장 ×2 (${fmtDays(Game.sealLeft())})` : '', Life.fortuneMul() > 1 ? `운세 ${s.fortune.last} ×${Life.fortuneMul()}` : '', Winter.giftOn() ? `산타의 선물 +10% (${fmtClock(Winter.giftLeft())})` : '', NewYear.giftOn() ? `떡국 한 그릇 +10% (${fmtClock(NewYear.giftLeft())})` : '', ...['value', 'spawn', 'fight'].filter(k => Life.buffLeft(k) > 0).map(k => `${BUFF_NAME[k]} ${fmtClock(Life.buffLeft(k))}`), Rooms.springLeft() > 0 ? `약수 +${Math.round(BAL.SPRING_PCT * 100)}% ${fmtClock(Rooms.springLeft())}` : ''].filter(Boolean);
    const row = (k, v, sub) => `<div class="st-row"><span>${k}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
    const box = modal(`<div class="st-head"><canvas id="st-por" class="pf-mini" width="120" height="84"></canvas><div><b class="${rbCls(s.reborn)}">${esc(s.name || '')}</b>${s.reborn ? `<small class="rk-t ${rbCls(s.reborn)}">${rbTitle(s.reborn)}</small>` : ''}${Ret.titleNow() ? `<small class="rk-t ret-tt">${Ret.titleNow()}</small>` : ''}${champTags({ me: true }, true)}<span class="badge">${R.name}</span><small>Lv.${Game.level()} · ${regionName(R.region)}</small>${N ? `<div class="prog"><i style="width:${Math.min(100, Game.level() / N.lv * 100)}%"></i></div><small>다음 계급 <b style="color:var(--gold)">${N.name}</b>까지 Lv.${N.lv}</small>` : '<small style="color:var(--gold)">최고 계급!</small>'}</div></div>
      ${itemsSection()}
      <div class="st-sec">⚡ 수확</div>
      ${row('혼 1개 가치', fmt(Game.value() * Game.avgTier()), `평균 등급 ×${f1(Game.avgTier())}`)}
      ${Ret.titlePct() > 0 ? row('칭호 효과', `+${Math.round(Ret.titlePct() * 100)}%`, `세계 칭호 ${Ret.titleN()}개 · 혼 수입`) : ''}
      ${row('수확 시간', f1(Game.reap()) + '초', '거두는 데 걸리는 시간')}
      ${row('혼령 나타나는 간격', f1(Game.spawn()) + '초')}
      ${row('함께 거두기', `Lv.${Game.lv('hand')}`, '주변 혼령을 한 번에')}
      <div class="st-sec">🏃 이동 · 졸개</div>
      ${row('이동 속도', Game.walk().toFixed(1))}
      ${row('졸개 수', Game.minions() + '명', `졸개 이동 ${f1(Game.mWalk())} · 수확 ${f1(Game.mReap())}초`)}
      ${row('자리 비움 보상 한도', fmtTime(Math.round(Game.offHours() * 3600)), `효율 ${Math.round(Game.OFFLINE_RATE * 100)}%`)}
      <div class="st-sec">⚔️ 원귀 퇴치</div>
      ${row('터치 화력', fmt(Game.tapDmg()))}
      ${row('자동 화력', fmt(Game.wraithDps()) + ' /초')}
      <div class="st-sec">✨ 배수 내역</div>
      ${row('계급 배수', '×' + fmt(R.mult))}
      ${s.reborn ? row('윤회 배수', '×' + f1(Game.rebornMult())) : ''}
      ${row('소환 중인 영물', pet ? `${pet.name} ★${s.pets[pet.id]}` : '없음', pet ? `수확량 +${Math.round(pst[0] * 100)}% · 이동 +${Math.round(pst[1] * 100)}% · 수확속도 +${Math.round(pst[2] * 100)}%` : '')}
      ${row('영물 도감', `${Object.keys(s.pets || {}).length}종`, `수확량 +${+(Object.keys(s.pets || {}).length * 0.5).toFixed(1)}%`)}
      ${row('혼령 도감', pct(1 + Life.dexBonus()))}
      ${Fish.dexMul() > 1 ? row('물고기 도감 완성', pct(Fish.dexMul())) : ''}
      ${row('집무실 품격', `${Decor.score()} (${Decor.title(Decor.score())})`, `수확량 ${pct(Decor.mul())}`)}
      ${row('지금 받는 버프', buffs.length ? buffs.join('<br>') : '없음')}
      <div class="st-sec">📊 기록</div>
      ${row('플레이 시간', fmtPlay(s.playSec || 0), '게임을 실제로 켜 둔 시간')}
      ${row('퇴치한 원귀', fmt(s.stats ? s.stats.wraith : 0))}
      ${row('터치로 거둔 혼령', fmt(s.stats ? s.stats.tap : 0))}
      ${row('명판결', fmt(s.judge ? s.judge.total || 0 : 0) + '건')}
      ${Board.place() ? row('순위', Board.place() + '위') : ''}
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    previews.push({ c: box.querySelector('#st-por'), prof: { kind: s.kind || 'm', rank: s.rank, pet, star: pet ? s.pets[pet.id] : 1, me: 1 } });
  }

  // ---------- 구매 복원: 설명 → 확인 → 결과 ----------
  function restoreModal() {
    const s = S(), seal = Game.sealLeft(), boost = Game.boosting() ? Math.max(0, (s.boostUntil - Date.now()) / 1000) : 0, b = s.bought || {};
    const row = (k, v) => `<div class="st-row"><span>${k}</span><b>${v}</b></div>`;
    const box = modal(`<h2>🔄 구매 복원</h2><p>휴대폰을 바꾸거나 앱을 다시 설치했을 때, 지금 스토어 계정으로 산 한 번만 사는 상품을 다시 받아요.</p>
      <div class="st-sec">복원되는 상품</div>
      ${row('🚫 광고 제거', s.noAds ? '✔ 적용 중' : '복원 대상')}
      ${row('🎁 신입 차사 패키지', b.starter ? '✔ 구매 기록 있음' : '복원 대상')}
      <p class="mute" style="font-size:11px">신입 차사 패키지는 다시 지급되지 않고, 이미 산 상품으로 표시돼요.</p>
      <div class="st-sec">복원되지 않는 상품</div>
      <p class="mute" style="font-size:11px">옥 · 승진 응원 패키지 · 염라의 인장 · 특제 의자는 사는 순간 바로 지급되는 상품이라 복원 대상이 아니에요. 로그인해 두면 게임 기록과 함께 보관돼요.</p>
      <div class="st-sec">지금 남은 기간</div>
      ${row('👑 염라의 인장 (혼 수확 2배)', seal ? fmtDays(seal) : '없음')}
      ${row('🧧 2배 부적', boost ? fmtClock(boost) : '없음')}
      <p>구매 복원을 할까요?</p>
      <div class="acts"><button class="btn red" id="rs-go">복원하기</button><button class="btn dark" data-act="close">취소</button></div>`);
    box.querySelector('#rs-go').onclick = async () => {
      const before = { ads: !!s.noAds, st: !!b.starter }; closeModal(); toast('구매 내역을 확인하는 중…', 2000);
      const ok = await Native.restore(); await new Promise(r => setTimeout(r, 1500));
      if (!ok) { got('스토어에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.', { emo: '⚠️', title: '복원하지 못했어요' }); return; }
      const t = S(), items = [!before.ads && t.noAds ? '🚫 광고 제거' : '', !before.st && (t.bought || {}).starter ? '🎁 신입 차사 패키지 (구매 기록)' : ''].filter(Boolean);
      got(items.length ? `복원된 상품<br><b>${items.join('<br>')}</b>` : '새로 복원할 상품이 없어요.<br><span class="mute">이 스토어 계정으로 산 한 번만 사는 상품이 없거나, 이미 적용돼 있어요.</span>', { emo: '🔄', title: items.length ? '복원 완료!' : '복원 확인 완료' });
      render();
    };
  }
  // ---------- 공지사항 · 전체 우편 ----------
  // 오늘 하루 그만보기: 한국 시간(UTC+9) 다음 날 00시까지 숨김
  const nextKstMidnight = () => { const D = 864e5, K = 9 * 3600e3; return Math.floor((Date.now() + K) / D) * D + D - K; };
  const DEFAULT_NOTICES = [{ id: 'n_welcome', title: '저승사자 키우기에 오신 걸 환영해요!', body: '떠도는 혼을 거두고 승진해서 염라대왕이 되어 보세요.\n집무실을 꾸미고 이웃 집무실에 놀러 가 방명록도 남겨 보세요.\n매일 출석·의뢰·결재를 챙기면 더 빨리 성장해요!', at: 1767225600000, pin: 1 }];
  let noticeCache = null, mailCache = null;
  const fmtDate = t => { const d = new Date(t + 9 * 3600e3); return `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}`; };
  async function loadNotices() { try { const n = Board.online() ? await Board.notices() : null; noticeCache = n && n.length ? n.sort((a, b) => (b.pin || 0) - (a.pin || 0) || b.at - a.at) : (Board.online() ? [] : DEFAULT_NOTICES); } catch (e) { noticeCache = noticeCache || DEFAULT_NOTICES; } return noticeCache; }
  async function noticeStartup() {
    if (!S().kind) { setTimeout(noticeStartup, 3000); return; }
    const list = await loadNotices(); if (!list.length) return;
    if (S().noticeMute && Math.max(...list.map(n => n.at || 0)) <= S().noticeMute) return;   // '새 공지가 올라올 때까지 안 보기'를 눌렀고 그 뒤로 새 공지가 없음
    // 창 · 안내 · 집무실 · 꾸미기 · 아래 메뉴가 열려 있으면 기다렸다가 마을 화면으로 돌아왔을 때 띄움 (최대 3분)
    const busy = () => newbHold() || (!Story.cur().end && !Story.cur().intro) || $('#modal').classList.contains('on') || $('#promo').classList.contains('on') || document.getElementById('tut') || Scene.inOffice() || sheetOpen() || parade;
    let tries = 0; const go = () => { if (newbHold()) { setTimeout(go, 3000); return; } if (busy() && tries++ < 180) { setTimeout(go, 1000); return; } if (!busy()) noticeModal(true); }; go();
  }
  // 공지 종류: 목록에 색 딱지로 보여 줌 (운영자 글쓰기에서 고름, 없으면 공지)
  const NT_CAT = { notice: '공지', update: '업데이트', event: '이벤트' };
  const ntCat = n => (NT_CAT[n.cat] ? n.cat : 'notice');
  // 공지사항: 탭(전체 · 공지 · 업데이트 · 이벤트) → 제목 목록 → 눌러서 본문. 카페 글 주소가 있는 공지만 본문 맨 아래 '자세히 보기'
  async function noticeModal(startup) {
    if (!linksAt) await Promise.race([linksLoad(), new Promise(r => setTimeout(r, 1500))]);
    const list = noticeCache || await loadNotices(), admin = Board.online() && await Board.checkOwner();
    const seen = S().noticeSeen || 0; // 이 값보다 나중에 올라온 공지 = 새 공지
    const box = modal(`<h2><img class="px h2-ic" src="${megaIc(3)}" alt="">공지사항</h2>
      <div class="nt-tabs">${[['all', '전체'], ['notice', '공지'], ['update', '업데이트'], ['event', '이벤트']].map(([k, t]) => `<button data-ntab="${k}" class="${k === 'all' ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="nt-view" id="nt-view"></div>
      ${admin ? '<div class="nt-adm"><button class="btn" id="nt-write">✍️ 공지 쓰기 (운영자)</button><button class="btn dark" id="nt-dash">📊 운영 대시보드</button></div>' : ''}
      <div class="nt-foot"><label class="nt-hide"><input type="checkbox" id="nt-today" ${S().noticeMute && Math.max(0, ...list.map(n => n.at || 0)) <= S().noticeMute ? 'checked' : ''}> 다시는 보지 않기</label>${cafeUrl() ? `<button class="nt-cafe-l" id="nt-cafe">${CAFE_IC}공식 카페</button>` : ''}</div>
      <div class="acts"><button class="btn dark" id="nt-close">닫기</button></div>`);
    box.classList.add('nt-box');
    const view = box.querySelector('#nt-view'); let tabK = 'all';
    const tag = n => `<span class="nt-cat c-${ntCat(n)}">${NT_CAT[ntCat(n)]}</span>`;
    function showList() {
      const L = list.filter(n => tabK === 'all' || ntCat(n) === tabK);
      view.onscroll = null; view.innerHTML = L.length ? `<div class="nt-rows">${L.map(n => `<button class="nt-row" data-nt="${esc(n.id)}">${tag(n)}<span class="nt-tt">${n.pin ? '📌 ' : ''}${esc(n.title)}</span>${(n.at || 0) > seen ? '<i class="new-tag">N</i>' : ''}<small>${fmtDate(n.at)}</small></button>`).join('')}</div>` : '<div class="rkload">아직 소식이 없어요</div>';
      view.querySelectorAll('[data-nt]').forEach(r => r.onclick = () => { Sound.play('open'); showDetail(list.find(n => String(n.id) === r.dataset.nt)); });
    }
    function showDetail(n) {
      if (!n) return showList();
      const url = safeUrl(n.url);
      view.innerHTML = `<div class="nt-det"><button class="nt-back" id="nt-back">‹ 목록</button>
        <div class="nt-dh">${tag(n)}<small>${fmtDate(n.at)}</small>${admin ? `<button class="nt-del" data-ntdel="${esc(n.id)}">삭제</button>` : ''}</div>
        <h3>${n.pin ? '📌 ' : ''}${esc(n.title)}</h3>
        <div class="nt-db">${esc(n.body || '').replace(/\n/g, '<br>')}</div>
        ${url ? `<button class="btn nt-more" data-url="${esc(url)}">자세히 보기 ›</button>` : ''}</div><i class="nt-more-hint"></i>`;
      view.scrollTop = 0;
      { const h = view.querySelector('.nt-more-hint'), upd = () => h.classList.toggle('gone', view.scrollTop + view.clientHeight >= view.scrollHeight - 4); upd(); view.onscroll = upd; }   // 아래에 글이 더 있으면 아래쪽을 살짝 흐리게
      view.querySelector('#nt-back').onclick = () => { Sound.play('open'); showList(); };
      const m = view.querySelector('.nt-more'); if (m) m.onclick = () => cafeGo(m.dataset.url);
      view.querySelectorAll('[data-ntdel]').forEach(b => b.onclick = () => { const id = b.dataset.ntdel; closeModal(); confirmBox('<h2>공지 삭제</h2><p>이 공지를 삭제할까요?</p>', async () => { try { await Board.delNotice(id); toast('공지를 삭제했어요'); } catch (e) { toast('삭제하지 못했어요'); } noticeCache = null; noticeModal(false); }, '삭제'); });
    }
    box.querySelectorAll('[data-ntab]').forEach(t => t.onclick = () => { tabK = t.dataset.ntab; box.querySelectorAll('[data-ntab]').forEach(x => x.classList.toggle('on', x === t)); showList(); });
    // 게임을 켤 때 뜨는 공지: 안 본 새 공지가 하나면 바로 본문, 아니면 목록
    const fresh = list.filter(n => (n.at || 0) > seen);
    if (startup && fresh.length === 1) showDetail(fresh[0]); else showList();
    S().noticeSeen = Math.max(S().noticeSeen || 0, ...list.map(n => n.at || 0)); Game.save(); $('#btn-notice .dot').classList.remove('on');
    { const c = box.querySelector('#nt-cafe'); if (c) c.onclick = () => openCafe('cafe'); }
    box.querySelector('#nt-close').onclick = () => { S().noticeMute = box.querySelector('#nt-today').checked ? Math.max(0, ...list.map(n => n.at || 0)) : 0; delete S().noticeHide; Game.save(); closeModal(); };
    const w = box.querySelector('#nt-write'); if (w) w.onclick = () => { closeModal(); adminNotice(); };
    const dsh = box.querySelector('#nt-dash'); if (dsh) dsh.onclick = () => { closeModal(); dashModal(); };
  }
  // ---------- 운영 대시보드 (운영자): 서버 함수 admin_dashboard 를 한 번 불러 요약을 그래프 · 표로 (5분 동안은 다시 묻지 않음) ----------
  let dashCache = null;
  async function dashModal(force) {
    const box = modal(`<h2>📊 운영 대시보드</h2><div class="dash" id="dash"><div class="rkload">불러오는 중…</div></div><div class="acts"><button class="btn dark" id="ds-re">↻ 새로 고침</button><button class="btn" data-act="close">닫기</button></div>`);
    box.classList.add('dash-box');
    box.querySelector('#ds-re').onclick = () => { closeModal(); dashModal(true); };
    let d = dashCache && !force && Date.now() - dashCache.t < 300e3 ? dashCache.d : null;
    if (!d) { d = await Cloud.rpcRows('admin_dashboard', { p_days: 14 }); if (d) dashCache = { t: Date.now(), d }; }
    const el = box.querySelector('#dash'); if (!el || !document.body.contains(el)) return;
    if (!d || !d.sum) { el.innerHTML = '<div class="rkload">불러오지 못했어요. 운영자 계정으로 로그인했는지, docs/dashboard.sql 을 실행했는지 확인해 주세요.</div>'; return; }
    const S0 = d.sum, n = x => (x == null ? '-' : Number(x).toLocaleString()), won = x => `${n(x)}원`, pc = x => (x == null ? '-' : `${x}%`);
    const tile = (k, v, sub) => `<div class="ds-t"><small>${k}</small><b>${v}</b>${sub ? `<em>${sub}</em>` : ''}</div>`;
    const days = d.days || [], mx = Math.max(1, ...days.map(x => x.dau)), mxn = Math.max(1, ...days.map(x => x.new)), mxw = Math.max(1, ...days.map(x => x.won));
    const bars = (val, gst, max, cls) => `<div class="ds-bars">${days.map(x => { const v = val(x), g = gst ? gst(x) : 0; return `<div class="ds-c" title="${x.d}"><i class="${cls}" style="height:${Math.round(v / max * 100)}%"><s style="height:${v ? Math.round(g / v * 100) : 0}%"></s></i><small>${v || ''}</small></div>`; }).join('')}</div><div class="ds-x">${days.map((x, i) => `<span>${i % 2 === days.length % 2 ? x.d.slice(3) : ''}</span>`).join('')}</div>`;
    const list = (obj, unit) => { const e = Object.entries(obj || {}).sort((a, b) => b[1] - a[1]); const m = Math.max(1, ...e.map(x => x[1])); return e.length ? e.map(([k, v]) => `<div class="ds-row"><span>${esc(k)}</span><i style="width:${Math.round(v / m * 100)}%"></i><b>${n(v)}${unit || ''}</b></div>`).join('') : '<p class="mute">아직 없어요</p>'; };
    const F = d.funnel || {}, fl = [['저장 있음', F.save], ['캐릭터 만듦', F.kind], ['튜토리얼 끝', F.tut], ['닉네임', F.nick], ['집무실 안내', F.office], ['선임 차사 이상', F.r3], ['염라대왕 · 윤회', F.r8]];
    const PN = { jade_100: '옥 100', jade_550: '옥 550', jade_1200: '옥 1,200', starter_pack: '신입 패키지', promo_pack: '승진 응원', yeomra_seal_7d: '염라의 인장', remove_ads: '광고 제거', monthly_pass: '월급 봉투', season_pass: '시즌 패스', rank_pack_4: '차사장 패키지', rank4_pack: '차사장 패키지', rank_pack_5: '판관 패키지', rank5_pack: '판관 패키지', rank_pack_6: '명부 판관 패키지', rank6_pack: '명부 판관 패키지', rank_pack_7: '시왕 패키지', rank7_pack: '시왕 패키지', lvpack_1: '레벨업 축하', lvpack_2: '레벨업 특별', lvpack_3: '레벨업 황금', world_pack_1: '삼도천 도착', world_pack_2: '황천 숲 도착', world_pack_3: '염라전 도착', world_pack_4: '나락 도착', world_pack_5: '윤회의 바다 도착' };
    const RT = d.ret || {}, P = d.pay || {}, SF = d.safe || {};
    const RG = d.rng || {}, TD = d.today || '', NW = d.now || {};
    el.innerHTML = `<p class="ds-at"><b>${esc(d.at)}</b> 기준 (한국 시간) · 숫자는 모두 게스트 포함 · 계정 숫자는 운영자 · 정지 계정 제외</p>
      <h4>오늘 <small>${TD} 0시 ~ ${esc(d.at.slice(11))}</small></h4>
      <div class="ds-tiles">${tile('오늘 접속', n(S0.dau), `그중 게스트 ${n(S0.dau_guest)}`)}${tile('오늘 새 설치', n(S0.new), `그중 게스트 ${n(S0.new_guest)}`)}${tile('오늘 평균 플레이', `${S0.avg_min}분`, '오늘 접속한 사람 평균')}${tile('오늘 매출', won(P.won_today), `결제자 ${n(P.payers_today)} · 어제 ${won(P.won_yday)}`)}</div>
      <h4>기간 <small>오늘 포함</small></h4>
      <div class="ds-tiles">${tile('7일 접속', n(S0.wau), RG.w7)}${tile('30일 접속', n(S0.mau), RG.w30)}${tile('24시간 안에 플레이한 계정', n(S0.saved_1d), '로그인 계정 · 서버 저장 기준')}</div>
      <h4>누적 <small>처음부터 ${esc(d.at.slice(5))}까지</small></h4>
      <div class="ds-tiles">${tile('설치 수', n(S0.devices), `로그인한 설치 ${n(S0.dev_login)} · 게스트 ${n(S0.dev_guest)}`)}${tile('가입 계정', n(S0.accounts), `저장 기록 있는 계정 ${n(S0.saves)}`)}</div>
      <p class="ds-note">설치 수는 기기(앱 설치) 기준이라 계정 수와 다를 수 있어요. 같은 사람이 다시 설치하면 2번 세고, 통계 기능이 들어가기 전에만 접속한 계정은 설치 수에 없어요.</p>
      <h4>날짜별 접속 <small>최근 ${days.length}일 · 오늘(${TD})은 지금까지 · 진한 부분 = 게스트</small></h4>${bars(x => x.dau, x => x.dau_g, mx, 'dau')}
      <h4>날짜별 새 설치 <small>오늘은 지금까지 · 진한 부분 = 게스트</small></h4>${bars(x => x.new, x => x.new_g, mxn, 'new')}
      <h4>날짜별 매출 <small>오늘은 지금까지 · 서버가 확인한 결제 · 환불 제외 · 마지막 결제 ${esc(P.last || '-')}</small></h4>${bars(x => x.won, null, mxw, 'won')}
      <h4>🔁 오늘 다시 온 사람 <small>${TD} 0시 ~ ${esc(d.at.slice(11))} · 기기(설치) 기준</small></h4>
      <div class="ds-tiles">${tile('오늘 다시 온 사람', `${n(NW.back)}명`, `어제 이전에 처음 시작했고 오늘 접속한 사람 · 그중 게스트 ${n(NW.back_guest)}명`)}${tile('어제 시작 → 오늘 또 옴', `${n(NW.yd_back)}명`, `어제 처음 시작한 ${n(NW.yd_new)}명 중 · ${pc(NW.yd_new ? Math.round(NW.yd_back / NW.yd_new * 100) : null)}`)}${tile('최근 7일 시작 → 오늘 옴', `${n(NW.wk_back)}명`, `지난 7일 동안 처음 시작한 ${n(NW.wk_new)}명 중 · ${pc(NW.wk_new ? Math.round(NW.wk_back / NW.wk_new * 100) : null)}`)}</div>
      <h4>📅 시작하고 며칠 뒤에 다시 왔나 <small>최근 2주 동안 시작한 사람 · 그날이 이미 지난 사람만 셈</small></h4>
      <div class="ds-tiles">${[[1, '다음 날 다시 온 사람'], [3, '3일째에 다시 온 사람'], [7, '7일째에 다시 온 사람']].map(([k, t]) => { const nn = RT['d' + k + '_n'], of = RT['d' + k + '_of'];
        return tile(t, nn != null ? `${n(nn)}명` : pc(RT['d' + k]), nn != null ? `시작한 ${n(of)}명 중 · ${pc(RT['d' + k])}` : `${RG['d' + k] || ''} 시작한 사람 중`); }).join('')}</div>
      <table class="ds-tb"><tr><th>시작한 날</th><th>시작</th><th>다음 날</th><th>3일째</th><th>7일째</th><th>오늘</th></tr>${(d.cohort || []).map(c => { const cell = (k, pctv, cnt) => { if (c.age != null && c.age < k) return '<td class="mute">-</td>'; const v = cnt != null ? cnt : Math.round(c.size * (pctv || 0) / 100); return `<td>${v}명<small> ${pctv ?? 0}%</small></td>`; };
        return `<tr><td>${c.d}</td><td>${c.size}명</td>${cell(1, c.d1, c.n1)}${cell(3, c.d3, c.n3)}${cell(7, c.d7, c.n7)}<td><b>${c.nt != null ? c.nt : Math.round(c.size * (c.today || 0) / 100)}명</b></td></tr>`; }).join('') || '<tr><td colspan="6">아직 없어요</td></tr>'}</table>
      <p class="ds-note">표 읽는 법: '시작'은 그날 처음 게임을 시작한 사람 수, '다음 날'은 그중 바로 다음 날에도 들어온 사람 수, '3일째 · 7일째'는 시작하고 3일 · 7일 뒤에 들어온 사람 수예요. '오늘'은 그날 시작한 사람 중 오늘 들어온 사람 수예요. '-'는 아직 그날이 안 온 칸이에요. 같은 사람이 앱을 지웠다 다시 깔면 새 사람으로 세요.</p>
      <h4>처음 흐름 <small>저장 기록이 있는 계정 · 지금 기준</small></h4>${fl.map(([k, v]) => `<div class="ds-row"><span>${k}</span><i style="width:${Math.round((v || 0) / Math.max(1, F.save || 1) * 100)}%"></i><b>${n(v)} <small>${F.save ? Math.round((v || 0) / F.save * 100) : 0}%</small></b></div>`).join('')}
      <h4>계급 <small>윤회 전 · 지금 기준 · 오른쪽은 일주일 넘게 안 온 비율</small></h4>${(d.rank || []).map(x => `<div class="ds-row"><span>${RANKS[x.r] ? RANKS[x.r].name : x.r}</span><i style="width:${Math.round(x.n / Math.max(1, ...(d.rank || []).map(y => y.n)) * 100)}%"></i><b>${x.n} <small>${x.gone}%</small></b></div>`).join('')}
      ${Object.keys(d.reborn || {}).length ? `<h4>윤회 <small>지금 기준</small></h4>${list(d.reborn, '명')}` : ''}
      <h4>결제 <small>${esc(d.at.slice(5))}까지 · 테스트 결제 · 환불 · 운영자 · 정지 계정 제외</small></h4>
      <div class="ds-tiles">${tile('30일 매출', won(P.won30), `${RG.w30} · 결제자 ${n(P.payers30)}`)}${tile('누적 매출 (서버 확인)', won(P.won_all), `결제자 ${n(P.payers_all)}`)}${tile('누적 매출 (게임 기록)', won(P.game_won), `로그인 결제자 ${n(P.game_payers)}`)}${tile('30일 환불', n(P.refunds30))}</div>
      <p class="ds-note">서버 확인 = 서버가 구글 · 애플에 직접 확인한 결제만 (결제 확인을 켠 뒤부터 · 아이폰은 확인을 켜야 들어와요). 게임 기록 = 로그인 계정의 저장 데이터에 남은 구매 횟수 × 판매가 (처음부터 · 아이폰 포함 · 게스트 제외). 두 숫자가 다른 건 이 차이 때문이에요. 날짜별 · 오늘 매출은 서버 확인 기준이에요.</p>
      <table class="ds-tb"><tr><th>상품 (누적)</th><th>건수</th><th>매출</th></tr>${(P.by || []).map(x => `<tr><td>${esc(PN[x.p] || (x.p.startsWith('chair_') ? '특제 의자 ' + x.p.slice(6) : x.p))}</td><td>${x.n}</td><td>${won(x.won)}</td></tr>`).join('') || '<tr><td colspan="3">아직 없어요</td></tr>'}</table>
      <h4>기기 · 버전 · 언어 <small>기기 · 언어 ${RG.w7} · 버전 ${RG.d3v} 접속한 설치</small></h4>${list(d.os)}${list(d.ver)}${list(d.lang)}
      <h4>안전 <small>지금 기준 · 기록 · 정지는 최근 7일</small></h4><div class="ds-tiles">${tile('정지 계정', n(SF.bans))}${tile('이상 기록', n(SF.flags7))}${tile('자동 정지', n(SF.bans7))}${tile('옥 5만 넘는 계정', n(SF.jade50k))}</div>`;
  }
  function adminNotice() {
    const box = modal(`<h2>✍️ 공지 쓰기</h2><p class="mute">모든 플레이어에게 보여요</p>
      <div class="ad-form"><input id="an-title" maxlength="40" placeholder="제목"><textarea id="an-body" maxlength="4000" rows="8" placeholder="내용 (길어도 게임 안에서 스크롤로 다 읽을 수 있어요)"></textarea><input id="an-url" maxlength="300" placeholder="카페 글 주소 (선택, https://cafe.naver.com/…)"><div class="an-cat">${Object.entries(NT_CAT).map(([k, t], i) => `<label><input type="radio" name="an-cat" value="${k}" ${i ? '' : 'checked'}> ${t}</label>`).join('')}</div><label><input type="checkbox" id="an-pin"> 📌 맨 위에 고정</label></div>
      <div class="acts"><button class="btn red" id="an-ok">올리기</button><button class="btn dark" data-act="close">취소</button></div>`);
    box.querySelector('#an-ok').onclick = async () => { const title = box.querySelector('#an-title').value.trim(), body = box.querySelector('#an-body').value.trim(); if (!title) { toast('제목을 입력해 주세요'); return; }
      const url = safeUrl(box.querySelector('#an-url').value); if (box.querySelector('#an-url').value.trim() && !url) { toast('카페 주소는 https:// 로 시작해야 해요'); return; }
      try { await Board.postNotice(Object.assign({ title, body, pin: box.querySelector('#an-pin').checked ? 1 : 0, cat: (box.querySelector('[name="an-cat"]:checked') || {}).value || 'notice' }, url ? { url } : {})); noticeCache = null; Sound.play('promote'); toast('📢 공지를 올렸어요!', 3000); closeModal(); noticeModal(false); } catch (e) { toast(`올리지 못했어요: ${esc(e && (e.message || e.code) || '알 수 없는 오류')}`, 4000); } };
  }
  // 우편: 운영자가 보낸 우편을 한 번씩 받는다 (받은 기록은 내 저장에)
  // 받는 사람(to): all 모두 · new 보낸 뒤 새로 시작한 사람 · old 보낸 시점에 이미 하던 사람 · online 보낸 순간 게임을 켜 두고 있던 사람 · user 고른 플레이어
  const MAIL_TO = { all: '모두 (지금 + 새로 올 사람)', old: '지금 하고 있는 사람만', new: '새로 시작하는 사람만', online: '지금 접속 중인 사람만', user: '특정 플레이어' };
  let sessFrom = Date.now(), hiddenAt = 0; // 이번 접속 시작 (2분 넘게 나갔다 오면 새 접속)
  document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 120e3) sessFrom = Date.now(); });
  function mailFor(m) {
    const to = m.to || 'all', made = S().created || 0;
    if (to === 'new') return made > m.at;
    if (to === 'old') return made <= m.at;
    if (to === 'online') return sessFrom <= m.at;
    if (to === 'user') return (m.uids || []).includes(Board.myId());
    return true;
  }
  const myMails = list => (list || []).filter(mailFor);
  // 예전 빌드는 영물 우편을 '받음'으로만 처리했음 → 받은 기록은 있는데 영물이 안 들어간 우편을 채워 줌
  // 업화석은 1.1.1부터 → 예전 앱에서 받은 우편이면 업데이트 후 채워 줌
  function fixHsMail(list) { const s = S(), gotM = s.mailGot || {}; s.hsMail = s.hsMail || {}; let n = 0; (list || []).forEach(m => { if (m.hstone && gotM[m.id] && !s.hsMail[m.id] && mailFor(m)) { s.hsMail[m.id] = 1; s.hellStone = (s.hellStone || 0) + (+m.hstone); n += +m.hstone; } }); if (n) { Game.save(); toast(`우편 업화석 ${n}개를 채워 드렸어요`, 2600); } }
  function fixPetMail(list) { const s = S(), gotM = s.mailGot || {}; s.petMail = s.petMail || {}; let n = 0; (list || []).forEach(m => { if (m.pet && gotM[m.id] && !s.petMail[m.id] && mailFor(m)) { s.petMail[m.id] = 1; if (Pets.grant(m.pet, m.petN || 1)) n++; } }); if (n) { Game.save(); render(); got(`우편 영물 ${n}통을 받았어요!`, { emo: '🐾' }); } }
  async function refreshMail() { if (!Board.canMail()) return; try { mailCache = await Board.mails(); fixPetMail(mailCache); fixHsMail(mailCache); const gotM = S().mailGot || {}; generalNew = myMails(mailCache).some(m => !gotM[m.id]); mailWatch(); const nl = await loadNotices(); $('#btn-notice .dot').classList.toggle('on', nl.some(n => (n.at || 0) > (S().noticeSeen || 0))); } catch (e) {} }
  const rewardChips = m => [m.jade ? `${RIC('jade')}옥 ${m.jade}` : '', m.souls ? `${RIC('soul')}혼 ${fmt(m.souls)}` : '', m.tickets ? `${RIC('tk')}소환권 ${m.tickets}` : '', m.raid ? `${TIC()}토벌패 ${m.raid}` : '', m.hstone ? `${RIC('hstone')}업화석 ${m.hstone}` : '', m.hours ? `${RIC('soul')}${m.hours}시간치 혼` : '', m.decor && Decor.D(m.decor) ? `🏮 ${Decor.D(m.decor).name}` : '', m.pet && PETS.some(p => p.id === m.pet) ? `🐾 ${PETS.find(p => p.id === m.pet).name}${(m.petN || 1) > 1 ? ` ×${m.petN}` : ''}` : ''].filter(Boolean);
  // acc: 받은 것을 모아서 '무엇을 받았는지' 창에 보여 줌 { jade, tickets, souls, hours, decor: [], pets: [] }
  function claimMail(m, acc) {
    const s = S(); s.mailGot = s.mailGot || {}; if (s.mailGot[m.id] || !mailFor(m)) return false; s.mailGot[m.id] = Date.now();
    const a = acc || {};
    if (m.jade) { s.jade += +m.jade; a.jade = (a.jade || 0) + (+m.jade); }
    if (m.souls) { Game.gain(+m.souls); a.souls = (a.souls || 0) + (+m.souls); }
    if (m.tickets) { s.tickets = (s.tickets || 0) + (+m.tickets); a.tickets = (a.tickets || 0) + (+m.tickets); }
    if (m.raid) { Raid.addTok(+m.raid); a.raid = (a.raid || 0) + (+m.raid); }
    if (m.hstone) { s.hellStone = (s.hellStone || 0) + (+m.hstone); (s.hsMail = s.hsMail || {})[m.id] = 1; a.hstone = (a.hstone || 0) + (+m.hstone); }
    if (m.hours) { const v = Game.incomePerSec(true) * 3600 * m.hours; Game.gain(v); a.souls = (a.souls || 0) + v; a.hours = (a.hours || 0) + (+m.hours); }
    if (m.decor && Decor.D(m.decor)) { const dc = Decor.ensure(); dc.own[m.decor] = (dc.own[m.decor] || 0) + 1; (a.decor = a.decor || []).push(Decor.D(m.decor).name); }
    if (m.pet) { Pets.grant(m.pet, m.petN || 1); (s.petMail = s.petMail || {})[m.id] = 1; const P = PETS.find(p => p.id === m.pet); if (P) (a.pets = a.pets || []).push(P.name + ((m.petN || 1) > 1 ? ` ×${m.petN}` : '')); } // 영물 (처음이면 도감 등록, 있으면 여분)
    Game.save(); return true;
  }
  // 한 줄 = 아이콘 칸 + 글 칸 (번역이 한 덩어리로 되게 글 칸 안에는 태그를 넣지 않음)
  const gainLines = a => [a.jade ? [RIC('jade', 3), `옥 ${fmt(a.jade)}개`] : null, a.raid ? [TIC(3), `토벌패 ${fmt(a.raid)}개`] : null, a.hstone ? [RIC('hstone', 3), `업화석 ${fmt(a.hstone)}개`] : null, a.tickets ? [RIC('tk', 3), `소환권 ${fmt(a.tickets)}장`] : null, a.souls ? [RIC('soul', 3), a.hours ? (a.hours < 1 ? `혼 ${fmt(a.souls)} (${Math.round(a.hours * 60)}분치)` : `혼 ${fmt(a.souls)} (${+a.hours.toFixed(2)}시간치)`) : `혼 ${fmt(a.souls)}`] : null,
    ...(a.decor || []).map(n => ['🏮', esc(n)]), ...(a.pets || []).map(n => ['🐾', esc(n)])].filter(Boolean).map(([i, t]) => `<i>${i}</i><em>${t}</em>`);
  async function mailModal() {
    const admin = Board.online() && await Board.checkOwner();
    if (!Board.canMail()) { modal(`<h2>📮 우편함</h2><p>운영자 우편은 로그인하면 받을 수 있어요.<br><span class="mute">까치 우편은 마을의 까치를 눌러 받아요.</span></p><div class="acts">${loginBtn()}<button class="btn dark" data-act="close">닫기</button></div>`); bindLogin(); return; }
    let raw = []; try { raw = mailCache = await Board.mails(); } catch (e) { raw = mailCache || []; }
    // 운영자는 모든 우편을 보고(받는 사람 표시) 지울 수 있음. 받기는 대상일 때만
    const list = admin ? raw : myMails(raw), gotM = S().mailGot || {}, left = list.filter(m => !gotM[m.id] && mailFor(m));
    const box = modal(`<h2>📮 우편함</h2><div class="ml-list">${list.length ? list.map(m => `<div class="ml-row ${gotM[m.id] ? 'got' : ''}"><div class="ml-i"><b>${!gotM[m.id] && mailFor(m) ? '<span class="new-tag">N</span>' : ''}${esc(m.title)}</b><small>${fmtDate(m.at)}${m.until ? ` · ${fmtDate(m.until)}까지` : ''}${admin && m.to && m.to !== 'all' ? ` · 👥 ${MAIL_TO[m.to] || m.to}${m.to === 'user' && m.nicks ? ` (${esc(m.nicks.join(', '))})` : ''}` : ''}</small>${m.body ? `<p>${esc(m.body)}</p>` : ''}<div class="ml-r">${rewardChips(m).map(c => `<span>${c}</span>`).join('')}</div></div>${gotM[m.id] ? '<button class="btn dark" disabled>받음</button>' : mailFor(m) ? `<button class="btn red" data-mg="${esc(m.id)}">받기</button>` : '<button class="btn dark" disabled>대상 아님</button>'}${admin ? `<button class="nt-del" data-mdel="${esc(m.id)}">삭제</button>` : ''}</div>`).join('') : '<div class="rkload">받은 우편이 없어요</div>'}</div>
      ${admin ? '<button class="btn" id="ml-send">📤 우편 보내기 (운영자)</button>' : ''}
      <div class="acts">${left.length > 1 ? '<button class="btn red" id="ml-all">모두 받기</button>' : ''}<button class="btn dark" data-act="close">닫기</button></div>`);
    const done = (n, acc) => { Sound.play('promote'); closeModal(); render(); hud(); refreshMail(); const L = gainLines(acc); got(L.length ? `<span class="ml-got">${L.map(x => `<span>${x}</span>`).join('')}</span>` : `우편 ${n}통을 받았어요!`, { emo: '📮', title: n > 1 ? `우편 ${n}통을 받았어요!` : '우편 선물을 받았어요!', then: mailModal }); };
    box.querySelectorAll('[data-mg]').forEach(b => b.onclick = () => { const m = list.find(x => x.id === b.dataset.mg), acc = {}; if (m && claimMail(m, acc)) done(1, acc); });
    const all = box.querySelector('#ml-all'); if (all) all.onclick = () => { let n = 0; const acc = {}; left.forEach(m => { if (claimMail(m, acc)) n++; }); done(n, acc); };
    const sd = box.querySelector('#ml-send'); if (sd) sd.onclick = () => { closeModal(); adminMail(); };
    box.querySelectorAll('[data-mdel]').forEach(b => b.onclick = () => { const id = b.dataset.mdel; closeModal(); confirmBox('<h2>우편 삭제</h2><p>이 우편을 삭제할까요?<br><span class="mute">이미 받은 사람의 보상은 그대로예요</span></p>', async () => { try { await Board.delMail(id); toast('우편을 삭제했어요'); } catch (e) { toast('삭제하지 못했어요'); } mailModal(); }, '삭제'); });
  }
  function adminMail() {
    const opts = DECOR.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
    const box = modal(`<h2>📤 우편 보내기</h2><p class="mute">받는 사람마다 한 번씩 받을 수 있어요</p>
      <div class="ad-form"><label class="ad-full">👥 받는 사람<select id="am-to">${Object.entries(MAIL_TO).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
        <input id="am-nicks" maxlength="200" placeholder="닉네임 (여러 명은 쉼표로: 갓주, 차사왕)" style="display:none">
        <p class="mute" id="am-hint" style="font-size:11px;margin:0"></p>
        <input id="am-title" maxlength="40" placeholder="제목 (예: 점검 보상)"><textarea id="am-body" maxlength="300" rows="3" placeholder="내용 (선택)"></textarea>
        <div class="ad-grid"><label>${RIC('jade')}옥<input type="number" id="am-jade" min="0" value="0"></label><label>${RIC('tk')}소환권<input type="number" id="am-tk" min="0" value="0"></label><label>${RIC('soul')}혼(시간치)<input type="number" id="am-hr" min="0" value="0"></label><label>⏳ 받을 기간(일)<input type="number" id="am-days" min="1" value="7"></label></div>
        <label class="ad-full">🏮 꾸미기 소품<select id="am-decor"><option value="">(없음)</option>${opts}</select></label></div>
      <div class="acts"><button class="btn red" id="am-ok">보내기</button><button class="btn dark" data-act="close">취소</button></div>`);
    const HINT = { all: '지금 하는 사람 + 받을 기간 안에 새로 시작하는 사람 모두', old: '보내는 지금 이미 게임을 하고 있던 사람 (오픈 기념 · 점검 보상)', new: '보낸 뒤 받을 기간 안에 새로 시작하는 사람 (신규 환영 선물)', online: '보내는 순간 게임을 켜 두고 있던 사람 (깜짝 선물)', user: '닉네임으로 찾아서 그 사람에게만 (문의 보상 · 이벤트 당첨)' };
    const toSel = box.querySelector('#am-to'), syncTo = () => { box.querySelector('#am-nicks').style.display = toSel.value === 'user' ? '' : 'none'; box.querySelector('#am-hint').textContent = HINT[toSel.value]; };
    toSel.onchange = syncTo; syncTo();
    box.querySelector('#am-ok').onclick = async () => {
      const v = q => box.querySelector(q).value, m = { title: v('#am-title').trim(), body: v('#am-body').trim(), jade: Math.max(0, +v('#am-jade') | 0), tickets: Math.max(0, +v('#am-tk') | 0), hours: Math.max(0, +v('#am-hr') || 0), decor: v('#am-decor') || '', until: Date.now() + Math.max(1, +v('#am-days') | 0) * 864e5 };
      if (!m.title) { toast('제목을 입력해 주세요'); return; } if (!m.jade && !m.tickets && !m.hours && !m.decor) { toast('보낼 보상을 하나 이상 넣어 주세요'); return; }
      m.to = toSel.value;
      if (m.to === 'user') {
        const nicks = [...new Set(v('#am-nicks').split(',').map(x => x.trim()).filter(Boolean))]; if (!nicks.length) { toast('받을 사람 닉네임을 입력해 주세요'); return; }
        const r = await Board.uidsByNick(nicks); if (r.missing.length) { toast(`닉네임을 찾지 못했어요: ${esc(r.missing.join(', '))}`, 4000); return; }
        m.uids = r.ids; m.nicks = nicks;
      }
      // (브라우저 confirm 창은 claude.ai 화면 안에서 막혀 있어서 게임 안 확인 창을 씀)
      closeModal();
      confirmBox(`<h2>📤 전체 우편 보내기</h2><p><b>${esc(m.title)}</b><br><b>${esc(m.to === 'user' ? m.nicks.join(', ') : MAIL_TO[m.to])}</b>에게 보낼까요?</p><div class="ml-r" style="justify-content:center">${rewardChips(m).map(c => `<span>${c}</span>`).join('')}</div>`, async () => {
        try { await Board.sendMail(m); Sound.play('promote'); toast('📮 우편을 보냈어요!', 3000); refreshMail(); mailModal(); }
        catch (e) { toast(`보내지 못했어요: ${esc(e && (e.message || e.code) || '알 수 없는 오류')}`, 4000); }
      }, '보내기'); };
  }

  // ---------- 순위 ----------
  const TIER = { 1: { name: '저승 제일 차사', icon: '👑', col: '#ffd34a' }, 2: { name: '명예의 차사', icon: '🥈', col: '#dfe8ff' }, 3: { name: '이름난 차사', icon: '🥉', col: '#ffb070' } };
  const RANK_MIN_PLAYERS = 5;
  const rankFxOk = () => S().nickSet && Board.total() >= RANK_MIN_PLAYERS && S().rank >= 1; // 혼자거나 막 시작했으면 순위 이펙트 없음
  function applyPlace(p) {
    if (!rankFxOk()) { Scene.setRankFx(0); const c = $('#rk-chip'); c.className = 'rkchip'; c.innerHTML = ''; return; }
    const t = Board.tierOf(p), chip = $('#rk-chip');
    Scene.setRankFx(t);
    chip.className = 'rkchip' + (t ? ' t' + t : ''); chip.innerHTML = p ? `${t ? TIER[t].icon : '🏆'} ${p}위` : '';
    const best = S().rkBest || 0; // 지금까지 본 가장 높은 구간 (작을수록 높음)
    if (t && (!best || t < best)) { S().rkBest = t; Game.save(); setTimeout(() => rankUp(p, t), 800); }
    else if (!t && best) { S().rkBest = 0; Game.save(); }
  }
  function rankUp(p, t) {
    if ($('#promo').classList.contains('on')) { setTimeout(() => rankUp(p, t), 2000); return; }
    const T = TIER[t], cols = t === 1 ? ['#ffd34a', '#ffffff', '#ff8a5a', '#7ad0ff', '#ff6ad0'] : t === 2 ? ['#dfe8ff', '#ffffff', '#9ab0ff'] : ['#ffb070', '#ffe0b0', '#e0904a'];
    Sound.play('promote');
    const o = overlay(`<div class="pr-bg rk-bg t${t}"></div>${t === 1 ? '<div class="pr-rays"></div>' : ''}<div class="pr-sparks">${sparks(t === 1 ? 60 : t === 2 ? 36 : 20, cols)}</div>
      <div class="pr-box rk-up t${t}"><div class="rk-medal">${T.icon}</div><div class="pr-title" style="color:${T.col}">${t === 1 ? '저승 1위!' : p + '위 달성!'}</div>
        <div class="pr-char"><canvas id="rk-me" width="44" height="51"></canvas></div>
        <div class="pr-rank" style="color:${T.col}">${T.name}</div>
        <div class="pr-info">${t === 1 ? '저승의 모든 차사 위에 섰어요!<br>머리 위에 <b>황금 왕관</b>과 무지개 기운이 생겨요' : t === 2 ? '명예의 전당 상위 5위!<br>머리 위에 <b>은관</b>과 은빛 기운이 생겨요' : '명예의 전당 상위 10위!<br>머리 위에 <b>동별</b>과 동빛 기운이 생겨요'}<br><span>순위가 내려가면 이펙트도 사라져요</span></div>
        <button class="btn red" id="rk-go">계속 근무</button></div>`);
    previews.push({ c: o.querySelector('#rk-me'), kind: S().kind, rank: S().rank, pose: 'reap', keep: 1, dc: 1 });
    o.querySelector('#rk-go').onclick = () => { closeOverlay(); Sound.play('open'); };
  }
  const rankIcon = (kind, rank, dc) => { const k = 'rk' + kind + rank + (dc || ''); return urls[k] || (urls[k] = toURL(SP.tinyReaper(kind || 'm', rank || 0, 'down', 'idle', 0, dc || ''), 2)); };
  // 주간 순위 보상 (콤보 · 원귀 순위 따로 · 월요일에 우편으로) — 서버 weekly_close 와 같은 값
  const WEEK_REWARD = [['1위', 1, 50, 8], ['2위', 1, 30, 6], ['3위', 1, 20, 5], ['4~10위', 0, 10, 3], ['참여', 0, 10, 1]];
  const weekRewardTable = by => `<table class="rk-rwt"><tbody>${WEEK_REWARD.map(([n, t, j, k], i) => { const W = BAL.weekReward; if (W) [j, k] = i < 3 ? W.top[i] : i === 3 ? W.rest : W.join; return [n, t, j, k]; }).map(([n, t, j, k], i) => `<tr><th>${n}</th><td>${t ? `<span class="wk-t ${i === 0 ? 'g' : ''}">${CHAMP_T[by + (i + 1)]}</span> ` : ''}<span class="rw-i">${RIC('jade')}${j}</span>${k ? ` <span class="rw-i">${RIC('tk')}${k}</span>` : ''}${i < 3 ? ` <span class="rw-i">${RIC('soul')}수확량 +${Math.round(Game.CHAMP_BONUS[i + 1] * 1000) / 10}%</span>` : ''}</td></tr>`).join('')}</tbody></table><p class="rk-rw-n">1~3위: 다음 보상까지 칭호 · 혼 수확량 증가 (합산)</p>`;
  const CHAMP_T = { wc1: '🏮 주간 콤보왕', wc2: '🏮 주간 콤보 2위', wc3: '🏮 주간 콤보 3위', ww1: '👻 주간 원귀 사냥왕', ww2: '👻 주간 원귀 2위', ww3: '👻 주간 원귀 3위', wt1: '🗼 주간 탑 정복자', wt2: '🗼 주간 탑 2위', wt3: '🗼 주간 탑 3위' };
  // 주간 칭호: 1위가 2개 이상이면 '👑 주간 N관왕' 하나로 · 좁은 곳은 가장 높은 칭호 하나 + 나머지 개수 · 프로필(all)은 전부
  const champText = ks => { const n1 = ks.filter(k => k.endsWith('1')).length; if (n1 >= 2) return { t: `👑 주간 ${n1}관왕`, g: 1, more: ks.length - n1 }; const b = ks.slice().sort((x, y) => x.slice(-1) - y.slice(-1))[0]; return { t: CHAMP_T[b], g: b.endsWith('1') ? 1 : 0, more: ks.length - 1 }; };
  const mugTag = r => ((r.mg || 0) >= 60 ? '<small class="wk-t mgt">무간을 넘은 자</small>' : '');   // 무간지옥 60층을 한 번이라도 깬 사람
  const champTags = (r, all) => { const ks = Board.champOf(r.me ? Board.myId() : r.id); if (!ks.length) return '';
    if (all) { const n1 = ks.filter(k => k.endsWith('1')).length; return (n1 >= 2 ? `<small class="wk-t g">👑 주간 ${n1}관왕</small>` : '') + ks.slice().sort((x, y) => x.slice(-1) - y.slice(-1)).map(k => `<small class="wk-t ${k.endsWith('1') ? 'g' : ''}">${CHAMP_T[k]}</small>`).join(''); }
    const c = champText(ks); return `<small class="wk-t ${c.g ? 'g' : ''}">${c.t}${c.more > 0 ? ` <em>+${c.more}</em>` : ''}</small>`; };
  // 순위 한 줄 (모든 순위 공통): 1줄 닉네임 · 2줄 환 칭호 · 주간 칭호 · 계급 (줄바꿈 없이 넘치면 …) · 오른쪽 기록은 짧게
  const rkVal = (r, by) => by === 'fk' ? (r.fk === 'im' ? `${(r.fcm / 100).toFixed(1)}m<small>이무기</small>` : r.fk === 't' ? '-<small>보물</small>' : r.fk ? `${r.fcm}cm<small>${esc((Fish.F(r.ff) || {}).name || '')}</small>` : '-') : by === 'wt' ? `${r.tf || 0}층<small>${fmtShort(r.tt || 0)}</small>` : by === 'wc' ? `${r.wc || 0}<small>콤보</small>` : by === 'ww' ? `${r.ww || 0}<small>마리</small>` : by === 'pt' ? (r.pt != null ? fmtPlay(r.pt) : '-') : 'Lv.' + r.lv;
  const fmtShort = sec => { sec = Math.round(sec || 0); const m = Math.floor(sec / 60), x = sec % 60; return m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}:${String(x).padStart(2, '0')}`; };
  function rankRow(r, place, by) {
    const wk = by === 'wc' || by === 'ww' || by === 'wt' || by === 'fk', t = wk ? (place >= 1 && place <= 3 ? place : 0) : Board.tierOf(place);
    const sub = [r.rb ? `<span class="rk-t ${rbCls(r.rb)}">${rbTitle(r.rb)}</span>` : '', fkTag(r), mugTag(r), champTags(r), `<span class="rk-rn">${RANKS[Math.min(8, r.rank || 0)].name}</span>`].filter(Boolean).join('');
    return `<div class="rkrow ${r.me ? 'me' : ''} ${t ? 'tier' + t : ''}" data-prof="${place || 0}"><span class="rkn">${place === 1 ? '👑' : place || '-'}</span><img class="px" src="${rankIcon(r.kind, r.rank, r.me ? evDeco() : r.dc)}"><div class="rki"><b><span class="rk-nm ${rbCls(r.rb)}"${r.name === '나' ? '' : ' translate="no"'}>${esc(r.name)}</span>${r.me && r.name !== '나' ? '<em>나</em>' : ''}</b><div class="rk-sub">${sub}</div></div><span class="rklv">${rkVal(r, by)}</span>${r.id && !r.me ? `<button class="btn rk-visit" data-visit="${esc(r.id)}">🏘️</button>` : '<span class="rk-visit-sp"></span>'}</div>`;
  }

  // 실제 접속 시간 표기
  const fmtPlay = sec => { sec = sec || 0; const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? (m ? `${h}시간 ${m}분` : `${h}시간`) : `${m}분`; };
  // 차사 프로필: 저승사자 + 발밑 마법진 + 함께하는 영물(기운)
  function profileModal(r, place) {
    const R = RANKS[Math.min(8, r.rank || 0)], pet = r.pet ? PETS.find(p => p.id === r.pet) : null;
    const row = (k, v) => `<div class="st-row"><span>${k}</span><b>${v}</b></div>`;
    const box = modal(`<div class="pf"><canvas id="pf-cv" width="120" height="84"></canvas><h2><span class="${rbCls(r.rb)}">${esc(r.me ? (S().name || r.name) : r.name)}</span>${r.me && (S().name || r.name) !== '나' ? ' <em>나</em>' : ''}</h2>${r.rb ? `<small class="rk-t pf-rbt ${rbCls(r.rb)}">${rbTitle(r.rb)}</small>` : ''}${mugTag(r) || fkTag(r) ? `<div class="pf-wkt">${fkTag(r)}${mugTag(r)}</div>` : ''}${champTags(r) ? `<div class="pf-wkt">${champTags(r, true)}</div>` : ''}<span class="badge">${R.name}</span>
      <div class="pf-rows">${row('순위', place ? place + '위' : '-')}${row('레벨', 'Lv.' + (r.lv || 1))}${row('플레이 시간', r.pt != null ? fmtPlay(r.pt) : '-')}${row('함께하는 영물', pet ? `${pet.name} ★${r.ps || 1} <small>(${pet.g})</small>` : '없음')}</div></div>
      <div class="acts">${r.id && !r.me ? `<button class="btn red" id="pf-visit">🏘️ 집무실 놀러 가기</button>` : ''}<button class="btn dark" data-act="close">닫기</button></div>`);
    previews.push({ c: box.querySelector('#pf-cv'), prof: { kind: r.kind || 'm', rank: r.rank || 0, pet, star: r.ps || 1, me: !!r.me, dc: r.dc || '' } });
    const v = box.querySelector('#pf-visit'); if (v) v.onclick = () => { closeModal(); visitOffice(r.id); };
  }
  // 닉네임 정하기 (순위·이웃 집무실에 보이는 이름)
  function nickModal(after) {
    const box = modal(`<h2>✍️ 닉네임 정하기</h2><p>순위표와 이웃 집무실에 보이는 이름이에요.<br><span class="mute">2~8자 · 다른 차사와 겹치지 않게</span></p>
      <div class="gb-write"><input id="nk-in" maxlength="8" placeholder="닉네임" value="${esc(S().nickSet ? S().name : '')}"><button class="btn red" id="nk-ok">정하기</button></div><p class="mute" id="nk-msg" style="font-size:11px;min-height:16px"></p>
      <div class="acts"><button class="btn dark" data-act="close">나중에</button></div>`);
    const msg = t => (box.querySelector('#nk-msg').textContent = t);
    box.querySelector('#nk-ok').onclick = async () => {
      const n = box.querySelector('#nk-in').value.trim().replace(/\s+/g, ' ');
      if (n.length < 2) return msg('2자 이상으로 지어 주세요');
      if (cleanText(n) !== n) return msg('쓸 수 없는 말이 들어 있어요');
      msg('확인하는 중…'); if (await Board.nickTaken(n)) return msg('이미 다른 차사가 쓰는 닉네임이에요');
      S().name = n; S().nickSet = true; Game.save(); Board.push(true); Board.pushOffice(); Sound.play('promote'); closeModal(); toast(`「${esc(n)}」(으)로 정했어요!`); after && after();
    };
  }
  const mineProf = () => { const s = S(), w = Game.weekRec(), tw = Game.towerRec(); return { wc: w.combo, ww: w.wraith, wt: Game.towerScore(), tf: tw.f, tt: tw.t, dc: evDeco(), name: s.nickSet ? s.name : '나', kind: s.kind, rank: s.rank, rb: s.reborn || 0, mg: s.mgBest || 0, lv: Game.level(), me: true, pet: s.petEq && s.pets && s.pets[s.petEq] ? s.petEq : '', ps: s.petEq && s.pets ? s.pets[s.petEq] || 1 : 1, pt: s.playSec || 0 }; };
  const RK_TABS0 = [['lv', '레벨'], ['pt', '플레이 시간'], ['wc', '주간 콤보'], ['ww', '주간 원귀'], ['wt', '주간 탑']], RK_FK = ['fk', '낚시왕'];
  const rkTabs = () => (FishEv.on() ? RK_TABS0.concat([RK_FK]) : RK_TABS0);
  const rkDesc = by => by === 'pt' ? '게임을 실제로 켜 둔 시간 순위예요' : by === 'wc' ? '이번 주 백귀야행 최고 콤보 순위예요' : by === 'ww' ? '이번 주 직접 터치해서 잡은 원귀 순위예요' : by === 'wt' ? '이번 주 저승탑 순위예요 · 같은 층이면 빨리 오른 차사가 위' : by === 'fk' ? '전설 출몰에서 낚은 가장 큰 한 마리 · 이무기가 먼저예요' : '레벨 순위 · 윤회한 차사가 먼저예요';
  // 다음 주간 순위 초기화까지 (한국 시간 월요일 0시)
  const weekLeft = () => { const W = 7 * 864e5, now = Date.now() + 9 * 3600e3 + 3 * 864e5; return W - (now % W); };
  const weekLeftTxt = () => { const t = Math.floor(weekLeft() / 1000), d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600); return d ? `${d}일 ${h}시간` : fmtTime(t); };
  async function rankModal(by, swap) {
    const RK_TABS = rkTabs(); by = RK_TABS.some(t => t[0] === by) ? by : 'lv';
    const wk = by === 'wc' || by === 'ww' || by === 'wt', fk = by === 'fk', online = fk ? FishEv.ready() : Board.online();
    if (Board.online() && !S().nickSet) { nickModal(() => rankModal(by)); return; }
    const s = S(), mine = mineProf();
    const box = (swap ? modalSwap : modal)(`<h2>🏆 저승 명예의 전당</h2><div class="subtabs rk-tabs rk-tabs4 ${RK_TABS.length > 5 ? 'rk-tabs6' : ''}">${RK_TABS.map(([k, n]) => `<button data-rkby="${k}" class="${by === k ? 'on' : ''}">${n}</button>`).join('')}</div><p class="mute">${rkDesc(by)}</p>${wk ? `<div class="rk-week"><span>매주 월요일 0시 순위 초기화</span> · <b>${weekLeftTxt()}</b> <span>남음</span> <button class="btn jade rk-rw-btn" id="rk-rw">🎁 보상 보기</button><div class="rk-rw" id="rk-rw-box" hidden>${weekRewardTable(by)}</div></div>` : ''}${fk ? `<div class="rk-week"><span>${FishEv.rankDay() === FishEv.day() ? '오늘 밤' : '어젯밤'} 전설 출몰</span> · <b>매일 ${FishEv.settleTxt()} 정산</b> <button class="btn jade rk-rw-btn" id="rk-rw">🎁 보상 보기</button><div class="rk-rw" id="rk-rw-box" hidden>${fkRewardTable()}</div></div>` : ''}<div class="rklist" id="rk-list"><div class="rkload">순위를 불러오는 중…</div></div><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-rkby]').forEach(b => b.onclick = () => { if (b.dataset.rkby === by) return; Sound.play('open'); rankModal(b.dataset.rkby, true); });
    { const rb = box.querySelector('#rk-rw'); if (rb) rb.onclick = () => { const x = box.querySelector('#rk-rw-box'); x.hidden = !x.hidden; Sound.play('open'); }; }
    const L = box.querySelector('#rk-list');
    if (!online) { setTimeout(() => { bindLogin(); L.querySelectorAll('[data-prof]').forEach(el => el.addEventListener('click', () => { Sound.play('open'); profileModal(mineProf(), 0); })); }, 0); L.innerHTML = rankRow(mine, 0, by) + `<p class="note">로그인하면 다른 차사들과 순위를 겨룰 수 있어요. 지금은 내 기록만 보여요.</p>${Cloud.ready() ? `<div class="acts">${loginBtn()}</div>` : ''}`; return; }
    try {
      const r = fk ? await FishEv.top() : wk ? await Board.weekTop(by) : await Board.top(by); if (!document.body.contains(L)) return;
      if (fk) { const b = FishEv.rankDay() === FishEv.day() && FishEv.st() && FishEv.st().best; Object.assign(mine, b ? { fk: b.kind, ff: b.fish, fg: b.g, fcm: b.cm } : {}); }
      if (fk && (!r || !r.rows.length)) { L.innerHTML = rankRow(mine, 0, by) + `<div class="rkload">${FishEv.rankDay() === FishEv.day() ? `아직 기록이 없어요. ${FishEv.timeTxt()} 전설 출몰에서 첫 기록을 세워 보세요!` : `어젯밤 기록이 없어요. 오늘 ${FishEv.startTxt()} 전설 출몰에 도전해 보세요!`}</div>`; return; }
      if (!r || !r.rows.length) { L.innerHTML = wk ? rankRow(mine, 0, by) + `<div class="rkload">${by === 'wc' ? '이번 주 아직 기록이 없어요. 백귀야행에서 첫 기록을 세워 보세요!' : by === 'wt' ? '이번 주 아직 기록이 없어요. 저승탑에 도전해 보세요!' : '이번 주 아직 기록이 없어요. 원귀를 직접 터치해서 잡아 보세요!'}</div>` : '<div class="rkload">아직 순위에 오른 차사가 없어요</div>'; return; }
      { const sub = box.querySelector('p.mute'); if (sub && r.total) sub.textContent = `${rkDesc(by)} · 전체 ${r.total}명`; }   // 순위에 오른 전체 인원
      L.innerHTML = r.rows.map((x, i) => rankRow(x, i + 1, by)).join('') + (r.rows.some(x => x.me) ? '' : `<div class="rkgap">⋯</div>${rankRow(mine, r.my, by)}`);
      L.querySelectorAll('[data-prof]').forEach(el => el.addEventListener('click', e => { if (e.target.closest('[data-visit]')) return; const k = +el.dataset.prof, x = k >= 1 && k <= r.rows.length ? r.rows[k - 1] : mine; Sound.play('open'); profileModal(x.me ? Object.assign({}, mineProf(), { id: x.id }) : x, k); }));
      box.querySelector('.rk-tabs').insertAdjacentHTML('afterend', `<div class="rkmy">내 순위 <b>${r.my ? r.my + '위' : wk || fk ? '기록 없음' : '100위 밖'}</b></div>`);
      L.querySelectorAll('[data-visit]').forEach(b => b.onclick = () => { closeModal(); visitOffice(b.dataset.visit); });
    } catch (e) { if (document.body.contains(L)) L.innerHTML = rankRow(mine, 0, by) + '<p class="note">순위를 불러오지 못했어요. 잠시 뒤 다시 열어 보세요.</p>'; }
  }
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // ---------- 집무실 놀러 가기 ----------
  let visiting = null;
  const GB_PHRASES = ['멋진 집무실이네요! ✨', '품격이 남다르시네요 🏮', '의자가 너무 탐나요 🪑', '자주 놀러 올게요!', '결재 서류 대신 들고 왔어요 📜', '부하들이 참 부지런하네요', '염라대왕 되실 상이에요 👑', '꽃이 참 예뻐요 🌸', '차 한잔 마시고 갑니다 🍵', '다음 백귀야행 같이 해요 👻', '저승 최고의 집무실!', '구경 잘하고 갑니다 🙇'];
  // 방명록 비속어 가리기 (간단 목록)
  const BAD = ['시발', '씨발', '씨빨', '시바', 'ㅅㅂ', 'ㅆㅂ', '병신', 'ㅂㅅ', '개새', '좆', '존나', 'ㅈㄴ', '지랄', 'ㅈㄹ', '미친놈', '미친년', '꺼져', '닥쳐', '엿먹', 'fuck', 'shit', 'bitch'];
  const cleanText = t => BAD.reduce((a, w) => a.split(w).join('♡'.repeat(Math.min(3, w.length))), String(t).replace(/[<>]/g, '')).slice(0, 40);
  const ago = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? '방금' : m < 60 ? m + '분 전' : m < 1440 ? Math.floor(m / 60) + '시간 전' : Math.floor(m / 1440) + '일 전'; };
  let nbTab = 'recent';
  async function neighborsModal(tabArg) {
    if (tabArg) nbTab = tabArg;
    if (Board.online() && !S().nickSet) { nickModal(() => neighborsModal()); return; }
    if (!Board.online()) { modal(`<h2>🏘️ 이웃 집무실</h2><p>다른 차사의 집무실은 <b>로그인</b>하면 놀러 갈 수 있어요.<br><span class="mute">지금은 이 기기에만 저장 중이라 이웃이 없어요.</span></p><div class="acts">${loginBtn()}<button class="btn dark" data-act="close">닫기</button></div>`); bindLogin(); return; }
    const box = modal(`<h2>🏘️ 이웃 집무실</h2><button class="btn red nb-rand" id="nb-rand">🎲 랜덤으로 놀러 가기</button>
      <div class="ds-cats"><button data-nbt="recent" class="${nbTab === 'recent' ? 'on' : ''}">최근 꾸민 곳</button><button data-nbt="pop" class="${nbTab === 'pop' ? 'on' : ''}">🏆 인기 순위</button><button data-nbt="friends" class="${nbTab === 'friends' ? 'on' : ''}">👥 내 이웃</button></div>
      <p class="mute" style="font-size:10px">하루 ${BAL.VISIT_N}곳까지 처음 놀러 가면 옥 +${BAL.VISIT_JADE} (오늘 ${visitR().ids.length}/${BAL.VISIT_N})</p><div class="rklist" id="nb-list"><div class="rkload">불러오는 중…</div></div><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-nbt]').forEach(b => b.onclick = () => { closeModal(); neighborsModal(b.dataset.nbt); });
    box.querySelector('#nb-rand').onclick = () => { closeModal(); randomVisit(); };
    const L = box.querySelector('#nb-list');
    try {
      const fr = await Board.friends();
      const rows = nbTab === 'friends' ? await Board.officesByIds(fr) : await Board.offices(nbTab === 'pop'); if (!document.body.contains(L)) return;
      if (!rows || !rows.length) { L.innerHTML = `<div class="rkload">${nbTab === 'friends' ? '아직 이웃이 없어요. 놀러 간 집무실에서 ➕ 이웃 추가를 눌러 보세요' : '아직 공개된 집무실이 없어요'}</div>`; return; }
      const list = nbTab === 'pop' ? rows : rows;
      L.innerHTML = list.map((r, i) => { const t = nbTab === 'pop' ? Board.tierOf(i + 1) : 0, fd = fr.includes(r.id); return `<div class="rkrow ${r.me ? 'me' : ''} ${t ? 'tier' + t : ''}">${nbTab === 'pop' ? `<span class="rkn">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>` : ''}<img class="px" src="${rankIcon(r.kind, r.rank, r.dc)}"><div class="rki"><b><span class="rk-nm ${rbCls(r.rb)}"${r.name === '나' ? '' : ' translate="no"'}>${esc(r.name)}</span>${r.me && r.name !== '나' ? '<em>나</em>' : ''}${fd ? ' 👥' : ''}</b><div class="rk-sub">${[r.rb ? `<span class="rk-t ${rbCls(r.rb)}">${rbTitle(r.rb)}</span>` : '', champTags(r), `<span>${Scene.officeName(r.rank)}</span>`, `<span>품격 ${r.score || 0}</span>`].filter(Boolean).join('')}</div></div><span class="nb-like">👍 ${r.likes || 0}</span>${r.me ? '' : `<button class="btn" data-visit="${esc(r.id)}">놀러 가기</button>`}</div>`; }).join('');
      L.querySelectorAll('[data-visit]').forEach(b => b.onclick = () => { closeModal(); visitOffice(b.dataset.visit); });
    } catch (e) { if (document.body.contains(L)) L.innerHTML = '<div class="rkload">불러오지 못했어요. 잠시 뒤 다시 열어 보세요.</div>'; }
  }
  async function randomVisit() {
    let rows = []; try { rows = (await Board.offices(false)) || []; } catch (e) {}
    const cand = rows.filter(r => !r.me && (!visiting || r.id !== visiting.id));
    if (!cand.length) { toast('놀러 갈 집무실이 아직 없어요'); return; }
    visitOffice(cand[Math.floor(Math.random() * cand.length)].id);
  }
  function visitR() { const d = kstDay(); if (!S().visitR || S().visitR.day !== d) S().visitR = { day: d, ids: [] }; return S().visitR; }
  async function visitOffice(id) {
    toast('🏘️ 집무실로 가는 중…', 1200);
    let o = null; try { o = await Board.office(id); } catch (e) {}
    if (!o) { toast('집무실을 찾지 못했어요'); return; }
    if (o.me) { if (!Scene.inOffice()) enterOffice(); return; }
    if (Scene.inOffice()) { decoEnd(true); Scene.exitOffice(); }
    visiting = o; Scene.enterOffice(o.rank, { kind: o.kind, rank: o.rank, rb: o.rb || 0 }); Sound.play('open');
    if (sheetOpen()) closeSheet();
    let bar = $('#office-bar'); if (!bar) { bar = document.createElement('div'); bar.id = 'office-bar'; $('#stage').appendChild(bar); }
    let acts = $('#office-acts'); if (!acts) { acts = document.createElement('div'); acts.id = 'office-acts'; $('#stage').appendChild(acts); }
    const isFr = (await Board.friends()).includes(o.id);
    bar.innerHTML = `<div class="of-top"><button class="btn dark" id="of-out">◀ 돌아가기</button><div><b><span class="${rbCls(o.rb)}">${esc(o.name)}</span>의 ${Scene.officeName(o.rank)}</b>${o.rb ? `<small class="rk-t ${rbCls(o.rb)}">${rbTitle(o.rb)}</small>` : ''}${champTags(o)}<small>${RANKS[Math.min(8, o.rank)].name} · 품격 ${o.score || 0} · ${Decor.title(o.score || 0)}</small></div><button class="btn ${isFr ? 'dark' : ''} vs-fr" id="vs-fr">${isFr ? '👥 이웃' : '➕ 이웃 추가'}</button></div>`;
    acts.innerHTML = `<div class="of-acts v4"><button id="vs-like" class="${o.likedToday ? '' : 'hot'}"><span>👍</span>좋아요<i>${o.likes || 0}</i></button><button id="vs-gb"><span>📜</span>방명록<i>${o.notes.length}</i></button><button id="vs-rand"><span>🎲</span>랜덤 방문<i></i></button><button id="vs-nb"><span>🏘️</span>이웃 목록<i></i></button></div>`;
    bar.classList.add('on'); acts.classList.add('on'); $('#side').style.display = 'none'; $('#stage').classList.add('in-office'); document.body.classList.add('in-office-t');
    bar.querySelector('#of-out').onclick = exitOffice;
    $('#vs-like').onclick = async () => { if (!visiting) return; if (!S().nickSet) { nickModal(); return; } if (visiting.likedToday) { toast('오늘은 이미 좋아요를 눌렀어요. 내일 또 눌러 주세요'); return; } if (await Board.like(visiting.id)) { visiting.likedToday = true; if (!visiting.liked) { visiting.likes = (visiting.likes || 0) + 1; visiting.liked = true; } Sound.play('promote'); Scene.burstAt(innerWidth / 2, 200, '#ff8ab0', 24); toast(`👍 ${visiting.name}님의 집무실에 좋아요!`); const b = $('#vs-like'); b.classList.remove('hot'); b.querySelector('i').textContent = visiting.likes; } };
    $('#vs-gb').onclick = () => guestbookModal(visiting.id, false);
    $('#vs-nb').onclick = () => neighborsModal();
    $('#vs-rand').onclick = () => randomVisit();
    $('#vs-fr').onclick = async () => { const added = await Board.toggleFriend(o.id); const b = $('#vs-fr'); b.textContent = added ? '👥 이웃' : '➕ 이웃 추가'; b.classList.toggle('dark', added); Sound.play(added ? 'buy' : 'open'); toast(added ? `${esc(o.name)}님을 이웃으로 추가했어요! 이웃 목록에서 바로 놀러 갈 수 있어요` : '이웃에서 뺐어요'); };
    // 방문 보상: 하루 3곳까지 처음 놀러 간 집무실마다 옥 +5
    const R = visitR(); if (!R.ids.includes(o.id) && R.ids.length < BAL.VISIT_N) { R.ids.push(o.id); S().jade += BAL.VISIT_JADE; Game.save(); setTimeout(() => got(`🎁 방문 보상 옥 +${BAL.VISIT_JADE} (오늘 ${R.ids.length}/${BAL.VISIT_N})`, { ic: 'jade', soft: true }), 900); }
    else setTimeout(() => toast(`${esc(o.name)}님의 집무실에 놀러 왔어요! 빈 의자에 앉아 볼 수 있어요`, 2600), 900);
  }
  // 방명록: 내 글은 고치기 · 지우기, 남의 글은 신고 · 차단 (구글 플레이 · 앱스토어 사용자 콘텐츠 정책)
  async function gbReload(id) { const notes = await Board.guestbook(id); if (visiting && visiting.id === id) { visiting.notes = notes; const g = $('#vs-gb i'); if (g) g.textContent = notes.length; } return notes; }
  async function guestbookModal(id, mine, editing) {
    const notes = visiting && visiting.id === id ? visiting.notes : await Board.guestbook(id);
    const myNote = notes.find(n => n.me), canAct = Board.online();
    const rowActs = (n, i) => !canAct ? '' : n.me ? `<i class="gb-act"><button data-gb-edit title="고치기">✏️</button><button data-gb-del title="지우기">🗑</button></i>` : `<i class="gb-act">${mine ? `<button data-gb-odel="${i}" title="지우기">🗑</button>` : ''}<button data-gb-rep="${i}" title="신고">🚩</button><button data-gb-blk="${i}" title="차단">🚫</button></i>`;
    const box = modal(`<h2>📜 방명록</h2>${mine ? `<p class="mute">내 집무실이 받은 좋아요 <b style="color:var(--gold)">👍 ${S().officeLikes || 0}</b></p>` : ''}
      <div class="gb-list">${notes.length ? notes.map((n, i) => `<div class="gb-row ${n.me ? 'me' : ''}"><b>${esc(n.name)}</b><span>${esc(n.t != null ? n.t : (GB_PHRASES[n.m] || ''))}</span><small>${ago(n.at)}${n.ed ? ' · 수정됨' : ''}</small>${rowActs(n, i)}</div>`).join('') : '<div class="rkload">아직 방명록이 비어 있어요</div>'}</div>
      ${mine ? '' : `<div class="sec" style="margin-top:8px">${editing ? '내 방명록 고치기' : myNote ? '한마디 남기기 (남기면 내 글이 바뀌어요)' : '한마디 남기기'}</div><div class="gb-write"><input id="gb-in" maxlength="40" placeholder="방명록을 남겨 주세요 (40자)"><button class="btn red" id="gb-send">${editing ? '고치기' : '남기기'}</button></div><div class="gb-pick">${GB_PHRASES.map((t, i) => `<button data-gb="${i}">${t}</button>`).join('')}</div>`}
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    const inp = box.querySelector('#gb-in');
    if (inp && editing && myNote) { inp.value = myNote.t != null ? myNote.t : (GB_PHRASES[myNote.m] || ''); setTimeout(() => inp.focus(), 50); }
    box.querySelectorAll('[data-gb]').forEach(b => b.onclick = () => { inp.value = GB_PHRASES[+b.dataset.gb]; inp.focus(); });
    const send = box.querySelector('#gb-send'); if (send) send.onclick = async () => {
      if (!S().nickSet) { closeModal(); nickModal(() => guestbookModal(id, mine)); return; }
      const raw = inp.value.trim(); if (!raw) { toast('내용을 입력해 주세요'); return; }
      const r = await Board.note(id, cleanText(raw));
      if (r === 'blocked') { toast('이 집무실에는 방명록을 남길 수 없어요'); return; }
      Sound.play('buy'); toast(editing || myNote ? '방명록을 고쳤어요 ✍️' : '방명록을 남겼어요 ✍️'); await gbReload(id); closeModal(); guestbookModal(id, false);
    };
    const ed = box.querySelector('[data-gb-edit]'); if (ed) ed.onclick = () => { closeModal(); guestbookModal(id, mine, true); };
    const del = box.querySelector('[data-gb-del]'); if (del) del.onclick = () => { closeModal(); confirmBox('<h2>🗑 방명록 지우기</h2><p>내가 남긴 방명록을 지울까요?</p>', async () => { await Board.delNote(id); toast('방명록을 지웠어요'); await gbReload(id); guestbookModal(id, mine); }, '지우기'); };
    box.querySelectorAll('[data-gb-blk]').forEach(b => b.onclick = () => { const n = notes[+b.dataset.gbBlk]; closeModal();
      confirmBox(`<h2>🚫 차단</h2><p><b>${esc(n.name)}</b> 님을 차단할까요?<br><small class="mute">이 사람의 방명록이 보이지 않고, 내 집무실에 방명록을 남길 수 없어요. 설정에서 풀 수 있어요.</small></p>`, async () => { await Board.block(n.by); toast('차단했어요'); await gbReload(id); guestbookModal(id, mine); }, '차단'); });
    box.querySelectorAll('[data-gb-odel]').forEach(b => b.onclick = () => { const n = notes[+b.dataset.gbOdel]; closeModal();
      confirmBox(`<h2>🗑 방명록 지우기</h2><p><b>${esc(n.name)}</b> 님의 방명록을 내 집무실에서 지울까요?</p>`, async () => { await Board.ownerDel(n.by, n.at); toast('방명록을 지웠어요'); await gbReload(id); guestbookModal(id, mine); }, '지우기'); });
    box.querySelectorAll('[data-gb-rep]').forEach(b => b.onclick = () => { const n = notes[+b.dataset.gbRep]; closeModal(); reportModal(n, id, mine); });
  }
  const REPORT_WHY = ['욕설 · 비방', '음란 · 불쾌한 내용', '광고 · 도배', '개인정보 노출', '기타'];
  function reportModal(n, id, mine) {
    const box = modal(`<h2>🚩 신고</h2><p><b>${esc(n.name)}</b>: ${esc(n.t != null ? n.t : (GB_PHRASES[n.m] || ''))}</p><p class="mute">신고 이유를 골라 주세요. 운영자가 확인한 뒤 조치해요.</p>
      <div class="rep-list">${REPORT_WHY.map((w, i) => `<button class="btn dark" data-why="${i}">${w}</button>`).join('')}</div><div class="acts"><button class="btn dark" data-act="close">취소</button></div>`);
    box.querySelectorAll('[data-why]').forEach(b => b.onclick = async () => { closeModal(); await Board.report(n, id, REPORT_WHY[+b.dataset.why]); toast('신고했어요. 운영자가 확인할게요 🙏', 2600); await gbReload(id); guestbookModal(id, mine); });
  }

  // ---------- 집무실 꾸미기 ----------
  let decoSel = null, decoMove = null;
  const decoThumb = (id, sc = 2) => { const k = 'dc' + id + sc; return urls[k] || (urls[k] = toURL(Decor.img(id), sc)); };
  function decoStart() {
    if (visiting) return;
    if (!Scene.inOffice()) enterOffice();
    if (sheetOpen()) closeSheet();
    Scene.officeEdit(true); decoSel = null; decoMove = null;
    { const oi = Scene.officeInfo(), dc = Decor.ensure(); let fix = 0; if (oi) dc.placed.forEach(p => { const d = Decor.D(p.id), mx = Math.floor(oi.W / DECOR_G) - d.fw, my = Math.floor(oi.H / DECOR_G) - d.fh; if (p.gx > mx) { p.gx = Math.max(0, mx); fix = 1; } if (p.gy > my) { p.gy = Math.max(0, my); fix = 1; } }); if (fix) Game.save(); }   // 화면이 더 작은 기기에서 밖으로 밀려나 안 보이던 소품을 화면 안으로
    let db = $('#deco-bar'); if (!db) { db = document.createElement('div'); db.id = 'deco-bar'; $('#stage').appendChild(db); }
    let inv = $('#deco-inv'); if (!inv) { inv = document.createElement('div'); inv.id = 'deco-inv'; $('#stage').appendChild(inv); } inv.classList.add('on'); inv.classList.remove('min');
    db.classList.add('on'); $('#office-bar').classList.add('editing'); $('#stage').classList.add('deco-edit'); document.body.classList.add('deco-t'); decoUndo = []; decoBar();
  }
  // 꾸미기 아래 막대에 가려지는 곳에는 바닥 소품을 못 놓게 (안 보이는 데 놓여 사라진 것처럼 보이던 문제)
  function decoInset() { const db = $('#deco-bar'), cv = $('#cv'); if (!db || !cv) return; Scene.officeInset(db.classList.contains('on') ? Math.max(0, cv.getBoundingClientRect().bottom - db.getBoundingClientRect().top) : 0); }
  // 되돌리기: 놓기 · 옮기기 · 보관 직전의 배치를 기억
  let decoUndo = [];
  const undoPush = () => { decoUndo.push(JSON.stringify(Decor.ensure().placed)); if (decoUndo.length > 20) decoUndo.shift(); };
  function undoPop() { if (!decoUndo.length) return; Scene.officePendClear(); closePendPop(); invDim(false); Decor.ensure().placed = JSON.parse(decoUndo.pop()); Game.apply(); Game.save(); Sound.play('open'); decoBar(); officeBar(); }
  function decoEnd(silent) { const db = $('#deco-bar'); if (!db || !db.classList.contains('on')) return; db.classList.remove('on'); $('#deco-inv') && $('#deco-inv').classList.remove('on'); closePendPop(); $('#office-bar') && $('#office-bar').classList.remove('editing'); $('#stage').classList.remove('deco-edit'); document.body.classList.remove('deco-t'); Scene.officeEdit(false); Scene.officeInset(0); decoSel = null; decoMove = null; decoUndo = []; Board.pushOffice(); if (!silent) { Sound.play('buy'); toast(`꾸미기 완료! 품격 ${Decor.score()} · ${Decor.title(Decor.score())} (수확량 +${Math.round((Decor.mul() - 1) * 100)}%)`, 3000); } officeBar(); }
  let invCat = 'all', invPos = null;
  try { invPos = JSON.parse(localStorage.getItem('jeoseung_invpos') || 'null'); } catch (e) {}
  function invPlace(inv) { const st = $('#stage').getBoundingClientRect(), bar = $('#deco-bar'), barH = bar && bar.classList.contains('on') ? bar.offsetHeight : 0, pos = invPos || { x: 8, y: 8 }, w = inv.offsetWidth; const top = Math.max(0, Math.min(st.height - barH - 70, pos.y)); inv.style.left = Math.max(0, Math.min(st.width - w, pos.x)) + 'px'; inv.style.top = top + 'px'; inv.style.maxHeight = Math.max(70, Math.min(st.height * 0.32, st.height - barH - top - 8)) + 'px'; }
  // 보관함 창: 제목 줄을 잡고 끌면 어디로든 옮겨진다
  function invDragInit(inv) {
    invPlace(inv);
    const hd = inv.querySelector('.iv-head'); if (!hd) return;
    hd.onpointerdown = e => { if (e.target.closest('button')) return; const st = $('#stage').getBoundingClientRect(), r = inv.getBoundingClientRect(), d = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      hd.setPointerCapture && hd.setPointerCapture(e.pointerId); inv.classList.add('moving');
      hd.onpointermove = ev => { invPos = { x: ev.clientX - st.left - d.dx, y: ev.clientY - st.top - d.dy }; invPlace(inv); };
      hd.onpointerup = hd.onpointercancel = () => { hd.onpointermove = null; hd.onpointerup = null; inv.classList.remove('moving'); try { localStorage.setItem('jeoseung_invpos', JSON.stringify(invPos)); } catch (e2) {} }; };
  }
  let invCatInit = 0;
  const INV_CATS = [['all', '전체'], ['floor', '바닥'], ['wall', '벽'], ['chair', '의자'], ['plant', '화초'], ['ex', '한정']];
  const invMatch = (d, c) => c === 'all' || (c === 'floor' && !d.wall && !d.seat) || (c === 'wall' && d.wall) || (c === 'chair' && d.seat) || (c === 'plant' && /화분|분재|난초|연꽃|매화|대나무|피안화/.test(d.name)) || (c === 'ex' && (Decor.isEx(d) || d.cash));
  function decoBar() {
    const db = $('#deco-bar'), inv = $('#deco-inv'); if (!db) return;
    const own = DECOR.filter(d => Decor.owned(d.id) > 0), dc = Decor.ensure(), sc = Decor.score();
    db.innerHTML = `<div class="dk-top"><div><b>🏮 ${Decor.title(sc)}</b><small>품격 ${sc} · 수확량 +${Math.round((Decor.mul() - 1) * 100)}% · 배치 ${dc.placed.length}개</small></div><button class="btn dark dk-sm" id="dk-undo" ${decoUndo.length ? '' : 'disabled'} title="되돌리기">↶</button><button class="btn dark dk-sm" id="dk-all" ${dc.placed.length ? '' : 'disabled'} title="모두 보관">📦</button><button class="btn jade" id="dk-shop">상점</button><button class="btn red" id="dk-done">완료</button></div>
      <div class="dk-tip">${decoSel ? `<b>${Decor.D(decoSel).name}</b>을(를) 놓을 자리를 누르세요 ${decoMove ? '' : '· <a id="dk-cancel">취소</a>'}` : '<b>보관함</b>의 소품을 누르거나 끌어 꺼내요 · 놓인 소품을 누르면 옮기거나 보관할 수 있어요 · 책상 뒤 <b style="color:#9fd6ff">파란 칸</b>은 의자 자리'}</div>`;
    db.querySelector('#dk-done').onclick = () => { if (Scene.officePendInfo()) { Scene.officePendClear(); closePendPop(); invDim(false); } decoEnd(); };
    db.querySelector('#dk-undo').onclick = undoPop;
    db.querySelector('#dk-all').onclick = () => confirmBox(`<h2>📦 모두 보관</h2><p>놓인 소품 ${dc.placed.length}개를 모두 보관함에 넣을까요?<br><small class="mute">↶ 되돌리기로 다시 꺼낼 수 있어요</small></p>`, () => { Scene.officePendClear(); closePendPop(); invDim(false); undoPush(); Decor.ensure().placed = []; Game.apply(); Game.save(); Sound.play('open'); decoBar(); officeBar(); }, '모두 보관');
    db.querySelector('#dk-shop').onclick = decoShop;
    const cn = db.querySelector('#dk-cancel'); if (cn) cn.onclick = () => { decoSel = null; Scene.officeGhost(null); decoBar(); };
    if (!inv) return;
    const keep = inv.querySelector('.iv-grid') ? inv.querySelector('.iv-grid').scrollTop : 0, list = own.filter(d => invMatch(d, invCat));
    inv.innerHTML = `<div class="iv-head"><span class="iv-grip">⠿</span><b>📦 보관함</b><small>${own.length}종</small><button id="iv-min">${inv.classList.contains('min') ? '▼' : '▲'}</button></div>
      <div class="iv-cats">${INV_CATS.map(([k, n]) => `<button data-ivc="${k}" class="${invCat === k ? 'on' : ''}">${n}<i>${own.filter(d => invMatch(d, k)).length}</i></button>`).join('')}</div>
      <div class="iv-grid">${list.length ? list.map(d => { const sp = Decor.spare(d.id); return `<button class="dk-it ${decoSel === d.id ? 'on' : ''} ${sp ? '' : 'used'}" data-dk="${d.id}" title="${d.name}"><img class="px" src="${decoThumb(d.id)}"><span>${d.name}</span><small>${sp ? '×' + sp : '배치됨'}</small></button>`; }).join('') : '<p class="mute">이 분류의 소품이 없어요</p>'}</div>`;
    const gr = inv.querySelector('.iv-grid'); if (gr) gr.scrollTop = keep;
    inv.querySelector('#iv-min').onclick = () => { inv.classList.toggle('min'); decoBar(); };
    invDragInit(inv);
    inv.querySelectorAll('[data-ivc]').forEach(b => b.onclick = () => { invCat = b.dataset.ivc; inv.querySelector('.iv-grid') && (inv.querySelector('.iv-grid').scrollTop = 0); decoBar(); const g2 = inv.querySelector('.iv-grid'); if (g2) g2.scrollTop = 0; });
    listDragInit(inv); requestAnimationFrame(decoInset);
    inv.querySelectorAll('[data-dk]').forEach(b => b.onclick = () => {
      if (performance.now() - listDragDone < 300) return;
      const id = b.dataset.dk; if (Decor.spare(id) <= 0) { toast('모두 놓았어요. 놓인 소품을 눌러 옮기거나 보관할 수 있어요'); return; }
      if (Scene.officePendInfo()) { Scene.officePendClear(); closePendPop(); }   // 고르던 것은 내려놓고 새로 고른 것으로
      const sp = Scene.officeFreeSpot(id); Scene.officePend(id, sp.gx, sp.gy, null); Sound.play('open'); pendHint();
    });
  }
  function decorTap(gx, gy, ok) {
    if (!decoSel) return;
    if (!ok) { Sound.play('no'); toast('여기엔 놓을 수 없어요 (빨간 칸·다른 소품과 겹침)'); return; }
    if (Decor.place(decoSel, gx, gy)) { Sound.play('buy'); Scene.burstAt(gx * DECOR_G * Scene.scale + DECOR_G, gy * DECOR_G * Scene.scale, '#ffe08a', 12); if (Decor.spare(decoSel) <= 0 || decoMove) { decoSel = null; decoMove = null; Scene.officeGhost(null); } decoBar(); officeBar(); }
  }
  // ---- 놓기 확인: 끌어서 자리 고르기 → 한 번 더 누르면 [놓기][취소] ----
  const invDim = on => { const i = $('#deco-inv'); if (i) i.classList.toggle('dim', on); };
  function pendHint() { invDim(true); const t = $('#deco-bar .dk-tip'); if (t) t.innerHTML = '화면을 <b>끌면</b> 소품이 따라 움직이고, 빈 곳을 <b>누르면</b> 그 자리로 가요 · 초록이면 <b>✔</b>로 놓기'; pendTap(); }
  function closePendPop() { const p = $('#pend-pop'); if (p) p.remove(); }
  function pendMoved(done) { closePendPop(); invDim(true); if (done) pendTap(); }
  function pendTap() {
    const P = Scene.officePendInfo(); if (!P) return; closePendPop();
    const pop = document.createElement('div'); pop.id = 'pend-pop';
    const d = Decor.D(P.id);
    pop.innerHTML = `<div class="pp-name"><b>${d.name}</b><small class="${P.ok ? 'ok' : 'no'}">${P.ok ? `품격 +${d.pt}` : '여기엔 놓을 수 없어요'}</small></div><button class="btn" id="pp-ok" ${P.ok ? '' : 'disabled'}>✔ ${P.from == null ? '놓기' : '옮기기'}</button>${P.from == null ? '' : '<button class="btn dark" id="pp-store">📦 보관</button>'}<button class="btn dark" id="pp-no">✕</button>`;
    document.body.appendChild(pop);
    const w = pop.offsetWidth, h = pop.offsetHeight, above = P.top - h - 8 > 60;
    pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, P.x - w / 2)) + 'px'; pop.style.top = (above ? P.top - h - 8 : P.bottom + 8) + 'px';
    pop.querySelector('#pp-ok').onclick = () => { const Q = Scene.officePendInfo(); if (!Q || !Q.ok) return; undoPush(); if (Q.from == null) { if (!Decor.place(Q.id, Q.gx, Q.gy)) { decoUndo.pop(); toast('놓을 수 없어요'); return; } } else { const p = Decor.ensure().placed[Q.from]; p.gx = Q.gx; p.gy = Q.gy; Game.apply(); Game.save(); } Scene.officePendClear(); closePendPop(); invDim(false); Sound.play('buy'); decoBar(); officeBar(); };
    const ps = pop.querySelector('#pp-store'); if (ps) ps.onclick = () => { const Q = Scene.officePendInfo(); if (!Q || Q.from == null) return; undoPush(); Scene.officePendClear(); closePendPop(); invDim(false); Decor.remove(Q.from); Sound.play('open'); decoBar(); officeBar(); };
    pop.querySelector('#pp-no').onclick = () => { Scene.officePendClear(); closePendPop(); invDim(false); Sound.play('open'); decoBar(); };
  }
  function decorDrop(i, gx, gy, ok) {
    if (!ok) { Sound.play('no'); toast('여기엔 놓을 수 없어요'); return; }
    const p = Decor.ensure().placed[i]; if (!p) return; p.gx = gx; p.gy = gy; Game.save(); Sound.play('buy'); decoBar();
  }
  // 목록에서 끌어다 놓기
  let listDrag = null;
  function listDragInit(db) {
    db.querySelectorAll('[data-dk]').forEach(b => b.addEventListener('pointerdown', e => { listDrag = { id: b.dataset.dk, x0: e.clientX, y0: e.clientY, on: false }; }));
  }
  addEventListener('pointermove', e => {
    if (!listDrag) return;
    if (!listDrag.on) { const ir = $('#deco-inv') ? $('#deco-inv').getBoundingClientRect() : null, out = ir && (e.clientX > ir.right + 4 || e.clientY > ir.bottom + 4 || e.clientX < ir.left - 4); const dy = listDrag.y0 - e.clientY, dx = Math.abs(e.clientX - listDrag.x0); if (out || Math.hypot(dx, dy) > 12) { if (Decor.spare(listDrag.id) <= 0) { toast('모두 놓았어요'); listDrag = null; return; } if (Decor.ensure().placed.length >= Decor.maxPlace()) { toast(`지금 집무실엔 ${Decor.maxPlace()}개까지 놓을 수 있어요. 승진하면 더 놓을 수 있어요!`, 2800); listDrag = null; return; } listDrag.on = true; $('#deco-inv') && $('#deco-inv').classList.add('dragging'); const im = document.createElement('img'); im.id = 'dk-drag'; im.className = 'px'; im.src = decoThumb(listDrag.id, 4); document.body.appendChild(im); decoSel = null; } }
    if (listDrag && listDrag.on) { const im = $('#dk-drag'); if (im) { im.style.left = e.clientX + 'px'; im.style.top = e.clientY + 'px'; } const r = Scene.officeDragAt(e.clientX, e.clientY, listDrag.id); if (im) im.classList.toggle('over', !!r); }
  });
  addEventListener('pointerup', e => {
    if (!listDrag) return; const d = listDrag; listDrag = null; if (!d.on) { $('#deco-inv') && $('#deco-inv').classList.remove('dragging'); return; }
    const im = $('#dk-drag'); if (im) im.remove();
    const r = Scene.officeDragAt(e.clientX, e.clientY, d.id); $('#deco-inv') && $('#deco-inv').classList.remove('dragging'); Scene.officeDragEnd(); d.dropped = true; listDragDone = performance.now();
    if (!r) return; Scene.officePend(d.id, r.gx, r.gy, null); Sound.play('open'); pendHint();
  });
  let listDragDone = 0;
  addEventListener('pointercancel', () => { if (listDrag) { $('#deco-inv') && $('#deco-inv').classList.remove('dragging'); const im = $('#dk-drag'); if (im) im.remove(); Scene.officeDragEnd(); listDrag = null; } });
  function decorPick(i) {
    const p = Decor.ensure().placed[i]; if (!p) return; Scene.officePend(p.id, p.gx, p.gy, i); Sound.play('open'); pendHint();   // 누르면 바로 집어 들고 [옮기기 · 보관 · 취소]
  }
  let shopCat = 'all';
  function decoShop() {
    const s = S(), cats = [['all', '전체'], ['set', '세트'], ['floor', '바닥'], ['wall', '벽'], ['seat', '앉기'], ['chair', '의자'], ['premium', '귀한 것'], ['ex', '한정']];
    const how = d => d.stp ? '신입 차사 패키지' : d.wp ? `${['', '삼도천', '황천 숲', '염라전', '나락', '윤회의 바다'][d.wp]} 도착 패키지` : d.fish ? '물고기 도감 20종 완성' : d.nb ? '신입 7일 수련' : d.mug ? `무간지옥 ${d.mug}층` : d.hell ? '팔열지옥 상인 교환' : d.rb != null ? `${d.rb}환 달성` : d.rank != null ? (d.rank ? `${RANKS[d.rank].name} 승진` : '첫 출근 선물') : d.story != null ? `이야기 ${d.story + 1}장` : '의뢰 보상';
    const card = d => { const n = Decor.owned(d.id), ex = Decor.isEx(d); return `<div class="ds-card ${d.premium ? 'cash' : ''} ${ex ? 'ex' : ''}"><img class="px" src="${decoThumb(d.id, 3)}"><b>${d.name}</b><small>품격 +${d.pt}${d.seat ? ' · 앉기' : ''}${d.wall ? ' · 벽' : ''}</small><p>${d.desc}</p>${n ? `<em>보유 ${n}</em>` : ''}
      ${ex ? `<button class="btn dark" disabled>${n ? '획득 완료' : '🔒 ' + how(d)}</button>` : d.cash ? (s.rank >= d.rankReq ? `<button class="btn red" data-dcash="${d.id}">${priceOf('decor:' + d.id)}</button>` : `<button class="btn dark" disabled>🔒 ${RANKS[d.rankReq].name} 이상</button>`) : d.free ? '<button class="btn dark" disabled>무료 지급</button>' : `<button class="btn jade" data-dbuy="${d.id}" ${s.jade >= d.price ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">${d.price}</button>`}</div>`; };
    const pack = P => { const got = Decor.packBought(P.id); return `<div class="ds-pack ${got ? 'got' : ''}"><div class="ds-pi">${P.items.map(id => `<img class="px" src="${decoThumb(id, 2)}">`).join('')}</div><div class="ds-pt"><b>${P.name}</b><small>${P.items.map(id => Decor.D(id).name).join(' · ')}</small><small><s>옥 ${P.full}</s> → <b class="sale">30% 할인</b></small></div>${got ? '<button class="btn dark" disabled>구매 완료</button>' : `<button class="btn jade" data-dpack="${P.id}" ${s.jade >= P.price ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">${P.price}</button>`}</div>`; };
    const list = shopCat === 'set' ? '' : DECOR.filter(d => (!d.ev || evSeen(d.ev) || Decor.owned(d.id) > 0) && (!d.wp || BAL.mapsOn || Decor.owned(d.id) > 0) && (!d.stp || BAL.starterOn || Decor.owned(d.id) > 0)).filter(d => shopCat === 'all' || (shopCat === 'floor' && !d.wall) || (shopCat === 'wall' && d.wall) || (shopCat === 'seat' && d.seat) || (shopCat === 'premium' && d.premium) || (shopCat === 'ex' && Decor.isEx(d)) || (shopCat === 'chair' && d.chair)).sort((a, b) => (a.free ? 0 : a.price || (a.cash ? 50000 + a.rankReq * 10 : 99999 + (a.rank || 0) * 10 + (a.story != null ? 100 + a.story : 0))) - (b.free ? 0 : b.price || (b.cash ? 50000 + b.rankReq * 10 : 99999 + (b.rank || 0) * 10 + (b.story != null ? 100 + b.story : 0))));
    const box = modal(`<h2>🏮 소품 상점 <small style="font-size:11px;color:var(--mute)">${DECOR.filter(d => Decor.owned(d.id)).length}/${DECOR.filter(d => (!d.ev || evSeen(d.ev) || Decor.owned(d.id) > 0) && (!d.wp || BAL.mapsOn || Decor.owned(d.id) > 0) && (!d.stp || BAL.starterOn || Decor.owned(d.id) > 0)).length}종 보유</small></h2><p class="mute">옥으로 사요. 놓은 소품의 품격만큼 수확량이 올라요 (최대 +${Math.round(BAL.DECOR_MAX * 100)}%) · 보유 옥 <b style="color:var(--jade)">${fmt(s.jade)}</b></p>
      <div class="ds-cats">${cats.map(([k, n]) => `<button data-dcat="${k}" class="${shopCat === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="ds-scroll">${shopCat === 'all' || shopCat === 'set' ? `<div class="ds-packs">${DECOR_PACKS.map(pack).join('')}</div>` : ''}${list ? `<div class="ds-grid">${list.map(card).join('')}</div>` : ''}</div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-dcat]').forEach(b => b.onclick = () => { shopCat = b.dataset.dcat; closeModal(); decoShop(); });
    const askOwned = (d, go) => { const n = Decor.owned(d.id); if (!n) { go(); return; } const sc0 = box.querySelector('.ds-scroll').scrollTop; closeModal(); confirmBox(`<h2>${d.name}</h2><p>이미 <b style="color:var(--gold)">${n}개</b> 갖고 있어요.<br>하나 더 살까요?</p>`, () => { go(); }, '더 사기'); const cancel = $('#modal [data-act="close"]'); if (cancel) cancel.onclick = () => { closeModal(); decoShop(); const ns = $('#modal .ds-scroll'); if (ns) ns.scrollTop = sc0; }; };
    box.querySelectorAll('[data-dcash]').forEach(b => b.onclick = () => { const d = Decor.D(b.dataset.dcash); askOwned(d, () => { closeModal(); confirmBox(`<h2>${d.name}</h2><p>${d.desc}</p><div class="big" style="color:var(--gold)">${priceOf('decor:' + d.id)}</div>${payNote()}`, () => pay('decor:' + d.id), '구매'); }); });
    box.querySelectorAll('[data-dbuy]').forEach(b => b.onclick = () => { const d = Decor.D(b.dataset.dbuy), n = Decor.owned(d.id), sc0 = box.querySelector('.ds-scroll').scrollTop; closeModal();
      askBuy('소품 구매', `${d.name}${eul(d.name)} 살까요?${n ? `<br><span class="mute">이미 ${n}개 갖고 있어요</span>` : ''}`, d.price, 0, () => buyIt(d), () => { decoShop(); const ns = $('#modal .ds-scroll'); if (ns) ns.scrollTop = sc0; }); });
    const buyIt = d => { const scEl = $('#modal .ds-scroll'); if (Decor.buy(d.id)) { Sound.play('buy'); setTimeout(() => got(`${d.name} 구입! 아래 목록에서 끌어다 놓아 보세요`, { emo: '🏮', then: decoShop }), 50); const sc = scEl ? scEl.scrollTop : 0; closeModal(); decoBar(); decoShop(); const ns = $('#modal .ds-scroll'); if (ns) ns.scrollTop = sc; } else { Sound.play('no'); toast('옥이 부족해요'); } };
    box.querySelectorAll('[data-dpack]').forEach(b => b.onclick = () => { const P = DECOR_PACKS.find(x => x.id === b.dataset.dpack); closeModal(); confirmBox(`<h2>${P.name}</h2><p>${P.items.map(id => Decor.D(id).name).join(', ')}</p><p><s style="color:var(--mute)">옥 ${P.full}</s> → <b style="color:var(--jade)">옥 ${P.price}</b> (30% 할인 · 한 번만)</p>`, () => { if (Decor.buyPack(P.id)) { Sound.play('promote'); got(`${P.name} 구입 완료!`, { emo: '🏮' }); decoBar(); } else { Sound.play('no'); toast('옥이 부족해요'); } decoShop(); }, '구매'); });
  }
  function judgeModal() {
    const c = Life.judgeCase();
    if (!c) { toast(`오늘 심판은 모두 끝났어요. 내일 새 망자가 와요 (누적 명판결 ${S().judge.total}건)`); return; }
    const who = c.age >= 60 ? 'elder' : /주모|할머니|소녀|보살/.test(c.name) ? 'jumo' : 'boat';
    const box = modal(`<div class="judge"><div class="jg-top"><span>망자 심판</span><small>오늘 ${Life.JUDGE_MAX - Life.judgeLeft() + 1}/${Life.JUDGE_MAX}번째</small></div>
      <div class="jg-man"><canvas id="jg-pic" width="16" height="23"></canvas><div><b>${c.name}</b><small>향년 ${c.age}세</small></div></div>
      <div class="jg-scroll"><em>명부 기록</em><p>${c.text}</p></div>
      <p class="mute">이 망자를 어디로 보낼까요?</p>
      <div class="jg-acts"><button class="btn jg-heaven" data-j="1">극락으로<small>연꽃 길</small></button><button class="btn red jg-hell" data-j="0">지옥으로<small>불길</small></button></div></div>`, true);
    const g = box.querySelector('#jg-pic').getContext('2d'); g.imageSmoothingEnabled = false; const im = SP.npct(who, 0); g.drawImage(im, 0, 0);
    box.querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
      const r = Life.judge(+b.dataset.j); if (!r) return;
      Sound.play(r.ok ? 'promote' : 'no');
      box.innerHTML = `<div class="judge res ${r.ok ? 'ok' : 'bad'}"><div class="jg-stamp">${r.ok ? '명판결!' : '오판…'}</div>
        <p>${r.ok ? '염라대왕께서 고개를 끄덕이십니다.' : `사실 이 망자는 <b>${r.ans ? '극락' : '지옥'}</b>에 가야 했어요.`}</p>
        <div class="big"><img class="px" src="${IC('soul', 3)}">+${fmt(r.souls)}${r.jade ? ` · 옥 +${r.jade}` : ''}</div>
        ${r.bonus ? `<p style="color:var(--gold)">오늘 5건 모두 명판결! 보너스 옥 +${r.bonus}</p>` : ''}
        <div class="acts">${r.left ? '<button class="btn red" id="jg-next">다음 망자</button>' : ''}<button class="btn dark" data-act="close">닫기</button></div></div>`;
      const nx = box.querySelector('#jg-next'); if (nx) nx.onclick = () => { closeModal(); judgeModal(); };
      officeBar(); Life.qEvent('judge');
    });
  }
  function claimDocs() {
    const r = Life.claimDocs();
    if (!r) { speedUp('docs', 0, () => Life.docsCount() && claimDocs()); return; }
    Sound.play('promote'); Scene.burstAt && Scene.burstAt(innerWidth / 2, 160, '#ffe08a', 20);
    got(`📜 결재 ${r.n}건 완료! 혼 +${fmt(r.souls)} · 옥 +${r.jade}`, { emo: '📜' }); Life.qEvent('docs', r.n); officeBar();
  }
  // 지도 소품 살펴보기
  function useProp(o) {
    if (Game.mapPos().visit) { toast('지나온 지역의 물건은 구경만 할 수 있어요'); return; }
    if (!Life.propReady(o.key)) { toast(`${Life.PROP[o.kind].name}: ${fmtTime(Life.propLeft(o.key))} 뒤에 다시 살펴볼 수 있어요`); return; }
    const r = Life.useProp(o.kind, o.key, o.lampsLit, o.lampsAll); if (!r) return;
    Sound.play(r.ticket || r.buff ? 'promote' : 'collect', 2);
    Scene.burstAt(o.x, o.y, r.jade || r.ticket ? '#7fffb0' : '#ffe08a', 14);
    if (r.souls) float(o.x, o.y - 10, '+' + fmt(r.souls), 'big');
    if (r.wraith) { wTapped = false; Scene.spawnWraith(Math.max(Game.value() * 50, Game.incomePerSec() * 10), 22); }
    const pmsg = r.msg + [r.jade ? ` · 옥 +${r.jade}` : '', r.seed ? ` · ${r.seed}` : '', r.ticket ? ' · 소환권 +1' : ''].join('');
    if (r.jade || r.seed || r.ticket || r.souls || r.buff) got(pmsg, { emo: '✨', soft: true }); else toast(pmsg, 2600);
    if (r.buff) Game.apply();
  }
  function openLife(k) { sub = k; goTab('life'); }
  // 산타의 선물: 혼 수확 +10% 30분 (1시간마다)
  // 떡국상: 떡국 한 그릇 → 혼 수확 +10% 30분 (1시간마다)
  function ddeokGift() {
    if (!NewYear.active()) return;
    if (NewYear.takeGift()) { Sound.play('promote'); Game.apply(); hud(); got(`<b>혼 수확 +10%</b> · 30분<br>${NewYear.T.giftMsg}`, { emo: '🥣', title: '떡국 한 그릇!' }); return; }
    const L = ['🥣 떡국은 한 그릇씩! 조금만 기다리게나', '🥣 새해 복 많이 받게. 새해 출석은 잊지 않았겠지?', '🥣 떡을 썰고 있으니 조금만 기다리게', '🐑 붉은 양도 떡국 냄새를 맡고 올지 모른다네'];
    const box = modal(`<div class="got"><div class="got-ic">⏳</div><h2>떡국 쿨타임</h2><p class="got-t">${L[Math.floor(Math.random() * L.length)]}</p><p class="gift-cd">다음 떡국까지 <b id="gift-cd">${fmtClock(NewYear.giftWait())}</b></p>${NewYear.giftOn() ? `<p class="mute">지금 효과 중 · ${fmtClock(NewYear.giftLeft())} 남음</p>` : ''}
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    const tm = setInterval(() => { const el = box.querySelector('#gift-cd'); if (!el || !document.body.contains(el)) { clearInterval(tm); return; } const w = NewYear.giftWait(); el.textContent = fmtClock(w); if (w <= 0) { clearInterval(tm); closeModal(); ddeokGift(); } }, 500);
  }
  function santaGift(id) {
    if (!Winter.active()) return;
    if (Winter.takeGift()) { Sound.play('promote'); Game.apply(); hud(); got('<b>혼 수확 +10%</b> · 30분<br>호호호! 착한 차사에게 주는 선물이라네', { emo: '🎁', title: '산타의 선물!' }); return; }
    const L = ['🎅 호호호! 메리 크리스마스!', '🎅 저승에도 선물이 왔다네. 겨울 출석은 잊지 않았겠지?', '🎅 착한 차사에게는 팥죽 한 그릇을!', '🎅 눈꽃 백록은 내 순록의 친구라네'];
    const box = modal(`<div class="got"><div class="got-ic">⏳</div><h2>산타의 선물 쿨타임</h2><p class="got-t">${id === 'deer' ? '🦌 순록이 코를 킁킁거려요' : L[Math.floor(Math.random() * L.length)]}</p><p class="gift-cd">다음 선물까지 <b id="gift-cd">${fmtClock(Winter.giftWait())}</b></p>${Winter.giftOn() ? `<p class="mute">지금 받은 선물 효과: 혼 수확 +10% · ${fmtClock(Winter.giftLeft())} 남음</p>` : ''}</div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    const tm = setInterval(() => { const el = box.querySelector('#gift-cd'); if (!el || !document.body.contains(el)) { clearInterval(tm); return; } const w = Winter.giftWait(); el.textContent = fmtClock(w); if (w <= 0) { clearInterval(tm); closeModal(); santaGift(id); } }, 500);
  }
  function poi(id, i) {
    Sound.play('open');
    if (id === 'office') enterOffice();
    else if (id === 'docs') { claimDocs(); tutEv('docs'); }
    else if (id === 'clue') { if (Story.takeClue()) { Sound.play('promote'); toast('✦ 단서를 찾았다! 위쪽 퀘스트를 눌러 확인하세요', 3200); } }
    else if (id === 'prop') useProp(i);
    else if (id === 'shrine') offerModal();
    else if (id === 'tavern' || id === 'jumo') openLife('tavern');
    else if (id === 'elder') questModal();
    else if (id === 'boat') openLife('expe');
    else if (id === 'fisher') fishModal();
    else if (id === 'judge') { goTab('rank'); toast(Game.canTest() ? '판관: 승진할 수 있네! 승진 탭에서 승진하게' : `판관: 레벨 ${Game.nextRank() ? Game.nextRank().lv : '-'}이 되면 다시 오게`); }
    else if (id === 'santa' || id === 'deer') santaGift(id);
    else if (id === 'ddeok') ddeokGift();
    else if (id === 'rnpc' && i) rnpcModal(i);   // 지역 사람: 한마디 (오늘 지역 의뢰를 주는 사람이면 의뢰도) · 지역 도감 등록
    else if (id === 'rlm' && i) rlmModal(i.key);   // 지역 랜드마크: 이름 · 이야기 · 지역 도감 등록
    else if (id === 'rxhide' && i) rxHideGot(i.key);   // 숨은 장소: 계정당 1번
    else if (id === 'rxev' && i) rxEvModal(i.w);   // 지역 이벤트: 하루 몇 번
    else if (id === 'mudang') fortuneModal();
    else if (id === 'sansin') offerModal();
    else if (id === 'kkachi') mailOpen();
    else if (id === 'garden') openLife('garden');
    else if (id === 'gate') openLife('expe');
    else if (id === 'mtgate') enterRoom('mountain');
    else if (id === 'hellgate') enterRoom('hell');
    else if (id === 'stele') openLife('dex');
    else if (id === 'board') questModal();
    else if (id === 'merchant') merchantModal();
    else if (id === 'stall') { /* 노점 자리는 눌러도 아무 일 없음 (도깨비 상인은 상인을 눌러야) */ }
    else if (id === 'plot') {
      openLife('garden');
      if (i >= S().plots) { toast('잠긴 밭이에요. 옥으로 열 수 있어요'); return; }
      const st = Life.plotState(i);
      if (st.ready) { const n = Life.harvest(i); Life.qEvent('harvest'); Sound.play('collect', 2); got(`${st.f.name} ${n}송이 수확!`, { src: FIC(st.f.id, 3, 5), title: `${st.f.name} 수확!` }); renderLife($('#panel')); }
      else if (st.empty) lifeClick({ dataset: { plantpick: String(i) } });
      else speedUp('plot', i);
    }
  }
  // ===== 지역 의뢰 · 지역 도감 (BAL.mapsOn) =====
  const rFind = key => { for (let w = 0; w < WORLDS.length; w++) for (let i = 0; i < WORLDS[w].length; i++) { const L = WORLDS[w][i]; if (L && L.key === key) return { w, i, L }; } return null; };
  // 지역 사람 말투별 정해진 대사 (Rx.tone · 해요 yo · 하오 hao · 하게 hage · 반말 ban). {0}… 은 이름 · 개수 (번역 틀과 같은 모양)
  const TONE_L = {
    dayAsk: { yo: '「오늘도 작은 부탁 하나 들어줄래요?」', hao: '「오늘도 작은 부탁 하나 들어주시겠소?」', hage: '「오늘도 작은 부탁 하나 들어주겠나?」', ban: '「오늘도 작은 부탁 하나 들어줄래?」' },
    dayFull: { yo: '「오늘은 부탁할 게 없어요. 내일 또 와 주세요!」', hao: '「오늘은 부탁할 게 없소. 내일 또 들러 주시오.」', hage: '「오늘은 부탁할 게 없네. 내일 또 들르게나.」', ban: '「오늘은 부탁할 게 없어. 내일 또 와!」' },
    dayThx: { yo: '「오늘도 고마워요! 내일 또 봐요.」', hao: '「오늘도 고맙소. 내일 또 봅시다.」', hage: '「오늘도 고맙네. 내일 또 보세.」', ban: '「오늘도 고마워! 내일 또 봐.」' },
    recv: { yo: '「{0}, 잘 받았어요. 고마워요!」', hao: '「{0}, 잘 받았소. 고맙소.」', hage: '「{0}, 잘 받았네. 고맙네.」', ban: '「{0}, 잘 받았어. 고마워!」' },
    chAsk: { yo: '「{0}{~} {1}개만 구해 주세요. {2}에 있는 {3}에게 보내려고요.」', hao: '「{0}{~} {1}개만 구해 주시오. {2}에 있는 {3}에게 보내려 하오.」', hage: '「{0}{~} {1}개만 구해 주게. {2}에 있는 {3}에게 보내려고 하네.」', ban: '「{0}{~} {1}개만 구해 줘. {2}에 있는 {3}에게 보내려고.」' },
    chLast: { yo: '「마지막으로 {0}{~} {1}개만 구해 주세요. 그러면 『{2}』 이야기도 끝이에요.」', hao: '「마지막으로 {0}{~} {1}개만 구해 주시오. 그러면 『{2}』 이야기도 끝이오.」', hage: '「마지막으로 {0}{~} {1}개만 구해 주게. 그러면 『{2}』 이야기도 끝이라네.」', ban: '「마지막으로 {0}{~} {1}개만 구해 줘. 그러면 『{2}』 이야기도 끝이야.」' },
    chThx: { yo: '「잘 받았어요! {0}에게 전할게요.」', hao: '「잘 받았소! {0}에게 전하리다.」', hage: '「잘 받았네! {0}에게 전해 주지.」', ban: '「잘 받았어! {0}에게 전해 줄게.」' },
    chFin: { yo: '「덕분에 『{0}』 이야기가 끝났어요. 정말 고마워요!」', hao: '「덕분에 『{0}』 이야기가 끝났소. 참으로 고맙소.」', hage: '「덕분에 『{0}』 이야기가 끝났네. 정말 고맙네.」', ban: '「덕분에 『{0}』 이야기가 끝났어. 정말 고마워!」' },
  };
  const toneOf = (key, k) => (typeof Rx !== 'undefined' && Rx.tone ? Rx.tone(key, k) : 'yo');
  const toneL = (id, key, k, ...a) => TONE_L[id][toneOf(key, k)].replace(/\{(\d)\}\{~\}/g, (_, n) => a[n] + eul(a[n])).replace(/\{(\d)\}/g, (_, n) => a[n]);
  const rqTask = d => d.ev === 'wraith' ? `${Scene.wrName(d.L.wv)} ${d.need}마리 퇴치하기` : d.ev === 'tap' ? `${d.L.sname} 직접 눌러 ${d.need}개 거두기` : `${d.L.sname} ${d.need}개 거두기`;
  function rqRow() {
    if (!BAL.mapsOn) return ''; const q = Life.rqNow(), d = Life.rqDef(q); if (!q || !d) return '';
    const ok = q.have >= d.need;
    return `<div class="qrow pbox"><div class="info"><b>${rqTask(d)}</b> <span class="mute">${Math.min(q.have, d.need)}/${d.need}</span><div class="bar"><i style="width:${Math.min(100, (q.have / d.need) * 100)}%"></i></div></div>
      <button class="btn jade" data-rq="1" ${ok && !q.claimed ? '' : 'disabled'}>${q.claimed ? '완료' : `<img class="px" src="${IC('jade', 2)}">${Math.round(BAL.rqJade * Ret.wkMul(q.w))}`}</button></div>`;
  }
  function rqBind(box, again) {
    const b = box.querySelector('[data-rq]'); if (!b) return;
    // 한 번 누르면 바로 막음 (빠르게 두 번 누르면 두 번째가 보상 팝업을 의뢰 창으로 덮던 문제)
    b.onclick = () => { b.onclick = null; b.disabled = true; const r = Life.rqClaim(); if (r) { Sound.play('buy'); got(`지역 의뢰 완료! 옥 +${r.jade}${r.souls > 0 ? ` · 혼 +${fmt(r.souls)}` : ''}`, { ic: 'jade', then: again, actions: Ret.on() ? [{ label: '일일 퀘스트', cls: '', fn: () => goalModal('day') }] : [] }); } else again(); };
  }
  function rdexGot(id, name) { if (Life.rdexMark(id)) { Sound.play('collect', 2); if (BAL.mapsOn) rbanner('lm', name, /:lm$/.test(id) ? '랜드마크 발견 · 지역 도감 등록' : '지역 도감 등록'); else toast(`지역 도감 등록! ${name}`, 2600); if (!mtSeen().rdex) mtRdex = Date.now(); } }
  // ---------- 오래 즐기는 장치 (맵 대개편 · retain.js) : 지역 이름 연출 · 오늘의 목표 · 누적 출석 · 지역 업적 · 칭호 · 우두머리 원귀 · 복귀 선물 ----------
  // 지역 이름 연출: 처음 온 지역은 크게(세계 이름 + 지역 이름), 다시 오면 작게. 화면을 막지 않음(누르기 통과)
  let rbnKey = null, rbnT = 0, rbnBigEnd = 0; const rbnBoot = Date.now();
  function rbanner(kind, title, sub) {
    const st = $('#stage'); if (!st) return;
    if (parade) { paHold.push(['b', kind, title, sub]); return; }   // 백귀야행 동안은 화면 가운데를 가리지 않게 끝난 뒤에
    const big = kind === 'big' || kind === 'world', now = Date.now();
    if (!big && rbnBigEnd > now) { setTimeout(() => rbanner(kind, title, sub), rbnBigEnd - now + 150); return; }   // 지역 이름 · 세계 완주 연출이 떠 있는 동안 작은 연출(지역 혼 등록 등)이 덮지 않게 뒤로
    const old = $('#rbn'); if (old) old.remove(); clearTimeout(rbnT);
    const d = document.createElement('div'); d.id = 'rbn'; d.className = 'rbn ' + kind + ($('#modal').classList.contains('on') ? ' over' : '');
    d.innerHTML = `${sub ? `<small>${sub}</small>` : ''}<b>${title}</b>${kind === 'big' || kind === 'world' ? '<i></i>' : ''}`;
    st.appendChild(d); const ms = kind === 'big' ? 2600 : kind === 'world' ? 3200 : 1700; if (big) rbnBigEnd = now + ms + 400;
    if (kind === 'big' || kind === 'world') Sound.play('region'); else if (kind === 'lm' || kind === 'boss') Sound.play('open');
    rbnT = setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 400); }, ms);
  }
  function rbnTick() {
    if (!Ret.on()) { rbnKey = null; return; }
    const rn = regionNow(); const k = rn ? rn.key : null; if (k === rbnKey) return; if (rn && (Date.now() - rbnBoot < 4000 || parade || tower || Scene.inRoom() || Scene.inOffice() || !popFree())) return;   // 켜자마자는 불러오기 화면 · 오프라인 보상 창이 먼저 (그 뒤에 지역 이름)   // 창 · 연출이 끝난 뒤에
    const first = rbnKey === null; rbnKey = k; if (!rn) return;
    const v = Ret.visit(k); if (v === 2) rbanner('big', rn.L.name, WORLD_NAME[rn.w]); else if (!first) rbanner('small', rn.L.name);
  }
  const retRw = r => [r.jade ? `${RIC('jade')}옥 +${r.jade}` : '', r.tk ? `${RIC('tk')}소환권 +${r.tk}` : '', r.souls > 0 ? `${RIC('soul')}혼 +${fmt(r.souls)}` : ''].filter(Boolean).join('<br>');
  const GOAL_NAME = { att: '출석하기', quest: '일일 의뢰 끝내기', rq: '지역 의뢰 끝내기', nq: '지역 사람 부탁 들어주기', wr: '원귀 물리치기' };
  // 별 버튼 → 고르는 창 (일일 퀘스트 / 수집 / 퀘스트 목록) → 각 창. goalModal('day'|'star'|'ql') 은 바로 그 창, 인자 없으면 고르는 창
  function goalModal(tabIn) {
    if (!Ret.on()) return;
    if (tabIn === 'day') return dailyModal();
    if (tabIn === 'star' || tabIn === 'prog') return collectModal();
    if (tabIn === 'ql') return qlistModal();
    const row = (k, ic, name, sub, dot) => `<div class="qrow pbox gl-pick" data-gt="${k}"><img class="px" src="${IC(ic, 3)}" alt=""><div class="info"><b>${name}</b><small class="mute">${sub}</small></div>${dot ? '<i class="dot on"></i>' : ''}<button class="btn dark" data-gt2="${k}">보기</button></div>`;
    const G = Ret.goals(), d = G.filter(g => g[2] >= g[3]).length, rs = Ret.achReady().length, QI = qlInfo();
    const draw = () => `<h2>목표</h2><div class="gl-win gl-menu">${row('day', 'scroll', '일일 퀘스트', Ret.tgGot() ? '오늘 상자를 받았어요' : `오늘 할 일 ${d}/${G.length}`, Ret.dotDay())}${row('star', 'goal', '수집', rs ? `받을 별 ${rs}개` : Ret.titlePct() > 0 ? `지역 별 · 칭호 효과 +${Math.round(Ret.titlePct() * 100)}%` : '지역 별 · 칭호' /* 칭호가 없을 땐 +0% 를 보이지 않음 */, Ret.dotStar())}${row('ql', 'ledger', '퀘스트 목록', QI.n ? `받을 보상 ${QI.n}개` : '메인 · 일일 · 미진행', QI.n > 0)}</div><div class="acts"><button class="btn red" data-act="close">닫기</button></div>`;
    const box = modal(draw());
    box.querySelectorAll('[data-gt]').forEach(b => b.onclick = () => { Sound.play('tap'); const k = b.dataset.gt; closeModal(); setTimeout(() => goalModal(k), 0); });
  }
  // 일일 퀘스트: 누적 출석 한 줄 · 핵심 할 일 3개 · 보너스 상자 · 다음 목표 한 줄 · 테마 한 줄
  function dailyModal() {
    if (!Ret.on()) return;
    const draw = () => {
      const G = Ret.goals(), done = G.filter(g => g[2] >= g[3]).length, ready = Ret.tgReady(), got_ = Ret.tgGot();
      const ai = Ret.atInfo(), nx = ai && ai.next, wk = Ret.wkWorld();
      const ng = Ret.nextGoals().find(g => !g.done && g.k !== 'dex'), ngTxt = !ng ? '' : ng.k === 'reg' ? `${ng.name} 지역 별 ${ng.have}/${ng.need}` : ng.k === 'world' ? `${ng.name} 별 ${ng.have}/${ng.need}` : `다음 승진 ${ng.name} · Lv.${ng.have}/${ng.need}`;
      const body = (ai ? `<p class="mute gl-p gl-at">${ai.n ? (nx ? `누적 출석 ${ai.n}일 · 다음 보상까지 ${nx.at - ai.n}일` : `누적 출석 ${ai.n}일`) : '오늘 출석하면 누적 출석이 시작돼요'}</p>` : '')
        + G.map(g => `<div class="qrow pbox gl-row${g[2] >= g[3] ? ' ok' : ''}"><span class="gl-ck">${g[2] >= g[3] ? '<i></i>' : ''}</span><div class="info"><b>${GOAL_NAME[g[0]]}</b> <span class="mute">${Math.min(g[2], g[3])}/${g[3]}</span><div class="bar"><i style="width:${Math.min(100, g[2] / g[3] * 100)}%"></i></div></div>${g[2] < g[3] ? `<button class="btn dark" data-gg="${g[0]}">이동</button>` : ''}</div>`).join('')
        + `<div class="gl-box pbox${ready ? ' ready' : ''}${got_ ? ' got' : ''}"><img class="px" src="${toURL(Rx.chestImg(got_), 4)}" alt=""><div><b>오늘의 보너스 상자</b><small>${done}/${G.length} · ${RIC('jade')}옥 ${BAL.tgJade}${BAL.tgTk ? ` · ${RIC('tk')}소환권 ${BAL.tgTk}` : ''}${BAL.tgHrs ? ` · ${RIC('soul')}혼 ${BAL.tgHrs * 60}분치` : ''}</small></div><button class="btn ${ready ? 'red' : 'dark'}" id="gl-open" ${ready ? '' : 'disabled'}>${got_ ? '받았어요' : '상자 열기'}</button></div>`
        + (ngTxt ? `<p class="mute gl-p">다음 목표 · <b>${ngTxt}</b></p>` : '')
        + (wk >= 0 ? `<p class="mute gl-p">${Ret.wkOpen() ? `이번 주 테마 · ${WORLD_NAME[wk]} 지역 보상 ${BAL.wkMul}배` : `이번 주 테마 · ${WORLD_NAME[wk]} 지역 보상 ${BAL.wkMul}배 (${wk}환부터)`}</p>` : '');
      return `<h2>일일 퀘스트</h2><div class="gl-win gl-body">${body}</div><div class="acts"><button class="btn dark" id="gl-back">목표</button><button class="btn red" data-act="close">닫기</button></div>`;
    };
    const bind = box => {
      const o = box.querySelector('#gl-open'); if (o) o.onclick = () => { o.onclick = null; o.disabled = true; const r = Ret.tgClaim(); if (!r) return; Sound.play('promote'); render(); popBox(r); };
      box.querySelectorAll('[data-gg]').forEach(b => b.onclick = () => { closeModal(); const k = b.dataset.gg; if (k === 'att') attendModal(); else if (k === 'quest' || k === 'rq') questModal(); else if (k === 'nq') toast('머리 위에 ! 가 뜬 지역 사람에게 말을 걸어 보세요', 2600); else toast('원귀는 1~2분마다 나타나요. 눌러서 물리쳐 보세요', 2600); });
      const bk = box.querySelector('#gl-back'); if (bk) bk.onclick = () => { Sound.play('tap'); closeModal(); setTimeout(() => goalModal(), 0); };
    };
    bind(modal(draw()));
  }
  // 수집: 맨 위 '모두 받기' · 칭호 효과 한 줄 · 세계별 지역 별(지금 세계만 펼침) · 지역마다 진행 막대 + 다음 할 일 한 줄 + 이동 · 칭호
  const ACH_HOW = { dex: '지역 사람 · 원귀 · 랜드마크를 눌러 도감 채우기', soul: '그 지역 혼 거두기', hide: '구석의 반짝이는 곳 찾기', rq: '의뢰판에서 지역 의뢰 끝내기', boss: '금빛 우두머리 원귀 물리치기' };
  function collectModal() {
    if (!Ret.on()) return; const fold = {};
    const draw = () => {
      const rn = regionNow(), cw = rn ? rn.w : Math.min(WORLDS.length - 1, S().reborn || 0), ready = Ret.achReady(), tp = Math.round(Ret.titlePct() * 100), per = Math.round((BAL.titleBuff || 0) * 100);
      const ws = []; for (let w = 0; w < WORLDS.length; w++) if (Ret.regs(w).some(i => Game.mapCan(w, i))) ws.push(w); if (!ws.includes(cw)) ws.unshift(cw);
      ws.sort((x, y) => (x === cw ? -1 : y === cw ? 1 : x - y));
      const rows = w => Ret.regs(w).map(i => { const L = WORLDS[w][i], open = Game.mapCan(w, i), A = Ret.achList(w, i), d = A.filter(a => a[2]).length, need = Ret.achNeed(A), full = Ret.achFull(w, i), gotS = Ret.achGot(L.key), here = rn && rn.w === w && rn.i === i;
        const nx = A.find(a => !a[2]), act = !open || gotS ? '' : full ? `<button class="btn jade" data-ach="${w}|${i}"><img class="px" src="${IC('jade', 2)}">${BAL.raJade}</button>` : `<button class="btn dark" data-cgo="${w}|${i}">이동</button>`;
        return `<div class="qrow pbox gl-reg${open ? '' : ' lock'}${here ? ' here' : ''}${gotS ? ' ok' : ''}"><img class="px gl-star${gotS ? ' on' : ''}" src="${IC('goal', 2)}" alt=""><div class="info"><b>${open ? L.name : '???'}</b> <span class="mute">${!open ? '' : gotS ? '별 받음' : `${Math.min(d, need)}/${need}`}</span>${open && !gotS ? `<div class="bar"><i style="width:${Math.min(100, d / need * 100)}%"></i></div>${full ? '<small class="mute gl-nx">별을 받을 수 있어요!</small>' : nx ? `<small class="mute gl-nx">다음 · ${ACH_HOW[nx[0]]}</small>` : ''}` : ''}</div>${act}</div>`; }).join('');
      const top = ready.length ? `<div class="gl-box pbox ready gl-all"><img class="px" src="${IC('goal', 4)}" alt=""><div><b>받을 별 ${ready.length}개</b><small>${RIC('jade')}옥 ${ready.length * (BAL.raJade || 0)}</small></div><button class="btn red" id="gl-all">모두 받기</button></div>` : '';
      const tt = `<div class="gl-sec">칭호 <small class="mute">칭호 효과 · 혼 수입 +${tp}%</small></div><p class="mute gl-p">세계의 지역 별을 모두 모으면 칭호를 받아요 · 칭호마다 혼 수입 +${per}% (계속 적용)</p><div class="gl-tt">${RET_TITLE.map((t, w) => { const has = Ret.titles().includes(w), cur = Ret.titleNow() === t; return `<button class="gl-ttb${has ? '' : ' lock'}${cur ? ' on' : ''}" data-tt="${w}" ${has ? '' : 'disabled'}>${has ? t : '???'}<small>${WORLD_NAME[w]} · +${per}%</small></button>`; }).join('')}</div>`;
      const body = top + ws.map(w => { const openW = w === cw ? !fold[w] : !!fold[w], rdy = ready.some(x => x.w === w);
        return `<div class="qrow pbox mworld gl-wh${openW ? ' open' : ''}" data-gw="${w}"><div class="info"><b>${WORLD_NAME[w]}</b> <span class="mute">${w}환</span>${Ret.titles().includes(w) ? ` <span class="mute">「${RET_TITLE[w]}」</span>` : ''}${rdy ? '<i class="dot on"></i>' : ''}</div><span class="mcnt">${Ret.stars(w)}/${Ret.regs(w).length}</span></div>${openW ? rows(w) : ''}`; }).join('') + tt;
      return `<h2>수집</h2><div class="gl-win gl-body">${body}</div><div class="acts"><button class="btn dark" id="gl-back">목표</button><button class="btn red" data-act="close">닫기</button></div>`;
    };
    const re = () => bind(modalSwap(draw()));
    const bind = box => {
      box.querySelectorAll('[data-gw]').forEach(b => b.onclick = () => { const w = +b.dataset.gw; fold[w] = !fold[w]; Sound.play('tap'); re(); });
      box.querySelectorAll('[data-ach]').forEach(b => b.onclick = () => { b.onclick = null; b.disabled = true; const [w, i] = b.dataset.ach.split('|').map(Number), r = Ret.achClaim(w, i); if (!r) return; Sound.play('promote'); render(); popStar(WORLDS[w][i].name, r); });
      const al = box.querySelector('#gl-all'); if (al) al.onclick = () => { al.onclick = null; al.disabled = true; const r = Ret.achClaimAll(); if (!r) return; Sound.play('promote'); render(); popStarAll(r); };
      box.querySelectorAll('[data-cgo]').forEach(b => b.onclick = () => { const [w, i] = b.dataset.cgo.split('|').map(Number), rn = regionNow();
        if (!rn || rn.w !== w || rn.i !== i) { if (!Game.mapGo(w, i)) return; Sound.play('open'); closeModal(); render(); return; }
        const nx = Ret.achList(w, i).find(a => !a[2]); closeModal(); if (!nx) return;
        if (nx[0] === 'dex') rdexRegion(w, i); else if (nx[0] === 'rq') questModal(); else toast(ACH_HOW[nx[0]], 2600); });
      box.querySelectorAll('[data-tt]').forEach(b => b.onclick = () => { const w = +b.dataset.tt; if (Ret.titleSet(Ret.titleNow() === RET_TITLE[w] ? -1 : w)) { Sound.play('tap'); re(); } });
      const bk = box.querySelector('#gl-back'); if (bk) bk.onclick = () => { Sound.play('tap'); closeModal(); setTimeout(() => goalModal(), 0); };
    };
    bind(modal(draw()));
  }
  // ---------- 퀘스트 목록 (별 버튼 → 퀘스트 목록) : 메인 이야기 · 오늘 지나면 사라지는 것 · 계속 남는 것을 한 창에서. 보상은 원래 받던 함수 그대로(이중 지급 없음) ----------
  const qlSub = a => a.filter(Boolean).map(x => `<span>${x}</span>`).join(' · ');
  const qlRow = (name, cnt, pct, sub, btn, cls) => `<div class="qrow pbox ql-row${cls || ''}"><div class="info"><b>${name}</b>${cnt ? ` <span class="mute">${cnt}</span>` : ''}${pct >= 0 ? `<div class="bar"><i style="width:${Math.min(100, pct * 100)}%"></i></div>` : ''}${sub ? `<div class="mute ql-sub">${sub}</div>` : ''}</div>${btn || ''}</div>`;
  const qlGo = (w, i, k) => `<button class="btn dark" data-qgo="${w}|${i}|${k}">이동</button>`;
  const qlRwT = (jade, tk, hrs) => [jade ? `${RIC('jade')}옥 ${jade}` : '', tk ? `${RIC('tk')}소환권 ${tk}` : '', hrs ? `${RIC('soul')}혼 ${hrsLabel(hrs)}치` : ''].filter(Boolean).join(' ');
  const QL_HINT = { nq: '머리 위에 ! 가 뜬 지역 사람에게 말을 걸어 보세요', nqr: '부탁받은 일을 이 지역에서 마저 해 보세요', hide: '구석의 반짝이는 곳 찾기', ch: '특산물은 이 지역 땅에 가끔 반짝이며 떨어져요. 눌러서 주워요.' };
  function qlNq(st) {
    const f = rFind(st.key), rdy = st.st === 'ready', story = st.mode === 'story';
    const rw = story ? `<img class="px" src="${IC('jade', 2)}">${BAL.nqJade}${BAL.nqTk ? `<img class="px" src="${ticketIc(2)}">${BAL.nqTk}` : ''}` : `<img class="px" src="${IC('soul', 2)}">${hrsLabel(BAL.nqDayHrs)}`;
    return qlRow(nqTask(st), `${Math.min(st.have, st.n)}/${st.n}`, st.have / st.n, qlSub([story && !rdy ? '받은 부탁' : '', st.name, st.L.name, rdy ? '' : story ? qlRwT(BAL.nqJade, BAL.nqTk, 0) : qlRwT(0, 0, BAL.nqDayHrs)]), rdy ? `<button class="btn jade" data-nqc="${st.key}|${st.k}">${rw}</button>` : f ? qlGo(f.w, f.i, 'nqr') : '', rdy ? ' rdy' : '');
  }
  // 받을 수 있는 보상 수 (탭 · 메뉴 줄 빨간 점)
  function qlInfo() {
    if (!Ret.on()) return { main: 0, day: 0, run: 0, n: 0 };
    const c = Story.cur(), q = S().quest, nl = Life.nqList(), ch = typeof Rx !== 'undefined' ? Rx.chList() : [];
    const main = !c.end && c.intro && c.done ? 1 : 0;
    const day = (q && q.list ? q.list.filter(x => !x.claimed && x.have >= x.need).length + (!q.bonus && q.list.every(x => x.claimed) ? 1 : 0) : 0) + (Life.rqReady() ? 1 : 0) + nl.filter(x => x.mode === 'day' && x.st === 'ready').length;
    const run = nl.filter(x => x.mode === 'story' && x.st === 'ready').length + ch.filter(x => x.have >= x.need).length;
    return { main, day, run, n: main + day + run };
  }
  let qlTab = 'main';
  function qlistModal(tabIn) {
    if (!Ret.on()) return; if (tabIn === 'main' || tabIn === 'day' || tabIn === 'run') qlTab = tabIn; Life.ensure(); const fold = {};
    const main = () => {
      const c = Story.cur(); if (c.end) return `<p class="note">이야기를 끝까지 마쳤어요. 윤회하면 새 생이 이어져요.</p>`;
      const help = c.intro && !c.done ? questHelp(c.Q) : null;
      const btn = !c.intro ? `<button class="btn red" data-qlm="intro">이야기 보기</button>` : c.done ? `<button class="btn jade" data-qlm="claim">보상 받기</button>` : help ? `<button class="btn dark" data-qlm="go">이동</button>` : '';
      return `<div class="gl-sec">제 ${c.ch + 1}장 · ${c.C.title}</div>${c.q ? `<p class="mute gl-p">이 장에서 끝낸 퀘스트 ${c.q}개</p>` : ''}`
        + c.C.quests.map((q, i) => i < c.q ? '' : i === c.q ? qlRow(q.t, `${fmt(Math.min(c.have, c.need))}/${fmt(c.need)}`, c.have / c.need, `<span>보상: ${Story.rewardText(q.r)}</span>`, btn, c.done ? ' rdy' : '') + (help ? `<div class="q-help ql-help"><span>${help[0]}</span></div>` : '')
          : qlRow(q.t, '', -1, `<span>보상: ${Story.rewardText(q.r)}</span>`, '', ' ql-next')).join('')
        + `<p class="note">화면 위 퀘스트 막대와 같은 이야기 퀘스트예요. 하나를 끝내면 다음 퀘스트가 이어져요.</p>`;
    };
    const day = () => {
      const q = S().quest, all = q.list.every(x => x.claimed), left = 86400 - Math.floor((Date.now() + 9 * 3600e3) / 1000) % 86400, [a, b] = Life.nqToday(), nl = Life.nqList().filter(x => x.mode === 'day');
      const rq = rqRow(), rd = rq ? Life.rqDef(Life.rqNow()) : null, evN = typeof Rx !== 'undefined' ? BAL.revDay || 0 : 0, ev = evN ? evN - Rx.evLeft() : 0;
      return `<p class="mute gl-p gl-at"><span>오늘이 지나면 사라져요 · 남은 시간</span> <b>${hrsLabel(Math.max(60, left) / 3600)}</b></p><div class="gl-sec">일일 의뢰</div>`
        + q.list.map((x, i) => { const P = QUEST_POOL.find(p => p.id === x.id), ok = x.have >= x.need; return `<div class="qrow pbox ql-row${ok && !x.claimed ? ' rdy' : ''}"><div class="info"><b>${P.name}</b> <span class="mute">${x.have}/${x.need}</span><div class="bar"><i style="width:${Math.min(100, (x.have / x.need) * 100)}%"></i></div></div><button class="btn jade" data-q="${i}" ${ok && !x.claimed ? '' : 'disabled'}>${x.claimed ? '완료' : `<img class="px" src="${IC('jade', 2)}">${P.jade}`}</button></div>`; }).join('')
        + `<div class="qrow pbox ql-row"><div class="info"><b>모든 의뢰 완료 보너스</b></div><button class="btn red" data-qb="1" ${all && !q.bonus ? '' : 'disabled'}>${q.bonus ? '받음' : `옥 ${BAL.QUEST_BONUS}`}</button></div>`
        + (rq ? `<div class="gl-sec">지역 의뢰 <small class="mute">${rd.giver ? `${rd.giver[4]}의 부탁` : rd.L.name}</small></div>${rq}` : '')
        + `<div class="gl-sec">이웃의 하루 부탁 <small class="mute">오늘 ${a}/${b}</small></div>${nl.length ? nl.map(qlNq).join('') : `<p class="note">${b && a >= b ? '오늘 하루 부탁은 다 들어줬어요. 내일 또 와요' : '이야기 부탁을 마친 지역 사람에게 다시 말을 걸면 하루 부탁을 받을 수 있어요.'}</p>`}`
        + (evN ? `<div class="gl-sec">지역 이벤트 <small class="mute">오늘 ${ev}/${evN}</small></div>${qlRow('지역의 작은 사건 함께하기', `${ev}/${evN}`, ev / evN, qlSub([qlRwT(BAL.revJade, 0, BAL.revHrs)]), ev >= evN ? '<button class="btn dark" disabled>완료</button>' : '', ev >= evN ? ' ok' : '')}<p class="note">지역을 다니다 보면 가끔 작은 사건이 생겨요. 눌러서 함께해요.</p>` : '');
    };
    const run = () => {
      const rn = regionNow(), cw = rn ? rn.w : Math.min(WORLDS.length - 1, S().reborn || 0), rx = typeof Rx !== 'undefined'; let any = 0;
      const ws = []; for (let w = 0; w < WORLDS.length; w++) if (Ret.regs(w).some(i => Game.mapCan(w, i))) ws.push(w);
      ws.sort((x, y) => (x === cw ? -1 : y === cw ? 1 : x - y));
      const body = ws.map(w => {
        const c = rx ? Rx.chState(w) : null; let n = 0, rdy = 0, h = '';
        if (c && !c.done && c.open) { n++; const ok = c.have >= c.need; if (ok) rdy = 1;
          h += qlRow(`${chSp(c)} 전해 주기`, `${Math.min(c.have, c.need)}/${c.need}`, c.have / c.need, qlSub(['이어지는 부탁', `${c.title} ${c.s + 1}/${c.n}`, c.L.name]), ok ? `<button class="btn jade" data-chg="${w}"><img class="px" src="${IC('jade', 2)}">${(BAL.chStepJade || 0) + (c.last ? BAL.chJade || 0 : 0)}${c.last && BAL.chTk ? `<img class="px" src="${ticketIc(2)}">${BAL.chTk}` : ''}</button>` : qlGo(w, c.i, 'ch'), ok ? ' rdy' : ''); }
        const here = rn && rn.w === w ? rn.i : -1;
        Ret.regs(w).filter(i => Game.mapCan(w, i)).sort((x, y) => (x === here ? -1 : y === here ? 1 : x - y)).forEach(i => {
          const L = WORLDS[w][i]; let nw = 0;
          (L.npcs || []).forEach((m, k) => { if (!m[6]) return; const st = Life.nqState(L.key, k); if (!st || st.mode !== 'story') return; if (st.st === 'new') nw++; else if (st.st === 'run' || st.st === 'ready') { h += qlNq(st); n++; if (st.st === 'ready') rdy = 1; } });
          if (nw) { h += qlRow(nw > 1 ? `아직 안 받은 이야기 부탁 ${nw}개` : '아직 안 받은 이야기 부탁', '', -1, qlSub([L.name, qlRwT(BAL.nqJade, BAL.nqTk, 0)]), qlGo(w, i, 'nq')); n += nw; }
          if (rx && !Rx.hideHas(L.key)) { h += qlRow('숨은 장소 찾기', '', -1, qlSub([L.name, qlRwT(BAL.rhJade, BAL.rhTk, BAL.rhHrs)]), qlGo(w, i, 'hide')); n++; }
        });
        if (!n) return ''; any += n; const openW = w === cw ? !fold[w] : !!fold[w];
        return `<div class="qrow pbox mworld gl-wh${openW ? ' open' : ''}" data-gw="${w}"><div class="info"><b>${WORLD_NAME[w]}</b> <span class="mute">${w}환</span>${rdy ? '<i class="dot on"></i>' : ''}</div><span class="mcnt">${n}</span></div>${openW ? h : ''}`;
      }).join('');
      return `<p class="mute gl-p">아직 끝내지 않은 퀘스트예요. 날이 바뀌어도 남아 있어요.</p>${any ? body : '<p class="note">남은 퀘스트가 없어요. 모두 끝냈어요!</p>'}`;
    };
    const draw = () => { const I = qlInfo();
      return `<h2>퀘스트 목록</h2><div class="subtabs ql-tabs">${[['main', '메인'], ['day', '일일'], ['run', '미진행']].map(([k, n]) => `<button data-qlt="${k}" class="${qlTab === k ? 'on' : ''}">${n}${I[k] ? '<i class="dot on"></i>' : ''}</button>`).join('')}</div><div class="gl-win gl-body ql-body">${qlTab === 'main' ? main() : qlTab === 'day' ? day() : run()}</div><div class="acts"><button class="btn dark" id="gl-back">목표</button><button class="btn red" data-act="close">닫기</button></div>`; };
    const re = () => bind(modalSwap(draw())), again = () => qlistModal();
    const bind = box => {
      box.querySelectorAll('[data-qlt]').forEach(b => b.onclick = () => { if (qlTab === b.dataset.qlt) return; qlTab = b.dataset.qlt; Sound.play('tap'); re(); });
      box.querySelectorAll('[data-gw]').forEach(b => b.onclick = () => { const w = +b.dataset.gw; fold[w] = !fold[w]; Sound.play('tap'); re(); });
      box.querySelectorAll('[data-qlm]').forEach(b => b.onclick = () => { b.onclick = null; b.disabled = true; const k = b.dataset.qlm, c = Story.cur(); closeModal(); if (c.end) return; if (k === 'go') questGo(c.Q); else storyTap(); });   // 보상 · 이야기 보기는 퀘스트 막대를 누른 것과 같은 길
      box.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { b.onclick = null; b.disabled = true; const j = Life.qClaim(+b.dataset.q); if (j) { Sound.play('buy'); got(`의뢰 완료! 옥 +${j}`, { ic: 'jade', then: again }); } else re(); });
      const bb = box.querySelector('[data-qb]'); if (bb) bb.onclick = () => { bb.onclick = null; bb.disabled = true; const j = Life.qBonus(); if (j) { Sound.play('promote'); const qd = Decor.grantQuest(); got(`오늘 의뢰를 모두 끝냈다! 옥 +${j}${qd ? ` · 🏮 의뢰 보상 소품 「${qd.name}」` : ''}`, { ic: 'jade', then: again }); } else re(); };
      rqBind(box, again); nqBind(box, again); chBind(box, again);
      box.querySelectorAll('[data-qgo]').forEach(b => b.onclick = () => { const [w, i, k] = b.dataset.qgo.split('|'), rn = regionNow();
        if (!rn || rn.w !== +w || rn.i !== +i) { if (!Game.mapGo(+w, +i)) return; Sound.play('open'); closeModal(); render(); return; }
        closeModal(); toast(QL_HINT[k], 2600); });
      const bk = box.querySelector('#gl-back'); if (bk) bk.onclick = () => { Sound.play('tap'); closeModal(); setTimeout(() => goalModal(), 0); };
    };
    bind(modal(draw()));
  }
  // 보상 팝업들 (실제 보상 + 시험용 미리보기가 같은 글을 씀)
  const chestArt = () => `<img class="px" src="${toURL(Rx.chestImg(true), 5)}" alt="">`, starArt = () => `<img class="px" src="${IC('goal', 6)}" alt="">`;
  const popBox = r => got(retRw(r), { art: chestArt(), title: '오늘의 보너스 상자!', then: () => goalModal('day') });
  const popStarAll = r => got(`지역 별 ${r.n}개 획득!<br>${retRw(r)}${r.titles.length ? `<br>${r.titles.map(t => `칭호 「${t.name}」 획득!`).join('<br>')}<br><small>칭호 효과 · 혼 수입 +${Math.round(Ret.titlePct() * 100)}%</small>` : ''}`, { art: starArt(), title: '수집 보상!', then: () => { if (r.titles.length) worldDone(r.titles[r.titles.length - 1]); else goalModal('star'); } });
  const popStar = (name, r) => got(`${name} 지역 별 획득!<br>${retRw(r)}`, { art: starArt(), title: '수집 보상!', then: () => { if (r.title) worldDone(r.title); else goalModal('star'); } });
  const popNw = (name, r) => gotQ(`우두머리 ${name} 퇴치 완료!<br>${retRw(r)}<br><small>오늘 남은 우두머리 ${Ret.nwLeft()}마리</small>`, { ic: 'jade', title: '우두머리 원귀 퇴치!' });
  const popStreak = m => gotQ(`누적 출석 ${m.n}일째 기념 보상이에요!<br>${retRw(m)}`, { ic: 'jade', title: `누적 출석 ${m.m}일 달성!` });
  const popCb = (cb, amt) => gotQ(`${cb.days}일 만이에요! 기다리고 있었어요.<br>${retRw(cb)}${amt > 0 ? `<br><small>자리를 비운 동안 졸개들이 거둔 혼</small> <small>${fmt(amt)}</small>` : ''}<br><small>일일 퀘스트도 확인해 보세요</small>`, { art: chestArt(), title: '돌아온 걸 환영해요!', actions: [{ label: '일일 퀘스트', cls: '', fn: () => goalModal('day') }] });
  // 시험 페이지용 미리보기 (보상 없음)
  function retDemo(k) {
    if (k === 'news') return newsGuide(0);
    const r = { jade: 20, tk: 1, souls: 123456 }, rn = regionNow();
    if (k === 'attend') attendModal(); else if (k === 'set') settings(); else if (k === 'box') popBox(r); else if (k === 'star') popStar(rn ? rn.L.name : '', r);
    else if (k === 'title') worldDone({ w: 5, name: RET_TITLE[5] }); else if (k === 'cb') popCb(Object.assign({ days: 4 }, r), 5e6); else if (k === 'nw') popNw(rn ? Scene.wrName(rn.L.wv) : '', r);
    else if (k === 'big' && rn) rbanner('big', rn.L.name, WORLD_NAME[rn.w]); else if (k === 'small' && rn) rbanner('small', rn.L.name); else if (k === 'boss') bossBanner(); else if (k === 'lm' && rn) rbanner('lm', rn.L.lmName || rn.L.name, '랜드마크 발견 · 지역 도감 등록');
    else if (k === 'world') rbanner('world', `${WORLD_NAME[5]} 완주!`, '세계 완주'); else if (k === 'rqdone') rbanner('lm', '지역 의뢰 완료!', '의뢰판에서 보상을 받아요');
  }
  // 세계 완주 연출: 지역 별 9개 → 칭호
  function worldDone(t) { rbanner('world', `${WORLD_NAME[t.w]} 완주!`, '세계 완주'); setTimeout(() => got(`칭호 「${t.name}」 획득!<br><small>혼 수입 +${Math.round((BAL.titleBuff || 0) * 100)}% (계속 적용) · 지금 칭호 효과 +${Math.round(Ret.titlePct() * 100)}%</small><br><small>내 정보에서 이름 옆에 보여요</small>`, { art: `<img class="px" src="${IC('goal', 6)}" alt="">`, title: `${WORLD_NAME[t.w]} 완주!` }), 1400); }
  // 낚시 항목 (도전 ▾ 묶음 안): 낚시는 처음부터 할 수 있어서 늘 보임 (BAL.fishBtn 0 이면 숨김) · 안내가 끝난 뒤 오늘 던질 횟수가 남았거나 전설 출몰 중이면 빨간 점
  // 전설 출몰 중에는 낚시 항목과 닫힌 도전 버튼 아래에 '전설 출몰' 꼬리표 (백귀야행 '진행 중' 꼬리표와 같은 모양) · 끝나면 바로 사라짐
  function fishHud() {
    const b = $('#btn-fish'); if (!b) return; const on = !!BAL.fishBtn; b.style.display = on ? '' : 'none';
    const g = $('#g-chal'), live = on && S().tut === 'done' && FishEv.on() && FishEv.live(), tag = live ? '전설 출몰' : ''; if (g) g.classList.toggle('live', live);
    let ct = $('#chal-t'); if (g && live && !ct) { ct = document.createElement('small'); ct.id = 'chal-t'; g.querySelector('.mg-btn').insertBefore(ct, g.querySelector('.mg-btn > .dot')); }
    if (ct && ct.textContent !== tag) ct.textContent = tag; const ft = $('#fish-t'); if (ft && ft.textContent !== tag) ft.textContent = tag;
    if (!on) return; b.querySelector('.dot').classList.toggle('on', S().tut === 'done' && (Fish.left() > 0 || live)); b.classList.toggle('active', live);
  }
  let goalWas = null;
  function goalHud() {
    const b = $('#btn-goal'); if (!b) return; const on = Ret.on() && S().tut === 'done' && ((S().rank || 0) >= 1 || (S().reborn || 0) > 0 || Game.festLeft() <= 0); /* 처음 10분(입문 축제)엔 튜토리얼 · 축제에 집중하도록 숨김 */ b.style.display = on ? '' : 'none'; document.body.classList.toggle('mx', !!BAL.mapsOn);
    if (!Ret.on() && $('#modal.on .gl-win')) closeModal();   // 게임 중 대개편을 끄면 열려 있던 목표 창도 닫음
    if (!on) return; const G = Ret.goals(), d = G.filter(g => g[2] >= g[3]).length, t = Ret.tgGot() ? '' : `${d}/${G.length}`, e = $('#goal-t');
    { const rr = Life.rqReady(), tr = Ret.tgReady(); if (goalWas && popFree()) { if (rr && !goalWas.rr) rbanner('lm', '지역 의뢰 완료!', '의뢰판에서 보상을 받아요'); else if (tr && !goalWas.tr) rbanner('lm', '일일 퀘스트 달성!', '별 버튼에서 보너스 상자를 열어요'); } if (!goalWas || popFree()) goalWas = { rr, tr }; }
    if (e.textContent !== t) e.textContent = t; b.querySelector('.dot').classList.toggle('on', Ret.dot());
  }
  function bossBanner() { const rn = regionNow(); if (rn) rbanner('boss', `우두머리 ${Scene.wrName(rn.L.wv)}`, '우두머리 원귀 출현!'); }
  // 지역 사람 부탁 (npcq.js · Life.nq*): 지역 사람 창 · 게시판에 같은 의뢰 줄 모양으로
  function nqTask(st) {
    const L = st.L; if (st.t === 'give') return `${L.npcs[st.q.to][4]}에게 ${st.q.item} 전해 주기`;
    if (st.t === 'look') return `${L.lmName} 살펴보기`;
    if (st.t === 'wraith') return `${Scene.wrName(L.wv)} ${st.n}마리 퇴치하기`;
    return st.t === 'tap' ? `${L.sname} 직접 눌러 ${st.n}개 거두기` : `${L.sname} ${st.n}개 거두기`;
  }
  function nqRow(st, who) {
    const rw = st.mode === 'story' ? `<img class="px" src="${IC('jade', 2)}">${BAL.nqJade}${BAL.nqTk ? `<img class="px" src="${ticketIc(2)}">${BAL.nqTk}` : ''}` : `<img class="px" src="${IC('soul', 2)}">${hrsLabel(BAL.nqDayHrs)}`;
    const btn = st.st === 'new' ? `<button class="btn red" data-nqa="${st.key}|${st.k}">들어줄게요</button>` : st.st === 'ready' ? `<button class="btn jade" data-nqc="${st.key}|${st.k}">${rw}</button>`
      : st.st === 'run' ? `<button class="btn jade" disabled>${rw}</button>` : `<button class="btn dark" disabled>완료</button>`;
    return `<div class="qrow pbox"><div class="info"><b>${nqTask(st)}</b> <span class="mute">${Math.min(st.have, st.n)}/${st.n}</span><div class="bar"><i style="width:${Math.min(100, (st.have / st.n) * 100)}%"></i></div>${who ? `<div class="mute" style="font-size:10px;margin-top:3px"><span>${st.name}</span> · <span>${st.L.name}</span></div>` : ''}</div>${btn}</div>`;
  }
  function nqBind(box, again) {
    box.querySelectorAll('[data-nqa]').forEach(b => b.onclick = () => { b.onclick = null; b.disabled = true; const [key, k] = b.dataset.nqa.split('|'); const m0 = (Life.nqState(key, +k) || {}).mode; if (Life.nqAccept(key, +k)) { Sound.play('open'); if (Ret.on()) toast('부탁을 받았어요 · 퀘스트 목록에 추가', 3200, [{ label: '퀘스트 목록', cls: '', fn: () => qlistModal(m0 === 'story' ? 'run' : 'day') }]); else toast('부탁을 받았어요', 2000); } again(); });
    box.querySelectorAll('[data-nqc]').forEach(b => b.onclick = () => { b.onclick = null; b.disabled = true; const [key, k] = b.dataset.nqc.split('|'), st = Life.nqState(key, +k), r = Life.nqClaim(key, +k); if (!r) return again();
      Sound.play(r.story ? 'promote' : 'buy');
      if (r.story) got(`${st.q.thx}<br>${r.tk ? `부탁 완료! 옥 +${r.jade} · 소환권 +${r.tk}` : `부탁 완료! 옥 +${r.jade}`}`, { ic: 'jade', then: again });
      else got(`${toneL('dayThx', key, +k)}<br>부탁 완료! 혼 +${fmt(r.souls)}`, { ic: 'soul', then: again }); });
  }
  function rnpcModal(i) {
    const f = rFind(i.key), L = f && f.L;
    if (L && i.k != null) rdexGot(L.key + ':n' + regionNpcIdx(L, i.k), i.name);
    const q = L ? Life.rqNow() : null, d = Life.rqDef(q), giver = !!(d && q.key === L.key && L.rq[2] === i.k && !q.claimed);
    const dv = L && i.k != null ? Life.nqTalk(L.key, i.k) : null;   // 물건을 받을 사람이면 전해짐
    if (dv) { Sound.play('collect', 2); toast(`전해 줬어요! ${dv.from}에게 알려 주세요`, 2600); }
    const st = L && i.k != null ? Life.nqState(L.key, i.k) : null;
    let line = giver ? d.line : i.line, nqh = '';
    if (dv) line = toneL('recv', L.key, i.k, dv.item);
    else if (st) {
      if (st.mode === 'story' && st.st !== 'done') line = st.q.ask;
      else if (st.mode === 'day' && (st.st === 'new' || st.st === 'run' || st.st === 'ready')) line = toneL('dayAsk', L.key, i.k);
      else if (st.mode === 'day' && st.st === 'full') line = toneL('dayFull', L.key, i.k);
      const [a, b] = Life.nqToday();
      nqh = `<div class="ph"><h3>부탁</h3><span class="sub">${st.mode === 'story' ? '한 번뿐인 부탁' : `오늘 ${a}/${b}`}</span></div>` + (st.st === 'full' ? `<p class="note">오늘 하루 부탁은 다 들어줬어요. 내일 또 와요</p>` : nqRow(st));
    }
    const ch = L && i.k != null && typeof Rx !== 'undefined' ? Rx.chAt(L.key, i.k) : null; let chh = '';   // 이어지는 부탁 (세계마다 지역 순서대로)
    if (ch) { if (!dv && !giver && !(st && st.mode === 'story' && st.st !== 'done')) line = chAsk(ch);
      chh = `<div class="ph"><h3>이어지는 부탁</h3><span class="sub">${ch.title} ${ch.s + 1}/${ch.n}</span></div>${chRow(ch)}<p class="note">특산물은 이 지역 땅에 가끔 반짝이며 떨어져요. 눌러서 주워요.</p>`; }
    const box = modal(`<div class="rm-npc"><img class="px" src="${toURL(i.img, 4)}"><div><h2>${i.name}</h2><p>${line}</p></div></div>${giver ? `<div class="ph"><h3>지역 의뢰</h3><span class="sub">하루 1번</span></div>${rqRow()}` : ''}${nqh}${chh}<div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    rqBind(box, () => {});
    nqBind(box, () => rnpcModal(i));
    chBind(box, () => rnpcModal(i));
  }
  function rlmModal(key) {
    const f = rFind(key); if (!f || !f.L.lmName) return; const L = f.L;
    rdexGot(L.key + ':lm', L.lmName);
    const who = Life.nqLook(key); if (who) { Sound.play('collect', 2); toast(`살펴봤어요! ${who}에게 알려 주세요`, 2600); }
    const art = Scene.rdexArt(f.w, f.i, 'lm');
    modal(`<div class="pinfo dexinfo">${art ? `<img class="px" src="${toURL(art, 2)}" style="max-height:120px;max-width:100%">` : ''}<h2>${L.lmName}</h2><p class="lore">${L.lmLore}</p><div class="dexmeta"><span>📍 ${L.name}</span></div></div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
  }
  // ---------- 지역 콘텐츠 (대개편 3차 · regionx.js): 숨은 장소 · 지역 이벤트 · 이어지는 부탁 ----------
  const rxRw = r => [r.jade ? `옥 +${r.jade}` : '', r.souls > 0 ? `혼 +${fmt(r.souls)}` : '', r.tk ? `소환권 +${r.tk}` : ''].filter(Boolean).join(' · ');
  function rxHideGot(key) {
    if (visiting || typeof Rx === 'undefined') return; const f = rFind(key), r = Rx.hideFind(key); if (!f || !r) return;
    Sound.play('promote'); got(`숨은 장소를 찾았어요!<br><span>${f.L.name}</span><br>${rxRw(r)}`, { ic: 'jade' });
  }
  function rxEvModal(w) {
    if (visiting || typeof Rx === 'undefined') return; const d = Rx.evDef(w), left = Rx.evLeft(), art = Scene.rxEvArt ? Scene.rxEvArt(w) : null;
    const box = modal(`<div class="rm-npc">${art ? `<img class="px" src="${toURL(art, 2)}">` : ''}<div><h2>${d.name}</h2><p>${d.line}</p></div></div><div class="ph"><h3>지역 이벤트</h3><span class="sub">오늘 ${BAL.revDay - left}/${BAL.revDay}</span></div>
      <p class="note">지역마다 가끔 작은 사건이 생겨요. 하루 ${BAL.revDay}번까지 함께할 수 있어요. 보상: 혼 ${hrsLabel(BAL.revHrs)}치 · 옥 ${BAL.revJade}</p>
      <div class="acts"><button class="btn red" data-rxe="1" ${left ? '' : 'disabled'}>${left ? d.btn : '오늘은 다 했어요'}</button><button class="btn dark" data-act="close">닫기</button></div>`);
    const b = box.querySelector('[data-rxe]'); if (b) b.onclick = () => { b.onclick = null; b.disabled = true; const r = Rx.evClaim(); closeModal(); if (!r) return; Scene.rxEvDone(); Sound.play('promote'); got(`${d.thx}<br>${rxRw(r)}`, { ic: 'soul' }); };
  }
  const chSp = c => (RX_SP[c.key] || [''])[0];
  const chAsk = c => c.last ? toneL('chLast', c.key, 0, chSp(c), c.need, c.title) : toneL('chAsk', c.key, 0, chSp(c), c.need, c.next.name, c.next.npcs[0][4]);
  function chRow(c, who) {
    const ok = c.have >= c.need, rw = `<img class="px" src="${IC('jade', 2)}">${(BAL.chStepJade || 0) + (c.last ? BAL.chJade || 0 : 0)}${c.last && BAL.chTk ? `<img class="px" src="${ticketIc(2)}">${BAL.chTk}` : ''}`;
    return `<div class="qrow pbox"><div class="info"><b>${chSp(c)} 전해 주기</b> <span class="mute">${Math.min(c.have, c.need)}/${c.need}</span><div class="bar"><i style="width:${Math.min(100, (c.have / c.need) * 100)}%"></i></div>${who ? `<div class="mute" style="font-size:10px;margin-top:3px"><span>${c.giver[4]}</span> · <span>${c.L.name}</span></div>` : ''}</div><button class="btn jade" data-chg="${c.w}" ${ok ? '' : 'disabled'}>${rw}</button></div>`;
  }
  function chBind(box, again) {
    box.querySelectorAll('[data-chg]').forEach(b => b.onclick = () => { b.onclick = null; b.disabled = true; const r = Rx.chGive(+b.dataset.chg); if (!r) return again();
      Sound.play('promote'); const c = r.c, thx = c.last ? toneL('chFin', c.key, 0, c.title) : toneL('chThx', c.key, 0, c.next.npcs[0][4]);
      got(`${thx}<br>이어지는 부탁 ${r.step}/${r.n}! 옥 +${r.jade}`, { ic: 'jade', then: r.fin ? () => got(`${c.title} 완주!<br>${rxRw(r.fin)}`, { ic: 'jade', then: again }) : again }); });
  }
  function chHtml() {
    if (!BAL.mapsOn || typeof Rx === 'undefined') return ''; const list = Rx.chList(); if (!list.length) return '';
    return `<div class="ph" style="margin-top:12px"><h3>이어지는 부탁</h3></div>${list.map(c => chRow(c, 1)).join('')}<p class="note">세계마다 지역 순서대로 이어지는 부탁이에요. 지역 첫 사람에게 그 지역 특산물을 모아 가면 다음 지역으로 이어지고, 끝까지 마치면 한 번 보상을 받아요 (옥 ${BAL.chJade} · 소환권 ${BAL.chTk}장).</p>`;
  }
  function nqHtml() {
    if (!BAL.mapsOn || typeof WORLDS === 'undefined') return ''; const list = Life.nqList(), [a, b] = Life.nqToday();
    return `<div class="ph" style="margin-top:12px"><h3>이웃의 하루 부탁</h3><span class="sub">오늘 ${a}/${b}</span></div>${list.map(st => nqRow(st, 1)).join('')}<p class="note">머리 위에 느낌표가 뜬 지역 사람은 부탁이 있어요. 사람마다 이야기 부탁은 한 번, 그 뒤로는 하루 부탁을 매일 ${b}번까지 들어줄 수 있어요.</p>`;
  }
  // 지역 도감: 세계마다 지역 줄 (누르면 그 지역 칸들) · 다 모으면 보상
  function rdexWorlds() { const s = S(); return WORLDS.map((W, w) => w).filter(w => w === 0 || (s.reborn || 0) >= w || WORLDS[w].some(L => L && Life.rdexCount(L)[0] > 0)); }
  // 지역 혼령 (혼령 도감 · mapsOn): 세계 줄(지나온 지역 목록과 같은 접기) → 지역마다 그 지역 혼 칸
  let rsdOpenW = null;
  const RSIC = (L, known, sc = 4) => { const k = 'rs' + L.key + known + sc; if (urls[k]) return urls[k]; let c = SP.soulx(L.soul, 1, 0); if (!known) { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const g = d.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a2444'; g.fillRect(0, 0, d.width, d.height); c = d; } return (urls[k] = toURL(c, sc)); };
  function rsdWorlds() { const s = S(); return WORLDS.map((W, w) => w).filter(w => w === 0 || (s.reborn || 0) >= w || WORLDS[w].some(L => L && Life.rsdHas(L.key))); }
  function rsdHtml() {
    if (!BAL.mapsOn || typeof WORLDS === 'undefined' || !Life.rsdHas) return '';
    if (!rsdOpenW) { const p = Game.mapPos ? Game.mapPos() : { w: 0 }; rsdOpenW = { [p.w]: 1 }; }
    const ws = rsdWorlds(), regsOf = w => WORLDS[w].filter(L => L && L.soul), tot = ws.reduce((a, w) => a + regsOf(w).length, 0), n = ws.reduce((a, w) => a + regsOf(w).filter(L => Life.rsdHas(L.key)).length, 0);
    return `<div class="ph" style="margin-top:14px"><h3>지역 혼령</h3><span class="sub">${n}/${tot}종 · 혼 수확 +${+(Life.rsdBonus() * 100).toFixed(1)}%</span></div>` + ws.map(w => { const regs = regsOf(w), open = !!rsdOpenW[w];
      return `<div class="qrow pbox mworld${open ? ' open' : ''}" data-rsw="${w}"><div class="info"><b>${WORLD_NAME[w] || ''}</b> <span class="mute">${w}환</span></div><span class="mcnt">${regs.filter(L => Life.rsdHas(L.key)).length}/${regs.length}</span></div>`
        + (open ? `<div class="dex" style="margin:8px 0 4px">${regs.map(L => { const c = Life.rsdCount(L.key); return `<div class="pbox ${c ? '' : 'unk'}" data-rsi="${L.key}"><img class="px" src="${RSIC(L, !!c)}"><b>${c ? L.sname : '???'}</b><small>${L.name}</small></div>`; }).join('')}</div>` : ''); }).join('')
      + `<p class="note">지역마다 그 지역에만 떠다니는 혼이 있어요. 그 지역에서 처음 거두면 지역 혼령에 올라요 (1종마다 혼 수확 +${+(BAL.rsdB * 100).toFixed(1)}%).</p>`;
  }
  function rsdInfo(key) {
    let w = 0, L = null; WORLDS.forEach((W, k) => W.forEach(x => { if (x && x.key === key) { w = k; L = x; } })); if (!L) return; const c = Life.rsdCount(key);
    dxInfoBox(RSIC(L, !!c, 6), !!c, c ? L.sname : '???', '', c ? `${L.name}에만 떠다니는 혼이에요.` : '아직 만나지 못한 혼령이에요.', [['나오는 곳', `${L.name} · ${WORLD_NAME[w] || ''}`], c && ['거둔 수', fmt(c)], ['수집 효과', `혼 수확 +${pctS(BAL.rsdB)}%`]], c ? '' : `${L.name}에서 혼을 거두면 만날 수 있어요.`); return;
    modal(`<div class="pinfo dexinfo"><img class="px" src="${RSIC(L, !!c, 6)}" style="height:96px"><h2>${c ? L.sname : '???'}</h2>
      <p class="lore">${c ? `${L.name}에만 떠다니는 혼이에요.` : '아직 만나지 못한 혼령이에요.'}</p>
      <div class="dexmeta"><span>📍 ${L.name}</span><span>${WORLD_NAME[w] || ''}</span>${c ? `<span>거둔 수 ${fmt(c)}개</span>` : ''}</div>
      <p class="mute" style="font-size:11px">${c ? `도감 보너스 혼 수확 +${+(BAL.rsdB * 100).toFixed(1)}%` : `${L.name}에서 혼을 거두면 만날 수 있어요. 처음 거두면 혼 수확 +${+(BAL.rsdB * 100).toFixed(1)}%`}</p></div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
  }
  function rdexHtml() {
    if (!BAL.mapsOn || typeof WORLDS === 'undefined') return '';
    return rdexWorlds().map(w => { const regs = WORLDS[w].map((L, i) => ({ L, i })).filter(x => x.L);
      const tot = regs.reduce((a, x) => a + Life.rdexCount(x.L)[0], 0), all = regs.reduce((a, x) => a + Life.rdexCount(x.L)[1], 0);
      return `<div class="ph" style="margin-top:14px"><h3>지역 도감 · ${WORLD_NAME[w] || ''}</h3><span class="sub">${tot}/${all}</span></div>` + regs.map(({ L, i }) => { const [a, b] = Life.rdexCount(L), done = Life.rdexDone(L.key), full = a >= b;
        return `<div class="qrow pbox" data-rdx="${w}_${i}"><div class="info"><b>${L.name}</b> <span class="mute">${a}/${b}</span><div class="bar"><i style="width:${Math.min(100, (a / b) * 100)}%"></i></div></div>
          <button class="btn jade" data-rdc="${w}_${i}" ${full && !done ? '' : 'disabled'}>${done ? '받음' : `<img class="px" src="${IC('jade', 2)}">${BAL.rdexJade}`}</button></div>`; }).join(''); }).join('')
      + `<p class="note">지역 사람에게 말을 걸고, 원귀를 퇴치하고, 큰 랜드마크를 누르면 지역 도감에 올라요. 한 지역을 다 모으면 한 번 보상을 받아요 (옥 ${BAL.rdexJade} · 혼 ${hrsLabel(BAL.rdexHrs)}치).</p><p class="note">지역 특산물을 처음 줍거나 구석에 숨은 상자를 찾아도 지역 도감에 올라요.</p>`;
  }
  // 지나온 지역 다시 가기: HUD 지역 이름을 누르면 열려요 (지난 환 세계는 전부, 지금 세계는 지금 계급까지)
  function mapCapTxt(c) { const p = c * 100; return p >= 99.5 ? '100' : p >= 10 ? String(Math.round(p)) : p >= 1 ? p.toFixed(1) : p >= 0.01 ? p.toFixed(2) : '0.01'; }
  let mapOpenW = null;   // 지나온 지역 목록: 펼친 세계들 (창을 열 때마다 지금 있는 세계만 펼침)
  function mapRows() {
    const c = Game.mapCur(), at = Game.mapPos(), rows = [];
    if (!mapOpenW) mapOpenW = { [at.w]: 1, [c.w]: 1 };
    for (let w = 0; w <= c.w; w++) {   // 위에서 아래로 0환 → 지금 환, 세계 안은 첫 계급 → 마지막 계급
      const regs = REGIONS.map((_, i) => i).filter(i => Game.mapCan(w, i)); if (!regs.length) continue;
      const open = !!mapOpenW[w], hereW = at.w === w;
      rows.push(`<div class="qrow pbox mworld${open ? ' open' : ''}" data-mw="${w}"><div class="info"><b>${WORLD_NAME[w] || ''}</b> <span class="mute">${w}환</span>${hereW ? ' <span class="mute mhere">지금 여기</span>' : ''}</div><span class="mcnt">${regs.length}/${REGIONS.length}</span></div>`);
      if (!open) continue;
      regs.forEach(i => { const L = WORLDS[w][i], name = L ? L.name : REGIONS[i].name, here = at.w === w && at.i === i, home = c.w === w && c.i === i, cap = Game.walkMulAt ? Game.walkMulAt(w, i) : Game.mapCapAt(w, i);
        const dex = L && Life.rdexCount(L);
        const progress = dex && dex[1] ? `<div class="map-progress">도감 ${dex[0]}/${dex[1]}${dex[0] === dex[1] && !Life.rdexDone(L.key) ? ' · 보상 가능' : ''}</div>` : '';
        rows.push(`<div class="qrow pbox mreg"><div class="info"><b>${name}</b>${home ? ' <span class="mute">내 자리</span>' : ''}<div class="mute" style="font-size:10px;margin-top:3px">${cap < 1 ? `혼 거두기 ${mapCapTxt(cap)}%` : '혼 거두기 그대로'}</div>${progress}</div><button class="btn ${home ? 'jade' : 'red'}" data-mgo="${w}_${i}" ${here ? 'disabled' : ''}>${here ? '지금 여기' : home ? '돌아가기' : '이동'}</button></div>`); });
    }
    return `<div class="ph"><h3>지나온 지역</h3><button class="btn dark" data-atlas>지도</button>${at.visit ? `<button class="btn jade home-fast" data-mgo="${c.w}_${c.i}">내 근무지로 복귀</button>` : ''}</div><div class="mlist">${rows.join('')}</div><p class="note">지나온 지역에 다시 가서 지역 도감과 지역 의뢰를 할 수 있어요. 낮은 지역에서는 혼을 그 지역 계급 · 환만큼만 거둬요. 오프라인 수입은 그대로예요.</p>`;
  }
  function mapGoBind(box, done) {
    box.querySelector('[data-atlas]').onclick = () => { done(); journey('map'); };
    box.querySelectorAll('[data-mgo]').forEach(b => b.onclick = () => { const [w, i] = b.dataset.mgo.split('_').map(Number); if (!Game.mapGo(w, i)) return; Sound.play('open'); done(); render(); });
    box.querySelectorAll('[data-mw]').forEach(r => r.onclick = () => { const w = +r.dataset.mw; mapOpenW[w] = mapOpenW[w] ? 0 : 1; Sound.play('tap');
      const t = document.createElement('div'); t.innerHTML = mapRows(); const nl = t.querySelector('.mlist'), ol = box.querySelector('.mlist'); if (nl && ol) ol.replaceWith(nl); mapGoBind(box, done); });
  }
  // 처음 열 때 지금 있는 세계 줄이 보이게 (아래로 갈수록 높은 환이라 스크롤을 내려 줌)
  function mapScrollHere(root) {
    const at = Game.mapPos(), hw = root.querySelector(`.mworld[data-mw="${at.w}"]`); if (!hw) return;
    let sc = hw.parentElement; while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    if (!sc || sc === document.body) return;
    sc.scrollTop += hw.getBoundingClientRect().top - sc.getBoundingClientRect().top - 44;
  }
  function mapModal() {
    if (!BAL.mapsOn || typeof WORLDS === 'undefined') return;
    mapOpenW = null;
    const box = modal(`${mapRows()}<div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    mapGoBind(box, closeModal);
    mapScrollHere(box);
  }
  // 지역 이름표를 누르면 바로 밑에 펼쳐지는 목록 (같은 목록 줄 · 화면 밖으로 안 나가고 길면 스크롤)
  const mapDropOk = () => !!BAL.mapsOn && !visiting && !parade && !document.body.classList.contains('parading') && !document.body.classList.contains('ui-off') && !document.body.classList.contains('in-office-t') && typeof WORLDS !== 'undefined';
  function mapDropClose() { const d = $('#rgdrop'); if (d) d.remove(); $('#region').classList.remove('open'); }
  function mapDrop() {
    { const rb = $('#rbn'); if (rb) rb.remove(); }   // 지역 이름 · 등록 연출이 목록 위에 겹치지 않게
    if ($('#rgdrop')) { mapDropClose(); return; }
    const e = $('#region'), r = e.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, w = Math.min(340, vw - 16), top = Math.round(r.bottom + 8);
    const d = document.createElement('div'); d.id = 'rgdrop'; d.className = 'mbox pbox rgdrop';
    d.style.cssText = `left:${Math.round(Math.max(8, Math.min(r.left, vw - w - 8)))}px;top:${top}px;width:${w}px;max-height:${Math.max(160, Math.min(vh - 12, ($('#tabs') && $('#tabs').getBoundingClientRect().top > top ? $('#tabs').getBoundingClientRect().top - 8 : vh - 12)) - top)}px`;   // 아래 탭을 덮지 않게
    mapOpenW = null; d.innerHTML = mapRows(); document.body.appendChild(d); e.classList.add('open');
    mapGoBind(d, mapDropClose); mapScrollHere(d);
  }
  // ---------- 도감 (맵 대개편 · 수집 화면): 위 요약 카드(수집률 · 수집 효과) → 종류 탭 → 칸 ----------
  let dexCat = 'sp';
  const spVis = () => { const s = S(); return SPECIALS.filter(p => !p.ev || evSeen(p.ev) || s.dex[p.i]); };
  const pctS = v => +(v * 100).toFixed(1);
  const dxBar = (a, b) => `<div class="dxbar"><i style="width:${b ? Math.min(100, (a / b) * 100) : 0}%"></i></div>`;
  function dexSum() {
    const s = S(), sp = spVis(), spN = sp.filter(p => s.dex[p.i]).length;
    const rw = rsdWorlds(), rsL = rw.flatMap(w => WORLDS[w].filter(L => L && L.soul)), rsN = rsL.filter(L => Life.rsdHas(L.key)).length;
    let rdN = 0, rdT = 0, rdC = 0; rdexWorlds().forEach(w => WORLDS[w].forEach(L => { if (!L) return; const [a, b] = Life.rdexCount(L); rdN += a; rdT += b; if (a >= b && !Life.rdexDone(L.key)) rdC++; }));
    const rsB = Life.rsdBonus ? Life.rsdBonus() : 0, spB = Life.dexBonus() - rsB;
    return { spN, spT: sp.length, rsN, rsT: rsL.length, rdN, rdT, rdC, spB, rsB };
  }
  // 칸 하나: 받침(소켓) 안에 그림 · 이름 · 작은 수량 (모르는 칸은 실루엣 · 다 모은 칸은 금테)
  const dxCell = (attr, src, name, sm, st) => `<div class="pbox dxc ${st}" ${attr}><span class="dxs"><img class="px" src="${src}"></span><b>${name}</b><small>${sm}</small>${st === 'star' ? '<i class="dxst"></i>' : ''}</div>`;
  function dexHtml() {
    const s = S(), d = dexSum(), n = d.spN + d.rsN + d.rdN, t = d.spT + d.rsT + d.rdT, pc = t ? Math.floor((n / t) * 100) : 0;
    let h = `<div class="dxsum pbox"><div class="dxpct"><b>${pc}%</b><small>수집률</small></div><div class="dxsi">
      <div class="dxh"><span>도감 수집</span><em>${fmt(n)}/${fmt(t)}</em></div>${dxBar(n, t)}
      <div class="dxeff"><span>수집 효과</span><b>혼 수확 +${pctS(d.spB + d.rsB)}%</b></div></div></div>`;
    const cats = [['sp', '혼령 도감', `${d.spN}/${d.spT}`, 0], ['rs', '지역 혼령', `${d.rsN}/${d.rsT}`, 0], ['rd', '지역 도감', `${d.rdN}/${d.rdT}`, d.rdC]];
    h += `<div class="subtabs dxcat">${cats.map(([k, nm, c, al]) => `<button data-dcat="${k}" class="${dexCat === k ? 'on' : ''}"><span>${nm}</span><small>${c}</small><i class="dot${al ? ' on' : ''}"></i></button>`).join('')}</div>`;
    if (dexCat === 'sp') {
      h += `<div class="dxset pbox"><div class="info"><b>혼령 도감</b><small>처음 거두면 혼 수확 +2% · 10마리 모으면 +1% 더</small></div><em>+${pctS(d.spB)}%</em></div>`
        + `<div class="dex dxg">${spVis().map(p => { const c = s.dex[p.i] || 0; return dxCell(`data-dexi="${p.i}"`, SPIC(p.i, !!c), c ? p.name : '???', c ? `×${fmt(c)}` : p.ev ? (p.ev === 'n27' ? '새해 이벤트' : '겨울 이벤트') : regionName(p.region), c >= 10 ? 'star' : c ? 'got' : 'unk'); }).join('')}</div>`
        + `<p class="note">특별한 혼령은 아주 가끔 나타나요 (귀한 인연을 올리면 더 자주). 근무지마다 나오는 혼령이 달라요.</p>`;
    } else if (dexCat === 'rs') {
      if (!rsdOpenW) { const p = Game.mapPos ? Game.mapPos() : { w: 0 }; rsdOpenW = { [p.w]: 1 }; }
      h += `<div class="dxset pbox"><div class="info"><b>지역 혼령</b><small>지역마다 처음 거두면 혼 수확 +${pctS(BAL.rsdB)}%</small></div><em>+${pctS(d.rsB)}%</em></div>`
        + rsdWorlds().map(w => { const regs = WORLDS[w].filter(L => L && L.soul), a = regs.filter(L => Life.rsdHas(L.key)).length, open = !!rsdOpenW[w];
          return `<div class="qrow pbox mworld dxw${open ? ' open' : ''}" data-rsw="${w}"><div class="info"><b>${WORLD_NAME[w] || ''}</b> <span class="mute">${w}환</span>${dxBar(a, regs.length)}</div><span class="mcnt">${a}/${regs.length}</span></div>`
            + (open ? `<div class="dex dxg">${regs.map(L => { const c = Life.rsdCount(L.key); return dxCell(`data-rsi="${L.key}"`, RSIC(L, !!c), c ? L.sname : '???', L.name, c ? 'got' : 'unk'); }).join('')}</div>` : ''); }).join('')
        + `<p class="note">지역마다 그 지역에만 떠다니는 혼이 있어요. 지나온 지역에 다시 가서 모을 수 있어요.</p>`;
    } else {
      h += `<div class="dxset pbox"><div class="info"><b>지역 도감</b><small>한 지역을 다 모으면 옥 ${BAL.rdexJade} · 혼 ${hrsLabel(BAL.rdexHrs)}치 (한 번)</small></div><em>${d.rdC ? `<span class="dxnew">받을 보상 ${d.rdC}</span>` : ''}</em></div>`
        + rdexWorlds().map(w => { const regs = WORLDS[w].map((L, i) => ({ L, i })).filter(x => x.L);
          const tot = regs.reduce((a, x) => a + Life.rdexCount(x.L)[0], 0), all = regs.reduce((a, x) => a + Life.rdexCount(x.L)[1], 0), fin = regs.filter(x => Life.rdexDone(x.L.key)).length;
          return `<div class="ph dxwh"><h3>${WORLD_NAME[w] || ''}</h3><span class="sub">${fin}/${regs.length}곳 완성 · ${tot}/${all}</span></div>` + regs.map(({ L, i }) => { const [a, b] = Life.rdexCount(L), done = Life.rdexDone(L.key), full = a >= b;
            return `<div class="qrow pbox dxr${full && !done ? ' can' : done ? ' done' : ''}" data-rdx="${w}_${i}"><div class="info"><b>${L.name}</b> <span class="mute">${a}/${b}</span>${dxBar(a, b)}</div>
              <button class="btn ${full && !done ? 'red' : 'jade'}" data-rdc="${w}_${i}" ${full && !done ? '' : 'disabled'}>${done ? '받음' : full ? '받기' : `<img class="px" src="${IC('jade', 2)}">${BAL.rdexJade}`}</button></div>`; }).join(''); }).join('')
        + `<p class="note">지역 사람에게 말을 걸고, 원귀를 퇴치하고, 큰 랜드마크를 누르면 지역 도감에 올라요. 지역 특산물을 처음 줍거나 구석에 숨은 상자를 찾아도 올라요.</p>`;
    }
    return h;
  }
  // 도감 상세 창 (맵 대개편): 빛나는 받침 위 큰 그림 · 이름 · 이야기 · 정보 표
  function dxInfoBox(src, known, name, desc, lore, rows, foot) {
    modal(`<div class="pinfo dexinfo dxinfo"><div class="dxart ${known ? '' : 'unk'}"><img class="px" src="${src}"></div><h2>${name}</h2>${desc ? `<p class="mute">${desc}</p>` : ''}<p class="lore">${lore}</p>
      <div class="dxtbl">${rows.filter(Boolean).map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>${foot ? `<p class="mute dxft">${foot}</p>` : ''}</div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
  }
  function rdexClaimGo(w, i, again) { const r = Life.rdexClaim(w, i); if (r) { Sound.play('promote'); got(`${WORLDS[w][i].name} 도감 완성! 옥 +${r.jade}${r.souls > 0 ? ` · 혼 +${fmt(r.souls)}` : ''}`, { ic: 'jade', then: again }); } else again(); }
  function rdexRegion(w, i) {
    const L = WORLDS[w][i]; if (!L) return;
    const cells = regionDexList(L).map(e => { const has = Life.rdexHas(e.id), name = e.kind === 'w' ? Scene.wrName(L.wv) : e.kind === 'lm' ? L.lmName : e.kind === 'sp' ? RX_SP[L.key][0] : e.kind === 'h' ? '숨은 상자' : L.npcs[e.k][4], cat = e.kind === 'w' ? '원귀' : e.kind === 'lm' ? '랜드마크' : e.kind === 'sp' ? '특산물' : e.kind === 'h' ? '숨은 장소' : '지역 사람';
      const art = Scene.rdexArt(w, i, e.kind, e.k); let src = '';
      if (art) { if (has) src = toURL(art, e.kind === 'lm' ? 1 : 3); else { const c = document.createElement('canvas'); c.width = art.width; c.height = art.height; const x = c.getContext('2d'); x.drawImage(art, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#2a2440'; x.fillRect(0, 0, c.width, c.height); src = toURL(c, e.kind === 'lm' ? 1 : 3); } }
      return `<div class="pbox dxc ${has ? 'got' : 'unk'}${e.kind === 'lm' ? ' lm' : ''}"><span class="dxs"><img class="px" src="${src}"></span><b>${has ? name : '???'}</b><small>${cat}</small></div>`; }).join('');
    const [a, b] = Life.rdexCount(L), done = Life.rdexDone(L.key);
    const box = modal(`<h2>${L.name}</h2><div class="dxrh"><span>${a}/${b}</span>${dxBar(a, b)}</div><p class="mute" style="font-size:11px">${done ? '완성 보상을 받았어요' : `다 모으면 옥 ${BAL.rdexJade} · 혼 ${hrsLabel(BAL.rdexHrs)}치`}</p><div class="dex dxg dxm">${cells}</div>
      <div class="acts">${!done && a >= b ? `<button class="btn red" data-rdc2="1">완성 보상 받기</button>` : ''}<button class="btn dark" data-act="close">닫기</button></div>`);
    const c = box.querySelector('[data-rdc2]'); if (c) c.onclick = () => { c.onclick = null; c.disabled = true; rdexClaimGo(w, i, () => { rdexRegion(w, i); if (sub === 'dex') renderLife($('#panel')); }); };
  }
  function questModal() {
    Life.ensure();
    const q = S().quest, all = q.list.every(x => x.claimed);
    const box = modal(`<h2>오늘의 의뢰</h2><p>게시판에 붙은 저승 의뢰예요. 매일 새로 바뀌어요.</p>
      ${q.list.map((x, i) => { const P = QUEST_POOL.find(p => p.id === x.id), ok = x.have >= x.need; return `<div class="qrow pbox"><div class="info"><b>${P.name}</b> <span class="mute">${x.have}/${x.need}</span><div class="bar"><i style="width:${Math.min(100, (x.have / x.need) * 100)}%"></i></div></div>
        <button class="btn jade" data-q="${i}" ${ok && !x.claimed ? '' : 'disabled'}>${x.claimed ? '완료' : `<img class="px" src="${IC('jade', 2)}">${P.jade}`}</button></div>`; }).join('')}
      <div class="qrow pbox"><div class="info"><b>모든 의뢰 완료 보너스</b></div><button class="btn red" data-qb="1" ${all && !q.bonus ? '' : 'disabled'}>${q.bonus ? '받음' : `옥 ${BAL.QUEST_BONUS}`}</button></div>${(() => { const rq = rqRow(); if (!rq) return ''; const d = Life.rqDef(Life.rqNow()); return `<div class="ph" style="margin-top:12px"><h3>지역 의뢰</h3><span class="sub">${d.giver ? `${d.giver[4]}의 부탁` : d.L.name}</span></div>${rq}`; })()}${nqHtml()}${chHtml()}
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    rqBind(box, questModal); nqBind(box, questModal); chBind(box, questModal);
    box.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const j = Life.qClaim(+b.dataset.q); if (j) { Sound.play('buy'); got(`의뢰 완료! 옥 +${j}`, { ic: 'jade', then: questModal }); } else questModal(); });
    const bb = box.querySelector('[data-qb]'); if (bb) bb.onclick = () => { const j = Life.qBonus(); if (j) { Sound.play('promote'); const qd = Decor.grantQuest(); got(`오늘 의뢰를 모두 끝냈다! 옥 +${j}${qd ? ` · 🏮 의뢰 보상 소품 「${qd.name}」` : ''}`, { ic: 'jade', then: questModal }); } else questModal(); };
  }
  function merchantModal() {
    if (!Life.merchantHere()) { toast('도깨비 상인은 지금 없어요. 가끔 마을에 들러요'); return; }
    const m = S().merchant, left = (m.until - Date.now()) / 1000;
    const box = modal(`<h2>👺 도깨비 상인</h2><p>"헤헤, 좋은 물건 있어! 금방 떠날 거야." <span class="mute">(${fmtTime(left)} 남음)</span></p>
      ${m.offers.map(id => { const o = MERCHANT_POOL.find(x => x.id === id), pr = Life.offerPrice(o), sold = m.bought.includes(id), ok = pr.jade ? S().jade >= pr.jade : S().souls >= pr.soul;
        return `<div class="offer pbox"><div class="info"><b>${o.name}</b></div><button class="btn ${pr.jade ? 'jade' : ''}" data-buyo="${id}" ${sold ? 'disabled' : !ok ? `data-short="${pr.jade ? 'jade' : 'souls'}"` : ''}>${sold ? '구매함' : `<img class="px" src="${IC(pr.jade ? 'jade' : 'soul', 2)}">${fmt(pr.jade || pr.soul)}`}</button></div>`; }).join('')}
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-buyo]').forEach(b => b.onclick = () => { const o = MERCHANT_POOL.find(x => x.id === b.dataset.buyo), pr = Life.offerPrice(o); closeModal();
      askBuy('도깨비 상인', `${o.name}${eul(o.name)} 살까요?`, pr.jade || 0, pr.soul || 0, () => { if (Life.merchantBuy(o.id)) { Sound.play('buy'); got('거래 완료!', { emo: '👺' }); } else { Sound.play('no'); toast(pr.jade ? '옥이 부족해요' : '혼이 부족해요'); } merchantModal(); }, merchantModal); });
  }
  // ---------- 생활: 꽃밭 · 주막 · 파견 · 도감 ----------
  const fname = id => FLOWERS.find(f => f.id === id).name;
  function lifeSignature() {
    const s = S(), a = Life.alerts();
    return JSON.stringify([sub, s.plots, s.garden.map((p, i) => { const st = Life.plotState(i); return st.empty ? 0 : st.ready ? 9 : st.stage + 1; }), s.expe.map(x => Life.expeLeft(x) <= 0), s.seeds, s.flowers, s.jade, Game.minions(), s.rank, Object.keys(s.dex).length,
      FLOWERS.map(f => f.soul ? s.souls >= Life.seedSoulCost(f) : s.jade >= f.jade), a.brew]);
  }
  function lifeTick() {
    document.querySelectorAll('[data-left-plot]').forEach(e => { const st = Life.plotState(+e.dataset.leftPlot); if (!st.empty) e.textContent = st.ready ? '다 자랐어요!' : fmtTime(st.left); });
    document.querySelectorAll('[data-left-expe]').forEach(e => { const x = S().expe[+e.dataset.leftExpe]; if (x) { const l = Life.expeLeft(x); e.textContent = l > 0 ? fmtTime(l) + ' 남음' : '돌아왔어요!'; } });
    document.querySelectorAll('[data-left-buff]').forEach(e => { e.textContent = fmtClock(Life.buffLeft(e.dataset.leftBuff)); });
    const al = Life.alerts();
    ['garden', 'expe'].forEach(k => { const d = $('#sd-' + k); if (d) d.classList.toggle('on', al[k]); });
    const d = $('#sd-tavern'); if (d) d.classList.toggle('on', al.brew);
    const dd = $('#sd-dex'); if (dd) dd.classList.toggle('on', !!BAL.mapsOn && Life.rdexReady());
    if (performance.now() - lifeT > 900) { lifeT = performance.now(); const sg = lifeSignature(); if (sg !== lifeSig) renderLife($('#panel')); }
  }
  function journey(page) {
    if (visiting || parade || tower || tutEl || mtEl) return;
    if (sheetOpen()) closeSheet();
    Journey.open(page, { modal, close: closeModal, sprite: SPIC, toast, action: k => {
      if (k === 'refresh') { render(); hud(); }
      else if (k === 'fish') fishModal();
      else if (k === 'tower') towerAsk();
      else enterRoom(k);
    } });
  }
  function renderLife(P) {
    Life.ensure(); lifeSig = lifeSignature();
    const s = S(), segs = [['garden', '꽃밭'], ['tavern', '주막'], ['expe', '파견'], ['dex', '도감']];
    let h = `<div class="subtabs">${segs.map(([k, n]) => `<button data-sub="${k}" class="${sub === k ? 'on' : ''}">${n}<i class="dot" id="sd-${k}"></i></button>`).join('')}</div>`;
    if (sub === 'garden') {
      h += `<div class="inv pbox">${FLOWERS.map(f => `<div><img class="px" src="${FIC(f.id)}"><span>${f.name}</span><small>씨앗 ${s.seeds[f.id] || 0} · 꽃 ${s.flowers[f.id] || 0}</small></div>`).join('')}</div>`;
      h += `<div class="plots">` + [0, 1, 2, 3, 4, 5].map(i => {
        if (i >= s.plots) return `<div class="plot pbox locked"><div class="lock">🔒</div><small>밭 ${i + 1}</small>${i === s.plots ? `<button class="btn jade" data-unlock="1" ${s.jade >= PLOT_COST[i] ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">${PLOT_COST[i]}</button>` : '<small class="mute">앞 밭 먼저</small>'}</div>`;
        const st = Life.plotState(i);
        if (st.empty) return `<div class="plot pbox"><img class="px" src="${toURL(SP.plant(-1, {}, 'soil'), 4)}"><small>빈 밭</small><button class="btn" data-plantpick="${i}">심기</button></div>`;
        return `<div class="plot pbox ${st.ready ? 'ready' : ''}"><img class="px" src="${FIC(st.f.id, st.stage, 4)}"><small>${st.f.name}</small>${st.ready ? `<button class="btn red" data-harvest="${i}">수확</button>` : `<button class="btn sk" data-skip="plot:${i}"><span data-left-plot="${i}">${fmtTime(st.left)}</span> ⏩</button>`}</div>`;
      }).join('') + `</div>`;
      h += `<div class="sec">씨앗 가게</div>` + FLOWERS.map(f => {
        const c = f.soul ? Life.seedSoulCost(f) : f.jade, ok = f.soul ? s.souls >= c : s.jade >= c;
        return `<div class="row pbox"><div class="ic"><img class="px" src="${FIC(f.id, 3, 3)}"></div><div class="info"><div class="nm">${f.name} 씨앗</div><div class="ds">${f.desc} · 자라는 데 <b>${fmtTime(f.grow)}</b> · 꽃 ${f.yield[0]}~${f.yield[1]}송이</div></div>
          <button class="btn ${f.soul ? '' : 'jade'}" data-seed="${f.id}" ${ok ? '' : `data-short="${f.soul ? 'souls' : 'jade'}"`}><span class="c"><img class="px" src="${IC(f.soul ? 'soul' : 'jade', 2)}">${fmt(c)}</span><span class="l">1개</span></button></div>`;
      }).join('') + `<p class="note">꽃은 게임을 꺼 둬도 자라요. 혼불꽃·생사화 씨앗은 파견에서도 얻을 수 있어요.</p>`;
    } else if (sub === 'tavern') {
      const bs = ['value', 'spawn', 'fight'].filter(k => Life.buffLeft(k) > 0);
      h += `<div class="buffbox pbox">${bs.length ? bs.map(k => `<div><b>${BUFF_NAME[k]}</b> 효과 중 <span data-left-buff="${k}">${fmtClock(Life.buffLeft(k))}</span></div>`).join('') : '<span class="mute">지금 마신 탕약이 없어요. 꽃을 모아 달여 보세요.</span>'}</div>`;
      h += RECIPES.map(r => { const ok = Life.canBrew(r); return `<div class="row pbox"><div class="ic"><img class="px" src="${IC('br_' + r.id, 3)}"></div><div class="info"><div class="nm">${r.name}</div><div class="ds">${r.desc}</div>
        <div class="need">${Object.entries(r.need).map(([k, v]) => `<span class="${(s.flowers[k] || 0) >= v ? 'ok' : ''}"><img class="px" src="${FIC(k)}">${fname(k)} ${s.flowers[k] || 0}/${v}</span>`).join('')}</div></div>
        <button class="btn red" data-brew="${r.id}" ${ok ? '' : 'disabled'}>달이기</button></div>`; }).join('');
      h += `<p class="note">같은 탕약을 또 마시면 시간이 늘어나요 (최대 4시간). 혼불주는 원귀 퇴치 화력이 3배!</p>`;
    } else if (sub === 'expe') {
      h += `<div class="ph"><h3>졸개 파견</h3><span class="sub">파견 칸 ${s.expe.length}/${Life.slots()} · 보유 졸개 ${Game.minions()}명</span></div>`;
      { const sc = Life.slotCost(), ex = s.expeSlots || 0; h += `<div class="row pbox ${sc ? '' : 'maxed'}"><div class="ic"><img class="px" src="${IC('jade', 3)}"></div><div class="info"><div class="nm">파견 칸 늘리기<small>${Math.min(ex, Life.SLOT_JADE.length)}/${Life.SLOT_JADE.length}</small></div><div class="ds">옥으로 파견 칸을 영구히 1칸 늘려요</div></div>${sc ? `<button class="btn jade" data-slot="1" ${s.jade >= sc ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">${sc}</button>` : '<button class="btn" disabled>MAX</button>'}</div>`; }
      h += s.expe.map((x, i) => { const E = EXPEDITIONS.find(e => e.id === x.id), l = Life.expeLeft(x); return `<div class="row pbox"><div class="ic"><img class="px" src="${IC('minion', 3)}"></div><div class="info"><div class="nm">${E.name}</div><div class="ds" data-left-expe="${i}">${l > 0 ? fmtTime(l) + ' 남음' : '돌아왔어요!'}</div></div>
        ${l > 0 ? `<button class="btn sk" data-skip="expe:${i}">⏩ 단축</button>` : `<button class="btn red" data-claim="${i}">보상 받기</button>`}</div>`; }).join('');
      h += `<div class="sec">순찰지</div>` + EXPEDITIONS.map(E => {
        const lockR = s.rank < E.rank, lockM = Game.minions() < E.minion, full = s.expe.length >= Life.slots(), tl = Life.expeTodayLeft(E.id), done = tl <= 0;
        const rw = [...Object.entries(E.seed).map(([k, v]) => `${fname(k)} 씨앗 ${v}`), E.jade ? `옥 ${E.jade}` : '', `${hrsLabel(E.hours)}치 혼`, E.dex ? '희귀 혼령 기록' : ''].filter(Boolean).join(' · ');
        return `<div class="row pbox ${lockR ? 'maxed' : ''}"><div class="ic"><img class="px" src="${IC('gate', 3)}"></div><div class="info"><div class="nm">${E.name}<small>${fmtTime(E.hrs * 3600)}</small></div><div class="ds">졸개 ${E.minion}명 필요 · <b>${rw}</b></div>${lockR ? '' : `<div class="ds" style="color:var(--gold)">오늘 ${tl}/${Life.EXPE_DAY}회 남음</div>`}</div>
          <button class="btn" data-send="${E.id}" ${lockR || lockM || full || done ? 'disabled' : ''}>${lockR ? RANKS[E.rank].name + '부터' : done ? '내일 다시' : lockM ? '졸개 부족' : full ? '칸 없음' : '보내기'}</button></div>`;
      }).join('') + `<p class="note">파견을 보내도 졸개는 계속 혼을 거둬요. 순찰지마다 하루 ${Life.EXPE_DAY}번까지 보낼 수 있어요. 승진할수록 파견 칸이 늘어나요. 옥으로 2칸 더 늘릴 수 있어요.</p>`;
    } else if (BAL.mapsOn && typeof WORLDS !== 'undefined') {
      h += dexHtml();
    } else {
      const n = Object.keys(s.dex).length;
      h += `<div class="ph"><h3>혼령 도감</h3><span class="sub">${n}/${SPECIALS.filter(p => !p.ev || evSeen(p.ev) || s.dex[p.i]).length}종 · 혼 수확 +${Math.round((Life.dexBonus() - (Life.rsdBonus ? Life.rsdBonus() : 0)) * 100)}%</span></div>
        <div class="dex">${SPECIALS.filter(p => !p.ev || evSeen(p.ev) || s.dex[p.i]).map(p => { const c = s.dex[p.i] || 0; return `<div class="pbox ${c ? '' : 'unk'}" data-dexi="${p.i}"><img class="px" src="${SPIC(p.i, !!c)}"><b>${c ? p.name : '???'}</b><small>${c ? `${c}마리${c >= 10 ? ' ★' : ''}` : p.ev ? (p.ev === 'n27' ? '새해 이벤트' : '겨울 이벤트') : regionName(p.region)}</small></div>`; }).join('')}</div>
        <p class="note">특별한 혼령은 아주 가끔 나타나요 (귀한 인연을 올리면 더 자주).<br>처음 거두면 혼 수확 +2%, 10마리 모으면 +1% 더. 근무지마다 나오는 혼령이 달라요.</p>`
        + rsdHtml() + rdexHtml();
    }
    if (sub === 'dex' && (!BAL.mapsOn || dexCat === 'sp')) h += '<button class="btn dark jr-link" id="soul-records">성불 명부</button>';
    P.innerHTML = h;
    const records = P.querySelector('#soul-records');
    if (records) records.onclick = () => journey('soul');
    lifeTick();
  }
  function brewGo(id) { const d = { brew: id }; const r = Life.brew(d.brew); if (r) { Sound.play('promote'); Life.qEvent('brew'); const R = RECIPES.find(x => x.id === d.brew); toast(typeof r === 'number' ? `${R.name}! +${fmt(r)} 혼 · 옥 +${R.instant.jade}` : `${R.name}${eul(R.name)} 마셨다! ${R.desc}`); } renderLife($('#panel')); }
  function dexInfo(i) {
    const p = SPECIALS[i], c = S().dex[i] || 0, reg = p.ev ? (p.ev === 'n27' ? '새해 이벤트 (정미년 복주머니)' : '겨울 이벤트 (동짓날 팥죽)') : regionName(p.region);
    if (BAL.mapsOn && typeof WORLDS !== 'undefined') { dxInfoBox(SPIC(i, !!c, 6), !!c, c ? p.name : '???', c ? p.desc : '', c ? p.lore : '아직 만나지 못한 혼령이에요.', [['나오는 곳', reg], c && ['거둔 수', `${fmt(c)}${c >= 10 ? ' ★' : ''}`], ['수집 효과', c ? `혼 수확 +${c >= 10 ? 3 : 2}%` : '혼 수확 +2%']],
      c ? (c >= 10 ? '' : `10마리 모으면 혼 수확 +1% 더 (${c}/10)`) : (p.ev ? '겨울 이벤트 기간에 게임을 켜 두면 나타나요.' : `${reg}에서 아주 가끔 나타나요.`)); return; }
    modal(`<div class="pinfo dexinfo"><img class="px" src="${SPIC(i, !!c, 6)}" style="height:96px"><h2>${c ? p.name : '???'}</h2>
      ${c ? `<p class="mute">${p.desc}</p><p class="lore">${p.lore}</p>` : `<p class="lore">아직 만나지 못한 혼령이에요.</p>`}
      <div class="dexmeta"><span>📍 ${reg}</span>${c ? `<span>거둔 수 ${c}마리${c >= 10 ? ' ★' : ''}</span>` : ''}</div>
      <p class="mute" style="font-size:11px">${c ? (c >= 10 ? '도감 보너스 혼 수확 +3% (완성)' : `도감 보너스 혼 수확 +2% · 10마리 모으면 +1% 더 (${c}/10)`) : (p.ev ? '겨울 이벤트 기간에 게임을 켜 두면 나타나요. 처음 거두면 혼 수확 +2%' : `${reg}에서 아주 가끔 나타나요. 처음 거두면 혼 수확 +2%`)}</p></div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
  }
  function lifeClick(t) {
    const d = t.dataset;
    if (d.sub) { sub = d.sub; Sound.play('open'); renderLife($('#panel')); return true; }
    if (d.unlock) { askBuy('밭 늘리기', '새 밭을 일굴까요?', PLOT_COST[S().plots], 0, () => { if (Life.unlockPlot()) { Sound.play('buy'); got('새 밭을 일궜어요!', { emo: '🌱' }); } else { Sound.play('no'); toast('옥이 부족해요'); } renderLife($('#panel')); }); return true; }
    if (d.harvest) { const f0 = Life.plotState(+d.harvest).f, n = Life.harvest(+d.harvest); if (n) { Sound.play('collect', 2); Life.qEvent('harvest'); got(`${f0 ? f0.name : '꽃'} ${n}송이 수확!`, f0 ? { src: FIC(f0.id, 3, 5), title: `${f0.name} 수확!` } : { emo: '🌸' }); } renderLife($('#panel')); return true; }
    if (d.dcat) { if (dexCat !== d.dcat) { dexCat = d.dcat; Sound.play('tap'); renderLife($('#panel')); $('#panel').scrollTop = 0; } return true; }
    if (d.dexi != null) { dexInfo(+d.dexi); return true; }
    if (d.rsi) { Sound.play('open'); rsdInfo(d.rsi); return true; }
    if (d.rsw != null) { const w = +d.rsw; rsdOpenW = rsdOpenW || {}; rsdOpenW[w] = rsdOpenW[w] ? 0 : 1; Sound.play('tap'); renderLife($('#panel')); return true; }
    if (d.rdc) { const [w, i] = d.rdc.split('_').map(Number); rdexClaimGo(w, i, () => renderLife($('#panel'))); return true; }
    if (d.rdx) { const [w, i] = d.rdx.split('_').map(Number); Sound.play('open'); rdexRegion(w, i); return true; }
    if (d.seed) { const f = FLOWERS.find(x => x.id === d.seed), j = f.soul ? 0 : f.jade, so = f.soul ? Life.seedSoulCost(f) : 0;
      askBuy('씨앗 구매', `${f.name} 씨앗 1개를 살까요?`, j, so, () => { if (Life.buySeed(d.seed, 1)) { Sound.play('buy'); got(`${f.name} 씨앗 +1`, { emo: '🌱' }); } else { Sound.play('no'); toast(j ? '옥이 부족해요' : '혼이 부족해요'); } renderLife($('#panel')); }); return true; }
    if (d.brew) { const R0 = RECIPES.find(x => x.id === d.brew); confirmBox(`<h2>${MIC('br_' + R0.id)} ${R0.name}</h2><p>${R0.desc}</p><p class="mute">재료: ${Object.entries(R0.need).map(([k, v]) => `${fname(k)} ${v}송이`).join(' · ')}</p><p>달일까요?</p>`, () => brewGo(d.brew), '달이기'); return true; }
    if (d.slot) { askBuy('파견 칸 늘리기', '파견 칸을 1칸 늘릴까요?', Life.slotCost(), 0, () => { if (Life.buySlot()) { Sound.play('buy'); got(`파견 칸이 늘었어요! (${Life.slots()}칸)`, { ic: 'gate' }); } else { Sound.play('no'); toast('옥이 부족해요'); } renderLife($('#panel')); }); return true; }
    if (d.send) { if (Life.send(d.send)) { Sound.play('buy'); Life.qEvent('send'); toast('졸개를 순찰 보냈어요'); setTimeout(askPush, 1200); } renderLife($('#panel')); return true; }
    if (d.skip) { const [k, i] = d.skip.split(':'); speedUp(k, +i); return true; }
    if (d.claim) { const r = Life.claim(+d.claim); if (r) { Sound.play('promote'); got(`파견 보상: +${fmt(r.souls)} 혼${r.jade ? ` · 옥 +${r.jade}` : ''} · ${Object.entries(r.seeds).map(([k, v]) => fname(k) + ' 씨앗 ' + v).join(', ')}${r.dex ? ` · 📖 ${r.dex.name}` : ''}`, { ic: 'minion' }); } renderLife($('#panel')); return true; }
    if (d.plantpick) {
      const i = +d.plantpick, s = S(), have = FLOWERS.filter(f => s.seeds[f.id] > 0);
      const box = modal(`<h2>무엇을 심을까요?</h2>${have.length ? `<div class="seedpick">${have.map(f => `<button class="pbox" data-pf="${f.id}"><img class="px" src="${FIC(f.id, 3, 3)}"><b>${f.name}</b><small>${fmtTime(f.grow)} · 씨앗 ${s.seeds[f.id]}</small></button>`).join('')}</div>` : '<p>씨앗이 없어요. 씨앗 가게에서 사거나 파견으로 얻어 보세요.</p>'}
        <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
      box.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { if (Life.plant(i, b.dataset.pf)) { Sound.play('buy'); toast(`${fname(b.dataset.pf)}${eul(fname(b.dataset.pf))} 심었어요`); } closeModal(); renderLife($('#panel')); });
      return true;
    }
    return false;
  }

  // ---------- 광고 (테스트: 3초 대기) ----------
  function ad(onReward, onCancel) {
    if (S().noAds) { onReward(); return; }
    if (Native.isApp()) { Native.rewardAd(onReward, (m, code) => { if (code === 'nofill' && APP.admob.fallback !== false) noAdReward(onReward, onCancel); else { if (m) toast(m, 2400); if (onCancel) onCancel(); } }); return; }
    if (window.adBreak && window.H5_ADS) {
      let finished = false;
      const settle = cb => { if (finished) return; finished = true; if (cb) cb(); };
      window.adBreak({ type: 'reward', name: 'reward', beforeReward: show => show(),
        adViewed: () => settle(onReward), adDismissed: () => { toast('끝까지 보면 보상을 받아요'); settle(onCancel); },
        adBreakDone: () => settle(onCancel) });
      return;
    }
    let n = 3;
    modal(`<div class="adbox"><p style="color:var(--mute)">광고 시청 중 (테스트)</p><div class="cnt" id="adcnt">${n}</div><p>실제 출시 때는 구글 보상형 광고가 나옵니다.</p></div>`, true);
    const iv = setInterval(() => { n--; const e = $('#adcnt'); if (e) e.textContent = n; if (n <= 0) { clearInterval(iv); closeModal(); onReward(); } }, 1000);
  }
  // 보여 줄 광고가 없을 때: 5초 기다리면 보상 (광고 대신). 하루 횟수 제한은 보상 쪽에서 그대로 셈
  let noAdBusy = false;
  function noAdReward(onReward, onCancel) {
    if (noAdBusy) { if (onCancel) onCancel(); return; } noAdBusy = true; let n = 5;
    modal(`<div class="adbox"><p>📺 지금은 보여 드릴 광고가 없어요</p><div class="cnt" id="adcnt">${n}</div><p class="mute">잠깐만 기다리면 보상을 드릴게요</p></div>`, true);
    const iv = setInterval(() => { n--; const e = $('#adcnt'); if (e) e.textContent = n; if (n <= 0) { clearInterval(iv); noAdBusy = false; closeModal(); onReward(); } }, 1000);
  }
  // 화면의 2배 부적 버튼: 먼저 물어보고 광고 보기
  function boostAsk() {
    const n = Game.adLeft('boost'), left = Game.boosting() ? Math.max(0, (S().boostUntil - Date.now()) / 1000) : 0;
    const box = modal(`<h2>🧧 2배 부적 ${BAL.AD_BOOST_MIN}분</h2><p>광고를 보면 ${BAL.AD_BOOST_MIN}분 동안 혼 수확·화력이 2배가 돼요.<br><span class="mute">하루 ${AD_LIMIT.boost}번까지 · 남은 시간에 이어서 늘어나요</span></p>${left ? `<p>지금 남은 시간 <b style="color:var(--gold)">${fmtClock(left)}</b></p>` : ''}
      <div class="acts"><button class="btn red" id="bs-ad" ${n > 0 ? '' : 'disabled'}>광고 보기<em>${n}/${AD_LIMIT.boost}</em></button><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelector('#bs-ad').onclick = () => { closeModal(); boostAd(); };
  }
  function boostAd() {
    if (Game.adLeft('boost') <= 0) { toast('오늘 광고 부적을 모두 썼어요. 상점에서 옥으로 살 수 있어요'); return; }
    const min = BAL.AD_BOOST_MIN; // 광고 1번 = 2배 부적 (서버로 조정)
    ad(() => { Game.useAd('boost'); Game.addBoost(min); Sound.play('promote'); got(`2배 부적 ${min}분! 수확·화력 2배`, { ic: 'luck' }); render(); });
  }

  // ---------- 결제 ----------
  // 앱: 구글 플레이 결제 / App Store 결제 → 완료되면 grantPaid. 웹: 서버가 없는 시험판(claude.ai 등)에서만 테스트 결제.
  // gid: SHOP_IAP 의 id, 또는 현금 의자는 'decor:<소품 id>'
  const testPay = () => !Native.isApp() && (!!window.claude || !Cloud.enabled());
  const priceOf = gid => Native.price(gid) || LocalPrice.of(gid.startsWith('decor:') ? Decor.D(gid.slice(6)).cash : SHOP_IAP.find(p => p.id === gid).price);
  // 청약철회 안내 (전자상거래법 제17조: 철회 제한 사실을 구매 화면에 표시) — 모든 유료 결제 창에 표시
  const refundNote = () => `<p class="refund-note"><span>구매 즉시 지급되는 상품이에요. 지급된 재화·아이템을 사용했거나 기간이 시작된 상품은 청약철회가 제한돼요.</span><br><span>사용하지 않은 상품은 구매 후 7일 이내에 청약철회할 수 있어요.</span><br><span>환불되면 받은 재화·아이템을 회수하고, 사용한 상품을 반복해서 환불받으면 이용이 제한될 수 있어요.</span></p>`;
  const payNote = () => refundNote() + (testPay() ? '<p style="color:var(--mute);font-size:10px">테스트 결제: 실제로 청구되지 않습니다.</p>' : Native.isApp() ? `<p style="color:var(--mute);font-size:10px">${Native.platform() === 'ios' ? 'App Store' : 'Google Play'} 계정으로 결제돼요.</p>` : '');
  // 결제 지급 (key: 스토어 거래 번호 → 게임 저장에도 기록해 두 번 지급하지 않음)
  function grantPaid(gid, key) {
    const s = S(); if (key) { s.txDone = s.txDone || []; if (s.txDone.includes(key)) return; s.txDone.push(key); if (s.txDone.length > 300) s.txDone = s.txDone.slice(-300); }
    if (gid.startsWith('decor:')) { const d = Decor.D(gid.slice(6)); if (d && Decor.buyCash(d.id, true)) { Sound.play('promote'); got(`${d.name} 구입! 책상 뒤에 놓아 보세요`, { emo: '🏮' }); decoBar(); } }
    else { const P = SHOP_IAP.find(p => p.id === gid), s0 = { souls: s.souls, jade: s.jade, tk: s.tickets || 0 }; if (P && Game.iap(gid, true)) { Sound.play('promote'); got(paidList(P, s0), { title: `${P.name} 지급 완료!`, ...(P.icon && /^(rp\d|lvp|wpack|spass|mpass|minion|luck|scroll|ledger|ybait|fpass)$/.test(P.icon) ? { ic: P.icon } : { emo: '🎁' }), then: P.pass ? () => passBox() : P.fpass ? () => fpassBox() : null }); if (P.month) setTimeout(() => monthClaim(true), 4000); if (P.fev) FishEv.paid().then(() => { fpassHud(); if ($('#modal.on .fev-k')) evModal(true); else if ($('#modal.on .fp-k')) fpassBox(true); }); } }
    Game.save(); if (S().kind) Cloud.pushSave(S(), true); render();
  }
  // 결제로 받은 것: 산 순간 실제로 늘어난 양 (혼은 그때 수확량 기준이라 직접 보여 줌)
  function paidList(P, s0) {
    const s = S(), row = (ic, t) => `<span class="pg-row">${ic}<b>${t}</b></span>`, rows = [];
    const dj = s.jade - s0.jade, dt = (s.tickets || 0) - s0.tk, ds = s.souls - s0.souls;
    if (dj > 0) rows.push(row(RIC('jade', 2), `옥 +${fmt(dj)}`));
    if (dt > 0) rows.push(row(`<img class="px" src="${ticketIc(2)}">`, `소환권 +${dt}장`));
    if (P.hours && ds > 0) rows.push(row(RIC('soul', 2), `혼 +${fmt(ds)} <small>(${P.hours}시간치)</small>`));
    if (P.boost) rows.push(row(RIC('luck', 2), `2배 부적 ${P.boost}분`));
    if (P.minion) rows.push(row(RIC('minion', 2), `졸개 +${P.minion}명`));
    if (P.seal) rows.push(row(RIC('seal', 2), `염라의 인장 ${P.seal}일 (혼 수확 2배)`));
    if (P.month) rows.push(row(RIC('mpass', 2), `월급 봉투 ${P.month}일 (매일 옥 ${P.mJade})`));
    if (P.noAds) rows.push(row(RIC('noads', 2), '광고 제거'));
    if (P.pass) rows.push(row(RIC('spass', 2), '이번 달 시즌 패스 유료 보상 열림'));
    if (P.bait) rows.push(row(RIC('ybait', 2), `금빛 미끼 +${P.bait}개`));
    if (P.fpass) rows.push(row(RIC('fpass', 2), `낚시왕 월정액 ${P.fpass}일 (매일 금빛 미끼 ${P.dBait} · 현상금 옥 1.5배)`));
    if (P.id === 'starter' && BAL.starterOn && Decor.D('st_lamp')) rows.push(row(`<img class="px ric" src="${decoThumb('st_lamp', 2)}" alt="">`, `${Decor.D('st_lamp').name} 소품`));
    if (P.decor && Decor.D(P.decor)) rows.push(row(`<img class="px ric" src="${decoThumb(P.decor, 2)}" alt="">`, `${Decor.D(P.decor).name} 소품`));
    return `<span class="pg-list">${rows.join('')}</span>`;
  }
  async function pay(gid) {
    if (testPay()) { grantPaid(gid); return; }
    if (!Native.isApp()) { toast('결제는 앱(구글 플레이 · 앱스토어)에서 할 수 있어요', 2600); return; }
    const err = await Native.buy(gid); if (err) toast(err, 2400);
  }
  function iapBox(id) {
    const P = SHOP_IAP.find(p => p.id === id);
    if (P.pass) { passBox(); return; }
    if (P.wPack) { wPackBox(P.wPack); return; }
    if (P.month && Game.iapLeft(id) > 0) { monthBox(); return; }
    if (P.fev) { buyConfirm(id); return; }
    if (P.month && Game.iapLeft(id) <= 0) { modal(`<h2>${P.name}</h2><p>월급 봉투는 남은 기간이 ${Game.MONTH_RE}일 이하일 때 다시 살 수 있어요.</p><p class="mute">다시 사면 남은 기간 뒤에 30일이 이어서 붙어요.</p><div class="acts"><button class="btn dark" data-act="close">확인</button></div>`); return; }
    if (P.seal && Game.iapLeft(id) <= 0) { modal(`<h2>${P.name}</h2><p>염라의 인장은 한 번에 최대 ${Game.SEAL_MAX}개(${Game.SEAL_MAX * 7}일)까지만 쌓을 수 있어요.</p><p class="mute">남은 기간이 줄어들면 다시 살 수 있어요.</p><div class="acts"><button class="btn dark" data-act="close">확인</button></div>`); return; }
    if (id === 'starter') { starterBox(); return; }
    buyConfirm(id);
  }
  // 신입 차사 패키지: 보상마다 아이콘 (승진·레벨 패키지와 같은 모양)
  function starterBox() {
    const id = 'starter', P = SHOP_IAP.find(p => p.id === id); if (!P) return;
    const souls = Game.incomePerSec(true) * 3600 * P.hours;
    const box = modal(`<div class="rp-head"><div class="rp-rays"></div><span class="rp-tag">${P.tag || '1회 한정'}</span><img class="px rp-ic" src="${IC(P.icon, 4)}"><small>🎉 저승 근무 시작을 축하해요!</small><h2>${P.name}</h2></div>
      <div class="rp-items">
        <div class="rp-it"><img class="px" src="${IC('jade', 3)}"><b>옥 ${fmt(P.jade)}</b></div>
        <div class="rp-it"><img class="px" src="${IC('minion', 3)}"><b>졸개 +${P.minion}명</b></div>
        <div class="rp-it wide"><img class="px" src="${IC('soul', 3)}"><b>${P.hours}시간치 혼</b><small>지금 기준 혼 ${fmt(souls)}</small></div>
        <div class="rp-it wide"><img class="px" src="${IC('luck', 3)}"><b>2배 부적 ${P.boost}분</b></div>${BAL.starterOn && Decor.D('st_lamp') ? `<div class="rp-it wide"><img class="px" src="${decoThumb('st_lamp', 2)}"><b>${Decor.D('st_lamp').name} 소품</b><small>전용 소품 · 이 패키지로만 얻어요</small></div>` : ''}
      </div>
      <p class="rp-note">막 시작한 차사에게 딱 맞는 첫 선물이에요. 계정마다 한 번만 살 수 있어요.</p>
      <div class="acts"><button class="btn dark" data-act="close">나중에</button><button class="btn red" id="rp-buy">${priceOf(id)}</button></div>${payNote()}`);
    box.classList.add('rp-box');
    box.querySelector('#rp-buy').onclick = () => { closeModal(); pay(id); };
  }
  function buyConfirm(id) { const P = SHOP_IAP.find(p => p.id === id);
    confirmBox(`<h2>${P.name}</h2><p>${P.month ? `바로 옥 ${P.jade} + 30일 동안 매일 옥 ${P.mJade}` : P.desc || ''}</p><div class="big" style="color:var(--gold)">${priceOf(id)}</div>${payNote()}`, () => pay(id), '구매');
  }

  // ---------- 재화가 모자랄 때: 빨간 가격 + 누르면 구매 페이지 ----------
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-short]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); Sound.play('no'); buyPage(b.dataset.short); }, true);
  function buyPage(kind) {
    closeOverlay && $('#promo').classList.contains('on') && closeOverlay();
    const s = S(), jadeKind = kind !== 'souls';
    const packs = SHOP_IAP.filter(P => Game.iapLeft(P.id) > 0 && (jadeKind ? P.jade && !P.seal && !P.noAds : (P.hours || P.boost || P.seal)));
    const row = P => `<div class="bp-row"><img class="px" src="${IC(P.icon || 'jade', 3)}"><div><b>${P.name}</b><small>${P.desc || ''}</small></div>${P.tag ? `<em>${P.tag}</em>` : ''}<button class="btn red" data-bp="${P.id}">${priceOf(P.id)}</button></div>`;
    const jadeOpts = !jadeKind ? JADE_SHOP.filter(J => J.hours || J.boost).map(J => { const c = Game.jadeCost(J.id); return c == null ? '' : `<div class="bp-row"><img class="px" src="${IC(J.hours ? 'scroll' : 'luck', 3)}"><div><b>${J.name}</b><small>${J.desc}${J.hours ? ' · +' + fmt(Game.incomePerSec(true) * 3600 * J.hours) : ''}</small></div><button class="btn jade" data-bj="${J.id}" ${s.jade >= c ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">${c}</button></div>`; }).join('') : '';
    const box = modal(`<div class="bp-head"><b>${jadeKind ? `${RIC('jade', 3)}옥이 부족해요` : `${RIC('soul', 3)}혼이 부족해요`}</b><small>보유 ${jadeKind ? `옥 <i class="red">${fmt(s.jade)}</i>` : `혼 <i class="red">${fmt(s.souls)}</i>`}</small></div>
      ${jadeKind ? (Game.adLeft('jfree') > 0 ? `<div class="bp-ad"><span>🎁 매일 무료 옥 ${BAL.FREE_JADE}개</span><button class="btn" id="bp-free">받기<em>${Game.adLeft('jfree')}/${AD_LIMIT.jfree}</em></button></div>` : `<div class="bp-ad"><span>📺 광고 보고 옥 ${BAL.FREE_JADE}개</span><button class="btn" id="bp-ad" ${Game.adLeft('jade') > 0 ? '' : 'disabled'}>무료<em>${Game.adLeft('jade')}/${AD_LIMIT.jade}</em></button></div>`) : `<div class="bp-ad"><span>📺 광고 보고 2배 부적</span><button class="btn" id="bp-ad" ${Game.adLeft('boost') > 0 ? '' : 'disabled'}>무료<em>${Game.adLeft('boost')}/${AD_LIMIT.boost}</em></button></div>${jadeOpts}`}
      <div class="sec">${jadeKind ? '옥 충전' : '빠르게 성장하기'}</div><div class="bp-list">${packs.map(row).join('')}</div>
      ${payNote()}<div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-bp]').forEach(b => b.onclick = () => { closeModal(); pay(b.dataset.bp); });
    box.querySelectorAll('[data-bj]').forEach(b => b.onclick = () => { const J = JADE_SHOP.find(x => x.id === b.dataset.bj), c = Game.jadeCost(J.id); closeModal();
      askBuy(J.name, J.desc, c, 0, () => { const r = Game.jadeBuy(J.id); if (r) { Sound.play('buy'); got(typeof r === 'number' ? `+${fmt(r)} 혼` : `${J.name} 사용!`, { ic: typeof r === 'number' ? 'soul' : 'luck' }); render(); } else { Sound.play('no'); toast('옥이 부족해요'); } }); });
    const ad0 = box.querySelector('#bp-ad'); if (ad0) ad0.onclick = () => { closeModal(); if (jadeKind) act('jadeAd'); else boostAd(); };
    const fr0 = box.querySelector('#bp-free'); if (fr0) fr0.onclick = () => { closeModal(); act('jadeFree'); };
  }
  // ---------- 모달 ----------
  function modal(html, noClose) {
    // 안내(튜토리얼)가 떠 있으면 창이 닫힐 때까지 잠깐 숨김 (안내 상자가 창의 버튼을 가리지 않게)
    if (tutEl) tutEl.classList.add('under');
    if ($('#rgdrop')) mapDropClose();   // 지역 목록이 펼쳐진 채 다른 창이 뜨면 목록은 접음 (창 밑에 깔려 안 눌리는 목록이 남지 않게)
    { const rb = document.getElementById('rbn'); if (rb && !rb.classList.contains('over')) rb.remove(); }   // 지역 이름 연출은 창이 열리면 치움
    const m = $('#modal'), opened = performance.now(); m.innerHTML = `<div class="mbox pbox">${noClose ? '' : '<button class="m-x" aria-label="닫기">✕</button>'}${html}</div>`; m.classList.add('on');
    m.onclick = e => {
      // 오른쪽 위 ✕: 창의 원래 닫기(취소) 버튼이 있으면 그걸 눌러 주고, 없으면 그냥 닫기
      if (e.target.closest('.m-x')) { const c = [...m.querySelectorAll('[data-act="close"], #nt-close')].pop(); if (c) c.click(); else closeModal(); return; }
      if (e.target === m && !noClose && performance.now() - opened > 400) closeModal();
      const b = e.target.closest('[data-act]'); if (b) act(b.dataset.act);
    };
    if (m.querySelector('.rp-tag')) toastPark();
    { const fb = m.firstChild; fb.classList.add('mopen'); setTimeout(() => fb.classList.remove('mopen'), 250); }   // 창이 나타나는 동안(0.25초) 안 버튼 막기: 빠르게 두 번 누른 두 번째 손가락이 새 창 버튼을 누르지 않게
    return m.firstChild;
  }
  // 이미 열린 창의 내용만 바꾸기: 새 창을 띄우지 않아 '두 번 뜨는' 연출이 없어요
  function modalSwap(html) {
    const m = $('#modal'), b = m.classList.contains('on') && m.firstChild;
    if (!b || !b.classList || !b.classList.contains('mbox')) return modal(html);
    const sc = b.scrollTop; b.innerHTML = `<button class="m-x" aria-label="닫기">✕</button>${html}`; b.scrollTop = sc; return b;
  }
  function closeModal() { if (tutEl) { tutEl.classList.remove('under'); setTimeout(() => tutEl && tutPlace(), 50); } $('#modal').classList.remove('on'); $('#modal').innerHTML = ''; previews = previews.filter(p => document.body.contains(p.c)); }
  // 구매 확인 (업그레이드 버튼은 자주 눌러서 제외)
  const priceTag = (jade, soul) => `<div class="big" style="color:var(--gold)"><img class="px" src="${IC(jade ? 'jade' : 'soul', 3)}" style="vertical-align:middle"> ${fmt(jade || soul)}</div>`;
  function askBuy(title, what, jade, soul, ok, cancel) {
    confirmBox(`<h2>🛒 ${title}</h2><p>${what}</p>${priceTag(jade, soul)}<p class="mute">${jade ? `보유 옥 ${fmt(S().jade)}` : `보유 혼 ${fmt(S().souls)}`}</p>`, ok, '구매');
    if (cancel) { const c = $('#modal [data-act="close"]'); if (c) c.onclick = () => { closeModal(); cancel(); }; }
  }
  function confirmBox(html, ok, label) {
    const box = modal(html + `<div class="acts"><button class="btn red" id="m-ok">${label || '확인'}</button><button class="btn dark" data-act="close">취소</button></div>`);
    box.querySelector('#m-ok').onclick = () => { closeModal(); ok(); };
  }
  // 얻은 것 · 산 것 알림 창 (확인을 누르면 닫힘). soft: 다른 창·대화가 떠 있으면 짧은 알림으로 대신
  // '승진할 수 있어요!' 그림: 저승 임명장(두루마리 · 붉은 끈 · 도장) + 다음 계급 옷차림의 나
  let cpScroll = '';
  // ---------- 입문 축제 도트 그림 (등롱 · 혼불 · 선물 상자) ----------
  const fsArt = {};
  const fsPal = { y: '#ffe08a', '5': '#ffd34a', '4': '#b8860b', o: '#ff6a5e', B: '#c3313e', c: '#7e1f2a', x: '#3a2a20' };
  // 붉은 등롱 (가운데 불빛 · 위 고리 · 아래 술)
  const FS_LANTERN = [
    '.....x.....',
    '.....x.....',
    '...45554...',
    '..xxxxxxx..',
    '.cBBoyoBBc.',
    'cBBoy5yoBBc',
    'cBoy555yoBc',
    'cBoy555yoBc',
    'cBoy555yoBc',
    'cBBoy5yoBBc',
    '.cBBoyoBBc.',
    '..xxxxxxx..',
    '...45554...',
    '....BcB....',
    '....B.c....',
    '....c.B....'];
  // 혼불 (파란 불꽃)
  const FS_FLAME = [
    '...Z.....',
    '...zZ..Q.',
    '..zZz..Q.',
    '..zzZ.QQ.',
    '.QzZZzQ..',
    '.QzZZZzQ.',
    'qQzZZZzQq',
    'qQzzZzzQq',
    'qQQzzzQQq',
    '.qQQQQQq.',
    '..qqqqq..'];
  // 선물 상자 (금 리본)
  const FS_GIFT = [
    '..55....55..',
    '.5445..5445.',
    '..54455445..',
    '...455554...',
    'oBBBB55BBBBo',
    'cccccc55cccc',
    '.BBBB55BBBB.',
    '.BoBB55BBBB.',
    '.BBBB55BBBB.',
    '.BBBB55BBBB.',
    '.BBBB55BBBc.',
    '.cccc44cccc.'];
  // 칩용 작은 등롱 (안에 혼불)
  const FS_MINI = [
    '...x...',
    '..454..',
    '.xxxxx.',
    'cBQzQBc',
    'cBzZzBc',
    'cBQzQBc',
    '.xxxxx.',
    '..454..',
    '...B...'];
  const fsURL = (k, rows, sc) => fsArt[k + sc] || (fsArt[k + sc] = toURL(outline(bake(rows, fsPal), '#0f0c18'), sc));
  const festChipIc = () => `<img class="px ric fs-ric" src="${fsURL('mini', FS_MINI, 2)}" alt="">`;
  const festGiftIc = () => `<img class="px ric" src="${fsURL('gift', FS_GIFT, 2)}" alt="">`;
  // 팝업 그림: 양쪽 등롱 + 가운데 혼불(또는 선물 상자) + 반짝이
  const festArt = (mid = 'flame') => `<div class="fs-art"><span class="fs-glow${mid === 'gift' ? ' warm' : ''}"></span><img class="px fs-lan l" src="${fsURL('lan', FS_LANTERN, 4)}"><img class="px fs-lan r" src="${fsURL('lan', FS_LANTERN, 4)}">${mid === 'gift' ? `<img class="px fs-gift" src="${fsURL('gift', FS_GIFT, 5)}">` : `<img class="px fs-flame" src="${fsURL('flame', FS_FLAME, 5)}">`}<i class="fs-sp a"></i><i class="fs-sp b"></i><i class="fs-sp c"></i><i class="fs-sp d"></i></div>`;
  function cpScrollURL() {
    if (cpScroll) return cpScroll;
    const W = 20, rows = [];
    const rod = ['5nnnnnnnnnnnnnnnnnn5', '4xxxxxxxxxxxxxxxxxx4'];
    rows.push(...rod);
    const txt = { 3: [5, 14, 'B'], 4: [6, 13, 'c'], 6: [4, 15, 'x'], 8: [4, 12, 'x'], 10: [4, 15, 'x'], 12: [4, 10, 'x'] };
    for (let y = 2; y < 20; y++) {
      let r = '..' + 'T'.repeat(15) + 't' + '..';
      const a = [...r];
      if (y === 2 || y === 19) for (let x = 2; x < 18; x++) a[x] = 't';
      const t = txt[y]; if (t) for (let x = t[0]; x <= t[1]; x++) a[x] = t[2];
      rows.push(a.join(''));
    }
    // 도장 (붉은 네모 · 안쪽 무늬)
    const seal = ['cccccc', 'cBBBBc', 'cBoBBc', 'cBBoBc', 'cBBBBc', 'cccccc'];
    seal.forEach((sr, i) => { const a = [...rows[13 + i]]; [...sr].forEach((ch, j) => { a[10 + j] = ch; }); rows[13 + i] = a.join(''); });
    rows.push(...rod);
    // 붉은 끈 (아래 막대에서 늘어진 매듭 · 술)
    const cord = ['...Bc...............', '...cB...............', '..BooB..............', '...BB...............', '..BcBc..............', '..c.Bc..............', '..B..c..............'];
    rows.push(...cord);
    const c = outline(bake(rows.map(r => r.padEnd(W, '.'))), '#0f0c18');
    return (cpScroll = toURL(c, 4));
  }
  const canPromoArt = () => `<div class="cp-art"><span class="cp-glow"></span><img class="px cp-scroll" src="${cpScrollURL()}"><canvas class="cp-me" id="cp-me" width="44" height="51"></canvas><i class="cp-sp s1"></i><i class="cp-sp s2"></i><i class="cp-sp s3"></i><i class="cp-sp s4"></i></div>`;
  function canPromoGo() {
    const c = document.getElementById('cp-me'); if (!c) return;
    previews = previews.filter(p => p.c.id !== 'cp-me');
    previews.push({ c, kind: S().kind || 'm', rank: Math.min(S().rank + 1, RANKS.length - 1), pose: 'reap', dc: 1, keep: 1 });
  }
  function got(html, opt = {}) {
    if (opt.soft && ($('#modal').classList.contains('on') || $('#promo').classList.contains('on') || document.querySelector('.tk-bg') || document.getElementById('tut') || parade)) return toast(html, 3000, opt.actions);
    const box = modal(`<div class="got"><div class="got-ic">${opt.art ? opt.art : opt.ic ? `<img class="px" src="${IC(opt.ic, 5)}">` : (opt.src ? `<img class="px" src="${opt.src}">` : (opt.emo || '🎁'))}</div><h2>${opt.title || '획득!'}</h2><p class="got-t">${html}</p></div><div class="acts">${(opt.actions || []).map((a, i) => `<button class="btn ${a.cls || 'jade'}" data-ga="${i}">${a.label}</button>`).join('')}<button class="btn red" id="got-ok">확인</button></div>`);
    (opt.actions || []).forEach((a, i) => { box.querySelector(`[data-ga="${i}"]`).onclick = () => { closeModal(); a.fn(); }; });
    box.querySelector('#got-ok').onclick = () => { closeModal(); if (opt.then) opt.then(); };
  }
  // 보상 팝업 줄 세우기: 다른 창 · 연출 · 안내 · 백귀야행 · 저승탑이 끝난 뒤에 띄움 (now 면 바로)
  const popBusy = () => $('#modal').classList.contains('on') || $('#promo').classList.contains('on') || !!document.querySelector('.tk-bg') || !!document.getElementById('tut') || !!parade || !!tower;
  const gotList = [];
  let gotT = 0;
  function gotQ(html, opt = {}, now) {
    if (now) return got(html, opt);
    gotList.push([html, opt]); if (gotT) return;
    const tick = () => { gotT = 0; if (!gotList.length) return; if (popBusy()) { gotT = setTimeout(tick, 1200); return; } const [h, o] = gotList.shift(); got(h, o); if (gotList.length) gotT = setTimeout(tick, 1200); };
    gotT = setTimeout(tick, 300);
  }
  // 대개편: 창 · 연출이 떠 있으면 닫힌 뒤에 띄움 (창 제목 · 패키지 위를 토스트가 덮지 않게 · 20초 넘게 기다리면 그냥 띄움)
  function toastCalm(html, ms, t0) {
    t0 = t0 || Date.now();
    if (BAL.mapsOn && Date.now() - t0 < 20000 && ($('#modal').classList.contains('on') || $('#promo').classList.contains('on') || $('#rgdrop'))) { setTimeout(() => toastCalm(html, ms, t0), 800); return; }
    toastAuto(html, ms);
  }
  // 한정 패키지 창(위쪽 '한정' 꼬리표)이 떠 있는 동안: 저절로 뜨는 알림은 창이 닫힌 뒤에 (꼬리표를 가리지 않게 · 20초 넘으면 그냥 띄움)
  const packUp = () => !!document.querySelector('#modal.on .rp-tag');
  function toastAuto(html, ms, t0) {
    t0 = t0 || Date.now();
    if (packUp() && Date.now() - t0 < 20000) { setTimeout(() => toastAuto(html, ms, t0), 800); return; }
    toast(html, ms);
  }
  function toastPark() { const box = $('#toasts'); [...box.children].forEach(t => { if (t.querySelector('button') || t.classList.contains('out')) return; const h = t.firstChild ? t.firstChild.innerHTML : ''; t.remove(); if (h) toastAuto(h, 2600); }); }   // 패키지 창이 열릴 때 이미 떠 있던 알림은 닫힌 뒤 다시
  function toast(html, ms = 2200, actions) {
    if (parade) { if (paHold.length < 8) paHold.push(['t', html, ms, actions]); return document.createElement('div'); }   // 백귀야행 동안 토스트(도깨비 상인 등)는 끝난 뒤에 (귀신 누르다 버튼이 눌리지 않게)
    const box = $('#toasts'); while (box.children.length > 3) box.firstChild.remove();
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<span>${html}</span>`;
    (actions || []).forEach(a => { const b = document.createElement('button'); b.className = 'btn ' + a.cls; b.textContent = a.label; b.onclick = () => { t.remove(); a.fn(); }; t.appendChild(b); });
    box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, ms);
    return t;
  }

  // 캐릭터 미리보기 애니메이션
  // 큰 캐릭터 그림에서 발의 위치 (0~1 비율): 맨 아래 3줄의 불투명 픽셀 가운데
  const feetCache = {};
  function feetOf(kind, rank) {
    const key = kind + rank; if (feetCache[key]) return feetCache[key];
    const im = SP.reaper(kind, rank, 'idle', 0), c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const x2 = c.getContext('2d'); x2.drawImage(im, 0, 0); const d = x2.getImageData(0, 0, c.width, c.height).data;
    let bottom = -1; for (let y = c.height - 1; y >= 0 && bottom < 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { bottom = y; break; }
    let sx = 0, n = 0; for (let y = Math.max(0, bottom - 2); y <= bottom; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { sx += x + 0.5; n++; }
    return (feetCache[key] = { x: n ? sx / n / c.width : 0.5, y: (bottom + 0.5) / c.height });
  }
  function drawPreviews() {
    const t = performance.now() / 1000;
    previews.forEach(p => {
      if (!document.body.contains(p.c)) return;
      const g = p.c.getContext('2d'); g.clearRect(0, 0, p.c.width, p.c.height); g.imageSmoothingEnabled = false;
      if (p.magic != null) {
        // 캐릭터 캔버스(anchor)가 있으면 실제 발 위치에 마법진 중심을 맞춘다
        let cx = p.c.width / 2, cy = p.c.height / 2;
        if (p.anchor && document.body.contains(p.anchor)) {
          const ft = feetOf(S().kind || 'm', p.anchorRank != null ? p.anchorRank : p.magic), a = p.anchor.getBoundingClientRect(), b = p.c.getBoundingClientRect();
          if (a.width && b.width) { const k = p.c.width / b.width; cx = (a.left + ft.x * a.width - b.left) * k; cy = (a.top + ft.y * a.height - b.top) * k; }
        }
        drawMagic(g, cx, cy, p.magic, t, p.msc || 1); return;
      }
      if (p.prof) { // 프로필: 마법진 → 영물 기운 → 저승사자 · 영물
        const P = p.prof, W = p.c.width, H = p.c.height, f2 = Math.floor(t * 3), im = SP.reaper(P.kind, P.rank, 'idle', f2 % 4, P.me ? evDeco() : P.dc || ''), ft = feetOf(P.kind, P.rank);
        const rx = Math.round(W * 0.36 - im.width / 2), ry = H - 8 - im.height, fx = rx + ft.x * im.width, fy = ry + ft.y * im.height;
        drawMagic(g, fx, fy, P.rank, t, 1.6);
        g.drawImage(im, rx, ry);
        if (P.pet) { const pm = SP.pet(P.pet, f2), k2 = 2, pw = pm.width * k2, ph = pm.height * k2, px2 = Math.round(W * 0.75 - pw / 2), py2 = H - 8 - ph - (P.pet.fly ? 4 + Math.sin(t * 4) * 2 : 0); drawPetAura(g, px2 + pw / 2, py2 + ph, pw, ph, P.pet.g, P.star, t, 1, P.pet.id); g.drawImage(pm, px2, py2, pw, ph); }
        return;
      }
      if (p.pet && p.aura) { // 영물 + 기운 (S 등급부터)
        const pm = SP.pet(p.pet, Math.floor(t * 3)), W = p.c.width, H = p.c.height, bob = p.pet.fly ? Math.round(Math.sin(t * 4) * 1.5) : 0;
        const x = Math.round(W / 2 - pm.width / 2), y = H - 3 - pm.height + bob;
        drawPetAura(g, W / 2, y + pm.height, pm.width, pm.height, p.pet.g, p.aura, t, 1, p.pet.id); g.drawImage(pm, x, y); return;
      }
      const f = Math.floor(t * 3 + (p.ph || 0));
      const img = p.pet ? SP.pet(p.pet, f) : p.mini ? SP.mini('idle', f) : SP.reaper(p.kind, p.rank != null ? p.rank : S().rank, p.pose || 'idle', p.pose === 'reap' ? f % 2 : f % 4, p.dc ? evDeco() : '');
      g.drawImage(img, 0, 0, p.c.width, p.c.height);
    });
  }
  function charSelect(first) {
    let kind = S().kind || 'm';
    const box = modal(`${first ? '<div class="title-logo">저승사자 키우기</div><div class="title-sub">명부를 들고 떠도는 혼을 거두어 염라대왕이 되어라</div>' : '<h2>모습 바꾸기</h2>'}
      <div class="pick"><button data-k="m"><canvas width="44" height="51"></canvas>남자 차사</button><button data-k="f"><canvas width="44" height="51"></canvas>여자 차사</button></div>
      <input id="nm" maxlength="8" placeholder="닉네임 (2~8자)" value="${esc(S().name || (window.__rookie ? '새차사' : ''))}"><p class="mute" id="nm-msg" style="font-size:11px;min-height:15px;margin:4px 0 0">순위표·이웃 집무실에도 이 닉네임이 보여요</p>
      <div class="acts"><button class="btn red" id="go">${first ? '저승길 나서기' : '바꾸기'}</button>${first ? '' : '<button class="btn dark" data-act="close">취소</button>'}</div>`, first);
    const sel = () => box.querySelectorAll('.pick button').forEach(b => b.classList.toggle('on', b.dataset.k === kind));
    box.querySelectorAll('.pick button').forEach(b => {
      previews.push({ c: b.querySelector('canvas'), kind: b.dataset.k, pose: 'idle' });
      b.onclick = () => { kind = b.dataset.k; sel(); Sound.play('open'); };
    });
    sel();
    box.querySelector('#go').onclick = async () => {
      const n = (box.querySelector('#nm').value || '').trim().replace(/\s+/g, ' '), msg = t => { const m = box.querySelector('#nm-msg'); m.textContent = t; m.style.color = '#ff6a7a'; };
      if (n.length < 2) return msg('닉네임을 2자 이상 정해 주세요');
      if (cleanText(n) !== n) return msg('쓸 수 없는 말이 들어 있어요');
      if (n !== S().name && Board.online()) { msg('확인하는 중…'); if (await Board.nickTaken(n)) return msg('이미 다른 차사가 쓰는 닉네임이에요'); }
      const changed = n !== S().name;
      S().kind = kind; S().name = n; S().nickSet = true; // 처음 정한 이름이 곧 닉네임 (순위·이웃 집무실 공통)
      Game.apply(); Game.save(); closeModal(); if (changed) { Board.push(true); Board.pushOffice(); }
      if (first) { S().created = Date.now(); S().tutVersion = 2; S().tut = 0; if (!S().reborn) S().newbie = 1; setTimeout(storyIntro, 400); }
      hud();
    };
  }
  const hrsLabel = h => { const m = Math.round(h * 60), H = Math.floor(m / 60), M = m % 60; return H ? `${H}시간${M ? ' ' + M + '분' : ''}` : `${M}분`; };
  // 로그인 안 했을 때 안내창에 넣는 로그인 버튼 (서버가 연결돼 있을 때만)
  // 회원 코드: 문의 · 환불 요청 때 계정을 찾는 짧은 번호 (로그인: 계정 id 앞 8자리 · 게스트: 기기 번호 앞 8자리)
  const userCode = () => { const id = (Cloud.signedIn() && Cloud.uid()) || ('G' + Stats.devId()); return String(id).replace(/-/g, '').slice(0, 8).toUpperCase(); };
  const loginBtn = () => Cloud.ready() && !Cloud.signedIn() ? '<button class="btn" data-login="1">로그인</button>' : '';
  const bindLogin = () => { const b = $('#modal [data-login]'); if (b) b.onclick = () => { closeModal(); loginScreen(true); }; };
  // ---------- 언어 고르기 (각 언어 이름은 그 나라 글자로, 번역하지 않음) ----------
  // 시작 순서: 로딩 → 언어 → 로그인 → 캐릭터 · 닉네임
  function startFlow() {
    if (S().kind) return;
    if (Cloud.enabled() && Cloud.signedIn()) return; // cloudSync 가 정함
    if (Cloud.enabled() && !S().guest) loginScreen(); else charSelect(true);
  }
  function langPicker(first) {
    const box = modal(`<div translate="no"><div class="title-logo lp-title">🌏 언어 · 言語 · 语言 · Language</div>
      <div class="lp-list">${I18N.LANGS.map(([k, n]) => `<button class="lp-btn ${k === I18N.lang ? 'on' : ''}" data-lang="${k}"><b>${n}</b><small>${{ ko: '저승사자 키우기', ja: '冥土の使者を育てよう', zh: '冥府使者养成记', en: 'Grim Reaper Idle' }[k]}</small></button>`).join('')}</div>
      ${first ? '' : '<div class="acts"><button class="btn dark" data-act="close">✕</button></div>'}</div>`, first);
    // 다시 켜지 않고 바로 바꿈 → 처음이면 이어서 로그인(또는 캐릭터 만들기)
    box.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { I18N.choose(b.dataset.lang); Game.save(); closeModal(); render(); hud(); if (first) startFlow(); });
  }
  const uiHid = () => document.body.classList.contains('ui-off');
  function settings() {
    const s = S(), cloud = Cloud.ready(), inn = cloud && Cloud.signedIn();
    const PN = { google: '구글', kakao: '카카오', naver: '네이버', apple: 'Apple', email: '네이버' };
    const box = modal(`<h2>설정</h2>
      <div class="set-sec">계정</div>${inn ? `<div class="set-row"><span>☁️ ${PN[Cloud.provider()] || ''} 계정으로 저장 중<small class="set-sub">회원 코드 <b translate="no">${userCode()}</b> · 문의할 때 알려 주세요</small></span><button class="btn dark" id="s-out">로그아웃</button></div>`
        : cloud ? '<div class="set-row"><span>👤 게스트 (이 기기에만 저장)</span><button class="btn" id="s-link">계정 연동</button></div>'
        : '<div class="set-row"><span>👤 이 기기에 저장 중<small class="set-sub">로그인 서버를 연결하면 계정 연동 · 로그아웃을 쓸 수 있어요</small></span><button class="btn dark" id="s-out0" disabled>로그아웃</button></div>'}
      <div class="set-sec">게임</div>
      <div class="set-row"><span>🌏 Language</span><button class="btn dark" id="s-lang" translate="no">${I18N.LANGS.find(l => l[0] === I18N.lang)[1]}</button></div>
      <div class="set-row"><span>${esc(s.name)} · ${s.kind === 'f' ? '여자' : '남자'} 차사</span><button class="btn dark" id="s-look">모습 바꾸기</button></div>${Board.online() ? `<div class="set-row"><span>닉네임 ${s.nickSet ? '「' + esc(s.name) + '」' : '(아직 없음)'}</span><button class="btn dark" id="s-nick">${s.nickSet ? '바꾸기' : '정하기'}</button></div>` : ''}
      ${Board.online() ? '<div class="set-row" id="s-blkrow" style="display:none"><span>🚫 차단한 사람 <b id="s-blkn">0</b>명</span><button class="btn dark" id="s-unblk">모두 풀기</button></div>' : ''}
      <div class="set-row"><span>효과음</span><button class="btn ${s.sound ? '' : 'dark'}" id="s-snd">${s.sound ? '켜짐' : '꺼짐'}</button></div>
      <div class="set-row"><span>화면 버튼 숨기기<small class="set-sub">맵을 넓게 봐요 · 설정 버튼은 늘 보여요</small></span><button class="btn ${uiHid() ? '' : 'dark'}" id="s-ui">${uiHid() ? '켜짐' : '꺼짐'}</button></div>
      <div class="set-row"><span>배경음</span><button class="btn ${s.bgm ? '' : 'dark'}" id="s-bgm">${s.bgm ? '켜짐' : '꺼짐'}</button></div>
      ${Winter.active() ? `<div class="set-row"><span style="text-align:left;align-items:flex-start">❄️ 눈 내리기<small class="set-sub">겨울 이벤트 기간(12/3~12/31)에만 보여요</small></span><button class="btn ${s.snowOff ? 'dark' : ''}" id="s-snow">${s.snowOff ? '꺼짐' : '켜짐'}</button></div>` : ''}
      ${Native.isApp() ? `<div class="set-row"><span>알림 <small class="set-sub">장부 · 파견 · 꽃 · 백귀야행 · 우편 · 아침 9시 출석 (밤 11시~아침 8시는 아침에)</small><small class="set-sub" id="s-pushst">확인하는 중…</small></span><span class="set-btns">${Board.isOwner() ? '<button class="btn dark" id="s-ptest">시험</button>' : ''}<button class="btn dark" id="s-push">…</button></span></div>` : ''}
      ${Ret.on() ? (() => { const hrs = Game.offHours(), est = Game.incomePerSec(true) * hrs * 3600 * Game.OFFLINE_RATE, a = Game.attendState(), ai = Ret.atInfo(), nx = ai && Ret.atNext(a.can ? ai.n : ai.n); return `<div class="set-sec">자리 비우기 전에</div><div class="set-row"><span>저승 장부<small class="set-sub">자리를 비워도 최대 ${fmtTime(hrs * 3600)}까지 혼이 쌓여요 · 꽉 차면 약 ${RIC('soul')}${fmt(est)}</small></span></div><div class="set-row"><span>다음 접속 보상<small class="set-sub">${a.can ? `오늘 출석 보상 옥 ${a.reward}이 남아 있어요` : `내일 출석 보상 옥 ${ATTEND[(S().attend.streak) % 7]}`}${nx ? ` · 누적 출석 ${nx.m}일째 보상까지 ${nx.at - ai.n}일` : ''}</small></span></div>`; })() : ''}
      <div class="set-row"><span>퇴치한 원귀 / 터치 수확</span><span>${s.stats.wraith} / ${s.stats.tap}</span></div>
      ${BAL.mapsOn ? '<div class="set-row"><span>새 기능 안내</span><button class="btn dark" id="s-news">다시 보기</button></div>' : ''}
      <div class="set-sec">고객 지원</div>
      <div class="set-links">${cafeUrl() ? `<button class="btn dark" id="s-cafe">${CAFE_IC}공식 카페</button>` : ''}<button class="btn dark" id="s-ask">💬 1:1 문의</button><button class="btn dark" id="s-priv">개인정보처리방침</button>${Native.isApp() ? '<button class="btn dark" id="s-restore">구매 복원</button>' : ''}<span id="s-adm"></span></div>
      <div class="set-sec">데이터</div>
      <div class="set-links">${inn ? '<button class="btn dark" id="s-del">계정 삭제</button>' : ''}<button class="btn dark" id="s-reset">${inn ? '이 기기 기록 지우기' : '처음부터'}</button></div>
      <p class="set-ver">저승사자 키우기 v${APP.version}${inn ? ` · ID ${String(Cloud.uid()).slice(0, 8)}` : ''}</p>
      <div class="acts"><button class="btn red" data-act="close">닫기</button></div>`);
    const on = (id, f) => { const b = box.querySelector(id); if (b) b.onclick = f; };
    on('#s-nick', () => { closeModal(); nickModal(); });
    on('#s-cafe', () => openCafe(false));
    on('#s-link', () => { closeModal(); loginScreen(true); });
    on('#s-out', () => confirmBox('<h2>로그아웃</h2><p>기록은 계정에 저장돼요.<br>다시 로그인하면 이어서 할 수 있어요.</p>', async () => {
      const out = async () => { await Cloud.signOut(); Game.reset(); location.reload(); };
      if (!Cloud.isSynced()) return out();   // 아직 서버 기록과 맞추기 전: 올릴 것 없음 (서버 기록이 그대로 남음)
      toast('저장하는 중…', 1500);
      const ok = await Promise.race([Cloud.pushSave(S(), true), new Promise(r => setTimeout(() => r(false), 8000))]);
      if (ok) return out();
      setTimeout(() => confirmBox('<h2>저장하지 못했어요</h2><p>인터넷 연결을 확인해 주세요.<br>그래도 로그아웃하면 서버에 마지막으로 저장된 기록이 남아요.<br><small class="mute">최근 몇 분 동안의 진행은 빠질 수 있어요</small></p>', out, '그래도 로그아웃'), 300);
    }, '로그아웃'));
    on('#s-del', () => confirmBox('<h2>계정 삭제</h2><p>계정과 <b style="color:var(--red)">모든 게임 기록 · 순위 · 집무실 · 방명록 · 문의 내역</b>이 영구히 지워져요.<br>구매한 상품도 되돌릴 수 없어요.</p>', () => setTimeout(() =>
      confirmBox('<h2>정말 삭제할까요?</h2><p>삭제하면 복구할 수 없어요.</p>', async () => {
        toast('계정을 삭제하는 중…', 2000);
        try { await Cloud.deleteAccount(); } catch (e) { toast('삭제하지 못했어요. 잠시 후 다시 시도하거나 1:1 문의로 알려 주세요', 3200); return; }
        Game.reset(); toast('계정을 삭제했어요', 2000); setTimeout(() => location.reload(), 1200);
      }, '영구 삭제'), 50), '계속'));
    on('#s-ask', () => { closeModal(); askModal(); });
    on('#s-priv', () => { closeModal(); privacyModal(); });
    on('#s-restore', () => { closeModal(); restoreModal(); });
    on('#s-look', () => charSelect(false));
    on('#s-lang', () => { closeModal(); langPicker(false); });
    if (Board.online()) Board.blockedCount().then(n => { const r = box.querySelector('#s-blkrow'); if (r && n) { r.style.display = ''; box.querySelector('#s-blkn').textContent = n; } }).catch(() => {});
    on('#s-unblk', () => confirmBox('<h2>차단 풀기</h2><p>차단한 사람을 모두 풀까요?</p>', async () => { await Board.unblockAll(); toast('차단을 모두 풀었어요'); }, '모두 풀기'));
    // 알림: 게임 설정(켜기/끄기)과 휴대폰 권한을 함께 보여 줌 (예전엔 휴대폰 권한이 없어도 '켜짐'으로 보였음)
    if (Native.isApp()) (async () => {
      const perm = await Native.notifyPerm(), onG = perm === 'granted' && s.push !== false;
      const b = box.querySelector('#s-push'), st = box.querySelector('#s-pushst'); if (!b || !st) return;
      b.textContent = onG ? '켜짐' : '꺼짐'; b.classList.toggle('dark', !onG);
      if (perm === 'denied') st.textContent = '⚠️ 휴대폰 설정에서 알림이 꺼져 있어요';
      else if (perm !== 'granted') st.textContent = '⚠️ 아직 알림을 허용하지 않았어요 · 켜짐을 눌러 주세요';
      else if (s.push === false) st.textContent = '게임에서 알림을 껐어요';
      else { const list = await Native.notifyPending(), n = list[0], d = n && new Date(n.at); st.textContent = list.length ? `예약된 알림 ${list.length}개 · 다음 ${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '예약된 알림이 아직 없어요 (게임을 켜 두면 1분 안에 예약돼요)'; }
      if (perm === 'granted' && Native.platform() === 'android') {
        const ex = await Native.exactAlarm(true), row = st.closest('.set-row');
        // 정확한 시각에 받기 ('알람 및 리마인더' 권한): 없으면 휴대폰이 절전 중일 때 알림을 미뤘다가 게임을 켤 때 몰아서 보냄
        row.insertAdjacentHTML('afterend', `<div class="set-row"><span>정확한 시각에 받기<small class="set-sub">${ex ? '✅ 켜져 있어요 · 알림이 제시간에 와요' : '⚠️ 꺼져 있으면 휴대폰이 쉬는 동안 알림이 늦게 오거나, 게임을 켤 때 몰려서 와요'}</small><small class="set-sub">그래도 늦으면: 휴대폰 설정 → 애플리케이션 → 저승사자 키우기 → 배터리 → 제한 없음</small></span>${ex ? '' : '<button class="btn" id="s-exact">켜기</button>'}</div>`);
        const eb = box.querySelector('#s-exact'); if (eb) eb.onclick = async () => { toast('목록에서 저승사자 키우기를 찾아 허용을 켠 뒤 돌아와 주세요', 3500); const ok = await Native.exactAlarmAsk(); Push.back(); settings(); if (ok) toast('⏰ 이제 알림이 제시간에 와요', 2400); };
        // 알림 진단: 휴대폰이 실제로 막고 있는 것 (갤럭시는 '잠자는 앱' · 배터리 '제한'이면 알림이 안 옴)
        const dg = await Native.diag();
        if (dg) {
          const W = [];
          if (dg.enabled === false) W.push('휴대폰에서 이 게임의 알림이 꺼져 있어요');
          if (dg.channel === 0) W.push('알림 종류 "게임 알림"이 꺼져 있어요 (앱 설정 → 알림)');
          if (dg.bgRestricted) W.push('배터리 사용이 "제한"으로 되어 있어 알림이 오지 않아요');
          if (dg.bucket >= 45) W.push('휴대폰이 이 게임을 "잠자는 앱"으로 두어 알림을 막고 있어요');
          else if (dg.bucket === 40) W.push('"드물게 쓰는 앱"으로 분류되어 알림이 늦을 수 있어요');
          if (dg.powerSave) W.push('절전 모드가 켜져 있어 알림이 늦을 수 있어요');
          if (dg.batteryFree === false) W.push('배터리 최적화 중이에요 · "제한 없음"으로 바꾸면 더 확실해요');
          const sam = /samsung/i.test(dg.maker || '');
          const R = box.querySelector('#s-exact') ? box.querySelector('#s-exact').closest('.set-row') : st.closest('.set-row').nextElementSibling;
          R.insertAdjacentHTML('afterend', `<div class="set-row" id="s-diagrow"><span>알림 진단<small class="set-sub">${W.length ? W.map(w => '⚠️ ' + w).join('<br>') : '✅ 휴대폰이 알림을 막고 있지 않아요'}</small>${W.length ? `<small class="set-sub">${sam ? '갤럭시: 앱 설정 → 배터리 → 제한 없음 · 휴대폰 설정 → 배터리 → 백그라운드 사용 제한 → 잠자는 앱 · 깊은 잠자는 앱에서 빼고 "절전 예외 앱"에 추가' : '앱 설정 → 배터리 → 제한 없음'}</small>` : ''}</span>${W.length ? '<button class="btn" id="s-diag">설정 열기</button>' : ''}</div>`);
          const db = box.querySelector('#s-diag'); if (db) db.onclick = () => Native.openAppSettings();
        }
        // 운영자: 최근 알림 도착 기록 (예약한 시각이 지난 알림이 실제로 왔는지)
        if (Board.isOwner()) {
          st.closest('.set-row').insertAdjacentHTML('afterend', `<div class="set-row"><span>원격 푸시 테스트 (운영자)<small class="set-sub">내 폰으로 서버에서 알림을 보내 봐요 · 게임을 홈으로 내린 뒤 확인<br>토큰 ${Native.pushToken() ? '✅ 받음' : '❌ 아직 없음 (알림 허용 후 게임을 다시 켜 주세요)'}</small></span><button class="btn" id="s-rpush">보내기</button></div>`);
          const rp = box.querySelector('#s-rpush'); if (rp) rp.onclick = async () => { remotePush(); toast('5초 뒤에 보내요. 게임을 홈으로 내려 두세요', 2600); setTimeout(async () => { const r = await Cloud.fn('send-push', { test: true }); toast(r && r.sent ? `보냈어요 · 성공 ${r.sent} / ${r.total}` : `보내지 못했어요 ${esc(JSON.stringify(r || {}).slice(0, 120))}`, 4000); }, 5000); };
          const L = Push.arrivals().slice(-12).reverse(), f = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
          const raw = dg ? `${esc(dg.maker || '')} ${esc(dg.model || '')} · SDK ${dg.sdk} · 버킷 ${dg.bucket ?? '-'} · 제한 ${dg.bgRestricted ? 'O' : 'X'} · 최적화 제외 ${dg.batteryFree ? 'O' : 'X'} · 정확 ${dg.exact ? 'O' : 'X'} · 채널 ${dg.channel ?? '-'}` : '';
          (box.querySelector('#s-diagrow') || st.closest('.set-row')).insertAdjacentHTML('afterend', `<div class="set-row"><span>알림 도착 기록 (운영자)<small class="set-sub">${raw}</small><small class="set-sub">${L.length ? L.map(x => `${f(x.at)} ${x.ok ? '✅' : '❓'} ${esc(I18N.t(x.t || ''))}`).join('<br>') : '아직 기록이 없어요 (알림 시각이 지난 뒤 게임을 켜면 쌓여요)'}</small><small class="set-sub">✅ 알림 센터에 와 있었거나 눌러서 들어옴 · ❓ 확인 못 함 (안 왔거나, 이미 지웠음)</small></span></div>`);
        }
      }
    })();
    on('#s-push', async () => {
      const perm = await Native.notifyPerm();
      if (perm === 'granted' && s.push !== false) { s.push = false; s.pushAsked = true; Game.save(); Push.back(); settings(); return; } // 끄기
      s.pushAsked = true; const ok = perm === 'granted' || (await Native.notifyAsk());
      s.push = ok ? true : s.push; Game.save(); Push.back();
      if (!ok) toast('휴대폰 설정 → 저승사자 키우기 → 알림 → 알림 허용을 켜 주세요', 3500); else toast('🔔 알림을 켰어요', 1800);
      settings();
    });
    on('#s-ptest', async () => {
      const ok = await Native.notifyTest(I18N.t('🔔 알림 시험'), I18N.t('알림이 잘 와요! 저승에서 기다릴게요'));
      toast(ok ? '10초 뒤에 시험 알림이 와요. 홈으로 나가서 기다려 보세요' : '알림이 허용되지 않았어요. 켜짐을 먼저 눌러 주세요', 3500);
    });
    on('#s-ui', () => { const v = !uiHid(); document.body.classList.toggle('ui-off', v); try { localStorage.setItem('reaper_uioff', v ? '1' : '0'); } catch (e) {} settings(); });
    on('#s-snd', () => { s.sound = !s.sound; Sound.set(s.sound, s.bgm); Game.save(); settings(); });
    on('#s-snow', () => { s.snowOff = !s.snowOff; Game.save(); winterHud(); settings(); });
    on('#s-news', () => { closeModal(); setTimeout(() => newsGuide(0), 250); });
    on('#s-bgm', () => { s.bgm = !s.bgm; Sound.set(s.sound, s.bgm); Game.save(); settings(); });
    on('#s-reset', () => confirmBox(`<h2>${inn ? '이 기기 기록 지우기' : '처음부터'}</h2><p>${inn ? '이 기기의 기록만 지워요. 계정에 저장된 기록은 남아 있어요.' : '모든 진행이 지워집니다. 정말 할까요?'}</p>`, () => { if (inn) { Game.reset(); location.reload(); return; } Game.reset(); render(); charSelect(true); }));
    if (Board.online()) Board.checkOwner().then(o => {
      const h = box.querySelector('h2'); if (!o || !h || !document.body.contains(h)) return;
      h.insertAdjacentHTML('afterend', '<p class="adm-badge">🛡️ 운영자 모드 · 📢 공지 쓰기 / 📮 전체 우편 보내기를 쓸 수 있어요</p>');
      const a = box.querySelector('#s-adm'); if (a && inn) { a.outerHTML = '<button class="btn" id="s-inq">📨 문의 답변</button>'; on('#s-inq', () => { closeModal(); inquiryAdmin(); }); }
    });
  }
  // ---------- 개인정보처리방침 ----------
  function privacyModal() {
    modal(`<h2>개인정보처리방침</h2><iframe class="priv-frame" src="${APP.privacyUrl}?lang=${I18N.lang}" title="개인정보처리방침"></iframe><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
  }
  // ---------- 1:1 문의 ----------
  const ASK_CAT = ['결제', '오류 · 버그', '계정 · 로그인', '제안', '기타'];
  const agoT = t => ago(new Date(t).getTime());
  async function askModal() {
    if (!(Cloud.ready() && Cloud.signedIn())) {
      const mail = APP.supportEmail;
      const box = modal(`<h2>💬 1:1 문의</h2><p>로그인하면 게임 안에서 문의하고 답변을 받을 수 있어요.</p>${mail ? `<p class="mute">또는 이메일로 보내 주세요<br><b style="color:var(--gold)">${esc(mail)}</b></p>` : ''}
        <div class="acts">${mail ? '<button class="btn dark" id="ak-mail">이메일 보내기</button>' : ''}${Cloud.ready() ? '<button class="btn" id="ak-login">로그인</button>' : ''}<button class="btn dark" data-act="close">닫기</button></div>`);
      const m = box.querySelector('#ak-mail'); if (m) m.onclick = () => { location.href = `mailto:${mail}?subject=${encodeURIComponent('[저승사자 키우기] 문의')}&body=${encodeURIComponent(`\n\n---\n닉네임: ${S().name}\n기기 코드: ${userCode()}\n버전: ${APP.version} (${Native.platform()})`)}`; };
      const l = box.querySelector('#ak-login'); if (l) l.onclick = () => { closeModal(); loginScreen(true); };
      return;
    }
    let cat = ASK_CAT[0];
    const box = modal(`<h2>💬 1:1 문의</h2><p class="mute">운영자가 확인하고 이곳에 답변을 남겨요.</p>
      <div class="ask-cats">${ASK_CAT.map(c => `<button data-cat="${c}" class="${c === cat ? 'on' : ''}">${c}</button>`).join('')}</div>
      <textarea id="ak-body" maxlength="1000" rows="5" placeholder="어떤 일이 있었는지 자세히 적어 주세요.&#10;결제 문의는 주문 번호(영수증)를 함께 적어 주시면 빨라요."></textarea>
      <div class="acts"><button class="btn red" id="ak-send">보내기</button></div>
      <div class="set-sec">내 문의</div><div class="ask-list" id="ak-list"><p class="mute">불러오는 중…</p></div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { cat = b.dataset.cat; box.querySelectorAll('[data-cat]').forEach(x => x.classList.toggle('on', x === b)); });
    const load = async () => {
      const el = box.querySelector('#ak-list'); if (!el) return;
      try { const rows = await Cloud.inquiry.mine(); el.innerHTML = rows.length ? rows.map(r => `<div class="ask-item"><div class="ask-h"><em>${esc(r.category)}</em><small>${agoT(r.created_at)}</small><b class="${r.reply ? 'done' : ''}">${r.reply ? '답변 완료' : '확인 중'}</b></div><p>${esc(r.body)}</p>${r.reply ? `<div class="ask-reply"><b>운영자</b><p>${esc(r.reply)}</p></div>` : ''}</div>`).join('') : '<p class="mute">아직 보낸 문의가 없어요</p>'; }
      catch (e) { el.innerHTML = '<p class="mute">불러오지 못했어요</p>'; }
    };
    box.querySelector('#ak-send').onclick = async e => {
      const t = box.querySelector('#ak-body').value.trim(); if (t.length < 5) { toast('내용을 5자 이상 적어 주세요'); return; }
      e.target.disabled = true;
      try { await Cloud.inquiry.send(cat, t, S().name, `코드 ${userCode()} · ${Native.platform()} · v${APP.version} · 계급 ${S().rank} · ${navigator.userAgent.slice(0, 150)}`); box.querySelector('#ak-body').value = ''; toast('문의를 보냈어요. 답변이 오면 여기에서 볼 수 있어요', 2600); load(); }
      catch (err) { toast('보내지 못했어요. 잠시 후 다시 시도해 주세요', 2400); }
      e.target.disabled = false;
    };
    load();
  }
  async function inquiryAdmin(all) {
    const box = modal(`<h2>📨 문의 답변</h2><div class="ask-cats"><button id="ia-open" class="${all ? '' : 'on'}">답변 대기</button><button id="ia-all" class="${all ? 'on' : ''}">전체</button></div><div class="ask-list" id="ia-list"><p class="mute">불러오는 중…</p></div><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelector('#ia-open').onclick = () => { closeModal(); inquiryAdmin(false); };
    box.querySelector('#ia-all').onclick = () => { closeModal(); inquiryAdmin(true); };
    const el = box.querySelector('#ia-list');
    let rows = []; try { rows = await Cloud.inquiry.all(!all); } catch (e) { el.innerHTML = '<p class="mute">불러오지 못했어요</p>'; return; }
    el.innerHTML = rows.length ? rows.map(r => `<div class="ask-item"><div class="ask-h"><em>${esc(r.category)}</em><small>${esc(r.nick || '')} · ${agoT(r.created_at)}</small><b class="${r.reply ? 'done' : ''}">${r.reply ? '답변 완료' : '대기'}</b></div><p>${esc(r.body)}</p><small class="mute ask-info">${esc(r.info || '')} · ${esc(String(r.user_id).slice(0, 8))}</small>
      ${/^report\|/.test(r.info || '') ? `<div class="acts rep-mod"><button class="btn" data-mod="${esc(r.info)}">이 글 숨기기</button><button class="btn red" data-mod="${esc(r.info)}" data-ban="1">작성자 방명록 금지</button></div>` : ''}
      <textarea data-rid="${r.id}" rows="3" maxlength="1000" placeholder="답변 쓰기">${esc(r.reply || '')}</textarea><div class="acts"><button class="btn" data-reply="${r.id}">답변 ${r.reply ? '고치기' : '보내기'}</button></div></div>`).join('') : '<p class="mute">답변할 문의가 없어요 👍</p>';
    el.querySelectorAll('[data-mod]').forEach(b => b.onclick = async () => { const [, by, office] = b.dataset.mod.split('|'); try { await Board.modHide(by, office, !!b.dataset.ban); toast(b.dataset.ban ? '이 사람은 이제 방명록을 쓸 수 없어요' : '이 글을 숨겼어요'); } catch (e) { toast('처리하지 못했어요 (schema.sql 을 다시 실행했는지 확인)'); } });
    el.querySelectorAll('[data-reply]').forEach(b => b.onclick = async () => {
      const t = el.querySelector(`[data-rid="${b.dataset.reply}"]`).value.trim(); if (!t) return;
      try { await Cloud.inquiry.reply(+b.dataset.reply, t); toast('답변을 보냈어요'); closeModal(); inquiryAdmin(all); } catch (e) { toast('보내지 못했어요'); }
    });
  }
  // 신입 차사 7일 수련: 하루에 3개씩 열림 · 할 일마다 옥 · 하루치를 다 받으면 소환권 · 7일째는 소품까지
  function nbModal(keep) {
    const D = Game.NB_DAYS, day = Game.nbDay(), left = Math.max(0, BAL.nbWindow - day + 1), cur = keep != null ? keep : Math.min(D.length, day) - 1;
    const row = (d, i) => { const [k, n, t] = D[d][i], h = Math.min(n, Game.nbHave(k)), got = Game.nbSt().got[d + '-' + i], can = Game.nbCan(d, i);
      return `<div class="nb-r ${got ? 'got' : ''}"><div><b>${t}</b><small>${k === 'rank' ? (h >= n ? '완료' : '아직') : `${fmt(h)} / ${fmt(n)}`} · <span class="nb-sv">혼 ${Game.nbMin(d)}분치</span></small><i style="width:${Math.round(h / n * 100)}%"></i></div>${got ? '<button class="btn dark" disabled>받음</button>' : `<button class="btn ${can ? 'red' : 'dark'}" data-nb="${d}-${i}" ${can ? '' : 'disabled'}>${RIC('jade')}${BAL.nbJade}</button>`}</div>`; };
    const tab = d => { const open = d < day, done = Game.nbDayDone(d), any = open && D[d].some((_, i) => Game.nbCan(d, i)); return `<button class="nb-t ${d === cur ? 'on' : ''} ${done ? 'done' : ''} ${open ? '' : 'lock'}" data-nbd="${d}">${done ? '✓' : open ? d + 1 : '🔒'}<small>${d + 1}일</small>${any ? '<i class="dot on"></i>' : ''}</button>`; };
    const last = cur === D.length - 1, gift = `${RIC('tk')}소환권 ${last ? BAL.nbTk7 : BAL.nbTk}${last ? ' · 소품 「새싹 화분」' : ''}`;
    const body = cur < day ? D[cur].map((_, i) => row(cur, i)).join('') : `<p class="nb-lock">🔒 ${cur + 1}일째에 열려요 (앞으로 ${cur + 1 - day}일)</p>`;
    const box = modal(`<h2 class="nb-h"><img class="px nb-ic" src="${IC('sprout', 2)}" alt=""> 신입 차사 7일 수련</h2><p class="mute">하루에 ${D[0].length}개씩 열려요 · 할 일마다 옥과 혼 · 남은 기간 ${left}일 · 전체 ${Object.keys(Game.nbSt().got).length}/${Game.nbTotal()}</p><div class="nb-tabs">${D.map((_, d) => tab(d)).join('')}</div>
      <div class="nb-list">${body}</div><p class="nb-gift">${cur + 1}일째 ${D[cur].length}개를 모두 받으면 <b>${gift}</b>${Game.nbDayDone(cur) ? ' <em>받음</em>' : ''}</p><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-nbd]').forEach(b => b.onclick = () => { Sound.play('tap'); nbModal(+b.dataset.nbd); });
    box.querySelectorAll('[data-nb]').forEach(b => b.onclick = () => { const [d, i] = b.dataset.nb.split('-').map(Number), rw = Game.nbClaim(d, i); if (!rw) return; Sound.play('collect', 2);
      toast(`${RIC('jade')}옥 +${rw.jade} · ${RIC('soul')}혼 +${fmt(rw.souls)}${rw.tickets ? ` · ${RIC('tk')}소환권 +${rw.tickets}` : ''}`, 2200); if (rw.decor) setTimeout(() => got('소품 「새싹 화분」을 받았어요<br>집무실에 놓아 보세요', { title: '신입 7일 수련 완료!', src: decoThumb('nb_sprout', 4) }), 600); render(); nbModal(d); });
  }
  function attendModal() {
    const st = Game.attendState(), cur = st.can ? st.streak : S().attend.streak;
    const box = modal(`<h2>저승 출근부</h2><p>쉬는 날이 있어도 도장은 남아요. 7번째 출근에 큰 보상!</p>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0">${ATTEND.map((r, i) => `<div class="pbox" style="padding:6px 2px;font-size:10px;${i < cur ? 'opacity:.45' : ''}${st.can && i === st.streak ? ';box-shadow:0 0 0 2px var(--gold)' : ''}">${i + 1}일<br><img class="px" src="${IC('jade', 3)}" style="width:20px;margin:3px 0"><br>${r}${i < cur ? '<br><b class="shift-stamp">출근</b>' : ''}</div>`).join('')}</div>
      ${(() => { const ai = Ret.atInfo(); if (!ai) return ''; const n = st.can ? ai.n + 1 : ai.n, nx = Ret.atNext(n - (st.can ? 1 : 0)), rw = nx && Ret.atRw(nx.m); return `<div class="gl-card pbox"><b>${ai.n ? `누적 출석 ${ai.n}일째` : '오늘 출석하면 누적 출석이 시작돼요'}</b>${nx ? `<small>${nx.m}일째 보상까지 ${nx.at - ai.n}일 · ${RIC('jade')}옥 ${rw[0]}${rw[1] ? ` · ${RIC('tk')}소환권 ${rw[1]}` : ''}</small>` : ''}<small class="mute">며칠 쉬어도 출근 기록은 그대로예요</small></div>`; })()}
      <div class="acts"><button class="btn red" id="a-go" ${st.can ? '' : 'disabled'}>${st.can ? '출석하기' : '내일 또 만나요'}</button></div>`);
    box.querySelector('#a-go').onclick = () => { const r = Game.attend(); if (r) { Sound.play('buy'); closeModal(); got(`<b class="shift-stamp">출근</b> 옥 +${r}`, { ic: 'jade' }); const m = Ret.attended(); if (m) popStreak(m); } };
  }

  // ---------- 스토리 ----------
  const nameFill = t => t.replace(/\{name\}/g, S().name || '차사');
  function portrait(sp) {
    const k = 'por' + sp + (sp === 'me' ? S().kind + S().rank : '');
    if (urls[k]) return urls[k];
    const dark = c0 => { const d = document.createElement('canvas'); d.width = c0.width; d.height = c0.height; const x2 = d.getContext('2d'); x2.filter = 'grayscale(1) brightness(0.55) sepia(1) hue-rotate(230deg) saturate(2.2)'; x2.drawImage(c0, 0, 0); return d; };
    const c = sp === 'me' ? SP.reaper(S().kind || 'm', S().rank, 'idle', 0, evDeco()) : sp === 'gangrim' ? SP.reaper('m', 4, 'idle', 0) : sp === 'yeomra' ? SP.reaper('m', 8, 'idle', 0) : sp === 'wraith' ? SP.wraith(0)
      : sp === 'judge' ? SP.reaper('m', 5, 'idle', 0) : sp === 'muk' ? dark(SP.reaper('m', 6, 'idle', 0)) : sp === 'minion' ? SP.mini('idle', 0) : sp === 'sib' ? SP.npc('elder') : sp === 'kkachi' ? SP.pet(PETS.find(p => p.id === 'kkachi'), 0) : SP.npc(sp);
    return (urls[k] = toURL(c, 5));
  }
  function talk(lines, done) {
    let i = 0;
    const o = overlay(`<div class="tk-bg"></div><div class="tk-box"><img class="px tk-por" id="tk-por"><div class="tk-txt"><b id="tk-name"></b><p id="tk-line"></p><small>터치해서 계속 ▶</small></div></div>`);
    const show = () => {
      const [sp, txt] = lines[i];
      const narr = sp === 'narr'; o.classList.toggle('narr', narr);
      if (!narr) { $('#tk-por').src = portrait(sp); $('#tk-por').classList.toggle('flip', sp !== 'me'); }
      $('#tk-name').textContent = narr ? '' : nameFill(SPEAKERS[sp]); $('#tk-line').textContent = nameFill(txt);
      Sound.play('open');
    };
    show();
    o.onclick = () => { i++; if (i >= lines.length) { o.onclick = null; closeOverlay(); done && done(); } else show(); };
  }
  let siWait = 0;
  function storyIntro() {
    const c = Story.cur(); if (c.end || c.intro) return;
    if ($('#modal').classList.contains('on') || $('#promo').classList.contains('on')) { if (!siWait) siWait = setTimeout(() => { siWait = 0; storyIntro(); }, 700); return; }   // 다른 창 · 연출이 떠 있으면 닫힌 뒤에 (새 장소 안내 위로 장 제목이 겹치던 문제)
    const o = overlay(`<div class="tk-bg"></div><div class="ch-card"><small>제 ${c.ch + 1}장</small><b>${c.C.title}</b></div>`); Sound.play('promote');
    setTimeout(() => talk(c.C.intro, () => { Story.seenIntro(); if (S().tut === 0) tutStart(); else newQuestToast(); }), 1600);
  }
  function newQuestToast() { const c = Story.cur(); if (c.end || c.done) return; toast(`📜 새 퀘스트: ${c.Q.t}`, 4500, questHelp(c.Q) ? [{ label: '🧭 바로 가기', cls: '', fn: () => questGo(Story.cur().Q) }] : undefined); }
  function storyBar() {
    const c = Story.cur(), e = $('#story-bar');
    if (c.end) { e.innerHTML = '📜 이야기 완결 · 윤회로 새 생을'; e.classList.remove('done'); return; }
    e.innerHTML = `<span>📜 ${c.ch + 1}장</span> ${c.Q.t} <b>${fmt(c.have)}/${fmt(c.need)}</b>${c.done ? '<i class="sb-claim"> · 보상 받기!</i>' : ''}`;
    e.classList.toggle('done', c.done);
  }
  function storyTap() {
    if (tutEl && TK === 'tut' && TL[S().tut] && TL[S().tut].target === '#story-bar') { tutEv('ok'); return; }   // 마지막 안내가 가리키는 퀘스트 막대를 눌러도 안내를 마침 (창이 열려 '시작하기'가 사라지던 문제)
    const c = Story.cur(); if (c.end) return;
    if (!c.intro) { storyIntro(); return; }
    if (c.done) {
      const R = c.Q.r, res = Story.claim(); if (!res) return;
      Sound.play('promote');
      toast(`퀘스트 완료! ${Story.rewardText(R)}${res.got.souls ? ` (+${fmt(res.got.souls)})` : ''}`, 3000);
      if (res.chapterDone) { const gd = Decor.grantStory(res.doneCh); if (gd.length) setTimeout(() => toast(`🏮 이야기 기념 소품 「${gd.map(d => d.name).join(', ')}」을(를) 받았어요! 집무실을 꾸며 보세요`, 4200), 400); }
      if (res.chapterDone) talk(res.outro, () => res.mem ? memoryCard(res.mem, Story.memories().length, () => setTimeout(storyIntro, 300)) : setTimeout(storyIntro, 300));
      if (!res.chapterDone) setTimeout(newQuestToast, 900);
      storyBar(); return;
    }
    if (c.Q.k === 'clue') { if (S().tut !== 'done' && S().tut != null) return; Scene.focusClue(c.ch); toast('✦ 지도에서 빛나는 단서를 찾아 눌러 보세요', 2600); if (sheetOpen()) closeSheet(); return; }
    storyModal();
  }
  // 기억 조각 카드 (장을 끝낼 때)
  function memoryCard(m, n, done) {
    Sound.play('promote');
    const o = overlay(`<div class="tk-bg"></div><div class="mem-card"><small>기억 조각 ${n} / ${Story.memTotal}</small><div class="mem-ic">❖</div><b>「${nameFill(m.t)}」</b><p>${nameFill(m.d)}</p><button class="btn red" id="mem-ok">간직하기</button></div>`);
    o.querySelector('#mem-ok').onclick = () => { closeOverlay(); done && done(); };
  }
  function memoriesModal() {
    const ms = Story.memories();
    const box = modal(`<h2>❖ 기억 조각 ${ms.length}/${Story.memTotal}</h2><p class="mute">장을 끝낼 때마다 잃어버린 기억이 하나씩 돌아와요</p>
      <div class="mem-list">${STORY.map((C, i) => C.mem ? (i < S().story.ch ? `<div class="mem-row"><b>「${nameFill(C.mem.t)}」</b><p>${nameFill(C.mem.d)}</p></div>` : '<div class="mem-row lock"><b>「? ? ?」</b><p>아직 떠오르지 않은 기억</p></div>') : '').join('')}</div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
  }
  function replayModal() {
    const n = Math.min(S().story.ch + 1, STORY.length);
    const box = modal(`<h2>📜 이야기 다시 보기</h2><div class="rp-list">${STORY.slice(0, n).map((C, i) => `<div class="rp-row"><span>제 ${i + 1}장 · ${C.title}</span><button class="btn" data-rp="${i}:intro">시작</button>${i < S().story.ch ? `<button class="btn dark" data-rp="${i}:outro">끝</button>` : ''}</div>`).join('')}</div><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { const [i, k] = b.dataset.rp.split(':'); closeModal(); talk(STORY[+i][k]); });
  }
  // ---------- 메인 퀘스트 길잡이: 하는 방법 + 바로 가기 ----------
  const QUEST_HELP = {
    'cnt.soul': ['떠다니는 혼령은 저승사자와 졸개가 알아서 거둬요. 직접 톡 누르면 더 빨리 모여요.', 'soul'],
    'cnt.tap': ['화면에 떠다니는 혼령을 손가락으로 톡 누르세요.', 'soul'],
    pen: ['아래 [성장] 탭에서 명부 필력의 강화 버튼을 눌러 경험치를 100%까지 채우세요.', 'grow'],
    lv: ['[성장] · [졸개] 탭에서 강화하면 업그레이드 레벨이 오르고, 그 합이 차사 레벨이에요. 싼 강화부터 눌러 보세요.', 'grow'],
    minion: ['아래 [졸개] 탭에서 졸개 차사 고용을 누르세요.', 'minion'],
    'cnt.wraith': ['원귀는 1~2분마다 나타나요. 나타나면 빠르게 연타해서 퇴치하세요!', 'wraith'],
    clue: ['지도 위에서 빛나는 ✦ 단서를 찾아 누르세요.', 'clue'],
    rank: ['[승진] 탭에서 차사 레벨 조건을 채우면 승진하기 버튼으로 바로 승진해요.', 'rank'],
    rankNow: ['[승진] 탭에서 차사 레벨 조건을 채우면 승진하기 버튼으로 바로 승진해요.', 'rank'],
    pets: ['아래 [영물] 탭에서 소환권이나 옥으로 영물을 불러오세요.', 'pet'],
    'cnt.prop': ['지도의 나무 · 항아리 · 장승 위에 반짝임이 뜨면 눌러서 살펴보세요.', 'prop'],
    dex: ['가끔 나타나는 특별한 혼령을 거두거나 파견 보상으로 얻으면 도감에 등록돼요.', 'dex'],
    'cnt.harvest': ['[생활] → 꽃밭에서 씨앗을 심고, 다 자라면 눌러서 수확하세요.', 'garden'],
    'cnt.brew': ['[생활] → 주막에서 꽃으로 탕약을 달이세요. 꽃이 없으면 꽃밭에서 먼저 수확해요.', 'tavern'],
    'cnt.send': ['[생활] → 파견에서 순찰지를 골라 졸개를 보내세요.', 'expe'],
    'cnt.parade': ['백귀야행은 30분마다 찾아와요 (하루 ' + BAL.PARADE_FREE + '번). 오른쪽 👹 버튼에 표시가 뜨면 눌러서 들어가세요.', 'parade'],
    'cnt.judge': ['집무실에 들어가 망자 심판을 하세요. (하루 5명)', 'office'],
    reborn: ['[승진] 탭 아래쪽의 윤회하기를 누르세요.', 'rank'],
  };
  const questHelp = Q => QUEST_HELP[Q.k] || null;
  let guideEl = null, guideT = 0;
  function guideOff() { if (guideEl) { guideEl.remove(); guideEl = null; } clearTimeout(guideT); }
  // 손가락으로 가리키기: 선택자(요소) 또는 화면 좌표 {x, y}
  function guidePoint(t, ms = 5000) {
    guideOff();
    if (typeof t === 'string') { const e = document.querySelector(t), g = e && e.closest('.mgrp'); if (g && !g.classList.contains('open')) mgOpen(g); }
    let r;
    if (typeof t === 'string') { const e = document.querySelector(t); if (!e) return; e.scrollIntoView && e.scrollIntoView({ block: 'nearest' }); r = e.getBoundingClientRect(); }
    else { const c = $('#stage').getBoundingClientRect(); r = { left: c.left + t.x - 20, top: c.top + t.y - 20, width: 40, height: 40 }; }
    guideEl = document.createElement('div'); guideEl.id = 'guide';
    guideEl.innerHTML = `<div class="gd-ring" style="left:${r.left - 4}px;top:${r.top - 4}px;width:${r.width + 8}px;height:${r.height + 8}px"></div><div class="tut-hand" style="left:${r.left + r.width / 2 - 10}px;top:${r.top + r.height - 4}px">👆</div>`;
    document.body.appendChild(guideEl);
    guideT = setTimeout(guideOff, ms);
    setTimeout(() => addEventListener('pointerdown', guideOff, { once: true }), 300);
  }
  function questGo(Q) {
    const h = questHelp(Q); if (!h) return;
    closeModal();
    const g = h[1], inMenu = { grow: ['grow', '[data-buy="pen"]'], minion: ['minion', '[data-buy="minion"]'], rank: ['rank', '#tabs [data-tab="rank"]'], pet: ['pet', '[data-pull]'] }[g];
    if (Q.k === 'lv') { goTab('grow'); setTimeout(() => { const best = UPGRADES.filter(U => { const e = document.querySelector(`[data-buy="${U.id}"]`); return e && !e.disabled; }).sort((a, b) => Game.cost(a.id) - Game.cost(b.id))[0]; guidePoint(best ? `[data-buy="${best.id}"]` : '#tabs [data-tab="grow"]'); }, 350); }
    else if (inMenu) { goTab(inMenu[0]); setTimeout(() => guidePoint(document.querySelector(inMenu[1]) ? inMenu[1] : `#tabs [data-tab="${inMenu[0]}"]`), 350); }
    else if (g === 'garden' || g === 'tavern' || g === 'expe' || g === 'dex') { openLife(g); if (g === 'garden') Scene.focus('garden'); setTimeout(() => guidePoint(`[data-sub="${g}"]`, 3000), 350); }
    else if (g === 'clue') { if (sheetOpen()) closeSheet(); Scene.focusClue(Story.cur().ch); setTimeout(() => guidePoint(Scene.clueScreen(Story.cur().ch)), 200); toast('✦ 지도에서 빛나는 단서를 찾아 눌러 보세요', 2600); }
    else if (g === 'prop') { if (sheetOpen()) closeSheet(); const p = Scene.focusProp(); if (p) setTimeout(() => guidePoint(Scene.focusProp() || p), 200); else toast('지금은 살펴볼 소품이 없어요. 조금 뒤에 다시 반짝여요', 2600); }
    else if (g === 'soul') { if (sheetOpen()) closeSheet(); Scene.soulNear(); setTimeout(() => { const p = Scene.nearestSoul(); if (p) guidePoint(p, 3500); }, 150); }
    else if (g === 'wraith') { if (sheetOpen()) closeSheet(); toast(`👻 다음 원귀까지 약 ${Math.max(1, Math.ceil(nextWraith))}초. 나타나면 연타!`, 3000); }
    else if (g === 'parade') { if (sheetOpen()) closeSheet(); guidePoint('#btn-parade'); const pl = (S().parade.next - Date.now()) / 1000; toast(parade ? '백귀야행 진행 중!' : pl > 0 ? `👹 백귀야행까지 ${fmtClock(pl)}` : '👹 지금 백귀야행에 들어갈 수 있어요!', 3000); }
    else if (g === 'office') { if (sheetOpen()) closeSheet(); if (S().rank < 1) { toast('집무실은 말단 차사로 승진하면 열려요', 2600); return; } if (!Scene.inOffice()) guidePoint('#btn-office'); else guidePoint('#of-judge'); }
  }
  function storyModal() {
    const c = Story.cur();
    const box = modal(`<h2>제 ${c.ch + 1}장 · ${c.C.title}</h2>
      ${c.C.quests.map((q, i) => `<div class="qrow pbox ${i < c.q ? 'mute' : ''}"><div class="info"><b>${i < c.q ? '✔ ' : i === c.q ? '▶ ' : ''}${q.t}</b>${i === c.q ? ` <span class="mute">${fmt(c.have)}/${fmt(c.need)}</span><div class="bar"><i style="width:${Math.min(100, (c.have / c.need) * 100)}%"></i></div>` : ''}${i === c.q && !c.done && questHelp(q) ? `<div class="q-help">💡 <span>${questHelp(q)[0]}</span></div>` : ''}<div class="mute" style="font-size:10px;margin-top:3px">보상: ${Story.rewardText(q.r)}</div></div>${i === c.q && !c.done && questHelp(q) ? '<button class="btn red q-go" id="st-go">🧭 바로 가기</button>' : ''}</div>`).join('')}
      <div class="acts"><button class="btn dark" id="st-replay">이야기 다시 보기</button><button class="btn dark" id="st-mem">❖ 기억 ${Story.memories().length}/${Story.memTotal}</button><button class="btn red" data-act="close">닫기</button></div>`);
    box.querySelector('#st-replay').onclick = () => { closeModal(); replayModal(); };
    const go = box.querySelector('#st-go'); if (go) go.onclick = () => questGo(c.Q);
    box.querySelector('#st-mem').onclick = () => { closeModal(); memoriesModal(); };
  }

  // ---------- 튜토리얼 (처음 시작할 때 손가락으로 안내) ----------
  const TUT = [
    { text: '떠도는 <b>혼령</b>을 톡 눌러 거둬 보세요!', target: 'soul', ev: 'tap' },
    { text: '모은 혼으로 <b>명부 필력</b>을 올리면 혼을 더 많이 거둬요. 눌러 보세요!', target: '[data-buy="pen"]', ev: 'buy', grant: 'souls', tab: 'grow' },
    { text: '첫 동료를 만나세요. <b>졸개</b> 탭을 눌러요!', target: '#tabs [data-tab="minion"]', ev: 'tab:minion' },
    { text: '첫 졸개는 <b>무료</b>예요. 고용하면 혼을 함께 거둬요!', target: '[data-buy="minion"]', ev: 'buy', tab: 'minion' },
    { text: '아래 소환 탭을 눌러 보세요. 저승사자를 돕는 영물이 있어요!', target: '#tabs [data-tab="pet"]', ev: 'tab:pet' },
    { text: '첫 소환은 <b>무료 10회</b>! S급 1마리 확정이에요.', target: '[data-pull="ticket10"]', ev: 'pull', grant: 'ticket', tab: 'pet' },
    { text: '화면 위 <b>퀘스트</b>를 따라가면 옥과 소환권을 받아요. 이제 마음껏 근무하세요!', target: '#story-bar', ev: 'ok', last: true },
  ];
  // 집무실 안내 (첫 승진 뒤)
  const OTUT = [
    { text: '승진 축하해요! 이제 <b>나만의 집무실</b>이 생겼어요. 오른쪽 <b>집무실</b> 버튼을 눌러 들어가 보세요.', target: '#btn-office', ev: 'office' },
    { get text() { return `책상에 <b>결재 서류</b>가 쌓였어요. ${BAL.DOC_EVERY / 3600e3}시간마다 1건씩 (최대 3건) 올라와요. 결재하면 <b>혼과 옥</b>을 받아요!`; }, target: '#of-docs', ev: 'docs', grant: 'docs' },
    { text: '<b>부하 파견</b>: 부하를 보내면 꺼져 있는 동안에도 보상을 가져와요. 승진할수록 부하가 늘어 <b>파견 칸도 늘어나요</b>.', target: '#of-expe', ev: 'expe' },
    { text: '<b>망자 심판</b>: 생전 기록을 보고 극락·지옥을 가려요. 하루 5명! 맞히면 보상이 커요. 첫 망자를 심판해 보세요.', target: '#of-judge', ev: 'judge' },
  ];
  let tutEl = null, TL = TUT, TK = 'tut';
  function tutStart() { TL = TUT; TK = 'tut'; S().tut = 0; Game.save(); tutShow(); }
  function officeTutCheck() {
    const s = S(); if (!s.kind || tutEl || mtEl || s.tut !== 'done' || s.otut === 'done' || s.rank < 1 || newbHold()) return;
    if ($('#modal').classList.contains('on') || $('#promo').classList.contains('on') || parade) return;
    // 처음이면 0단계부터, 앱을 껐다 켜서 중간에 끊겼으면 이어서 (집무실 밖이면 '들어가기'부터 다시)
    const was = typeof s.otut === 'number' ? s.otut : 0;
    TL = OTUT; TK = 'otut'; s.otut = Scene.inOffice() ? Math.max(1, was) : 0; if (Scene.inOffice()) enterOffice(); Game.save(); tutShow();
  }
  function tutShow() {
    const st = TL[S()[TK]]; if (!st) return tutEnd();
    // 안내가 뜰 때는 열려 있는 창·아래 메뉴를 닫고 시작 (메뉴 안을 가리키는 단계는 유지)
    if ($('#modal').classList.contains('on')) closeModal();
    const inSheet = st.target.startsWith('[data-'); // [data-…] 대상은 아래 메뉴 안의 버튼
    if (!st.tab && !inSheet && sheetOpen()) closeSheet();
    if (st.tab && (tab !== st.tab || !sheetOpen())) goTab(st.tab);
    if (st.target === '[data-buy="minion"]') { mult = 1; render(); }
    if (st.grant === 'souls') { const c = Game.cost('pen'); if (S().souls < c) Game.gain(c - S().souls); }
    if (st.grant === 'ticket' && !S().tickets) { S().tickets = 1; render(); }
    if (st.grant === 'docs' && !Life.docsCount()) { S().docs.last = Date.now() - 2 * 3600e3 - 1000; officeBar(); }
    if (st.target === 'soul') Scene.soulNear();
    if (!tutEl) { tutEl = document.createElement('div'); tutEl.id = 'tut'; document.body.appendChild(tutEl); }
    tutEl.classList.toggle('first-shift', TK === 'tut');
    tutEl.innerHTML = `<div class="tut-spot"></div><div class="tut-hand">👆</div><div class="tut-box"><span class="tut-n">${TK === 'otut' ? '집무실 안내 ' : ''}${S()[TK] + 1}/${TL.length}</span><p>${I18N.on ? I18N.t(st.text.replace(/<[^>]+>/g, '')) : st.text}</p><div class="tut-acts">${st.last ? '<button class="btn red" id="tut-ok">시작하기</button>' : ''}<button class="tut-skip" id="tut-skip">안내 건너뛰기</button></div></div>`;
    tutEl.querySelector('#tut-skip').onclick = () => tutEnd();
    const ok = tutEl.querySelector('#tut-ok'); if (ok) ok.onclick = () => tutEv('ok');
    tutPlace();
  }
  function tutPlace() {
    if (!tutEl) return;
    const st = TL[S()[TK]]; if (!st) return;
    let r;
    if (st.target === 'soul' || st.target === 'ground') { const c = $('#stage').getBoundingClientRect(); const p = st.target === 'soul' ? Scene.nearestSoul() : Scene.groundSpot(); r = p ? { left: c.left + p.x - 22, top: c.top + p.y - 26, width: 44, height: 44 } : { left: c.left + c.width * 0.25, top: c.top + c.height * 0.55, width: c.width * 0.5, height: c.height * 0.3 }; }
    else { const e = document.querySelector(st.target); if (!e) return; r = e.getBoundingClientRect(); }
    { const gone = !r.width || !r.height; tutEl.classList.toggle('nt', gone); if (gone) return; }   // 가리킬 버튼이 숨겨지면(방 · 집무실 안 등) 안내를 잠시 숨김 · 다시 보이면 띄움 (구석을 가리키며 화면이 어두워지던 것)
    const sp = tutEl.querySelector('.tut-spot'), hd = tutEl.querySelector('.tut-hand'), bx = tutEl.querySelector('.tut-box');
    sp.style.cssText = `left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px`;
    hd.style.cssText = `left:${r.left + r.width / 2 - 10}px;top:${r.top + r.height - 4}px`;
    const below = r.top < innerHeight * 0.5;
    bx.style.cssText = below ? `top:${Math.min(innerHeight - 140, r.top + r.height + 40)}px` : `top:${Math.max(10, r.top - Math.max(130, (bx.offsetHeight || 0) + 22))}px`;   // 글이 길어 상자가 높아도 가리키는 버튼을 덮지 않게
  }
  function tutEv(ev) {
    if (!tutEl) return;
    const st = TL[S()[TK]]; if (!st || st.ev !== ev) return;
    if (TK === 'tut') Game.fun({ tap: 'tap', buy: 'buy', pull: 'pull' }[ev] || '');
    S()[TK]++; Game.save(); Sound.play('buy');
    if (S()[TK] >= TL.length) return tutEnd(true);
    setTimeout(tutShow, ev === 'pull' ? 3600 : 350);
  }
  function tutEnd(done) {
    S()[TK] = 'done'; if (tutEl) { tutEl.remove(); tutEl = null; }
    if (TK === 'tut' && S().newbie && !S().fest && Game.festStart()) setTimeout(festStartBox, 900);
    if (done && TK === 'tut') { Game.fun('tut'); S().jade += BAL.TUT_JADE; gotQ(`튜토리얼 완료! 옥 +${BAL.TUT_JADE}`, { ic: 'jade' }); }
    if (done && TK === 'otut') { S().jade += BAL.OTUT_JADE; S().tickets = (S().tickets || 0) + BAL.OTUT_TK; if (BAL.mapsOn) gotQ(`집무실 안내 완료! 옥 +${BAL.OTUT_JADE} · 소환권 +${BAL.OTUT_TK}<br>승진할수록 집무실이 넓어지고 부하가 늘어나요`, { ic: 'jade' }); else setTimeout(() => toast(`집무실 안내 완료! 옥 +${BAL.OTUT_JADE} · 소환권 +${BAL.OTUT_TK}<br>승진할수록 집무실이 넓어지고 부하가 늘어나요`, 4000), 600); }   // 대개편: 보상은 보상 팝업으로
    TL = TUT; TK = 'tut'; Game.save();
  }
  // ---------- 지역 안내 (맵 대개편 · 첫 만남 · BAL.mapsOn): 그 상황이 처음 생길 때 한 번씩, 튜토리얼과 같은 안내 상자 ----------
  // 기록: S().mtip = { 안내키: 1 } · 보상 없음 · 튜토리얼 · 입문 축제가 끝난 뒤 · 다른 창 · 보상 팝업 · 안내 · 백귀야행 · UI 숨김 · 집무실 · 남의 집무실 · 아래 메뉴가 없을 때만
  // 이미 진행한 1.1.1 사용자도 해당 상황(지나온 지역이 생김 · ! 사람이 보임 · 이벤트 · 특산물 · 숨은 상자)이 화면에 생기면 그때 한 번
  // 안내가 몰려 뜨던 원인: 조건이 '그 상황'이 아니라 '늘 참'(지나온 지역 2곳 이상 · 화면 어딘가 ! 사람)이라 접속 · 튜토리얼 · 입문 축제 직후 15초 간격으로 줄줄이 떴음
  // → 상황 조건(가까이 · 방금 생김) + 접속 뒤 기다림 + 다른 창이 닫히고 조용한 시간 + 안내 사이 간격 + 접속당 · 하루 개수 한도 (아래 MT_*)
  const MT_BOOT = 60000, MT_CALM = 8000, MT_GAP = 90000, MT_SESS = 4, MT_DAY = 6, MT_OLD = 300000, MT_RDEX = 120000;
  const MTIP = [
    { k: 'ev', text: '<b>지역 이벤트</b>가 생겼어요! 눌러서 함께하면 혼과 옥을 받아요. 잠시 뒤 사라지니 서둘러요.', at: () => Scene.tipSpot && Scene.tipSpot('ev') },
    { k: 'sp', text: '반짝이는 건 이 지역 <b>특산물</b>이에요. 눌러서 주워 두면 지역 첫 사람의 <b>이어지는 부탁</b>에 쓸 수 있어요.', at: () => (Scene.tipSpot && Scene.tipSpot('sp')) || (mtSpN() > mtSp0 && Scene.tipSpot && Scene.tipSpot('me')) },   // 처음 보였을 때 · 안내 전에 먼저 주웠으면 주운 뒤
    { k: 'rdex', text: '<b>지역 도감</b>에 처음 올랐어요! 아래 <b>생활</b> 탭의 도감에서 지역마다 모은 것을 볼 수 있고, 다 모으면 보상도 받아요.', at: () => (mtRdex && Date.now() - mtRdex < MT_RDEX && document.querySelector('#tabs [data-tab="life"]') ? '#tabs [data-tab="life"]' : null) },
    { k: 'npc', text: '머리 위에 <b>!</b>가 뜬 사람은 부탁이 있어요. <b>?</b>가 뜨면 다 한 부탁을 알리러 가면 돼요. 눌러서 말을 걸어 보세요.', at: () => Scene.tipSpot && Scene.tipSpot('npc') },
    { k: 'hide', text: '구석에 무언가 반쯤 묻혀 있어요! 지역마다 <b>숨은 장소</b>가 하나씩 있어요. 눌러서 열어 보세요.', at: () => Scene.tipSpot && Scene.tipSpot('hide') },
    // 지역 이름표: 이번 접속에 두 번째 지역이 막 열렸을 때(승진 연출이 닫히고 조용해진 뒤) · 원래 2곳 이상이던 사용자는 접속하고 5분 뒤
    { k: 'region', text: '지역 이름표를 누르면 <b>지나온 지역</b>으로 다시 갈 수 있어요. 남은 지역 도감과 부탁도 마저 해 보세요!', at: () => { const n = mtRegN(); if (n < 2 || !$('#region') || !$('#region').offsetParent) return null; return mtReg0 >= 2 && Date.now() - mtBoot < MT_OLD ? null : '#region'; } },
  ];
  let mtEl = null, mtCur = null, mtAt = 0, mtRdex = 0, mtShownAt = 0, mtBoot = Date.now(), mtCalm = Date.now(), mtSess = 0, mtReg0 = -1, mtSp0 = -1, mtNoCap = 0;
  const mtSeen = () => S().mtip || (S().mtip = {});
  const mtDay = () => { const s = S(), d = new Date().toDateString(); if (!s.mtipD || s.mtipD.d !== d) s.mtipD = { d, n: 0 }; return s.mtipD; };
  const mtRegN = () => { const c = Game.mapCur && Game.mapCur(); if (!c) return 0; let n = 0; for (let w = c.w; w >= 0 && n < 2; w--) REGIONS.forEach((_, i) => { if (Game.mapCan(w, i)) n++; }); return n; };
  const mtSpN = () => { const r = S().rx; return r && r.spd ? Object.keys(r.spd).length : 0; };
  // 다른 일이 벌어지는 중(튜토리얼 · 입문 축제 · 이야기 · 창 · 보상 팝업 · 승진 · 백귀야행 · 집무실 · 남의 집무실 · UI 숨김 …)이면 조용한 시간을 처음부터 다시 셈
  const mtBusy = () => !S().kind || S().tut !== 'done' || newbHold() || tutEl || !popFree() || gotList.length || visiting || sheetOpen() || $('#rgdrop') || document.body.classList.contains('ui-off') || document.body.classList.contains('parading') || document.body.classList.contains('in-office-t')
    || (Scene.inOffice && Scene.inOffice()) || (Scene.inRoom && Scene.inRoom()) || Date.now() - promoAt < 3000;
  const mtFree = () => BAL.mapsOn && BAL.mapTipsOn && typeof WORLDS !== 'undefined' && !mtEl && !mtBusy() && Date.now() - mtBoot > MT_BOOT && Date.now() - mtCalm > MT_CALM && Date.now() - mtAt > MT_GAP && (mtNoCap || (mtSess < MT_SESS && mtDay().n < MT_DAY));
  function mtCheck() {
    if (mtEl) { if (!mtCur || $('#modal').classList.contains('on') || $('#promo').classList.contains('on') || document.querySelector('.tk-bg') || tutEl || parade || sheetOpen() || document.body.classList.contains('ui-off') || document.body.classList.contains('parading')) { const back = mtCur && Date.now() - mtShownAt < 3000, rd = mtRdex; if (back) { delete mtSeen()[mtCur.k]; mtSess = Math.max(0, mtSess - 1); mtDay().n = Math.max(0, mtDay().n - 1); Game.save(); } mtOff(); if (back) { mtRdex = rd; mtAt = 0; } } return; }   // 뜨자마자 다른 창에 가려지면 다음에 다시 (한도에서도 뺌)
    if (!BAL.mapsOn || !BAL.mapTipsOn || typeof WORLDS === 'undefined' || !S().kind) return;   // 맵 안내는 BAL.mapTipsOn 으로 켤 때만
    if (mtReg0 < 0 && S().tut === 'done') { mtReg0 = mtRegN(); mtSp0 = mtSpN(); }   // 이번 접속 처음 상태 (이 뒤로 새로 생긴 것만 '방금 생김')
    if (mtBusy()) { mtCalm = Date.now(); return; }
    if (!mtFree()) return; const seen = mtSeen();
    for (const T of MTIP) { if (seen[T.k]) continue; let t = null; try { t = T.at(); } catch (e) {} if (t) return mtShow(T); }
  }
  function mtShow(T) {
    mtSeen()[T.k] = 1; mtSess++; mtDay().n++; Game.save(); mtCur = T; mtShownAt = Date.now();
    mtEl = document.createElement('div'); mtEl.id = 'tut';
    mtEl.innerHTML = `<div class="tut-spot"></div><div class="tut-hand">👆</div><div class="tut-box"><span class="tut-n">지역 안내</span><p>${I18N.on ? I18N.t(T.text.replace(/<[^>]+>/g, '')) : T.text}</p><div class="tut-acts"><button class="btn red" id="mt-ok">알겠어요</button></div></div>`;
    document.body.appendChild(mtEl); Sound.play('open');
    mtEl.querySelector('#mt-ok').onclick = mtOff;
    setTimeout(() => { if (mtEl) addEventListener('pointerdown', mtTapOut, true); }, 600);
    mtPlace();
  }
  function mtTapOut(e) { if (mtEl && mtEl.querySelector('.tut-box').contains(e.target)) return; mtOff(); }   // 가리킨 곳을 바로 눌러도 됨 (안내만 닫히고 누른 건 그대로)
  function mtOff() { removeEventListener('pointerdown', mtTapOut, true); if (mtEl) { mtEl.remove(); mtEl = null; mtAt = Date.now(); } if (mtCur && mtCur.k === 'rdex') mtRdex = 0; mtCur = null; }
  function mtPlace() {
    if (!mtEl || !mtCur) return; let t = null; try { t = mtCur.at(); } catch (e) {}
    const sp = mtEl.querySelector('.tut-spot'), hd = mtEl.querySelector('.tut-hand'), bx = mtEl.querySelector('.tut-box');
    let r = null; if (typeof t === 'string') { const e = document.querySelector(t); if (e) r = e.getBoundingClientRect(); }
    else if (t) { const c = $('#stage').getBoundingClientRect(); r = { left: c.left + t.x - 22, top: c.top + t.y - 24, width: 44, height: 44 }; }
    if (!r) { sp.style.display = hd.style.display = 'none'; if (!bx.style.top) bx.style.top = `${Math.round(innerHeight * 0.4)}px`; return; }   // 가리킨 것이 화면 밖으로 나가거나 사라지면 손가락만 숨기고 글은 그대로 (알겠어요로 닫음)
    sp.style.cssText = `left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px`;
    hd.style.cssText = `left:${r.left + r.width / 2 - 10}px;top:${r.top + r.height - 4}px`;
    const below = r.top < innerHeight * 0.5;
    bx.style.cssText = below ? `top:${Math.min(innerHeight - 150, r.top + r.height + 40)}px` : `top:${Math.max(10, r.top - 150)}px`;
  }
  const mtReset = (o) => { mtOff(); S().mtip = {}; delete S().mtipD; mtRdex = 0; mtAt = 0; mtSess = 0; mtReg0 = mtSp0 = -1; mtNoCap = o && o.nocap ? 1 : 0; mtBoot = mtCalm = Date.now() - (o && o.fast ? 1e9 : 0); Game.save(); };   // 시험: fast 면 접속 뒤 기다림 건너뜀 · nocap 이면 개수 한도 없이 (안내 6개를 한 번에 점검할 때)
  // ---------- 승진 연출 ----------
  function overlay(html) { const o = $('#promo'); o.innerHTML = html; o.className = 'on'; return o; }
  function closeOverlay() { const o = $('#promo'); o.className = ''; o.innerHTML = ''; previews = previews.filter(p => document.body.contains(p.c)); }
  // 윤회 칭호 · 이름 색 (1~5환, 6환부터는 5환 색 + 환 수)
  const RB_TITLE = ['', '환생한 차사', '두 번 태어난 차사', '삼생의 차사', '사생의 명부관', '오생의 저승왕'];
  const rbStar = n => { const k = (n || 0) - 5; return k <= 0 ? '' : k <= 3 ? ' ' + '★'.repeat(k) : ` ★${k}`; };   // 6환부터 별 (6환 ★ · 7환 ★★ · 8환 ★★★ · 9환 ★4 …)
  const rbName = n => RB_TITLE[Math.min(5, n || 0)] + rbStar(n);
  const rbTitle = n => !n ? '' : `${n}환 · ${rbName(n)}`;
  const rbCls = n => (n ? 'rbc' + Math.min(5, n) : '');
  const sparks = (n, col) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = 90 + Math.random() * 120; return `<i style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--d:${(Math.random() * 0.3).toFixed(2)}s;background:${Array.isArray(col) ? col[i % col.length] : col}"></i>`; }).join('');
  // ---------- 윤회 ----------
  const RB_GIFT = { 1: 'rb1_lotus', 2: 'rb2_mill', 3: 'rb3_halo', 4: 'rb4_brazier', 5: 'rb5_gate' };
  function rbNextHtml() {
    const s = S(), n = (s.reborn || 0) + 1, g = RB_GIFT[n] && Decor.D(RB_GIFT[n]);
    return `<b>${n}환 보상</b><br><b style="color:#b88aff">윤회석 +${Game.stoneGain()}</b> · <span>칭호</span> <b class="${rbCls(n)}">${rbName(n)}</b>${g ? ` · <span>소품</span> <b>${g.name}</b>` : ''}${n === 5 ? ' · <span>영물</span> <b>윤회의 봉황</b>' : ''} · <span>새 이펙트</span><br><small>${n >= 2 ? `다음 생은 초반이 더 빠르지만, 후반 수련 비용이 ${Math.round((Game.lateOf(n) - 1) * 100)}% 더 들어요` : '다음 생은 초반이 더 빠르지만, 후반은 첫 생과 비슷해요'}</small>`;
  }
  function rebornScene() {
    closeModal(); const s0 = S(), oldRank = s0.rank, oldTier = s0.reborn || 0, kind = s0.kind || 'm';
    const o = overlay(`<div class="pr-bg rb-bg"></div><div class="pr-sparks">${sparks(30, ['#7ac8ff', '#b88aff', '#ffffff'])}</div>
      <div class="pr-box rb-box"><div class="pr-title">윤 회</div><div class="rb-stage"><canvas id="rb-cv" width="80" height="80"></canvas><div class="rb-flash"></div></div><div id="rb-res"></div></div>`);
    const c = o.querySelector('#rb-cv'), ctx = c.getContext('2d'), t0 = performance.now(), parts = [];
    let done = false, tier = oldTier, rank = oldRank;
    // 흰빛으로 물든 캐릭터 그림 (색을 바꾸지 않고 빛으로 덮음)
    const glowed = (im, w) => { const g = document.createElement('canvas'); g.width = im.width; g.height = im.height; const x = g.getContext('2d'); x.drawImage(im, 0, 0); if (w > 0) { x.globalCompositeOperation = 'source-atop'; x.globalAlpha = Math.min(1, w); x.fillStyle = '#f4f0ff'; x.fillRect(0, 0, g.width, g.height); } return g; };
    const X = 40, Y = 70;
    const loop = () => {
      if (!document.body.contains(c)) return;
      const now = performance.now(), t = (now - t0) / 1000, tm = now / 1000;
      ctx.clearRect(0, 0, c.width, c.height); ctx.imageSmoothingEnabled = false;
      const im = SP.reaper(kind, rank, 'idle', Math.floor(tm * 3) % 4, evDeco()), ft = feetOf(kind, rank), h = Math.round(ft.y * im.height), ix = Math.round(X - ft.x * im.width), iy = Math.round(Y - ft.y * im.height); // 그림 상자가 아니라 실제 발 위치에 맞춤
      let alpha = 1, white = 0, fx = 1;
      if (!done) { // 0~1.5초: 빛으로 물들며 혼불로 흩어짐
        white = Math.max(0, Math.min(1, (t - 0.3) / 0.8)); alpha = t < 1.1 ? 1 : Math.max(0, 1 - (t - 1.1) / 0.4); fx = Math.max(0, 1 - t / 0.8);
        if (t > 0.4 && t < 1.5) for (let k = 0; k < 3; k++) parts.push({ x: X + (Math.random() - 0.5) * 26, y: Y - 4 - Math.random() * (h - 8), vy: -(14 + Math.random() * 22), vx: (Math.random() - 0.5) * 6, life: 0.9 + Math.random() * 0.5, c: ['#b8e0ff', '#b88aff', '#ffffff'][(Math.random() * 3) | 0] });
      } else { const k = Math.min(1, (t - 1.6) / 0.6); alpha = k; white = 1 - k; fx = k; } // 다시 태어남
      ctx.globalAlpha = fx; drawMagic(ctx, X, Y, Math.min(rank, 8), tm, 1.6); ctx.globalAlpha = 1;
      if (tier && fx > 0) { ctx.save(); ctx.globalAlpha = fx; ctx.scale(2.4, 2.4); Scene.rbDraw(ctx, X / 2.4, Y / 2.4, h / 2.4, tier, tm, 'under'); ctx.restore(); }
      if (alpha > 0) { ctx.globalAlpha = alpha; ctx.drawImage(glowed(im, white), ix, iy); ctx.globalAlpha = 1; }
      if (tier && fx > 0) { ctx.save(); ctx.globalAlpha = fx; ctx.scale(2.4, 2.4); Scene.rbDraw(ctx, X / 2.4, Y / 2.4, h / 2.4, tier, tm, 'over'); ctx.restore(); }
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= 1 / 60; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx / 60; p.y += p.vy / 60; ctx.globalAlpha = Math.min(1, p.life); ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
      ctx.globalAlpha = 1; requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop); Sound.play('promote');
    setTimeout(() => { o.querySelector('.rb-flash').classList.add('on'); }, 1300);
    setTimeout(() => { // 다시 태어남: 수습 차사 모습 + 새 환 이펙트
      Game.reborn(); try { Board.push(true); Board.pushOffice(); if (S().kind && Cloud.signedIn()) Cloud.pushSave(S(), true); } catch (e) {} Sound.play('kill'); const s = S(), L = s.lastRb || {}; done = true; tier = s.reborn; rank = s.rank;
      const gifts = (L.gifts || []).map(id => Decor.D(id)).filter(Boolean);
      o.querySelector('#rb-res').innerHTML = `<div class="pr-rank ${rbCls(s.reborn)}">${s.reborn}번째 생</div><div class="pr-sub"><b class="${rbCls(s.reborn)}">${rbName(s.reborn)}</b></div>
        <div class="pr-info"><b>모든 수확량 ×${Game.rebornMult().toFixed(1)}</b> · <b style="color:#b88aff">윤회석 ${s.rbStone}개</b><br><span>새 이펙트가 생겼어요</span></div>
        ${gifts.length > 1 ? `<div class="pr-gift rb-gifts"><small>윤회 기념 소품 ${gifts.length}개 · 집무실에 놓아 보세요</small><div>${gifts.map(d => `<span><img class="px" src="${decoThumb(d.id, 2)}"><em>${d.name}</em></span>`).join('')}</div></div>` : gifts.map(d => `<div class="pr-gift"><img class="px" src="${decoThumb(d.id, 3)}"><div><small>윤회 기념 소품</small><b>${d.name}</b><span>집무실 꾸미기에서 놓을 수 있어요</span></div></div>`).join('')}
        ${L.pet ? `<div class="pr-gift"><img class="px" src="${petIcon(Pets.P(L.pet), true)}"><div><small>5환 전용 영물</small><b>${Pets.P(L.pet).name}</b><span>영물 도감에 들어왔어요</span></div></div>` : ''}
        <div class="acts"><button class="btn" id="rb-perk">윤회 특성 찍기</button><button class="btn red" id="rb-go">새로운 생 시작</button></div>`;
      o.querySelector('#rb-go').onclick = () => { closeOverlay(); Sound.play('open'); render(); hud(); };
      o.querySelector('#rb-perk').onclick = () => { closeOverlay(); render(); perkModal(); };
    }, 1600);
  }
  // 계급 미리보기: 직급표에서 계급을 누르면 그 계급의 모습 · 마법진 · 집무실 · 혜택을 보여 줌
  function rankPreview(i) {
    const s = S(), R = RANKS[i], st = i < s.rank ? '달성' : i === s.rank ? '지금 계급' : i === s.rank + 1 ? '다음 계급' : '아직 멀었어요';
    const box = modal(`<h2>${R.name}</h2><p class="mute">${regionName(R.region)}${i ? ` · Lv.${Game.rankLv(i)}` : ''} · <b style="color:${i <= s.rank ? 'var(--soul)' : 'var(--gold)'}">${st}</b></p>
      <div class="looks rkpv"><div><div class="lk-w"><canvas class="mg" id="rk-mg" width="48" height="20"></canvas><canvas id="rk-ch" width="44" height="51"></canvas></div><span>모습</span></div>
        <div><canvas id="rk-of" width="150" height="104" class="rk-of"></canvas><span>${Scene.officeName(i)}</span></div></div>
      <div class="rbpv-i pbox"><div class="r"><span>수확량</span><b>×${fmt(R.mult)}</b></div>
        ${i ? `<div class="r"><span>조건</span><b>Lv.${Game.rankLv(i)}</b></div>` : ''}
        ${R.region !== (RANKS[i - 1] || R).region ? `<div class="r"><span>새 지역</span><b>${regionName(R.region)}</b></div>` : ''}
        <div class="r"><span>마법진</span><b>${i ? '계급이 오를수록 발밑 마법진이 화려해져요' : '아직 마법진이 없어요'}</b></div></div>
      <div class="acts">${i > 0 ? '<button class="btn dark" id="rk-prev">◀ 이전</button>' : ''}${i < RANKS.length - 1 ? '<button class="btn dark" id="rk-next">다음 ▶</button>' : ''}<button class="btn" data-act="close">닫기</button></div>`);
    previews.push({ c: box.querySelector('#rk-ch'), kind: s.kind || 'm', rank: i, pose: 'idle', dc: 1 });
    previews.push({ c: box.querySelector('#rk-mg'), magic: i, anchor: box.querySelector('#rk-ch') });
    const oc = box.querySelector('#rk-of').getContext('2d'); oc.imageSmoothingEnabled = false; oc.drawImage(Scene.officeThumb(i, 150, 104), 0, 0);
    const pv = box.querySelector('#rk-prev'), nx = box.querySelector('#rk-next');
    if (pv) pv.onclick = () => rankPreview(i - 1); if (nx) nx.onclick = () => rankPreview(i + 1);
  }
  // 윤회 미리보기: 1~5환을 골라 이펙트와 보상을 미리 봄
  const RB_FX = ['', '푸른 혼불 1개가 천천히 돌아요', '보라 혼불 2개가 돌아요', '금빛 혼불 3개가 돌아요', '붉은 혼불 3개와 잔불이 피어올라요', '흰빛 혼불 4개와 빛기둥이 내려와요'];
  function rbPreview(start) {
    const s = S(); let n = start || Math.min(5, (s.reborn || 0) + 1);
    const box = modal(`<h2>🔮 윤회 미리보기</h2><p>염라대왕이 되면 윤회할 수 있어요. 환마다 이렇게 달라져요.</p>
      <div class="rbpv"><canvas id="rbpv-c" width="64" height="48"></canvas><div class="rbpv-t" id="rbpv-t"></div></div>
      <div class="rbpv-tabs">${[1, 2, 3, 4, 5].map(i => `<button class="btn dark" data-rbt="${i}">${i}환</button>`).join('')}</div>
      <div class="rbpv-i pbox" id="rbpv-i"></div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    const c = box.querySelector('#rbpv-c'), ctx = c.getContext('2d');
    const show = i => { n = i; box.querySelectorAll('[data-rbt]').forEach(b => b.classList.toggle('on', +b.dataset.rbt === i));
      const g = RB_GIFT[i] && Decor.D(RB_GIFT[i]), late = Math.round((Game.lateOf(i) - 1) * 100);
      box.querySelector('#rbpv-t').innerHTML = `<span class="pill"><b class="${rbCls(i)}">${RB_TITLE[i]}</b>${(s.reborn || 0) >= i ? '<em>달성</em>' : ''}</span>`;
      box.querySelector('#rbpv-i').innerHTML = `<div class="r"><span>이펙트</span><b>${RB_FX[i]}</b></div>
        <div class="r"><span>수확량</span><b>모든 수확량 ×${(1 + i * 1.5).toFixed(1)}</b></div>${i === 5 ? '<div class="r"><span>5환부터</span><b>무간지옥(저승탑 31~60층) · 5환 전용 특성 2종 · 6환부터 칭호 옆에 ★</b></div>' : ''}
        <div class="r"><span>윤회석</span><b style="color:#b88aff">윤회석 +${i + 1}</b></div>
        ${g ? `<div class="r"><span>소품</span><b class="th"><img class="px" src="${decoThumb(g.id, 2)}">${g.name}</b></div>` : ''}
        ${i === 5 ? `<div class="r"><span>영물</span><b class="th"><img class="px" src="${petIcon(Pets.P('yunhoe'), true)}">윤회의 봉황</b></div>` : ''}
        <div class="r"><span>난이도</span><b>${i >= 2 ? `후반 수련 비용 +${late}%` : '후반 수련 비용은 첫 생과 비슷해요'}</b></div>`; };
    box.querySelectorAll('[data-rbt]').forEach(b => b.onclick = () => { Sound.play('open'); show(+b.dataset.rbt); });
    show(n);
    const kind = s.kind || 'm', rank = s.rank || 0;
    const loop = () => { if (!document.body.contains(c)) return; const t = performance.now() / 1000, x = 32, y = 40;
      ctx.clearRect(0, 0, c.width, c.height); ctx.imageSmoothingEnabled = false;
      const im = SP.tinyReaper(kind, rank, 'down', 'idle', Math.floor(t * 2.5), evDeco()), h = im.height;
      drawMagic(ctx, x, y, Math.min(rank, 8), t); Scene.rbDraw(ctx, x, y, h, n, t, 'under');
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x - 4, y - 1, 8, 2); ctx.drawImage(im, Math.round(x - im.width / 2), Math.round(y - h + 1));
      Scene.rbDraw(ctx, x, y, h, n, t, 'over'); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  function perkModal() {
    const s = S(), spent = Game.perkSpent(), exL = Game.stoneExLeft();
    const box = modal(`<h2>🔮 윤회 특성</h2><p>윤회할 때마다 받는 윤회석으로 영구 능력을 찍어요. 다시 윤회해도 사라지지 않아요.</p>
      <div class="rb-stone"><b>보유 윤회석 ${s.rbStone || 0}개</b></div>
      ${Game.PERKS.map(P => { const lv = Game.perkLv(P.id), mx = lv >= P.max, c = Game.perkCost(P.id), lock = (s.reborn || 0) < (P.rb || 0); return `<div class="row pbox ${P.rb ? 'rb5p' : ''}"><div class="info"><div class="nm">${P.name} <small>Lv.${lv}/${P.max}</small>${P.rb ? ` <small class="rbc5">${P.rb}환 전용</small>` : ''}</div><div class="ds">${P.desc}</div></div><button class="btn" data-perk="${P.id}" ${lock || mx || (s.rbStone || 0) < c ? 'disabled' : ''}>${lock ? `🔒 ${P.rb}환` : mx ? '최대' : `🔮 ${c}`}</button></div>`; }).join('')}
      <div class="row pbox rb-ex"><div class="info"><div class="nm">윤회석 교환</div><div class="ds">${s.reborn ? (exL ? `옥 ${Game.STONE_EX_JADE} → 윤회석 ${Game.STONE_EX_N}개 · 매주 월요일에 1번` : '이번 주는 교환했어요 · 월요일에 다시 열려요') : '한 번 윤회하면 교환할 수 있어요'}</div></div><button class="btn" id="rb-ex" ${exL && s.jade >= Game.STONE_EX_JADE ? '' : 'disabled'}><img class="px" src="${IC('jade', 2)}"> ${Game.STONE_EX_JADE}</button></div>
      <div class="row pbox rb-ex"><div class="info"><div class="nm">특성 초기화</div><div class="ds">${spent ? `찍은 특성을 모두 되돌리고 윤회석 ${spent}개를 돌려받아요` : '아직 찍은 특성이 없어요'}</div></div><button class="btn dark" id="rb-reset" ${spent && s.jade >= Game.PERK_RESET_JADE ? '' : 'disabled'}><img class="px" src="${IC('jade', 2)}"> ${Game.PERK_RESET_JADE}</button></div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelectorAll('[data-perk]').forEach(b => b.onclick = () => { if (Game.buyPerk(b.dataset.perk)) { Sound.play('promote'); toast('특성을 올렸어요', 1600); render(); perkModal(); } });
    box.querySelector('#rb-ex').onclick = () => confirmBox(`<h2>윤회석 교환</h2><p>옥 ${Game.STONE_EX_JADE}개로 윤회석 ${Game.STONE_EX_N}개를 받을까요?<br><span class="mute">매주 월요일에 1번 교환할 수 있어요.</span></p>`, () => { if (Game.buyStones()) { Sound.play('buy'); hud(); render(); got(`윤회석 +${Game.STONE_EX_N}`, { title: '교환 완료!', emo: '💠', then: perkModal }); return; } toast('옥이 부족해요'); perkModal(); });
    box.querySelector('#rb-reset').onclick = () => confirmBox(`<h2>특성 초기화</h2><p>옥 ${Game.PERK_RESET_JADE}개로 찍은 특성을 모두 되돌리고<br>윤회석 ${spent}개를 돌려받을까요?</p>`, () => { const n = Game.resetPerks(); if (n) { Sound.play('open'); toast(`윤회석 ${n}개를 돌려받았어요`, 2000); hud(); render(); } else toast('옥이 부족해요'); perkModal(); });
  }
  // ---------- 리뷰 · 별점 부탁 (앱에서만) ----------
  // 이 버전부터 다음 승진 때 딱 한 번만 띄우고, 그 뒤로는 어떤 버튼을 눌러도 다시 묻지 않음. 보상은 주지 않음 (스토어 정책: 리뷰 대가 금지)
  function reviewAsk(tries = 0) {
    const s = S(), r = s.review || (s.review = { n: 0, at: 0, done: 0 });
    if (!Native.isApp() || Native.platform() === 'ios' || r.n >= 1 || r.done) return;   // 아이폰은 직접 만든 리뷰 부탁 창을 금지(심사 지침 5.6.1)해서 안드로이드만
    if (vipPend() || $('#modal').classList.contains('on') || $('#promo').classList.contains('on') || document.getElementById('tut') || parade) { if (tries < 120) setTimeout(() => reviewAsk(tries + 1), 1000); return; }   // 다른 창이 닫힐 때까지 기다림 (최대 2분)
    r.n++; r.at = Date.now(); Game.save();
    const box = modal(`<div class="rv"><canvas id="rv-cv" width="44" height="51"></canvas><div class="rv-stars">${'<i>★</i>'.repeat(5)}</div>
      <h2>저승 생활, 즐거우신가요?</h2><p>별점과 리뷰를 남겨 주시면<br>1인 개발자에게 정말 큰 힘이 돼요 🙏</p>
      <button class="up-go" id="rv-go"><span>★ 평가하러 가기</span></button><button class="up-later" id="rv-no">다음에 할게요</button></div>`, true);
    box.classList.add('up-box');
    previews.push({ c: box.querySelector('#rv-cv'), kind: s.kind || 'm', rank: s.rank, pose: 'reap', dc: 1 });
    box.querySelector('#rv-go').onclick = () => { r.done = 1; Game.save(); closeModal(); Native.openReview(); };
    box.querySelector('#rv-no').onclick = () => { closeModal(); Sound.play('open'); };
  }
  // 새 장소 안내: 차사장이 되면 뒷산 · 지옥 (0환 첫 승진 · 이미 차사장 이상이면 한 번), 시왕이 되면 정자 신선
  let promoAt = 0, lvpQ = 0, wpQ = 0;
  // 새 장소 안내는 평생 한 번: 뜨면 저장(rmGuide) + 기기(localStorage)에 모두 기록 → 정자 신선 안내도 따로 안 뜸
  const RG_KEY = 'reaper_rmguide', rgSeen = () => { try { return localStorage.getItem(RG_KEY) === '1'; } catch (e) { return false; } };
  const roomGuideDue = () => { const s = S(), g = s.rmGuide || {}; if (g.rooms || g.riddle || rgSeen()) return false; return s.kind && s.tut === 'done' && ((Game.roomRank() >= 4 && !g.rooms) || (Game.roomRank() >= 7 && !g.riddle)); };
  function roomGuide(next) {
    const s = S(); s.rmGuide = s.rmGuide || {}; const g = s.rmGuide, npc = id => `<img class="px" src="${toURL(SP.npct(id, 0), 3)}">`;
    const go = k => { closeModal(); if (Scene.inOffice && Scene.inOffice()) return; enterRoom(k); };
    if (g.rooms || g.riddle || rgSeen()) { g.rooms = g.riddle = 1; next && next(); return; }
    const seen = () => { g.rooms = g.riddle = 1; Game.save(); try { localStorage.setItem(RG_KEY, '1'); } catch (e) {} };
    let box;
    if (Game.roomRank() >= 4 && !g.rooms) {
      seen(); Sound.play('promote');
      box = modal(`<h2>🗺 새 장소가 열렸어요!</h2><p class="mute">${RANKS[4].name}부터 마을 길 양 끝의 두 곳에 들어갈 수 있어요. 매일 한국 시간 0시에 다시 채워져요.</p>
        <div class="rg-card">${npc('sanjigi')}<div><b>${MIC('mtn')}저승 뒷산 <small>마을 길 오른쪽 끝 장승</small></b><span>약수(${BAL.SPRING_MIN}분 동안 혼 수확 +${Math.round(BAL.SPRING_PCT * 100)}%) · 약초 캐기 · 소원 돌탑 · 대숲 숨은 혼 · 폭포 명상(옥)</span><em>👉 마을 화면을 <b>오른쪽 끝</b>까지 끌면 보이는 장승 · 돌탑 입구(<b>저승 뒷산</b> 이름표)를 누르세요</em></div></div>
        <div class="rg-card">${npc('okjol')}<div><b>🔥 팔열지옥 골짜기 <small>마을 길 왼쪽 끝 해골 문</small></b><span>업보 원귀 · 갇힌 영혼 구출로 ${RIC('hstone')}업화석을 모아 지옥 상인에게 혼 · 옥 · 소환권으로 바꿔요. 가마솥도 저어 보세요!</span><em>👉 마을 화면을 <b>왼쪽 끝</b>까지 끌면 보이는 해골 문(<b>팔열지옥</b> 이름표)을 누르세요</em></div></div>
        <p class="mute rg-foot">마을로 돌아올 때는 왼쪽 위 <b>◀ 마을로</b>를 누르세요 · ${MIC('riddle')}뒷산 꼭대기 정자의 신선은 ${RANKS[7].name}부터 만날 수 있어요</p>
        <div class="acts rg-acts"><button class="btn red" id="rg-hell">지옥 가 보기</button><button class="btn" id="rg-mt">뒷산 가 보기</button><button class="btn dark rg-wide" id="rg-later" data-act="close">나중에</button></div>`, true);
      box.querySelector('#rg-mt').onclick = () => go('mountain'); box.querySelector('#rg-hell').onclick = () => go('hell');
      if (Game.roomRank() >= 7) g.riddle = 1;   // 한꺼번에 열린 사람은 한 번에 안내
    } else if (Game.roomRank() >= 7 && !g.riddle) {
      seen(); Sound.play('promote');
      box = modal(`<h2>${MIC('riddle')}정자 신선을 만날 수 있어요!</h2><div class="rg-card">${npc('sinseon')}<div><b>정자 신선의 수수께끼 <small>저승 뒷산 꼭대기 정자</small></b><span>하루에 한 문제를 내요. 맞히면 혼 ${BAL.RIDDLE_OK_MIN}분치, 틀려도 혼 ${BAL.RIDDLE_MIN}분치를 줘요.</span><em>👉 저승 뒷산에 들어가 화면을 <b>위로 끝까지</b> 끌면 꼭대기 정자에 신선이 있어요. 신선을 누르세요</em></div></div>
        <div class="acts rg-acts"><button class="btn red rg-wide" id="rg-mt">정자로 가 보기</button><button class="btn dark rg-wide" id="rg-later" data-act="close">나중에</button></div>`, true);
      box.querySelector('#rg-mt').onclick = () => { go('mountain'); setTimeout(() => Scene.roomLookAt && Scene.roomLookAt('npc', 'sinseon'), 300); };
    } else { next && next(); return; }
    box.querySelector('#rg-later').onclick = () => { closeModal(); Sound.play('open'); next && next(); };
  }
  function promoted(newRegion, oldRank) {
    if (S().rank === 1) Game.fun('rank1'); if (S().rank === 2) Game.fun('rank2');
    const rp = SHOP_IAP.find(P => P.rankReq === S().rank && Game.iapLeft(P.id) > 0);   // 이 계급의 승진 기념 패키지 → '근무 시작' 뒤에 팝업
    const R = RANKS[S().rank], O = RANKS[oldRank != null ? oldRank : S().rank - 1], gifts = Decor.grantRank(S().rank);
    Sound.play('promote');
    const o = overlay(`<div class="pr-bg"></div><div class="pr-rays"></div><div class="pr-sparks">${sparks(40, ['#ffd34a', '#ffffff', '#ff8a5a'])}</div>
      <div class="pr-box"><div class="pr-title">승 진</div>
        <div class="pr-char"><canvas class="pr-magic" id="pr-mg" width="48" height="24"></canvas><canvas id="pr-old" width="44" height="51"></canvas><canvas id="pr-new" width="44" height="51"></canvas><div class="pr-flash"></div></div>
        <div class="pr-rank">${R.name}</div><div class="pr-sub">${O.name} → ${R.name}</div>
        <div class="pr-info">수확량 <b>×${fmt(R.mult)}</b>${newRegion ? `<br>새 근무지 <b>${regionName(R.region)}</b>(으)로 발령!` : ''}<br><span>옷차림이 바뀌었어요</span></div>
        ${gifts.length ? `<div class="pr-gift"><img class="px" src="${decoThumb(gifts[0].id, 3)}"><div><small>승진 기념 소품</small><b>${gifts[0].name}</b><span>집무실 꾸미기에서 놓을 수 있어요</span></div></div>` : ''}
        <div class="pr-mgcmp"><div><canvas id="pr-mg0" width="48" height="20"></canvas><small>${O.name}</small></div><b>▶</b><div><canvas id="pr-mg1" width="48" height="20"></canvas><small>새 마법진</small></div></div>
        <button class="btn red" id="pr-go">근무 시작</button></div>`);
    previews.push({ c: o.querySelector('#pr-old'), kind: S().kind, rank: O === R ? S().rank : oldRank, pose: 'idle', keep: 1, dc: 1 });
    previews.push({ c: o.querySelector('#pr-new'), kind: S().kind, rank: S().rank, pose: 'reap', keep: 1, dc: 1 });
    previews.push({ c: o.querySelector('#pr-mg'), magic: S().rank, anchor: o.querySelector('#pr-new'), keep: 1 }, { c: o.querySelector('#pr-mg0'), magic: O === R ? S().rank : oldRank, keep: 1 }, { c: o.querySelector('#pr-mg1'), magic: S().rank, keep: 1 });
    setTimeout(() => Sound.play('kill'), 1100);
    promoAt = Date.now();
    o.querySelector('#pr-go').onclick = () => { closeOverlay(); Sound.play('open'); if (BAL.mapsOn && newRegion && sheetOpen()) closeSheet();   /* 대개편: 새 지역으로 옮기면 아래 메뉴를 닫아 새 맵 · 지역 이름 연출이 보이게 */ const next = () => { if (rp) setTimeout(() => rankPackBox(rp.id), 500); else if (S().rank === 2 && !S().reborn && !S().stOffer && Game.iapLeft('starter') > 0) { S().stPend = 1; Game.save(); setTimeout(starterTry, 500); } else setTimeout(reviewAsk, 900); }; if (roomGuideDue()) setTimeout(() => roomGuide(next), 400); else next(); };
  }
  // 승진 기념 패키지 팝업 (승진 직후 한 번 · 안 사면 상점에 남아 있음)
  // 레벨업 한정 패키지 팝업 (그 레벨에 처음 오른 뒤 30분만 · 상점 목록엔 없음)
  // 한정 패키지 여러 개: 칩 아래에 목록
  function lvpDrop(a) { let d = $('#lvp-dd'); if (d) { d.remove(); return; } Sound.play('tap');
    d = document.createElement('div'); d.id = 'lvp-dd'; document.body.appendChild(d); const r = a.getBoundingClientRect(); d.style.left = Math.round(r.left) + 'px'; d.style.top = Math.round(r.bottom + 4) + 'px'; lvpDDFill(true);
    d.addEventListener('click', e => { const b = e.target.closest('[data-lvpt]'); if (!b) return; d.remove(); lvPackBox(+b.dataset.lvpt); });
    setTimeout(() => document.addEventListener('click', function off(e) { const x = $('#lvp-dd'); if (!x) return document.removeEventListener('click', off); if (!x.contains(e.target)) { x.remove(); document.removeEventListener('click', off); } }), 0); }
  function lvpDDFill(force) { const d = $('#lvp-dd'); if (!d) return; const L = Game.lvpActive(); if (L.length < 2) { d.remove(); return; }
    const sig = L.join(); if (force || d.dataset.sig !== sig) { d.dataset.sig = sig; d.innerHTML = L.map(t => { const P = SHOP_IAP.find(p => p.lvPack === Game.LV_PACK[t]); return `<button data-lvpt="${t}"><img class="px" src="${IC('lvp', 2)}" alt=""><span>Lv.${t} ${P ? P.name : ''}</span><b>${fmtClock(Game.lvpLeft(t))}</b></button>`; }).join(''); }
    else d.querySelectorAll('[data-lvpt]').forEach(b => { b.querySelector('b').textContent = fmtClock(Game.lvpLeft(+b.dataset.lvpt)); }); }
  function lvPackBox(t) {
    const tier = Game.LV_PACK[t], P = SHOP_IAP.find(p => p.lvPack === tier); if (!P || !Game.lvpActive().includes(t)) return;
    const souls = P.hours ? Game.incomePerSec(true) * 3600 * P.hours : 0;
    const box = modal(`<div class="rp-head"><div class="rp-rays"></div><span class="rp-tag">30분 한정</span><img class="px rp-ic lvp-ic" src="${IC('lvp', 5)}"><small>🎉 Lv.${t} 달성을 축하해요!</small><h2>${P.name}</h2></div>
      <div class="lvp-time">남은 시간 <b id="lvp-left">${fmtClock(Game.lvpLeft(t))}</b></div>
      <div class="rp-items">
        <div class="rp-it"><img class="px" src="${IC('jade', 3)}"><b>옥 ${fmt(P.jade)}</b></div>
        <div class="rp-it"><img class="px" src="${ticketIc(3)}"><b>소환권 ${P.tickets}장</b></div>
        ${P.hours ? `<div class="rp-it wide"><img class="px" src="${IC('soul', 3)}"><b>${P.hours}시간치 혼</b><small>지금 기준 혼 ${fmt(souls)}</small></div>` : ''}
        ${P.boost ? `<div class="rp-it wide"><img class="px" src="${IC('luck', 3)}"><b>2배 부적 ${P.boost}분</b></div>` : ''}
      </div>
      <p class="rp-note">레벨 ${t}에 처음 오른 지금만 살 수 있어요. 창을 닫아도 남은 시간 동안 위쪽 표시를 누르면 다시 열려요. 환생하면 다시 열려요.</p>
      <div class="acts"><button class="btn dark" data-act="close">나중에</button><button class="btn red" id="rp-buy">${priceOf(P.id)}</button></div>${payNote()}`);
    box.classList.add('rp-box');
    const iv = setInterval(() => { const el = box.querySelector('#lvp-left'); if (!el || !box.isConnected || !$('#modal').classList.contains('on')) return clearInterval(iv); const l = Game.lvpLeft(t); el.textContent = fmtClock(l); if (l <= 0) { clearInterval(iv); closeModal(); toast('레벨업 한정 패키지 판매가 끝났어요', 2600); } }, 1000);
    box.querySelector('#rp-buy').onclick = () => { clearInterval(iv); closeModal(); pay(P.id); };
  }
  // 새 세계 도착 패키지 팝업 (BAL.mapsOn · 새 세계에 처음 온 뒤 24시간만 · 상점 맨 위에서도 열림)
  const WP_NAME = ['', '삼도천', '황천 숲', '염라전', '나락', '윤회의 바다'];
  function wPackBox(w) {
    const P = SHOP_IAP.find(p => p.wPack === w); if (!P || !Game.wpActive().includes(w)) return; const d = Decor.D(P.decor);
    const box = modal(`<div class="rp-head"><div class="rp-rays"></div><span class="rp-tag">${P.tag}</span><img class="px rp-ic lvp-ic" src="${IC('wpack', 5)}"><small>새 세계 ${WP_NAME[w]}에 도착했어요!</small><h2>${P.name}</h2></div>
      <div class="lvp-time">남은 시간 <b id="lvp-left">${fmtHms(Game.wpLeft(w))}</b></div>
      <div class="rp-items">
        <div class="rp-it"><img class="px" src="${IC('jade', 3)}"><b>옥 ${fmt(P.jade)}</b></div>
        <div class="rp-it"><img class="px" src="${ticketIc(3)}"><b>소환권 ${P.tickets}장</b></div>
        ${P.hours ? `<div class="rp-it wide"><img class="px" src="${IC('soul', 3)}"><b>${P.hours}시간치 혼</b><small>지금 기준 혼 ${fmt(Game.incomePerSec(true) * 3600 * P.hours)}</small></div>` : ''}
        ${d ? `<div class="rp-it wide"><img class="px" src="${decoThumb(d.id, 3)}"><b>${d.name}</b><small>이 패키지에서만 받는 소품 (품격 없음)</small></div>` : ''}
      </div>
      <p class="rp-note">이 세계에 처음 온 지금부터 24시간 동안만 살 수 있어요. 세계마다 한 번만 열려요. 창을 닫아도 상점 맨 위에서 다시 열 수 있어요.</p>
      <div class="acts"><button class="btn dark" data-act="close">나중에</button><button class="btn red" id="rp-buy">${priceOf(P.id)}</button></div>${payNote()}`);
    box.classList.add('rp-box');
    const iv = setInterval(() => { const el = box.querySelector('#lvp-left'); if (!el || !box.isConnected || !$('#modal').classList.contains('on')) return clearInterval(iv); const l = Game.wpLeft(w); el.textContent = fmtHms(l); if (l <= 0) { clearInterval(iv); closeModal(); toast('새 세계 도착 패키지 판매가 끝났어요', 2600); } }, 1000);
    box.querySelector('#rp-buy').onclick = function () { this.onclick = null; clearInterval(iv); closeModal(); pay(P.id); };   // 같은 순간 여러 번 눌려도 한 번만
  }
  function rankPackBox(id) {
    const P = SHOP_IAP.find(p => p.id === id); if (!P || Game.iapLeft(id) <= 0) return;
    const R = RANKS[P.rankReq], souls = Game.incomePerSec(true) * 3600 * P.hours;
    const box = modal(`<div class="rp-head"><div class="rp-rays"></div><span class="rp-tag">환마다 1회</span><img class="px rp-ic" src="${IC(P.icon, 4)}"><small>🎉 ${R.name} 승진을 축하해요!</small><h2>${P.name}</h2></div>
      <div class="rp-items">
        <div class="rp-it"><img class="px" src="${IC('jade', 3)}"><b>옥 ${fmt(P.jade)}</b></div>
        <div class="rp-it"><img class="px" src="${ticketIc(3)}"><b>소환권 ${P.tickets}장</b></div>
        <div class="rp-it wide"><img class="px" src="${IC('soul', 3)}"><b>${P.hours}시간치 혼</b><small>지금 기준 혼 ${fmt(souls)}</small></div>
      </div>
      <p class="rp-note">이번 환에서 한 번 살 수 있는 패키지예요. 나중에 상점에서도 살 수 있고, 환생하면 다시 열려요.</p>
      <div class="acts"><button class="btn dark" data-act="close">나중에</button><button class="btn red" id="rp-buy">${priceOf(id)}</button></div>${payNote()}`);
    box.classList.add('rp-box');
    box.querySelector('#rp-buy').onclick = () => { closeModal(); pay(id); };
  }

  // ---------- 펫 ----------
  // ---------- 부적 (원귀 퇴치 · 저승탑 피해 · 혼 출현량) · 영물과 똑같이: 뽑기 · 여분 · 별 올리기 · 합성 ----------
  let petSub = 'pet';
  const chImg = (id, sc, dark) => { const c = Charms.art(id, dark); return `<img class="px ch-ic" src="${c.toDataURL()}" style="width:${Math.round(16 * sc)}px;height:${Math.round(26 * sc)}px">`; };
  const chPct = v => '+' + (Math.round(v * 1000) / 10) + '%';
  const chEff = id => `원귀 퇴치 · 저승탑 피해 <b>${chPct(Charms.val(id, 'tw'))}</b> · 혼 출현 <b>${chPct(Charms.val(id, 'sp'))}</b>`;
  function renderCharm(P) {
    Charms.ensure(); const s = S(), eq = Charms.eqId() ? Charms.C(s.charmEq) : null, own = Charms.own();
    let h = `<div class="petmain pbox">${eq ? `<div class="ch-art">${chImg(eq.id, 2.54)}</div><div class="info"><div class="nm"><span class="gb" style="background:${PET_GRADES[eq.g].col}">${eq.g}</span> ${eq.name} <span class="stars">${'★'.repeat(s.charms[eq.id])}</span></div><div class="ds">${eq.d}</div><div class="ds st">${chEff(eq.id)}</div><div class="ds ch-tw">📜 맵과 저승탑에서 차사 곁에 떠다니며 원귀 · 탑에서 부적을 날려요</div></div>` : `<div class="info"><div class="nm">장착한 부적이 없어요</div><div class="ds">부적을 뽑으면 원귀 퇴치 · 저승탑 피해와 혼 출현량이 조금 올라가요</div></div>`}</div>
      <div class="gacha pbox"><div class="gt">부적 소환</div><div class="gd">${PET_ORDER.slice(0, 5).map(g => `${g} ${+(CHARM_GRADES[g].rate * 100).toFixed(1)}%`).join(' · ')} · <b style="color:${PET_GRADES.SSS.col}">SSS ${+(CHARM_GRADES.SSS.rate * 100).toFixed(1)}%</b> · <b class="ssss-t">SSSS ${+(CHARM_GRADES.SSSS.rate * 100).toFixed(2)}%</b><br>SS 확정까지 ${Math.max(0, BAL.charmPity - (s.charmPity || 0))}회 · SSS ${+(CHARM_GRADES.SSS.rate * 100).toFixed(2)}% · SSSS ${+(CHARM_GRADES.SSSS.rate * 100).toFixed(2)}%는 언제나 그대로 · 같은 부적은 여분으로 쌓여요</div>
        ${s.tickets ? `<div class="gtk"><button class="btn red ticket" data-cpull="ticket">${RIC('tk')}소환권 1회<em>${s.tickets}장 보유</em></button><button class="btn red ticket" data-cpull="ticket10" ${s.tickets >= 10 ? '' : 'disabled'}>${RIC('tk')}소환권 10회<em>${s.tickets}장 보유</em></button></div>` : ''}
        <div class="gb3"><button class="btn" data-cpull="ad" ${Charms.adLeft() > 0 ? '' : 'disabled'}>무료 1회<em>AD ${Charms.adLeft()}/${BAL.CHARM_AD_DAY}</em></button>
        <button class="btn jade" data-cpull="1" ${s.jade >= CHARM_COST[1] ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">${CHARM_COST[1]} · 1회</button>
        <button class="btn red" data-cpull="10" ${s.jade >= CHARM_COST[10] ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">${CHARM_COST[10]} · 10회</button></div><div class="gd">10회 소환은 A등급 이상 1장 확정</div></div>
      <div class="ph"><h3>부적 도감</h3><span class="sub">${own}/${CHARMS.length}종 · 원귀 · 탑 피해 +${+(own * 0.2).toFixed(1)}%</span></div><div class="petgrid chgrid">`;
    h += CHARMS.map(c => { const st = s.charms[c.id], inv = s.charmInv[c.id] || 0, canUp = st && st < 5 && inv >= Charms.starCost(c.id); return `<button class="pcell pbox ${st ? '' : 'unk'} ${s.charmEq === c.id ? 'eq' : ''}" data-ch="${c.id}" style="--gc:${PET_GRADES[c.g].col}"><span class="gb" style="background:${PET_GRADES[c.g].col}">${c.g}</span>${inv ? `<span class="pinv ${canUp ? 'can' : ''}">×${inv}</span>` : ''}${chImg(c.id, 1.54, !st)}<b>${st ? c.name : '???'}</b><small>${st ? '★'.repeat(st) : c.g + '등급'}</small></button>`; }).join('');
    h += '</div><div class="ph"><h3>부적 합성</h3><span class="sub">같은 등급 여분 ' + Charms.FUSE_N + '장 → 1장</span></div><div class="fuse pbox">';
    h += Object.keys(Charms.FUSE_UP).map(g => { const n = Charms.spares(g), k = Math.floor(n / Charms.FUSE_N), nx = PET_ORDER[PET_ORDER.indexOf(g) + 1]; return `<div class="frow"><span class="gb" style="background:${PET_GRADES[g].col}">${g}</span><div class="fi"><b>여분 ${n}장</b><small>${Math.round(Charms.FUSE_UP[g] * 100)}% 확률로 <i style="color:${PET_GRADES[nx].col}">${nx}</i> 등급!</small></div><button class="btn jade" data-cfuse="${g}" ${k ? '' : 'disabled'}>1회</button><button class="btn red" data-cfuseall="${g}" ${k ? '' : 'disabled'}>모두 합성</button></div>`; }).join('');
    const anyFuse = Object.keys(Charms.FUSE_UP).some(g => Charms.spares(g) >= Charms.FUSE_N);
    h += `<button class="btn red fuse-all" data-cfuseall="ALL" ${anyFuse ? '' : 'disabled'}>✨ 전체 등급 모두 합성 (C → SS)</button>`;
    P.innerHTML = h + '</div><p class="note">칸을 누르면 장착 · 별 올리기를 할 수 있어요. 여분은 별 올리기(★2←1장 … ★5←4장)나 합성에 써요. 합성은 ★5 부적의 여분부터 먼저 써요.</p>';
    P.querySelectorAll('[data-cpull]').forEach(b => b.onclick = () => { if (b.dataset.short === 'jade') { Sound.play('no'); toast('옥이 부족해요'); return; } doCharmPull(b.dataset.cpull); });
    P.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => charmInfo(b.dataset.ch));
    P.querySelectorAll('[data-cfuse]').forEach(b => b.onclick = () => { const r = Charms.fuse(b.dataset.cfuse, 1); if (r) { gachaShow(r, { charm: 1, fuse: b.dataset.cfuse }); render(); } });
    P.querySelectorAll('[data-cfuseall]').forEach(b => b.onclick = () => charmFuseAllGo(b.dataset.cfuseall === 'ALL' ? Object.keys(Charms.FUSE_UP) : [b.dataset.cfuseall]));
  }
  function charmFuseAllGo(grades) {
    const r = Charms.fuseAll(grades); if (!r) { toast(`합성할 여분이 부족해요 (같은 등급 ${Charms.FUSE_N}장 필요)`); return; }
    const ups = r.filter(x => x.up).length, news = r.filter(x => x.isNew).length;
    const pick = r.map((x, i) => ({ x, i, k: (x.up ? 100 : 0) + (x.isNew ? 50 : 0) + PET_ORDER.indexOf(Charms.C(x.id).g) })).sort((a, b) => b.k - a.k || a.i - b.i).slice(0, 10).map(o => o.x);
    gachaShow(pick, { charm: 1, fuse: grades[grades.length - 1], fuseAll: grades, total: r.length, ups, news }); render();
  }
  function doCharmPull(kind, opt) {
    if (kind === 'ad') { ad(() => { const r = Charms.adPull(); if (r) { Game.passTk(r.length || 1); gachaShow(r, { charm: 1 }); } render(); }); return; }
    if (kind === 'ticket') { if (S().tickets <= 0) return; S().tickets--; Game.passTk(1); const r = Charms.pull(1, true); gachaShow(r, { charm: 1 }); render(); return; }
    if (kind === 'ticket10') { if ((S().tickets || 0) < 10) { Sound.play('no'); toast('소환권이 10장 필요해요'); return; } S().tickets -= 10; Game.passTk(10); const r = Charms.pull(10, true); gachaShow(r, { charm: 1 }); render(); return; }
    if (!opt || !opt.ok) { askBuy('부적 소환', `부적을 ${kind}회 소환할까요?`, CHARM_COST[kind], 0, () => doCharmPull(kind, { ok: true })); return; }
    const r = Charms.pull(+kind); if (!r) { Sound.play('no'); toast('옥이 부족해요'); return; }
    Game.passTk(+kind);
    gachaShow(r, { charm: 1 }); render();
  }
  function charmInfo(id) {
    const c = Charms.C(id), s = S(), st = s.charms[id];
    if (!st) { modal(`<div class="pinfo ch-info">${chImg(id, 3.38, true)}<h2><span class="gb" style="background:${PET_GRADES[c.g].col}">${c.g}</span> ???</h2><p class="mute">${c.g}등급 부적 · 아직 만나지 못했어요</p></div><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`); return; }
    const inv = s.charmInv[id] || 0, cost = Charms.starCost(id);
    const box = modal(`<div class="pinfo ch-info">${chImg(id, 3.38)}<h2><span class="gb" style="background:${PET_GRADES[c.g].col}">${c.g}</span> ${c.name}</h2><div class="stars">${'★'.repeat(st)}${'☆'.repeat(5 - st)}</div><p class="lore">${c.d}</p>
      <p class="mute">${chEff(id)}<br>여분 <b style="color:var(--gold)">${inv}</b>장${st < 5 ? `<br>별 올리기에 ${cost}장 필요` : ' · 최대 별!'}</p></div>
      <div class="acts"><button class="btn" id="ci-eq" ${s.charmEq === id ? 'disabled' : ''}>${s.charmEq === id ? '장착 중' : '장착하기'}</button><button class="btn red" id="ci-up" ${st < 5 && inv >= cost ? '' : 'disabled'}>★ 올리기</button><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelector('#ci-eq').onclick = () => { Charms.equip(id); Sound.play('collect', 2); closeModal(); render(); toast(`📜 ${c.name} 장착!`); };
    box.querySelector('#ci-up').onclick = () => { if (!Charms.starUp(id)) return; Sound.play('promote'); closeModal(); render(); charmInfo(id); toast(`✨ ${c.name} ★${s.charms[id]}!`); };
  }

  function renderPet(P) {
    Pets.ensure();
    const s = S(), eq = s.petEq && s.pets[s.petEq] ? Pets.P(s.petEq) : null, own = Object.keys(s.pets).length;
    const stTxt = id => { const st = Pets.stats(id); return `수확량 +${Math.round(st[0] * 100)}% · 이동 +${Math.round(st[1] * 100)}% · 수확속도 +${Math.round(st[2] * 100)}%`; };
    let h = `<div class="petmain pbox">${eq ? `<canvas id="pet-big" ${PET_AURA[eq.g] ? 'class="pa" width="40" height="40"' : 'width="12" height="11"'}></canvas><div class="info"><div class="nm"><span class="gb" style="background:${PET_GRADES[eq.g].col}">${eq.g}</span> ${eq.name} <span class="stars">${'★'.repeat(s.pets[eq.id])}</span></div><div class="ds">${eq.desc}</div><div class="ds st">${stTxt(eq.id)}</div></div>` : '<div class="info"><div class="nm">소환한 영물이 없어요</div><div class="ds">아래에서 영물을 소환해 보세요. 소환하면 수확을 도와줘요.</div></div>'}</div>
      <div class="gacha pbox"><div class="gt">영물 소환</div><div class="gd">${PET_ORDER.slice(0, 5).map(g => `${g} ${+(PET_GRADES[g].rate * 100).toFixed(1)}%`).join(' · ')} · <b style="color:${PET_GRADES.SSS.col}">SSS ${+(PET_GRADES.SSS.rate * 100).toFixed(1)}%</b> · <b class="ssss-t">SSSS ${+(PET_GRADES.SSSS.rate * 100).toFixed(2)}%</b><br>SS 확정까지 ${Math.max(0, BAL.petPity - (s.pity || 0))}회 · SSS ${+(PET_GRADES.SSS.rate * 100).toFixed(2)}% · SSSS ${+(PET_GRADES.SSSS.rate * 100).toFixed(2)}%는 언제나 그대로 · 같은 영물은 여분으로 쌓여요</div>
        ${s.tickets ? `<div class="gtk"><button class="btn red ticket" data-pull="ticket">${RIC('tk')}소환권 1회<em>${s.tickets}장 보유</em></button><button class="btn red ticket" data-pull="ticket10" ${s.tickets >= 10 || (!s.fpet && !s.reborn && s.newbie) ? '' : 'disabled'}>${RIC('tk')}${!s.fpet && !s.reborn && s.newbie ? '무료 10회 · S 확정' : '소환권 10회'}<em>${s.tickets}장 보유</em></button></div>` : ''}
        <div class="gb3"><button class="btn" data-pull="ad" ${Pets.adLeft() > 0 ? '' : 'disabled'}>무료 1회<em>AD ${Pets.adLeft()}/${BAL.PET_AD_DAY}</em></button>
        <button class="btn jade" data-pull="1" ${s.jade >= PULL_COST[1] ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">${PULL_COST[1]} · 1회</button>
        <button class="btn red" data-pull="10" ${s.jade >= PULL_COST[10] ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">${PULL_COST[10]} · 10회</button></div><div class="gd">10회 소환은 A등급 이상 1마리 확정</div></div>
      <div class="ph"><h3>영물 도감</h3><span class="sub">${own}/${PETS.filter(petSeen).length}종 · 수확량 +${+(own * 0.5).toFixed(1)}%</span></div><div class="petgrid">`;
    h += PETS.filter(petSeen).sort((a, b) => PET_ORDER.indexOf(a.g) - PET_ORDER.indexOf(b.g)).map(p => { const st = s.pets[p.id], inv = s.petInv[p.id] || 0, canUp = st && st < 5 && inv >= Pets.starCost(p.id); return `<button class="pcell pbox ${st ? '' : 'unk'} ${s.petEq === p.id ? 'eq' : ''}" data-pet="${p.id}" style="--gc:${PET_GRADES[p.g].col}"><span class="gb" style="background:${PET_GRADES[p.g].col}">${p.g}</span>${inv ? `<span class="pinv ${canUp ? 'can' : ''}">×${inv}</span>` : ''}${st && PET_AURA[p.g] ? `<canvas class="px pa" data-pa="${p.id}" width="40" height="40"></canvas>` : `<img class="px" src="${petIcon(p, !!st)}">`}<b>${st ? p.name : '???'}</b><small>${st ? '★'.repeat(st) : ''}${s.petEq === p.id ? ' 소환 중' : ''}</small></button>`; }).join('');
    h += '</div><div class="ph"><h3>영물 합성</h3><span class="sub">같은 등급 여분 ' + Pets.FUSE_N + '마리 → 1마리</span></div><div class="fuse pbox">';
    h += Object.keys(Pets.FUSE_UP).map(g => { const n = Pets.spares(g), k = Math.floor(n / Pets.FUSE_N), nx = PET_ORDER[PET_ORDER.indexOf(g) + 1]; return `<div class="frow"><span class="gb" style="background:${PET_GRADES[g].col}">${g}</span><div class="fi"><b>여분 ${n}마리</b><small>${Math.round(Pets.FUSE_UP[g] * 100)}% 확률로 <i style="color:${PET_GRADES[nx].col}">${nx}</i> 등급!</small></div><button class="btn jade" data-fuse="${g}:1" ${k ? '' : 'disabled'}>1회</button><button class="btn red" data-fuseall="${g}" ${k ? '' : 'disabled'}>모두 합성</button></div>`; }).join('');
    const anyFuse = Object.keys(Pets.FUSE_UP).some(g => Pets.spares(g) >= Pets.FUSE_N);
    h += `<button class="btn red fuse-all" data-fuseall="ALL" ${anyFuse ? '' : 'disabled'}>✨ 전체 등급 모두 합성 (C → SS)</button>`;
    P.innerHTML = h + '</div><p class="note">칸을 누르면 소환하기 · 별 올리기를 할 수 있어요. 여분은 별 올리기(★2←1마리 … ★5←4마리)나 합성에 써요. 합성은 ★5 영물의 여분부터 먼저 써요.</p>';
    if (eq) previews.push({ c: $('#pet-big'), pet: eq, aura: PET_AURA[eq.g] ? s.pets[eq.id] : 0 });
    P.querySelectorAll('canvas[data-pa]').forEach(c => previews.push({ c, pet: Pets.P(c.dataset.pa), aura: s.pets[c.dataset.pa] || 1 }));
  }
  function petIcon(p, known) { const k = 'pi' + p.id + known; if (urls[k]) return urls[k]; let c = SP.pet(p, 0); if (!known) { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const g = d.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a2444'; g.fillRect(0, 0, d.width, d.height); c = d; } return (urls[k] = toURL(c, 4)); }
  function doPull(kind, opt) {
    if (kind === 'ad') { ad(() => { const r = Pets.adPull(); if (r) { Game.passTk(r.length || 1); gachaShow(r); } render(); }); return; }
    const first = !S().fpet && !S().reborn && !!S().newbie; // 첫 생애 첫 소환: 10회 버튼이 무료 10회 · S 확정 (튜토리얼 소환권 1장만 씀)
    if (kind === 'ticket' && first) { Sound.play('no'); toast('첫 소환은 옆의 <b>무료 10회</b>를 눌러 주세요!', 2400); return; }
    if (kind === 'ticket') { if (S().tickets <= 0) return; S().tickets--; Game.passTk(1); const r = Pets.pull(1, true); gachaShow(r); render(); tutEv('pull'); return; }
    if (kind === 'ticket10' && first) { S().fpet = 1; if ((S().tickets || 0) > 0) S().tickets--; Game.passTk(1); const r = Pets.pull(10, true, 'S'); gachaShow(r); render(); tutEv('pull'); return; }
    if (kind === 'ticket10') { if ((S().tickets || 0) < 10) { Sound.play('no'); toast('소환권이 10장 필요해요'); return; } S().tickets -= 10; Game.passTk(10); const r = Pets.pull(10, true); gachaShow(r); render(); tutEv('pull'); return; } // 10회는 옥과 같이 A 이상 1마리 확정
    if (!opt || !opt.ok) { askBuy('영물 소환', `영물을 ${kind}회 소환할까요?`, PULL_COST[kind], 0, () => doPull(kind, { ok: true })); return; }
    const r = Pets.pull(+kind); if (!r) { Sound.play('no'); toast('옥이 부족해요'); return; }
    Game.passTk(+kind);
    gachaShow(r); render(); tutEv('pull');
  }
  function petInfo(id) {
    const p = Pets.P(id), s = S(), st = s.pets[id];
    if (!st) { modal(`<div class="pinfo"><h2><span class="gb" style="background:${PET_GRADES[p.g].col}">${p.g}</span> ???</h2><p class="mute">${p.g}등급 영물</p><p class="lore">${p.id === 'seollok' ? (Winter.active() ? '아직 만나지 못한 영물이에요. 겨울 이벤트(동짓날 팥죽)에서 팥 영혼 40개를 모으면 만날 수 있어요.' : '2026 겨울 이벤트(동짓날 팥죽) 한정 영물이에요.') : p.id === 'jeongmi' ? (NewYear.active() ? '아직 만나지 못한 영물이에요. 새해 이벤트(정미년 복주머니)에서 복주머니 영혼 40개를 모으면 만날 수 있어요.' : '2027 새해 이벤트(정미년 복주머니) 한정 영물이에요.') : p.id === 'yunhoe' ? '아직 만나지 못한 영물이에요. 윤회를 다섯 번 이루면 만날 수 있어요.' : '아직 만나지 못한 영물이에요. 영물 소환으로 만날 수 있어요.'}</p></div><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`); return; }
    const inv = s.petInv[id] || 0, c = Pets.starCost(id), sv = Pets.stats(id);
    const box = modal(`<div class="pinfo"><canvas id="pi-big" ${PET_AURA[p.g] ? 'class="pa" width="40" height="40"' : 'width="12" height="11"'}></canvas><h2><span class="gb" style="background:${PET_GRADES[p.g].col}">${p.g}</span> ${p.name}</h2><div class="stars">${'★'.repeat(st)}${'☆'.repeat(5 - st)}</div><p class="mute">${p.desc}</p>${PET_LORE[id] ? `<p class="lore">${PET_LORE[id]}</p>` : ''}
      <p class="mute">수확량 +${Math.round(sv[0] * 100)}% · 이동 +${Math.round(sv[1] * 100)}% · 수확속도 +${Math.round(sv[2] * 100)}%<br>여분 <b style="color:var(--gold)">${inv}</b>마리${st < 5 ? `<br>별 올리기에 ${c}마리 필요` : ' · 최대 별!'}</p>
      ${st < 5 ? `<div class="pi-next pbox">${PET_AURA[p.g] ? `<canvas id="pi-nx" class="pa" width="40" height="40"></canvas>` : ''}<div id="pi-nxt"></div></div>` : ''}</div>
      <div class="acts"><button class="btn" id="pi-eq" ${s.petEq === id ? 'disabled' : ''}>${s.petEq === id ? '소환 중' : '소환하기'}</button><button class="btn red" id="pi-up" ${st < 5 && inv >= c ? '' : 'disabled'}>★ 올리기</button><button class="btn dark" data-act="close">닫기</button></div>`);
    previews.push({ c: box.querySelector('#pi-big'), pet: p, aura: PET_AURA[p.g] ? st : 0 });
    if (st < 5) { // 별 미리보기: ★(지금+1) ~ ★5 까지 넘겨 보기
      let tg = st + 1; const nxPv = box.querySelector('#pi-nx') ? { c: box.querySelector('#pi-nx'), pet: p, aura: tg } : null; if (nxPv) previews.push(nxPv);
      const pct = x => Math.round(x * 100);
      const showNx = () => { const k = (1 + 0.15 * (tg - 1)) / (1 + 0.15 * (st - 1)), nv = sv.map(x => x * k); let need = 0; for (let j = st; j < tg; j++) need += j; if (nxPv) nxPv.aura = tg;
        box.querySelector('#pi-nxt').innerHTML = `<div class="pn-nav"><button id="pn-l" ${tg <= st + 1 ? 'disabled' : ''}>◀</button><small>★${tg} 미리보기</small><button id="pn-r" ${tg >= 5 ? 'disabled' : ''}>▶</button></div>
          <b>수확량 +${pct(sv[0])}% → +${pct(nv[0])}%</b><b>이동 +${pct(sv[1])}% → +${pct(nv[1])}%</b><b>수확속도 +${pct(sv[2])}% → +${pct(nv[2])}%</b><span>여분 ${need}마리 더 필요</span>${PET_AURA[p.g] ? '<span>기운이 더 진해져요</span>' : ''}`;
        box.querySelector('#pn-l').onclick = () => { tg = Math.max(st + 1, tg - 1); showNx(); }; box.querySelector('#pn-r').onclick = () => { tg = Math.min(5, tg + 1); showNx(); }; };
      showNx();
    }
    box.querySelector('#pi-eq').onclick = () => { Pets.equip(id); Sound.play('buy'); toast(`${p.name}을(를) 소환했어요`); closeModal(); render(); };
    box.querySelector('#pi-up').onclick = () => { if (Pets.starUp(id)) { Sound.play('promote'); toast(`${p.name} ★${S().pets[id]}!`); closeModal(); render(); petInfo(id); } };
  }
  // 모두 합성: 결과가 많으면 눈에 띄는 것(등급 상승 · 새 영물 · 높은 등급)만 카드로, 나머지는 요약
  function fuseAllGo(grades) {
    const r = Pets.fuseAll(grades); if (!r) { toast(`합성할 여분이 부족해요 (같은 등급 ${Pets.FUSE_N}마리 필요)`); return; }
    const ups = r.filter(x => x.up).length, news = r.filter(x => x.isNew).length;
    const pick = r.map((x, i) => ({ x, i, k: (x.up ? 100 : 0) + (x.isNew ? 50 : 0) + PET_ORDER.indexOf(Pets.P(x.id).g) })).sort((a, b) => b.k - a.k || a.i - b.i).slice(0, 10).map(o => o.x);
    gachaShow(pick, { fuse: grades[grades.length - 1], fuseAll: grades, total: r.length, ups, news }); render();
  }
  function gachaShow(res, opt) {
    opt = opt || {};
    const CH = !!opt.charm, INF = id => CH ? Charms.C(id) : Pets.P(id);   // 부적 소환도 같은 연출
    const best = res.reduce((m, r) => Math.max(m, PET_ORDER.indexOf(INF(r.id).g)), 0), bg = PET_ORDER[best], col = PET_GRADES[bg].col;
    const motes = Array.from({ length: 26 }, () => `<i style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 3).toFixed(2)}s;animation-duration:${(2.5 + Math.random() * 2).toFixed(2)}s"></i>`).join('');
    const ring = `<svg viewBox="0 0 200 200" class="gs-ring"><circle cx="100" cy="100" r="92" /><circle cx="100" cy="100" r="78" class="thin"/>${Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4, x = 100 + Math.cos(a) * 85, y = 100 + Math.sin(a) * 85; return `<g transform="translate(${x} ${y}) rotate(${k * 45 + 90})"><rect x="-5" y="-1.5" width="10" height="3"/><rect x="-5" y="2.5" width="4" height="3"/><rect x="1" y="2.5" width="4" height="3"/></g>`; }).join('')}<circle cx="100" cy="100" r="40" class="thin"/></svg>`;
    Sound.play('open');
    const o = overlay(`<div class="gs-bg" style="--c:${col}"></div><div class="gs-motes">${motes}</div>
      <div class="gs-stage" style="--c:${col}">${ring}<div class="gs-talisman"><b>召</b><span></span></div><div class="gs-pillar ${best >= 6 ? 'rainbow ssss' : best >= 4 ? 'rainbow' : ''}"></div><div class="gs-flash"></div></div>
      <div class="gs-cards n${res.length} ${res.length > 10 ? 'many' : ''}" style="${res.length > 1 && res.length !== 10 ? `grid-template-columns:repeat(${Math.min(5, res.length)},1fr)` : ''}">${res.map((r, i) => { const p = INF(r.id), c = PET_GRADES[p.g].col; return `<div class="gs-card gr-${p.g}" style="--c:${c};--i:${i}"><div class="gs-in"><div class="gs-back"><b>${CH ? '符' : '靈'}</b></div><div class="gs-front"><span class="gb" style="background:${c}">${p.g}</span>${CH ? `<img class="px gs-ch" src="${Charms.art(r.id).toDataURL()}">` : `<canvas width="12" height="11" data-gp="${r.id}"></canvas>`}<b>${p.name}</b><small>${r.up ? (r.isNew ? '등급UP·NEW' : '등급 UP!') : r.isNew ? 'NEW!' : '여분 +1'}</small></div></div></div>`; }).join('')}</div>
      <button class="gs-skip2" id="gs-skip">건너뛰기 ▶▶</button>${opt.fuse ? `<div class="gs-fuse">${opt.total ? `합성 ${opt.total}회 · 등급 상승 ${opt.ups}${opt.news ? ` · 새 ${CH ? '부적' : '영물'} ${opt.news}` : ''}` : res.some(r => r.up) ? '✨ 등급 상승 성공!' : CH ? '부적 합성 완료' : '영물 합성 완료'}</div>` : ''}
      <div class="gs-acts ${opt.fuse ? 'fz' : ''}"><button class="btn jade" id="gs-one">1회 더<em>${S().tickets ? '소환권' : '옥 ' + (CH ? CHARM_COST[1] : PULL_COST[1])}</em></button><button class="btn red" id="gs-ten">10회 더<em>${S().tickets >= 10 ? '소환권 10장' : '옥 ' + (CH ? CHARM_COST[10] : PULL_COST[10])}</em></button><button class="btn dark" id="ga-close">확인</button></div>`);
    o.querySelectorAll('[data-gp]').forEach(c => previews.push({ c, pet: Pets.P(c.dataset.gp), keep: 1 }));
    setTimeout(() => Sound.play('wraith'), 500);
    setTimeout(() => Sound.play(best >= 4 ? 'promote' : best >= 2 ? 'kill' : 'buy'), 1500);
    o.querySelector('#ga-close').onclick = () => { closeOverlay(); render(); };
    // 연출이 끝나야 아래 버튼이 눌림 (연타로 다음 뽑기가 바로 시작되지 않게). 건너뛰기는 같은 자리에 있다가 버튼으로 바뀜
    let shown = false; const tok = o.dataset.gs = String(Math.random());
    const showActs = delay => setTimeout(() => { if (shown || o.dataset.gs !== tok || !o.querySelector('.gs-acts')) return; shown = true; const sk = o.querySelector('#gs-skip'); if (sk) sk.remove(); o.classList.add('acts-on'); }, delay);
    showActs(2900);
    o.querySelector('#gs-skip').onclick = () => { if (o.classList.contains('skip')) return; o.classList.add('skip'); o.querySelector('#gs-skip').disabled = true; showActs(700); };
    if (opt.fuse) {
      const M = CH ? Charms : Pets, fg = opt.fuseAll || [opt.fuse], left = fg.reduce((a, g) => a + M.spares(g), 0), again = fg.some(g => M.spares(g) >= M.FUSE_N);
      o.querySelector('#gs-one').innerHTML = `1회 더<em>여분 ${M.spares(opt.fuse)}</em>`; o.querySelector('#gs-one').disabled = M.spares(opt.fuse) < M.FUSE_N;
      o.querySelector('#gs-one').onclick = () => { closeOverlay(); const r = M.fuse(opt.fuse, 1); if (r) gachaShow(r, CH ? { charm: 1, fuse: opt.fuse } : { fuse: opt.fuse }); render(); };
      const te = o.querySelector('#gs-ten'); te.innerHTML = `모두 합성<em>여분 ${left}</em>`; te.disabled = !again; te.removeAttribute('data-short');
      te.onclick = () => { closeOverlay(); (CH ? charmFuseAllGo : fuseAllGo)(fg); };
      return;
    }
    const again = CH ? doCharmPull : doPull;
    o.querySelector('#gs-one').onclick = () => { closeOverlay(); again(S().tickets ? 'ticket' : '1'); };
    o.querySelector('#gs-ten').onclick = () => { closeOverlay(); again(S().tickets >= 10 ? 'ticket10' : '10'); };
    if (!S().tickets && S().jade < (CH ? CHARM_COST : PULL_COST)[1]) o.querySelector('#gs-one').dataset.short = 'jade';
    if (S().tickets < 10 && S().jade < (CH ? CHARM_COST : PULL_COST)[10]) o.querySelector('#gs-ten').dataset.short = 'jade';
  }
  // ---------- 백귀야행 ----------
  // 백귀야행: 하루 5번 + 옥 120개로 하루 3번 더
  // 백귀야행: 하루 BAL.PARADE_FREE 번 + 옥(BAL.PARADE_JADE)으로 BAL.PARADE_BUY 번 더
  function paradeDay() { const pr = S().parade, d = kstDay(); if (!pr.day || pr.day.d !== d) pr.day = { d, n: 0, buy: 0 }; return pr.day; }
  const paradeMidnight = () => Date.parse(paradeDay().d + 'T00:00:00+09:00') + 864e5; // 다음 한국 시간 자정
  function paradeAsk() {
    if (parade) return;
    const pr = S().parade, pd = paradeDay(), left = (pr.next - Date.now()) / 1000;
    if (pd.n >= BAL.PARADE_FREE) {
      const bl = BAL.PARADE_BUY - pd.buy;
      const box = modal(`<h2>백귀야행</h2><p>오늘 백귀야행 ${BAL.PARADE_FREE}번을 모두 마쳤어요.<br>옥으로 행렬을 한 번 더 부를 수 있어요. (하루 ${BAL.PARADE_BUY}번)</p>
        <p class="mute">오늘 추가 ${pd.buy}/${BAL.PARADE_BUY} · 보유 옥 ${fmt(S().jade)}</p>
        <div class="acts">${bl > 0 ? `<button class="btn jade" id="pa-buy" ${S().jade >= BAL.PARADE_JADE ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">옥 ${BAL.PARADE_JADE}개로 1번 더</button>` : '<button class="btn" disabled>오늘은 끝 · 내일 다시</button>'}<button class="btn dark" data-act="close">닫기</button></div>`);
      const b = box.querySelector('#pa-buy'); if (b) b.onclick = () => { if (S().jade < BAL.PARADE_JADE) { Sound.play('no'); toast('옥이 부족해요'); return; } S().jade -= BAL.PARADE_JADE; closeModal(); startParade(true); };
      return;
    }
    if (left <= 0) {
      const box = modal(`<h2>👹 백귀야행</h2><p>귀신 행렬이 지나가며 혼령이 쏟아지는 밤!<br>25초 동안 맵 곳곳에 나타나는 귀신을 마구 터치해 콤보를 쌓으세요.</p><p>백귀야행을 부를까요?</p>
        <div class="acts col"><button class="btn red" id="pa-go">부르기<em>${BAL.PARADE_FREE - pd.n}/${BAL.PARADE_FREE}</em></button><button class="btn dark" data-act="close">닫기</button></div>`);
      box.querySelector('#pa-go').onclick = () => { closeModal(); startParade(); };
      return;
    }
    const today = kstDay(); if (pr.ad.day !== today) pr.ad = { day: today, n: 0 };
    const box = modal(`<h2>백귀야행</h2><p>귀신 행렬이 지나가며 혼령이 쏟아지는 밤!<br>25초 동안 맵 곳곳에 나타나는 귀신을 마구 터치해 콤보를 쌓으세요.<br>금빛 귀신은 5배! 콤보가 높을수록 수확이 커져요 (최대 +400%).</p>
      <p>다음 행렬까지 <b style="color:var(--gold)">${fmtTime(left)}</b></p><p class="mute">오늘 ${pd.n}/${BAL.PARADE_FREE}번</p>
      <div class="acts col"><button class="btn red" id="pa-ad" ${pr.ad.n < 3 ? '' : 'disabled'}>광고 보고 바로 부르기<em>${3 - pr.ad.n}/3</em></button><button class="btn jade" id="pa-jade" ${S().jade >= Life.skipCost(left) ? '' : 'data-short="jade"'}><img class="px" src="${IC('jade', 2)}">옥 ${Life.skipCost(left)}개로 바로 부르기</button><button class="btn dark" data-act="close">닫기</button></div>`);
    box.querySelector('#pa-jade').onclick = () => { if (Life.skipJade('parade', 0)) { closeModal(); startParade(); } else { Sound.play('no'); toast('옥이 부족해요'); } };
    box.querySelector('#pa-ad').onclick = () => { closeModal(); ad(() => { pr.ad.n++; startParade(); }); };
  }
  // 백귀야행 동안 미뤄 둔 연출 · 토스트: 끝 창이 닫히면 순서대로 (20초 넘게 기다리면 그냥 띄움)
  let paHold = [];
  function paFlush(t0) {
    if (parade || !paHold.length) return;
    if (Date.now() - t0 < 20000 && ($('#modal').classList.contains('on') || $('#promo').classList.contains('on'))) { setTimeout(() => paFlush(t0), 600); return; }
    const it = paHold.shift(); if (it[0] === 't') toast(it[1], it[2], it[3]); else rbanner(it[1], it[2], it[3]);
    if (paHold.length) setTimeout(() => paFlush(t0), it[0] === 'b' ? 2000 : 500);
  }
  function startParade(paid) {
    if (parade || test) return;
    parade = { t: 25, combo: 0, comboT: 0, max: 0, gained: 0, ghosts: 0 };
    const pd = paradeDay(); if (paid) pd.buy++; else pd.n++;
    S().parade.next = pd.n >= BAL.PARADE_FREE ? paradeMidnight() : Date.now() + 30 * 60e3; Game.save(); // 오늘 5번을 다 하면 다음 행렬은 내일
    { const ob = $('#rbn'); if (ob) ob.remove(); }   // 앞서 띄운 연출이 남아 있으면 행렬 시작 때 치움
    Scene.config({ parade: true }); Sound.play('wraith'); setTimeout(() => Sound.play('promote'), 300);
    $('#parade-bar').classList.add('on'); document.body.classList.add('parading');   // 행렬 동안 화면 버튼 숨기기 (귀신 잡기에 집중)
    if (sheetOpen()) closeSheet(); const bn = document.createElement('div'); bn.className = 'pa-banner'; bn.innerHTML = '<b>백 귀 야 행</b><small>맵 곳곳의 귀신을 마구 터치!</small>'; $('#stage').appendChild(bn); setTimeout(() => bn.remove(), 2200);
  }
  // 백귀야행 귀신 잡기: 잡을수록 콤보가 오르고, 금빛 귀신은 5배
  function ghostTap(x, y, gold) {
    if (!parade) return;
    parade.combo++; parade.comboT = 2; parade.max = Math.max(parade.max, parade.combo); parade.ghosts++;
    const amt = Game.incomePerSec(true) * (gold ? 7 : 1.4) * (1 + Math.min(4, parade.combo * 0.1)); // 백귀야행 귀신 1마리
    Game.gain(amt); parade.gained += amt; Life.qEvent('soul', 3);
    float(x, y, (gold ? '✨+' : '+') + fmt(amt), gold ? 'big' : 't2 tap'); Sound.play(gold ? 'promote' : 'kill');
    const cb = $('#parade-bar .cb'); if (cb) { cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); }
  }
  function paradeTick(dt) {
    if (!parade) return;
    parade.t -= dt; parade.comboT -= dt; if (parade.comboT <= 0) parade.combo = 0;
    const bar = $('#parade-bar'); if (!bar.querySelector('.cb')) bar.innerHTML = '🏮 <b class="pt"></b> · 콤보 <b class="cb"></b> <small class="pg"></small>'; bar.querySelector('.pt').textContent = Math.max(0, parade.t).toFixed(1) + '초'; bar.querySelector('.cb').textContent = parade.combo; bar.querySelector('.pg').textContent = `+${Math.round(Math.min(4, parade.combo * 0.1) * 100)}%`;
    if (parade.t <= 0) endParade();
  }
  function endParade() {
    const p = parade; parade = null; Scene.config({ parade: false }); Life.qEvent('parade'); Game.passXp('parade'); fevDrop('p'); $('#parade-bar').classList.remove('on'); $('#parade-bar').innerHTML = ''; document.body.classList.remove('parading');
    const bonus = p.gained * Math.min(1, p.max / 40) * 0.5, jade = p.max >= 60 ? 15 : p.max >= 30 ? 8 : p.max >= 15 ? 3 : 0;
    Game.gain(bonus); S().jade += jade; const wkBest = Game.weekCombo(p.max); Game.save(); Sound.play('kill'); if (wkBest) Board.push(true); setTimeout(() => paFlush(Date.now()), 500);
    const box = modal(`<h2>백귀야행 끝!</h2><p>행렬이 지나갔어요.</p>
      <div class="big"><img class="px" src="${IC('soul', 3)}">+${fmt(p.gained + bonus)}</div>
      <p>잡은 귀신 <b style="color:var(--gold)">${p.ghosts}</b> · 최고 콤보 <b style="color:var(--gold)">${p.max}</b> · 콤보 보너스 +${fmt(bonus)}${jade ? ` · 옥 +${jade}` : ''}</p>${wkBest ? `<p class="wk-best">🏆 이번 주 최고 콤보 갱신! <b>${p.max}</b></p>` : ''}
      <div class="acts"><button class="btn dark" data-act="close">확인</button><button class="btn red" id="pa-x2">광고 보고 보너스 2배<em>AD</em></button></div>`, true);
    box.querySelector('#pa-x2').onclick = () => { closeModal(); ad(() => { Game.gain(p.gained + bonus); got(`백귀야행 보상 2배! +${fmt(p.gained + bonus)}`, { ic: 'soul' }); }); };
  }
  // ===== 저승탑 =====
  const towerRw = () => [10, 20, 30].map(f => `<span class="tw-rw ${Game.towerRec().f >= f ? 'ok' : ''}"><b>${f}층</b>${RIC('jade')}${Game.TOWER_JADE} ${RIC('tk')}${Game.TOWER_TK}${Game.towerRec().f >= f ? ' ' : ''}</span>`).join('');
  const mugRw = () => [40, 50, 60].map(f => `<span class="tw-rw mg ${Game.towerRec().mf >= f ? 'ok' : ''}"><b>${f}층</b>${RIC('jade')}${Game.TOWER_JADE} ${RIC('tk')}${Game.TOWER_TK}</span>`).join('');
  const MUG_GIFT_N = { 40: '무간 쇠사슬', 50: '무간 업화등', 60: '무간 왕좌' };
  // 저승탑 창: 도트 머리 그림 + 탭 (도전 · 순위 · 보상)
  function towerAsk(tab) {
    tab = tab || 'go';
    const tw = Game.towerRec(), nx = Game.towerNext(), done = !nx, rl = Game.towerRunsLeft(), al = Game.towerAdLeft(), rb5 = (S().reborn || 0) >= 5, mg = Game.mugOpen();
    const head = `<button class="jr-theme" id="tw-week">${Journey.theme().join(' · ')}${S().journey?.talisman ? ' · 산신의 향 준비됨' : ''}</button><div class="tw-ban"><img class="px" src="${TOWER_ART.banner().toDataURL()}" alt=""><b>저승탑</b></div><div class="subtabs tw-tabs">${[['go', '도전'], ['rk', '순위'], ['rw', '보상']].map(([k, n]) => `<button data-twt="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    let body = '';
    if (tab === 'go') body = `<p class="tw-intro"><span>원귀 처치마다 1층 상승</span> · <b style="color:var(--gold)">10층마다 보스 출현!</b>${nx && tw.f < Game.TOWER_MAX ? `<br>다음 도전 ${nx}층 · ${nx % 10 ? "보스까지 " + (10 - nx % 10) + "층" : "보스전"}` : ""}<br><span>시간 초과 시 도전 종료 · 다음엔 이어서</span></p>
      <div class="tw-now"><span>이번 주</span><b>${tw.f} / ${Game.TOWER_MAX}층</b>${tw.f ? `<small>걸린 시간 ${fmtTime(tw.t)}</small>` : ''}</div>${rb5 ? `<div class="tw-now mg"><span>무간지옥</span><b>${mg ? `${tw.mf} / ${Game.MUG_MAX}층` : '30층을 깨면 열림'}</b><small>5환 전용 · 순위와 별개</small></div>` : ''}
      <ul class="tw-tips"><li>저승 입구 → 삼도천 → 불지옥 · 보스 3종</li><li>일반 · 무리 · 탄 피하기 · 정예 · 보스 층</li><li>바닥을 끌어 이동 · 탄에 맞으면 -${BAL.TWX.hitPen}초</li><li>약점 부적은 ${BAL.TWX.weakX}배 피해 · 쫄따구 먼저 처치</li><li>기본 스킬 3개 · 층마다 강화 · 보스마다 새 스킬</li></ul><p class="mute">매주 월요일 0시 층 · 스킬 초기화</p>
      <div class="acts col">${done ? `<button class="btn" disabled>이번 주 ${mg ? '무간지옥 60' : '30'}층 정복!</button>` : rl > 0 ? `<button class="btn red" id="tw-go">${nx > Game.TOWER_MAX ? '무간지옥 ' : ''}${nx}층 도전하기<em>${rl}/${Game.TOWER_RUNS}</em></button>` : al > 0 ? `<button class="btn jade" id="tw-ad">광고 보고 한 판 더<em>AD</em></button>` : '<button class="btn" disabled>오늘 도전 횟수 모두 사용</button>'}
        <button class="btn dark" id="tw-book">내 스킬 · 스킬 도감</button><button class="btn dark" data-act="close">닫기</button></div>`;
    if (tab === 'rk') body = `<div class="rk-week"><span>매주 월요일 0시 순위 초기화</span></div><div id="tw-rk-list" class="rk-list"><div class="rkload">불러오는 중…</div></div><div class="acts"><button class="btn dark" id="tw-rk-all">전체 순위 보기</button><button class="btn dark" data-act="close">닫기</button></div>`;
    if (tab === 'rw') body = `<h4 class="tw-h4">보스 처치 보상 (10 · 20 · 30층)</h4><div class="tw-rws">${towerRw()}</div><h4 class="tw-h4">무간지옥 보스 (5환 · 40 · 50 · 60층)</h4><div class="tw-rws">${mugRw()}</div><p class="mute tw-rwn">처음 잡으면 소품 ${Object.values(MUG_GIFT_N).join(' · ')} · 60층은 칭호 「무간을 넘은 자」</p><h4 class="tw-h4">주간 탑 순위 보상</h4>${weekRewardTable('wt')}<p class="mute tw-rwn">매주 월요일 0시 우편 발송</p><div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`;
    const box = modal(head + body);
    box.querySelector('#tw-week').onclick = () => journey('tower');
    box.querySelectorAll('[data-twt]').forEach(b => b.onclick = () => { if (b.dataset.twt === tab) return; Sound.play('open'); towerAsk(b.dataset.twt); });
    if (tab === 'go') {
      const go = box.querySelector('#tw-go'); if (go) go.onclick = () => { if (!Game.towerStart(false)) return; closeModal(); towerBegin(); };
      const ab = box.querySelector('#tw-ad'); if (ab) ab.onclick = () => { closeModal(); ad(() => { if (Game.towerStart(true)) towerBegin(); }); };
      box.querySelector('#tw-book').onclick = () => twBook();
    }
    if (tab === 'rk') {
      box.querySelector('#tw-rk-all').onclick = () => { closeModal(); rankModal('wt'); };
      const L = box.querySelector('#tw-rk-list'), mine = mineProf();
      if (!Board.online()) { L.innerHTML = rankRow(mine, 0, 'wt') + '<p class="note">로그인하면 다른 차사들과 순위를 겨룰 수 있어요.</p>'; return; }
      Board.weekTop('wt').then(r => { if (!document.body.contains(L)) return; if (!r || !r.rows.length) { L.innerHTML = rankRow(mine, 0, 'wt') + '<div class="rkload">이번 주 아직 기록이 없어요. 저승탑에 도전해 보세요!</div>'; return; }
        const top = r.rows.slice(0, 10); L.innerHTML = top.map((x, i) => rankRow(x, i + 1, 'wt')).join('') + (top.some(x => x.me) ? '' : `<div class="rkgap">⋯</div>${rankRow(mine, r.my, 'wt')}`);
        L.querySelectorAll('[data-prof]').forEach(el => el.addEventListener('click', e => { if (e.target.closest('[data-visit]')) return; const k = +el.dataset.prof, x = k >= 1 && k <= top.length ? top[k - 1] : mine; Sound.play('open'); profileModal(x.me ? Object.assign({}, mineProf(), { id: x.id }) : x, k); }));
        L.querySelectorAll('[data-visit]').forEach(b => b.onclick = () => { closeModal(); visitOffice(b.dataset.visit); });
      }).catch(() => { if (document.body.contains(L)) L.innerHTML = rankRow(mine, 0, 'wt') + '<p class="note">순위를 불러오지 못했어요. 잠시 뒤 다시 열어 보세요.</p>'; });
    }
  }
  function towerBegin() {
    if (sheetOpen()) closeSheet();
    const wk = Journey.week(); tower = { week: wk, incense: wk === 3 ? false : Journey.use('talisman'), f: Game.towerNext(), el: 0, taps: [], cleared: 0, auto: 0, cd: {}, act: {} };
    document.body.classList.add('parading', 'towering'); const bar = $('#tower-bar'); bar.classList.add('on');
    bar.innerHTML = '<b class="tw-f"></b><i class="tw-b"></i> · <b class="tw-l"></b><span class="tw-hp"><i></i></span><span class="tw-x"></span><button id="tw-quit">포기</button>';
    bar.querySelector('#tw-quit').onclick = () => towerEnd('quit');
    Scene.enterArena(); Sound.setBgm('hell'); twButtons(); towerFloor();
    if (twPending() >= 3) { twHold(true); twAlloc(); } else if (twPending()) twPickNext();   // 많이 밀렸으면 한 화면에서 나눠 찍기
  }
  // ===== 탑 스킬 =====
  const TWK = () => Game.TW_SK, twA = id => tower && tower.raid ? 0 : Game.towerSk().a[id] || 0, twP = id => tower && tower.raid ? 0 : Game.towerSk().p[id] || 0;   // 토벌 중에는 탑 스킬 · 강화 없음
  const TW_ORDER = ['sweep', 'shield', 'freeze', 'rapid', 'spirit', 'chain', 'eye', 'bomb'];
  function twCd(id) { const D = TWK()[id], lv = twA(id); return Math.max(4, (D.cd - (id === 'sweep' ? BAL.TWX.sweepCdLv : BAL.TWX.cdLv) * (lv - 1)) * (1 - BAL.TWX.pCd * twP('p_cd'))); }
  function twDur(id) { const D = TWK()[id], lv = twA(id) - 1; return (D.dur || 0) + lv * (BAL.TWX.durLv[id] || 0); }
  const twOn = id => tower && tower.act[id] > 0;
  const twPerk = () => (1 + 0.04 * Game.perkLv('tfire')) * (tower && tower.f > Game.TOWER_MAX ? 1 + 0.08 * Game.perkLv('abyss') : 1);   // 5환 특성: 업화의 손길(터치) · 무간의 각오(무간지옥)
  const twBuff = wm => { const inc = tower?.incense ? 1.15 : 1; return Math.min(wm * inc, Math.max(wm, inc, BAL.twBuffCap || 1.2)); };   // 금주의 기운 × 산신의 향: 같은 피해에 겹치면 상한
  function twTapMul() { if (tower && tower.raid) return Raid.dmgMul() * (1 + 0.04 * Game.perkLv('tfire')); return twBuff(tower?.week === 0 ? 1.2 : 1) * twPerk() * (1 + BAL.TWX.pTap * twP('p_tap')) * (twOn('shield') ? 1 + BAL.TWX.shieldTap : 1) * Charms.towerMul(); }   // 부적: 저승탑 피해
  function twAutoMul() { if (tower && tower.raid) return Raid.dmgMul(); return twBuff(tower?.week === 2 ? 1.25 : 1) * (tower && tower.f > Game.TOWER_MAX ? 1 + 0.08 * Game.perkLv('abyss') : 1) * Charms.towerMul() * (1 + BAL.TWX.pAuto * twP('p_auto')) * (twOn('spirit') ? BAL.TWX.spiritX + BAL.TWX.spiritLv * (twA('spirit') - 1) : 1); }
  function twSetMods() { Scene.twMods({ all: tower && tower.pow ? 1 + BAL.TWX.pow : 1, boss: 1 + BAL.TWX.pBoss * twP('p_boss'), freeze: 1 + BAL.TWX.freezeDmg, chain: 1 + BAL.TWX.chainDmg }); }
  function twButtons() {
    const sk = $('#tw-skills'); sk.classList.add('on'); const own = TW_ORDER.filter(id => twA(id));
    sk.innerHTML = own.map(id => { const D = TWK()[id]; return `<button data-sk="${id}">${SkillIcon.img(id)}<span>${D.n}</span><em>Lv${twA(id)}</em><i></i></button>`; }).join('') +
      `<div class="tw-buy"><button id="tw-pow">이번 층 피해 +${Math.round(BAL.TWX.pow * 100)}%<em>${RIC('jade')}${Game.TOWER_POW}</em></button><button id="tw-rs">스킬 다시 찍기<em>${RIC('jade')}${Game.TOWER_RESPEC}</em></button></div>`;
    // 누르는 순간 발동 (조이스틱을 쥔 채 다른 손가락으로 눌러도 되게 · click은 두 손가락일 때 안 올 수 있음)
    sk.querySelectorAll('[data-sk]').forEach(b => { b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); twSkillUse(b.dataset.sk); }; b.onclick = e => e.preventDefault(); });
    sk.querySelector('#tw-pow').onclick = () => { if (!tower || tower.done || tower.pow) return; if (tower.type === 'boss') { Sound.play('no'); toast('보스 층에서는 사용 불가'); return; } if ((Game.S.jade || 0) < Game.TOWER_POW) { toast('옥이 부족해요'); return; } twHold(true); twJadeAsk(Game.TOWER_POW, `이번 층 피해 +${Math.round(BAL.TWX.pow * 100)}%`, () => { twHold(false); if (!tower || tower.done || tower.pow || !Game.towerPow()) return; tower.pow = 1; twSetMods(); Sound.play('promote'); float(innerWidth / 2, innerHeight * 0.4, `피해 +${Math.round(BAL.TWX.pow * 100)}%`, 'big'); twBuyState(); }, () => twHold(false)); };
    sk.querySelector('#tw-rs').onclick = () => twRespecAsk();
    twBuyState();
  }
  function twBuyState() { const p = $('#tw-pow'), r = $('#tw-rs'); if (p) p.disabled = !tower || !!tower.pow || tower.type === 'boss'; if (r) r.disabled = !tower || !!tower.rs; }
  function twSkillUse(id) {
    if (!tower || tower.done || tower.cd[id] > 0 || !twA(id)) return; const D = TWK()[id], lv = twA(id); tower.cd[id] = twCd(id); Sound.play('promote');
    if (D.dur) tower.act[id] = twDur(id);
    if (id === 'sweep') { Scene.twSkill('sweep').forEach(i => { const d = Game.towerTap() * BAL.TWX.sweepX * (1 + BAL.TWX.lvDmg * (lv - 1)) * twTapMul() * Scene.twMul(i); Scene.twHit(i, d); }); float(innerWidth / 2, innerHeight * 0.45, '', 'big'); }
    else if (id === 'bomb') { Scene.twSkill('bomb').forEach(i => { const d = Game.towerTap() * BAL.TWX.bombX * (1 + BAL.TWX.lvDmg * (lv - 1)) * twTapMul() * Scene.twMul(i); Scene.twHit(i, d); float(innerWidth / 2, innerHeight * 0.4, '-' + fmt(d), 'big'); }); }
    else { Scene.twSkill(id, twDur(id)); float(innerWidth / 2, innerHeight * 0.45, D.n, 'big'); }
  }
  function twHold(on) { if (tower) tower.hold = !!on; Scene.twPause(on); }
  function twPending() { const P = Game.towerPicks(); return P.nw + P.up; }
  // 고르기: 보스를 잡은 몫(새 스킬)부터 · 3개 중 1개 (스킬 화면이 떠 있는 동안 전투는 멈춤)
  function twPickNext(after) {
    const P = Game.towerPicks(), K = TWK();
    if (!tower || (!P.nw && !P.up)) { if (tower) { twHold(false); twButtons(); twSetMods(); } after && after(); return; }
    let kind = P.nw ? 'nw' : 'up', pool = kind === 'nw' ? TW_ORDER.filter(id => !twA(id)) : Object.keys(K).filter(id => Game.towerCanUp(id));
    if (!pool.length) { kind = 'up'; pool = Object.keys(K).filter(id => Game.towerCanUp(id)); if (!pool.length || !P.up) { twHold(false); after && after(); return; } }
    const opts = pool.sort(() => Math.random() - 0.5).slice(0, 3); twHold(true);
    const card = id => { const D = K[id], lv = D.a ? twA(id) : twP(id); return `<button class="tw-card ${D.a ? 'a' : 'p'}" data-pk="${id}">${SkillIcon.img(id, 'big')}<strong>${D.n}</strong><small>${kind === 'nw' ? '새 스킬' : D.a ? `Lv${lv} → Lv${lv + 1}` : `${lv} → ${lv + 1} / ${D.max}`}</small><span>${kind === 'nw' ? D.d : D.a ? D.up : D.d}</span></button>`; };
    const box = modal(`<h2>${kind === 'nw' ? '보스 처치! 새 스킬 선택' : '스킬 강화 선택'}</h2><p class="mute">남은 선택: 새 스킬 ${P.nw} · 강화 ${P.up}</p><div class="tw-cards">${opts.map(card).join('')}</div>`, true);
    box.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { if (!Game.towerPick(kind, b.dataset.pk)) return; Sound.play('promote'); closeModal(); twPickNext(after); });
  }
  // 스킬 다시 찍기 (한 판에 한 번): 기본 3개로 돌아가고, 모은 횟수를 원하는 대로 다시 나눔
  // 저승탑에서 옥을 쓰기 전에 한 번 더 확인 (cancel: 취소 시)
  function twJadeAsk(cost, what, ok, cancel) {
    const box = modal(`<div class="got"><div class="got-ic"><img class="px" src="${IC('jade', 5)}"></div><h2>옥 ${cost}개를 사용할까요?</h2><p class="got-t">${what}</p><p class="mute">보유 옥 ${fmt(Game.S.jade || 0)}개</p></div><div class="acts"><button class="btn jade" id="ja-ok">사용</button><button class="btn dark" id="ja-no">취소</button></div>`, true);
    box.querySelector('#ja-ok').onclick = () => { closeModal(); ok(); };
    box.querySelector('#ja-no').onclick = () => { closeModal(); if (cancel) cancel(); };
  }
  function twRespecAsk() {
    if (!tower || tower.done || tower.rs) return; if ((Game.S.jade || 0) < Game.TOWER_RESPEC) { toast('옥이 부족해요'); return; }
    twHold(true);
    const box = modal(`<h2>스킬 다시 찍기</h2><p>옥 ${Game.TOWER_RESPEC}개로 기본 스킬 3개부터 다시 시작<br>지금까지 얻은 새 스킬 · 강화를 원하는 대로 재배치</p><p class="mute">도전당 1회</p><div class="acts"><button class="btn jade" id="rs-ok">옥 ${Game.TOWER_RESPEC}개로 다시 찍기</button><button class="btn dark" id="rs-no">취소</button></div>`, true);
    box.querySelector('#rs-no').onclick = () => { closeModal(); twHold(false); };
    box.querySelector('#rs-ok').onclick = () => { closeModal(); twJadeAsk(Game.TOWER_RESPEC, '스킬 다시 찍기', () => { if (!tower || tower.done || !Game.towerRespec()) { twHold(false); return; } tower.rs = 1; twAlloc(); }, () => twHold(false)); };
  }
  function twAlloc() {
    const K = TWK(), draw = () => {
      const P = Game.towerPicks(), k = Game.towerSk();
      const row = id => { const D = K[id], lv = D.a ? twA(id) : twP(id), can = D.a ? (lv ? P.up > 0 && Game.towerCanUp(id) : P.nw > 0) : P.up > 0 && Game.towerCanUp(id);
        return `<div class="tw-al ${lv ? 'on' : ''}">${SkillIcon.img(id)}<div><strong>${D.n}</strong> <em>${D.a ? (lv ? 'Lv' + lv : (D.base ? '기본' : '새 스킬')) : lv + '/' + D.max}</em><small>${D.d}</small></div><button data-al="${id}" ${can ? '' : 'disabled'}>${D.a && !lv ? '배우기' : '+1'}</button></div>`; };
      const box = modal(`<h2>다시 찍기</h2><p style="color:var(--gold)">남은 선택: 새 스킬 ${P.nw} · 강화 ${P.up}</p><div class="tw-als"><h4>누르는 스킬</h4>${TW_ORDER.map(row).join('')}<h4>늘 켜지는 스킬</h4>${Object.keys(K).filter(id => !K[id].a).map(row).join('')}</div><div class="acts"><button class="btn red" id="al-done">${P.nw + P.up ? '나머지는 나중에 선택' : '완료'}</button></div>`, true);
      box.querySelectorAll('[data-al]').forEach(b => b.onclick = () => { const id = b.dataset.al, D = K[id]; Game.towerPick(D.a && !twA(id) ? 'nw' : 'up', id); Sound.play('collect', 1); draw(); });
      box.querySelector('#al-done').onclick = () => { closeModal(); if (tower) { twHold(false); twButtons(); twSetMods(); } };
    };
    draw();
  }
  // 스킬 도감: 기본 3개 + 보스에게서 얻는 스킬 + 강화로 얻는 패시브
  function twBook() {
    const K = TWK(), P = Game.towerPicks();
    const row = id => { const D = K[id], lv = D.a ? twA(id) : twP(id); return `<div class="tw-al ${lv ? 'on' : ''}">${SkillIcon.img(id)}<div><strong>${D.n}</strong> <em>${D.a ? (D.base ? '기본' : '보스 보상') : '강화'}${lv ? ' · ' + (D.a ? 'Lv' + lv : lv + '/' + D.max) : ''}</em><small>${D.d}${D.a ? ` · 쿨타임 ${D.cd}초<br>${D.up}` : ''}</small></div></div>`; };
    modal(`<h2>탑 스킬 도감</h2><p class="mute">층마다 강화 · 보스마다 새 스킬 · 매주 월요일 초기화${P.nw + P.up ? `<br><b style="color:var(--gold)">미선택: 새 스킬 ${P.nw} · 강화 ${P.up} (다음 도전 때 선택)</b>` : ''}</p>
      <div class="tw-als"><h4>기본 스킬</h4>${TW_ORDER.filter(id => K[id].base).map(row).join('')}<h4>보스 보상 스킬 (5종 중 2개)</h4>${TW_ORDER.filter(id => !K[id].base).map(row).join('')}<h4>강화 (늘 켜짐)</h4>${Object.keys(K).filter(id => !K[id].a).map(row).join('')}</div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button></div>`);
  }
  // 층 구성: 구간(1~10 저승 입구 · 11~20 삼도천 · 21~30 불지옥) × 층 순서(1·2·4·6 일반 · 3·8 무리 · 5 피하기 · 7 보물 · 9 정예 · 10 보스)
  const TW_TYPE = { 1: 'fight', 2: 'fight', 3: 'swarm', 4: 'fight', 5: 'dodge', 6: 'fight', 7: 'fight', 8: 'swarm', 9: 'elite', 10: 'boss' };
  const TW_ROSTER = [[{ kind: 'wraith', pal: 0, z: 1, name: '원귀' }, { kind: 'art', id: 'oneeye', z: 1, name: '외눈 도깨비' }], [{ kind: 'wraith', pal: 1, z: 1, name: '물귀신' }, { kind: 'art', id: 'serpent', z: 1, name: '수귀 이무기' }], [{ kind: 'wraith', pal: 2, z: 1, name: '불원귀' }, { kind: 'art', id: 'lavagolem', z: 1, name: '용암 불가사리' }], [{ kind: 'wraith', pal: 3, z: 1, name: '무간 원귀' }, { kind: 'art', id: 'lavagolem', z: 1, name: '무간 불가사리', tint: '#5a0a8a' }]];
  const twBossOf = f => TW_BOSS[f] || TW_MUG_BOSS[f];
  const TW_BOSS = { 10: { kind: 'art', id: 'gobking', pat: 'gobking', z: 1, name: '도깨비 대장', aura: '#ffb040' }, 20: { kind: 'art', id: 'foxqueen', pat: 'foxqueen', z: 1, name: '천년 구미호', aura: '#ff6ad0' }, 30: { kind: 'art', id: 'deathking', pat: 'deathking', z: 1, name: '저승왕', aura: '#a04aff' } };
  const TW_MUG_BOSS = { 40: { kind: 'art', id: 'gobking', pat: 'gobking', z: 1, name: '무간 도깨비 대장', aura: '#c84aff', tint: '#5a0a8a' }, 50: { kind: 'art', id: 'foxqueen', pat: 'foxqueen', z: 1, name: '무간 구미호', aura: '#c84aff', tint: '#5a0a8a' }, 60: { kind: 'art', id: 'deathking', pat: 'deathking', z: 1, name: '무간 저승왕', aura: '#f0b0ff', tint: '#3a0a6a' } };   // 체력 단계마다 빨라지고 패턴이 겹침
  const TW_MSG_F = () => ({ fight: `${BAL.TOWER_SEC.fight}초 안에 처치!`, swarm: '무리를 모두 처치!', dodge: `${BAL.TOWER_SEC.dodge}초 동안 탄 피하기! (바닥을 끌어 이동)`, loot: '금빛 등불 10개 모으기!', elite: `정예 2마리 출현! ${BAL.TOWER_SEC.elite}초`, boss: `보스 출현! ${BAL.TOWER_SEC.boss}초` });
  function towerCfg(f) {
    const zone = f > 30 ? 3 : f > 20 ? 2 : f > 10 ? 1 : 0, mug = zone === 3, k = f % 10 || 10, type = TW_TYPE[k], hp = Game.towerHp(f), R = TW_ROSTER[zone], every = [2.8, 2.3, 1.9, 1.5][zone], sp = [36, 42, 48, 56][zone];
    const sh = { every, n: 1, sp };
    let foes = [], limit = BAL.TOWER_SEC.fight, imps = true, weakOn = true;
    if (type === 'fight') foes = [Object.assign({}, R[k % 2], { hp, main: 1, shoot: sh })];
    if (type === 'swarm') { foes = Array.from({ length: 5 }, () => ({ kind: 'small', z: 1, small: 1, hp: hp / 5 })); imps = false; weakOn = false; }
    if (type === 'elite') { limit = BAL.TOWER_SEC.elite; foes = R.map((r, i) => Object.assign({}, r, { hp: hp * 0.6, main: i === 0 ? 1 : 0, shoot: { every: every * 1.2, n: 1, sp } })); }
    if (type === 'elite' && mug) foes.forEach(q => (q.shoot.n = 2));
    if (type === 'boss') { limit = BAL.TOWER_SEC.boss; foes = [Object.assign({}, twBossOf(f), { hp, main: 1, boss: 1 })]; }
    if (type === 'dodge') { limit = BAL.TOWER_SEC.dodge; imps = false; weakOn = false; }
    if (type === 'loot') { limit = BAL.TOWER_SEC.loot; imps = false; weakOn = false; }
    if (mug && type === 'fight') foes[0].shoot = { every, n: 2, sp };
    return { f, zone, type, limit, foes, imps, weakOn, mug: mug ? 1 : 0 };
  }
  function towerFloor() {
    const c = towerCfg(tower.f); tower.el = 0; tower.limit = c.limit + (tower.week === 1 && c.foes.length ? 3 : 0) + (c.type !== 'dodge' ? BAL.TWX.pTime * twP('p_time') : 0); tower.type = c.type; tower.pow = 0; tower.act = {}; tower.hold = false; tower.hearts = 3; tower.loot = 0; tower.done = false;
    Scene.twStage(c); twSetMods(); twBuyState();
    const zn = ['저승 입구', '삼도천', '불지옥', '무간지옥'][c.zone], boss = c.type === 'boss';
    const bn = document.createElement('div'); bn.className = 'pa-banner tw-banner' + (boss ? ' boss' : ''); bn.innerHTML = `<b>${tower.f}층 · ${boss ? twBossOf(tower.f).name : zn}</b><small>${TW_MSG_F()[c.type]}</small>`; $('#stage').appendChild(bn); setTimeout(() => bn.remove(), 1700);
    if (boss) Sound.play('promote');
  }
  function towerTick(dt) {
    if (tower && tower.raid) { raidTick(dt); return; }
    if (!tower || tower.done || tower.hold) return;
    { const inf0 = Scene.twInfo(); if (!(inf0 && inf0.freeze > 0)) tower.el += dt; }   // 시간 멈춤 동안은 제한 시간도 멈춤
    for (const k in tower.cd) tower.cd[k] = Math.max(0, tower.cd[k] - dt * (tower.week === 3 ? 1.25 : 1));
    for (const k in tower.act) tower.act[k] = Math.max(0, tower.act[k] - dt);
    document.querySelectorAll('#tw-skills [data-sk]').forEach(b => { const id = b.dataset.sk, c = tower.cd[id] || 0, D = TWK()[id]; b.classList.toggle('cool', c > 0); b.classList.toggle('act', tower.act[id] > 0); b.querySelector('i').style.height = (c / twCd(id) * 100) + '%'; b.querySelector('span').textContent = tower.act[id] > 0 ? '' + tower.act[id].toFixed(1) : c > 0 ? Math.ceil(c) + '초' : D.n; });
    const t = tower.type, fight = t === 'fight' || t === 'swarm' || t === 'elite' || t === 'boss';
    if (fight) { tower.auto += dt; if (tower.auto >= 0.5) { tower.auto = 0; Scene.twAuto(Game.wraithDps() * 0.5 * twAutoMul() * (tower.pow ? 1 + BAL.TWX.pow : 1)); charmZap(); } }
    const bar = $('#tower-bar'), left = Math.max(0, tower.limit - tower.el), info = Scene.twInfo();
    bar.querySelector('.tw-f').textContent = tower.f + '층'; bar.querySelector('.tw-b').textContent = t === 'boss' ? ' 보스' : '';
    const l = bar.querySelector('.tw-l'); l.textContent = left.toFixed(1) + '초'; l.classList.toggle('warn', left < 5 && t !== 'dodge');
    const hpI = bar.querySelector('.tw-hp i'); hpI.style.width = Math.max(0, Math.min(1, left / tower.limit)) * 100 + '%'; hpI.parentNode.classList.toggle('low', left < 5 && t !== 'dodge');   // 남은 시간 바
    bar.querySelector('.tw-x').textContent = t === 'dodge' ? '❤️'.repeat(tower.hearts) + '🖤'.repeat(3 - tower.hearts) : t === 'loot' ? `🏮 ${tower.loot}/10` : t === 'swarm' && info ? `👻 ${info.alive}` : '';
    if (left <= 0) { if (t === 'dodge') towerFloorClear(); else towerFail(); }
  }
  function towerFloorClear() {
    if (!tower || tower.done) return; tower.done = true;
    const f = tower.f, rw = Game.towerClear(f, tower.el + (tower.pen || 0)); if (rw) { Game.passXp('tower'); fevDrop('t'); } tower.pen = 0; tower.cleared++; Sound.play('kill'); Board.push(true);
    if (rw && rw.jade) toast(`${f}층 보스 처치! ${RIC('jade')}옥 +${rw.jade} · ${RIC('tk')}소환권 +${rw.tickets}`, 2600); else float(innerWidth / 2, innerHeight * 0.35, `${f}층 돌파!`, 'big');
    if (rw && rw.decor) setTimeout(() => toast(`🎁 소품 「${MUG_GIFT_N[f]}」를 얻었어요${f >= Game.MUG_MAX ? ' · 칭호 「무간을 넘은 자」' : ''}`, 3200), 1400);
    if (f === Game.TOWER_MAX && Game.mugOpen()) setTimeout(() => toast('무간지옥이 열렸어요! 31층부터 이어서 올라가요', 2600), 600);
    if (!Game.towerNext()) { setTimeout(() => towerEnd('top'), 1000); return; }
    tower.f = f + 1; setTimeout(() => { if (!tower) return; if (twPending()) { tower.hold = true; twPickNext(() => { if (tower) towerFloor(); }); } else towerFloor(); }, 1000);
  }
  function twTap(i, isWeak, x, y) { if (!tower || tower.done || !towerTapOk()) return; charmZap(); const inf = Scene.twInfo(), d = Game.towerTap() * twTapMul() * Scene.twMul(i) * (isWeak ? BAL.TWX.weakX + BAL.TWX.pWeak * twP('p_weak') + (inf && inf.eye > 0 ? BAL.TWX.eyeX : 0) : 1) * (twOn('rapid') ? BAL.TWX.rapidHits : 1); if (isWeak) { Sound.play('promote'); float(x, y - 20, '약점!', 'big'); } else Sound.play('hit'); float(x + rnd(-14, 14), y - 10, '-' + fmt(d), isWeak ? 'big crit' : 'dmg pop'); Scene.twHit(i, d, isWeak ? 'crit' : 'tap'); }
  function twClear() { if (tower && tower.raid) { tower.ending = 1; setTimeout(() => raidEnd('kill'), 0); return; } towerFloorClear(); }
  function twHurt() { if (!tower || tower.done) return; if (tower.raid) { raidHurt(); return; } Sound.play('no'); if (tower.type === 'dodge') { tower.hearts--; float(innerWidth / 2, innerHeight * 0.55, '💔', 'dmg'); if (tower.hearts <= 0) towerFail(); } else { const pen = Math.max(0.5, BAL.TWX.hitPen - BAL.TWX.pTough * twP('p_tough')); tower.el += pen; float(innerWidth / 2, innerHeight * 0.55, '-' + pen.toFixed(1) + '초', 'dmg'); } }
  function twLoot(x, y) { if (!tower || tower.done) return; tower.loot++; Sound.play('collect', 2); float(x, y - 10, `🏮 ${tower.loot}`, 'big'); if (tower.loot >= 10) towerFloorClear(); }
  // 쓰러짐: 옥 100개로 지금 층부터 다시 할지 물어봄 (실패한 시간은 기록에 더해서 순위가 유리해지지 않게)
  function towerFail() {
    if (!tower || tower.done) return; if (tower.rv) { towerEnd('fail'); return; } tower.done = true; twHold(true); Sound.play('no'); twFailBox();
  }
  function twFailBox() {
    const cost = Game.TOWER_REVIVE, ok = (Game.S.jade || 0) >= cost;
    const boss = tower.type === 'boss', back = boss ? Math.round(tower.limit * BAL.TWX.reviveBoss) : Math.round(tower.limit), inf = Scene.twInfo(), hpPct = inf && inf.max ? Math.max(1, Math.round(inf.hp / inf.max * 100)) : 0;
    const box = modal(`<h2>${tower.f}층 도전 실패</h2><p>${RIC('jade')}옥 ${cost}개로 지금 상태 그대로 이어하기</p>
      <ul class="tw-rvl"><li>적 체력 유지${hpPct ? ` <span>(남은 체력 ${hpPct}%)</span>` : ''}</li><li>제한 시간 ${back}초 회복${boss ? ` <em>· 보스 층은 ${Math.round(BAL.TWX.reviveBoss * 100)}%만</em>` : ''}</li><li>날아오던 탄 · 쫄따구 제거 + 1.5초 결계</li><li>모든 스킬 쿨타임 초기화</li><li>고른 스킬 · 강화 유지</li><li>쓰러지기 전 걸린 시간도 기록에 포함</li><li>도전당 1회 · 오늘 도전 횟수 차감 없음</li></ul>
      <p class="mute">보유 옥 ${fmt(Game.S.jade || 0)}개</p>
      <div class="acts col"><button class="btn jade" id="tw-rv"${ok ? '' : ' disabled'}>${ok ? `옥 ${cost}개로 이어하기` : '옥이 부족해요'}</button><button class="btn dark" id="tw-no">그만하기</button></div>`, true);
    box.querySelector('#tw-no').onclick = () => { closeModal(); towerEnd('fail'); };
    box.querySelector('#tw-rv').onclick = () => { closeModal(); twJadeAsk(cost, '지금 상태 그대로 이어하기', twRevive, twFailBox); };
    function twRevive() { if (!tower || !Game.towerRevive()) { twFailBox(); return; } tower.rv = 1; tower.pen = (tower.pen || 0) + tower.el; tower.el = tower.type === 'boss' ? tower.limit * (1 - BAL.TWX.reviveBoss) : 0;   /* 보스 층은 남은 시간 20%만 */ tower.hearts = 3; for (const k in tower.cd) tower.cd[k] = 0; tower.done = false; twHold(false); Sound.play('promote'); float(innerWidth / 2, innerHeight * 0.4, '이어하기!', 'big'); };
  }
  function towerEnd(why) {
    if (!tower) return; const t = tower; tower = null;
    Scene.exitArena(); Sound.setBgm('village'); document.body.classList.remove('parading', 'towering'); $('#tower-bar').classList.remove('on'); $('#tw-skills').classList.remove('on'); $('#tw-skills').innerHTML = ''; $('#tower-bar').innerHTML = ''; Game.save(); Board.push(true);
    const tw = Game.towerRec();
    modal(`<h2>${why === 'top' ? (t.f > Game.TOWER_MAX ? '무간지옥 60층 정복!' : '30층 정복!') : why === 'quit' ? '도전 포기' : `${t.f}층 도전 종료`}</h2><p>이번 판 <b style="color:var(--gold)">${t.cleared}층</b> 돌파 · ${t.f > Game.TOWER_MAX ? `무간지옥 <b style="color:#d89aff">${tw.mf} / ${Game.MUG_MAX}층</b>` : `이번 주 <b style="color:var(--gold)">${tw.f} / ${Game.TOWER_MAX}층</b><br>걸린 시간 ${fmtTime(tw.t)}`}</p><div class="tw-rws">${t.f > Game.TOWER_MAX ? mugRw() : towerRw()}</div>
      <p class="mute">남은 도전 ${Game.towerRunsLeft()}/${Game.TOWER_RUNS}${Game.towerAdLeft() ? ' · 광고 1판' : ''}</p><div class="acts"><button class="btn dark" data-act="close">확인</button></div>`);
  }
  let pendingAd = false;
  function checkOffline() {
    if (pendingAd) return;
    if (!S().kind || $('#modal .big') && $('#modal').classList.contains('on') && $('#o-get')) return; // 이미 보상 창이 떠 있으면 또 띄우지 않음
    const o = Game.offline(); if (!o || o.amt <= 0) { if (o && o.away > 0) { const cb = Ret.cbCheck(o.away); if (cb) popCb(cb, 0); } Game.save(); return; }   // 거둔 혼이 없어도 복귀 선물은 줌
    Game.S.last = Date.now();
    { const cb = Ret.cbCheck(o.away); if (cb) popCb(cb, o.amt); }
    showReport(o, S().offPend);
  }
  function showReport(o, pending) {
    const free = S().noAds;
    const pen = Game.lv('pen') < Game.umax('pen') ? Game.cost('pen') : 0;
    const hint = pen && S().souls + o.amt >= pen ? '명부 필력을 올릴 수 있어요!' : '';
    const box = modal(`<h2>야간 근무 보고서</h2><p>차사님, 돌아오셨군요!</p>
      <div class="shift-report pbox">자리 비움 <b>${fmtTime(o.away)}</b><br>
      ${o.secs ? '수확 시간 <b>' + fmtTime(o.secs) + '</b> · ' : ''}효율 ${Math.round(Game.OFFLINE_RATE * 100)}%
      <br>장부 한도 ${fmtTime(Math.round(Game.offHours()*3600))}${o.capped ? ' · 한도 도달' : ''}</div>
      <div class="big"><img class="px" src="${IC('soul', 3)}">+${fmt(o.amt)}</div>
      ${hint ? '<p>'+hint+'</p>' : ''}
      <div class="acts"><button class="btn dark" id="o-get">바로 받기</button><button class="btn red" id="o-ad">${free ? '광고 없이 2배' : '광고 보고 2배<em>AD</em>'}</button></div>`, true);
    box.querySelector('#o-get').onclick = () => {
      if (!Game.claimOffline(pending, false)) { closeModal(); return; }   // 저장이 바뀌어 받을 것이 없으면 창만 닫음 (닫을 수 없는 창에 갇히지 않게)
      closeModal(); Sound.play('collect', 2);
    };
    box.querySelector('#o-ad').onclick = () => {
      if (pendingAd) return;
      pendingAd = true; closeModal();
      const retry = () => {
        pendingAd = false;
        if (S().offPend === pending) showReport(o, pending);
      };
      try {
        ad(() => {
          pendingAd = false;
          if (Game.claimOffline(pending, true)) {
            got(`보상 2배! +${fmt(o.amt * 2)}`, { ic: 'soul' }); Sound.play('promote');
          }
        }, retry);
      } catch (e) { retry(); }
    };
  }
  // 성장이 막혔을 때 한 번씩 도움 제안 (20분에 1회)
  // 윤회 업데이트 보상: 예전에 윤회한 사람에게 한 번 알려 줌
  // 업데이트 기념 보상: 이 버전을 처음 켠 사람에게 한 번 (튜토리얼을 마친 뒤 · 윤회 보상 창 다음)
  const UPD_GIFT = null; // 보류: 우편(SQL)으로 대신 지급. 다시 쓰려면 { ver: '1.0.2', jade: 300, tickets: 5, hours: 3 }
  function checkUpdGift() {
    if (!UPD_GIFT) return;
    const s = S(); if (!s.kind || s.tut !== 'done' || s.updGift === UPD_GIFT.ver || s.rbCatch) return;
    if ($('#modal').classList.contains('on') || $('#promo').classList.contains('on') || document.getElementById('tut')) return;
    const souls = Math.floor(Game.incomePerSec(true) * 3600 * UPD_GIFT.hours);
    s.updGift = UPD_GIFT.ver; s.jade += UPD_GIFT.jade; s.tickets = (s.tickets || 0) + UPD_GIFT.tickets; Game.gain(souls); Game.save(); Sound.play('promote'); hud();
    modal(`<div class="got"><div class="got-ic">🎁</div><h2>업데이트 기념 선물</h2><p class="got-t">${UPD_GIFT.ver} 업데이트를 받아 주셔서 고마워요!</p></div>
      <div class="rbpv-i pbox"><div class="r"><span>옥</span><b>+${UPD_GIFT.jade}</b></div><div class="r"><span>소환권</span><b>+${UPD_GIFT.tickets}</b></div><div class="r"><span>혼</span><b>+${fmt(souls)} (${UPD_GIFT.hours}시간치)</b></div></div>
      <div class="acts"><button class="btn red" data-act="close">받기</button></div>`);
  }
  function checkRbCatch() {
    const s = S(), c = s.rbCatch; if (!c || !s.kind || $('#modal').classList.contains('on') || $('#promo').classList.contains('on') || document.getElementById('tut')) return;
    s.rbCatch = null; Game.save(); Sound.play('promote');
    const gifts = (c.gifts || []).map(id => Decor.D(id)).filter(Boolean);
    const box = modal(`<h2>🔮 윤회 업데이트</h2><p>윤회에 새 기능이 생겼어요. 지금까지 윤회한 만큼 보상을 드려요.</p>
      <div class="rbpv-i pbox"><div class="r"><span>칭호</span><b class="${rbCls(s.reborn)}">${rbTitle(s.reborn)}</b></div>
        <div class="r"><span>윤회석</span><b style="color:#b88aff">윤회석 +${c.stones}</b></div>
        ${gifts.length ? `<div class="r"><span>소품</span><b class="th">${gifts.map(d => `<img class="px" src="${decoThumb(d.id, 2)}">`).join('')}</b></div>` : ''}
        ${c.pet ? `<div class="r"><span>영물</span><b class="th"><img class="px" src="${petIcon(Pets.P(c.pet), true)}">윤회의 봉황</b></div>` : ''}</div>
      <div class="acts"><button class="btn dark" data-act="close">닫기</button><button class="btn red" id="rc-perk">윤회 특성 찍기</button></div>`);
    box.querySelector('#rc-perk').onclick = () => perkModal();
  }
  function checkStuck() {
    const s = S(); if (!s.kind || $('#modal').classList.contains('on') || test) return;
    if (Date.now() - s.lastBuy < 180000 || Date.now() - s.stuckShown < 20 * 60000) return;
    const inc = Game.incomePerSec();
    const cheapest = Math.min(...UPGRADES.filter(U => Game.lv(U.id) < Game.umax(U.id)).map(U => Game.cost(U.id)));
    const N = Game.nextRank();
    if (cheapest <= s.souls + inc * 120 || Game.canTest()) return;
    s.stuckShown = Date.now(); Game.save();
    modal(`<h2>성장이 더디신가요?</h2><p>다음 수련까지 시간이 꽤 걸려요.<br>부적이나 패키지로 빠르게 넘어가 보세요!</p>
      <div class="acts" style="flex-direction:column"><button class="btn red" data-act="boostAd">2배 부적 (광고 무료)</button><button class="btn" id="st-pkg">승진 응원 패키지 ${priceOf('promo')}</button><button class="btn dark" data-act="close">괜찮아요</button></div>`)
      .querySelector('#st-pkg').onclick = () => { closeModal(); iapBox('promo'); };
  }

  return { init, toast, toastAuto: (h, ms) => window.__TEST && toastAuto(h, ms), __ret: k => window.__TEST && retDemo(k), _cloudSync: () => cloudSync(), _room: k => enterRoom(k), _raid: () => raidModal(), _poi: (id, i) => poi(id, i), _iap: id => iapBox(id), _rp: id => rankPackBox(id), _fish: () => fishModal(), _qlist: t => window.__TEST && qlistModal(t), _qlInfo: () => qlInfo(), _fishDone: r => window.__TEST && fishDone(r), _fishArt: (cv, f) => window.__TEST && fishArt(cv, f), _ev: () => evModal(), _bounty: () => bountyModal(), _rank: by => rankModal(by), _dex: () => fishDex(), _fest: () => festEndBox(), _festStart: () => festStartBox(), _nb: () => nbModal(), _tw: t => towerAsk(t), _buy: id => buyConfirm(id), _fpass: () => fpassBox(), _drop: src => fevDrop(src), _mtReset: o => mtReset(o), _promoted: (nr, old) => promoted(nr, old), _tutEnd: () => tutEnd(true), _toneL: (...a) => toneL(...a), _mtTexts: () => MTIP.map(T => T.text.replace(/<[^>]+>/g, '')), _mt: () => ({ seen: Object.assign({}, S().mtip || {}), on: mtCur ? mtCur.k : null, sess: mtSess, day: mtDay().n, boot: mtBoot, calm: mtCalm, at: mtAt, reg0: mtReg0 }), _mtGap: () => { mtAt = 0; mtCalm = Math.min(mtCalm, Date.now() - MT_CALM - 1); mtBoot = Math.min(mtBoot, Date.now() - MT_BOOT - 1); } }; // _cloudSync: 저장 맞추기 시험용
})();
