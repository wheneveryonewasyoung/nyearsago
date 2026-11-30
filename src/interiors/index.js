/**
 * 가게 실내 레지스트리.
 * - 모든 연도 공통 가게(편의점·옷가게·노래방·화장품·학교·아파트·영화관·모퉁이 가게)는 이 폴더
 * - 연도 전용 가게는 src/years/<연도>/shops.js 에 두면 자동 등록 (여기 고칠 필요 없음)
 */
import * as common from './common.js';
import * as apartment from './apartment.js';
import * as cinema from './cinema.js';
import * as fillers from './fillers.js';
import { YEAR_SHOPS } from '../years/modules.js';

export const INTERIORS = Object.fromEntries(
  [common, apartment, cinema, fillers, ...YEAR_SHOPS].flatMap((mod) =>
    Object.values(mod)
      .filter((v) => v && v.key && v.build)
      .map((v) => [v.key, v]),
  ),
);
