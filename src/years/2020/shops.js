import { esc } from '../../core/utils.js';
import { shopName } from '../../core/shop.js';
import { THREE, mesh, mat } from '../../core/engine.js';
import { npcs, say } from '../../actors/actors.js';
import { menu, notice, addItem, equip, playerSay, later } from '../../ui/menus.js';
import { openModal, closeModal } from '../../ui/modal.js';
import { toast } from '../../ui/hud.js';
import { texCanvas, SIGN_FONT } from '../../world/textures.js';

/*
 * 2020년에만 있는 가게 4곳: 약국(공적 마스크) · 흑당 버블티 · 마라탕 · 무인 밀키트
 * 공통 분위기: 입구 QR 체크인 · 투명 칸막이 · 바닥 거리두기 스티커 · 차분한 '감성' 톤
 */

const staffSay = (t) => {
  const s = npcs.find((n) => n.staff);
  if (s) say(s, t, false, 3000, '직원');
};

/* ---------- 2020 공통 소품 ---------- */

const ACRYLIC = new THREE.MeshLambertMaterial({
  color: 0xe4f3fb,
  transparent: true,
  opacity: 0.28,
  side: THREE.DoubleSide,
  depthWrite: false,
});

/** 투명 아크릴 칸막이 (충돌 없음). rotY=π/2 이면 x축 방향으로 세움 */
function partition(ctx, x, y, z, w, h, rotY = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  grp.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), ACRYLIC));
  grp.add(mesh(new THREE.BoxGeometry(w, 0.03, 0.04), mat(0xb9c3c9), 0, -h / 2, 0, false));
  ctx.g.add(grp);
}

/** 바닥 거리두기 스티커 (발자국 대신 파란 원) */
function floorDots(ctx, list, color = 0x2f7fd0) {
  for (const [x, z] of list) {
    const c = mesh(
      new THREE.CircleGeometry(0.28, 20),
      new THREE.MeshBasicMaterial({ color }),
      x,
      0.02,
      z,
      false,
    );
    c.rotation.x = -Math.PI / 2;
    ctx.g.add(c);
  }
}

/* ---------- 인테리어 디테일 헬퍼 ---------- */

/**
 * 글자 패널 (메뉴판 · 안내문 · 네온사인). lines: 문자열 또는 배열
 * opts.neon: 배경 투명 + 글자 번짐, opts.glow: 조명 영향 없이 밝게
 */
function panel(
  ctx,
  lines,
  x,
  y,
  z,
  pw,
  ph,
  rotY = 0,
  { bg = '#ffffff', fg = '#222222', neon = false, glow = true } = {},
) {
  const ls = Array.isArray(lines) ? lines : [lines];
  const W = 512;
  const H = Math.max(64, Math.round((W * ph) / pw));
  const tex = texCanvas(W, H, (g) => {
    if (!neon) {
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
    }
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (neon) {
      g.shadowColor = fg;
      g.shadowBlur = 24;
    }
    const lh = H / ls.length;
    ls.forEach((t, i) => {
      let s = Math.min(lh * (i === 0 && ls.length > 1 ? 0.62 : 0.55), 150);
      g.font = `${s}px ${SIGN_FONT}`;
      while (g.measureText(t).width > W * 0.9 && s > 12) g.font = `${(s -= 2)}px ${SIGN_FONT}`;
      g.fillText(t, W / 2, lh * (i + 0.5) + 2);
    });
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(pw, ph),
    glow
      ? new THREE.MeshBasicMaterial({ map: tex, transparent: neon })
      : new THREE.MeshLambertMaterial({ map: tex, transparent: neon }),
  );
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  ctx.g.add(m);
  return m;
}

/** 옆벽에 붙이는 패널 (side −1 왼쪽, 1 오른쪽) */
const sidePanel = (ctx, side, lines, y, z, pw, ph, opts) =>
  panel(ctx, lines, side * (ctx.kit.w / 2 - 0.03), y, z, pw, ph, -side * (Math.PI / 2), opts);

/** 천장에서 내려오는 펜던트 조명 */
function pendant(ctx, x, z, y = 3.1, shade = 0x1b1b1b, bulb = 0xffd79a) {
  ctx.g.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 4 - y, 4), mat(0x222222), x, (4 + y) / 2, z, false));
  ctx.g.add(
    mesh(
      new THREE.ConeGeometry(0.26, 0.3, 14, 1, true),
      mat(shade, { side: THREE.DoubleSide }),
      x,
      y,
      z,
      false,
    ),
  );
  ctx.kit.glowDot(x, y - 0.12, z, bulb, 0.09);
}

/** 중국풍 붉은 등롱 */
function lantern(ctx, x, z, y = 3.2) {
  ctx.g.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 4 - y, 4), mat(0x3a1a12), x, (4 + y) / 2, z, false));
  const l = mesh(
    new THREE.SphereGeometry(0.3, 14, 10),
    new THREE.MeshLambertMaterial({ color: 0xd4141c, emissive: 0xff3a1a, emissiveIntensity: 0.45 }),
    x,
    y - 0.3,
    z,
    false,
  );
  l.scale.y = 0.85;
  ctx.g.add(l);
  [y - 0.04, y - 0.56].forEach((cy) =>
    ctx.g.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 12), mat(0xe0b13a), x, cy, z, false)),
  );
  ctx.g.add(mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.3, 6), mat(0xe0b13a), x, y - 0.74, z, false));
}

