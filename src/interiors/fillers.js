import { THREE, mesh, mat } from '../core/engine.js';
import { menu, addItem, playerSay } from '../ui/menus.js';
import { toast } from '../ui/hud.js';

/*
 * 모퉁이 가게(fillers) 실내 — 연도 데이터 fillers[i] 의 kind 에 따라 배치가 달라진다.
 *   tteok 분식 · cafe 카페 · tea 버블티 · bakery 빵집 · beauty 화장품 로드숍 · daiso 생활용품
 * 거리에서 params = { i } 로 들어옴. 메뉴·가격은 fillers[i].menu (분위기 예시)
 */
const LABEL = {
  tteok: ['주문하기', '떡볶이 시키기'],
  cafe: ['카운터', '음료 주문'],
  tea: ['카운터', '음료 주문'],
  bakery: ['빵 진열대', '빵 고르기'],
  beauty: ['진열대', '구경하기'],
  daiso: ['계산대', '물건 사기'],
};
const CHATTER = {
  tteok: ['맵기 몇 단계로 할까?', '쿨피스 필수', '포장해 갈까?'],
  cafe: ['아아 한 잔이요', '여기 와이파이 비번 뭐야?', '자리 있어?'],
  tea: ['당도 50%로요', '펄 추가!', '얼음 적게 주세요'],
  bakery: ['갓 나온 빵이다', '쟁반이랑 집게 챙겨', '케이크도 볼까?'],
  beauty: ['테스터 써봐도 돼요?', '이거 1+1이래', '샘플 주세요'],
  daiso: ['이게 천 원이라고?', '수납함 사야지', '결국 다 샀다'],
};

const filler = (ctx) => ctx.Y.fillers[ctx.params.i ?? 0];

