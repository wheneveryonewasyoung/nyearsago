import { THREE, mesh, mat } from '../../core/engine.js';
import { solid } from '../../world/propKit.js';

/**
 * 2026년 거리 소품. 여기 있는 함수는 2026년 거리를 지을 때 **전부** 실행된다 (등록 불필요).
 * (group, colliders) → group에 메시를 붙이고, 지나갈 수 없는 물건은 colliders에 추가 (solid 사용).
 */
export default {
  /** 2026 공유 킥보드 */
  scooters(group, cols) {
    [
      [12.5, 5.6, 0.3],
      [13.3, 5.7, 0.2],
      [-15, -5.6, -0.4],
      [-15.8, -5.5, -0.2],
    ].forEach(([x, z, ry]) => {
      const k = new THREE.Group();
      k.position.set(x, 0, z);
      k.rotation.y = ry;
      k.add(mesh(new THREE.BoxGeometry(0.22, 0.07, 1.1), mat(0x2fb37a, { roughness: 0.5 }), 0, 0.14, 0));
      [-0.45, 0.45].forEach((dz) => {
        const wh = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 12), mat(0x222222), 0, 0.1, dz);
        wh.rotation.z = Math.PI / 2;
        k.add(wh);
      });
      k.add(
        mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 1.05, 6),
          mat(0x333333, { metalness: 0.5 }),
          0,
          0.68,
          -0.48,
        ),
      );
      k.add(mesh(new THREE.BoxGeometry(0.45, 0.04, 0.04), mat(0x333333), 0, 1.2, -0.48));
      group.add(k);
    });
    solid(cols, 12.9, 5.6, 1.6, 1.0);
    solid(cols, -15.4, -5.6, 1.6, 1.0);
  },

  /** 2026 무인 키오스크 + 전기차 충전기 느낌 안내판 */
  kiosk(group, cols) {
    const kiosk = new THREE.Group();
    kiosk.position.set(-3, 0, 4.8);
    kiosk.add(mesh(new THREE.BoxGeometry(0.8, 1.8, 0.5), mat(0xf3f3f3, { roughness: 0.4 }), 0, 0.9, 0));
    const sc = mesh(
      new THREE.PlaneGeometry(0.6, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x8fd3ff, emissive: 0x8fd3ff, emissiveIntensity: 1.2 }),
      0,
      1.3,
      -0.26,
      false,
    );
    sc.rotation.y = Math.PI;
    kiosk.add(sc);
    group.add(kiosk);
    solid(cols, -3, 4.8, 0.9, 0.6);
  },
};
