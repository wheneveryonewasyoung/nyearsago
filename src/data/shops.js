/**
 * 모든 연도 공통 가게 목록과 거리 배치. (연도 브랜치에서는 고치지 않는 공용 파일)
 * - 공통 가게(COMMON_SHOPS)는 모든 연도에 있음. 이름·색은 연도 data.js 의 storefronts 가 덮어씀
 * - 연도 전용 가게는 src/years/<연도>/data.js 의 shops 배열(4개) + storefronts[key] { name, full }
 *   실내는 src/years/<연도>/shops.js
 */
export const SHOPS = {
  // 공통
  conv: { name: '편해요24', full: '편의점' },
  cloth: { name: '그때그옷', full: '옷가게' },
  karaoke: { name: '별빛 노래방', full: '노래방' },
  cos: { name: '꽃피부', full: '화장품 가게' },
  school: { name: '새빛중학교', full: '학교' },
  // 골목 끝 (모든 연도)
  apartment: { name: '새빛마을 101동', full: '아파트 · 우리 집' },
  cinema: { name: 'CGW', full: '영화관' },
  cinemaHall: { name: '상영관', full: '상영관' },
  // 모퉁이 가게 (이름·종류는 연도 데이터 fillers[i])
  filler: { name: '가게', full: '' },
};

/**
 * 그 해의 가게 정보 = 기본값(SHOPS) + 연도 데이터 storefronts(간판 이름·색 덮어쓰기)
 * 예) 2020년 cos → { name: '오리브영', full: '화장품 가게', bg, fg, style, aframe }
 */
export const shopInfo = (key, Y) => ({
  ...SHOPS[key],
  ...((Y && Y.storefronts && Y.storefronts[key]) || {}),
});

export const COMMON_SHOPS = ['conv', 'cloth', 'karaoke', 'cos'];

/** 거리 양쪽 건물 슬롯 [중심 x, 정면 폭(m)]. 가운데(x −4.9~4.9)는 교차로 */
export const SLOTX = [
  [-28.75, 9.5],
  [-19.25, 9.5],
  [-9.6, 9.4],
  [9.6, 9.4],
  [19.25, 9.5],
  [28.75, 9.5],
];

/**
 * 슬롯 배치 (왼쪽 x−부터)
 *  'C0'~'C3' = 공통 가게, 'Y0'~'Y3' = 그 해 전용 가게 (들어갈 수 있음)
 *  'F0'~'F3' = 그 해 fillers 모퉁이 가게 (src/interiors/fillers.js 공용 실내)
 */
export const LAYOUT = {
  north: ['F0', 'C0', 'Y0', 'C1', 'Y1', 'F1'],
  south: ['F2', 'C2', 'Y2', 'C3', 'Y3', 'F3'],
};
