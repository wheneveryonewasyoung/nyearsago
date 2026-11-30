import { $, esc, hex } from '../core/utils.js';
import { S } from '../core/state.js';
import { YEARS } from '../data/years/index.js';
import { KEYS } from '../data/buildings.js';
import { ITEMS, SLOTS, isInEra } from '../data/items.js';
import { player, rebuildActor, say, nearestNPC } from '../actors/actors.js';
import { fitInfo } from '../systems/fit.js';
import { openModal, setModalBody, closeModal, modal, isModalOpen } from './modal.js';
import { toast, updateFit } from './hud.js';
import { autoPost } from './phone.js';

/*
 * 건물 내부 화면. 건물 하나 = SCREENS의 함수 하나 (HTML 문자열 반환).
 * 버튼은 data-do="동작" data-i="index"로 만들고, 아래 ACTIONS에 동작을 추가.
 */
const PRICE_NOTE = '<p class="note">가격은 그 시절 분위기를 위한 예시예요.</p>';

const row = (title, desc, right, btn) =>
  `<div class="row"><div class="t"><b>${esc(title)}</b><span>${esc(desc)}</span></div>${right ? `<span class="p">${esc(right)}</span>` : ''}${btn}</div>`;

const SCREENS = {
  school: (Y) =>
    `<div class="board"><b>${esc(Y.school.title)}</b>${Y.school.lines.map(esc).join('<br>')}</div>
     <div class="rows">${row('교실 들어가기', '그 해의 학교 생활 한 장면', '', '<button class="act" data-do="attend">출석하기</button>')}</div>`,
  food: (Y) =>
    `<div class="rows">${Y.food.map((f, i) => row(f.name, f.desc, f.price, `<button class="act" data-do="eat" data-i="${i}">주문</button>`)).join('')}</div>${PRICE_NOTE}`,
  conv: (Y) =>
    `<div class="rows">${Y.conv.map((f, i) => row(f.name, f.desc, f.price, `<button class="act" data-do="buy" data-i="${i}">사기</button>`)).join('')}</div>${PRICE_NOTE}`,
  cos: (Y) =>
    `<div class="rows">${Y.cosmetics.map((f, i) => row(f.name, f.desc, '', `<button class="act ghost" data-do="try" data-i="${i}">써보기</button>`)).join('')}</div>`,
};

export function openBuilding(key) {
  if (key === 'cloth') return renderWardrobe();
  const K = KEYS[key];
  openModal(K.n, `${S.year}년 · ${K.full}`, SCREENS[key](YEARS[S.year]), key);
}

export function renderWardrobe() {
  const f = fitInfo();
  const slot = S.wardTab;
  const html = `<div class="tabs">${SLOTS.map(([k, l]) => `<button data-tab="${k}" aria-pressed="${k === slot}">${l}</button>`).join('')}</div>
  <div class="grid">${ITEMS[slot]
    .map((it) => {
      const on = player.outfit[slot] === it.id;
      const ok = isInEra(it, S.year);
      if (it.id === 'none')
        return `<button class="it" data-wear="none" aria-pressed="${on}"><b>${esc(it.n)}</b></button>`;
      return `<button class="it" data-wear="${esc(it.id)}" aria-pressed="${on}"><span class="c" style="background:${hex(it.c)}"></span><b>${esc(it.n)}</b><span class="badge ${ok ? 'ok' : 'no'}">${ok ? S.year + ' 유행' : '다른 시절 옷'}</span></button>`;
    })
    .join('')}</div>
  <p class="note">지금 유행 지수 <b>${f.pct}%</b></p><div class="fitbar"><i style="width:${f.pct}%"></i></div>`;
  if (isModalOpen() && modal.kind === 'cloth') setModalBody(html);
  else openModal(KEYS.cloth.n, `${S.year}년 · 옷가게`, html, 'cloth');
}

const ACTIONS = {
  attend(Y) {
    closeModal();
    say(player, Y.school.attend);
  },
  eat(Y, i) {
    closeModal();
    say(player, Y.food[i].name + ' 맛있다!');
    autoPost(`${KEYS.food.n}에서 ${Y.food[i].name} 먹는 중`);
  },
  buy(Y, i) {
    const it = Y.conv[i];
    closeModal();
    say(player, it.name + ' 득템!');
    if (it.equip) {
      Object.assign(player.outfit, it.equip);
      rebuildActor(player);
      updateFit();
      toast(`${it.name}을(를) 바로 착용했어요`);
    }
  },
  try(Y, i) {
    closeModal();
    toast(Y.cosmetics[i].name + '을(를) 발라봤어요');
    const n = nearestNPC(8);
    if (n) setTimeout(() => say(n, '피부 좋아 보인다~', false, 3000, n.name), 700);
  },
};

$('#mBody').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tab) {
    S.wardTab = b.dataset.tab;
    renderWardrobe();
    return;
  }
  if (b.dataset.wear) {
    player.outfit[S.wardTab] = b.dataset.wear;
    rebuildActor(player);
    const f = updateFit();
    renderWardrobe();
    if (f.pct === 100) say(player, `오늘 옷 완전 ${S.year} 감성!`);
    return;
  }
  const act = ACTIONS[b.dataset.do];
  if (act) act(YEARS[S.year], +b.dataset.i);
});