/** 장식용 상자 (충돌 없음) */
const deco = (ctx, w, h, d, color, x, y, z, opts = {}) =>
  ctx.kit.box(w, h, d, color, x, y, z, { block: false, ...opts });

/** 냉장 쇼케이스 앞면에 보이는 상품 + 유리 (kit.fridge 바로 앞에 붙임). z는 fridge와 같은 값 */
function showcase(ctx, x, z, fw, colors, { rows = 3, iw = 0.3, ih = 0.32, y0 = 0.45, gap = 0.62 } = {}) {
  const fz = z + 0.43;
  const n = Math.floor((fw - 0.2) / (iw + 0.06));
  const x0 = x - ((n - 1) * (iw + 0.06)) / 2;
  for (let r = 0; r < rows; r++) {
    deco(ctx, fw - 0.2, 0.03, 0.08, 0xc9ced3, x, y0 - ih / 2 - 0.03 + r * gap, fz);
    for (let i = 0; i < n; i++)
      deco(
        ctx,
        iw,
        ih,
        0.05,
        colors[(i * 3 + r * 5) % colors.length],
        x0 + i * (iw + 0.06),
        y0 + r * gap,
        fz,
      );
  }
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(fw - 0.1, 2.05), ACRYLIC);
  gl.position.set(x, 1.15, z + 0.47);
  ctx.g.add(gl);
}

/** 가게별 체크인 여부 (가게를 다시 지으면 초기화) */
const checkedIn = new Set();

/** 입구 옆 QR 체크인 · 발열 체크 단말 + 상호작용 */
function checkin(ctx, key, side = 1) {
  const { kit } = ctx;
  checkedIn.delete(key);
  const x = side * (kit.w / 2 - 1);
  const z = kit.d / 2 - 1.4;
  const body = kit.box(0.4, 1.25, 0.3, 0xf3f3f1, x, 0.62, z);
  kit.screen(x, 1.5, z + 0.16, 0.42, 0.5, ['QR', '36.5℃'], { bg: '#2f7fd0', fg: '#ffffff', frame: 0xdedede });
  ctx.hotspot({
    id: 'checkin',
    x,
    z: z + 0.8,
    label: 'QR 체크인',
    verb: '찍기',
    mesh: body,
    act: () => {
      if (checkedIn.has(key)) return playerSay('(이미 체크인했어)');
      notice(
        'QR 체크인',
        `${shopName(key)} · 2020년`,
        `<div class="rows">
           <div class="row"><div class="t"><b>전자출입명부</b><span>휴대폰 QR 코드를 단말기에 대세요</span></div><span class="p">삑!</span></div>
           <div class="row"><div class="t"><b>발열 체크</b><span>정상 체온입니다</span></div><span class="p">36.5℃</span></div>
         </div>
         <p class="note">2020년 6월부터 음식점·카페 등에서 QR 출입 명부가 쓰였어요. 수기 명부를 쓰기도 했고요.</p>`,
        '확인하고 들어가기',
        () => {
          checkedIn.add(key);
          toast('체크인 완료 · 36.5℃');
        },
      );
    },
  });
}

/** 체크인 안 하고 주문하면 직원이 한마디 (막지는 않음) */
function remind(key) {
  if (!checkedIn.has(key)) staffSay('입구에서 QR 체크인 먼저 부탁드려요~');
}

/* ---------- 약국 (공적 마스크) ---------- */

const FIVE_DAY = [
  ['월', '1 · 6'],
  ['화', '2 · 7'],
  ['수', '3 · 8'],
  ['목', '4 · 9'],
  ['금', '5 · 0'],
  ['주말', '평일에 못 산 사람'],
];
const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

