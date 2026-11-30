import { esc } from '../core/utils.js';
import { shopName, wallColors } from '../core/shop.js';
import { THREE, mesh } from '../core/engine.js';
import { npcs, say } from '../actors/actors.js';
import { menu, notice, addItem, equip, playerSay, later } from '../ui/menus.js';
import { openModal, closeModal } from '../ui/modal.js';
import { toast } from '../ui/hud.js';

/* 2020년에만 있는 가게 4곳: 약국(공적 마스크) · 흑당 버블티 · 마라탕 · 무인 밀키트 */

const staffSay = (t) => {
  const s = npcs.find((n) => n.staff);
  if (s) say(s, t, false, 3000, '직원');
};

/** 바닥 거리두기 스티커 */
function floorDots(ctx, list) {
  for (const [x, z] of list) {
    const c = mesh(
      new THREE.CircleGeometry(0.28, 20),
      new THREE.MeshBasicMaterial({ color: 0x2f7fd0 }),
      x,
      0.02,
      z,
      false,
    );
    c.rotation.x = -Math.PI / 2;
    ctx.g.add(c);
  }
}

/* ---------- 약국 (공적 마스크) ---------- */
export const pharmacy = {
  key: 'pharmacy',
  size: { w: 11, d: 8 },
  theme: { floor: ['#eef4f0', '#e0ebe4'], wall: 0xffffff, trim: 0x2f9e5e, bg: 0x1f2a24 },
  chatter: () => ['오늘 마스크 들어왔어요?', '줄 간격 지켜주세요', '신분증 보여주세요'],
  build(ctx) {
    const { kit } = ctx;
    kit.wallSign('공적 마스크 판매처', '#2f9e5e', '#ffffff', 0, 3.4, 5, 0.75);
    kit.shelf(-3.6, kit.backZ + 0.45, 3, {
      color: 0xffffff,
      goods: [0xffffff, 0x9fd5b5, 0xf2c230, 0x4a90d9],
    });
    kit.shelf(3.6, kit.backZ + 0.45, 3, { color: 0xffffff, goods: [0xe85d4a, 0xffffff, 0x9fd5b5] });
    kit.counter(0, -1.6, 3.4, { color: 0xffffff, top: 0x2f9e5e });
    ctx.staff(0, -2.4, { top: 'tee', bottom: 'slacks', head: 'none', face: 'mask', ear: 'none' });
    const sani = kit.box(0.5, 1.1, 0.5, 0xdfeaf2, -4.4, 0.55, 1.6);
    floorDots(ctx, [
      [0, -0.4],
      [0, 0.9],
      [0, 2.2],
    ]);
    ctx.customers(2);
    ctx.sidePosters(-1, [-1]);
    ctx.sidePosters(1, [-1, 1.5]);
    ctx.hotspot({
      id: 'mask',
      x: 0.9,
      z: -0.6,
      label: '공적 마스크 구매',
      verb: '구매',
      act: () =>
        notice(
          '공적 마스크 5부제',
          `${shopName('pharmacy')} · 2020년`,
          `<div class="rows">${[
            ['월', '1 · 6'],
            ['화', '2 · 7'],
            ['수', '3 · 8'],
            ['목', '4 · 9'],
            ['금', '5 · 0'],
            ['주말', '평일에 못 산 사람'],
          ]
            .map(
              ([d, n]) =>
                `<div class="row"><div class="t"><b>${esc(d)}요일</b><span>출생연도 끝자리 ${esc(n)}</span></div></div>`,
            )
            .join('')}</div><p class="note">신분증을 보여주고 1인 2매까지 살 수 있었어요.</p>`,
          '2매 구매하고 바로 쓰기',
          () => {
            addItem('공적 마스크 2매', shopName('pharmacy'));
            equip({ face: 'mask' });
            staffSay('다음 분~ 간격 지켜주세요');
          },
        ),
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
            { name: '체온계', price: '25,000원' },
            { name: '비타민', price: '12,000원' },
          ],
          btn: '사기',
          onPick: (r) => addItem(r.name, shopName('pharmacy')),
        }),
    });
  },
};

/* ---------- 흑당 버블티 ---------- */
export const bubbletea = {
  key: 'bubbletea',
  size: { w: 10, d: 8 },
  theme: { floor: ['#e9dccb', '#ddccb6'], wall: 0xf3e9dc, trim: 0x5a3a22, bg: 0x241a12 },
  chatter: () => ['흑당 버블티 줄 실화야?', '타피오카 추가요!', '당도 50%로요'],
  build(ctx) {
    const { kit, d } = ctx;
    kit.wallSign(shopName('bubbletea'), ...wallColors('bubbletea', '#5a3a22', '#f3e9dc'), 0, 3.4, 4, 0.7);
    const board = kit.screen(
      0,
      2.3,
      kit.backZ + 0.05,
      3.2,
      1.2,
      ['흑당 버블티 4,500', '흑당 밀크티 · 타로'],
      { bg: '#2b1c12', fg: '#f3c98b', glow: false },
    );
    kit.counter(0, kit.backZ + 1.4, 4, { color: 0x5a3a22, top: 0xf3e9dc });
    ctx.staff(-0.8, kit.backZ + 0.7);
    kit.table(-3, 1.6);
    kit.table(3, 1.6);
    ctx.customers(2);
    ctx.sidePosters(-1, [-1.5]);
    ctx.sidePosters(1, [-1.5]);
    ctx.hotspot({
      id: 'order',
      x: 0,
      z: kit.backZ + 2.4,
      label: '주문하기',
      verb: '주문',
      mesh: board.mesh,
      act: () =>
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
        }),
    });
    ctx.hotspot({
      id: 'selfie',
      x: 3,
      z: d / 2 - 1.5,
      label: '창가 자리',
      verb: '인증샷',
      act: () => playerSay('(찰칵) 흑당 인증샷 완료'),
    });
  },
};

