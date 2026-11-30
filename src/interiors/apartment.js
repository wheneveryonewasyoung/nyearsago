import { THREE, mesh, mat } from '../core/engine.js';
import { say } from '../actors/actors.js';
import { menu, notice, playerSay, later } from '../ui/menus.js';
import { openModal } from '../ui/modal.js';
import { toast } from '../ui/hud.js';
import { openInventory } from '../ui/inventory.js';
import { liveScreen } from './screens.js';

/*
 * 아파트 101동 1203호 — 한국 판상형 30평대(3베이) 구조를 위에서 본 디오라마.
 *
 *   뒤(−z) = 남향 발코니 창 (발코니 확장)
 *   ┌────────┬──────────────┬──────────┐
 *   │ 안방    │   거실         │ 주방·식탁 │
 *   │        │  TV ←→ 소파    │          │
 *   ├────────┤              ├──────────┤
 *   │ 작은방  │ 욕실 │ 현관    │ 작은방2   │
 *   └────────┴──────────────┴──────────┘  앞(+z) = 카메라 쪽
 *
 * 칸막이벽은 안이 보이게 낮게 자른 단면. 연도마다 인테리어·가전·TV 프로그램이 다르다.
 *  2013: 아트월 · 체리색 몰딩 · 벽걸이 TV · 스탠드 에어컨 · 양문형 냉장고 + 김치냉장고 · 데스크톱 PC
 *  2020: 화이트 무몰딩 · 65인치 TV · 공기청정기 · 로봇청소기 · 의류관리기 · 중문 · 택배 상자 · 원격수업/재택근무
 *  2026: 포세린 타일 · 초대형 TV · 시스템에어컨(스탠드 없음) · 올인원 로봇청소기 · 인덕션 · 월패드 · 플랜테리어
 */
const PH = 1.35; // 칸막이벽 높이 (단면)
const W = 16;
const D = 11;

const STYLE = {
  2013: {
    floor: ['#9c6c46', '#966641'],
    wall: 0xf1e8d6,
    trim: 0x6b3424,
    door: 0x7a3b2a,
    part: 0xf3ead8,
    sofa: 0x6b4a36,
    tvW: 1.15,
    cabinet: 0x7a3b2a,
  },
  2020: {
    floor: ['#d8c4a4', '#d2be9e'],
    wall: 0xf6f5f1,
    trim: 0xe6e2da,
    door: 0xf4f2ee,
    part: 0xf7f6f2,
    sofa: 0x8f9297,
    tvW: 1.45,
    cabinet: 0xf2f0ea,
  },
  2026: {
    floor: ['#d9d7d1', '#d3d1cb'],
    wall: 0xefebe4,
    trim: 0xd6d0c6,
    door: 0xe9e4da,
    part: 0xf0ece6,
    sofa: 0xe9e1d2,
    tvW: 1.75,
    cabinet: 0xcfc4b2,
  },
};

const REACT = {
  variety: ['아 이거 진짜 웃기다 ㅋㅋㅋ', '저 장면 또 나온다', '이거 다음 주도 봐야겠다'],
  drama: ['다음 화 언제 해?', '아 여기서 끝나면 어떡해', '쉿, 지금 중요한 장면이야'],
  audition: ['이 사람 진짜 잘한다!', '문자 투표 해야겠다', '와 고음 봐'],
  news: ['오늘은 좀 줄었으려나', '마스크 꼭 챙겨 나가', '손 씻었지?'],
};

