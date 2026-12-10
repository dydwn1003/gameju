# 지역 맵 확인 도구

맵 대개편(`BAL.mapsOn`) 확인 · 캡처용. 앱에는 들어가지 않는다.

- 기본 묶음: 개발일지 녹화용 한 파일 게임(`game.html`, 서버 흉내 포함). 저장소에는 없으니 `tools/devlog/` 방식으로 다시 만든다.
- `python3 mk.py <기본 game.html> <출력 game.html> [js 폴더]` — 지금 저장소의 scene.js · tiny.js · balance.js · ui.js · i18n_data.js 를 바꿔 넣고 `hooks.js`(확인용 함수)를 붙인다. js 폴더를 주면 예전 커밋 파일로 만든다.
- `node fullmap.js <game.html> <출력 폴더> [grid] [지역 0~8]` — 지역 맵 전체 `map_r1~9.png` (grid 면 타일 격자).
- `node shots.js <game.html> <출력 폴더> [all|click|fish|p|npc|w|lang]` — 백귀야행 · 지역 사람 · 원귀 8종 한 장 · 낚시 · 4개 언어 창 확인.
- `node taps.js <game.html>` — 지역마다 시설 · 사람을 눌러 맞는 창이 열리는지.
- `node flag0.js <새 game.html> <예전 game.html>` — `BAL.mapsOn = 0` 일 때 예전과 똑같은지 (땅 · 타일 · 건물 · 시설 · NPC · 불빛 비교).
- `python3 i18n_npc.py reaper/js/i18n_data.js` — 지역 사람 이름 · 한마디 번역 넣기 (이미 넣음).
- 모든 캡처는 `window.__TEST=1`, 서버 저장 없음, 시험 패널 · 크리스마스 숨김.
