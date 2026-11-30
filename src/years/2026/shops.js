import { rnd, esc } from '../../core/utils.js';
import { shopName, wallColors } from '../../core/shop.js';
import { npcs, say, player } from '../../actors/actors.js';
import { menu, addItem, playerSay, later } from '../../ui/menus.js';
import { openModal, closeModal, setModalBody, modal } from '../../ui/modal.js';
import { toast } from '../../ui/hud.js';
import { setStudioAvatar, sizeStudio, snapshot } from '../../ui/studio.js';

/* 2026년에만 있는 가게 4곳: 팝업스토어 · 셀프 사진관 · 무인 아이스크림 · 카드샵 */

const staffSay = (t) => {
  const s = npcs.find((n) => n.staff);
  if (s) say(s, t, false, 3000, '직원');
};

/* ---------- 팝업스토어 (대기 등록 → 입장 → 한정 굿즈) ---------- */
export const popup = {
  key: 'popup',
  size: { w: 12, d: 9 },
  theme: { floor: ['#f1ecff', '#e6ddff'], wall: 0xfaf8ff, trim: 0xb78cff, bg: 0x1d1830 },
  chatter: () => ['대기 몇 번이야?', '한정판 아직 있대!', '여기 포토존 예쁘다'],
  build(ctx) {
    const { kit } = ctx;
    const state = { waiting: false, ready: false };
    kit.wallSign('POP-UP · 이번 주말 한정', '#b78cff', '#ffffff', 0, 3.4, 5.4, 0.75);
    const podium = kit.box(1.4, 0.9, 1.4, 0xffffff, -2.5, 0.45, -1.6);
    kit.box(0.5, 0.5, 0.5, 0xff6fae, -2.5, 1.15, -1.6, { block: false });
    kit.box(1.4, 0.9, 1.4, 0xffffff, 2.5, 0.45, -1.6);
    kit.box(0.6, 0.4, 0.4, 0x62e3ff, 2.5, 1.1, -1.6, { block: false });
    // 대기 줄 펜스
    for (let i = 0; i < 4; i++)
      kit.box(0.08, 0.9, 0.08, 0xc0b4e0, -4.6 + i * 0.9, 0.45, 1.4, { block: false });
    ctx.staff(4.2, 1.6, { top: 'varsity', bottom: 'slacks', head: 'cap', face: 'none', ear: 'none' });
    ctx.customers(3);
    ctx.wallPosters(3, -4.5, 4.5, 2.1);
    ctx.hotspot({
      id: 'queue',
      x: 3.4,
      z: 2.4,
      label: '대기 등록',
      verb: '등록',
      act: () => {
        if (state.ready) return playerSay('이미 입장했어!');
        if (state.waiting) return staffSay('곧 불러드릴게요~ 조금만요!');
        state.waiting = true;
        staffSay(`대기 ${3 + Math.floor(Math.random() * 5)}번이에요. 알림 드릴게요`);
        later(() => {
          state.ready = true;
          toast('알림: 입장 차례예요! 한정 굿즈를 골라보세요');
        }, 4000);
      },
    });
    ctx.hotspot({
      id: 'goods',
      x: -2.5,
      z: -0.4,
      label: '한정 굿즈',
      verb: '고르기',
      mesh: podium,
      act: () => {
        if (!state.ready) return playerSay(state.waiting ? '아직 내 차례 아니야…' : '대기 등록 먼저 해야 해');
        menu({
          title: '한정 굿즈',
          rows: [
            { name: '한정판 키링', price: '12,000원', desc: '1인 2개 제한' },
            { name: '포토 스티커 세트', price: '8,000원' },
            { name: '팝업 에코백', price: '25,000원' },
          ],
          btn: '사기',
          onPick: (r) => addItem(r.name, shopName('popup')),
        });
      },
    });
  },
};

