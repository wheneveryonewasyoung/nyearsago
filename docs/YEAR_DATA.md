# 연도 데이터 작성 가이드

연도 하나 = `src/years/<연도>/` 폴더 하나이고, 이 문서는 그 안의 `data.js` 필드 설명입니다. 폴더 규칙은 [src/years/README.md](../src/years/README.md).

## 새 연도 추가 순서

1. `main`에서 `year/2016` 브랜치 생성 → `cp -r src/years/2013 src/years/2016`
2. `src/years/2016/data.js` 의 `year: 2016` 으로 바꾸고 내용 수정 (폴더만 있으면 자동 등록)
   - 전용 가게 4곳은 `shops` + `storefronts[key] { name, full }` + `shops.js` 실내 ([INTERIORS.md](INTERIORS.md))
   - 거리 소품은 `props.js`, 그 해 옷은 `items` 필드
3. `npm run check` → `npm run dev`로 걸어보며 확인
4. PR에 **출처 링크** 첨부 (폴더 `README.md` 출처 표에도)

## 필드

| 필드          | 형식                                                                            | 설명                                                                                                                                               |
| ------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `song`        | `{ title, artist, note }`                                                       | 그 해 대표곡. `note`에 근거(예: 가온 연간 1위)                                                                                                     |
| `chart`       | `[[곡, 가수], ...]`                                                             | 뮤직 앱 차트 5곡                                                                                                                                   |
| `scene`       | `{ sky, sun, sunIntensity, hemi, sunPos, glow }`                                | 하늘색 · 햇빛 색/세기 · 주변광 · 해 방향 · 야간 조명(0~1)                                                                                          |
| `led`         | `{ text, from, to }`                                                            | 아케이드 LED 천장 문구와 그라데이션                                                                                                                |
| `signs`       | `[[배경, 글자], ...]`                                                           | 간판 색 팔레트 (그 시절 간판 느낌)                                                                                                                 |
| `shops`       | `string[4]`                                                                     | 그 해에만 있는 가게 4곳의 key (`data/shops.js`, 실내는 `src/interiors/`)                                                                           |
| `posters`     | `[{ title, sub, tag, bg, fg }]`                                                 | 음악 포스터 (4개 이상) — **노래방·음반 매장 안팎에만** 붙음. 글자 디자인만, 실존 인물 사진 금지. 거리에는 포스터를 붙이지 않음                     |
| `items`       | `{ add: { top: [...] }, trend: { bottom: ['slacks'] } }`                        | (선택) 그 해 옷: `add` 새 아이템(`{ id, n, c, s }`, eras 생략 시 그 해) · `trend` 기존 아이템을 그 해 유행으로                                     |
| `shopPosters` | `{ conv: [{ title, sub, tag, bg, fg }] }`                                       | (선택) 공용 가게 안 포스터를 그 해 것으로 교체                                                                                                     |
| `storefronts` | `{ [가게 key]: { name, full?, sub?, bg?, fg?, style?, aframe? } }`              | 그 해 간판. 공통 4곳(`conv` `cloth` `karaoke` `cos`) + `shops` 4곳 전부 `name` 필수. 실내 벽 간판·메뉴 제목도 이 이름을 씀                         |
| `fillers`     | `[{ name, bg, fg, kind, menu, sub?, style?, font?, mark?, aframe? }] × 4`       | 모퉁이 가게 4곳(F0~F3). 들어갈 수 있음 — `kind`: tteok(분식) · cafe · tea(버블티) · bakery · beauty(로드숍) · daiso, `menu`: `[[이름, 가격], ...]` |
| `cinema`      | `{ name, bg, fg, style, counter, kiosks, snackKiosk, covid, ticket, halls[4] }` | 골목 끝 영화관. `counter` 유인 매표소 여부 · `kiosks` 무인발권기 수 · `snackKiosk` 매점 키오스크 · `covid` 방역 연출 · `ticket` 성인 가격          |
| `movies`      | `[{ title, genre, when, note }] × 4`                                            | 상영관마다 1편. `genre`: drama · scifi · historical · action · thriller · zombie · adventure (`src/data/cinema.js`)                                |
| `moreMovies`  | `string[]`                                                                      | (선택) 복도·외벽 포스터에만 붙는 다른 개봉작                                                                                                       |
| `tv`          | `[{ ch, slot, title, kind }]` 4개 이상                                          | 아파트 거실 TV 채널. `kind`: variety · drama · audition · news                                                                                     |
| `required`    | `{ face: { label, message[] } }`                                                | (선택) 이 해에 꼭 착용해야 하는 슬롯 (예: 2020 마스크)                                                                                             |
| `chatter`     | `string[]`                                                                      | 거리 NPC 혼잣말/대화                                                                                                                               |
| `greet`       | `string[]`                                                                      | 인사(H) 받았을 때 대답                                                                                                                             |
| `names`       | `string[]`                                                                      | NPC 이름 (그 시절 흔한 이름)                                                                                                                       |
| `npcLooks`    | `look(상의, 하의, 모자, 마스크, 이어폰)[]`                                      | NPC 옷차림. 앞의 3개는 옷가게 마네킹에도 쓰임                                                                                                      |
| `school`      | `{ title, lines[], attend }`                                                    | 학교 칠판 공지와 '내 자리' 대사                                                                                                                    |
| `conv`        | `{ drinks: [], snacks: [] }`                                                    | 편의점 상품 `{ name, price, desc, equip? }`. `equip: { face: 'mask' }`면 사자마자 착용                                                             |
| `cosmetics`   | `[{ name, price, desc }]`                                                       | 화장품 가게 상품                                                                                                                                   |
| `bgm`         | 아래 참고                                                                       | 오리지널 합성 BGM 패턴                                                                                                                             |

