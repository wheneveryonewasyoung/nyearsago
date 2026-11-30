# 가게 실내 만들기

가게 하나 = `src/interiors/` 안의 객체 하나입니다.

```js
export const mystore = {
  key: 'mystore', // data/shops.js 의 SHOPS key와 같게
  size: { w: 12, d: 9 }, // 방 크기 (가로 x, 깊이 z)
  theme: { floor: ['#밝은칸', '#어두운칸'], wall: 0xf1ece2, trim: 0x8d8579, bg: 0x2b2722 },
  camera: { phi: 0.98 }, // (선택) 내려다보는 각도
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
| `ctx.Y`, `ctx.year`                                                               | 그 해 데이터 (`data/years/<연도>.js`)                                                                                                                                                            |
| `ctx.kit`                                                                         | 가구 키트 (`src/interiors/kit.js`) — `shelf`, `fridge`, `counter`, `table`, `sofa`, `screen`, `machine`, `rack`, `mirror`, `desk`, `pc`, `kiosk`, `booth`, `plant`, `wallSign`, `box`, `glowDot` |
| `ctx.hotspot({ id, x, z, label, verb, act, mesh? })`                              | 상호작용 지점. 바닥에 노란 원 + 이름표, 가까이 가면 `E`. `mesh`를 주면 그 가구 클릭 시 걸어감                                                                                                    |
| `ctx.staff(x, z, look?)`                                                          | 직원 (제자리)                                                                                                                                                                                    |
| `ctx.customers(n)`                                                                | 돌아다니는 손님                                                                                                                                                                                  |
| `ctx.sitter(x, z, heading)`                                                       | 제자리 손님 (PC 앞 등)                                                                                                                                                                           |
| `ctx.mannequin(look, x, z)`                                                       | 마네킹                                                                                                                                                                                           |
| `ctx.wallPosters(n, x0, x1, y)` · `ctx.sidePosters(side, zs)` · `ctx.poster(...)` | 그 해 포스터                                                                                                                                                                                     |

가구는 기본적으로 충돌 영역이 생깁니다. hotspot은 가구에서 **0.4 이상 떨어진 앞쪽**에 두세요 (안 그러면 그 자리까지 못 걸어감).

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

1. `src/data/shops.js` 에 `{ name, full }` 추가
2. 파일에 객체 작성 → `src/interiors/index.js` 가 자동 등록 (export 하면 됨)
3. 연도 전용이면 그 해 `data/years/<연도>.js` 의 `shops` 배열(4개)에 key 넣기
4. `npm run check` → `npm run dev` 후 콘솔에서 `__nyears.enter('mystore')` 로 바로 들어가 확인
