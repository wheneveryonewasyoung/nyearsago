import { S } from './state.js';
import { YEARS } from '../data/years/index.js';
import { shopInfo } from '../data/shops.js';

/** 지금 연도의 가게 정보 (간판 이름·색 포함) */
export const curShop = (key) => shopInfo(key, YEARS[S.year]);
export const shopName = (key) => curShop(key).name;

/**
 * 실내 벽 간판 색 [바탕, 글자]. channel 스타일(어두운 바탕 + 빛나는 글자)이면 바탕을 어둡게.
 * 연도 데이터에 색이 없으면 기본값 사용
 */
export function wallColors(key, dbg, dfg) {
  const s = curShop(key);
  if (!s.bg) return [dbg, dfg];
  return s.style === 'channel' ? ['#1b1c1e', s.bg] : [s.bg, s.fg];
}