export const apartment = {
  key: 'apartment',
  size: { w: W, d: D },
  theme: (Y) => {
    const st = STYLE[Y.year] || STYLE[2026];
    return { floor: st.floor, wall: st.wall, trim: st.trim, bg: 0x1c1a18 };
  },
  camera: { phi: 0.92, dist: 17, theta: 0.35 },
  loading: () => '12층으로 올라가는 중',
  chatter: (Y) =>
    ({
      2013: ['밥 먹었어?', '컴퓨터 그만하고 숙제해', '이번 주말에 마트 가자'],
      2020: ['택배 왔나 봐', '마스크 현관에 걸어놨어', '오늘도 재택이야?'],
      2026: ['로봇청소기 돌려놨어', '월패드로 엘리베이터 불렀어', '배달 시킬까?'],
    })[Y.year] || [],
  exit: () => ({ label: '현관 · 밖으로', verb: '나가기' }),
  build(ctx) {
    const { kit, Y, g } = ctx;
    const yr = Y.year;
    const st = STYLE[yr] || STYLE[2026];
    const add = (o) => (g.add(o), o);
    const B = kit.backZ;

    /** 단면 칸막이벽 (x0,z0)-(x1,z1) 축 정렬 */
    const wall = (x0, z0, x1, z1) => {
      const w = Math.max(0.12, Math.abs(x1 - x0));
      const d = Math.max(0.12, Math.abs(z1 - z0));
      kit.box(w, PH, d, st.part, (x0 + x1) / 2, PH / 2, (z0 + z1) / 2);
      add(
        mesh(
          new THREE.BoxGeometry(w + 0.02, 0.04, d + 0.02),
          mat(st.trim),
          (x0 + x1) / 2,
          PH,
          (z0 + z1) / 2,
          false,
        ),
      );
    };
    const floorPatch = (x, z, w, d, color) => {
      const p = add(mesh(new THREE.PlaneGeometry(w, d), mat(color), x, 0.012, z, false));
      p.rotation.x = -Math.PI / 2;
      p.receiveShadow = true;
    };
    const flat = (w, h, color, x, y, z, rotY = 0, emissive = false) => {
      const m = add(
        mesh(
          new THREE.PlaneGeometry(w, h),
          emissive ? new THREE.MeshBasicMaterial({ color, toneMapped: false }) : mat(color),
          x,
          y,
          z,
          false,
        ),
      );
      m.rotation.y = rotY;
      return m;
    };

    /* ---------- 벽 구조 ---------- */
    wall(-3, B, -3, -1.1); // 안방 | 거실 (문: z −1.1 ~ 0.1)
    wall(-8, 0.2, -4.2, 0.2); // 안방 | 작은방 (작은방 문: x −4.2 ~ −3)
    wall(-3, 0.2, -3, 1.2);
    wall(-3, 2.2, -3, D / 2); // 작은방 문: z 1.2 ~ 2.2
    wall(-3, 2.9, -2.1, 2.9); // 욕실 (문: x −2.1 ~ −1.3)
    wall(-1.3, 2.9, -1.3, D / 2);
    wall(3.4, 1.8, 4.5, 1.8); // 작은방2 (문: x 4.5 ~ 5.4)
    wall(5.4, 1.8, 8, 1.8);
    wall(3.4, 1.8, 3.4, D / 2);

    // 발코니 창 (뒷벽): 안방 · 거실(확장형 통창) · 주방
    const glassMat = new THREE.MeshLambertMaterial({
      color: 0xbfdcef,
      emissive: 0x9cc6e6,
      emissiveIntensity: 0.55,
    });
    [
      [-5.5, 3.6],
      [0.2, 5.6],
      [5.7, 3.4],
    ].forEach(([x, w]) => {
      add(mesh(new THREE.PlaneGeometry(w, 2.3), glassMat, x, 1.75, B + 0.03, false));
      add(mesh(new THREE.BoxGeometry(w + 0.1, 0.08, 0.1), mat(0xffffff), x, 0.58, B + 0.06, false));
      add(mesh(new THREE.BoxGeometry(w + 0.1, 0.08, 0.1), mat(0xffffff), x, 2.92, B + 0.06, false));
      for (let i = 0; i <= 2; i++)
        add(
          mesh(
            new THREE.BoxGeometry(0.07, 2.35, 0.1),
            mat(0xffffff),
            x - w / 2 + (w * i) / 2,
            1.75,
            B + 0.06,
            false,
          ),
        );
    });
    // 커튼
    [-7.5, -3.6, -2.7, 3.1].forEach((x, i) =>
      add(
        mesh(
          new THREE.BoxGeometry(0.5, 2.6, 0.08),
          mat([0xe6dccb, 0xd8d2c8, 0xcfc6b5][yr === 2013 ? 0 : yr === 2020 ? 1 : 2]),
          x,
          1.6,
          B + 0.2 + (i % 2) * 0.02,
        ),
      ),
    );

    /* ---------- 현관 ---------- */
    floorPatch(0.05, 4.4, 2.7, 2.2, yr === 2013 ? 0x8f8a80 : yr === 2020 ? 0xd9d6cf : 0x5d5d5c);
    kit.box(0.45, 1.1, 1.8, st.cabinet, 1.2, 0.55, 4.4); // 신발장
    if (yr >= 2020) {
      // 중문 (유리 슬라이딩)
      const gm = new THREE.MeshLambertMaterial({
        color: 0xdfeaf0,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      });
      [-1.0, 1.0].forEach((x) => {
        add(mesh(new THREE.BoxGeometry(0.6, 2.2, 0.05), gm, x, 1.1, 3.25, false));
        add(
          mesh(
            new THREE.BoxGeometry(0.62, 2.22, 0.04),
            mat(yr === 2020 ? 0x2b2b2b : 0x9a8f80),
            x,
            1.1,
            3.22,
            false,
          ),
        );
      });
    }
    if (yr === 2020) {
      // 택배 상자 · 손소독제 · 마스크 걸이
      kit.box(0.5, 0.35, 0.5, 0xc79a62, -0.95, 0.175, 4.9);
      kit.box(0.36, 0.26, 0.36, 0xb98c56, -0.95, 0.48, 4.9, { block: false });
      kit.box(0.3, 0.2, 0.3, 0xd2a774, -0.5, 0.1, 5.05, { block: false });
      kit.box(0.08, 0.2, 0.08, 0x4aa3d9, 1.15, 1.2, 4.0, { block: false });
      [0, 1, 2].forEach((i) =>
        kit.box(0.18, 0.12, 0.02, 0xf3f3f3, 1.42, 1.6 - i * 0.18, 4.6, { block: false }),
      );
    }
    if (yr === 2026) flat(0.32, 0.22, 0x9fd3ff, 1.43, 1.5, 3.9, -Math.PI / 2, true); // 월패드

    /* ---------- 욕실 ---------- */
    floorPatch(-2.15, 4.2, 1.7, 2.6, 0xdde3e6);
    kit.box(0.45, 0.42, 0.6, 0xffffff, -2.6, 0.21, 5.0); // 변기
    kit.box(0.5, 0.85, 0.4, 0xffffff, -1.8, 0.42, 3.3); // 세면대

    /* ---------- 거실 ---------- */
    const tvZ = -3.2;
    if (yr === 2013) {
      // 아트월 (대리석 느낌 패널) + 거실장
      add(
        mesh(
          new THREE.BoxGeometry(0.06, PH + 1.3, 3.6),
          mat(0xe8dcc4, { roughness: 0.25 }),
          -2.9,
          (PH + 1.3) / 2,
          tvZ,
        ),
      );
      for (let i = 0; i < 4; i++)
        add(mesh(new THREE.BoxGeometry(0.07, 0.02, 3.6), mat(0xcbb999), -2.88, 0.6 + i * 0.55, tvZ, false));
    }
    kit.box(
      0.45,
      0.42,
      yr === 2013 ? 2.6 : 2.2,
      yr === 2013 ? 0x5a3a28 : yr === 2020 ? 0xffffff : 0xb59a7a,
      -2.65,
      0.21,
      tvZ,
    );
    const tvH = (st.tvW * 9) / 16;
    const tv = liveScreen(g, {
      w: st.tvW * 1.3,
      h: tvH * 1.3,
      x: -2.78,
      y: yr === 2020 ? 1.25 : 1.55,
      z: tvZ,
      rotY: Math.PI / 2,
      px: 512,
    });
    ctx.onFrame((t) => tv.update(t));
    tv.show({ kind: 'card', lines: ['TV', '리모컨으로 켜 보세요'], bg: '#0c0d0f', fg: '#8c8c8c' });
    const sofa = kit.sofa(2.4, tvZ, 3, st.sofa, { rotY: -Math.PI / 2 });
    if (yr >= 2020)
      [-0.8, 0.7].forEach((dz) =>
        add(
          mesh(
            new THREE.BoxGeometry(0.15, 0.4, 0.4),
            mat(yr === 2020 ? 0xd9c7a0 : 0x8aa38a),
            2.55,
            0.65,
            tvZ + dz,
            false,
          ),
        ),
      );
    const table = kit.table(0.4, tvZ, 0.9, 1.5, yr === 2013 ? 0x5a3a28 : yr === 2020 ? 0xf2f0ea : 0xb59a7a);
    table.scale.y = 0.55;
    table.position.y = 0.21;
    // 러그
    floorPatch(0.4, tvZ, 3.6, 2.8, yr === 2013 ? 0xb9a07a : yr === 2020 ? 0xd7d3cb : 0xe8e0cf);
    if (yr === 2013 || yr === 2020) {
      // 스탠드 에어컨
      kit.box(0.45, 1.8, 0.35, 0xf5f5f2, 3.0, 0.9, B + 0.45);
      flat(0.18, 0.08, 0x5ab4ff, 3.0, 1.45, B + 0.64, 0, true);
    }
    if (yr === 2020) {
      add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.65, 16), mat(0xf4f4f4), -2.4, 0.33, -0.6)); // 공기청정기
      add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 20), mat(0x3a3a3c), 0.9, 0.05, -0.6, false)); // 로봇청소기
      floorPatch(-0.6, -0.9, 0.7, 1.7, 0x8f6bb8); // 홈트 요가매트
    }
    if (yr === 2026) {
      kit.box(0.45, 0.6, 0.45, 0xf2f2f0, 3.0, 0.3, B + 0.4); // 올인원 로봇청소기 스테이션
      add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 20), mat(0xf2f2f0), 3.0, 0.05, B + 0.95, false));
      kit.plant(-2.4, -0.5);
      add(mesh(new THREE.IcosahedronGeometry(0.7, 0), mat(0x4f7d4a, { flatShading: true }), 2.9, 1.5, -0.6));
      kit.box(0.12, 1.2, 0.12, 0x9a8f80, 2.9, 0.6, -0.6); // 몬스테라
      add(
        mesh(
          new THREE.SphereGeometry(0.16, 12, 8),
          new THREE.MeshBasicMaterial({ color: 0xffe2b0 }),
          -2.5,
          1.0,
          -4.7,
          false,
        ),
      ); // 무드등
    }
    if (yr === 2013) {
      kit.plant(-2.4, -0.6); // 산세베리아
      add(mesh(new THREE.CircleGeometry(0.3, 24), mat(0xffffff), 2.2, 2.4, B + 0.05, false)); // 벽시계
    }

    /* ---------- 주방 · 식탁 ---------- */
    floorPatch(5.7, -1.8, 4.6, 7.0, yr === 2013 ? 0xa37650 : yr === 2020 ? 0xe6dccb : 0xdedbd4);
    kit.box(0.65, 0.9, 5.2, st.cabinet, 7.65, 0.45, -2.4); // 싱크대 하부장
    add(
      mesh(
        new THREE.BoxGeometry(0.7, 0.05, 5.25),
        mat(yr === 2013 ? 0xf2ede4 : 0xffffff),
        7.65,
        0.93,
        -2.4,
        false,
      ),
    );
    if (yr === 2026)
      add(mesh(new THREE.BoxGeometry(0.5, 0.02, 0.6), mat(0x111111), 7.65, 0.96, -3.6, false)); // 인덕션
    else {
      add(mesh(new THREE.BoxGeometry(0.5, 0.03, 0.6), mat(0x2b2b2b), 7.65, 0.96, -3.6, false)); // 가스레인지
      [-0.15, 0.15].forEach(
        (dz) =>
          (add(
            mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 16), mat(0x777777), 7.65, 0.99, -3.6 + dz, false),
          ).rotation.x = Math.PI / 2),
      );
    }
    // 냉장고
    if (yr === 2013) {
      kit.box(0.8, 1.85, 0.95, 0xbfc4c8, 7.55, 0.93, 0.95); // 양문형 (메탈)
      kit.box(0.7, 0.95, 0.7, 0xdcdcdc, 6.7, 0.48, 1.25); // 김치냉장고
    } else if (yr === 2020) {
      // 패널 색을 고르는 냉장고 (파스텔)
      kit.box(0.8, 1.85, 0.95, 0xf4f1ea, 7.55, 0.93, 0.95);
      [0xcfe5dc, 0xf3d6d2].forEach((c, i) =>
        flat(0.38, 0.9, c, 7.55 - 0.48, 0.5 + i * 0.92, 0.75 + i * 0.4 - 0.2, -Math.PI / 2),
      );
      kit.box(0.7, 0.95, 0.7, 0xe3ddd2, 6.7, 0.48, 1.25);
    } else {
      kit.box(0.8, 2.1, 1.6, 0xe9e4da, 7.55, 1.05, 0.7); // 빌트인 냉장고 패널
      kit.box(0.35, 0.4, 0.35, 0x2b2b2b, 7.65, 1.15, -1.0, { block: false }); // 커피머신
    }
    const dining = kit.table(
      5.2,
      -2.6,
      1.6,
      0.95,
      yr === 2013 ? 0x6b3f28 : yr === 2020 ? 0xfafafa : 0x9a7b58,
    );
    [-0.5, 0.5].forEach((dx) =>
      [-1, 1].forEach((s) =>
        kit.box(
          0.42,
          0.45,
          0.42,
          yr === 2013 ? 0x6b3f28 : yr === 2020 ? 0xd6d0c4 : 0x3a3a3a,
          5.2 + dx,
          0.23,
          -2.6 + s * 0.75,
          { block: false },
        ),
      ),
    );
    if (yr >= 2020)
      add(
        mesh(
          new THREE.CylinderGeometry(0.22, 0.12, 0.2, 16),
          new THREE.MeshBasicMaterial({ color: 0xfff0d0 }),
          5.2,
          2.6,
          -2.6,
          false,
        ),
      ); // 펜던트 조명
    if (yr === 2013) kit.box(0.3, 0.28, 0.3, 0xe8e0d0, 7.65, 1.1, -1.4, { block: false }); // 전기밥솥

    /* ---------- 안방 ---------- */
    floorPatch(-5.5, -2.6, 4.9, 5.7, yr === 2013 ? 0xa8784f : yr === 2020 ? 0xdcc8a8 : 0xd5d3cd);
    kit.box(2.0, 0.5, 2.2, yr === 2013 ? 0xe7b6c0 : yr === 2020 ? 0xc9ccd1 : 0xeee9df, -5.6, 0.25, -3.9); // 침대
    kit.box(2.0, 0.9, 0.12, yr === 2013 ? 0x6b3424 : 0xd8d2c6, -5.6, 0.45, B + 0.15, { block: false }); // 헤드
    if (yr === 2013)
      kit.box(0.6, 2.2, 3.4, 0xf3eee4, -7.65, 1.1, -2.2); // 장롱
    else kit.box(0.6, 2.2, 3.4, st.cabinet, -7.65, 1.1, -2.2); // 붙박이장
    if (yr === 2013) {
      kit.box(0.9, 0.75, 0.45, 0x7a3b2a, -3.85, 0.38, -5.15); // 화장대 (창가, 문 동선 피해서)
      flat(0.6, 0.8, 0xcfe0ea, -3.85, 1.25, -5.37);
    } else if (yr === 2020) {
      kit.box(0.48, 1.85, 0.6, 0x2b2c30, -3.6, 0.93, -5.1); // 의류관리기 (창가 구석)
      flat(0.36, 1.5, 0x3a3c42, -3.6, 1.0, -4.79);
    } else {
      // 이동식 스탠드 스크린
      kit.box(0.4, 0.05, 0.4, 0xdedad2, -3.8, 0.03, -0.6, { block: false });
      add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), mat(0xdedad2), -3.8, 0.6, -0.6, false));
      kit.box(0.75, 0.45, 0.05, 0x111111, -3.8, 1.3, -0.6, { block: false });
    }

    /* ---------- 작은방 (학생 방) ---------- */
    floorPatch(-5.5, 2.85, 4.9, 5.3, yr === 2013 ? 0xa8784f : yr === 2020 ? 0xdcc8a8 : 0xd5d3cd);
    kit.box(1.0, 0.45, 2.0, yr === 2013 ? 0x6fa3d9 : yr === 2020 ? 0xb7c4d4 : 0xd8d0c2, -7.4, 0.22, 4.3); // 싱글 침대
    const desk = kit.box(1.4, 0.74, 0.65, yr === 2013 ? 0x9a6a44 : 0xeeeae2, -5.4, 0.37, 0.75);
    if (yr === 2013) {
      kit.box(0.2, 0.45, 0.45, 0x1b1b1b, -6.25, 0.97, 0.75, { block: false }); // 데스크톱 본체
      flat(0.62, 0.4, 0x6fb6ff, -5.3, 1.05, 0.55, 0, true); // LCD 모니터
    } else if (yr === 2020) {
      flat(0.5, 0.32, 0x8fe0b0, -5.4, 0.95, 0.55, 0, true); // 노트북 (원격수업)
    } else {
      [-5.8, -5.0].forEach((x) => flat(0.6, 0.36, 0x9fb7ff, x, 1.15, 0.5, 0, true)); // 듀얼 모니터
      flat(0.5, 0.05, 0xff6ad5, -5.4, 0.78, 0.9, 0, true); // RGB 키보드
    }
    kit.box(0.5, 0.9, 0.5, yr === 2026 ? 0x1b1b1b : 0x6b7b8c, -5.4, 0.45, 1.45, { block: false }); // 의자
    kit.box(0.35, 1.9, 1.2, yr === 2013 ? 0x9a6a44 : 0xeeeae2, -7.8, 0.95, 1.6); // 책장

    /* ---------- 작은방2 ---------- */
    floorPatch(5.7, 3.65, 4.6, 3.7, yr === 2013 ? 0xa8784f : yr === 2020 ? 0xdcc8a8 : 0xd5d3cd);
    if (yr === 2013) {
      kit.box(0.35, 1.9, 2.4, 0x9a6a44, 7.8, 0.95, 3.6); // 서재 책장
      kit.box(1.2, 0.74, 0.6, 0x7a4a30, 5.8, 0.37, 2.6);
    } else if (yr === 2020) {
      kit.box(1.3, 0.74, 0.65, 0xffffff, 6.0, 0.37, 2.5); // 재택근무 책상
      flat(0.6, 0.36, 0x7fb2ff, 6.0, 1.1, 2.2, 0, true); // 화상회의 화면
      kit.box(0.5, 0.9, 0.5, 0x2b2b2b, 6.0, 0.45, 3.2, { block: false });
    } else {
      ctx.kit.rack(6.3, 4.4, 2.4, [0xe9e1d2, 0x3a3a3a, 0x8aa38a, 0xc9b38f]); // 드레스룸
      floorPatch(5.0, 2.7, 0.7, 1.6, 0x6b8f7a); // 홈트 매트
    }

    /* ---------- 가족 ---------- */
    const mom = ctx.sitter(2.5, tvZ + 0.6, -Math.PI / 2, { name: '엄마' });
    ctx.sitter(-5.4, 1.45, Math.PI, { name: '동생' });

    /* ---------- 상호작용 ---------- */
    let tvOn = false;
    ctx.hotspot({
      id: 'tv',
      x: 0.6,
      z: tvZ + 1.55,
      label: 'TV · 리모컨',
      verb: '채널 돌리기',
      mesh: sofa.children[0],
      act: () =>
        menu({
          title: '채널 돌리기',
          sub: `${yr}년 인기 프로그램`,
          rows: Y.tv.map((p) => ({ name: p.title, desc: `${p.ch} · ${p.slot}` })),
          btn: '보기',
          note: '방송 화면은 저작권 때문에 분위기만 흉내 낸 그림이에요.',
          onPick: (r, i) => {
            const p = Y.tv[i];
            tvOn = true;
            tv.show({ kind: 'program', program: p });
            later(() => {
              const lines = REACT[p.kind] || REACT.drama;
              say(mom, lines[Math.floor(Math.random() * lines.length)], false, 3000, mom.name);
            }, 1800);
            // 크게 보기: TV 화면 캔버스를 그대로 모달에 띄움 (실시간으로 움직임)
            openModal(
              `${p.ch} 「${p.title}」`,
              `${yr}년 · ${p.slot}`,
              '<div class="tvview"></div><p class="note">방송 화면은 저작권 때문에 분위기만 흉내 낸 그림이에요. 닫아도 거실 TV에서 계속 나와요.</p>',
              { kind: 'tv' },
            );
            document.querySelector('#mBody .tvview').appendChild(tv.canvas);
            return false;
          },
        }),
    });
    ctx.hotspot({
      id: 'tvoff',
      x: -1.6,
      z: tvZ + 1.7,
      label: 'TV 끄기',
      verb: '끄기',
      act: () => {
        if (!tvOn) return toast('TV가 꺼져 있어요');
        tvOn = false;
        tv.show({ kind: 'off' });
        say(mom, '보고 있었는데!', false, 2200, mom.name);
      },
    });
    ctx.hotspot({
      id: 'fridge',
      x: 6.6,
      z: 0.2,
      label: '냉장고',
      verb: '열어보기',
      act: () =>
        notice(
          '냉장고',
          `${yr}년 우리 집`,
          `<p>${
            {
              2013: '반찬통이 가득. 김치는 옆 김치냉장고에 따로 있어요.',
              2020: '배달 앱 쿠폰 자석이 붙어 있고, 마스크 박스가 위에 올려져 있어요.',
              2026: '밀키트와 단백질 음료가 줄 맞춰 들어 있어요.',
            }[yr] || ''
          }</p>`,
        ),
    });
    ctx.hotspot({
      id: 'desk',
      x: -4.4,
      z: 1.6,
      label: '내 방 책상',
      verb: '앉아 보기',
      mesh: desk,
      act: () => {
        const txt = {
          2013: '네이트온 접속 중… 싸이월드 방명록도 확인해야지',
          2020: '원격수업 출석 체크 완료! 카메라는 꼭 켜래요',
          2026: '모니터 두 개로 과제랑 강의를 같이 띄워 놨어',
        }[yr];
        playerSay(txt);
      },
    });
    ctx.hotspot({
      id: 'closet',
      x: -6.4,
      z: -1.2,
      label: '옷장',
      verb: '옷 갈아입기',
      act: () => openInventory(),
    });
    if (yr === 2020) later(() => toast('띵동~ 택배가 문 앞에 왔어요'), 6000);
  },
};