export const pharmacy = {
  key: 'pharmacy',
  size: { w: 11, d: 8 },
  theme: { floor: ['#f1f6f2', '#e2ece5'], wall: 0xfbfcfb, trim: 0x2f9e5e, bg: 0x1f2a24 },
  chatter: () => [
    '오늘 마스크 들어왔어요?',
    '줄 간격 지켜주세요',
    '신분증 보여주세요',
    '저 끝자리 3이라 수요일이에요',
  ],
  build(ctx) {
    const { kit } = ctx;
    let stock = 38;
    // 동네 약국 그대로: 초록 십자 · 약장 · 드링크 냉장고 · 자동 혈압계 · 테이프로 붙인 A4 안내문
    kit.wallSign(`약  ${shopName('pharmacy')}`, '#1f8a4c', '#ffffff', 0, 3.4, 5, 0.75);
    [-4.6, 4.6].forEach((cx) => {
      deco(ctx, 0.7, 0.22, 0.06, 0x2fd06a, cx, 3.4, kit.backZ + 0.05, { emissive: 0x2fd06a, ei: 0.8 });
      deco(ctx, 0.22, 0.7, 0.06, 0x2fd06a, cx, 3.4, kit.backZ + 0.05, { emissive: 0x2fd06a, ei: 0.8 });
    });
    panel(ctx, ['공적 마스크 1인 2매', '출생연도 끝자리 5부제'], -3.6, 2.4, kit.backZ + 0.03, 2.6, 0.5, 0, {
      glow: false,
    });
    panel(ctx, ['신분증 꼭 지참', '대리구매: 가족관계 확인'], 3.6, 2.4, kit.backZ + 0.03, 2.6, 0.5, 0, {
      glow: false,
    });
    // 약장 (작은 서랍이 빽빽한 조제실 수납장)
    kit.box(2.4, 1.7, 0.5, 0xf2efe6, 0, 0.85, kit.backZ + 0.3);
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 7; c++) {
        const dx = -1.02 + c * 0.34;
        const dy = 0.3 + r * 0.3;
        deco(ctx, 0.3, 0.26, 0.02, 0xe4ded0, dx, dy, kit.backZ + 0.56);
        deco(ctx, 0.08, 0.02, 0.03, 0x9a9384, dx, dy + 0.06, kit.backZ + 0.57);
      }
    // 계산대 위: 공적 마스크 박스 더미 + 카드 단말기
    for (let i = 0; i < 3; i++) {
      deco(ctx, 0.5, 0.2, 0.3, 0xffffff, -1.1, 1.21 + i * 0.2, -1.6);
      deco(ctx, 0.51, 0.05, 0.31, 0x2f7fd0, -1.1, 1.24 + i * 0.2, -1.6);
    }
    deco(ctx, 0.16, 0.08, 0.26, 0x2b2b2b, 0.5, 1.15, -1.45);
    panel(ctx, '공적 마스크 판매처', 0, 0.7, -1.19, 1.6, 0.36, 0, { glow: false });
    // 드링크 냉장고
    kit.fridge(-4.6, -1.4, 1.1, { light: 0xfff4d6 });
    showcase(ctx, -4.6, -1.4, 1.1, [0x7a3b12, 0xf2c230, 0x8a5a2b], { rows: 4, iw: 0.12, ih: 0.3, gap: 0.45 });
    panel(ctx, '피로회복 드링크', -4.6, 2.45, -0.99, 1.1, 0.22, 0, { bg: '#f2c230', fg: '#5a3a00' });
    // 자동 혈압계 자리
    const bp = kit.box(0.7, 0.5, 0.7, 0xdfe6ea, 4.7, 0.25, 0.2);
    deco(ctx, 0.6, 0.7, 0.5, 0xf6f6f4, 4.85, 0.85, 0.2);
    deco(ctx, 0.3, 0.2, 0.05, 0x2b6cb0, 4.6, 1.05, 0.2, { emissive: 0x2b6cb0, ei: 0.4 });
    sidePanel(ctx, -1, ['오늘 공적 마스크', '오후 2시부터 판매'], 2.1, 2.5, 1.3, 0.9, { glow: false });
    const board = kit.screen(
      0,
      2.4,
      kit.backZ + 0.05,
      2.4,
      0.85,
      ['오늘 입고 250매', `남은 수량 ${stock}매`],
      {
        bg: '#103a24',
        fg: '#c7f0db',
      },
    );
    kit.shelf(-3.6, kit.backZ + 0.45, 3, {
      color: 0xffffff,
      goods: [0xffffff, 0x9fd5b5, 0xf2c230, 0x4a90d9],
    });
    kit.shelf(3.6, kit.backZ + 0.45, 3, { color: 0xffffff, goods: [0xe85d4a, 0xffffff, 0x9fd5b5] });
    kit.counter(0, -1.6, 3.4, { color: 0xffffff, top: 0x2f9e5e });
    partition(ctx, 0, 1.45, -1.17, 3.4, 0.7);
    ctx.staff(0, -2.4, { top: 'tee', bottom: 'slacks', head: 'none', face: 'mask', ear: 'none' });
    const sani = kit.box(0.5, 1.1, 0.5, 0xdfeaf2, -4.4, 0.55, 1.6);
    kit.box(0.2, 0.28, 0.2, 0x9fd5b5, -4.4, 1.24, 1.6, { block: false });
    // 대기 줄 스티커 + 줄 서는 손님
    floorDots(ctx, [
      [0, -0.4],
      [0, 0.9],
      [0, 2.2],
      [0, 3.5],
    ]);
    ctx.sitter(0, 0.9, Math.PI);
    ctx.customers(1);
    ctx.sidePosters(1, [-1.4, 1.6]);
    checkin(ctx, 'pharmacy', 1);
    ctx.hotspot({
      id: 'bp',
      x: 3.9,
      z: 0.2,
      label: '자동 혈압계',
      verb: '재기',
      mesh: bp,
      act: () => {
        playerSay('(팔을 넣고… 꾸욱…)');
        later(() => toast('혈압 118 / 76 · 맥박 72 — 정상'), 1800);
      },
    });

    const sell = () => {
      if (stock <= 0) return staffSay('오늘 마스크 다 나갔어요… 내일 오세요');
      stock -= 2;
      board.draw(['오늘 입고 250매', stock > 0 ? `남은 수량 ${stock}매` : '오늘 품절'], '#103a24', '#c7f0db');
      addItem('공적 마스크 2매', shopName('pharmacy'));
      equip({ face: 'mask' });
      staffSay('다음 분~ 간격 지켜주세요');
    };

    ctx.hotspot({
      id: 'mask',
      x: 0.9,
      z: -0.6,
      label: '공적 마스크 구매',
      verb: '구매',
      act: () => {
        remind('pharmacy');
        const today = new Date().getDay();
        menu({
          title: '공적 마스크 5부제',
          sub: `${shopName('pharmacy')} · 오늘은 ${DAY_NAMES[today]}요일`,
          rows: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({
            name: `출생연도 끝자리 ${n}`,
            desc: `${FIVE_DAY[(n + 4) % 5][0]}요일 구매`,
          })),
          btn: '이거예요',
          note: '2020년 3월, 출생연도 끝자리에 따라 요일별로 1인 2매씩 살 수 있었어요. 주말은 평일에 못 산 사람.',
          onPick: (r) => {
            const n = +r.name.slice(-1);
            const weekend = today === 0 || today === 6;
            if (weekend || n % 5 === today % 5) {
              notice(
                '공적 마스크',
                `${shopName('pharmacy')} · 2020년`,
                `<div class="rows">${FIVE_DAY.map(
                  ([d, k]) =>
                    `<div class="row"><div class="t"><b>${esc(d)}${d === '주말' ? '' : '요일'}</b><span>끝자리 ${esc(k)}</span></div></div>`,
                ).join('')}</div><p class="note">신분증 확인 완료. 1인 2매, 한 장에 1,500원이었어요.</p>`,
                '2매 구매하고 바로 쓰기',
                sell,
              );
              return false; // 새 창(notice)을 띄웠으니 menu가 닫지 않게
            } else {
              const day = FIVE_DAY[(n + 4) % 5][0];
              staffSay(`끝자리 ${n}번은 ${day}요일에 오셔야 해요~`);
              playerSay('아… 오늘 내 요일 아니구나');
            }
          },
        });
      },
    });
    ctx.hotspot({
      id: 'sanitizer',
      x: -3.4,
      z: 2.2,
      label: '손소독제',
      verb: '바르기',
      mesh: sani,
      act: () => playerSay('(손 소독 꼼꼼히…)'),
    });
    ctx.hotspot({
      id: 'shelf',
      x: 3.6,
      z: kit.backZ + 1.5,
      label: '진열대',
      verb: '구경',
      act: () =>
        menu({
          title: '약국 진열대',
          rows: [
            { name: '손소독제', price: '3,000원' },
            { name: '비접촉 체온계', desc: '이마에 대면 삑', price: '45,000원' },
            { name: '비타민', desc: '면역력 챙기기', price: '12,000원' },
            { name: '마스크 스트랩', desc: '목걸이처럼 걸기', price: '2,000원' },
          ],
          btn: '사기',
          onPick: (r) => addItem(r.name, shopName('pharmacy')),
        }),
    });
  },
};

