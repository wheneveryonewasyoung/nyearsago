import { rnd, esc } from '../../core/utils.js';
import { shopName, wallColors } from '../../core/shop.js';
import { npcs, say } from '../../actors/actors.js';
import { menu, notice, addItem, playerSay, later } from '../../ui/menus.js';
import { openModal, setModalBody, modal } from '../../ui/modal.js';
import { toast } from '../../ui/hud.js';

/* 2013년에만 있는 가게 4곳: PC방 · 휴대폰 할인매장 · 오락실 · 음반 매장 */

const staffSay = (t) => {
  const s = npcs.find((n) => n.staff);
  if (s) say(s, t, false, 3000, '직원');
};

/* ---------- PC방 ---------- */
export const pcbang = {
  key: 'pcbang',
  size: { w: 12, d: 9 },
  theme: { floor: ['#2a2d36', '#24262e'], wall: 0x30333d, trim: 0x6fb6ff, bg: 0x101218 },
  chatter: () => ['한 판만 더…', '야 갱 와줘!!', '사장님 여기 라면이요~'],
  build(ctx) {
    const { kit, d } = ctx;
    kit.wallSign(shopName('pcbang'), ...wallColors('pcbang', '#111318', '#6fb6ff'), 0, 3.4, 4, 0.7);
    for (let i = 0; i < 4; i++) kit.pc(-4.2 + i * 2.1, kit.backZ + 0.6);
    const seat = kit.pc(-3.1, -0.4);
    kit.pc(-1, -0.4);
    kit.pc(1.1, -0.4);
    ctx.sitter(-4.2, kit.backZ + 1.4);
    ctx.sitter(0, kit.backZ + 1.4);
    ctx.sitter(1.1, 0.5);
    kit.counter(4, 2.4, 2.2, { color: 0x3a3d46, top: 0x6fb6ff });
    ctx.staff(4, 1.7);
    ctx.sidePosters(-1, [-1.5, 1.5]);
    ctx.sidePosters(1, [-2.5]);
    ctx.hotspot({
      id: 'play',
      x: -3.1,
      z: 0.7,
      label: '빈자리 · 게임 한 판',
      verb: '앉기',
      mesh: seat,
      act: () => {
        playerSay('한 판만 하고 갈게…');
        later(() => {
          const win = Math.random() < 0.55;
          toast(win ? '승리! 랭크 점수 +18' : '패배… 팀원 탓은 하지 말자');
          playerSay(win ? '캐리했다!!' : '아 한 판만 더…');
        }, 2600);
      },
    });
    ctx.hotspot({
      id: 'counter',
      x: 4,
      z: d / 2 - 1.2,
      label: '카운터 · 먹거리',
      verb: '주문',
      act: () =>
        menu({
          title: 'PC방 카운터',
          rows: [
            { name: '컵라면', price: '1,500원', desc: '자리로 갖다 드려요' },
            { name: '핫바', price: '1,500원' },
            { name: '캔 음료', price: '1,000원' },
            { name: '1시간 충전', price: '1,000원', desc: '회원 요금' },
          ],
          btn: '주문',
          onPick: (r) => {
            addItem(r.name, shopName('pcbang'));
            staffSay('자리 번호 말씀해 주세요~');
          },
        }),
    });
  },
};

/* ---------- 휴대폰 할인매장 ---------- */
export const phoneshop = {
  key: 'phoneshop',
  size: { w: 11, d: 8 },
  theme: { floor: ['#f2f5f8', '#e3e9ef'], wall: 0xffffff, trim: 0x1f5fae, bg: 0x1d2430 },
  chatter: () => ['지금 바꾸시면 LTE 요금제 할인돼요', '번호이동 하시면 더 싸요', '할부원금 보세요~'],
  build(ctx) {
    const { kit } = ctx;
    kit.wallSign('LTE 공짜폰 대방출', '#d7262b', '#ffffff', 0, 3.3, 5, 0.8);
    const table = kit.table(-2, 0, 2.6, 1.2, 0xffffff);
    for (let i = 0; i < 5; i++) kit.box(0.28, 0.04, 0.5, 0x1b1b1b, -3 + i * 0.5, 0.78, 0, { block: false });
    kit.table(2.4, 0, 2, 1.2, 0xffffff);
    kit.counter(0, kit.backZ + 1, 3.4, { color: 0x1f5fae, top: 0xffffff });
    ctx.staff(0, kit.backZ + 0.4);
    ctx.customers(1);
    ctx.sidePosters(-1, [-1.5, 1]);
    ctx.sidePosters(1, [-1.5, 1]);
    ctx.hotspot({
      id: 'phones',
      x: -2,
      z: 1.2,
      label: '최신 LTE폰 진열대',
      verb: '구경',
      mesh: table,
      act: () =>
        menu({
          title: 'LTE폰 고르기',
          rows: [
            { name: 'LTE 플래그십폰', desc: '5인치 풀HD 화면', price: '할부 월 3만원대' },
            { name: '패블릿폰', desc: '5.5인치 큰 화면 + 펜', price: '할부 월 4만원대' },
            { name: '보급형 LTE폰', desc: '학생 인기 모델', price: '공짜폰 (약정)' },
          ],
          btn: '개통',
          onPick: (r) => {
            addItem(r.name, shopName('phoneshop'));
            staffSay('개통 완료! 케이스 서비스로 드릴게요');
          },
        }),
    });
    ctx.hotspot({
      id: 'consult',
      x: 1.4,
      z: kit.backZ + 2.1,
      label: '개통 상담',
      verb: '상담',
      act: () =>
        notice(
          '개통 상담',
          `${shopName('phoneshop')} · 2013년`,
          '<div class="rows"><div class="row"><div class="t"><b>LTE 무제한 요금제</b><span>24개월 약정 시 기기값 할인 · 부가서비스 3개월 유지</span></div></div><div class="row"><div class="t"><b>번호이동 혜택</b><span>사은품 보조배터리 증정</span></div></div></div>',
          '사은품 받기',
          () => addItem('보조배터리 (사은품)', shopName('phoneshop')),
        ),
    });
  },
};

