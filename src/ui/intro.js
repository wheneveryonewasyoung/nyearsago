import { $ } from '../core/utils.js';
import { S } from '../core/state.js';
import { DEFAULT_OUTFIT } from '../data/items.js';
import { player, rebuildActor } from '../actors/actors.js';
import { renderYearSegs } from './hud.js';

/*
 * 온보딩: 닉네임 · 성별 · 연도. 모두 기본 복장(흰 티 + 청바지)으로 시작하고 옷은 옷가게에서 바꿈.
 * TODO(로그인): 실제 로그인 붙일 때 이 화면 앞에 로그인 단계 추가, 프로필은 서버에 저장.
 */
const MIN_NICK = 2;

export function refreshIntro() {
  $('#gSeg')
    .querySelectorAll('button')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === S.gender));
  renderYearSegs();
  if (player.gender !== S.gender || !player.group) {
    player.gender = S.gender;
  }
  rebuildActor(player);
  $('#goBtn').disabled = S.nick.trim().length < MIN_NICK;
}

/** 처음 들어갈 때 기본 복장으로 */
export function resetOutfit() {
  player.outfit = { ...DEFAULT_OUTFIT };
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
