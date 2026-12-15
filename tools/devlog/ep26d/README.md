# 개발일지 26 (다시) · 디테일을 챙겼어요

1.1.2 의 작은 디테일을 소개하는 회차: 지역마다 다른 배경음악(53곳), 도트 다듬기(낚싯대 · 고래 · 지장보살 · 사슬 말뚝 · 칼날 장승),
걷기 힘든 지역 혼 보정, 창 겹침 · 보상 버튼 연타 수정, 낚시(물고기 한 마리 · NEW/완벽 크기), 번역 다시 보기. 유료 상품은 넣지 않음.
파이프라인은 ep26 과 같다 (영상 · 프레임 · wav 는 저장소에 넣지 않음).

```
ep26d/
  lines.tsv, synth4.py      # 작업 폴더에서는 narr/ 안 · 회차 숫자 읽기: 53곳 · 1,500개 · NEW(뉴)
  rec26d.js rec_lib.js      # 녹화: field · move · hard · rglist · fish(완벽+NEW 나올 때까지 다시) · lang (mail 은 ep26 rec26.js 녹화 그대로)
  px_crop.py                # P2 도트 전/후: tools/qa/px_sheet.js · px_props.js 로 만든 실제 게임 그림 시트에서 잘라 media/px/*.png
  scenes.js page_tpl.html   # page_tpl.html = ../page_base.html 의 __SCENES__ 에 scenes.js
  mix.py → /home/user/video/ep26d/개발일지_26_디테일을챙겼어요.mp4
  sns.txt                   # SNS 캡션
```

순서: `node rec26d.js` → 녹화를 30fps 810×1440 으로 `media/seq/` → `python3 px_crop.py` → `python3 narr/synth4.py`
→ `python3 build.py` → `node render.js` → `python3 mix.py` (중간 확인: `node prev.js P2:3`)
