/**
 * 가게 목록과 거리 배치.
 * - 공통 가게(COMMON_SHOPS)는 모든 연도에 있음
 * - 연도 전용 가게는 data/years/<연도>.js 의 shops 배열(4개)로 지정
 * - 실내 맵과 기능은 src/interiors/ 에 key 이름으로 구현
 */
export const SHOPS = {
  // 공통
  conv: { name: '편해요24', full: '편의점' },
  cloth: { name: '그때그옷', full: '옷가게' },
  karaoke: { name: '별빛 노래방', full: '노래방' },
  cos: { name: '꽃피부', full: '화장품 가게' },
  school: { name: '은행중학교', full: '학교' },
  // 2013
  pcbang: { name: '레벨업 PC방', full: 'PC방' },
  phoneshop: { name: 'LTE 폰마트', full: '휴대폰 할인매장' },
  arcade: { name: '추억 오락실', full: '오락실' },
  album: { name: '음반나라', full: '음반 매장' },
  // 2020
  // 2020 — 그 시절 유행 가게 이름 느낌의 가상 상호 (실존 상호 아님)
  pharmacy: { name: '은행중앙약국', full: '약국 · 공적 마스크' },
  bubbletea: { name: '흑당공방', full: '흑당 버블티' },
  malatang: { name: '홍마라탕', full: '마라탕' },
  mealkit: { name: '오늘밀키트 24', full: '무인 밀키트' },
  // 2026
  popup: { name: 'POP-UP 은행', full: '팝업스토어' },
  photobooth: { name: '네컷하우스', full: '셀프 사진관' },
  icecream: { name: '얼음나라', full: '무인 아이스크림' },
  cardshop: { name: '카드던전', full: '카드샵' },
};

export const COMMON_SHOPS = ['conv', 'cloth', 'karaoke', 'cos'];

/** 거리 양쪽 슬롯 [중심 x, 폭]. 가운데(x −4.75~4.75)는 교차로 */
export const SLOTX = [
  [-19.5, 9.4],
  [-9.5, 9.4],
  [9.5, 9.4],
  [19.5, 9.4],
];

/**
 * 슬롯 배치: 'C0'~'C3' = 공통 가게 순서, 'Y0'~'Y3' = 그 해 전용 가게 순서
 * 북쪽(z+)·남쪽(z−) 각각 왼쪽(x−)부터
 */
export const LAYOUT = {
  north: ['C0', 'Y0', 'C1', 'Y1'],
  south: ['C2', 'Y2', 'C3', 'Y3'],
};
