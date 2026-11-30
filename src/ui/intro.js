import { $, hex } from '../core/utils.js';
import { S } from '../core/state.js';
import { LOOKS, getItem } from '../data/items.js';
import { player, rebuildActor } from '../actors/actors.js';
import { renderYearSegs } from './hud.js';

/*
 * 온보딩: 닉네임 · 성별 · 기본 옷차림 · 연도.
 * TODO(로그인): 실제 로그인 붙일 때 이 화면 앞에 로그인 단계 추가, 프로필은 서버에 저장.
 */
const MIN_NICK = 2;

export const introOutfit = () => ({ ...LOOKS.find((l) => l.id === S.look)[S.gender] });

export function refreshIntro() {
  $('#gSeg')
    .querySelectorAll('button')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === S.gender));
  $('#lookSeg').innerHTML = LOOKS.map((l) => {
    const o = l[S.gender];
    const dots = [getItem('top', o.top).c, getItem('bottom', o.bottom).c];
    if (o.head !== 'none') dots.push(getItem('head', o.head).c);
    return `<button type="button" data-l="${l.id}" aria-pressed="${l.id === S.look}"><span class="sw">${dots.map((c) => `<i style="background:${hex(c)}"></i>`).join('')}</span>${l.n}</button>`;
  }).join('');
  renderYearSegs();
  player.outfit = introOutfit();
  player.gender = S.gender;
  rebuildActor(player);
  $('#goBtn').disabled = S.nick.trim().length < MIN_NICK;
}

/** onYear(year): 연도 선택 시, onStart(): 입장 버튼 */
export function initIntro({ onYear, onStart }) {
  $('#nick').value = S.nick;
  $('#nick').addEventListener('input', (e) => {
    S.nick = e.target.value;
    $('#goBtn').disabled = S.nick.trim().length < MIN_NICK;
  });
  $('#gSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) {
      S.gender = b.dataset.v;
      refreshIntro();
    }
  });
  $('#lookSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) {
      S.look = b.dataset.l;
      refreshIntro();
    }
  });
  $('#ySegIntro').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && +b.dataset.y !== S.year) {
      onYear(+b.dataset.y);
      refreshIntro();
    }
  });
  $('#introForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (S.nick.trim().length < MIN_NICK) return;
    S.nick = S.nick.trim();
    onStart();
  });
}
