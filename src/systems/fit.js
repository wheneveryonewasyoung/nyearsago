import { rnd } from '../core/utils.js';
import { S } from '../core/state.js';
import { YEARS } from '../data/years/index.js';
import { SLOTS, getItem, isInEra, lastEra } from '../data/items.js';
import { player } from '../actors/actors.js';

/**
 * 유행 판정. 착용한 아이템마다 현재 연도에 유행인지 계산.
 * rows: [{ slot, label, item, ok, dir }] — dir: 'past' | 'future' | 'required'
 */
export function fitInfo(year = S.year, outfit = player.outfit) {
  const Y = YEARS[year];
  const rows = [];
  for (const [slot, label] of SLOTS) {
    const id = outfit[slot];
    if (id === 'none') {
      const req = Y.required && Y.required[slot];
      if (req)
        rows.push({ slot, label, item: { n: req.label }, ok: false, dir: 'required', message: req.message });
      continue;
    }
    const item = getItem(slot, id);
    const ok = isInEra(item, year);
    rows.push({ slot, label, item, ok, dir: ok ? null : lastEra(item) < year ? 'past' : 'future' });
  }
  const good = rows.filter((r) => r.ok).length;
  return { rows, pct: rows.length ? Math.round((good / rows.length) * 100) : 100 };
}

/** 안 맞는 옷이 있으면 NPC가 할 수군거림 한 줄, 없으면 null */
export function whisperLine() {
  const bad = fitInfo().rows.filter((r) => !r.ok);
  if (!bad.length) return null;
  const r = rnd(bad);
  if (r.dir === 'required') return rnd(r.message);
  if (r.item.say && r.item.say[r.dir]) return rnd(r.item.say[r.dir]);
  const n = r.item.n;
  return r.dir === 'past'
    ? rnd([`요즘 누가 ${n} 입어…`, `${n}? 완전 옛날 감성이다`, '저 사람 타임머신 타고 왔나 봐'])
    : rnd([`${n}? 저건 어디서 파는 거야?`, '처음 보는 스타일인데… 미래에서 왔나', '패션이 너무 앞서가는데?']);
}
