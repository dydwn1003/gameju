// cordova-plugin-purchase (안드로이드): 상품 정보를 20개씩 나눠서 물어보게 고침
// 구글은 한 번에 많은 상품을 물으면 일부를 빼고 돌려줄 수 있어서, 상품이 20개를 넘은 1.0.9부터 시왕 패키지가 '스토어에서 찾지 못함'이 됨
// npm ci / npm install 뒤에 자동으로 실행됨 (package.json 의 postinstall) · 여러 번 실행해도 안전
const fs = require('fs'), path = require('path');
const f = path.join(__dirname, 'node_modules/cordova-plugin-purchase/src/android/cc/fovea/PurchasePlugin.java');
if (!fs.existsSync(f)) { console.log('patch-purchase: plugin not found, skip'); process.exit(0); }
let s = fs.readFileSync(f, 'utf8');
if (s.includes('REAPER_CHUNK')) { console.log('patch-purchase: already patched'); process.exit(0); }
const rep = (a, b) => { if (!s.includes(a)) { console.error('patch-purchase: pattern not found:\n' + a); process.exit(1); } s = s.replace(a, b); };
rep(`    final int nRequests =
      (subsProductIds.size() > 0 ? 1 : 0)
      + (inAppProductIds.size() > 0 ? 1 : 0);`,
`    final int REAPER_CHUNK = 20; // 20개씩 나눠서 질의
    final int nRequests =
      (subsProductIds.size() + REAPER_CHUNK - 1) / REAPER_CHUNK
      + (inAppProductIds.size() + REAPER_CHUNK - 1) / REAPER_CHUNK;`);
rep(`      queryProductDetailsAsync(subsList, queryListener);`,
`      for (int i = 0; i < subsList.size(); i += REAPER_CHUNK) queryProductDetailsAsync(new ArrayList<Product>(subsList.subList(i, Math.min(i + REAPER_CHUNK, subsList.size()))), queryListener);`);
rep(`      queryProductDetailsAsync(inAppList, queryListener);`,
`      for (int i = 0; i < inAppList.size(); i += REAPER_CHUNK) queryProductDetailsAsync(new ArrayList<Product>(inAppList.subList(i, Math.min(i + REAPER_CHUNK, inAppList.size()))), queryListener);`);
fs.writeFileSync(f, s);
console.log('patch-purchase: patched');
