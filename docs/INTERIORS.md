# 가게 실내 만들기

가게 하나 = `src/interiors/` 안의 객체 하나입니다.

```js
export const mystore = {
  key: 'mystore', // data/shops.js 의 SHOPS key와 같게
  size: { w: 12, d: 9 }, // 방 크기 (가로 x, 깊이 z)
  theme: { floor: ['#밝은칸', '#어두운칸'], wall: 0xf1ece2, trim: 0x8d8579, bg: 0x2b2722 }, // (Y) => ({...}) 로 연도별도 가능
  camera: { phi: 0.98, theta: 0 }, // (선택) 내려다보는 각도 · 좌우 회전
  lights: { hemi: 0.3 }, // (선택) 실내 조명 덮어쓰기 (어두운 상영관 등)
  loading: (Y, params) => '12층으로 올라가는 중', // (선택) 로딩 바 문구
  exit: (ctx) => ({ label: '로비로', act: () => ctx.enter('cinema') }), // (선택) 출구를 다른 방으로
  chatter: (Y) => ['손님 대사', '...'], // (선택) 이 가게 안 NPC 대사
  build(ctx) {
    /* 가구·NPC·포스터·상호작용 배치 */
  },
};
```

방은 **앞(+z, 카메라 쪽)이 트인 디오라마**입니다. 뒷벽 `z = kit.backZ`, 옆벽 `x = ±w/2`, 입구·출구는 앞쪽 가운데(자동).

## ctx

| 이름                                                                              | 설명                                                                                                                                                                                             |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ctx.Y`, `ctx.year`                                                               | 그 해 데이터 (`src/years/<연도>/data.js`)                                                                                                                                                        |
| `ctx.kit`                                                                         | 가구 키트 (`src/interiors/kit.js`) — `shelf`, `fridge`, `counter`, `table`, `sofa`, `screen`, `machine`, `rack`, `mirror`, `desk`, `pc`, `kiosk`, `booth`, `plant`, `wallSign`, `box`, `glowDot` |
| `ctx.hotspot({ id, x, z, label, verb, act, mesh? })`                              | 상호작용 지점. 바닥에 노란 원 + 이름표, 가까이 가면 `E`. `mesh`를 주면 그 가구 클릭 시 걸어감                                                                                                    |
| `ctx.staff(x, z, look?)`                                                          | 직원 (제자리)                                                                                                                                                                                    |
| `ctx.customers(n)`                                                                | 돌아다니는 손님                                                                                                                                                                                  |
| `ctx.sitter(x, z, heading, { name?, look? })`                                     | 제자리 손님 (PC 앞 등)                                                                                                                                                                           |
| `ctx.params` · `ctx.enter(key, params)`                                           | 방 사이 이동 (영화관 로비 → 상영관 `{ i }`). 거리로 돌아갈 위치는 그대로 유지. `params.spawn = {x, z}` 로 시작 위치                                                                              |
| `ctx.onFrame((t) => …)`                                                           | 매 프레임 호출 (움직이는 화면 등). 방을 나가면 자동 정지                                                                                                                                         |
| `ctx.posterOf(poster, x, y, z, rotY, w, h)`                                       | 포스터 데이터를 직접 붙이기 (영화 포스터 등)                                                                                                                                                     |
| `ctx.mannequin(look, x, z)`                                                       | 마네킹                                                                                                                                                                                           |
| `ctx.wallPosters(n, x0, x1, y)` · `ctx.sidePosters(side, zs)` · `ctx.poster(...)` | 그 해 포스터                                                                                                                                                                                     |

움직이는 화면은 `src/interiors/screens.js` 의 `liveScreen()` — TV 프로그램(`kind: 'program'`)·영화(`'movie'`, 상영 전 안내 카드 포함)·안내 카드(`'card'`). 실제 방송·영화 장면은 쓰지 않고 장르/프로그램 성격에 맞춘 추상 도형 + 제목만 그립니다.

### 골목 끝 건물 (모든 연도)

- `apartment.js` — 새빛마을 101동 1203호. 판상형 3베이 구조, 연도별 인테리어·가전, 거실 TV 채널은 `Y.tv`
- `fillers.js` — 모퉁이 가게(fillers) 공용 실내. `params.i` 번째 fillers의 `kind`로 배치, `menu`로 주문
- `cinema.js` — 영화관 로비(매표/키오스크·매점·입장 게이트·복도 포스터) + 상영관(`cinemaHall`, `params.i` = 상영관 번호). 연도 차이는 `Y.cinema`·`Y.movies`

가구는 기본적으로 충돌 영역이 생깁니다. **입장 위치(앞 가운데, z = d/2 − 1.8) 근처 0.4m 안에는 가구를 두지 마세요** — 시작하자마자 갇힙니다 (지금은 갇혀도 빠져나가게 처리돼 있지만 동선이 어색해짐). hotspot은 가구에서 **0.4 이상 떨어진 앞쪽**에 두세요 (안 그러면 그 자리까지 못 걸어감).

## 기능 만들 때 쓰는 함수 (`src/ui/menus.js`)

| 함수                                      | 용도                                      |
| ----------------------------------------- | ----------------------------------------- |
| `menu({ title, rows, btn, onPick })`      | 목록에서 고르기 (상품, 곡 등)             |
| `notice(title, sub, html, okLabel, onOk)` | 안내 + 확인 버튼                          |
| `addItem(name, from)`                     | 가방(인벤토리)에 넣기                     |
| `equip({ face: 'mask' })`                 | 바로 착용                                 |
| `playerSay(text)`                         | 내 말풍선                                 |
| `later(fn, ms)`                           | 잠시 뒤 실행 (그 사이 가게를 나가면 취소) |

더 복잡한 화면은 `openModal(title, sub, html, { kind, onClick, onClose })` 로 직접 만듭니다 (예: 오락실 펌프, 마라탕 재료 담기, 네컷 촬영).

## 새 가게 추가 순서

**연도 전용 가게** (연도 브랜치에서)

1. `src/years/<연도>/data.js` 의 `shops` 배열(4개)에 key, `storefronts[key]` 에 `{ name, full, bg, fg }`
2. `src/years/<연도>/shops.js` 에 `export const <key> = { key: '<key>', size, theme, build(ctx) { … } }` — 자동 등록
3. `npm run check` → `npm run dev` 후 콘솔에서 `__nyears.enter('<key>')` 로 바로 들어가 확인

**모든 연도 공통 가게** (`feat/` 브랜치에서): `src/data/shops.js` 에 `{ name, full }` 추가 → `src/interiors/` 에 객체 작성 (export 하면 자동 등록)