/* ---------- 흑당 버블티 ---------- */

/** 달고나 커피 400번 젓기 미니게임 */
function dalgona() {
  let n = 0;
  const GOAL = 400;
  const mix = (t) => {
    const a = [0x5a, 0x33, 0x1a];
    const b = [0xe8, 0xbf, 0x86];
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
  };
  const view = () => {
    const t = Math.min(1, n / GOAL);
    return `<p class="note" style="margin-top:0">인스턴트 커피 + 설탕 + 뜨거운 물, 1:1:1. 크림이 될 때까지 저어요!</p>
      <div style="height:110px;border-radius:14px;background:${mix(t)};display:grid;place-items:center;color:${t > 0.55 ? '#3a2412' : '#fff'};font-size:28px;transition:background .2s">${n} / ${GOAL}</div>
      <div class="rows">${
        n >= GOAL
          ? '<button class="act wide" data-done>우유 위에 올려서 완성!</button>'
          : '<button class="act wide" data-stir>휘휘 젓기 (+25)</button>'
      }</div>`;
  };
  openModal('달고나 커피 만들기', `${shopName('bubbletea')} · 2020년`, view(), {
    kind: 'dalgona',
    onClick: (b) => {
      if (b.dataset.stir != null) n += 25;
      else if (b.dataset.done != null) {
        closeModal();
        addItem('달고나 커피 (400번 저음)', shopName('bubbletea'));
        playerSay('팔 빠지는 줄… 근데 맛있다!');
        return;
      }
      document.getElementById('mBody').innerHTML = view();
    },
  });
}

