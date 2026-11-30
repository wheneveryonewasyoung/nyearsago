/**
 * 가게 실내 레지스트리. key는 data/shops.js 의 SHOPS key와 같아야 함.
 * 새 가게: ① data/shops.js에 이름 추가 ② 여기 파일 중 하나(또는 새 파일)에 정의 ③ 아래에 등록
 * ④ 연도 전용이면 data/years/<연도>.js 의 shops 배열에 key 추가
 */
import * as common from './common.js';
import * as y2013 from './shops2013.js';
import * as y2020 from './shops2020.js';
import * as y2026 from './shops2026.js';
import * as apartment from './apartment.js';
import * as cinema from './cinema.js';
import * as fillers from './fillers.js';

export const INTERIORS = Object.fromEntries(
  [common, y2013, y2020, y2026, apartment, cinema, fillers].flatMap((mod) =>
    Object.values(mod)
      .filter((v) => v && v.key && v.build)
      .map((v) => [v.key, v]),
  ),
);
