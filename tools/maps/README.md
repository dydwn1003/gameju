# 지역 맵 확인 도구

맵 대개편(`BAL.mapsOn`) 확인 · 캡처용. 앱에는 들어가지 않는다.

- 기본 묶음: 개발일지 녹화용 한 파일 게임(`game.html`, 서버 흉내 포함). 저장소에는 없으니 `tools/devlog/` 방식으로 다시 만든다.
- `python3 mk.py <기본 game.html> <출력 game.html> [js 폴더]` — 지금 저장소의 scene.js · tiny.js · balance.js · ui.js · i18n_data.js 를 바꿔 넣고 (life.js · sprites.js 도) `hooks.js`(확인용 함수)를 붙인다. js 폴더를 주면 예전 커밋 파일로 만든다.
- `node fullmap.js <game.html> <출력 폴더> [grid] [지역 0~8]` — 지역 맵 전체 `map_r1~9.png` (grid 면 타일 격자).
- `node shots.js <game.html> <출력 폴더> [all|click|fish|p|npc|w|lang]` — 백귀야행 · 지역 사람 · 원귀 8종 한 장 · 낚시 · 4개 언어 창 확인.
- `node taps.js <game.html>` — 지역마다 시설 · 사람을 눌러 맞는 창이 열리는지.
- `node flag0.js <새 game.html> <예전 game.html>` — `BAL.mapsOn = 0` 일 때 예전과 똑같은지 (땅 · 타일 · 건물 · 시설 · NPC · 불빛 비교).
- `node flag0ui.js <새 game.html> <예전 game.html>` — 꺼짐일 때 의뢰판 · 도감 화면 · 저장이 예전과 같은지.
- `node rqlang.js <game.html> <출력 폴더>` — 지역 의뢰 · 도감 창 4개 언어 캡처 · 넘침 확인. `RB=2` 처럼 주면 그 세계로 확인 (안 주면 0환 의뢰판 · 1환 도감).
- `RB=2 node sheets.js <game.html> <출력 폴더>` — 출력 폴더의 `map_r1~9.png` 를 묶은 `maps_all.png` 와 지역 혼 9종 `souls.png`.
- `python3 i18n_npc.py reaper/js/i18n_data.js` — 지역 사람 이름 · 한마디 번역 넣기 (이미 넣음).
- `python3 i18n_rq.py reaper/js/i18n_data.js` — 지역 의뢰 · 지역 혼 · 지역 도감 문구 번역 넣기 (이미 넣음).
- `python3 i18n_w2.py reaper/js/i18n_data.js` — 2환 황천 숲 지역 · 원귀 · 사람 · 의뢰 · 도감 문구 번역 (이미 넣음).
- `python3 i18n_w3.py reaper/js/i18n_data.js` — 3환 염라전 지역 · 원귀 · 사람 · 의뢰 · 도감 문구 번역 (이미 넣음).
- `python3 i18n_w4.py reaper/js/i18n_data.js` — 4환 나락 지역 · 원귀 · 사람 · 의뢰 · 도감 문구 번역 (이미 넣음).
- `python3 i18n_w5.py reaper/js/i18n_data.js` — 5환 윤회의 바다 지역 · 원귀 · 사람 · 의뢰 · 도감 문구 번역 (이미 넣음).
- `RB=5 node chk.js <game.html>` — 지역 배치 확인 (낚시찌 물 위 · 뒷산/팔열지옥 줄 · 시설 겹침 · 걸어서 닿는지).
- `rqlang.js` 는 `SCALE=2` 로 주면 기기 배율 2 그대로 저장 (의뢰판 `_l_ko_1` · 지역 도감 `_l_ko_4`).
- 모든 캡처는 `window.__TEST=1`, 서버 저장 없음, 시험 패널 · 크리스마스 숨김.

