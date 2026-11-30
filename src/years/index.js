/**
 * 연도 레지스트리 — src/years/<4자리 연도>/data.js 를 자동으로 모두 불러온다.
 * 새 연도는 폴더만 만들면 등록됨 (이 파일은 고치지 않음). 방법은 src/years/README.md
 */
import { applyYearItems } from '../data/items.js';

const mods = import.meta.glob('./[0-9][0-9][0-9][0-9]/data.js', { eager: true, import: 'default' });
const list = Object.values(mods).sort((a, b) => a.year - b.year);
list.forEach(applyYearItems); // 연도별 옷 아이템 추가·유행 표시

export const YEARS = Object.fromEntries(list.map((y) => [y.year, y]));
export const YEAR_LIST = list.map((y) => y.year);
export const DEFAULT_YEAR = YEAR_LIST[0];
