/**
 * 연도 폴더의 코드 모듈 자동 등록 (브라우저 전용 — three.js를 쓰는 파일들)
 *  - shops.js : 그 해 전용 가게 실내 (export const <가게key> = { key, size, build ... })
 *  - props.js : 그 해 거리 소품 (export default { 이름(group, colliders) { ... } })
 * 이 파일은 고치지 않아도 된다.
 */
const shopMods = import.meta.glob('./[0-9][0-9][0-9][0-9]/shops.js', { eager: true });
const propMods = import.meta.glob('./[0-9][0-9][0-9][0-9]/props.js', { eager: true, import: 'default' });
const yearOf = (path) => +path.match(/\/(\d{4})\//)[1];

/** 모든 연도의 가게 실내 모듈 목록 */
export const YEAR_SHOPS = Object.values(shopMods);
/** { 2013: { hotteok(group, cols) {...} }, ... } */
export const YEAR_PROPS = Object.fromEntries(Object.entries(propMods).map(([p, m]) => [yearOf(p), m || {}]));