/* ---------- 셀프 사진관 (네컷 촬영) ---------- */
const FRAMES = [
  { bg: 0xffd6e0, rotY: 0, pose: 'stand' },
  { bg: 0xd6f0ff, rotY: 0.35, pose: 'wave' },
  { bg: 0xfff4c2, rotY: -0.3, pose: 'peace' },
  { bg: 0xe8e0ff, rotY: 0, pose: 'wave' },
];
function takePhotos() {
  setStudioAvatar(player.outfit, player.gender, player.hair);
  sizeStudio(240, 300);
  let n = 3;
  openModal(
    '네컷 촬영',
    `${shopName('photobooth')} · 2026년`,
    `<div class="pump"><div class="grade">${n}</div><p class="note">포즈 준비!</p></div>`,
    { kind: 'photo' },
  );
  const t = setInterval(() => {
    n--;
    if (modal.kind !== 'photo') return clearInterval(t);
    if (n > 0)
      return setModalBody(
        `<div class="pump"><div class="grade">${n}</div><p class="note">포즈 준비!</p></div>`,
      );
    clearInterval(t);
    const shots = FRAMES.map((f) => snapshot(f));
    const date =
      '2026.' +
      String(new Date().getMonth() + 1).padStart(2, '0') +
      '.' +
      String(new Date().getDate()).padStart(2, '0');
    setModalBody(
      `<div class="strip">${shots.map((s) => `<img src="${s}" alt="네컷 사진">`).join('')}<span>${esc(shopName('photobooth'))} · ${date}</span></div>
       <div class="rows"><button class="act wide" data-save>인벤토리에 저장</button></div>`,
    );
    modal.onClick = (b) => {
      if (b.dataset.save == null) return;
      closeModal();
      addItem(`네컷 사진 (${date})`, shopName('photobooth'));
    };
  }, 700);
}

export const photobooth = {
  key: 'photobooth',
  size: { w: 11, d: 8 },
  theme: { floor: ['#2b2b2f', '#232327'], wall: 0x36363c, trim: 0xffc8dd, bg: 0x121214 },
  chatter: () => ['머리띠 뭐 쓸래?', '한 번 더 찍자', '프레임 이거 예쁘다'],
  build(ctx) {
    const { kit } = ctx;
    kit.wallSign(shopName('photobooth'), ...wallColors('photobooth', '#ffc8dd', '#2b2b2f'), 0, 3.4, 4, 0.7);
    const b1 = kit.booth(-3, kit.backZ + 1, 0xffc8dd);
    kit.booth(0, kit.backZ + 1, 0xd6f0ff);
    kit.booth(3, kit.backZ + 1, 0xfff4c2);
    const props = kit.box(1.6, 1.4, 0.4, 0x4a4a52, 4.2, 0.7, 1.2);
    [0xff6fae, 0xffd23f, 0x62e3ff].forEach((c, i) =>
      kit.box(0.3, 0.12, 0.3, c, 3.7 + i * 0.5, 1.5, 1.2, { block: false }),
    );
    kit.mirror(-5.4, 0.8, { side: -1 });
    ctx.customers(2);
    ctx.sidePosters(1, [-1.8]);
    ctx.hotspot({
      id: 'shoot',
      x: -3,
      z: kit.backZ + 2.5,
      label: '부스 · 네컷 찍기',
      verb: '촬영',
      mesh: b1,
      act: takePhotos,
    });
    ctx.hotspot({
      id: 'props',
      x: 3.2,
      z: 2.2,
      label: '소품 · 머리띠',
      verb: '써보기',
      mesh: props,
      act: () => playerSay(rnd(['(토끼 머리띠 장착!)', '(왕관 머리띠 장착!)', '(선글라스 장착!)'])),
    });
  },
};

/* ---------- 무인 아이스크림 ---------- */
export const icecream = {
  key: 'icecream',
  size: { w: 10, d: 8 },
  theme: { floor: ['#e8f6fb', '#d6eef6'], wall: 0xf4fbfd, trim: 0x4fc3f7, bg: 0x13212a },
  chatter: () => ['여기 다 반값이네', '하나 더 담자', '계산은 키오스크에서'],
  build(ctx) {
    const { kit } = ctx;
    kit.wallSign('24시 무인 아이스크림 할인점', '#4fc3f7', '#ffffff', 0, 3.4, 5.6, 0.7);
    const f1 = kit.box(3, 0.9, 1.2, 0xffffff, -2, 0.45, -1);
    kit.box(2.8, 0.04, 1, 0xc8f0ff, -2, 0.92, -1, { block: false, emissive: 0xc8f0ff, ei: 0.4 });
    kit.box(3, 0.9, 1.2, 0xffffff, 2, 0.45, -1);
    kit.box(2.8, 0.04, 1, 0xc8f0ff, 2, 0.92, -1, { block: false, emissive: 0xc8f0ff, ei: 0.4 });
    kit.fridge(0, kit.backZ + 0.5, 5, { light: 0xe8f6ff });
    const kiosk = kit.kiosk(3.6, 1.8);
    ctx.customers(2);
    ctx.sidePosters(-1, [-1, 1.5]);
    ctx.hotspot({
      id: 'freezer',
      x: -2,
      z: 0.2,
      label: '아이스크림 냉동고',
      verb: '고르기',
      mesh: f1,
      act: () =>
        menu({
          title: '아이스크림',
          rows: [
            { name: '콘 아이스크림', price: '800원' },
            { name: '막대 아이스크림', price: '500원' },
            { name: '튜브 아이스', price: '600원' },
            { name: '파인트 아이스크림', price: '4,900원' },
          ],
          btn: '담기',
          note: '무인 할인점이라 가격이 착해요.',
          onPick: (r) => {
            addItem(r.name, shopName('icecream'));
            playerSay('키오스크에서 결제해야지');
          },
        }),
    });
    ctx.hotspot({
      id: 'kiosk',
      x: 2.7,
      z: 2.6,
      label: '셀프 계산',
      verb: '결제',
      mesh: kiosk,
      act: () => toast('바코드 삑- 결제 완료! 영수증은 필요 없어요'),
    });
  },
};

