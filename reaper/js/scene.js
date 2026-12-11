// ===== 수확 화면: 탑다운 2D 타일 맵 =====
const REGIONS = [
  { id: 'village', name: '이승 마을', sky: ['#07061a', '#110f33', '#1e1a4d', '#2e2563', '#463575'], halo: '#8a7ac0',
    mt: ['#191637', '#221d47'], rim: '#4a3f7e', ground: ['#1a2027', '#202a2c', '#263330'], tuft: '#3b4d40', path: ['#3a3631', '#4a443a'], fog: '#8f88c8' },
  { id: 'market', name: '저승 장터', sky: ['#0a0614', '#1a0f2a', '#2e1a40', '#4a2a52', '#6a3a5a'], halo: '#e0a0c0',
    mt: ['#1a1026', '#26163a'], rim: '#6a4070', ground: ['#1e1a22', '#262028', '#2e262e'], tuft: '#4a3a40', path: ['#4a3e38', '#5a4c42'], fog: '#e0b0d0' },
  { id: 'pass', name: '서낭당 고갯길', sky: ['#04100f', '#0a1f22', '#123236', '#1d4a49', '#2f625a'], halo: '#7ab0a0',
    mt: ['#0b1d1d', '#123029'], rim: '#3f7564', ground: ['#14211b', '#1a2b21', '#213527'], tuft: '#3d5b3a', path: ['#3b3a2c', '#4b4936'], fog: '#9fd0c0' },
  { id: 'bamboo', name: '대숲 오솔길', sky: ['#030c08', '#08180f', '#0f2a1a', '#1a4028', '#2a5a38'], halo: '#a0d0a0',
    mt: ['#071610', '#0c2216'], rim: '#3a6a44', ground: ['#121c14', '#17241a', '#1d2c20'], tuft: '#3a5a3a', path: ['#3a3a2a', '#4a4834'], fog: '#b0e0b0' },
  { id: 'river', name: '삼도천', sky: ['#05050f', '#0e0d24', '#1c1940', '#33295c', '#55407a'], halo: '#b098d8',
    mt: ['#120f27', '#1b1638'], rim: '#55467e', ground: ['#16141f', '#1c1a28', '#232031'], tuft: '#3a3550', path: ['#3a3446', '#4a4258'], fog: '#c0b0e8', river: ['#1a2a5a', '#24407a', '#5a7ac0'] },
  { id: 'field', name: '망각의 들판', sky: ['#080a14', '#121a2a', '#1e2a40', '#2e3e58', '#4a5a72'], halo: '#d0e0f0',
    mt: ['#121a26', '#1a2434'], rim: '#5a6a84', ground: ['#1a1e26', '#20262e', '#283038'], tuft: '#4a5a6a', path: ['#3e4048', '#4e5058'], fog: '#e0e8f8' },
  { id: 'gate', name: '저승문', sky: ['#0a0206', '#1e050e', '#360a17', '#561322', '#7a2230'], halo: '#e07060',
    mt: ['#1c050c', '#2a0a12'], rim: '#7a2a2a', ground: ['#1a1114', '#22151a', '#2a1a1f'], tuft: '#4a2a2a', path: ['#3e2e2e', '#4e3a38'], fog: '#e09090' },
  { id: 'hell', name: '화탕지옥', sky: ['#0c0202', '#240604', '#420c06', '#6a1a08', '#9a3010'], halo: '#ffa040',
    mt: ['#1e0604', '#2e0a06'], rim: '#a04018', ground: ['#1e1210', '#281814', '#321e18'], tuft: '#5a2a1a', path: ['#4a2e24', '#5a3a2c'], fog: '#ffb080' },
  { id: 'palace', name: '명부전', sky: ['#06030c', '#140a24', '#26143a', '#3e2248', '#5e3a4a'], halo: '#e8c070',
    mt: ['#140a1e', '#1e1029'], rim: '#6a4a5a', ground: ['#1c1622', '#241c2a', '#2c2232'], tuft: '#4a3a4a', path: ['#4a3c42', '#5c4a4e'], fog: '#e8c8a0' },
];

// ===== 지역 대개편 (BAL.mapsOn): 세계(환) × 계급 지역 — 지형 · 건물 · NPC 자리 · 원귀 · 백귀야행을 지역마다 새로 =====
// 세계: 0환 (지금 만든 것) · 앞으로 1환 삼도천 · 2환 황천 숲 · 3환 염라전 · 4환 무간지옥 · 5환~ 윤회의 바다 (아직 없는 세계는 0환 세계를 씀)
// 지역 번호 = REGIONS 번호(계급). null 이면 원래 지역 그대로 — 첫 지역(이승 마을)은 그대로 둠
// 타일: 0 풀 · 1 흙길 · 2 물(화탕은 용암) · 3 다리 · 4 밭흙 · 5 바위 · 성벽(못 걸음) · 6 돌바닥
// pos: 건물 발밑 타일 좌표 [x, y] · garden 꽃밭 왼쪽 위 칸 · mt/hell 뒷산 · 팔열지옥 입구 발밑 줄 · fish 낚시할 때 차사 자리 [x, y, 보는 쪽, 찌까지 아래로]
const MAP_W0 = [
  null,
  { key: 'market', name: '도깨비 저잣거리', trees: 34, tree: 'round', tent: '#b04a3a', pave: ['#3a3038', '#2a2228', '#54464e'],
    style: { tavern: 'hall', roof: ['#1a1418', '#2e2228', '#3c2e34'], wall: '#d8c8b0', beam: '#5a3020' },
    gen(G) { G.rect(0, 7, 25, 8, 6); G.rect(0, 15, 25, 16, 6); G.rect(12, 9, 13, 14, 6); G.rect(3, 9, 4, 14, 1); G.rect(12, 17, 13, 22, 1); G.rect(0, 23, 25, 24, 2); G.rect(12, 23, 13, 24, 3); G.rect(4, 23, 5, 24, 3); G.rect(12, 25, 13, 29, 1); },
    pos: { office: [12.5, 6.9], tavern: [5.5, 6.9], stall: [19.5, 6.9], mudang: [23.2, 6.9], board: [8, 11.3], shrine: [17.5, 11.6], stele: [22.5, 11.6], garden: [3, 17], gate: [12.5, 28.6], mt: 17, hell: 17, fisher: [19.4, 22.3, 1], fish: [21, 22.3, 1, 20], spawn: [13, 16] },
    lamps: [[1.5, 9.4], [10.4, 9.4], [15.6, 9.4], [24.4, 9.4], [6.4, 17.4], [15, 17.4], [20.6, 17.4]],
    wr: { v: 0, A: '#2a1630', i: '#f4e8ff', e: '#ff2e4a', F: '#ff6a1a', f: '#ffb03a', y: '#fff0a0' },
    pr: { tint: 'rgba(150,40,40,0.13)', R: '#8a2a2a', B: '#e0b040', T: '#f0e0c8', lamp: '#ff8a4a', fx: ['#ffb040', '#ff6a3a'] } },
  { key: 'pass', name: '구름재 고갯길', trees: 46, tree: 'pine', rock: ['#3a4a44', '#24302c', '#5a6a60'],
    style: { tavern: 'thatch' },
    gen(G) { G.rect(0, 11, 2, 12, 5); G.rect(6, 11, 17, 12, 5); G.rect(7, 20, 25, 21, 5); G.disc(4, 5, 3, 2.3, 2);
      G.rect(12, 25, 13, 29, 1); G.rect(4, 25, 13, 26, 1); G.rect(4, 16, 5, 26, 1); G.rect(0, 16, 20, 17, 1); G.rect(19, 7, 20, 17, 1); G.rect(8, 7, 25, 8, 1); G.rect(8, 3, 9, 8, 1); G.rect(3, 11, 5, 12, 1); },
    pos: { office: [14, 6.9], tavern: [10, 15.9], stall: [9, 24.9], mudang: [23, 25.6], board: [15.5, 15.7], shrine: [23, 14.6], stele: [22.5, 6.9], garden: [15, 22], gate: [12.5, 28.6], mt: 9, hell: 18, fisher: [6.8, 7.2, -1], fish: [7.4, 4.6, -1, 4], spawn: [19.5, 13] },
    lamps: [[7, 18.4], [17.6, 18.4], [11, 9.4], [24, 9.4], [3, 27.4]],
    wr: { v: 0, A: '#0e2a26', i: '#e0fff4', e: '#ff2e4a', F: '#1ab07a', f: '#5ae0a8', y: '#d0ffe8' },
    pr: { tint: 'rgba(30,120,100,0.13)', R: '#2a5a4a', B: '#c8e0a0', T: '#e8f0d8', lamp: '#7affc8', fx: ['#b0ffe0', '#7ad8a8'] } },
  { key: 'bamboo', name: '대숲 연못골', trees: 60, tree: 'bamboo', ripple: 1, water: ['#12302a', '#1c4a3e', '#5aa890'],
    style: { tavern: 'thatch' },
    gen(G) { G.ring(12.5, 15, 7.5, 6, 0.24, 1); G.disc(12.5, 15, 4.6, 3.4, 2); G.rect(8, 14, 17, 15, 3); G.rect(12, 7, 13, 9, 1); G.rect(12, 21, 13, 29, 1); G.rect(0, 14, 5, 15, 1); G.rect(20, 14, 25, 15, 1); },
    pos: { office: [12.5, 6.8], tavern: [4.5, 9.4], stall: [20.5, 9.6], mudang: [21.6, 28.6], board: [4, 21.8], shrine: [8.4, 27.4], stele: [16.6, 27.2], garden: [17, 21], gate: [12.5, 28.6], mt: 16, hell: 16, fisher: [9.2, 15.5, 1], fish: [10.5, 15.2, 1, 14], spawn: [12.5, 20] },
    lamps: [[10.6, 9.2], [14.4, 9.2], [2, 16.6], [23, 16.6]],
    wr: { v: 2, A: '#0a100c', i: '#e8f4e8', e: '#ff3a4a', W: '#d4ecd8', m: '#b02030' },
    pr: { tint: 'rgba(40,110,60,0.13)', R: '#2a4a30', B: '#e0d080', T: '#f4f0d8', lamp: '#c8ff7a', fx: ['#c8ff9a', '#7ad87a'] } },
  { key: 'river', name: '망자의 나루', trees: 34, tree: 'willow', ripple: 1, water: ['#0c2236', '#163e5c', '#5a9ac8'],
    style: { tavern: 'hall', roof: ['#141826', '#222a3a', '#2e384a'], wall: '#c8ccd8', beam: '#3a3040' },
    gen(G) { G.rect(5, 0, 8, 29, 2); G.rect(5, 15, 8, 16, 3); G.rect(7, 8, 8, 9, 3); G.rect(7, 22, 8, 23, 3); G.rect(14, 3, 15, 29, 1); G.rect(0, 15, 4, 16, 1); G.rect(9, 15, 25, 16, 1); G.rect(9, 8, 25, 9, 1); G.rect(9, 22, 14, 23, 1); },
    pos: { office: [19.5, 7.9], tavern: [11.5, 7.9], stall: [20, 14.9], mudang: [23.4, 14.7], board: [11.3, 14.8], shrine: [11.5, 21.9], stele: [17.5, 21.6], garden: [17, 23], gate: [15, 28.6], mt: 17, hell: 17, fisher: [9.6, 9.7, -1], fish: [7.3, 9.3, -1, 2], spawn: [15, 13] },
    lamps: [[9.4, 7.4], [9.4, 14.4], [9.4, 21.4], [16.6, 11], [16.6, 26]],
    wr: { v: 1, A: '#0a1a2a', i: '#bfe0f0', e: '#ff3a4a', d: '#5ac8ff' },
    pr: { tint: 'rgba(40,70,150,0.14)', R: '#2a3a6a', B: '#9ab8e8', T: '#e8eef8', lamp: '#7ac8ff', fx: ['#c8f0ff', '#7ab8ff'] } },
  { key: 'field', name: '망각의 억새밭', trees: 30, tree: 'dead', ripple: 1, pave: ['#4a5060', '#363a48', '#6a7080'], water: ['#1a2a40', '#2a4060', '#8ab0d8'],
    style: { tavern: 'thatch' },
    gen(G) { G.path([[12.5, 29.5], [12.5, 24], [5.5, 21], [5.5, 15], [12.5, 11], [12.5, 7.4]], 1.05, 1); G.rect(0, 17, 25, 18, 1); G.disc(19.5, 24.3, 3.8, 3, 6); G.disc(19.5, 24.3, 2.7, 2, 2); },
    pos: { office: [12.5, 6.8], tavern: [21.3, 9.6], stall: [4.6, 12.6], mudang: [9.6, 26.2], board: [15.6, 9.8], shrine: [3.6, 25.8], stele: [15.8, 20.2], garden: [16, 11], gate: [12.5, 28.6], mt: 19, hell: 19, fisher: [15.2, 23.4, 1], fish: [16.6, 24.3, 1, 0], spawn: [12.5, 16] },
    lamps: [[10.6, 9.6], [8, 16.6], [17, 16.6], [10.6, 26.6]],
    wr: { v: 2, A: '#14141c', i: '#f4f6fa', e: '#ff2e4a', W: '#f0f2f8', m: '#c02a3a' },
    pr: { tint: 'rgba(120,140,190,0.13)', R: '#4a5470', B: '#e8e8f8', T: '#f8f8ff', lamp: '#e8f0ff', fx: ['#ffffff', '#c8d8f0'] } },
  { key: 'gate', name: '귀문관 성벽길', trees: 26, tree: 'round', pave: ['#3a2a2c', '#261a1c', '#5a4044'], rock: ['#4a3a3c', '#2a2024', '#6a5658'], water: ['#1a1020', '#2a1830', '#6a4a7a'],
    style: { tavern: 'stone', gate: 'stone' },
    gen(G) { G.rect(0, 5, 25, 7, 5); G.rect(11, 5, 14, 8, 6); G.rect(8, 2, 17, 4, 6); G.rect(0, 9, 25, 10, 2); G.rect(11, 9, 14, 10, 3); G.rect(11, 11, 14, 11, 6); G.rect(5, 12, 20, 21, 6); G.rect(0, 16, 4, 17, 1); G.rect(21, 16, 25, 17, 1); G.rect(12, 22, 13, 29, 1); },
    pos: { office: [12.5, 4.6], tavern: [3.4, 15.4], stall: [22.6, 15.2], mudang: [22.4, 21.6], board: [7.4, 13.4], shrine: [17.8, 13.6], stele: [9, 20.6], garden: [2, 22], gate: [12.5, 28.6], mt: 18, hell: 18, fisher: [21.6, 12.3, 1], fish: [23, 11.8, 1, -22], spawn: [12.5, 15] },
    lamps: [[10.4, 12.6], [15.6, 12.6]],
    wr: { v: 4, A: '#1a0a10', i: '#f0d8d8', e: '#ff2e4a', H: '#1a1420', h: '#3a3044', G: '#2a2234' },
    pr: { tint: 'rgba(160,20,30,0.15)', R: '#5a1a22', B: '#c8a040', T: '#f0e4e0', lamp: '#ff5a4a', fx: ['#ff8a6a', '#e0505a'] } },
  { key: 'hell', name: '화탕 가마골', trees: 22, tree: 'dead', rock: ['#3a2420', '#24140f', '#5a3a30'],
    style: { tavern: 'stone', gate: 'bone' },
    gen(G) { G.disc(4.5, 6, 4, 3.3, 2); G.path([[26, 10], [19, 12], [16.5, 17], [19, 22], [26, 24.5]], 1.15, 2); G.rect(0, 16, 25, 17, 1, 2, 3); G.rect(12, 7, 13, 29, 1); G.rect(9, 7, 17, 8, 1);
      G.rect(0, 12, 1, 13, 5); G.rect(9, 10, 10, 11, 5); G.rect(23, 18, 24, 19, 5); G.rect(15, 26, 16, 26, 5); G.rect(22, 27, 22, 28, 5); },
    pos: { office: [12.5, 6.6], tavern: [20.5, 6.6], stall: [5, 14.8], mudang: [21.6, 15.2], board: [9.6, 15.4], shrine: [8.6, 28.2], stele: [18, 27.4], garden: [2, 20], gate: [12.5, 28.6], mt: 18, hell: 18, fisher: [9.9, 8.4, -1], fish: [8.6, 6.4, -1, 4], spawn: [12.5, 12] },
    lamps: [[11, 10.4], [14, 10.4], [7.2, 18.6], [21, 18.6]],
    wr: { v: 3, A: '#5a0e08', i: '#ff9a4a', e: '#ffe040', Y: '#e8d8b0', o: '#ff5a1a' },
    pr: { tint: 'rgba(200,60,10,0.15)', R: '#6a1a0a', B: '#ffb03a', T: '#f8d8b0', lamp: '#ffb03a', fx: ['#ffd040', '#ff7a20'] } },
  { key: 'palace', name: '명부 대궐', trees: 24, tree: 'round', pave: ['#3e3440', '#2a2230', '#5e5262'], water: ['#1a1830', '#28284a', '#8a8ad0'], ripple: 1,
    style: { tavern: 'hall', office: 'palace', roof: ['#100c16', '#1e1828', '#2a2236'], wall: '#e0d4c0', beam: '#8a1a1a', tent: '#c8a040' },
    gen(G) { G.rect(6, 3, 19, 8, 6); G.rect(11, 9, 14, 29, 6); G.rect(0, 16, 1, 17, 1); G.rect(24, 16, 25, 17, 1); G.rect(2, 16, 23, 17, 6); G.rect(2, 9, 9, 15, 6); G.rect(16, 9, 23, 15, 6); G.rect(3, 10, 8, 14, 2); G.rect(17, 10, 22, 14, 2); },
    pos: { office: [12.5, 7.6], tavern: [4.5, 22.6], stall: [21, 27.4], mudang: [16.2, 15.6], board: [9.4, 15.6], shrine: [8.4, 27.6], stele: [9.3, 21.2], garden: [16, 19], gate: [12.5, 28.6], mt: 18, hell: 18, fisher: [4, 16.1, 1], fish: [5.5, 15.8, 1, -24], spawn: [12.5, 19] },
    lamps: [],
    wr: { v: 4, A: '#120a1c', i: '#e8e0f4', e: '#ffd34a', H: '#2a1a3a', h: '#5a3a7a', G: '#c8a040' },
    pr: { tint: 'rgba(120,60,170,0.14)', R: '#3a2050', B: '#e8c060', T: '#f8f0e0', lamp: '#ffd34a', fx: ['#ffe08a', '#c8a0ff'] } },
];
// 지역마다 더하는 것: gc 땅 색(어둠 · 바탕 · 밝음 · 풀포기) · grade 화면 색 · vig 가장자리 어둠 · amb 날씨/떠다니는 것 ·
// lm 큰 랜드마크 [종류, x, y] · npcs 지역 사람 [그림, x, y, 보는 쪽, 이름, 한마디] · wv 원귀 종류 · pos/del 자리 고침
const MAP_X = {
  market: { gc: ['#3a2420', '#462c26', '#52352c', '#7a5038'], grade: 'rgba(70,14,10,0.10)', vig: '#1a0608', amb: 'wisp', wv: 0,
    lm: [['paru', 13, 13.1], ['bigpot', 19.4, 14.6]], pos: { shrine: [16.4, 10.8] },
    npcs: [['yeot', 9.8, 14.1, 1, '엿장수', '「엿 사려~ 저승 엿은 한 번 물면 이승 일이 싹 잊힌다네!」'],
      ['dkid', 22.4, 18.2, -1, '꼬마 도깨비', '「방망이 한 번 두드리면 금 나와라 뚝딱! …아직 연습 중이야.」'],
      ['tteok', 6.6, 26.6, 1, '떡장수 할멈', '「저 큰 가마솥 국은 도깨비들 몫이여. 떡이나 하나 보고 가.」']] },
  pass: { gc: ['#1e3a30', '#254438', '#2e5040', '#5a8a5a'], grade: 'rgba(0,40,50,0.12)', vig: '#04141a', amb: 'cloud', wv: 1,
    lm: [['seonang', 19.6, 10.8]],
    npcs: [['dosa', 6.6, 10.3, 1, '구름재 도사', '「구름 위에 앉으면 이승도 저승도 한눈에 보이지. 허허.」'],
      ['crane', 2.6, 9.8, 1, '두루미', '「끼룩- (두루미가 한쪽 다리로 서서 차사를 가만히 바라본다)」'],
      ['herb', 11.2, 23.0, 1, '약초꾼', '「이 고개 약초는 망자 한숨을 먹고 자라서 맛이 쓰다오.」']] },
  bamboo: { gc: ['#16321e', '#1c3c24', '#24482c', '#4a7a3a'], grade: 'rgba(0,40,14,0.13)', vig: '#020c04', amb: 'leaf', wv: 2,
    lm: [['lotus', 12.5, 13.7], ['lotus2', 12.5, 18.4]],
    npcs: [['seonnyeo', 19.8, 15.8, -1, '선녀', '「날개옷을 연못에 빠뜨렸어요… 큰 연꽃이 피면 찾을 수 있을까요?」'],
      ['piri', 6.6, 12.2, 1, '피리 부는 소년', '「대숲 바람에 맞춰 불면 길 잃은 혼이 돌아온대요.」']] },
  river: { gc: ['#1e2436', '#242c40', '#2c344a', '#4a5670'], grade: 'rgba(0,14,60,0.16)', vig: '#02040e', amb: 'mist', wv: 3,
    lm: [['ship', 7, 14.8]],
    npcs: [['mangja', 10.4, 17.9, 1, '망자', '「뱃삯은 엽전 한 닢이랍니다… 차례를 기다리고 있지요.」'], ['mangja', 11.4, 18.0, 1, '망자', '「뱃삯은 엽전 한 닢이랍니다… 차례를 기다리고 있지요.」'], ['mangja', 12.4, 17.9, 1, '망자', '「뱃삯은 엽전 한 닢이랍니다… 차례를 기다리고 있지요.」'],
      ['deung', 13.4, 11.4, -1, '등불 아이', '「등불을 강에 띄우면 그리운 사람한테 닿는대요.」']] },
  field: { gc: ['#2a3038', '#323842', '#3a414c', '#7a8494'], grade: 'rgba(20,30,50,0.14)', vig: '#06080e', amb: 'rain', wv: 4,
    lm: [['bighead', 20.4, 25.2]],
    npcs: [['scarecrow', 7.4, 20.6, 1, '허수아비', '「…까마귀도 안 오는 들판에서 누굴 지키고 서 있는지 잊었어.」'],
      ['nageune', 9.8, 19.0, -1, '나그네', '「비가 그치질 않는군. 이 억새밭에선 이름부터 잊힌다오.」'],
      ['mangja2', 3.0, 9.4, 1, '이름 잃은 망자', '「제 이름이… 뭐였더라. 차사님은 아시나요?」']] },
  gate: { gc: ['#341418', '#3e1a1e', '#4a2226', '#6a3434'], grade: 'rgba(90,0,10,0.15)', vig: '#120204', amb: 'ash', wv: 5,
    lm: [['guimun', 13, 8.5], ['general', 8.6, 8.9], ['general', 17.4, 8.9]], pos: { office: [12.5, 3.9] }, noTower: 1,
    npcs: [['janggun', 10.8, 11.8, 1, '문지기 장수', '「귀문관은 아무나 지나지 못한다! …아, 차사 나리셨군.」'],
      ['sumun', 15.0, 11.8, -1, '수문 귀졸', '「밤이면 문 너머에서 우는 소리가 나요. 무서워서 창을 꼭 쥐고 있어요.」']] },
  hell: { gc: ['#1c1212', '#241816', '#2c1e1a', '#4a2a20'], grade: 'rgba(70,14,0,0.10)', vig: '#100200', amb: 'ember', wv: 6,
    lm: [['hugepot', 15.9, 22.0]],
    npcs: [['okjang', 11.0, 21.4, 1, '옥졸 대장', '「가마솥 불이 꺼지면 큰일 나오! 장작 더 넣어라!」'],
      ['bulgob', 18.9, 23.4, -1, '풀무 도깨비', '「풀무질 하루에 천 번! 내 팔뚝 좀 보라고.」'],
      ['joein', 14.4, 11.6, 1, '죄인', '「억울하오! …아니, 사실 지은 죄가 조금은 있소.」']] },
  palace: { gc: ['#2a2234', '#32283e', '#3c3048', '#5a4a66'], grade: 'rgba(40,0,60,0.13)', vig: '#08020e', amb: 'motes', wv: 7,
    lm: [['mirror', 5.2, 21.8], ['haetae', 10.3, 9.1], ['haetae', 14.7, 9.1, -1]], pos: { tavern: [4.4, 26.6] },
    npcs: [['sagwan', 14.6, 21.8, -1, '사관', '「차사님의 공적은 이 명부에 한 줄도 빠짐없이 적히고 있습니다.」'],
      ['gungnyeo', 10.4, 24.6, 1, '궁녀', '「업경대에 비친 모습은 거짓말을 못 한답니다. 조심하셔요.」']] },
};
MAP_W0.forEach(L => { if (!L || !MAP_X[L.key]) return; const X = MAP_X[L.key]; Object.assign(L, X, { pos: Object.assign({}, L.pos, X.pos || {}) }); });
// ===== 1환 세계 '삼도천' (BAL.mapsOn): 계급이 오를수록 강을 건너 저승 깊이 — 강어귀 → 징검다리 → 선착장 → 수상마을 → 폭포골 → 얼음 여울 → 핏빛 늪 → 거울 호수 → 피안교 =====
// 모든 지역을 새로 (첫 지역 포함). 소품(살펴보기) 종류 · 개수는 같은 계급의 원래 지역과 같게 — 보상 구조는 그대로
// w1: 1 → buildW1 · groundDecoW1 이 지역마다 소품 · 땅 무늬를 더함 / prKind 'boat' → 백귀야행 '등불 배 행렬'
const W1_PR = (tint, R, B, T, lamp, fx) => ({ tint, R, B, T, lamp, fx });
const MAP_W1 = [
  { key: 'w1delta', id: 'w1delta', name: '갈대 강어귀', trees: 30, tree: 'willow', w1: 1, prKind: 'boat',
    gc: ['#22382c', '#284032', '#2f4a38', '#5a8a4a'], path: ['#4a4434', '#5a523e'], water: ['#0e3634', '#185650', '#3a8a7a'], ripple: 1,
    grade: 'rgba(0,40,30,0.10)', vig: '#020e0a', amb: 'firefly', fill: [34, ['grass', 'grass', 'rock', 'flower', 'reed']], wv: 8, wr: {},
    style: { tavern: 'reed', gate: 'sotdae', roof: ['#141c18', '#24302a', '#2e3c34'] },
    gen(G) { G.path([[-1, 16.4], [5, 18.2], [12, 19.4], [19, 18.4], [27, 16.6]], 1.75, 2); G.rect(12, 7, 13, 29, 1, 2, 3); G.rect(1, 10, 24, 11, 1);
      G.rect(5, 12, 6, 16, 1); G.rect(5, 16, 6, 18, 3); G.disc(19.6, 18.6, 1.7, 0.75, 0); G.rect(1, 25, 11, 25, 1); },
    pos: { office: [12.5, 6.8], tavern: [5.5, 9.4], stall: [19.5, 9.4], mudang: [22.6, 14.4], board: [9.2, 14.4], shrine: [16.6, 14.6], stele: [8.6, 27.6], garden: [15, 22], gate: [12.5, 28.6], mt: 9.6, hell: 24, fisher: [9.2, 21.6, -1], fish: [8.8, 21.4, -1, -52], spawn: [12.5, 13] },
    lamps: [[10.6, 12.6], [14.4, 12.6], [10.6, 22.6], [14.4, 22.6]],
    lm: [['netrack', 3.4, 14.8]],
    props: [['jangseung', 10.6, 26.8], ['jangseung', 14.4, 26.8], ['jangseung', 24.6, 13.8]],
    npcs: [['eobu', 4.4, 15.4, 1, '어부 할아범', '「강어귀 물고기는 이승 냄새를 맡고 모여든다네. 그물 손질이나 거들게.」'],
      ['ppallae', 9.6, 17.0, -1, '빨래하는 아낙', '「저승 물은 차가워도 때는 잘 빠져요. 망자 옷이라 그런가 봐요.」'],
      ['mulkid', 23.4, 23.6, -1, '물동이 아이', '「반딧불이 따라가면 길을 잃는대요! …그래도 예쁜걸요.」']],
    pr: W1_PR('rgba(20,90,70,0.13)', '#1e4a40', '#bfe8c8', '#e8f4e0', '#b0ff9a', ['#d8ffb0', '#8ae0a0']) },
  { key: 'w1stones', id: 'w1stones', name: '노을 징검다리', trees: 34, tree: 'pers', w1: 1, prKind: 'boat',
    gc: ['#4a2c2a', '#563430', '#623c34', '#9a6040'], path: ['#5a4038', '#6a4c40'], water: ['#3a1e34', '#7a3a48', '#b0604a'], ripple: 1, pave: ['#7a6a66', '#4a3e3c', '#a8968e'],
    grade: 'rgba(120,40,0,0.11)', vig: '#1a0606', amb: 'dragonfly', wv: 9, wr: {},
    style: { tavern: 'thatch', gate: 'sotdae', roof: ['#1a1010', '#301c1a', '#3e2622'] },
    gen(G) { G.path([[9.5, -1], [8.4, 7], [10, 14], [8.6, 21], [9.6, 31]], 2.15, 2); G.rect(5, 14, 12, 14, 6, 0, 6); G.rect(5, 24, 12, 24, 3, 0, 3);
      G.rect(12, 14, 25, 15, 1); G.rect(16, 7, 17, 29, 1); G.rect(0, 24, 5, 24, 1); G.rect(12, 24, 16, 24, 1); G.rect(1, 8, 5, 8, 1); G.rect(3, 8, 4, 14, 1); G.rect(0, 14, 5, 14, 1); },
    pos: { office: [16.5, 6.8], tavern: [22, 13.4], stall: [12.8, 22.2], mudang: [23.4, 27.4], board: [20.6, 26.2], shrine: [12.8, 27.6], stele: [3.0, 21.6], garden: [18, 17], gate: [16.5, 28.6], mt: 8.4, hell: 18.6, fisher: [12.2, 18.4, -1], fish: [11.9, 18.2, -1, 0], spawn: [16.5, 12] },
    lamps: [[13.2, 13.2], [19.8, 13.2], [15, 21], [18.6, 25.6]],
    lm: [['jangpair', 12.8, 13.4], ['sunset', 0, 0]],
    props: [['jars', 19.8, 10.4], ['jars', 4.0, 4.6], ['jars', 4.4, 26.6]],
    npcs: [['jipsin', 14.8, 22.6, 1, '짚신 장수', '「징검다리 건너려면 짚신부터 갈아 신게. 저승 돌은 미끄럽다네.」'],
      ['hwagong', 3.6, 11.6, 1, '떠돌이 화공', '「이 노을은 하루에 딱 한 번, 저승에서만 볼 수 있는 빛이오. 붓이 멈추질 않는구려.」'],
      ['yeonkid', 23.8, 24.6, -1, '연 날리는 아이', '「연줄을 끊으면 소원이 강 건너로 날아간대요! 아직 안 끊었어요.」']],
    pr: W1_PR('rgba(160,60,20,0.13)', '#7a2a1a', '#ffc070', '#f8e0c8', '#ff9a4a', ['#ffc080', '#ff7a5a']) },
  { key: 'w1pier', id: 'w1pier', name: '안개 선착장', trees: 22, tree: 'round', w1: 1, prKind: 'boat',
    gc: ['#26303a', '#2c3844', '#34424e', '#5a6a7a'], path: ['#3a4048', '#4a5058'], water: ['#122636', '#1e3e58', '#4a6a88'], ripple: 1,
    grade: 'rgba(30,50,70,0.15)', vig: '#04080c', amb: 'fog', wv: 10, wr: {},
    style: { tavern: 'hall', gate: 'sotdae', roof: ['#10161c', '#1e2832', '#2a3440'], wall: '#c8ccd0', beam: '#3a3430' },
    gen(G) { G.rect(0, 0, 7, 22, 2); G.path([[7.6, -1], [7.3, 8], [7.8, 15], [7.2, 22.5]], 0.6, 2); G.disc(2.5, 22.5, 4.4, 1.6, 2);
      G.rect(8, 2, 9, 26, 3); G.rect(2, 6, 7, 6, 3); G.rect(1, 14, 7, 14, 3); G.rect(3, 20, 7, 20, 3);
      G.rect(9, 9, 24, 9, 1); G.rect(9, 17, 24, 17, 1); G.rect(9, 25, 24, 25, 1); G.rect(15, 7, 16, 29, 1); },
    pos: { office: [15.5, 6.8], tavern: [11.8, 16.4], stall: [19.8, 27.4], mudang: [23.4, 27.4], board: [11.6, 8.6], shrine: [21.2, 8.6], stele: [12.2, 24.4], garden: [17, 19], gate: [15.5, 28.6], mt: 13.6, hell: 28.2, fisher: [8.4, 18.6, -1], fish: [8.6, 18.4, -1, 0], spawn: [15.5, 13] },
    lamps: [[8.2, 4.4], [8.2, 11.4], [8.2, 22.4], [14.4, 21], [14.4, 25.8]],
    lm: [['junk', 3.6, 13.2], ['bell', 21.4, 16.6]],
    props: [['cairn', 5.4, 27.0], ['cairn', 24.6, 24.4], ['tree', 24.0, 5.4]],
    npcs: [['seonju', 9.6, 12.8, -1, '선주', '「황포돛배는 안개가 걷혀야 떠나오. 저 종이 세 번 울리면 출항이지.」'],
      ['jimgob', 10.6, 21.4, 1, '짐꾼 도깨비', '「이 궤짝엔 망자들 이승 물건이 들었어. 무거운 미련일수록 더 무겁다니까!」'],
      ['gull', 8.5, 25.6, 1, '갈매기', '「꺄악- (갈매기가 차사의 소매를 물고 늘어진다)」']],
    pr: W1_PR('rgba(70,100,140,0.14)', '#2a3a5a', '#c8d8ec', '#eef2f8', '#ffe08a', ['#e8f0ff', '#9ab8e0']) },
  { key: 'w1lantern', id: 'w1lantern', name: '연등 수상마을', trees: 18, tree: 'willow', w1: 1, prKind: 'boat',
    gc: ['#2a2032', '#32263c', '#3a2c46', '#6a4a6a'], path: ['#4a3a4a', '#5a4858'], water: ['#120c2a', '#22164a', '#34245e'], ripple: 1, pave: ['#5a4a5e', '#3a2e40', '#8a768c'],
    grade: 'rgba(60,10,60,0.12)', vig: '#0a0210', amb: 'floatlamp', wv: 11, wr: {},
    style: { tavern: 'reed', gate: 'sotdae', roof: ['#160c18', '#2a1a2e', '#38243c'] },
    gen(G) { G.rect(0, 7, 25, 24, 2); G.rect(12, 7, 13, 24, 3); G.rect(2, 12, 23, 12, 3); G.rect(2, 19, 23, 19, 3); G.rect(2, 12, 2, 19, 3); G.rect(23, 12, 23, 19, 3);
      G.disc(12.5, 15.6, 3.1, 2.1, 6); G.rect(12, 3, 13, 6, 1); G.rect(3, 5, 22, 5, 1); G.rect(12, 25, 13, 29, 1); G.rect(3, 26, 22, 26, 1); G.rect(15, 20, 22, 25, 0); },   // 밭 자리는 땅 (물 위 밭 방지)
    pos: { office: [12.5, 4.6], tavern: [6.6, 11.6], stall: [18.6, 11.6], mudang: [5.4, 18.6], board: [9.4, 18.6], shrine: [19.6, 18.6], stele: [8.2, 28.6], garden: [16, 20], gate: [12.5, 28.6], mt: 5.4, hell: 5.4, fisher: [13.5, 9.4, 1], fish: [13.6, 9.2, 1, 0], spawn: [12.5, 22] },
    lamps: [[3.4, 12.4], [11.4, 12.4], [14.6, 12.4], [22.6, 12.4], [3.4, 19.4], [22.6, 19.4]],
    lm: [['pagoda', 12.5, 17.4]],
    props: [],
    npcs: [['yeonmonk', 10.2, 16.6, 1, '연등 스님', '「연등 하나에 소원 하나. 강물이 다 데려다줄 겁니다. 나무아미타불.」'],
      ['lotusgirl', 21.2, 12.6, -1, '연꽃 소녀', '「제가 띄운 연등은 분홍색이에요! 저기, 제일 멀리 간 거요!」'],
      ['halmi', 4.2, 19.6, 1, '수상가옥 할미', '「물 위에 집 짓고 산 지 삼백 년이여. 홍수? 저승엔 그런 거 없어.」']],
    pr: W1_PR('rgba(140,40,120,0.14)', '#5a1a4a', '#ffb0d8', '#f8e8f0', '#ff8ac8', ['#ffc8e8', '#c88aff']) },
  { key: 'w1falls', id: 'w1falls', name: '달빛 폭포골', trees: 26, tree: 'pine', w1: 1, prKind: 'boat',
    gc: ['#1c2834', '#22303e', '#2a3a4a', '#4a6a7a'], path: ['#3a4450', '#4a5460'], water: ['#0c1e3a', '#1a3a6a', '#5a7ab0'], ripple: 1, rock: ['#3a4452', '#222832', '#6a7888'],
    grade: 'rgba(10,30,80,0.14)', vig: '#02060e', amb: 'spray', fill: [34, ['rock', 'grass', 'grass', 'flower', 'rock']], wv: 12, wr: {},
    style: { tavern: 'thatch', gate: 'sotdae', roof: ['#0e1420', '#1c2636', '#283446'] },
    gen(G) { G.rect(0, 0, 25, 3, 5); G.rect(0, 4, 3, 6, 5); G.rect(10, 4, 11, 4, 5); G.disc(6.6, 7.6, 3.6, 2.6, 2); G.rect(5, 0, 8, 5, 2);
      G.path([[6.6, 9], [8.4, 14], [6.4, 20], [8.2, 26], [7.2, 31]], 1.5, 2);
      G.rect(9, 9, 23, 9, 1); G.rect(9, 18, 23, 18, 1); G.rect(15, 5, 16, 29, 1); G.rect(3, 13, 11, 13, 1, 2, 3); G.rect(2, 23, 11, 23, 1, 2, 3); G.rect(2, 13, 2, 23, 1); },
    pos: { office: [15.5, 6.6], tavern: [20.8, 8.6], stall: [20.4, 17.4], mudang: [21.6, 27.4], board: [11.8, 8.6], shrine: [11.6, 17.4], stele: [11.0, 26.6], garden: [17, 19], gate: [15.5, 28.6], mt: 14, hell: 28.4, fisher: [9.8, 15.8, -1], fish: [9.7, 15.6, -1, 0], spawn: [15.5, 12] },
    lamps: [[14.4, 12], [17.6, 12], [3.4, 12.4], [3.4, 22.4]],
    lm: [['waterfall', 6.6, 6.2], ['mill', 11.4, 22.2]],
    props: [['boat', 6.8, 17.6], ['boat', 7.6, 27.0]],
    npcs: [['millman', 13.6, 22.6, -1, '물레방아지기', '「이 물레방아는 망자들 한숨을 빻는다오. 가루는 다시 이승으로 날려 보내지.」'],
      ['moonsonbi', 4.4, 14.0, 1, '달 보는 선비', '「폭포에 비친 달이 진짜 달보다 밝구려. 시 한 수 떠오를 것만 같은데…」'],
      ['pokmonk', 3.2, 9.6, 1, '폭포 수행자', '「…(물소리에 섞여 염불이 들린다) …물은 아래로, 마음은 위로…」']],
    pr: W1_PR('rgba(40,80,170,0.14)', '#1e3a6a', '#c8e0ff', '#eef4ff', '#c8e8ff', ['#ffffff', '#a8d0ff']) },
  { key: 'w1ice', id: 'w1ice', name: '얼음 여울', trees: 34, tree: 'snowpine', w1: 1, prKind: 'boat',
    gc: ['#6a7a90', '#76869c', '#8292a8', '#b8c8dc'], path: ['#5a6a80', '#6a7a90'], water: ['#0a2848', '#164a78', '#4a88b8'], ripple: 1, pave: ['#a0d0ec', '#8ec0e0', '#d8f4ff'],
    grade: 'rgba(30,60,120,0.12)', vig: '#04081a', amb: 'snow', wv: 13, wr: {},
    style: { tavern: 'thatch', gate: 'sotdae', roof: ['#2a3444', '#c8d4e4', '#e8f0fa'] },
    gen(G) { G.path([[-1, 9.6], [7, 12.2], [13, 11.2], [19, 13.6], [27, 12.6]], 1.9, 2); G.swap(4, 0, 21, 29, 2, 6); G.rect(18, 11, 20, 13, 2);
      G.path([[-1, 21.6], [9, 21], [16, 22.8], [27, 21.8]], 1.25, 2); G.rect(12, 7, 13, 29, 1, 2, 3); G.rect(1, 17, 24, 17, 1); G.rect(3, 26, 11, 26, 1); },
    pos: { office: [12.5, 6.8], tavern: [5.6, 7.0], stall: [19.6, 7.0], mudang: [22.6, 18.8], board: [9.2, 16.6], shrine: [16.8, 16.6], stele: [3.6, 18.8], garden: [15, 23], gate: [12.5, 28.6], mt: 9.6, hell: 28.2, fisher: [17.4, 12.4, 1], fish: [17.4, 12.2, 1, 2], spawn: [12.5, 19.5] },
    lamps: [[10.6, 16.4], [14.4, 16.4], [10.6, 24.4]],
    lm: [['icebones', 8.2, 13.6], ['icecrystal', 23.0, 5.6]],
    props: [['statue', 3.2, 13.6], ['statue', 7.2, 9.0], ['statue', 23.0, 15.8], ['statue', 6.2, 24.6]],
    npcs: [['icefisher', 21.4, 12.8, -1, '얼음낚시꾼', '「얼음 밑 물고기는 꿈을 꾼다네. 그 꿈을 낚는 게 내 일이지.」'],
      ['snowman', 9.0, 19.8, 1, '눈사람', '「(눈사람 코에 꽂힌 무가 살짝 움직인 것 같다…)」'],
      ['sledkid', 17.4, 20.4, -1, '썰매 아이', '「여울이 얼면 썰매 타기 딱이에요! 차사님도 한 번 타 보실래요?」']],
    pr: W1_PR('rgba(60,120,200,0.14)', '#2a4a7a', '#e0f4ff', '#f4faff', '#a8e8ff', ['#ffffff', '#c8ecff']) },
  { key: 'w1mire', id: 'w1mire', name: '핏빛 늪', trees: 40, tree: 'black', w1: 1, prKind: 'boat',
    gc: ['#2a1618', '#321a1c', '#3a2022', '#5a2a2a'], path: ['#3a2624', '#4a302c'], water: ['#380610', '#64101e', '#7a1c2a'], ripple: 1,
    grade: 'rgba(90,0,10,0.14)', vig: '#100204', amb: 'redfog', fill: [36, ['dreed', 'dreed', 'bone', 'rock', 'skull']], wv: 14, wr: {},
    style: { tavern: 'stone', gate: 'bone', roof: ['#140808', '#2a1212', '#381a1a'] },
    gen(G) { G.disc(6.2, 12.4, 4.4, 3.2, 2); G.disc(19.6, 15.2, 5.0, 3.6, 2); G.disc(5.4, 22.8, 3.4, 2.4, 2);
      G.path([[12.5, 7.4], [12.5, 11], [10.6, 15], [12.8, 19], [12.5, 29.5]], 0.9, 1); G.rect(1, 17, 24, 17, 1, 2, 3); G.path([[2, 9.6], [12.4, 10.2]], 0.6, 1); G.rect(14, 10, 15, 21, 1, 2, 3); },
    pos: { office: [12.5, 6.8], tavern: [5.6, 7.6], stall: [19.4, 10.8], mudang: [22.2, 22.0], board: [9.4, 20.2], shrine: [16.6, 20.6], stele: [3.0, 18.6], garden: [17, 3], gate: [12.5, 28.6], mt: 28.0, hell: 27.4, fisher: [8.6, 16.4, -1], fish: [8.4, 16.2, -1, -38], spawn: [12.5, 17] },
    lamps: [],
    lm: [['wreck', 19.8, 16.8]],
    props: [['lamp', 10.6, 13.2], ['lamp', 15.8, 13.0], ['lamp', 10.6, 25.6], ['lamp', 20.2, 27.8]],
    npcs: [['nupmudang', 6.6, 18.4, 1, '늪 무당', '「이 늪은 이승에서 흘린 피눈물이 고인 곳이야. 발 조심해. 손이 올라오거든.」'],
      ['toad', 9.0, 23.8, 1, '늪 두꺼비', '「꾸억- (커다란 두꺼비가 붉은 물을 한 모금 마시고 트림을 한다)」'],
      ['wetghost', 23.0, 19.4, -1, '건져진 망자', '「…배가 가라앉았소. 다시 건너야 하는데… 노를 잃어버렸소.」']],
    pr: W1_PR('rgba(170,10,30,0.15)', '#5a0a14', '#ff7a7a', '#f4d8d8', '#ff4a5a', ['#ff8a8a', '#c8304a']) },
  { key: 'w1mirror', id: 'w1mirror', name: '거울 호수', trees: 28, tree: 'round', w1: 1, prKind: 'boat',
    gc: ['#1e1a34', '#241e3e', '#2c2448', '#4a3a6a'], path: ['#4a4460', '#5a5470'], water: ['#06061a', '#12123a', '#34346e'], pave: ['#6a6488', '#44405e', '#9a94b8'],
    grade: 'rgba(40,20,90,0.14)', vig: '#04020e', amb: 'stars', wv: 15, wr: {},
    style: { tavern: 'hall', gate: 'stone', roof: ['#0e0a1c', '#1e1830', '#2a2240'], wall: '#d8d0e8', beam: '#3a2a5a' },
    gen(G) { G.disc(12.5, 15.4, 8.4, 6.4, 2); G.ring(12.5, 15.4, 9.8, 7.8, 0.2, 1); G.disc(12.5, 14.6, 2.4, 1.6, 6); G.rect(12, 17, 13, 23, 3, 1, 1); G.rect(12, 6, 13, 7, 1); G.rect(12, 23, 13, 29, 1);
      G.rect(0, 15, 2, 15, 1); G.rect(23, 15, 25, 15, 1); },
    pos: { office: [12.5, 6.6], tavern: [4.4, 9.0], stall: [20.8, 8.8], mudang: [3.6, 26.6], board: [8.6, 24.6], shrine: [16.2, 26.6], stele: [6.4, 27.0], garden: [18, 23], gate: [12.5, 28.6], mt: 21.4, hell: 13.4, fisher: [3.4, 15.6, 1], fish: [3.4, 15.4, 1, 0], spawn: [12.5, 25] },
    lamps: [],
    lm: [['starmirror', 12.5, 15.2]],
    props: [['cauldron', 7.0, 8.6], ['cauldron', 18.0, 8.6], ['cauldron', 3.6, 22.2], ['cauldron', 24.4, 22.0]],
    npcs: [['byeoljigi', 16.4, 23.6, -1, '별지기', '「호수에 뜬 별은 하늘 별보다 하나 더 많소. 그 하나가 누구 것인지 세는 중이오.」'],
      ['geoulnangja', 8.2, 7.8, 1, '거울 앞 낭자', '「호수에 비친 제 얼굴이… 이승의 저보다 웃고 있어요.」']],
    pr: W1_PR('rgba(80,40,170,0.15)', '#2a1a5a', '#e0d0ff', '#f4f0ff', '#c8b0ff', ['#ffffff', '#b8a0ff']) },
  { key: 'w1shore', id: 'w1shore', name: '피안교', trees: 26, tree: 'blossom', w1: 1, prKind: 'boat',
    gc: ['#3a3426', '#443c2c', '#4e4632', '#8a7a4a'], path: ['#6a5c40', '#7a6c4c'], water: ['#22345a', '#3e5e88', '#7a88a8'], ripple: 1, pave: ['#a89a78', '#7a6c50', '#d8cca8'],
    grade: 'rgba(120,90,20,0.10)', vig: '#0e0a02', amb: 'goldmote', wv: 10, wr: {},
    style: { tavern: 'hall', gate: 'stone', office: 'palace', roof: ['#1a140a', '#3a2c16', '#4a3a1e'], wall: '#f0e8d0', beam: '#8a6a2a' },
    gen(G) { G.path([[-1, 14.4], [6, 15.2], [12.5, 14.6], [19, 15.4], [27, 14.6]], 2.6, 2); G.rect(11, 11, 14, 19, 3, 0, 3);
      G.rect(5, 3, 20, 8, 6); G.rect(11, 9, 14, 10, 6); G.rect(12, 20, 13, 29, 1); G.rect(2, 22, 23, 22, 1); },
    pos: { office: [12.5, 6.4], tavern: [5.6, 21.6], stall: [19.6, 21.6], mudang: [24.2, 27.2], board: [9.0, 25.8], shrine: [23.4, 20.4], stele: [3.2, 26.6], garden: [16, 23], gate: [12.5, 28.6], mt: 10, hell: 10, fisher: [9.6, 18.8, -1], fish: [9.4, 18.6, -1, -40], spawn: [12.5, 21] },
    lamps: [[10.4, 21.2], [14.6, 21.2]],
    lm: [['farGate', 12.5, 10.8], ['lotus2', 5, 14.6], ['lotus2', 20.4, 15.6]],
    props: [['lamp', 4.0, 8.6], ['lamp', 21.0, 8.6], ['lamp', 8.4, 21.2], ['lamp', 16.6, 21.2]],
    npcs: [['pian', 15.6, 19.8, 1, '피안 사공', '「이 다리를 건너면 다시는 뒤를 돌아보지 않게 되오. 그래도 가시겠소?」'],
      ['mangja', 10.4, 23.6, 1, '망자', '「저 금빛 문 너머엔 무엇이 있을까요… 차례를 기다리고 있지요.」'], ['mangja', 11.3, 23.8, 1, '망자', '「저 금빛 문 너머엔 무엇이 있을까요… 차례를 기다리고 있지요.」'],
      ['geumdongja', 7.6, 9.2, 1, '금동자', '「피안은 꽃이 지지 않는 곳이래요. 차사님은 언제 건너가세요?」']],
    pr: W1_PR('rgba(170,130,30,0.12)', '#6a4a10', '#ffe08a', '#fff4d8', '#ffd34a', ['#fff0a0', '#ffc8e0']) },
];
const WORLDS = [MAP_W0, MAP_W1];   // 0환 · 1환 삼도천 (2환 이상은 아직 1환 세계를 씀)
const mapsNow = () => typeof BAL !== 'undefined' && !!BAL.mapsOn;
// ===== 지역마다: 혼 모양 · 지역 의뢰 · 지역 도감 (BAL.mapsOn) =====
// soul 혼 모양(Tiny.soulShape) · sname 혼 이름 · rq 지역 의뢰 [할 일(soul 혼 거두기 · tap 직접 눌러 거두기 · wraith 원귀 퇴치), 목표, 부탁하는 지역 사람 번호, 부탁 말]
// lmName · lmLore: 도감에 오르는 큰 랜드마크(lm 첫 번째) 이름 · 설명 — 얻는 혼 양 · 보상 구조는 그대로 (모양만 다름)
const REGION_X = {
  market: { soul: 'wisp', sname: '도깨비불 혼', rq: ['soul', 200, 0, '「도깨비불 혼 200개만 모아 오게. 엿 고는 불씨로 딱이라네!」'], lmName: '붉은 패루', lmLore: '저잣거리 입구를 지키는 붉은 문이에요. 현판의 금빛 글씨는 도깨비들만 읽을 수 있대요.' },
  pass: { soul: 'cloud', sname: '구름 혼', rq: ['wraith', 2, 0, '「달걀귀신이 고갯길을 막고 서 있다네. 두 놈만 쫓아 주게.」'], lmName: '서낭나무', lmLore: '오색천을 묶고 소원을 빌면 고개를 무사히 넘는다는 나무예요.' },
  bamboo: { soul: 'lotus', sname: '연꽃 혼불', rq: ['tap', 20, 0, '「연꽃 혼불을 스무 개만 직접 건져 주세요. 날개옷을 찾을 수 있을 것 같아요.」'], lmName: '큰 연꽃', lmLore: '백 년에 한 번 핀다는 연못의 연꽃이에요. 밤이면 꽃잎 사이로 빛이 새어 나와요.' },
  river: { soul: 'lantern', sname: '연꽃등 혼', rq: ['soul', 250, 3, '「연꽃등 혼을 250개 모아 주세요! 망자님들 뱃길을 밝혀 드릴래요.」'], lmName: '저승 나룻배', lmLore: '망자를 싣고 삼도천을 건너는 배예요. 뱃삯은 엽전 한 닢이에요.' },
  field: { soul: 'fluff', sname: '억새 혼', rq: ['wraith', 2, 0, '「몽달귀신이 들판을 헤집고 다녀. 두 놈만 혼내 줘.」'], lmName: '눈물 흘리는 돌머리', lmLore: '이름을 잃은 망자들의 눈물이 고인 연못에 잠긴 돌머리예요.' },
  gate: { soul: 'ember', sname: '불티 혼', rq: ['tap', 20, 0, '「성벽 위로 불티 혼이 날아다녀 경계가 어렵소. 스무 개만 직접 거둬 주시오.」'], lmName: '귀문', lmLore: '귀면이 새겨진 거대한 문이에요. 죄 많은 망자는 문 앞에서 발이 떨어지지 않는대요.' },
  hell: { soul: 'spark', sname: '불씨 혼', rq: ['soul', 300, 0, '「가마솥 불씨가 모자라오! 불씨 혼 300개를 거둬 오시오.」'], lmName: '거대 가마솥', lmLore: '뼈 기둥과 사슬에 매달린 화탕지옥의 가마솥이에요. 불이 한 번도 꺼진 적이 없어요.' },
  palace: { soul: 'petal', sname: '꽃잎 혼', rq: ['wraith', 2, 0, '「어둑시니가 대궐 그림자에 숨어들었습니다. 두 마리만 물리쳐 주십시오.」'], lmName: '업경대', lmLore: '망자가 이승에서 한 일을 그대로 비춰 주는 거울이에요.' },
  w1delta: { soul: 'firefly', sname: '반딧불 혼', rq: ['soul', 150, 0, '「반딧불 혼 150개만 모아 주게. 그물에 걸린 물고기들이 길을 찾을 걸세.」'], lmName: '그물 덕장', lmLore: '강어귀 어부들이 그물을 말리는 덕장이에요. 저승 물고기 비늘이 반짝여요.' },
  w1stones: { soul: 'leaf', sname: '단풍 혼', rq: ['tap', 15, 1, '「노을빛 단풍 혼을 열다섯 개만 직접 주워 주시오. 물감으로 쓰려 하오.」'], lmName: '노을 장승', lmLore: '징검다리 양쪽을 지키는 거대한 장승이에요. 노을이 지면 눈이 붉게 빛나요.' },
  w1pier: { soul: 'drop', sname: '물방울 혼', rq: ['wraith', 2, 0, '「뱃사공 망령이 배를 훔쳐 가려 하오. 두 놈만 쫓아 주시오.」'], lmName: '황포돛배', lmLore: '노란 돛을 단 저승 배예요. 안개가 걷히면 망자를 태우고 떠나요.' },
  w1lantern: { soul: 'lantern', sname: '연등 혼', rq: ['soul', 200, 0, '「연등 혼 200개를 모아 주십시오. 탑에 불을 밝히려 합니다.」'], lmName: '오층 연등탑', lmLore: '층마다 연등이 걸린 탑이에요. 연등 하나에 소원이 하나씩 담겨 있어요.' },
  w1falls: { soul: 'moon', sname: '달빛 혼', rq: ['tap', 20, 1, '「달빛 혼을 스무 개만 직접 떠 주시게. 달 아래서 차를 우리려 하네.」'], lmName: '달빛 폭포', lmLore: '달이 뜨면 물줄기가 은빛으로 바뀌는 폭포예요.' },
  w1ice: { soul: 'snow', sname: '눈꽃 혼', rq: ['wraith', 2, 0, '「얼음각시가 낚시 구멍을 다 얼려 버렸네. 두 번만 쫓아 주게.」'], lmName: '얼음 속 해골', lmLore: '얼음 여울 밑에 잠든 거대한 뼈예요. 누구의 것인지 아무도 몰라요.' },
  w1mire: { soul: 'bubble', sname: '거품 혼', rq: ['soul', 250, 0, '「늪 거품 혼 250개를 모아 와. 손들이 잠잠해질 거야.」'], lmName: '가라앉은 배', lmLore: '핏빛 늪에 반쯤 잠긴 옛 배예요. 밤마다 선실에서 노 젓는 소리가 들려요.' },
  w1mirror: { soul: 'star', sname: '별빛 혼', rq: ['tap', 20, 0, '「별빛 혼 스무 개를 직접 건져 주게. 떨어진 별자리를 다시 걸어야 하네.」'], lmName: '별 거울', lmLore: '별들이 주위를 도는 둥근 거울이에요. 비친 별을 세면 남은 수명을 안대요.' },
  w1shore: { soul: 'lotus', sname: '피안 연꽃 혼', rq: ['wraith', 2, 0, '「뱃사공 망령이 피안교를 막고 있소. 두 번만 물리쳐 주시오.」'], lmName: '피안의 금문', lmLore: '강 건너 피안으로 이어지는 금빛 문이에요. 꽃이 지지 않는 곳이래요.' },
};
WORLDS.forEach(W => W.forEach(L => { if (L && REGION_X[L.key]) Object.assign(L, REGION_X[L.key]); }));
const WORLD_NAME = ['이승에서 저승으로', '삼도천'];   // 지역 도감에서 세계(환) 이름
const worldOf = rb => Math.min(Math.max(0, rb | 0), WORLDS.length - 1);
// 지금 서 있는 지역 (대개편이 꺼져 있거나 원래 지역이면 null)
function regionNow() {
  if (!(typeof BAL !== 'undefined' && BAL.mapsOn) || typeof Game === 'undefined' || !Game.S || typeof RANKS === 'undefined') return null;
  const s = Game.S, i = (RANKS[s.rank] || RANKS[0]).region, w = worldOf(s.reborn), L = WORLDS[w][i];
  return L ? { w, i, key: L.key, L } : null;
}
// 지역 도감 칸: 원귀 · 지역 사람(같은 이름은 하나) · 큰 랜드마크
function regionDexList(L) {
  const out = [{ id: L.key + ':w', kind: 'w' }], seen = {};
  (L.npcs || []).forEach((n, k) => { if (seen[n[4]] != null) return; seen[n[4]] = k; out.push({ id: L.key + ':n' + k, kind: 'n', k }); });
  if (L.lm && L.lm[0] && L.lmName) out.push({ id: L.key + ':lm', kind: 'lm' });
  return out;
}
// 같은 이름 지역 사람의 첫 번호 (망자 셋 → 하나로 셈)
function regionNpcIdx(L, k) { const n = L.npcs && L.npcs[k]; if (!n) return k; return L.npcs.findIndex(q => q[4] === n[4]); }
function regionLay(i, rb) { if (!mapsNow()) return null; const w = WORLDS[Math.min(Math.max(0, rb | 0), WORLDS.length - 1)] || WORLDS[0]; return w[i] || null; }
// 화면에 쓰는 지역 이름 (대개편이 켜져 있으면 새 이름)
function regionName(i) { const L = regionLay(i, typeof Game !== 'undefined' && Game.S ? Game.S.reborn : 0); return L ? L.name : REGIONS[i].name; }

const POI_LABEL = { mtgate: '저승 뒷산', hellgate: '팔열지옥', office: '집무실', stall: '노점', stele: '도감 비석', garden: '꽃밭', n_jumo: '주모 · 주막', n_elder: '할아버지 · 의뢰', n_gob: '도깨비 상인', n_mudang: '무당 · 운세', n_kkachi: '까치 · 우편', n_sansin: '산신령 · 공양', n_judge: '판관 · 승진', n_boat: '뱃사공 · 파견', n_santa: '산타클로스', n_ddeok: '떡국상', n_fisher: '낚시꾼 · 낚시' };
// ===== 탑다운 맵 (스타듀밸리처럼 위에서 내려다보는 2D 타일 맵) =====
const Scene = (() => {
  const T = 16, TW = 26, TH = 30, MW = TW * T, MH = TH * T;
  let cv, g, W = 195, H = 245, S = 2, region = 0, kind = 'm', rank = 0;
  let groundC = null, tiles = [], objs = [], POIS = [], NPCS = [], PLOTS = [], lanterns = [];
  let camX = 0, camY = 0, follow = true, followAt = 0;
  let fishing = null;   // 낚시 중: 내 저승사자가 낚시꾼 옆에 서서 낚싯대를 드리움 (움직이지 않음)
  let hooks = {}, cfg = { spawn: 2, maxSouls: 6, walk: 30, reap: 0.8, minions: 0, mWalk: 18, mReap: 1.4, roll: () => ({ tier: 0, sp: -1 }), speed: 1, merchant: false };
  const reaper = { x: 13 * T, y: 16 * T, st: 'idle', t: 0, ft: 0, face: 1, dir: 'down', target: null };
  // 저승탑: 층마다 다른 원귀 색 · 보스 3종 · 쫄따구(다가와 닿으면 시간 깎임) · 약점(빛나는 부적, 누르면 큰 피해)
  const FOE_PAL = [null, { A: '#0e1a20', a: '#1e3038', i: '#d4ecec', I: '#8ab8b8', k: '#5a8a8a', e: '#2a9aa0', o: '#7ae0d8', E: '#ff3a4a' }, { A: '#2a0a10', a: '#4a1820', i: '#f4d4d0', I: '#c88a8a', k: '#9a5a5a', e: '#c8323c', o: '#ff8a5a', E: '#ffd34a' }, { A: '#1a0a28', a: '#30184a', i: '#ecd4f4', I: '#b08ac8', k: '#7a5a9a', e: '#9a3ac8', o: '#e08aff', E: '#ffffff' }];   // 3: 무간지옥 보랏빛
  const BOSS = { 10: { name: '물귀신 대장', pal: FOE_PAL[1], aura: '#2ad0e0', deco: 'water' }, 20: { name: '불원귀', pal: FOE_PAL[2], aura: '#ff5a2a', deco: 'fire' }, 30: { name: '원귀왕', pal: { A: '#120a1c', a: '#2a1840', i: '#e0d0f4', I: '#9a7ac8', k: '#6a4a9a', e: '#8a3aff', o: '#d08aff', E: '#ffd34a' }, aura: '#a04aff', deco: 'king' } };
  let foe = null, imps = [], impT = 0, weak = null, weakT = 2;
  const foeImg = (i, boss) => { const k = 'foe' + (foe ? foe.tier : 0) + (boss || '') + (i % 2); return foeCache[k] || (foeCache[k] = Art3.wraith(i, boss ? BOSS[boss].pal : FOE_PAL[foe ? foe.tier : 0])); }, foeCache = {};
  // ===== 저승탑 무대 (tw): 층 구간마다 무대 · 층마다 종류(일반 · 무리 · 피하기 · 보물 · 정예 · 보스) · 차사 이동 · 탄 피하기 =====
  const TW_ZONE = [{ name: '저승 입구', tint: null, lamp: '#ff9a4a', fx: 'dust' }, { name: '삼도천', tint: 'rgba(20,80,130,0.10)', lamp: '#7ae0d8', fx: 'water' }, { name: '불지옥', tint: 'rgba(150,30,10,0.10)', lamp: '#ff6a2a', fx: 'ember' }, { name: '무간지옥', tint: 'rgba(70,10,110,0.22)', lamp: '#c84aff', fx: 'ember' }];   // 3: 5환 전용 31~60층
  const TW_SPEC = {
    gob: { kind: 'm', hat: 'horns', pal: { S: '#c8302a', s: '#7a1810', t: '#5a1008', E: '#ffe040', A: '#15121a', a: '#2e2834', R: '#e8a030', r: '#a86a18', L: '#ffc860', l: '#ffe08a', B: '#2a1a10', c: '#1a1008', o: '#4a3018', U: '#e8a030', u: '#ffc860', Y: '#f0e0c0', W: '#e8dcc0' } },
    king: { kind: 'm', hat: 'myeon', pal: { S: '#c8c0d8', s: '#8a7aa0', E: '#ff2e4a', A: '#0a0810', a: '#1e1828', R: '#1a1024', r: '#0c0814', L: '#4a2a6a', l: '#7a4aa0', B: '#8a1a26', c: '#4e1018', o: '#ffd34a', U: '#2a1840', u: '#6a3a9a', H: '#0a0810', h: '#2a2034', j: '#000000', J: '#1a1424', Y: '#ffd34a', O: '#a07010' } },
  };
  const twCache = {};
  function twTint(c, col, a) { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height); return o; }
  function twScale(c, z) { if (z === 1) return c; const o = document.createElement('canvas'); o.width = Math.round(c.width * z); o.height = Math.round(c.height * z); const x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return o; }
  function twImg(f, i, dir) {   // 적 그림 (종류 · 색 · 크기 · 보는 방향별로 한 번만 만들어 둠)
    dir = dir || 'down'; const k = f.kind + (f.id || '') + (f.pal || 0) + f.z + (i % 2) + dir + (f.tint || '');
    if (twCache[k]) return twCache[k];
    let c;
    if (f.kind === 'wraith') c = Art3.wraith(i, FOE_PAL[f.pal || 0], dir);
    else if (f.kind === 'small') c = Tiny.wraith(i, dir);
    else if (f.kind === 'pet') c = twTint(petArt3(f.id, i), '#3a0a30', 0.38);   // 타락한 영물 (검붉게)
    else if (f.kind === 'art') c = TOWER_ART.art(f.id, i, dir);   // 탑 전용 도트 (towerart.js)
    else c = Tiny.person(TW_SPEC[f.kind], dir, 'walk', i);
    if (f.tint) c = twTint(c, f.tint, 0.32);   // 무간지옥: 보랏빛으로 물든 적
    return (twCache[k] = twScale(c, f.z));
  }
  let tw = null;
  // ===== 탑 스킬 이펙트 =====
  // ===== 부적: 차사 곁에 떠다님 · 원귀/탑 적을 때리면 부적을 날려 '팡!' =====
  let chFx = [];
  const charmPos = () => ({ x: reaper.x + Math.cos(time * 1.6) * 10, y: reaper.y - 20 + Math.sin(time * 3) * 1.5 });
  function drawCharm(ox, oy) {
    const ch = hooks.charm && hooks.charm(); if (!ch) return; const p = charmPos(), cx = p.x - ox, cy = p.y - oy, fl = chFx.some(e => e.k === 'shot' && e.t < 0.12);
    const gi = ch.gi || 0, RBC = ['#ff4b4b', '#ff9a2e', '#ffe23a', '#3ee06a', '#3aa8ff', '#6b74ff', '#b46bff'];
    glow(cx, cy, (fl ? 6 : 4) + (gi >= 4 ? 2 : 0), ch.col, (fl ? 0.5 : 0.25) + gi * 0.03 + Math.sin(time * 5) * 0.06);
    // 등급이 오를수록 더 화려하게: A 반짝 · S 도는 점 · SS 금빛 꼬리 · SSS 불꽃 · SSSS 무지개 고리
    if (gi >= 2 && Math.random() < 0.08 + gi * 0.03) parts.push({ x: p.x + rnd(-5, 5), y: p.y + rnd(-6, 6), vx: 0, vy: rnd(-8, -3), life: 0.5, max: 0.5, col: gi >= 6 ? RBC[Math.floor(rnd(0, 7))] : '#ffffff', g: 0 });
    if (gi >= 3) for (let k = 0; k < (gi >= 5 ? 3 : 2); k++) { const q = time * 4 + k * Math.PI * 2 / (gi >= 5 ? 3 : 2); g.fillStyle = gi >= 6 ? RBC[(k * 2 + Math.floor(time * 6)) % 7] : ch.col; g.fillRect(Math.round(cx + Math.cos(q) * 6), Math.round(cy + Math.sin(q) * 4), 1, 1); }
    if (gi >= 4 && Math.random() < 0.35) parts.push({ x: p.x + rnd(-2, 2), y: p.y + 4, vx: rnd(-4, 4), vy: rnd(6, 12), life: 0.45, max: 0.45, col: gi >= 6 ? RBC[Math.floor(rnd(0, 7))] : '#ffd34a', g: 0 });
    if (gi >= 5 && Math.random() < 0.3) parts.push({ x: p.x + rnd(-3, 3), y: p.y - 3, vx: rnd(-3, 3), vy: rnd(-18, -10), life: 0.4, max: 0.4, col: Math.random() < 0.5 ? '#ff5a2a' : '#ffd34a', g: -5 });
    if (gi >= 6) { for (let k = 0; k < 12; k++) { const q = k / 12 * Math.PI * 2 + time * 2; g.fillStyle = RBC[k % 7]; g.globalAlpha = 0.7; g.fillRect(Math.round(cx + Math.cos(q) * 8), Math.round(cy + Math.sin(q) * 5), 1, 1); } g.globalAlpha = 1; }
    g.drawImage(ch.im, Math.round(cx - ch.im.width / 2), Math.round(cy - ch.im.height / 2));
    if (fl) { g.globalAlpha = 0.7; g.globalCompositeOperation = 'lighter'; g.drawImage(ch.im, Math.round(cx - ch.im.width / 2), Math.round(cy - ch.im.height / 2)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  }
  function drawCharmFx(ox, oy, dt) {
    chFx.forEach(e => { e.t += dt; const k = Math.min(1, e.t / e.life);
      if (e.k === 'shot') { const q = Math.min(1, e.t / 0.22), px = e.x1 + (e.x2 - e.x1) * q - ox, py = e.y1 + (e.y2 - e.y1) * q - Math.sin(q * Math.PI) * 10 - oy; g.fillStyle = '#1a0e14'; g.fillRect(Math.round(px) - 2, Math.round(py) - 3, 4, 6); g.fillStyle = e.paper; g.fillRect(Math.round(px) - 1, Math.round(py) - 2, 2, 4); g.fillStyle = '#e0201a'; g.fillRect(Math.round(px) - 1, Math.round(py), 2, 1); glow(px, py, 3, e.col, 0.4);
        if (q >= 1 && !e.boom) { e.boom = 1; const gi = e.gi || 0, n = 10 + gi * 4, RBC = ['#ff4b4b', '#ff9a2e', '#ffe23a', '#3ee06a', '#3aa8ff', '#6b74ff', '#b46bff']; chFx.push({ k: 'pop', x: e.x2, y: e.y2, t: 0, life: 0.35 + gi * 0.03, col: e.col, sz: 1 + gi * 0.18 }); if (gi >= 4) chFx.push({ k: 'pop', x: e.x2, y: e.y2, t: -0.08, life: 0.45, col: gi >= 6 ? '#ffffff' : '#ffd34a', sz: 1.6 + gi * 0.15 }); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, v = rnd(40, 70) * (1 + gi * 0.12); parts.push({ x: e.x2, y: e.y2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8, life: 0.4 + gi * 0.04, max: 0.4 + gi * 0.04, col: gi >= 6 ? RBC[i % 7] : i % 3 ? e.col : '#ffffff', g: 30, big: gi >= 3 && i % 2 ? 1 : 0 }); } shake = Math.max(shake, 1 + gi * 0.35); if (gi >= 6) chFx.push({ k: 'flash', t: 0, life: 0.18, col: '#ffffff' }); } }
      if (e.k === 'flash') { g.globalAlpha = (1 - k) * 0.25; g.fillStyle = e.col; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      if (e.k === 'pop' && e.t >= 0) { const r = Math.round((3 + k * 11) * (e.sz || 1)), cx = Math.round(e.x - ox), cy = Math.round(e.y - oy); g.globalAlpha = 1 - k; g.fillStyle = k < 0.3 ? '#ffffff' : e.col; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.8), 2, 2); } if (k < 0.4) { g.fillStyle = '#ffffff'; g.fillRect(cx - 2, cy - 2, 4, 4); } g.globalAlpha = 1; } });
    chFx = chFx.filter(e => e.t < e.life);
  }
  // 불꽃 가루 뿌리기 (x, y, 개수, 색들, 속도, 중력, 수명)
  const spray = (x, y, n, cols, sp, gr, life, up) => { for (let i = 0; i < n; i++) { const a = up ? -Math.PI / 2 + rnd(-0.9, 0.9) : rnd(0, Math.PI * 2), v = rnd(sp * 0.4, sp); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (up ? 1 : 0.7), life: life || 0.5, max: life || 0.5, col: cols[i % cols.length], g: gr || 0, big: i % 3 === 0 ? 1 : 0 }); } };
  const fxAdd = o => { if (tw) (tw.fx || (tw.fx = [])).push(Object.assign({ t: 0 }, o)); };
  const foeC = f => ({ x: f.x, y: (f.sy != null ? f.sy : f.y) - (f.h || 20) * 0.5 });
  const lerp = (a, b, k) => a + (b - a) * k;
  function twFxTick(dt) {
    if (!tw || !tw.fx) return; tw.fx.forEach(e => { e.t += dt; if (e.k === 'ball' && e.t >= e.life && !e.boom) { e.boom = 1; fxAdd({ k: 'pop', x: e.x2, y: e.y2, life: 0.3, col: e.col }); } }); tw.fx = tw.fx.filter(e => e.t < e.life);
    if ((tw.spirit || 0) > 0) tw.spirit = Math.max(0, tw.spirit - dt); if ((tw.rapid || 0) > 0) tw.rapid = Math.max(0, tw.rapid - dt);
    const rx = reaper.x, ry = reaper.y - 10;
    if (tw.shield > 0 && Math.random() < 0.6) { const q = rnd(0, Math.PI * 2); parts.push({ x: rx + Math.cos(q) * 15, y: ry + Math.sin(q) * 14, vx: 0, vy: rnd(-26, -14), life: 0.6, max: 0.6, col: Math.random() < 0.5 ? '#c8f4ff' : '#5ac8ff', g: 0 }); }
    if ((tw.spirit || 0) > 0 && Math.random() < 0.7) { const q = time * 3 + Math.floor(rnd(0, 3)) * Math.PI * 2 / 3; parts.push({ x: rx + Math.cos(q) * 15, y: ry + Math.sin(q) * 8 - 6, vx: rnd(-6, 6), vy: rnd(-30, -15), life: 0.5, max: 0.5, col: Math.random() < 0.5 ? '#ffb04a' : '#ff5a1a', g: -10 }); }
    if ((tw.rapid || 0) > 0 && Math.random() < 0.4) spray(rx + rnd(-8, 8), ry + rnd(-10, 8), 2, ['#fff070', '#ffffff'], 40, 0, 0.25);
    if (tw.eye > 0 && Math.random() < 0.5) parts.push({ x: rnd(0, W), y: rnd(H * 0.25, H * 0.9), vx: 0, vy: rnd(-12, -4), life: 1, max: 1, col: '#ffd34a', g: 0 });
    if (tw.chain > 0 && Math.random() < 0.3) tw.foes.forEach(f => { if (!f.dead && f.boss) { const c = foeC(f); spray(c.x + rnd(-10, 10), c.y + rnd(-12, 12), 1, ['#e8e8f8', '#ffd34a'], 30, 40, 0.3); } });
    if (tw.freeze > 0 && Math.random() < 0.5) parts.push({ x: rnd(0, W), y: H * 0.2, vx: rnd(-6, 6), vy: rnd(18, 30), life: 2.5, max: 2.5, col: Math.random() < 0.5 ? '#ffffff' : '#bfe4ff', g: 0 });
  }
  function twFxBack() {   // 적 뒤에 그리는 것: 결계 바닥 · 눈의 금빛 테두리
    if (!tw) return;
    if (tw.eye > 0) { const a = Math.min(1, tw.eye) * 0.35; const gr = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); gr.addColorStop(0, 'rgba(255,200,60,0)'); gr.addColorStop(1, `rgba(255,190,40,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  }
  // 도트 붓: 선 · 원호 · 점을 네모 칸으로만 그림 (부드러운 선 대신)
  const pd = (x, y, c, n) => { g.fillStyle = c; n = n || 1; g.fillRect(Math.round(x - (n - 1) / 2), Math.round(y - (n - 1) / 2), n, n); };
  function pLine(x1, y1, x2, y2, c, n) { const L = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1))); for (let i = 0; i <= L; i++) pd(lerp(x1, x2, i / L), lerp(y1, y2, i / L), c, n); }
  function pArc(cx, cy, rx, ry, a0, a1, c, n) { const L = Math.max(6, Math.round(Math.abs(a1 - a0) * Math.max(rx, ry))); for (let i = 0; i <= L; i++) { const q = lerp(a0, a1, i / L); pd(cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, n); } }
  function pRing(cx, cy, r, sq, c, n) { pArc(cx, cy, r, r * (sq || 1), 0, Math.PI * 2, c, n); }
  function pPoly(pts, c, n) { pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; pLine(p[0], p[1], q[0], q[1], c, n); }); }
  function pDisc(cx, cy, r, c) { g.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - y * y))); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
  function pChain(x1, y1, x2, y2, k, wob) {   // 사슬: 가로 고리 · 세로 고리를 번갈아 (도트)
    const ex = lerp(x1, x2, k), ey = lerp(y1, y2, k), n = Math.max(2, Math.floor(Math.hypot(ex - x1, ey - y1) / 4));
    for (let i = 0; i <= n; i++) { const px = Math.round(lerp(x1, ex, i / n) + Math.sin(i * 1.7 + time * 20) * wob), py = Math.round(lerp(y1, ey, i / n) + Math.cos(i * 1.3 + time * 18) * wob);
      g.fillStyle = '#1a1a24'; g.fillRect(px - 2, py - 2, 5, 5); g.fillStyle = i % 2 ? '#a8a8c0' : '#e8e8f8'; if (i % 2) { g.fillRect(px - 2, py - 1, 5, 1); g.fillRect(px - 2, py + 1, 5, 1); } else { g.fillRect(px - 1, py - 2, 1, 5); g.fillRect(px + 1, py - 2, 1, 5); } }
  }
  function twJoy() {   // 조이스틱: 반투명 원 + 동서남북 화살표 + 손잡이
    if (!joy) return; const bx = Math.round(joy.bx), by = Math.round(joy.by); g.save(); g.globalAlpha = 0.35; pDisc(bx, by, 18, '#0c0818'); g.globalAlpha = 0.8; pRing(bx, by, 18, 1, '#c8b8ff', 1);
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([ax, ay]) => { const on = (ax && Math.sign(joy.vx) === ax && Math.abs(joy.vx) > 0.4) || (ay && Math.sign(joy.vy) === ay && Math.abs(joy.vy) > 0.4), c = on ? '#ffd34a' : '#e8e0ff', cx = bx + ax * 13, cy = by + ay * 13; for (let k = 0; k < 3; k++) { const w = 2 - k; for (let j = -w; j <= w; j++) pd(cx - ax * k + (ay ? j : 0), cy - ay * k + (ax ? j : 0), c, 1); } });
    g.globalAlpha = 0.95; pDisc(bx + joy.kx, by + joy.ky, 6, '#8a7ad0'); pDisc(bx + joy.kx - 1, by + joy.ky - 1, 4, '#c8b8ff'); pd(bx + joy.kx - 2, by + joy.ky - 3, '#ffffff', 2); g.restore();
  }
  function twFxFront() {
    if (!tw) return; const rx = Math.round(reaper.x), ry = Math.round(reaper.y - 10), blink = Math.floor(time * 12) % 2;
    // 결계: 도트 육각 두 겹이 반대로 돌고, 꼭짓점에 부적 점 · 막을 때 흰 테두리
    if (tw.shield > 0) { const a = Math.min(1, tw.shield * 2), r = 16 + (blink ? 1 : 0); g.save();
      const hex = (rr, rot) => Array.from({ length: 6 }, (_, k) => [rx + Math.cos(rot + k * Math.PI / 3) * rr, ry + Math.sin(rot + k * Math.PI / 3) * rr * 0.95]);
      g.globalAlpha = 0.16 * a; g.fillStyle = '#8ae8ff'; g.beginPath(); hex(r, time * 0.8).forEach(p => g.lineTo(p[0], p[1])); g.fill();
      g.globalAlpha = a; pPoly(hex(r, time * 0.8), '#c8f4ff', 1); g.globalAlpha = 0.6 * a; pPoly(hex(r - 5, -time * 1.2), '#5ac8ff', 1);
      g.globalAlpha = a; hex(r, time * 0.8).forEach(p => { pd(p[0], p[1], '#ffffff', 3); pd(p[0], p[1], '#5ac8ff', 1); });
      if (tw.shieldHit > 0) { g.globalAlpha = Math.min(1, tw.shieldHit * 3); pPoly(hex(r + 2, time * 0.8), '#ffffff', 2); tw.shieldHit -= 1 / 60; } g.restore(); }
    // 시간 멈춤: 푸른 빛 + 도트 시계판 + 적에게 얼음 결정
    if (tw.freeze > 0) { const a = Math.min(1, tw.freeze * 2); g.fillStyle = `rgba(110,170,255,${0.2 * a})`; g.fillRect(0, 0, W, H);
      const cx = Math.round(W / 2), cy = Math.round(H * 0.3); g.save(); g.globalAlpha = 0.7 * a; pRing(cx, cy, 22, 1, '#e8f4ff', 2);
      for (let k = 0; k < 12; k++) { const q = k * Math.PI / 6; pd(cx + Math.cos(q) * 18, cy + Math.sin(q) * 18, k % 3 ? '#a8d0ff' : '#ffffff', k % 3 ? 1 : 2); }
      pLine(cx, cy, cx, cy - 14, '#ffffff', 2); pLine(cx, cy, cx + 9, cy + 4, '#ffffff', 2); pd(cx, cy, '#ffd34a', 3); g.restore();
      tw.foes.forEach(f => { if (f.dead) return; const c = foeC(f); g.save(); g.globalAlpha = 0.9 * a; [[-1, -1], [1, 0], [0, 1]].forEach(([dx, dy]) => { const px = Math.round(c.x + dx * (f.w || 16) * 0.35), py = Math.round(c.y + dy * (f.h || 20) * 0.3); g.fillStyle = '#ffffff'; g.fillRect(px, py - 3, 1, 7); g.fillRect(px - 3, py, 7, 1); g.fillStyle = '#a8e0ff'; g.fillRect(px - 1, py - 1, 3, 3); }); g.restore(); }); }
    // 저승 사슬: 가장자리에서 도트 사슬이 뻗어 적을 묶음
    if (tw.chain > 0) { const a = Math.min(1, tw.chain * 2); g.save(); g.globalAlpha = a;
      tw.foes.forEach(f => { if (f.dead) return; const c = foeC(f), k = Math.min(1, (tw.chainT || 0) * 5); [[0, H * 0.25], [W, H * 0.25], [0, H * 0.7], [W, H * 0.7]].slice(0, f.boss ? 4 : 2).forEach(([sx, sy]) => pChain(sx, sy, c.x, c.y, k, f.boss ? 0.6 : 0.3)); if (k >= 1) { pd(c.x, c.y, '#ffd34a', 5); pd(c.x, c.y, '#6a4a10', 1); } });
      g.restore(); tw.chainT = (tw.chainT || 0) + 1 / 60; } else tw.chainT = 0;
    // 약점 간파: 위에 도트 큰 눈 + 약점으로 빛줄기
    if (tw.eye > 0) { const a = Math.min(1, tw.eye * 2), cx = Math.round(W / 2), cy = Math.round(H * 0.24), open = Math.min(1, (tw.eyeT || 0) * 3); tw.eyeT = (tw.eyeT || 0) + 1 / 60;
      g.save(); g.globalAlpha = a; const hh = Math.round(9 * open);
      for (let x = -17; x <= 17; x++) { const h = Math.round(hh * Math.sqrt(1 - (x / 18) * (x / 18))); g.fillStyle = '#2a1404'; g.fillRect(cx + x, cy - h - 1, 1, h * 2 + 3); g.fillStyle = '#fff4d0'; if (h > 0) g.fillRect(cx + x, cy - h, 1, h * 2 + 1); }
      if (open > 0.3) { pDisc(cx, cy, Math.round(5 * open), '#ff9a1a'); pDisc(cx, cy, Math.round(3 * open), '#ffd34a'); g.fillStyle = '#1a0a04'; g.fillRect(cx - 1, cy - Math.round(4 * open), 2, Math.round(8 * open)); pd(cx + 3, cy - 3, '#ffffff', 2); }
      for (let k = 0; k < 10; k++) { const q = k * Math.PI / 5 + time; if ((k + Math.floor(time * 6)) % 2) pd(cx + Math.cos(q) * 23, cy + Math.sin(q) * 14, '#ffd34a', 2); }
      if (weak && weak.sx != null && blink) { pLine(cx, cy + 9, weak.sx, weak.sy, '#ffd34a', 3); pLine(cx, cy + 9, weak.sx, weak.sy, '#ffffff', 1); }
      g.restore(); } else tw.eyeT = 0;
    // 혼불: 차사 둘레를 도는 도트 불꽃 셋
    if ((tw.spirit || 0) > 0) { const a = Math.min(1, tw.spirit * 2), F = ['..Y..', '.YOY.', '.OYO.', 'OYWYO', 'ROWOR', '.RRR.'], C = { Y: '#fff070', O: '#ff8a1a', R: '#d8301a', W: '#ffffff' };
      for (let k = 0; k < 3; k++) { const q = time * 3 + k * Math.PI * 2 / 3, px = Math.round(rx + Math.cos(q) * 15) - 2, py = Math.round(ry + Math.sin(q) * 8 - 6), fl = Math.floor(time * 10 + k) % 2;
        glow(px + 2, py + 3, 5, '#ff7a2a', 0.3 * a); g.save(); g.globalAlpha = a; F.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.' && !(fl && y === 0)) { g.fillStyle = C[ch]; g.fillRect(px + x, py + y + (fl && y === 0 ? 1 : 0), 1, 1); } })); g.restore(); } }
    // 연속 베기: 차사 둘레에 도트 번개
    if ((tw.rapid || 0) > 0 && blink) { for (let k = 0; k < 3; k++) { let q = rnd(0, Math.PI * 2), px = rx + Math.cos(q) * 9, py = ry + Math.sin(q) * 10; for (let j = 0; j < 4; j++) { const nx = px + rnd(-4, 4), ny = py + rnd(-4, 4); pLine(px, py, nx, ny, j % 2 ? '#ffffff' : '#fff070', 1); px = nx; py = ny; } } }
    // 한 번 터지는 것들
    (tw.fx || []).forEach(e => { if (e.t < 0) return; const k = e.t / e.life, a = 1 - k; g.save();
      if (e.k === 'sweep') {   // 도트 초승달 낫날이 돌며 퍼짐 + 잔상
        for (let j = 3; j >= 0; j--) { const kk = Math.max(0, k - j * 0.05), r = 10 + kk * 75, st = e.a0 + kk * 7; g.globalAlpha = a * (1 - j * 0.22);
          pArc(rx, ry, r, r * 0.62, st, st + 2.2, '#5a3ad0', Math.max(1, Math.round(5 * (1 - kk)))); pArc(rx, ry, r, r * 0.62, st + 0.25, st + 1.95, j ? '#c8b8ff' : '#ffffff', Math.max(1, Math.round(2 * (1 - kk)))); } }
      if (e.k === 'slashhit') { g.globalAlpha = a; const L = 9 + k * 6; pLine(e.x - L, e.y - L * 0.5, e.x + L, e.y + L * 0.5, '#b8a8ff', 3); pLine(e.x - L, e.y - L * 0.5, e.x + L, e.y + L * 0.5, '#ffffff', 1); }
      if (e.k === 'xslash') { g.globalAlpha = a; pLine(e.x - 7, e.y - 7, e.x + 7, e.y + 7, '#fff070', 2); pLine(e.x + 7, e.y - 7, e.x - 7, e.y + 7, '#ffffff', 2); pd(e.x, e.y, '#ffffff', 3); }
      if (e.k === 'hexwave') { g.globalAlpha = a; const r = 10 + k * 40; pPoly(Array.from({ length: 6 }, (_, j) => [rx + Math.cos(j * Math.PI / 3) * r, ry + Math.sin(j * Math.PI / 3) * r * 0.8]), '#c8f4ff', k < 0.5 ? 2 : 1); }
      if (e.k === 'freezewave') { g.globalAlpha = a; pRing(W / 2, H * 0.5, k * W, 0.8, '#d8f0ff', k < 0.5 ? 3 : 2); }
      if (e.k === 'flash') { g.globalAlpha = a * (e.a || 0.6); g.fillStyle = e.col; g.fillRect(0, 0, W, H); }
      if (e.k === 'ball') { const q = Math.min(1, k * 1.05), px = lerp(e.x1, e.x2, q), py = lerp(e.y1, e.y2, q) - Math.sin(q * Math.PI) * (e.arc || 10); glow(px, py, 5, e.col, 0.45);
        for (let j = 3; j >= 1; j--) { const qq = Math.max(0, q - j * 0.07); pd(lerp(e.x1, e.x2, qq), lerp(e.y1, e.y2, qq) - Math.sin(qq * Math.PI) * (e.arc || 10), j > 1 ? '#d8301a' : e.col, 4 - j); } pd(px, py, e.col, 4); pd(px, py, '#fff070', 2); }
      if (e.k === 'pop') { g.globalAlpha = a; pRing(e.x, e.y, 2 + k * 9, 1, e.col, 2); pd(e.x, e.y, '#fff070', Math.max(1, Math.round(5 * a))); }
      if (e.k === 'boom') { const r = Math.round(6 + k * 34); glow(e.x, e.y, Math.round(r * 0.8), '#ff7a2a', 0.5 * a); g.globalAlpha = a; pDisc(e.x, e.y, Math.round(r * (1 - k) * 0.6), k < 0.25 ? '#ffffff' : '#ffb04a'); pDisc(e.x, e.y, Math.round(r * (1 - k) * 0.35), '#fff070'); pRing(e.x, e.y, r, 0.7, '#ffffff', k < 0.5 ? 3 : 2); pRing(e.x, e.y, r * 0.7, 0.7, '#ff5a2a', 2); }
      g.restore(); });
    twJoy();
  }

  // 적 그리기: 왼쪽을 볼 땐 뒤집고, 걸을 땐 아래쪽(다리)을 한 칸씩 엇갈리게, 떠다니는 귀신은 가는 쪽으로 살짝 기울임
  function twDrawFoe(im, x, y, flip, step, lean) {
    const h = im.height, w = im.width, cut = Math.round(h * 0.8);
    g.save(); if (flip) { g.translate(x * 2 + w, 0); g.scale(-1, 1); }
    if (lean) { g.translate(x + w / 2, y + h); g.transform(1, 0, -0.08 * lean * (flip ? -1 : 1), 1, 0, 0); g.translate(-(x + w / 2), -(y + h)); }
    if (step) { g.drawImage(im, 0, 0, w, cut, x, y, w, cut); g.drawImage(im, 0, cut, w, h - cut, x + step, y + cut, w, h - cut); }
    else g.drawImage(im, x, y);
    g.restore();
  }
  function twHurtNow() { shake = 3; for (let k = 0; k < 6; k++) parts.push({ x: reaper.x, y: reaper.y - 8, vx: rnd(-40, 40), vy: rnd(-40, 10), life: 0.4, max: 0.4, col: '#ff5a5a', g: 60 }); hooks.twHurt && hooks.twHurt(); }
  // 보스 패턴: 도깨비 대장(방망이 내려찍기 · 부채꼴 도깨비불 · 금화 비) · 천년 구미호(여우불 소용돌이 · 분신 · 세 갈래) · 저승왕(심판의 빛기둥 · 저승사자 소환 · 겹 고리)
  const TW_PAT = { gobking: ['smash', 'fan', 'smash', 'coins'], foxqueen: ['spiral', 'fan3', 'clones', 'spiral'], deathking: ['pillars', 'ring', 'summon', 'pillars'], raid: ['chase', 'wall', 'cross', 'flower', 'rows', 'pillars', 'chase', 'spiral', 'wall', 'ring'] };   // 팔열지옥 토벌 대장: 아주 어려운 패턴 (체력이 깎일수록 빨라지고 겹쳐 나옴)
  function twPattern(f, dt, rage) {
    if (f.spiral > 0) { f.spiral -= dt; f.sa = (f.sa || 0) + dt * 5.5; f.st2 = (f.st2 || 0) - dt; if (f.st2 <= 0) { f.st2 = 0.07; for (let k = 0; k < 2; k++) { const a = f.sa + k * Math.PI; tw.shots.push({ x: f.x, y: f.sy - f.h * 0.5, vx: Math.cos(a) * 46, vy: Math.sin(a) * 46, t: 0, col: '#ff6ad0' }); } } return; }
    f.pc -= dt; if (f.pc > 0) return;
    if (tw.raid || (tw.mug && f.boss)) { twRaidPat(f); return; }   // 토벌 대장 · 무간지옥 보스: 체력 단계마다 빨라지고 겹침
    const hard = tw.f >= 20, hell = tw.f >= 30, L = TW_PAT[f.pat], p = L[f.pi++ % L.length]; f.pc = hell ? (rage ? 0.85 : 1.35) : hard ? (rage ? 1.1 : 1.8) : (rage ? 1.6 : 2.5);   // 30층 저승왕: 가장 빠르게   // 20층부터: 더 자주 · 더 많이
    if (tw.mug) f.pc *= 0.85;   // 무간지옥: 더 자주
    twPatDo(f, p, rage, hard, hell);
  }
  // 토벌 대장: 체력 66% · 33% 아래로 갈수록 단계가 올라 더 빠르고, 마지막 단계는 패턴 두 개가 겹쳐 나옴
  function twRaidPat(f) {
    const r = f.hp / f.max, ph = r > 0.66 ? 0 : r > 0.33 ? 1 : 2, L = TW_PAT.raid;
    if (ph > (f.ph || 0)) { f.ph = ph; shake = 6; for (let k = 0; k < 30; k++) parts.push({ x: f.x + rnd(-14, 14), y: f.sy - f.h * rnd(0.1, 0.9), vx: rnd(-60, 60), vy: rnd(-80, 0), life: 0.7, max: 0.7, col: k % 2 ? '#ff3a1a' : '#ffd34a', g: 50 }); hooks.raidPhase && hooks.raidPhase(ph); }
    f.pc = [1.25, 0.95, 0.75][ph];
    twPatDo(f, L[f.pi++ % L.length], ph >= 1, true, true, ph);
    if (ph >= 2) twPatDo(f, L[(f.pi + 3) % L.length], true, true, true, ph);
  }
  function twPatDo(f, p, rage, hard, hell, ph = 0) {
    const fy = f.sy - f.h * 0.5, yTop = H * 0.2 + 12, yBot = H * 0.82;
    if (p === 'chase') { const n = 4 + ph; for (let k = 0; k < n; k++) setTimeout(() => { if (tw && !f.dead) tw.warns.push({ kind: 'circle', x: reaper.x + rnd(-6, 6), y: reaper.y - 6, r: 16 + ph * 2, t: 0, life: 0.62 }); }, k * 260); }
    if (p === 'wall') { const gap = rnd(20, W - 20), gw = 20 - ph * 2; for (let x = 6; x < W - 4; x += 7) if (Math.abs(x - gap) > gw / 2) tw.shots.push({ x, y: yTop - 4, vx: 0, vy: 44 + ph * 8, t: 0, col: '#ff5a2a' }); }
    if (p === 'rows') { const n = 2 + ph; for (let k = 0; k < n; k++) tw.warns.push({ kind: 'row', y: k === 0 ? reaper.y - 6 : rnd(yTop, yBot - 6), t: -k * 0.18, life: 0.85 }); }
    if (p === 'cross') { tw.warns.push({ kind: 'col', x: reaper.x, t: 0, life: 0.8 }); tw.warns.push({ kind: 'row', y: reaper.y - 6, t: 0, life: 0.8 }); if (ph) { tw.warns.push({ kind: 'col', x: reaper.x + (Math.random() < 0.5 ? -26 : 26), t: -0.3, life: 0.8 }); } }
    if (p === 'flower') { const n = 14 + ph * 4; twShoot({ x: f.x, y: fy }, false, n, 0, 36, '#ff6ad0'); setTimeout(() => { if (tw && !f.dead) twShoot({ x: f.x, y: fy }, false, n, 0, 30, '#ffd34a'); }, 300); f.spiral = 0.9 + ph * 0.4; }
    if (p === 'smash') { tw.warns.push({ kind: 'circle', x: reaper.x, y: reaper.y - 6, r: 18, t: 0, life: hard ? 0.8 : 0.95 }); if (rage || hard) tw.warns.push({ kind: 'circle', x: reaper.x + rnd(-30, 30), y: reaper.y - 6 + rnd(-10, 10), r: 18, t: -0.4, life: 0.95 }); }
    if (p === 'fan') twShoot({ x: f.x, y: fy }, true, rage ? 7 : 5, 0.24, 48, '#ffb040');
    if (p === 'fan3') { twShoot({ x: f.x, y: fy }, true, hard ? 5 : 3, 0.18, hard ? 64 : 56, '#ff6ad0'); if (hard) setTimeout(() => { if (tw && !f.dead) twShoot({ x: f.x, y: f.sy - f.h * 0.5 }, true, 5, 0.22, 60, '#ff9ae8'); }, 380); }
    if (p === 'coins') for (let k = 0; k < (rage ? 12 : 8); k++) tw.shots.push({ x: rnd(10, W - 10), y: H * 0.22 - k * 6, vx: 0, vy: rnd(40, 58), t: 0, col: '#ffd34a' });
    if (p === 'spiral') { f.spiral = (rage ? 2 : 1.4) * (hard ? 1.4 : 1); }
    if (p === 'clones' && !tw.foes.some(q => q.decoy && !q.dead)) [-1, 1].forEach(sd => { const c = { kind: 'art', id: 'foxqueen', z: 1, decoy: 1, hp: f.max * 0.05, max: f.max * 0.05, t: 0, flash: 0, fade: 0.5, x0: W / 2 + sd * 52, x: W / 2 + sd * 52, y: Math.round(H * 0.46), shoot: { every: 2.2, n: 1, sp: 44 }, cd: 1, name: '' }; tw.foes.push(c); });
    if (p === 'pillars') { const n = (rage ? 5 : 3) + (hard ? 2 : 0) + (hell ? 2 : 0); for (let k = 0; k < n; k++) tw.warns.push({ kind: 'col', x: k === 0 ? reaper.x : rnd(14, W - 14), t: 0, life: 1.0 }); }
    if (p === 'ring') { const n = hard ? 16 : 12; twShoot({ x: f.x, y: fy }, false, n, 0, 40, '#c88aff'); setTimeout(() => { if (tw && !f.dead) twShoot({ x: f.x, y: fy }, false, n, 0, 34, '#ff5a7a'); }, 420); if (hard) setTimeout(() => { if (tw && !f.dead) twShoot({ x: f.x, y: fy }, false, n, 0, 46, '#ffd34a'); }, 840); }
    if (p === 'summon' && tw.foes.filter(q => q.add && !q.dead).length < (hard ? 3 : 2)) for (let k = 0; k < (hard ? 3 : 2); k++) tw.foes.push({ kind: 'small', z: 1, small: 1, add: 1, hp: f.max * 0.04, max: f.max * 0.04, t: 0, flash: 0, fade: 0.5, x0: W * (0.2 + 0.3 * k), x: W * (0.2 + 0.3 * k), y: Math.round(H * 0.46), vx: rnd(-20, 20) || 10, vy: rnd(-8, 8), cd: 0 });
  }
  function twTarget() { return tw && tw.foes.find(q => !q.dead && q.main) || tw && tw.foes.find(q => !q.dead); }
  function twShoot(f, aimed, n, spread, sp, col) {
    const base = aimed ? Math.atan2(reaper.y - 10 - f.y, reaper.x - f.x) : 0;
    for (let k = 0; k < n; k++) { const a = aimed ? base + (k - (n - 1) / 2) * spread : k / n * Math.PI * 2 + time; tw.shots.push({ x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, col }); }
  }
  let arena = false, arenaC = null, arenaLamps = [], saved = null, fade = 0, office = false, officeTier = 0, staff = [], docsPos = null;
  let minions = [], souls = [], parts = [], flies = [], wraith = null, spawnT = 0, time = 0, shake = 0, pet = null, petData = null, ghosts = [];
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map(r => r.map(v => (v + 0.5) / 16));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * k));
  const lit = (a, f) => toHex(hex(a).map(v => v * f));
  const seeded = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const R = () => lay || REGIONS[region];
  const rectOn = x2 => (x, y, w, h, col) => { x2.fillStyle = col; x2.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const tileAt = (x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return tx < 0 || ty < 0 || tx >= TW || ty >= TH ? 9 : tiles[ty][tx]; };
  const walkable = (x, y) => { const t = tileAt(x, y); return t === 0 || t === 1 || t === 3 || t === 6; };
  function thatched(x2, x, y, w, far) {
    const rect = rectOn(x2), h = Math.round(w * 0.66), rh = Math.round(w * 0.3);
    rect(x + 2, y - h + rh - 1, w - 4, h - rh + 1, '#c9b894'); rect(x + 2, y - h + rh - 1, w - 4, 1, '#8a7a5a'); rect(x + 2, y - 1, w - 4, 1, '#6e604a');
    for (let i = 4; i < w - 4; i += 7) rect(x + i, y - h + rh, 1, h - rh, '#5a3a22');
    const wx = x + Math.round(w * 0.2), wy = y - h + rh + 2;
    rect(wx, wy, 7, 5, '#ffcf6a'); rect(wx + 3, wy, 1, 5, '#b07a2a'); rect(wx, wy + 2, 7, 1, '#b07a2a');
    rect(x + w - 11, y - 8, 6, 7, '#5a3a22'); rect(x + w - 10, y - 7, 4, 6, '#7a5232');
    for (let i = 0; i < rh; i++) { const ww = (w + 4) * Math.sqrt(1 - Math.pow(1 - i / rh, 2)); rect(x - 2 + (w + 4 - ww) / 2, y - h + i, ww, 1, i % 3 === 0 ? '#a07a3a' : i < 2 ? '#e0bf78' : '#c9a256'); }
    rect(x - 2, y - h + rh - 1, w + 4, 1, '#6e5226');
    for (let i = 1; i < 4; i++) rect(x + (w * i) / 4, y - h + 1, 1, rh - 2, '#8a6630');
    lanterns.push({ x: wx + 3, y: wy + 2, col: '#ffcf6a', r: 5, a: 0.18 });
  }
  function persimmon(x2, x, y) {
    const rect = rectOn(x2); rect(x - 1, y - 18, 3, 18, '#3a2a20'); rect(x - 5, y - 14, 4, 1, '#3a2a20'); rect(x + 2, y - 12, 4, 1, '#3a2a20');
    [[0, -22, 7], [-6, -17, 5], [6, -16, 5]].forEach(([dx, dy, r]) => { for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) rect(x + dx + xx, y + dy + yy, 1, 1, xx + yy < -r * 0.5 ? '#3a5a2a' : '#25401e'); });
    [[-3, -21], [2, -24], [4, -18], [-6, -16], [6, -14], [0, -18]].forEach(([dx, dy]) => rect(x + dx, y + dy, 2, 2, '#ff8a2a'));
  }
  function tent(x2, x, y, col, k = 1) {
    const r0 = rectOn(x2), rect = (dx, dy, w, h, c) => r0(x + dx * k, y + dy * k, Math.max(1, w * k), Math.max(1, h * k), c);
    rect(0, -16, 1, 16, '#3a2414'); rect(22, -16, 1, 16, '#3a2414');
    for (let i = 0; i < 5; i++) rect(-2 + i, -20 + i, 27 - i * 2, 1, i % 2 ? col : '#efe6d8');
    for (let q = 0; q < 27; q += 4) rect(-2 + q, -15, 2, 2, col);
    rect(1, -7, 21, 2, '#5a3a22'); rect(3, -9, 3, 2, '#e0a040'); rect(9, -10, 4, 3, '#60a0e0'); rect(16, -9, 3, 2, '#e05050');
  }
  function jars(x2, x, y) { const rect = rectOn(x2); [[0, 8], [7, 6], [12, 7]].forEach(([dx, h]) => { rect(x + dx, y - h, 6, h, '#5a3020'); rect(x + dx + 1, y - h, 1, h, '#7a4a30'); rect(x + dx - 1, y - h, 8, 1, '#3a1a10'); }); }
  function tree(x2, x, y) {
    const rect = rectOn(x2); rect(x - 2, y - 26, 5, 26, '#3a2a20'); rect(x - 2, y - 26, 1, 26, '#5a4030');
    [[0, -34, 11], [-8, -28, 8], [8, -27, 8], [-4, -40, 7], [6, -38, 7]].forEach(([dx, dy, r]) => { for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) rect(x + dx + xx, y + dy + yy, 1, 1, xx + yy < -r * 0.6 ? '#2f5a3a' : '#1e3d29'); });
    const cols = ['#e04050', '#f0c040', '#40a0e0', '#f0f0f0', '#50c060']; for (let i = 0; i < 9; i++) rect(x - 9 + i * 2, y - 24 + (i % 3), 1, 4 + (i % 3), cols[i % 5]); rect(x - 10, y - 25, 19, 1, '#d8c8a0');
  }
  function cairn(x2, x, y) { const rect = rectOn(x2); [[0, 0, 9], [-5, 0, 6], [5, 1, 6], [-2, -4, 7], [2, -8, 5], [0, -11, 3]].forEach(([dx, dy, w]) => { rect(x + dx - w / 2, y + dy - 4, w, 4, '#4a4a52'); rect(x + dx - w / 2, y + dy - 4, w, 1, '#6a6a76'); }); }
  function bamboo(x2, x, y, h, front) { const rect = rectOn(x2), c = front ? '#4a9a50' : '#2a5a34', j = front ? '#2a6a30' : '#1a3a22'; rect(x, y - h, 2, h, c); for (let k = 6; k < h; k += 8) rect(x - (k % 16 ? 0 : 2), y - k, 4, 1, j); if (front) rect(x + 2, y - h + 4, 3, 1, '#6aba60'); }
  function statue(x2, x, y) { const rect = rectOn(x2); rect(x, y - 14, 6, 14, '#5a6070'); rect(x + 1, y - 14, 1, 14, '#7a8090'); rect(x - 1, y - 17, 8, 3, '#4a5060'); rect(x + 1, y - 12, 1, 1, '#2a2e38'); rect(x + 4, y - 12, 1, 1, '#2a2e38'); rect(x - 1, y, 8, 1, '#3a3e48'); }
  function deadTree(x2, x, y) { const rect = rectOn(x2), c = '#3a3a44'; rect(x, y - 22, 2, 22, c); rect(x - 6, y - 16, 6, 1, c); rect(x - 6, y - 19, 1, 3, c); rect(x + 2, y - 13, 6, 1, c); rect(x + 7, y - 17, 1, 4, c); rect(x - 2, y - 24, 1, 3, c); }
  function hongsal(x2, cx, y) {
    const rect = rectOn(x2), w = 46, top = y - 40;
    rect(cx - w / 2, top, 3, 40, '#b02a2a'); rect(cx + w / 2 - 3, top, 3, 40, '#b02a2a'); rect(cx - w / 2 - 3, top + 6, w + 6, 3, '#b02a2a'); rect(cx - w / 2 - 3, top + 6, w + 6, 1, '#e05050');
    for (let i = -w / 2 + 4; i < w / 2 - 3; i += 3) { rect(cx + i, top - 4, 1, 10, '#b02a2a'); rect(cx + i, top - 5, 1, 1, '#f0c040'); }
    rect(cx - 3, top + 1, 6, 6, '#1a1a40'); rect(cx - 3, top + 1, 6, 3, '#c03030');
  }
  function stoneLamp(x2, x, y) { const rect = rectOn(x2); rect(x, y - 2, 8, 2, '#4a4048'); rect(x + 2, y - 10, 4, 8, '#5a5058'); rect(x - 1, y - 12, 10, 2, '#6a6070'); rect(x + 1, y - 17, 6, 5, '#5a5058'); rect(x + 2, y - 16, 4, 3, '#ffb040'); rect(x - 1, y - 19, 10, 2, '#6a6070'); }
  function cauldron(x2, x, y) {   // 맵 가마솥 (가마솥 젓기 창과 같은 디자인을 작게): 장작 · 불 · 다리 · 무쇠 몸통(띠 · 리벳) · 고리 · 붉은 혼탕
    const r = rectOn(x2), I = ['#0b090d', '#1d1922', '#28232e', '#353040', '#47414f', '#625a6a', '#867e8e'];
    r(x + 1, y - 3, 12, 2, '#5a3420'); r(x + 1, y - 3, 12, 1, '#8a5a34'); r(x + 3, y - 2, 9, 2, '#4a2a18'); r(x, y - 3, 1, 2, '#c89a5a'); r(x + 13, y - 2, 1, 2, '#c89a5a');   // 장작
    r(x + 3, y - 5, 2, 2, '#ff5a12'); r(x + 6, y - 6, 2, 3, '#ff5a12'); r(x + 9, y - 5, 2, 2, '#ff5a12'); r(x + 6, y - 5, 2, 2, '#ffb030'); r(x + 7, y - 4, 1, 1, '#fff2c8');   // 불
    r(x + 2, y - 7, 1, 3, I[0]); r(x + 11, y - 7, 1, 3, I[0]); r(x + 6, y - 6, 1, 1, I[1]);                                                                     // 다리
    [[2, 10], [1, 12], [0, 14], [0, 14], [0, 14], [1, 12], [2, 10]].forEach(([o, w], k) => { const yy = y - 14 + k; r(x + o, yy, w, 1, I[2]); r(x + o, yy, Math.max(1, Math.round(w * 0.3)), 1, I[k < 3 ? 5 : 4]); r(x + o + w - 3, yy, 3, 1, I[1]); r(x + o + 2, yy, 1, 1, k === 1 ? I[6] : I[k < 4 ? 5 : 3]); });   // 몸통 (왼쪽 하이라이트 · 오른쪽 그림자)
    r(x + 1, y - 7, 12, 1, '#5a2a1a');                                                                                                                       // 바닥 반사광
    r(x, y - 11, 14, 1, I[3]); [2, 5, 8, 11].forEach(k => r(x + k, y - 11, 1, 1, I[6]));                                                                    // 띠 + 리벳
    r(x - 2, y - 13, 2, 3, I[0]); r(x - 2, y - 12, 1, 1, I[5]); r(x + 14, y - 13, 2, 3, I[0]); r(x + 15, y - 12, 1, 1, I[4]);                                // 고리 손잡이
    r(x - 1, y - 16, 16, 2, I[4]); r(x - 1, y - 16, 16, 1, I[6]); r(x + 9, y - 16, 6, 1, I[3]);                                                             // 입구 테두리
    r(x + 1, y - 16, 12, 1, '#8c1420'); r(x + 2, y - 16, 4, 1, '#de4436'); r(x + 9, y - 16, 1, 1, '#f57a52');                                               // 혼탕
  }
  function rock(x2, x, y) { const rect = rectOn(x2); rect(x, y - 6, 12, 6, '#3a2420'); rect(x + 2, y - 10, 6, 4, '#4a2e28'); rect(x + 3, y - 10, 2, 1, '#6a4038'); rect(x + 8, y - 3, 3, 1, '#ff6a20'); }
  function palace(x2, cx, y) {
    const rect = rectOn(x2), w = 70;
    for (let i = 0; i < 4; i++) rect(cx - 14 + i * 2, y - 2 - i * 2, 28 - i * 4, 2, i % 2 ? '#5a4a52' : '#6a5a62');
    rect(cx - w / 2, y - 10, w, 2, '#4a3c44');
    for (let i = 0; i < 6; i++) { const px = cx - w / 2 + 5 + i * ((w - 10) / 5); rect(px - 1, y - 30, 3, 20, '#9a2a2a'); rect(px - 1, y - 30, 1, 20, '#c84040'); }
    rect(cx - 8, y - 26, 16, 16, '#3a1a1a'); rect(cx - 7, y - 25, 14, 15, '#ffcf6a');
    rect(cx - w / 2, y - 34, w, 4, '#2a6a5a'); for (let i = 0; i < w; i += 4) rect(cx - w / 2 + i, y - 33, 2, 2, '#e0a040');
    for (let i = 0; i < 12; i++) { const ww = w + 16 - i * 4 + (i < 3 ? (3 - i) * 2 : 0); rect(cx - ww / 2, y - 35 - i, ww, 1, i === 0 ? '#14101c' : i % 2 ? '#2a2236' : '#342a44'); }
    rect(cx - 7, y - 44, 14, 6, '#1a1020'); rect(cx - 6, y - 43, 12, 4, '#e0b040');
    lanterns.push({ x: cx, y: y - 18, col: '#ffcf6a', r: 12, a: 0.2 });
  }
  // ---------- 맵 만들기 ----------
  // 타일: 0 풀 · 1 길 · 2 물 · 3 다리 · 4 밭흙
  function genTiles() {
    if (lay) { genNew(); return; }
    const P = R(), rr = seeded(13 + region);
    tiles = Array.from({ length: TH }, () => Array(TW).fill(0));
    for (let x = 0; x < TW; x++) { tiles[14][x] = 1; tiles[15][x] = 1; }
    for (let y = 0; y < TH; y++) { tiles[y][12] = 1; tiles[y][13] = 1; }
    for (let y = 12; y <= 17; y++) for (let x = 10; x <= 15; x++) if (Math.hypot(x - 12.5, y - 14.5) < 3.2) tiles[y][x] = 1;
    // 연못 (왼쪽 아래) / 삼도천은 강
    if (P.river) { for (let x = 0; x < TW; x++) for (let y = 20; y <= 22; y++) tiles[y][x] = (x === 12 || x === 13) ? 3 : 2; }
    else for (let y = 22; y < TH; y++) for (let x = 0; x < 9; x++) if (Math.hypot((x - 3.5) / 1.3, y - 26.5) < 3.3) tiles[y][x] = 2;
    for (let y = 19; y <= 24; y++) for (let x = 17; x <= 23; x++) tiles[y][x] = 4;
  }
  function bakeGround() {
    const P = R(), c = document.createElement('canvas'); c.width = MW; c.height = MH;
    const x2 = c.getContext('2d'), im = x2.createImageData(MW, MH), d = im.data;
    const set = (x, y, col) => { const i = (y * MW + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; };
    const gBase = lit(mix(P.ground[2], P.tuft, 0.55), 1.5), G = P.gc ? P.gc.map(hex) : [hex(lit(gBase, 0.84)), hex(gBase), hex(lit(gBase, 1.12)), hex(lit(P.tuft, 1.6))];
    const pa = [hex(lit(P.path[1], 1.6)), hex(lit(P.path[1], 1.4)), hex(lit(P.path[0], 1.3))];
    const wv = P.id === 'hell' ? ['#7a1a08', '#c83a10', '#ff8a30'].map(hex) : (P.water || P.river || ['#1a2a5a', '#24407a', '#5a7ac0']).map(hex);
    const pv = (P.pave || ['#3a3440', '#2a2430', '#54485a']).map(c => hex(lit(c, 1.25))), rk = (P.rock || ['#3a3440', '#24202a', '#5a5262']).map(c => hex(lit(c, 1.2)));
    const soil = ['#4a3220', '#5e4028', '#3a2616'].map(hex), plank = ['#6a4a2a', '#8a6038', '#4a321a'].map(hex);
    const rr = seeded(71 + region);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const tx = (x / T) | 0, ty = (y / T) | 0, t = tiles[ty][tx], b = BAYER[y & 3][x & 3];
      const n = Math.sin(x * 0.11 + y * 0.07) * 0.5 + Math.sin(x * 0.031 - y * 0.05) * 0.5;
      if (t === 0) set(x, y, G[n + b * 0.8 > 0.9 ? 2 : n + b * 0.8 < -0.3 ? 0 : 1]);
      else if (t === 1) {
        // 길 가장자리는 풀과 섞이게
        const lx = x % T, ly = y % T, near = (dx, dy) => { const t2 = (tiles[ty + dy] || [])[tx + dx]; return t2 === 0; };
        const edge = (lx < 3 && near(-1, 0)) || (lx > 12 && near(1, 0)) || (ly < 3 && near(0, -1)) || (ly > 12 && near(0, 1));
        set(x, y, edge && b < 0.45 ? G[1] : pa[b > 0.88 ? 0 : b < 0.1 ? 2 : 1]);
      } else if (t === 2) set(x, y, wv[(Math.sin(x * 0.4 + y * 0.9) > 0.8) ? 2 : b > 0.55 ? 1 : 0]);
      else if (t === 3) set(x, y, plank[(y % 4 === 0) ? 2 : (x % 16 === 0 ? 2 : (b > 0.7 ? 1 : 0))]);
      else if (t === 4) set(x, y, soil[(y % 6 === 0) ? 2 : b > 0.7 ? 1 : 0]);
      else if (t === 6) { const ox = (y >> 3) % 2 ? 4 : 0, lx = (x + ox) & 7, ly = y & 7; set(x, y, lx === 0 || ly === 0 ? pv[1] : lx === 1 || ly === 1 ? pv[2] : b > 0.85 ? pv[2] : pv[0]); }
      else if (t === 5) { const up = (tiles[ty - 1] || [])[tx] !== 5, dn = (tiles[ty + 1] || [])[tx] !== 5, ly = y % T; set(x, y, up && ly < 3 ? rk[2] : dn && ly > 9 ? (x % 3 ? rk[1] : hex(lit(P.rock ? P.rock[1] : '#24202a', 0.8))) : b > 0.8 ? rk[2] : b < 0.15 ? rk[1] : rk[0]); }
    }
    // 풀포기 · 꽃
    const fl = ['#e8f0ff', '#ffd0e0', '#ffe08a', '#a8c8ff'].map(hex);
    for (let k = 0; k < 260; k++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (tileAt(x, y) !== 0) continue; if (rr() < 0.35) set(x, y, fl[(rr() * 4) | 0]); else { set(x, y, G[3]); if (y > 0) set(x, y - 1, G[3]); if (x > 0 && y > 1) set(x - 1, y - 1, G[3]); } }
    // 물가 테두리
    for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) if (tileAt(x, y) === 2 && tileAt(x, y - 1) !== 2 && tileAt(x, y - 1) !== 3) set(x, y, hex(lit(P.path[0], 0.8)));
    im.data.set(d); x2.putImageData(im, 0, 0);
    // 꽃밭 울타리
    const rect = rectOn(x2), fx0 = gdn[0] * T - 2, fy0 = gdn[1] * T - 3, fw = 7 * T + 4, fh = 6 * T + 4;
    for (let x = fx0; x <= fx0 + fw; x += 6) { rect(x, fy0 - 4, 2, 6, '#7a5232'); rect(x, fy0 + fh - 4, 2, 6, '#7a5232'); }
    for (let y = fy0; y <= fy0 + fh; y += 6) { rect(fx0, y, 2, 4, '#7a5232'); rect(fx0 + fw, y, 2, 4, '#7a5232'); }
    rect(fx0, fy0 - 2, fw, 1, '#5a3a22'); rect(fx0, fy0 + fh - 2, fw, 1, '#5a3a22');
    if (lay) groundDeco(x2, rect, seeded(17 + region));
    return c;
  }
  // 건물 · 소품을 각자의 캔버스로 굽고 (x,y=발밑 중앙) 위치에 세움
  function makeObj(w, h, draw, x, y, id) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x2 = c.getContext('2d');
    const before = lanterns.length; draw(x2, w, h);
    const ox = x - w / 2, oy = y - h;
    for (let k = before; k < lanterns.length; k++) { lanterns[k].x += ox; lanterns[k].y += oy; }
    const o = { img: c, x: ox, y: oy, base: y, id }; objs.push(o); return o;
  }
  function lampPost(x, y, gold) { makeObj(8, 26, (x2) => { rectOn(x2)(3, 8, 1, 18, '#3a2414'); x2.drawImage(SP.lantern(gold ? 2 : 1), 0, 0); }, x, y); lanterns.push({ x, y: y - 21, col: gold ? '#ffcf6a' : '#ff8a6a', r: 9, a: 0.25 }); }
  // 겨울 이벤트 기간: 맵의 나무를 모두 크리스마스 트리로 (눈 쌓인 가지 · 장식 구슬 · 꼭대기 별 · 반짝이는 전구)
  let xmas = false, ny = false;   // ny: 새해 이벤트 (떡국상)
  function xmasTree(x, y, big) {
    // 나무마다 위치로 정해지는 무작위 값 → 크기 · 층 수 · 잎 색 · 장식(구슬/리본/전구줄) · 별 색 · 눈 양이 조금씩 다름 (같은 자리는 늘 같은 모양)
    let sd = Math.floor(x * 73.1 + y * 19.7) >>> 0; const rr = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const size = big ? (rr() < 0.5 ? 2 : 1) : (rr() < 0.35 ? 1 : 0);               // 0 작음 · 1 보통 · 2 큼
    const w = [18, 22, 28][size], h = [26, 32, 40][size], cx = Math.floor(w / 2), lights = [];
    const greens = [['#1f5a34', '#2f7a44', '#164428'], ['#24543e', '#357a5a', '#173a2c'], ['#2a6030', '#3f8a3e', '#1a4020'], ['#1c4a40', '#2c6a5a', '#123630']][Math.floor(rr() * 4)];
    const deco = Math.floor(rr() * 3);                                              // 0 구슬 · 1 리본 · 2 전구줄
    const star = ['#ffd34a', '#f4f4ff', '#ff6a6a'][Math.floor(rr() * 3)];
    const snowy = rr() < 0.6, nT = size === 0 ? 3 : (rr() < 0.5 ? 3 : 4), lean = rr() < 0.3 ? (rr() < 0.5 ? -1 : 1) : 0;
    const o = makeObj(w, h, (x2) => {
      const r = rectOn(x2), [G1, G2, G3] = greens, SN = '#f4f9ff';
      r(cx - 1 - (size > 0), h - 5, 2 + 2 * (size > 0), 5, '#4a2e1c'); r(cx - 1 - (size > 0), h - 5, 1, 5, '#6a4630');   // 줄기
      if (rr() < 0.5) { r(cx + 3, h - 4, 4, 3, ['#c83a3a', '#3a6ac8', '#e0b040'][Math.floor(rr() * 3)]); r(cx + 4, h - 4, 1, 3, '#fff6c0'); r(cx + 3, h - 3, 4, 1, '#fff6c0'); } // 선물 상자
      const th = [6, 8, 10][size], base = h - 6, step = Math.round(th * 0.72), maxW = [8, 10, 12][size];
      const tiers = Array.from({ length: nT }, (_, i) => [base - i * step, Math.max(3, Math.round(maxW * (1 - i / (nT + 0.6))))]);
      tiers.forEach(([by, hw], ti) => {
        const off = lean * Math.min(ti, 2) * 0.5;
        for (let k = 0; k < th; k++) { const ww = Math.max(1, Math.round(hw * (k + 1) / th)); const xx = Math.round(cx - ww + off); r(xx, by - th + k + 1, ww * 2, 1, k === th - 1 ? G3 : G1); r(xx, by - th + k + 1, Math.max(1, Math.round(ww * 0.55)), 1, G2); }
        if (snowy) { r(Math.round(cx - hw + off), by, hw * 2, 1, SN); if (hw > 3) r(Math.round(cx - hw + 2 + off), by - 1, Math.max(2, hw - 3), 1, SN); }
        else if (rr() < 0.5) r(Math.round(cx - hw + 1 + off), by, 2, 1, SN);
        if (deco === 1 && hw > 3) for (let k = 0; k < hw * 2 - 2; k++) r(Math.round(cx - hw + 1 + k + off), by - 2 - Math.round(k * 0.25) % 2, 1, 1, '#d83a4a');   // 빨간 리본
        if (deco === 2) for (let k = 0; k < hw * 2 - 2; k += 2) lights.push([Math.round(cx - hw + 1 + k + off), by - 2, (k / 2 + ti) % 4]);                   // 전구줄
        else [[-hw + 2, -2], [hw - 3, -3], [-1, -Math.min(5, th - 2)]].forEach(([dx, dy], j) => { const lx = Math.round(cx + dx + off); if (lx > 1 && lx < w - 2) { if (deco === 0 && j < 2) { r(lx, by + dy, 2, 2, ['#e04050', '#f0c040', '#5ab0ff', '#c070ff'][(ti + j) % 4]); r(lx, by + dy, 1, 1, '#ffffff'); } else lights.push([lx, by + dy, (ti + j) % 4]); } });
      });
      const top = tiers[nT - 1][0] - th + 1, sx = Math.round(cx + lean * 1);
      r(sx - 1, top - 2, 2, 3, star); r(sx - 2, top - 1, 4, 1, star); r(sx, top - 3, 1, 1, '#ffffff');   // 꼭대기 별
      if (snowy) r(cx - 5, h - 2, 10, 2, 'rgba(244,249,255,0.85)');                                       // 발밑 눈
    }, x, y);
    if (o) { o.xmas = lights; o.prop = 'tree'; }
    return o;
  }
  // 나루 소품: 수양버들 · 나룻배(푸른 등) · 갈대
  function willow(x2, w, h, seed) {
    const r = rectOn(x2), rr = seeded(seed), cx = Math.floor(w / 2), L = ['#1e4a44', '#2a6458', '#3a806a', '#163a36'];
    r(cx - 1, h - 14, 3, 14, '#3a3026'); r(cx - 1, h - 14, 1, 14, '#5a4a3a'); r(cx + 1, h - 3, 2, 3, '#3a3026'); r(cx - 3, h - 2, 2, 2, '#3a3026');
    for (let yy = -5; yy <= 5; yy++) for (let xx = -9; xx <= 9; xx++) if ((xx * xx) / 81 + (yy * yy) / 25 <= 1) r(cx + xx, 9 + yy, 1, 1, yy < -2 ? L[2] : xx + yy > 5 ? L[3] : L[1]);
    for (let k = -8; k <= 8; k += 2) { const len = 10 + Math.round(rr() * 12) - Math.abs(k) * 0.6, sw = k < 0 ? -1 : 1; for (let j = 0; j < len; j++) r(cx + k + (j > len * 0.6 ? sw : 0), 12 + j, 1, 1, j % 5 === 4 ? L[2] : (k + j) % 3 ? L[0] : L[1]); }
  }
  function ferry(x2, w, h) {
    const r = rectOn(x2);
    r(2, h - 6, w - 4, 1, '#5a4030'); r(1, h - 5, w - 2, 2, '#3e2c20'); r(3, h - 3, w - 6, 2, '#2a1e16'); r(0, h - 7, 3, 2, '#5a4030'); r(w - 3, h - 7, 3, 2, '#5a4030');
    for (let i = 5; i < w - 5; i += 4) r(i, h - 5, 1, 2, '#2a1e16');
    r(w - 7, 2, 1, h - 8, '#4a3828'); r(w - 9, 2, 3, 1, '#4a3828'); r(w - 9, 3, 1, 1, '#3a2a20'); r(w - 10, 4, 3, 4, '#1a3a48'); r(w - 9, 5, 1, 2, '#9ae8ff');
  }
  function reeds(x2, w, h, seed) { const r = rectOn(x2), rr = seeded(seed); for (let i = 1; i < w - 1; i += 2) { const hh = 6 + Math.round(rr() * (h - 8)), lean = rr() < 0.5 ? 0 : 1; r(i, h - hh, 1, hh - 2, i % 4 ? '#3a6a5a' : '#2a5248'); r(i + lean, h - hh - 2, 1, 3, '#8a7a5a'); r(i, h - 2, 1, 2, '#2a4a40'); } }
  function treeObj(x, y, kindT) {
    if (xmas) return xmasTree(x, y, kindT === 'round' || kindT === 'pers');
    if (kindT === 'willow') return makeObj(22, 36, (x2, w, h) => willow(x2, w, h, Math.floor(x * 7 + y * 3)), x, y);
    if (kindT === 'bamboo') return makeObj(14, 46, (x2) => { for (let k = 0; k < 3; k++) bamboo(x2, 2 + k * 4, 46, 30 + k * 5, k === 1); }, x, y);
    if (kindT === 'dead') return makeObj(18, 26, (x2) => deadTree(x2, 8, 25), x, y);
    if (kindT === 'pers') return makeObj(20, 30, (x2) => persimmon(x2, 10, 29), x, y);
    if (kindT === 'snowpine') return makeObj(24, 36, (x2, w, h) => snowPine(x2, w, h), x, y);
    if (kindT === 'black') return makeObj(18, 28, (x2, w, h) => blackTree(x2, w, h, Math.floor(x * 7 + y * 3)), x, y);
    if (kindT === 'blossom') return makeObj(24, 30, (x2, w, h) => blossomTree(x2, w, h, Math.floor(x * 7 + y * 3)), x, y);
    // 둥근 나무
    return makeObj(24, 30, (x2) => {
      const rect = rectOn(x2), c1 = mix(R().mt[1], '#2f6a3a', 0.6), c2 = lit(c1, 1.35), c3 = lit(c1, 0.7);
      rect(10, 18, 4, 12, '#3a2a20'); rect(10, 18, 1, 12, '#5a4030');
      [[12, 11, 9], [6, 15, 6], [18, 15, 6], [9, 7, 5], [15, 7, 5]].forEach(([cx, cy, r]) => { for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) rect(cx + xx, cy + yy, 1, 1, xx + yy < -r * 0.5 ? c2 : xx + yy > r * 0.6 ? c3 : c1); });
      rect(4, 22, 16, 1, 'rgba(0,0,0,0)');
    }, x, y);
  }
  function build() {
    if (lay) { buildNew(); return; }
    gdn = [17, 19];
    const P = R(); objs = []; lanterns = [];
    genTiles(); groundC = bakeGround();
    const tp = (tx, ty) => [tx * T, ty * T];
    // 근거지 건물
    const [tvx, tvy] = tp(6, 11.5); makeObj(64, 46, (x2) => { thatched(x2, 4, 44, 56, false); const r = rectOn(x2); r(58, 10, 1, 34, '#3a2414'); r(52, 10, 6, 8, '#e04040'); r(53, 11, 4, 1, '#fff'); }, tvx, tvy, 'tavern');
    const [bdx, bdy] = tp(10.5, 11.5); makeObj(20, 24, (x2) => { const r = rectOn(x2); r(1, 4, 2, 20, '#5a3a22'); r(17, 4, 2, 20, '#5a3a22'); r(0, 2, 20, 2, '#3a2414'); r(2, 5, 16, 11, '#7a5232'); r(3, 6, 5, 4, '#efe6d8'); r(9, 7, 6, 3, '#efe6d8'); r(4, 11, 6, 3, '#efe6d8'); r(12, 11, 3, 3, '#ffd34a'); }, bdx, bdy, 'board');
    const [stx, sty] = tp(17, 11.5); makeObj(40, 32, (x2) => tent(x2, 6, 31, '#7a4ab0', 1.25), stx, sty, 'stall');
    const [mdx, mdy] = tp(22, 11.5); makeObj(26, 28, (x2) => { const r = rectOn(x2); r(1, 2, 1, 26, '#3a2414'); r(24, 2, 1, 26, '#3a2414'); ['#e04050', '#3a7ae0', '#f0c040', '#f0f0f0', '#40a060'].forEach((c, i) => r(2 + i * 4.5, 3, 4, 7, c)); r(1, 2, 24, 1, '#d8c8a0'); r(4, 20, 18, 3, '#8a2a2a'); r(6, 17, 1, 3, '#f0f0f0'); r(6, 16, 1, 1, '#ffd34a'); r(19, 17, 1, 3, '#f0f0f0'); r(19, 16, 1, 1, '#ffd34a'); }, mdx, mdy, 'mudang');
    lanterns.push({ x: mdx - 7, y: mdy - 12, col: '#ffcf6a', r: 5, a: 0.3 }, { x: mdx + 6, y: mdy - 12, col: '#ffcf6a', r: 5, a: 0.3 });
    const [shx, shy] = tp(4, 18.5); makeObj(30, 26, (x2) => { cairn(x2, 8, 25); const r = rectOn(x2); r(14, 8, 14, 2, '#3a2a40'); r(15, 10, 12, 14, '#7a2a2a'); r(18, 13, 6, 8, '#2a1a1a'); r(20, 16, 2, 2, '#ffd34a'); }, shx, shy, 'shrine');
    lanterns.push({ x: shx + 6, y: shy - 9, col: '#ffd34a', r: 6, a: 0.3 });
    const [slx, sly] = tp(8, 18.5); makeObj(12, 26, (x2) => { const r = rectOn(x2); r(0, 22, 12, 4, '#4a4a56'); r(3, 4, 6, 18, '#6a6a78'); r(4, 4, 1, 18, '#8a8a98'); r(2, 2, 8, 2, '#5a5a66'); r(5, 8, 2, 2, '#7fd0ff'); r(5, 12, 2, 1, '#7fd0ff'); r(5, 15, 2, 1, '#7fd0ff'); }, slx, sly, 'stele');
    lanterns.push({ x: slx, y: sly - 14, col: '#7fd0ff', r: 8, a: 0.25 });
    const [gtx, gty] = tp(12.5, 28.6); makeObj(40, 40, (x2) => { const r = rectOn(x2); r(4, 6, 3, 34, '#a02a2a'); r(33, 6, 3, 34, '#a02a2a'); r(0, 6, 40, 3, '#a02a2a'); r(0, 6, 40, 1, '#e05050'); for (let i = 6; i < 34; i += 3) r(i, 0, 1, 7, '#a02a2a'); r(17, 1, 6, 5, '#1a1a40'); r(17, 1, 6, 2, '#c03030'); }, gtx, gty, 'gate');
    lanterns.push({ x: gtx - 14, y: gty - 30, col: '#ff8a6a', r: 7, a: 0.25 }, { x: gtx + 14, y: gty - 30, col: '#ff8a6a', r: 7, a: 0.25 });
    const [ofx, ofy] = tp(12.5, 7.6); makeObj(56, 40, (x2) => { const r = rectOn(x2);
      r(2, 34, 52, 6, '#4a3c44'); r(4, 32, 48, 2, '#6a5a62');
      for (let i = 0; i < 4; i++) { const px = 8 + i * 13; r(px, 16, 3, 16, '#9a2a2a'); r(px, 16, 1, 16, '#c84040'); }
      r(22, 20, 12, 12, '#3a1a1a'); r(23, 21, 10, 11, '#ffcf6a'); r(28, 21, 1, 11, '#b07a2a');
      r(6, 13, 44, 3, '#2a6a5a'); for (let i = 0; i < 44; i += 4) r(6 + i, 14, 2, 1, '#e0a040');
      for (let i = 0; i < 9; i++) { const ww = 56 - i * 4 + (i < 2 ? 4 : 0); r(28 - ww / 2, 12 - i, ww, 1, i === 0 ? '#14101c' : i % 2 ? '#2a2236' : '#342a44'); }
      r(21, 1, 14, 5, '#1a1020'); r(22, 2, 12, 3, '#e0b040');
    }, ofx, ofy, 'office');
    lanterns.push({ x: ofx, y: ofy - 14, col: '#ffcf6a', r: 10, a: 0.22 });
    // 다른 장소로 가는 입구: 가로 길 오른쪽 끝 = 저승 뒷산 산길 (돌계단 · 장승) · 왼쪽 끝 = 팔열지옥 골짜기 (붉은 균열 · 해골 문)
    const mgx = MW - 54, mgy = 16 * T; /* 오른쪽 세로 버튼 줄에 가리지 않게 안쪽으로 */ makeObj(30, 40, (x2) => { const r = rectOn(x2); for (let i = 0; i < 5; i++) { r(6 + i * 2, 34 - i * 6, 20 - i * 2, 4, '#7a7468'); r(6 + i * 2, 34 - i * 6, 20 - i * 2, 1, '#a8a294'); }
      x2.drawImage(SP.jangseung(), 0, 14); r(22, 4, 8, 3, '#3a2414'); r(25, 7, 2, 12, '#5a3a22'); r(23, 5, 6, 1, '#e0b040'); }, mgx, mgy, 'mtgate');
    const hgx = 34, hgy = 16 * T; makeObj(30, 40, (x2) => { const r = rectOn(x2); r(2, 6, 4, 34, '#2a1210'); r(24, 6, 4, 34, '#2a1210'); r(0, 4, 30, 4, '#3a1410');
      for (let y = 9; y < 38; y++) { const ww = Math.round(4 + Math.sin(y * 0.5) * 2); r(15 - ww / 2, y, ww, 1, y % 3 ? '#d8300c' : '#ffb03a'); }
      [4, 12, 20].forEach(x => { r(x, 0, 5, 4, '#e8dcc8'); r(x + 1, 1, 1, 1, '#1a0a0a'); r(x + 3, 1, 1, 1, '#1a0a0a'); }); lanterns.push({ x: 15, y: 22, col: '#ff4a20', r: 9, a: 0.3 }); }, hgx, hgy, 'hellgate');
    POIS = [
      { id: 'office', x: ofx - 28, y: ofy - 40, w: 56, h: 40 },
      { id: 'tavern', x: tvx - 30, y: tvy - 44, w: 60, h: 44 }, { id: 'board', x: bdx - 10, y: bdy - 22, w: 20, h: 22 },
      { id: 'stall', x: stx - 18, y: sty - 30, w: 36, h: 30 }, { id: 'stele', x: slx - 6, y: sly - 26, w: 12, h: 26 },
      { id: 'garden', x: 17 * T, y: 19 * T, w: 7 * T, h: 6 * T }, { id: 'gate', x: gtx - 20, y: gty - 40, w: 40, h: 40 },
      { id: 'shrine', x: shx - 15, y: shy - 26, w: 30, h: 26 }, { id: 'mudang', x: mdx - 13, y: mdy - 28, w: 26, h: 28 },
      { id: 'mtgate', x: mgx - 15, y: mgy - 40, w: 30, h: 40 }, { id: 'hellgate', x: hgx - 15, y: hgy - 40, w: 30, h: 40 },
    ];
    PLOTS = [0, 1, 2, 3, 4, 5].map(i => ({ x: 18.5 * T + (i % 3) * 2 * T, y: 21.2 * T + Math.floor(i / 3) * 2.4 * T }));
    NPCS = [
      { id: 'jumo', x: tvx - 12, y: tvy + 10 }, { id: 'elder', x: bdx + 2, y: bdy + 10, face: -1 }, { id: 'gob', x: stx, y: sty + 10, face: -1, cond: 'merchant' },
      { id: 'mudang', x: mdx, y: mdy + 10 }, { id: 'kkachi', x: bdx, y: bdy - 22, perch: 1 },
      { id: 'sansin', x: shx + 2, y: shy + 10 }, { id: 'judge', x: gtx + 30, y: gty - 2, face: -1 }, { id: 'boat', x: gtx - 30, y: gty - 2 },
      { id: 'santa', x: stx - 22, y: sty - 44, cond: 'xmas', lx: stx }, { id: 'deer', x: stx + 10, y: sty - 44, cond: 'xmas' },
      { id: 'ddeok', x: stx, y: sty - 44, cond: 'ny' },   // 새해 이벤트 기간에만: 떡국상 (산타 자리)   // 산타와 1픽셀 간격   // 노점 바로 위에 나란히   // 겨울 이벤트 기간에만: 산타 · 순록
      R().river ? { id: 'fisher', x: 8 * T, y: 19.6 * T } : { id: 'fisher', x: 8.6 * T, y: 26 * T, face: -1 },   // 낚시꾼: 연못가 (삼도천은 강둑)
    ];
    // 길가 등불
    for (let x = 2; x < TW - 1; x += 5) if (Math.abs(x - 12.5) > 3) lampPost(x * T + 8, 13.6 * T, region >= 7);
    // 지역 장식: 가장자리 나무 + 지역 소품
    const rr = seeded(5 + region * 11), busy = (x, y) => objs.some(o => Math.abs(o.base - y) < 22 && x > o.x - 8 && x < o.x + o.img.width + 8) || !walkable(x, y) || (x > 17 * T - 10 && x < 24 * T + 10 && y > 19 * T - 10 && y < 25 * T + 10);
    const treeKind = { village: 'pers', bamboo: 'bamboo', field: 'dead', hell: 'dead' }[P.id] || 'round';
    for (let k = 0; k < 70; k++) {
      const edge = rr(), x = edge < 0.5 ? rr() * MW : (edge < 0.75 ? rr() * 2.2 * T : MW - rr() * 2.2 * T), y = edge < 0.5 ? (rr() < 0.6 ? 1.6 * T + rr() * 1.4 * T : MH - rr() * 1.2 * T) : rr() * MH;
      if (y < 20 || busy(x, y)) continue;
      const to = treeObj(x, y, rr() < 0.75 ? treeKind : 'round'); if (to) { to.prop = 'tree'; to.key = `t${region}_${k}`; }
    }
    let pk = 0;
    const place = (n, fn, kindP) => { for (let k = 0, m = 0; k < 80 && m < n; k++) { const x = (2 + rr() * (TW - 4)) * T, y = (4 + rr() * (TH - 7)) * T; if (busy(x, y) || tileAt(x, y) !== 0) continue; const before = objs.length; fn(x, y); const o = objs[before]; if (o && kindP) { o.prop = kindP; o.key = `${kindP}${region}_${pk++}`; } m++; } };
    if (P.id === 'village') place(3, (x, y) => makeObj(10, 24, (x2) => x2.drawImage(SP.jangseung(), 0, 1), x, y), 'jangseung');
    if (P.id === 'market') place(3, (x, y) => makeObj(24, 12, (x2) => jars(x2, 3, 11), x, y), 'jars');
    if (P.id === 'pass') { place(2, (x, y) => makeObj(16, 18, (x2) => cairn(x2, 8, 17), x, y), 'cairn'); place(1, (x, y) => xmas ? xmasTree(x, y, true) : makeObj(26, 46, (x2) => tree(x2, 12, 45), x, y), 'tree'); }
    if (P.id === 'field') place(4, (x, y) => makeObj(10, 20, (x2) => statue(x2, 2, 19), x, y), 'statue');
    if (P.id === 'gate') place(4, (x, y) => { makeObj(12, 22, (x2) => stoneLamp(x2, 2, 21), x, y); }, 'lamp');
    if (P.id === 'hell') place(4, (x, y) => { makeObj(18, 18, (x2) => cauldron(x2, 2, 17), x, y); lanterns.push({ x, y: y - 8, col: '#ff7a20', r: 9, a: 0.3 }); }, 'cauldron');
    if (P.id === 'palace') place(4, (x, y) => { makeObj(12, 22, (x2) => stoneLamp(x2, 2, 21), x, y); }, 'lamp');
    // (지역 소품은 아래에서 살펴보기 대상이 된다)
    if (P.id === 'river') place(2, (x, y) => makeObj(24, 10, (x2) => x2.drawImage(SP.boat(), 1, 1), x, y), 'boat');
  }

  // ===== 지역 대개편 (BAL.mapsOn): 새 지형 · 건물 자리 · 소품 =====
  let lay = null, gdn = [17, 19], waterT = [];   // lay: 지금 지역의 새 디자인 (null = 원래 지역) · gdn: 꽃밭 왼쪽 위 칸 · waterT: 물 칸 (물결 그리기용)
  const layCache = {};
  function layFor(i) { const L = regionLay(i, rbTier); if (!L) return null; const k = i + ':' + L.key; return layCache[k] || (layCache[k] = Object.assign({}, REGIONS[i], L)); }
  function genNew() {
    const L = lay; tiles = Array.from({ length: TH }, () => Array(TW).fill(0));
    const put = (x, y, t) => { if (x >= 0 && y >= 0 && x < TW && y < TH) tiles[y][x] = t; };
    const G = {
      rect(x0, y0, x1, y1, t, ifT, elseT) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (y < 0 || x < 0 || y >= TH || x >= TW) continue; put(x, y, ifT != null && tiles[y][x] === ifT ? elseT : t); } },
      disc(cx, cy, rx, ry, t) { for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) put(x, y, t); },
      ring(cx, cy, rx, ry, w, t) { for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const d = Math.sqrt(((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2); if (Math.abs(d - 1) <= w * 0.5) put(x, y, t); } },
      swap(x0, y0, x1, y1, from, to) { for (let y = Math.max(0, y0); y <= Math.min(TH - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(TW - 1, x1); x++) if (tiles[y][x] === from) tiles[y][x] = to; },
      path(pts, w, t) { for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 3); for (let k = 0; k <= n; k++) { const px = lerp(x1, x2, k / n), py = lerp(y1, y2, k / n); for (let y = Math.floor(py - w - 1); y <= py + w + 1; y++) for (let x = Math.floor(px - w - 1); x <= px + w + 1; x++) if (Math.hypot(x + 0.5 - px, y + 0.5 - py) <= w) put(x, y, t); } } },
    };
    L.gen(G);
    for (let y = gdn[1]; y < gdn[1] + 6; y++) for (let x = gdn[0]; x < gdn[0] + 7; x++) put(x, y, 4);
    waterT = []; for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) if (tiles[y][x] === 2) waterT.push([x, y]);
  }
  // 땅 위 무늬 (지역마다): 연잎 · 억새 · 금 간 바닥 · 수로 돌 테두리 …
  function groundDeco(x2, r, rr) {
    const k = lay.key, at = (x, y) => tileAt(x, y);
    if (k === 'market') { for (let x = 0; x < MW; x += 4) { r(x, 23 * T - 2, 3, 2, x % 8 ? '#5a4c52' : '#6e5e64'); r(x, 25 * T, 3, 2, x % 8 ? '#3a3036' : '#4a3e44'); } }
    if (k === 'bamboo') for (let n = 0; n < 34; n++) { const x = rr() * MW, y = rr() * MH; if (at(x, y) !== 2 || at(x + 5, y) !== 2 || at(x - 5, y) !== 2) continue; const c = rr() < 0.5 ? '#2a6a3a' : '#3a7a44'; for (let yy = -2; yy <= 2; yy++) { const w = yy === 0 ? 4 : yy * yy === 1 ? 3 : 2; r(x - w, y + yy, w * 2 + 1, 1, c); } r(x, y - 2, 1, 3, '#163a22'); if (rr() < 0.45) { r(x - 1, y - 3, 3, 2, '#f0a0c0'); r(x, y - 4, 1, 1, '#ffe0f0'); } }
    if (k === 'field') for (let n = 0; n < 520; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (at(x, y) !== 0) continue; const c = rr() < 0.5 ? '#c8d0dc' : '#9aa4b8'; r(x, y - 3, 1, 4, c); if (rr() < 0.5) r(x + 1, y - 4, 1, 2, '#e8ecf4'); }
    if (k === 'hell') for (let n = 0; n < 40; n++) { let x = rr() * MW, y = rr() * MH; if (at(x, y) !== 0) continue; for (let s = 0; s < 8; s++) { r(x, y, 1, 1, s % 3 ? '#ff6a1a' : '#ffb040'); x += (rr() - 0.5) * 4; y += rr() * 2 - 0.3; } }
    if (k === 'gate' || k === 'palace') for (let y = 0; y < MH; y += T) for (let x = 0; x < MW; x += T) { const t = at(x + 1, y + 1); if (t !== 2) continue; if (at(x + 1, y - 2) !== 2) r(x, y, T, 2, '#6a6070'); if (at(x + 1, y + T + 1) !== 2) r(x, y + T - 2, T, 2, '#3a3040'); }
    if (k === 'palace') for (let y = 9 * T; y < 30 * T; y += 6) r(12.5 * T + 7, y, 2, 3, '#7a6e7e');   // 가운데 어도 돌줄
    if (k === 'river') for (let n = 0; n < 300; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (at(x, y) !== 0 || (at(x + 6, y) !== 2 && at(x - 6, y) !== 2)) continue; r(x, y, 1, 1, rr() < 0.5 ? '#5a6470' : '#7a8490'); }
    if (lay.w1) groundDecoW1(k, x2, r, rr);
  }
  // ---- 새 건물 · 소품 그림 ----
  function hallHouse(x2, w, h, C, sign) {   // 기와집: 흰 회벽 · 나무 기둥 · 휘어 올라간 처마
    const r = rectOn(x2), base = h - 1, x0 = 6, ww = w - 12, wallH = Math.round(h * 0.4), roofH = Math.round(h * 0.4), ry = base - 3 - wallH, cx = w / 2;
    r(x0 - 3, base - 3, ww + 6, 4, '#4a4048'); r(x0 - 3, base - 3, ww + 6, 1, '#6a5e66');
    r(x0, ry, ww, wallH, C.wall || '#d8c8b0'); r(x0, ry + wallH - 2, ww, 2, lit(C.wall || '#d8c8b0', 0.75));
    for (let i = 0; i <= 4; i++) { const px = x0 + Math.round(i * (ww - 3) / 4); r(px, ry, 3, wallH, C.beam || '#5a3020'); r(px, ry, 1, wallH, lit(C.beam || '#5a3020', 1.4)); }
    const dx = Math.round(cx - 5); r(dx, base - 15, 10, 12, '#2a1a14'); r(dx + 1, base - 14, 8, 11, '#ffcf6a'); r(dx + 5, base - 14, 1, 11, '#b07a2a'); r(dx + 1, base - 9, 8, 1, '#b07a2a');
    [x0 + 6, x0 + ww - 14].forEach(wx => { r(wx, ry + 4, 8, 6, '#ffcf6a'); r(wx + 3, ry + 4, 1, 6, '#b07a2a'); r(wx, ry + 6, 8, 1, '#b07a2a'); lanterns.push({ x: wx + 4, y: ry + 7, col: '#ffcf6a', r: 5, a: 0.16 }); });
    const RC = C.roof || ['#14101c', '#2a2236', '#342a44'];
    for (let i = 0; i < roofH; i++) { const k = i / Math.max(1, roofH - 1), half = Math.round((ww / 2 + 7) * (0.42 + 0.58 * k)); r(cx - half, ry - roofH + i, half * 2, 1, i === roofH - 1 ? RC[0] : i % 2 ? RC[1] : RC[2]); }
    r(0, ry - 4, 4, 2, RC[0]); r(w - 4, ry - 4, 4, 2, RC[0]); r(1, ry - 5, 2, 1, RC[2]); r(w - 3, ry - 5, 2, 1, RC[2]);
    r(cx - Math.round((ww / 2 + 7) * 0.42) - 2, ry - roofH - 1, Math.round((ww / 2 + 7) * 0.84) + 4, 2, RC[0]);
    if (sign) { r(w - 9, ry + 2, 1, wallH - 4, '#3a2414'); r(w - 13, ry + 2, 7, 9, sign); r(w - 12, ry + 4, 5, 1, '#fff'); r(w - 12, ry + 7, 5, 1, '#fff'); }
    lanterns.push({ x: cx, y: base - 9, col: '#ffcf6a', r: 8, a: 0.2 });
  }
  function stoneHouse(x2, w, h, glowC) {   // 돌집: 검은 돌덩이 · 붉게 새는 불빛
    const r = rectOn(x2), base = h - 1, x0 = 5, ww = w - 10, wallH = Math.round(h * 0.55);
    for (let y = 0; y < wallH; y += 4) for (let x = (y / 4) % 2 ? 0 : 5; x < ww; x += 10) { r(x0 + x, base - wallH + y, 9, 3, y % 8 ? '#3a3036' : '#463a40'); r(x0 + x, base - wallH + y, 9, 1, '#5a4c52'); }
    r(x0 - 2, base - wallH - 4, ww + 4, 4, '#241c22'); for (let i = 0; i < ww + 4; i += 6) r(x0 - 2 + i, base - wallH - 8, 4, 4, '#2e2428');
    const dx = Math.round(w / 2 - 6); r(dx, base - 16, 12, 16, '#140c10'); r(dx + 2, base - 14, 8, 14, glowC); r(dx + 5, base - 14, 2, 14, lit(glowC, 0.7));
    r(x0 + 5, base - wallH + 6, 6, 5, glowC); r(x0 + ww - 11, base - wallH + 6, 6, 5, glowC);
    lanterns.push({ x: w / 2, y: base - 8, col: glowC, r: 10, a: 0.26 });
  }
  function officeArt(x2, RC) {   // 집무실 (원래 그림 · 지붕 색만 지역마다)
    const r = rectOn(x2); RC = RC || ['#14101c', '#2a2236', '#342a44'];
    r(2, 34, 52, 6, '#4a3c44'); r(4, 32, 48, 2, '#6a5a62');
    for (let i = 0; i < 4; i++) { const px = 8 + i * 13; r(px, 16, 3, 16, '#9a2a2a'); r(px, 16, 1, 16, '#c84040'); }
    r(22, 20, 12, 12, '#3a1a1a'); r(23, 21, 10, 11, '#ffcf6a'); r(28, 21, 1, 11, '#b07a2a');
    r(6, 13, 44, 3, '#2a6a5a'); for (let i = 0; i < 44; i += 4) r(6 + i, 14, 2, 1, '#e0a040');
    for (let i = 0; i < 9; i++) { const ww = 56 - i * 4 + (i < 2 ? 4 : 0); r(28 - ww / 2, 12 - i, ww, 1, i === 0 ? RC[0] : i % 2 ? RC[1] : RC[2]); }
    r(21, 1, 14, 5, '#1a1020'); r(22, 2, 12, 3, '#e0b040');
  }
  function gateArt(x2, st) {   // 문: red 홍살문 · stone 돌 아치 · bone 해골 바위문
    const r = rectOn(x2);
    if (st === 'stone') { r(2, 8, 7, 32, '#5a4c50'); r(31, 8, 7, 32, '#5a4c50'); r(2, 8, 2, 32, '#7a6a6e'); r(31, 8, 2, 32, '#7a6a6e'); for (let y = 12; y < 40; y += 6) { r(2, y, 7, 1, '#3a3034'); r(31, y, 7, 1, '#3a3034'); } r(0, 4, 40, 5, '#4a3c40'); r(0, 4, 40, 1, '#6a5a5e'); for (let i = 0; i < 40; i += 5) r(i, 0, 3, 4, '#3a2e32'); r(14, 5, 12, 3, '#c83030'); r(16, 6, 8, 1, '#ffd34a'); return; }
    if (st === 'bone') { r(1, 6, 8, 34, '#3a2420'); r(31, 6, 8, 34, '#3a2420'); r(2, 6, 2, 34, '#5a3a30'); r(32, 6, 2, 34, '#5a3a30'); r(0, 2, 40, 6, '#2a1410'); [3, 11, 19, 27, 35].forEach(x => { r(x, 0, 5, 4, '#e8dcc8'); r(x + 1, 1, 1, 1, '#1a0a0a'); r(x + 3, 1, 1, 1, '#1a0a0a'); }); r(3, 14, 4, 4, '#ff6a1a'); r(33, 14, 4, 4, '#ff6a1a'); return; }
    r(4, 6, 3, 34, '#a02a2a'); r(33, 6, 3, 34, '#a02a2a'); r(0, 6, 40, 3, '#a02a2a'); r(0, 6, 40, 1, '#e05050'); for (let i = 6; i < 34; i += 3) r(i, 0, 1, 7, '#a02a2a'); r(17, 1, 6, 5, '#1a1a40'); r(17, 1, 6, 2, '#c03030');
  }
  function lanternString(x2, w, h, cols) {   // 장대 두 개 사이에 매단 등롱 줄
    const r = rectOn(x2); r(0, 4, 2, h - 4, '#3a2414'); r(w - 2, 4, 2, h - 4, '#3a2414');
    for (let x = 2; x < w - 2; x++) { const q = (x - 1) / (w - 3), y = 6 + Math.round(Math.sin(q * Math.PI) * 6); r(x, y, 1, 1, '#2a1a10'); if (x % 9 === 5) { const c = cols[(x / 9 | 0) % cols.length]; r(x - 2, y + 1, 5, 6, '#1a0e10'); r(x - 1, y + 2, 3, 4, c); r(x, y + 7, 1, 2, '#e0b040'); lanterns.push({ x, y: y + 4, col: c, r: 6, a: 0.18 }); } }
  }
  function pineObj(x2, w, h) { const r = rectOn(x2), cx = w / 2 | 0; r(cx - 1, h - 6, 3, 6, '#4a3020'); for (let i = 0; i < 5; i++) { const ww = (5 - i) * 2 + 1, y = h - 6 - i * 5; r(cx - ww, y - 4, ww * 2 + 1, 4, i % 2 ? '#1e4a34' : '#2a5e40'); r(cx - ww, y - 4, ww, 1, '#3a7a50'); } }
  function rockObj(x2, w, h, C) { const r = rectOn(x2); r(1, h - 7, w - 2, 7, C[0]); r(3, h - 11, w - 7, 5, C[0]); r(3, h - 11, w - 7, 1, C[2]); r(1, h - 7, 2, 1, C[2]); r(1, h - 2, w - 2, 2, C[1]); }
  function grassTuft(x2, w, h, rr) { const r = rectOn(x2); for (let i = 0; i < w; i++) { const hh = 4 + Math.round(rr() * (h - 5)), c = rr() < 0.5 ? '#c8d0dc' : '#a8b0c4'; r(i, h - hh, 1, hh, i % 3 ? c : '#7a8498'); if (rr() < 0.4) { r(i, h - hh - 2, 1, 2, '#f0f4fa'); } } }
  function wallSeg(x2, w, h) {   // 성벽 한 칸: 돌 · 여장(凹凸) · 붉은 깃발
    const r = rectOn(x2); for (let y = 8; y < h; y += 5) for (let x = (y / 5) % 2 ? 0 : 6; x < w; x += 12) { r(x, y, 11, 4, y % 10 ? '#4a3c40' : '#54454a'); r(x, y, 11, 1, '#6a5a5e'); }
    r(0, 6, w, 3, '#3a2e32'); for (let i = 0; i < w; i += 8) r(i, 0, 5, 6, '#4a3c40');
    r(0, h - 3, w, 3, '#2a2024');
  }
  function gateTower(x2, w, h) {   // 성문 위 문루 (기와 지붕)
    const r = rectOn(x2); r(0, 18, 8, h - 18, '#4a3c40'); r(w - 8, 18, 8, h - 18, '#4a3c40'); r(0, 18, 2, h - 18, '#6a5a5e'); r(w - 8, 18, 2, h - 18, '#6a5a5e');
    r(6, 14, w - 12, 6, '#5a1a1a'); for (let i = 8; i < w - 8; i += 6) r(i, 14, 3, 6, '#8a2a2a');
    for (let i = 0; i < 9; i++) { const half = Math.round((w / 2 + 4) * (0.5 + 0.5 * i / 8)); r(w / 2 - half, 4 + i, half * 2, 1, i === 8 ? '#14101c' : i % 2 ? '#2a2236' : '#342a44'); }
    r(w / 2 - 6, 0, 12, 4, '#1a1020'); r(w / 2 - 5, 1, 10, 2, '#e0b040');
    lanterns.push({ x: 8, y: 22, col: '#ff6a4a', r: 8, a: 0.25 }, { x: w - 8, y: 22, col: '#ff6a4a', r: 8, a: 0.25 });
  }
  function brazier(x2) { const r = rectOn(x2); r(3, 10, 2, 8, '#3a2a2a'); r(1, 8, 6, 3, '#5a4040'); r(2, 5, 4, 3, '#ff6a1a'); r(3, 3, 2, 2, '#ffd040'); }
  function lavaVent(x2) { const r = rectOn(x2); r(0, 6, 12, 4, '#2a1410'); r(2, 4, 8, 3, '#3a1a12'); r(4, 5, 4, 2, '#ff6a1a'); r(5, 4, 2, 1, '#ffd040'); }
  function skulls(x2) { const r = rectOn(x2); [[0, 5], [6, 5], [3, 1]].forEach(([x, y]) => { r(x, y, 5, 4, '#e8dcc8'); r(x + 1, y + 1, 1, 1, '#1a0a0a'); r(x + 3, y + 1, 1, 1, '#1a0a0a'); r(x + 1, y + 4, 3, 1, '#c8bca8'); }); }
  function vendor(x2, w, h, col) { const r = rectOn(x2); r(2, h - 10, w - 4, 8, '#5a3a22'); r(2, h - 10, w - 4, 1, '#7a5232'); [[4, '#e04050'], [9, '#f0c040'], [14, '#40a060']].forEach(([x, c]) => { if (x < w - 4) r(x, h - 13, 4, 3, c); }); r(1, h - 22, 1, 12, '#3a2414'); r(w - 2, h - 22, 1, 12, '#3a2414'); for (let x = 0; x < w; x++) r(x, h - 24 + (x % 4 < 2 ? 0 : 1), 1, 3, (x / 4 | 0) % 2 ? col : '#f0e0c8'); }
  function pavilion(x2, w, h) {   // 정자 (연못가)
    const r = rectOn(x2); r(2, h - 4, w - 4, 4, '#4a4048'); [4, w - 7].forEach(x => { r(x, h - 20, 3, 16, '#8a2a2a'); r(x, h - 20, 1, 16, '#c84040'); });
    for (let i = 0; i < 8; i++) { const half = Math.round((w / 2 + 3) * (0.45 + 0.55 * i / 7)); r(w / 2 - half, h - 28 + i, half * 2, 1, i === 7 ? '#14101c' : i % 2 ? '#2a2236' : '#342a44'); }
    r(w / 2 - 1, h - 31, 2, 3, '#e0b040');
  }
  // ===== 지역 대개편 2차: 큰 랜드마크 · 지역 사람 · 날씨 =====
  let emit = [];   // 랜드마크에서 계속 나오는 것 (김 · 거품 · 불티 · 꽃잎 · 눈물 · 횃불): {x, y, k, w}
  const disc0 = (r, cx, cy, rad, c) => { for (let yy = -rad; yy <= rad; yy++) { const ww = Math.round(Math.sqrt(rad * rad - yy * yy)); r(cx - ww, cy + yy, ww * 2 + 1, 1, c); } };
  const roofOn = (r, cx, y0, rows, w0, w1, C) => { for (let i = 0; i < rows; i++) { const half = Math.round(lerp(w0, w1, i / Math.max(1, rows - 1)) / 2); r(cx - half, y0 + i, half * 2, 1, i === rows - 1 ? C[0] : i % 2 ? C[1] : C[2]); } };
  const ROOF = ['#0e0a12', '#2a2236', '#3a2e48'];
  const LM = {
    paru(x, y) {   // 저잣거리 패루: 길을 가로지르는 붉은 문 · 기와 지붕 · 금빛 현판 · 매단 등롱
      makeObj(80, 62, (x2, w, h) => { const r = rectOn(x2), cx = w / 2;
        [6, w - 14].forEach(px => { r(px - 2, h - 5, 12, 5, '#4a4048'); r(px - 2, h - 5, 12, 1, '#6a5e66'); r(px, 20, 8, h - 25, '#8a1a1a'); r(px, 20, 2, h - 25, '#c84040'); r(px + 6, 20, 2, h - 25, '#5a1010'); for (let yy = 30; yy < h - 8; yy += 9) r(px, yy, 8, 1, '#5a1010'); });
        r(2, 20, w - 4, 5, '#2a6a5a'); for (let i = 4; i < w - 4; i += 5) { r(i, 21, 2, 1, '#e0a040'); r(i + 2, 23, 2, 1, '#e05050'); } r(2, 25, w - 4, 2, '#5a1010'); r(4, 30, w - 8, 3, '#8a1a1a'); r(4, 30, w - 8, 1, '#c84040');
        roofOn(r, cx, 6, 13, w - 22, w, ROOF); r(0, 17, 6, 2, ROOF[0]); r(w - 6, 17, 6, 2, ROOF[0]); r(0, 15, 3, 2, ROOF[2]); r(w - 3, 15, 3, 2, ROOF[2]);
        r(cx - 26, 4, 52, 2, ROOF[0]); r(cx - 4, 0, 8, 4, '#e0b040'); r(cx - 3, 1, 6, 2, '#ffd34a');
        r(cx - 13, 22, 26, 12, '#e0b040'); r(cx - 12, 23, 24, 10, '#1a1020'); [-8, -1, 6].forEach(dx => { r(cx + dx, 25, 3, 1, '#ffd34a'); r(cx + dx + 1, 26, 1, 4, '#ffd34a'); r(cx + dx, 30, 3, 1, '#ffd34a'); r(cx + dx - 1, 28, 1, 1, '#ffd34a'); });
        [16, w - 17].forEach(lx => { r(lx, 33, 1, 4, '#2a1a10'); r(lx - 3, 37, 7, 10, '#1a0e10'); r(lx - 2, 38, 5, 8, '#e04040'); r(lx - 2, 40, 5, 1, '#ff8a5a'); r(lx - 2, 43, 5, 1, '#a02020'); r(lx - 1, 47, 3, 3, '#e0b040'); lanterns.push({ x: lx, y: 42, col: '#ff6a4a', r: 10, a: 0.3 }); });
      }, x * T, y * T);
    },
    bigpot(x, y) {   // 도깨비 가마솥: 장작불 위 커다란 무쇠솥 · 펄펄 끓는 초록 도깨비 국 · 방망이 국자
      x *= T; y *= T;
      makeObj(62, 50, (x2, w, h) => { const r = rectOn(x2), cx = w / 2;
        r(cx - 22, h - 6, 44, 4, '#3a2414'); r(cx - 20, h - 7, 40, 2, '#5a3a22'); for (let i = -18; i <= 18; i += 3) { const fh = 4 + ((i * 7 + 99) % 5); r(cx + i - 1, h - 6 - fh, 2, fh, i % 2 ? '#ff6a1a' : '#ffb040'); r(cx + i - 1, h - 6 - fh, 1, 1, '#ffe080'); }
        r(cx - 21, h - 16, 4, 12, '#1a1418'); r(cx + 17, h - 16, 4, 12, '#1a1418');
        for (let yy = 0; yy < 24; yy++) { const k = yy / 23, half = Math.round(27 * Math.sqrt(Math.max(0, 1 - Math.pow(k * 1.05, 2) * 0.62))); r(cx - half, 14 + yy, half * 2, 1, yy < 2 ? '#5a5460' : yy > 18 ? '#14101a' : '#2a2430'); r(cx - half, 14 + yy, 2, 1, '#4a4450'); r(cx + half - 3, 14 + yy, 3, 1, '#18141e'); }
        r(cx - 25, 19, 50, 2, '#4a4450'); for (let i = -20; i <= 20; i += 8) { r(cx + i, 24, 2, 2, '#6a6470'); r(cx + i, 24, 1, 1, '#9a94a0'); }
        r(cx - 6, 26, 12, 8, '#c8a040'); r(cx - 5, 27, 10, 6, '#2a1410'); r(cx - 4, 28, 2, 2, '#5affa0'); r(cx + 2, 28, 2, 2, '#5affa0'); r(cx - 3, 31, 6, 1, '#e8dcc8');
        [cx - 30, cx + 26].forEach(hx => { r(hx, 17, 4, 2, '#3a3440'); r(hx + (hx < cx ? 0 : 2), 19, 2, 5, '#3a3440'); });
        r(cx - 28, 10, 56, 5, '#5a5460'); r(cx - 28, 10, 56, 1, '#8a8490'); r(cx - 26, 11, 52, 3, '#2ab060'); r(cx - 22, 11, 9, 1, '#9affb0'); r(cx + 4, 12, 11, 1, '#9affb0'); r(cx - 8, 11, 3, 2, '#d8ffe0'); r(cx + 16, 11, 2, 2, '#d8ffe0'); r(cx - 17, 12, 2, 1, '#d8ffe0');
        r(cx + 11, 0, 3, 12, '#7a5232'); r(cx + 9, 0, 7, 4, '#9a7044'); r(cx + 9, 0, 7, 1, '#c89a5a'); r(cx + 10, 2, 1, 1, '#e0e0e0'); r(cx + 14, 2, 1, 1, '#e0e0e0');
        lanterns.push({ x: cx, y: 11, col: '#5affa0', r: 16, a: 0.24 }, { x: cx, y: h - 8, col: '#ff8a2a', r: 15, a: 0.32 });
      }, x, y);
      emit.push({ x, y: y - 38, k: 'steam', w: 44 }, { x, y: y - 38, k: 'bubble', w: 44, col: '#9affb0' }, { x, y: y - 8, k: 'fire', w: 36 });
    },
    seonang(x, y) {   // 서낭나무: 뒤틀린 큰 고목 · 오색천 · 금줄 · 돌무더기 서낭당
      x *= T; y *= T;
      makeObj(80, 88, (x2, w, h) => { const r = rectOn(x2), cx = w / 2, rr = seeded(33);
        for (let yy = 34; yy < h - 16; yy++) { const k = (yy - 34) / (h - 50), ww = 9 + Math.round(k * 8), off = Math.round(Math.sin(yy * 0.13) * 2); r(cx - ww / 2 + off, yy, ww, 1, '#4a3424'); r(cx - ww / 2 + off, yy, 2, 1, '#6a4a32'); r(cx + ww / 2 - 3 + off, yy, 3, 1, '#2e2016'); if (yy % 6 === 0) r(cx - 1 + off, yy, 2, 2, '#2e2016'); }
        for (let i = 0; i < 16; i++) { r(cx - 6 - i, 40 - Math.round(i * 0.7), 3, 2, '#4a3424'); r(cx + 4 + i, 42 - Math.round(i * 0.8), 3, 2, '#4a3424'); }
        r(cx - 14, h - 17, 28, 3, '#3a2818'); r(cx - 18, h - 15, 6, 2, '#3a2818'); r(cx + 12, h - 15, 7, 2, '#3a2818');   // 뿌리
        [[0, 24, 22], [-20, 31, 14], [20, 30, 14], [-11, 15, 13], [12, 14, 13], [0, 8, 10]].forEach(([dx, dy, rad]) => disc0(r, cx + dx, dy, rad, '#123222'));
        [[0, 22, 19], [-19, 29, 11], [19, 28, 11], [-11, 13, 10], [12, 12, 10], [0, 7, 7]].forEach(([dx, dy, rad]) => disc0(r, cx + dx, dy, rad, '#1d4a32'));
        [[-5, 15, 9], [-20, 24, 6], [14, 8, 6], [9, 20, 7], [0, 4, 4]].forEach(([dx, dy, rad]) => disc0(r, cx + dx, dy, rad, '#2a6444'));
        for (let k = 0; k < 60; k++) { const a = rr() * Math.PI * 2, d = rr() * 20; r(cx + Math.cos(a) * d * 1.3, 18 + Math.sin(a) * d * 0.8, 1, 1, rr() < 0.5 ? '#4a8a5a' : '#6aa86a'); }
        for (let i = 0; i < 4; i++) { const ww = 36 - i * 8; for (let k = 0; k < ww; k += 6) { r(cx - ww / 2 + k, h - 6 - i * 5, 6, 5, (k / 6 + i) % 2 ? '#6a7068' : '#7e847a'); r(cx - ww / 2 + k, h - 6 - i * 5, 6, 1, '#a0a698'); r(cx - ww / 2 + k, h - 2 - i * 5, 6, 1, '#4a5048'); } }
        for (let i = -16; i <= 16; i++) r(cx + i, 48 + Math.round(Math.abs(i) * 0.12), 1, 1, '#c8b070');
        for (let i = -14; i <= 14; i += 4) { r(cx + i, 49, 2, 3, '#f4f0e0'); r(cx + i, 52, 1, 1, '#f4f0e0'); }
        const CL = ['#e04040', '#f0c040', '#3a7ae0', '#f4f0e8', '#40a060'];
        [[-24, 32], [-16, 36], [-8, 34], [6, 35], [15, 33], [24, 36], [-20, 24], [20, 24], [0, 38], [-12, 26], [11, 27]].forEach(([dx, dy], i) => { const c = CL[i % 5], Ln = 7 + (i % 3) * 3; r(cx + dx, dy, 2, Ln, c); r(cx + dx + (i % 2), dy + Ln, 1, 2, c); });
        lanterns.push({ x: cx, y: h - 22, col: '#ffe8a0', r: 10, a: 0.18 });
      }, x, y);
      emit.push({ x, y: y - 64, k: 'leafdrop', w: 50 });
    },
    lotus(x, y, small) {   // 연못 한가운데 거대한 연꽃 (은은한 분홍 빛) · 작은 연꽃 봉오리 무리
      x *= T; y *= T;
      const w0 = small ? 40 : 52, h0 = small ? 20 : 36;
      makeObj(w0, h0, (x2, w, h) => { const r = rectOn(x2), cx = w / 2;
        const pad = (dx, dy, rx, ry, c, c2) => { for (let yy = -ry; yy <= ry; yy++) { const ww = Math.round(rx * Math.sqrt(1 - (yy * yy) / (ry * ry))); r(cx + dx - ww, dy + yy, ww * 2 + 1, 1, yy < 0 ? lit(c, 1.15) : c); } r(cx + dx, dy - ry, 1, ry, c2); };
        if (small) { pad(-11, h - 5, 7, 3, '#2a6a3a', '#163a22'); pad(10, h - 4, 7, 3, '#357a44', '#1a4428'); pad(0, h - 9, 5, 2, '#2a6a3a', '#163a22'); r(cx - 1, h - 16, 3, 6, '#f08ab0'); r(cx - 1, h - 16, 1, 6, '#ffb0d0'); r(cx, h - 17, 1, 1, '#ffe0f0'); r(cx - 13, h - 10, 2, 4, '#e07aa8'); lanterns.push({ x: cx, y: h - 13, col: '#ffb0d8', r: 7, a: 0.25 }); return; }
        pad(-15, h - 6, 11, 5, '#2a6a3a', '#163a22'); pad(15, h - 5, 10, 4, '#357a44', '#1a4428'); pad(0, h - 3, 14, 3, '#2a6a3a', '#163a22');
        const petal = (px, py, pw, ph, c, hi) => { for (let yy = 0; yy < ph; yy++) { const k = yy / (ph - 1), ww = Math.max(1, Math.round(pw * Math.sin(Math.PI * (0.18 + k * 0.82)))); r(px - ww / 2, py - yy, ww, 1, yy > ph - 4 ? hi : yy < 2 ? lit(c, 0.8) : c); } };
        petal(cx - 14, h - 8, 8, 11, '#c85a8a', '#ffa0c8'); petal(cx + 14, h - 8, 8, 11, '#c85a8a', '#ffa0c8');
        petal(cx - 8, h - 8, 9, 18, '#e07aaa', '#ffc8e0'); petal(cx + 8, h - 8, 9, 18, '#e07aaa', '#ffc8e0');
        petal(cx, h - 8, 10, 24, '#f4a0c8', '#fff0f6');
        r(cx - 4, h - 12, 9, 3, '#ffd34a'); r(cx - 3, h - 13, 7, 1, '#fff4c0'); r(cx - 2, h - 10, 1, 1, '#c89a30'); r(cx + 2, h - 10, 1, 1, '#c89a30');
        lanterns.push({ x: cx, y: h - 16, col: '#ffb0d8', r: 18, a: 0.32 });
      }, x, y);
      if (!small) emit.push({ x, y: y - 22, k: 'petal', w: 30 });
    },
    lotus2(x, y) { LM.lotus(x, y, 1); },
    ship(x, y) {   // 저승 나룻배: 강에 댄 큰 배 (위에서 본 길쭉한 배 · 선실 · 접힌 돛 · 푸른 등불)
      x *= T; y *= T;
      makeObj(50, 82, (x2, w, h) => { const r = rectOn(x2), cx = w / 2, L0 = h - 10;
        const half = yy => { const k = (yy - 4) / L0; let hf = 21; if (k < 0.24) hf = 21 * Math.sqrt(k / 0.24); if (k > 0.88) hf = 21 * (1 - (k - 0.88) / 0.12 * 0.3); return Math.max(1, Math.round(hf)); };
        for (let yy = 6; yy < h - 2; yy++) { const hf = half(yy) + 2; r(cx - hf, yy, hf * 2, 1, 'rgba(0,10,30,0.35)'); }
        for (let yy = 4; yy < h - 6; yy++) { const hf = half(yy); r(cx - hf, yy, hf * 2, 1, '#3a2418'); r(cx - hf, yy, 2, 1, '#7a5030'); r(cx + hf - 2, yy, 2, 1, '#1e120a'); if (hf > 5) { r(cx - hf + 3, yy, hf * 2 - 6, 1, yy % 5 === 0 ? '#4a3020' : '#5e3e26'); r(cx - hf + 2, yy, 1, 1, '#a02a2a'); r(cx + hf - 3, yy, 1, 1, '#a02a2a'); } }
        r(cx - 13, 38, 26, 20, '#d8c8b0'); r(cx - 13, 38, 2, 20, '#5a3020'); r(cx + 11, 38, 2, 20, '#5a3020'); r(cx - 4, 46, 8, 12, '#ffcf6a'); r(cx, 46, 1, 12, '#b07a2a'); r(cx - 4, 51, 8, 1, '#b07a2a');
        roofOn(r, cx, 29, 10, 26, 36, ROOF); r(cx - 19, 37, 4, 2, ROOF[0]); r(cx + 15, 37, 4, 2, ROOF[0]);
        r(cx - 1, 6, 3, 25, '#5a3a22'); r(cx, 6, 1, 25, '#7a5232'); r(cx - 14, 15, 28, 5, '#d8d0c0'); r(cx - 14, 15, 28, 1, '#f4f0e8'); r(cx - 14, 19, 28, 1, '#a8a090'); for (let i = -12; i < 14; i += 6) r(cx + i, 16, 1, 3, '#a8a090');
        r(cx - 16, 64, 32, 6, '#4a3020'); for (let i = -14; i < 16; i += 4) r(cx + i, 65, 2, 4, '#5e3e26');
        [[cx, 4], [cx - 15, h - 14], [cx + 15, h - 14]].forEach(([lx, ly]) => { r(lx - 2, ly - 3, 5, 7, '#1a0e10'); r(lx - 1, ly - 2, 3, 5, '#7ac8ff'); r(lx, ly - 1, 1, 2, '#e0f4ff'); lanterns.push({ x: lx, y: ly, col: '#7ac8ff', r: 11, a: 0.32 }); });
        lanterns.push({ x: cx, y: 50, col: '#ffcf6a', r: 9, a: 0.22 });
      }, x, y);
    },
    bighead(x, y) {   // 망각의 석상: 연못에 반쯤 잠긴 거대한 돌머리 · 감은 눈에서 흐르는 눈물 · 이끼
      x *= T; y *= T;
      makeObj(56, 62, (x2, w, h) => { const r = rectOn(x2), cx = w / 2, S0 = '#6a7080', S1 = '#848a98', S2 = '#a8aebc', S3 = '#4a505e';
        for (let yy = 4; yy < h - 6; yy++) { const k = (yy - 4) / (h - 11), hf = Math.round(21 * Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.58) / 0.64, 2)))); if (!hf) continue; r(cx - hf, yy, hf * 2, 1, S1); r(cx - hf, yy, 3, 1, S2); r(cx + hf - 5, yy, 5, 1, S3); }
        r(cx - 6, 0, 12, 7, S0); r(cx - 5, 0, 10, 1, S2); r(cx - 7, 6, 14, 2, S3);
        r(cx - 13, 25, 9, 2, S3); r(cx + 4, 25, 9, 2, S3); r(cx - 13, 24, 9, 1, S2); r(cx + 4, 24, 9, 1, S2); r(cx - 14, 21, 10, 1, S3); r(cx + 4, 21, 10, 1, S3);
        r(cx - 2, 27, 4, 11, S0); r(cx - 4, 37, 8, 2, S3); r(cx - 7, 43, 14, 2, S3); r(cx - 6, 42, 12, 1, S0);
        r(cx - 10, 27, 1, 22, '#8ab8e8'); r(cx + 9, 27, 1, 18, '#8ab8e8'); r(cx - 10, 49, 1, 1, '#c8e8ff');
        [[cx + 7, 7], [cx + 9, 10], [cx + 8, 13], [cx + 11, 16], [cx + 12, 19]].forEach(([px, py]) => r(px, py, 1, 3, S3));
        for (let i = 0; i < 34; i++) { const px = cx - 19 + ((i * 7) % 38), py = 6 + ((i * 11) % 14) + (i % 3); if (Math.abs(px - cx) < 21 - (py < 10 ? 6 : 0)) r(px, py, 2, 1, i % 2 ? '#4a6a4a' : '#5e805a'); }
        for (let i = 0; i < 44; i++) r(cx - 22 + i, h - 7 + (i % 4 === 0 ? 0 : 1), 1, 1, i % 3 ? '#8ab0d8' : '#c8e0f8');
        lanterns.push({ x: cx, y: 28, col: '#c8d8ff', r: 20, a: 0.14 });
      }, x, y);
      emit.push({ x: x - 10, y: y - 34, k: 'tear' }, { x: x + 9, y: y - 34, k: 'tear' });
    },
    guimun(x, y) {   // 귀문: 성벽 한가운데 거대한 문 · 귀면 문짝 · 2층 문루 · 횃불
      x *= T; y *= T;
      makeObj(112, 82, (x2, w, h) => { const r = rectOn(x2), cx = w / 2;
        [[0, 28], [w - 28, 28]].forEach(([px, pw]) => { for (let yy = 24; yy < h; yy += 5) for (let xx = (yy / 5) % 2 ? 0 : 6; xx < pw; xx += 12) { r(px + xx, yy, Math.min(11, pw - xx), 4, yy % 10 ? '#4a3c40' : '#54454a'); r(px + xx, yy, Math.min(11, pw - xx), 1, '#6a5a5e'); } r(px, 20, pw, 4, '#3a2e32'); for (let i = 0; i < pw; i += 7) r(px + i, 14, 5, 6, '#4a3c40'); });
        r(28, 26, w - 56, h - 26, '#1a0e10'); r(30, 32, w - 60, h - 32, '#2a1418');
        r(32, 34, cx - 33, h - 34, '#8a1a1a'); r(cx + 1, 34, cx - 33, h - 34, '#761414'); r(cx - 1, 34, 2, h - 34, '#1a0a0c'); r(32, 34, cx - 33, 1, '#c84040');
        for (let yy = 40; yy < h - 2; yy += 7) for (let xx = 35; xx < w - 35; xx += 7) if (Math.abs(xx - cx) > 3) r(xx, yy, 2, 2, '#e0b040');
        const face = fx => { r(fx - 9, 46, 18, 16, '#c8a040'); r(fx - 8, 47, 16, 14, '#2a1410'); r(fx - 9, 43, 3, 4, '#e8dcc8'); r(fx + 6, 43, 3, 4, '#e8dcc8'); r(fx - 6, 49, 4, 3, '#ff3a2a'); r(fx + 2, 49, 4, 3, '#ff3a2a'); r(fx - 5, 50, 1, 1, '#ffe040'); r(fx + 4, 50, 1, 1, '#ffe040'); r(fx - 1, 53, 2, 2, '#c8a040'); r(fx - 6, 56, 12, 3, '#e8dcc8'); for (let i = -5; i < 6; i += 2) r(fx + i, 56, 1, 3, '#2a1410'); r(fx - 3, 63, 6, 5, '#e0b040'); r(fx - 2, 64, 4, 3, '#2a1410'); };
        face(cx - 14); face(cx + 14);
        r(24, 18, w - 48, 9, '#5a1a1a'); for (let i = 26; i < w - 26; i += 6) r(i, 19, 3, 7, '#8a2a2a'); r(24, 26, w - 48, 1, '#2a0a0a');
        roofOn(r, cx, 4, 13, w * 0.45, w - 6, ROOF); r(cx - Math.round(w * 0.225) - 3, 2, Math.round(w * 0.45) + 6, 2, ROOF[0]); r(2, 15, 8, 2, ROOF[0]); r(w - 10, 15, 8, 2, ROOF[0]); r(0, 13, 4, 2, ROOF[2]); r(w - 4, 13, 4, 2, ROOF[2]);
        r(cx - 11, 7, 22, 7, '#1a1020'); r(cx - 10, 8, 20, 5, '#c83030'); r(cx - 8, 10, 16, 1, '#ffd34a');
        [[22, 36], [w - 23, 36]].forEach(([tx, ty]) => { r(tx - 1, ty, 3, 14, '#3a2414'); r(tx - 3, ty - 3, 7, 4, '#5a4040'); r(tx - 2, ty - 7, 5, 4, '#ff6a1a'); r(tx - 1, ty - 9, 3, 3, '#ffd040'); lanterns.push({ x: tx, y: ty - 6, col: '#ff6a2a', r: 13, a: 0.34 }); });
      }, x, y);
      emit.push({ x: x - 34, y: y - 54, k: 'torch' }, { x: x + 33, y: y - 54, k: 'torch' });
    },
    general(x, y) {   // 장군 석상: 갑옷 · 투구 · 창 · 붉게 빛나는 눈
      x *= T; y *= T;
      makeObj(22, 42, (x2, w, h) => { const r = rectOn(x2), S1 = '#6a6470', S2 = '#8a8494', S3 = '#46404c';
        r(1, h - 5, 20, 5, S3); r(1, h - 5, 20, 1, S2); r(4, h - 9, 14, 4, S1);
        r(5, 15, 12, h - 24, S1); r(5, 15, 2, h - 24, S2); r(15, 15, 2, h - 24, S3); for (let yy = 19; yy < h - 10; yy += 3) for (let xx = 6; xx < 15; xx += 3) r(xx + (yy % 2), yy, 2, 1, S3);
        r(3, 16, 4, 9, S1); r(15, 16, 4, 9, S1); r(3, 16, 4, 1, S2); r(15, 16, 4, 1, S2); r(7, 14, 8, 2, '#8a2a2a');
        r(7, 5, 8, 10, S1); r(7, 5, 2, 10, S2); r(8, 11, 6, 1, S3); r(9, 13, 4, 1, S3);
        r(6, 2, 10, 4, S3); r(6, 2, 10, 1, S2); r(10, 0, 2, 3, S2); r(5, 5, 2, 4, S3); r(15, 5, 2, 4, S3);
        r(18, 2, 2, h - 7, S3); r(17, 0, 4, 4, S2); r(18, 4, 2, 1, '#8a2a2a');
        r(8, 9, 2, 1, '#ff3a2a'); r(12, 9, 2, 1, '#ff3a2a'); lanterns.push({ x: 11, y: 9, col: '#ff3a2a', r: 5, a: 0.34 });
      }, x, y);
    },
    hugepot(x, y) {   // 화탕 거대 가마솥: 뼈 기둥 · 사슬 · 불구덩이 · 펄펄 끓는 붉은 탕 · 허우적대는 혼
      x *= T; y *= T;
      makeObj(92, 64, (x2, w, h) => { const r = rectOn(x2), cx = w / 2;
        [5, w - 9].forEach(px => { r(px, 8, 4, h - 12, '#e8dcc8'); r(px, 8, 1, h - 12, '#fff4e0'); r(px + 3, 8, 1, h - 12, '#a89a84'); for (let yy = 14; yy < h - 6; yy += 8) r(px - 1, yy, 6, 2, '#c8bca8'); r(px - 3, 2, 10, 7, '#e8dcc8'); r(px - 1, 4, 2, 2, '#1a0a0a'); r(px + 3, 4, 2, 2, '#1a0a0a'); r(px, 7, 4, 1, '#a89a84'); r(px - 3, h - 5, 10, 5, '#3a2420'); });
        for (let i = 0; i <= 16; i++) { const k = i / 16; [[9, cx - 27], [w - 9, cx + 27]].forEach(([a, b]) => { const px = Math.round(lerp(a, b, k)), py = Math.round(10 + Math.sin(k * Math.PI) * 9 + k * 10); r(px - 1, py - 1, 3, 3, '#1a1a24'); r(px, py, 1, 1, i % 2 ? '#a8a8c0' : '#e8e8f8'); }); }
        r(cx - 33, h - 9, 66, 7, '#2a1008'); for (let i = -31; i <= 31; i += 3) { const fh = 4 + ((i * 7 + 60) % 7); r(cx + i, h - 7 - fh, 2, fh, i % 2 ? '#ff6a1a' : '#ffb040'); r(cx + i, h - 7 - fh, 1, 1, '#ffe080'); }
        for (let yy = 0; yy < 32; yy++) { const k = yy / 31, hf = Math.round(31 * Math.sqrt(Math.max(0, 1 - Math.pow(k * 0.98, 2) * 0.7))); r(cx - hf, 17 + yy, hf * 2, 1, yy < 2 ? '#4a3a3a' : yy > 26 ? '#120a0a' : '#2a1e1e'); r(cx - hf, 17 + yy, 2, 1, '#5a4646'); r(cx + hf - 3, 17 + yy, 3, 1, '#180e0e'); }
        r(cx - 29, 23, 58, 2, '#5a2a1a'); for (let i = -25; i <= 25; i += 8) { r(cx + i, 29, 3, 3, '#6a4a3a'); r(cx + i, 29, 1, 1, '#9a7a6a'); }
        r(cx - 7, 31, 14, 10, '#c8a040'); r(cx - 6, 32, 12, 8, '#3a1410'); r(cx - 5, 33, 3, 2, '#ffd040'); r(cx + 2, 33, 3, 2, '#ffd040'); r(cx - 4, 37, 8, 2, '#e8dcc8'); for (let i = -4; i < 4; i += 2) r(cx + i, 37, 1, 2, '#3a1410');
        r(cx - 33, 13, 66, 5, '#5a4646'); r(cx - 33, 13, 66, 1, '#8a7070'); r(cx - 31, 14, 62, 4, '#d8300c'); r(cx - 25, 14, 11, 1, '#ff8a3a'); r(cx + 6, 15, 13, 1, '#ff8a3a'); r(cx - 4, 14, 4, 2, '#ffd040'); r(cx + 22, 14, 3, 2, '#ffd040');
        [[cx - 17, 8], [cx + 13, 6], [cx - 2, 9]].forEach(([sx, sy], i) => { r(sx - 2, sy, 5, 6, '#e8eef8'); r(sx - 1, sy + 1, 1, 1, '#1a1024'); r(sx + 1, sy + 1, 1, 1, '#1a1024'); r(sx, sy + 3, 1, 1, '#1a1024'); r(sx - 4 + (i % 2), sy + 2 - i % 2, 2, 1, '#e8eef8'); r(sx + 3, sy + 1 + i % 2, 2, 1, '#e8eef8'); });
        lanterns.push({ x: cx, y: 15, col: '#ff5a1a', r: 20, a: 0.36 }, { x: cx, y: h - 8, col: '#ffb040', r: 18, a: 0.32 });
      }, x, y);
      emit.push({ x, y: y - 49, k: 'boil', w: 58 }, { x, y: y - 8, k: 'fire', w: 60 });
    },
    mirror(x, y) {   // 업경대: 금테 둥근 거울 · 비친 푸른 빛 · 불꽃 무늬 · 보주
      x *= T; y *= T;
      makeObj(46, 66, (x2, w, h) => { const r = rectOn(x2), cx = w / 2, G1 = '#c8a040', G2 = '#ffe08a', G3 = '#7a5a20', R0 = 18, cy0 = 23;
        r(3, h - 8, w - 6, 8, '#3a3040'); r(3, h - 8, w - 6, 1, '#5a5066'); r(7, h - 15, w - 14, 7, '#4a4054'); r(7, h - 15, w - 14, 1, '#6a6076'); for (let i = 9; i < w - 9; i += 6) r(i, h - 12, 3, 2, '#2a2234');
        r(cx - 4, h - 25, 8, 10, G3); r(cx - 3, h - 25, 2, 10, G1); r(cx - 7, h - 25, 14, 2, G1);
        disc0(r, cx, cy0, R0 + 1, '#0f0c18'); disc0(r, cx, cy0, R0, G1); disc0(r, cx, cy0, R0 - 2, G3); disc0(r, cx, cy0, R0 - 3, '#2a5a9a'); disc0(r, cx - 1, cy0 - 1, R0 - 6, '#4a8ac8'); disc0(r, cx - 3, cy0 - 4, R0 - 11, '#6ab0e0');
        r(cx - 9, cy0 - 10, 3, 7, '#d8f0ff'); r(cx - 6, cy0 - 12, 2, 3, '#ffffff'); r(cx + 5, cy0 + 6, 2, 2, '#a8d8ff');
        for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, px = cx + Math.cos(a) * (R0 + 2), py = cy0 + Math.sin(a) * (R0 + 2); r(px - 1, py - 1, 3, 3, k % 2 ? G2 : G1); }
        r(cx - 3, 0, 6, 4, G2); r(cx - 2, 1, 4, 2, '#ff5a3a');
        lanterns.push({ x: cx, y: cy0, col: '#7ac8ff', r: 22, a: 0.26 });
      }, x, y);
      emit.push({ x, y: y - 43, k: 'shine' });
    },
    haetae(x, y, f) {   // 해태 석상 (불을 먹는 신수)
      x *= T; y *= T;
      const o = makeObj(24, 24, (x2, w, h) => { const r = rectOn(x2), S1 = '#8a8494', S2 = '#aaa4b4', S3 = '#5a5464';
        r(1, h - 4, 22, 4, S3); r(1, h - 4, 22, 1, S2); r(4, 10, 14, 10, S1); r(4, 10, 14, 1, S2); for (let i = 5; i < 17; i += 3) r(i, 13, 2, 1, S3);
        r(3, 16, 4, 5, S1); r(15, 16, 4, 5, S1); r(3, 20, 4, 1, S3); r(15, 20, 4, 1, S3);
        r(12, 2, 11, 10, S1); r(12, 2, 11, 1, S2); r(14, 0, 2, 3, S1); r(19, 0, 2, 3, S1); r(18, 5, 2, 2, '#1a1020'); r(18, 5, 1, 1, '#ffd34a'); r(20, 9, 3, 1, S3); for (let i = 12; i < 22; i += 2) r(i, 12, 1, 2, S3);
        r(1, 6, 4, 5, S1); r(0, 4, 3, 3, S2);
      }, x, y);
      if (f < 0) o.img = flipX(o.img);
    },
  };
  // ===== 1환 세계 '삼도천' (MAP_W1): 랜드마크 · 소품 · 땅 무늬 =====
  function reedHouse(x2, w, h) {   // 갈대 지붕 수상 주막: 나무 기둥 · 판자벽 · 둥근 창 · 말린 생선 · '주' 깃발
    const r = rectOn(x2), base = h - 1, x0 = 7, ww = w - 14, wallH = 15, ry = base - 5 - wallH;
    r(x0 - 4, base - 5, ww + 8, 5, '#3a2a1e'); r(x0 - 4, base - 5, ww + 8, 1, '#6a4a30'); for (let i = x0 - 3; i < x0 + ww + 4; i += 4) r(i, base - 4, 1, 4, '#24180e');
    for (let i = 0; i < ww; i += 3) { r(x0 + i, ry, 3, wallH, i % 6 ? '#6a4a30' : '#5a3e28'); r(x0 + i, ry, 1, wallH, '#7e5a3a'); }
    r(x0, ry + wallH - 1, ww, 1, '#2a1c12');
    const dx = Math.round(w / 2 - 5); r(dx, base - 18, 10, 13, '#1a100a'); r(dx + 1, base - 17, 8, 12, '#ffcf6a'); r(dx + 1, base - 13, 8, 1, '#b07a2a'); r(dx + 4, base - 17, 1, 12, '#b07a2a');
    disc0(r, x0 + 7, ry + 6, 3, '#1a100a'); disc0(r, x0 + 7, ry + 6, 2, '#ffd890'); r(x0 + 7, ry + 4, 1, 5, '#b07a2a'); lanterns.push({ x: x0 + 7, y: ry + 6, col: '#ffcf6a', r: 6, a: 0.2 });
    [x0 + ww - 12, x0 + ww - 8].forEach((fx, i) => { r(fx, ry + 3, 1, 3, '#3a2414'); r(fx - 1, ry + 6, 3, 6 - i, '#a8b8c0'); r(fx - 1, ry + 6, 1, 6 - i, '#d8e4ea'); r(fx, ry + 12 - i, 1, 1, '#6a7a84'); });
    for (let i = 0; i < 12; i++) { const k = i / 11, half = Math.round((ww / 2 + 8) * (0.35 + 0.65 * k)), y = ry - 12 + i; r(w / 2 - half, y, half * 2, 1, i === 11 ? '#5a4a28' : i % 3 === 0 ? '#c8b070' : i % 3 === 1 ? '#a89050' : '#b8a060'); }
    for (let i = 0; i < ww + 14; i += 3) r(w / 2 - (ww / 2 + 7) + i, ry - 1, 1, 2 + (i % 2), '#8a7440');
    r(w / 2 - 6, ry - 15, 12, 3, '#8a7440'); r(w / 2 - 3, ry - 17, 6, 2, '#a89050');
    r(w - 6, ry - 10, 1, wallH + 10, '#3a2414'); r(w - 13, ry - 9, 7, 10, '#f4f0e8'); r(w - 12, ry - 8, 5, 1, '#c83030'); r(w - 11, ry - 6, 3, 3, '#c83030'); r(w - 12, ry - 2, 5, 1, '#c83030');
    r(x0 - 2, ry - 2, 1, 5, '#2a1a10'); r(x0 - 4, ry + 3, 5, 6, '#1a0e10'); r(x0 - 3, ry + 4, 3, 4, '#7ac8ff'); lanterns.push({ x: x0 - 2, y: ry + 6, col: '#7ac8ff', r: 8, a: 0.28 });
    lanterns.push({ x: w / 2, y: base - 11, col: '#ffcf6a', r: 9, a: 0.22 });
  }
  function sotdaeGate(x2, w, h) {   // 솟대 문: 장대 위 나무 오리 · 금줄 · 오색 부적
    const r = rectOn(x2);
    [5, w - 8].forEach((px, i) => { r(px, 6, 3, h - 6, '#5a3e28'); r(px, 6, 1, h - 6, '#7e5a3a'); r(px - 1, h - 3, 5, 3, '#3a2a1e'); const d = i ? -1 : 1; r(px - 2, 2, 7, 3, '#6a4a30'); r(px + (d > 0 ? 3 : -2), 0, 3, 2, '#6a4a30'); r(px + (d > 0 ? 5 : -3), 1, 2, 1, '#e0a040'); r(px - 1, 3, 1, 1, '#1a1010'); });
    r(4, 12, w - 8, 2, '#6a4a30'); r(4, 12, w - 8, 1, '#8a6a44');
    for (let x = 7; x < w - 7; x++) { const y = 15 + Math.round(Math.sin((x - 7) / (w - 14) * Math.PI) * 4); r(x, y, 1, 1, '#c8b070'); if (x % 4 === 0) { r(x, y + 1, 1, 3, '#f4f0e0'); r(x, y + 4, 1, 1, '#f4f0e0'); } }
    ['#e04040', '#3a7ae0', '#f0c040', '#40a060'].forEach((c, i) => { const x = 10 + i * ((w - 22) / 3); r(x, 19 + (i % 2) * 2, 3, 6, c); r(x, 19 + (i % 2) * 2, 3, 1, lit(c, 1.3)); });
  }
  function stilts(x2, w, h) { const r = rectOn(x2); for (let x = 3; x < w - 3; x += 9) { r(x, 0, 3, h - 2, '#3a2a1e'); r(x, 0, 1, h - 2, '#5a4030'); r(x - 1, h - 3, 5, 1, 'rgba(160,200,255,0.35)'); } r(1, 0, w - 2, 2, '#2a1c12'); }
  function pilePost(x2, w, h) { const r = rectOn(x2); r(2, 2, 4, h - 2, '#4a3624'); r(2, 2, 1, h - 2, '#6a5034'); r(1, 1, 6, 2, '#5a4030'); r(1, h - 3, 6, 1, 'rgba(180,210,255,0.35)'); }
  function lilyPads(x2, w, h, seed, pink) { const r = rectOn(x2), rr = seeded(seed); for (let i = 0; i < 5; i++) { const cx = 3 + rr() * (w - 6), cy = 2 + rr() * (h - 4), rad = 2 + (rr() * 2 | 0); for (let yy = -rad + 1; yy < rad; yy++) { const ww = Math.round(rad * Math.sqrt(1 - (yy * yy) / (rad * rad))); r(cx - ww, cy + yy, ww * 2, 1, yy < 0 ? '#3a8a4a' : '#2a6a3a'); } r(cx, cy - rad + 1, 1, rad - 1, '#1a4a2a'); if (rr() < 0.4) { r(cx - 1, cy - 2, 3, 2, pink || '#f0a0c8'); r(cx, cy - 3, 1, 1, '#fff0f8'); } } }
  function snowPine(x2, w, h) { const r = rectOn(x2), cx = w / 2 | 0; r(cx - 1, h - 6, 3, 6, '#4a3424'); for (let i = 0; i < 5; i++) { const ww = (5 - i) * 2 + 1, y = h - 6 - i * 5; r(cx - ww, y - 4, ww * 2 + 1, 4, i % 2 ? '#1e3a3a' : '#284a48'); r(cx - ww, y - 4, ww * 2 + 1, 1, '#f0f6ff'); r(cx - ww + 1, y - 3, ww, 1, '#c8dcec'); } r(cx, h - 34, 1, 2, '#ffffff'); r(cx - 4, h - 2, 9, 2, 'rgba(240,248,255,0.8)'); }
  function blackTree(x2, w, h, seed) { const r = rectOn(x2), rr = seeded(seed), cx = w / 2 | 0; r(cx - 1, 6, 3, h - 6, '#140a0c'); r(cx - 1, 6, 1, h - 6, '#2a1618'); for (let i = 0; i < 6; i++) { const y = 6 + i * 3 + (rr() * 2 | 0), d = i % 2 ? 1 : -1, L0 = 3 + (rr() * 5 | 0); for (let k = 0; k < L0; k++) r(cx + d * (1 + k), y - (k >> 1), 1, 1, '#1a0c0e'); } r(cx - 5, h - 2, 11, 2, '#1a0c0e'); for (let k = 0; k < 4; k++) { const vx = cx - 6 + (rr() * 12 | 0); r(vx, 9 + (rr() * 6 | 0), 1, 3 + (rr() * 4 | 0), '#5a1a20'); } }
  function blossomTree(x2, w, h, seed) { const r = rectOn(x2), rr = seeded(seed), cx = w / 2 | 0; r(cx - 1, h - 12, 3, 12, '#4a3020'); r(cx - 1, h - 12, 1, 12, '#6a4a30'); [[0, 9, 8], [-6, 12, 5], [6, 12, 5], [-3, 5, 5], [4, 5, 5]].forEach(([dx, dy, rad]) => disc0(r, cx + dx, dy, rad, '#e89ab8')); [[-2, 7, 5], [-6, 11, 3], [5, 10, 3]].forEach(([dx, dy, rad]) => disc0(r, cx + dx, dy, rad, '#ffc0d8')); for (let k = 0; k < 24; k++) r(cx - 9 + (rr() * 18 | 0), 2 + (rr() * 14 | 0), 1, 1, rr() < 0.5 ? '#fff0f6' : '#c8708e'); r(cx - 5, h - 2, 11, 1, 'rgba(255,190,215,0.5)'); }
  function frozenStatue(x2) { statue(x2, 2, 19); const r = rectOn(x2); r(1, 2, 8, 2, '#f0f8ff'); r(2, 1, 6, 1, '#ffffff'); r(0, 17, 10, 3, 'rgba(200,236,255,0.75)'); r(7, 6, 1, 5, '#c8ecff'); r(2, 9, 1, 3, '#c8ecff'); }
  function incense(x2) { cauldron(x2, 2, 17); const r = rectOn(x2); r(6, 0, 1, 5, '#e8d8a8'); r(9, 1, 1, 4, '#e8d8a8'); r(12, 0, 1, 5, '#e8d8a8'); r(6, 0, 1, 1, '#ff6a3a'); r(9, 1, 1, 1, '#ff6a3a'); r(12, 0, 1, 1, '#ff6a3a'); }
  function crates(x2) { const r = rectOn(x2); [[0, 6, 10, 8], [9, 7, 9, 7], [3, 0, 9, 7]].forEach(([x, y, w, h]) => { r(x, y, w, h, '#7a5232'); r(x, y, w, 1, '#9a7044'); r(x, y + h - 1, w, 1, '#4a3020'); r(x + 1, y + 2, w - 2, 1, '#5a3a22'); r(x + (w >> 1), y + 1, 1, h - 2, '#5a3a22'); }); }
  function iceShards(x2, w, h, seed) { const r = rectOn(x2), rr = seeded(seed); for (let i = 0; i < 4; i++) { const x = 2 + (rr() * (w - 6) | 0), hh = 5 + (rr() * (h - 6) | 0); for (let k = 0; k < hh; k++) { const ww = Math.max(1, Math.round(3 * (1 - k / hh))); r(x - (ww >> 1), h - 1 - k, ww, 1, k > hh - 3 ? '#ffffff' : (x + k) % 3 ? '#9ad8f8' : '#c8f0ff'); } r(x - 1, h - 1, 3, 1, '#6aa8d8'); } }
  function deadReeds(x2, w, h, seed) { const r = rectOn(x2), rr = seeded(seed); for (let i = 1; i < w - 1; i += 2) { const hh = 5 + Math.round(rr() * (h - 7)); r(i, h - hh, 1, hh, i % 4 ? '#3a1e1e' : '#2a1414'); r(i, h - hh - 2, 1, 2, '#6a2a2a'); } }
  Object.assign(LM, {
    netrack(x, y) {   // 그물 덕장: 장대에 널어 말리는 그물 · 엎어 둔 고깃배 · 바구니 · 등불
      x *= T; y *= T;
      makeObj(76, 50, (x2, w, h) => { const r = rectOn(x2);
        [3, 25, 47, 69].forEach(px => { r(px, 6, 3, h - 14, '#5a3e28'); r(px, 6, 1, h - 14, '#7e5a3a'); r(px - 1, 4, 5, 2, '#6a4a30'); });
        r(2, 8, 72, 2, '#6a4a30'); r(2, 8, 72, 1, '#8a6a44');
        for (let s = 0; s < 3; s++) { const x0 = 5 + s * 22; for (let yy = 10; yy < 30 + (s % 2) * 3; yy++) for (let xx = x0; xx < x0 + 20; xx++) if ((xx + yy) % 4 === 0 || (xx - yy + 64) % 4 === 0) r(xx, yy + Math.round(Math.sin((xx - x0) / 19 * Math.PI) * 2), 1, 1, s === 1 ? '#a89a7a' : '#8a9a8a'); r(x0, 30 + (s % 2) * 3, 20, 1, '#6a5a40'); [x0 + 4, x0 + 12].forEach(fx => { r(fx, 12 + s, 3, 2, '#c8d8e0'); r(fx + 3, 12 + s, 1, 2, '#8a9aa0'); }); }
        for (let yy = 0; yy < 9; yy++) { const half = Math.round(17 * Math.sqrt(1 - Math.pow((yy - 4) / 5, 2))); r(20 - half, h - 10 + yy, half * 2, 1, yy < 2 ? '#7a5434' : yy > 6 ? '#2a1a10' : '#5a3a22'); } for (let i = 6; i < 34; i += 5) r(i, h - 9, 1, 6, '#3a2414');
        [[46, h - 8, '#a88a5a'], [55, h - 7, '#8a6a3a']].forEach(([bx, by, c]) => { r(bx, by, 8, 6, c); r(bx, by, 8, 1, lit(c, 1.3)); for (let i = 1; i < 8; i += 2) r(bx + i, by + 1, 1, 5, lit(c, 0.75)); });
        r(62, h - 26, 1, 18, '#3a2414'); r(60, h - 26, 5, 1, '#3a2414'); r(60, h - 25, 5, 6, '#1a0e10'); r(61, h - 24, 3, 4, '#b8ff9a'); lanterns.push({ x: 62, y: h - 22, col: '#b8ff9a', r: 10, a: 0.28 });
      }, x, y);
    },
    jangpair(x, y) {   // 천하대장군 · 지하여장군: 사람 키 세 배 장승 둘 · 부릅뜬 눈 · 송곳니 · 붉은/푸른 몸통
      x *= T; y *= T;
      makeObj(46, 66, (x2, w, h) => { const r = rectOn(x2);
        [[4, '#b0402a', '#d86a4a', '#7a2418', 1], [28, '#3a6a5a', '#5a9a7a', '#24443a', 0]].forEach(([px, c, c2, c3, gat]) => {
          r(px - 1, h - 4, 16, 4, '#3a2a1e'); r(px + 1, 22, 12, h - 26, '#8a6a44'); r(px + 1, 22, 2, h - 26, '#a8865a'); r(px + 11, 22, 2, h - 26, '#5a4028');
          for (let yy = 36; yy < h - 8; yy += 5) r(px + 5, yy, 4, 3, c3);
          r(px, 8, 14, 16, c); r(px, 8, 2, 16, c2); r(px + 12, 8, 2, 16, c3);
          r(px + 2, 12, 4, 3, '#f4f0e0'); r(px + 8, 12, 4, 3, '#f4f0e0'); r(px + 3, 13, 2, 2, '#1a1010'); r(px + 9, 13, 2, 2, '#1a1010'); r(px + 2, 10, 4, 1, '#1a1010'); r(px + 8, 10, 4, 1, '#1a1010');
          r(px + 6, 15, 2, 3, c3); r(px + 3, 19, 8, 3, '#1a1010'); r(px + 4, 19, 1, 2, '#f4f0e0'); r(px + 9, 19, 1, 2, '#f4f0e0');
          if (gat) { r(px - 3, 6, 20, 2, '#1a1418'); r(px + 3, 0, 8, 6, '#1a1418'); r(px + 4, 1, 6, 1, '#3a3440'); } else { r(px + 1, 3, 12, 5, '#1a1418'); r(px + 5, 0, 4, 3, '#1a1418'); r(px + 3, 4, 8, 1, '#c84040'); }
          r(px + 4, 26, 6, 1, '#1a1010'); r(px + 5, 28, 4, 1, '#1a1010'); r(px + 4, 30, 6, 1, '#1a1010');
        });
        r(17, 30, 12, 1, '#c8b070'); for (let i = 18; i < 28; i += 3) r(i, 31, 1, 3, '#f4f0e0');
      }, x, y);
    },
    sunset() {},   // 노을: 땅(물)에 비친 해 — groundDecoW1 이 그림
    junk(x, y) {   // 황포돛배: 강에 댄 큰 배 · 펼친 누런 돛 · 붉은 깃발 · 노
      x *= T; y *= T;
      makeObj(60, 98, (x2, w, h) => { const r = rectOn(x2), cx = w / 2, L0 = h - 12;
        const half = yy => { const k = (yy - 4) / L0; let hf = 19; if (k < 0.22) hf = 19 * Math.sqrt(k / 0.22); if (k > 0.86) hf = 19 * (1 - (k - 0.86) / 0.14 * 0.35); return Math.max(1, Math.round(hf)); };
        for (let yy = 6; yy < h - 2; yy++) { const hf = half(yy) + 3; r(cx - hf, yy, hf * 2, 1, 'rgba(0,10,30,0.32)'); }
        for (let yy = 4; yy < h - 6; yy++) { const hf = half(yy); r(cx - hf, yy, hf * 2, 1, '#4a3020'); r(cx - hf, yy, 2, 1, '#8a6038'); r(cx + hf - 2, yy, 2, 1, '#241408'); if (hf > 5) r(cx - hf + 3, yy, hf * 2 - 6, 1, yy % 6 === 0 ? '#5a3a24' : '#6a4a2c'); }
        r(cx - 1, 8, 3, 70, '#5a3a22'); r(cx, 8, 1, 70, '#7a5232');
        for (let yy = 0; yy < 46; yy++) { const ww = 26 + Math.round(Math.sin(yy / 45 * Math.PI) * 3); r(cx - ww, 18 + yy, ww * 2, 1, yy % 9 === 0 ? '#8a6a2a' : yy % 2 ? '#d8b048' : '#e4bc58'); r(cx - ww, 18 + yy, 1, 1, '#6a4a1a'); r(cx + ww - 1, 18 + yy, 1, 1, '#6a4a1a'); }
        r(cx - 8, 30, 16, 14, '#c89a38'); r(cx - 6, 32, 12, 2, '#8a2a1a'); r(cx - 2, 34, 4, 8, '#8a2a1a');
        r(cx + 1, 2, 8, 6, '#c83030'); r(cx + 1, 2, 8, 1, '#e85050'); r(cx + 9, 4, 3, 2, '#c83030');
        r(cx - 12, h - 26, 24, 12, '#3a2418'); r(cx - 12, h - 26, 24, 1, '#6a4a30'); r(cx - 4, h - 22, 8, 6, '#ffcf6a'); lanterns.push({ x: cx, y: h - 19, col: '#ffcf6a', r: 10, a: 0.24 });
        [[-22, 50], [22, 58]].forEach(([dx, yy]) => { r(cx + dx - (dx < 0 ? 8 : 0), yy, 10, 2, '#6a4a30'); r(cx + dx + (dx < 0 ? -10 : 8), yy - 1, 3, 4, '#8a6a44'); });
        [[cx - 15, 14], [cx + 15, h - 12]].forEach(([lx, ly]) => { r(lx - 2, ly - 3, 5, 7, '#1a0e10'); r(lx - 1, ly - 2, 3, 5, '#ffe08a'); lanterns.push({ x: lx, y: ly, col: '#ffe08a', r: 11, a: 0.3 }); });
      }, x, y);
    },
    bell(x, y) {   // 안개 종각: 붉은 기둥 · 기와 · 커다란 청동 종 · 당목
      x *= T; y *= T;
      makeObj(44, 54, (x2, w, h) => { const r = rectOn(x2), cx = w / 2;
        r(2, h - 5, w - 4, 5, '#4a4048'); r(2, h - 5, w - 4, 1, '#6a5e66');
        [5, w - 8].forEach(px => { r(px, 16, 3, h - 21, '#9a2a2a'); r(px, 16, 1, h - 21, '#c84040'); });
        r(3, 14, w - 6, 3, '#2a6a5a'); for (let i = 4; i < w - 4; i += 4) r(i, 15, 2, 1, '#e0a040');
        roofOn(r, cx, 2, 12, w - 14, w + 2, ROOF); r(cx - 2, 0, 4, 2, '#e0b040');
        for (let yy = 0; yy < 18; yy++) { const ww = 6 + Math.round(yy * 0.4) + (yy > 14 ? 1 : 0); r(cx - ww, 20 + yy, ww * 2, 1, yy < 2 ? '#7a9a6a' : yy % 5 === 0 ? '#3a5a44' : '#4a7058'); r(cx - ww, 20 + yy, 2, 1, '#8ab08a'); }
        r(cx - 2, 17, 4, 3, '#3a5a44'); r(cx - 5, 26, 10, 1, '#c8a040'); r(cx - 2, 30, 4, 4, '#c8a040'); r(cx - 1, 31, 2, 2, '#e8d080');
        r(w - 7, 26, 1, 8, '#3a2414'); r(w - 13, 28, 8, 3, '#7a5232');
        lanterns.push({ x: cx, y: 30, col: '#c8e8d8', r: 14, a: 0.14 });
      }, x, y);
    },
    pagoda(x, y) {   // 연등탑: 다섯 층 나무탑 · 층마다 매단 연꽃 등 (분홍 · 주황 · 흰) · 꼭대기 보주
      x *= T; y *= T;
      const LC = ['#ff8ac8', '#ffb040', '#fff0f8', '#ff6a8a', '#ffd34a'];
      makeObj(64, 104, (x2, w, h) => { const r = rectOn(x2), cx = w / 2;
        r(cx - 22, h - 6, 44, 6, '#4a3e48'); r(cx - 22, h - 6, 44, 1, '#7a6a78'); r(cx - 18, h - 10, 36, 4, '#5a4a58'); r(cx - 18, h - 10, 36, 1, '#8a7a88');
        for (let t = 0; t < 5; t++) { const bw = 30 - t * 5, by = h - 10 - t * 17, wallH = 9;
          r(cx - bw / 2, by - wallH, bw, wallH, '#8a2a2a'); r(cx - bw / 2, by - wallH, 2, wallH, '#c84040'); r(cx - 3, by - wallH + 2, 6, wallH - 2, '#ffd890'); lanterns.push({ x: cx, y: by - 5, col: '#ffd890', r: 6, a: 0.2 });
          roofOn(r, cx, by - wallH - 7, 7, bw - 2, bw + 16, ROOF); r(cx - bw / 2 - 9, by - wallH - 2, 3, 2, ROOF[0]); r(cx + bw / 2 + 6, by - wallH - 2, 3, 2, ROOF[0]);
          [cx - bw / 2 - 7, cx + bw / 2 + 6].forEach((lx, i) => { const c = LC[(t * 2 + i) % 5]; r(lx, by - wallH - 1, 1, 3, '#2a1a10'); r(lx - 2, by - wallH + 2, 5, 4, c); r(lx - 2, by - wallH + 2, 5, 1, '#fff8fc'); r(lx - 3, by - wallH + 3, 1, 2, lit(c, 0.8)); r(lx + 3, by - wallH + 3, 1, 2, lit(c, 0.8)); lanterns.push({ x: lx, y: by - wallH + 4, col: c, r: 9, a: 0.3 }); });
        }
        const ty = h - 10 - 5 * 17; r(cx - 1, ty - 10, 2, 8, '#c8a040'); disc0(r, cx, ty - 12, 3, '#ffe08a'); r(cx - 1, ty - 14, 2, 2, '#ffffff'); lanterns.push({ x: cx, y: ty - 12, col: '#ffe08a', r: 14, a: 0.35 });
        for (let i = 0; i < 2; i++) { const sx = i ? cx + 4 : cx - 5; for (let yy = ty - 2; yy < h - 12; yy += 3) r(sx + (i ? 1 : -1) * Math.round((yy - ty) * 0.25), yy, 1, 1, '#c8b070'); }
      }, x, y);
      emit.push({ x, y: y - 96, k: 'shine' }, { x, y: y - 60, k: 'petal', w: 40 });
    },
    waterfall(x, y) {   // 달빛 폭포: 절벽 · 쏟아지는 물줄기 (움직이는 물결) · 물보라 · 이끼 · 달빛
      x *= T; y *= T;
      makeObj(80, 104, (x2, w, h) => { const r = rectOn(x2), cx = w / 2, RK = ['#3a4452', '#2a323e', '#6a7888', '#1a2028'];
        for (let yy = 0; yy < h - 14; yy++) { const ww = 34 - Math.round(yy * 0.06); r(cx - ww - 6, yy, 12, 1, yy % 7 < 2 ? RK[2] : RK[0]); r(cx + ww - 6, yy, 12, 1, yy % 9 < 2 ? RK[2] : RK[1]); r(cx - ww + 4, yy, 3, 1, RK[3]); r(cx + ww - 7, yy, 3, 1, RK[3]); }
        for (let i = 0; i < 12; i++) { const px = cx + (i % 2 ? 1 : -1) * (26 + (i * 5) % 8), py = 8 + i * 7; r(px, py, 4, 2, '#3a6a4a'); r(px + 1, py + 2, 2, 2, '#2a5a3a'); }
        for (let yy = 0; yy < h - 12; yy++) { const ww = 22 - Math.round(yy * 0.04); r(cx - ww, yy, ww * 2, 1, '#3a6aa8'); for (let xx = -ww; xx < ww; xx += 3) r(cx + xx, yy, 1, 1, (xx + yy * 3) % 7 === 0 ? '#e8f4ff' : '#7aaee0'); }
        r(cx - 24, 0, 48, 3, '#c8e4ff'); r(cx - 22, 3, 44, 1, '#ffffff');
        for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI, px = cx + Math.cos(a) * 30 * (0.6 + (i % 3) * 0.2), py = h - 14 + Math.sin(a) * -6 - (i % 4); r(px - 1, py, 3, 2, i % 3 ? '#e8f4ff' : '#ffffff'); }
        lanterns.push({ x: cx, y: h - 30, col: '#c8e4ff', r: 26, a: 0.16 }, { x: cx, y: 30, col: '#a8d0ff', r: 20, a: 0.12 });
      }, x, y);
      emit.push({ x, y: y - 100, k: 'falls', w: 40, h: 88 }, { x, y: y - 14, k: 'spray', w: 56 });
    },
    mill(x, y) {   // 물레방아: 초가 방앗간 · 도는 큰 바퀴 (emit wheel)
      x *= T; y *= T;
      makeObj(58, 46, (x2, w, h) => { const r = rectOn(x2); thatched(x2, 18, h - 1, 38, false); r(16, h - 4, 40, 4, '#3a2a1e'); r(30, h - 16, 8, 12, '#2a1a10'); r(31, h - 15, 6, 11, '#ffcf6a'); lanterns.push({ x: 34, y: h - 10, col: '#ffcf6a', r: 8, a: 0.22 });
        r(2, h - 16, 16, 3, '#5a3e28'); r(2, h - 16, 16, 1, '#7e5a3a'); r(0, h - 17, 3, 3, '#3a6aa8'); }, x, y);
      emit.push({ x: x - 22, y: y - 16, k: 'wheel', w: 15 }, { x: x - 22, y: y - 2, k: 'spray', w: 24 });
    },
    icebones(x, y) {   // 얼어붙은 이무기 뼈: 얼음 속 긴 등뼈와 갈비 · 뿔 달린 해골 · 얼음 덩어리
      x *= T; y *= T;
      makeObj(110, 64, (x2, w, h) => { const r = rectOn(x2), B = '#e8e4d8', B2 = '#b8b0a0', B3 = '#8a8070';
        for (let i = 0; i < 9; i++) { const ix = 6 + i * 12, iy = h - 10 - Math.round(Math.sin(i / 8 * Math.PI) * 4), iw = 12 + (i % 3) * 3, ih = 9 + (i % 2) * 4; r(ix, iy - ih, iw, ih, 'rgba(170,220,250,0.45)'); r(ix, iy - ih, iw, 1, 'rgba(240,252,255,0.8)'); r(ix + 1, iy - ih + 1, 1, ih - 2, 'rgba(255,255,255,0.5)'); }
        const sp = k => [12 + k * 86, h - 18 - Math.round(Math.sin(k * Math.PI) * 30)];
        for (let k = 0; k <= 1.0001; k += 0.012) { const [px, py] = sp(k); r(px, py, 3, 3, B2); r(px, py, 3, 1, B); }
        for (let k = 0.08; k < 0.92; k += 0.075) { const [px, py] = sp(k), ln = 10 + Math.round(Math.sin(k * Math.PI) * 8); for (let j = 0; j < ln; j++) { r(px - 3 - Math.round(j * 0.35), py + 2 + j, 2, 1, B); r(px + 4 + Math.round(j * 0.35), py + 2 + j, 2, 1, B2); } r(px, py - 2, 3, 2, B3); }
        const [hx, hy] = sp(1); r(hx - 2, hy - 2, 16, 10, B); r(hx - 2, hy - 2, 16, 1, '#ffffff'); r(hx + 8, hy + 2, 4, 3, '#1a2a3a'); r(hx + 9, hy + 3, 2, 1, '#5ac8ff'); r(hx + 12, hy + 6, 8, 4, B2); for (let i = 0; i < 4; i++) r(hx + 13 + i * 2, hy + 9, 1, 2, '#ffffff');
        r(hx + 2, hy - 8, 2, 7, B2); r(hx + 1, hy - 10, 2, 3, B); r(hx + 6, hy - 6, 2, 5, B2); r(hx + 6, hy - 8, 2, 2, B);
        const [tx, ty] = sp(0); for (let j = 0; j < 8; j++) r(tx - j, ty + j, 2, 2, B2);
        for (let i = 0; i < 18; i++) r(4 + i * 6, h - 4 + (i % 2), 4, 1, '#d8f0ff');
        lanterns.push({ x: w / 2, y: h - 30, col: '#a8e8ff', r: 28, a: 0.14 }, { x: hx + 10, y: hy + 3, col: '#5ac8ff', r: 8, a: 0.4 });
      }, x, y);
      emit.push({ x, y: y - 44, k: 'shine' });
    },
    icecrystal(x, y) {   // 얼음 결정 무리: 빛나는 큰 수정 기둥
      x *= T; y *= T;
      makeObj(44, 48, (x2, w, h) => { const r = rectOn(x2);
        [[22, 44, 7], [12, 30, 5], [32, 34, 5], [6, 18, 3], [39, 20, 3], [17, 22, 4]].forEach(([cx, hh, hw]) => { for (let k = 0; k < hh; k++) { const ww = k > hh - hw ? Math.max(1, Math.round(hw * (hh - k) / hw)) : hw; r(cx - ww, h - 2 - k, ww * 2, 1, k % 11 === 0 ? '#ffffff' : '#8ad0f0'); r(cx - ww, h - 2 - k, Math.max(1, ww >> 1), 1, '#d8f4ff'); r(cx + ww - 1, h - 2 - k, 1, 1, '#4a90c0'); } });
        r(2, h - 3, w - 4, 3, '#e8f4ff'); lanterns.push({ x: 22, y: h - 22, col: '#8ae0ff', r: 18, a: 0.26 });
      }, x, y);
      emit.push({ x, y: y - 30, k: 'shine' });
    },
    wreck(x, y) {   // 가라앉은 해골 배: 기울어진 선체 · 부러진 돛대 · 찢긴 돛 · 해골 선수상 · 붉은 등
      x *= T; y *= T;
      makeObj(84, 66, (x2, w, h) => { const r = rectOn(x2);
        for (let xx = 0; xx < 72; xx++) { const top = 34 + Math.round(xx * 0.18) - (xx < 10 ? 10 - xx : 0), bot = h - 10 + Math.round(Math.sin(xx / 71 * Math.PI) * 2); r(6 + xx, top, 1, bot - top, xx % 8 === 0 ? '#1e120e' : '#3a2620'); r(6 + xx, top, 1, 2, '#5a3a2e'); if (xx % 13 === 5) r(6 + xx, top + 6, 4, 3, '#0e0606'); }
        for (let xx = 0; xx < 72; xx += 6) r(6 + xx, h - 12 + Math.round(Math.sin(xx / 71 * Math.PI) * 2), 4, 2, '#e04050');
        r(40, 6, 3, 34, '#3a2a22'); r(40, 6, 1, 34, '#5a4030'); r(36, 4, 8, 3, '#3a2a22'); r(42, 2, 2, 3, '#3a2a22');
        for (let yy = 0; yy < 20; yy++) { const ww = 14 - Math.abs(yy - 9) + (yy % 3); r(43, 9 + yy, ww, 1, yy % 4 === 0 ? '#5a4a44' : '#8a7a70'); } r(50, 14, 3, 3, '#140808'); r(46, 22, 2, 4, '#140808');
        r(0, 22, 10, 9, '#e8dcc8'); r(1, 24, 3, 3, '#140808'); r(6, 24, 3, 3, '#140808'); r(2, 25, 1, 1, '#ff3a4a'); r(7, 25, 1, 1, '#ff3a4a'); r(2, 29, 6, 2, '#c8bca8'); for (let i = 2; i < 8; i += 2) r(i, 29, 1, 1, '#140808');
        [[20, 30], [66, 40]].forEach(([lx, ly]) => { r(lx, ly - 7, 1, 6, '#2a1a10'); r(lx - 2, ly - 2, 5, 6, '#1a0e10'); r(lx - 1, ly - 1, 3, 4, '#ff4a5a'); lanterns.push({ x: lx, y: ly + 1, col: '#ff4a5a', r: 12, a: 0.32 }); });
        for (let i = 0; i < 50; i++) r(4 + (i * 7) % 76, h - 7 + (i % 3), 3, 1, i % 2 ? '#ff7a8a' : '#c83a4a');
      }, x, y);
      emit.push({ x: x + 4, y: y - 8, k: 'bubble', w: 60, col: '#ff8a9a' });
    },
    starmirror(x, y) {   // 별 거울: 호수 섬 위 떠 있는 거대한 둥근 거울 · 별자리가 비침 · 돌 받침
      x *= T; y *= T;
      makeObj(58, 76, (x2, w, h) => { const r = rectOn(x2), cx = w / 2, cy0 = 28, R0 = 22, G1 = '#c8a040', G2 = '#ffe08a', G3 = '#7a5a20';
        r(cx - 20, h - 8, 40, 8, '#4a4460'); r(cx - 20, h - 8, 40, 1, '#7a7498'); r(cx - 14, h - 14, 28, 6, '#5a5470'); r(cx - 14, h - 14, 28, 1, '#8a84a8');
        r(cx - 3, cy0 + R0, 6, h - 14 - cy0 - R0, G3); r(cx - 2, cy0 + R0, 2, h - 14 - cy0 - R0, G1);
        disc0(r, cx, cy0, R0 + 2, '#0f0c18'); disc0(r, cx, cy0, R0 + 1, G1); disc0(r, cx, cy0, R0 - 1, G3); disc0(r, cx, cy0, R0 - 2, '#0a0a2a'); disc0(r, cx - 2, cy0 - 2, R0 - 8, '#1a1a4a');
        const st = [[-8, -10], [-2, -6], [5, -11], [9, -3], [3, 4], [-6, 6], [-11, 0], [12, 7]]; st.forEach(([dx, dy], i) => { r(cx + dx, cy0 + dy, 1, 1, '#ffffff'); if (i % 2 === 0) { r(cx + dx - 1, cy0 + dy, 3, 1, '#c8c8ff'); r(cx + dx, cy0 + dy - 1, 1, 3, '#c8c8ff'); } });
        for (let i = 0; i < st.length - 3; i++) { const [ax, ay] = st[i], [bx, by] = st[i + 1]; for (let k = 1; k < 5; k++) r(cx + Math.round(ax + (bx - ax) * k / 5), cy0 + Math.round(ay + (by - ay) * k / 5), 1, 1, '#6a6ac8'); }
        r(cx - 13, cy0 - 14, 4, 2, '#e8e8ff'); r(cx - 15, cy0 - 11, 2, 3, '#e8e8ff');
        for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, px = cx + Math.cos(a) * (R0 + 3), py = cy0 + Math.sin(a) * (R0 + 3); r(px - 1, py - 1, 3, 3, k % 2 ? G2 : G1); }
        r(cx - 3, 0, 6, 4, G2); r(cx - 1, 1, 2, 2, '#c8a0ff');
        lanterns.push({ x: cx, y: cy0, col: '#a8a0ff', r: 30, a: 0.24 });
      }, x, y);
      emit.push({ x, y: y - 48, k: 'shine' }, { x, y: y - 48, k: 'orbit', w: 30 });
    },
    farGate(x, y) {   // 피안문: 금빛 일주문 · 겹처마 · 연꽃 장식 · 문 안의 흰 빛
      x *= T; y *= T;
      makeObj(76, 60, (x2, w, h) => { const r = rectOn(x2), cx = w / 2, G1 = '#d8a838', G2 = '#ffe08a', G3 = '#8a6018';
        [10, w - 17].forEach(px => { r(px - 2, h - 5, 11, 5, '#a89a78'); r(px - 2, h - 5, 11, 1, '#d8cca8'); r(px, 22, 7, h - 27, G1); r(px, 22, 2, h - 27, G2); r(px + 5, 22, 2, h - 27, G3); for (let yy = 28; yy < h - 6; yy += 8) r(px, yy, 7, 1, G3); });
        for (let yy = 26; yy < h - 5; yy++) { const ww = 13 - Math.max(0, Math.round((yy - 26) * 0.05)); r(cx - ww, yy, ww * 2, 1, yy % 2 ? '#fff8e0' : '#fff2c8'); }
        r(6, 20, w - 12, 4, '#2a6a5a'); for (let i = 8; i < w - 8; i += 4) { r(i, 21, 2, 1, G2); r(i + 2, 22, 1, 1, '#e05050'); }
        roofOn(r, cx, 6, 14, w - 22, w + 2, ['#3a2c16', '#8a6018', '#a87a28']); r(0, 18, 6, 2, '#3a2c16'); r(w - 6, 18, 6, 2, '#3a2c16'); r(0, 16, 3, 2, G2); r(w - 3, 16, 3, 2, G2);
        r(cx - 24, 4, 48, 2, '#3a2c16'); r(cx - 4, 0, 8, 4, G2); r(cx - 3, 1, 6, 2, '#ffffff');
        r(cx - 10, 24, 20, 7, G1); r(cx - 9, 25, 18, 5, '#2a1a08'); [-6, -1, 4].forEach(dx => r(cx + dx, 26, 2, 3, G2));
        [cx - 18, cx + 17].forEach(lx => { r(lx - 2, 32, 5, 4, '#ffb0d0'); r(lx - 1, 30, 3, 2, '#ffe0f0'); });
        lanterns.push({ x: cx, y: h - 18, col: '#fff0c0', r: 24, a: 0.3 }, { x: cx, y: 10, col: '#ffe08a', r: 16, a: 0.2 });
      }, x, y);
      emit.push({ x, y: y - 56, k: 'shine' }, { x, y: y - 30, k: 'petal', w: 50 });
    },
  });
  // 지역 소품 (1환 세계): 살펴보기 소품(종류 · 개수 = 원래 지역) + 지역 장식
  function buildW1(k, L, prop) {
    const P = (x, y) => [x * T, y * T];
    (L.props || []).forEach(([kind, x, y]) => { const [px, py] = P(x, y); let o;
      if (kind === 'jangseung') o = makeObj(10, 24, (x2) => x2.drawImage(SP.jangseung(), 0, 1), px, py);
      else if (kind === 'jars') o = makeObj(24, 12, (x2) => jars(x2, 3, 11), px, py);
      else if (kind === 'cairn') o = makeObj(16, 18, (x2) => cairn(x2, 8, 17), px, py);
      else if (kind === 'tree') o = xmas ? xmasTree(px, py, true) : makeObj(26, 46, (x2) => tree(x2, 12, 45), px, py);
      else if (kind === 'boat') o = makeObj(24, 10, (x2) => x2.drawImage(SP.boat(), 1, 1), px, py);
      else if (kind === 'statue') o = makeObj(10, 20, (x2) => frozenStatue(x2), px, py);
      else if (kind === 'lamp') o = makeObj(12, 22, (x2) => stoneLamp(x2, 2, 21), px, py);
      else if (kind === 'cauldron') { o = makeObj(18, 18, (x2) => incense(x2), px, py); lanterns.push({ x: px, y: py - 8, col: k === 'w1mirror' ? '#c8a0ff' : '#ff7a20', r: 9, a: 0.3 }); emit.push({ x: px, y: py - 18, k: 'incense' }); }
      prop(o, kind);
    });
    const reedAt = (list, seed) => list.forEach(([x, y, w], i) => makeObj((w || 14), 14, (x2, ww, hh) => reeds(x2, ww, hh, seed + i), x * T, y * T));
    const lily = (list, seed, pink) => list.forEach(([x, y], i) => makeObj(26, 14, (x2, w, h) => lilyPads(x2, w, h, seed + i, pink), x * T, y * T));
    if (k === 'w1delta') {
      reedAt([[1.6, 15.6, 18], [3.8, 16.4], [8.4, 16.8], [10.6, 17.4], [15.4, 17.4, 18], [19.8, 16.6], [23.6, 15.6, 18], [2.4, 20.0], [6.6, 20.6], [16.4, 21.4], [20.6, 20.4, 18], [24.2, 18.8]], 41);
      lily([[3.2, 18.4], [17.2, 19.6], [22.6, 17.8]], 11);
      makeObj(30, 18, (x2, w, h) => ferry(x2, w, h), 2.4 * T, 19.2 * T); lanterns.push({ x: 2.4 * T + 6, y: 19.2 * T - 12, col: '#b8ff9a', r: 8, a: 0.3 });
    }
    if (k === 'w1stones') {
      reedAt([[6.2, 4.6], [10.8, 6.6], [6.0, 18.6], [11.0, 21.2], [6.8, 27.6], [11.4, 28.4]], 61);
      lily([[8.6, 9.6], [7.6, 25.6]], 21, '#ffb070');
      makeObj(18, 30, (x2) => { const r = rectOn(x2); r(8, 4, 1, 26, '#3a2414'); r(2, 6, 14, 10, '#f4ecd8'); r(3, 7, 12, 8, '#ffe0c0'); r(4, 9, 6, 1, '#e07040'); r(5, 11, 7, 1, '#c84a30'); r(4, 12, 3, 2, '#3a6a5a'); r(3, 26, 12, 4, '#5a3a22'); }, 2.6 * T, 12.8 * T);
    }
    if (k === 'w1pier') {
      [[2.2, 6.6], [4.6, 6.6], [1.4, 14.6], [4.0, 14.6], [3.4, 20.6], [5.8, 20.6], [7.6, 3.2], [7.6, 9.8], [7.6, 16.4], [7.6, 24.2]].forEach(([x, y]) => makeObj(8, 14, (x2, w, h) => pilePost(x2, w, h), x * T, y * T));
      [[10.6, 23.2], [13.4, 19.6], [19.2, 12.8]].forEach(([x, y]) => makeObj(20, 16, (x2) => crates(x2), x * T, y * T));
      makeObj(30, 18, (x2, w, h) => ferry(x2, w, h), 4.4 * T, 23.6 * T); lanterns.push({ x: 4.4 * T + 6, y: 23.6 * T - 12, col: '#ffe08a', r: 8, a: 0.3 });
    }
    if (k === 'w1lantern') {
      const stiltUnder = (x, y, w) => makeObj(w, 22, (x2, ww, hh) => stilts(x2, ww, hh), x * T, y * T + 20);
      [[L.pos.tavern, 60], [L.pos.stall, 40], [L.pos.mudang, 26], [L.pos.board, 20], [L.pos.shrine, 30]].forEach(([p, w]) => stiltUnder(p[0], p[1], w));
      lily([[4.6, 8.6], [20.6, 8.8], [7.2, 15.6], [18.4, 15.2], [5.4, 22.8], [21.0, 23.4]], 31, '#ff8ac8');
      [[2.6, 9.6], [22.8, 9.2], [8.2, 23.6]].forEach(([x, y]) => { makeObj(30, 18, (x2, w, h) => ferry(x2, w, h), x * T, y * T); lanterns.push({ x: x * T + 6, y: y * T - 12, col: '#ff8ac8', r: 8, a: 0.3 }); });
    }
    if (k === 'w1falls') {
      [[9.6, 6.6], [3.6, 10.6], [9.8, 11.6], [4.4, 17.4], [9.6, 20.6], [4.0, 26.6]].forEach(([x, y], i) => makeObj(16, 14, (x2, w, h) => rockObj(x2, w, h, L.rock), x * T, y * T));
      reedAt([[9.4, 25.4], [4.6, 21.4], [9.2, 15.6]], 71);
    }
    if (k === 'w1ice') {
      [[2.4, 8.4], [16.6, 10.0], [23.4, 11.4], [5.4, 13.2], [14.0, 13.6], [3.6, 22.6], [21.6, 23.6], [10.4, 20.0]].forEach(([x, y], i) => makeObj(18, 16, (x2, w, h) => iceShards(x2, w, h, 81 + i), x * T, y * T));
      makeObj(14, 12, (x2) => { const r = rectOn(x2); r(1, 6, 12, 6, '#5a6a80'); r(2, 5, 10, 1, '#f0f8ff'); r(4, 0, 6, 6, '#7a5a3a'); r(3, 2, 8, 2, '#5a3a22'); }, 16.6 * T, 10.8 * T);
    }
    if (k === 'w1mire') {
      [[3.4, 11.0], [9.4, 12.2], [16.0, 13.4], [23.4, 14.4], [3.0, 23.6], [8.2, 22.4], [18.6, 25.6], [22.6, 26.6], [14.2, 21.8]].forEach(([x, y], i) => makeObj(14, 14, (x2, w, h) => deadReeds(x2, w, h, 91 + i), x * T, y * T));
      [[5.0, 13.4], [21.6, 13.2], [6.4, 23.4]].forEach(([x, y], i) => makeObj(10, 6, (x2) => { const r = rectOn(x2); r(1, 1, 8, 4, '#e8dcc8'); r(2, 2, 2, 2, '#140808'); r(6, 2, 2, 2, '#140808'); r(3, 5, 4, 1, '#c8bca8'); }, x * T, y * T));
    }
    if (k === 'w1mirror') {
      [[6.0, 11.6], [19.0, 11.6], [5.6, 19.6], [19.4, 19.6]].forEach(([x, y]) => makeObj(12, 22, (x2) => stoneLamp(x2, 2, 21), x * T, y * T));
      [[3.0, 12.2], [22.0, 12.2], [3.2, 18.8], [24.4, 16.6]].forEach(([x, y], i) => makeObj(16, 14, (x2, w, h) => rockObj(x2, w, h, ['#6a6488', '#44405e', '#9a94b8']), x * T, y * T));
      lily([[8.4, 18.6], [16.4, 12.4]], 51, '#e8e0ff');
    }
    if (k === 'w1shore') {
      [[3.6, 16.4], [21.4, 16.8], [7.6, 12.4], [17.6, 12.4]].forEach(([x, y], i) => makeObj(26, 14, (x2, w, h) => lilyPads(x2, w, h, 61 + i, '#ffc8e0'), x * T, y * T));
      [[10.6, 12.0], [14.4, 12.0], [10.6, 19.6], [14.4, 19.6]].forEach(([x, y]) => { makeObj(8, 18, (x2) => { const r = rectOn(x2); r(2, 4, 4, 14, '#d8cca8'); r(2, 4, 1, 14, '#f4ecd0'); r(1, 2, 6, 3, '#c8a040'); r(3, 0, 2, 2, '#ffe08a'); }, x * T, y * T); lanterns.push({ x: x * T, y: y * T - 16, col: '#ffe08a', r: 6, a: 0.3 }); });
    }
  }
  // 땅 무늬 (1환 세계)
  function groundDecoW1(k, x2, r, rr) {
    const at = (x, y) => tileAt(x, y);
    if (k === 'w1delta') { for (let n = 0; n < 260; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (at(x, y) !== 0 || (at(x, y - 8) !== 2 && at(x, y + 8) !== 2)) continue; r(x, y, 2, 1, rr() < 0.5 ? '#8a7a5a' : '#a8946a'); } }
    if (k === 'w1stones') {
      for (let x = 5 * T; x < 13 * T; x++) for (let y = 14 * T; y < 15 * T; y++) { const t2 = at(x, y - T), t3 = at(x, y + T); if (t2 === 2 || t3 === 2) r(x, y, 1, 1, (x + y) % 5 ? '#7a3a48' : '#ffb070'); }
      for (let i = 0; i < 8; i++) { const cx = 5 * T + 8 + i * 16 + (i % 2) * 3, cy = 14 * T + 8 + (i % 2 ? -2 : 2); for (let yy = -5; yy <= 5; yy++) { const ww = Math.round(7 * Math.sqrt(1 - (yy * yy) / 30)); r(cx - ww, cy + yy, ww * 2, 1, yy < -2 ? '#c8b8b0' : yy > 2 ? '#5a4a48' : '#8a7a74'); } r(cx - 3, cy - 4, 4, 1, '#e8dcd4'); }
      for (let y = 0; y < 13 * T; y += 2) { if (at(9 * T, y) !== 2) continue; const k2 = y / (13 * T), ww = Math.round(4 + k2 * 10 + Math.sin(y * 0.3) * 2); for (let xx = -ww; xx <= ww; xx += 2) { const px = Math.round(9.2 * T + xx + Math.sin(y * 0.2) * 3); if (at(px, y) === 2) r(px, y, 2, 1, Math.abs(xx) < ww * 0.4 ? '#fff0b0' : '#ffb070'); } }
      for (let yy = -10; yy <= 10; yy++) { const ww = Math.round(10 * Math.sqrt(1 - (yy * yy) / 100)); for (let xx = -ww; xx <= ww; xx++) { const px = Math.round(9.2 * T + xx), py = Math.round(1.2 * T + yy); if (at(px, py) === 2) r(px, py, 1, 1, Math.hypot(xx, yy) < 6 ? '#fff4c8' : '#ffc070'); } }
    }
    if (k === 'w1pier') for (let n = 0; n < 160; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (at(x, y) !== 2 || at(x + 6, y) === 2) continue; r(x - 3, y, 4, 1, '#c8dcec'); }
    if (k === 'w1lantern') { for (let n = 0; n < 90; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (at(x, y) !== 2) continue; const c = ['#ff8ac8', '#ffb040', '#fff0f8'][n % 3]; r(x, y, 1, 3, c); r(x - 1, y + 1, 3, 1, lit(c, 0.7)); } }
    if (k === 'w1falls') { for (let i = 0; i < 70; i++) { const a = rr() * Math.PI * 2, d = rr(); const px = Math.round(6.6 * T + Math.cos(a) * d * 3.4 * T), py = Math.round(7.6 * T + Math.sin(a) * d * 2.4 * T); if (at(px, py) === 2) r(px, py, 3, 1, d > 0.6 ? '#e8f4ff' : '#7aaee0'); } }
    if (k === 'w1ice') {
      for (let n = 0; n < 70; n++) { let x = rr() * MW, y = rr() * MH; if (at(x, y) !== 6) continue; for (let s = 0; s < 10; s++) { r(x, y, 1, 1, '#4a80a8'); x += (rr() - 0.5) * 4; y += (rr() - 0.5) * 3; } }
      for (let n = 0; n < 900; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; const t2 = at(x, y); if (t2 === 0) r(x, y, 1 + (rr() * 2 | 0), 1, rr() < 0.6 ? '#e8f0fa' : '#d0dcec'); else if (t2 === 6 && rr() < 0.3) r(x, y, 2, 1, '#e8f8ff'); }
    }
    if (k === 'w1mire') { for (let n = 0; n < 140; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (at(x, y) !== 2) continue; r(x, y, 3, 1, '#200206'); r(x + 1, y - 1, 1, 1, '#ff8a9a'); } for (let n = 0; n < 220; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (at(x, y) !== 0) continue; r(x, y, 2, 1, rr() < 0.5 ? '#1a0c0e' : '#4a2224'); } }
    if (k === 'w1mirror') {
      for (let n = 0; n < 260; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (at(x, y) !== 2) continue; const big = rr() < 0.12; r(x, y, 1, 1, big ? '#ffffff' : rr() < 0.5 ? '#c8c0ff' : '#7a70c8'); if (big) { r(x - 1, y, 3, 1, '#a8a0ff'); r(x, y - 1, 1, 3, '#a8a0ff'); } }
      for (let n = 0; n < 300; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (at(x, y) !== 1) continue; r(x, y, 1, 1, '#8a84a8'); }
    }
    if (k === 'w1shore') {
      const x0 = 11 * T, x1 = 15 * T, y0 = 11 * T, y1 = 20 * T;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const lx = x - x0, ly = y - y0, b = BAYER[y & 3][x & 3]; r(x, y, 1, 1, lx < 3 || lx > 60 ? '#8a7a5a' : (ly % 8 === 0 || (lx + (ly >> 3) * 8) % 16 === 0) ? '#a8987a' : b > 0.8 ? '#e8dcc0' : '#d8cca8'); }
      for (let y = y0; y < y1; y += 4) { r(x0 + 3, y, 2, 3, '#f4ecd0'); r(x1 - 5, y, 2, 3, '#f4ecd0'); }
      r(x0 - 2, y0 + 50, 2, 40, 'rgba(0,0,0,0.35)'); r(x1, y0 + 50, 2, 40, 'rgba(0,0,0,0.35)');
      for (let n = 0; n < 120; n++) { const x = (rr() * MW) | 0, y = (rr() * MH) | 0; if (at(x, y) !== 2) continue; r(x, y, 2, 1, rr() < 0.5 ? '#ffe8a0' : '#fff6d8'); }
    }
  }
  // 지역 사람 그림 (사람 모양이 아닌 것): 갈매기 · 눈사람 · 두꺼비
  function rnImgW1(who, f) {
    const c = document.createElement('canvas'); c.width = 18; c.height = 26; const r = rectOn(c.getContext('2d'));
    if (who === 'gull') { r(5, 24, 2, 2, '#e0a040'); r(10, 24, 2, 2, '#e0a040'); r(4, 14, 10, 10, '#0f0c18'); r(5, 15, 8, 8, '#f4f4f8'); r(5, 20, 8, 3, '#d8dce8'); r(2 - f, 15, 3, 6, '#8a94a8'); r(13 + f, 15, 3, 6, '#8a94a8'); r(6, 8, 7, 7, '#0f0c18'); r(7, 9, 5, 5, '#f4f4f8'); r(10, 10, 1, 1, '#1a1024'); r(12, 11, 4, 2, '#f0b030'); r(14, 12, 2, 1, '#c84020'); }
    else if (who === 'snowman') { disc0(r, 9, 19, 6, '#0f0c18'); disc0(r, 9, 19, 5, '#f4f8ff'); disc0(r, 9, 9, 5, '#0f0c18'); disc0(r, 9, 9, 4, '#f4f8ff'); r(6, 21, 6, 2, '#d0dcec'); r(7, 8, 1, 1, '#1a1024'); r(11, 8, 1, 1, '#1a1024'); r(9, 10, 4 + f, 1, '#e07a2a'); r(6, 13, 7, 2, '#c83a3a'); r(11, 14, 2, 4, '#c83a3a'); r(6, 2, 7, 3, '#3a3040'); r(5, 4, 9, 1, '#3a3040'); r(9, 17, 1, 1, '#3a3040'); r(9, 20, 1, 1, '#3a3040'); r(1, 13 - f, 4, 1, '#5a3a22'); r(14, 12 + f, 4, 1, '#5a3a22'); }
    else if (who === 'toad') { r(2, 16, 14, 9, '#0f0c18'); r(3, 17, 12, 7, '#5a6a2a'); r(3, 22, 12, 2, '#8a9a4a'); r(4, 13 - f, 4, 4, '#0f0c18'); r(10, 13 - f, 4, 4, '#0f0c18'); r(5, 14 - f, 2, 2, '#ffd040'); r(11, 14 - f, 2, 2, '#ffd040'); r(5, 20, 8, 1, '#2a3010'); for (let i = 0; i < 5; i++) r(4 + i * 2, 18 + (i % 2), 1, 1, '#3a4a18'); r(1, 23, 3, 2, '#5a6a2a'); r(14, 23, 3, 2, '#5a6a2a'); if (f) { r(7, 21, 4, 3, '#e8c890'); } }
    return c;
  }
  // ---- 1환 세계 날씨 · 떠다니는 것 ----
  function ambInitW1(k, rr) {
    if (k === 'firefly') for (let i = 0; i < 34; i++) { const [x, y] = randGround(); amb.a.push({ x, y: y - 6 - rr() * 14, ph: rr() * 6, s: 0.6 + rr() * 0.8 }); }
    if (k === 'dragonfly') for (let i = 0; i < 7; i++) amb.a.push({ x: rr() * W, y: rr() * H, tx: rr() * W, ty: rr() * H, t: rr() * 2, ph: rr() * 6 });
    if (k === 'fog') for (let i = 0; i < 6; i++) amb.a.push({ y: 0.08 + i * 0.17, x: rr(), v: 0.004 + rr() * 0.006, s: 0.9 + rr() * 0.6 });
    if (k === 'floatlamp') { for (let i = 0; i < 22 && waterT.length; i++) { const q = waterT[(rr() * waterT.length) | 0]; amb.b.push({ x: q[0] * T + rr() * T, y: q[1] * T + rr() * T, ph: rr() * 6, c: ['#ff8ac8', '#ffb040', '#fff0f8', '#ffd34a'][i % 4] }); } for (let i = 0; i < 8; i++) amb.a.push({ x: rr(), y: rr(), v: 0.015 + rr() * 0.02, ph: rr() * 6, c: ['#ff8ac8', '#ffb040', '#ffd34a'][i % 3] }); }
    if (k === 'spray') for (let i = 0; i < 30; i++) amb.a.push({ x: rr(), y: rr(), v: 0.01 + rr() * 0.02, ph: rr() * 6 });
    if (k === 'snow') for (let i = 0; i < 90; i++) amb.a.push({ x: rr(), y: rr(), v: 0.04 + rr() * 0.06, ph: rr() * 6, s: rr() < 0.25 ? 2 : 1 });
    if (k === 'redfog') { for (let i = 0; i < 5; i++) amb.a.push({ y: 0.15 + i * 0.2, x: rr(), v: 0.004 + rr() * 0.005, s: 0.8 + rr() * 0.6 }); }
    if (k === 'stars') for (let i = 0; i < 40; i++) amb.a.push({ x: rr(), y: rr(), ph: rr() * 6, sp: 1 + rr() * 3 });
    if (k === 'goldmote') for (let i = 0; i < 40; i++) amb.a.push({ x: rr(), y: rr(), ph: rr() * 6, v: 0.02 + rr() * 0.03, petal: rr() < 0.4 });
  }
  function ambDrawW1(k, A, dt) {
    if (k === 'firefly') A.a.forEach(o => { const x = o.x + Math.sin(time * 0.5 * o.s + o.ph) * 14, y = o.y + Math.sin(time * 0.9 + o.ph * 2) * 6, on = Math.sin(time * 2.2 * o.s + o.ph); if (on < -0.2 || !vis(x, y, 6)) return; const sx = Math.round(x - camX), sy = Math.round(y - camY); if (on > 0.4) glow(sx, sy, 4, '#c8ff6a', 0.22 * on); g.fillStyle = on > 0.6 ? '#f4ffc0' : '#a8e05a'; g.fillRect(sx, sy, 1, 1); });
    if (k === 'dragonfly') { A.a.forEach(o => { o.t -= dt; if (o.t < 0) { o.t = 0.6 + Math.random() * 1.6; o.tx = Math.random() * W; o.ty = Math.random() * H * 0.9; } o.x += (o.tx - o.x) * Math.min(1, dt * 2.2); o.y += (o.ty - o.y) * Math.min(1, dt * 2.2); const x = Math.round(o.x), y = Math.round(o.y), fl = Math.floor(time * 20 + o.ph) % 2; g.fillStyle = '#c83a2a'; g.fillRect(x, y, 5, 1); g.fillStyle = '#ff8a5a'; g.fillRect(x + 4, y, 1, 1); g.fillStyle = fl ? 'rgba(255,240,220,0.7)' : 'rgba(255,240,220,0.35)'; g.fillRect(x + 1, y - 1 - fl, 3, 1); g.fillRect(x + 1, y + 1 + fl, 3, 1); });
      dither(0, 0, W, 30, '#ffb070', 0.05); }
    if (k === 'fog' || k === 'redfog') { const col = k === 'fog' ? 'rgba(200,215,230,0.06)' : 'rgba(200,40,60,0.05)'; A.a.forEach(o => { o.x = wrap(o.x + o.v * dt); for (let j = 0; j < 2; j++) { const cx = (o.x + j) * W * 1.3 - W * 0.65, cy = o.y * H; for (let yy = -10; yy <= 10; yy++) { const ww = 100 * o.s * Math.sqrt(1 - (yy * yy) / 100); g.fillStyle = col; g.fillRect(Math.round(cx - ww), Math.round(cy + yy), Math.round(ww * 2), 1); } } });
      if (k === 'redfog') for (let i = 0; i < 2 && waterT.length; i++) if (Math.random() < 0.2) { const q = waterT[(Math.random() * waterT.length) | 0]; chFx.push({ k: 'pop', x: q[0] * T + rnd(2, T - 2), y: q[1] * T + rnd(2, T - 2), t: 0, life: 0.35, col: '#ff6a7a', sz: 0.35 }); } }
    if (k === 'floatlamp') { A.b.forEach(o => { o.y -= 2 * dt; o.x += Math.sin(time * 0.4 + o.ph) * 1.2 * dt; if (tileAt(o.x, o.y) !== 2) { const q = waterT[(Math.random() * waterT.length) | 0]; if (q) { o.x = q[0] * T + 8; o.y = q[1] * T + 8; } return; } if (!vis(o.x, o.y, 6)) return; const sx = Math.round(o.x - camX), sy = Math.round(o.y - camY); glow(sx, sy - 2, 6, o.c, 0.3); g.fillStyle = '#2a6a3a'; g.fillRect(sx - 3, sy, 7, 1); g.fillStyle = o.c; g.fillRect(sx - 2, sy - 2, 5, 2); g.fillRect(sx - 1, sy - 3, 3, 1); g.fillStyle = '#fff8e0'; g.fillRect(sx, sy - 4, 1, 1); });
      A.a.forEach(o => { o.y = wrap(o.y - o.v * dt); const x = Math.round(o.x * W + Math.sin(time * 0.6 + o.ph) * 6), y = Math.round(o.y * H); glow(x + 1, y + 2, 5, o.c, 0.2); g.fillStyle = '#1a0e10'; g.fillRect(x - 1, y - 1, 5, 6); g.fillStyle = o.c; g.fillRect(x, y, 3, 4); g.fillStyle = '#fff4d0'; g.fillRect(x + 1, y + 1, 1, 1); }); }
    if (k === 'spray') A.a.forEach(o => { o.y = wrap(o.y + o.v * dt); const x = Math.round(wrap(o.x + Math.sin(time * 0.5 + o.ph) * 0.02) * W), y = Math.round(o.y * H), on = Math.sin(time * 2 + o.ph); g.fillStyle = on > 0.3 ? 'rgba(232,244,255,0.9)' : 'rgba(168,208,255,0.6)'; g.fillRect(x, y, 1, 1); if (on > 0.8) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } });
    if (k === 'snow') { A.a.forEach(o => { o.y = wrap(o.y + o.v * dt); const x = Math.round(wrap(o.x + Math.sin(time * 0.8 + o.ph) * 0.015) * W), y = Math.round(o.y * H); g.fillStyle = o.s > 1 ? '#ffffff' : 'rgba(235,245,255,0.85)'; g.fillRect(x, y, o.s, o.s); }); dither(0, 0, W, H, '#c8e0ff', 0.04); }
    if (k === 'stars') A.a.forEach(o => { const on = Math.sin(time * o.sp + o.ph); if (on < 0.2) return; const x = Math.round(o.x * W), y = Math.round(o.y * H); g.fillStyle = on > 0.85 ? '#ffffff' : '#c8c0ff'; g.fillRect(x, y, 1, 1); if (on > 0.85) { g.fillStyle = 'rgba(200,192,255,0.7)'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } });
    if (k === 'stars') { A.next -= dt; if (A.next < 0) { A.next = 5 + Math.random() * 6; A.b.push({ x: Math.random() * W, y: Math.random() * H * 0.4, t: 0 }); } A.b.forEach(s => { s.t += dt; for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(255,255,255,${0.9 - i * 0.1})`; g.fillRect(Math.round(s.x + s.t * 120 - i * 3), Math.round(s.y + s.t * 60 - i * 1.5), 2, 1); } }); A.b = A.b.filter(s => s.t < 0.6); }
    if (k === 'goldmote') A.a.forEach(o => { if (o.petal) { o.y = wrap(o.y + o.v * dt); o.x = wrap(o.x + o.v * 0.5 * dt); } else o.y = wrap(o.y - o.v * dt); const x = Math.round(o.x * W + Math.sin(time * 1.3 + o.ph) * 5), y = Math.round(o.y * H); if (o.petal) { g.fillStyle = Math.floor(time * 3 + o.ph) % 2 ? '#ffb0d0' : '#ffe0f0'; g.fillRect(x, y, 2, 1); g.fillRect(x + 1, y + 1, 1, 1); } else { const on = Math.sin(time * 2.6 + o.ph); g.fillStyle = on > 0.5 ? '#fff8d0' : '#ffd34a'; g.fillRect(x, y, 1, 1); if (on > 0.9) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } });
  }
  // 랜드마크에서 계속 나오는 것 (1환): 폭포 물결 · 물보라 · 물레바퀴 · 향 연기 · 거울 둘레 별
  function emitW1(e) {
    const w = e.w || 10;
    if (e.k === 'falls') { const sx = Math.round(e.x - camX), sy = Math.round(e.y - camY); for (let i = 0; i < 16; i++) { const lx = sx - w / 2 + ((i * 7) % w), ly = sy + ((time * 70 + i * 23) % e.h); g.fillStyle = i % 3 ? 'rgba(230,244,255,0.75)' : 'rgba(255,255,255,0.95)'; g.fillRect(lx, Math.round(ly), 1, 5 + (i % 3) * 2); } }
    if (e.k === 'spray' && Math.random() < 0.5) parts.push({ x: e.x + rnd(-w / 2, w / 2), y: e.y, vx: rnd(-8, 8), vy: rnd(-16, -6), life: 0.7, max: 0.7, col: Math.random() < 0.5 ? '#e8f4ff' : '#a8d0ff', g: 14 });
    if (e.k === 'wheel') { const cx = Math.round(e.x - camX), cy = Math.round(e.y - camY), rad = w, a0 = time * 1.4; g.fillStyle = '#3a2414'; for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * rad), Math.round(cy + Math.sin(a) * rad), 2, 2); } for (let s = 0; s < 8; s++) { const a = a0 + s / 8 * Math.PI * 2; g.fillStyle = '#6a4a30'; for (let d = 2; d < rad; d++) g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), 1, 1); g.fillStyle = '#8a6a44'; g.fillRect(Math.round(cx + Math.cos(a) * (rad + 1)) - 1, Math.round(cy + Math.sin(a) * (rad + 1)) - 1, 3, 3); } g.fillStyle = '#2a1a10'; g.fillRect(cx - 2, cy - 2, 4, 4); g.fillStyle = '#a8d0ff'; g.fillRect(cx - rad - 1, cy + rad - 4 + Math.round(Math.sin(time * 6) * 1), 4, 3); }
    if (e.k === 'incense' && Math.random() < 0.18) parts.push({ x: e.x + rnd(-3, 3), y: e.y, vx: rnd(-2, 2), vy: rnd(-9, -5), life: 1.8, max: 1.8, col: Math.random() < 0.5 ? '#c8c0d8' : '#a89ab8', g: 0 });
    if (e.k === 'orbit') { for (let i = 0; i < 6; i++) { const a = time * 0.7 + i / 6 * Math.PI * 2, px = Math.round(e.x + Math.cos(a) * w - camX), py = Math.round(e.y + Math.sin(a) * w * 0.45 - camY); g.fillStyle = i % 2 ? '#ffffff' : '#c8b0ff'; g.fillRect(px, py, 1, 1); if (Math.sin(time * 5 + i) > 0.6) { g.fillRect(px - 1, py, 3, 1); g.fillRect(px, py - 1, 1, 3); } } }
  }
  // 지역 사람 그림: 사람 모양은 Tiny 도트, 두루미 · 허수아비는 따로 그림
  const rnCache = {};
  function rnImg(who, fr) {
    if (who === 'gull' || who === 'snowman' || who === 'toad') { const f = fr % 2, k = who + f; return rnCache[k] || (rnCache[k] = outline(rnImgW1(who, f), '#0f0c18')); }
    if (who !== 'crane' && who !== 'scarecrow') return SP.npct(who, fr);
    const f = fr % 2, k = who + f; if (rnCache[k]) return rnCache[k];
    const c = document.createElement('canvas'); c.width = 18; c.height = 26; const r = rectOn(c.getContext('2d'));
    if (who === 'crane') {
      r(9, 16, 1, 9, '#2a2a30'); r(8, 25, 4, 1, '#2a2a30'); r(10, 16, 3, 1, '#2a2a30'); r(12, 15, 1, 2, '#2a2a30');
      r(4, 10, 10, 6, '#f4f4f0'); r(3, 11, 12, 4, '#f4f4f0'); r(4, 15, 9, 1, '#c8c8d0'); r(5, 11, 6, 1, '#ffffff');
      r(1, 12, 4, 3, '#1a1a20'); r(0, 13, 2, 2, '#1a1a20'); r(5, 14, 7, 1, '#2a2a34');
      r(13, 4 + f, 2, 7 - f, '#1a1a20'); r(13, 9, 2, 2, '#f4f4f0');
      r(12, 1 + f, 4, 3, '#f4f4f0'); r(13, f, 2, 1, '#e02a2a'); r(14, 2 + f, 1, 1, '#1a1a20'); r(16, 2 + f, 2, 1, '#9a9a6a');
    } else {
      r(8, 9, 2, 17, '#5a3a22'); r(0, 12, 18, 2, '#5a3a22'); r(0, 11, 2, 4, '#d8c070'); r(16, 11 + f, 2, 4, '#d8c070'); r(0, 14 + f, 1, 2, '#d8c070');
      r(4, 11, 10, 9, '#7a5a3a'); r(4, 11, 10, 1, '#9a7a52'); r(5, 13, 3, 3, '#a85a3a'); r(10, 16, 3, 2, '#4a6a8a'); r(6, 20, 1, 3, '#d8c070'); r(11, 20, 1, 2, '#d8c070');
      r(5, 4, 8, 7, '#e0cfa0'); r(6, 6, 1, 1, '#1a1024'); r(11, 6, 1, 1, '#1a1024'); r(7, 9, 4, 1, '#7a5a3a'); r(8, 8, 1, 1, '#7a5a3a'); r(10, 8, 1, 1, '#7a5a3a');
      r(2, 3, 14, 2, '#c8a860'); r(5, 0, 8, 3, '#c8a860'); r(5, 2, 8, 1, '#8a6a3a'); r(3 - f, 5, 1, 2, '#d8c070'); r(14 + f, 5, 1, 2, '#d8c070');
    }
    return (rnCache[k] = outline(c, '#0f0c18'));
  }
  // ---- 날씨 · 떠다니는 것 (지역마다) ----
  let amb = null, vigC = null;
  function ambInit() {
    amb = null; if (!lay || !lay.amb) return; const k = lay.amb, rr = seeded(300 + region); amb = { k, a: [], b: [], flash: 0, next: 7 };
    if (k === 'wisp') for (let i = 0; i < 14; i++) { const [x, y] = randGround(); amb.a.push({ x, y: y - 12, ph: rr() * 6, c: rr() < 0.5 ? '#5affc8' : '#7ae0ff' }); }
    if (k === 'cloud') for (let i = 0; i < 6; i++) amb.a.push({ x: rr() * 1.6 - 0.3, y: rr(), s: 0.7 + rr() * 0.8, v: 0.008 + rr() * 0.008, sd: i * 7 + 3 });
    if (k === 'leaf') for (let i = 0; i < 28; i++) amb.a.push({ x: rr(), y: rr(), ph: rr() * 6, v: 0.05 + rr() * 0.05 });
    if (k === 'mist') { for (let i = 0; i < 4; i++) amb.a.push({ y: 0.12 + i * 0.25, x: rr(), v: 0.006 + rr() * 0.006, s: 0.8 + rr() * 0.5 }); for (let i = 0; i < 10 && waterT.length; i++) { const q = waterT[(rr() * waterT.length) | 0]; amb.b.push({ x: q[0] * T + rr() * T, y: q[1] * T + rr() * T, ph: rr() * 6 }); } }
    if (k === 'rain') for (let i = 0; i < 80; i++) amb.a.push({ x: rr(), y: rr(), v: 0.9 + rr() * 0.6 });
    if (k === 'ash') for (let i = 0; i < 46; i++) amb.a.push({ x: rr(), y: rr(), ph: rr() * 6, v: 0.025 + rr() * 0.03, red: rr() < 0.3 });
    if (k === 'motes') for (let i = 0; i < 34; i++) amb.a.push({ x: rr(), y: rr(), ph: rr() * 6, v: 0.02 + rr() * 0.03, petal: rr() < 0.45 });
    ambInitW1(k, rr);
  }
  const wrap = v => ((v % 1) + 1) % 1;
  function dither(x, y, w, h, col, a) { const C = hex(col); g.fillStyle = `rgba(${C[0]},${C[1]},${C[2]},${a})`; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function ambDraw() {
    if (!amb) return; const A = amb, k = A.k, dt = Math.min(0.1, Math.max(0, time - (A.lt == null ? time : A.lt))); A.lt = time;
    // 랜드마크에서 나오는 것
    for (const e of emit) { if (!vis(e.x, e.y, 40)) continue; const w = e.w || 10;
      if (e.k === 'steam' && Math.random() < 0.5) parts.push({ x: e.x + rnd(-w / 2, w / 2), y: e.y, vx: rnd(-3, 3), vy: rnd(-14, -8), life: 1.6, max: 1.6, col: Math.random() < 0.5 ? '#d8e0e8' : '#a8b4c0', g: 0 });
      if (e.k === 'bubble' && Math.random() < 0.25) parts.push({ x: e.x + rnd(-w / 2, w / 2), y: e.y + 1, vx: 0, vy: rnd(-10, -4), life: 0.35, max: 0.35, col: e.col, g: 0 });
      if (e.k === 'fire' && Math.random() < 0.6) parts.push({ x: e.x + rnd(-w / 2, w / 2), y: e.y, vx: rnd(-4, 4), vy: rnd(-26, -12), life: 0.7, max: 0.7, col: Math.random() < 0.5 ? '#ffb040' : '#ff6a1a', g: -6 });
      if (e.k === 'boil' && Math.random() < 0.7) parts.push({ x: e.x + rnd(-w / 2, w / 2), y: e.y, vx: rnd(-4, 4), vy: rnd(-22, -8), life: 0.8, max: 0.8, col: Math.random() < 0.3 ? '#ffd040' : Math.random() < 0.5 ? '#ff5a1a' : '#e8eef8', g: 0 });
      if (e.k === 'torch' && Math.random() < 0.5) parts.push({ x: e.x + rnd(-1, 1), y: e.y, vx: rnd(-3, 3), vy: rnd(-20, -10), life: 0.6, max: 0.6, col: Math.random() < 0.5 ? '#ffd040' : '#ff6a1a', g: 0 });
      if (e.k === 'petal' && Math.random() < 0.06) parts.push({ x: e.x + rnd(-w / 2, w / 2), y: e.y, vx: rnd(-6, 6), vy: rnd(-6, -2), life: 2.4, max: 2.4, col: Math.random() < 0.5 ? '#ffb0d0' : '#ffe0f0', g: 4 });
      if (e.k === 'leafdrop' && Math.random() < 0.08) parts.push({ x: e.x + rnd(-w / 2, w / 2), y: e.y + rnd(0, 20), vx: rnd(4, 10), vy: rnd(4, 10), life: 2.6, max: 2.6, col: Math.random() < 0.5 ? '#6aa86a' : Math.random() < 0.5 ? '#e04040' : '#f0c040', g: 0 });
      if (e.k === 'tear' && Math.random() < 0.05) parts.push({ x: e.x, y: e.y, vx: 0, vy: 8, life: 2.2, max: 2.2, col: '#a8d8ff', g: 6 });
      emitW1(e);
      if (e.k === 'shine') { const q = time * 1.2; for (let i = 0; i < 3; i++) { const a = q + i * 2.1, px = Math.round(e.x + Math.cos(a) * 16 - camX), py = Math.round(e.y + Math.sin(a) * 16 - camY), on = Math.sin(time * 4 + i * 2) > 0.3; if (on) { g.fillStyle = '#ffffff'; g.fillRect(px, py - 1, 1, 3); g.fillRect(px - 1, py, 3, 1); } } }
    }
    if (k === 'wisp') A.a.forEach(o => { const x = o.x + Math.sin(time * 0.6 + o.ph) * 10, y = o.y + Math.sin(time * 1.3 + o.ph * 2) * 4; if (!vis(x, y, 8)) return; const sx = Math.round(x - camX), sy = Math.round(y - camY), fl = Math.floor(time * 8 + o.ph) % 2;
      glow(sx, sy, 7, o.c, 0.22); g.fillStyle = o.c; g.fillRect(sx - 1, sy - 1, 3, 3); g.fillRect(sx, sy - 3 - fl, 1, 2 + fl); g.fillStyle = '#ffffff'; g.fillRect(sx, sy, 1, 1); });
    if (k === 'cloud') { A.a.forEach(o => { o.x += o.v * dt; if (o.x > 1.3) { o.x = -0.5; o.y = Math.random(); } const cx = o.x * W, cy = o.y * H, rr = seeded(o.sd); for (let i = 0; i < 7; i++) { const ex = cx + (rr() - 0.5) * 70 * o.s, ey = cy + (rr() - 0.5) * 14 * o.s, ew = (24 + rr() * 30) * o.s, eh = (6 + rr() * 6) * o.s; g.fillStyle = 'rgba(220,240,240,0.07)'; for (let yy = -eh; yy <= eh; yy += 1) { const ww = ew * Math.sqrt(1 - (yy * yy) / (eh * eh)); g.fillRect(Math.round(ex - ww), Math.round(ey + yy), Math.round(ww * 2), 1); } } });
      A.next -= dt; if (A.next < 0) { A.next = 9 + Math.random() * 8; A.b.push({ x: -20, y: H * (0.15 + Math.random() * 0.4), t: 0 }); }
      A.b.forEach(c => { c.t += dt; c.x += 34 * dt; c.y -= 2 * dt; const fl = Math.floor(c.t * 4) % 2, x = Math.round(c.x), y = Math.round(c.y); g.fillStyle = '#f4f4f0'; g.fillRect(x - 3, y, 7, 2); g.fillStyle = '#1a1a20'; g.fillRect(x - 6, y + (fl ? -2 : 1), 3, 1); g.fillRect(x + 4, y + (fl ? -2 : 1), 3, 1); g.fillStyle = '#f4f4f0'; g.fillRect(x - 4, y + (fl ? -1 : 1), 2, 1); g.fillRect(x + 3, y + (fl ? -1 : 1), 2, 1); g.fillRect(x + 4, y - 1, 4, 1); g.fillStyle = '#e02a2a'; g.fillRect(x + 7, y - 1, 1, 1); }); A.b = A.b.filter(c => c.x < W + 20); }
    if (k === 'leaf') { A.a.forEach(o => { o.y = wrap(o.y + o.v * dt); o.x = wrap(o.x + Math.sin(time + o.ph) * 0.01 * dt); const x = Math.round(o.x * W + Math.sin(time * 2 + o.ph) * 6), y = Math.round(o.y * H), t = Math.floor(time * 3 + o.ph) % 2; g.fillStyle = t ? '#5a9a4a' : '#7aba5a'; g.fillRect(x, y, 2, 1); g.fillRect(x + (t ? 1 : 0), y + 1, 1, 1); });
      for (let i = 0; i < 26; i++) { const x = ((i * 97 + Math.sin(time * 0.3 + i) * 30) % MW + MW) % MW, y = ((i * 61 + Math.cos(time * 0.25 + i * 2) * 20) % MH + MH) % MH, on = Math.sin(time * 2.6 + i * 1.7); if (on < 0.2 || !vis(x, y, 4)) continue; const sx = Math.round(x - camX), sy = Math.round(y - camY); glow(sx, sy, 4, '#c8ff6a', 0.2 * on); g.fillStyle = on > 0.7 ? '#f4ffc0' : '#c8ff6a'; g.fillRect(sx, sy, 1, 1); }
      dither(0, H - 26, W, 26, '#c8f0d8', 0.05); }
    if (k === 'mist') { A.a.forEach(o => { o.x = wrap(o.x + o.v * dt); for (let j = 0; j < 2; j++) { const cx = (o.x + j) * W * 1.2 - W * 0.6, cy = o.y * H; for (let yy = -8; yy <= 8; yy++) { const ww = 90 * o.s * Math.sqrt(1 - (yy * yy) / 64); g.fillStyle = 'rgba(200,215,255,0.045)'; g.fillRect(Math.round(cx - ww), Math.round(cy + yy), Math.round(ww * 2), 1); } } });
      A.b.forEach(o => { o.y += 5 * dt; if (tileAt(o.x, o.y) !== 2) { const q = waterT[(Math.random() * waterT.length) | 0]; if (q) { o.x = q[0] * T + 8; o.y = q[1] * T; } return; } if (!vis(o.x, o.y, 6)) return; const sx = Math.round(o.x - camX + Math.sin(time + o.ph) * 1.5), sy = Math.round(o.y - camY); glow(sx, sy - 2, 6, '#ffd08a', 0.28); g.fillStyle = '#2a6a3a'; g.fillRect(sx - 3, sy, 7, 2); g.fillStyle = '#f0a0c8'; g.fillRect(sx - 2, sy - 2, 5, 2); g.fillRect(sx - 1, sy - 3, 3, 1); g.fillStyle = '#ffe08a'; g.fillRect(sx, sy - 5, 1, 2); }); }
    if (k === 'rain') { g.fillStyle = 'rgba(200,215,240,0.55)'; A.a.forEach(o => { o.y += o.v * dt; o.x -= o.v * 0.22 * dt; if (o.y > 1) { o.y -= 1; o.x = Math.random() * 1.1; if (Math.random() < 0.5) parts.push({ x: camX + o.x * W, y: camY + Math.random() * H, vx: rnd(-8, 8), vy: -rnd(6, 12), life: 0.25, max: 0.25, col: '#c8d8f0', g: 60 }); } const x = Math.round(wrap(o.x) * W), y = Math.round(o.y * H); g.fillRect(x, y, 1, 4); g.fillRect(x - 1, y + 4, 1, 2); });
      A.next -= dt; if (A.next < 0) { A.next = 9 + Math.random() * 7; A.flash = 0.45; } if (A.flash > 0) { A.flash -= dt; const f = A.flash > 0.3 ? (A.flash - 0.3) / 0.15 : A.flash < 0.15 ? A.flash / 0.15 * 0.6 : 0; if (f > 0) { g.fillStyle = `rgba(230,240,255,${0.28 * f})`; g.fillRect(0, 0, W, H); } } }
    if (k === 'ash') A.a.forEach(o => { if (o.red) { o.y = wrap(o.y - o.v * 1.6 * dt); } else o.y = wrap(o.y + o.v * dt); const x = Math.round(wrap(o.x + Math.sin(time * 0.7 + o.ph) * 0.02) * W), y = Math.round(o.y * H); if (o.red) { glow(x, y, 2, '#ff5a2a', 0.3); g.fillStyle = Math.sin(time * 6 + o.ph) > 0 ? '#ff8a4a' : '#ff3a1a'; g.fillRect(x, y, 1, 1); } else { g.fillStyle = 'rgba(190,170,170,0.7)'; g.fillRect(x, y, 2, 1); } });
    if (k === 'ember') { for (let i = 0; i < 3 && waterT.length; i++) { const q = waterT[(Math.random() * waterT.length) | 0], x = q[0] * T + rnd(0, T), y = q[1] * T + rnd(0, T); if (vis(x, y, 10)) parts.push({ x, y, vx: rnd(-4, 4), vy: rnd(-30, -14), life: rnd(0.8, 1.4), max: 1.4, col: Math.random() < 0.5 ? '#ffb040' : '#ff5a1a', g: -4 }); }
      for (let i = 0; i < 2 && waterT.length; i++) if (Math.random() < 0.15) { const q = waterT[(Math.random() * waterT.length) | 0]; chFx.push({ k: 'pop', x: q[0] * T + rnd(2, T - 2), y: q[1] * T + rnd(2, T - 2), t: 0, life: 0.3, col: '#ffd040', sz: 0.35 }); } }
    if (k === 'motes') A.a.forEach(o => { if (o.petal) { o.y = wrap(o.y + o.v * dt); o.x = wrap(o.x + o.v * 0.4 * dt); } else o.y = wrap(o.y - o.v * dt); const x = Math.round(o.x * W + Math.sin(time * 1.5 + o.ph) * 5), y = Math.round(o.y * H); if (o.petal) { g.fillStyle = Math.floor(time * 3 + o.ph) % 2 ? '#c8a0ff' : '#e8c8ff'; g.fillRect(x, y, 2, 1); g.fillRect(x + 1, y + 1, 1, 1); } else { const on = Math.sin(time * 3 + o.ph); glow(x, y, 3, '#ffd34a', 0.18 * (on + 1)); g.fillStyle = on > 0.5 ? '#fff4c0' : '#ffd34a'; g.fillRect(x, y, 1, 1); } });
    ambDrawW1(k, A, dt);
  }
  // 화면 가장자리 어둠 (지역 색): 크기 · 색이 바뀔 때만 다시 만듦
  function vignette() {
    if (!lay || !lay.vig) return; const key = W + 'x' + H + lay.vig;
    if (!vigC || vigC.key !== key) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x2 = c.getContext('2d'), im = x2.createImageData(W, H), d = im.data, C = hex(lay.vig);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const nx = (x - W / 2) / (W / 2), ny = (y - H / 2) / (H / 2), q = Math.max(0, Math.hypot(nx * 0.9, ny * 0.75) - 0.55) / 0.6; if (q <= 0) continue; const a = Math.min(0.75, q * q * 0.8); if (BAYER[y & 3][x & 3] / 1.2 > a * 1.6) continue; const i = (y * W + x) * 4; d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; d[i + 3] = Math.round(a * 255); }
      x2.putImageData(im, 0, 0); vigC = c; vigC.key = key; }
    g.drawImage(vigC, 0, 0);
  }
  function buildNew() {
    const L = lay, P = L, st = L.style || {}, at = (tx, ty) => [tx * T, ty * T];
    emit = [];
    objs = []; lanterns = [];
    gdn = L.pos.garden; genNew(); groundC = bakeGround();
    const p = L.pos;
    const [ofx, ofy] = at(...p.office);
    if (st.office === 'palace') makeObj(86, 50, (x2) => palace(x2, 43, 49), ofx, ofy, 'office');
    else makeObj(56, 40, (x2) => officeArt(x2, st.roof), ofx, ofy, 'office');
    if (st.office !== 'palace') lanterns.push({ x: ofx, y: ofy - 14, col: '#ffcf6a', r: 10, a: 0.22 });
    const [tvx, tvy] = at(...p.tavern);
    if (st.tavern === 'reed') makeObj(64, 46, (x2, w, h) => reedHouse(x2, w, h), tvx, tvy, 'tavern');
    else if (st.tavern === 'hall') makeObj(64, 46, (x2, w, h) => hallHouse(x2, w, h, st, '#e04040'), tvx, tvy, 'tavern');
    else if (st.tavern === 'stone') makeObj(64, 46, (x2, w, h) => { stoneHouse(x2, w, h, '#ff7a3a'); const r = rectOn(x2); r(58, 12, 1, 30, '#3a2414'); r(52, 12, 6, 8, '#e04040'); r(53, 13, 4, 1, '#fff'); }, tvx, tvy, 'tavern');
    else makeObj(64, 46, (x2) => { thatched(x2, 4, 44, 56, false); const r = rectOn(x2); r(58, 10, 1, 34, '#3a2414'); r(52, 10, 6, 8, '#e04040'); r(53, 11, 4, 1, '#fff'); }, tvx, tvy, 'tavern');
    const [bdx, bdy] = at(...p.board); makeObj(20, 24, (x2) => { const r = rectOn(x2); r(1, 4, 2, 20, '#5a3a22'); r(17, 4, 2, 20, '#5a3a22'); r(0, 2, 20, 2, '#3a2414'); r(2, 5, 16, 11, '#7a5232'); r(3, 6, 5, 4, '#efe6d8'); r(9, 7, 6, 3, '#efe6d8'); r(4, 11, 6, 3, '#efe6d8'); r(12, 11, 3, 3, '#ffd34a'); }, bdx, bdy, 'board');
    const [stx, sty] = at(...p.stall); makeObj(40, 32, (x2) => tent(x2, 6, 31, L.tent || st.tent || '#7a4ab0', 1.25), stx, sty, 'stall');
    const [mdx, mdy] = at(...p.mudang); makeObj(26, 28, (x2) => { const r = rectOn(x2); r(1, 2, 1, 26, '#3a2414'); r(24, 2, 1, 26, '#3a2414'); ['#e04050', '#3a7ae0', '#f0c040', '#f0f0f0', '#40a060'].forEach((c, i) => r(2 + i * 4.5, 3, 4, 7, c)); r(1, 2, 24, 1, '#d8c8a0'); r(4, 20, 18, 3, '#8a2a2a'); r(6, 17, 1, 3, '#f0f0f0'); r(6, 16, 1, 1, '#ffd34a'); r(19, 17, 1, 3, '#f0f0f0'); r(19, 16, 1, 1, '#ffd34a'); r(11, 14, 4, 6, '#3a2a40'); r(12, 12, 2, 2, '#e8dcc8'); }, mdx, mdy, 'mudang');
    lanterns.push({ x: mdx - 7, y: mdy - 12, col: '#ffcf6a', r: 5, a: 0.3 }, { x: mdx + 6, y: mdy - 12, col: '#ffcf6a', r: 5, a: 0.3 });
    const [shx, shy] = at(...p.shrine); makeObj(30, 26, (x2) => { cairn(x2, 8, 25); const r = rectOn(x2); r(14, 8, 14, 2, '#3a2a40'); r(15, 10, 12, 14, '#7a2a2a'); r(18, 13, 6, 8, '#2a1a1a'); r(20, 16, 2, 2, '#ffd34a'); }, shx, shy, 'shrine');
    lanterns.push({ x: shx + 6, y: shy - 9, col: '#ffd34a', r: 6, a: 0.3 });
    const [slx, sly] = at(...p.stele); makeObj(12, 26, (x2) => { const r = rectOn(x2); r(0, 22, 12, 4, '#4a4a56'); r(3, 4, 6, 18, '#6a6a78'); r(4, 4, 1, 18, '#8a8a98'); r(2, 2, 8, 2, '#5a5a66'); r(5, 8, 2, 2, '#7fd0ff'); r(5, 12, 2, 1, '#7fd0ff'); r(5, 15, 2, 1, '#7fd0ff'); }, slx, sly, 'stele');
    lanterns.push({ x: slx, y: sly - 14, col: '#7fd0ff', r: 8, a: 0.25 });
    const [gtx, gty] = at(...p.gate); makeObj(40, 40, (x2, w, h) => st.gate === 'sotdae' ? sotdaeGate(x2, w, h) : gateArt(x2, st.gate), gtx, gty, 'gate');
    lanterns.push({ x: gtx - 14, y: gty - 30, col: '#ff8a6a', r: 7, a: 0.25 }, { x: gtx + 14, y: gty - 30, col: '#ff8a6a', r: 7, a: 0.25 });
    const mgx = MW - 54, mgy = p.mt * T; makeObj(30, 40, (x2) => { const r = rectOn(x2); for (let i = 0; i < 5; i++) { r(6 + i * 2, 34 - i * 6, 20 - i * 2, 4, '#7a7468'); r(6 + i * 2, 34 - i * 6, 20 - i * 2, 1, '#a8a294'); }
      x2.drawImage(SP.jangseung(), 0, 14); r(22, 4, 8, 3, '#3a2414'); r(25, 7, 2, 12, '#5a3a22'); r(23, 5, 6, 1, '#e0b040'); }, mgx, mgy, 'mtgate');
    const hgx = 34, hgy = p.hell * T; makeObj(30, 40, (x2) => { const r = rectOn(x2); r(2, 6, 4, 34, '#2a1210'); r(24, 6, 4, 34, '#2a1210'); r(0, 4, 30, 4, '#3a1410');
      for (let y = 9; y < 38; y++) { const ww = Math.round(4 + Math.sin(y * 0.5) * 2); r(15 - ww / 2, y, ww, 1, y % 3 ? '#d8300c' : '#ffb03a'); }
      [4, 12, 20].forEach(x => { r(x, 0, 5, 4, '#e8dcc8'); r(x + 1, 1, 1, 1, '#1a0a0a'); r(x + 3, 1, 1, 1, '#1a0a0a'); }); lanterns.push({ x: 15, y: 22, col: '#ff4a20', r: 9, a: 0.3 }); }, hgx, hgy, 'hellgate');
    const ow = st.office === 'palace' ? 86 : 56, oh = st.office === 'palace' ? 50 : 40;
    POIS = [
      { id: 'office', x: ofx - ow / 2, y: ofy - oh, w: ow, h: oh },
      { id: 'tavern', x: tvx - 30, y: tvy - 44, w: 60, h: 44 }, { id: 'board', x: bdx - 10, y: bdy - 22, w: 20, h: 22 },
      { id: 'stall', x: stx - 18, y: sty - 30, w: 36, h: 30 }, { id: 'stele', x: slx - 6, y: sly - 26, w: 12, h: 26 },
      { id: 'garden', x: gdn[0] * T, y: gdn[1] * T, w: 7 * T, h: 6 * T }, { id: 'gate', x: gtx - 20, y: gty - 40, w: 40, h: 40 },
      { id: 'shrine', x: shx - 15, y: shy - 26, w: 30, h: 26 }, { id: 'mudang', x: mdx - 13, y: mdy - 28, w: 26, h: 28 },
      { id: 'mtgate', x: mgx - 15, y: mgy - 40, w: 30, h: 40 }, { id: 'hellgate', x: hgx - 15, y: hgy - 40, w: 30, h: 40 },
    ];
    PLOTS = [0, 1, 2, 3, 4, 5].map(i => ({ x: (gdn[0] + 1.5) * T + (i % 3) * 2 * T, y: (gdn[1] + 2.2) * T + Math.floor(i / 3) * 2.4 * T }));
    const [fsx, fsy, fsf] = p.fisher;
    NPCS = [
      { id: 'jumo', x: tvx - 12, y: tvy + 10 }, { id: 'elder', x: bdx + 2, y: bdy + 10, face: -1 }, { id: 'gob', x: stx, y: sty + 10, face: -1, cond: 'merchant' },
      { id: 'mudang', x: mdx, y: mdy + 10 }, { id: 'kkachi', x: bdx, y: bdy - 22, perch: 1 },
      { id: 'sansin', x: shx + 2, y: shy + 10 }, { id: 'judge', x: gtx + 30, y: gty - 2, face: -1 }, { id: 'boat', x: gtx - 30, y: gty - 2 },
      { id: 'santa', x: stx - 22, y: sty - 44, cond: 'xmas', lx: stx }, { id: 'deer', x: stx + 10, y: sty - 44, cond: 'xmas' },
      { id: 'ddeok', x: stx, y: sty - 44, cond: 'ny' },
      { id: 'fisher', x: fsx * T, y: fsy * T, face: fsf },
    ];
    (L.lamps || []).forEach(([x, y]) => lampPost(x * T, y * T, region >= 7));
    // 지역 소품 (살펴보기 대상 종류 · 개수는 원래 지역과 같게)
    let pk = 0;
    const prop = (o, kindP) => { if (o && kindP) { o.prop = kindP; o.key = `${kindP}${region}n_${pk++}`; } return o; };
    const k = L.key;
    if (k === 'market') {
      [[3.5, 9.3, 4], [16.2, 9.3, 4.4], [8.4, 17.3, 3.4], [18.3, 17.3, 4.6]].forEach(([x, y, w]) => makeObj(w * T, 26, (x2, ww, hh) => lanternString(x2, ww, hh, ['#e04040', '#f0a030', '#e04040']), x * T, y * T));
      [[16.5, 21.4, '#3a7ae0'], [21, 21.4, '#e04050'], [19, 13.6, '#40a060']].forEach(([x, y, c]) => makeObj(22, 26, (x2, w, h) => vendor(x2, w, h, c), x * T, y * T));
      [[10.2, 13.6], [7.6, 21.8], [23.6, 26.6]].forEach(([x, y]) => prop(makeObj(24, 12, (x2) => jars(x2, 3, 11), x * T, y * T), 'jars'));
    }
    if (k === 'pass') {
      [[2, 10.9, 14], [9, 10.9, 16], [15, 10.9, 14], [10, 19.9, 16], [17, 19.9, 14], [24, 19.9, 16]].forEach(([x, y, w]) => makeObj(w, 14, (x2, ww, hh) => rockObj(x2, ww, hh, L.rock), x * T, y * T));
      [[22.5, 18.6], [1.8, 23.4]].forEach(([x, y]) => prop(makeObj(16, 18, (x2) => cairn(x2, 8, 17), x * T, y * T), 'cairn'));
      prop(xmas ? xmasTree(17 * T, 4.6 * T, true) : makeObj(26, 46, (x2) => tree(x2, 12, 45), 17 * T, 4.6 * T), 'tree');
    }
    if (k === 'bamboo') {
      [[3, 12.6], [22, 12.6], [3, 18.6], [22, 18.6], [7, 4.6], [18, 4.6]].forEach(([x, y], i) => makeObj(14, 46, (x2) => { for (let j = 0; j < 3; j++) bamboo(x2, 2 + j * 4, 46, 26 + ((i + j) % 3) * 6, j === 1); }, x * T, y * T));
      makeObj(30, 32, (x2, w, h) => pavilion(x2, w, h), 18.8 * T, 13.6 * T);
    }
    if (k === 'river') {
      [[4.6, 4], [4.6, 11], [4.6, 19], [4.6, 27], [9, 4.4], [9, 12.3], [9, 19.6], [9, 26.6]].forEach(([x, y], i) => makeObj(14, 14, (x2, w, h) => reeds(x2, w, h, 31 + i), x * T, y * T));
      [[6.6, 2.6], [6.6, 26.4]].forEach(([x, y]) => prop(makeObj(24, 10, (x2) => x2.drawImage(SP.boat(), 1, 1), x * T, y * T), 'boat'));
      [[6.6, 5.6], [6.4, 19.4]].forEach(([x, y]) => { makeObj(30, 18, (x2, w, h) => ferry(x2, w, h), x * T, y * T); lanterns.push({ x: x * T + 6, y: y * T - 12, col: '#7ac8ff', r: 8, a: 0.3 }); });
    }
    if (k === 'field') {
      [[8, 9.4], [20, 14.6], [3, 20], [16, 27.4]].forEach(([x, y]) => prop(makeObj(10, 20, (x2) => statue(x2, 2, 19), x * T, y * T), 'statue'));
      const rt = seeded(91); for (let n = 0; n < 26; n++) { const x = (1 + rt() * 24) * T, y = (3 + rt() * 26) * T; if (tileAt(x, y) !== 0 || tileAt(x, y - 8) !== 0) continue; makeObj(10, 12, (x2, w, h) => grassTuft(x2, w, h, seeded(n + 7)), x, y); }
    }
    if (k === 'gate') {
      [[2.75, 5.5], [8.25, 5.5], [17.25, 5.5], [22.75, 5.5]].forEach(([x, w]) => makeObj(w * T, 56, (x2, ww, hh) => wallSeg(x2, ww, hh), x * T, 8 * T));
      if (!L.noTower) makeObj(76, 60, (x2, w, h) => gateTower(x2, w, h), 12.5 * T + 8, 8 * T);
      [[6.3, 12.9], [19.2, 12.9], [6.3, 21.4], [19.2, 21.4]].forEach(([x, y]) => prop(makeObj(12, 22, (x2) => stoneLamp(x2, 2, 21), x * T, y * T), 'lamp'));
      [[4, 8.8], [21, 8.8]].forEach(([x, y]) => { makeObj(8, 18, (x2) => brazier(x2), x * T, y * T); lanterns.push({ x: x * T, y: y * T - 14, col: '#ff7a2a', r: 9, a: 0.3 }); });
    }
    if (k === 'hell') {
      [[16, 9.6], [5.6, 18.8], [20.4, 26.4], [14.2, 25.6]].forEach(([x, y]) => { prop(makeObj(18, 18, (x2) => cauldron(x2, 2, 17), x * T, y * T), 'cauldron'); lanterns.push({ x: x * T, y: y * T - 8, col: '#ff7a20', r: 9, a: 0.3 }); });
      [[2.6, 13.4], [24.2, 13.2], [10.6, 22], [3.6, 27.6]].forEach(([x, y]) => makeObj(12, 10, (x2) => skulls(x2), x * T, y * T));
      [[7.4, 10.4], [21, 19.6], [14.6, 27.8]].forEach(([x, y]) => { makeObj(12, 10, (x2) => lavaVent(x2), x * T, y * T); lanterns.push({ x: x * T, y: y * T - 5, col: '#ff5a1a', r: 8, a: 0.3 }); });
    }
    if (k === 'palace') {
      [[10.2, 11.2], [15.8, 11.2], [10.2, 22.4], [15.8, 22.4]].forEach(([x, y]) => prop(makeObj(12, 22, (x2) => stoneLamp(x2, 2, 21), x * T, y * T), 'lamp'));
      [[5.5, 9.8], [19.5, 9.8]].forEach(([x, y]) => makeObj(30, 32, (x2, w, h) => pavilion(x2, w, h), x * T, y * T));
    }
    // 큰 랜드마크 · 지역 사람 (말 걸기만, 보상 없음)
    if (L.w1) buildW1(k, L, prop);
    (L.lm || []).forEach(([t, x, y, f], j) => { const b = objs.length; LM[t](x, y, f); if (j === 0 && L.lmName) for (let k = b; k < objs.length; k++) objs[k].lmk = L.key; });   // 첫 랜드마크: 누르면 지역 도감에 오름
    (L.npcs || []).forEach(([who, x, y, f, name, line], i) => NPCS.push({ id: 'rn' + i, rn: { who, name, line, k: i, key: L.key }, x: x * T, y: y * T, face: f || 1 }));
    // 가장자리 나무 (풀밭에만 · 건물 · NPC · 꽃밭을 피해서)
    const rr = seeded(5 + region * 11), gx0 = gdn[0] * T, gy0 = gdn[1] * T;
    const busy = (x, y) => objs.some(o => Math.abs(o.base - y) < 22 && x > o.x - 8 && x < o.x + o.img.width + 8) || tileAt(x, y) !== 0 || tileAt(x, y - 10) === 5 || (x > gx0 - 10 && x < gx0 + 7 * T + 10 && y > gy0 - 10 && y < gy0 + 6 * T + 10) || NPCS.some(n => Math.abs(n.x - x) < 14 && y > n.y - 6 && y < n.y + 30);
    for (let n = 0, m = 0; n < 160 && m < (L.trees || 40); n++) {
      const edge = rr(), x = edge < 0.5 ? rr() * MW : (edge < 0.75 ? rr() * 2.2 * T : MW - rr() * 2.2 * T), y = edge < 0.5 ? (rr() < 0.6 ? 1.6 * T + rr() * 1.4 * T : MH - rr() * 1.2 * T) : rr() * MH;
      if (y < 20 || busy(x, y)) continue;
      const to = L.tree === 'pine' && !xmas ? makeObj(16, 30, (x2, w, h) => pineObj(x2, w, h), x, y) : treeObj(x, y, rr() < 0.75 ? L.tree : 'round'); if (to) { to.prop = 'tree'; to.key = `t${region}n_${n}`; } m++;
    }
    // 빈 풀밭 채우기 (1환 지도 · 보상 없는 장식만 · 나무 배치 뒤라 나무 · 보상은 그대로)
    if (L.fill) { const [cnt, kinds] = L.fill, rf = seeded(301 + region * 7), C = L.rock || ['#4a4450', '#2a2630', '#6a6472'], tc = L.gc ? L.gc[3] : '#6a8a5a';
      const open = (x, y) => [[0, 0], [-10, 0], [10, 0], [0, -10], [0, 8]].every(([dx, dy]) => tileAt(x + dx, y + dy) === 0);
      for (let n = 0, m = 0; n < 400 && m < cnt; n++) { const x = (1.2 + rf() * 23.6) * T, y = (3.4 + rf() * 25.4) * T, kd = kinds[(rf() * kinds.length) | 0], sd = 400 + n;
        if (busy(x, y) || !open(x, y) || Math.hypot(x - p.spawn[0] * T, y - p.spawn[1] * T) < 2 * T) continue; m++;
        if (kd === 'rock') makeObj(14, 12, (x2, w, h) => rockObj(x2, w, h, C), x, y);
        else if (kd === 'reed') makeObj(12, 12, (x2, w, h) => reeds(x2, w, h, sd), x, y);
        else if (kd === 'dreed') makeObj(12, 12, (x2, w, h) => deadReeds(x2, w, h, sd), x, y);
        else if (kd === 'skull') makeObj(11, 9, (x2) => skulls(x2), x, y);
        else if (kd === 'bone') makeObj(12, 5, (x2) => { const r = rectOn(x2); r(2, 2, 8, 1, '#d8ccb8'); r(0, 1, 3, 3, '#e8dcc8'); r(9, 1, 3, 3, '#e8dcc8'); r(3, 4, 7, 1, '#2a1214'); }, x, y);
        else if (kd === 'flower') makeObj(10, 7, (x2) => { const r = rectOn(x2), rq = seeded(sd); for (let i = 0; i < 4; i++) { const fx = 1 + (rq() * 7 | 0), fy = 1 + (rq() * 3 | 0); r(fx, fy + 1, 1, 3, tc); r(fx - 1, fy, 3, 1, L.pr ? (i % 2 ? '#e8e0f0' : '#c8a8e0') : '#e8e0f0'); r(fx, fy, 1, 1, '#ffe08a'); } }, x, y);
        else makeObj(10, 8, (x2, w, h) => { const r = rectOn(x2), rq = seeded(sd); for (let i = 0; i < w; i++) { const hh = 2 + Math.round(rq() * (h - 3)); r(i, h - hh, 1, hh, i % 3 ? tc : C[1]); } }, x, y);
      }
    }
    if (!walkable(reaper.x, reaper.y) || tileAt(reaper.x, reaper.y) === 4) { reaper.x = p.spawn[0] * T; reaper.y = p.spawn[1] * T; reaper.manual = null; reaper.target = null; }
    ambInit();
    minions.forEach(u => { if (!walkable(u.x, u.y)) { u.x = reaper.x + rnd(-10, 10); u.y = reaper.y + rnd(4, 10); } });
  }
  // ---- 원귀 · 백귀야행 그림 (지역마다) ----
  const WB = ['....KKKK....', '...KAAAAK...', '..KAAiiiAK..', '..KAieKiAK..', '..KAiiiiAK..', '..KAAiiAAK..', '.KAAiiiiAAK.', '.KAiiiiiiAK.', '.KAiiiiiiAK.', '..KiiiiiiK..', '..KiiiiiiK..', '...KiiiiK...', '...KiKiK....', '....K.K.....'];
  const WB2 = patch(WB, 0, 12, ['___KiiK_____', '____KK______']);
  const WR_ROWS = [
    f => (f ? ['....FF......', '.F.FfF.FF...', '.FfFyfFFfF..'] : ['.....FF.....', '....FffF.F..', '...FfyfF.Ff.']).concat([f ? '..FFKKKKFF..' : '...FKKKKF...'], (f ? WB2 : WB).slice(1)),   // 0 도깨비불 원귀
    f => ['....KKKK....', '...KAAAAK...', '..KAAAAAAK..', '..KAAAieAK..', '..KAAAiiAK..', '.KAAAAiiAAK.', '.KAAAiiiiAK.', 'KAAAiiiiiAK.', 'KAAiiiiiiAAK', 'KAKiiiiiiKAK', f ? '...KiiiiiK.d' : '.d.KiiiiiK..', f ? '.d..KiiiiK..' : '....KiiiiK.d', f ? '...KiKiK....' : '....KiKiK...', f ? '....K.K.....' : '.....K.K....'],   // 1 물귀신
    f => ['....KKKK....', '...KAAAAK...', '..KAAiiAAK..', '..KAeiieAK..', '..KAiiiiAK..', '..KAAmmAAK..', '.KAAWWWWAAK.', '.KAWWWWWWAK.', f ? '.WKAWWWWAKW.' : 'KWKAWWWWAKWK', f ? '..KAWWWWAK..' : '.K.AWWWWA.K.', '...AWWWWA...', '...KWWWWK...', f ? '...KWWK.....' : '....KWWK....', f ? '....KK......' : '.....KK.....'],   // 2 처녀귀신
    f => ['..Y......Y..', '..KY....YK..', '...KY..YK...'].concat(WB.slice(0, 12), f ? ['..oKiKiKo...', '...o.o.o....'] : ['...oKiKiKo..', '....o.o.o...']),   // 3 불원귀
    f => ['...KKKKKK...', '...KHhHHK...', 'KKKKKKKKKKKK', '.GGGGGGGGGG.'].concat((f ? WB2 : WB).slice(2)),   // 4 갓 쓴 원귀
  ];
  // 백귀야행 행렬: 탈 쓴 도깨비 (뿔 · 탈 · 도포)
  const PR_ROWS = f => ['.K........K.', '.YK......KY.', '..KKKKKKKK..', '.KTTTTTTTTK.', '.KTKKTTKKTK.', '.KTTTTTTTTK.', '.KTTmmmmTTK.', '..KTTTTTTK..', '..KRRRRRRK..', '.KRRBBBBRRK.', '.KRRRRRRRRK.', 'KRRRRRRRRRRK', f ? '..KRK..KRK..' : '...KRKKRK...', f ? '..KK....KK..' : '...KK..KK...'];
  // 원귀 8종 (지역마다 다른 한국 귀신): 0 도깨비 · 1 달걀귀신 · 2 처녀귀신 · 3 물귀신 · 4 몽달귀신 · 5 손각시 · 6 두억시니 · 7 어둑시니
  const WR2 = [
    { pal: { A: '#2a1a10', S: '#d8402a', s: '#9a2a1a', E: '#ffe040', w: '#f4f0e0', m: '#4a0a0a', R: '#f0b030', r: '#2a1a10', B: '#3a2a8a', Y: '#f0e0c0' },
      rows: f => ['...Y........Y...', '...YK......KY...', '....KKKKKKKK....', '...KAAAAAAAAK...', '..KAASSSSSSAAK..', f ? '..KASKKsSKKsAK..' : '..KASEEsSEEsAK..', '..KSSEESSEESSK..', '..KSSSSssSSSSK..', '..KSmwmwmwmwmSK.', '...KSmmmmmmmSK..', '....KKSSSSSKK...',
        f ? '.KSKKRRrRRrRKKSK' : '..KKSRRrRRrRSKK.', f ? '.KSSKRRRRRRRKSSK' : '.KSSKRRRRRRRKSSK', '.KSK.BBBBBBB.KSK', '.KK.KRrRRrRRK.KK', '....KRRRrRRRK...', '....KSSK.KSSK...', '....KKK...KKK...'],
      club: f => f ? [[12, 0, 4, 7, 'O'], [13, 7, 2, 5, 'o']] : [[13, 3, 3, 7, 'O'], [14, 10, 1, 4, 'o']] },
    { pal: { i: '#f4f4f8', I: '#c8ccd8', j: '#9aa0b4', W: '#e8ecf4' },
      rows: f => ['....KKKKKK....', '...KiiiiiiK...', '..KiiiiiiiiK..', '..KiiiiiiiIK..', '.KiiiiiiiiiIK.', '.KiiiiiiiiiIK.', '.KiiiiiiiiIIK.', '.KIiiiiiiiIjK.', '..KIiiiiIIjK..', '...KKIIIjKK...', '..KWWKKKKWWK..', '.KWWWWWWWWWWK.', '.KWKWWWWWWKWK.', '.K.KWWWWWWK.K.', '...KWWjWWWK...', '...KWWWWjWK...', '....KWWWWK....',
        f ? '....KWWK......' : '.....KWWK.....', f ? '.....KK.......' : '......KK......'] },
    { pal: { A: '#0a0810', a: '#2a2436', S: '#e8ecf4', s: '#b8c0d0', e: '#ff2e4a', m: '#b02030', W: '#f0f2f8', v: '#c0c4d4' },
      rows: f => ['....KKKKKK....', '...KAAAAAAK...', '..KAAAAAAAAK..', '..KAAaSSaAAK..', f ? '..KAAKSSKAAK..' : '..KAAeSSeAAK..', '..KAASSSSAAK..', '..KAAAmmAAAK..', '.KAAAKmSKAAAK.', '.KAAWWWWWWAAK.', '.KAAWWWWWWAAK.', 'KSKAWWWWWWAKSK', 'KSKAWWvWWWAKSK', '.K.AWWWWWWA.K.', '...AWWWvWWA...', '...KWWWWWWK...', '...KWvWWWWK...', '....KWWWWK....',
        f ? '....KWWK......' : '.....KWWK.....', f ? '.....KK.......' : '......KK......'] },
    { pal: { A: '#0e2a26', a: '#1e4a3e', S: '#7ab0a8', s: '#4a807a', e: '#e8ff6a', m: '#1a3a34', W: '#3a6a7a', v: '#2a4a5a', d: '#5ac8ff', G: '#2a8a4a' },
      rows: f => ['...KKKKKKKK...', '..KAAAAAAAAK..', '.KAaAAAAAAaAK.', '.KAAeSSSSeAAK.', '.KAASSSSSSAAK.', '.KAAASmmSAAAK.', '.KGAAKSSKAAGK.', '.KGKWWWWWWKGK.', f ? 'KSKWWWWWWWWKSK' : '.KKWWWWWWWWKK.', 'KSKWWvWWWWWKSK', 'KSSKWWWWWWKSSK', '.KK.WWvWWW.KK.', '...KWWWWvWK...', '...KWvWWWWK...', f ? '.d..KWWWWK..d.' : '..d.KWWWWK.d..', '....KWWWWK....',
        f ? '.....KWWK..d..' : '..d..KWWK.....', '......KK......'] },
    { pal: { A: '#1a1424', S: '#dce4ec', s: '#aab4c4', E: '#2a3a5a', e: '#5ac8ff', m: '#7a6a80', R: '#3a6aa8', r: '#284c7a', L: '#5a8ac8', W: '#efeaf4' },
      rows: f => ['......KK......', '.....KAAK.....', '.....KAAK.....', '...KKKKKKKK...', '..KAAAAAAAAK..', '..KASSSSSSAK..', '..KSEESSEESK..', f ? '..KSSSSSSSSK..' : '..KSeSSSSeSK..', '..KSSSmmSSSK..', '...KKSSSSKK...', '..KRRRWWRRRK..', '.KRRRRWRRRRRK.', 'KSKRLRRRRLRKSK', 'KSKRLRRRRLRKSK', '.K.KRRRRRRK.K.', '...KRRrRRRK...', '....KRRrRK....',
        f ? '....KRRK......' : '.....KRRK.....', f ? '.....KK.......' : '......KK......'] },
    { pal: { H: '#1a1424', Y: '#ffd34a', A: '#0a0810', S: '#f4ecee', s: '#d0c0c8', E: '#1a1024', P: '#e02a3a', m: '#c02a3a', G: '#2a7a4a', g: '#1e5a36', R: '#c83444', y: '#f0c040', b: '#3a6ad0' },
      rows: f => ['......YY......', '.....KHHK.....', '....KHYYHK....', '...KAAAAAAK...', '..KAASSPSAAK..', f ? '..KASKSSKSAK..' : '..KASESSESAK..', '..KASPSSPSAK..', '..KAASmmSAAK..', '...KKSSSSKK...', '..KGGGYYGGGK..', '.KRGGGGGGGGRK.', 'KRyGGGGGGGGyRK', 'KbyKGGgGGGKybK', 'KRK.GGGGGG.KRK', '....KGGgGGK...', '....KGGGGgK...', '.....KGGGK....',
        f ? '....KGGK......' : '.....KGGK.....', '......KK......'] },
    { pal: { Y: '#e8d8b0', S: '#4a3030', s: '#2a1a1a', E: '#ffb03a', w: '#e8dcc8', o: '#ff5a1a', f: '#ffd040' },
      rows: f => ['.......YY.......', '......KYYK......', '....KKKKKKKK....', '...KSSSSSSSSK...', '..KSSSSSSSSSSK..', f ? '..KSKKSSSSKKSK..' : '..KSEESSSSEESK..', '..KSSSSSSSSSSK..', '..KSwKwKwKwKSK..', f ? '.fKKSSSSSSSSKKf.' : '.oKKSSSSSSSSKKo.', f ? 'foKSSSSssSSSSKof' : 'ofKSSSSssSSSSKfo', 'oKSSSSSSSSSSSSKo', 'KSSKSSSssSSSKSSK', 'KSSKSSSSSSSSKSSK', 'KsK.KSSsSSSK.KsK', 'KK..KSSSSSSK..KK', '....KSSK.KSSK...', '....KKKK.KKKK...'] },
    { pal: { A: '#120a1c', a: '#2a1840', E: '#e0c8ff', e: '#a050ff', w: '#d8c8f0' },
      rows: f => ['......KKKK......', '....KKAAAAKK....', '...KAAAAAAAAK...', '..KAAAAAAAAAAK..', f ? '..KAAAAAAAAAAK..' : '..KAAEEAAEEAAK..', f ? '.KAAAEEAAEEAAAK.' : '.KAAAEeAAEeAAAK.', '.KAAAAAAAAAAAAK.', '.KAAAwAwAwAwAAK.', 'KAAAAAwAwAwAAAAK', 'KAaAAAAAAAAAAaAK', 'KAaAAAAAAAAAAaAK', '.KAaAAAAAAAAaAK.', '..KAAaAAAAaAAK..', '...KAAAAAAAAK...', '....KAAaaAAK....',
        f ? '....KA.KK.AK....' : '...KA.KAAK.AK...', f ? '.....K......K...' : '....K..KK..K....'] },
  ];
  const WR2_NAME = ['도깨비', '달걀귀신', '처녀귀신', '물귀신', '몽달귀신', '손각시', '두억시니', '어둑시니'];
  // 1환 세계 원귀 8종 (물 · 강 귀신): 8 그슨대 · 9 야광귀 · 10 뱃사공 망령 · 11 연꽃귀 · 12 망량 · 13 얼음각시 · 14 익사 장수 · 15 거울귀
  WR2.push(
    { pal: { H: '#241e30', h: '#40364e', A: '#1c1626', a: '#3a3050', E: '#ffd34a', m: '#4a3a5a' },
      rows: f => ['....KKKKKK....', '....KHhHHK....', '....KHHHHK....', 'KKKKKKKKKKKKKK', '..KAAAAAAAAK..', f ? '..KAAEAAEAAK..' : '..KAAEAAEAAK..', '..KAAAAAAAAK..', '..KAAAmmAAAK..', '.KAAAAAAAAAAK.', '.KAaAAAAAAaAK.', 'KAaAAAAAAAAaAK', 'KAaAAAAAAAAaAK', 'KAKAAAAAAAAKAK', 'KAK.KAAaAAK.KA', '.K..KAAAAaK.K.', '....KAaAAAK...', '....KAAAAAK...',
        f ? '...KAA.KAAK...' : '....KAAAAK....', f ? '...K.....K....' : '...K.K..K.K...'] },
    { pal: { G: '#4aa84a', g: '#2a6a3a', E: '#f4ffe0', e: '#e02a2a', Y: '#d8ff6a', S: '#d8b868', s: '#8a6a3a', m: '#1a2a10', w: '#f4f0e0' },
      rows: f => ['......KK......', '.....KYYK.....', '...KKKKKKKK...', '..KGGGGGGGGK..', '..KGGKKKKGGK..', '.KGGKEEEEKGGK.', f ? '.KGKKKKKKKKGK.' : '.KGKEEeeEEKGK.', f ? '.KGKEEEEEEKGK.' : '.KGKEEeeEEKGK.', '.KGGKEEEEKGGK.', '.KGGGKKKKGGGK.', '.KGGmwmwmmGGK.', '..KGGmmmmGGK..', '...KKGGGGKK...', '..KgGGGGGGgK..', '.KGKgGGGGgKSK.', '.KGKGGGGGGKSSK', '..K.KgGGgK.KsK',
        f ? '...KGK..KGK...' : '....KGKKGK....', f ? '...KK....KK...' : '....KK..KK....'] },
    { pal: { H: '#b89a5a', h: '#7a6a3a', S: '#e8e4d8', s: '#a8a090', E: '#5ac8ff', R: '#2a3a4a', r: '#1a2834', W: '#4a5a6a' },
      rows: f => ['......KK......', '.....KHHK.....', '....KHHhHK....', '...KHHHHhHK...', '.KKHHHHHHhHKK.', 'KHHHHHHHHHHHhK', '.KKKKKKKKKKKK.', '...KSSSSSSK...', f ? '...KSKSSKSK...' : '...KSESSESK...', '...KSSssSSK...', '....KSssSK....', '..KKRRRRRRKK..', '.KRRrRRRRrRRK.', '.KSKRRRRRRKSK.', '..K.RRrRRRK.K.', '...KRRRRrRK...', '...KRrRRRRK...',
        f ? '...KWRKWRWK...' : '...KRWKRWRK...', f ? '....K.K..K....' : '...K..K.K.....'],
      extra: (x, f) => { const o = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); }; o('#0f0c18', 11 + f, 3, 3, 15); o('#8a6a3a', 12 + f, 4, 1, 13); o('#0f0c18', 10 + f, 16, 5, 4); o('#6a4a2a', 11 + f, 17, 3, 2); } },
    { pal: { P: '#f0a0c8', p: '#c86a98', L: '#ffe0f0', S: '#f4f0f0', E: '#3a1a3a', G: '#3a8a4a', g: '#2a6a3a', Y: '#ffe08a', m: '#c02a5a' },
      rows: f => ['......YY......', '....KPLLPK....', '...KPLPPLPK...', '..KPPKKKKPPK..', '.KPPKSSSSKPPK.', f ? '.KPKSKSSKSKPK.' : '.KPKSESSESKPK.', '..KKSSSSSSKK..', '...KSSmmSSK...', '..KGKKSSKKGK..', '.KGgGGGGGGgGK.', 'KSKGGGgGGGGKSK', 'KSKPPGGGGPPKSK', '.KPLPPPPPPLPK.', 'KPLPPpPPpPPLPK', 'KPPpPPLLPPpPPK', '.KPPKPPPPKPPK.',
        f ? '..KK.KPPK.KK..' : '...KKKPPKKK...', f ? '......KK......' : '.....K..K.....'] },
    { pal: { S: '#c8503a', s: '#8a2a20', G: '#2a8a4a', g: '#1a5a34', E: '#ffe040', w: '#f4f0e0', m: '#3a0a0a', d: '#5ac8ff' },
      rows: f => ['..K.KK.KK.K...', '.KGKGGKGGKGK..', '.KGgGGgGGgGGK.', 'KGgGSSSSSSgGK.', 'KGGSESSSSESGGK', 'KGgSSSssSSSgGK', 'KGGSmwmwmwSGGK', '.KGgSmmmmSgGK.', '.KG.KSSSSK.GK.', '..KSSSssSSSK..', '.KSsKSSSSKsSK.', 'KSSKSSssSSKSSK', 'KsK.KSSSSK.KsK', f ? '.d..KSsSSK..d.' : '..d.KSsSSK.d..', '....KSSSSK....',
        f ? '...KSK..KSK...' : '....KSKKSK....', f ? '...KK....KK...' : '....KK..KK....'] },
    { pal: { I: '#c8ecff', i: '#8ac8f0', W: '#f4faff', S: '#e8f4fc', E: '#3a6aa8', m: '#6aa8d8', B: '#9ad0f0', b: '#5a98c8', Y: '#ffffff' },
      rows: f => ['....K.YY.K....', '...KIKWWKIK...', '..KIWWWWWWIK..', '..KWWSSSSWWK..', f ? '.KWWSKSSKSWWK.' : '.KWWSESSESWWK.', '.KWWSSSSSSWWK.', '.KWWSSmmSSWWK.', '.KWWKSSSSKWWK.', '.KWBBKKKKBBWK.', 'KWBBBBIIBBBBWK', 'KSKBBBBBBBBKSK', 'KSKBbBBBBbBKSK', '.K.BBBIIBBB.K.', '..KBBbBBbBBK..', '..KBBBBBBBBK..', '..KiKiKKiKiK..',
        f ? '...i...i..i...' : '....i..i...i..'] },
    { pal: { R: '#c02a2a', H: '#7a5a3a', h: '#a87a4a', S: '#6a9a8a', s: '#4a7a6a', E: '#e8ff6a', A: '#5a4a3a', a: '#3a2e24', G: '#2a8a4a', d: '#5ac8ff', B: '#8a6a4a', m: '#1a2a24' },
      rows: f => ['.......RR.......', '......RRK.......', '.....KKKKKK.....', '....KHhHHHHK....', '...KHHHHHHHHK...', '..KKKKKKKKKKKK..', '...KSSSSSSSSK...', f ? '...KSESSSSESK...' : '...KSESSSSESK...', '...KSSSssSSSK...', '...KGSmmmmSGK...', '..KKKGKKKKGKKK..', '.KAAAhAAAAhAAAK.', 'KSKAAaAhhAaAAKSK', 'KSKAhAAAAAAhAKSK', 'KGK.KAAaaAAK.KGK', f ? '.d..KBBBBBBK..d.' : '..d.KBBBBBBK.d..', '....KAAK.KAAK...',
        f ? '...KAK...KAK....' : '....KAK.KAK.....', f ? '...KK.....KK....' : '....KK...KK.....'],
      extra: (x, f) => { const o = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); }; o('#0f0c18', 13, 1 + f, 3, 13); o('#a8b0b8', 14, 2 + f, 1, 10); o('#8a5a3a', 14, 5 + f, 1, 2); o('#c8a040', 12, 12 + f, 5, 1); } },
    { pal: { Y: '#e0b040', y: '#a87a20', M: '#c8d8f0', m: '#8aa0c8', W: '#ffffff', R: '#5a3a8a', r: '#3a2464', S: '#e8dcf0', e: '#ff3a6a' },
      rows: f => ['.....KYYK.....', '...KKYYYYKK...', '..KYYMMMMYYK..', '..KYMWMMMmYK..', f ? '..KYMeMMeMYK..' : '..KYMMMMMmYK..', '..KYMMMmmmYK..', '..KYYmmmmYYK..', '...KKYYYYKK...', '....KRRRRK....', '..KKRRrRRRKK..', '.KRRRRYRRRRRK.', 'KSKRRRYRRRRKSK', 'KSKRrRYRRrRKSK', '.K.KRRYRRRK.K.', '...KRRRrRRK...', '...KRrRRRRK...',
        f ? '...KRKRRKRK...' : '....KRRRRK....', f ? '....K..K..K...' : '...K..KK..K...'] },
  );
  WR2_NAME.push('그슨대', '야광귀', '뱃사공 망령', '연꽃귀', '망량', '얼음각시', '익사 장수', '거울귀');
  function wr2Img(v, f) {
    const W2 = WR2[v], c = bake(W2.rows(f), Object.assign({ K: '#0f0c18' }, W2.pal));
    if (W2.club) { const x = c.getContext('2d'); W2.club(f).forEach(([cx, cy, w, h, ch]) => { x.fillStyle = '#0f0c18'; x.fillRect(cx - 1, cy - 1, w + 2, h + 2); }); W2.club(f).forEach(([cx, cy, w, h, ch]) => { x.fillStyle = ch === 'O' ? '#8a6a3a' : '#5a3a1a'; x.fillRect(cx, cy, w, h); if (ch === 'O') { x.fillStyle = '#c8c8c8'; for (let yy = cy + 1; yy < cy + h; yy += 2) x.fillRect(cx + ((yy / 2) % 2 ? 0 : w - 1), yy, 1, 1); } }); }
    if (W2.extra) W2.extra(c.getContext('2d'), f);
    return c;
  }
  const wrCache = {};
  function wrImg(fr) { const L = lay && lay.wr; if (!L) return SP.wraitht(fr);
    if (lay.wv != null) { const f = fr % 2, k = 'v' + lay.wv + f; return wrCache[k] || (wrCache[k] = wr2Img(lay.wv, f)); } const f = fr % 2, k = 'w' + lay.key + f; return wrCache[k] || (wrCache[k] = bake(WR_ROWS[L.v](f), Object.assign({ Y: '#e8d8b0', H: '#1a1420', h: '#3a3044', G: '#2a2234', o: '#ff5a1a', F: '#ff6a1a', f: '#ffb03a', y: '#fff0a0', d: '#5ac8ff', W: '#f0f2f8', m: '#b02030' }, L))); }
  function prImg(fr, gold) { const L = lay.pr, f = fr % 2, k = 'p' + lay.key + f + (gold ? 'g' : ''); return wrCache[k] || (wrCache[k] = bake((lay.prKind === 'boat' ? PR_ROWS_W1 : PR_ROWS)(f), gold ? { K: '#3a2408', T: '#fff0b0', R: '#c8901a', B: '#fff4c8', Y: '#ffd34a', m: '#a0401a', x: '#c8901a' } : { T: L.T, R: L.R, B: L.B, Y: lay.prKind === 'boat' ? L.lamp : '#e8d8b0', m: '#c02a3a', x: lit(L.T, 0.7) })); }
  // 백귀야행: 행렬 귀신 그리기 (맨 앞 귀신은 등롱을 든다)
  // 백귀야행 가마: 도깨비 넷이 메고 가는 붉은 가마 (기와 지붕 · 발 · 금 장식)
  function gamaImg(fr, gold, L) {
    const k = 'gama' + lay.key + (fr % 2) + (gold ? 'g' : ''); if (wrCache[k]) return wrCache[k];
    const c = document.createElement('canvas'); c.width = 34; c.height = 28; const r = rectOn(c.getContext('2d')), f = fr % 2;
    const body = gold ? '#c8901a' : L.R, hi = gold ? '#fff0b0' : L.B, cur = gold ? '#fff4c8' : '#f0e0c8';
    // 메는 도깨비 (앞 둘 · 뒤 둘, 다리가 번갈아)
    [[2, 0], [7, 1], [24, 1], [29, 0]].forEach(([bx, o], i) => { const up = (i + f) % 2; r(bx - 1, 15, 5, 8, '#0f0c18'); r(bx, 16, 3, 6, L.T); r(bx, 18, 3, 1, '#0f0c18'); r(bx, 16, 1, 1, '#0f0c18'); r(bx + 2, 16, 1, 1, '#0f0c18'); r(bx - 1, 13, 1, 3, '#0f0c18'); r(bx + 3, 13, 1, 3, '#0f0c18'); r(bx, 22, 3, 3, L.R); r(bx, 25 - up, 1, 2 + up, '#0f0c18'); r(bx + 2, 24 + up, 1, 3 - up, '#0f0c18'); });
    r(0, 15, 34, 2, '#3a2414'); r(0, 15, 34, 1, '#6a4a2a');   // 가마채
    r(9, 6, 16, 11, '#0f0c18'); r(10, 7, 14, 9, body); r(10, 7, 14, 1, hi); r(13, 9, 8, 6, cur); for (let y = 9; y < 15; y += 2) r(13, y, 8, 1, lit(cur, 0.8));   // 가마 몸 · 발
    for (let i = 0; i < 5; i++) r(8 - (i < 2 ? 1 : 0) + i, 5 - i, 18 - i * 2 + (i < 2 ? 2 : 0), 1, i ? '#2a2236' : '#0f0c18'); r(8, 6, 18, 1, '#0f0c18'); r(16, 0, 2, 2, hi);   // 지붕 · 꼭지
    r(10, 16, 14, 1, hi);
    return (wrCache[k] = c);
  }
  function drawPrGhost(gh, bx, by, fa) {
    const L = lay.pr, fl = gh.v < 0;
    if (gh.kind === 'wr' || gh.kind === 'gama' || gh.kind === 'boat') {
      const im = gh.kind === 'wr' ? wrImg(Math.floor(gh.t * 3)) : gh.kind === 'boat' ? boatImg(Math.floor(gh.t * 3), gh.gold, L) : gamaImg(Math.floor(gh.t * 4), gh.gold, L);
      glow(bx, by - 8, gh.kind !== 'wr' ? 13 : 9, gh.gold ? '#ffd34a' : L.lamp, (gh.gold ? 0.45 : 0.26) * fa); g.globalAlpha = 0.95 * fa;
      g.drawImage(fl ? flipOf(im) : im, Math.round(bx - im.width / 2), by - im.height - 1); g.globalAlpha = 1;
      if (gh.gold && gh.kind === 'wr') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * fa; g.drawImage(fl ? flipOf(im) : im, Math.round(bx - im.width / 2), by - im.height - 1); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (gh.gold) { g.fillStyle = '#ffd34a'; g.fillRect(bx - 1, by - im.height - 5, 3, 1); g.fillRect(bx, by - im.height - 6, 1, 3); }
      return;
    }
    const im = prImg(Math.floor(gh.t * 3), gh.gold);
    glow(bx, by - 8, 9, gh.gold ? '#ffd34a' : L.lamp, (gh.gold ? 0.45 : 0.28) * fa); g.globalAlpha = 0.95 * fa;
    g.drawImage(fl ? flipOf(im) : im, bx - 6, by - im.height - 2);
    if (gh.lamp) { const d = fl ? -1 : 1, px = bx + d * 7, py = by - 10; g.fillStyle = '#3a2414'; g.fillRect(px, py - 12, 1, 12); g.fillRect(px, py - 12, d * 4, 1); const lx = px + d * 4 - 1, ly = py - 11 + Math.round(Math.sin(time * 4 + gh.x) * 0.6); g.fillStyle = '#1a0e10'; g.fillRect(lx - 1, ly, 4, 6); g.fillStyle = L.lamp; g.fillRect(lx, ly + 1, 2, 4); glow(lx + 1, ly + 3, 6, L.lamp, 0.35 * fa); }
    g.globalAlpha = 1;
    if (gh.gold) { g.fillStyle = '#ffd34a'; g.fillRect(bx - 1, by - im.height - 6, 3, 1); g.fillRect(bx, by - im.height - 7, 1, 3); }
  }
  function prSky() {   // 백귀야행 하늘: 천천히 떠오르는 풍등
    const L = lay.pr; if (lay.prKind === 'boat') return prSkyLotus(L); for (let i = 0; i < 7; i++) { const k = ((time * (0.05 + (i % 3) * 0.015)) + i / 7) % 1, x = Math.round((i * 61 + Math.sin(time * 0.6 + i) * 6) % W), y = Math.round(H + 8 - k * (H + 20)); glow(x + 1, y + 2, 6, L.lamp, 0.22); g.fillStyle = '#1a0e10'; g.fillRect(x - 1, y - 1, 5, 6); g.fillStyle = L.lamp; g.fillRect(x, y, 3, 4); g.fillStyle = '#fff4d0'; g.fillRect(x + 1, y + 1, 1, 1); }
  }  // 1환 백귀야행 '등불 배 행렬': 삿갓 쓴 망령 뱃사공이 등롱을 들고 앞장 · 원귀 · 등불 배 · 원귀
  const PR_ROWS_W1 = f => ['.....KK.....', '....KTTK....', '...KTTxTK...', '.KKTTTTTxKK.', 'KTTTTTTTTTxK', '.KKKKKKKKKK.', '..KBBBBBBK..', '..KBYBBYBK..', '..KKBBBBKK..', '..KRRRRRRK..', '.KRRBBBBRRK.', 'KRRRRRRRRRRK', f ? '..KRK..KRK..' : '...KRKKRK...', f ? '..KK....KK..' : '...KK..KK...'];
  // 등불 배: 지붕 덮인 작은 배 · 처마 끝 등롱 둘 · 안에 앉은 망자 · 뒤에서 노 젓는 사공 · 물 위에 비친 빛
  function boatImg(fr, gold, L) {
    const k = 'boat' + lay.key + (fr % 2) + (gold ? 'g' : ''); if (wrCache[k]) return wrCache[k];
    const c = document.createElement('canvas'); c.width = 38; c.height = 28; const r = rectOn(c.getContext('2d')), f = fr % 2;
    const hull = gold ? '#c8901a' : '#5a3a24', hull2 = gold ? '#fff0b0' : '#7a5232', roof = gold ? '#a87a20' : L.R, lamp = gold ? '#ffd34a' : L.lamp;
    // 물빛 (배 밑 일렁이는 반사)
    r(4 + f, 25, 30, 1, 'rgba(160,220,255,0.35)'); r(8 - f, 26, 22, 1, 'rgba(160,220,255,0.22)'); r(14, 27, 10, 1, 'rgba(255,230,160,0.25)');
    // 배 몸
    r(1, 17, 36, 1, '#0f0c18'); r(0, 15, 3, 3, '#0f0c18'); r(35, 14, 3, 4, '#0f0c18'); r(1, 15, 1, 2, hull2); r(36, 15, 1, 2, hull2);
    r(2, 18, 34, 3, '#0f0c18'); r(3, 18, 32, 2, hull); r(3, 18, 32, 1, hull2); r(5, 21, 28, 2, '#0f0c18'); r(6, 21, 26, 1, lit(hull, 0.7)); r(9, 23, 20, 1, '#0f0c18');
    for (let i = 6; i < 32; i += 5) r(i, 19, 1, 2, lit(hull, 0.6));
    // 지붕 (거적 덮개) · 기둥
    r(11, 9, 1, 9, '#2a1a10'); r(25, 9, 1, 9, '#2a1a10');
    r(9, 6, 20, 1, '#0f0c18'); r(8, 7, 22, 3, '#0f0c18'); r(9, 7, 20, 2, roof); r(9, 7, 20, 1, lit(roof, 1.3)); r(7, 9, 2, 1, '#0f0c18'); r(29, 9, 2, 1, '#0f0c18');
    for (let i = 10; i < 28; i += 3) r(i, 8, 1, 1, lit(roof, 0.75));
    // 처마 끝 등롱 (흔들림)
    [[7, 0], [30, 1]].forEach(([lx, o]) => { const sw = (f + o) % 2; r(lx, 10, 1, 2, '#2a1a10'); r(lx - 1 + sw, 12, 3, 4, '#0f0c18'); r(lx + sw, 13, 1, 2, lamp); r(lx - 1 + sw, 12, 3, 1, '#2a1a10'); });
    // 안에 앉은 망자 (흰 옷 · 고개 숙임)
    r(15, 11, 6, 7, '#0f0c18'); r(16, 12, 4, 5, '#e8ecf4'); r(16, 12, 4, 2, '#c8d0dc'); r(17, 14, 1, 1, '#3a3a4a'); r(19, 14, 1, 1, '#3a3a4a');
    r(21, 13, 3, 5, '#0f0c18'); r(22, 14, 1, 3, lamp);   // 배 안 연등
    // 뒤 사공 (노 젓기)
    r(31, 9, 4, 8, '#0f0c18'); r(32, 10, 2, 6, L.T); r(30, 8, 6, 2, '#0f0c18'); r(31, 8, 4, 1, '#b89a5a');
    if (f) { r(34, 12, 1, 1, '#0f0c18'); r(35, 13, 1, 3, '#6a4a2a'); r(36, 16, 1, 6, '#6a4a2a'); r(36, 21, 2, 3, '#4a3020'); }
    else { r(34, 12, 1, 1, '#0f0c18'); r(35, 13, 1, 4, '#6a4a2a'); r(35, 17, 1, 5, '#6a4a2a'); r(34, 21, 2, 3, '#4a3020'); }
    // 뱃머리 연꽃 장식
    r(1, 12, 3, 3, '#0f0c18'); r(2, 13, 1, 1, gold ? '#fff4c8' : '#ff9ac8'); r(1, 13, 1, 1, '#f0a0c8'); r(3, 13, 1, 1, '#f0a0c8');
    return (wrCache[k] = c);
  }
  function prSkyLotus(L) {   // 1환 백귀야행 하늘: 아래에서 천천히 떠오르는 연꽃등
    for (let i = 0; i < 7; i++) { const k = ((time * (0.045 + (i % 3) * 0.013)) + i / 7) % 1, x = Math.round((i * 61 + 17 + Math.sin(time * 0.5 + i) * 7) % W), y = Math.round(H + 8 - k * (H + 20));
      glow(x + 2, y + 1, 7, L.lamp, 0.22); g.fillStyle = '#1a0e10'; g.fillRect(x - 2, y - 1, 9, 5);
      g.fillStyle = i % 2 ? '#ff9ac8' : '#f0c0e0'; g.fillRect(x - 1, y + 1, 7, 2); g.fillRect(x, y, 5, 1); g.fillStyle = '#fff4f8'; g.fillRect(x + 2, y, 1, 2);
      g.fillStyle = '#ffd34a'; g.fillRect(x + 2, y - 1 - (Math.floor(time * 6 + i) % 2), 1, 1); g.fillStyle = '#2a6a3a'; g.fillRect(x - 1, y + 3, 7, 1); }
  }

  // 전체 지도 한 장 (확인용)

  // ---------- 승진 시험장 (명부전) ----------
  // 결투장: zone 0 저승 입구(붉은 기둥 · 홍살문 · 카펫) · 1 삼도천(물길 · 나무다리 · 연꽃 · 나룻배) · 2 불지옥(용암 틈 · 사슬 · 화로)
  let arenaZone = 0;
  // 탑 지형: 삼도천 물길은 다리로만 건넘 · 불지옥 용암 웅덩이는 못 들어감 (차사 · 쫄따구 · 적 모두)
  const twWater = () => ({ y0: Math.round(H * 0.6) - 1, y1: Math.round(H * 0.6) + Math.round(H * 0.12) + 1, bx0: W / 2 - 9, bx1: W / 2 + 9 });
  function twBlocked(x, y) {
    if (!arena || !tw) return false;
    if (arenaZone === 1) { const w = twWater(); return y >= w.y0 && y <= w.y1 && (x < w.bx0 || x > w.bx1); }
    if (arenaZone >= 2) return x >= 2 && x <= 40 && y >= H - 24;
    return false;
  }
  // 물 건너편으로 가야 하면 먼저 다리 쪽으로 돌아감
  function twVia(x, y, tx, ty) {
    if (!tw || arenaZone !== 1) return [tx, ty];
    const w = twWater(), side = v => v < w.y0 ? -1 : v > w.y1 ? 1 : 0, a = side(y), b = side(ty), mid = (w.bx0 + w.bx1) / 2;
    const onBridge = x >= w.bx0 + 2 && x <= w.bx1 - 2;
    if (a !== b && !onBridge) return [mid, a < 0 ? w.y0 - 2 : a > 0 ? w.y1 + 2 : y];
    if (a === 0 || (a !== b && onBridge)) return [mid, ty];
    return [tx, ty];
  }
  // 적 돌아다니기: 위아래 · 양옆으로 목표 지점을 골라 천천히 걸어감 (물 · 용암은 피하고 다리로 건넘)
  function twWander(f, dt, rage) {
    f.wt = (f.wt || 0) - dt;
    const near = f.wx != null && Math.hypot(f.wx - f.x, f.wy - f.y) < 2;
    if (f.wx == null || near || f.wt <= 0) {
      const y0 = H * 0.2 + (f.boss ? 30 : 22), y1 = f.boss ? H * 0.66 : H * 0.82;
      let n = 0; do { const vert = Math.random() < 0.45; f.wx = vert ? Math.max(18, Math.min(W - 18, f.x + rnd(-14, 14))) : rnd(18, W - 18); f.wy = rnd(y0, y1); } while (twBlocked(f.wx, f.wy) && ++n < 20);   // 절반쯤은 위아래로
      f.wt = rnd(2, 4);
    }
    const v = f.small ? 26 : f.boss ? (rage ? 26 : 12) : 15, ox = f.x, oy = f.y;
    twStep(f, f.wx, f.wy, v * dt);
    const mx = f.x - ox, my = f.y - oy; f.moving = Math.hypot(mx, my) > v * dt * 0.3;
    if (f.moving) { f.ax = (f.ax || 0) * 0.85 + mx * 0.15; f.ay = (f.ay || 0) * 0.85 + my * 0.15;   // 방향이 떨리지 않게 부드럽게
      const ax = f.ax, ay = f.ay; f.dir = Math.abs(ax) > Math.abs(ay) * 1.6 ? 'side' : ay < 0 ? 'up' : 'down'; if (Math.abs(ax) > 0.02) f.face = ax < 0 ? -1 : 1; }
    else { f.dir = 'down'; }
  }
  function twStep(o, tx, ty, v) {   // 장애물을 피해 한 걸음 (막히면 한 축씩 미끄러짐)
    const [gx, gy] = twVia(o.x, o.y, tx, ty), dx = gx - o.x, dy = gy - o.y, d = Math.hypot(dx, dy) || 1, s = Math.min(d, v);
    const nx = o.x + dx / d * s, ny = o.y + dy / d * s;
    if (!twBlocked(nx, ny)) { o.x = nx; o.y = ny; } else if (!twBlocked(nx, o.y)) o.x = nx; else if (!twBlocked(o.x, ny)) o.y = ny;
    return [dx, dy];
  }
  function bakeArena(zone = 0) {
    arenaZone = zone;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x2 = c.getContext('2d'), rect = rectOn(x2);
    const FL = [['#2a2434', '#342c42', '#221c2c'], ['#22303a', '#2c3c48', '#18242e'], ['#2a1614', '#3a1e1a', '#1a0c0a'], ['#1c1226', '#281a36', '#100a18']][zone];
    const im = x2.createImageData(W, H), d = im.data, st = FL.map(hex);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, gx = x % 16, gy = (y + ((x / 16 | 0) % 2) * 8) % 16, b = BAYER[y & 3][x & 3]; const col = gx === 0 || gy === 0 ? st[2] : b > 0.8 ? st[1] : st[0]; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; }
    x2.putImageData(im, 0, 0);
    const wallH = Math.round(H * 0.2), cx = W / 2, cy = H * 0.4;
    if (zone === 0) {
      rect(0, 0, W, wallH, '#160f1e'); rect(0, wallH - 3, W, 3, '#3a2a44'); rect(0, wallH, W, 1, '#0b0810');
      for (let x = 10; x < W; x += 34) { rect(x, 0, 6, wallH, '#8a2030'); rect(x, 0, 2, wallH, '#c83a4a'); rect(x - 2, wallH - 4, 10, 4, '#5a1420'); }
      // 홍살문 (가운데)
      rect(cx - 22, 6, 3, wallH - 6, '#c8323c'); rect(cx + 19, 6, 3, wallH - 6, '#c8323c'); rect(cx - 26, 6, 52, 3, '#c8323c'); rect(cx - 26, 10, 52, 2, '#8a1a26');
      for (let x = cx - 20; x <= cx + 18; x += 3) rect(x, 2, 1, 4, '#c8323c');
      rect(cx - 3, 0, 6, 6, '#ffd34a'); rect(cx - 2, 1, 4, 4, '#c8323c');
      // 깃발
      [[28, '#3a5ad0'], [W - 34, '#3a5ad0'], [62, '#ffd34a'], [W - 68, '#ffd34a']].forEach(([x, col]) => { rect(x, 4, 1, wallH - 6, '#5a4030'); rect(x + 1, 5, 6, 9, col); rect(x + 1, 14, 3, 2, col); });
      // 붉은 카펫 + 법진
      rect(cx - 12, cy, 24, H - cy, '#7a1a26'); rect(cx - 12, cy, 2, H - cy, '#d8a838'); rect(cx + 10, cy, 2, H - cy, '#d8a838');
      for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2; rect(cx + Math.cos(a) * 34, cy + Math.sin(a) * 15, 1, 1, '#ffd34a'); if (k % 2 === 0) rect(cx + Math.cos(a) * 24, cy + Math.sin(a) * 10, 1, 1, '#ff6a5a'); }
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; rect(cx + Math.cos(a) * 29 - 1, cy + Math.sin(a) * 12.5 - 1, 3, 2, '#ffd34a'); }
    } else if (zone === 1) {
      rect(0, 0, W, wallH, '#0c1620'); rect(0, wallH - 3, W, 3, '#2a4050'); rect(0, wallH, W, 1, '#060c12');
      for (let x = 6; x < W; x += 28) { rect(x, 2, 10, wallH - 2, '#1a2a36'); rect(x + 1, 3, 3, wallH - 4, '#2a3e4c'); }   // 안개 낀 바위
      for (let i = 0; i < 6; i++) { const x = (i * 41 + 12) % W; for (let k = 0; k < 9; k++) rect(x + Math.sin(k) * 2, wallH - 2 + k * 2, 1, 2, '#2a5a3a'); }   // 늘어진 버들
      const wy = Math.round(H * 0.6), wh = Math.round(H * 0.12);   // 물길
      rect(0, wy, W, wh, '#13324a'); rect(0, wy, W, 2, '#3a7aa0'); rect(0, wy + wh - 1, W, 1, '#0a1a28');
      for (let i = 0; i < 18; i++) rect((i * 23) % W, wy + 3 + (i % 4) * 4, 7, 1, '#2a6a90');
      [[24, wy + 4], [W - 40, wy + 6], [70, wy + 8]].forEach(([x, y]) => { rect(x, y, 9, 4, '#2a7a4a'); rect(x + 1, y + 1, 3, 2, '#3aa05a'); rect(x + 3, y - 2, 3, 3, '#ff9ab8'); rect(x + 4, y - 1, 1, 1, '#fff0f4'); });   // 연꽃
      rect(W - 30, wy + wh - 6, 22, 4, '#5a3a20'); rect(W - 28, wy + wh - 8, 18, 2, '#7a5030'); rect(W - 18, wy - 10, 1, 12, '#7a5030');   // 나룻배
      rect(cx - 12, wy - 2, 24, wh + 4, '#6a4a2a'); for (let x = cx - 12; x < cx + 12; x += 4) rect(x, wy - 2, 1, wh + 4, '#4a3018'); rect(cx - 13, wy - 3, 26, 1, '#8a6a40'); rect(cx - 13, wy + wh + 2, 26, 1, '#8a6a40');   // 나무다리
      rect(cx - 10, cy, 20, wy - cy, '#3a4a56'); rect(cx - 10, wy + wh + 3, 20, H - wy - wh, '#3a4a56');   // 돌길
      for (let y = cy; y < H; y += 6) rect(cx - 10, y, 20, 1, '#2a3640');
    } else {
      const mg = zone === 3, L1 = mg ? '#c84aff' : '#ff6a1a', L2 = mg ? '#f0b0ff' : '#ffb040', L0 = mg ? '#3a0a5a' : '#7a1a08';   // 무간지옥: 보랏빛 업화
      rect(0, 0, W, wallH, '#1a0806'); rect(0, wallH - 3, W, 3, '#5a1a10'); rect(0, wallH, W, 1, '#0a0302');
      for (let x = 12; x < W; x += 30) { for (let k = 0; k < wallH - 4; k += 3) { rect(x, k, 2, 2, '#6a6a78'); rect(x + 1, k + 1, 1, 1, '#9a9aa8'); } rect(x - 2, wallH - 6, 6, 4, '#4a4a58'); }   // 사슬
      for (let i = 0; i < 5; i++) { const x = (i * 57 + 20) % W; rect(x, 6, 6, 5, '#e8e0d0'); rect(x + 1, 8, 1, 1, '#1a0806'); rect(x + 4, 8, 1, 1, '#1a0806'); }   // 해골
      // 용암 틈 (지그재그)
      const crack = (x, y, n) => { let px = x, py = y; for (let k = 0; k < n; k++) { const nx = px + rnd(-6, 6), ny = py + rnd(4, 8); for (let t = 0; t <= 1; t += 0.1) { const xx = px + (nx - px) * t, yy = py + (ny - py) * t; rect(xx - 1, yy, 3, 1, L0); rect(xx, yy, 1, 1, '#ff8a2a'); } px = nx; py = ny; } };
      crack(30, wallH + 10, 10); crack(W - 40, wallH + 20, 9); crack(90, H * 0.6, 6); crack(W - 90, H * 0.55, 7);
      rect(4, H - 22, 34, 18, L0); rect(6, H - 20, 30, 14, L1); rect(10, H - 17, 18, 4, L2);   // 용암 웅덩이
      rect(W - 38, H - 20, 34, 16, L0); rect(W - 36, H - 18, 30, 12, L1); rect(W - 30, H - 15, 16, 3, L2);
      rect(cx - 11, cy, 22, H - cy, '#2a1614'); for (let y = cy; y < H; y += 7) rect(cx - 11, y, 22, 1, '#1a0c0a'); rect(cx - 12, cy, 1, H - cy, '#5a1a10'); rect(cx + 11, cy, 1, H - cy, '#5a1a10');
      for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; rect(cx + Math.cos(a) * 32, cy + Math.sin(a) * 14, 1, 1, L1); }
    }
    arenaLamps = [];
    [[18, H * 0.34], [W - 26, H * 0.34], [18, H * 0.78], [W - 26, H * 0.78]].forEach(([x, y]) => { if (zone >= 2) { rect(x, y - 6, 8, 6, '#3a2a28'); rect(x - 1, y - 8, 10, 2, '#5a4a48'); rect(x + 1, y - 12, 6, 4, '#ff6a1a'); rect(x + 2, y - 14, 4, 2, '#ffd34a'); } else stoneLamp(x2, x, y); arenaLamps.push({ x: x + 4, y: y - 14, col: '#ff9a4a', r: 12, a: 0.28 }); });
    return c;
  }

  // ---------- 집무실 (계급마다 9단계) ----------
  const OFFICE = [
    { name: '수습 차사의 초가방', floor: ['#5a4630', '#4a3a26'], wall: '#3a2e22', staff: 0 },
    { name: '말단 차사의 방', floor: ['#5a4630', '#4a3a26'], wall: '#3a2e22', staff: 1, shelf: 1 },
    { name: '차사의 사랑방', floor: ['#6a5238', '#5a442e'], wall: '#43342a', staff: 2, shelf: 1, screen: 1, lamp: 1 },
    { name: '선임 차사의 집무실', floor: ['#6a5238', '#5a442e'], wall: '#43342a', staff: 3, shelf: 2, screen: 1, lamp: 2, rug: 1 },
    { name: '차사장의 집무실', floor: ['#7a6040', '#684f34'], wall: '#2e3450', staff: 4, shelf: 3, screen: 1, lamp: 2, rug: 1, brazier: 1 },
    { name: '판관의 관아', floor: ['#4a3c44', '#3e3238'], wall: '#3a1a22', staff: 6, shelf: 3, screen: 2, lamp: 3, rug: 2, brazier: 2, pillar: 1, dais: 1 },
    { name: '명부 판관의 명부각', floor: ['#4a3c44', '#3e3238'], wall: '#3a1a22', staff: 8, shelf: 4, screen: 2, lamp: 4, rug: 2, brazier: 2, pillar: 1, dais: 1, ledger: 1 },
    { name: '시왕의 대전', floor: ['#2e2a48', '#262240'], wall: '#1a1838', staff: 10, shelf: 4, screen: 3, lamp: 4, rug: 3, brazier: 2, pillar: 2, dais: 2, ledger: 1, throne: 1 },
    { name: '염라대왕의 명부전 옥좌', floor: ['#3a2418', '#2e1c12'], wall: '#2a0e0e', staff: 12, shelf: 4, screen: 3, lamp: 6, rug: 3, brazier: 4, pillar: 2, dais: 2, ledger: 1, throne: 2, fire: 1 },
  ];
  let officeLamps = [];
  function bakeOffice(t, w, h) {
    const O = OFFICE[t], c = document.createElement('canvas'); c.width = w; c.height = h; const x2 = c.getContext('2d'), rect = rectOn(x2);
    const wallH = Math.round(h * 0.3), fl = O.floor.map(hex), im = x2.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, b = BAYER[y & 3][x & 3], col = (y % 8 === 0) ? hex(lit(O.floor[1], 0.8)) : fl[b > 0.7 ? 1 : 0]; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; }
    x2.putImageData(im, 0, 0);
    rect(0, 0, w, wallH, O.wall); rect(0, wallH - 2, w, 2, lit(O.wall, 0.6)); rect(0, wallH, w, 1, '#0b0810');
    // 창살 창
    for (let k = 0; k < (t >= 4 ? 3 : 1); k++) { const wx = t >= 4 ? 18 + k * ((w - 60) / 2) : w / 2 - 12; rect(wx, 8, 24, 16, '#e8d8a8'); for (let q = 0; q < 24; q += 6) rect(wx + q, 8, 1, 16, '#6a4a2a'); rect(wx, 15, 24, 1, '#6a4a2a'); rect(wx - 1, 7, 26, 1, '#4a3020'); rect(wx - 1, 24, 26, 1, '#4a3020'); }
    if (O.pillar) for (let x = 6; x < w; x += Math.round(w / (2 + O.pillar * 2))) { rect(x, 0, 5, wallH + 4, '#9a2a2a'); rect(x, 0, 2, wallH + 4, '#c84040'); }
    if (O.shelf) for (let k = 0; k < O.shelf; k++) { const sx = k % 2 ? w - 30 - Math.floor(k / 2) * 0 : 4, sy = wallH - 22 + Math.floor(k / 2) * 0; if (k >= 2) continue; rect(sx, sy, 26, 22, '#5a3a22'); for (let r2 = 0; r2 < 3; r2++) { rect(sx + 2, sy + 2 + r2 * 7, 22, 1, '#3a2414'); for (let b = 0; b < 6; b++) rect(sx + 3 + b * 3.5, sy + 3 + r2 * 7, 2, 5, ['#e8d8a8', '#c83a3a', '#3a6ab0', '#e0b040'][(b + r2 + k) % 4]); } }
    if (O.ledger) { rect(w / 2 - 30, 4, 60, wallH - 10, '#1a1020'); rect(w / 2 - 28, 6, 56, wallH - 14, '#e8d8a8'); for (let k = 0; k < 6; k++) rect(w / 2 - 24 + k * 9, 9, 2, wallH - 20, '#3a2a20'); }
    const cx = w / 2, deskY = wallH + 26;
    if (O.rug) { const rw = 40 + O.rug * 18; rect(cx - rw / 2, wallH + 8, rw, h - wallH - 10, O.rug >= 3 ? '#8a1a26' : '#6a2a3a'); rect(cx - rw / 2 + 2, wallH + 10, rw - 4, 1, '#e0b040'); rect(cx - rw / 2 + 2, h - 5, rw - 4, 1, '#e0b040'); }
    if (O.dais) { rect(cx - 30 - O.dais * 6, wallH + 4, 60 + O.dais * 12, 22, '#5a4a52'); rect(cx - 30 - O.dais * 6, wallH + 4, 60 + O.dais * 12, 2, '#7a6a72'); rect(cx - 30 - O.dais * 6, wallH + 24, 60 + O.dais * 12, 2, '#3a2e34'); }
    if (O.screen) { const sw = 30 + O.screen * 12; rect(cx - sw / 2, wallH - 26, sw, 26, '#2a1a12'); for (let k = 0; k < sw / 8; k++) { rect(cx - sw / 2 + 1 + k * 8, wallH - 25, 7, 24, O.throne ? '#c8a040' : '#e8dcc0'); if (O.screen >= 2) rect(cx - sw / 2 + 3 + k * 8, wallH - 18, 3, 8, O.throne ? '#c83a2a' : '#3a6a5a'); } }
    if (O.throne) { rect(cx - 14, deskY - 26, 28, 30, '#c8a040'); rect(cx - 12, deskY - 24, 24, 24, '#8a1a1a'); rect(cx - 16, deskY - 28, 32, 4, '#ffd34a'); if (O.throne >= 2) { rect(cx - 20, deskY - 32, 4, 34, '#ffd34a'); rect(cx + 16, deskY - 32, 4, 34, '#ffd34a'); } }
    // 책상 (계급이 높을수록 넓고 화려하게)
    const dw = 26 + t * 5; rect(cx - dw / 2, deskY, dw, 8, t >= 5 ? '#6a1a1a' : '#6a4a2a'); rect(cx - dw / 2, deskY, dw, 2, t >= 5 ? '#a83a3a' : '#8a6038'); rect(cx - dw / 2 + 2, deskY + 8, 2, 5, '#3a2414'); rect(cx + dw / 2 - 4, deskY + 8, 2, 5, '#3a2414');
    rect(cx - 6, deskY - 2, 8, 3, '#e8d8a8'); rect(cx + 4, deskY - 3, 2, 4, '#1a1020');
    // 촛불 · 등 · 화로
    officeLamps = [{ x: cx - dw / 2 + 4, y: deskY - 4, col: '#ffcf6a', r: 9, a: 0.3 }];
    rect(cx - dw / 2 + 3, deskY - 4, 2, 4, '#f0f0f0'); rect(cx - dw / 2 + 3, deskY - 5, 2, 1, '#ffd34a');
    for (let k = 0; k < (O.lamp || 0); k++) { const lx = (k % 2 ? w - 14 : 8) + (k >= 2 ? (k % 2 ? -24 : 24) : 0) + (k >= 4 ? (k % 2 ? -24 : 24) : 0), ly = wallH - 6; x2.drawImage(SP.lantern(t >= 6 ? 2 : 1), lx - 3, ly - 6); officeLamps.push({ x: lx, y: ly - 1, col: t >= 6 ? '#ffcf6a' : '#ff8a6a', r: 10, a: 0.25 }); }
    for (let k = 0; k < (O.brazier || 0); k++) { const bx = k % 2 ? w - 18 : 10, by = h - 18 - Math.floor(k / 2) * 40; stoneLamp(x2, bx, by); officeLamps.push({ x: bx + 4, y: by - 14, col: '#ff9a4a', r: 12, a: 0.28 }); }
    // 부하 책상 자리
    const seats = [];
    for (let k = 0; k < O.staff; k++) { const col = k % 2, row = Math.floor(k / 2), sx = col ? w * 0.78 : w * 0.22, sy = wallH + 44 + row * 18; if (sy > h - 8) break; rect(sx - 8, sy - 2, 16, 4, '#5a3a22'); rect(sx - 8, sy - 2, 16, 1, '#7a5232'); rect(sx - 3, sy - 4, 5, 2, '#e8d8a8'); seats.push({ x: sx, y: sy + 9 }); }
    // 소품을 놓을 수 없는 자리 (벽: 창·책장·병풍 / 바닥: 책상·부하 자리·화로)
    const wallB = [], floorB = [{ x: cx - dw / 2 - 3, y: deskY - 1, w: dw + 6, h: 15 }];
    const chairB = { x: cx - dw / 2 - 3, y: deskY - 16, w: dw + 6, h: 15 }; // 책상 뒤: 의자(앉는 소품)만 놓을 수 있는 자리
    for (let k = 0; k < (t >= 4 ? 3 : 1); k++) { const wx = t >= 4 ? 18 + k * ((w - 60) / 2) : w / 2 - 12; wallB.push({ x: wx - 1, y: 7, w: 26, h: 18 }); }
    if (O.shelf) { wallB.push({ x: 3, y: wallH - 23, w: 28, h: 23 }); if (O.shelf > 1) wallB.push({ x: w - 31, y: wallH - 23, w: 28, h: 23 }); }
    if (O.ledger) wallB.push({ x: w / 2 - 31, y: 3, w: 62, h: wallH - 6 });
    if (O.screen) { const sw = 30 + O.screen * 12; wallB.push({ x: cx - sw / 2 - 1, y: wallH - 27, w: sw + 2, h: 27 }); }
    if (O.throne) floorB.push({ x: cx - 21, y: deskY - 33, w: 42, h: 20 });
    seats.forEach(p => floorB.push({ x: p.x - 9, y: p.y - 13, w: 18, h: 17 }));
    for (let k = 0; k < (O.brazier || 0); k++) { const bx = k % 2 ? w - 18 : 10, by = h - 18 - Math.floor(k / 2) * 40; floorB.push({ x: bx - 2, y: by - 20, w: 14, h: 22 }); }
    return { c, seats, wallH, wallB, floorB, chairB, desk: { x: cx, y: deskY - 1 }, docs: { x: cx + dw / 2 - 6, y: deskY - 1 } };
  }
  let officeData = null;
  // 집무실: 걸어 다니기 · 앉기 · 꾸미기 편집
  let me = null, edit = false, ghost = null, hover = null, visit = null, insetB = 0; // visit: 남의 집무실 {kind, rank} · insetB: 꾸미기 아래 막대에 가려지는 높이
  const G = DECOR_G;
  // 소품 칸 → 실제 사각형 (바닥은 격자, 벽은 벽 띠 위 격자)
  function decoRect(id, gx, gy) { const d = Decor.D(id); return { x: gx * G, y: gy * G, w: d.fw * G, h: d.fh * G, wall: !!d.wall }; }
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  function decoFits(id, gx, gy, ignore) {
    if (!officeData) return false; const r = decoRect(id, gx, gy), od = officeData;
    if (r.x < 0 || r.x + r.w > W) return false;
    if (r.wall) { if (r.y < 2 || r.y + r.h > od.wallH - 2) return false; if (od.wallB.some(b => hit(r, b))) return false; }
    else { if (r.y < od.wallH + 4 || r.y + r.h > H - 2 - (edit ? insetB : 0)) return false; if (od.floorB.some(b => hit(r, b))) return false; if (hit(r, od.chairB) && !Decor.D(id).seat) return false; }
    const placed = hooks.decorPlaced ? hooks.decorPlaced() : [];
    return !placed.some((p, i) => i !== ignore && !!Decor.D(p.id).wall === r.wall && hit(r, decoRect(p.id, p.gx, p.gy)));
  }
  // 앉은 모습: 다리를 감추고 상반신만 엉덩이 높이에 그린 뒤, 의자의 앉는 판을 무릎 위로 다시 그린다
  // 앉은 캐릭터 발밑(마법진 · 윤회 이펙트 자리): 책상은 기존 자리, 의자 · 방석은 앉는 판 높이
  function seatFoot(st) {
    if (!st || st.desk) return st ? st.y : 0;
    const d = st.id ? Decor.D(st.id) : null, cim = Decor.img(st.id), r = st.r, top = r.y + r.h - cim.height;
    return Math.round((d && d.chair ? top + cim.height - 11 : top + 4) - 1);
  }
  function drawSeated(im, x, st) {
    const d = st.id ? Decor.D(st.id) : null, cut = st.desk ? 6 : 3, h = im.height - cut;
    let surf;
    if (st.desk) surf = officeData.desk.y + 1;                              // 책상 뒤: 책상 윗면에 가려진 듯
    else { const cim = Decor.img(st.id), r = st.r, top = r.y + r.h - cim.height; surf = d && d.chair ? top + cim.height - 11 : top + 4;
      g.drawImage(im, 0, 0, im.width, h, Math.round(x - im.width / 2), Math.round(surf - h + 1), im.width, h);
      if (d && d.chair) { const sy = cim.height - 12, cx = Math.round(r.x + (r.w - cim.width) / 2); g.drawImage(cim, 0, sy, cim.width, cim.height - sy, cx, Math.round(top + sy), cim.width, cim.height - sy); }   // 앉는 판·다리를 앞에
      else { g.fillStyle = '#1a1424'; g.fillRect(Math.round(x - 5), Math.round(surf - 1), 10, 2); }                                                   // 방석: 접은 다리
      return surf; }
    g.drawImage(im, 0, 0, im.width, h, Math.round(x - im.width / 2), Math.round(surf - h), im.width, h);
    return surf;
  }
  // 내가 앉을 수 있는 자리: 남의 방에서는 주인의 책상 자리는 빼고
  const mySeats = () => visit ? seatSpots().filter(q => !q.desk && !q.atDesk) : seatSpots();
  function seatSpots() {
    const list = [];
    (hooks.decorPlaced ? hooks.decorPlaced() : []).forEach(p => { const d = Decor.D(p.id); if (d.seat) { const r = decoRect(p.id, p.gx, p.gy); list.push({ x: r.x + r.w / 2, y: r.y + r.h - (d.id === 'throne' ? 7 : d.chair ? 3 : 2), id: d.id, r, atDesk: hit(r, officeData.chairB) }); } });
    // 책상 뒤에 의자를 놓지 않았으면 기본 자리(책상)에 앉는다
    if (!list.some(q => q.atDesk)) list.unshift({ x: officeData.desk.x, y: officeData.desk.y - 6, desk: true });
    return list;
  }

  // ---------- 개체 ----------
  function resize() {
    const r = cv.getBoundingClientRect();
    S = r.width >= 700 ? 3 : 2;
    W = Math.max(80, Math.ceil(r.width / S)); H = Math.max(100, Math.ceil(r.height / S));
    cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
    if (!groundC) build();
  }
  function randGround() { for (let k = 0; k < 30; k++) { const x = rnd(2 * T, MW - 2 * T), y = rnd(3 * T, MH - 2 * T); if (walkable(x, y) && tileAt(x, y) !== 4) return [x, y]; } return [13 * T, 15 * T]; }
  function spawnSoul() {
    const r = cfg.roll();
    let x, y;
    if (cfg.parade) { x = camX + rnd(10, W - 10); y = camY + rnd(20, H - 10); if (!walkable(x, y)) return; if (r.sp < 0 && Math.random() < 0.15) r.tier = 2; }
    else [x, y] = randGround();
    souls.push({ x, y, tier: r.tier, sp: r.sp, ph: rnd(0, 6), t: 0, st: 'float', who: null, a: 0, h: 9 });
  }
  // 겨울 이벤트 팥 영혼: 저승사자 본인이 가장 먼저 거두러 감 (졸개는 안 건드림)
  const petDeco = im => (hooks.petDeco ? hooks.petDeco(im, petData) : im); // 영물 그림 꾸미기 (지금은 안 씀)
  const myDeco = () => (hooks.reaperDeco ? hooks.reaperDeco() : ''); // 내 저승사자 꾸미기 (겨울 목도리 · 사슴뿔)
  function spawnPat() {
    for (let k = 0; k < 30; k++) { const x = camX + W * rnd(0.2, 0.8), y = camY + H * rnd(0.4, 0.8); if (walkable(x, y)) { souls.push({ x, y, tier: 0, sp: -1, ph: rnd(0, 6), t: 0, st: 'float', who: null, a: 0, h: 12, pat: 1 }); return true; } }
    const [x, y] = randGround(); souls.push({ x, y, tier: 0, sp: -1, ph: 0, t: 0, st: 'float', who: null, a: 0, h: 12, pat: 1 }); return true;
  }
  function pickSoul(u) {
    let best = null, bd = 1e9;
    if (u === reaper) for (const s of souls) if (s.pat && s.st === 'float' && !s.who && s.a > 0.6) return s;
    for (const s of souls) if (s.st === 'float' && !s.who && !s.tut && !(s.pat && u !== reaper) && s.a > 0.6) { const d = Math.hypot(s.x - u.x, s.y - u.y); if (d < bd) { bd = d; best = s; } }
    return bd < 220 ? best : null;
  }
  function setDir(u, dx, dy) { if (Math.abs(dx) > Math.abs(dy) * 1.1) { u.dir = 'side'; u.face = dx < 0 ? -1 : 1; } else u.dir = dy < 0 ? 'up' : 'down'; }
  function stepTo(u, tx, ty, v) { const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy); if (d <= v) { u.x = tx; u.y = ty; return true; } u.x += dx / d * v; u.y += dy / d * v; setDir(u, dx, dy); return false; }
  function sweep(u, s, reap, isMain) {
    const Rr = isMain ? (cfg.reapR || 14) * 1.3 : 10, max = isMain ? (cfg.reapMax || 3) : 1; let n = 0;
    for (const o of souls) { if (n >= max) break; if (o === s || o.st !== 'float' || o.who || o.a < 0.6 || (o.pat && !isMain)) continue; if (Math.hypot(o.x - s.x, o.y - s.y) > Rr) continue; o.st = 'pull'; o.t = -rnd(0, 0.15); o.who = u; o.sx = o.x; o.sy = o.y - o.h; o.dur = reap; n++; }
  }
  function think(u, dt, walk, reap, isMain) {
    u.t += dt; u.ft += dt;
    if (isMain && u.manual) {
      if (u.target && u.target.who === u && u.target.st === 'float') u.target.who = null;
      u.target = null;
      if (stepTo(u, u.manual.x, u.manual.y, walk * 1.15 * dt)) { u.manual = null; u.st = 'idle'; u.t = 0; } else u.st = 'move';
      return;
    }
    if (u.st === 'idle') {
      const s = pickSoul(u);
      if (s) { s.who = u; u.target = s; u.st = 'walk'; u.t = 0; }
      else if (u.t > (isMain ? 4 : 2)) { const [x, y] = randGround(); u.wx = u.x + (x - u.x) * 0.3; u.wy = u.y + (y - u.y) * 0.3; u.st = 'wander'; }
    } else if (u.st === 'wander') {
      if (pickSoul(u)) { u.st = 'idle'; u.t = 0; return; }
      if (stepTo(u, u.wx, u.wy, walk * 0.5 * dt)) { u.st = 'idle'; u.t = 0; }
    } else if (u.st === 'walk') {
      const s = u.target; if (!s || s.st !== 'float') { u.st = 'idle'; u.t = 0; return; }
      const side = s.x > u.x ? -1 : 1;
      if (stepTo(u, s.x + side * 7, s.y + 2, walk * dt)) { u.st = 'reap'; u.t = 0; u.dir = 'down'; u.face = s.x > u.x ? 1 : -1; s.st = 'pull'; s.t = 0; s.who = u; s.sx = s.x; s.sy = s.y - s.h; s.dur = reap; if (isMain) Sound.play('reap'); sweep(u, s, reap, isMain); }
    } else if (u.st === 'reap') { if (u.t >= reap + 0.15) { u.st = 'idle'; u.t = 0; u.target = null; } }
  }
  const handPos = u => ({ x: u.x + (u.mini ? 3 : 5), y: u.y - (u.mini ? 8 : 10) });
  const scr = (x, y) => ({ x: (x - camX) * S, y: (y - camY) * S });
  function burst(x, y, col, n, spd) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(spd * 0.4, spd); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, life: rnd(0.4, 0.8), max: 0.8, col, g: 30 }); } }
  function update(dt) {
    if (room) { updateRoom(dt); return; }
    if (office) {
      time += dt; fade = Math.max(0, fade - dt * 1.5); reaper.ft += dt;
      if (me) { me.ft += dt; if (me.walk) { const dx = me.tx - me.x, dy = me.ty - me.y, d = Math.hypot(dx, dy), v = 40 * dt; if (d <= v) { me.x = me.tx; me.y = me.ty; me.walk = false; if (me.goSit) { me.sit = me.goSit; me.goSit = null; } } else { me.x += dx / d * v; me.y += dy / d * v; me.dir = Math.abs(dx) > Math.abs(dy) ? 'side' : dy < 0 ? 'up' : 'down'; if (Math.abs(dx) > 0.3) me.face = dx > 0 ? 1 : -1; } } }
      if (Math.random() < dt * 2) (hooks.decorPlaced ? hooks.decorPlaced() : []).forEach(p => { const d = Decor.D(p.id); if (d.smoke) { const r = decoRect(p.id, p.gx, p.gy); parts.push({ x: r.x + r.w / 2 + rnd(-1, 1), y: r.y + r.h - 12, vx: rnd(-1.5, 1.5), vy: -rnd(4, 8), life: 1.6, max: 1.6, col: '#d8d0c8', g: 0 }); } });
      staff.forEach(m => { m.ft += dt; m.t -= dt; if (m.walk) { const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy), v = 14 * dt; if (d <= v) { m.x = m.tx; m.y = m.ty; m.walk = false; m.t = rnd(3, 8); } else { m.x += dx / d * v; m.y += dy / d * v; m.dir = Math.abs(dx) > Math.abs(dy) ? 'down' : dy < 0 ? 'up' : 'down'; } } else if (m.t <= 0) { if (Math.random() < 0.4) { m.walk = true; m.tx = rnd(W * 0.15, W * 0.85); m.ty = rnd(H * 0.45, H * 0.92); } else { m.walk = true; m.tx = m.sx; m.ty = m.sy; } } });
      parts.forEach(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; }); parts = parts.filter(p => p.life > 0); if (parts.length > 350) parts.splice(0, parts.length - 350);
      if (OFFICE[officeTier].fire && Math.random() < 0.4) parts.push({ x: W / 2 + rnd(-22, 22), y: officeData.desk.y - rnd(20, 34), vx: 0, vy: -rnd(8, 16), life: 1, max: 1, col: Math.random() < 0.5 ? '#ff7a30' : '#ffd34a', g: 0 });
      camX = 0; camY = 0; return;
    }
    if (arena) {
      time += dt; fade = Math.max(0, fade - dt * 1.5); reaper.ft += dt; if (!tw) { reaper.st = wraith && !wraith.dead ? 'reap' : 'idle'; reaper.dir = 'up'; }
      parts.forEach(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; }); parts = parts.filter(p => p.life > 0); if (parts.length > 350) parts.splice(0, parts.length - 350);
      if (tw && !tw.pause) {
        if (tw.hitstop > 0) { tw.hitstop -= dt; dt *= 0.15; }   // 치명타 히트스톱
        tw.foes.forEach(f => { if (f.kx) { f.kx *= 0.78; if (Math.abs(f.kx) < 0.2) f.kx = 0; } });
        tw.t += dt; const z = tw.zone, rage = tw.foes.some(q => q.boss && !q.dead && q.hp / q.max < 0.3);
        twFxTick(dt); tw.shield = Math.max(0, tw.shield - dt); tw.chain = Math.max(0, (tw.chain || 0) - dt); tw.eye = Math.max(0, (tw.eye || 0) - dt); const frozen = tw.freeze > 0; tw.freeze = Math.max(0, tw.freeze - dt);
        // 차사 이동 (바닥을 누른 곳으로)
        const jm = joy ? Math.hypot(joy.vx, joy.vy) : 0;
        if (jm > 0.18) { const sp = 82 * Math.min(1, jm) * dt, ox = reaper.x, oy = reaper.y; twStep(reaper, reaper.x + joy.vx / jm * 30, reaper.y + joy.vy / jm * 30, sp);
          reaper.x = Math.max(8, Math.min(W - 8, reaper.x)); reaper.y = Math.max(H * 0.2 + 10, Math.min(H * 0.82, reaper.y)); reaper.st = 'walk'; reaper.dir = Math.abs(joy.vx) > Math.abs(joy.vy) ? 'side' : joy.vy < 0 ? 'up' : 'down'; reaper.face = joy.vx < 0 ? -1 : 1; }
        else if (reaper.tx != null) { const d = Math.hypot(reaper.tx - reaper.x, reaper.ty - reaper.y); if (d < 1.5) { reaper.tx = null; reaper.st = 'idle'; } else { const ox = reaper.x, oy = reaper.y, [dx, dy] = twStep(reaper, reaper.tx, reaper.ty, 78 * dt); if (Math.hypot(reaper.x - ox, reaper.y - oy) < 0.01) { reaper.tx = null; } reaper.st = 'walk'; reaper.dir = Math.abs(dx) > Math.abs(dy) ? 'side' : dy < 0 ? 'up' : 'down'; reaper.face = dx < 0 ? -1 : 1; } } else reaper.st = 'idle';
        if (!frozen) tw.foes.forEach((f, i) => { if (f.dead) { f.fade -= dt; return; } f.t += dt;
          twWander(f, dt, rage);
          if (f.boss && f.pat) { if (!(tw.chain > 0)) twPattern(f, dt, rage); }
          else if (f.shoot) { f.cd -= dt; if (f.cd <= 0) { const S2 = f.shoot; f.cd = S2.every; twShoot(f, true, S2.n, 0.22, S2.sp, TW_ZONE[z].lamp); } } });
        if (frozen) { /* 시간 멈춤: 적 · 탄 · 쫄따구 · 경고가 멈춤 */ } else {
        if (tw.type === 'dodge') { tw.rain -= dt; if (tw.rain <= 0) { tw.rain = Math.max(0.16, 0.42 - tw.t * 0.018); const x = rnd(10, W - 10); tw.shots.push({ x, y: H * 0.22, vx: rnd(-8, 8), vy: rnd(38, 56), t: 0, col: TW_ZONE[z].lamp }); if (Math.random() < 0.35) { const l = Math.random() < 0.5; tw.shots.push({ x: l ? 2 : W - 2, y: rnd(H * 0.5, H - 10), vx: l ? 48 : -48, vy: 0, t: 0, col: '#ff5a7a' }); } } }
        tw.warns.forEach(w => { w.t += dt; if (!w.done && w.t >= w.life) { w.done = 1; let hit = false;
            if (w.kind === 'circle') { hit = Math.hypot(reaper.x - w.x, (reaper.y - 6 - w.y) * 1.6) < w.r; for (let k = 0; k < 18; k++) parts.push({ x: w.x + rnd(-w.r, w.r), y: w.y + rnd(-w.r * 0.5, w.r * 0.5), vx: rnd(-30, 30), vy: rnd(-60, -10), life: 0.5, max: 0.5, col: k % 2 ? '#ffd34a' : '#ff5a2a', g: 80 }); shake = 4; }
            if (w.kind === 'col') { hit = Math.abs(reaper.x - w.x) < 7; shake = 2; }
            if (w.kind === 'row') { hit = Math.abs(reaper.y - 6 - w.y) < 7; shake = 2; }
            if (hit) { if (tw.shield > 0) { tw.shieldHit = 0.4; for (let k = 0; k < 10; k++) { const q = k / 10 * Math.PI * 2; parts.push({ x: reaper.x + Math.cos(q) * 12, y: reaper.y - 8 + Math.sin(q) * 12, vx: Math.cos(q) * 30, vy: Math.sin(q) * 30, life: 0.35, max: 0.35, col: '#9ae8ff', g: 0 }); } } else twHurtNow(); } } });
        tw.warns = tw.warns.filter(w => w.t < w.life + (w.kind === 'col' || w.kind === 'row' ? 0.35 : 0.2));
        }
        if (tw.type === 'loot') { tw.lt -= dt; if (tw.lt <= 0) { tw.lt = 0.62; let lx, ly, n = 0; do { lx = rnd(16, W - 16); ly = rnd(H * 0.3, H - 18); } while (twBlocked(lx, ly + 4) && ++n < 20); tw.loot.push({ x: lx, y: ly, t: 0, life: 1.7 }); } tw.loot.forEach(q => q.t += dt); tw.loot = tw.loot.filter(q => !q.got && q.t < q.life); }
        if (!frozen) tw.shots.forEach(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (Math.hypot(q.x - reaper.x, q.y - (reaper.y - 8)) < (tw.shield > 0 ? 12 : 6)) { q.hit = 1; if (tw.shield > 0) { tw.shieldHit = 0.3; for (let k = 0; k < 4; k++) parts.push({ x: q.x, y: q.y, vx: rnd(-30, 30), vy: rnd(-30, 30), life: 0.3, max: 0.3, col: '#9ae8ff', g: 0 }); } else twHurtNow(); } });
        tw.shots = tw.shots.filter(q => !q.hit && q.t < 6 && q.x > -10 && q.x < W + 10 && q.y < H + 10 && q.y > H * 0.18);
        const main = twTarget();
        if (main && tw.imps && !frozen) { impT -= dt; if (impT <= 0 && imps.length < (main.boss ? 7 : 4)) { impT = (main.boss ? 1.0 : 1.7) * (rage ? 0.6 : 1); const l = Math.random() < 0.5; imps.push({ x: l ? 6 : W - 6, y: rnd(H * 0.3, H * (arenaZone === 1 ? 0.48 : 0.6)), t: 0, v: rnd(14, 20) + tw.f * 0.4 }); } }
        if (main && !main.small && (tw.weakOn || tw.eye > 0)) { weakT -= dt; if (tw.eye > 0 && !weak) weakT = 0; if (!weak && weakT <= 0) weak = { t: 0, life: tw.eye > 0 ? 1.2 : Math.max(0.9, 1.6 - tw.f * 0.02), dx: rnd(-8, 8) * main.z, dy: rnd(-10, 2) * main.z * 0.6, on: main }; if (weak) { weak.t += dt; if (weak.t > weak.life || weak.on.dead) { weak = null; weakT = rnd(1.6, 2.8); } } }
        if (!tw.cleared && (tw.type === 'fight' || tw.type === 'swarm' || tw.type === 'elite' || tw.type === 'boss') && tw.foes.every(q => q.dead)) { tw.cleared = 1; tw.shots = []; imps = []; weak = null; hooks.twClear && hooks.twClear(); }
      }
      if (foe && wraith && !wraith.dead) {
        const rage = wraith.hp / wraith.max < 0.3;   // 체력 30% 아래: 분노 (빨라짐 · 쫄따구 더 많이)
        impT -= dt; if (impT <= 0 && imps.length < (foe.boss ? 7 : 4)) { impT = (foe.boss ? 0.9 : 1.5) * (rage ? 0.6 : 1) * Math.max(0.55, 1 - foe.f * 0.012); const fromL = Math.random() < 0.5; imps.push({ x: fromL ? 6 : W - 6, y: rnd(H * 0.3, H * 0.6), t: 0, v: rnd(14, 20) + foe.f * 0.4 }); }
        weakT -= dt; if (!weak && weakT <= 0) { weak = { t: 0, life: Math.max(0.9, 1.6 - foe.f * 0.02), dx: rnd(-10, 10), dy: rnd(-12, 4) }; }
        if (weak) { weak.t += dt; if (weak.t > weak.life) { weak = null; weakT = rnd(1.6, 2.8); } }
        wraith.rage = rage;
      }
      if (!(tw && (tw.freeze > 0 || tw.pause))) imps.forEach(m => { m.t += dt; const d = Math.hypot(reaper.x - m.x, reaper.y - 10 - m.y) || 1; if (tw) { const fy = m.y; m.y += 10; twStep(m, reaper.x, reaper.y, m.v * dt); m.y -= 10; m.y += Math.sin(m.t * 6) * 0.3; if (twBlocked(m.x, m.y + 10)) m.y = fy; } else { const dx = reaper.x - m.x, dy = reaper.y - 10 - m.y; m.x += dx / d * m.v * dt; m.y += dy / d * m.v * dt + Math.sin(m.t * 6) * 0.3; } if (d < (tw && tw.shield > 0 ? 12 : 8)) { if (tw && tw.shield > 0) m.dead = 1; else { m.hit = 1; hooks.impHit && hooks.impHit(); shake = 3; } } });
      imps = imps.filter(m => !m.hit && !m.dead);
      if (wraith) { wraith.t += dt; wraith.flash = Math.max(0, wraith.flash - dt); wraith.x = W / 2 + Math.sin(wraith.t * (wraith.rage ? 2.2 : 0.9)) * (wraith.rage ? 28 : 18); if (wraith.dead) { wraith.fade -= dt; if (wraith.fade <= 0) wraith = null; } else if (wraith.t > wraith.life) { wraith.dead = true; wraith.fade = 0.6; hooks.wraithGone && hooks.wraithGone(); } }
      if (pet && petData) { pet.t += dt; const tx = reaper.x - (reaper.face || 1) * 14, ty = reaper.y + 2; pet.x += (tx - pet.x) * Math.min(1, dt * 4); pet.y += (ty - pet.y) * Math.min(1, dt * 4); pet.face = tx > pet.x + 0.5 ? 1 : tx < pet.x - 0.5 ? -1 : (reaper.face || 1); pet.fly = petData.kind === 'bird' || petData.kind === 'dragon'; }   // 맵과 같게: 차사 뒤를 따라 · 가는 쪽을 봄
      shake = Math.max(0, shake - dt * 20); camX = 0; camY = 0; return;
    }
    time += dt; const sd = dt * cfg.speed; spawnT += sd;
    const vis = Math.min(5, cfg.minions);
    if (spawnT >= (cfg.parade ? 0.09 : cfg.spawn)) { spawnT = 0; if (souls.filter(s => s.st === 'float').length < (cfg.parade ? 45 : Math.round((cfg.maxSouls + vis * 2) * 1.6))) spawnSoul(); }
    if (fishing) { fishing.t += dt; reaper.x = fishing.x; reaper.y = fishing.y; reaper.st = 'idle'; reaper.dir = 'side'; reaper.face = fishing.face; reaper.ft += sd; reaper.manual = null; reaper.target = null;
      if ((fishing.st === 'bite' || fishing.st === 'reel') && Math.random() < dt * (fishing.st === 'reel' ? 14 : 8)) { const b = fishBob(); parts.push({ x: b.x + rnd(-3, 3), y: b.y, vx: rnd(-14, 14), vy: -rnd(12, 30), life: 0.4, max: 0.4, col: Math.random() < 0.5 ? '#c9f2ff' : '#ffffff', g: 90 }); } }
    else think(reaper, sd, cfg.walk, cfg.reap, true);
    while (minions.length < vis) { const [x, y] = randGround(); minions.push({ x, y, st: 'idle', t: 0, ft: 0, face: 1, dir: 'down', mini: true }); }
    while (minions.length > vis) minions.pop();
    minions.forEach(m => think(m, sd, cfg.mWalk, cfg.mReap, false));
    for (const s of souls) {
      s.t += sd; s.a = Math.min(1, s.a + dt * 2);
      if (s.st === 'pull') {
        const p = handPos(s.who), k = Math.max(0, Math.min(1, s.t / s.dur)), e = k * k, sw = Math.sin(k * Math.PI) * 6 * (1 - k);
        s.px = s.sx + (p.x - s.sx) * e + Math.cos(k * 9) * sw; s.py = s.sy + (p.y - s.sy) * e + Math.sin(k * 9) * sw; s.scale = 1 - k * 0.6;
        if (Math.random() < 0.5) parts.push({ x: s.px + rnd(-2, 2), y: s.py + rnd(-2, 2), vx: 0, vy: -4, life: 0.35, max: 0.35, col: SP.SOUL_PAL[s.tier].Q, g: 0 });
        if (k >= 1) { s.st = 'done'; burst(p.x, p.y, SP.SOUL_PAL[s.tier].z, 8 + s.tier * 4, 30); const sp = scr(p.x, p.y); hooks.collect && hooks.collect(s, s.who === reaper ? 'main' : s.who.tap ? 'tap' : 'minion', sp.x, sp.y); }
      }
    }
    souls = souls.filter(s => s.st !== 'done');
    if (cfg.parade && lay && lay.pr) { if (Math.random() < dt * 0.65) { const d = Math.random() < 0.5 ? 1 : -1, v = d * rnd(16, 24), y0 = rnd(48, MH - 20), x0 = rnd(30, MW - 30); const gama = lay.wv != null; for (let k = 0; k < 4; k++) ghosts.push({ x: x0 - d * k * (gama ? (lay.prKind === 'boat' ? 22 : 18) : 15), y: y0 + (k % 2) * 2, t: k * 0.05, v, gold: Math.random() < 0.1, pr: 1, lamp: k === 0, kind: gama ? (lay.prKind === 'boat' ? ['lamp', 'wr', 'boat', 'wr'] : ['lamp', 'wr', 'gama', 'wr'])[k] : null }); /* 4마리씩 줄지어 (나오는 수는 같음): 등롱잡이 · 원귀 · 가마 · 원귀 */ } if (Math.random() < 0.4) { const c = lay.pr.fx; parts.push({ x: camX + rnd(0, W), y: camY + rnd(0, H), vx: rnd(-4, 4), vy: rnd(4, 10), life: 1.6, max: 1.6, col: c[Math.random() < 0.6 ? 0 : 1], g: 0 }); } }
    else if (cfg.parade) { if (Math.random() < dt * 2.6) { const fromL = Math.random() < 0.5; ghosts.push({ x: rnd(10, MW - 10), y: rnd(48, MH - 20), t: 0, v: (fromL ? 1 : -1) * rnd(16, 26), gold: Math.random() < 0.1 }); /* 맵 전체 아무 곳에서 나타남 (나오는 수는 같음) */ } if (Math.random() < 0.5) parts.push({ x: camX + rnd(0, W), y: camY + rnd(0, H), vx: rnd(4, 10), vy: -rnd(0, 4), life: 1.2, max: 1.2, col: Math.random() < 0.5 ? '#6fb0ff' : '#ff6a8a', g: 0 }); }
    ghosts.forEach(gh => { gh.t += dt; gh.x += (gh.v || 16) * dt; }); ghosts = ghosts.filter(gh => !gh.dead && gh.x > -30 && gh.x < MW + 30 && gh.t < 30); if (!cfg.parade && ghosts.length) ghosts = [];
    if (R().id === 'hell' && Math.random() < 0.3) parts.push({ x: camX + rnd(0, W), y: camY + rnd(0, H), vx: rnd(-3, 3), vy: -rnd(6, 14), life: 1.6, max: 1.6, col: Math.random() < 0.5 ? '#ff7a20' : '#ffd040', g: 0 });
    parts.forEach(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; }); parts = parts.filter(p => p.life > 0); if (parts.length > 350) parts.splice(0, parts.length - 350);
    talTick(dt);
    if (petData) { if (!pet) pet = { x: reaper.x, y: reaper.y, t: 0, face: 1 }; pet.t += dt; const tx = reaper.x - reaper.face * 12, ty = reaper.y + 2; pet.x += (tx - pet.x) * Math.min(1, dt * 4); pet.y += (ty - pet.y) * Math.min(1, dt * 4); pet.face = tx > pet.x + 0.5 ? 1 : tx < pet.x - 0.5 ? -1 : reaper.face; pet.fly = petData.kind === 'bird' || petData.kind === 'dragon'; } else pet = null;
    if (wraith) { wraith.t += dt; wraith.flash = Math.max(0, wraith.flash - dt); wraith.x += Math.sin(wraith.t * 0.7) * dt * 6; if (wraith.dead) { wraith.fade -= dt; if (wraith.fade <= 0) wraith = null; } else if (wraith.t > wraith.life) { wraith.dead = true; wraith.fade = 0.6; hooks.wraithGone && hooks.wraithGone(); } }
    shake = Math.max(0, shake - dt * 20);
    if (!follow && time > followAt) follow = true;
    if (follow) { camX += ((reaper.x - W / 2) - camX) * Math.min(1, dt * 3); camY += ((reaper.y - H / 2) - camY) * Math.min(1, dt * 3); }
    camX = MW <= W ? (MW - W) / 2 : Math.max(0, Math.min(MW - W, camX)); camY = MH <= H ? (MH - H) / 2 : Math.max(0, Math.min(MH - H, camY));
  }

  // ---------- 그리기 ----------
  const flipped = new Map();
  const flipOf = c => { if (!flipped.has(c)) flipped.set(c, flipX(c)); return flipped.get(c); };
  function glow(x, y, r, col, a) { const C = hex(col); g.fillStyle = `rgba(${C[0]},${C[1]},${C[2]},${a})`; for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) { const d = Math.hypot(xx, yy) / r; if (d <= 1 && BAYER[(yy + 64) & 3][(xx + 64) & 3] > d * 0.95) g.fillRect(Math.round(x + xx), Math.round(y + yy), 1, 1); } }
  const vis = (x, y, m = 30) => x - camX > -m && x - camX < W + m && y - camY > -m && y - camY < H + m + 30;
  function shadow(x, y, w) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(Math.round(x - camX - w / 2), Math.round(y - camY - 1), w, 2); }
  // ---------- 겨울 이벤트: 산타 · 순록 (도트) ----------
  const XPAL = { K: '#1a0f14', R: '#d8323c', r: '#9a1c28', W: '#f4ecdc', w: '#c8bfae', S: '#f0c8a0', E: '#2a1a1a', N: '#e89a88', B: '#2a2028', G: '#ffd34a', D: '#8a5a34', d: '#5e3a20', L: '#d8b48a', v: '#c8a070', V: '#8a6a40', O: '#3a2418', g: '#2f8a4a', y: '#ffe08a' };
  const SANTA = ['....KKKKK....', '...KRRRRRKK..', '..KRRRRRRRWK.', '..KWWWWWWWKK.', '..KSSSSSSSK..', '..KSESSSESK..', '.KWWSSNSSWWK.', '.KWWWWWWWWWK.', 'KRKWWWWWWWKRK', 'KRRKWWWWWKRRK', 'KSRRRKWKRRRSK', '.KRRRRWRRRRK.', '.KBBBBGBBBBK.', '.KRRRRWRRRRK.', '.KWWWWWWWWWK.', '..KBBK.KBBK..', '..KKKK.KKKK..'];
  const SACK = ['..KK..', '.KyyK.', 'KgggK.', 'KggggK', 'KggggK', '.KKKK.'];
  const DEER = ['v.v..v.v...........', 'vVv.vVv.v..........', '.vVvVv.vV..........', '..vVVvVv...........', '...vVVv............', '....KK.............', '...KDDK............', '.KKDEDDK...........', 'KODDDDDK...........', '.KKLDDDKKKKKKKKK...', '...KDDDDDDDDDDDKLK.', '...KDLLLLDDDDDDKLLK', '...KDDDDDDDDDDDKKK.', '....KDKKDK.KDKKDK..', '....KdKKdK.KdKKdK..', '....KK.KK..KK.KK...'];   // 왼쪽을 보는 순록 (그릴 때 뒤집어 썰매 앞에서 앞을 봄)
  const xmasImg = {};
  function pixImg(key, rows, dy) {
    const k = key + dy; if (xmasImg[k]) return xmasImg[k];
    const w = Math.max(...rows.map(r => r.length)), c = document.createElement('canvas'); c.width = w; c.height = rows.length + 1; const x2 = c.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (XPAL[ch]) { x2.fillStyle = XPAL[ch]; x2.fillRect(x, y + dy, 1, 1); } }));
    return (xmasImg[k] = c);
  }
  function santaImg(f) { // 산타 + 옆에 선물 자루
    const k = 'santa' + (f % 2); if (xmasImg[k]) return xmasImg[k];
    const s = pixImg('s', SANTA, f % 2 ? 0 : 1), b = pixImg('b', SACK, 0), c = document.createElement('canvas'); c.width = s.width + b.width - 1; c.height = s.height; const x2 = c.getContext('2d');
    x2.drawImage(b, 0, c.height - b.height); x2.drawImage(s, b.width - 1, 0); return (xmasImg[k] = c);   // 자루는 왼쪽, 산타는 순록 쪽
  }
  const deerImg = f => pixImg('d', DEER, f % 4 === 1 ? 1 : 0);
  // 선물이 가득 든 썰매 + 앞에서 끄는 순록 (오른쪽을 봄)
  function sleighImg(f) {
    const k = 'sleigh' + (f % 4 === 1 ? 1 : 0); if (xmasImg[k]) return xmasImg[k];
    const d = deerImg(f), SW = 23, SH = 16, c = document.createElement('canvas'); c.width = SW + 2 + d.width; c.height = Math.max(SH, d.height); const x2 = c.getContext('2d'), oy = c.height - SH;
    const P = (col, x, y, w, h) => { x2.fillStyle = col; x2.fillRect(x, y + oy, w, h); };
    const box = (x, y, w, h, col, rib) => { P('#1a0f14', x, y, w, h); P(col, x + 1, y + 1, w - 2, h - 2); const m = x + Math.floor(w / 2); P(rib, m, y + 1, 1, h - 2); P(rib, x + 1, y + Math.floor(h / 2), w - 2, 1); P(rib, m - 1, y - 1, 1, 1); P(rib, m + 1, y - 1, 1, 1); };
    // 선물 더미 (썰매 안에 가득)
    box(1, 5, 6, 5, '#2f8a4a', '#ffd34a'); box(6, 5, 5, 5, '#3a6ad8', '#f4ecdc'); box(10, 5, 6, 5, '#7a4ab0', '#ffd34a'); box(15, 5, 5, 5, '#ff8ac0', '#f4ecdc');   // 아랫줄 (빈틈 없이)
    box(3, 1, 6, 5, '#d8323c', '#ffd34a'); box(8, 2, 5, 4, '#ffd34a', '#d8323c'); box(12, 1, 6, 5, '#2f8a4a', '#d8323c');   // 윗줄 (수북하게)
    // 썰매 몸통
    P('#1a0f14', 0, 5, 3, 7); P('#d8323c', 1, 6, 1, 5);                  // 등받이
    P('#1a0f14', 0, 8, 21, 5); P('#d8323c', 1, 9, 19, 3); P('#ffd34a', 1, 9, 19, 1); P('#9a1c28', 1, 11, 19, 1);
    P('#1a0f14', 19, 6, 3, 4); P('#d8323c', 20, 7, 1, 2);                 // 앞 머리
    P('#1a0f14', 4, 13, 1, 2); P('#1a0f14', 15, 13, 1, 2);               // 다리
    P('#c89a3a', 1, 15, 21, 1); P('#1a0f14', 22, 12, 1, 4); P('#c89a3a', 21, 14, 1, 1);   // 썰매 날
    // 고삐
    P('#8a5a34', SW - 1, 10, 4, 1);
    // 순록 (뒤집어서 오른쪽을 봄)
    x2.save(); x2.translate(c.width, 0); x2.scale(-1, 1); x2.drawImage(d, 0, c.height - d.height); x2.restore();
    return (xmasImg[k] = c);
  }
  // 떡국상: 붉은 칠 소반 위에 김이 오르는 떡국 세 그릇 · 옆에 복주머니
  function ddeokImg(f) {
    const k = 'ddeok' + (f % 2); if (xmasImg[k]) return xmasImg[k];
    const c = document.createElement('canvas'); c.width = 34; c.height = 22; const x2 = c.getContext('2d'), P = (col, x, y, w, h) => { x2.fillStyle = col; x2.fillRect(x, y, w, h); };
    P('#1a0f14', 2, 11, 28, 4); P('#a01a2a', 3, 12, 26, 2); P('#d8323c', 3, 12, 26, 1);                  // 소반 판
    P('#1a0f14', 4, 15, 3, 6); P('#7a1020', 5, 15, 1, 5); P('#1a0f14', 25, 15, 3, 6); P('#7a1020', 26, 15, 1, 5); P('#1a0f14', 3, 20, 26, 1);   // 다리
    [5, 13, 21].forEach((x, i) => { P('#1a0f14', x, 7, 7, 5); P('#f4ecdc', x + 1, 8, 5, 3); P('#c8c0b0', x + 1, 10, 5, 1);   // 하얀 그릇
      P('#fffaf0', x + 1, 7, 5, 1); P('#e8e0c8', x + 2, 7, 1, 1); P('#e8e0c8', x + 4, 7, 1, 1); P('#2f8a4a', x + 3, 6, 1, 1);   // 떡국 · 파
      const s = (f + i) % 2; P('rgba(255,255,255,0.6)', x + 2 + s, 3, 1, 2); P('rgba(255,255,255,0.45)', x + 4 - s, 1, 1, 2); P('rgba(255,255,255,0.3)', x + 3, 0 + s, 1, 1); });   // 김
    P('#1a0f14', 29, 13, 5, 7); P('#d8323c', 30, 14, 3, 5); P('#ffd34a', 30, 13, 3, 1); P('#ffd34a', 31, 16, 1, 2);   // 복주머니
    return (xmasImg[k] = c);
  }
  // 부적 날리기 (새해 출석 28일): 걸으면 등 뒤에 부적이 나타남 → 1초 안에 파란 혼불로 변함 → 저승사자 뒤를 끌려오듯 따라오며 빛 꼬리(잔상)를 남기고 파랗게 사라짐
  let tal = [], talD = 0, talLast = null, talDir = { x: 0, y: 1 };
  const TAL_MORPH = 1.0;   // 부적 → 파란 혼불로 바뀌는 시간 (초)
  function talTick(dt) {
    const on = hooks.trail && hooks.trail();
    if (on) {
      if (talLast) { const dx = reaper.x - talLast.x, dy = reaper.y - talLast.y, d = Math.hypot(dx, dy); talD += d; if (d > 0.01) { talDir.x += (dx / d - talDir.x) * Math.min(1, dt * 6); talDir.y += (dy / d - talDir.y) * Math.min(1, dt * 6); } }
      talLast = { x: reaper.x, y: reaper.y };
      if (talD > 8) { talD = 0; const s = Math.random() < 0.5 ? -1 : 1;
        tal.push({ x: reaper.x + s * rnd(3, 6), y: reaper.y - rnd(0, 2), z: rnd(7, 11), side: s * rnd(3, 7), back: rnd(6, 14), lag: rnd(2.2, 3.4), t: 0, life: rnd(1.9, 2.5), sp: rnd(6, 10), ph: rnd(0, 6), hist: [] }); if (tal.length > 18) tal.shift(); }
    } else { talLast = null; talD = 0; }
    const L = Math.hypot(talDir.x, talDir.y) || 1, bx = -talDir.x / L, by = -talDir.y / L;   // 걸어가는 반대쪽 (등 뒤)
    tal.forEach(p => { p.t += dt;
      // 저승사자 등 뒤의 자리로 늦게 따라감 → 끌고 다니는 느낌
      const tx = reaper.x + bx * p.back - by * p.side + Math.sin(p.t * p.sp + p.ph) * 1.5, ty = reaper.y + by * p.back * 0.6 + bx * p.side * 0.5;
      const k = Math.min(1, dt * p.lag); p.x += (tx - p.x) * k; p.y += (ty - p.y) * k;
      p.z += ((p.t < TAL_MORPH ? 9 : 7 + Math.sin(p.t * 3 + p.ph) * 2) - p.z) * Math.min(1, dt * 3);
      p.hist.push({ x: p.x, y: p.y - p.z }); if (p.hist.length > 12) p.hist.shift(); });
    tal = tal.filter(p => p.t < p.life);
  }
  function talDraw(p) {
    const a = Math.min(1, (p.life - p.t) / 0.6), x = Math.round(p.x - camX), y = Math.round(p.y - camY - p.z), m = Math.min(1, p.t / TAL_MORPH);   // m: 0 부적 → 1 혼불
    const R = (c, x0, y0, w, h) => { g.fillStyle = c; g.fillRect(x0, y0, w, h); };
    // 잔상: 혼불이 될수록 진해지는 파란 빛 꼬리
    const tr = a * (0.25 + 0.75 * m);
    if (p.hist.length > 1) { const H = p.hist.concat([{ x: p.x, y: p.y - p.z }]);
      for (let i = 1; i < H.length; i++) { const A = H[i - 1], B = H[i], k = i / (H.length - 1), n = Math.max(1, Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)));
        for (let j = 0; j < n; j++) { const px = Math.round(A.x + (B.x - A.x) * j / n - camX), py = Math.round(A.y + (B.y - A.y) * j / n - camY);
          g.globalAlpha = tr * k * 0.3; R('#2a8cff', px - 1, py - 1, 3, 3);
          g.globalAlpha = tr * k * 0.85; R(k > 0.7 ? '#e8fbff' : '#7ae8ff', px, py, 1, 1); } } }
    if (m < 1) {   // 원래 부적 모습 (팔랑) → 점점 파랗게 물들며 작아짐
      const fl = Math.floor(p.t * p.sp + p.ph) % 3; g.globalAlpha = a * (1 - m * 0.85);
      if (fl === 0) { R('#fff0a8', x - 1, y - 2, 2, 4); R('#d8323c', x, y - 1, 1, 2); } else if (fl === 1) { R('#fff0a8', x, y - 2, 1, 4); R('#d8323c', x, y - 1, 1, 1); } else { R('#fff0a8', x - 2, y - 1, 4, 2); R('#d8323c', x - 1, y, 2, 1); }
      g.globalAlpha = a * m; R('#7ae8ff', x - 1, y - 1, 2, 2);
    }
    if (m > 0.3) {   // 파란 혼불
      const s = (m - 0.3) / 0.7, fk = Math.sin(p.t * 14 + p.ph) > 0 ? 1 : 0;
      g.globalAlpha = a * s * 0.22; R('#3a9cff', x - 2, y - 2, 4, 4);                       // 은은한 푸른 빛 (맵의 혼보다 작고 하얗게 → 헷갈리지 않게)
      g.globalAlpha = a * s * (0.75 + fk * 0.25); R('#9af0ff', x - 1, y - 1, 2, 2); R('#ffffff', x, y - 1, 1, 1);
    }
    g.globalAlpha = 1;
  }
  function sprite(img, x, y, flip) { const im = flip ? flipOf(img) : img; g.drawImage(im, Math.round(x - camX - im.width / 2), Math.round(y - camY - im.height + 1)); return im; }
  // 계급 아우라: 발밑 기운 + 떠오르는 빛가루 (계급이 오를수록 진하고 많아짐)
  const AURA = [null, ['#9ab0d8'], ['#6fb0ff'], ['#c8d0ff', '#ffffff'], ['#ffd34a', '#6fb0ff'], ['#ff5a5a', '#ffb0b0'], ['#ff3a5a', '#ffd34a'], ['#6a8aff', '#ffd34a', '#ffffff'], ['#ffd34a', '#ff7a30', '#fff0a0']];
  function auraUnder(u) { drawMagic(g, u.x - camX, u.y - camY, Math.min(rank, 8), time); }
  function aura(u) {
    const A = AURA[Math.min(rank, 8)]; if (!A) return;
    const m = magicMotes(rank); if (!m || Math.random() > m * 0.12) return; // 마법진 가장자리에서 빛가루
    const q = Math.random() * Math.PI * 2, R = 8 + rank * 1.1;
    parts.push({ x: u.x + Math.cos(q) * R, y: u.y + Math.sin(q) * R * 0.42, vx: rnd(-1, 1), vy: -rnd(10, 18 + rank * 2), life: 0.8 + rank * 0.06, max: 0.8 + rank * 0.06, col: A[(Math.random() * A.length) | 0], g: 0 });
  }
  // ===== 윤회 이펙트 (1~5환, 6환부터는 5환 모습) =====
  // 환마다 한 가지씩만 더해지는 깔끔한 구성: 혼불(색·개수) → 4환 잔불 → 5환 은은한 빛기둥
  let rbTier = 0;
  const RB_N = [0, 1, 2, 3, 3, 4], RB_C = [null, '#7ac8ff', '#b88aff', '#ffd34a', '#ff6a5a', '#fff4c8'];
  // 혼불 하나: 허리 높이 타원 궤도. 뒤쪽(behind)은 캐릭터 뒤에, 앞쪽은 앞에 그림
  function rbOrbs(x, y, h, t, behind) {
    const n = RB_N[t], col = RB_C[t];
    for (let i = 0; i < n; i++) {
      const a = time * 0.9 + i * Math.PI * 2 / n, sn = Math.sin(a); if (behind !== null && (sn < 0) !== behind) continue;
      const px = Math.round(x + Math.cos(a) * 9), py = Math.round(y - h * 0.45 + sn * 3 + Math.sin(time * 2 + i) * 1);
      glow(px, py, 3, col, 0.28); g.globalAlpha = sn < 0 ? 0.7 : 1; g.fillStyle = col; g.fillRect(px - 1, py - 1, 2, 2); g.fillStyle = '#ffffff'; g.fillRect(px - 1, py - 1, 1, 1); g.globalAlpha = 1;
    }
  }
  function rbUnder(u, h = 20, all = false) {
    const t = Math.min(rbTier, 5); if (!t) return;
    const x = Math.round(u.x - camX), y = Math.round(u.y - camY);
    if (t >= 5) { const al = 0.09 + 0.03 * Math.sin(time * 1.5); for (let k = 0; k < 4; k++) { g.globalAlpha = al * (1 - k * 0.22); g.fillStyle = '#fff4c8'; g.fillRect(x - 5 + k, y - 60, 10 - k * 2, 60); } g.globalAlpha = 1; }
    rbOrbs(x, y, h, t, all ? null : true);
  }
  function rbOver(u, h = 20) {
    const t = Math.min(rbTier, 5); if (!t) return;
    rbOrbs(u.x - camX, u.y - camY, h, t, false);
    if (t === 4 && Math.random() < 0.12) parts.push({ x: u.x + rnd(-6, 6), y: u.y - rnd(0, h * 0.5), vx: rnd(-1, 1), vy: -rnd(10, 16), life: 0.8, max: 0.8, col: ['#ff6a5a', '#ffb04a'][(Math.random() * 2) | 0], g: 0 });
    if (t >= 5 && Math.random() < 0.08) parts.push({ x: u.x + rnd(-5, 5), y: u.y - rnd(0, h * 0.6), vx: 0, vy: -rnd(8, 12), life: 1, max: 1, col: '#fff4c8', g: 0 });
  }
  // ===== 순위 이펙트: 1위 금 · 2~5위 은 · 6~10위 동 =====
  let rfx = 0;
  const RFX = { 1: { c: ['#ffd34a', '#fff3b0', '#ff8a5a', '#ffffff', '#7ad0ff', '#ff6ad0'], ring: '#ffd34a', r: 13, n: 18, glow: 0.32, sp: 0.4 },
    2: { c: ['#e8eeff', '#b8c8ff', '#ffffff'], ring: '#dfe8ff', r: 11, n: 12, glow: 0.22, sp: 0.18 },
    3: { c: ['#ffb070', '#e0904a', '#ffe0b0'], ring: '#e0904a', r: 9, n: 3, glow: 0.14, sp: 0.07 } };
  function rankFxUnder(u) {
    const F = RFX[rfx]; if (!F) return;
    const x = u.x - camX, y = u.y - camY, pulse = Math.sin(time * 4) * 0.5 + 0.5;
    glow(x, y - 6, F.r + 3, F.ring, F.glow + pulse * 0.08);
    if (rfx === 3) { for (let i = 0; i < 3; i++) { const a = time * 2.2 + i * 2.09; g.fillStyle = F.c[i]; g.fillRect(Math.round(x + Math.cos(a) * F.r) - 1, Math.round(y - 6 + Math.sin(a) * F.r * 0.45) - 1, 2, 2); } return; }
    for (let i = 0; i < F.n; i++) { const a = i / F.n * Math.PI * 2 + time * 1.4; g.globalAlpha = 0.55 + 0.45 * Math.sin(time * 6 + i); g.fillStyle = F.ring; g.fillRect(Math.round(x + Math.cos(a) * F.r), Math.round(y + Math.sin(a) * F.r * 0.4), 1, 1); }
    if (rfx === 1) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - time * 2; g.globalAlpha = 0.9; g.fillStyle = F.c[i % F.c.length]; g.fillRect(Math.round(x + Math.cos(a) * (F.r - 4)), Math.round(y - 1 + Math.sin(a) * (F.r - 4) * 0.4), 1, 1); }
    g.globalAlpha = 1;
  }
  // 머리 위 표식 (1위 왕관 · 2~5위 은관 · 6~10위 동별). 표식을 그렸으면 true
  function rankFxOver(u, im) {
    const F = RFX[rfx]; if (!F) return false;
    const cx = Math.round(u.x - camX), top = Math.round(u.y - camY - im.height - 1 + Math.sin(time * 3) * 1.2);
    if (Math.random() < F.sp) parts.push({ x: u.x + rnd(-8, 8), y: u.y - rnd(0, 18), vx: rnd(-3, 3), vy: -rnd(10, 22), life: rnd(0.6, 1.2), max: 1.2, col: F.c[(Math.random() * F.c.length) | 0], g: 0 });
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(cx + x, top + y, w, h); };
    if (rfx === 1) {
      glow(cx, top - 1, 6, '#ffd34a', 0.35 + Math.sin(time * 5) * 0.1);
      R(-4, -4, 9, 6, '#0f0c18'); R(-3, -3, 7, 4, '#ffd34a'); R(-3, -5, 1, 2, '#0f0c18'); R(0, -6, 1, 3, '#0f0c18'); R(3, -5, 1, 2, '#0f0c18');
      R(-3, -4, 1, 1, '#ffd34a'); R(0, -5, 1, 2, '#ffd34a'); R(3, -4, 1, 1, '#ffd34a'); R(-2, -1, 5, 1, '#c89a30'); R(0, -2, 1, 1, '#e83a3a'); R(-2, -2, 1, 1, '#7ad0ff'); R(2, -2, 1, 1, '#7ad0ff');
      if (Math.floor(time * 3) % 4 === 0) { R(4, -6, 1, 1, '#ffffff'); }
    } else if (rfx === 2) {
      R(-3, -3, 7, 4, '#0f0c18'); R(-2, -2, 5, 2, '#dfe8ff'); R(-2, -4, 1, 2, '#0f0c18'); R(0, -4, 1, 2, '#0f0c18'); R(2, -4, 1, 2, '#0f0c18'); R(-2, -3, 1, 1, '#dfe8ff'); R(0, -3, 1, 1, '#dfe8ff'); R(2, -3, 1, 1, '#dfe8ff'); R(0, -1, 1, 1, '#7a9aff');
    } else {
      R(-1, -3, 3, 3, '#0f0c18'); R(0, -4, 1, 5, '#0f0c18'); R(-2, -2, 5, 1, '#0f0c18'); R(0, -3, 1, 3, '#ffb070'); R(-1, -2, 3, 1, '#ffb070');
    }
    return true;
  }
  // 낚싯대 · 줄 · 찌 (낚시꾼 노인과 같은 모양 · 상태에 따라 휘고 찌가 잠김)
  function fishBob() { const f = fishing, d = f.face, by = f.y + f.dy; let x = f.x + d * 18, y = by;
    if (f.st === 'nib') y += Math.sin(f.t * 30) > 0 ? 1 : 0; else if (f.st === 'bite') y += 2 + Math.round(Math.sin(f.t * 22)); else if (f.st === 'reel') { x += Math.round(Math.sin(f.t * 9) * 3); y += 1; } else y += Math.round(Math.sin(f.t * 2.4)); return { x, y }; }
  function fishRod() { const f = fishing, d = f.face, hx = Math.round(f.x - camX) + d * 4, hy = Math.round(f.y - camY) - 9, bend = f.st === 'reel' || f.st === 'bite' ? 5 : 0, b = fishBob(), bx = Math.round(b.x - camX), by = Math.round(b.y - camY);
    let tx = hx, ty = hy; g.fillStyle = '#6a4a2a'; for (let k = 0; k <= 13; k++) { const q = k / 13; tx = hx + d * Math.round(k * (13 - bend * 0.4) / 13); ty = hy - Math.round(k * 10 / 13) + Math.round(bend * q * q * 2); g.fillRect(tx, ty, 1, 1); }
    g.fillStyle = 'rgba(230,230,240,0.7)'; const taut = f.st === 'reel' || f.st === 'bite'; for (let k = 0; k <= 16; k++) { const q = k / 16, sag = taut ? 0 : Math.sin(q * Math.PI) * 3; g.fillRect(Math.round(tx + (bx - tx) * q), Math.round(ty + (by - ty) * q + sag), 1, 1); }
    if (f.st === 'bite' || f.st === 'reel') { const rr = 3 + (f.t * 8) % 5; g.fillStyle = 'rgba(201,242,255,0.6)'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillRect(Math.round(bx + Math.cos(a) * rr), Math.round(by + 1 + Math.sin(a) * rr * 0.4), 1, 1); } }
    else { g.fillStyle = '#ff4a4a'; g.fillRect(bx - 1, by, 3, 2); g.fillStyle = '#ffffff'; g.fillRect(bx - 1, by - 1, 3, 1); }
    if (f.st === 'reel') { g.fillStyle = 'rgba(10,10,30,0.45)'; g.fillRect(bx - 4, by + 1, 8, 2); } }
  function fishStart() { const n = NPCS.find(q => q.id === 'fisher'); if (!n) return; const rv = !!R().river, F = lay && lay.pos.fish, x = F ? F[0] * T : rv ? n.x + 20 : n.x, y = F ? F[1] * T : rv ? n.y : n.y + 22, face = F ? F[2] : rv ? 1 : -1;
    if (!fishing || fishing.x !== x) { for (let k = 0; k < 14; k++) { parts.push({ x: reaper.x + rnd(-6, 6), y: reaper.y - rnd(0, 18), vx: rnd(-20, 20), vy: -rnd(10, 30), life: 0.5, max: 0.5, col: '#b9a8ff', g: 0 }); parts.push({ x: x + rnd(-6, 6), y: y - rnd(0, 18), vx: rnd(-20, 20), vy: -rnd(10, 30), life: 0.6, max: 0.6, col: '#c9f2ff', g: 0 }); } }
    fishing = { x, y, face, dy: F ? F[3] : rv ? 10 : 4, st: 'wait', t: 0 }; reaper.x = x; reaper.y = y; reaper.manual = null; reaper.target = null; follow = true; }
  function unitImg(u) {
    const moving = u.st === 'walk' || u.st === 'wander' || u.st === 'move', pose = moving ? 'walk' : u.st === 'reap' ? 'reap' : 'idle';
    const fi = Math.floor(u.ft * (moving ? 8 : 2.5));
    return u.mini ? SP.minit(u.dir === 'up' ? 'up' : 'down', pose, fi) : SP.tinyReaper(kind, rank, u.dir, pose, fi, myDeco());
  }
  // 이야기 단서 위치: 장마다 지도 위 걸을 수 있는 빈자리 하나 (지역·장 번호로 고정)
  const clueCache = {};
  function clueSpot(ch) {
    const key = region + '_' + ch + (lay ? lay.key : ''); if (clueCache[key]) return clueCache[key];
    const r = seeded(ch * 97 + region * 13 + 7);
    for (let k = 0; k < 200; k++) { const x = (3 + r() * (TW - 6)) * T, y = (5 + r() * (TH - 9)) * T; if (!walkable(x, y)) continue; if (objs.some(o => x > o.x - 6 && x < o.x + o.img.width + 6 && y > o.y - 4 && y < o.base + 8)) continue; if (NPCS.some(n => Math.hypot(n.x - x, n.y - y) < 20)) continue; return (clueCache[key] = { x, y }); }
    return (clueCache[key] = { x: 13 * T, y: 16 * T });
  }
  // ===== 다른 장소(방): 저승 뒷산 · 팔열지옥 골짜기 — 마을 맵과 따로 그리는 세로로 긴 장면 =====
  // 마을 길 끝 입구(mtgate · hellgate)를 누르면 들어옴 · 세로로 끌어 둘러보기 · 바닥을 누르면 그쪽으로 걸어감 · 안 열린 구역은 안개
  let room = null, roomD = null, rme = null, roomDrag = null, roomCamY = 0, roomFollow = true, roomWalk = [], roomThings = [];   // roomFollow: 끌어서 둘러보는 동안은 카메라가 차사를 따라가지 않음 (걸어가면 다시 따라감)
  const ROOM_NEED = { mountain: 4, hell: 4 };   // 차사장부터 뒷산 · 지옥 (정자 신선만 시왕부터)
  const dith = (x2, x, y, w, h, c1, c2, k) => { const r = rectOn(x2); for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) r(x + xx, y + yy, 1, 1, BAYER[(y + yy) & 3][(x + xx) & 3] < k ? c2 : c1); };
  function ridge(x2, w, yBase, amp, col, seed) { const r = rectOn(x2), rr = seeded(seed); let y = yBase; for (let x = 0; x < w; x++) { y += (rr() - 0.5) * amp; y = Math.max(yBase - amp * 6, Math.min(yBase + amp * 2, y)); r(x, Math.round(y), 1, 400, col); } }
  function pine(x2, x, y, s) { const r = rectOn(x2); r(x - 1, y - 4, 2, 4, '#3a2618'); for (let i = 0; i < 4; i++) { const ww = (4 - i) * s + 1; r(x - ww, y - 6 - i * 4 * s / 1.5, ww * 2, 4, i % 2 ? '#1f4a34' : '#2a5e40'); } r(x - 1, y - 6 - 16 * s / 1.5, 2, 3, '#2a5e40'); }
  function bakeMountain(w) {
    const h = 760, c = document.createElement('canvas'); c.width = w; c.height = h; const x2 = c.getContext('2d'), r = rectOn(x2), rr = seeded(907), lamps = [];
    const px = (x, y, c) => r(x, y, 1, 1, c), dith = (x, y, t) => BAYER[((y % 4) + 4) % 4][((x % 4) + 4) % 4] < t;
    // 밤하늘: 6단 색을 도트 무늬로 부드럽게 이음
    const SK = ['#0b0a1e', '#121030', '#1a1840', '#24224f', '#30305e', '#3e3e6c'];
    for (let y = 0; y < 300; y++) { const t = Math.min(y / 260, 1) * (SK.length - 1), i = Math.min(Math.floor(t), SK.length - 2), f = t - i; for (let x = 0; x < w; x++) px(x, y, dith(x, y, f) ? SK[i + 1] : SK[i]); }
    for (let k = 0; k < 80; k++) { const x = Math.floor(rr() * w), y = Math.floor(rr() * 190), b = rr();
      if (b < 0.08) { px(x, y, '#fffbe0'); px(x - 1, y, '#7a78b0'); px(x + 1, y, '#7a78b0'); px(x, y - 1, '#7a78b0'); px(x, y + 1, '#7a78b0'); } else px(x, y, b < 0.4 ? '#fff6c8' : b < 0.7 ? '#c8d0ff' : '#6a6aa0'); }
    { const mx = w - 40, my = 40; for (let yy = -24; yy <= 24; yy++) for (let xx = -24; xx <= 24; xx++) { const d = Math.hypot(xx, yy); if (d > 10 && d < 24 && dith(mx + xx, my + yy, (1 - (d - 10) / 14) * 0.5)) px(mx + xx, my + yy, '#34346a'); }   // 달무리
      for (let yy = -9; yy <= 9; yy++) for (let xx = -9; xx <= 9; xx++) { const d = Math.hypot(xx, yy); if (d <= 9.2) px(mx + xx, my + yy, d > 8.2 ? '#fff8dc' : xx + yy > 7 ? '#d8cfa0' : '#f4ecc8'); }
      [[-3, -2, 2], [3, 2, 3], [-2, 4, 1], [4, -4, 1]].forEach(([a, b2, s]) => r(mx + a, my + b2, s, s, '#dcd2a8')); }
    [[w * 0.18, 70, 46], [w * 0.62, 96, 60], [w * 0.3, 128, 38], [w - 60, 58, 34]].forEach(([cx, cy, L]) => { cx = Math.round(cx);   // 가는 구름
      r(cx, cy, L, 1, '#2c2a58'); r(cx + 6, cy - 1, L - 14, 1, '#3a3870'); r(cx + 10, cy + 1, L - 6, 1, '#221f48'); r(cx + 14, cy - 2, L - 26, 1, '#46448a'); });
    // 산줄기 3겹 (먼 산일수록 푸르고 흐리게 · 꼭대기는 달빛 테두리) + 사이사이 안개
    const ridge2 = (base, amp, col, rim, s, f, snow) => { for (let x = 0; x < w; x++) { const n = Math.sin(x * f + s) * 0.5 + Math.sin(x * f * 2.3 + s * 1.7) * 0.3 + Math.sin(x * f * 5.1 + s * 0.3) * 0.15 + (rr() - 0.5) * 0.06, y = Math.round(base - amp * (n + 1) / 2);
      r(x, y, 1, 300 - y, col); px(x, y, rim); if (snow && y < base - amp * 0.72) { px(x, y + 1, snow); if (rr() < 0.6) px(x, y + 2, snow); } } };
    const mist = (y0, y1, col, m) => { for (let y = y0; y < y1; y++) { const t = (1 - Math.abs((y - (y0 + y1) / 2) / ((y1 - y0) / 2))) * m; for (let x = 0; x < w; x++) if (dith(x, y, t)) px(x, y, col); } };
    ridge2(176, 80, '#1c1a3c', '#3e3c70', 1.3, 0.035, '#5a5a8e'); mist(150, 190, '#2c2a56', 0.55);
    ridge2(214, 50, '#202848', '#3a4670', 4.1, 0.05); mist(196, 226, '#2a3456', 0.5);
    ridge2(246, 26, '#1c3038', '#2e4a52', 2.2, 0.08); mist(232, 252, '#2a4048', 0.45);
    // 땅: 위(산꼭대기)는 서늘한 초록 → 아래(입구)는 밝은 초록 · 3가지 풀색 무늬
    for (let y = 250; y < h; y++) { const t = (y - 250) / (h - 250), c0 = mix('#24403a', '#33603f', t), c1 = mix('#2c4a3e', '#3c6a46', t), c2 = mix('#365a46', '#4a7a50', t);
      for (let x = 0; x < w; x++) { const n = Math.sin(x * 0.13 + y * 0.07) + Math.sin(x * 0.05 - y * 0.03) + Math.sin(x * 0.31 + y * 0.23) * 0.4; px(x, y, n + BAYER[y & 3][x & 3] * 1.2 > 1.1 ? c2 : n < -1.1 ? c0 : c1); } }
    // 산 능선 위 나무 그림자 (하늘과 땅 경계를 자연스럽게)
    for (let x = 0; x < w; x++) { const hh = 3 + Math.round(Math.abs(Math.sin(x * 0.45) * 4 + Math.sin(x * 1.3) * 2)); r(x, 256 - hh, 1, hh + 6, '#1a3430'); if (hh > 6) px(x, 256 - hh, '#2a4a40'); }
    for (let y = 262; y < 272; y++) for (let x = 0; x < w; x++) if (dith(x, y, (272 - y) / 10)) px(x, y, '#1a3430');
    // 정자가 앉은 봉우리
    { const cx = w / 2; for (let y = 194; y < 268; y++) { const hw = Math.round(18 + Math.pow((y - 194) / 74, 0.7) * 46 + Math.sin(y * 0.4) * 1.5); for (let x = cx - hw; x <= cx + hw; x++) px(x, y, (x === Math.round(cx - hw) || x === Math.round(cx + hw)) ? '#3e6650' : dith(x, y, 0.3 + Math.sin(x * 0.2 + y * 0.1) * 0.2) ? '#2e4e40' : '#284438'); } }
    // 풀 · 그늘 · 작은 돌
    for (let k = 0; k < 34; k++) { const cx = rr() * w, cy = 280 + rr() * (h - 290), rw = 6 + rr() * 10; for (let yy = -4; yy <= 4; yy++) for (let xx = -rw; xx <= rw; xx++) if (xx * xx / (rw * rw) + yy * yy / 16 <= 1 && dith(Math.round(cx + xx), Math.round(cy + yy), 0.5)) px(Math.round(cx + xx), Math.round(cy + yy), mix('#20382e', '#2c5038', (cy - 280) / (h - 280))); }
    for (let k = 0; k < 280; k++) { const x = Math.round(rr() * w), y = Math.round(272 + rr() * (h - 276)), c = mix('#3e6a50', '#62965a', (y - 272) / (h - 272)); px(x, y - 1, c); px(x - 1, y, c); px(x + 1, y, c); if (rr() < 0.4) px(x + 2, y - 1, c); }
    for (let k = 0; k < 26; k++) { const x = Math.round(rr() * w), y = Math.round(280 + rr() * (h - 290)); r(x, y, 4, 2, '#5a5a62'); r(x, y, 3, 1, '#8a8a94'); px(x + 3, y + 1, '#3a3a42'); }
    // 돌계단 길: 아래 가운데에서 지그재그로 산꼭대기 정자까지 (가장자리 돌 · 이끼 · 그늘)
    const pts = [[w / 2, h + 4], [w / 2, 690], [w * 0.38, 600], [w * 0.5, 520], [w * 0.62, 430], [w * 0.46, 340], [w / 2, 250], [w / 2, 205]];
    const steps = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.ceil(Math.abs(ay - by) / 5); for (let k = 0; k <= n; k++) { const t = k / n; steps.push([ax + (bx - ax) * t, ay + (by - ay) * t]); } }
    steps.forEach(([x, y]) => r(x - 12, y - 1, 24, 5, '#1e362a'));
    steps.forEach(([x, y]) => { const v = rr(), top = v < 0.3 ? '#8a8476' : v < 0.7 ? '#7e786c' : '#746e62';
      r(x - 10, y - 2, 20, 4, top); r(x - 10, y - 2, 20, 1, v < 0.5 ? '#b0aa9a' : '#a09a8a'); r(x - 10, y + 1, 20, 1, '#545048');
      r(x - 11, y - 2, 2, 4, '#5a564c'); r(x + 9, y - 2, 2, 4, '#4a463e');
      if (v < 0.18) { px(x - 10 + Math.round(rr() * 4), y - 1, '#4e7a44'); px(x - 11, y, '#4e7a44'); } else if (v > 0.86) { px(x + 8 - Math.round(rr() * 4), y - 1, '#4e7a44'); px(x + 10, y, '#4e7a44'); }
      if (rr() < 0.12) r(x - 4 + Math.round(rr() * 8), y - 1, 1, 2, '#5a564c'); });
    // ① 산길 입구 · 약수터 (아래)
    x2.drawImage(SP.jangseung(), Math.round(w / 2 - 24), h - 48); x2.drawImage(SP.jangseung(), Math.round(w / 2 + 14), h - 48);
    const pool = (cx, cy, a, b) => { for (let yy = -b - 2; yy <= b + 2; yy++) for (let xx = -a - 3; xx <= a + 3; xx++) { const d = (xx * xx) / (a * a) + (yy * yy) / (b * b), X = cx + xx, Y = cy + yy;
        if (d <= 0.62) px(X, Y, d < 0.25 ? '#244e8a' : dith(X, Y, (d - 0.25) * 2.5) ? '#3a6ab0' : '#2c5c9c');
        else if (d <= 1.25) { const s = Math.sin(xx * 0.9 + yy * 1.3) > 0; px(X, Y, yy < 0 ? (s ? '#9a9aa4' : '#7a7a84') : (s ? '#6a6a74' : '#4e4e58')); } }
      r(cx - a * 0.4, cy - 2, a * 0.35, 1, '#a8d8ff'); r(cx + a * 0.05, cy + 1, a * 0.3, 1, '#7ab8e8'); };
    { const sx = 34, sy = 640; pool(sx, sy, 14, 7);
      r(sx - 22, sy - 26, 10, 18, '#5a5a62'); r(sx - 21, sy - 25, 8, 2, '#8a8a94'); r(sx - 19, sy - 22, 4, 10, '#3a3a42'); r(sx - 22, sy - 26, 1, 18, '#7a7a84'); r(sx - 17, sy - 18, 6, 1, '#7ab8e8'); r(sx - 12, sy - 17, 1, 9, '#a8d8ff');   // 바위에서 물이 졸졸
      r(sx + 14, sy - 14, 2, 10, '#6a4a2a'); r(sx + 11, sy - 15, 6, 3, '#8a6a3a'); px(sx + 11, sy - 15, '#b08a50');                                          // 표주박
      lamps.push({ x: sx, y: sy, col: '#7fc8ff', r: 10, a: 0.18 }); }
    const pine2 = (x, y, s) => { r(x - 4, y, 9, 1, '#1e362a'); r(x - 1, y - 5, 3, 6, '#4a3020'); px(x + 1, y - 4, '#2a1a10'); px(x + 1, y - 2, '#2a1a10'); let top = y - 4; const th = Math.round(5 * s);
      for (let i = 0; i < 4; i++) { const ww = Math.max(2, Math.round((7 - i * 1.5) * s)); for (let j = 0; j < th; j++) { const hw = Math.max(1, Math.round(ww * (j + 1) / th)), yy = top - th + j;
          if (j === th - 1) r(x - hw, yy, hw * 2 + 1, 1, '#173a2a'); else { r(x - hw, yy, hw, 1, '#2f6a48'); r(x, yy, hw + 1, 1, '#1f4a36'); if (j === 0 || hw > 2 && (j + i) % 3 === 0) px(x - hw, yy, '#4a8a5a'); } }
        top -= Math.round(th * 0.62); } px(x, top - th + 2, '#4a8a5a'); };
    for (let k = 0; k < 12; k++) { const x = rr() < 0.5 ? 6 + rr() * 30 : w - 8 - rr() * 30, y = 590 + rr() * 150; if (Math.abs(x - 34) < 26 && Math.abs(y - 640) < 24) continue; pine2(Math.round(x), Math.round(y), 0.9 + rr() * 0.4); }
    // ② 대나무 숲 · 폭포 (가운데)
    const bamboo2 = (x, y, hh, front) => { const c = front ? '#4a9a50' : '#2a5a34', hi = front ? '#7aca70' : '#3a7a44', j = front ? '#2a6a30' : '#1a3a22', lf = front ? '#5aaa58' : '#2e6438';
      r(x - 1, y, 5, 1, '#1e362a'); r(x, y - hh, 2, hh, c); r(x, y - hh, 1, hh, hi); for (let k = 6; k < hh; k += 8) r(x - 1, y - k, 4, 1, j);
      for (let k = 0; k < 4; k++) { const ly = y - hh + 2 + k * 5, d = k % 2 ? 1 : -1, lx = d > 0 ? x + 2 : x - 1; r(d > 0 ? lx : lx - 3, ly, 3, 1, lf); px(d > 0 ? lx + 3 : lx - 4, ly + 1, lf); px(d > 0 ? lx + 4 : lx - 5, ly + 1, j); } };
    for (let k = 0; k < 18; k++) { const x = rr() < 0.5 ? 2 + rr() * 34 : w - 70 - rr() * 20, y = 330 + rr() * 200; bamboo2(Math.round(x), Math.round(y), 40 + Math.round(rr() * 20), rr() < 0.5); }
    { const fx = w - 34;   // 절벽: 층층이 갈라진 바위 · 이끼
      for (let y = 296; y < 474; y++) { const xl = Math.round(fx - 26 + Math.sin(y * 0.13) * 2 + Math.sin(y * 0.37)), xr = Math.round(fx + 26 + Math.sin(y * 0.11 + 1) * 2);
        for (let x = xl; x <= xr; x++) { const st = (y + Math.round(Math.sin(x * 0.25) * 2)) % 12, ck = (x + Math.round(Math.sin(y * 0.3) * 2) + Math.floor(y / 12) * 7) % 13;
          px(x, y, x - xl < 2 ? '#6a6a76' : xr - x < 2 ? '#34343e' : st === 0 ? '#34343e' : st === 1 ? '#5e5e6a' : ck === 0 ? '#3a3a46' : '#4a4a56'); }
        if (y < 304 || (Math.sin(y * 0.21) > 0.75 && dith(xl, y, 0.6))) { r(xl, y, y < 304 ? xr - xl : 3, 1, y < 300 ? '#4a7a50' : '#3a6a44'); } }
      for (let x = fx - 8; x < fx + 8; x++) { const c = ['#5a98d8', '#7ab8e8', '#6aa8e0', '#8ac8f0'][(x + 2) & 3]; r(x, 302, 1, 168, c); }   // 폭포
      r(fx - 8, 302, 1, 168, '#cfeaff'); r(fx + 7, 302, 1, 168, '#a8d8ff'); for (let y = 300; y < 308; y++) for (let x = fx - 9; x < fx + 9; x++) if (dith(x, y, 0.6)) px(x, y, '#e8f6ff');
      pool(fx, 480, 28, 9);
      for (let yy = -16; yy <= 6; yy++) for (let xx = -24; xx <= 24; xx++) { const d = Math.hypot(xx / 24, yy / 16); if (d < 1 && dith(fx + xx, 472 + yy, (1 - d) * 0.55)) px(fx + xx, 472 + yy, '#d8f0ff'); }   // 물보라
      lamps.push({ x: fx, y: 470, col: '#a8e0ff', r: 14, a: 0.16 }); }
    // ③ 산꼭대기 정자 (위): 돌 기단 · 붉은 기둥 · 단청 · 끝이 들린 기와지붕 · 청사초롱
    { const px0 = w / 2, py = 205; r(px0 - 32, py, 64, 7, '#6a6458'); r(px0 - 32, py, 64, 1, '#a09a8a'); r(px0 - 32, py + 6, 64, 1, '#3e3a34'); for (let i = -28; i < 32; i += 9) r(px0 + i, py + 2, 1, 4, '#4e4a42');
      [-24, -8, 8, 24].forEach(dx => { r(px0 + dx - 1, py - 22, 3, 22, '#8a2424'); px(px0 + dx - 1, py - 22, '#c84040'); r(px0 + dx - 1, py - 21, 1, 21, '#c84040'); r(px0 + dx - 2, py - 2, 5, 2, '#5a5448'); });
      r(px0 - 28, py - 26, 56, 4, '#2a6a5a'); for (let i = 0; i < 56; i += 4) { px(px0 - 28 + i, py - 25, '#e0b040'); px(px0 - 26 + i, py - 24, '#c84040'); } r(px0 - 28, py - 23, 56, 1, '#1a4a3e');
      for (let i = 0; i < 11; i++) { const ww = 76 - i * 6; for (let x = 0; x < ww; x++) px(px0 - ww / 2 + x, py - 27 - i, i === 0 ? '#1a2422' : (x + (i & 1)) % 3 === 0 ? '#24302e' : '#34443f'); }
      r(px0 - 40, py - 29, 4, 2, '#1a2422'); r(px0 + 36, py - 29, 4, 2, '#1a2422'); px(px0 - 41, py - 30, '#34443f'); px(px0 + 40, py - 30, '#34443f');   // 처마 끝 들림
      r(px0 - 10, py - 38, 20, 1, '#1a2422'); r(px0 - 3, py - 41, 6, 3, '#e0b040'); px(px0 - 1, py - 42, '#fff0a0');
      [-20, 20].forEach(dx => { r(px0 + dx - 1, py - 22, 3, 5, '#c83a2a'); px(px0 + dx, py - 21, '#ffcf6a'); px(px0 + dx, py - 17, '#e0b040'); });
      lamps.push({ x: px0 - 20, y: py - 18, col: '#ffcf6a', r: 7, a: 0.25 }, { x: px0 + 20, y: py - 18, col: '#ffcf6a', r: 7, a: 0.25 }); }
    for (let k = 0; k < 10; k++) { const x = rr() < 0.5 ? 8 + rr() * 50 : w - 10 - rr() * 50, y = 236 + rr() * 56; if (Math.abs(x - w / 2) < 44) continue; pine2(Math.round(x), Math.round(y), 1.1 + rr() * 0.4); }
    // 돌 석등: 산길을 따라 은은한 불빛
    [[w / 2 - 18, 712], [w / 2 + 18, 712], [w * 0.5 - 20, 528], [w / 2 - 20, 268], [w / 2 + 20, 268]].forEach(([x, y]) => { x = Math.round(x);
      r(x - 4, y, 9, 1, '#1e362a'); r(x - 3, y - 2, 7, 2, '#6a6a72'); r(x - 1, y - 8, 3, 6, '#7a7a84'); px(x - 1, y - 8, '#9a9aa4'); r(x - 3, y - 13, 7, 5, '#8a8a94'); r(x - 1, y - 12, 3, 3, '#ffd27a'); px(x, y - 11, '#fff6c8');
      r(x - 4, y - 15, 9, 2, '#5a5a64'); r(x - 2, y - 16, 5, 1, '#6a6a74'); px(x, y - 17, '#6a6a74'); lamps.push({ x, y: y - 11, col: '#ffcf6a', r: 8, a: 0.22 }); });
    // 더 구체적으로: 약수터 평상 · 돌탑 · 이정표 · 정자 앞 바위 · 폭포 옆 돌다리
    { const bx = 70, by = 664; r(bx, by, 22, 3, '#7a5a3a'); r(bx, by, 22, 1, '#9a7a50'); r(bx + 1, by + 3, 2, 4, '#5a3a22'); r(bx + 19, by + 3, 2, 4, '#5a3a22'); r(bx + 4, by - 2, 4, 2, '#e8e0d0'); r(bx + 5, by - 3, 2, 1, '#8ac8e8'); }   // 평상 + 사발
    [[w - 30, 700], [w * 0.28, 585]].forEach(([tx, ty]) => { for (let i = 0; i < 5; i++) { const ww = 12 - i * 2; r(Math.round(tx - ww / 2), ty - i * 3, ww, 3, i % 2 ? '#8a8478' : '#a8a294'); } });            // 돌탑
    { const sx = w / 2 + 26, sy = 600; r(sx, sy - 16, 2, 16, '#5a3a22'); r(sx - 8, sy - 16, 16, 5, '#9a7a4a'); r(sx - 7, sy - 15, 14, 1, '#c8a870'); r(sx - 6, sy - 13, 3, 1, '#3a2414'); r(sx + 1, sy - 13, 5, 1, '#3a2414'); }   // 이정표
    for (let k = 0; k < 7; k++) { const x = Math.round(w * 0.1 + rr() * w * 0.8), y = Math.round(270 + rr() * 16); if (Math.abs(x - w / 2) < 40) continue; r(x, y, 6, 3, '#6a6a72'); r(x, y, 6, 1, '#8a8a94'); }   // 산꼭대기 바위
    for (let k = 0; k < 40; k++) { const x = Math.round(rr() * w), y = Math.round(560 + rr() * 190); if (Math.abs(x - w / 2) < 14) continue; r(x, y, 1, 1, ['#ffd8f0', '#fff6a0', '#c8e8ff'][k % 3]); }   // 들꽃
    [[w * 0.44, 652, 52, 652], [w / 2, h - 16, w / 2 + 30, h - 16], [w * 0.5, 520, w - 36, 512], [w * 0.38, 600, w * 0.28 + 10, 594]].forEach(([ax, ay, bx, by]) => { const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 9)); for (let k = 1; k <= n; k++) { const t = k / n, x = Math.round(ax + (bx - ax) * t), y = Math.round(ay + (by - ay) * t); r(x - 3, y - 1, 6, 3, '#6a645a'); r(x - 3, y - 1, 6, 1, '#9a9488'); } });   // 갈림길 디딤돌
    const hideSpots = []; for (let k = 0; k < 10; k++) hideSpots.push([k % 2 ? Math.round(10 + (k * 7) % 24) : Math.round(w - 88 + (k * 5) % 16), Math.round(345 + k * 18)]);
    return { c, h, lamps, kind: 'mountain', start: { x: w / 2, y: h - 22 }, fall: { x: w - 34, y0: 304, y1: 470 }, spring: { x: 34, y: 640 },
      npcs: [{ id: 'sanjigi', name: '산지기', x: w / 2 + 40, y: h - 24 }, { id: 'halmeom', name: '약수터 할멈', x: 62, y: 650 }, { id: 'monk', name: '폭포 수행승', x: w - 58, y: 508 }, { id: 'sinseon', name: '정자 신선', x: w / 2 + 12, y: 203 }],
      walkers: [{ id: 'woodgob', name: '나무꾼 도깨비', x: w * 0.7, y: 690, x0: w * 0.55, x1: w - 20 }, { id: 'squirrel', name: '다람쥐', x: w * 0.3, y: 420, x0: 40, x1: w * 0.45 }, { id: 'magpie', name: '까치', x: w * 0.25, y: 262, x0: 20, x1: w * 0.4 }],
      spots: { cairn: [[Math.round(w * 0.28), 585]], herb: [[w * 0.2, 600], [w * 0.78, 612], [w * 0.3, 700], [w * 0.72, 690], [w * 0.14, 738], [w * 0.86, 735], [w * 0.64, 578], [w * 0.4, 645]], hide: hideSpots },
      walk: { caps: pts.slice(0, -1).map((a, i) => [a[0], Math.min(a[1], h - 4), pts[i + 1][0], pts[i + 1][1], 9]).concat([
          [w * 0.44, 652, 52, 652, 7], [w / 2, h - 16, w / 2 + 30, h - 16, 7], [w * 0.5, 520, w - 36, 512, 7], [w * 0.38, 600, w * 0.28 + 10, 594, 7], [w / 2 - 24, 210, w / 2 + 24, 210, 5]]),
        nodes: pts.slice(1).concat([[w * 0.44, 652], [52, 652], [w / 2, h - 16], [w / 2 + 30, h - 16], [w - 36, 512], [w * 0.28 + 10, 594], [w / 2 - 24, 210], [w / 2 + 24, 210]]) },   // 걸을 수 있는 곳: 돌계단 + 약수터·산지기·폭포·돌탑·정자 갈림길
      zones: [{ y0: 560, y1: h, need: 4, key: 'spring' }, { y0: 290, y1: 560, need: 4, key: 'falls' }, { y0: 0, y1: 290, need: 7, key: 'peak' }] };
  }
  function bakeHell(w) {
    const h = 620, c = document.createElement('canvas'); c.width = w; c.height = h; const x2 = c.getContext('2d'), r = rectOn(x2), rr = seeded(666), lamps = [];
    for (let y = 0; y < 230; y++) r(0, y, w, 1, mix('#1a0606', '#a8240c', Math.pow(y / 230, 1.6)));                // 붉게 타는 하늘
    for (let k = 0; k < 40; k++) r(Math.floor(rr() * w), Math.floor(rr() * 160), 1, 1, '#ff7a3a');
    ridge(x2, w, 150, 5, '#2a0a08', 31); ridge(x2, w, 200, 6, '#160606', 47);                                     // 검은 바위산
    for (let y = 220; y < h; y++) for (let x = 0; x < w; x++) { const n = Math.sin(x * 0.19 + y * 0.11) + Math.sin(x * 0.07 - y * 0.05); r(x, y, 1, 1, n + BAYER[y & 3][x & 3] > 1.2 ? '#3a1410' : n < -1 ? '#1a0a0a' : '#2a0e0c'); }
    for (let k = 0; k < 26; k++) { let x = rr() * w, y = 240 + rr() * (h - 260); for (let s = 0; s < 14; s++) { r(Math.round(x), Math.round(y), 1, 1, s % 3 ? '#ff6a1a' : '#ffc04a'); x += (rr() - 0.5) * 4; y += rr() * 2; } }   // 땅 틈 용암
    // 용암 강 + 사슬 다리
    const ly = 380; for (let y = ly - 16; y < ly + 16; y++) for (let x = 0; x < w; x++) { const n = Math.sin(x * 0.2 + y * 0.6); r(x, y, 1, 1, Math.abs(y - ly) > 13 ? '#7a1a08' : n > 0.6 ? '#ffd04a' : n > -0.2 ? '#ff7a1a' : '#d83a10'); }
    { const bx = w / 2; r(bx - 10, ly - 18, 20, 36, '#3a2418'); for (let y = ly - 18; y < ly + 18; y += 4) r(bx - 10, y, 20, 1, '#1a0e08'); for (let y = ly - 20; y < ly + 20; y += 3) { r(bx - 12, y, 2, 2, '#8a8a92'); r(bx + 10, y, 2, 2, '#8a8a92'); } }
    // 매달린 사슬 (위쪽 바위에서)
    const chains = []; for (let k = 0; k < 6; k++) { const x = 14 + k * (w - 28) / 5 + (rr() - 0.5) * 10, len = 40 + rr() * 60; chains.push([Math.round(x) + 1, Math.round(150 + len + 4)]); for (let y = 150; y < 150 + len; y += 4) { r(Math.round(x), y, 2, 3, '#6a6a72'); r(Math.round(x), y, 1, 1, '#a8a8b0'); } r(Math.round(x) - 2, 150 + len, 6, 4, '#4a4a52'); }
    // 가마솥 · 해골 더미 · 불기둥 자리
    const pots = [[30, 300], [w - 34, 300], [40, 500], [w - 40, 520], [w / 2 - 50, 560], [w / 2 + 50, 470]];
    pots.forEach(([x, y]) => { cauldron(x2, x - 7, y); lamps.push({ x, y: y - 3, col: '#ff7a20', r: 8, a: 0.2 }); });
    const skull = (x, y) => { r(x, y, 5, 4, '#e8dcc8'); r(x + 1, y + 1, 1, 1, '#1a0a0a'); r(x + 3, y + 1, 1, 1, '#1a0a0a'); r(x + 1, y + 4, 3, 1, '#c8bca8'); };
    for (let k = 0; k < 14; k++) skull(Math.round(rr() * (w - 8)), Math.round(240 + rr() * (h - 270)));
    // 입구 해골 문 (아래)
    { const gx = w / 2; r(gx - 26, h - 40, 6, 40, '#2a1210'); r(gx + 20, h - 40, 6, 40, '#2a1210'); r(gx - 30, h - 44, 60, 6, '#3a1410'); for (let i = 0; i < 5; i++) skull(gx - 22 + i * 10, h - 50); lamps.push({ x: gx - 23, y: h - 46, col: '#ff4a20', r: 8, a: 0.35 }, { x: gx + 23, y: h - 46, col: '#ff4a20', r: 8, a: 0.35 }); }
    // 지옥 상인 노점 (검은 천막 · 붉은 등)
    { const mx = Math.round(w * 0.3), my = 452; r(mx - 16, my - 22, 32, 3, '#3a0e0e'); for (let i = 0; i < 32; i += 4) r(mx - 16 + i, my - 19, 2, 3, '#5a1414'); r(mx - 15, my - 19, 2, 19, '#2a0a0a'); r(mx + 13, my - 19, 2, 19, '#2a0a0a'); r(mx - 14, my - 6, 28, 6, '#4a2418'); r(mx - 14, my - 6, 28, 1, '#6a3420');
      r(mx - 10, my - 9, 4, 3, '#ff7a2a'); r(mx - 3, my - 9, 3, 3, '#e8dcc8'); r(mx + 4, my - 10, 5, 4, '#8a2ad0'); lamps.push({ x: mx - 12, y: my - 16, col: '#ff4a20', r: 7, a: 0.3 }); }
    return { c, h, lamps, kind: 'hell', start: { x: w / 2, y: h - 20 }, lava: ly, pillars: [[22, 440], [w - 22, 430], [w / 2, 250]],
      npcs: [{ id: 'okjol', name: '옥졸', x: w / 2 + 38, y: h - 22 }, { id: 'hmerch', name: '지옥 상인', x: Math.round(w * 0.3), y: 446 }],
      walkers: [], spots: { pot: pots.map(([x, y]) => [x, y]), chain: chains, karma: [[w * 0.36, 270], [w * 0.64, 282], [w * 0.5, 330], [w * 0.42, 450], [w * 0.68, 440], [w * 0.5, 530]] },
      walk: { rects: [[6, 236, w - 6, ly - 18], [6, ly + 18, w - 6, h - 6], [w / 2 - 8, ly - 22, w / 2 + 8, ly + 22]], nodes: [[w / 2, ly - 22], [w / 2, ly + 22]] },   // 걸을 수 있는 곳: 용암 위·아래 바닥 + 사슬 다리
      zones: [{ y0: 0, y1: h, need: 4, key: 'hell' }] };
  }
  let roomRk = 0; const roomOpen = z => roomRk >= z.need;
  function roomTopOpen() { let top = roomD.h; for (const z of roomD.zones.slice().sort((a, b) => b.y1 - a.y1)) { if (!roomOpen(z)) break; top = z.y0; } return top; }
  // 걸을 수 있는 곳만 이동: 가장 가까운 걸을 수 있는 점으로 맞추고, 막히면 갈림길(노드)을 거쳐 돌아간다
  function walkNear(x, y) { const W2 = roomD.walk; if (!W2) return [x, y]; let best = null, bd = 1e9;
    (W2.caps || []).forEach(([ax, ay, bx, by, r]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)) : 0, px = ax + dx * t, py = ay + dy * t, d = Math.hypot(x - px, y - py), k = d > r - 1 ? (r - 1) / d : 1, q = [px + (x - px) * k, py + (y - py) * k], e = Math.max(0, d - (r - 1)); if (e < bd) { bd = e; best = q; } });
    (W2.rects || []).forEach(([x0, y0, x1, y1]) => { const q = [Math.max(x0, Math.min(x1, x)), Math.max(y0, Math.min(y1, y))], e = Math.hypot(x - q[0], y - q[1]); if (e < bd) { bd = e; best = q; } });
    return best || [x, y]; }
  function walkOk(x, y) { const W2 = roomD.walk; if (!W2) return true;
    return (W2.caps || []).some(([ax, ay, bx, by, r]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)) : 0; return Math.hypot(x - ax - dx * t, y - ay - dy * t) <= r + 0.5; }) || (W2.rects || []).some(([x0, y0, x1, y1]) => x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5); }
  function lineOk(a, b) { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let i = 1; i < n; i++) { const t = i / n; if (!walkOk(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false; } return true; }
  function roomGo(x, y) { if (!rme || !roomD) return; const top = roomTopOpen();
    const g = walkNear(Math.max(8, Math.min(roomD.c.width - 8, x)), Math.max(top + 14, Math.min(roomD.h - 6, y))), s0 = walkOk(rme.x, rme.y) ? [rme.x, rme.y] : walkNear(rme.x, rme.y);
    let path = [g];
    if (roomD.walk && !lineOk(s0, g)) { const N = [s0, g].concat((roomD.walk.nodes || []).filter(p => p[1] >= top + 10)), dist = N.map(() => 1e9), prev = N.map(() => -1), done = N.map(() => false); dist[0] = 0;
      for (;;) { let u = -1; N.forEach((_, i) => { if (!done[i] && dist[i] < 1e9 && (u < 0 || dist[i] < dist[u])) u = i; }); if (u < 0 || u === 1) break; done[u] = true;
        N.forEach((p, v) => { if (done[v] || v === u) return; const d = dist[u] + Math.hypot(p[0] - N[u][0], p[1] - N[u][1]); if (d < dist[v] && lineOk(N[u], p)) { dist[v] = d; prev[v] = u; } }); }
      if (prev[1] >= 0) { path = []; for (let v = 1; v > 0; v = prev[v]) path.unshift(N[v]); } }
    if (s0[0] !== rme.x || s0[1] !== rme.y) path.unshift(s0);
    const f = path.shift(); rme.tx = f[0]; rme.ty = f[1]; rme.path = path; rme.walk = true; roomFollow = true; }
  function updateRoom(dt) {
    time += dt; fade = Math.max(0, fade - dt * 1.5);
    const D = roomD, ox = Math.round((W - D.c.width) / 2);
    if (rme) { rme.ft += dt; if (rme.walk) { const dx = rme.tx - rme.x, dy = rme.ty - rme.y, d = Math.hypot(dx, dy), v = 44 * dt; if (d <= v) { rme.x = rme.tx; rme.y = rme.ty; const nx = rme.path && rme.path.shift(); if (nx) { rme.tx = nx[0]; rme.ty = nx[1]; } else rme.walk = false; } else { rme.x += dx / d * v; rme.y += dy / d * v; rme.dir = Math.abs(dx) > Math.abs(dy) ? 'side' : dy < 0 ? 'up' : 'down'; rme.face = dx < 0 ? -1 : 1; } } }
    roomThings = hooks.roomThings ? hooks.roomThings(room, spotN()) || [] : [];
    roomWalk.forEach(n => { n.ft += dt; n.t -= dt; if (n.st === 'walk') { n.x += n.face * (n.id === 'squirrel' ? 22 : n.id === 'magpie' ? 10 : 7) * dt; if (n.x < n.x0 || n.x > n.x1) { n.x = Math.max(n.x0, Math.min(n.x1, n.x)); n.face *= -1; } if (n.t <= 0) { n.st = 'idle'; n.t = rnd(1, 4); } } else if (n.t <= 0) { n.st = 'walk'; n.t = rnd(1, n.id === 'squirrel' ? 1.6 : 4); if (Math.random() < 0.5) n.face *= -1; } });
    if (!roomDrag && rme && roomFollow) roomCamY += ((rme.y - H * 0.62) - roomCamY) * Math.min(1, dt * 3);
    roomCamY = Math.max(0, Math.min(D.h - H, roomCamY));
    // 장소마다 날리는 것: 지옥 = 불티 · 뒷산 = 폭포 물보라 · 반딧불
    if (D.kind === 'hell') { for (let k = 0; k < 3; k++) parts.push({ x: rnd(0, D.c.width), y: roomCamY + H + 4, vx: rnd(-6, 6), vy: -rnd(14, 34), life: rnd(2, 4), max: 4, col: Math.random() < 0.6 ? '#ff7a2a' : '#ffd04a', g: 0 });
      if (Math.random() < 0.4) D.pillars.forEach(([x, y]) => parts.push({ x: x + rnd(-3, 3), y, vx: rnd(-3, 3), vy: -rnd(30, 60), life: rnd(0.5, 1), max: 1, col: Math.random() < 0.5 ? '#ff9a3a' : '#fff0a0', g: 0 })); }
    else { if (Math.random() < 0.8) parts.push({ x: D.fall.x + rnd(-10, 10), y: D.fall.y1 + rnd(-2, 4), vx: rnd(-14, 14), vy: -rnd(6, 18), life: rnd(0.3, 0.7), max: 0.7, col: '#e0f4ff', g: 40 });
      if (Math.random() < 0.08) parts.push({ x: rnd(0, D.c.width), y: rnd(roomCamY, roomCamY + H), vx: rnd(-4, 4), vy: rnd(-4, 4), life: rnd(2, 4), max: 4, col: '#d8ff7a', g: 0, fly: 1 }); }
    parts.forEach(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; }); parts = parts.filter(p => p.life > 0); if (parts.length > 400) parts.splice(0, parts.length - 400);
    camX = -ox; camY = roomCamY;
  }
  // 방 안의 것들 (약초 · 숨은 혼 · 갇힌 영혼 · 업보 원귀 · 가마솥 · 사람들) — 자리는 roomD.spots, 무엇이 남았는지는 hooks.roomThings
  const spotN = () => { const o = {}; for (const k in (roomD.spots || {})) o[k] = roomD.spots[k].length; return o; };
  function thingPos(t) { const sp = roomD.spots[t.kind === 'prisoner' ? 'chain' : t.kind] || []; const p = sp[t.i % Math.max(1, sp.length)] || [0, 0]; return { x: p[0], y: p[1] }; }
  function roomHitList() {   // 누를 수 있는 것 전부 (월드 좌표 · 반폭 · 위로 높이)
    const out = [], top = roomTopOpen();
    roomThings.forEach(t => { if (t.kind === 'cairn' || t.kind === 'mirror') return; const p = thingPos(t); out.push({ t, x: p.x, y: t.kind === 'prisoner' ? p.y + 18 : p.y, hw: t.kind === 'karma' ? 16 : t.kind === 'herb' || t.kind === 'hide' ? 13 : 9, hh: t.kind === 'karma' ? 34 : t.kind === 'prisoner' ? 24 : t.kind === 'herb' || t.kind === 'hide' ? 22 : 14 }); });   // 갇힌 영혼은 사슬 끝 아래로 매달려 있음
    ['pot', 'cairn', 'mirror'].forEach(k => (roomD.spots[k] || []).forEach(([x, y], i) => out.push({ t: { kind: k, i }, x, y, hw: 10, hh: k === 'pot' ? 16 : 22 })));   // 가마솥 · 소원 돌탑 · 업경대
    (roomD.npcs || []).forEach(n => out.push({ t: { kind: 'npc', id: n.id }, x: n.x, y: n.y, hw: 8, hh: 22 }));
    roomWalk.forEach(n => out.push({ t: { kind: 'walker', id: n.id }, x: n.x, y: n.y, hw: 9, hh: 16 }));
    return out.filter(o => o.y >= top);
  }
  const herbImg = (() => { let c = null; return () => c || (c = (() => { const k = document.createElement('canvas'); k.width = 9; k.height = 9; const r = rectOn(k.getContext('2d'));
    r(4, 3, 1, 6, '#2e7a3e'); r(1, 5, 3, 1, '#3a9a4a'); r(5, 4, 3, 1, '#3a9a4a'); r(2, 4, 1, 1, '#4aba5a'); r(6, 3, 1, 1, '#4aba5a'); r(3, 0, 3, 3, '#ffffff'); r(4, 1, 1, 1, '#ffd34a'); r(2, 8, 5, 1, '#4a3424'); return k; })()); })();
  function squirrelImg(f) { const k = document.createElement('canvas'); k.width = 8; k.height = 6; const r = rectOn(k.getContext('2d')); r(0, f ? 0 : 1, 2, 4, '#c8783a'); r(1, f ? 0 : 1, 1, 1, '#e8a060'); r(2, 2, 4, 3, '#a85a2a'); r(5, 1, 3, 3, '#a85a2a'); r(6, 2, 1, 1, '#1a0a0a'); r(6, 0, 1, 1, '#a85a2a'); r(3, 5, 1, 1, '#5a3018'); r(5, 5, 1, 1, '#5a3018'); return k; }
  const sqC = [squirrelImg(0), squirrelImg(1)];
  const karmaC = []; function karmaImg(f) { if (karmaC[f]) return karmaC[f]; const c = twScale(SP.wraitht(f), 2), x2 = c.getContext('2d'); x2.globalCompositeOperation = 'source-atop'; x2.fillStyle = 'rgba(255,50,20,0.42)'; x2.fillRect(0, 0, c.width, c.height); return (karmaC[f] = c); }   // 붉게 물든 업보 원귀 (2배 크기)
  // 할 수 있는 것 머리 위에 통통 튀는 화살표 (색 = 종류)
  function thingMark(x, y, col, ph) {
    const b = Math.round(Math.abs(Math.sin(time * 4 + ph)) * -2), X = Math.round(x), Y = Math.round(y) + b;   // 작은 ▼ (5칸)
    g.fillStyle = '#140a18'; g.fillRect(X - 3, Y - 1, 7, 3); g.fillRect(X - 2, Y + 2, 5, 1); g.fillRect(X - 1, Y + 3, 3, 1);
    g.fillStyle = col; g.fillRect(X - 2, Y, 5, 1); g.fillRect(X - 1, Y + 1, 3, 1); g.fillRect(X, Y + 2, 1, 1);
  }
  function drawRoomThings(ox, oy, list) {
    roomThings.forEach(t => { const p = thingPos(t), x = ox + p.x, y = oy + p.y;
      if (t.kind === 'herb') list.push({ y: p.y, f: () => { const fl = FLOWERS.find(f => f.id === t.f) || FLOWERS[0], im = SP.plant(3, fl.pal, fl.id); glow(x, y - 6, 9, fl.pal.P, 0.2 + Math.sin(time * 3 + p.x) * 0.06); g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 3)); if (Math.sin(time * 3 + p.x) > 0.6) { g.fillStyle = '#fff6c8'; g.fillRect(Math.round(x + 5), Math.round(y - 13), 1, 1); } thingMark(x, y - 17, '#7ef08a', p.x); } });   // 크게 + 초록 빛 + 머리 위 화살표
      else if (t.kind === 'hide') list.push({ y: p.y, f: () => { const im = SP.soult(1, Math.floor(time * 4 + t.i)); g.globalAlpha = 0.7 + Math.sin(time * 2 + t.i) * 0.2; glow(x, y - 6, 12, '#a8e0ff', 0.3 + Math.sin(time * 4 + t.i) * 0.08); thingMark(x, y - 20, '#8ad8ff', t.i * 7); g.globalAlpha = 0.7 + Math.sin(time * 2 + t.i) * 0.2; g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height)); g.globalAlpha = 1;
        g.fillStyle = '#3a7a40'; g.fillRect(Math.round(x - 2), Math.round(y - 14), 2, 14); g.fillRect(Math.round(x + 2), Math.round(y - 12), 2, 12); g.fillStyle = '#2a5a30'; g.fillRect(Math.round(x - 4), Math.round(y - 7), 4, 1); } });   // 대나무 줄기 뒤에 반쯤 숨음
      else if (t.kind === 'cairn' || t.kind === 'mirror') list.push({ y: p.y + 1, f: () => { const k = Math.floor(time * 3) % 4; glow(x, y - 12, 14, t.kind === 'cairn' ? '#fff0a0' : '#8ae0ff', 0.26 + Math.sin(time * 3) * 0.08); thingMark(x, y - 30, '#ffe07a', 3); g.fillStyle = '#fff6c8'; [[-6, -18], [5, -22], [0, -26], [7, -14]].forEach(([dx, dy], j) => { if (j === k) g.fillRect(Math.round(x + dx), Math.round(y + dy), 1, 1); }); } });   // 오늘 할 수 있으면 반짝임
      else if (t.kind === 'prisoner') list.push({ y: p.y + 20, f: () => { const im = SP.npct('prisoner', Math.floor(time * 2)), sw = Math.round(Math.sin(time * 1.5 + t.i) * 1); g.globalAlpha = 0.85; g.drawImage(im, Math.round(x - im.width / 2 + sw), Math.round(y)); g.globalAlpha = 1;
        g.fillStyle = '#8a8a92'; g.fillRect(Math.round(x - 5 + sw), Math.round(y + 9), 10, 1); g.fillRect(Math.round(x + sw), Math.round(y - 4), 1, 5); glow(x, y + 8, 10, '#c8d8ff', 0.15); } });
      else if (t.kind === 'karma') list.push({ y: p.y, f: () => { const im = karmaImg(Math.floor(time * 3) % 2), bob = Math.round(Math.sin(time * 3) * 2); glow(x, y - 14, 20, '#ff2a1a', 0.3 + Math.sin(time * 5) * 0.08);
        g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + bob));
        if (t.hit) { const w2 = 26, f2 = Math.max(0, t.hp / t.max); g.fillStyle = '#1a0a0a'; g.fillRect(Math.round(x - w2 / 2 - 1), Math.round(y - im.height - 6 + bob), w2 + 2, 4); g.fillStyle = '#ff4a2a'; g.fillRect(Math.round(x - w2 / 2), Math.round(y - im.height - 5 + bob), Math.round(w2 * f2), 2); } } });
    });
    (roomD.npcs || []).forEach(n => { if (n.y < roomTopOpen()) return; list.push({ y: n.y, f: () => { const im = SP.npct(n.id, Math.floor(time * 2 + n.x)); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(Math.round(ox + n.x - 5), Math.round(oy + n.y - 1), 10, 2); g.drawImage(im, Math.round(ox + n.x - im.width / 2), Math.round(oy + n.y - im.height + 1)); } }); });
    roomWalk.forEach(n => { if (n.y < roomTopOpen()) return; list.push({ y: n.y, f: () => { const x = ox + n.x, y = oy + n.y, fr = Math.floor(n.ft * 6) % 2;
      let im = n.id === 'woodgob' ? SP.npct('woodgob', Math.floor(n.ft * 4)) : n.id === 'squirrel' ? sqC[n.st === 'walk' ? fr : 0] : SP.crow(n.st === 'walk' ? fr : 0); if (n.face < 0 && n.id !== 'woodgob') im = flipOf(im);
      g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + (n.st === 'walk' && n.id !== 'woodgob' ? -fr : 0))); if (n.id === 'woodgob') { g.fillStyle = '#6a4a2a'; g.fillRect(Math.round(x + 5), Math.round(y - 14), 1, 10); g.fillStyle = '#8a8a92'; g.fillRect(Math.round(x + 4), Math.round(y - 15), 3, 2); } } }); });   // 도깨비는 도끼를 메고 다님
  }
  function renderRoom() {
    const D = roomD, ox = Math.round((W - D.c.width) / 2), oy = -Math.round(roomCamY);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = D.kind === 'hell' ? '#120404' : '#151230'; g.fillRect(0, 0, W, H);
    g.drawImage(D.c, ox, oy);
    if (D.kind === 'hell') {   // 용암이 일렁임 · 불기둥
      for (let x = 0; x < D.c.width; x += 2) { const y = D.lava + Math.round(Math.sin(x * 0.15 + time * 3) * 6); g.fillStyle = (x + Math.floor(time * 10)) % 6 < 2 ? '#fff0a0' : '#ffb03a'; g.fillRect(ox + x, oy + y, 2, 1); }
      (D.spots.pot || []).forEach(([x, y], i) => { const px = ox + x - 7, py = oy + y, f = Math.floor(time * 8 + i * 3) % 3; g.fillStyle = '#ff5a12'; g.fillRect(px + 3 + f, py - 6 - (f === 1 ? 1 : 0), 2, 2); g.fillStyle = '#ffd04a'; g.fillRect(px + 6 + (f === 2 ? 1 : 0), py - 6 - (f === 0 ? 1 : 0), 1, 2);   // 가마솥 불꽃 일렁임 · 혼탕 기포
        if ((time * 2 + i * 0.7) % 1 < 0.35) { g.fillStyle = '#f57a52'; g.fillRect(px + 3 + ((i * 5 + Math.floor(time * 2)) % 8), py - 17, 1, 1); } if (Math.random() < 0.02) parts.push({ x: x + rnd(-5, 5), y: y - 17, vx: rnd(-2, 2), vy: -rnd(6, 12), life: 1.2, max: 1.2, col: '#e0d0e0', g: 0 }); });
      D.pillars.forEach(([x, y], i) => { const hh = 18 + Math.round(Math.sin(time * 7 + i) * 5); for (let k = 0; k < hh; k++) { const ww = Math.max(1, Math.round(4 * (1 - k / hh) + Math.sin(time * 20 + k) * 1)); g.fillStyle = k < hh * 0.35 ? '#fff0a0' : k < hh * 0.7 ? '#ff9a2a' : '#d8300c'; g.fillRect(ox + x - ww, oy + y - k, ww * 2, 1); } glow(ox + x, oy + y - 8, 12, '#ff6a1a', 0.3); });
      g.fillStyle = `rgba(255,60,10,${0.06 + Math.sin(time * 2) * 0.03})`; g.fillRect(0, 0, W, H);
    } else {   // 폭포 물줄기 흐름
      const f = D.fall; for (let y = f.y0; y < f.y1; y += 3) { const s = (y + Math.floor(time * 60)) % 9; if (s < 2) { g.fillStyle = '#ffffff'; g.fillRect(ox + f.x - 6 + ((y * 5) % 12), oy + y, 2, 2); } }
      for (let i = 0; i < 12; i++) { const bl = Math.sin(time * 2 + i * 1.7); if (bl < 0.1) continue; const fx2 = ((i * 47 + Math.sin(time * 0.4 + i) * 22) % D.c.width + D.c.width) % D.c.width, fy2 = 290 + (i * 61) % 440 + Math.sin(time * 0.7 + i * 2) * 10;   // 반딧불이
        glow(ox + fx2, oy + fy2, 3, '#c8ff7a', 0.25 * bl); g.fillStyle = bl > 0.6 ? '#f4ffc0' : '#c8ff7a'; g.fillRect(Math.round(ox + fx2), Math.round(oy + fy2), 1, 1); }
      const sp = D.spring; if (Math.sin(time * 3) > 0.6) { g.fillStyle = '#dff4ff'; g.fillRect(ox + sp.x - 13, oy + sp.y - 12 + Math.round((time * 20) % 6), 1, 2); }
    }
    for (const l of D.lamps) glow(ox + l.x, oy + l.y, l.r + Math.round(Math.sin(time * 6 + l.x) * 0.8), l.col, l.a);
    for (const p of parts) { g.globalAlpha = Math.min(1, p.life / p.max * 1.5) * (p.fly ? 0.5 + Math.sin(time * 8 + p.x) * 0.5 : 1); g.fillStyle = p.col; g.fillRect(Math.round(ox + p.x), Math.round(oy + p.y), 1, 1); }
    g.globalAlpha = 1;
    const dl = []; drawRoomThings(ox, oy, dl);
    if (rme) dl.push({ y: rme.y, f: () => { const moving = rme.walk, sit = rme.med && !moving, im0 = SP.tinyReaper(kind, rank, moving ? rme.dir : sit ? 'up' : 'down', moving ? 'walk' : 'idle', Math.floor(moving ? rme.ft * 8 : sit ? 0 : time * 2.5), myDeco()), im = rme.dir === 'side' && rme.face < 0 && moving ? flipOf(im0) : im0, x = ox + rme.x, y = oy + rme.y;
      if (rme.med) { glow(x, y - 8, 16, '#a8e0ff', 0.25 + Math.sin(time * 3) * 0.1); }
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(Math.round(x - 5), Math.round(y - 1), 10, 2);
      if (sit) { const cut = 4, br = Math.round(Math.sin(time * 1.6) * 0.6); g.drawImage(im, 0, 0, im.width, im.height - cut, Math.round(x - im.width / 2), Math.round(y - im.height + 1 + cut + br), im.width, im.height - cut);   // 등을 보이고 앉아 폭포를 바라봄 (천천히 숨쉬기)
        g.fillStyle = '#2a2540'; g.fillRect(Math.round(x - 5), Math.round(y - 2), 10, 2); if (Math.floor(time * 1.2) % 3 === 0) { g.fillStyle = 'rgba(200,236,255,0.8)'; g.fillRect(Math.round(x + 4), Math.round(y - 16 - (time * 6) % 6), 1, 1); } }
      else g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 1)); } });
    dl.sort((a, b) => a.y - b.y).forEach(d => d.f());
    // 안 열린 구역: 짙은 안개 (위로 갈수록 더 짙게) + 경계에 흐르는 안개 띠
    for (const z of D.zones) { if (roomOpen(z)) continue; const y0 = oy + z.y0, y1 = oy + z.y1; if (y1 < 0 || y0 > H) continue;
      g.fillStyle = D.kind === 'hell' ? 'rgba(30,6,4,0.86)' : 'rgba(200,205,230,0.9)'; g.fillRect(0, Math.max(0, y0), W, Math.min(H, y1) - Math.max(0, y0));
      for (let x = 0; x < W; x += 2) { const yy = y1 - 6 + Math.round(Math.sin(x * 0.12 + time * 1.2) * 4 + Math.sin(x * 0.05 - time) * 3); g.fillStyle = D.kind === 'hell' ? 'rgba(60,14,8,0.7)' : 'rgba(225,230,245,0.75)'; g.fillRect(x, yy, 2, 10); } }
    if (fade > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, fade)})`; g.fillRect(0, 0, W, H); }
  }
  function roomDown(e) { roomDrag = { y: e.clientY, cy: roomCamY, x0: e.clientX, y0: e.clientY, moved: false }; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); }
  function roomMove(e) { const d = roomDrag; if (!d) return; const dy = e.clientY - d.y; if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) d.moved = true; if (d.moved) { roomFollow = false; } if (d.moved) roomCamY = Math.max(0, Math.min(roomD.h - H, d.cy - dy / S)); }
  function roomUp(e) { const d = roomDrag; roomDrag = null; if (!d || d.moved || !rme) return;
    const rc = cv.getBoundingClientRect(), ox = Math.round((W - roomD.c.width) / 2), x = (e.clientX - rc.left) / S - ox, y = (e.clientY - rc.top) / S + roomCamY, top = roomTopOpen();
    if (y < top + 8) { const z = roomD.zones.find(q => !roomOpen(q) && y >= q.y0 - 10 && y < q.y1 + 10) || roomD.zones.find(q => !roomOpen(q)); hooks.roomLocked && hooks.roomLocked(room, z ? z.need : 0); }
    else { const hit = roomHitList().filter(o => Math.abs(x - o.x) <= o.hw && y >= o.y - o.hh && y <= o.y + 5).sort((a, b) => Math.abs(x - a.x) + Math.abs(y - a.y + a.hh / 2) - (Math.abs(x - b.x) + Math.abs(y - b.y + b.hh / 2)))[0];
      if (hit) { const col = hooks.roomTap ? hooks.roomTap(room, hit.t, { x: e.clientX - rc.left, y: e.clientY - rc.top }) : null; if (col) burst(hit.x, hit.y - 6, col, 14, 30);
        if (hit.t.kind === 'npc' || hit.t.kind === 'pot' || hit.t.kind === 'karma') { const side = rme.x < hit.x ? -1 : 1; roomGo(hit.x + side * 14, hit.y + 2); }
        return; } }
    roomGo(x, y); }
  function render() {
    if (room) { renderRoom(); return; }
    if (office) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(officeData.c, 0, 0);
      for (const l of officeLamps) glow(l.x, l.y, l.r + Math.round(Math.sin(time * 6 + l.x) * 0.8), l.col, l.a);
      const list = [];
      staff.forEach(m => list.push({ y: m.y, f: () => { shadow(m.x, m.y, 7); const im = m.judge ? SP.tinyReaper('m', 5, 'down', m.walk ? 'walk' : 'idle', Math.floor(m.ft * (m.walk ? 8 : 2.5))) : SP.minit(m.walk ? m.dir : 'up', m.walk ? 'walk' : 'idle', Math.floor(m.ft * (m.walk ? 8 : 2.5))); g.drawImage(im, Math.round(m.x - im.width / 2), Math.round(m.y - im.height + 1)); } }));
      const placed = hooks.decorPlaced ? hooks.decorPlaced() : [];
      // 벽 소품
      placed.forEach((p, i) => { const d = Decor.D(p.id); if (!d.wall || (pend && pend.from === i)) return; const r = decoRect(p.id, p.gx, p.gy), im = Decor.img(p.id); if (d.glow) glow(r.x + r.w / 2, r.y + r.h / 2, 10, d.glow, 0.22 + Math.sin(time * 4 + i) * 0.05); g.drawImage(im, Math.round(r.x + (r.w - im.width) / 2), Math.round(r.y + (r.h - im.height) / 2)); if (edit) { g.strokeStyle = 'rgba(255,211,74,0.7)'; g.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1); } });
      // 바닥 소품 (깊이 정렬)
      placed.forEach((p, i) => { const d = Decor.D(p.id); if (d.wall || (pend && pend.from === i)) return; const r = decoRect(p.id, p.gx, p.gy); list.push({ y: r.y + r.h - 1, f: () => { const im = Decor.img(p.id); if (d.glow) glow(r.x + r.w / 2, r.y + r.h - im.height / 2, 10, d.glow, 0.2 + Math.sin(time * 4 + i) * 0.05); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(r.x + 2, r.y + r.h - 2, r.w - 4, 2); g.drawImage(im, Math.round(r.x + (r.w - im.width) / 2), Math.round(r.y + r.h - im.height)); if (d.anim) d.anim(g, Math.round(r.x + (r.w - im.width) / 2), Math.round(r.y + r.h - im.height), time + i); if (edit) { g.strokeStyle = 'rgba(255,211,74,0.7)'; g.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1); } } }); });
      // 남의 방: 주인이 책상 의자에 앉아 있다
      if (visit) { const os = seatSpots().find(q => q.atDesk || q.desk); if (os) list.push({ y: os.desk ? officeData.desk.y - 2 : os.r.y + os.r.h - 0.5, f: () => { const fy = seatFoot(os); drawMagic(g, os.x, fy, Math.min(visit.rank, 8), time); const sv = rbTier; rbTier = visit.rb || 0; rbUnder({ x: os.x + camX, y: fy + camY }, 16, true); rbTier = sv; const im = SP.tinyReaper(visit.kind || 'm', visit.rank, 'down', 'idle', Math.floor(time * 2.5), visit.dc || ''); drawSeated(im, os.x, os); } }); }
      // 나 (앉아 있거나 걸어 다님)
      if (!visit && me && me.sit && !me.sit.desk && me.sit.r && !seatSpots().some(q => q.r && q.r.x === me.sit.r.x && q.r.y === me.sit.r.y)) me.sit = seatSpots().find(q => q.atDesk || q.desk);
      if (me) { const sit = me.sit, y0 = sit ? (sit.desk ? sit.y : seatFoot(sit)) : me.y; list.push({ y: sit ? (sit.desk ? officeData.desk.y - 2 : sit.r.y + sit.r.h - 0.5) : me.y, f: () => {
        const x = sit ? sit.x : me.x; auraUnder({ x: x + camX, y: y0 + camY }); rankFxUnder({ x: x + camX, y: y0 + camY }); if (sit) rbUnder({ x: x + camX, y: y0 + camY }, 16, true); else rbUnder({ x: x + camX, y: y0 + camY }, 20);   // 내 집무실 · 남의 집무실 어디서나 내 윤회 이펙트
        const moving = me.walk && !sit, im0 = SP.tinyReaper(kind, rank, sit ? 'down' : me.dir, moving ? 'walk' : 'idle', Math.floor((moving ? me.ft * 8 : time * 2.5)), myDeco()), im = me.dir === 'side' && me.face < 0 && !sit ? flipOf(im0) : im0;
        if (!sit) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(Math.round(x - 5), Math.round(y0 - 1), 10, 2); }
        if (sit) { const sf = drawSeated(im, x, sit); rankFxOver({ x: x + camX, y: sf + camY - 6 }, im); }
        else { g.drawImage(im, Math.round(x - im.width / 2), Math.round(y0 - im.height + 1)); rankFxOver({ x: x + camX, y: y0 + camY }, im); rbOver({ x: x + camX, y: y0 + camY }, 20); } } }); }
      list.sort((a, b) => a.y - b.y).forEach(o => o.f());
      if (edit) { // 격자 + 놓을 자리 미리보기
        g.fillStyle = 'rgba(255,255,255,0.11)'; for (let x = 0; x <= W; x += G) g.fillRect(x, 0, 1, H); for (let y = 0; y <= H; y += G) g.fillRect(0, y, W, 1);
        g.fillStyle = 'rgba(255,60,80,0.12)'; officeData.floorB.concat(officeData.wallB).forEach(b => g.fillRect(b.x, b.y, b.w, b.h));
        { const b = officeData.chairB; g.fillStyle = 'rgba(90,170,255,0.18)'; g.fillRect(b.x, b.y, b.w, b.h); g.fillStyle = 'rgba(160,210,255,0.9)'; g.fillRect(b.x + b.w / 2 - 3, b.y + 3, 6, 1); g.fillRect(b.x + b.w / 2 - 3, b.y + 3, 1, 6); g.fillRect(b.x + b.w / 2 + 2, b.y + 3, 1, 6); g.fillRect(b.x + b.w / 2 - 3, b.y + 8, 6, 1); }
        if (pend) { const r = decoRect(pend.id, pend.gx, pend.gy), ok = decoFits(pend.id, pend.gx, pend.gy, pend.from), im = Decor.img(pend.id), bob = Math.round(Math.sin(time * 6) * 1);
          g.fillStyle = ok ? 'rgba(80,255,140,0.22)' : 'rgba(255,60,80,0.3)'; g.fillRect(r.x, r.y, r.w, r.h); g.globalAlpha = 0.92; g.drawImage(im, Math.round(r.x + (r.w - im.width) / 2), Math.round((r.wall ? r.y + (r.h - im.height) / 2 : r.y + r.h - im.height) - 1 + bob)); g.globalAlpha = 1;
          g.strokeStyle = ok ? '#7fffb0' : '#ff6a7a'; g.setLineDash([2, 2]); g.lineDashOffset = -Math.floor(time * 8); g.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1); g.setLineDash([]); }
        if (ghost && hover) { const r = decoRect(ghost, hover.gx, hover.gy), ok = decoFits(ghost, hover.gx, hover.gy, hover.ignore), im = Decor.img(ghost); g.fillStyle = ok ? 'rgba(80,255,140,0.25)' : 'rgba(255,60,80,0.3)'; g.fillRect(r.x, r.y, r.w, r.h); g.globalAlpha = 0.75; g.drawImage(im, Math.round(r.x + (r.w - im.width) / 2), Math.round(r.wall ? r.y + (r.h - im.height) / 2 : r.y + r.h - im.height)); g.globalAlpha = 1; }
      }
      // 결재함
      const dc = hooks.docsCount ? hooks.docsCount() : 0, dp = officeData.docs;
      for (let k = 0; k < dc; k++) { g.fillStyle = '#efe0b8'; g.fillRect(dp.x - 4, dp.y - 3 - k * 2, 8, 2); g.fillStyle = '#b8a070'; g.fillRect(dp.x - 4, dp.y - 2 - k * 2, 8, 1); }
      if (dc) { glow(dp.x, dp.y - 4, 6, '#ffe08a', 0.3 + Math.sin(time * 5) * 0.1); g.fillStyle = '#0f0c18'; g.fillRect(dp.x - 2, dp.y - 16, 5, 9); g.fillStyle = '#ffd34a'; g.fillRect(dp.x - 1, dp.y - 15, 3, 4); g.fillRect(dp.x - 1, dp.y - 10, 3, 2); }
      for (const p of parts) { g.globalAlpha = Math.min(1, p.life / p.max * 1.5); g.fillStyle = p.col; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
      g.globalAlpha = 1;
      if (fade > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, fade)})`; g.fillRect(0, 0, W, H); }
      return;
    }
    if (arena) {
      const ox = shake ? Math.round(rnd(-shake, shake)) : 0; g.setTransform(1, 0, 0, 1, ox, 0);
      g.drawImage(arenaC, 0, 0);
      for (const l of arenaLamps) glow(l.x, l.y, l.r + Math.round(Math.sin(time * 6 + l.x) * 0.8), tw ? TW_ZONE[tw.zone].lamp : l.col, l.a);
      glow(W / 2, H * 0.4, 30, '#ff3a4a', 0.08 + Math.sin(time * 3) * 0.03);
      if (tw) {
        const Z = TW_ZONE[tw.zone];
        if (Z.tint) { g.fillStyle = Z.tint; g.fillRect(0, 0, W, H); }
        if (Z.fx === 'water') for (let i = 0; i < 9; i++) { const y = Math.round(H * 0.3 + i * H * 0.08), x = ((time * 14 + i * 37) % (W + 40)) - 20; g.fillStyle = 'rgba(160,230,255,0.25)'; g.fillRect(Math.round(x), y, 14, 1); g.fillRect(Math.round(W - x), y + 4, 9, 1); }
        if (Z.fx === 'ember') { for (let i = 0; i < 14; i++) { const k = (time * 0.35 + i / 14) % 1; g.globalAlpha = 1 - k; g.fillStyle = i % 2 ? '#ffb040' : '#ff5a2a'; g.fillRect(Math.round((i * 53) % W), Math.round(H - k * H * 0.8), 1, 2); } g.globalAlpha = 1; for (let i = 0; i < 5; i++) glow((i * 71 + 30) % W, H * (0.5 + (i % 3) * 0.15), 10, '#ff4a1a', 0.07 + Math.sin(time * 2 + i) * 0.03); }
        if (Z.fx === 'dust') for (let i = 0; i < 10; i++) { const k = (time * 0.15 + i / 10) % 1; g.globalAlpha = 0.5 * Math.sin(k * Math.PI); g.fillStyle = '#c8b0ff'; g.fillRect(Math.round((i * 47 + Math.sin(time + i) * 6) % W), Math.round(H * 0.9 - k * H * 0.6), 1, 1); } g.globalAlpha = 1;
        tw.loot.forEach(q => { const a = Math.min(1, q.t * 5, (q.life - q.t) * 3); g.globalAlpha = a; glow(q.x, q.y, 9, '#ffd34a', 0.35); g.fillStyle = '#0f0c18'; g.fillRect(Math.round(q.x) - 4, Math.round(q.y) - 6, 8, 11); g.fillStyle = '#d8323c'; g.fillRect(Math.round(q.x) - 3, Math.round(q.y) - 5, 6, 4); g.fillStyle = '#ffd34a'; g.fillRect(Math.round(q.x) - 3, Math.round(q.y) - 1, 6, 4); g.fillStyle = '#fff4c0'; g.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 4, 2, 6); g.globalAlpha = 1; });
        twFxBack();
        tw.foes.forEach(f => { if (f.dead && f.fade <= 0) return; const fly = f.kind === 'wraith' || f.kind === 'small', walk = f.moving && !f.dead && !(tw.freeze > 0);
          const im = twImg(f, Math.floor(f.t * (walk ? 6 : 3)), f.dead ? 'down' : f.dir), y = f.y + (fly ? Math.sin(f.t * 2) * 2 : walk ? -Math.abs(Math.sin(f.t * 9)) * 1.5 : Math.sin(f.t * 2) * 1);
          const flip = f.dir === 'side' && f.face < 0, step = walk && !fly ? (Math.floor(f.t * 9) % 2 ? 1 : -1) : 0;
          g.globalAlpha = f.dead ? Math.max(0, f.fade / 0.5) : Math.min(1, f.t * 3);
          if (f.boss) { glow(f.x, y - im.height * 0.35, Math.round(im.width * 0.7), f.aura, 0.2 + Math.sin(time * 4) * 0.05); for (let i = 0; i < 14; i++) { const q = i / 14 * Math.PI * 2 + time * 1.4, rr = im.width * 0.55; g.fillStyle = i % 2 ? f.aura : '#ffffff'; g.fillRect(Math.round(f.x + Math.cos(q) * rr), Math.round(y - im.height * 0.35 + Math.sin(q) * rr * 0.45), 2, 2); } }
          else glow(f.x, y - im.height * 0.4, Math.round(im.width * 0.45), '#ff2e4a', 0.1);
          twDrawFoe(im, Math.round(f.x + (f.kx || 0) - im.width / 2 + (f.flash > 0 ? rnd(-1, 1) : 0)), Math.round(y - im.height), flip, step, fly && walk ? (f.face || 1) : 0);
          if (f.flash > 0) { f.flash -= 1 / 60; g.globalAlpha = f.flash * 3; g.globalCompositeOperation = 'lighter'; twDrawFoe(im, Math.round(f.x + (f.kx || 0) - im.width / 2), Math.round(y - im.height), flip, step, 0); g.globalCompositeOperation = 'source-over'; }
          g.globalAlpha = 1;
          if (!f.dead && !f.main) { const bw = Math.max(14, Math.round(im.width * 0.8)); g.fillStyle = '#0f0c18'; g.fillRect(Math.round(f.x - bw / 2) - 1, Math.round(y - im.height) - 5, bw + 2, 4); g.fillStyle = '#ff3a5a'; g.fillRect(Math.round(f.x - bw / 2), Math.round(y - im.height) - 4, Math.round(bw * f.hp / f.max), 2); }
          f.sy = y; f.h = im.height; f.w = im.width; });
        const m = tw.foes.find(q => q.main && !q.dead);
        if (m) { const bw = Math.round(W * 0.62), bx = Math.round((W - bw) / 2), by = Math.round(H * 0.22) + 4; g.fillStyle = '#0f0c18'; g.fillRect(bx - 1, by - 1, bw + 2, 6); g.fillStyle = '#4a1020'; g.fillRect(bx, by, bw, 4); g.fillStyle = m.boss ? m.aura : '#ff3a5a'; g.fillRect(bx, by, Math.round(bw * m.hp / m.max), 4);
          const nm = m.name && typeof I18N !== 'undefined' && I18N.on ? I18N.t(m.name) : m.name; if (nm) { g.font = '8px Galmuri11, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#0f0c18'; g.fillText(nm, W / 2 + 1, by - 3); g.fillStyle = m.boss ? m.aura : '#ffd8de'; g.fillText(nm, W / 2, by - 4); g.textAlign = 'left'; } }
        if (weak && !weak.on.dead) { const f = weak.on, wx = Math.round(f.x + weak.dx), wy = Math.round(f.sy - f.h * 0.5 + weak.dy), pulse = 1 + Math.sin(time * 14) * 0.3; weak.sx = wx; weak.sy = wy; glow(wx, wy, 8 * pulse, '#ffd34a', 0.5); g.fillStyle = '#0f0c18'; g.fillRect(wx - 3, wy - 4, 6, 8); g.fillStyle = '#f4e4b0'; g.fillRect(wx - 2, wy - 3, 4, 6); g.fillStyle = '#d8323c'; g.fillRect(wx - 1, wy - 2, 2, 1); g.fillRect(wx - 1, wy, 2, 1); g.globalAlpha = 1 - weak.t / weak.life; g.strokeStyle = '#ffd34a'; g.strokeRect(wx - 6 - weak.t * 4, wy - 7 - weak.t * 4, 12 + weak.t * 8, 14 + weak.t * 8); g.globalAlpha = 1; }
        tw.warns.forEach(w => { const k = Math.min(1, w.t / w.life); if (w.t < 0) return;
          if (w.kind === 'circle') { if (!w.done) { g.globalAlpha = 0.18 + 0.25 * k; g.fillStyle = '#ff3a2a'; for (let yy = -w.r * 0.6; yy <= w.r * 0.6; yy++) { const hw = Math.sqrt(Math.max(0, 1 - (yy / (w.r * 0.6)) ** 2)) * w.r * k; g.fillRect(Math.round(w.x - hw), Math.round(w.y + yy), Math.round(hw * 2), 1); } g.globalAlpha = 1; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.fillStyle = '#ff5a3a'; g.fillRect(Math.round(w.x + Math.cos(a) * w.r), Math.round(w.y + Math.sin(a) * w.r * 0.6), 1, 1); } } else { glow(w.x, w.y, w.r, '#ffb040', 0.5); } }
          if (w.kind === 'row') { const y0 = Math.round(w.y); if (!w.done) { g.globalAlpha = 0.15 + 0.3 * k; g.fillStyle = '#ff5a2a'; g.fillRect(0, y0 - 6, W, 12); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(0, y0, W, 1); } else { g.globalAlpha = 0.85; g.fillStyle = '#ffe0c0'; g.fillRect(0, y0 - 7, W, 14); g.fillStyle = '#ff5a2a'; g.fillRect(0, y0 - 9, W, 2); g.fillRect(0, y0 + 7, W, 2); g.globalAlpha = 1; } }
          if (w.kind === 'col') { if (!w.done) { g.globalAlpha = 0.15 + 0.3 * k; g.fillStyle = '#c88aff'; g.fillRect(Math.round(w.x - 6), Math.round(H * 0.22), 12, H); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(Math.round(w.x), Math.round(H * 0.22), 1, H); } else { g.globalAlpha = 0.85; g.fillStyle = '#f0e0ff'; g.fillRect(Math.round(w.x - 7), Math.round(H * 0.22), 14, H); g.fillStyle = '#c88aff'; g.fillRect(Math.round(w.x - 9), Math.round(H * 0.22), 2, H); g.fillRect(Math.round(w.x + 7), Math.round(H * 0.22), 2, H); g.globalAlpha = 1; } } });
        twFxFront();
        tw.shots.forEach(q => { glow(q.x, q.y, 4, q.col, 0.45); g.fillStyle = '#ffffff'; g.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 1, 2, 2); g.fillStyle = q.col; g.fillRect(Math.round(q.x) - 2, Math.round(q.y), 1, 1); g.fillRect(Math.round(q.x) + 1, Math.round(q.y) - 1, 1, 1); });
      }
      if (wraith && !tw) {
        const boss = foe && foe.boss ? foe.boss : 0, B = boss ? BOSS[boss] : null, base = foe ? foeImg(Math.floor(wraith.t * 3), boss) : SP.wraith(Math.floor(wraith.t * 3));
        let img = base;
        if (boss) { const k = 'B' + boss + (Math.floor(wraith.t * 3) % 2); if (!foeCache[k]) { const z = 2, c = document.createElement('canvas'); c.width = base.width * z; c.height = base.height * z; const x2 = c.getContext('2d'); x2.imageSmoothingEnabled = false; x2.drawImage(base, 0, 0, c.width, c.height); foeCache[k] = c; } img = foeCache[k]; }
        const y = wraith.y + Math.sin(wraith.t * 2) * 3;
        if (boss && !wraith.dead) { // 보스 기운 · 장식
          glow(wraith.x, y, 46, B.aura, 0.22 + Math.sin(time * 4) * 0.06);
          for (let i = 0; i < 14; i++) { const q = i / 14 * Math.PI * 2 + time * (wraith.rage ? 2.4 : 1.2), rr = 30 + Math.sin(time * 3 + i) * 3; g.fillStyle = i % 2 ? B.aura : '#ffffff'; g.globalAlpha = 0.7; g.fillRect(Math.round(wraith.x + Math.cos(q) * rr), Math.round(y + Math.sin(q) * rr * 0.5), 2, 2); }
          g.globalAlpha = 1;
          if (B.deco === 'fire') for (let i = 0; i < 8; i++) { const k = (time * 1.4 + i / 8) % 1; g.globalAlpha = 1 - k; g.fillStyle = i % 2 ? '#ffb040' : '#ff5a2a'; g.fillRect(Math.round(wraith.x - 18 + i * 5), Math.round(y - img.height / 2 - k * 16), 2, 3); }
          if (B.deco === 'water') for (let i = 0; i < 6; i++) { const k = (time * 0.9 + i / 6) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#7ae0d8'; g.fillRect(Math.round(wraith.x - 14 + i * 6), Math.round(y + img.height / 2 - 6 + k * 14), 1, 2); }
          g.globalAlpha = 1;
        }
        g.globalAlpha = wraith.dead ? Math.max(0, wraith.fade / 0.6) : Math.min(1, wraith.t * 2);
        glow(wraith.x, y, 22, '#ff2e4a', 0.16);
        g.drawImage(img, Math.round(wraith.x - img.width / 2 + (wraith.flash ? rnd(-1, 1) : 0)), Math.round(y - img.height / 2));
        if (wraith.flash) { g.globalAlpha = wraith.flash * 3; g.globalCompositeOperation = 'lighter'; g.drawImage(img, Math.round(wraith.x - img.width / 2), Math.round(y - img.height / 2)); g.globalCompositeOperation = 'source-over'; }
        g.globalAlpha = 1;
        if (foe && foe.boss === 30 && !wraith.dead) { const cx = Math.round(wraith.x), top = Math.round(y - img.height / 2) + 2; [[-8, 0], [-4, -3], [0, -6], [4, -3], [8, 0]].forEach(([dx, dy]) => { g.fillStyle = '#0f0c18'; g.fillRect(cx + dx - 2, top + dy - 1, 4, 8 - dy); g.fillStyle = '#ffd34a'; g.fillRect(cx + dx - 1, top + dy, 2, 7 - dy); }); g.fillStyle = '#ff3a5a'; g.fillRect(cx - 1, top - 3, 2, 2); }
        if (weak && !wraith.dead) { const wx = Math.round(wraith.x + weak.dx), wy = Math.round(y + weak.dy), pulse = 1 + Math.sin(time * 14) * 0.3; glow(wx, wy, 8 * pulse, '#ffd34a', 0.5); g.fillStyle = '#0f0c18'; g.fillRect(wx - 3, wy - 4, 6, 8); g.fillStyle = '#f4e4b0'; g.fillRect(wx - 2, wy - 3, 4, 6); g.fillStyle = '#d8323c'; g.fillRect(wx - 1, wy - 2, 2, 1); g.fillRect(wx - 1, wy, 2, 1); g.globalAlpha = 1 - weak.t / weak.life; g.strokeStyle = '#ffd34a'; g.strokeRect(wx - 6 - weak.t * 4, wy - 7 - weak.t * 4, 12 + weak.t * 8, 14 + weak.t * 8); g.globalAlpha = 1; }
        if (foe && !wraith.dead) { const nm0 = foe.boss ? BOSS[foe.boss].name : '', nm = nm0 && typeof I18N !== 'undefined' && I18N.on ? I18N.t(nm0) : nm0; if (nm) { g.font = '8px Galmuri11, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#0f0c18'; g.fillText(nm, W / 2 + 1, Math.round(H * 0.22) - 1); g.fillStyle = BOSS[foe.boss].aura; g.fillText(nm, W / 2, Math.round(H * 0.22) - 2); g.textAlign = 'left'; } }
        if (!wraith.dead) { const bw = Math.round(W * 0.6), bx = Math.round((W - bw) / 2), by = Math.round(H * 0.22) + 4; g.fillStyle = '#0f0c18'; g.fillRect(bx - 1, by - 1, bw + 2, 6); g.fillStyle = '#4a1020'; g.fillRect(bx, by, bw, 4); g.fillStyle = '#ff3a5a'; g.fillRect(bx, by, Math.round(bw * wraith.hp / wraith.max), 4); g.fillStyle = '#ff9aaa'; g.fillRect(bx, by, Math.round(bw * wraith.hp / wraith.max), 1); }
      }
      imps.forEach(m => { const im = SP.wraitht(Math.floor(m.t * 4)); glow(m.x, m.y, 7, '#ff3a5a', 0.18); g.drawImage(im, Math.round(m.x - im.width / 2), Math.round(m.y - im.height / 2 + Math.sin(m.t * 8))); });
      if (pet && petData) { const hop = pet.fly ? -8 + Math.sin(pet.t * 4) * 1.5 : -Math.abs(Math.sin(pet.t * 6)) * 1.2; shadow(pet.x, pet.y, 6); if (petData.aura) glow(pet.x, pet.y - 5 + hop, 5, petData.aura, 0.25); const im = petDeco(SP.petTiny(petData, Math.floor(pet.t * (pet.fly ? 6 : 3)))); drawPetAura(g, pet.x, pet.y + 1 + hop, im.width, im.height, petData.g, petData.star, time, 1, petData.id); g.drawImage(pet.face < 0 ? flipOf(im) : im, Math.round(pet.x - im.width / 2), Math.round(pet.y - im.height + 1 + hop)); }
      drawCharm(0, 0); drawCharmFx(0, 0, 1 / 60);   // 부적: 곁에 떠다님 + 팡!
      shadow(reaper.x, reaper.y, 10);
      const im = tw ? sprite(SP.tinyReaper(kind, rank, reaper.dir || 'up', reaper.st === 'walk' ? 'walk' : 'idle', Math.floor(reaper.ft * (reaper.st === 'walk' ? 8 : 2.5)), myDeco()), reaper.x, reaper.y, reaper.dir === 'side' && reaper.face < 0) : sprite(SP.tinyReaper(kind, rank, 'up', 'idle', Math.floor(reaper.ft * 2.5), myDeco()), reaper.x, reaper.y, false);
      if (reaper.st === 'reap') glow(reaper.x, reaper.y - 14, 5, '#ffe08a', 0.4);
      for (const p of parts) { g.globalAlpha = Math.min(1, p.life / p.max * 1.5); g.fillStyle = p.col; g.fillRect(Math.round(p.x), Math.round(p.y), p.big ? 2 : 1, p.big ? 2 : 1); }
      g.globalAlpha = 1;
      if (fade > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, fade)})`; g.fillRect(0, 0, W, H); }
      g.setTransform(1, 0, 0, 1, 0, 0); return;
    }
    const ox = shake ? Math.round(rnd(-shake, shake)) : 0;
    g.setTransform(1, 0, 0, 1, ox, 0);
    g.fillStyle = '#0b0a12'; g.fillRect(0, 0, W, H);
    g.drawImage(groundC, -Math.round(camX), -Math.round(camY));
    // 물 반짝임
    g.fillStyle = 'rgba(190,210,255,0.55)';
    for (let i = 0; i < 18; i++) { const x = (i * 53 + time * 6) % MW, y = (i * 97) % MH; if (tileAt(x, y) === 2 && vis(x, y)) g.fillRect(Math.round(x - camX), Math.round(y - camY), 3, 1); }
    if (lay && lay.ripple && waterT.length) { g.fillStyle = lay.id === 'hell' ? 'rgba(255,200,90,0.5)' : 'rgba(200,235,255,0.4)'; for (let i = 0; i < Math.min(48, waterT.length); i++) { const q = waterT[(i * 37) % waterT.length], x = q[0] * T + ((time * (5 + (i % 3) * 3) + i * 7) % T), y = q[1] * T + (i * 5) % T; if (vis(x, y) && tileAt(x + 3, y) === 2) g.fillRect(Math.round(x - camX), Math.round(y - camY), 2 + (i % 3), 1); } }
    // 꽃밭 식물
    if (typeof Life !== 'undefined' && Game.S && Game.S.garden) PLOTS.forEach((p, i) => {
      if (!vis(p.x, p.y)) return;
      const st = i < Game.S.plots ? Life.plotState(i) : null;
      const img = st && !st.empty ? SP.plant(st.stage, st.f.pal, st.f.id) : SP.plant(-1, {}, 'soil');
      if (i >= Game.S.plots) g.globalAlpha = 0.35;
      g.drawImage(img, Math.round(p.x - camX - 8), Math.round(p.y - camY - 14)); g.globalAlpha = 1;
      if (st && st.ready) glow(p.x - camX, p.y - camY - 8, 7, '#ffe08a', 0.25 + Math.sin(time * 4) * 0.08);
    });
    // y 순서대로 그릴 것 모으기
    const list = [];
    objs.forEach(o => { if (vis(o.x + o.img.width / 2, o.base, o.img.width)) list.push({ y: o.base, f: () => {
      g.drawImage(o.img, Math.round(o.x - camX), Math.round(o.y - camY));
      if (o.xmas) { const LC = ['#ff4a5a', '#ffd34a', '#5ab8ff', '#7aff9a']; o.xmas.forEach(([lx, ly, c], j) => { const on = Math.sin(time * 3 + j * 1.7 + o.x) > -0.2; const col = LC[(c + Math.floor(time * 1.2)) % 4]; g.fillStyle = on ? col : '#2a3a2a'; g.fillRect(Math.round(o.x + lx - camX), Math.round(o.y + ly - camY), 1, 1); if (on) glow(o.x + lx - camX, o.y + ly - camY, 2, col, 0.35); }); }
      if (!o.prop || !hooks.propReady) return;
      const cx = Math.round(o.x + o.img.width / 2 - camX), ready = hooks.propReady(o.key);
      if (o.prop === 'lamp' && !ready) { glow(cx, o.y + 7 - camY, 8, '#ffcf6a', 0.32 + Math.sin(time * 6 + o.x) * 0.05); g.fillStyle = '#ffe08a'; g.fillRect(cx - 1, Math.round(o.y + 6 - camY), 2, 2); }
      if (ready) { const sy = Math.round(o.y - 3 - camY + Math.sin(time * 3 + o.x) * 1.5), tw = (Math.floor(time * 4 + o.x) % 4); g.fillStyle = '#0f0c18'; g.fillRect(cx - 2, sy - 2, 5, 5); g.fillStyle = tw === 0 ? '#ffffff' : '#ffe08a'; g.fillRect(cx, sy - 2, 1, 5); g.fillRect(cx - 2, sy, 5, 1); g.fillStyle = '#ffffff'; g.fillRect(cx, sy, 1, 1); }
    } }); });
    // 이야기 단서 (✦ 빛나는 종이)
    const cl = hooks.clue ? hooks.clue() : -1;
    if (cl >= 0) { const p = clueSpot(cl); if (vis(p.x, p.y)) list.push({ y: p.y, f: () => { const x = Math.round(p.x - camX), y = Math.round(p.y - camY), b = Math.sin(time * 3) * 1.5; glow(x, y - 5 + b, 9, '#9fd6ff', 0.35 + Math.sin(time * 5) * 0.1); g.fillStyle = '#0f0c18'; g.fillRect(x - 4, Math.round(y - 9 + b), 8, 7); g.fillStyle = '#efe2bf'; g.fillRect(x - 3, Math.round(y - 8 + b), 6, 5); g.fillStyle = '#2a1a14'; g.fillRect(x - 2, Math.round(y - 7 + b), 4, 1); g.fillRect(x - 2, Math.round(y - 5 + b), 3, 1); if (Math.random() < 0.15) parts.push({ x: p.x + rnd(-4, 4), y: p.y - 8, vx: rnd(-2, 2), vy: -rnd(8, 14), life: 0.8, max: 0.8, col: '#c8ecff', g: 0 }); } }); }
    for (const n of NPCS) {
      if (n.cond === 'merchant' && !cfg.merchant) continue; if (n.cond === 'xmas' && !xmas) continue; if (n.cond === 'ny' && !ny) continue; if (!vis(n.x, n.y)) continue;
      list.push({ y: n.y, f: () => {
        let img = n.id === 'ddeok' ? ddeokImg(Math.floor(time * 2)) : n.id === 'santa' ? santaImg(Math.floor(time * 2)) : n.id === 'deer' ? sleighImg(Math.floor(time * 1.5)) : n.id === 'judge' ? SP.tinyReaper('m', 5, 'down', 'idle', Math.floor(time * 2.5)) : n.id === 'kkachi' ? SP.pet(PETS[0], Math.floor(time * 2)) : n.rn ? rnImg(n.rn.who, Math.floor(time * 2 + n.x * 0.1)) : SP.npct(n.id, Math.floor(time * 2.5));
        if (!n.perch) shadow(n.x, n.y, 8);
        const im = sprite(img, n.x, n.y, (n.face || 1) < 0);
        if (n.rn && Math.sin(time * 0.9 + n.x * 0.37) > 0.55) { const bx = Math.round(n.x - camX), by = Math.round(n.y - camY - im.height - 8); g.fillStyle = '#0f0c18'; g.fillRect(bx - 5, by - 1, 11, 6); g.fillRect(bx - 1, by + 5, 2, 1); g.fillStyle = '#efe6d8'; g.fillRect(bx - 4, by, 9, 4); g.fillStyle = '#0f0c18'; const d = Math.floor(time * 3) % 4; for (let j = 0; j < Math.max(1, d); j++) g.fillRect(bx - 2 + j * 2, by + 2, 1, 1); }   // 말풍선 (…)
        if (hooks.npcHot && hooks.npcHot(n.id)) { const ex = Math.round((n.lx != null ? n.lx : n.x) - camX), ey = Math.round(n.y - camY - im.height - 6 + Math.sin(time * 5) * 1.5); g.fillStyle = '#0f0c18'; g.fillRect(ex - 2, ey - 1, 5, 9); g.fillStyle = '#ffd34a'; g.fillRect(ex - 1, ey, 3, 4); g.fillRect(ex - 1, ey + 5, 3, 2); }
      } });
    }
    [reaper, ...minions].forEach(u => { if (!vis(u.x, u.y)) return; list.push({ y: u.y, f: () => {
      shadow(u.x, u.y, u.mini ? 7 : 10);
      if (!u.mini) { auraUnder(u); rankFxUnder(u); rbUnder(u); }
      const im = sprite(unitImg(u), u.x, u.y, u.dir === 'side' && u.face < 0);
      if (!u.mini && fishing) fishRod();
      if (!u.mini) rbOver(u, im.height);
      if (!u.mini && rankFxOver(u, im)) aura(u);
      else if (!u.mini) { const mx = Math.round(u.x - camX) - 1, my = Math.round(u.y - camY - im.height - 3 + Math.sin(time * 4)); g.fillStyle = '#0f0c18'; g.fillRect(mx - 2, my - 1, 5, 3); g.fillRect(mx - 1, my + 2, 3, 1); g.fillStyle = '#ffd34a'; g.fillRect(mx - 1, my, 3, 1); g.fillRect(mx, my + 1, 1, 1);
        aura(u); }
      if (u.st === 'reap') { const p = handPos(u); glow(p.x - camX, p.y - camY, u.mini ? 3 : 5, '#ffe08a', 0.35); }
    } }); });
    list.push({ y: reaper.y + 1, f: () => { drawCharm(camX, camY); drawCharmFx(camX, camY, 1 / 60); } });   // 부적: 맵에서도 차사 곁에
    if (pet && vis(pet.x, pet.y)) list.push({ y: pet.y, f: () => { const hop = pet.fly ? -8 + Math.sin(pet.t * 4) * 1.5 : -Math.abs(Math.sin(pet.t * 6)) * 1.2; shadow(pet.x, pet.y, 6); if (petData.aura) glow(pet.x - camX, pet.y - camY - 5 + hop, 5, petData.aura, 0.25); const im = petDeco(SP.petTiny(petData, Math.floor(pet.t * (pet.fly ? 6 : 3)))); drawPetAura(g, pet.x - camX, pet.y - camY + 1 + hop, im.width, im.height, petData.g, petData.star, time, 1, petData.id); g.drawImage(pet.face < 0 ? flipOf(im) : im, Math.round(pet.x - camX - im.width / 2), Math.round(pet.y - camY - im.height + 1 + hop)); } });
    for (const s of souls) { const x = s.st === 'pull' ? s.px : s.x, y = s.st === 'pull' ? s.py + s.h : s.y; if (!vis(x, y)) continue; list.push({ y: y + 0.5, f: () => {
      const img = s.pat && hooks.patImg ? hooks.patImg() : s.sp >= 0 ? SP.special(s.sp) : lay && lay.soul && SP.soulx ? SP.soulx(lay.soul, s.tier, Math.floor(time * 6 + s.ph) % 3) : SP.soult(s.tier, Math.floor(time * 6 + s.ph) % 3), fy = y - s.h + (s.st === 'float' ? Math.sin(time * 2 + s.ph) * 1.5 : 0);
      if (s.st === 'float') { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(Math.round(x - camX - 2), Math.round(y - camY), 4, 1); }
      glow(x - camX, fy - camY, s.pat ? 9 : s.sp >= 0 ? 7 : s.tier ? 6 : 4, s.pat ? '#ff7a5a' : s.sp >= 0 ? '#e0a0ff' : SP.SOUL_PAL[s.tier].Q, (s.pat ? 0.5 : s.sp >= 0 ? 0.4 : 0.25) * s.a);
      g.globalAlpha = s.a; const sc = s.scale || 1;
      g.drawImage(img, Math.round(x - camX - img.width * sc / 2), Math.round(fy - camY - img.height * sc / 2), Math.round(img.width * sc), Math.round(img.height * sc)); g.globalAlpha = 1;
    } }); }
    for (const gh of ghosts) list.push({ y: gh.y, f: () => { const bx = Math.round(gh.x - camX), by = Math.round(gh.y - camY + Math.sin(gh.t * 3) * 2);
      const fa = Math.min(1, gh.t / 0.5);   // 나타날 때 서서히
      if (gh.pr && lay && lay.pr) { drawPrGhost(gh, bx, by, fa); return; }
      glow(bx, by - 8, 9, gh.gold ? '#ffd34a' : '#b070ff', (gh.gold ? 0.45 : 0.3) * fa); g.globalAlpha = 0.92 * fa;
      const im = SP.wraitht(Math.floor(gh.t * 3)); g.drawImage(gh.v < 0 ? flipOf(im) : im, bx - 6, by - 16); g.globalAlpha = 1;
      if (gh.gold) { g.fillStyle = '#ffd34a'; g.fillRect(bx - 1, by - 20, 3, 1); g.fillRect(bx, by - 21, 1, 3); } } });
    if (wraith) list.push({ y: wraith.y + 20, f: () => {
      const img = wrImg(Math.floor(wraith.t * 3)), y = wraith.y + Math.sin(wraith.t * 2) * 3, wx = wraith.x - camX, wy = y - camY;
      g.globalAlpha = wraith.dead ? Math.max(0, wraith.fade / 0.6) : Math.min(1, wraith.t * 2) * (0.85 + Math.sin(wraith.t * 9) * 0.1);
      glow(wx, wy, 10, '#ff2e4a', 0.14);
      g.drawImage(img, Math.round(wx - img.width / 2 + (wraith.flash ? rnd(-1, 1) : 0)), Math.round(wy - img.height / 2));
      if (wraith.flash) { g.globalAlpha = wraith.flash * 3; g.globalCompositeOperation = 'lighter'; g.drawImage(img, Math.round(wx - img.width / 2), Math.round(wy - img.height / 2)); g.globalCompositeOperation = 'source-over'; }
      g.globalAlpha = 1;
      if (!wraith.dead) { const bw = 16, bx = Math.round(wx - bw / 2), by = Math.round(wy - img.height / 2 - 5); g.fillStyle = '#0f0c18'; g.fillRect(bx - 1, by - 1, bw + 2, 4); g.fillStyle = '#4a1020'; g.fillRect(bx, by, bw, 2); g.fillStyle = '#ff3a5a'; g.fillRect(bx, by, Math.round(bw * wraith.hp / wraith.max), 2); }
    } });
    for (const p of tal) if (vis(p.x, p.y)) list.push({ y: p.y - 0.5, f: () => talDraw(p) });   // 흩날리는 부적
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
    // 목적지 고리
    if (reaper.manual) { const mx = reaper.manual.x - camX, my = reaper.manual.y - camY, rr = 5 + Math.sin(time * 8); g.fillStyle = 'rgba(255,224,138,0.9)'; for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; g.fillRect(Math.round(mx + Math.cos(a) * rr), Math.round(my + Math.sin(a) * rr * 0.5), 1, 1); } }
    // 밤 분위기 + 불빛
    g.fillStyle = lay && lay.grade ? lay.grade : 'rgba(10,8,40,0.12)'; g.fillRect(0, 0, W, H);
    for (const l of lanterns) if (vis(l.x, l.y)) glow(l.x - camX, l.y - camY, l.r + Math.round(Math.sin(time * 6 + l.x) * 0.8), l.col, l.a);
    if (!flies.length) for (let i = 0; i < 24; i++) flies.push({ x: rnd(0, MW), y: rnd(0, MH), ph: rnd(0, 6), sp: rnd(0.3, 0.8) });
    for (const f of flies) { f.x += Math.sin(time * f.sp + f.ph) * 0.12; f.y += Math.cos(time * f.sp * 1.3 + f.ph) * 0.08; if (!vis(f.x, f.y, 2)) continue; const k = Math.sin(time * 2.2 + f.ph * 3); if (k > 0.1) { g.fillStyle = k > 0.7 ? '#fffbb0' : '#c8e870'; g.fillRect(Math.round(f.x - camX), Math.round(f.y - camY), 1, 1); } }
    if (lay) ambDraw();
    for (const p of parts) { if (!vis(p.x, p.y, 2)) continue; g.globalAlpha = Math.min(1, p.life / p.max * 1.5); g.fillStyle = p.col; g.fillRect(Math.round(p.x - camX), Math.round(p.y - camY), 1, 1); }
    g.globalAlpha = 1;
    if (lay) vignette();
    if (cfg.parade && lay && lay.pr) { g.fillStyle = lay.pr.tint; g.fillRect(0, 0, W, H); prSky(); }
    else if (cfg.parade) { g.fillStyle = 'rgba(90,30,140,0.14)'; g.fillRect(0, 0, W, H); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  let last = 0;
  function loop(ts) { const dt = Math.min(0.1, (ts - last) / 1000 || 0); last = ts; update(dt); render(); hooks.tick && hooks.tick(dt); requestAnimationFrame(loop); }
  // ---------- 입력: 끌어서 둘러보기 · 탭 ----------
  let drag = null, joy = null;   // joy: 탑 이동 조이스틱 (누른 곳이 가운데)
  function officeTap(x, y) {
    const placed = hooks.decorPlaced ? hooks.decorPlaced() : [];
    if (edit) {
      const gx = Math.floor(x / G), gy = Math.floor(y / G);
      if (ghost) { const d = Decor.D(ghost), sn = snapChair(ghost, { gx: Math.round(gx - (d.fw - 1) / 2), gy: d.wall ? Math.round(gy - (d.fh - 1) / 2) : gy - d.fh + 1 }), cx = sn.gx, cy = sn.gy; hover = { gx: cx, gy: cy, ignore: hover && hover.ignore }; hooks.decorTap && hooks.decorTap(cx, cy, decoFits(ghost, cx, cy, hover.ignore)); return; }
      { const i = decoHitAt(x, y); if (i >= 0) hooks.decorPick && hooks.decorPick(i); }
      return;
    }
    // (결재는 아래 '결재' 버튼으로만: 책상을 눌러도 결재 창이 뜨지 않게 해서 의자와 겹치지 않음)
    // 앉을 자리 (책상 · 방석 · 옥좌)
    for (const st of mySeats()) { const box = st.desk ? { x: st.x - 12, y: st.y - 18, w: 24, h: 26 } : { x: st.r.x - 2, y: st.r.y - (Decor.D(st.id).chair ? 22 : 8), w: st.r.w + 4, h: st.r.h + (Decor.D(st.id).chair ? 26 : 10) }; if (x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h) { if (me.sit && me.sit.x === st.x && me.sit.y === st.y) return; const from = me.sit; if (from) { me.x = from.x; me.y = from.desk ? officeData.desk.y + 14 : from.y + 4; } me.sit = null; me.walk = true; me.tx = st.x; me.ty = st.desk ? officeData.desk.y + 14 : st.y + 2; me.goSit = st.desk ? { x: st.x, y: st.y, desk: true } : st; if (st.desk) { me.tx = st.x; } Sound.play('open'); return; } }
    // 바닥 걷기
    if (y > officeData.wallH + 6 && y < H - 2) { if (me.sit) { me.x = me.sit.desk ? me.sit.x : me.sit.x; me.y = me.sit.desk ? officeData.desk.y + 14 : me.sit.y + 4; me.sit = null; } me.walk = true; me.goSit = null; me.tx = Math.max(6, Math.min(W - 6, x)); me.ty = y; burst(x, y, '#ffe08a', 4, 12); }
  }
  // 꾸미기: 놓인 소품을 눌러 끌면 옮기고, 그냥 누르면 메뉴
  let press = null, pend = null; // pend: 놓기 전 확인을 기다리는 소품 {id, gx, gy, from}
  const toOffice = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / S, y: (e.clientY - r.top) / S }; };
  // 책상 뒤(파란 칸)에 놓는 의자는 책상 가운데에 딱 맞춘다
  function snapChair(id, c) { const d = Decor.D(id); if (!d.seat || !officeData) return c; const r = decoRect(id, c.gx, c.gy), b = officeData.chairB; if (!hit(r, { x: b.x, y: b.y - 6, w: b.w, h: b.h + 10 })) return c; return { gx: (officeData.desk.x - d.fw * G / 2) / G, gy: (b.y + b.h - d.fh * G) / G }; }
  const cellAt = (id, x, y) => { const d = Decor.D(id); return snapChair(id, { gx: Math.round(x / G - d.fw / 2), gy: Math.round(y / G - d.fh / 2) }); };
  // 누른 곳의 놓인 소품 (그림 실제 높이까지 · 겹치면 앞에 그려진 것)
  function decoHitAt(x, y) {
    const placed = hooks.decorPlaced ? hooks.decorPlaced() : []; let best = -1, by = -1e9;
    placed.forEach((q, i) => { const d = Decor.D(q.id), r = decoRect(q.id, q.gx, q.gy), im = Decor.img(q.id), top = d.wall ? Math.min(r.y, r.y + (r.h - im.height) / 2) : Math.min(r.y, r.y + r.h - im.height), x0 = Math.min(r.x, r.x + (r.w - im.width) / 2), x1 = Math.max(r.x + r.w, x0 + im.width);
      if (x >= x0 - 2 && x < x1 + 2 && y >= top - 2 && y < r.y + r.h + 2) { const z = (d.wall ? -1e4 : 0) + r.y + r.h; if (z > by) { by = z; best = i; } } });
    return best;
  }
  function down(e) { if (room) { roomDown(e); return; } if (office) { const p = toOffice(e);
      if (edit) {
        // 고른 소품이 있으면 화면 어디를 끌어도 그 소품이 손가락만큼 따라 움직임 (손가락에 가려지지 않게)
        if (pend) { press = { pend: true, x0: e.clientX, y0: e.clientY, gx0: Math.round(pend.gx), gy0: Math.round(pend.gy), moved: false, px: p.x, py: p.y }; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); return; }
        const i = decoHitAt(p.x, p.y); if (i >= 0) { const q = hooks.decorPlaced()[i]; press = { i, id: q.id, x0: e.clientX, y0: e.clientY, gx0: q.gx, gy0: q.gy, moved: false }; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); } return; }
      officeTap(p.x, p.y); return; } if (arena) { tap(e); return; } drag = { x: e.clientX, y: e.clientY, cx: camX, cy: camY, moved: false }; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); }
  function move(e) {
    if (room) { roomMove(e); return; }
    if (joy && arena && tw && e.pointerId === joy.id) { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / S + camX, y = (e.clientY - r.top) / S + camY, dx = x - joy.bx, dy = y - joy.by, d = Math.hypot(dx, dy), R0 = 16, k = d > R0 ? R0 / d : 1; joy.kx = dx * k; joy.ky = dy * k; joy.vx = joy.kx / R0; joy.vy = joy.ky / R0; return; }
    if (office && press) { if (!press.moved && Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > 6) { press.moved = true; if (!press.pend) { pend = { id: press.id, gx: press.gx0, gy: press.gy0, from: press.i }; press.pend = true; press.gx0 = Math.round(press.gx0); press.gy0 = Math.round(press.gy0); hooks.decorLift && hooks.decorLift(); } hooks.pendMoved && hooks.pendMoved(); }
      if (press.moved && pend) { const d = Decor.D(pend.id), c = snapChair(pend.id, { gx: Math.max(0, Math.min(Math.floor(W / G) - d.fw, press.gx0 + Math.round((e.clientX - press.x0) / S / G))), gy: Math.max(0, Math.min(Math.floor(H / G) - d.fh, press.gy0 + Math.round((e.clientY - press.y0) / S / G))) }); pend.gx = c.gx; pend.gy = c.gy; } return; }
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) > 6) drag.moved = true; if (drag.moved) { camX = drag.cx - dx / S; camY = drag.cy - dy / S; follow = false; followAt = time + 6; } }
  function up(e) {
    if (room) { roomUp(e); return; }
    if (joy) { if (e.pointerId === joy.id) joy = null; return; }   // 조이스틱 손가락을 뗄 때만 멈춤
    if (office && press) { const pr = press; press = null;
      if (pr.pend) { if (!pr.moved && pend) { const r = decoRect(pend.id, pend.gx, pend.gy), im = Decor.img(pend.id), inItem = pr.px >= r.x - 3 && pr.px < r.x + r.w + 3 && pr.py >= Math.min(r.y, r.y + r.h - im.height) - 3 && pr.py < r.y + r.h + 3;
          if (!inItem) { const c = cellAt(pend.id, pr.px, pr.py + (Decor.D(pend.id).wall ? 0 : -Decor.D(pend.id).fh * G / 2 + 2)); pend.gx = c.gx; pend.gy = c.gy; } }   // 빈 곳을 누르면 그 자리로 옮김
        hooks.pendMoved && hooks.pendMoved(true); }
      else if (!pr.moved) hooks.decorPick && hooks.decorPick(pr.i); return; }
    if (arena || office) return; const d = drag; drag = null; if (d && !d.moved) tap(e); }
  function tap(e) {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / S + camX, y = (e.clientY - r.top) / S + camY;
    if (arena && tw) {
      const sp = scr(x, y);
      const m = imps.find(q => Math.abs(x - q.x) < 9 && Math.abs(y - q.y) < 10); if (m) { m.dead = 1; for (let k = 0; k < 6; k++) parts.push({ x: m.x, y: m.y, vx: rnd(-30, 30), vy: rnd(-30, 10), life: 0.4, max: 0.4, col: '#ff8a9a', g: 40 }); hooks.impTap && hooks.impTap(sp.x, sp.y); return; }
      const L = tw.loot.find(q => Math.abs(x - q.x) < 10 && Math.abs(y - q.y) < 11); if (L) { L.got = 1; for (let k = 0; k < 8; k++) parts.push({ x: L.x, y: L.y, vx: rnd(-40, 40), vy: rnd(-50, 0), life: 0.5, max: 0.5, col: '#ffd34a', g: 60 }); hooks.twLoot && hooks.twLoot(sp.x, sp.y); return; }
      if (weak && weak.sx != null && Math.abs(x - weak.sx) < 9 && Math.abs(y - weak.sy) < 10) { const f = weak.on; weak = null; weakT = rnd(1.4, 2.6); hooks.twTap && hooks.twTap(tw.foes.indexOf(f), true, sp.x, sp.y); return; }
      const f = tw.foes.find(q => !q.dead && q.w && Math.abs(x - q.x) < q.w * 0.5 + 3 && y > q.sy - q.h - 3 && y < q.sy + 3); if (f) { hooks.twTap && hooks.twTap(tw.foes.indexOf(f), false, sp.x, sp.y); return; }
      if (joy) return;   // 조이스틱을 쥔 채 다른 손가락으로 바닥을 누르면 무시
      joy = { bx: x, by: y, vx: 0, vy: 0, kx: 0, ky: 0, id: e.pointerId }; reaper.tx = null; try { cv.setPointerCapture(e.pointerId); } catch (_) {} return;   // 빈 바닥: 조이스틱
    }
    if (arena) {
      const m = imps.find(q => Math.abs(x - q.x) < 9 && Math.abs(y - q.y) < 10); if (m) { m.dead = 1; for (let k = 0; k < 6; k++) parts.push({ x: m.x, y: m.y, vx: rnd(-30, 30), vy: rnd(-30, 10), life: 0.4, max: 0.4, col: '#ff8a9a', g: 40 }); const sp = scr(x, y); hooks.impTap && hooks.impTap(sp.x, sp.y); return; }
      if (weak && wraith && !wraith.dead) { const wy = wraith.y + Math.sin(wraith.t * 2) * 3 + weak.dy; if (Math.abs(x - (wraith.x + weak.dx)) < 9 && Math.abs(y - wy) < 10) { weak = null; weakT = rnd(1.4, 2.6); const sp = scr(x, y); hooks.weakTap && hooks.weakTap(sp.x, sp.y); return; } }
      const R = foe && foe.boss ? 34 : 22;
      if (wraith && !wraith.dead && Math.abs(x - wraith.x) < R && Math.abs(y - wraith.y) < R + 2) { const sp = scr(x, y); hooks.wraithTap && hooks.wraithTap(sp.x, sp.y); } return;
    }
    if (wraith && !wraith.dead && Math.abs(x - wraith.x) < 10 && Math.abs(y - wraith.y) < 12) { const sp = scr(x, y); hooks.wraithTap && hooks.wraithTap(sp.x, sp.y); return; }
    if (cfg.parade) { // 백귀야행: 귀신 → 혼령 순으로 가까운 것을 잡고, 빈 곳을 눌러도 걷지 않는다
      let gb = null, gd = 15; for (const gh of ghosts) { const d = Math.hypot(gh.x - x, gh.y - 8 - y); if (d < gd) { gd = d; gb = gh; } }
      if (gb) { gb.dead = true; burst(gb.x, gb.y - 8, gb.gold ? '#ffd34a' : '#c890ff', 22, 45); burst(gb.x, gb.y - 8, '#ffffff', 10, 30); shake = Math.max(shake, 1.2); const sp = scr(gb.x, gb.y - 10); hooks.ghostTap && hooks.ghostTap(sp.x, sp.y, gb.gold); return; }
      // 행렬 동안에는 귀신만 잡히고 그 밖의 것(혼령 · 사람 · 건물 · 꽃밭 · 소품)은 눌리지 않음
      burst(x, y, '#c9b6ff', 4, 14); return;
    }
    if (xmas) for (const n of NPCS) { if (n.cond !== 'xmas') continue; const hw = n.id === 'deer' ? 24 : 12; if (Math.abs(x - n.x) < hw && y > n.y - 26 && y < n.y + 6) { hooks.poi && hooks.poi(n.id); return; } }   // 산타 · 썰매 · 순록: 그림 전체를 넉넉히 눌리게
    if (ny) for (const n of NPCS) { if (n.cond !== 'ny') continue; if (Math.abs(x - n.x) < 18 && y > n.y - 24 && y < n.y + 6) { hooks.poi && hooks.poi(n.id); return; } }   // 떡국상: 상 전체를 넉넉히
    for (const n of NPCS) if (n.rn && Math.abs(x - n.x) < 8 && y > n.y - 22 && y < n.y + 4) { hooks.poi && hooks.poi('rnpc', { name: n.rn.name, line: n.rn.line, img: rnImg(n.rn.who, 0), k: n.rn.k, key: n.rn.key }); return; }   // 지역 사람: 말만 걸기
    for (const n of NPCS) { if (n.cond === 'merchant' && !cfg.merchant) continue; if (n.rn) continue; if (n.cond === 'xmas' || n.cond === 'ny') continue; if (Math.abs(x - n.x) < 7 && y > n.y - 20 && y < n.y + 3) { hooks.poi && hooks.poi(n.id === 'gob' ? 'merchant' : n.id); return; } }
    // 반짝이는(받을 수 있는) 나무 · 항아리 · 장승은 주변 혼령보다 먼저 눌림 (혼령이 많으면 소품이 안 눌리던 문제)
    for (let k = objs.length - 1; k >= 0; k--) { const o = objs[k]; if (o.prop && hooks.propReady && hooks.propReady(o.key) && x > o.x - 5 && x < o.x + o.img.width + 5 && y > o.y - 8 && y < o.base + 6) { const lamps = objs.filter(q => q.prop === 'lamp'); hooks.poi && hooks.poi('prop', { kind: o.prop, key: o.key, x: (o.x + o.img.width / 2 - camX) * S, y: (o.y - camY) * S, wx: o.x + o.img.width / 2, wy: o.base, lampsAll: lamps.length, lampsLit: lamps.filter(q => !hooks.propReady(q.key)).length }); if (o.prop === 'tree') { shake = Math.max(shake, 1); for (let i = 0; i < 6; i++) parts.push({ x: o.x + rnd(4, o.img.width - 4), y: o.y + rnd(4, 12), vx: rnd(-6, 6), vy: rnd(-4, 4), life: 0.8, max: 0.8, col: '#6aa84a', g: 30 }); } return; } }
    let best = null, bd = cfg.parade ? 18 : 10;
    for (const s of souls) if (s.st === 'float') { const d = Math.hypot(s.x - x, s.y - s.h - y); if (d < bd) { bd = d; best = s; } }
    if (best) { if (best.who && best.who.target === best) best.who.target = null; const tp = { face: 1, tap: true }; Object.defineProperty(tp, 'x', { get: () => reaper.x }); Object.defineProperty(tp, 'y', { get: () => reaper.y }); best.who = tp; best.st = 'pull'; best.t = 0; best.sx = best.x; best.sy = best.y - best.h; best.dur = 0.35; Sound.play('tap'); return; }
    for (let i = 0; i < PLOTS.length; i++) { const p = PLOTS[i]; if (Math.abs(x - p.x) < 9 && y > p.y - 16 && y < p.y + 2) { hooks.poi && hooks.poi('plot', i); return; } }
    for (const p of POIS) if (p.id !== 'garden' && p.id !== 'stall' && x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) { if (p.id === 'stall' && cfg.merchant) { hooks.poi && hooks.poi('merchant'); return; } hooks.poi && hooks.poi(p.id); return; }
    { const cl = hooks.clue ? hooks.clue() : -1; if (cl >= 0) { const p = clueSpot(cl); if (Math.abs(x - p.x) < 9 && y > p.y - 14 && y < p.y + 4) { burst(p.x, p.y - 6, '#c8ecff', 24, 40); hooks.poi && hooks.poi('clue'); return; } } }
    for (let k = objs.length - 1; k >= 0; k--) { const o = objs[k]; if (o.prop && x > o.x - 2 && x < o.x + o.img.width + 2 && y > o.y && y < o.base + 4) { const lamps = objs.filter(q => q.prop === 'lamp'); hooks.poi && hooks.poi('prop', { kind: o.prop, key: o.key, x: (o.x + o.img.width / 2 - camX) * S, y: (o.y - camY) * S, wx: o.x + o.img.width / 2, wy: o.base, lampsAll: lamps.length, lampsLit: lamps.filter(q => hooks.propReady && !hooks.propReady(q.key)).length }); if (o.prop === 'tree') { shake = Math.max(shake, 1); for (let i = 0; i < 6; i++) parts.push({ x: o.x + rnd(4, o.img.width - 4), y: o.y + rnd(4, 12), vx: rnd(-6, 6), vy: rnd(-4, 4), life: 0.8, max: 0.8, col: '#6aa84a', g: 30 }); } return; } }
    if (cfg.parade) { burst(x, y, '#c9b6ff', 4, 14); return; }
    // 지역 랜드마크: 걸을 수 없는 곳(그림 위)을 누르면 이름 · 설명 (지역 도감에 오름)
    if (lay && lay.lmName) for (let k = objs.length - 1; k >= 0; k--) { const o = objs[k]; if (o.lmk && x > o.x && x < o.x + o.img.width && y > o.y && y < o.base && (!walkable(x, y) || y < o.base - 12)) { hooks.poi && hooks.poi('rlm', { key: o.lmk }); return; } }
    if (walkable(x, y) && !fishing) { reaper.manual = { x, y }; follow = true; Sound.play('open'); hooks.moved && hooks.moved(); return; }
    burst(x, y, '#c9b6ff', 5, 18);
  }
  return {
    init(canvas, h) {
      cv = canvas; g = cv.getContext('2d'); hooks = h || {};
      resize(); camX = reaper.x - W / 2; camY = reaper.y - H / 2;
      window.addEventListener('resize', resize);
      if (window.ResizeObserver) { let lw = 0, lh = 0; new ResizeObserver(() => { const r = cv.getBoundingClientRect(); if (Math.abs(r.width - lw) > 2 || Math.abs(r.height - lh) > 2) { lw = r.width; lh = r.height; resize(); } }).observe(cv); }
      cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { drag = null; if (!joy || e.pointerId === joy.id) joy = null; });
      requestAnimationFrame(loop);
    },
    resize,
    setXmas(on) { on = !!on; if (on !== xmas) { xmas = on; if (groundC) build(); } },
    setNy(on) { ny = !!on; },
    // 지역 도감 그림: w 세계 · i 지역 · kind 'w' 원귀 / 'n' 지역 사람(k 번째) / 'lm' 첫 랜드마크 (그 지역을 그리지 않아도 따로 만듦)
    rdexArt(w, i, kind, k) {
      const L0 = WORLDS[w] && WORLDS[w][i]; if (!L0) return null; const ck = 'rx' + w + '_' + i + kind + (k || 0); if (wrCache[ck]) return wrCache[ck];
      let c = null;
      if (kind === 'w') c = wr2Img(L0.wv, 0);
      else if (kind === 'n') { const n = L0.npcs[k]; c = n ? rnImg(n[0], 0) : null; }
      else if (kind === 'lm' && L0.lm && L0.lm[0]) {
        const sv = [lay, objs, lanterns, emit]; lay = Object.assign({}, REGIONS[i], L0); objs = []; lanterns = []; emit = [];
        try { const [t, x, y, f] = L0.lm[0]; LM[t](x, y, f);
          if (objs.length) { const x0 = Math.min(...objs.map(o => o.x)), y0 = Math.min(...objs.map(o => o.y)), x1 = Math.max(...objs.map(o => o.x + o.img.width)), y1 = Math.max(...objs.map(o => o.y + o.img.height));
            c = document.createElement('canvas'); c.width = Math.ceil(x1 - x0); c.height = Math.ceil(y1 - y0); const x2 = c.getContext('2d'); objs.forEach(o => x2.drawImage(o.img, Math.round(o.x - x0), Math.round(o.y - y0))); }
        } catch (e) { c = null; } finally { [lay, objs, lanterns, emit] = sv; }
      }
      return c ? (wrCache[ck] = c) : null;
    },
    rdexHere: () => (lay && lay.key) || null,
    wrName: v => WR2_NAME[v] || '',
    setRegion(i) { const n = Math.max(0, Math.min(REGIONS.length - 1, i)), L = layFor(n); if (n !== region || L !== lay || !groundC) { region = n; lay = L; build(); } },
    setKind(k) { kind = k; }, setRank(r) { rank = r; }, setRoomRank(r) { roomRk = r; }, setReborn(n) { rbTier = n || 0; const L = layFor(region); if (L !== lay) { lay = L; if (groundC) build(); } }, rbDraw(ctx, x, y, h, t, tm, layer) { // 다른 캔버스(윤회 미리보기)에 윤회 이펙트 그리기. layer: 'under' 캐릭터 뒤 · 'over' 앞
      const sv = [g, camX, camY, rbTier, time]; g = ctx; camX = 0; camY = 0; rbTier = t; time = tm;
      try { if (layer === 'under') rbUnder({ x, y }, h); else { const k = Math.min(t, 5); if (k) rbOrbs(x, y, h, k, false);
        if (k >= 4) for (let i = 0; i < (k >= 5 ? 3 : 4); i++) { const life = (tm * 0.8 + i * 0.29) % 1; g.globalAlpha = 1 - life; g.fillStyle = k >= 5 ? '#fff4c8' : (i % 2 ? '#ffb04a' : '#ff6a5a'); g.fillRect(Math.round(x + Math.sin(i * 7.3) * 6), Math.round(y - h * 0.2 - life * 16), 1, 1); } g.globalAlpha = 1; }
      } finally { [g, camX, camY, rbTier, time] = sv; } }, rbFx: (u, h) => { rbUnder(u, h); rbOver(u, h); }, setRankFx(t) { rfx = t; }, me: () => ({ x: (reaper.x - camX) * S, y: (reaper.y - camY) * S }), setPet(p) { petData = p; },
    pillar() { for (let i = 0; i < 60; i++) parts.push({ x: reaper.x + rnd(-5, 5), y: reaper.y - rnd(0, 30), vx: rnd(-4, 4), vy: -rnd(20, 50), life: rnd(0.8, 1.6), max: 1.6, col: Math.random() < 0.6 ? '#ffd34a' : '#ffffff', g: 0 }); follow = true; },
    config(c) { Object.assign(cfg, c); },
    enterArena() { arena = true; saved = { x: reaper.x, y: reaper.y }; arenaC = bakeArena(); reaper.x = W / 2; reaper.y = Math.round(H * 0.79); reaper.manual = null; reaper.target = null; if (pet) { pet.x = reaper.x - 16; pet.y = reaper.y; } parts = []; fade = 1; camX = 0; camY = 0; },
    exitArena() { if (!arena) return; arena = false; foe = null; tw = null; imps = []; weak = null; reaper.tx = null; if (saved) { reaper.x = saved.x; reaper.y = saved.y; } reaper.st = 'idle'; reaper.dir = 'down'; wraith = null; follow = true; camX = reaper.x - W / 2; camY = reaper.y - H / 2; },
    inArena: () => arena || office || !!room,
    enterRoom(k) { room = k === 'hell' ? 'hell' : 'mountain'; roomD = room === 'hell' ? bakeHell(Math.max(W, 180)) : bakeMountain(Math.max(W, 180)); rme = { x: roomD.start.x, y: roomD.start.y, ft: 0, walk: false, dir: 'up', face: 1 }; roomCamY = roomD.h - H; roomFollow = true; roomWalk = (roomD.walkers || []).map(o => Object.assign({}, o, { t: rnd(0, 2), ft: rnd(0, 3), st: 'idle', face: Math.random() < 0.5 ? -1 : 1 })); roomThings = []; fade = 1; parts = []; roomDrag = null; },
    exitRoom() { if (!room) return; room = null; roomD = null; rme = null; roomDrag = null; parts = []; fade = 1; follow = true; },
    inRoom: () => room,
    roomNeed: k => ROOM_NEED[k] || 0,
    roomMe() { return rme ? { x: Math.round(rme.x), y: Math.round(rme.y), walk: rme.walk, ok: walkOk(rme.x, rme.y) } : null; },
    roomMed(on) { if (!rme) return; rme.med = !!on; if (on && roomD && roomD.fall) { roomGo(roomD.fall.x - 2, roomD.fall.y1 + 42); } },   // 명상: 폭포 앞 연못가로 걸어가 폭포를 바라보고 앉음
    roomLookAt(kind, i) { if (!roomD) return; const p = kind === 'npc' ? (roomD.npcs || []).find(q => q.id === i) : thingPos({ kind, i }); if (p) { roomCamY = Math.max(0, Math.min(roomD.h - H, p.y - H * 0.55)); roomFollow = false; } },
    roomFocus(kind) { if (!roomD) return; const n = (roomD.npcs || []).find(q => q.id === kind); if (n) { roomCamY = Math.max(0, Math.min(roomD.h - H, n.y - H * 0.6)); roomFollow = false; } },
    roomPos(kind, i) { if (!roomD) return null; const p = kind === 'npc' ? (roomD.npcs || []).find(q => q.id === i) : thingPos({ kind, i }); return p ? { x: (p.x + Math.round((W - roomD.c.width) / 2)) * S, y: (p.y + (kind === 'prisoner' ? 14 : 0) - roomCamY) * S } : null; },
    roomNames() { if (!room || !roomD) return []; const ox = Math.round((W - roomD.c.width) / 2), top = roomTopOpen(); return (roomD.npcs || []).filter(n => n.y >= top).map(n => ({ id: n.id, name: n.name, x: (n.x + ox) * S, y: (n.y - 24 - roomCamY) * S })).filter(n => n.y > 40 && n.y < H * S); },
    roomSigns() { if (!room || !roomD) return []; const out = []; for (const z of roomD.zones) { if (roomOpen(z)) continue; const y = (z.y1 - 22 - roomCamY) * S; out.push({ need: z.need, key: z.key, x: W / 2 * S, y, vis: y > -20 && y < H * S + 20 }); } return out; },
    enterOffice(t, v) { office = true; visit = v || null; officeTier = Math.max(0, Math.min(8, t)); officeData = bakeOffice(officeTier, W, H); fade = 1; parts = [];
      staff = officeData.seats.map((p, k) => ({ x: p.x, y: p.y, sx: p.x, sy: p.y, ft: rnd(0, 3), t: rnd(2, 8), walk: false, dir: 'up', judge: officeTier >= 5 && k < 2 }));
      { const ch = visit ? null : seatSpots().find(q => q.atDesk || q.desk); me = { x: officeData.desk.x, y: visit ? H - 26 : officeData.desk.y + 16, ft: 0, walk: false, dir: 'up', face: 1, sit: ch }; } edit = false; ghost = null; },
    exitOffice() { office = false; follow = true; edit = false; ghost = null; visit = null; },
    inVisit: () => !!visit,
    officeDragAt(cx, cy, id) { const r = cv.getBoundingClientRect(); if (!office || !edit || cx < r.left || cx > r.right || cy < r.top || cy > r.bottom || document.elementFromPoint(cx, cy) !== cv) { hover = null; return null; } const x = (cx - r.left) / S, y = (cy - r.top) / S, c = cellAt(id, x, y); ghost = id; hover = { gx: c.gx, gy: c.gy }; return { gx: c.gx, gy: c.gy, ok: decoFits(id, c.gx, c.gy) }; },
    officeDragEnd() { ghost = null; hover = null; },
    officePend(id, gx, gy, from) { pend = { id, gx, gy, from: from == null ? null : from }; ghost = null; hover = null; },
    officePendClear() { pend = null; },
    officePendInfo() { if (!pend) return null; const r = decoRect(pend.id, pend.gx, pend.gy), c = cv.getBoundingClientRect(); return { id: pend.id, gx: pend.gx, gy: pend.gy, from: pend.from, ok: decoFits(pend.id, pend.gx, pend.gy, pend.from), x: c.left + (r.x + r.w / 2) * S, top: c.top + (r.y - (r.wall ? 0 : Decor.img(pend.id).height - r.h)) * S, bottom: c.top + (r.y + r.h) * S }; },
    // 눌러서 고른 소품: 화면 가운데 근처의 빈자리 찾기
    officeFreeSpot(id) { const d = Decor.D(id), cx = W / 2 / G, cy = d.wall ? officeData.wallH / 2 / G : (officeData.wallH + (H - insetB - officeData.wallH) * 0.5) / G; let best = null, bd = 1e9; for (let gy = 0; gy < H / G; gy++) for (let gx = 0; gx < W / G; gx++) { if (!decoFits(id, gx, gy)) continue; const dd = Math.hypot(gx + d.fw / 2 - cx, gy + d.fh / 2 - cy); if (dd < bd) { bd = dd; best = { gx, gy }; } } return best || { gx: Math.floor(cx - d.fw / 2), gy: Math.floor(cy) }; },
    officeEdit(on) { edit = !!on; ghost = null; hover = null; pend = null; press = null; },
    officeInset(px) { insetB = Math.max(0, (px || 0) / S); },
    officeGhost(id, ignore) { ghost = id; hover = ignore != null ? { gx: -99, gy: -99, ignore } : null; },
    officeFits: (id, gx, gy, ignore) => decoFits(id, gx, gy, ignore),
    officeMe: () => (me ? { x: (me.sit ? me.sit.x : me.x) * S, y: (me.sit ? me.sit.y : me.y) * S, sit: !!me.sit } : null),
    officeInfo: () => (officeData ? { wallH: officeData.wallH, W, H, S, desk: officeData.desk } : null),
    inOffice: () => office,
    officeName: t => OFFICE[Math.max(0, Math.min(8, t))].name,
    officeThumb(t, w, h) { const tt = Math.max(0, Math.min(8, t)), o = bakeOffice(tt, w, h), x2 = o.c.getContext('2d');
      o.seats.forEach((p, k) => { const im = tt >= 5 && k < 2 ? SP.tinyReaper('m', 5, 'down', 'idle', 0) : SP.minit('up', 'idle', k); x2.drawImage(im, Math.round(p.x - im.width / 2), Math.round(p.y - im.height + 1)); });
      const im = SP.tinyReaper(kind, tt, 'down', 'idle', 0); x2.drawImage(im, Math.round(o.desk.x - im.width / 2), Math.round(o.desk.y - 6 - im.height + 1)); return o.c; },
    // 탑 무대 시작: cfg = { f, zone, type, imps, weak, foes: [{ kind, id, pal, z, hp, boss, main, name, aura, shoot: { every, n, sp } }] }
    twStage(cfg) {
      if ((cfg.zone || 0) !== arenaZone || !arenaC) arenaC = bakeArena(cfg.zone || 0);
      tw = Object.assign({ shots: [], loot: [], warns: [], t: 0, rain: 0.8, lt: 0.4, cleared: 0, shield: 0, freeze: 0 }, cfg); imps = []; impT = 1.4; weak = null; weakT = 1.6; reaper.tx = null; reaper.x = W / 2; reaper.y = Math.round(H * 0.79);
      const n = tw.foes.length; tw.foes.forEach((f, i) => { f.max = f.hp; f.t = 0; f.flash = 0; f.fade = 0.5; f.x0 = n === 1 ? W / 2 : W * (0.2 + 0.6 * i / Math.max(1, n - 1)); f.x = f.x0; f.y = Math.round(H * (f.boss ? 0.52 : f.small ? rnd(0.36, 0.56) : 0.48)); if (f.small) { f.vx = rnd(-22, 22) || 12; f.vy = rnd(-10, 10); } f.cd = f.shoot ? f.shoot.every * rnd(0.5, 1) : 0; f.pc = 2.2; f.pi = 0; });
      Sound.play('wraith');
    },
    twHit(i, dmg, src) { const f = tw && tw.foes[i]; if (!f || f.dead) return false; f.hp = Math.max(0, f.hp - dmg); f.flash = 0.25; const fc = foeC(f);
      // 타격감: 맞은 쪽으로 밀림 · 하얀 불꽃 · 작은 고리 · 화면 흔들림 · 치명타(약점)는 잠깐 멈춤(히트스톱)
      { const crit = src === 'crit', side = f.x >= reaper.x ? 1 : -1, pw = crit ? 3 : src === 'tap' ? 1.4 : 1; f.kx = side * (crit ? 6 : 3) * (f.boss ? 0.5 : 1); shake = Math.max(shake, pw);
        for (let k = 0; k < (crit ? 16 : 7); k++) { const a = rnd(0, Math.PI * 2), v = rnd(30, 80) * (crit ? 1.4 : 1); parts.push({ x: fc.x + rnd(-3, 3), y: fc.y + rnd(-4, 4), vx: Math.cos(a) * v + side * 25, vy: Math.sin(a) * v * 0.7 - 10, life: 0.3, max: 0.3, col: k % 3 ? '#ffffff' : crit ? '#ffd34a' : '#ffe8a0', g: 60, big: crit && k % 2 ? 1 : 0 }); }
        chFx.push({ k: 'pop', x: fc.x, y: fc.y, t: 0, life: crit ? 0.3 : 0.18, col: crit ? '#ffd34a' : '#ffffff', sz: crit ? 1.3 : 0.6 });
        if (crit) { tw.hitstop = 0.07; chFx.push({ k: 'flash', t: 0, life: 0.12, col: '#ffffff' }); } } if ((src === 'tap' || src === 'crit') && tw.rapid > 0) { fxAdd({ k: 'xslash', x: fc.x + rnd(-5, 5), y: fc.y + rnd(-6, 6), life: 0.22 }); spray(fc.x, fc.y, 5, ['#fff070', '#ffffff'], 60, 30, 0.25); } if (src === 'auto' && tw.spirit > 0) { const q = time * 3 + Math.floor(rnd(0, 3)) * Math.PI * 2 / 3; fxAdd({ k: 'ball', x1: reaper.x + Math.cos(q) * 15, y1: reaper.y - 14 + Math.sin(q) * 8, x2: fc.x, y2: fc.y, life: 0.3, col: '#ff7a2a', arc: 12 }); } for (let k = 0; k < 5; k++) parts.push({ x: reaper.x, y: reaper.y - 14, vx: (f.x - reaper.x) * 2.4 + rnd(-8, 8), vy: (f.sy - f.h * 0.5 - reaper.y + 14) * 2.4 + rnd(-8, 8), life: 0.4, max: 0.4, col: k % 2 ? '#6fb0ff' : '#c4ecff', g: 0, big: 1 }); if (f.hp <= 0) { f.dead = 1; f.fade = 0.5; shake = f.boss ? 6 : 3; if (f.boss) tw.foes.forEach(q => { if ((q.decoy || q.add) && !q.dead) { q.dead = 1; q.fade = 0.5; } }); tw.warns = [];  for (let k = 0; k < 16; k++) parts.push({ x: f.x, y: f.sy - f.h * 0.5, vx: rnd(-60, 60), vy: rnd(-60, 30), life: 0.6, max: 0.6, col: k % 2 ? '#ffffff' : (f.aura || '#ff5a7a'), g: 60 }); return true; } return false; },
    // 자동 공격: 차사와 제일 가까운 적부터
    twAuto(dmg, foesOnly) { if (!tw) return; let f = null, bd = 1e9; tw.foes.forEach(q => { if (q.dead) return; const d = Math.hypot(q.x - reaper.x, (q.sy || q.y) - (q.h || 0) * 0.5 - (reaper.y - 8)); if (d < bd) { bd = d; f = q; } });
      const m = foesOnly ? null : imps.reduce((b, q) => { if (q.dead || q.hit) return b; const d = Math.hypot(q.x - reaper.x, q.y - (reaper.y - 8)); return d < bd ? (bd = d, q) : b; }, null);   // 쫄따구가 더 가까우면 쫄따구부터
      if (m) { m.dead = 1; hooks.impKill && hooks.impKill(); for (let k = 0; k < 6; k++) parts.push({ x: m.x, y: m.y, vx: rnd(-30, 30), vy: rnd(-30, 10), life: 0.4, max: 0.4, col: '#ff8a9a', g: 40 }); for (let k = 0; k < 3; k++) parts.push({ x: reaper.x, y: reaper.y - 14, vx: (m.x - reaper.x) * 2.4, vy: (m.y - reaper.y + 14) * 2.4, life: 0.4, max: 0.4, col: '#c4ecff', g: 0, big: 1 }); return; }
      if (f) this.twHit(tw.foes.indexOf(f), dmg, foesOnly ? 'tap' : 'auto'); },
    // 재도전 창이 떠 있는 동안 멈춤 · 다시 시작하면 탄을 지우고 잠깐 결계
    twPause(on) { if (!tw) return; tw.pause = !!on; if (!on) { tw.shots = []; tw.warns = []; imps = []; tw.shield = Math.max(tw.shield, 1.5); } },
    twInfo() { if (!tw) return null; const m = twTarget(); return { freeze: tw.freeze, shield: tw.shield, chain: tw.chain || 0, eye: tw.eye || 0, hp: tw.foes.reduce((a, q) => a + q.hp, 0), max: tw.foes.reduce((a, q) => a + q.max, 0), alive: tw.foes.filter(q => !q.dead).length, main: m ? { x: scr(m.x, m.sy - m.h * 0.5).x, y: scr(m.x, m.sy - m.h * 0.5).y } : null }; },
    fishOn() { if (!arena && !room && !office) fishStart(); },
    fishSt(st) { if (fishing) { fishing.st = st; fishing.t = 0; if (st === 'catch' || st === 'miss') { const b = fishBob(); for (let k = 0; k < (st === 'catch' ? 22 : 10); k++) parts.push({ x: b.x + rnd(-3, 3), y: b.y, vx: rnd(-26, 26), vy: -rnd(20, 55), life: 0.6, max: 0.6, col: st === 'catch' ? (k % 3 ? '#c9f2ff' : '#ffd34a') : '#8ab8ff', g: 110 }); fishing.st = 'wait'; } } },
    fishOff() { fishing = null; },
    get fishing() { return !!fishing; },
    twEnd() { tw = null; imps = []; weak = null; reaper.tx = null; joy = null; },
    // 차사 스킬: sweep 낫 휘두르기(쫄따구 · 가까운 탄 없앰, 살아 있는 적 번호를 돌려줌) · shield 결계 · freeze 시간 멈춤
    twSkill(k, sec) { if (!tw) return [];
      if (k === 'shield') { tw.shield = sec; spray(reaper.x, reaper.y - 10, 28, ['#ffffff', '#8ae8ff', '#3ab0e8'], 90, 0, 0.5); fxAdd({ k: 'hexwave', life: 0.5 }); fxAdd({ k: 'hexwave', life: 0.7, t: -0.12 }); fxAdd({ k: 'flash', col: '#8ae8ff', life: 0.25, a: 0.3 }); return []; }
      if (k === 'freeze') { tw.freeze = sec; spray(reaper.x, reaper.y - 10, 36, ['#ffffff', '#bfe4ff', '#6a9aff'], 140, 0, 0.6); tw.foes.forEach(q => { if (!q.dead) { const c = foeC(q); spray(c.x, c.y, 10, ['#ffffff', '#a8e0ff'], 50, 30, 0.5); } }); fxAdd({ k: 'freezewave', life: 0.6 }); fxAdd({ k: 'freezewave', life: 0.9, t: -0.15 }); fxAdd({ k: 'flash', col: '#ffffff', life: 0.3, a: 0.5 }); return []; }
      if (k === 'sweep') { fxAdd({ k: 'sweep', life: 0.55, a0: rnd(0, 6) }); fxAdd({ k: 'sweep', life: 0.6, a0: rnd(0, 6) + 3, t: -0.08 }); fxAdd({ k: 'flash', col: '#b8a8ff', life: 0.2, a: 0.35 }); spray(reaper.x, reaper.y - 10, 40, ['#ffffff', '#c8b8ff', '#7a5aff'], 160, 0, 0.5); tw.foes.forEach(q => { if (!q.dead) { const c = foeC(q); fxAdd({ k: 'slashhit', x: c.x, y: c.y, life: 0.35 }); spray(c.x, c.y, 12, ['#ffffff', '#c8b8ff'], 70, 40, 0.4); } }); imps.forEach(m => { m.dead = 1; hooks.impKill && hooks.impKill(); for (let i = 0; i < 4; i++) parts.push({ x: m.x, y: m.y, vx: rnd(-30, 30), vy: rnd(-30, 10), life: 0.4, max: 0.4, col: '#ff8a9a', g: 40 }); }); tw.shots = tw.shots.filter(q => Math.hypot(q.x - reaper.x, q.y - reaper.y) > 50); shake = 4;
        for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; parts.push({ x: reaper.x + Math.cos(a) * 6, y: reaper.y - 10 + Math.sin(a) * 4, vx: Math.cos(a) * 140, vy: Math.sin(a) * 70, life: 0.45, max: 0.45, col: i % 2 ? '#ffffff' : '#9ab8ff', g: 0, big: 1 }); }
        return tw.foes.map((q, i) => q.dead ? -1 : i).filter(i => i >= 0); }
      const burst = (col, n, sp) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; parts.push({ x: reaper.x, y: reaper.y - 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, life: 0.5, max: 0.5, col, g: 0, big: 1 }); } };
      if (k === 'chain') { tw.chain = sec; tw.chainT = 0; shake = 4; tw.foes.forEach(q => { if (!q.dead) { const c = foeC(q); spray(c.x, c.y, 18, ['#ffd34a', '#ffffff', '#a8a8c0'], 90, 60, 0.5); } }); fxAdd({ k: 'flash', col: '#c8c8e8', life: 0.2, a: 0.35 }); burst('#c8c8d8', 24, 90); tw.foes.forEach(q => { if (!q.dead) for (let i = 0; i < 8; i++) parts.push({ x: q.x + rnd(-8, 8), y: q.sy - q.h * rnd(0.2, 0.9), vx: 0, vy: 0, life: 0.8, max: 0.8, col: '#9a9aa8', g: 0 }); }); return []; }
      if (k === 'eye') { tw.eye = sec; tw.eyeT = 0; spray(W / 2, H * 0.24, 36, ['#ffd34a', '#fff4d0', '#ff9a1a'], 120, 0, 0.7); fxAdd({ k: 'flash', col: '#ffd34a', life: 0.3, a: 0.35 }); weak = null; weakT = 0; burst('#ffd34a', 20, 70); return []; }
      if (k === 'rapid') { tw.rapid = sec; burst('#fff070', 16, 80); spray(reaper.x, reaper.y - 10, 30, ['#fff070', '#ffffff', '#ffc020'], 130, 0, 0.35); shake = 3; fxAdd({ k: 'flash', col: '#fff070', life: 0.2, a: 0.3 }); return []; }
      if (k === 'spirit') { tw.spirit = sec; burst('#ff8a3a', 24, 60); spray(reaper.x, reaper.y - 4, 40, ['#fff070', '#ffb04a', '#ff5a1a', '#d8301a'], 90, -40, 0.7, 1); fxAdd({ k: 'flash', col: '#ff7a2a', life: 0.25, a: 0.3 }); return []; }
      if (k === 'bomb') { imps.forEach(m => { m.dead = 1; hooks.impKill && hooks.impKill(); }); tw.shots = []; tw.warns = []; shake = 6; burst('#ff6a3a', 40, 160); burst('#ffffff', 20, 100);
        let best = -1; tw.foes.forEach((q, i) => { if (!q.dead && (best < 0 || q.hp > tw.foes[best].hp)) best = i; }); if (best >= 0) { const c = foeC(tw.foes[best]); fxAdd({ k: 'boom', x: c.x, y: c.y, life: 0.6 }); fxAdd({ k: 'boom', x: c.x, y: c.y, life: 0.8, t: -0.12 }); spray(c.x, c.y, 30, ['#3a2a3a', '#5a4a5a'], 50, -20, 1.0, 1); fxAdd({ k: 'ball', x1: reaper.x, y1: reaper.y - 14, x2: c.x, y2: c.y, life: 0.12, col: '#ff7a2a', arc: 18, big: 1 }); fxAdd({ k: 'flash', col: '#ffb04a', life: 0.35, a: 0.5 }); for (let i = 0; i < 24; i++) parts.push({ x: c.x, y: c.y, vx: rnd(-90, 90), vy: rnd(-90, 40), life: 0.7, max: 0.7, col: i % 3 ? '#ff7a2a' : '#fff070', g: 90 }); } return best >= 0 ? [best] : []; }
      return []; },
    // 피해 배율 (보스 · 시간 멈춤 · 저승 사슬 · 옥 부적) — UI에서 곱해서 숫자를 띄움
    twMods(m) { if (tw) tw.mods = Object.assign(tw.mods || {}, m); },
    twMul(i) { const f = tw && tw.foes[i]; if (!f) return 1; const M = tw.mods || {}; return (M.all || 1) * (f.boss ? (M.boss || 1) : 1) * (tw.freeze > 0 ? (M.freeze || 1.5) : 1) * (tw.chain > 0 ? (M.chain || 1.3) : 1); },
    setFoe(o) { foe = o; imps = []; impT = 1.2; weak = null; weakT = 1.5; },
    spawnWraith(hp, life) { if (arena) { wraith = { x: W / 2, y: Math.round(H * (foe && foe.boss ? 0.36 : 0.4)), hp, max: hp, t: 0, life, flash: 0, boss: 1 }; weak = null; weakT = 1.5; imps = []; impT = 1.2; Sound.play('wraith'); return; } wraith = { x: Math.max(20, Math.min(MW - 20, reaper.x + rnd(-30, 30))), y: Math.max(30, reaper.y - rnd(10, 30)), hp, max: hp, t: 0, life, flash: 0 }; follow = true; Sound.play('wraith'); },
    hitWraith(dmg) { if (!wraith || wraith.dead) return false; if (arena) { for (let k = 0; k < 6; k++) { const t = k / 6; parts.push({ x: reaper.x + rnd(-2, 2), y: reaper.y - 14, vx: (wraith.x - reaper.x) * 2.4 + rnd(-8, 8), vy: (wraith.y - reaper.y + 14) * 2.4 + rnd(-8, 8), life: 0.4 - t * 0.05, max: 0.4, col: k % 2 ? '#6fb0ff' : '#c4ecff', g: 0, big: 1 }); } } wraith.hp = Math.max(0, wraith.hp - dmg); wraith.flash = 0.15; shake = Math.max(shake, 1.8); burst(wraith.x + rnd(-5, 5), wraith.y + rnd(-6, 6), '#ffffff', 7, 35); burst(wraith.x, wraith.y - 4, '#ffe8a0', 3, 20); chFx.push({ k: 'pop', x: wraith.x, y: wraith.y - 6, t: 0, life: 0.18, col: '#ffffff', sz: 0.6 }); if (wraith.hp <= 0) { wraith.dead = true; wraith.fade = 0.8; burst(wraith.x, wraith.y, '#ff6a8a', 30, 50); burst(wraith.x, wraith.y, '#ffffff', 20, 40); return true; } return false; },
    wraithAlive: () => !!(wraith && !wraith.dead), wraithHp: () => wraith ? wraith.hp : 0, wraithPos: () => wraith ? scr(wraith.x, wraith.y) : null,
    labels: () => arena || office || room ? [] : POIS.filter(p => ['office', 'stall', 'stele', 'garden', 'mtgate', 'hellgate'].includes(p.id)).map(p => ({ id: p.id, x: (p.x + p.w / 2 - camX) * S, y: (p.y - 3 - camY) * S, vis: vis(p.x + p.w / 2, p.y, 4) }))
      .concat(NPCS.map(n => ({ id: 'n_' + n.id, x: ((n.lx != null ? n.lx : n.x) - camX) * S, y: (n.y - (n.id === 'kkachi' ? 14 : 24) - camY) * S, vis: vis(n.x, n.y, 4) && !(n.cond === 'merchant' && !cfg.merchant) && !(n.cond === 'xmas' && !xmas) && !(n.cond === 'ny' && !ny) }))),
    ghostsOnScreen() { return ghosts.filter(gh => !gh.dead).map(gh => ({ x: (gh.x - camX) * S, y: (gh.y - 8 - camY) * S, gold: gh.gold })); },
    clueScreen(ch) { const p = clueSpot(ch); return { x: (p.x - camX) * S, y: (p.y - 6 - camY) * S }; },
    propsOnScreen() { return objs.filter(o => o.prop && vis(o.x + o.img.width / 2, o.base, 0)).map(o => ({ kind: o.prop, key: o.key, x: (o.x + o.img.width / 2 - camX) * S, y: (o.base - 6 - camY) * S })); },
    // 저승사자와 가장 가까운 살펴볼 수 있는(반짝이는) 소품으로 화면 이동 → 화면 좌표
    // 부적 날리기: 저승탑이면 가장 가까운 적, 아니면 원귀에게
    charmFire() { const ch = hooks.charm && hooks.charm(); if (!ch) return; let t = null;
      if (tw) { let bd = 1e9; tw.foes.forEach(q => { if (q.dead) return; const c = foeC(q), d = Math.hypot(c.x - reaper.x, c.y - reaper.y); if (d < bd) { bd = d; t = c; } }); }
      else if (wraith && !wraith.dead) t = { x: wraith.x, y: wraith.y - 10 };
      if (!t) return; const p = charmPos(); chFx.push({ k: 'shot', x1: p.x, y1: p.y, x2: t.x + rnd(-4, 4), y2: t.y + rnd(-6, 6), t: 0, life: 0.6, col: ch.col, paper: ch.paper, gi: ch.gi || 0 }); },
    // 지금 화면에 보이는, 받을 수 있는 소품 (화면 좌표)
    readyProps() { return objs.filter(o => o.prop && hooks.propReady && hooks.propReady(o.key)).map(o => ({ kind: o.prop, x: (o.x + o.img.width / 2 - camX) * S, y: ((o.y + o.base) / 2 - camY) * S })).filter(q => q.x > 0 && q.y > 0 && q.x < W * S && q.y < H * S); },
    focusProp() { const r = objs.filter(o => o.prop && hooks.propReady && hooks.propReady(o.key)).sort((a, b) => Math.hypot(a.x - reaper.x, a.base - reaper.y) - Math.hypot(b.x - reaper.x, b.base - reaper.y))[0]; if (!r) return null; const cx = r.x + r.img.width / 2; camX = cx - W / 2; camY = r.base - H / 2; follow = false; followAt = time + 8; return { x: (cx - camX) * S, y: (r.y - camY) * S }; },
    focusClue(ch) { const p = clueSpot(ch); camX = p.x - W / 2; camY = p.y - H / 2; follow = false; followAt = time + 8; },
    focus(id) { const p = POIS.find(q => q.id === id) || POIS.find(q => q.id === 'stall'); if (p) { camX = p.x + p.w / 2 - W / 2; camY = p.y + p.h / 2 - H / 2; follow = false; followAt = time + 8; } },
    burstAt(xc, yc, col, n) { burst(xc / S + camX, yc / S + camY, col, n, 40); },
    clearPat: () => { for (let i = souls.length - 1; i >= 0; i--) if (souls[i].pat) souls.splice(i, 1); },   // 이벤트가 끝나면 맵의 팥 영혼 치우기
    spawnPat, patCount: () => souls.filter(s => s.pat && s.st !== 'done').length,
    soulNear() { for (const [fx, fy] of [[0.4, 0.62], [0.3, 0.7], [0.5, 0.75], [0.35, 0.5], [0.2, 0.6]]) { const x = camX + W * fx, y = camY + H * fy; if (walkable(x, y)) { souls.push({ x, y, tier: 0, sp: -1, ph: 0, t: 0, st: 'float', who: null, a: 1, h: 9, tut: 1 }); follow = false; followAt = time + 30; return; } } },
    groundSpot() {
      for (const [dx, dy] of [[34, 10], [-34, 10], [30, -20], [-30, -20], [0, 30], [40, 30], [-40, 30]]) {
        const x = reaper.x + dx, y = reaper.y + dy, sx = x - camX, sy = y - camY;
        if (sx < 16 || sx > W - 60 || sy < 50 || sy > H - 12 || !walkable(x, y)) continue;
        if (NPCS.some(n => Math.abs(n.x - x) < 16 && Math.abs(n.y - y) < 26) || objs.some(o => x > o.x - 4 && x < o.x + o.img.width + 4 && y > o.y && y < o.base + 6)) continue;
        return { x: sx * S, y: sy * S };
      }
      return null;
    },
    nearestSoul() { let best = null, bd = 1e9; for (const s of souls) if (s.st === 'float' && s.a > 0.6) { const sx = s.x - camX, sy = s.y - s.h - camY; if (!s.tut && souls.some(q => q.tut && q.st === 'float')) continue; if (sx < 6 || sy < 30 || sx > W - 6 || sy > H - 6) continue; const d = Math.hypot(sx - W / 2, sy - H / 2); if (d < bd) { bd = d; best = { x: sx * S, y: sy * S }; } } return best; },
    get scale() { return S; },
  };
})();
