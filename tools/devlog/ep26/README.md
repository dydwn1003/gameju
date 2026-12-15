# 개발일지 26 · 1.1.2 대규모 업데이트

새 세계 5곳 · 53개 지역, 지역 사람 부탁 · 숨은 장소, 지역 별 수집 · 칭호, 퀘스트 목록 · 이동, 수족관 · 뒷산 약방 · 팔열지옥 여덟 문,
낚시(도전 메뉴 · 전설 출몰 18~23시 · 자리 비움 보상), 낚시 표시 오류 수정, 업데이트 기념 우편을 소개하는 회차. 유료 상품(도착 패키지 등)은 넣지 않음.
작업 폴더 구성은 24 · 25편과 같다 (영상 · 프레임 · wav 는 저장소에 넣지 않음):

```
ep26/
  narr/lines.tsv, narr/synth4.py   # 대본 + 조각별 TTS (Hyunsu +28%, pron.py + 회차 숫자 읽기: 5환 · 53개 · 6시 · 11시 · 200개 · 10장)
  build.py base.css render.js gen_bgm.py gen_sfx.py sfx/   # ep25 작업 폴더 것 그대로
  page_tpl.html                    # = ../page_tpl_base.html 의 __SCENES__ 자리에 scenes.js 를 넣은 것
  game.html                        # python3 tools/testpage/build.py game.html  (window.__TEST=1 · mapsOn=1 · 서버 연결 없음)
  media/seq/<이름>/NNN.jpg, media/meta.json, media/icon.png
  mix.py → /home/user/video/ep26/개발일지_26_1.1.2대규모업데이트.mp4
```

순서: `node rec26.js` (`ONLY=hide,tank node rec26.js` 로 일부만 다시) → 녹화를 30fps 810×1440 으로 바꿔 `media/seq/`
(ffmpeg -framerate <n/s> -i rec/<이름>/%04d.jpg -vf fps=30,scale=810:1440) → `python3 narr/synth4.py` → `python3 gen_bgm.py`
→ `python3 build.py` → `node render.js` → `python3 mix.py` (중간 확인: `node prev.js P2:3 P5:6` → pv/*.png)

- 녹화 시퀀스: town(4환 염라대왕), reborn(승진 탭 → 윤회 → 삼도천 도착), atlas(지나온 지역 → 지도 → 세계 탭), rg1~4(세계별 풍경),
  npc(머리 위 ! 사람 → 부탁 창), hide(숨은 상자, 4환 2번째 지역이 화면 가운데), col · title(별 버튼 → 수집 → 모두 받기 → 칭호),
  qlist(퀘스트 목록 탭 → 이동), tank(집무실 수족관), craft(뒷산 약방), gates(여덟 문), chal(18:00 · 도전 ▾ → 낚시 → 낚시꾼),
  fish(던지기 → 한 마리 · NEW), mail(업데이트 선물 우편 · 화면 안 시험 데이터, 서버에 쓰지 않음), report(4일 비운 뒤 야간 근무 보고서).
- 녹화 때: 테스트 패널 · 🛠 숨김, 토스트 숨김, AD 표시 숨김, 새 세계 패키지 끔(BAL.worldPackOn=0), 혼 · 옥은 자연스러운 값, 이야기 막대는 '이야기 완결'.
- 누른 곳은 녹화 화면 안에 노란 고리(`tap()`)로 바로 그려 넣음 → scenes.js 에 강조 네모 좌표가 필요 없음.