export const bubbletea = {
  key: 'bubbletea',
  size: { w: 10, d: 8 },
  theme: { floor: ['#cdb497', '#c1a684'], wall: 0xf2ece4, trim: 0x2a1a10, bg: 0x241a12 },
  chatter: () => ['흑당 버블티 줄 실화야?', '타피오카 추가요!', '당도 50%로요', '포장이요, 매장은 못 앉는대'],
  build(ctx) {
    const { kit, d } = ctx;
    // 2020 흑당 전문점: 블랙 벽 + 원목 루버 + 앰버 네온 + 사진 메뉴판 + 끓는 타피오카 냄비
    deco(ctx, 6.4, 4, 0.04, 0x1c1917, 0, 2, kit.backZ + 0.02);
    for (let x = -4.9; x <= -3.3; x += 0.22) deco(ctx, 0.09, 3.7, 0.08, 0xb5875a, x, 1.95, kit.backZ + 0.05);
    for (let x = 3.3; x <= 4.9; x += 0.22) deco(ctx, 0.09, 3.7, 0.08, 0xb5875a, x, 1.95, kit.backZ + 0.05);
    panel(ctx, ['黑糖', shopName('bubbletea')], 0, 3.4, kit.backZ + 0.06, 3.6, 0.95, 0, {
      neon: true,
      fg: '#ffb347',
    });
    const board = kit.screen(
      0,
      2.25,
      kit.backZ + 0.07,
      2.6,
      1.05,
      ['흑당 버블티 4,500', '밀크티 · 타로 · 달고나'],
      { bg: '#2b1c12', fg: '#f3c98b', frame: 0x0f0d0c },
    );
    [
      [-2.25, ['BEST', '흑당 보바 밀크'], '#4a2614'],
      [2.25, ['NEW', '달고나 라떼'], '#a8743f'],
    ].forEach(([x, lines, bg]) =>
      panel(ctx, lines, x, 2.25, kit.backZ + 0.07, 1.3, 1.05, 0, { bg, fg: '#fff4e2' }),
    );
    kit.counter(0, kit.backZ + 1.4, 4, { color: 0x8a5a35, top: 0xf6f1ea });
    partition(ctx, 0, 1.45, kit.backZ + 1.83, 4, 0.7);
    const cz = kit.backZ + 1.4;
    // 흑당 시럽 유리병
    [-1.6, -1.3].forEach((x) => {
      deco(ctx, 0.2, 0.3, 0.2, 0x3a1f0f, x, 1.26, cz);
      ctx.g.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.4, 12), ACRYLIC, x, 1.31, cz, false));
    });
    // 타피오카 끓이는 냄비 (인덕션 위)
    deco(ctx, 0.45, 0.05, 0.45, 0x222222, -0.75, 1.14, cz);
    ctx.g.add(mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.28, 16), mat(0xb9bcc0), -0.75, 1.31, cz, false));
    ctx.g.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 16), mat(0x1b0f08), -0.75, 1.44, cz, false));
    // 실링 기계
    deco(ctx, 0.32, 0.45, 0.35, 0xf3f3f1, 0.7, 1.33, cz);
    kit.glowDot(0.7, 1.45, cz + 0.18, 0xff3b30, 0.03);
    // 픽업대: 흑당이 컵 벽을 타고 흐르는 버블티
    for (let i = 0; i < 3; i++) {
      const x = 1.25 + i * 0.22;
      ctx.g.add(
        mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.12, 10), mat(0x3a1d0e), x, 1.17, cz + 0.15, false),
      );
      ctx.g.add(
        mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.2, 10), mat(0xe6cfa8), x, 1.33, cz + 0.15, false),
      );
      ctx.g.add(
        mesh(
          new THREE.CylinderGeometry(0.008, 0.008, 0.18, 4),
          mat(0x111111),
          x + 0.02,
          1.5,
          cz + 0.15,
          false,
        ),
      );
    }
    // 진동벨
    for (let i = 0; i < 5; i++) deco(ctx, 0.16, 0.03, 0.16, 0x1b1b1b, -1.85, 1.13 + i * 0.035, cz + 0.2);
    kit.glowDot(-1.85, 1.31, cz + 0.2, 0xff3b30, 0.025);
    ctx.staff(-0.8, kit.backZ + 0.7);
    // 테이블: 한 칸씩 띄어 앉기 + 칸막이 + 원목 스툴 + 펜던트 조명
    [-3, 3].forEach((tx) => {
      kit.table(tx, 1.6, 1.2, 0.8, 0x9a6b42);
      partition(ctx, tx, 1.05, 1.6, 0.8, 0.6, Math.PI / 2);
      [-0.85, 0.85].forEach((sx) =>
        ctx.g.add(mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.48, 12), mat(0x5a3a22), tx + sx, 0.24, 1.6)),
      );
      pendant(ctx, tx, 1.6, 3.1, 0xc79a6a);
    });
    panel(ctx, '한 칸 띄어 앉기', -3, 0.55, 2.01, 1.0, 0.2, 0, { bg: '#ffffff', fg: '#2f7fd0', glow: false });
    floorDots(
      ctx,
      [
        [-0.9, kit.backZ + 2.6],
        [-0.9, kit.backZ + 3.8],
      ],
      0x5a3a22,
    );
    sidePanel(ctx, 1, ['주문번호', '087  088  089'], 2.4, 0.7, 1.4, 0.8, { bg: '#111111', fg: '#ffb347' });
    sidePanel(ctx, -1, ['포장 · 배달 환영', '배달앱 주문 가능'], 2.4, 0.7, 1.4, 0.6, {
      bg: '#f6f1ea',
      fg: '#5a3a22',
    });
    ctx.customers(2);
    ctx.sidePosters(-1, [-1.5]);
    ctx.sidePosters(1, [-1.5]);
    checkin(ctx, 'bubbletea', 1);
    ctx.hotspot({
      id: 'order',
      x: 0,
      z: kit.backZ + 2.4,
      label: '주문하기',
      verb: '주문',
      mesh: board.mesh,
      act: () => {
        remind('bubbletea');
        menu({
          title: '메뉴',
          rows: [
            { name: '흑당 버블티', desc: '올해 제일 핫한 메뉴', price: '4,500원' },
            { name: '흑당 밀크티', price: '4,300원' },
            { name: '타로 버블티', price: '4,000원' },
            { name: '달고나 라떼', desc: '집콕 유행 그 맛', price: '4,800원' },
          ],
          btn: '주문',
          onPick: (r) => {
            addItem(`${r.name} (당도 50%)`, shopName('bubbletea'));
            staffSay('진동벨 울리면 와주세요~');
            later(() => toast('지잉- 음료가 나왔어요'), 2500);
          },
        });
      },
    });
    ctx.hotspot({
      id: 'dalgona',
      x: -3,
      z: 2.6,
      label: '달고나 커피 체험',
      verb: '젓기',
      act: dalgona,
    });
    ctx.hotspot({
      id: 'selfie',
      x: 3,
      z: d / 2 - 1.5,
      label: '창가 자리',
      verb: '인증샷',
      act: () => playerSay('(찰칵) 흑당 인증샷 완료 #흑당버블티'),
    });
  },
};

