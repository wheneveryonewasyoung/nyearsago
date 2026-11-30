import { $, esc } from '../core/utils.js';
import { S } from '../core/state.js';
import { YEARS, YEAR_LIST } from '../data/years/index.js';
import { SHOPS } from '../data/shops.js';

export function toast(text, ms = 3200) {
  const box = $('#toast');
  const d = document.createElement('div');
  d.textContent = text;
  box.appendChild(d);
  setTimeout(() => d.remove(), ms);
  while (box.children.length > 3) box.firstChild.remove();
}

export function updateNowPlaying() {
  const s = YEARS[S.year].song;
  $('#np').innerHTML = `<b>${esc(s.artist)} 「${esc(s.title)}」</b> 분위기 BGM`;
}

export function renderMuteIcon() {
  $('#muteIco').innerHTML = S.muted
    ? '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>'
    : '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>';
  $('#btnMute').setAttribute('aria-label', S.muted ? '배경음악 켜기' : '배경음악 끄기');
}

/** 좌상단 장소 표시와 뒤로가기 버튼 의미 (거리: 처음 화면 / 가게: 거리로 나가기) */
export function renderPlace() {
  const inShop = !!S.place;
  $('#place').textContent = inShop ? SHOPS[S.place].name : '대전 은행동';
  $('#btnBack').setAttribute('aria-label', inShop ? '거리로 나가기' : '캐릭터 다시 만들기');
  $('#btnBack').title = inShop ? '거리로 나가기' : '처음 화면';
}

/** 연도 선택 버튼 HTML (상단 HUD + 온보딩 공용) */
export const yearButtons = () =>
  YEAR_LIST.map(
    (y) => `<button type="button" data-y="${y}" aria-pressed="${y === S.year}">${y}</button>`,
  ).join('');

export function renderYearSegs() {
  $('#ySeg').innerHTML = yearButtons();
  $('#ySegIntro').innerHTML = yearButtons();
}
