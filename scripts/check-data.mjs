// 연도 데이터 검증: npm run check
// 새 연도/아이템을 추가한 뒤 PR 올리기 전에 돌려보세요. CI에서도 실행됩니다.
import { readdirSync, existsSync } from 'node:fs';
import { ITEMS, getItem, applyYearItems } from '../src/data/items.js';
import { SHOPS, COMMON_SHOPS } from '../src/data/shops.js';
import { GENRE } from '../src/data/cinema.js';

const REQUIRED = [
  'year',
  'song',
  'chart',
  'scene',
  'led',
  'signs',
  'shops',
  'storefronts',
  'fillers',
  'cinema',
  'movies',
  'tv',
  'posters',
  'chatter',
  'greet',
  'names',
  'npcLooks',
  'school',
  'conv',
  'cosmetics',
  'bgm',
];
// src/years/<4자리 연도>/data.js 를 모두 읽음 (브라우저의 src/years/index.js 와 같은 규칙)
const YEARS_DIR = new URL('../src/years/', import.meta.url);
const YEAR_LIST = readdirSync(YEARS_DIR)
  .filter((d) => /^\d{4}$/.test(d))
  .map(Number)
  .sort((a, b) => a - b);
const YEARS = {};
for (const y of YEAR_LIST) {
  YEARS[y] = (await import(new URL(`${y}/data.js`, YEARS_DIR))).default;
  applyYearItems(YEARS[y]);
}
const errors = [];
const err = (y, m) => errors.push(`[${y}] ${m}`);

