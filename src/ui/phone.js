import { $, esc, rnd } from '../core/utils.js';
import { S } from '../core/state.js';
import { YEARS } from '../data/years/index.js';
import { KEYS } from '../data/buildings.js';
import { player } from '../actors/actors.js';
import { fitInfo } from '../systems/fit.js';

/*
 * 휴대폰: 홈 / 얼굴책(SNS) / 뮤직 / 유행체크.
 * 지금 게시글은 브라우저 메모리에만 있음. 백엔드 붙일 때 S.feeds 읽기/쓰기를 API로 교체.
 */
const AV_COLORS = ['#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#6d597a', '#457b9d', '#e76f51'];
const avColor = (n) => AV_COLORS[[...n].reduce((s, c) => s + c.charCodeAt(0), 0) % AV_COLORS.length];
const ago = (m) => (m < 1 ? '방금' : m < 60 ? m + '분 전' : Math.floor(m / 60) + '시간 전');
const isOpen = () => !$('#phone').hidden;

export function showPhone(on) {
  $('#phone').hidden = !on;
  player.phone = on;
  if (on) {
    S.unread = 0;
    $('#dot').hidden = true;
    renderPhone();
  }
}
export const togglePhone = (view) => {
  S.phoneView = view;
  showPhone(!isOpen());
};

const ICON_BACK = '<svg class="i" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';
const appBar = (color, title) =>
  `<div class="appbar" style="background:${color}"><button data-ph="home" aria-label="홈으로">${ICON_BACK}</button><b>${esc(title)}</b></div>`;

const VIEWS = {
  home(Y, y, hh) {
    const now = new Date();
    const d = new Date(y, now.getMonth(), now.getDate());
    const unread = S.feeds[y].filter((p) => p.fresh).length;
    return `<div class="home"><div class="clock">${hh}</div><div class="date">${y}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일</div>
    <div class="apps"><button class="app" data-ph="sns"><i style="background:${Y.phone.snsColor}">f${unread ? `<em>${unread}</em>` : ''}</i>얼굴책</button>
    <button class="app" data-ph="music"><i style="background:#e2683c">♪</i>뮤직</button>
    <button class="app" data-ph="trend"><i style="background:#2f6b4f">유</i>유행체크</button></div></div>`;
  },
  sns(Y, y) {
    S.feeds[y].forEach((p) => (p.fresh = false));
    return `${appBar(Y.phone.snsColor, '얼굴책')}<div class="feed"><div class="comp"><textarea id="compose" maxlength="120" placeholder="${esc(S.nick)}님, 무슨 생각을 하고 계신가요?"></textarea><button class="act" data-ph="post">게시</button></div>
    ${S.feeds[y]
      .map(
        (
          p,
          i,
        ) => `<div class="post"><div class="h"><span class="av" style="background:${avColor(p.user)}">${esc(p.user.slice(-2))}</span><div><b>${esc(p.user)}</b><span>${ago(p.mins)}</span></div></div>${esc(p.text)}
    <div class="ft"><button data-like="${i}" aria-pressed="${p.liked}">좋아요 ${p.likes + (p.liked ? 1 : 0)}</button><span>댓글 ${p.comments.length}</span></div>${p.comments.map((c) => `<div class="cm"><b>${esc(c.user)}</b>${esc(c.text)}</div>`).join('')}</div>`,
      )
      .join('')}</div>`;
  },
  music(Y, y) {
    const s = Y.song;
    return `${appBar('#e2683c', '뮤직')}<div class="music"><div class="cover" style="background:linear-gradient(135deg,${Y.led.from},${Y.led.to})"><div><span style="font-size:12px">${y} 대표곡</span><br><b>${esc(s.title)}</b><br>${esc(s.artist)}</div></div>
    <p style="font-size:12px;color:var(--mute);margin:0 0 10px">${esc(s.note)}<br>실제 음원은 저작권 계약 후 연결 예정 · 지금은 분위기만 닮은 오리지널 BGM</p>
    ${Y.chart.map((c, i) => `<div class="ch"><span>${i + 1}</span><div><b>${esc(c[0])}</b> · ${esc(c[1])}</div></div>`).join('')}</div>`;
  },
  trend(Y, y) {
    const f = fitInfo();
    const why = (r) =>
      r.ok
        ? '딱 이 시절'
        : r.dir === 'past'
          ? '지난 유행'
          : r.dir === 'future'
            ? '아직 안 나옴'
            : '필수품 빠짐';
    return `${appBar('#2f6b4f', '유행체크')}<div class="music"><div style="font-size:48px;font-weight:700;line-height:1">${f.pct}%</div><div class="fitbar"><i style="width:${f.pct}%"></i></div><p style="font-size:13px;color:var(--mute)">${y}년 은행동 기준</p>
    ${f.rows.map((r) => `<div class="ch"><span style="color:${r.ok ? '#2f6b4f' : '#c2522a'}">${r.ok ? 'O' : 'X'}</span><div><b>${esc(r.item.n)}</b> · ${why(r)}</div></div>`).join('')}
    <p style="font-size:12px;color:var(--mute)">옷은 '${esc(KEYS.cloth.n)}'에서 바꿀 수 있어요.</p></div>`;
  },
};

