import { S } from '../core/state.js';
import { shopName, wallColors } from '../core/shop.js';
import { rnd } from '../core/utils.js';
import { npcs, nearestNPC, say } from '../actors/actors.js';
import { menu, notice, addItem, equip, playerSay, later } from '../ui/menus.js';
import { toast } from '../ui/hud.js';
import { openWardrobe } from '../ui/wardrobe.js';
import { openInventory } from '../ui/inventory.js';
import { esc } from '../core/utils.js';

/*
 * 모든 연도에 있는 가게 4곳 + 학교.
 * 가게 하나 = { key, size:{w,d}, theme, camera?, chatter?(Y), build(ctx) }
 * ctx 사용법은 docs/INTERIORS.md 참고. 연도별 내용(상품, 칠판 등)은 src/years/<연도>/data.js 에서 읽음.
 */

const staffSay = (text) => {
  const s = npcs.find((n) => n.staff);
  if (s) say(s, text, false, 3000, '직원');
};

/** 상품 목록 → 사면 가방에, equip이 있으면 바로 착용 */
function buy(shopKey, title, rows) {
  menu({
    title,
    sub: `${shopName(shopKey)} · ${S.year}년`,
    rows,
    btn: '사기',
    onPick: (r) => {
      addItem(r.name, shopName(shopKey));
      if (r.equip) {
        equip(r.equip);
        toast(`${r.name}을(를) 바로 착용했어요`);
      }
      later(() => staffSay('감사합니다~'), 300);
    },
  });
}

/* ---------- 편의점 ---------- */
export const conv = {
  key: 'conv',
  size: { w: 12, d: 9 },
  theme: { floor: ['#eef1f2', '#dde3e6'], wall: 0xf6f7f7, trim: 0x2f9e5e, bg: 0x23272a },
  chatter: () => ['1+1 뭐 있지?', '삼각김밥 데워 주세요', '봉투 필요하세요?'],
  build(ctx) {
    const { kit, Y, d } = ctx;
    kit.wallSign(shopName('conv'), ...wallColors('conv', '#2f9e5e', '#ffffff'), 2.8, 3.4, 4, 0.7);
    const fr = kit.fridge(-3, kit.backZ + 0.5, 4.6);
    const sh = kit.shelf(-1.6, -0.5, 3.2);
    kit.shelf(2.2, -0.5, 2.6, { goods: [0xff8a5b, 0xffd23f, 0x7ac7e3] });
    kit.counter(3.6, 2, 2.6);
    ctx.staff(3.6, 1.25);
    ctx.customers(2);
    ctx.wallPosters(2, 1.5, 4.8, 2.1);
    ctx.sidePosters(1, [-1.5, 1]);
    ctx.hotspot({
      id: 'drinks',
      x: -3,
      z: kit.backZ + 1.6,
      label: '냉장고 · 음료',
      verb: '고르기',
      mesh: fr,
      act: () => buy('conv', '음료 냉장고', Y.conv.drinks),
    });
    ctx.hotspot({
      id: 'snacks',
      x: -1.6,
      z: 0.6,
      label: '진열대 · 간식',
      verb: '고르기',
      mesh: sh,
      act: () => buy('conv', '간식 진열대', Y.conv.snacks),
    });
    ctx.hotspot({
      id: 'counter',
      x: 3.6,
      z: d / 2 - 1.3,
      label: '계산대',
      verb: '말 걸기',
      act: () => staffSay(rnd(['어서 오세요~', '포인트 적립하세요?', '봉투 필요하세요?'])),
    });
  },
};

