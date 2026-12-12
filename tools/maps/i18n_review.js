// 번역 전수 검토에서 나온 고침 — 용어 맞춤 규칙 + 직접 고친 문구를 i18n_data.js 맨 끝 @@REVIEW 구역에 넣음 (다시 돌려도 같은 결과)
// 사용: node tools/maps/i18n_review.js reaper/js/i18n_data.js [--dry]
const fs = require('fs'); const F = process.argv[2]; const DRY = process.argv.includes('--dry');
let src = fs.readFileSync(F, 'utf8').replace(/\/\/ @@REVIEW[\s\S]*?\/\/ @@REVIEW_END\n/, '');
const w = {}; new Function('window', src + ';window.I=I18N_DATA')(w); const D = w.I;
// 1.1.1 에 이미 있던 문구는 건드리지 않음 (새 문구만 규칙 적용)
const OLD = (() => { try { const o = {}; new Function('window', require('child_process').execSync('git show 0ef69ba:reaper/js/i18n_data.js', { maxBuffer: 1 << 28 }).toString() + ';window.I=I18N_DATA')(o); return o.I; } catch (e) { console.error('1.1.1 문구를 못 읽음 — 중단'); process.exit(1); } })();
const R = (re, to) => v => v.replace(re, to);
// [언어, 원문 조건, 바꾸기]
const RULES = [
  ['ja', /차사/, R(/教官(の)?差使/g, '教官の使者')], ['ja', /차사/, R(/差使/g, '使者')],
  ['ja', /원귀/, R(/怨鬼/g, '怨霊')], ['ja', /졸개/, R(/手下/g, '子分')], ['ja', /근무지/, R(/持ち場/g, '勤務地')],
  ['ja', /이승/, R(/現世/g, 'この世')], ['ja', /두 놈|두 마리/, R(/二匹/g, '二体')], ['ja', /달걀귀신/, R(/タマゴ鬼/g, '卵鬼')],
  ['ja', /천도/, R(/天桃/g, '仙桃')], ['ja', /특산물/, R(/特産物/g, '特産品')],
  ['ja', /연꽃등/, R(/蓮灯(?!籠)/g, '蓮灯籠')], ['ja', /^(?!.*연꽃등).*연등/, R(/蓮灯籠/g, '灯籠')],
  ['ja', /도깨비/, R(/鬼の棍棒/g, 'トッケビの棍棒')], ['ja', /도깨비/, R(/油運びの鬼/g, '油運びのトッケビ')],
  ['ja', /처녀귀신/, R(/処女鬼/g, '乙女鬼')], ['ja', /서낭나무/, R(/サンナンの木/g, '城隍の木')],
  ['ja', /별지기 어르신/, R(/星守りさま/g, '星守りのご老人')], ['ja', /서리/, R(/胥吏/g, '書吏')],
  ['ja', /한 뼘씩/, R(/ひと手ずつ/g, '少しずつ')], ['ja', /숨은 상자/, R(/隅に隠れた箱/g, '隅に隠れた宝箱')],
  ['zh', /원귀/, R(/冤鬼/g, '怨鬼')], ['zh', /^(?!.*사자).*차사/, R(/使者/g, '差使')],
  ['zh', /달걀귀신/, R(/(^|[^鸡])蛋鬼/g, '$1鸡蛋鬼')], ['zh', /몽달귀신/, R(/蒙达鬼/g, '光棍鬼')],
  ['zh', / 혼/, v => /地区之魂/.test(v) ? v : v.replace(/之魂/g, '魂')],
  ['zh', /연꽃등/, R(/莲灯/g, '荷花灯')], ['zh', /연등 혼/, R(/莲灯魂火/g, '莲灯魂')],
  ['zh', /창을? 닦|창 닦|반짝이는 창|다 닦았어요! 교관/, R(/(^|[^长])枪/g, '$1长枪')],
  ['zh', /향 연기/, R(/香烟/g, '青烟')], ['zh', /칼숲/, R(/刀林/g, '剑林')], ['zh', /무쇠 대장간/, R(/铁匠熔炉/g, '铁匠铺')],
  ['zh', /서리|접수 도장/, R(/胥吏/g, '书吏')], ['zh', /접수/, R(/受理/g, '登记')], ['zh', /처녀귀신/, R(/处女鬼/g, '姑娘鬼')],
  ['zh', /근무지/, R(/岗位/g, '工作地')], ['zh', /불티/, R(/火星/g, '火花')],
  ['en', /^(?!.*저승사자).*차사/, v => v.replace(/\bReaper\b/g, 'Envoy').replace(/\breaper\b/g, 'envoy')],
];
// 직접 고친 문구 [ja, zh, en] (null 은 그대로)
const T = require('./i18n_review_t.json');
const A = { ja: {}, zh: {}, en: {} }; let n = { ja: 0, zh: 0, en: 0 };
for (const [l, cond, fn] of RULES) for (const k in D[l]) { if (!cond.test(k) || (OLD[l] && k in OLD[l])) continue; const cur = A[l][k] != null ? A[l][k] : D[l][k]; const nv = fn(cur); if (nv !== cur) A[l][k] = nv; }
for (const k in T) ['ja', 'zh', 'en'].forEach((l, i) => { if (T[k][i] != null && D[l][k] !== T[k][i]) A[l][k] = T[k][i]; else if (T[k][i] != null) delete A[l][k]; });
for (const l in A) n[l] = Object.keys(A[l]).length;
if (DRY) { for (const l in A) for (const k in A[l]) console.log(l + '\t' + k.slice(0, 40) + '\t' + (D[l][k] || '(없음)') + '\t→\t' + A[l][k]); }
else fs.writeFileSync(F, src.replace(/\n*$/, '\n') + '// @@REVIEW 번역 전수 검토 고침 (tools/maps/i18n_review.js 가 만듦)\n;(function(){var A=' + JSON.stringify(A) + ';for(var l in A)if(I18N_DATA[l])for(var k in A[l])I18N_DATA[l][k]=A[l][k];})();\n// @@REVIEW_END\n');
console.log('고친 수', JSON.stringify(n));