## 세계(환) 추가하는 법
환이 오르면 지역 9곳이 통째로 바뀐다. `scene.js` 의 `WORLDS = [MAP_W0, MAP_W1, …]` 에서 `Game.S.reborn` 번째 세계를 고르고, 없으면 마지막 세계를 쓴다 (지금 0환 = 저승 입문 길 · 1환 = 삼도천 · 2환 = 황천 숲 · 3환 = 염라전 · 4환 = 나락 · 5환 이상 = 윤회의 바다).
1. `scene.js` 에 `const MAP_W2 = [ …9개… ]` 를 만들고 `WORLDS` 끝에 넣는다. 지역 하나 = `MAP_W1` 한 칸과 같은 모양:
   - `key`·`id`(새 이름, 원래 지역 id 를 쓰면 그 지역 전용 처리가 섞이니 새로), `name`(한국어 · 4개 언어 번역 필수), `gc`·`path`·`water`·`pave`·`rock` 색, `grade`·`vig`·`amb`(날씨), `wv`(원귀 번호) + `wr: {}`
   - `gen(G)`: 타일 (0 풀 · 1 길 · 2 물 · 3 다리/판자 · 4 흙 · 5 바위 · 6 포석/얼음). `G.rect · disc · ring · path · swap`
   - `pos`: 시설 발밑 칸 좌표. `garden` 은 정수(7×6 칸 왼쪽 위), `mt`·`hell` 은 줄 번호, `fish` 찌 = (x + 방향×18px, y + dy) 가 물 칸이어야 함
   - `props`: 살펴보기 소품. **종류 · 개수는 같은 계급의 원래 지역과 같게** (보상 구조 유지): 0 장승3 · 1 항아리3 · 2 돌탑2+나무1 · 3 없음 · 4 배2 · 5 석상4 · 6 석등4 · 7 가마솥4 · 8 석등4
   - `lm` 랜드마크(`LM` 에 함수 추가), `npcs` 지역 사람 2~3명 (`tiny.js` NPC_SPEC, 말은 4개 언어), `pr` 백귀야행 색, `prKind`(행렬 모양)
   - `w1: 1` 처럼 표시를 두고 `buildW1` · `groundDecoW1` 같은 세계 전용 소품 · 땅 무늬 함수를 붙인다 (2환은 `w2: 1` · `buildW2` · `groundDecoW2` · `treeW2` · `ambInitW2`/`ambDrawW2` · `emitW2` · `rnImgW2`, 3환은 `w3: 1` · `buildW3` · `groundDecoW3`(판석 바닥 `slabFloor`) · `treeW3` · `ambInitW3`/`ambDrawW3` · `emitW3` · `rnImgW3`, 4환은 `w4: 1` · `buildW4` · `groundDecoW4`(쇠판 · 얼음판 `slab`, 바위 면 `rockFace`, 물가 빛 `glowEdge`) · `treeW4`(4환에선 둥근 풀빛 나무 대신 지역 나무) · `ambInitW4`/`ambDrawW4` · `emitW4` · `rnImgW4`)
   - `fill: [개수, ['rock'|'grass'|'flower'|'reed'|'dreed'|'bone'|'skull'|'fern'|'lily'|'gshroom'|'leaves', …]]` — 빈 풀밭에 보상 없는 장식 (나무 배치 뒤에 놓아서 나무 · 보상 자리는 그대로)
2. 원귀는 `WR2.push(…)` + `WR2_NAME.push(…)` (크기 14~16×17~19, 두 장면), 이름 번역. 세계 N 의 원귀 번호는 `N×8 ~ N×8+7` (2환 16~23 · 3환 24~31 · 4환 32~39 · 5환은 마지막 세계라 9종 40~48).
   - 백귀야행 행렬은 `prKind` 로 고른다 (2환 `fox` = 여우 혼례: `PR_ROWS_W2` 가면 등불꾼 · `foxGamaImg` 가마 · `prSkyFox` 여우비 / 3환 `court` = 저승사자 출두 행렬: `PR_ROWS_W3` 검은 갓 차사 · `prFlag` 앞장 깃발 · `courtGamaImg` 옻칠 가마 · `prSkyCourt` 붉은 부적 / 4환 `oxhead` = 우두마두 불수레 행렬: `PR_ROWS_W4` 소머리 옥졸 · `prTrident` 불 삼지창 · `fireCartImg` 마두 옥졸이 끄는 불수레 · `prSkyHell` 불티와 업화 / 5환 `dragon` = 용궁 행차: `PR_ROWS_W5` 물고기 갓 시종 · `prFishFlag` 물고기 깃발 · `turtleCartImg` 바다거북이 진 진주 가마 · `prSkySea` 물방울과 별빛)
   - 5환은 `w5: 1` · `buildW5` · `groundDecoW5` · `treeW5` · `ambInitW5`/`ambDrawW5` · `emitW5` · `rnImgW5`
   - `soil: [색, 색, 어두운 색]` 을 주면 꽃밭 흙 색을 지역에 맞게 바꾼다 (없으면 예전 갈색)
   - 물가 모서리는 `roundWater` 가 둥글게 깎는다 (맵 대개편 켜짐일 때만 · 0환 꺼짐 경로는 그대로)