/* ---------- 카드샵 ---------- */
const CARDS = ['불꽃여우', '은하고래', '번개참새', '이끼골렘', '얼음늑대', '달빛나비', '바위거북', '태풍매'];
const RARITY = [
  ['노멀', 0.6],
  ['레어', 0.3],
  ['슈퍼레어', 0.09],
  ['시크릿', 0.01],
];
const roll = () => {
  let r = Math.random();
  for (const [n, p] of RARITY) if ((r -= p) <= 0) return n;
  return '노멀';
};

export const cardshop = {
  key: 'cardshop',
  size: { w: 12, d: 9 },
  theme: { floor: ['#2b2f3a', '#252833'], wall: 0x2f3442, trim: 0xffd23f, bg: 0x12141a },
  chatter: () => ['팩 하나만 더 깔까', '시크릿 나오면 대박인데', '대전 한 판 할래?'],
  build(ctx) {
    const { kit } = ctx;
    kit.wallSign(shopName('cardshop'), ...wallColors('cardshop', '#ffd23f', '#1d1d1f'), 0, 3.4, 4, 0.7);
    const caseM = kit.counter(-2.2, kit.backZ + 1.2, 4, { color: 0x1d1d1f, top: 0xbfe3f5, register: false });
    kit.counter(3.2, kit.backZ + 1.2, 2.4, { color: 0x1d1d1f, top: 0xbfe3f5 });
    ctx.staff(3.2, kit.backZ + 0.5);
    const duel = kit.table(-1.5, 1.6, 2.4, 1.1, 0x2b6b4f);
    kit.table(3, 1.6, 2, 1.1, 0x2b6b4f);
    ctx.sitter(-1.5, 2.5, Math.PI);
    ctx.sitter(3, 0.75, 0);
    ctx.wallPosters(2, -4.6, 4.6, 2.7);
    ctx.hotspot({
      id: 'pack',
      x: -2.2,
      z: kit.backZ + 2.3,
      label: '랜덤 팩 개봉',
      verb: '개봉',
      mesh: caseM,
      act: () => {
        const pulls = Array.from({ length: 3 }, () => ({ name: rnd(CARDS), r: roll() }));
        openModal(
          '팩 개봉!',
          `${shopName('cardshop')} · 2026년`,
          `<div class="cards">${pulls.map((c) => `<div class="card r-${esc(c.r)}"><b>${esc(c.name)}</b><span>${esc(c.r)}</span></div>`).join('')}</div>
           <div class="rows"><button class="act wide" data-keep>카드 바인더에 넣기</button></div>`,
          {
            kind: 'cards',
            onClick: (b) => {
              if (b.dataset.keep == null) return;
              closeModal();
              pulls.forEach((c) => addItem(`카드: ${c.name} (${c.r})`, shopName('cardshop')));
            },
          },
        );
        if (pulls.some((c) => c.r === '시크릿' || c.r === '슈퍼레어')) playerSay('헐 대박!!');
      },
    });
    ctx.hotspot({
      id: 'duel',
      x: -1.5,
      z: 0.6,
      label: '대전 테이블',
      verb: '한 판',
      mesh: duel,
      act: () => {
        playerSay('대전 신청합니다!');
        later(
          () =>
            toast(
              Math.random() < 0.5 ? '대전 승리! 상대가 덱을 칭찬했어요' : '아깝게 패배… 덱을 다시 짜보자',
            ),
          2200,
        );
      },
    });
    ctx.hotspot({
      id: 'counter',
      x: 3.2,
      z: kit.backZ + 2.3,
      label: '카운터',
      verb: '말 걸기',
      act: () => staffSay('슬리브는 서비스로 드릴게요'),
    });
  },
};
