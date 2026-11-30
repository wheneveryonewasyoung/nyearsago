# 연도 폴더 (`src/years/<연도>/`)

연도 하나 = 폴더 하나. **연도 브랜치(`year/2013` 등)에서는 자기 연도 폴더만 고칩니다.**
폴더는 자동으로 등록되니 공용 파일(레지스트리)을 건드릴 필요가 없습니다.

```
src/years/
├─ index.js          연도 데이터 자동 등록 (공용 · 고치지 않음)
├─ modules.js        shops.js · props.js 자동 등록 (공용 · 고치지 않음)
├─ 2013/
│  ├─ README.md      그 해 체크리스트 · 출처 기록
│  ├─ data.js        연도 데이터: 노래·하늘·간판(storefronts)·모퉁이 가게·영화·TV·NPC·상품 …
│  ├─ shops.js       그 해에만 있는 가게 4곳의 실내 (export const pcbang = { key: 'pcbang', … })
│  └─ props.js       그 해 거리 소품 (export default { hotteok(group, cols) { … } }) — 전부 자동 실행
├─ 2020/ …
└─ 2026/ …

public/years/<연도>/   그 해 이미지·사운드 같은 파일 (빌드 후 /years/<연도>/파일명 으로 접근)
```

## 연도 브랜치에서 할 수 있는 것 (전부 자기 폴더 안에서)

| 하고 싶은 것                        | 고칠 곳                                                                      |
| ----------------------------------- | ---------------------------------------------------------------------------- |
| 노래·하늘색·LED·간판 색/이름·입간판 | `data.js` (`song`, `scene`, `led`, `storefronts`, `fillers`)                 |
| 전용 가게 4곳 바꾸기/추가           | `data.js` 의 `shops` + `storefronts[key] { name, full }` → `shops.js`        |
| 가게 안 기능·인테리어               | `shops.js`                                                                   |
| 거리 소품 (노점, 현수막, 킥보드 …)  | `props.js` 에 함수 추가 (등록 불필요)                                        |
| 영화관 상영작 · 아파트 TV 채널      | `data.js` 의 `cinema`, `movies`, `moreMovies`, `tv`                          |
| 옷 아이템 추가 · 유행 표시          | `data.js` 의 `items: { add: { top: [...] }, trend: { bottom: ['slacks'] } }` |
| 공용 가게(편의점 등) 포스터 바꾸기  | `data.js` 의 `shopPosters: { conv: [{ title, sub, tag, bg, fg }] }`          |
| 이미지·사운드                       | `public/years/<연도>/`                                                       |

필드 설명은 [`docs/YEAR_DATA.md`](../../docs/YEAR_DATA.md), 가게 실내 만드는 법은 [`docs/INTERIORS.md`](../../docs/INTERIORS.md).

## 공용 파일 (연도 브랜치에서 고치지 않기)

`src/core`, `src/world`, `src/interiors`(공통 가게·아파트·영화관·모퉁이 가게), `src/data`, `src/ui`, `src/game.js`.
공용 기능이 더 필요하면 `main`에서 따로 `feat/…` 브랜치로 PR → 머지된 뒤 연도 브랜치에서 `git merge main`.

## 새 연도 추가

1. 가장 비슷한 연도 폴더를 통째로 복사: `cp -r src/years/2013 src/years/2016`
2. `data.js` 의 `year: 2016` 으로 바꾸고 내용 수정, `README.md` 출처 정리
3. `npm run check` → `npm run dev` (폴더만 만들면 연도 선택 버튼에 자동으로 나옴)
