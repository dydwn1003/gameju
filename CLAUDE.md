# 저승사자 키우기 — 작업 규칙 (Claude용)

이 저장소는 **퍼블릭**이다. 비밀값·이메일·계정 ID·안티치트 수치는 이 파일과 커밋에 절대 쓰지 않는다.
실제 게임은 `reaper/` (Capacitor 앱 · 웹). 루트의 몬스터 키우기 파일들은 예전 프로젝트다.

## 1. 대화 방식
- 항상 **한국어**로 답한다. 짧고 정확하게. 말투는 ~요.
- 사용자는 화면에 **명령어·도구 출력·하위 에이전트 입출력이 뜨는 것을 싫어한다.**
  - 실제 작업(코드 수정, 빌드, 검색, 영상 제작 등)은 **백그라운드 에이전트**(Agent, `run_in_background` 기본값)에 한 번에 묶어 맡긴다.
  - `run_in_background: false` 로 에이전트를 띄우지 않는다 (입출력이 화면에 보인다).
  - 작업 중인 에이전트에 SendMessage 로 중간 메시지를 보내지 않는다. 추가 요청은 끝난 뒤 새로 맡긴다.
  - 내가 직접 Bash 를 돌려 출력을 보여주지 않는다.
- **SQL은 항상 처음부터 끝까지 전체 복붙용**으로 준다. 일부만 고쳐 주거나 "앞부분을 이걸로 바꾸세요" 금지. 짧고 실행 가능한 SQL.
- 결과 파일(영상, AAB, 이미지, SQL 파일 등)은 **SendUserFile** 로 보낸다.
- 이미 끝난 것은 다시 묻지 않는다. 사용자가 "그만 얘기해"라고 한 주제는 다시 꺼내지 않는다.
- 공개·외부 게시(사이트 main 푸시 등)는 먼저 묻는다.

## 2. 빌드 (사용자가 "빌드해줘"라고 할 때만)
1. `cd reaper/app && node build-www.js && npx cap copy` (app/www 는 gitignore)
2. 커밋·푸시 후 GitHub Actions 를 `gh api` 로 실행 (ref = 작업 브랜치)
   - 안드로이드: `reaper-android.yml`, `inputs[track]=internal`, `inputs[status]=completed`
   - iOS: `reaper-ios.yml`, `inputs[check_only]=false`
   - 빌드 번호 = 100 + run 번호
3. 안드로이드는 Play 업로드가 건너뛰어질 수 있다 → AAB 를 릴리스/아티팩트에서 받아 **SendUserFile 로 보낸다**.
4. iOS 가 애플 서버 500 으로 실패하면 잠시 뒤 iOS 만 다시 돌린다.
- **버전은 `reaper/js/config.js` 의 `version`**. 절대 마음대로 올리지 않는다 (사용자가 정한 번호 그대로).
- 이전 빌드 중 버그가 있는 빌드는 "배포하면 안 됨"이라고 알려준다.

## 3. 커밋
- 작업 브랜치에만 커밋·푸시. **PR 만들지 않는다.**
- 커밋 메시지는 한국어 한 줄 요약. 끝에 세션이 알려주는 Co-Authored-By / Claude-Session 줄.
- 커밋 메시지·코드·문서에 모델 이름을 쓰지 않는다.
- 커밋 전에 build-www + cap copy. js/css/index.html/docs 를 커밋.

## 4. 보안·개인정보 (퍼블릭 저장소)
- service_role 키 등 비밀값을 클라이언트·저장소에 넣지 않는다. 비밀값을 채팅에 쓰지 않는다.
- 사용자 이메일, 제3자 개인정보, 계정 UUID 를 파일에 쓰지 않는다.
- 안티치트 기준 수치·우회 방법을 공개 문서/채팅에 자세히 쓰지 않는다.
- 영구정지 계정은 어떤 이유로도 정지 해제 SQL 을 주지 않는다.
- 영상·광고·배너·스크린샷에 나오면 안 되는 것: 비밀값, SQL 화면, 저장소 이름, 이메일, 광고 ID, 키/팀/번들 ID, 실제 타사 로고, 매출 금액, 운영자 닉네임(대신 '저승이' / '저승차사'), 테스트 패널·디버그 UI.
- 테스트는 `window.__TEST=1` 로 (stats 집계 제외). Playwright 테스트가 실제 통계에 섞이지 않게.

## 5. 보상·재화·결제 바꾸기 전 점검
- 무한 획득 구멍, 상품끼리 겹치는 보상, 서버 검증(결제 확인·하루 1회 등) 누락이 없는지 확인한다.
- 서버 기준 지급(결제·월정액·랭킹 보상)은 클라 저장과 이중 지급이 없게 한다.
- 가격 바꾸면: game.js 상품, prices.js 나라별 표, docs 안내서, 매출 SQL 가격표(dashboard.sql, dashboard_run.sql)를 같이 고친다.
- 앱 가격 표시는 스토어 현지 가격 우선, 없을 때만 prices.js.