/* ---------- 마라탕 (재료 담기) ---------- */

const INGREDIENTS = [
  '청경채',
  '분모자',
  '푸주',
  '건두부',
  '팽이버섯',
  '비엔나소시지',
  '중국당면',
  '어묵',
  '목이버섯',
  '옥수수면',
];
function malaBuilder() {
  const picked = new Set(['청경채']);
  let level = 1;
  let gguo = false;
  const total = () => picked.size * 1500 + 3000 + (gguo ? 9000 : 0);
  const view = () =>
    `<p class="note" style="margin-top:0">재료를 담고 맵기를 골라주세요</p>
     <div class="tabs">${INGREDIENTS.map((n) => `<button data-ing="${esc(n)}" aria-pressed="${picked.has(n)}">${esc(n)}</button>`).join('')}</div>
     <p class="note">맵기</p><div class="tabs">${['순한맛', '1단계', '2단계', '3단계'].map((t, l) => `<button data-lv="${l}" aria-pressed="${l === level}">${t}</button>`).join('')}</div>
     <p class="note">사이드</p><div class="tabs"><button data-gguo aria-pressed="${gguo}">꿔바로우 +9,000</button></div>
     <div class="rows"><button class="act wide" data-done>${picked.size}가지 담고 계산하기 · ${total().toLocaleString()}원</button></div>`;
  const onClick = (b) => {
    if (b.dataset.ing) {
      const n = b.dataset.ing;
      picked.has(n) ? picked.delete(n) : picked.add(n);
    } else if (b.dataset.lv) level = +b.dataset.lv;
    else if (b.dataset.gguo != null) gguo = !gguo;
    else if (b.dataset.done != null) {
      if (!picked.size) return toast('재료를 하나 이상 담아주세요');
      closeModal();
      addItem(`마라탕 (${picked.size}가지 · ${level}단계)`, shopName('malatang'));
      if (gguo) addItem('꿔바로우', shopName('malatang'));
      playerSay(level >= 3 ? '헉… 입에서 불 나…' : level === 0 ? '순한맛도 얼얼해~' : '얼얼하다~');
      return;
    }
    document.getElementById('mBody').innerHTML = view();
  };
  openModal('재료 담기', `${shopName('malatang')} · 2020년`, view(), { kind: 'mala', onClick });
}

