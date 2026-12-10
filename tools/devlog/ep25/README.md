# 개발일지 25 · 낚시 경쟁 정리 (정보편)

1.1.1 낚시 경쟁(전설 출몰 · 혼불 미끼 · 이무기 · 오늘의 낚시왕 · 현상수배) 이용법을 정리한 회차. 유료 상품(금빛 미끼 · 월정액)은 넣지 않음.
작업 폴더 구성은 24편과 같다 (영상 · 프레임 · wav 는 저장소에 넣지 않음):

```
ep25/
  narr/lines.tsv, narr/synth4.py   # 대본 + 조각별 TTS (Hyunsu +28%, pron.py + 회차 숫자 읽기)
  build.py base.css render.js gen_bgm.py   # 상위 tools/devlog · ep24 공용 파일 복사, sfx/ 는 ep24 것 그대로
  page_tpl.html                    # = ../page_tpl_base.html 의 __SCENES__ 자리에 scenes.js 를 넣은 것
  game.html                        # 24편과 같은 테스트 페이지 묶음 (window.__TEST=1, 서버 흉내)
  media/seq/<이름>/NNN.jpg, media/meta.json, media/icon.png (게임 아이콘, 엔딩용)
  mix.py → /home/user/video/개발일지_25_낚시경쟁정리.mp4
```

순서: `node rec25.js` → 녹화를 30fps 810×1440 으로 바꿔 `media/seq/` (fps = 프레임 수 / 녹화 초, rec/<이름>/info.json)
→ `python3 narr/synth4.py` → `python3 gen_bgm.py` → `python3 build.py` → `node render.js` → `python3 mix.py`
(중간 확인: `node prev.js P2:3.2 P4:5.5` → pv/*.png)

- 녹화 시퀀스: town, fisher(낚시꾼 창 → 전설 출몰 누름), live(22:00 출몰 중), cast(던지기 → 이무기 → 한 번 더 던지기), rank(오늘의 낚시왕), mail(22:31 정산 우편, 앞 30프레임은 오프라인 팝업이라 안 씀), bounty(이번 주 현상수배).
- 녹화 때 숨김: 테스트 패널, 금빛 미끼 버튼 · 상점, 금빛/가격 문구, 광고 버튼의 AD 표시(`#fev-ad em`).
- 강조 네모 = 녹화 때 getBoundingClientRect (rec/rects.json) → scenes.js `RC`. 순위 1위 줄 · 우편 카드만 프레임 실측.
- 나레이션 조각 하나당 화면 하나. 21:59 알림 장면은 send-push 의 실제 문구로 그린 카드.