/* ---------- 옷가게 ---------- */
export const cloth = {
  key: 'cloth',
  size: { w: 13, d: 9 },
  theme: { floor: ['#e9dfd2', '#ddd0bf'], wall: 0xf3ede4, trim: 0x9a7b5a, bg: 0x2a2420 },
  chatter: () => ['이거 요즘 제일 잘 나가요', '입어보셔도 돼요~', '사이즈 있어요?'],
  build(ctx) {
    const { kit, Y } = ctx;
    kit.wallSign(shopName('cloth'), ...wallColors('cloth', '#2b2b2b', '#f3ede4'), 0, 3.4, 4, 0.7);
    // 그 해 유행 마네킹 3개
    Y.npcLooks.slice(0, 3).forEach((lk, i) => ctx.mannequin(lk, -2 + i * 2, kit.backZ + 1));
    kit.rack(-4.6, -0.6, 2.4, [0x1f2022, 0xc9b38f, 0x8aa3b8, 0x7a2430]);
    kit.rack(-4.6, 1.6, 2.4, [0x3b4f7a, 0x2b2b2b, 0x6d8db5, 0x55585e]);
    const hatTable = kit.table(1.8, 0.8, 1.6, 0.9, 0xd8cbb8);
    kit.box(0.4, 0.2, 0.4, 0xc23b3b, 1.4, 0.85, 0.8, { block: false });
    kit.box(0.4, 0.2, 0.4, 0x4a4a52, 2.1, 0.85, 0.8, { block: false });
    const mirror = kit.mirror(5.4, -1.5, { side: 1 });
    kit.counter(4.6, 2.6, 2);
    ctx.staff(4.6, 1.9);
    ctx.customers(1);
    ctx.wallPosters(2, -5.2, 4.8, 2.8);
    ctx.sidePosters(-1, [-2.6]);
    ctx.hotspot({
      id: 'tops',
      x: -2.6,
      z: -0.6,
      label: '상의 행거',
      verb: '입어보기',
      act: () => openWardrobe('top'),
    });
    ctx.hotspot({
      id: 'bottoms',
      x: -2.6,
      z: 1.6,
      label: '하의 행거',
      verb: '입어보기',
      act: () => openWardrobe('bottom'),
    });
    ctx.hotspot({
      id: 'acc',
      x: 1.8,
      z: 1.8,
      label: '모자 · 소품',
      verb: '입어보기',
      mesh: hatTable,
      act: () => openWardrobe('head'),
    });
    ctx.hotspot({
      id: 'mirror',
      x: 4.4,
      z: -1.5,
      label: '거울',
      verb: '내 모습 보기',
      act: () => openInventory(),
    });
  },
};

/* ---------- 노래방 ---------- */
export const karaoke = {
  key: 'karaoke',
  size: { w: 10, d: 8 },
  theme: { floor: ['#2b2140', '#231a36'], wall: 0x3a2a5a, trim: 0xff5fa2, bg: 0x120d1c },
  camera: { phi: 0.95 },
  chatter: () => ['다음 곡 예약했어?', '탬버린 줘봐', '점수 잘 나오면 서비스 시간 준대'],
  build(ctx) {
    const { kit, Y, w } = ctx;
    const tv = kit.screen(0, 2.2, kit.backZ + 0.05, 4.2, 2.3, [shopName('karaoke'), '곡을 골라주세요'], {
      bg: '#1a1033',
      fg: '#ffe066',
    });
    kit.sofa(-w / 2 + 0.6, 0, 4, 0x7a3b5a, { rotY: Math.PI / 2 });
    kit.sofa(w / 2 - 0.6, 0, 4, 0x7a3b5a, { rotY: -Math.PI / 2 });
    const table = kit.table(0, 0.4, 2.2, 1, 0x3a3a46);
    kit.box(0.5, 0.06, 0.12, 0xffd23f, 0.6, 0.79, 0.3, { block: false }); // 탬버린
    [0xff5fa2, 0x62e3ff, 0xffe066, 0x9b7bff].forEach((c, i) =>
      kit.glowDot(-3 + i * 2, 3.7, -1 + (i % 2), c, 0.18),
    );
    ctx.sitter(-w / 2 + 1.3, 1, -Math.PI / 2 + 0.2);
    ctx.wallPosters(2, -4, 4, 2.6);
    ctx.sidePosters(-1, [-2.5]);
    ctx.sidePosters(1, [-2.5]);
    ctx.hotspot({
      id: 'mic',
      x: 0,
      z: -1.4,
      label: '마이크 · 노래 부르기',
      verb: '곡 고르기',
      act: () =>
        menu({
          title: '노래 고르기',
          sub: `${Y.year}년 인기곡`,
          rows: Y.chart.map(([t, a]) => ({ name: t, desc: a })),
          btn: '예약',
          note: '가사는 저작권 때문에 나오지 않아요. 분위기만 즐겨주세요!',
          onPick: (r) => {
            tv.draw([`♪ ${r.name}`, r.desc], '#1a1033', '#ffe066');
            playerSay(`♪ ${r.name} ~`);
            later(() => {
              const score = 70 + Math.floor(Math.random() * 31);
              tv.draw(
                [
                  `${score}점`,
                  score >= 95 ? '노래 신 등장!' : score >= 85 ? '훌륭해요!' : '다음엔 더 잘할 수 있어요',
                ],
                '#1a1033',
                '#ff5fa2',
              );
              toast(`노래방 점수 ${score}점!`);
              const n = npcs[0];
              if (n) say(n, score >= 90 ? '와 앵콜!!' : '박수~ 짝짝', false, 2500, n.name);
            }, 4500);
          },
        }),
    });
    ctx.hotspot({
      id: 'tambourine',
      x: 1.6,
      z: 1.4,
      label: '탬버린',
      verb: '흔들기',
      mesh: table,
      act: () => playerSay('짝짝짝! ♪'),
    });
  },
};

