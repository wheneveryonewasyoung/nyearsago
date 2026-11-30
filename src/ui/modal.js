import { $, esc } from '../core/utils.js';

/**
 * 공용 모달. 화면마다 onClick(버튼, 이벤트) / onClose 를 넘겨서 씀.
 * kind: 지금 열린 화면 종류 (같은 화면을 다시 그릴 때 구분용)
 */
export const modal = { kind: '', onClick: null, onClose: null };

export function openModal(title, sub, html, { kind = '', onClick = null, onClose = null } = {}) {
  if (isModalOpen() && modal.onClose) modal.onClose();
  Object.assign(modal, { kind, onClick, onClose });
  $('#mTitle').innerHTML = esc(title) + (sub ? `<span class="yr">${esc(sub)}</span>` : '');
  $('#mBody').innerHTML = html;
  $('#modal').hidden = false;
  $('#mClose').focus();
}

export function setModalBody(html) {
  $('#mBody').innerHTML = html;
}

export function closeModal() {
  if ($('#modal').hidden) return;
  $('#modal').hidden = true;
  const fn = modal.onClose;
  Object.assign(modal, { kind: '', onClick: null, onClose: null });
  if (fn) fn();
}

export const isModalOpen = () => !$('#modal').hidden;

$('#mClose').addEventListener('click', closeModal);
$('#modal').addEventListener('click', (e) => {
  if (e.target.id === 'modal') closeModal();
});
$('#mBody').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b && modal.onClick) modal.onClick(b, e);
});
