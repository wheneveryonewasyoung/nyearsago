import { esc } from '../core/utils.js';
import { S } from '../core/state.js';
import { player, rebuildActor, say } from '../actors/actors.js';
import { openModal, closeModal } from './modal.js';
import { toast } from './hud.js';

/*
 * 가게 기능에서 공통으로 쓰는 화면/동작 모음.
 * 가게 파일(src/interiors/*)은 이 함수들만 불러서 기능을 만든다.
 */

const PRICE_NOTE = '<p class="note">가격은 그 시절 분위기를 위한 예시예요.</p>';

/**
 * 목록형 메뉴. rows: [{ name, desc?, price?, btn? }], onPick(row, index) — 반환값이 false가 아니면 닫힘
 */
export function menu({ title, sub = '', rows, btn = '고르기', note = '', onPick }) {
  const html =
    `<div class="rows">${rows
      .map(
        (r, i) =>
          `<div class="row"><div class="t"><b>${esc(r.name)}</b>${r.desc ? `<span>${esc(r.desc)}</span>` : ''}</div>${r.price ? `<span class="p">${esc(r.price)}</span>` : ''}<button class="act" data-i="${i}">${esc(r.btn || btn)}</button></div>`,
      )
      .join('')}</div>` +
    (rows.some((r) => r.price) ? PRICE_NOTE : '') +
    (note ? `<p class="note">${esc(note)}</p>` : '');
  openModal(title, sub || `${S.year}년`, html, {
    kind: 'menu',
    onClick: (b) => {
      if (b.dataset.i == null) return;
      const i = +b.dataset.i;
      if (onPick(rows[i], i) !== false) closeModal();
    },
  });
}

/** 단순 안내 (제목 + 본문 HTML + 확인 버튼) */
export function notice(title, sub, html, okLabel = '확인', onOk) {
  openModal(
    title,
    sub,
    html + `<div class="rows"><button class="act wide" data-ok>${esc(okLabel)}</button></div>`,
    {
      kind: 'notice',
      onClick: (b) => {
        if (b.dataset.ok == null) return;
        closeModal();
        if (onOk) onOk();
      },
    },
  );
}

/** 가방에 물건 넣기 */
export function addItem(name, from = '') {
  S.bag.unshift({ name, from, year: S.year });
  toast(`인벤토리에 담았어요 · ${name}`);
}

/** 옷 바로 입기 (산 물건이 마스크 같은 착용 아이템일 때) */
export function equip(outfitPatch) {
  for (const [slot, id] of Object.entries(outfitPatch)) S.owned.add(slot + ':' + id);
  Object.assign(player.outfit, outfitPatch);
  rebuildActor(player);
}

/** 플레이어 말풍선 */
export const playerSay = (text) => say(player, text);

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** 잠시 뒤 실행하되, 그 사이 가게를 나갔거나 연도가 바뀌었으면 취소 */
export function later(fn, ms) {
  const place = S.place;
  const year = S.year;
  setTimeout(() => {
    if (S.place === place && S.year === year) fn();
  }, ms);
}