3. 번역: `i18n_w1.py` 처럼 표를 만들어 `python3 tools/maps/i18n_wN.py reaper/js/i18n_data.js`.
4. 확인 (모두 `RB=<환>` 으로 세계 선택): `fullmap.js … grid` 로 칸 확인 → `taps.js` → `shots.js … w|p|fish|lang` → `flag0.js` (꺼짐 = 예전과 같음).

## 지역 의뢰 · 지역 혼 · 지역 도감 (`BAL.mapsOn = 1` 일 때만)
지역 데이터는 `scene.js` 의 `REGION_X[key]` 에 따로 두고 `WORLDS` 에 합친다. 새 세계는 **데이터만** 넣으면 된다:
- `soul`: 혼 모양 (`tiny.js` 의 `SHAPE` 이름 · 3장면 9×9 안팎, q 진한색 · Q 중간 · z 밝은색 · Z 흰색 · k 검정). 거두는 양 · 값은 그대로 (모양만 다름). `sname`: 혼 이름
- `rq: [이벤트, 개수, 부탁하는 npcs 번호, 부탁 말]` — 이벤트 `soul`(혼 거두기) · `tap`(직접 눌러 거두기) · `wraith`(지역 원귀 물리치기). 하루 1번, 보상 `BAL.rqJade` 옥 + `BAL.rqHrs` 시간치 혼
- `lmName` · `lmLore`: 첫 랜드마크 이름 · 설명 (누르면 도감에 오름)
- 도감 항목 = 원귀(`wv`) + 지역 사람(이름이 같은 사람은 하나) + 랜드마크. 처음 만나면 등록(원귀는 물리칠 때, 사람은 말 걸 때, 랜드마크는 누를 때). 지역마다 다 모으면 한 번만 `BAL.rdexJade` 옥 + `BAL.rdexHrs` 시간치 혼 (`Game.S.rdex.c[key]`)
- 세계 이름은 `WORLD_NAME[환]` 에 넣는다. 문구 번역은 `i18n_rq.py` 처럼 표를 만들어 넣는다
- 저장: `Game.S.rq`(오늘 의뢰: 날짜 · 지역 · 진행 · 받음) · `Game.S.rdex`(`s` 등록 · `c` 완성 보상 받음)

## 막힌 곳 피해 걷기 · 지나온 지역 다시 가기 (BAL.mapsOn)
- 길찾기: `scene.js` 의 `navBuild` (땅 타일 + 건물 · 나무 밑동으로 걷는 칸 표, 시작 자리에서 이어진 칸만, 갇힌 지역 사람 · 시설 앞은 가장 가까운 길까지 틔움) · `navPath` (A* + 꺾이는 점만) · `navStep`. 대개편이 꺼져 있으면 `nav = null` 로 예전 직선 이동 그대로.
- 지나온 지역: HUD 지역 이름을 누르면 창 (`ui.js` 의 `mapModal`). 저장은 `S.mapAt = {w, i}` (승진 · 환생하면 비움). `Game.mapCan / mapPos / mapGo / mapCap / mapCapAt`.
- 혼 수확 상한 (`BAL.mapCap`): 그 지역 계급 배수 × (1 + 그 세계 환 × rbMulStep) ÷ 내 배수, 1 이하. 혼 거두기 · 원귀 퇴치에만 곱함 (오프라인 · 시간 보상은 그대로). 방문 중 지도 소품은 구경만.
- 점검: `node tools/maps/nav.js <시험 페이지>` (54개 지역) · `node tools/maps/travel.js <시험 페이지> [스크린샷 폴더]` (0 · 3 · 5환, 4개 언어, 대개편 끔) · `node tools/maps/step1_shots.js`.

