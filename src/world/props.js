import { THREE, mesh, mat } from '../core/engine.js';
import { SLOTX } from '../data/buildings.js';
import { signTex } from './textures.js';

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
