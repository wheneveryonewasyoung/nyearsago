/**
 * 영화 포스터·스크린 연출용 장르 팔레트.
 * 실제 포스터 이미지·배우 얼굴은 쓰지 않고 제목 글자 + 장르 색으로만 만든다 (저작권·초상권).
 */
export const GENRE = {
  drama: { label: '드라마', bg: '#f1d7b0', fg: '#5a3522', sky: ['#ffcf8a', '#f08a5d'] },
  scifi: { label: 'SF', bg: '#0f2a3d', fg: '#bfe6ff', sky: ['#0b1b2b', '#2f6f9f'] },
  historical: { label: '사극', bg: '#2b2320', fg: '#e9c98a', sky: ['#3a2a1e', '#b88a4a'] },
  action: { label: '액션', bg: '#8c1d1d', fg: '#ffe2a8', sky: ['#1b0f12', '#e2683c'] },
  thriller: { label: '스릴러', bg: '#1b1d22', fg: '#d9d9d9', sky: ['#0d0f14', '#3a4a5a'] },
  zombie: { label: '좀비 액션', bg: '#3a1416', fg: '#ff9a8a', sky: ['#120809', '#6a1a1a'] },
  adventure: { label: '모험', bg: '#123a4a', fg: '#f6e3b0', sky: ['#0d2b3a', '#4fa3b8'] },
};
const EXTRA = [
  ['#24303a', '#f2e6c9'],
  ['#e8e1d3', '#2b2b2b'],
  ['#4a2a4a', '#ffd6f0'],
  ['#1f3a2a', '#d6f5c2'],
  ['#3d3a1c', '#fff2a8'],
  ['#20202a', '#a8d8ff'],
];
const hash = (s) => Math.abs([...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7));

/** 영화 객체({ title, genre, when }) 또는 제목 문자열 → 포스터 데이터 */
export function moviePoster(m) {
  if (typeof m === 'string') {
    const [bg, fg] = EXTRA[hash(m) % EXTRA.length];
    return { title: m, sub: '절찬 상영중', tag: 'NOW SHOWING', bg, fg };
  }
  const g = GENRE[m.genre] || GENRE.drama;
  return { title: m.title, sub: m.when, tag: g.label, bg: g.bg, fg: g.fg };
}

/** 그 해 영화관 포스터 전체 (상영작 + 다른 개봉작) */
export const cinemaPosters = (Y) => [...Y.movies.map(moviePoster), ...(Y.moreMovies || []).map(moviePoster)];
