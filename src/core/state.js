import { YEARS, YEAR_LIST, DEFAULT_YEAR } from '../data/years/index.js';

const STORAGE_KEY = 'eh_profile';

/** 앱 전역 상태. 로그인/서버 연동 시 이 객체를 서버 프로필과 동기화하면 됨 */
export const S = {
  year: DEFAULT_YEAR,
  nick: '',
  gender: 'm',
  look: 'school',
  started: false,
  muted: false,
  feeds: {}, // { [year]: Post[] }
  postIdx: {}, // { [year]: 다음에 올릴 가상 게시글 index }
  unread: 0,
  phoneView: 'home',
  wardTab: 'top',
  near: null, // 근처 건물 key
};

try {
  const v = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  if (v) {
    S.nick = v.nick || '';
    S.gender = v.gender === 'f' ? 'f' : 'm';
    S.look = v.look || 'school';
    if (YEAR_LIST.includes(v.year)) S.year = v.year;
  }
} catch (e) {
  /* 저장소 사용 불가 환경 */
}

for (const y of YEAR_LIST) {
  S.feeds[y] = YEARS[y].posts.slice(0, 5).map((p, i) => ({
    user: p.user,
    text: p.text,
    likes: p.likes,
    liked: false,
    mins: (i + 1) * 7,
    comments: [],
  }));
  S.postIdx[y] = 5;
}

export function saveProfile() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ nick: S.nick, gender: S.gender, look: S.look, year: S.year }),
    );
  } catch (e) {
    /* noop */
  }
}
