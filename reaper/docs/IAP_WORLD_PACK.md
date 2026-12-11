# 새 세계 도착 패키지 — 인앱 상품 등록 (구글 · 애플)

맵 대개편(`BAL.mapsOn`)과 함께 나오는 현금 상품이에요. **mapsOn 이 0 이면 게임에 전혀 안 보여요.**

- 환생해서 1~5환 세계(삼도천 · 황천 숲 · 염라전 · 나락 · 윤회의 바다)에 **처음 들어가면 24시간 동안만** 열려요.
- 세계마다 **계정당 한 번**(5종). 환생을 다시 해도 같은 세계 패키지는 다시 안 열려요. 다음 세계에 들어가면 이전 세계 패키지는 닫혀요.
- 업데이트(또는 mapsOn 켜기) 전에 이미 지나온 세계는 열리지 않아요.
- 보이는 곳: 새 세계에 들어온 직후 팝업 · **상점 탭 맨 위**(남은 시간 표시).
- 세계 소품은 **품격 0**(능력치 없음)이고, 이 패키지로만 받아요.

## 상품 (5개 · 모두 소모성 · 구글 · 애플 같은 ID)

| 상품 ID | 이름 | 가격 | 내용 |
|---|---|---|---|
| `world_pack_1` | 삼도천 도착 패키지 | ₩3,900 | 옥 400 + 소환권 15장 + 소품 「삼도천 등불 배」 |
| `world_pack_2` | 황천 숲 도착 패키지 | ₩4,900 | 옥 500 + 소환권 20장 + 소품 「황천 숲 여우불 등롱」 |
| `world_pack_3` | 염라전 도착 패키지 | ₩5,900 | 옥 600 + 소환권 25장 + 소품 「염라전 업경대 미니」 |
| `world_pack_4` | 나락 도착 패키지 | ₩7,900 | 옥 800 + 소환권 30장 + 소품 「나락 화로」 |
| `world_pack_5` | 윤회의 바다 도착 패키지 | ₩9,900 | 옥 1,000 + 소환권 40장 + 소품 「윤회의 바다 소라 등대」 |

레벨업 한정 패키지(`lvpack_*`)와 같이 **소모성**으로 만들어요 (한 번만 파는 건 게임이 세계별로 막아요).
매출 SQL(`dashboard.sql` · `dashboard_run.sql` · `report_all.sql` · `revenue_1.1.0.sql`) 가격표에는 이미 넣었어요.

## 켜기 전에 할 일 (순서대로)

1. Supabase SQL Editor 에서 **`docs/world_pack.sql` 전체 실행** (저장 검사에 이 상품 옥 · 소환권을 결제로 인정) — 안 하면 산 사람이 저장 검사에 걸릴 수 있어요
2. 아래 표대로 구글 · 애플 상품 5개 등록 → 활성화
3. 이 기능이 든 빌드 배포 → `mapsOn` 켜기 (패키지는 mapsOn 과 같이 켜져요)

서버 함수(`verify-purchase`)는 고칠 것 없어요 (상품 ID 목록이 없어서 새 상품도 그대로 확인해요).

---

## 구글 Play Console

**수익 창출 → 제품 → 인앱 상품**(새 콘솔에서는 「일회성 제품」) **→ 제품 만들기**

1. **제품 ID**: 표의 ID 그대로 (나중에 못 바꿔요)
2. **이름**(55자) · **설명**(200자): 한국어 입력 → **번역 추가**에서 영어 · 일본어 · 중국어(간체) 추가
3. **가격**: 기본 가격 원화로 입력 → 다른 국가는 **자동 환율 변환** 그대로
4. (새 콘솔) 구매 옵션: 「구매」 1개 · 소모성/여러 번 구매 가능 그대로

### world_pack_1 · ₩3,900
| 언어 | 이름 | 설명 |
|---|---|---|
| 한국어 | 삼도천 도착 패키지 | 새 세계 삼도천에 처음 도착하면 24시간 동안만 살 수 있어요. 옥 400 + 소환권 15장 + 소품 「삼도천 등불 배」(능력치 없는 꾸미기 소품). 세계마다 한 번만 열려요. |
| English | Three Crossings Arrival Pack | Available for 24 hours after first arriving in the River of Three Crossings. 400 Jade + 15 Summon Tickets + River Lantern Boat decor (cosmetic, no stats). Opens once per world. |
| 日本語 | 三途の川 到着パック | 新しい世界「三途の川」に初めて到着してから24時間だけ購入できます。玉400＋召喚券15枚＋小物「三途の灯り舟」（能力なしの飾り）。世界ごとに一度だけ開きます。 |
| 中文(简体) | 三途川抵达礼包 | 首次抵达新世界「三途川」后仅限24小时购买。玉400＋召唤券15张＋摆件「三途灯船」（装饰用，无属性）。每个世界只开放一次。 |

