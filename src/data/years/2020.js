import { look } from '../items.js';

/** 2020년 은행동 — 코로나19 시기. 필드 설명은 docs/YEAR_DATA.md 참고 */
export default {
  year: 2020,
  song: { title: '아무노래', artist: '지코', note: '2020 가온 연간 디지털·다운로드·스트리밍 1위' },
  chart: [
    ['아무노래', '지코'],
    ['METEOR', '창모'],
    ['아로하', '조정석'],
    ['Dynamite', '방탄소년단'],
    ['VVS', '미란이 외'],
  ],
  /** 한산하고 흐린 거리: 차분한 회청색 하늘, 부드러운 햇빛, 가게 불빛은 은은하게 */
  scene: { sky: 0xcfd8dc, sun: 0xf1efe8, sunIntensity: 0.62, hemi: 0.74, sunPos: [-18, 46, 28], glow: 0.18 },
  led: { text: '마스크 착용 · 2m 거리두기 · 덕분에 고맙습니다', from: '#7fb8e0', to: '#cdeee0' },
  /** 2020 '감성' 미니멀 간판: 오프화이트 · 차콜 · 세이지 · 더스티 핑크 · 네이비 */
  signs: [
    ['#f6f3ee', '#2b2b2b'],
    ['#232323', '#f6f3ee'],
    ['#dfe6dc', '#2f4a3a'],
    ['#f1dcd3', '#7a3b32'],
    ['#2e3d55', '#ffffff'],
  ],
  shops: ['pharmacy', 'bubbletea', 'malatang', 'mealkit'],
  props: ['distancing', 'checkin2020', 'delivery2020', 'banners2020'],
  busAd: '덕분에 챌린지 · 의료진 여러분 고맙습니다',
  /** 이 연도에 반드시 착용해야 하는 슬롯 (없으면 수군거림) */
  required: {
    face: {
      message: ['저 사람 마스크 안 썼어…', '마스크 좀 쓰지…', '2m 떨어져서 걷자'],
      label: '마스크 미착용',
    },
  },
  posters: [
    { title: '아무노래', sub: '지코', tag: '챌린지 GO', bg: '#f4f1ea', fg: '#111111' },
    { title: 'Dynamite', sub: '방탄소년단', tag: 'NEW SINGLE', bg: '#ff8fb1', fg: '#2a1033' },
    { title: '사랑의 불시착', sub: 'tvN 드라마', tag: 'DRAMA', bg: '#c8102e', fg: '#ffffff' },
    { title: '다시 여기 바닷가', sub: '싹쓰리', tag: 'SUMMER', bg: '#4fc3f7', fg: '#08304a' },
    { title: 'How You Like That', sub: '블랙핑크', tag: 'COMEBACK', bg: '#111111', fg: '#ff8fb1' },
    { title: '내일은 미스터트롯', sub: 'TV조선 예능', tag: '트로트', bg: '#ffd23f', fg: '#7a1f1f' },
    { title: '마스크 착용 필수', sub: '손 씻기 · 거리두기', tag: '안내', bg: '#2f7fd0', fg: '#ffffff' },
    { title: '부부의 세계', sub: 'JTBC 드라마', tag: 'DRAMA', bg: '#2a2a2e', fg: '#e8d7b0' },
    { title: '슬기로운 의사생활', sub: 'tvN 드라마', tag: 'DRAMA', bg: '#dfe6dc', fg: '#2f4a3a' },
    { title: '펭-하!', sub: 'EBS 연습생 펭수', tag: '자이언트', bg: '#9fd3ef', fg: '#14304a' },
    { title: '덕분에 챌린지', sub: '의료진 여러분 고맙습니다', tag: '캠페인', bg: '#f6f3ee', fg: '#2e3d55' },
    { title: '달고나 커피', sub: '400번 저으면 완성', tag: '홈카페', bg: '#c98b4f', fg: '#fff4e2' },
  ],
  chatter: [
    '손 소독하고 들어가자',
    '아무노래 챌린지 찍을래?',
    '달고나커피 해봤어?',
    '온라인 수업 접속 안 돼…',
    '거리두기 몇 단계야?',
    '사랑의 불시착 봤어?',
    '재난지원금 여기서도 돼?',
    '펭-하! 펭수 봤어?',
    '부부의 세계 마지막 회 봤어?',
    '오늘도 배달 시켰어',
    '줌 수업… 음소거 풀어주세요~',
    '출입 명부 QR 찍고 들어가',
  ],
  greet: ['(목례) 안녕하세요', '거리두기! 손만 흔들게요', '주먹 인사 할까요?', '(팔꿈치 인사) 반가워요'],
  names: ['이서준', '김하윤', '박지호', '최서아', '정민준', '한예은', '오도윤', '윤시우', '장하은'],
  npcLooks: [
    look('longpad', 'jogger', 'none', 'mask'),
    look('fleece', 'slacks', 'none', 'mask'),
    look('oversize', 'slacks', 'none', 'mask', 'buds'),
    look('longpad', 'uniform_p', 'none', 'mask'),
    look('gwajam', 'jogger', 'cap', 'mask'),
    look('fleece', 'uniform_s', 'none', 'mask'),
    look('oversize', 'jogger', 'cap', 'mask', 'buds'),
    look('fleece', 'jogger', 'cap', 'mask', 'buds'),
  ],
  school: {
    title: '온라인 개학 안내',
    lines: [
      '쌍방향 수업 링크를 꼭 확인하세요',
      '등교 전 자가진단 앱 필수',
      '급식실은 칸막이 자리에 앉기',
      '홀짝 등교 · 이번 주는 짝수 번호',
    ],
    attend: '접속 완료! (카메라는 꺼둠…)',
  },
  conv: {
    drinks: [
      { name: '달고나 커피 키트', price: '3,500원', desc: '400번 젓기 도전' },
      { name: '이온음료', price: '1,500원', desc: '홈트 후 한 병' },
    ],
    snacks: [
      { name: 'KF94 마스크', price: '1,500원', desc: '사면 바로 착용', equip: { face: 'mask' } },
      { name: '손소독제', price: '2,000원', desc: '어디서나 필수' },
      { name: '편의점 도시락', price: '4,500원', desc: '집콕 저녁' },
      { name: '짜파구리 세트', price: '2,800원', desc: '영화 보고 따라 끓이기' },
    ],
  },
  cosmetics: [
    { name: '마스크에 안 묻는 립', price: '12,000원', desc: '2020 필수템' },
    { name: '핸드크림', price: '6,000원', desc: '손 소독 후 보습' },
    { name: '진정 크림', price: '15,000원', desc: '마스크 트러블 케어' },
    { name: '아이섀도 팔레트', price: '18,000원', desc: '마스크 위로 보이는 건 눈뿐' },
    { name: '메이크업 픽서', price: '13,000원', desc: '마스크 묻어남 방지' },
  ],
  bgm: {
    bpm: 92,
    wave: 'triangle',
    bassWave: 'sine',
    leadLen: 1.6,
    swing: true,
    lead: [69, null, null, 72, 71, null, 67, null, 64, null, 67, null, 69, null, null, null],
    bass: [45, null, null, 45, null, null, 52, null, 41, null, null, 41, null, null, 48, null],
    kick: [0, 6, 8, 11],
    hat: [2, 6, 10, 14],
    pad: [
      [57, 60, 64, 67],
      [53, 57, 60, 64],
    ],
  },
};
