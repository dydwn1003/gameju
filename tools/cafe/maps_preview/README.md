# 네이버 카페 맵 대개편 예고 이미지

- 입력: `/home/user/video/` 의 맵 스크린샷 (tools/maps 로 찍은 rank0_v2·world1~5·quest_dex·step1). 다른 위치면 `SHOTS=폴더`.
- 글꼴 Galmuri11.ttf / Galmuri11-Bold.ttf 를 이 폴더에 두거나 `FONT_DIR=폴더`. 아이콘은 reaper/app/assets/icon-only.png.
- `python3 compose.py <출력폴더>` → 가로 860px JPG 8장 (00 표지 · 01 환별 세계 · 02 계급별 지역 · 03 지역 사람 · 04 원귀 · 05 백귀야행 · 06 의뢰·도감 · 07 지나온 지역).
- 지나온 지역 창 스크린샷의 테스트 도구 버튼은 compose.py 에서 가림.
