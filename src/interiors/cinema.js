import { THREE, mesh, mat } from '../core/engine.js';
import { S } from '../core/state.js';
import { player, say, npcs } from '../actors/actors.js';
import { menu, notice, addItem, playerSay, later } from '../ui/menus.js';
import { toast } from '../ui/hud.js';
import { cinemaPosters } from '../data/cinema.js';
import { liveScreen } from './screens.js';

/*
 * 영화관 — 로비(매표·매점·입장 게이트) + 뒷벽 복도(상영관 문 4개, 영화 포스터) → 상영관마다 다른 영화.
 * 연도별 차이는 src/years/<연도>/data.js 의 cinema · movies 로 정한다.
 *  2013: 유인 매표소 중심 + 무인발권기 2대, 매점 직원 주문
 *  2020: 코로나19 — 열화상 카메라 발열 체크 · QR 체크인 · 좌석 띄어앉기 · 매점 아크릴 칸막이 · 상영관 내 취식 자제
 *        매표소는 매점과 통합, 키오스크 중심
 *  2026: 매표소 없음, 예매·매점 모두 키오스크, 특별관(SCREENX · 4DX)
 */
const DOOR_X = [-5.4, -1.8, 1.8, 5.4];
const TIMES = ['10:20', '12:50', '15:30', '18:10', '20:40'];
const SNACKS = {
  2013: [
    ['팝콘 (M)', '4,500원'],
    ['콜라 (M)', '2,000원'],
    ['콤보 (팝콘+콜라2)', '8,000원'],
    ['구운 오징어', '3,500원'],
    ['나초', '3,500원'],
  ],
  2020: [
    ['팝콘 (M)', '5,000원'],
    ['콜라 (M)', '2,500원'],
    ['콤보 (팝콘+콜라2)', '9,000원'],
    ['칠리 핫도그', '4,500원'],
  ],
  2026: [
    ['팝콘 (M)', '6,500원'],
    ['제로 콜라 (M)', '3,500원'],
    ['콤보 (팝콘+음료2)', '13,000원'],
    ['반반 팝콘 (달콤+고소)', '7,500원'],
  ],
};

const ticketName = (Y, i) => `영화표 · ${Y.movies[i].title} (${Y.cinema.halls[i]})`;
const hasTicket = (Y, i) => S.bag.some((b) => b.name === ticketName(Y, i) && b.year === Y.year);

/** 표 사기 (매표소/키오스크 공통). then(i): 산 뒤 실행 */
function buyTicket(Y, via, then) {
  const C = Y.cinema;
  menu({
    title: via,
    sub: `${Y.year}년 · 성인 ${C.ticket}`,
    rows: Y.movies.map((m, i) => ({
      name: `${C.halls[i]} · ${m.title}`,
      desc: `${TIMES[(i + 1) % TIMES.length]} 상영 · ${m.note}`,
      price: C.ticket,
      btn: hasTicket(Y, i) ? '있음' : '예매',
    })),
    note:
      Y.year === 2013
        ? '인터넷으로 예매한 표는 무인발권기에서 뽑을 수 있어요.'
        : Y.year === 2020
          ? '좌석은 한 칸씩 띄어 앉도록 배정돼요.'
          : '모바일 티켓으로도 입장할 수 있어요.',
    onPick: (r, i) => {
      if (!hasTicket(Y, i)) addItem(ticketName(Y, i), C.name);
      if (then) then(i);
    },
  });
}