/* ---------- 화장품 가게 ---------- */
export const cos = {
  key: 'cos',
  size: { w: 12, d: 9 },
  theme: { floor: ['#f7eef0', '#efe0e4'], wall: 0xfbf4f5, trim: 0xe58aa4, bg: 0x2a2226 },
  chatter: () => ['이거 테스터 써보세요~', '신상 들어왔어요', '1+1 행사 중이에요'],
  build(ctx) {
    const { kit, Y, d } = ctx;
    kit.wallSign(shopName('cos'), ...wallColors('cos', '#e58aa4', '#ffffff'), 0, 3.4, 4, 0.7);
    kit.shelf(-3.6, kit.backZ + 0.45, 3.2, {
      color: 0xffffff,
      goods: [0xffc8dd, 0xffe3a3, 0xc8e7ff, 0xf7a1b5, 0xe8e0ff],
    });
    kit.shelf(3.6, kit.backZ + 0.45, 3.2, {
      color: 0xffffff,
      goods: [0xf7a1b5, 0xffffff, 0xffc8dd, 0xb57edc],
    });
    const tester = kit.table(0, -0.4, 2.4, 1, 0xffffff);
    [0xf7a1b5, 0xffc8dd, 0xe85d4a, 0xffe3a3].forEach((c, i) =>
      kit.box(0.14, 0.25, 0.14, c, -0.8 + i * 0.5, 0.88, -0.4, { block: false }),
    );
    kit.counter(3.8, 2.2, 2.2, { color: 0xffffff, top: 0xf7a1b5 });
    ctx.staff(3.8, 1.5);
    ctx.customers(2);
    ctx.wallPosters(1, 0, 0, 2.05);
    ctx.sidePosters(-1, [-1, 1.5]);
    ctx.hotspot({
      id: 'tester',
      x: 0,
      z: 0.7,
      label: '테스터 진열대',
      verb: '써보기',
      mesh: tester,
      act: () =>
        menu({
          title: '테스터',
          rows: Y.cosmetics.map((c) => ({ name: c.name, desc: c.desc })),
          btn: '써보기',
          onPick: (r) => {
            toast(`${r.name}을(를) 발라봤어요`);
            const n = nearestNPC(8);
            if (n) later(() => say(n, '오 잘 어울린다~', false, 2800, n.name), 600);
          },
        }),
    });
    ctx.hotspot({
      id: 'buy',
      x: 3.8,
      z: d / 2 - 1.4,
      label: '계산대',
      verb: '사기',
      act: () => buy('cos', '화장품 계산대', Y.cosmetics),
    });
  },
};

/* ---------- 학교 ---------- */
export const school = {
  key: 'school',
  size: { w: 14, d: 10 },
  theme: { floor: ['#c9a77c', '#bf9c70'], wall: 0xeee6d6, trim: 0x6b5440, bg: 0x2a2620 },
  chatter: (Y) => ['조용히 해, 선생님 오셔', '숙제 했어?', Y.school.attend.split('(')[0]],
  build(ctx) {
    const { kit, Y, w } = ctx;
    const board = kit.screen(
      0,
      2.2,
      kit.backZ + 0.05,
      6,
      2,
      [Y.school.title, ...Y.school.lines.slice(0, 2)],
      {
        bg: '#2f4a3c',
        fg: '#eef3e9',
        frame: 0x8a6b47,
        glow: false,
      },
    );
    kit.box(2, 0.9, 0.8, 0x8a6b47, 0, 0.45, kit.backZ + 1.6); // 교탁
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) kit.desk(-4.2 + c * 2.8, -0.6 + r * 1.9);
    // 창문 (왼쪽 벽)
    [-2.5, 0.5, 3].forEach((z) =>
      kit.box(0.05, 1.4, 1.8, 0xbfe3f5, -w / 2 + 0.05, 2.2, z, { block: false, emissive: 0xbfe3f5, ei: 0.5 }),
    );
    ctx.staff(-1.5, kit.backZ + 1.6, {
      top: 'cardi',
      bottom: 'slacks',
      head: 'none',
      face: Y.year === 2020 ? 'mask' : 'none',
      ear: 'none',
    }).name = '선생님';
    ctx.sitter(-4.2, 0.0, Math.PI);
    ctx.sitter(1.4, 1.9, Math.PI);
    ctx.sidePosters(1, [-2, 1]);
    ctx.hotspot({
      id: 'board',
      x: 2.2,
      z: kit.backZ + 1.7,
      label: '칠판',
      verb: '읽기',
      mesh: board.mesh,
      act: () =>
        notice(
          '칠판',
          `${Y.year}년 ${shopName('school')}`,
          `<div class="board"><b>${esc(Y.school.title)}</b>${Y.school.lines.map(esc).join('<br>')}</div>`,
        ),
    });
    ctx.hotspot({
      id: 'seat',
      x: 4.2,
      z: 2.6,
      label: '내 자리',
      verb: '앉기',
      act: () => playerSay(Y.school.attend),
    });
  },
};