## 지역 사람 부탁 (2단계)
- 글 · 번역: `python3 tools/maps/nq_data.py` — 새 지역 사람 53명(이름 · 한마디 · 부탁 · 고맙다는 말 · 물건)과 부탁 화면 글을 `reaper/js/npcq.js` 의 `@@NQ_DATA` 구역과 `i18n_data.js` 에 넣음 (부탁 줄 글은 지역 혼 · 원귀 이름까지 통째로 번역). 글을 고칠 땐 이 파일을 고친 뒤 다시 돌리기.
- 점검: `node tools/maps/nq.js <hooks 붙은 시험 페이지> [스크린샷 폴더]` — 받기 → 전하기/살펴보기/혼 → 보상 팝업, 다시 받기 막힘(다시 말 걸기 · 지역 오가기 · 새로 켜기 · 환생), 하루 3번 한도, 53명 합계, 받을 사람이 걸어서 닿는지, 4개 언어 넘침 · 번역 빠짐.
- 그림: `node tools/maps/step2_shots.js <새 페이지> <예전 페이지> <폴더>` — 지역 혼 · 원귀 다듬기 전후, 새 사람 53명, 부탁 표시가 뜬 실제 화면.
- hooks 붙이기: `python3 tools/testpage/build.py new.html` 뒤 `hooks.js` 를 scene.js 의 `    config(c) {` 앞에 넣은 페이지 (Scene._t · _rn · _wr · _wrP).