/* ================= 로비 ================= */
export const cinema = {
  key: 'cinema',
  size: { w: 16, d: 11 },
  theme: (Y) => ({
    floor: ['#3a3236', '#342d31'],
    wall: 0x2b2a30,
    trim: parseInt(Y.cinema.bg.slice(1), 16),
    bg: 0x0e0c10,
  }),
  camera: { phi: 0.95, dist: 16 },
  chatter: (Y) =>
    ({
      2013: ['팝콘 큰 걸로 살까?', '표 뽑았어?', '광고 길게 하니까 천천히 가도 돼'],
      2020: ['한 칸 띄어 앉아야 한대', 'QR 찍었어?', '사람 진짜 없다…'],
      2026: ['키오스크로 하면 금방이야', '4DX 멀미 괜찮아?', '포토카드 이벤트 한대'],
    })[Y.year] || [],
  build(ctx) {
    const { kit, Y, g } = ctx;
    const C = Y.cinema;
    const add = (o) => (g.add(o), o);
    const B = kit.backZ;
    const red = parseInt(C.bg.slice(1), 16);

    /* ---- 복도: 상영관 문 4개 + 포스터 ---- */
    const posters = cinemaPosters(Y);
    DOOR_X.forEach((x, i) => {
      kit.box(1.5, 2.6, 0.1, 0x16161a, x, 1.3, B + 0.06, { block: false });
      add(mesh(new THREE.BoxGeometry(1.2, 2.3, 0.06), mat(0x4a2a2e), x, 1.15, B + 0.1, false));
      kit.screen(x, 2.95, B + 0.1, 1.5, 0.42, [`${C.halls[i]}  ${Y.movies[i].title}`], {
        bg: '#0b0b0d',
        fg: i % 2 ? '#ffd23f' : '#ffffff',
      });
    });
    [-7.25, -3.6, 0, 3.6, 7.25].forEach((x, i) =>
      ctx.posterOf(posters[i % posters.length], x, 1.9, B + 0.05, 0, 1.05, 1.5),
    );
    // 옆벽에도 포스터 (다른 개봉작)
    const more = posters.slice(4).concat(posters.slice(0, 4));
    [-4.4, -2.6].forEach((z, i) => {
      ctx.posterOf(more[i % more.length], -7.97, 1.9, z, Math.PI / 2, 1.05, 1.5);
      ctx.posterOf(more[(i + 2) % more.length], 7.97, 1.9, z, -Math.PI / 2, 1.05, 1.5);
    });
    // 입장 게이트 (차단봉 + 줄)
    const rope = (x0, x1) => {
      const z = -3.3;
      for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 3) {
        add(
          mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 0.95, 8),
            mat(0xc9c9c9, { metalness: 0.7 }),
            x,
            0.48,
            z,
          ),
        );
        add(
          mesh(
            new THREE.CylinderGeometry(0.16, 0.18, 0.05, 12),
            mat(0xc9c9c9, { metalness: 0.7 }),
            x,
            0.03,
            z,
            false,
          ),
        );
      }
      add(mesh(new THREE.BoxGeometry(x1 - x0, 0.06, 0.04), mat(red), (x0 + x1) / 2, 0.88, z, false));
      kit.box(x1 - x0, 0.1, 0.1, 0x000000, (x0 + x1) / 2, -0.2, z); // 충돌용 (바닥 아래)
    };
    rope(-7.6, -0.9);
    rope(0.9, 7.6);
    if (C.covid) {
      // QR 체크인 단말 + 손소독제
      kit.box(0.35, 1.2, 0.3, 0xeeeeee, -0.95, 0.6, -2.9);
      add(
        mesh(
          new THREE.PlaneGeometry(0.22, 0.3),
          new THREE.MeshBasicMaterial({ color: 0x8fe0b0 }),
          -0.95,
          1.05,
          -2.74,
          false,
        ),
      );
    } else ctx.staff(1.2, -2.9); // 검표 직원

    /* ---- 왼쪽: 매표 ---- */
    // 상영시간표 (왼쪽 벽)
    const board = (x, z, rotY, lines, fg) =>
      liveScreen(g, { w: 3.2, h: 0.95, x, y: 2.75, z, rotY, px: 512 }).show({
        kind: 'card',
        lines,
        bg: '#111',
        fg,
      });
    board(
      -7.9,
      0.1,
      Math.PI / 2,
      [C.counter ? '매표소 · 상영시간표' : '상영시간표', Y.movies.map((m) => m.title).join(' · ')],
      C.counter ? '#ffffff' : '#ffd23f',
    );
    if (C.counter) {
      kit.counter(-5.2, -1.0, 3.6, { color: 0x2f2b30, top: red });
      ctx.staff(-6.0, -1.8);
      ctx.staff(-4.4, -1.8);
      kit.screen(-5.2, 0.62, -0.58, 1.6, 0.36, ['매표소 TICKET'], { bg: '#1a1a1e', fg: '#ffffff' });
    }
    const kioskXs = C.kiosks >= 4 ? [-7.3, -6.2, -5.1, -4.0] : [-7.3, -6.4];
    const kz = C.counter ? 1.4 : -0.9;
    kioskXs.forEach((x) => kit.kiosk(x, kz));
    // 키오스크 위 안내판
    kit.screen(
      (kioskXs[0] + kioskXs[kioskXs.length - 1]) / 2,
      2.2,
      kz - 0.35,
      0.9 + kioskXs.length * 0.6,
      0.35,
      [C.counter ? '무인발권기' : '예매 · 발권 키오스크'],
      {
        bg: '#1c1c22',
        fg: '#8fd3ff',
      },
    );

    /* ---- 오른쪽: 매점 ---- */
    kit.counter(5.0, -1.0, 4.2, { color: 0x2f2b30, top: 0xffd23f });
    add(
      mesh(
        new THREE.BoxGeometry(1.0, 1.0, 0.7),
        new THREE.MeshLambertMaterial({ color: 0xfff1b0, emissive: 0xffd36b, emissiveIntensity: 0.5 }),
        6.6,
        1.6,
        -2.4,
      ),
    ); // 팝콘 기계
    kit.box(1.0, 1.1, 0.7, 0x3a3a40, 6.6, 0.55, -2.4);
    kit.screen(
      4.6,
      2.95,
      -2.6,
      3.4,
      0.8,
      [
        'SNACK BAR',
        SNACKS[Y.year]
          .slice(0, 3)
          .map((s) => s[0])
          .join(' · '),
      ],
      {
        bg: '#1a1410',
        fg: '#ffd23f',
      },
    );
    ctx.staff(4.0, -1.8);
    if (Y.year === 2013) ctx.staff(5.6, -1.8);
    if (C.covid) {
      // 아크릴 칸막이
      const am = new THREE.MeshLambertMaterial({
        color: 0xe8f4ff,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      });
      [3.5, 4.9, 6.3].forEach((x) =>
        add(mesh(new THREE.BoxGeometry(1.2, 0.8, 0.02), am, x, 1.5, -0.55, false)),
      );
    }
    if (C.snackKiosk) {
      kit.kiosk(2.6, 0.4);
      kit.kiosk(2.6, 1.5);
      // 픽업대
      kit.box(1.4, 1.0, 0.5, 0x2b2b30, 7.3, 0.5, 0.6);
      kit.screen(7.3, 1.75, 0.6, 1.2, 0.35, ['PICK UP'], { bg: '#0b0b0d', fg: '#7cf37c' });
    }

    /* ---- 로비: 대기 의자 · 방역 ---- */
    kit.sofa(-2.0, 2.6, 2.0, 0x6a1a22);
    kit.sofa(2.0, 2.6, 2.0, 0x6a1a22);
    if (C.covid) {
      // 열화상 카메라 + 바닥 거리두기 스티커
      kit.box(0.35, 1.5, 0.35, 0xdedede, 1.6, 0.75, 4.3);
      add(
        mesh(
          new THREE.PlaneGeometry(0.35, 0.26),
          new THREE.MeshBasicMaterial({ color: 0xff8a4a }),
          1.6,
          1.4,
          4.48,
          false,
        ),
      );
      [3.6, 2.0, 0.4].forEach((z) => {
        const c = add(
          mesh(
            new THREE.CircleGeometry(0.28, 20),
            new THREE.MeshBasicMaterial({ color: 0x4aa3ff }),
            3.2,
            0.02,
            z,
            false,
          ),
        );
        c.rotation.x = -Math.PI / 2;
      });
    }
    ctx.customers(Y.year === 2013 ? 5 : Y.year === 2020 ? 1 : 3);

    /* ---- 상호작용 ---- */
    if (C.counter)
      ctx.hotspot({
        id: 'ticket',
        x: -5.2,
        z: -0.1,
        label: '매표소',
        verb: '표 사기',
        act: () => buyTicket(Y, '매표소'),
      });
    ctx.hotspot({
      id: 'kiosk',
      x: kioskXs[1],
      z: kz + 0.9,
      label: C.counter ? '무인발권기' : '키오스크',
      verb: C.counter ? '발권하기' : '예매하기',
      act: () => buyTicket(Y, C.counter ? '무인발권기' : '예매 키오스크'),
    });
    ctx.hotspot({
      id: 'snack',
      x: C.snackKiosk ? 3.4 : 5.0,
      z: C.snackKiosk ? 1.0 : -0.1,
      label: C.snackKiosk ? '매점 키오스크' : '매점',
      verb: '주문하기',
      act: () =>
        menu({
          title: C.snackKiosk ? '매점 키오스크' : '매점',
          sub: `${Y.year}년`,
          rows: SNACKS[Y.year].map(([name, price]) => ({ name, price })),
          btn: '주문',
          note: C.covid
            ? '상영관 안에서는 음식 섭취를 자제해 주세요.'
            : C.snackKiosk
              ? '주문 번호가 뜨면 픽업대에서 받아 가세요.'
              : '',
          onPick: (r) => {
            addItem(r.name, `${C.name} 매점`);
            if (C.snackKiosk)
              later(
                () => toast(`주문 번호 ${100 + Math.floor(Math.random() * 80)}번 · 픽업대에서 받아 가세요`),
                1500,
              );
          },
        }),
    });
    if (C.covid) {
      ctx.hotspot({
        id: 'thermo',
        x: 0.8,
        z: 3.6,
        label: '열화상 카메라',
        verb: '체온 확인',
        act: () => toast(`체온 36.${4 + Math.floor(Math.random() * 3)}℃ · 정상이에요`),
      });
      ctx.hotspot({
        id: 'qr',
        x: -1.0,
        z: -2.2,
        label: 'QR 체크인',
        verb: '찍기',
        act: () => toast('전자출입명부 체크인 완료'),
      });
    }
    DOOR_X.forEach((x, i) =>
      ctx.hotspot({
        id: `hall${i}`,
        x,
        z: -4.5,
        r: 0.9,
        label: `${C.halls[i]} · ${Y.movies[i].title}`,
        verb: '입장하기',
        act: () => {
          const go = () => ctx.enter('cinemaHall', { i, spawn: { x: 0, z: 3.9 } });
          if (hasTicket(Y, i)) return go();
          buyTicket(Y, '표가 없어요 · 바로 예매', (k) => {
            if (k === i) later(go, 300);
            else toast(`${C.halls[k]} 표를 샀어요. 해당 상영관 문으로 가세요`);
          });
        },
      }),
    );
  },
};

