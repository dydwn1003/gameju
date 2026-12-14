// ===== 순위: 레벨 기준 (윤회 횟수가 우선) =====
// claude.ai에서 열면 공유 db로 다른 플레이어와 겨루고, 그 밖에서는 내 기록만 보여 준다.
const Board = (() => {
  let db = null, user = null, uid = null, ready = false, lastSent = '', lastAt = 0, place = 0, onPlace = null;
  const score = s => (s.reborn || 0) * 10000 + Game.level();
  async function init() {
    if (ready) { push(true); pushOffice(); return; }
    try {
      if (window.claude && window.claude.use) { db = await window.claude.use('db'); user = await window.claude.use('user'); }
      else if (typeof Cloud !== 'undefined' && Cloud.signedIn()) { db = Cloud.db; user = Cloud.user; } // 우리 서버(Supabase)
      else return;
      if (db && user) { uid = await user.id(); ready = !!uid; } if (ready) await isOwner(); // 운영자인지 먼저 확인 (운영자는 순위에 올리지 않음)
      if (ready) { await push(true); refresh(); setInterval(refresh, 3 * 60e3); myLikes(); loadChamp(); }
    } catch (e) { db = null; ready = false; }
  }
  // 내 기록 올리기 (바뀌었을 때만, 최대 1분에 한 번 · 승진 직후엔 바로)
  async function push(force) {
    if (!ready || !Game.S || !Game.S.kind || !Game.S.nickSet) return; // 닉네임을 정해야 순위에 오른다
    if (owner === null) { await isOwner(); if (owner === null) return; } // 운영자인지 모르면 올리지 않음
    if (owner) { if (!ownerOff) { ownerOff = true; try { await db.doc('rank/' + uid).delete(); } catch (e) {} } return; } // 운영자는 순위에서 빠짐 (올려 둔 기록도 지움)
    const s = Game.S, row = { score: score(s), lv: Game.level(), rank: s.rank, rb: s.reborn || 0, mg: s.mgBest || 0, kind: s.kind, nick: s.name, pet: s.petEq && s.pets && s.pets[s.petEq] ? s.petEq : '', ps: s.petEq && s.pets ? s.pets[s.petEq] || 0 : 0, pt: Math.floor((s.playSec || 0) / 60) * 60, dc: evDeco() }; { const w = Game.weekRec(), tw = Game.towerRec(); row.wk = String(w.id); row.wc = w.combo; row.ww = w.wraith; row.tf = tw.f; row.tt = tw.t; row.wt = Game.towerScore(); }   // 주간 순위 (이번 주 기록만) // dc: 꾸미기(목도리 s · 사슴뿔 a) · pt: 실제 접속 시간(분 단위)
    const sig = JSON.stringify(row);
    if (sig === lastSent || (!force && Date.now() - lastAt < 60e3)) return;
    lastSent = sig; lastAt = Date.now();
    try { await db.doc('rank/' + uid).set(Object.assign(row, { at: Date.now() })); } catch (e) { lastSent = ''; }
  }
  // 지난주 주간 순위 1~3위 (서버가 월요일 00:00 마감 때 week/champ 에 적음) → 이번 주 동안 이름 옆 칭호
  // champFor: 이 칭호 목록이 맞는 주 번호. 주가 바뀌면 바로 비우고, 서버 마감(월요일 00:00) 뒤 1분 안에 다시 읽어요 (앱을 켜 둔 채 주가 넘어가도)
  let champ = {}, champFor = 0, champAt = 0;
  async function loadChamp() {
    const w = Game.weekRec().id; champAt = Date.now();
    try { const d = await db.doc('week/champ').get(); const c = d.exists ? d.data() || {} : {};
      if (String(c.wk) !== String(w - 1)) { if (champFor !== w) champ = {}; return; }
      const m = {}; ['wc', 'ww', 'wt'].forEach(k => (c[k] || []).slice(0, 3).forEach((u, i) => { (m[u] = m[u] || []).push(k + (i + 1)); })); champ = m; champFor = w; } catch (e) {}
  }
  const champCheck = () => { if (ready && champFor !== Game.weekRec().id && Date.now() - champAt > 60e3) loadChamp(); };
  const champOf = id => { champCheck(); return champFor === Game.weekRec().id ? champ[id] || [] : []; };
  // 상위 50명 + 내 순위
  // by: 'lv' 레벨 순위(윤회 먼저) · 'pt' 플레이 시간 순위
  // 주간 순위: by 'wc' 백귀야행 최고 콤보 · 'ww' 직접 잡은 원귀 수 (이번 주 기록이 있는 사람만)
  async function weekTop(by) {
    if (!ready) return null;
    await push(true);
    const wk = String(Game.weekRec().id), mine = by === 'wt' ? Game.towerScore() : Game.weekRec()[by === 'wc' ? 'combo' : 'wraith'];
    const q = (async () => {
      const snap = await db.collection('rank').where('wk', '==', wk).orderBy(by, 'desc').limit(100).get();
      const rows = snap.docs.map(d => Object.assign({ id: d.id }, d.data())).filter(r => (+r[by] || 0) > 0).sort((a, b) => (+b[by] || 0) - (+a[by] || 0) || (+a.at || 0) - (+b.at || 0));   // 같은 기록이면 서버 마감(weekly_close)과 같은 순서
      let my = rows.findIndex(r => r.id === uid) + 1;
      if (!my && mine > 0 && !owner) { const above = await db.collection('rank').where('wk', '==', wk).where(by, '>', mine).limit(1000).get(); my = above.size + 1; }
      let names = {}; try { names = await user.profiles(rows.map(r => r.id)); } catch (e) {}
      return { rows: rows.map(r => Object.assign(r, { dc: typeof r.dc === 'string' ? r.dc.replace(/[^as]/g, '').slice(0, 2) : '', name: r.nick || (names[r.id] && names[r.id].name) || '이름 모를 차사', me: r.id === uid })), my: mine > 0 ? my : 0, total: rows.length };
    })();
    return Promise.race([q, new Promise((res, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
  }
  async function top(by) {
    const byPt = by === 'pt';
    if (!ready) return null;
    await push(true);
    const done = new Promise((res, rej) => setTimeout(() => rej(new Error('timeout')), 10000));
    const q = (async () => {
      const snap = await db.collection('rank').orderBy(byPt ? 'pt' : 'score', 'desc').limit(100).get(); // 100위까지
      const rows = snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
      let my = rows.findIndex(r => r.id === uid) + 1;
      if (!my && Game.S.nickSet && !owner) { const above = byPt ? await db.collection('rank').where('pt', '>', Math.floor((Game.S.playSec || 0) / 60) * 60).limit(1000).get() : await db.collection('rank').where('score', '>', score(Game.S)).limit(1000).get(); my = above.size + 1; } // 100위 밖이어도 내 순위 계산 (플레이 시간도)
      let names = {}; try { names = await user.profiles(rows.map(r => r.id)); } catch (e) {}
      let all = rows.length; try { const c = db.collection('rank'); if (c.count) all = Math.max(all, await c.count()); } catch (e) {}   // 순위에 오른 전체 인원 (100위 밖 포함)
      try { if (typeof Cloud !== 'undefined' && Cloud.rpcRows) { const n = +(await Cloud.rpcRows('player_count')); if (n > 0) all = Math.max(all, n); } } catch (e) {}   // '전체 N명'은 게스트까지 포함한 전체 플레이어 수 (서버 player_count)
      if (!byPt) setPlace(Game.S.nickSet && !owner ? my : 0, all);
      return { rows: rows.map(r => Object.assign(r, { dc: typeof r.dc === 'string' ? r.dc.replace(/[^as]/g, '').slice(0, 2) : '', name: r.nick || (names[r.id] && names[r.id].name) || '이름 모를 차사', me: r.id === uid })), my, total: all };
    })();
    return Promise.race([q, done]);
  }
  // ===== 집무실 놀러 가기 =====
  // offices/{내 id}: 내 집무실 모습 · visits/{내 id}: 내가 누른 좋아요와 남긴 방명록 (각자 자기 문서만 씀)
  let myVisits = null, lastOffice = '';
  const today = () => kstDay();
  const timeout = (p, ms = 10000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  async function pushOffice() {
    if (!ready || !Game.S || !Game.S.kind || !Game.S.nickSet) return;
    const s = Game.S, dc = Decor.ensure(), row = { nick: s.name, rank: s.rank, kind: s.kind, rb: s.reborn || 0, placed: dc.placed.map(p => ({ id: p.id, gx: p.gx, gy: p.gy })), score: Decor.score(), likes: (s.officeLikes || 0), dc: evDeco() };
    const sig = JSON.stringify(row); if (sig === lastOffice) return; lastOffice = sig;
    try { await db.doc('offices/' + uid).set(Object.assign(row, { at: Date.now() })); } catch (e) { lastOffice = ''; }
  }
  async function visitsDoc() { if (myVisits) return myVisits; try { const d = await timeout(db.doc('visits/' + uid).get()); myVisits = d.exists ? d.data() : {}; } catch (e) { myVisits = {}; } myVisits.likedIds = myVisits.likedIds || []; myVisits.blocked = myVisits.blocked || []; myVisits.reported = myVisits.reported || {}; myVisits.hid = myVisits.hid || {}; myVisits.likeDay = myVisits.likeDay || {}; myVisits.noteIds = myVisits.noteIds || []; myVisits.notes = myVisits.notes || {}; myVisits.friends = myVisits.friends || []; return myVisits; }
  const saveVisits = () => db.doc('visits/' + uid).set(Object.assign({}, myVisits, { nick: Game.S.name, at: Date.now() }));
  // 이웃 집무실 목록 (최근에 꾸민 순 · 좋아요 순)
  async function offices(sortLikes) {
    if (!ready) return null;
    await pushOffice();
    const snap = await timeout(db.collection('offices').orderBy(sortLikes ? 'likes' : 'at', 'desc').limit(40).get());
    const rows = snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
    let names = {}; try { names = await user.profiles(rows.map(r => r.id)); } catch (e) {}
    return rows.map(r => Object.assign(r, { dc: typeof r.dc === 'string' ? r.dc.replace(/[^as]/g, '').slice(0, 2) : '', name: r.nick || (names[r.id] && names[r.id].name) || '이름 모를 차사', me: r.id === uid }));
  }
  // 한 집무실 + 그 방의 방명록
  async function office(id) {
    if (!ready) return null;
    const d = await timeout(db.doc('offices/' + id).get()); if (!d.exists) return null;
    const o = Object.assign({ id }, d.data());
    let names = {}; try { names = await user.profiles([id]); } catch (e) {}
    o.name = o.nick || (names[id] && names[id].name) || '이름 모를 차사'; o.me = id === uid;
    try { const r = await timeout(db.doc('rank/' + id).get()); if (r.exists) { const rd = r.data() || {}; o.rb = Math.max(+o.rb || 0, +rd.rb || 0); } } catch (e) {}   // 집무실 정보가 윤회 전 것이어도 순위의 환으로 이펙트 표시
    o.notes = await guestbook(id);
    const v = await visitsDoc(); o.likedToday = v.likeDay[id] === today(); o.liked = v.likedIds.includes(id);
    return o;
  }
  // 방명록: 쓴 사람 각자의 visits 문서에 notes[집무실 id] 로 저장
  // 숨기는 규칙: 집무실 주인이 차단한 사람 · 내가 차단한 사람 · 내가 신고한 글 · 운영자가 숨긴 글/사람
  let modCache = null, modAt = 0;
  async function modDoc() { if (modCache && Date.now() - modAt < 60e3) return modCache; try { const d = await timeout(db.doc('mod/guestbook').get()); modCache = d.exists ? d.data() : {}; } catch (e) { modCache = modCache || {}; } modCache.notes = modCache.notes || {}; modCache.users = modCache.users || []; modAt = Date.now(); return modCache; }
  // 집무실 주인의 설정: blocked(차단한 사람) · hid(주인이 지운 방명록: 쓴 사람 → 그 글의 시각)
  async function ownerData(id) { if (id === uid) { const v = await visitsDoc(); return { blocked: v.blocked, hid: v.hid }; } try { const d = await timeout(db.doc('visits/' + id).get()); const x = d.exists ? d.data() : {}; return { blocked: x.blocked || [], hid: x.hid || {} }; } catch (e) { return { blocked: [], hid: {} }; } }
  async function guestbook(id) {
    try { const snap = await timeout(db.collection('visits').where('noteIds', 'array-contains', id).limit(40).get());
      const [od, mine, mod] = await Promise.all([ownerData(id), visitsDoc(), modDoc()]); const ob = od.blocked;
      const rows = snap.docs.map(d => ({ by: d.id, nick: d.data().nick, n: (d.data().notes || {})[id] })).filter(r => r.n)
        .filter(r => r.by === uid || (!ob.includes(r.by) && !mine.blocked.includes(r.by) && !mine.reported[r.by + '|' + id] && !mod.users.includes(r.by) && !mod.notes[r.by + '|' + id] && !(od.hid[r.by] && od.hid[r.by] >= r.n.at)))
        .sort((a, b) => b.n.at - a.n.at).slice(0, 30);
      let names = {}; try { names = await user.profiles(rows.map(r => r.by)); } catch (e) {}
      return rows.map(r => ({ by: r.by, m: r.n.m, t: r.n.t, at: r.n.at, ed: r.n.ed, name: r.nick || (names[r.by] && names[r.by].name) || '이름 모를 차사', me: r.by === uid }));
    } catch (e) { return []; }
  }
  async function like(id) { const v = await visitsDoc(); if (v.likeDay[id] === today()) return false; v.likeDay[id] = today(); if (!v.likedIds.includes(id)) v.likedIds.push(id); await saveVisits(); return true; }
  // 남기기 · 고치기 (한 집무실에 한 사람 한 줄). 주인이 나를 차단했거나 운영자가 막았으면 'blocked'
  async function note(id, t) {
    const [od, mod] = await Promise.all([ownerData(id), modDoc()]);
    if (od.blocked.includes(uid) || mod.users.includes(uid)) return 'blocked';
    const v = await visitsDoc(), old = v.notes[id];
    v.notes[id] = { t: String(t).slice(0, 40), at: old ? old.at : Date.now() }; if (old) v.notes[id].ed = Date.now();
    if (!v.noteIds.includes(id)) v.noteIds.push(id); await saveVisits(); return true;
  }
  // 주인이 내 집무실 방명록 지우기 (쓴 사람 문서는 못 고치므로, 그 글을 모두에게 안 보이게 숨김. 새로 쓰면 다시 보임)
  async function ownerDel(by, at) { const v = await visitsDoc(); v.hid[by] = at || Date.now(); await saveVisits(); return true; }
  async function delNote(id) { const v = await visitsDoc(); delete v.notes[id]; v.noteIds = v.noteIds.filter(x => x !== id); await saveVisits(); return true; }
  // 차단: 그 사람의 방명록이 안 보이고, 내 집무실에 글을 남길 수 없음
  async function block(by) { const v = await visitsDoc(); if (!v.blocked.includes(by)) v.blocked.push(by); await saveVisits(); return true; }
  async function unblockAll() { const v = await visitsDoc(); v.blocked = []; v.blockedNames = {}; await saveVisits(); }
  async function blockedCount() { const v = await visitsDoc(); return v.blocked.length; }
  // 신고: 운영자에게 접수(1:1 문의 함께 씀) + 내 화면에서는 바로 숨김
  async function report(row, officeId, reason) {
    const v = await visitsDoc(); v.reported[row.by + '|' + officeId] = Date.now(); await saveVisits();
    if (typeof Cloud !== 'undefined' && Cloud.signedIn()) { try { await Cloud.inquiry.send('신고', `[방명록 신고] ${reason}\n작성자: ${row.name}\n내용: ${row.t != null ? row.t : ''}`, Game.S.name, `report|${row.by}|${officeId}`); } catch (e) {} }
    return true;
  }
  // 운영자: 글 하나 숨기기 · 그 사람 방명록 전체 금지
  async function modHide(by, officeId, banUser) { const m = await modDoc(); if (banUser) { if (!m.users.includes(by)) m.users.push(by); } else m.notes[by + '|' + officeId] = Date.now(); await db.doc('mod/guestbook').set({ notes: m.notes, users: m.users, at: Date.now() }); modAt = Date.now(); }
  // 이웃 (내 visits 문서에 저장)
  async function friends() { const v = await visitsDoc(); return v.friends.slice(); }
  async function toggleFriend(id) { const v = await visitsDoc(); const i = v.friends.indexOf(id); if (i >= 0) v.friends.splice(i, 1); else v.friends.push(id); await saveVisits(); return i < 0; }
  async function officesByIds(ids) {
    if (!ready || !ids.length) return [];
    const docs = await Promise.all(ids.map(id => timeout(db.doc('offices/' + id).get()).catch(() => null)));
    const rows = docs.map((d, k) => d && d.exists ? Object.assign({ id: ids[k] }, d.data()) : null).filter(Boolean);
    let names = {}; try { names = await user.profiles(rows.map(r => r.id)); } catch (e) {}
    return rows.map(r => Object.assign(r, { dc: typeof r.dc === 'string' ? r.dc.replace(/[^as]/g, '').slice(0, 2) : '', name: r.nick || (names[r.id] && names[r.id].name) || '이름 모를 차사', me: r.id === uid }));
  }
  // 내 집무실이 받은 좋아요 수 (좋아요를 누른 사람 수)
  async function myLikes() { if (!ready) return 0; try { const snap = await timeout(db.collection('visits').where('likedIds', 'array-contains', uid).limit(1000).get()); const n = snap.size; if (Game.S) { Game.S.officeLikes = n; } await pushOffice(); return n; } catch (e) { return Game.S && Game.S.officeLikes || 0; } }
  let total = 0;
  // ===== 공지사항 · 전체 우편 (운영자만 쓰기) =====
  let owner = null, ownerOff = false;
  async function isOwner() { try { const r = user ? await user.isOwner() : false; owner = r === null ? null : !!r; } catch (e) { owner = null; } return owner; } // null = 확인 못 함 → 순위에 올리지 않고 다음에 다시 확인
  async function notices() { if (!ready) return null; const snap = await timeout(db.collection('notices').orderBy('at', 'desc').limit(20).get()); return snap.docs.map(d => Object.assign({ id: d.id }, d.data())); }
  async function postNotice(n) { const id = 'n' + Date.now(); await db.doc('notices/' + id).set(Object.assign({ at: Date.now() }, n)); return id; }
  async function delNotice(id) { await db.doc('notices/' + id).delete(); }
  // 우편은 게스트도 읽을 수 있음 (로그인 없이 공개 키로 읽기 · 받은 기록은 내 저장에)
  const mailDb = () => ready ? db : (typeof Cloud !== 'undefined' && Cloud.enabled() && Cloud.ready() ? Cloud.db : null);
  async function mails() { const d = mailDb(); if (!d) return null; const snap = await timeout(d.collection('mail').orderBy('at', 'desc').limit(60).get()); const now = Date.now(); return snap.docs.map(d => Object.assign({ id: d.id }, d.data())).filter(m => !m.until || m.until > now); }
  async function sendMail(m) { const id = 'm' + Date.now(); await db.doc('mail/' + id).set(Object.assign({ at: Date.now() }, m)); return id; }
  async function delMail(id) { await db.doc('mail/' + id).delete(); }
  // 닉네임 → 계정 id (특정 플레이어에게 우편 보낼 때). 못 찾은 닉네임은 missing 으로
  async function uidsByNick(nicks) { const ids = [], missing = []; for (const n of nicks) { try { const snap = await timeout(db.collection('rank').where('nick', '==', n).limit(5).get()); if (snap.docs.length) snap.docs.forEach(d => ids.push(d.id)); else missing.push(n); } catch (e) { missing.push(n); } } return { ids: [...new Set(ids)], missing }; }
  function setPlace(p, n) { if (n != null) total = n; if (p !== place || n != null) { place = p; onPlace && onPlace(p, total); } }
  // 닉네임 중복 확인
  async function nickTaken(n) { if (!ready) return false; try { const snap = await timeout(db.collection('rank').where('nick', '==', n).limit(3).get()); return snap.docs.some(d => d.id !== uid); } catch (e) { return false; } }
  async function refresh() { try { await top(); } catch (e) {} }
  // 순위 구간: 1 = 1위, 2 = 2~5위, 3 = 6~10위, 0 = 그 밖
  const tierOf = p => (p === 1 ? 1 : p >= 2 && p <= 5 ? 2 : p >= 6 && p <= 10 ? 3 : 0);
  return { init, push, top, nickTaken, isOwner: () => owner, checkOwner: isOwner, notices, postNotice, delNotice, mails, sendMail, delMail, uidsByNick, total: () => total, pushOffice, offices, office, like, note, delNote, ownerDel, block, unblockAll, blockedCount, report, modHide, myLikes, guestbook, friends, toggleFriend, officesByIds, myId: () => uid, tierOf, online: () => ready, canMail: () => !!mailDb(), place: () => place, listen: f => (onPlace = f), _set: setPlace, weekTop, champOf };
})();
