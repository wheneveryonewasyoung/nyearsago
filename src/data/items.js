/**
 * 의상 아이템 정의
 * - eras: 이 아이템이 "유행"인 연도 목록. 목록에 없는 연도에 입으면 NPC가 수군거림
 *   (가장 늦은 era보다 현재 연도가 크면 '지난 유행', 작으면 '아직 안 나옴')
 * - s: 3D 모양 힌트 (avatar.js 참고)
 *   top: j(기본) | puffy(부한 패딩) | long(롱패딩)
 *   bottom: n(기본) | skinny | wide | skirt
 *   head: cap | snap | beanie
 * - say: (선택) 이 아이템 전용 수군거림 문구 { past: [], future: [] }
 * 새 연도를 추가하면 해당 연도에 유행한 아이템의 eras에 연도를 추가하세요.
 */
export const ITEMS = {
  top: [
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

/** 온보딩 기본 옷차림 프리셋 (성별별) */
export const LOOKS = [
  {
    id: 'school',
    n: '교복',
    m: { top: 'uniform_j', bottom: 'uniform_p', head: 'none', face: 'none', ear: 'none' },
    f: { top: 'uniform_j', bottom: 'uniform_s', head: 'none', face: 'none', ear: 'none' },
  },
  {
    id: 'casual',
    n: '캐주얼',
    m: { top: 'oversize', bottom: 'slacks', head: 'cap', face: 'none', ear: 'buds' },
    f: { top: 'oversize', bottom: 'slacks', head: 'cap', face: 'none', ear: 'buds' },
  },
  {
    id: 'hiphop',
    n: '힙합 감성',
    m: { top: 'down', bottom: 'skinny', head: 'snapback', face: 'none', ear: 'wired' },
    f: { top: 'down', bottom: 'skinny', head: 'snapback', face: 'none', ear: 'wired' },
  },
];

/** 연도 데이터에서 NPC 룩을 짧게 쓰기 위한 헬퍼 */
export const look = (top, bottom, head = 'none', face = 'none', ear = 'none') => ({
  top,
  bottom,
  head,
  face,
  ear,
});
