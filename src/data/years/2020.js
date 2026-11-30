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
  scene: { sky: 0xc6cbcf, sun: 0xe8ecf0, sunIntensity: 0.5, hemi: 0.68, sunPos: [-20, 50, 25], glow: 0.1 },
  led: { text: '거리두기 2m · 마스크 착용', from: '#5aa9e6', to: '#c7f0db' },
  signs: [
    ['#ffffff', '#222'],
    ['#222222', '#fff'],
    ['#e9e2d4', '#3a3a3a'],
    ['#3e5c76', '#fff'],
  ],
  shops: ['pharmacy', 'bubbletea', 'malatang', 'mealkit'],
  props: ['distancing'],
  busAd: '집콕 챌린지 응원해요',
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
  ],
  chatter: [
    '손 소독하고 들어가자',
    '아무노래 챌린지 찍을래?',
    '달고나커피 해봤어?',
    '온라인 수업 접속 안 돼…',
    '거리두기 몇 단계야?',
    '사랑의 불시착 봤어?',
  ],
  greet: ['(목례) 안녕하세요', '거리두기! 손만 흔들게요', '주먹 인사 할까요?'],
  names: ['이서준', '김하윤', '박지호', '최서아', '정민준', '한예은', '오도윤', '윤시우', '장하은'],
  npcLooks: [
    look('longpad', 'jogger', 'none', 'mask'),
    look('fleece', 'slacks', 'none', 'mask'),
    look('oversize', 'slacks', 'none', 'mask', 'buds'),
    look('longpad', 'uniform_p', 'none', 'mask'),
    look('gwajam', 'jogger', 'cap', 'mask'),
    look('fleece', 'uniform_s', 'none', 'mask'),
    look('oversize', 'jogger', 'cap', 'mask', 'buds'),
  ],
  school: {
    title: '온라인 개학 안내',
    lines: ['쌍방향 수업 링크를 꼭 확인하세요', '등교 전 자가진단 앱 필수', '급식실은 칸막이 자리에 앉기'],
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
    ],
  },
  cosmetics: [
    { name: '마스크에 안 묻는 립', price: '12,000원', desc: '2020 필수템' },
    { name: '핸드크림', price: '6,000원', desc: '손 소독 후 보습' },
    { name: '진정 크림', price: '15,000원', desc: '마스크 트러블 케어' },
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
