/**
 * 연도 레지스트리.
 * 새 연도 추가: ① 2013.js를 복사해 <연도>.js 작성 ② 아래 import/배열에 추가
 * ③ data/items.js에서 그 해 유행 아이템의 eras에 연도 추가 ④ npm run check
 */
import y2013 from './2013.js';
import y2020 from './2020.js';
import y2026 from './2026.js';

const list = [y2013, y2020, y2026].sort((a, b) => a.year - b.year);

export const YEARS = Object.fromEntries(list.map((y) => [y.year, y]));
export const YEAR_LIST = list.map((y) => y.year);
export const DEFAULT_YEAR = YEAR_LIST[0];
