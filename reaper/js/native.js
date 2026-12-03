// ===== 앱(Capacitor) 연결: 안드로이드 · iOS 에서만 동작, 웹에서는 아무것도 하지 않음 =====
// - 뒤로가기 버튼, 로그인 후 앱으로 돌아오는 주소(딥링크), 바깥 브라우저 열기
// - 보상형 광고 (AdMob) · 인앱 결제 (구글 플레이 결제 / App Store, cordova-plugin-purchase)
const Native = (() => {
  const C = () => window.Capacitor;
  const isApp = () => !!(C() && C().isNativePlatform && C().isNativePlatform());
  const platform = () => (isApp() ? C().getPlatform() : 'web');
  const P = name => (C() && C().Plugins ? C().Plugins[name] : null);
  let onBack = null, onPause = null, onResume = null;
  const urlHandlers = [];

  async function init() {
    if (!isApp()) return;
    document.documentElement.classList.add('native', 'native-' + platform());
    const App = P('App');
    if (App) {
      App.addListener('appUrlOpen', e => urlHandlers.forEach(f => f(e.url)));
      App.addListener('backButton', () => { if (!onBack || !onBack()) confirmExit(); });
      App.addListener('pause', () => onPause && onPause());
      App.addListener('resume', () => { retryPending(); if (onResume) onResume(); });
      try { const L = LN(); if (L) L.addListener('localNotificationActionPerformed', e => { try { const t = JSON.parse(localStorage.getItem('reaper_ntap') || '[]'); t.push(+e.notification.id); localStorage.setItem('reaper_ntap', JSON.stringify(t.slice(-20))); } catch (x) {} }); } catch (e) {}
      try { const l = await App.getLaunchUrl(); if (l && l.url) setTimeout(() => urlHandlers.forEach(f => f(l.url)), 0); } catch (e) {}
    }
    initAds().catch(() => {});
    initStore();
  }
  let exitAsk = 0;
  function confirmExit() {
    // 두 번 연속 누르면 종료 (안드로이드 게임에서 흔한 방식)
    if (Date.now() - exitAsk < 2000) { const App = P('App'); if (App) App.exitApp(); return; }
    exitAsk = Date.now(); if (typeof toast === 'function') toast('한 번 더 누르면 게임이 종료돼요');
  }
  const hideSplash = () => { const S = P('SplashScreen'); if (S) S.hide().catch(() => {}); };
  // 설치된 앱의 빌드 번호 (안드로이드 versionCode · iOS 빌드 번호). 웹이면 0
  async function appBuild() { const A = P('App'); if (!A || !isApp()) return 0; try { const i = await A.getInfo(); return parseInt(i.build, 10) || 0; } catch (e) { return 0; } }
  // 스토어 열기: 구글 → 플레이 스토어 앱, 애플 → 앱스토어 앱
  function openStore() {
    const st = APP.store || {};
    if (platform() === 'ios') location.href = st.iosId ? `itms-apps://apps.apple.com/app/id${st.iosId}` : `itms-apps://search.itunes.apple.com/WebObjects/MZSearch.woa/wa/search?media=software&term=${encodeURIComponent(st.name || '')}`;
    else if (platform() === 'android') location.href = `market://details?id=${st.android}`;
    else window.open(`https://play.google.com/store/apps/details?id=${st.android}`, '_blank');
  }
  // 리뷰 쓰기 화면 바로 열기 (애플은 별점 · 리뷰 쓰기 창, 구글은 스토어 앱의 게임 페이지)
  function openReview() {
    const st = APP.store || {};
    if (platform() === 'ios' && st.iosId) location.href = `itms-apps://apps.apple.com/app/id${st.iosId}?action=write-review`;
    else openStore();
  }
  async function openUrl(url) { const B = P('Browser'); if (B) await B.open({ url, presentationStyle: 'popover' }); else location.href = url; }
  async function closeBrowser() { const B = P('Browser'); if (B) try { await B.close(); } catch (e) {} }

  // ---------- 원격 푸시 (운영자 우편 · 이벤트 소식) ----------
  // 알림 허용은 로컬 알림과 같은 권한이라 따로 묻지 않음: 허용돼 있을 때만 등록해서 토큰을 받음
  const PN = () => P('PushNotifications');
  let pushTok = '', pushOn = false, pushCb = null;
  async function pushInit(onToken, onMsg) {
    const R = PN(); if (!R) return; pushCb = onToken;
    if (!pushOn) { pushOn = true;
      try {
        R.addListener('registration', t => { pushTok = t.value; if (pushCb) pushCb(t.value); });
        R.addListener('registrationError', () => {});
        R.addListener('pushNotificationReceived', m => onMsg && onMsg(m, false));                         // 게임을 켜 둔 동안 온 알림
        R.addListener('pushNotificationActionPerformed', a => onMsg && onMsg(a.notification, true));      // 알림을 눌러서 들어옴
      } catch (e) {}
    }
    try { const p = await R.checkPermissions(); if (p.receive === 'granted') await R.register(); } catch (e) {}
  }
  const pushToken = () => pushTok;

  // ---------- 로컬 알림 ----------
  const LN = () => P('LocalNotifications');
  let chan = false;
  async function notifyPerm() { const L = LN(); if (!L) return 'none'; try { return (await L.checkPermissions()).display; } catch (e) { return 'none'; } }
  async function notifyAsk() { const L = LN(); if (!L) return false; try { return (await L.requestPermissions()).display === 'granted'; } catch (e) { return false; } }
  async function notifyClear() {
    const L = LN(); if (!L) return;
    // 시험 알림(99)은 지우지 않음: 안드로이드는 홈으로 나갈 때 예약을 다시 하면서 모두 지워서, 시험 알림이 10초 뒤에 오지 못했음
    const p = await L.getPending(), keep = (p.notifications || []).filter(n => n.id !== 99); if (keep.length) await L.cancel({ notifications: keep.map(n => ({ id: n.id })) });
    try { await L.removeAllDeliveredNotifications(); } catch (e) {}
  }
  // 알림 센터에 와 있는 알림 id (도착 확인용) · 알림을 눌러 들어온 id 기록
  async function notifyDelivered() { const L = LN(); if (!L) return []; try { const d = await L.getDeliveredNotifications(); return (d.notifications || []).map(n => +n.id); } catch (e) { return []; } }
  // 알림 진단 (안드로이드 앱 안의 ReaperDiag): 배터리 제한 · 잠자는 앱 · 채널 꺼짐 · 정확한 알람 권한
  async function diag() { const D = P('ReaperDiag'); if (!D || platform() !== 'android') return null; try { return await D.info(); } catch (e) { return null; } }
  async function openAppSettings() { const D = P('ReaperDiag'); if (D) try { await D.openApp(); } catch (e) {} }
  // 예약된 알림 목록 (설정 화면 확인용): [{ id, title, at }]
  async function notifyPending() { const L = LN(); if (!L) return []; try { const p = await L.getPending(); return (p.notifications || []).map(n => ({ id: n.id, title: n.title, at: n.schedule && n.schedule.at ? +new Date(n.schedule.at) : 0 })).sort((a, b) => a.at - b.at); } catch (e) { return []; } }
  // 시험 알림: 10초 뒤 한 번
  // 안드로이드 알림 채널 'reaper' (없는 채널로 보내면 안드로이드가 알림을 조용히 버림 → 예약 · 시험 모두 먼저 만듦)
  async function ensureChan() { const L = LN(); if (chan || !L || platform() !== 'android') return; try { await L.createChannel({ id: 'reaper', name: I18N.t('게임 알림'), description: I18N.t('보상 · 파견 · 출석 알림'), importance: 4, visibility: 1 }); chan = true; } catch (e) {} }
  async function notifyTest(title, body) {
    const L = LN(); if (!L || (await notifyPerm()) !== 'granted') return false;
    await ensureChan();
    const ex = await exactAlarm(true); // 누르는 순간 권한을 다시 확인 (예전 값으로 정확한 알람을 요청하면 플러그인이 설정 화면을 띄우려다 멈출 수 있음)
    const go = (async () => { try { await L.schedule({ notifications: [{ id: 99, title, body, channelId: 'reaper', smallIcon: 'ic_stat_reaper', iconColor: '#E8424F', schedule: { at: new Date(Date.now() + 10000), allowWhileIdle: true }, isExactNotification: ex }] }); return true; } catch (e) { return false; } })();
    return Promise.race([go, new Promise(r => setTimeout(() => r(false), 5000))]); // 5초 넘게 답이 없으면 실패로 (화면이 멈추지 않게)
  }
  // 안드로이드 정확한 알람 권한 ('알람 및 리마인더'): 있으면 정확한 시각에, 없으면 느슨하게 (권한 화면을 저절로 띄우지 않게 직접 확인)
  let exactOk = null;
  async function exactAlarm(recheck) {
    if (platform() !== 'android') return true;
    if (exactOk !== null && !recheck) return exactOk;
    const L = LN(); try { exactOk = !!L && (await L.checkExactNotificationSetting()).exact_alarm === 'granted'; } catch (e) { exactOk = false; }
    return exactOk;
  }
  async function exactAlarmAsk() { const L = LN(); if (!L || platform() !== 'android') return true; try { await L.changeExactNotificationSetting(); } catch (e) {} return exactAlarm(true); }
  // 예약 순서가 중요: 예전에는 '전부 지우기 → 새로 예약' 이라, 게임을 나가자마자 닫거나(최근 앱에서 밀기) 휴대폰이
  // 백그라운드 앱을 멈추면 지우기만 되고 새 예약은 못 해서 알림이 하나도 남지 않았음
  // → 새 알림을 먼저 예약(같은 번호는 덮어씀)하고, 그다음 필요 없어진 번호만 지움. 중간에 끊겨도 예전 예약은 남아 있음
  async function notifySchedule(list) {
    const L = LN(); if (!L || (await notifyPerm()) !== 'granted') return;
    await ensureChan();
    // isExactNotification: 안드로이드에서 '알람 및 리마인더' 권한이 있을 때만 true
    const exact = await exactAlarm(true);
    if (list.length) await L.schedule({ notifications: list.map(n => ({ id: n.id, title: I18N.t(n.title), body: n.body.split('\n').map(x => I18N.t(x)).join('\n'), channelId: 'reaper', smallIcon: 'ic_stat_reaper', iconColor: '#E8424F', schedule: { at: new Date(n.at), allowWhileIdle: true }, isExactNotification: exact })) });
    const want = new Set(list.map(n => n.id).concat([99])); // 99 = 시험 알림은 그대로
    const p = await L.getPending(), stale = (p.notifications || []).filter(n => !want.has(+n.id));
    if (stale.length) await L.cancel({ notifications: stale.map(n => ({ id: n.id })) });
    try { await L.removeAllDeliveredNotifications(); } catch (e) {}
  }

  // ---------- 보상형 광고 (AdMob) ----------
  let adReady = false, adBusy = false;
  const adId = () => (APP.admob[platform()] || '');
  async function initAds() {
    const A = P('AdMob'); if (!A) return;
    await A.initialize({ initializeForTesting: APP.admob.testing });
    // iOS: 앱 추적 투명성(ATT) 허용 묻기 · 유럽 등: 동의 화면 (구글 UMP)
    try { if (platform() === 'ios') { const t = await A.trackingAuthorizationStatus(); if (t.status === 'notDetermined') await A.requestTrackingAuthorization(); } } catch (e) {}
    try { const ci = await A.requestConsentInfo(); if (ci.isConsentFormAvailable && ci.status === 'REQUIRED') await A.showConsentForm(); } catch (e) {}
    adReady = true; prepareAd();
  }
  let adLoaded = null;
  function prepareAd() {
    const A = P('AdMob'); if (!A || !adReady) return;
    adLoaded = A.prepareRewardVideoAd({ adId: adId() || undefined, isTesting: APP.admob.testing || !adId() }).then(() => true, () => false);
  }
  // 광고를 끝까지 보면 onReward. 광고를 못 띄우면 onFail(사유)
  // 보상은 ① showRewardVideoAd 가 끝까지 봤을 때 돌려주는 결과 ② 'Reward' 신호 중 먼저 오는 것으로 확인하고,
  // 광고가 닫힌 것은 ③ 'Dismissed' 신호 ④ 게임 화면이 다시 보이는 순간 ⑤ 2분 안전장치 중 먼저 오는 것으로 확인
  // (어느 한 신호가 오지 않아도 게임이 '광고 중'으로 멈추지 않게)
  let adStartedAt = 0;
  async function rewardAd(onReward, onFail) {
    const A = P('AdMob');
    if (!A) { onFail && onFail('광고를 준비 중이에요. 잠시 후 다시 눌러 주세요'); return; }
    if (!adReady) { onFail && onFail('광고를 준비 중이에요. 잠시 후 다시 눌러 주세요', 'nofill'); return; } // 광고 준비가 안 끝남(추적 허용 창 등) → 광고 없음과 같이
    if (adBusy && Date.now() - adStartedAt < 120000) return;
    adBusy = true; adStartedAt = Date.now();
    let got = false, finished = false, shown = false; const subs = [];
    const finish = (why, code) => {
      if (finished) return; finished = true;
      subs.forEach(s => Promise.resolve(s).then(h => h && h.remove && h.remove()).catch(() => {}));
      document.removeEventListener('visibilitychange', onVis); clearTimeout(safety);
      adBusy = false; setTimeout(prepareAd, 400);
      if (got) onReward(); else onFail && onFail(why || '끝까지 보면 보상을 받아요', code); // code 'nofill': 보여 줄 광고가 없었음 (유저가 닫은 것과 구분)
    };
    const onVis = () => { if (!document.hidden && shown) setTimeout(() => finish(), 1200); };
    const safety = setTimeout(() => finish('광고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요'), 120000);
    document.addEventListener('visibilitychange', onVis);
    try {
      subs.push(A.addListener('onRewardedVideoAdReward', () => { got = true; }));
      subs.push(A.addListener('onRewardedVideoAdShowed', () => { shown = true; }));
      subs.push(A.addListener('onRewardedVideoAdDismissed', () => { shown = true; setTimeout(() => finish(), 500); }));
      subs.push(A.addListener('onRewardedVideoAdFailedToShow', () => finish('광고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요', 'nofill')));
    } catch (e) {}
    // 미리 받아 둔 광고가 없거나 실패했으면 다시 받아 봄 (최대 2번, 각 10초)
    const wait = p => Promise.race([p, new Promise(r => setTimeout(() => r(false), 10000))]);
    let ok = false;
    for (let i = 0; i < 2 && !ok; i++) {
      if (!adLoaded || i > 0) prepareAd();
      const slow = setTimeout(() => typeof toast === 'function' && toast('광고를 불러오는 중…', 1500), 700);
      ok = await wait(adLoaded || Promise.resolve(false)); clearTimeout(slow);
    }
    if (!ok) { finish('광고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요', 'nofill'); return; }
    adLoaded = null; shown = true;
    // 끝까지 보면 이 약속이 보상 정보와 함께 끝남 (닫기만 하면 끝나지 않을 수 있음)
    A.showRewardVideoAd().then(() => { got = true; }, () => finish('광고를 불러오지 못했어요', 'nofill'));
  }

  // ---------- 인앱 결제 ----------
  // 지급은 onGrant(게임 상품 id) 로 넘기고, 같은 거래를 두 번 지급하지 않도록 거래 번호를 기억해 둔다.
  let store = null, onGrant = null, onRestoreOwned = null, onTxDone = null, payReady = false, pendingTx = [], buying = false, restoring = false;
  // 상품 목록: config.js 의 APP.products + 현금 의자(소품) 는 'decor:<id>' → 스토어 id 'chair_<id>'
  const prods = () => { if (prods.m) return prods.m; const ios = platform() === 'ios', m = {}; Object.keys(APP.products).forEach(k => { const v = APP.products[k]; m[k] = ios && v.ios ? Object.assign({}, v, { id: v.ios }) : v; });   // ios: 애플만 다른 제품 ID (애플은 유형을 못 바꿔서 새 ID)
    (typeof DECOR !== 'undefined' ? DECOR : []).filter(d => d.cash).forEach(d => (m['decor:' + d.id] = { id: 'chair_' + d.id, type: 'consumable' })); return (prods.m = m); };
  const byStoreId = sid => Object.keys(prods()).find(k => prods()[k].id === sid);
  const doneKey = 'reaper_tx_done';
  const doneTx = () => { try { return JSON.parse(localStorage.getItem(doneKey) || '[]'); } catch (e) { return []; } };
  const markTx = id => { try { const a = doneTx(); a.push(id); localStorage.setItem(doneKey, JSON.stringify(a.slice(-300))); } catch (e) {} };
  // 이미 지급한 거래인지: 이 기기 기록 + 게임 저장(계정에 함께 저장되어 다시 설치해도 남음)
  const isDone = key => doneTx().includes(key) || !!(onTxDone && onTxDone(key));
  // 결제 승인 처리: 지급 → 저장 → 거래 끝내기 (게임이 준비되기 전에 온 거래는 끝내지 않고 기다렸다가 지급)
  // 결제 검증기 (ui 가 넣어 줌): (게임 상품 id, {platform, product, token, tx}) → 'ok' · 'invalid'(가짜) · 'retry'(지금은 확인 못 함) · 'skip'(검증 꺼짐)
  let verifier = null, onFake = null, onRetryNote = null, onOwnedVerified = null; const verifying = new Set(), retryTx = [];
  function retryPending() { const L = retryTx.splice(0); L.forEach(tx => handleTx(tx)); }   // 확인 못 한 결제 다시 확인
  setInterval(retryPending, 180e3);
  async function handleTx(tx) {
    const sid = tx.products && tx.products[0] && tx.products[0].id, gid = byStoreId(sid);
    const key = tx.transactionId || tx.purchaseId || (sid ? sid + ':' + (tx.purchaseDate ? +new Date(tx.purchaseDate) : '') : '');
    if (!gid) { tx.finish(); return; }
    if (!onGrant) { if (!pendingTx.includes(tx)) pendingTx.push(tx); return; }
    if (key && isDone(key)) { tx.finish(); return; } // 같은 거래 두 번 지급 안 함
    // 서버 검증: 구글 · 애플에 진짜 결제인지 확인한 뒤에만 지급 (조작된 앱의 가짜 결제 막기)
    if (verifier) {
      const vk = key || sid; if (verifying.has(vk)) return; verifying.add(vk);
      let r = 'retry';
      try { r = await verifier(gid, { platform: platform(), product: sid, token: String(tx.purchaseId || ''), tx: String(tx.transactionId || '') }); } catch (e) { r = 'retry'; }
      verifying.delete(vk);
      if (r === 'invalid') { tx.finish(); if (onFake) onFake(gid); return; } // 가짜: 지급하지 않고 끝냄
      if (r === 'owned') { // 진짜지만 다른 설치에서 이미 지급한 결제: 한 번만 사는 상품은 '보유'만 표시, 내용물은 다시 안 줌
        if (prods()[gid] && prods()[gid].type === 'nonconsumable' && onOwnedVerified) onOwnedVerified(gid);
        if (key) markTx(key); tx.finish(); return;
      }
      if (r === 'retry') { if (!retryTx.includes(tx)) retryTx.push(tx); if (onRetryNote) onRetryNote(); return; } // 확인 못 함: 끝내지 않음 → 몇 분마다 · 앱으로 돌아올 때 다시 확인 (구글은 3일 안에 확인 못 하면 자동 환불)
      if (key && isDone(key)) { tx.finish(); return; }
    }
    try { onGrant(gid, key); } catch (e) { return; } // 지급 중 오류면 끝내지 않음 → 다음에 다시 지급 시도
    if (key) markTx(key);
    tx.finish();
  }
  function initStore() {
    const go = () => {
      if (!window.CdvPurchase) return;
      const { store: st, ProductType, Platform, LogLevel } = window.CdvPurchase;
      store = st; store.verbosity = LogLevel.WARNING;
      const plat = platform() === 'ios' ? Platform.APPLE_APPSTORE : Platform.GOOGLE_PLAY;
      store.register(Object.values(prods()).map(p => ({ id: p.id, platform: plat, type: p.type === 'consumable' ? ProductType.CONSUMABLE : ProductType.NON_CONSUMABLE })));
      store.when()
        .approved(tx => handleTx(tx))
        .productUpdated(() => { if (onPriceChange) onPriceChange(); });
      store.initialize([plat]).then(() => { payReady = true; ownedCheck(); if (onPriceChange) onPriceChange(); });
    };
    if (window.CdvPurchase) go(); else document.addEventListener('deviceready', go, { once: true });
  }
  let onPriceChange = null;
  function ownedCheck() {
    if (!store) return;
    Object.keys(prods()).forEach(gid => { const p = prods()[gid]; if (p.type === 'nonconsumable' && store.owned(p.id) && onRestoreOwned) onRestoreOwned(gid); });
  }
  const payOn = () => !!(store && payReady);
  // 스토어에서 받은 현지 가격 (예: ₩1,200). 아직 모르면 null
  function price(gid) {
    if (!payOn() || !prods()[gid]) return null;
    const p = store.get(prods()[gid].id); const o = p && p.getOffer && p.getOffer();
    return o && o.pricingPhases && o.pricingPhases[0] ? o.pricingPhases[0].price : null;
  }
  async function buy(gid) {
    if (!payOn()) return '결제를 준비 중이에요. 잠시 후 다시 시도해 주세요';
    if (buying) return '결제를 진행하고 있어요. 잠시만 기다려 주세요'; // 버튼을 여러 번 눌러도 한 번만
    buying = true; try { return await buyNow(gid); } finally { buying = false; }
  }
  async function buyNow(gid) {
    if (!prods()[gid]) return '상품 정보가 없어요';
    const p = store.get(prods()[gid].id), o = p && p.getOffer && p.getOffer();
    if (!o) return `스토어에서 상품을 찾지 못했어요 (${prods()[gid].id} · ${p ? '가격 없음' : '목록에 없음'})`;
    const err = await o.order();
    if (err) return err.code === window.CdvPurchase.ErrorCode.PAYMENT_CANCELLED ? '' : (err.message || '결제에 실패했어요');
    return '';
  }
  async function restore() { if (!payOn() || restoring) return false; restoring = true; try { await store.restorePurchases(); ownedCheck(); return true; } catch (e) { return false; } finally { restoring = false; } }

  return {
    setVerifier: (fn, fake, wait, owned) => { verifier = fn; onFake = fake || null; onRetryNote = wait || null; onOwnedVerified = owned || null; },
    gidOf: sid => byStoreId(sid),
    isApp, platform, plugin: P, adActive: () => adBusy && Date.now() - adStartedAt < 120000, init, hideSplash, openUrl, appBuild, openStore, openReview, closeBrowser, rewardAd, price, buy, restore, payOn,
    onUrl: f => urlHandlers.push(f), setBack: f => (onBack = f), setPause: f => (onPause = f), setResume: f => (onResume = f),
    pushInit, pushToken, notifyPerm, notifyAsk, notifyClear, notifySchedule, notifyPending, notifyTest, exactAlarm, exactAlarmAsk, notifyDelivered, diag, openAppSettings,
    setPay: (grant, owned, priceChange, txDone) => { onGrant = grant; onRestoreOwned = owned; onPriceChange = priceChange; onTxDone = txDone; const q = pendingTx; pendingTx = []; q.forEach(handleTx); if (payOn()) ownedCheck(); },
  };
})();