/* ---------- 오락실 (펌프 미니게임) ---------- */
const ARROWS = { ArrowLeft: '←', ArrowUp: '↑', ArrowDown: '↓', ArrowRight: '→' };
function pumpGame() {
  const keys = Object.keys(ARROWS);
  const seq = Array.from({ length: 10 }, () => rnd(keys));
  let i = 0;
  let hit = 0;
  const end = Date.now() + 9000;
  let timer = 0;
  const view = () =>
    `<div class="pump"><div class="seq">${seq.map((k, j) => `<span class="${j < i ? 'done' : j === i ? 'now' : ''}">${ARROWS[k]}</span>`).join('')}</div>
     <p class="note">방향키(또는 아래 버튼)를 순서대로! 남은 시간 <b>${Math.max(0, Math.ceil((end - Date.now()) / 1000))}</b>초 · 맞춘 개수 ${hit}</p>
     <div class="pads">${keys.map((k) => `<button class="pad" data-k="${k}">${ARROWS[k]}</button>`).join('')}</div></div>`;
  const finish = () => {
    clearInterval(timer);
    window.removeEventListener('keydown', onKey, true);
    const grade = hit >= 10 ? 'S' : hit >= 8 ? 'A' : hit >= 5 ? 'B' : 'C';
    setModalBody(
      `<div class="pump"><div class="grade">${grade}</div><p class="note">${hit} / 10 · ${grade === 'S' ? '오락실 고수 등장!' : '한 판 더?'}</p></div>`,
    );
    modal.onClose = null;
    playerSay(grade === 'S' || grade === 'A' ? '펌프 고수 인정?' : '발이 안 따라가…');
  };
  const press = (k) => {
    if (i >= seq.length) return;
    if (k === seq[i]) hit++;
    i++;
    if (i >= seq.length) finish();
    else setModalBody(view());
  };
  const onKey = (e) => {
    if (!ARROWS[e.key]) return;
    e.preventDefault();
    e.stopPropagation();
    press(e.key);
  };
  openModal('펌프', '추억 오락실 · 2013년', view(), {
    kind: 'pump',
    onClick: (b) => b.dataset.k && press(b.dataset.k),
    onClose: () => {
      clearInterval(timer);
      window.removeEventListener('keydown', onKey, true);
    },
  });
  window.addEventListener('keydown', onKey, true);
  timer = setInterval(() => {
    if (Date.now() > end) {
      i = seq.length;
      finish();
    } else if (modal.kind === 'pump' && i < seq.length) setModalBody(view());
  }, 500);
}

