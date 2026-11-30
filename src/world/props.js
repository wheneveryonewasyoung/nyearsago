import { THREE, mesh, mat } from '../core/engine.js';
import { SLOTX } from '../data/shops.js';
import { signTex, texCanvas, SIGN_FONT } from './textures.js';

/** 'QR 체크인' 단말 화면 (가짜 QR 무늬 + 안내 문구). 연도 빌드마다 한 장 만들어 단말들이 공유 */
function qrSignTex() {
  return texCanvas(128, 184, (g, w, h) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f7fd0';
    g.fillRect(0, 0, w, 34);
    g.fillStyle = '#ffffff';
    g.font = `22px ${SIGN_FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('QR 체크인', w / 2, 18);
    // 결정적인 가짜 QR 패턴 (실제로 읽히지 않음)
    const n = 21;
    const cell = 4.6;
    const ox = (w - n * cell) / 2;
    const oy = 48;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    g.fillStyle = '#111';
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const finder = (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
        if (finder) {
          const fx = x < 7 ? x : x - (n - 7);
          const fy = y < 7 ? y : y - (n - 7);
          const ring = Math.max(Math.abs(fx - 3), Math.abs(fy - 3));
          if (ring !== 2) g.fillRect(ox + x * cell, oy + y * cell, cell, cell);
        } else if (rnd() > 0.52) g.fillRect(ox + x * cell, oy + y * cell, cell, cell);
      }
    g.fillStyle = '#333';
    g.font = `15px ${SIGN_FONT}`;
    g.fillText('체온 측정 · 출입 명부', w / 2, h - 18);
  });
}

/**
 * 연도별 거리 소품. 연도 데이터의 props: ['hotteok', ...] 이름으로 불러옴.
 * 새 소품: 여기에 함수 하나 추가하고 연도 파일 props 배열에 이름을 넣으면 끝.
 * 각 함수는 group(연도 그룹)에 메시를 붙인다.
 */
export const PROPS = {
  /** 2013 호떡 노점 */
  hotteok(group) {
    const cart = new THREE.Group();
    cart.position.set(2.6, 0, -3.6);
    cart.add(mesh(new THREE.BoxGeometry(2, 1, 1.1), mat(0xb33a2b), 0, 0.9, 0));
    cart.add(mesh(new THREE.BoxGeometry(2.3, 0.08, 1.4), mat(0xf2c230), 0, 2.1, 0));
    [-0.9, 0.9].forEach((x) =>
      cart.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), mat(0x555555), x, 1.6, 0)),
    );
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 0.5),
      new THREE.MeshBasicMaterial({
        map: signTex('호떡 1,000원', '#f2c230', '#7a2618'),
        side: THREE.DoubleSide,
      }),
    );
    s.position.set(0, 1.75, 0.6);
    cart.add(s);
    group.add(cart);
  },

  /** 2020 거리두기 바닥 스티커 + 현수막 */
  distancing(group) {
    for (const [cx] of SLOTX)
      [-1, 1].forEach((side) => {
        for (let k = 0; k < 3; k++) {
          const c = mesh(
            new THREE.CircleGeometry(0.32, 20),
            new THREE.MeshBasicMaterial({ color: 0x2f7fd0 }),
            cx + (k - 1) * 2,
            0.04,
            side * 4.2,
            false,
          );
          c.rotation.x = -Math.PI / 2;
          group.add(c);
        }
      });
    const bn = new THREE.Mesh(
      new THREE.PlaneGeometry(3, 1),
      new THREE.MeshBasicMaterial({
        map: signTex('사회적 거리두기 2m', '#2f7fd0', '#fff'),
        side: THREE.DoubleSide,
      }),
    );
    bn.position.set(0.3, 6.2, 4.9);
    group.add(bn);
  },

  /** 2020 가게 입구마다 QR 출입명부 · 발열 체크 단말 + 손소독제 스탠드 */
  checkin2020(group) {
    const qr = qrSignTex();
    for (const [cx] of SLOTX)
      [-1, 1].forEach((side) => {
        const z = side * 5.05;
        const face = side > 0 ? Math.PI : 0;
        // QR 단말
        const st = new THREE.Group();
        st.position.set(cx + 1.5, 0, z);
        st.rotation.y = face;
        st.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), mat(0x9a9ea3), 0, 0.6, 0));
        st.add(mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 14), mat(0x9a9ea3), 0, 0.02, 0));
        st.add(mesh(new THREE.BoxGeometry(0.42, 0.6, 0.06), mat(0xf6f6f4), 0, 1.45, 0));
        const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.52), new THREE.MeshBasicMaterial({ map: qr }));
        sc.position.set(0, 1.45, 0.035);
        st.add(sc);
        group.add(st);
        // 손소독제 스탠드
        const sn = new THREE.Group();
        sn.position.set(cx - 1.5, 0, z);
        sn.rotation.y = face;
        sn.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), mat(0xd9dde1), 0, 0.5, 0));
        sn.add(mesh(new THREE.BoxGeometry(0.3, 0.06, 0.3), mat(0xd9dde1), 0, 1.02, 0));
        sn.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 10), mat(0x9fd5b5), 0, 1.17, 0));
        sn.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6), mat(0xffffff), 0, 1.33, 0));
        group.add(sn);
      });
  },

  /** 2020 배달 오토바이 (교차로 앞에 잠깐 세워둔 배달 기사님들) */
  delivery2020(group) {
    [
      [-3.2, 3.4, 0.4, 0x3ac1b5, '배달중'],
      [3.4, -3.3, -2.6, 0xe85d4a, '빠른배달'],
    ].forEach(([x, z, rot, boxColor, label]) => {
      const b = new THREE.Group();
      b.position.set(x, 0, z);
      b.rotation.y = rot;
      [-0.55, 0.55].forEach((wz) => {
        const w = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 14), mat(0x222222), 0, 0.26, wz);
        w.rotation.z = Math.PI / 2;
        b.add(w);
      });
      b.add(mesh(new THREE.BoxGeometry(0.34, 0.35, 1.1), mat(0xe9e9e6), 0, 0.5, 0));
      b.add(mesh(new THREE.BoxGeometry(0.3, 0.14, 0.55), mat(0x2b2b2b), 0, 0.75, 0.1));
      b.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6), mat(0x555555), 0, 0.95, -0.5));
      b.add(mesh(new THREE.BoxGeometry(0.6, 0.04, 0.04), mat(0x333333), 0, 1.25, -0.5));
      b.add(mesh(new THREE.BoxGeometry(0.55, 0.5, 0.5), mat(boxColor), 0, 1.07, 0.5));
      const s = new THREE.Mesh(
        new THREE.PlaneGeometry(0.5, 0.16),
        new THREE.MeshBasicMaterial({ map: signTex(label, '#ffffff', '#222'), side: THREE.DoubleSide }),
      );
      s.position.set(0, 1.12, 0.76);
      b.add(s);
      group.add(b);
    });
  },

  /** 2020 아케이드 천장 현수막 */
  banners2020(group) {
    [
      [-20, '힘내라 대한민국!', '#2e3d55', '#ffffff'],
      [20, '덕분에 챌린지 · 고맙습니다', '#f6f3ee', '#2e3d55'],
      [-4, '마스크 착용은 배려입니다', '#dfe6dc', '#2f4a3a'],
    ].forEach(([x, text, bg, fg]) => {
      const bn = new THREE.Mesh(
        new THREE.PlaneGeometry(6, 0.9),
        new THREE.MeshBasicMaterial({ map: signTex(text, bg, fg), side: THREE.DoubleSide }),
      );
      bn.position.set(x, 7.2, 0);
      bn.rotation.y = Math.PI / 2;
      group.add(bn);
      [-2.9, 2.9].forEach((z) =>
        group.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 4), mat(0x666666), x, 8, z, false)),
      );
    });
  },

  /** 2026 공유 킥보드 */
  scooters(group) {
    [
      [12, 4.4],
      [13, 4.4],
      [-14, -4.4],
      [-15, -4.3],
    ].forEach(([x, z]) => {
      const k = new THREE.Group();
      k.position.set(x, 0, z);
      k.rotation.y = 0.3;
      k.add(mesh(new THREE.BoxGeometry(0.25, 0.08, 1.2), mat(0x2fb37a), 0, 0.2, 0));
      k.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), mat(0x333333), 0, 0.75, -0.5));
      k.add(mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), mat(0x333333), 0, 1.3, -0.5));
      group.add(k);
    });
  },

  /** 2026 무인 키오스크 */
  kiosk(group) {
    const kiosk = new THREE.Group();
    kiosk.position.set(-2.6, 0, 3.2);
    kiosk.add(mesh(new THREE.BoxGeometry(0.8, 1.8, 0.5), mat(0xf3f3f3), 0, 0.9, 0));
    const sc = mesh(
      new THREE.PlaneGeometry(0.6, 0.8),
      new THREE.MeshBasicMaterial({ color: 0x8fd3ff }),
      0,
      1.3,
      -0.26,
      false,
    );
    sc.rotation.y = Math.PI;
    kiosk.add(sc);
    group.add(kiosk);
  },
};
