/**
 * 들어갈 수 있는 핵심 건물. key는 ui/buildings.js의 화면과 연결됨.
 * 연도별 내용(메뉴, 공지 등)은 data/years/<연도>.js 에 있음.
 */
export const KEYS = {
  conv: { n: '편해요24', full: '편의점' },
  cloth: { n: '그때그옷', full: '옷가게' },
  cos: { n: '꽃피부', full: '화장품 가게' },
  food: { n: '은행동 칼국수', full: '식당' },
  school: { n: '은행중학교', full: '학교' },
};

/** 거리 양쪽 건물 슬롯 [중심 x, 폭]. 가운데(-4.8~4.8)는 교차로 */
export const SLOTX = [
  [-38, 7.4],
  [-29, 8.4],
  [-19.5, 8.4],
  [-9.5, 9.4],
  [9.5, 9.4],
  [19.5, 8.4],
  [29, 8.4],
  [38, 7.4],
];

/** 슬롯 index → 핵심 건물 key. 나머지 슬롯은 연도별 fillers 간판으로 채움 */
export const NORTH = { 1: 'conv', 2: 'cloth', 4: 'cos' };
export const SOUTH = { 1: 'food' };