## 지역 콘텐츠 (3단계 · `reaper/js/regionx.js` · BAL.mapsOn 일 때만)
- 지역 이름표(HUD): 대개편이 켜지면 어두운 게임 버튼 모양 + 도트 화살표. 누르면 이름표 바로 밑에 지나온 지역 목록이 펼쳐짐(`ui.js` 의 `mapDrop` · 같은 목록 줄 `mapRows`), 바깥을 누르거나 다시 누르면 닫힘, 화면 숨김 · 백귀야행 · 집무실 · 남의 집무실 구경 중엔 안 열림.
- 숨은 장소: 지역마다 시작 자리에서 걸어서 가장 먼 구석 · 막다른 길에 반쯤 묻힌 상자 1개(`scene.js` 의 `rxHideCalc`, 그림에 가리지 않는 걷는 칸 · 지역마다 늘 같은 자리). 누르면 저승사자가 걸어가서 열고 계정당 1번 `BAL.rhJade` 옥 + `BAL.rhHrs` 시간치 혼(+ `BAL.rhTk`) · 지역 도감 `key:h`.
- 지역 이벤트: 세계마다 하나(도깨비 씨름판 · 망자 행렬 · 여우불 · 억울한 망자 재판 · 불기둥 · 고래 물보라, `RX_EV`). 차사 근처 빈 칸에 2.5~5분마다 45초 동안. 누르면 창 → 참여하면 보상 팝업 (`BAL.revJade` 옥 + `BAL.revHrs` 시간치 혼, 모든 지역 합쳐 하루 `BAL.revDay` 번).
- 지역 특산물: 지역마다 하나(`RX_SP` 53종 · 9×9 도트). 1~2분마다 땅에 반짝이며 떨어지고 누르면 주움(땅 위에 글자만, 토스트 없음). 하루 `BAL.rspDay` 개 · 지역마다 가방 `BAL.rspCap` 개까지. 쓰는 곳은 이어지는 부탁뿐(다른 보상으로 바꾸는 곳 없음). 처음 주우면 지역 도감 `key:sp`.
- 이어지는 부탁: 세계마다 하나(`RX_CH`). 지역 순서대로 그 지역 첫 사람(`npcs[0]`)이 특산물 `BAL.chNeed` 개를 부탁 → 내면 `BAL.chStepJade` 옥 · 다음 지역 첫 사람으로 이어짐 → 마지막 지역에서 세계 완주 `BAL.chJade` 옥 + `BAL.chTk` 소환권(세계마다 계정당 1번). 지역 사람 창 · 게시판에 같은 의뢰 줄 모양. 머리 위 ! / ? 표시는 지역 사람 부탁과 같은 모양.
- 저장 `Game.S.rx = { h, sp, spd, ch, cd, day, ev, spn }` — 기록 키가 세계 · 지역 · 항목이라 지역 왕복 · 다시 오기 · 새로 켜기 · 환생으로 다시 받지 못함.
- 2단계 남은 것: 새 사람 자동 자리(가운데로 몰리던 것 → 다른 사람과 떨어진 곳 + 길가 + 지역마다 다른 흔들림), 피안교 망자 둘 간격, 대개편 지역에서 게시판을 누르면 옆 노인보다 게시판이 먼저(사람 몸통 가운데만 사람).
- 번역: `python3 tools/maps/i18n_rx.py reaper/js/i18n_data.js` (특산물 · 이벤트 · 부탁 글, 부탁 줄 · 부탁 말 · 지역 의뢰 줄은 이름까지 통째로).
- 점검: `node tools/maps/rx.js <hooks 붙은 시험 페이지> [폴더]` — 숨은 장소 53곳 닿기 · 실제로 걸어가 열기 · 이벤트 · 특산물 · 이어지는 부탁 흐름 · 반복 수령 막힘 · 하루 한도 · 드롭다운 4개 언어 · 게시판 판정 53곳 · 번역 빠짐 · 콘솔 오류.
- 그림: `node tools/maps/step3_shots.js <hooks 붙은 시험 페이지> <폴더>` — 이벤트 6종 · 숨은 상자 · 땅의 특산물 · 특산물 53종 한 장.
- 시험 패널(맵 탭): 숨은 상자 옆으로 · 숨은 장소 비우기 · 지역 이벤트 지금 · 특산물 떨어뜨리기 · 부탁 재료 채우기 · 이벤트 · 특산물 하루 넘기기 · 이어지는 부탁 비우기.

## 대사 점검 · 지역 안내 (4단계)
- 대사 모아 보기: `node tools/maps/dlg.js <시험 페이지> <out.tsv> [chNeed]` — 지역 사람 한마디 · 부탁 · 고맙다는 말 · 받았다는 말 · 이어지는 부탁 말 · 이벤트 · 안내 문구를 4개 언어로 한 표에. 표시: `ko-left`(번역 빠짐) · `en-count?`(영어 단수/복수 의심) · `latin?`(일/중에 영어 남음). chNeed 1 · 3 · 5 로 돌려 숫자가 바뀌어도 문장이 맞는지 본다.
- 말투: `regionx.js` 의 `RX_TONE` (지역키:사람번호 → yo 해요 · hao 하오 · hage 하게 · ban 반말, 없으면 해요). 하루 부탁 · 받았다 · 이어지는 부탁 말은 `ui.js` 의 `TONE_L` 에서 그 사람 말투로 고름 (`toneL`). 한마디 · 부탁 글을 고칠 때 같은 말투로.
- 번역 덮어쓰기: `python3 tools/maps/i18n_dlg.py reaper/js/i18n_data.js` — 고친 대사 · 말투별 틀 · 안내 문구 · 이름 단수 정리. **nq_data.py · i18n_rx.py · i18n_rq.py 뒤에 마지막으로** 돌린다.
- 템플릿: 이름이 여러 단어여도 맞게 `i18n.js` 가 칸 나누기를 차례로 다시 시도함 (`split`).
- 지역 안내(첫 만남 1번씩, 보상 없음): `ui.js` 의 `MTIP` — 지역 이벤트 · 특산물 · ! 사람 · 지역 도감 · 지역 이름표 · 숨은 장소. 기존 튜토리얼 상자(`#tut`) 그대로. 저장 `S.mtip`. 튜토리얼 · 새내기 안내가 끝난 뒤, 다른 창 · 보상 팝업 · UI 숨김 · 백귀야행 · 집무실 · 남의 집무실 구경 중엔 미룸, 안내끼리 15초 간격. 뜨자마자 다른 창에 가려지면 다음에 다시. 기존 1.1.1 사용자도 해당 상황을 처음 볼 때 뜸.
- 이벤트 그림: 사람의 1.5배(`RXZ`) + 바닥 고리 · 반짝이, 누르는 범위도 같이 커짐.
- 점검: `node tools/maps/tips.js <hooks 붙은 시험 페이지> [스크린샷 폴더] [lang]` — 미루기 · 6가지 한 번씩 · 다시 안 뜸 · 새로 켜도 안 뜸 · 백귀야행 중 미룸 · 상자 넘침 · 번역 빠짐 · 콘솔 오류.
- 시험 패널(맵 탭): 맵 안내 다시 보기 초기화.

