import { look } from '../items.js';

/**
 * 2026년 거리. 필드 설명은 docs/YEAR_DATA.md 참고
 * TODO(고증): 연간 차트가 나오면 song/chart 갱신. 현재는 멜론 2026 상반기 결산 기준
 * TODO(고증): 2026 유행 의상은 초안 — 팀 검토 필요
 */
export default {
  year: 2026,
  song: { title: 'BANG BANG', artist: '아이브', note: '2026 상반기 멜론 일간 1위 최장 기록 (연간 집계 전)' },
  chart: [
    ['BANG BANG', '아이브'],
    ['소문의 낙원', 'AKMU'],
    ['기쁨, 슬픔, 아름다운 마음', 'AKMU'],
    ['갑자기', '아이오아이'],
    ['REDRED', '코르티스'],
  ],
  scene: {
    sky: 0xf3b98a,
    skyTop: 0x4b5d8c,
    sun: 0xffb070,
    sunIntensity: 0.9,
    hemi: 0.35,
    sunPos: [60, 16, -15],
    exposure: 1.0,
    env: 0.3,
    bloom: 0.55,
    glow: 0.85,
  },
  led: { text: '2026 거리 축제', from: '#b78cff', to: '#62e3ff' },
  signs: [
    ['#ffd6e0', '#3b2a4a'],
    ['#d6f0ff', '#1c3550'],
    ['#1d1d1f', '#c8ff5a'],
    ['#fff4c2', '#3b3110'],
    ['#e8e0ff', '#2c2350'],
  ],
  signStyle: ['channel', 'channel', 'flat', 'channel'],
  /** 거리 간판 (패러디). 2026: H&B·저가 커피·포토부스·SPA(무신사 스탠다드는 2021년 첫 오프라인 매장) */
  storefronts: {
    conv: { name: 'emart25', bg: '#ffc20e', fg: '#333333', style: 'channel', aframe: '신상 디저트' },
    cloth: { name: '무진사 스탠다드', bg: '#ffffff', fg: '#ffffff', style: 'channel', aframe: '신상 입고' },
    karaoke: { name: '코인노래연습장', bg: '#ff5fa2', fg: '#ffffff', style: 'channel', aframe: '1곡 500원' },
    cos: { name: '오리브영', bg: '#8cbf26', fg: '#ffffff', style: 'channel', aframe: '올영세일' },
    popup: { name: 'POP-UP STORE', bg: '#b78cff', fg: '#ffffff', style: 'channel', aframe: '오늘 오픈' },
    photobooth: { name: '인생내컷', bg: '#ffffff', fg: '#ffffff', style: 'channel', aframe: '신규 프레임' },
    icecream: { name: '무인 아이스크림 할인점', bg: '#4fc3f7', fg: '#ffffff', style: 'channel' },
    cardshop: { name: '카드던전', bg: '#ffd23f', fg: '#1d1d1f', style: 'channel' },
  },
  fillers: [
    { name: '업떡', bg: '#d71920', fg: '#ffffff', style: 'channel' },
    { name: '메가카피', bg: '#ffd400', fg: '#3b2a1a', style: 'panel', aframe: '아메리카노 1,700' },
    { name: '다이쏘', bg: '#e60012', fg: '#ffffff', style: 'channel' },
    { name: '컴포스커피', bg: '#ffd200', fg: '#1b1b1b', style: 'channel' },
  ],
  uppers: [
    '무인 스터디카페',
    '필라테스',
    '네일',
    '치과',
    '보드게임카페',
    '코딩학원',
    '임대 문의',
    '헤어살롱',
    '클라이밍',
    'PT 스튜디오',
  ],
  shops: ['popup', 'photobooth', 'icecream', 'cardshop'],
  props: ['scooters', 'kiosk'],
  posters: [
    { title: 'BANG BANG', sub: '아이브', tag: '정규 2집', bg: '#1d1d1f', fg: '#ff6fae' },
    { title: '개화', sub: 'AKMU 정규 4집', tag: 'NOW', bg: '#fff4c2', fg: '#3b6b2f' },
    { title: '갑자기', sub: '아이오아이', tag: '10년 만의 컴백', bg: '#e8e0ff', fg: '#3a2a7a' },
    { title: 'GREENGREEN', sub: '코르티스', tag: 'MINI 2', bg: '#c8ff5a', fg: '#1d1d1f' },
    { title: '404 (New Era)', sub: '키키', tag: 'NEW', bg: '#d6f0ff', fg: '#1c3550' },
    { title: 'RUDE!', sub: '하츠투하츠', tag: 'HOUSE', bg: '#ff8a5b', fg: '#ffffff' },
  ],
  chatter: [
    'BANG BANG 챌린지 봤어?',
    '아이오아이 컴백 실화냐',
    '소문의 낙원 계속 듣는 중',
    '빵집 줄 또 길어',
    '네컷 찍으러 갈래?',
    '숏폼 알고리즘 무섭다',
  ],
  greet: ['안녕하세요!', '헉 반가워요', '오 안녕~'],
  names: ['김이안', '박서우', '최하린', '이도하', '정시아', '윤로운', '한은우', '서하람'],
  npcLooks: [
    look('gorp', 'wdenim'),
    look('varsity', 'slacks', 'none', 'none', 'buds'),
    look('oversize', 'wdenim', 'beanie'),
    look('gorp', 'slacks', 'cap', 'none', 'buds'),
    look('uniform_j', 'uniform_s'),
    look('varsity', 'wdenim', 'cap'),
    look('gwajam', 'slacks', 'beanie', 'none', 'buds'),
  ],
  school: {
    title: '태블릿 수업',
    lines: ['태블릿 꺼내고 학습 앱 접속', '생성형 AI로 찾은 자료엔 꼭 출처 달기', '급식: 마라탕 데이'],
    attend: '출석 완료! (태블릿 충전 30%…)',
  },
  conv: {
    drinks: [
      { name: '제로 음료', price: '2,000원', desc: '칼로리 걱정 없이' },
      { name: '단백질 쉐이크', price: '3,000원', desc: '운동 끝나고 하나' },
    ],
    snacks: [
      { name: '단백질 바', price: '2,500원', desc: '간식도 건강하게' },
      { name: '랜덤 키링', price: '4,000원', desc: '뭐가 나올지 몰라' },
      { name: '편의점 디저트', price: '3,800원', desc: '신상 나오면 품절' },
    ],
  },
  cosmetics: [
    { name: '선 스틱', price: '16,000원', desc: '덧바르기 편한 자외선 차단' },
    { name: '남녀공용 스킨', price: '19,000원', desc: '가볍게 한 통으로' },
    { name: '컬러 립밤', price: '9,000원', desc: '촉촉하게 살짝 물들이기' },
  ],
  bgm: {
    bpm: 122,
    wave: 'sine',
    bassWave: 'square',
    leadLen: 0.7,
    lead: [74, null, 77, null, 74, 72, null, 69, 72, null, 74, null, 69, null, 67, null],
    bass: [null, 50, null, 50, null, 50, null, 50, null, 46, null, 46, null, 48, null, 48],
    kick: [0, 2, 4, 6, 8, 10, 12, 14],
    hat: [1, 3, 5, 7, 9, 11, 13, 15],
    clap: [4, 12],
    pad: [
      [62, 65, 69],
      [58, 62, 65],
    ],
  },
};
