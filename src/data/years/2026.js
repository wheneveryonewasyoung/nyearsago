import { look } from '../items.js';

/**
 * 2026년 은행동. 필드 설명은 docs/YEAR_DATA.md 참고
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
  scene: { sky: 0xf0d2ad, sun: 0xffc48a, sunIntensity: 0.85, hemi: 0.5, sunPos: [45, 22, -10], glow: 0.6 },
  led: { text: '2026 은행동 거리 축제', from: '#b78cff', to: '#62e3ff' },
  signs: [
    ['#ffd6e0', '#3b2a4a'],
    ['#d6f0ff', '#1c3550'],
    ['#1d1d1f', '#c8ff5a'],
    ['#fff4c2', '#3b3110'],
    ['#e8e0ff', '#2c2350'],
  ],
  fillers: [
    '팝업스토어',
    '셀프 사진관',
    '카페',
    '빵집',
    '무인 아이스크림',
    '소품숍',
    '보드게임카페',
    '휴대폰 매장',
    '분식',
    '임대 문의',
    '포토 굿즈샵',
    '디저트',
  ],
  props: ['scooters', 'kiosk'],
  busAd: '은행동 야간 버스킹 매주 토요일',
  phone: { model: 'y2026', network: '5G', snsColor: '#1877f2' },
  posts: [
    { user: '김이안', text: 'BANG BANG 챌린지 해봤는데 손동작 어려움', likes: 58 },
    { user: '박서우', text: '아이오아이 10년 만에 컴백 실화냐', likes: 112 },
    { user: '최하린', text: '소문의 낙원 무한반복 중', likes: 47 },
    { user: '이도하', text: '빵집 줄 2시간 섰다… 그래도 감', likes: 66 },
    { user: '정시아', text: '숏폼 보다가 새벽 3시 됨', likes: 39 },
    { user: '윤로운', text: '과제 자료 출처 다는 거 까먹어서 다시 냄', likes: 22 },
  ],
  replies: ['ㄹㅇ', '이거 완전 나', '알고리즘이 데려옴', '저장해감', '오 나도 거기 있었는데'],
  chatter: [
    'BANG BANG 챌린지 봤어?',
    '아이오아이 컴백 실화냐',
    '소문의 낙원 계속 듣는 중',
    '빵집 줄 또 길어',
    '셀프 사진관 갈래?',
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
  food: [
    { name: '칼국수', price: '9,000원', desc: '키오스크로 주문' },
    { name: '수육 (소)', price: '22,000원', desc: '웨이팅 앱 등록' },
    { name: '비빔밥', price: '9,500원', desc: '1인석 있음' },
  ],
  conv: [
    { name: '제로 음료', price: '2,000원', desc: '칼로리 걱정 없이' },
    { name: '단백질 바', price: '2,500원', desc: '운동 끝나고 하나' },
    { name: '랜덤 키링', price: '4,000원', desc: '뭐가 나올지 몰라' },
  ],
  cosmetics: [
    { name: '선 스틱', desc: '덧바르기 편한 자외선 차단' },
    { name: '남녀공용 스킨', desc: '가볍게 한 통으로' },
    { name: '컬러 립밤', desc: '촉촉하게 살짝 물들이기' },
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