export const arcade = {
  key: 'arcade',
  size: { w: 12, d: 9 },
  theme: { floor: ['#1e1a2e', '#2a2340'], wall: 0x241e36, trim: 0xff4f8b, bg: 0x0d0a16 },
  camera: { phi: 0.95 },
  chatter: () => ['동전 좀 바꿔 와', '이번 판 신기록 각', '펌프 같이 하자!'],
  build(ctx) {
    const { kit } = ctx;
    kit.wallSign(shopName('arcade'), ...wallColors('arcade', '#ff4f8b', '#ffffff'), 0, 3.4, 4, 0.7);
    const pump = kit.machine(-3.5, kit.backZ + 0.6, 0xff4f8b, 0xffe066);
    kit.box(1.8, 0.1, 1.6, 0x333333, -3.5, 0.05, kit.backZ + 2, { block: false }); // 발판
    ['#ff4f8b', '#4fc3f7', '#ffe066', '#7cf37c'].forEach((c, i) =>
      kit.box(
        0.4,
        0.04,
        0.4,
        parseInt(c.slice(1), 16),
        -4 + (i % 2) * 1,
        0.12,
        kit.backZ + 1.6 + Math.floor(i / 2) * 0.8,
        { block: false, emissive: parseInt(c.slice(1), 16), ei: 0.6 },
      ),
    );
    const fight = kit.machine(0, kit.backZ + 0.6, 0x3b4cc0);
    kit.machine(1.5, kit.backZ + 0.6, 0x1b8a4c, 0xffb3e6);
    kit.machine(3, kit.backZ + 0.6, 0xf2c230, 0x7cf3ff);
    const changer = kit.box(0.8, 1.6, 0.6, 0xc0c0c0, 5, 1, 0.8);
    [0xff4f8b, 0x62e3ff, 0xffe066].forEach((c, i) => kit.glowDot(-4 + i * 4, 3.7, -1, c, 0.2));
    ctx.sitter(1.5, kit.backZ + 1.5);
    ctx.customers(1);
    ctx.sidePosters(-1, [0, 2]);
    ctx.hotspot({
      id: 'pump',
      x: -3.5,
      z: kit.backZ + 2.9,
      label: '펌프',
      verb: '플레이',
      mesh: pump,
      act: pumpGame,
    });
    ctx.hotspot({
      id: 'fight',
      x: 0,
      z: kit.backZ + 1.8,
      label: '격투 게임',
      verb: '한 판',
      mesh: fight,
      act: () => {
        playerSay('난입 들어간다!');
        later(
          () => toast(Math.random() < 0.5 ? 'K.O. 승리! 연승 이어가는 중' : '퍼펙트 패배… 동전 하나 더'),
          2000,
        );
      },
    });
    ctx.hotspot({
      id: 'coin',
      x: 4.1,
      z: 1.8,
      label: '동전 교환기',
      verb: '교환',
      mesh: changer,
      act: () => addItem('오락실 코인 10개', shopName('arcade')),
    });
  },
};

/* ---------- 음반 매장 ---------- */
export const album = {
  key: 'album',
  size: { w: 11, d: 8 },
  theme: { floor: ['#efe7da', '#e2d7c5'], wall: 0xf5efe4, trim: 0x2b2b2b, bg: 0x241f1a },
  chatter: () => ['포토카드 누구 나왔어?', '이번 앨범 버전 몇 개야?', '초도 물량 다 나갔대'],
  build(ctx) {
    const { kit, Y } = ctx;
    kit.wallSign(shopName('album'), ...wallColors('album', '#2b2b2b', '#ffd23f'), 0, 3.4, 4, 0.7);
    const shelf = kit.shelf(-3, kit.backZ + 0.45, 3.4, {
      goods: [0xe9e4d8, 0x111111, 0xf2c230, 0xff4f8b, 0x2b4c7e],
    });
    kit.shelf(1.4, kit.backZ + 0.45, 3, { goods: [0x111111, 0xe9e4d8, 0x4fc3f7] });
    const listen = kit.box(1.2, 1.1, 0.6, 0x2b2b2b, -3.8, 0.55, 1);
    kit.box(0.3, 0.2, 0.3, 0x111111, -3.8, 1.25, 1, { block: false });
    kit.counter(3.4, 1.8, 2.2);
    ctx.staff(3.4, 1.1);
    ctx.customers(2);
    ctx.wallPosters(1, 4.2, 4.2, 2.6);
    ctx.sidePosters(-1, [-1.6]);
    ctx.sidePosters(1, [-1.6]);
    ctx.hotspot({
      id: 'buy',
      x: -3,
      z: kit.backZ + 1.5,
      label: '앨범 진열대',
      verb: '고르기',
      mesh: shelf,
      act: () =>
        menu({
          title: '앨범 고르기',
          rows: [
            { name: '아이돌 정규 1집 리패키지', desc: '포토카드 랜덤 1장', price: '15,000원' },
            { name: '걸그룹 정규 4집', desc: '포스터 증정', price: '14,000원' },
            { name: '힙합 컴필레이션 CD', price: '12,000원' },
          ],
          btn: '사기',
          onPick: (r) => {
            const card = rnd(['A', 'B', 'C', 'D', '스페셜']);
            addItem(`${r.name} (포토카드 ${card} 버전)`, shopName('album'));
            playerSay(card === '스페셜' ? '헉 스페셜 카드!!' : '포카 뭐 나왔지…');
          },
        }),
    });
    ctx.hotspot({
      id: 'listen',
      x: -2.2,
      z: 1.9,
      label: '청음 코너',
      verb: '들어보기',
      mesh: listen,
      act: () => {
        playerSay('(헤드폰을 써본다) ♪');
        toast(`이번 주 추천: ${Y.chart[0][0]} — ${Y.chart[0][1]}`);
      },
    });
    ctx.hotspot({
      id: 'chart',
      x: 3.4,
      z: 3,
      label: '판매 순위표',
      verb: '보기',
      act: () =>
        notice(
          '이번 주 판매 순위',
          '음반나라 · 2013년',
          `<div class="rows">${Y.chart.map((c, i) => `<div class="row"><div class="t"><b>${i + 1}. ${esc(c[0])}</b><span>${esc(c[1])}</span></div></div>`).join('')}</div>`,
        ),
    });
  },
};