export const fillerShop = {
  key: 'filler',
  size: { w: 10, d: 8 },
  theme: () => ({ floor: ['#ece6dc', '#e2dbcf'], wall: 0xf6f1e8, trim: 0x8d8579, bg: 0x241f1b }),
  loading: (Y, p) => `${Y.fillers[p.i ?? 0].name} 들어가는 중`,
  build(ctx) {
    const { kit, g } = ctx;
    const F = filler(ctx);
    const kind = F.kind || 'cafe';
    const brand = parseInt(F.bg.slice(1), 16);
    const add = (o) => (g.add(o), o);
    const B = kit.backZ;
    const channel = F.style === 'channel';
    kit.wallSign(F.name, channel ? '#1b1c1e' : F.bg, channel ? F.bg : F.fg, 0, 3.4, 4.2, 0.72);
    // 브랜드 색 걸레받이 띠
    add(mesh(new THREE.BoxGeometry(10, 0.25, 0.04), mat(brand), 0, 0.9, B + 0.03, false));

    let hsAt = { x: 2.6, z: -0.9 };
    if (kind === 'cafe' || kind === 'tea') {
      kit.counter(2.6, B + 1.3, 3.6, { color: brand, top: 0xf2ede4 });
      kit.box(0.6, 0.5, 0.5, 0x2b2b2b, 1.6, 1.35, B + 1.3, { block: false }); // 커피 머신
      kit.box(0.35, 0.7, 0.35, 0xdedede, 3.5, 1.45, B + 1.3, { block: false });
      ctx.staff(2.6, B + 0.6);
      [
        [-3.2, 0.2],
        [-3.2, 2.2],
        [-1.2, -0.3],
      ].forEach(([x, z]) => {
        kit.table(x, z, 0.9, 0.7, 0xb08a64);
        [-1, 1].forEach((s) => kit.box(0.4, 0.45, 0.4, 0x6b5a48, x + s * 0.75, 0.23, z, { block: false }));
      });
      ctx.sitter(-3.95, 0.2, Math.PI / 2);
      if (kind === 'tea') kit.box(1.2, 0.5, 0.4, 0xe8c28a, 3.6, 1.35, B + 1.3, { block: false }); // 펄 통
    } else if (kind === 'tteok') {
      kit.counter(2.4, B + 1.3, 4, { color: brand, top: 0xbfbfbf, register: false });
      add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 24), mat(0xc8102e), 1.6, 1.16, B + 1.3, false)); // 떡볶이 판
      add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 20), mat(0xe2b04a), 3.4, 1.15, B + 1.3, false)); // 튀김
      ctx.staff(2.4, B + 0.6);
      [
        [-3, 0.4],
        [-3, 2.3],
      ].forEach(([x, z]) => {
        kit.table(x, z, 1.2, 0.8, 0x9a9a9a);
        [-1, 1].forEach((s) => kit.box(0.35, 0.45, 0.35, 0xd7262b, x + s * 0.9, 0.23, z, { block: false }));
      });
      ctx.sitter(-3.9, 0.4, Math.PI / 2);
    } else if (kind === 'bakery') {
      [-2.8, 0].forEach((x) =>
        kit.shelf(x, B + 0.4, 2.4, { color: 0xe8dcc8, goods: [0xc98a4b, 0xe0a85c, 0x8a5a2b, 0xf3d6a0] }),
      );
      const table = kit.table(-1.4, 1.2, 2.4, 0.9, 0xd9c7a8); // 빵 진열 테이블
      for (let i = 0; i < 6; i++)
        add(mesh(new THREE.SphereGeometry(0.14, 10, 8), mat(0xc98a4b), -2.3 + i * 0.36, 0.84, 1.2, false));
      kit.counter(3.4, 0.4, 2.2, { color: brand, top: 0xffffff });
      ctx.staff(3.4, -0.3);
      hsAt = { x: -1.4, z: 2.2, mesh: table };
    } else if (kind === 'beauty') {
      [-3.2, 0, 3.2].forEach((x) =>
        kit.shelf(x, B + 0.4, 2.6, { color: 0xffffff, goods: [0xb8dcb0, 0xf3f3f3, 0x6fa36a, 0xe8f2e0] }),
      );
      const tester = kit.table(-0.8, 1.0, 2.2, 0.9, 0xf3f3f3);
      kit.counter(3.4, 1.2, 2, { color: brand, top: 0xffffff });
      ctx.staff(3.4, 0.5);
      hsAt = { x: -0.8, z: 2.0, mesh: tester };
    } else if (kind === 'daiso') {
      [-3.4, -1.1, 1.2].forEach((x) =>
        [B + 0.4, -0.6].forEach((z) =>
          kit.shelf(x, z, 2, { color: 0xeeeeee, goods: [0xe60012, 0x4a90d9, 0xf2c230, 0x6cbf6a, 0xffffff] }),
        ),
      );
      kit.counter(3.6, 1.4, 1.8, { color: brand, top: 0xffffff });
      ctx.staff(3.6, 0.7);
      hsAt = { x: 3.6, z: 2.3 };
    }
    ctx.customers(1);

    const [label, verb] = LABEL[kind] || LABEL.cafe;
    ctx.hotspot({
      id: 'order',
      ...hsAt,
      label: `${F.name} · ${label}`,
      verb,
      act: () =>
        menu({
          title: F.name,
          sub: `${ctx.Y.year}년`,
          rows: (F.menu || []).map(([name, price]) => ({ name, price })),
          btn: kind === 'beauty' || kind === 'daiso' ? '담기' : '주문',
          onPick: (r) => {
            addItem(r.name, F.name);
            if (kind === 'tteok') playerSay('맵다 맵다… 그래도 맛있어!');
            else if (kind === 'cafe' || kind === 'tea') toast('음료가 나왔어요');
          },
        }),
    });
  },
};
fillerShop.chatter = (Y, p = {}) => CHATTER[Y.fillers[p.i ?? 0].kind] || ['어서 오세요~'];
