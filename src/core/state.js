import { YEAR_LIST, DEFAULT_YEAR } from '../data/years/index.js';
import { DEFAULT_OUTFIT } from '../data/items.js';

const STORAGE_KEY = 'eh_profile';

/** 앱 전역 상태. 로그인/서버 연동 시 이 객체를 서버 프로필과 동기화하면 됨 */
export const S = {
  year: DEFAULT_YEAR,
  nick: '',
  gender: 'm',
  started: false,
  muted: false,
  place: null, // null = 거리, 아니면 들어가 있는 가게 key
  near: null, // 근처 상호작용 지점
  wardTab: 'top',
  /** 가방: [{ name, from, year }] */
  bag: [],
  /** 가지고 있는 옷 'slot:id' (옷가게에서 입어보면 추가됨) */
  owned: new Set(Object.entries(DEFAULT_OUTFIT).map(([slot, id]) => slot + ':' + id)),
};

try {
  const v = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  if (v) {
    S.nick = v.nick || '';
    S.gender = v.gender === 'f' ? 'f' : 'm';
    if (YEAR_LIST.includes(v.year)) S.year = v.year;
  }
} catch (e) {
  /* 저장소 사용 불가 환경 */
}

export function saveProfile() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ nick: S.nick, gender: S.gender, year: S.year }));
  } catch (e) {
    /* noop */
  }
}