## 5단계: 지나온 지역 목록 세계별 접기 · 펴기
- 목록은 세계 줄(이름 · n환 · 열린 지역 수 n/9 · 지금 여기)과 그 밑 지역 줄로 나뉜다. 세계 줄을 누르면 펼침/접힘, 목록은 닫히지 않는다.
- 목록을 열 때마다 지금 있는 세계만 펼친다 (`mapOpenW`, ui.js). 화살표는 지역 이름표와 같은 도트(`.mworld::before`).
- 점검: `node tools/maps/travel.js <시험 페이지>` (세계 줄 수 · 처음 펼침 · 접기/펴기 · 이동 · 4개 언어 잘림). 그림: `node tools/maps/step5_shots.js <시험 페이지> <폴더> [lang]`.

## 혼령 도감 지역 혼령 · 지역 안내 조건 (7차 · BAL.mapsOn)
- 지역 혼령: 지역마다 그 지역에만 떠다니는 혼(`REGION_X[key].soul` · `sname`, 0환 8 + 1~5환 45 = 53종). 그 지역에서 혼을 처음 거두면 등록 (`Game.S.rsd[key]` = 거둔 수, 특별 혼령 `S.dex` 와 따로).
  - 보상: 1종마다 혼 수확 +`BAL.rsdB`(0.005 = +0.5%, 다 모으면 +26.5%) · `Life.dexBonus()` 에 합쳐짐. 옥 · 소환권 같은 재화는 없음 (지역 도감 완성 보상과 겹치지 않음).
  - 화면: 생활 → 도감 탭, 특별 혼령 칸 아래 `지역 혼령` 머리 + 세계 줄(지나온 지역 목록과 같은 `mworld` 접기, 지금 세계만 펼침) + 지역 칸(`.dex` 같은 칸 · 모르면 실루엣 · ???). 칸 누르면 `dexInfo` 와 같은 설명 창.
  - 대개편 끔이면 칸 · 저장 · 보너스 모두 없음.
  - 번역: `python3 tools/maps/i18n_rs.py reaper/js/i18n_data.js` (i18n_dlg.py 보다 먼저).
  - 점검: `node tools/maps/rsd.js <시험 페이지> [스크린샷 폴더]` — 등록 · 두 번째는 개수만 · 보너스 1종씩 · 실제 필드 수확 · 접기 · 설명 창 · 4개 언어 넘침/번역 · 끔.
