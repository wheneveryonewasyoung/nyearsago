import { look } from '../items.js';

/** 2013년 은행동. 필드 설명은 docs/YEAR_DATA.md 참고 */
export default {
  year: 2013,
  song: { title: '젠틀맨', artist: '싸이', note: '2013 가온 디지털 연간 1위' },
  chart: [
    ['젠틀맨', '싸이'],
    ['눈물샤워', '배치기'],
    ['있다 없으니까', '씨스타19'],
    ['봄봄봄', '로이킴'],
    ['눈물', '리쌍'],
  ],
  scene: {
    sky: 0xdbe8ef,
    skyTop: 0x6fa6dc,
    sun: 0xfff3df,
    sunIntensity: 1.0,
    hemi: 0.5,
    sunPos: [30, 50, 25],
    exposure: 1.0,
    env: 0.45,
    bloom: 0.15,
    glow: 0.15,
  },
  led: { text: '2013 은행동 · 으능정이 거리', from: '#ff5a7a', to: '#ffd23f' },
  signs: [
    ['#d7262b', '#fff'],
    ['#f2c230', '#2b1b0e'],
    ['#1f5fae', '#fff'],
    ['#1b8a4c', '#fff'],
    ['#f4f1ea', '#d7262b'],
  ],
  /** 간판 스타일: panel(아크릴 판) | flat(무광) | channel(어두운 바탕 + 빛나는 글자) */
  signStyle: ['panel', 'panel', 'panel', 'flat'],
  /** 들어갈 수 없는 건물 1층 가게 이름 4곳 */
  fillers: ['안경점', '신발 편집숍', '휴대폰 대리점', '액세서리'],
  /** 위층 세입자 (창문 시트지·돌출간판) */
  uppers: [
    '영어학원',
    '당구장',
    '노래연습장',
    '치과',
    '태권도',
    '호프',
    '미용실',
    '수학학원',
    'DVD방',
    '만화방',
  ],
  /** 이 해에만 있는 가게 4곳 (src/interiors/shops2013.js) */
  shops: ['pcbang', 'phoneshop', 'arcade', 'album'],
  props: ['hotteok'],
  busAd: 'LTE-A 개통 시작!',
  /** 거리·가게에 붙는 포스터. 실존 인물 사진은 쓰지 않고 글자 디자인만 (초상권) */
  posters: [
    { title: '젠틀맨', sub: '싸이', tag: 'NEW SINGLE', bg: '#111111', fg: '#ffd23f' },
    { title: '빠빠빠', sub: '크레용팝', tag: '직렬 5기통', bg: '#ff4f8b', fg: '#ffffff' },
    { title: '응답하라 1994', sub: 'tvN 드라마', tag: 'DRAMA', bg: '#2b4c7e', fg: '#f6e7c1' },
    { title: '으르렁', sub: '엑소', tag: 'REPACKAGE', bg: '#e9e4d8', fg: '#1b1b1b' },
    { title: 'I GOT A BOY', sub: '소녀시대', tag: '정규 4집', bg: '#f2c230', fg: '#2b1b0e' },
    { title: '별에서 온 그대', sub: 'SBS 수목드라마', tag: 'COMING SOON', bg: '#0d1b3e', fg: '#c9b6ff' },
    { title: 'LTE-A 개통', sub: '두 배 빠른 속도', tag: 'AD', bg: '#d7262b', fg: '#ffffff' },
  ],
  chatter: [
    '젠틀맨 춤 출 줄 알아?',
    '쿠키런 하트 좀 보내줘',
    '응사 오늘 몇 시에 해?',
    '폰 새로 바꿨어?',
    '빠빠빠 춤 기억나?',
    '카톡 왜 안 읽어',
  ],
  greet: ['어 안녕!', '하이루~', '방가방가!'],
  names: ['김지훈', '이민지', '박서연', '최현우', '정예린', '강동현', '윤하늘', '조수빈', '한승우', '서지민'],
  npcLooks: [
    look('down', 'skinny'),
    look('cardi', 'mini'),
    look('uniform_j', 'uniform_p'),
    look('gwajam', 'skinny', 'snapback'),
    look('down', 'uniform_s'),
    look('cardi', 'skinny', 'none', 'none', 'wired'),
    look('down', 'skinny', 'beanie', 'none', 'wired'),
  ],
  school: {
    title: '오늘의 공지',
    lines: ['스마트폰은 아침 조회 때 걷습니다', '급식: 짜장밥 · 탕수육', '방과후 영어 듣기 평가 대비반'],
    attend: '출석! (몰래 쿠키런 한 판…)',
  },
  conv: {
    drinks: [
      { name: '바나나맛 우유', price: '1,200원', desc: '목욕탕 감성 그대로' },
      { name: '캔 커피', price: '1,000원', desc: '야자 필수품' },
    ],
    snacks: [
      { name: '삼각김밥 1+1', price: '1,000원', desc: '학생들의 점심' },
      { name: '컵라면', price: '1,000원', desc: '편의점 창가 자리 국룰' },
      { name: '빼빼로', price: '1,200원', desc: '11월 대목' },
    ],
  },
  cosmetics: [
    { name: '쿠션 팩트', price: '18,000원', desc: '올해 제일 핫한 아이템' },
    { name: 'BB크림', price: '9,800원', desc: '자연스러운 피부 표현' },
    { name: '물광 틴트', price: '7,000원', desc: '입술 물들이기' },
  ],
  // 오리지널 합성 BGM (실제 음원 아님). 8분음표 16스텝 = 2마디 루프, 값은 MIDI 노트 번호
  bgm: {
    bpm: 128,
    wave: 'square',
    bassWave: 'sawtooth',
    leadLen: 0.9,
    lead: [72, null, 72, 74, 76, null, 74, 72, 69, null, 69, 72, 74, null, 72, null],
    bass: [48, 48, 55, 55, 53, 53, 55, 55, 45, 45, 52, 52, 53, 53, 55, 55],
    kick: [0, 2, 4, 6, 8, 10, 12, 14],
    hat: [1, 3, 5, 7, 9, 11, 13, 15],
    pad: null,
  },
};