export function renderPhone() {
  const y = S.year;
  const Y = YEARS[y];
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  $('#device').className = 'device ' + Y.phone.model;
  const status = `<div class="sb"><span>${hh}</span><span>${Y.phone.network} ▮▮▮</span></div>`;
  $('#scr').innerHTML = status + (VIEWS[S.phoneView] || VIEWS.home)(Y, y, hh);
}

function notify() {
  S.unread++;
  $('#dot').hidden = false;
}

function userPost(text) {
  const y = S.year;
  const Y = YEARS[y];
  const p = { user: S.nick, text, likes: 0, liked: false, mins: 0, comments: [], mine: true };
  S.feeds[y].unshift(p);
  renderPhone();
  const n = 1 + Math.floor(Math.random() * 2);
  for (let k = 0; k < n; k++)
    setTimeout(
      () => {
        if (S.year !== y) return;
        p.comments.push({ user: rnd(Y.names), text: rnd(Y.replies) });
        p.likes += 2 + Math.floor(Math.random() * 6);
        if (isOpen() && S.phoneView === 'sns') renderPhone();
        else notify();
      },
      2200 + k * 2600,
    );
}

/** 게임 안 행동(식당에서 먹기 등)을 자동으로 피드에 남김 */
export function autoPost(text) {
  S.feeds[S.year].unshift({ user: S.nick, text, likes: 1, liked: false, mins: 0, comments: [], mine: true });
}

/** 가상 사용자가 새 글을 올림 (game 루프에서 주기적으로 호출) */
export function npcPost() {
  const y = S.year;
  const Y = YEARS[y];
  const src = Y.posts[S.postIdx[y] % Y.posts.length];
  S.postIdx[y]++;
  S.feeds[y].forEach((p) => (p.mins += 3));
  S.feeds[y].unshift({
    user: src.user,
    text: src.text,
    likes: Math.floor(src.likes / 3),
    liked: false,
    mins: 0,
    comments: [],
    fresh: true,
  });
  if (S.feeds[y].length > 30) S.feeds[y].pop();
  if (isOpen() && S.phoneView === 'sns') {
    const c = $('#compose');
    if (!c || !c.value) renderPhone(); // 작성 중이면 방해하지 않음
  } else {
    notify();
    if (isOpen() && S.phoneView === 'home') renderPhone();
  }
}

$('#scr').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.ph === 'post') {
    const t = $('#compose').value.trim();
    if (t) userPost(t);
    return;
  }
  if (b.dataset.ph) {
    S.phoneView = b.dataset.ph;
    renderPhone();
    return;
  }
  if (b.dataset.like != null) {
    const p = S.feeds[S.year][+b.dataset.like];
    p.liked = !p.liked;
    renderPhone();
  }
});
