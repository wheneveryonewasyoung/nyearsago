# 연도 데이터 작성 가이드

연도 하나 = `src/data/years/<연도>.js` 파일 하나입니다. 코드 수정 없이 데이터만으로 연도가 추가됩니다.

## 새 연도 추가 순서

1. `src/data/years/2013.js`를 복사해 `2016.js`로 저장하고 `year: 2016`으로 수정
   - 그 해 전용 가게 4곳(`shops`)이 아직 없으면 [INTERIORS.md](INTERIORS.md) 참고해서 실내도 만들기
2. `src/data/years/index.js`에 import 추가하고 배열에 넣기
3. `src/data/items.js`에서 그 해 유행한 아이템의 `eras`에 `2016` 추가 (새 아이템이 필요하면 추가)
4. `npm run check` → `npm run dev`로 걸어보며 확인
5. PR에 **출처 링크** 첨부

## 필드

| 필드 | 형식 | 설명 |
| --- | --- | --- |
| `song` | `{ title, artist, note }` | 그 해 대표곡. `note`에 근거(예: 가온 연간 1위) |
| `chart` | `[[곡, 가수], ...]` | 뮤직 앱 차트 5곡 |
| `scene` | `{ sky, sun, sunIntensity, hemi, sunPos, glow }` | 하늘색 · 햇빛 색/세기 · 주변광 · 해 방향 · 야간 조명(0~1) |
| `led` | `{ text, from, to }` | 아케이드 LED 천장 문구와 그라데이션 |
| `signs` | `[[배경, 글자], ...]` | 간판 색 팔레트 (그 시절 간판 느낌) |
| `shops` | `string[4]` | 그 해에만 있는 가게 4곳의 key (`data/shops.js`, 실내는 `src/interiors/`) |
| `props` | `string[]` | 거리 소품 이름 — `src/world/props.js`에 정의된 것 |
| `busAd` | `string` | 버스 정류장 광고 문구 |
| `posters` | `[{ title, sub, tag, bg, fg }]` | 거리·가게 포스터 (4개 이상). 글자 디자인만, 실존 인물 사진 금지 |
| `required` | `{ face: { label, message[] } }` | (선택) 이 해에 꼭 착용해야 하는 슬롯 (예: 2020 마스크) |
| `chatter` | `string[]` | 거리 NPC 혼잣말/대화 |
| `greet` | `string[]` | 인사(H) 받았을 때 대답 |
| `names` | `string[]` | NPC 이름 (그 시절 흔한 이름) |
| `npcLooks` | `look(상의, 하의, 모자, 마스크, 이어폰)[]` | NPC 옷차림. 앞의 3개는 옷가게 마네킹에도 쓰임 |
| `school` | `{ title, lines[], attend }` | 학교 칠판 공지와 '내 자리' 대사 |
| `conv` | `{ drinks: [], snacks: [] }` | 편의점 상품 `{ name, price, desc, equip? }`. `equip: { face: 'mask' }`면 사자마자 착용 |
| `cosmetics` | `[{ name, price, desc }]` | 화장품 가게 상품 |
| `bgm` | 아래 참고 | 오리지널 합성 BGM 패턴 |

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
