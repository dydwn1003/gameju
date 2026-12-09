# 개발일지 24 · 초반을 붙잡아라 (1.1.1)

작업 폴더 구성 (영상·프레임·wav 는 저장소에 넣지 않음):

```
ep24/
  narr/lines.tsv, narr/synth4.py   # 대본 + 조각별 TTS (Hyunsu +28%, pron.py + 회차 숫자 읽기)
  build.py base.css render.js      # 상위 tools/devlog 공용 파일 복사
  page_tpl.html                    # = ../page_tpl_base.html 의 __SCENES__ 자리에 scenes.js 를 넣은 것
  media/seq/<이름>/NNN.jpg, media/meta.json
  gen_sfx.py → sfx/*.wav, gen_bgm.py → bgm.wav
  mix.py → /home/user/video/개발일지_24_1.1.1업데이트.mp4
```

순서: `python3 narr/synth4.py` → `python3 gen_sfx.py && python3 gen_bgm.py` → `python3 build.py` → `node render.js` → `python3 mix.py`

녹화: `rec.js` + `rec_lib.js` (game.html 옆에서 실행, 실시간 녹화 → `rec/<이름>/`).
장면 시퀀스 이름: intro, fish, rank, bounty, newbie, tower, star(6환 ★ — `rec_rank_star.js` 로 rank·star 다시 녹화). 녹화 프레임을 30fps 810×1440 jpg 로 바꿔 `media/seq/` 에 넣는다:
`ffmpeg -framerate <녹화fps> -i rec/<이름>/%05d.png -vf fps=30,scale=810:1440 -q:v 3 media/seq/<이름>/%03d.jpg`
(파일 번호는 0부터, meta.json 에 장면별 프레임 수)