## 6. 게임 구조 (reaper/)
- `js/game.js` 상태(`Game.S`)·상점 상품, `js/ui.js` 화면 전부, `js/scene.js` 필드 그리기, `js/balance.js` 밸런스(`BAL`, 서버 `set_balance` 로 덮어씀)
- `js/config.js` 버전·상품 ID, `js/prices.js` 나라별 가격, `js/i18n_data.js` 번역 (ko/en/ja/zh 4개 언어 — 새 문구는 반드시 4개 언어)
- `js/fish.js` 낚시, `js/fishev.js` 낚시 경쟁(전설 출몰·낚시왕·현상수배·금빛 미끼, `BAL.fishEvOn`)
- `js/stats.js` 통계(테스트 제외), `js/native.js` 결제·광고·푸시
- 우편: docs 의 mail 문서(`to` all/new/old/online/user, `until`, jade/tickets/hours/souls/decor/pet/hstone). 사용법 `docs/MAIL_SQL.md`
- 서버: Supabase (`server/`, edge function `verify-purchase`, `send-push`). 운영 SQL 은 전부 `reaper/docs/*.sql`
- 출시 체크리스트: `docs/RELEASE_*.md`
- 기능 끄기는 코드 삭제 대신 BAL 플래그 (예: 팔열지옥 토벌 `raidOn: 0`)

## 7. 디자인 원칙 (사용자가 싫어한 것)
- **기존 디자인과 다른 UI 를 새로 만들지 않는다.** 새 창은 기존 버튼·목록 줄·보상 팝업 모양을 그대로 쓴다.
- 테스트 페이지도 기존 테스트 페이지 위에 얹는다 (새로 갈아엎지 않기).
- 보상을 얻으면 토스트가 아니라 기존 보상 팝업. 다른 창과 겹치면 순서대로.
- 이모지 대신 직접 그린 도트 아이콘.
- 숨김 상태 UI 는 눌리지 않게.
- 버튼 문구는 자연스럽게 ("혼불로 또" 같은 어색한 말 금지).
- 바뀐 점이 있으면 4개 언어 화면 모두 글자 잘림 확인.

## 8. 콘텐츠 제작
### 개발일지 영상
- 세로 1080×1920 쇼츠, 실제 게임 화면(Playwright 캡처) + 큰 한국어 자막 + **나레이션** + 낮은 BGM + 아이콘 엔딩.
- 나레이션은 개발자 1인칭, "이번에 ~를 추가했어요 / ~가 불편하다는 의견이 있어서 ~하게 바꿨어요 / ~ 오류를 고쳤어요" 방식. **사용자가 준 예전 영상과 똑같은 방식**으로 만든다.
- 음성: edge-tts **`ko-KR-HyunsuMultilingualNeural`(남자) · rate `+28%`**, `|` 조각별 합성 + `pron.py` 발음 사전 (프록시 지정 필요, TLS 검증 끄기 금지).
- 상세 방식·복원한 파이프라인(synth4.py, build.py, mk.py, render.js, lib.js, base.css, 예시 대본)은 `tools/devlog/` 와 `tools/devlog/STYLE.md`. 새 회차는 이걸 그대로 쓰고, 새로 만든 page_tpl.html·rec.js·mix.py 도 회차 폴더째 `tools/devlog/epNN/` 에 커밋.
- 유료 상품(결제 화면·가격·패키지)은 사용자가 빼라고 하면 전부 뺀다.
- 파일명: `개발일지_<회차>_<제목>.mp4`. 제작 스크립트는 **반드시 저장소 `tools/devlog/` 에 저장**한다 (작업 공간이 바뀌면 사라진다).
### 광고·배너
- 기존 게임 디자인 그대로, 화려한 변형 금지. 실제 아이콘 사용. 중요 글자는 가운데 80%.
- 웹 배너는 JPG 정지 이미지 (GIF 는 정신없다고 함). 링크 `https://dydwn1003.github.io/get/?src=web`.
### 글
- SNS 캡션: ~요 말투, 링크 `https://dydwn1003.github.io/get/?src=youtube|tiktok|x|insta|web`
- 카페 글: 합니다체.

## 9. 작업 공간 주의
- 작업 공간(컨테이너)은 바뀔 수 있다. 저장소에 올리지 않은 파일(스크립트·영상·설치 도구)은 사라진다.
- 다시 쓸 스크립트·스타일 문서는 저장소에 커밋해 둔다.

## 10. 진행 중인 출시
- 1.1.2 — 사용자가 '출시했다'고 하면 docs/RELEASE_1.1.2.md 맨 위 '출시 후 할 일'을 안내한다 (SQL 은 전체 복붙용, 긴 SQL·안티치트 포함 SQL 은 파일로).
