/**
 * 가게마다 어울리는 포스터 (실내 벽 + 진열창).
 * 노래방·음반 매장은 그 해 음악·드라마 포스터(Y.posters), 나머지는 가게 성격에 맞는 홍보물.
 * 실존 인물·상표 이미지는 쓰지 않고 글자 디자인만.
 */
const P = (title, sub, tag, bg, fg) => ({ title, sub, tag, bg, fg });

export function shopPosters(key, Y) {
  // 연도 폴더 data.js 의 shopPosters: { conv: [{ title, sub, tag, bg, fg }] } 가 있으면 그걸 씀
  if (Y.shopPosters?.[key]) return Y.shopPosters[key];
  const y = Y.year;
  switch (key) {
    case 'karaoke':
    case 'album':
      return Y.posters;
    case 'conv':
      return [
        P('1+1', '음료 전품목', '이달의 행사', '#ffd23f', '#1f2b5a'),
        P('도시락', '신메뉴 출시', 'NEW', '#ffffff', '#d7262b'),
        y === 2020
          ? P('KF94 입고', '1인 5매까지', '안내', '#2f7fd0', '#ffffff')
          : P('2+1', '과자 · 라면', 'EVENT', '#e8452c', '#ffffff'),
      ];
    case 'cloth':
      return [
        P(
          y === 2013 ? 'F/W 신상' : '시즌 오프',
          y === 2013 ? '패딩 · 니트 입고' : '최대 50%',
          'SALE',
          '#141414',
          '#ffffff',
        ),
        P('LOOKBOOK', `${y} 트렌드`, 'NEW', '#e9e4d8', '#1b1b1b'),
      ];
    case 'cos':
      return Y.cosmetics.map((c, i) =>
        P(c.name, c.desc, i === 0 ? 'BEST' : 'NEW', ['#f6b3c8', '#ffffff', '#fde7ef'][i % 3], '#5a2338'),
      );
    case 'school':
      return [
        P('독서 주간', '도서관에서 책 빌리기', '알림', '#2f6b4f', '#ffffff'),
        y === 2020
          ? P('손 씻기 30초', '등교 전 자가진단', '방역', '#2f7fd0', '#ffffff')
          : P('학교폭력 예방', '혼자 고민하지 마세요', '캠페인', '#ffd23f', '#1d3c6e'),
        y === 2026
          ? P('AI 윤리 교육', '출처 표시 생활화', '수업', '#e8e0ff', '#2c2350')
          : P('체육대회', '반 티셔츠 신청', '행사', '#d7262b', '#ffffff'),
      ];
    case 'pcbang':
      return [
        P('레전드 아레나', '시즌3 개막', 'GAME', '#111318', '#6fb6ff'),
        P('신규 서버 오픈', '접속 이벤트', 'EVENT', '#1f5fae', '#ffffff'),
      ];
    case 'phoneshop':
      return [
        P('LTE-A', '두 배 빠른 속도', '개통', '#d7262b', '#ffffff'),
        P('번호이동', '사은품 증정', '특가', '#ffd23f', '#1b1b1b'),
      ];
    case 'arcade':
      return [
        P('펌프 신곡', '업데이트 완료', 'NEW', '#ff4f8b', '#ffffff'),
        P('격투왕 X', '토너먼트 접수', 'EVENT', '#3b4cc0', '#ffe066'),
      ];
    case 'pharmacy':
      return [
        P('마스크 5부제', '출생연도 끝자리 확인', '안내', '#2f9e5e', '#ffffff'),
        P('손 씻기', '비누로 30초', '방역', '#2f7fd0', '#ffffff'),
      ];
    case 'bubbletea':
      return [
        P('흑당 버블티', '쫀득한 타피오카', 'BEST', '#2b1c12', '#e8c28a'),
        P('달고나 라떼', '신메뉴', 'NEW', '#f3e9dc', '#5a3a22'),
      ];
    case 'malatang':
      return [
        P('맵기 단계', '0 · 1 · 2 · 3', '안내', '#c8102e', '#ffd23f'),
        P('꿔바로우', '세트 할인', 'SET', '#ffd23f', '#c8102e'),
      ];
    case 'mealkit':
      return [
        P('이번 주 신상', '밀푀유나베', 'NEW', '#ff8a5b', '#ffffff'),
        P('2인분', '집콕 세트', 'EVENT', '#ffffff', '#ff8a5b'),
      ];
    case 'popup':
      return [
        P('한정판 굿즈', '1인 2개', 'LIMITED', '#b78cff', '#ffffff'),
        P('포토존', '인증샷 이벤트', 'EVENT', '#ffd6e0', '#3b2a4a'),
      ];
    case 'photobooth':
      return [
        P('신규 프레임', '시즌 한정', 'NEW', '#ffffff', '#1d1d1f'),
        P('네컷 + 키링', '세트 할인', 'SET', '#1d1d1f', '#ffffff'),
      ];
    case 'icecream':
      return [
        P('전품목 할인', '무인 할인점', 'SALE', '#4fc3f7', '#ffffff'),
        P('2+1', '막대 아이스크림', 'EVENT', '#ffffff', '#1c3550'),
      ];
    case 'cardshop':
      return [
        P('신규 확장팩', '오늘 입고', 'NEW', '#ffd23f', '#1d1d1f'),
        P('주말 대회', '참가 접수', 'EVENT', '#1d1d1f', '#ffd23f'),
      ];
    default:
      return [];
  }
}
