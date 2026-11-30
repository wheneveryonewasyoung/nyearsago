/**
 * 의상 아이템 정의
 * - eras: 이 아이템이 "유행"인 연도 목록. 목록에 없는 연도에 입으면 NPC가 수군거림
 *   (가장 늦은 era보다 현재 연도가 크면 '지난 유행', 작으면 '아직 안 나옴')
 * - s: 3D 모양 힌트 (avatar.js 참고)
 *   top: j(기본) | puffy(부한 패딩) | long(롱패딩)
 *   bottom: n(기본) | skinny | wide | skirt
 *   head: cap | snap | beanie
 * - say: (선택) 이 아이템 전용 수군거림 문구 { past: [], future: [] }
 * 연도 브랜치에서는 이 파일 대신 src/years/<연도>/data.js 의 items 로 추가·표시하세요 (applyYearItems).
 */
export const ITEMS = {
  top: [
    { id: 'tee', n: '기본 흰 티셔츠', c: 0xf1efe8, eras: 'ALL', s: 'j' },
    { id: 'uniform_j', n: '교복 재킷', c: 0x2f3d63, eras: 'ALL', s: 'j' },
    { id: 'gwajam', n: '과잠', c: 0x35507a, eras: 'ALL', s: 'j' },
    { id: 'down', n: '프리미엄 다운 패딩', c: 0x1f2022, eras: [2013], s: 'puffy' },
    { id: 'cardi', n: '니트 가디건', c: 0xc9b38f, eras: [2013], s: 'j' },
    { id: 'longpad', n: '롱패딩', c: 0x18191b, eras: [2020], s: 'long' },
    { id: 'fleece', n: '뽀글이 플리스', c: 0xece4d6, eras: [2020], s: 'puffy' },
    { id: 'oversize', n: '오버핏 맨투맨', c: 0x8aa3b8, eras: [2020, 2026], s: 'j' },
    { id: 'gorp', n: '고프코어 바람막이', c: 0x6f7f4f, eras: [2026], s: 'j' },
    { id: 'varsity', n: '바시티 재킷', c: 0x7a2430, eras: [2026], s: 'j' },
  ],
  bottom: [
    { id: 'straight', n: '기본 일자 청바지', c: 0x4a5f86, eras: 'ALL', s: 'n' },
    { id: 'uniform_p', n: '교복 바지', c: 0x2a2d36, eras: 'ALL', s: 'n' },
    { id: 'uniform_s', n: '교복 치마', c: 0x3a3f58, eras: 'ALL', s: 'skirt' },
    { id: 'skinny', n: '스키니진', c: 0x3b4f7a, eras: [2013], s: 'skinny' },
    { id: 'mini', n: '플레어 미니스커트', c: 0xd9c7b0, eras: [2013], s: 'skirt' },
    { id: 'jogger', n: '트레이닝 조거', c: 0x55585e, eras: [2020], s: 'n' },
    { id: 'slacks', n: '와이드 슬랙스', c: 0x2b2b2b, eras: [2020, 2026], s: 'wide' },
    { id: 'wdenim', n: '와이드 데님', c: 0x6d8db5, eras: [2026], s: 'wide' },
  ],
  head: [
    { id: 'none', n: '없음', c: 0xffffff, eras: 'ALL' },
    { id: 'snapback', n: '스냅백', c: 0xc23b3b, eras: [2013], s: 'snap' },
    { id: 'cap', n: '볼캡', c: 0xeae6dc, eras: [2020, 2026], s: 'cap' },
    { id: 'beanie', n: '비니', c: 0x4a4a52, eras: [2013, 2026], s: 'beanie' },
  ],
  face: [
    { id: 'none', n: '없음', c: 0xffffff, eras: 'ALL' },
    {
      id: 'mask',
      n: '덴탈 마스크',
      c: 0xdfeaf2,
      eras: [2020],
      say: {
        future: ['오늘 황사 심한가? 웬 마스크…', '감기 걸렸나 봐, 마스크 썼네'],
        past: ['아직 마스크 쓰는구나', '감기 걸렸나? 마스크 썼네'],
      },
    },
  ],
  ear: [
    { id: 'none', n: '없음', c: 0xffffff, eras: 'ALL' },
    { id: 'wired', n: '유선 이어폰', c: 0xf5f5f5, eras: [2013] },
    { id: 'buds', n: '무선 이어폰', c: 0xf5f5f5, eras: [2020, 2026] },
  ],
};

/** 'ALL'은 모든 연도에서 유행으로 취급 */
export const isInEra = (item, year) => item.eras === 'ALL' || item.eras.includes(year);
export const lastEra = (item) => (item.eras === 'ALL' ? Infinity : Math.max(...item.eras));

export const SLOTS = [
  ['top', '상의'],
  ['bottom', '하의'],
  ['head', '모자'],
  ['face', '마스크'],
  ['ear', '이어폰'],
];

const INDEX = {};
for (const slot in ITEMS) for (const it of ITEMS[slot]) INDEX[slot + ':' + it.id] = it;
export const getItem = (slot, id) => INDEX[slot + ':' + id];

/** 처음 입장할 때 입는 기본 복장 (어느 연도에도 무난함). 옷은 옷가게에서 바꿈 */
export const DEFAULT_OUTFIT = { top: 'tee', bottom: 'straight', head: 'none', face: 'none', ear: 'none' };

/** 연도 데이터에서 NPC 룩을 짧게 쓰기 위한 헬퍼 */
export const look = (top, bottom, head = 'none', face = 'none', ear = 'none') => ({
  top,
  bottom,
  head,
  face,
  ear,
});

/**
 * 연도 폴더 data.js 의 items 반영 (src/years/index.js 와 check-data 가 호출)
 *   items: {
 *     add:   { top: [{ id: 'newcoat', n: '이름', c: 0x112233, s: 'j' }] },   // 새 아이템 (eras 생략 시 그 해만)
 *     trend: { bottom: ['slacks'] },                                         // 기존 아이템을 그 해 유행으로 표시
 *   }
 */
export function applyYearItems(Y) {
  const it = Y.items;
  if (!it) return;
  for (const [slot, list] of Object.entries(it.add || {}))
    for (const item of list)
      if (ITEMS[slot] && !ITEMS[slot].some((x) => x.id === item.id))
        ITEMS[slot].push({ eras: [Y.year], ...item });
  for (const [slot, ids] of Object.entries(it.trend || {}))
    for (const id of ids) {
      const x = ITEMS[slot]?.find((i) => i.id === id);
      if (x && Array.isArray(x.eras) && !x.eras.includes(Y.year)) x.eras.push(Y.year);
    }
}