export const malatang = {
  key: 'malatang',
  size: { w: 11, d: 8 },
  theme: { floor: ['#efe4dc', '#e2d2c6'], wall: 0xfaf1e8, trim: 0x8e0f17, bg: 0x2a1512 },
  chatter: () => ['분모자 꼭 넣어', '몇 단계 먹어?', '꿔바로우도 시킬까', '칸막이 있으니까 마스크 잠깐 내려'],
  build(ctx) {
    const { kit } = ctx;
    // 2020 마라탕 프랜차이즈: 붉은 벽 · 금색 한자 간판 · 등롱 · 셀프바 · 소스바 · 무게 계산
    deco(ctx, kit.w, 1.1, 0.03, 0x8e0f17, 0, 0.55, kit.backZ + 0.02);
    deco(ctx, 5.2, 1.05, 0.05, 0xb3121c, 0, 3.4, kit.backZ + 0.03);
    panel(ctx, `麻辣烫  ${shopName('malatang')}`, 0, 3.4, kit.backZ + 0.07, 5, 0.9, 0, {
      neon: true,
      fg: '#ffd23f',
    });
    const fr = kit.fridge(-2.6, kit.backZ + 0.5, 4.4, { light: 0xffe3d6 });
    // 청경채 · 분모자 · 푸주 · 건두부 · 버섯 · 소시지 · 당면 · 어묵 바구니
    showcase(
      ctx,
      -2.6,
      kit.backZ + 0.5,
      4.4,
      [0x5fae4a, 0xf3efe2, 0xe8c98a, 0xd9b36a, 0xf6f1d8, 0xd9653b, 0xe9e4d4, 0xe3a36b],
      {
        iw: 0.42,
        ih: 0.16,
        y0: 0.6,
        gap: 0.55,
      },
    );
    panel(ctx, '셀프바 · 원하는 재료를 담으세요', -2.6, 2.65, kit.backZ + 0.05, 4.2, 0.4, 0, {
      bg: '#8e0f17',
      fg: '#ffffff',
    });
    // 볼 · 집게 스테이션
    kit.box(0.8, 0.9, 0.6, 0xc9ccce, 0.4, 0.45, kit.backZ + 0.5);
    for (let i = 0; i < 6; i++)
      ctx.g.add(
        mesh(
          new THREE.CylinderGeometry(0.2, 0.13, 0.08, 14),
          mat(0xdfe2e4),
          0.25,
          0.95 + i * 0.05,
          kit.backZ + 0.5,
          false,
        ),
      );
    [0.62, 0.7].forEach((x) => deco(ctx, 0.03, 0.02, 0.35, 0x8a8d90, x, 0.92, kit.backZ + 0.5));
    // 계산대 + 저울 + 메뉴판
    kit.counter(3.2, kit.backZ + 1.2, 2.4, { color: 0x8e0f17, top: 0xffffff });
    partition(ctx, 3.2, 1.45, kit.backZ + 1.63, 2.4, 0.7);
    deco(ctx, 0.5, 0.1, 0.4, 0xd7d7d7, 2.6, 1.16, kit.backZ + 1.2);
    deco(ctx, 0.25, 0.12, 0.02, 0x0b3d1a, 2.6, 1.17, kit.backZ + 1.41, { emissive: 0x3dff7a, ei: 0.6 });
    panel(
      ctx,
      ['마라탕 100g 1,500', '마라샹궈 100g 3,000', '꿔바로우 9,000'],
      3.2,
      2.35,
      kit.backZ + 0.05,
      2.4,
      1.2,
      0,
      {
        bg: '#2a0d0d',
        fg: '#ffd23f',
      },
    );
    ctx.staff(3.2, kit.backZ + 0.5);
    // 소스바 (왼쪽 벽)
    const sauce = kit.box(0.6, 0.95, 1.6, 0xc9ccce, -5.15, 0.47, 0.5);
    [0, 0.35, 0.7, 1.05].forEach((dz, i) => {
      ctx.g.add(
        mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.1, 12), mat(0xffffff), -5.15, 1.0, -0.05 + dz, false),
      );
      ctx.g.add(
        mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.02, 12),
          mat([0xc9a46a, 0x7a3b12, 0x2f6b2a, 0xd4141c][i]),
          -5.15,
          1.05,
          -0.05 + dz,
          false,
        ),
      );
    });
    sidePanel(ctx, -1, '소스바', 1.6, 0.5, 1.2, 0.35, { bg: '#8e0f17', fg: '#ffd23f' });
    // 테이블: 칸막이 + 붉은 스툴 + 수저통 + 등롱
    // 입구(앞 가운데, z≈2.2)를 막지 않게 테이블은 양옆으로
    [-3.2, 2.6].forEach((tx) => {
      kit.table(tx, 1.6, 1.2, 0.8, 0x3a2a22);
      partition(ctx, tx, 1.05, 1.6, 1.2, 0.6);
      [-0.35, 0.35].forEach((sx) =>
        [1.0, 2.2].forEach((sz) =>
          ctx.g.add(mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.45, 12), mat(0xc8102e), tx + sx, 0.22, sz)),
        ),
      );
      deco(ctx, 0.12, 0.2, 0.12, 0x8a8d90, tx + 0.45, 0.85, 1.6);
      deco(ctx, 0.22, 0.1, 0.14, 0xffffff, tx - 0.45, 0.8, 1.6);
      lantern(ctx, tx, 1.6, 3.4);
    });
    // 거꾸로 붙인 福 (복이 들어온다는 뜻)
    const fu = panel(ctx, '福', 5.47, 2.4, -1.3, 0.75, 0.75, -Math.PI / 2, { bg: '#d4141c', fg: '#ffd23f' });
    fu.rotation.z = Math.PI + Math.PI / 4;
    ctx.sitter(-3.2, 2.3, Math.PI);
    ctx.customers(1);
    ctx.sidePosters(-1, [-1.6]);
    ctx.sidePosters(1, [0.6]);
    ctx.hotspot({
      id: 'sauce',
      x: -4.3,
      z: 0.5,
      label: '소스바',
      verb: '소스 만들기',
      mesh: sauce,
      act: () =>
        menu({
          title: '소스바',
          sub: `${shopName('malatang')} · 2020년`,
          rows: [
            { name: '마장 소스', desc: '고소한 참깨 소스' },
            { name: '땅콩 소스 + 다진 마늘', desc: '제일 인기 조합' },
            { name: '고수 듬뿍', desc: '호불호 끝판왕' },
            { name: '설탕 한 스푼', desc: '꿔바로우 찍어 먹기' },
          ],
          btn: '담기',
          onPick: (r) => playerSay(`(${r.name} 완성!)`),
        }),
    });
    checkin(ctx, 'malatang', 1);
    ctx.hotspot({
      id: 'pick',
      x: -2.6,
      z: kit.backZ + 1.6,
      label: '재료 냉장고',
      verb: '담기',
      mesh: fr,
      act: () => {
        remind('malatang');
        malaBuilder();
      },
    });
    ctx.hotspot({
      id: 'counter',
      x: 3.2,
      z: kit.backZ + 2.3,
      label: '계산대',
      verb: '말 걸기',
      act: () => staffSay('무게 재서 계산해 드릴게요~'),
    });
  },
};

/* ---------- 무인 밀키트 ---------- */

