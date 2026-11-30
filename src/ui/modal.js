import { $, esc } from '../core/utils.js';

/** 공용 모달. kind로 지금 열린 화면 종류를 기억 (옷가게 화면 갱신용) */
export const modal = { kind: '' };

export function openModal(title, sub, html, kind = '') {
  modal.kind = kind;
  $('#mTitle').innerHTML = esc(title) + (sub ? `<span class="yr">${esc(sub)}</span>` : '');
  $('#mBody').innerHTML = html;
  $('#modal').hidden = false;
  $('#mClose').focus();
}

export function setModalBody(html) {
  $('#mBody').innerHTML = html;
}

export function closeModal() {
  $('#modal').hidden = true;
  modal.kind = '';
}

export const isModalOpen = () => !$('#modal').hidden;

$('#mClose').addEventListener('click', closeModal);
$('#modal').addEventListener('click', (e) => {
  if (e.target.id === 'modal') closeModal();
});