for (const y of YEAR_LIST) {
  const Y = YEARS[y];
  for (const k of REQUIRED) if (Y[k] == null) err(y, `필수 필드 없음: ${k}`);
  if (Y.year !== y) err(y, 'year 값이 파일과 다름');
  if ((Y.posters || []).length < 4) err(y, 'posters는 4개 이상 필요');
  if ((Y.shops || []).length !== 4) err(y, 'shops(연도 전용 가게)는 정확히 4개');
  for (const k of Y.shops || []) {
    if (COMMON_SHOPS.includes(k) || SHOPS[k])
      err(y, `shops: ${k}는 공용 가게 key라 연도 전용으로 쓸 수 없음`);
    if (!Y.storefronts?.[k]?.full) err(y, `storefronts.${k}: 연도 전용 가게는 full(업종 이름)도 필요`);
  }
  if (!existsSync(new URL(`${y}/shops.js`, YEARS_DIR)))
    err(y, `src/years/${y}/shops.js 없음 (전용 가게 실내)`);
  else {
    const src = (await import('node:fs')).readFileSync(new URL(`${y}/shops.js`, YEARS_DIR), 'utf8');
    for (const k of Y.shops || [])
      if (!new RegExp(`key:\\s*'${k}'`).test(src)) err(y, `shops.js에 key: '${k}' 실내 정의 없음`);
  }
  if (Y.props) err(y, 'props 필드는 없어짐 — 소품은 src/years/<연도>/props.js 에 함수로 두면 자동 실행');
  for (const k of [...COMMON_SHOPS, ...(Y.shops || [])])
    if (!Y.storefronts?.[k]?.name) err(y, `storefronts.${k}: 간판 이름(name) 필요`);
  if ((Y.fillers || []).length !== 4 || Y.fillers.some((f) => !f.name || !f.bg || !f.fg))
    err(y, 'fillers는 { name, bg, fg } 4개');
  const KINDS = ['tteok', 'cafe', 'tea', 'bakery', 'beauty', 'daiso'];
  for (const f of Y.fillers || []) {
    if (!KINDS.includes(f.kind)) err(y, `fillers.${f.name}.kind는 ${KINDS.join('/')} 중 하나`);
    if (!Array.isArray(f.menu) || f.menu.length < 2 || f.menu.some((m) => m.length !== 2))
      err(y, `fillers.${f.name}.menu는 [[이름, 가격], ...] 2개 이상`);
  }
  const FONTS = ['default', 'sans', 'light'];
  const MARKS = ['leaf', 'heart', 'cup', 'flame', 'star', 'drop', 'circle', 'bar', 'bolt', 'film'];
  for (const [k, v] of [
    ...Object.entries(Y.storefronts || {}),
    ...(Y.fillers || []).map((f, i) => [`fillers[${i}]`, f]),
  ]) {
    if (v.style && !['panel', 'flat', 'channel'].includes(v.style)) err(y, `${k}.style 오류`);
    if (v.font && !FONTS.includes(v.font)) err(y, `${k}.font는 ${FONTS.join('/')} 중 하나`);
    if (v.mark && !MARKS.includes(v.mark)) err(y, `${k}.mark는 ${MARKS.join('/')} 중 하나`);
  }
  // 영화관 · 영화 · TV
  const C = Y.cinema || {};
  for (const k of ['name', 'bg', 'fg', 'ticket']) if (!C[k]) err(y, `cinema.${k} 필요`);
  if (typeof C.counter !== 'boolean') err(y, 'cinema.counter(유인 매표소 여부)는 true/false');
  if (!(C.kiosks >= 0)) err(y, 'cinema.kiosks(무인발권기 수) 필요');
  if ((Y.movies || []).length !== 4) err(y, 'movies는 상영관 수만큼 정확히 4편');
  if ((C.halls || []).length !== (Y.movies || []).length) err(y, 'cinema.halls 개수 = movies 개수');
  for (const m of Y.movies || []) {
    if (!m.title || !m.when || !m.note) err(y, `movies: { title, genre, when, note } 필요 (${m.title})`);
    if (!GENRE[m.genre]) err(y, `movies.${m.title}: genre는 ${Object.keys(GENRE).join('/')} 중 하나`);
  }
  if ((Y.tv || []).length < 4) err(y, 'tv는 4개 이상');
  for (const t of Y.tv || [])
    if (!t.ch || !t.title || !['variety', 'drama', 'audition', 'news'].includes(t.kind))
      err(y, `tv: { ch, slot, title, kind(variety/drama/audition/news) } 확인 (${t.title})`);
  for (const k of ['drinks', 'snacks']) if (!Array.isArray(Y.conv?.[k])) err(y, `conv.${k} 배열 필요`);
  for (const lk of Y.npcLooks || [])
    for (const slot of Object.keys(ITEMS))
      if (!getItem(slot, lk[slot])) err(y, `npcLooks: 없는 아이템 ${slot}:${lk[slot]}`);
  for (const c of [...(Y.conv?.drinks || []), ...(Y.conv?.snacks || [])])
    for (const [slot, id] of Object.entries(c.equip || {}))
      if (!getItem(slot, id)) err(y, `conv.equip: 없는 아이템 ${slot}:${id}`);
  const b = Y.bgm || {};
  for (const k of ['lead', 'bass'])
    if (!Array.isArray(b[k]) || b[k].length !== 16) err(y, `bgm.${k}는 16칸이어야 함`);
  if (b.pad && b.pad.length !== 2) err(y, 'bgm.pad는 2개 코드');
  if (!Y.signs?.length) err(y, 'signs 비어 있음');
}
for (const slot in ITEMS)
  for (const it of ITEMS[slot]) {
    if (it.eras !== 'ALL' && !Array.isArray(it.eras)) errors.push(`[items] ${slot}:${it.id} eras 형식 오류`);
    const unused = Array.isArray(it.eras) && it.eras.every((e) => !YEAR_LIST.includes(e));
    if (unused) console.warn(`경고: ${slot}:${it.id} 은(는) 등록된 연도 어디에서도 유행이 아님`);
  }

if (errors.length) {
  console.error('데이터 오류:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`데이터 OK — 연도 ${YEAR_LIST.join(', ')}`);
