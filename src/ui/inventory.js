import { $, esc, hex } from '../core/utils.js';
import { S } from '../core/state.js';
import { SLOTS, getItem } from '../data/items.js';
import { player, rebuildActor } from '../actors/actors.js';
import { setStudioAvatar, sizeStudio, renderStudio } from './studio.js';

/*
 * 인벤토리 (I 키): 왼쪽에 내 모습, 오른쪽에 착용 중인 옷 / 가진 옷 / 가방.
 * 가진 옷은 옷가게에서 입어본 것들. 여기서 다시 갈아입을 수 있음.
 */
const panel = $('#inv');
const isOpen = () => !panel.hidden;
let rot = 0.4;
let dragX = null;
let raf = 0;

function loop() {
  if (!isOpen()) return;
  if (dragX === null) rot += 0.006;
  renderStudio({ rotY: rot });
  raf = requestAnimationFrame(loop);
}

function render() {
  const o = player.outfit;
  $('#equip').innerHTML = SLOTS.map(([slot, label]) => {
    const it = getItem(slot, o[slot]);
    const owned = [...S.owned]
      .filter((k) => k.startsWith(slot + ':'))
      .map((k) => getItem(slot, k.split(':')[1]));
    const chips = owned
      .filter(Boolean)
      .map(
        (x) =>
          `<button class="chip" data-slot="${slot}" data-id="${esc(x.id)}" aria-pressed="${x.id === o[slot]}">${x.id === 'none' ? '' : `<i style="background:${hex(x.c)}"></i>`}${esc(x.n)}</button>`,
      )
      .join('');
    return `<div class="eq"><span class="eql">${label}</span><b>${esc(it.n)}</b><div class="chips">${chips}</div></div>`;
  }).join('');
  $('#bag').innerHTML = S.bag.length
    ? S.bag
        .map((b) => `<div class="bagi"><b>${esc(b.name)}</b><span>${esc(b.from)} · ${b.year}</span></div>`)
        .join('')
    : '<p class="empty">아직 비어 있어요. 가게에 들어가서 물건을 사보세요.</p>';
}

function refreshAvatar() {
  setStudioAvatar(player.outfit, player.gender, player.hair);
}

export function openInventory() {
  panel.hidden = false;
  const c = $('#studio');
  sizeStudio(c.clientWidth || 260, c.clientHeight || 340);
  refreshAvatar();
  render();
  cancelAnimationFrame(raf);
  loop();
}

export function closeInventory() {
  panel.hidden = true;
  cancelAnimationFrame(raf);
}

export const toggleInventory = () => (isOpen() ? closeInventory() : openInventory());
export const isInventoryOpen = isOpen;

$('#invClose').addEventListener('click', closeInventory);
panel.addEventListener('click', (e) => {
  if (e.target === panel) closeInventory();
  const b = e.target.closest('button.chip');
  if (!b) return;
  player.outfit[b.dataset.slot] = b.dataset.id;
  rebuildActor(player);
  refreshAvatar();
  render();
});
$('#studio').addEventListener('pointerdown', (e) => {
  dragX = e.clientX;
  e.target.setPointerCapture(e.pointerId);
});
$('#studio').addEventListener('pointermove', (e) => {
  if (dragX === null) return;
  rot += (e.clientX - dragX) * 0.012;
  dragX = e.clientX;
});
$('#studio').addEventListener('pointerup', () => (dragX = null));