### 간판(storefronts / fillers) 규칙

- **브랜드명은 실존 브랜드를 한 글자 정도 비튼 패러디**로 씁니다 (올리브영 → 오리브영, 엽떡 → 업떡). 실제 상호·로고 그대로 금지.
- `bg`/`fg`는 원 브랜드의 대표 색에 가깝게. `style`: `'panel'`(기본 판 간판) · `'flat'`(얇은 판) · `'channel'`(어두운 판 위 채널 글자, `bg`가 글자색이 됨).
- **고증**: 그 해 그 거리에 실제로 있었던 브랜드만. 국내 첫 매장 시기를 PR에 출처로 남깁니다 (예: 무신사 스탠다드 오프라인 1호점 2021년 → 2026에만).
- `aframe`: 문구가 있으면 가게 앞에 입간판이 섭니다. 연도당 최대 6개만 세워지니 과하지 않게.
- `font`: `'default'`(두꺼운 손글씨풍) · `'sans'`(반듯한 고딕) · `'light'`(얇은 고딕). `mark`: 글자 앞 단순 도형 — leaf · heart · cup · flame · star · drop · circle · bar · bolt · film.
  **실제 브랜드 로고 이미지는 쓰지 않습니다** (살짝 고쳐도 원래 로고로 알아볼 수 있으면 상표권 문제). 색 + 글꼴 + 단순 도형으로만 느낌을 냅니다.

### 영화관 · TV 고증 규칙

- 영화는 영화진흥위원회 통합전산망(KOBIS) 그 해 흥행 상위작. `note`에 관객 수, PR에 출처 링크
- 영화관 키오스크·매표소는 그 해 실제 운영 방식대로: 2013 유인 매표소 + 무인발권기 / 2020 매표소·매점 통합 + 키오스크, 방역(발열 체크·QR·띄어앉기) / 2026 키오스크 중심
- 포스터·화면은 제목 글자 + 장르 색만. 실제 포스터 이미지·배우 얼굴·장면 금지

가게 안 포스터는 `src/data/shopPosters.js`가 가게 종류별로 정합니다(편의점 1+1, 옷가게 시즌 세일, 화장품은 `cosmetics` 상품 등).

### bgm

8분음표 16칸(2마디) 루프입니다. 숫자는 MIDI 노트(60 = 가운데 도), `null`은 쉼.

```js
bgm: {
  bpm: 128, wave: 'square', bassWave: 'sawtooth', leadLen: 0.9, swing: false,
  lead: [72, null, 72, 74, ...16칸],
  bass: [48, 48, 55, 55, ...16칸],
  kick: [0, 2, 4, 6, 8, 10, 12, 14],  // 몇 번째 칸에서 칠지
  hat: [1, 3, 5, ...],
  clap: [4, 12],                       // 선택
  pad: [[57, 60, 64, 67], [53, 57, 60, 64]], // 선택: 1마디·2마디 코드
}
```

⚠️ 실제 곡의 멜로디를 그대로 옮기지 마세요 (저작권). "그 시절 느낌"의 오리지널로 만듭니다.

## 고증 원칙

- 노래·유행·사건은 **출처 링크**를 PR에 남깁니다 (차트 기사, 공식 결산 등)
- 실존 상호·상표·로고는 쓰지 않습니다 (가상 이름 사용)
- 실존 인물을 비하하거나 사실과 다른 말을 지어내는 게시글은 쓰지 않습니다
- 가격은 "분위기용 예시"로 화면에 표시됩니다 — 그래도 그럴듯한 수준으로