export const mealkit = {
  key: 'mealkit',
  size: { w: 10, d: 8 },
  theme: { floor: ['#f0f2f3', '#e3e7ea'], wall: 0xf8f9fa, trim: 0xff8a5b, bg: 0x1e2226 },
  chatter: () => [
    '오늘 저녁은 밀키트다',
    '여기 무인이라 편해',
    '부대찌개 남았나?',
    '재난지원금 카드도 되나?',
  ],
  build(ctx) {
    const { kit } = ctx;
    // 2020 무인 밀키트 매장: 유리문 냉동·냉장고 벽 · 가운데 진열 매대 · 키오스크 · CCTV 모니터 · 장바구니
    deco(ctx, 6, 0.95, 0.04, 0xff8a5b, 0, 3.4, kit.backZ + 0.02);
    panel(ctx, [shopName('mealkit'), '24시 무인 매장'], 0, 3.4, kit.backZ + 0.05, 5.6, 0.85, 0, {
      bg: '#ff8a5b',
      fg: '#ffffff',
    });
    const fr = kit.fridge(-1.5, kit.backZ + 0.5, 5);
    kit.fridge(3.4, kit.backZ + 0.5, 2.2, { light: 0xfff1d6 });
    const kits = [0xff8a5b, 0xffffff, 0xc8102e, 0xf2c230, 0x2f6b2a, 0xe9e4d4];
    showcase(ctx, -1.5, kit.backZ + 0.5, 5, kits, { iw: 0.38, ih: 0.26 });
    showcase(ctx, 3.4, kit.backZ + 0.5, 2.2, [0xfbe3ec, 0xffffff, 0x7a3b12, 0xf6d36b], {
      iw: 0.22,
      ih: 0.24,
    });
    // 유리문 프레임
    for (const x of [-4, -2.75, -1.5, -0.25, 1, 2.3, 3.4, 4.5])
      deco(ctx, 0.05, 2.1, 0.03, 0x8a9096, x, 1.15, kit.backZ + 0.99);
    [
      [-2.75, '찌개 · 전골'],
      [-0.25, '파스타 · 홈파티'],
      [3.4, '반찬 · 디저트'],
    ].forEach(([x, t]) =>
      panel(ctx, t, x, 2.55, kit.backZ + 0.99, 2, 0.32, 0, { bg: '#2b2f33', fg: '#ffffff' }),
    );
    // 가운데 진열 매대 (상온 소스 · 라면사리)
    kit.shelf(-1, 0.4, 2.4, { color: 0xf1f1ef, goods: [0xff8a5b, 0xf2c230, 0xffffff, 0xc8102e], h: 1.25 });
    panel(ctx, '사리 · 소스 · 즉석밥', -1, 1.45, 0.71, 1.6, 0.22, 0, { bg: '#ff8a5b', fg: '#ffffff' });
    // CCTV 돔 카메라 + 벽 모니터
    kit.glowDot(4.2, 3.85, kit.backZ + 0.3, 0x2b2b2b, 0.18);
    kit.glowDot(4.2, 3.78, kit.backZ + 0.42, 0xff3b30, 0.04);
    sidePanel(ctx, 1, ['● REC  CCTV 녹화 중', 'CAM1 · CAM2 · CAM3 · CAM4'], 2.8, -1.1, 1.5, 0.85, {
      bg: '#15181b',
      fg: '#7fdc7f',
    });
    const kiosk = kit.kiosk(3.6, 1);
    panel(ctx, '셀프 계산', 3.6, 1.95, 1.26, 0.7, 0.2, 0, { bg: '#2b2f33', fg: '#ffffff' });
    // 장바구니 더미 + 비닐봉투
    kit.box(0.55, 0.12, 0.4, 0xd4141c, 4.4, 0.06, 2.8);
    for (let i = 1; i < 5; i++) deco(ctx, 0.55, 0.12, 0.4, 0xd4141c, 4.4, 0.06 + i * 0.13, 2.8);
    deco(ctx, 0.3, 0.5, 0.15, 0xf6f6f4, 4.85, 1.2, 1.9);
    sidePanel(
      ctx,
      -1,
      ['무인 매장 이용 안내', '카드 · 간편결제만 가능', '봉투는 키오스크에서 구매', '문의: 벽면 연락처'],
      2.2,
      0.3,
      1.7,
      1.3,
      {
        bg: '#ffffff',
        fg: '#2b2f33',
        glow: false,
      },
    );
    ctx.customers(1);
    ctx.sidePosters(-1, [-2.2]);
    checkin(ctx, 'mealkit', -1);

    const pay = (item) =>
      menu({
        title: '셀프 결제',
        sub: `${shopName('mealkit')} · ${item.name}`,
        rows: [
          { name: '신용카드', desc: '카드 꽂고 기다리기' },
          { name: '긴급재난지원금 카드', desc: '2020년 5월부터 동네 가게에서 사용' },
          { name: '지역화폐', desc: '앱으로 QR 결제' },
        ],
        btn: '결제',
        onPick: (r) => {
          addItem(item.name, shopName('mealkit'));
          toast(`${r.name}(으)로 결제 완료 · 영수증은 문자로`);
        },
      });

    ctx.hotspot({
      id: 'kits',
      x: -1.5,
      z: kit.backZ + 1.6,
      label: '밀키트 냉장고',
      verb: '고르기',
      mesh: fr,
      act: () =>
        menu({
          title: '밀키트',
          rows: [
            { name: '부대찌개 밀키트', desc: '2인분', price: '12,900원' },
            { name: '밀푀유나베 밀키트', desc: '집들이 필수', price: '15,900원' },
            { name: '감바스 밀키트', desc: '홈파티 인기', price: '11,900원' },
            { name: '스테이크 밀키트', desc: '홈캉스 특별식', price: '19,900원' },
          ],
          btn: '담기',
          onPick: (r) => {
            pay(r);
            return false; // 결제 창으로 이어지니 닫지 않음
          },
        }),
    });
    ctx.hotspot({
      id: 'kiosk',
      x: 2.6,
      z: 1.8,
      label: '키오스크',
      verb: '보기',
      mesh: kiosk,
      act: () => playerSay('바코드 찍고… 카드 꽂고… 끝! 사람 안 만나서 편하다'),
    });
  },
};
