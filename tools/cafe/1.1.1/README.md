# 네이버 카페 1.1.1 공지 이미지

1. 테스트 페이지(game.html, 테스트 패널 포함)를 이 폴더에 둔다. 예전 game.html 이 있으면 `python3 patch.py 옛game.html game.html` 로 현재 저장소 js 로 갈아 끼운다.
2. `node cap.js` → `shots/*.png` (405×720 ×2, 모달 위치는 `shots/*.json`). 테스트 패널·AD·토스트는 CSS 로 숨김. `cap.js shop` 만 유료 상품 표시.
3. 글꼴 `Galmuri11.ttf`, `Galmuri11-Bold.ttf`, 아이콘 `icon.png` 를 옆에 두고 `python3 compose.py <출력폴더>` → 가로 860px JPG 6장 (00 헤더 · 01 전설 출몰 · 02 낚시왕·현상수배 · 03 신입 차사 · 04 5환 이후 · 05 상점).