/* ---------- 마라탕 (재료 담기) ---------- */
const INGREDIENTS = ['청경채', '분모자', '푸주', '건두부', '팽이버섯', '비엔나소시지', '중국당면', '어묵'];
function malaBuilder() {
  const picked = new Set(['청경채']);
  let level = 1;
  const view = () =>
    `<p class="note" style="margin-top:0">재료를 담고 맵기를 골라주세요</p>
     <div class="tabs">${INGREDIENTS.map((n) => `<button data-ing="${esc(n)}" aria-pressed="${picked.has(n)}">${esc(n)}</button>`).join('')}</div>
     <p class="note">맵기</p><div class="tabs">${[0, 1, 2, 3].map((l) => `<button data-lv="${l}" aria-pressed="${l === level}">${l}단계</button>`).join('')}</div>
     <div class="rows"><button class="act wide" data-done>${picked.size}가지 담고 계산하기 · ${(picked.size * 1500 + 3000).toLocaleString()}원</button></div>`;
  const onClick = (b) => {
    if (b.dataset.ing) {
      const n = b.dataset.ing;
      picked.has(n) ? picked.delete(n) : picked.add(n);
    } else if (b.dataset.lv) level = +b.dataset.lv;
    else if (b.dataset.done != null) {
      if (!picked.size) return toast('재료를 하나 이상 담아주세요');
      closeModal();
      addItem(`마라탕 (${picked.size}가지 · ${level}단계)`, shopName('malatang'));
      playerSay(level >= 3 ? '헉… 입에서 불 나…' : '얼얼하다~');
      return;
    }
    document.getElementById('mBody').innerHTML = view();
  };
  openModal('재료 담기', `${shopName('malatang')} · 2020년`, view(), { kind: 'mala', onClick });
}

export const malatang = {
  key: 'malatang',
  size: { w: 11, d: 8 },
  theme: { floor: ['#f1e2dc', '#e5d0c7'], wall: 0xfbefe9, trim: 0xc8102e, bg: 0x2a1512 },
  chatter: () => ['분모자 꼭 넣어', '몇 단계 먹어?', '꿔바로우도 시킬까'],
  build(ctx) {
    const { kit } = ctx;
    kit.wallSign(shopName('malatang'), ...wallColors('malatang', '#c8102e', '#ffd23f'), 0, 3.4, 4, 0.7);
    const fr = kit.fridge(-2.6, kit.backZ + 0.5, 4.4, { light: 0xffe3d6 });
    kit.counter(3.2, kit.backZ + 1.2, 2.4, { color: 0xc8102e, top: 0xffffff });
    ctx.staff(3.2, kit.backZ + 0.5);
    // 입구(앞 가운데) 동선을 비워 두고 테이블은 양옆으로
    kit.table(-3.4, 0.6);
    kit.table(2.6, 1.0);
    ctx.sitter(-3.4, 1.3, Math.PI);
    ctx.customers(1);
    ctx.sidePosters(-1, [0]);
    ctx.sidePosters(1, [0.5]);
    ctx.hotspot({
      id: 'pick',
      x: -2.6,
      z: kit.backZ + 1.6,
      label: '재료 냉장고',
      verb: '담기',
      mesh: fr,
      act: malaBuilder,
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
  theme: { floor: ['#eef0f2', '#e1e5e8'], wall: 0xf7f8f9, trim: 0xff8a5b, bg: 0x1e2226 },
  chatter: () => ['오늘 저녁은 밀키트다', '여기 무인이라 편해', '부대찌개 남았나?'],
  build(ctx) {
    const { kit } = ctx;
    kit.wallSign('24시 무인 매장 · CCTV 녹화 중', '#ff8a5b', '#ffffff', 0, 3.4, 5.4, 0.7);
    const fr = kit.fridge(-1.5, kit.backZ + 0.5, 5);
    kit.fridge(3.4, kit.backZ + 0.5, 2.2, { light: 0xfff1d6 });
    const kiosk = kit.kiosk(3.6, 1);
    ctx.customers(1);
    ctx.sidePosters(-1, [-1, 1.5]);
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
            { name: '감바스 밀키트', price: '11,900원' },
          ],
          btn: '담기',
          onPick: (r) => {
            addItem(r.name, shopName('mealkit'));
            toast('키오스크에서 셀프 결제 완료');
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
      act: () => playerSay('바코드 찍고… 카드 꽂고… 끝!'),
    });
  },
};
