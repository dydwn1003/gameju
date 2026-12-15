# 개발일지 26 · 1.1.2 업데이트 (작은 것까지 하나하나 챙겼어요)

새 세계 5곳 · 53개 지역 · 지역별 배경음악, 걷기 힘든 지역 혼 보정, 별 버튼(일일 퀘스트 · 수집 · 퀘스트 목록) · 이동,
낚시(도전 메뉴 · 전설 출몰 18~23시 · 물고기 한 마리 · NEW/완벽 크기), 주간 순위 월요일 0시 마감, 도트 · 번역 · 수족관 · 뒷산 약방,
업데이트 기념 우편을 소개하는 회차. 유료 상품은 넣지 않음.
**25편과 똑같은 방식**: 같은 synth4.py(Hyunsu +28%, 조각 쉼 0.28/0.12초, -45dB 자르기) · mix.py(나레이션 1.7, BGM 0.12, 효과음) ·
page_tpl 머리(25편과 1~73줄 동일) · 장면 길이(나레이션 + 0.75초, 끝 + 2.8초) · 말하는 단어에 맞춰 대상 밖 어둡게 + 노란 네모(hi).

```
ep26/  (작업 폴더, 영상 · 프레임 · wav 는 저장소에 넣지 않음)
  narr/lines.tsv, narr/synth4.py   # 대본 + 조각별 TTS (회차 숫자 읽기: 1.1.2 · 5환 · 53개 · 6시 · 11시 · 0시 · 200개 · 10장 · NEW)
  build.py base.css render.js gen_bgm.py gen_sfx.py sfx/   # ep25 작업 폴더 것 그대로
  page_tpl.html                    # python3 mk_tpl.py  (= ../page_base.html + 진행 줄 밑줄 없앰 + scenes.js)
  game.html                        # python3 tools/testpage/build.py game.html  (window.__TEST=1 · mapsOn=1 · 서버 연결 없음)
  media/seq/<이름>/NNN.jpg, media/meta.json(장 수 + 강조 좌표 R), media/icon.png, media/dot_b.png · dot_a.png
  mix.py → /home/user/video/ep26v3/개발일지_26_1.1.2업데이트.mp4
```

순서: `node rec26.js` (`ONLY=chal,fish node rec26.js` 로 일부만 다시) → `python3 conv.py` (30fps 810×1440 + meta.json)
→ `python3 narr/synth4.py` → `python3 gen_bgm.py` → `python3 build.py` → `python3 mk_tpl.py && python3 build.py` → `node render.js` → `python3 mix.py`
(중간 확인: `node prev.js P3:5 P6:5` → pv/*.png)

- 녹화: field(5환 필드) · town(4환 염라대왕) · reborn(윤회 → 새 세계 도착) · atlas(세계 지도 탭) · move(지역 이동 · 이름표/음악 바뀜) · hard(걷기 힘든 지역)
  · qlist(별 버튼 → 목록 → 일일/미진행 → 이동 → 도착) · chal(18:00 · 도전 ▾ → 낚시 → 전설 출몰) · fish(한 마리 · NEW · 완벽)
  · rank(주간 원귀 → 주간 콤보, **화면 안 예시 닉네임**) · lang(같은 창 4개 언어) · tank · craft · mail(업데이트 선물, 화면 안 시험 데이터)
- 도트 전후: 지장보살 석상 전/후 그림(media/dot_b.png · dot_a.png, 22편 도트 비교 그림을 반으로 자름).
- 녹화 때: 테스트 패널 · 🛠 숨김, 토스트 숨김, 광고 표시 숨김, 새 세계 패키지 끔(BAL.worldPackOn=0), 캐릭터 이름 '저승이', 서버에 쓰지 않음.
