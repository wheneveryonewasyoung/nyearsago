import { look } from '../../data/items.js';

/** 2013년 거리. 필드 설명은 docs/YEAR_DATA.md 참고 */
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
  led: { text: '2013 문화의 거리', from: '#ff5a7a', to: '#ffd23f' },
  signs: [
    ['#d7262b', '#fff'],
    ['#f2c230', '#2b1b0e'],
    ['#1f5fae', '#fff'],
    ['#1b8a4c', '#fff'],
    ['#f4f1ea', '#d7262b'],
  ],
  /** 간판 스타일: panel(아크릴 판) | flat(무광) | channel(어두운 바탕 + 빛나는 글자) */
  signStyle: ['panel', 'panel', 'panel', 'flat'],
  /**
   * 거리 간판 (실존 브랜드 이름을 살짝 바꾼 패러디). 색은 실제 간판 느낌에 맞춘 근사값.
   * 고증: 그 해에 실제로 있던 브랜드만. 2013은 화장품 로드숍 전성기
   */
  storefronts: {
    conv: {
      name: 'GZ25',
      bg: '#ffffff',
      fg: '#0a64b4',
      style: 'panel',
      font: 'sans',
      mark: 'bar',
      aframe: '1+1 행사',
    },
    cloth: {
      name: 'SPOA',
      bg: '#141414',
      fg: '#ffffff',
      style: 'panel',
      font: 'sans',
      aframe: 'F/W 신상 입고',
    },
    karaoke: {
      name: '슈퍼스타 노래연습장',
      bg: '#1f5fae',
      fg: '#ffe066',
      style: 'panel',
      aframe: '1시간 만원',
    },
    cos: {
      name: '애뛰드하우스',
      bg: '#f6b3c8',
      fg: '#5a2338',
      style: 'panel',
      mark: 'heart',
      aframe: '쿠션 팩트 세일',
    },
    pcbang: {
      name: '레벨업 PC방',
      full: 'PC방',
      bg: '#111318',
      fg: '#6fb6ff',
      style: 'panel',
      aframe: '1시간 1,000원',
    },
    phoneshop: {
      name: 'LTE 폰마트',
      full: '휴대폰 할인매장',
      bg: '#d7262b',
      fg: '#ffffff',
      style: 'panel',
      aframe: 'LTE 공짜폰',
    },
    arcade: { name: '추억 오락실', full: '오락실', bg: '#ff4f8b', fg: '#ffffff', style: 'panel' },
    album: { name: '음반나라', full: '음반 매장', bg: '#2b2b2b', fg: '#ffd23f', style: 'panel' },
  },
  /** 들어갈 수 없는 건물 1층 간판 4곳 */
  fillers: [
    {
      name: '업떡',
      bg: '#d71920',
      fg: '#ffffff',
      mark: 'flame',
      aframe: '업떡 세트',
      kind: 'tteok',
      menu: [
        ['업기떡볶이 (2~3인)', '14,000원'],
        ['주먹김밥', '1,500원'],
        ['모둠 튀김', '3,000원'],
        ['쿨피스', '1,000원'],
      ],
    },
    {
      name: '이니스프레',
      bg: '#1f6b3a',
      fg: '#ffffff',
      font: 'light',
      mark: 'leaf',
      kind: 'beauty',
      menu: [
        ['녹차 세럼', '22,000원'],
        ['화산송이 모공 팩', '9,000원'],
        ['노세범 파우더', '6,000원'],
        ['마스크 시트 10매', '10,000원'],
      ],
    },
    {
      name: '카페배네',
      bg: '#4a2c20',
      fg: '#f3e6d0',
      mark: 'cup',
      aframe: '아메리카노 3,500',
      kind: 'cafe',
      menu: [
        ['아메리카노', '3,500원'],
        ['카페라떼', '4,000원'],
        ['젤라또', '3,500원'],
        ['와플', '6,000원'],
      ],
    },
    {
      name: '파리바게또',
      bg: '#1d3c6e',
      fg: '#ffffff',
      font: 'sans',
      kind: 'bakery',
      menu: [
        ['단팥빵', '1,200원'],
        ['소보로빵', '1,200원'],
        ['롤케이크', '12,000원'],
        ['샌드위치', '3,800원'],
      ],
    },
  ],
  /**
   * 골목 끝 영화관. 2013: 유인 매표소가 중심이고 옆에 무인발권기(인터넷 예매 출력·현장 구매)가 몇 대.
   * 매점은 직원 주문. 가격은 분위기 예시.
   */
  cinema: {
    name: 'CGW',
    bg: '#e3131b',
    fg: '#ffffff',
    style: 'panel',
    counter: true,
    kiosks: 2,
    snackKiosk: false,
    covid: false,
    ticket: '9,000원',
    halls: ['1관', '2관', '3관', '4DX관'],
  },
  /** 상영관마다 1편 (2013 흥행 상위, 영진위 통합전산망 기준). 포스터는 글자 디자인만 */
  movies: [
    { title: '7번방의 선물', genre: 'drama', when: '1월 개봉', note: '관객 1,281만 · 2013 흥행 1위' },
    { title: '설국열차', genre: 'scifi', when: '7월 개봉', note: '관객 934만' },
    { title: '관상', genre: 'historical', when: '9월 개봉', note: '관객 913만' },
    { title: '아이언맨 3', genre: 'action', when: '4월 개봉', note: '관객 900만 · 외화 1위' },
  ],
  /** 복도·외벽 포스터에만 붙는 다른 개봉작 */
  moreMovies: ['베를린', '숨바꼭질', '감시자들', '은밀하게 위대하게', '더 테러 라이브', '변호인'],
  /** 아파트 거실 TV 채널 */
  tv: [
    { ch: 'MBC', slot: '일요일 저녁 · 예능', title: '아빠! 어디가?', kind: 'variety' },
    { ch: 'MBC', slot: '일요일 저녁 · 예능', title: '진짜 사나이', kind: 'variety' },
    { ch: 'tvN', slot: '금토 드라마', title: '응답하라 1994', kind: 'drama' },
    { ch: 'SBS', slot: '수목 드라마', title: '너의 목소리가 들려', kind: 'drama' },
    { ch: 'MBC', slot: '토요일 저녁 · 예능', title: '무한도전', kind: 'variety' },
  ],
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
  /** 이 해에만 있는 가게 4곳 (실내는 같은 폴더 shops.js) */
  shops: ['pcbang', 'phoneshop', 'arcade', 'album'],
  /** 그 해 음악·드라마 포스터 (노래방·음반 매장 안에만). 실존 인물 사진은 쓰지 않고 글자 디자인만 (초상권) */
  posters: [
    { title: '젠틀맨', sub: '싸이', tag: 'NEW SINGLE', bg: '#111111', fg: '#ffd23f' },
    { title: '빠빠빠', sub: '크레용팝', tag: '직렬 5기통', bg: '#ff4f8b', fg: '#ffffff' },
    { title: '응답하라 1994', sub: 'tvN 드라마', tag: 'DRAMA', bg: '#2b4c7e', fg: '#f6e7c1' },
    { title: '으르렁', sub: '엑소', tag: 'REPACKAGE', bg: '#e9e4d8', fg: '#1b1b1b' },
    { title: 'I GOT A BOY', sub: '소녀시대', tag: '정규 4집', bg: '#f2c230', fg: '#2b1b0e' },
    { title: '별에서 온 그대', sub: 'SBS 수목드라마', tag: 'COMING SOON', bg: '#0d1b3e', fg: '#c9b6ff' },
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