### world_pack_2 · ₩4,900
| 언어 | 이름 | 설명 |
|---|---|---|
| 한국어 | 황천 숲 도착 패키지 | 새 세계 황천 숲에 처음 도착하면 24시간 동안만 살 수 있어요. 옥 500 + 소환권 20장 + 소품 「황천 숲 여우불 등롱」(능력치 없는 꾸미기 소품). 세계마다 한 번만 열려요. |
| English | Yellow Springs Arrival Pack | Available for 24 hours after first arriving in the Yellow Springs Forest. 500 Jade + 20 Summon Tickets + Foxfire Lantern decor (cosmetic, no stats). Opens once per world. |
| 日本語 | 黄泉の森 到着パック | 新しい世界「黄泉の森」に初めて到着してから24時間だけ購入できます。玉500＋召喚券20枚＋小物「狐火の灯籠」（能力なしの飾り）。世界ごとに一度だけ開きます。 |
| 中文(简体) | 黄泉森林抵达礼包 | 首次抵达新世界「黄泉森林」后仅限24小时购买。玉500＋召唤券20张＋摆件「狐火灯笼」（装饰用，无属性）。每个世界只开放一次。 |

### world_pack_3 · ₩5,900
| 언어 | 이름 | 설명 |
|---|---|---|
| 한국어 | 염라전 도착 패키지 | 새 세계 염라전에 처음 도착하면 24시간 동안만 살 수 있어요. 옥 600 + 소환권 25장 + 소품 「염라전 업경대 미니」(능력치 없는 꾸미기 소품). 세계마다 한 번만 열려요. |
| English | Yama's Court Arrival Pack | Available for 24 hours after first arriving in Yama's Court. 600 Jade + 25 Summon Tickets + Mini Karma Mirror decor (cosmetic, no stats). Opens once per world. |
| 日本語 | 閻魔殿 到着パック | 新しい世界「閻魔殿」に初めて到着してから24時間だけ購入できます。玉600＋召喚券25枚＋小物「ミニ業鏡台」（能力なしの飾り）。世界ごとに一度だけ開きます。 |
| 中文(简体) | 阎罗殿抵达礼包 | 首次抵达新世界「阎罗殿」后仅限24小时购买。玉600＋召唤券25张＋摆件「迷你业镜台」（装饰用，无属性）。每个世界只开放一次。 |

### world_pack_4 · ₩7,900
| 언어 | 이름 | 설명 |
|---|---|---|
| 한국어 | 나락 도착 패키지 | 새 세계 나락에 처음 도착하면 24시간 동안만 살 수 있어요. 옥 800 + 소환권 30장 + 소품 「나락 화로」(능력치 없는 꾸미기 소품). 세계마다 한 번만 열려요. |
| English | Abyss Arrival Pack | Available for 24 hours after first arriving in the Abyss. 800 Jade + 30 Summon Tickets + Abyss Brazier decor (cosmetic, no stats). Opens once per world. |
| 日本語 | 奈落 到着パック | 新しい世界「奈落」に初めて到着してから24時間だけ購入できます。玉800＋召喚券30枚＋小物「奈落の火鉢」（能力なしの飾り）。世界ごとに一度だけ開きます。 |
| 中文(简体) | 奈落抵达礼包 | 首次抵达新世界「奈落」后仅限24小时购买。玉800＋召唤券30张＋摆件「奈落火炉」（装饰用，无属性）。每个世界只开放一次。 |

### world_pack_5 · ₩9,900
| 언어 | 이름 | 설명 |
|---|---|---|
| 한국어 | 윤회의 바다 도착 패키지 | 새 세계 윤회의 바다에 처음 도착하면 24시간 동안만 살 수 있어요. 옥 1,000 + 소환권 40장 + 소품 「윤회의 바다 소라 등대」(능력치 없는 꾸미기 소품). 세계마다 한 번만 열려요. |
| English | Sea of Rebirth Arrival Pack | Available for 24 hours after first arriving in the Sea of Rebirth. 1,000 Jade + 40 Summon Tickets + Conch Lighthouse decor (cosmetic, no stats). Opens once per world. |
| 日本語 | 輪廻の海 到着パック | 新しい世界「輪廻の海」に初めて到着してから24時間だけ購入できます。玉1,000＋召喚券40枚＋小物「ほら貝の灯台」（能力なしの飾り）。世界ごとに一度だけ開きます。 |
| 中文(简体) | 轮回之海抵达礼包 | 首次抵达新世界「轮回之海」后仅限24小时购买。玉1,000＋召唤券40张＋摆件「海螺灯塔」（装饰用，无属性）。每个世界只开放一次。 |

---

## 애플 App Store Connect

**앱 → 수익화 → 앱 내 구입 → ＋(생성)**

1. **유형**: 소모품 (5개 모두)
2. **참조 이름**: 한국어 이름 (예: `삼도천 도착 패키지`) — 사용자에게 안 보여요
3. **제품 ID**: 표의 ID 그대로
4. 상품 화면에서
   - **사용 가능 여부**: 모든 국가 (기존 상품과 같게)
   - **가격 일정 → 가격 추가**: 기본 국가 **대한민국**, 가격 ₩3,900 / ₩4,900 / ₩5,900 / ₩7,900 / ₩9,900 → 다른 국가는 자동
   - **App Store 현지화 → 추가**: 한국어 · 영어(미국) · 일본어 · 중국어(간체) · 중국어(번체) — 아래 표의 표시 이름(30자) · 설명(45자)
   - **심사 정보 → 스크린샷**: 아래 「스크린샷」
   - **심사 메모**: 아래 영어 문구 그대로
