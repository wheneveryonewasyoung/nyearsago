import { esc, hex } from '../core/utils.js';
import { shopName, wallColors } from '../core/shop.js';
import { S } from '../core/state.js';
import { ITEMS, SLOTS, isInEra } from '../data/items.js';
import { player, rebuildActor, say } from '../actors/actors.js';
import { fitInfo } from '../systems/fit.js';
import { openModal, setModalBody, modal, isModalOpen } from './modal.js';

/** 옷가게 탈의실: 탭별로 옷을 고르면 바로 입고, 가진 옷(인벤토리)에도 추가됨 */
export function openWardrobe(tab = S.wardTab) {
  S.wardTab = tab;
  const slot = S.wardTab;
  const html = `<div class="tabs">${SLOTS.map(([k, l]) => `<button data-tab="${k}" aria-pressed="${k === slot}">${l}</button>`).join('')}</div>
  <div class="grid">${ITEMS[slot]
    .map((it) => {
      const on = player.outfit[slot] === it.id;
      if (it.id === 'none')
        return `<button class="it" data-wear="none" aria-pressed="${on}"><b>${esc(it.n)}</b></button>`;
      const ok = isInEra(it, S.year);
      return `<button class="it" data-wear="${esc(it.id)}" aria-pressed="${on}"><span class="c" style="background:${hex(it.c)}"></span><b>${esc(it.n)}</b><span class="badge ${ok ? 'ok' : 'no'}">${ok ? '요즘 많이 입어요' : '요즘은 잘 안 보여요'}</span></button>`;
    })
    .join('')}</div>
  <p class="note">입어본 옷은 인벤토리(I)에서 언제든 다시 갈아입을 수 있어요.</p>`;
  const onClick = (b) => {
    if (b.dataset.tab) return openWardrobe(b.dataset.tab);
    if (b.dataset.wear) {
      player.outfit[S.wardTab] = b.dataset.wear;
      S.owned.add(S.wardTab + ':' + b.dataset.wear);
      rebuildActor(player);
      openWardrobe(S.wardTab);
      if (fitInfo().pct === 100) say(player, `오늘 옷 완전 ${S.year} 감성!`);
    }
  };
  if (isModalOpen() && modal.kind === 'wardrobe') {
    setModalBody(html);
    modal.onClick = onClick;
  } else openModal(shopName('cloth'), `${S.year}년 · 탈의실`, html, { kind: 'wardrobe', onClick });
}