- 지역 안내(`ui.js` MTIP): 6가지가 그 상황에서만 뜸.
  - 지역 이벤트 · 특산물 · 숨은 상자 · ! 사람: 화면 안 + 저승사자 가까이(5~6칸, `Scene.tipSpot`). ! 사람은 머리 위 `!`(새 부탁)만. 특산물은 안내 전에 먼저 주웠으면 주운 뒤.
  - 지역 도감: 처음 등록된 뒤 2분 안. 지역 이름표: 이번 접속에 두 번째 지역이 막 열렸을 때(승진 연출이 닫힌 뒤), 원래 2곳 이상이던 사용자는 접속 5분 뒤.
  - 몰림 막기: 접속 1분 뒤부터 · 튜토리얼 · 입문 축제 · 창 · 보상 팝업 · 승진 · 백귀야행 · 집무실 · UI 숨김이 끝나고 8초 조용해야 · 안내 사이 90초 · 접속당 4개 · 하루 6개 (`MT_*`).
  - 점검: `node tools/maps/tips.js <hooks 시험 페이지>` (6가지 한 번씩 · 미루기 · 넘침, 기다림/한도는 건너뜀) · `node tools/maps/tips_sim.js <hooks 시험 페이지> new|old [스크린샷 폴더]` (새 사용자 30분 + 다음 접속 · 1.1.1 기존 사용자 15분 시간표).

## 맵 안내 끄기 (BAL.mapTipsOn)
- 맵 안내 6종(지역 이벤트 · 특산물 · ! 사람 · 지역 도감 · 지역 이름표 · 숨은 장소)은 `BAL.mapTipsOn`(기본 0)일 때 안 뜬다. 머리 위 ! · ? 표시, 반짝이는 상자 · 이벤트 표시로 충분해서 꺼 둠. 코드는 그대로, 켜려면 서버 `select set_balance('{"mapTipsOn": 1}');`.
- `tips.js` 는 켜고 돌린다. `tips_sim.js` 는 기본으로 켜고 돌리고, `TIPS=0 node tools/maps/tips_sim.js …` 이면 꺼진 상태(안내 0개)를 확인한다.
- 시험 패널: '💡 맵 안내 켜기/끄기' 토글.

## 맵 디테일 (11단계 · BAL.mapsOn 일 때만 · 0환 이승 마을 제외)
- `scene.js` 의 `gapFill`: 지역을 만든 뒤 풀밭 칸 가운데 건물 · 소품 · 사람 · 시설 · 길에서 가장 먼 곳부터 지역 소품(`fill` 종류, 없으면 풀 · 바위 · 꽃)을 2~3개 무더기로 놓음 (넓은 풀밭 한가운데는 나무). 휑한 곳이 약 3칸 안쪽이 되면 멈춤. 무작위 채우기는 주변에 이미 2개 넘게 있으면 건너뜀(붐비는 곳 덜기).
- `mapFxBuild` (build 끝): 키 10px 넘는 소품 발밑 그림자를 땅 그림에 구워 넣음(매 프레임 비용 없음) · 물가 선(`shoreE`) · 세계 분위기 입자 준비.
- 매 프레임: `glintDraw` 물 반짝임 · `shoreDraw` 물가 거품(지역 물 밝은 색, 용암은 주황 불똥 · 바다 · 삼도천은 물보라) · `worldFxDraw` (1환 · 5환 물안개, 2환 낙엽, 3환 촛불 깜빡임, 4환 불티 · 열기).
- 저사양: 프레임이 1/36초보다 길면 2초마다 판단해 효과를 줄임(`fxLo`), 1/50초보다 짧아지면 되돌림. 시험 패널 '🌫 맵 효과 자동/높음/낮음' = `Scene.fxLow(null|0|1)`.
- 점검: `node tools/maps/nav2.js <hooks 붙은 시험 페이지> [지역당 쌍 수]` — 54곳에서 걸을 수 있는 두 칸을 골라 시간을 빨리 돌려 실제로 걸림(hooks.js `_step`): 멈춤 · 막힌 칸/물 위 · 급히 되돌아 꺾기 · 최단 길보다 많이 돌아가기. 되돌아 꺾기는 모서리 자르기 금지 때문에 벽 끝을 돌아가는 경우(길 길이는 최단과 같음)만 남음.
- 그림: `RB=<환> node fullmap.js …` 를 전(b0~b5) · 후(a0~a5) 폴더로 찍은 뒤 `python3 tools/maps/step11_sheets.py <전> <후> <출력>` (세계마다 전후 한 장), `node tools/maps/step11_fx.js <페이지> <출력>` (세계마다 물가 가까이).