5. 상태가 **제출 준비 완료**가 되면 → 그 버전 화면의 **앱 내 구입 및 구독**에서 5개 선택 후 앱과 함께 제출

### world_pack_1
| 언어 | 표시 이름 | 설명 |
|---|---|---|
| 한국어 | 삼도천 도착 패키지 | 옥 400 · 소환권 15장 · 등불 배 소품 (24시간) |
| English (U.S.) | Three Crossings Arrival Pack | 400 Jade, 15 Tickets, Lantern Boat decor |
| 日本語 | 三途の川 到着パック | 玉400・召喚券15枚・灯り舟の小物（24時間） |
| 简体中文 | 三途川抵达礼包 | 玉400·召唤券15张·灯船摆件（限24小时） |
| 繁體中文 | 三途川抵達禮包 | 玉400·召喚券15張·燈船擺件（限24小時） |

### world_pack_2
| 언어 | 표시 이름 | 설명 |
|---|---|---|
| 한국어 | 황천 숲 도착 패키지 | 옥 500 · 소환권 20장 · 여우불 등롱 소품 (24시간) |
| English (U.S.) | Yellow Springs Arrival Pack | 500 Jade, 20 Tickets, Foxfire Lantern decor |
| 日本語 | 黄泉の森 到着パック | 玉500・召喚券20枚・狐火の灯籠（24時間） |
| 简体中文 | 黄泉森林抵达礼包 | 玉500·召唤券20张·狐火灯笼（限24小时） |
| 繁體中文 | 黃泉森林抵達禮包 | 玉500·召喚券20張·狐火燈籠（限24小時） |

### world_pack_3
| 언어 | 표시 이름 | 설명 |
|---|---|---|
| 한국어 | 염라전 도착 패키지 | 옥 600 · 소환권 25장 · 업경대 소품 (24시간) |
| English (U.S.) | Yama's Court Arrival Pack | 600 Jade, 25 Tickets, Karma Mirror decor |
| 日本語 | 閻魔殿 到着パック | 玉600・召喚券25枚・業鏡台の小物（24時間） |
| 简体中文 | 阎罗殿抵达礼包 | 玉600·召唤券25张·业镜台摆件（限24小时） |
| 繁體中文 | 閻羅殿抵達禮包 | 玉600·召喚券25張·業鏡台擺件（限24小時） |

### world_pack_4
| 언어 | 표시 이름 | 설명 |
|---|---|---|
| 한국어 | 나락 도착 패키지 | 옥 800 · 소환권 30장 · 화로 소품 (24시간) |
| English (U.S.) | Abyss Arrival Pack | 800 Jade, 30 Tickets, Abyss Brazier decor |
| 日本語 | 奈落 到着パック | 玉800・召喚券30枚・火鉢の小物（24時間） |
| 简体中文 | 奈落抵达礼包 | 玉800·召唤券30张·火炉摆件（限24小时） |
| 繁體中文 | 奈落抵達禮包 | 玉800·召喚券30張·火爐擺件（限24小時） |

### world_pack_5
| 언어 | 표시 이름 | 설명 |
|---|---|---|
| 한국어 | 윤회의 바다 도착 패키지 | 옥 1,000 · 소환권 40장 · 소라 등대 소품 (24시간) |
| English (U.S.) | Sea of Rebirth Arrival Pack | 1,000 Jade, 40 Tickets, Conch Lighthouse |
| 日本語 | 輪廻の海 到着パック | 玉1,000・召喚券40枚・ほら貝の灯台（24時間） |
| 简体中文 | 轮回之海抵达礼包 | 玉1,000·召唤券40张·海螺灯塔（限24小时） |
| 繁體中文 | 輪迴之海抵達禮包 | 玉1,000·召喚券40張·海螺燈塔（限24小時） |

### 스크린샷 (상품마다 1장 · 1170×2532 등 아이폰 화면 크기)
- 새 세계에 들어온 뒤 **상점 탭 맨 위 「새 세계 도착 패키지」** 카드가 보이는 화면, 또는 도착 직후 뜨는 패키지 창 (구매 버튼이 보이게)
- `mapsOn` 을 켠 테스트 기기(TestFlight)에서, 환생해서 그 세계에 처음 들어간 계정으로 찍어요

### 심사 메모 (Review Notes · 영어 그대로)
```
Start as a guest (no login needed). The New World Arrival Packs (world_pack_1 to world_pack_5) are time-limited offers.
Each pack becomes available for 24 hours when the player first enters a new world through Reincarnation (worlds 1 to 5), and can be bought once per world per account.
While available, it is shown at the top of the Shop tab with a countdown, and in a popup right after entering the new world.
Contents are granted immediately: Jade, Summon Tickets and one cosmetic decor item (no gameplay stats).
```