/* ================= 상영관 ================= */
export const cinemaHall = {
  key: 'cinemaHall',
  size: { w: 13, d: 11 },
  theme: () => ({ floor: ['#2a1e22', '#261b1f'], wall: 0x17121a, trim: 0x5a1a22, bg: 0x050405 }),
  lights: { sunIntensity: 0.18, hemi: 0.22, exposure: 0.7, bloom: 0.45 },
  camera: { phi: 1.12, dist: 12.5 },
  loading: (Y, p) => `${Y.cinema.halls[p.i ?? 0]} 입장 중`,
  chatter: (Y) =>
    ({
      2013: ['광고 언제 끝나', '휴대폰 무음으로 했지?', '앞에 사람 머리 때문에 안 보여'],
      2020: ['한 칸씩 띄어 앉았네', '마스크 쓰고 보니까 답답하다', '사람 거의 없네'],
      2026: ['리클라이너 좋다', '쿠키 영상 있대', '좌석 진동 장난 아니다'],
    })[Y.year] || [],
  exit: (ctx) => ({
    label: '로비로',
    verb: '나가기',
    act: () => ctx.enter('cinema', { spawn: { x: DOOR_X[ctx.params.i ?? 0], z: -3.9 } }),
  }),
  build(ctx) {
    const { kit, Y, g, params } = ctx;
    const i = params.i ?? 0;
    const C = Y.cinema;
    const hall = C.halls[i];
    const movie = Y.movies[i];
    const add = (o) => (g.add(o), o);
    const B = kit.backZ;
    const special = /SCREENX|IMAX|4DX/.exec(hall)?.[0];

    // 스크린 (IMAX는 더 크게)
    const sw = special === 'IMAX' ? 10.6 : 9.2;
    const scr = liveScreen(g, { w: sw, h: sw / 2.65, x: 0, y: 2.15, z: B + 0.1, px: 768, frame: 0x050505 });
    ctx.onFrame((t) => scr.update(t));
    const pre =
      {
        2013: [
          { lines: ['상영 전 광고', '잠시 후 본 영화가 시작됩니다'], bg: '#101418', fg: '#ffd23f' },
          {
            lines: ['관람 에티켓', '휴대전화는 꺼 주세요 · 앞좌석 발 올리지 않기'],
            bg: '#0b0b0d',
            fg: '#ffffff',
          },
        ],
        2020: [
          {
            lines: ['안전한 관람 안내', '마스크 착용 · 대화 자제 · 띄어 앉기'],
            bg: '#0b2a55',
            fg: '#ffffff',
          },
          {
            lines: ['상영관 안 음식 섭취 자제', '함께 지켜 주셔서 감사합니다'],
            bg: '#0b0b0d',
            fg: '#8fe0b0',
          },
        ],
        2026: [
          {
            lines: ['비상 대피로 안내', '출구는 좌석 뒤쪽 · 통로 유도등을 따라가세요'],
            bg: '#0b0b0d',
            fg: '#7cf37c',
          },
          {
            lines: [`${hall}`, special ? `${special} 특별관에 오신 걸 환영해요` : '곧 본 영화가 시작됩니다'],
            bg: '#101018',
            fg: '#ffffff',
          },
        ],
      }[Y.year] || [];
    scr.show({ kind: 'movie', movie, cards: pre });

    // SCREENX: 양옆 벽까지 화면이 이어짐
    if (special === 'SCREENX')
      [-1, 1].forEach((s) => {
        const side = liveScreen(g, {
          w: 5.5,
          h: 2.4,
          x: s * 6.45,
          y: 2.1,
          z: -2.4,
          rotY: -s * (Math.PI / 2),
          px: 384,
          frame: null,
        });
        side.show({ kind: 'movie', movie });
        ctx.onFrame((t) => side.update(t));
      });
    // 스피커 · 통로 유도등
    [-1, 1].forEach((s) => {
      kit.box(0.6, 1.2, 0.5, 0x0b0b0d, s * 6.0, 3.2, B + 0.4, { block: false });
      for (let z = -3; z <= 4; z += 1.4) kit.glowDot(s * 6.3, 0.15, z, 0x7cf37c, 0.06);
    });

    // 좌석: 가운데 통로를 두고 양쪽 4석 × 5줄. 내 자리(E5)는 왼쪽 블록 통로 쪽
    const seatColor = special === '4DX' ? 0x1b1b1f : Y.year === 2026 ? 0x5a1a22 : 0x8a1d2a;
    const rows = [-1.8, -0.6, 0.6, 1.8, 3.0];
    const MY = { row: 2, x: -1.5 };
    const blocked = (r, k) => Y.year === 2020 && (r + k) % 2 === 1; // 띄어앉기
    const seat = (x, z, r, k) => {
      const big = Y.year === 2026; // 리클라이너
      add(mesh(new THREE.BoxGeometry(0.8, 0.45, big ? 0.8 : 0.65), mat(seatColor), x, 0.23, z));
      add(
        mesh(
          new THREE.BoxGeometry(0.8, big ? 0.85 : 0.75, 0.15),
          mat(seatColor),
          x,
          0.6,
          z + (big ? 0.42 : 0.35),
        ),
      );
      if (blocked(r, k)) {
        // '앉지 마세요' 띄어앉기 표시 (등받이 뒤, 카메라 쪽)
        const zb = z + (big ? 0.51 : 0.44);
        add(
          mesh(
            new THREE.PlaneGeometry(0.5, 0.3),
            new THREE.MeshBasicMaterial({ color: 0xffffff }),
            x,
            0.75,
            zb,
            false,
          ),
        );
        [0.6, -0.6].forEach((a) => {
          const tag = add(
            mesh(
              new THREE.PlaneGeometry(0.4, 0.06),
              new THREE.MeshBasicMaterial({ color: 0xe3131b }),
              x,
              0.75,
              zb + 0.005,
              false,
            ),
          );
          tag.rotation.z = a;
        });
      }
    };
    const audience = [];
    rows.forEach((z, r) => {
      [-4.5, -3.5, -2.5, -1.5, 1.5, 2.5, 3.5, 4.5].forEach((x, k) => {
        seat(x, z, r, k);
        const mine = r === MY.row && x === MY.x;
        if (!mine && !blocked(r, k)) audience.push([x, z]);
      });
      // 충돌: 내 자리는 비워 둠
      if (r === MY.row) kit.box(3.0, 0.1, 0.75, 0x000000, -3.5, -0.2, z);
      else kit.box(4.0, 0.1, 0.75, 0x000000, -3.0, -0.2, z);
      kit.box(4.0, 0.1, 0.75, 0x000000, 3.0, -0.2, z);
    });
    // 관객 (2013 거의 만석 / 2020 드문드문 / 2026 중간)
    const n = { 2013: 12, 2020: 3, 2026: 7 }[Y.year] ?? 6;
    audience.sort(() => Math.random() - 0.5);
    audience.slice(0, n).forEach(([x, z]) => {
      const a = ctx.sitter(x, z, Math.PI);
      a.pos.y = -0.55; // 앉은 높이
      a.group.position.copy(a.pos);
    });

    // 앉아 있다가 움직이면 일어남
    ctx.onFrame(() => {
      if (player.pos.y < 0 && player.target) player.pos.y = 0;
    });

    ctx.hotspot({
      id: 'myseat',
      x: MY.x,
      z: rows[MY.row] - 0.05,
      r: 1.1,
      label: `내 좌석 · ${hall} E열`,
      verb: '앉아서 보기',
      act: () => {
        player.target = null;
        player.pos.set(MY.x, -0.55, rows[MY.row]);
        player.heading = Math.PI;
        player.group.rotation.y = Math.PI;
        playerSay(Y.year === 2020 ? '마스크 쓰고 조용히 감상' : '드디어 시작!');
        if (special === '4DX') later(() => toast('4DX 효과 · 의자가 흔들리고 바람이 불어요'), 4000);
        later(() => {
          const nb = npcs[Math.floor(Math.random() * npcs.length)];
          if (nb)
            say(
              nb,
              Y.year === 2013 ? '(바스락바스락)' : Y.year === 2020 ? '(조용…)' : '(진동 오는 중)',
              false,
              2400,
              nb.name,
            );
        }, 7000);
      },
    });
    ctx.hotspot({
      id: 'info',
      x: 4.2,
      z: -3.0,
      label: '영화 정보',
      verb: '보기',
      act: () =>
        notice(
          movie.title,
          `${Y.year}년 · ${hall}`,
          `<p>${movie.when} · ${movie.note}</p><p class="note">관객 수는 영화진흥위원회 통합전산망 집계를 반올림한 값이에요. 화면은 장르 분위기만 흉내 낸 그림이에요.</p>`,
        ),
    });
  },
};
