// 연도 데이터 검증: npm run check
// 새 연도/아이템을 추가한 뒤 PR 올리기 전에 돌려보세요. CI에서도 실행됩니다.
import { YEARS, YEAR_LIST } from '../src/data/years/index.js';
import { ITEMS, getItem } from '../src/data/items.js';

const PROPS = ['hotteok', 'distancing', 'scooters', 'kiosk']; // src/world/props.js 와 맞출 것
const REQUIRED = ['year', 'song', 'chart', 'scene', 'led', 'signs', 'fillers', 'busAd', 'phone', 'posts', 'replies', 'chatter', 'greet', 'names', 'npcLooks', 'school', 'food', 'conv', 'cosmetics', 'bgm'];
const errors = [];
const err = (y, m) => errors.push(`[${y}] ${m}`);

for (const y of YEAR_LIST) {
  const Y = YEARS[y];
  for (const k of REQUIRED) if (Y[k] == null) err(y, `필수 필드 없음: ${k}`);
  if (Y.year !== y) err(y, 'year 값이 파일과 다름');
  if ((Y.posts || []).length < 5) err(y, 'posts는 5개 이상 필요');
  for (const lk of Y.npcLooks || [])
    for (const slot of Object.keys(ITEMS)) if (!getItem(slot, lk[slot])) err(y, `npcLooks: 없는 아이템 ${slot}:${lk[slot]}`);
  for (const c of Y.conv || [])
    for (const [slot, id] of Object.entries(c.equip || {})) if (!getItem(slot, id)) err(y, `conv.equip: 없는 아이템 ${slot}:${id}`);
  for (const p of Y.props || []) if (!PROPS.includes(p)) err(y, `props: 없는 소품 ${p}`);
  const b = Y.bgm || {};
  for (const k of ['lead', 'bass']) if (!Array.isArray(b[k]) || b[k].length !== 16) err(y, `bgm.${k}는 16칸이어야 함`);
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
