import { THREE, mesh, mat } from '../../core/engine.js';
import { solid, signBoard } from '../../world/propKit.js';

/**
 * 2013년 거리 소품. 여기 있는 함수는 2013년 거리를 지을 때 **전부** 실행된다 (등록 불필요).
 * (group, colliders) → group에 메시를 붙이고, 지나갈 수 없는 물건은 colliders에 추가 (solid 사용).
 */
export default {
  /** 2013 호떡 노점 (포장마차 손수레) */
  hotteok(group, cols) {
    const cart = new THREE.Group();
    cart.position.set(3.2, 0, -4.4);
    cart.add(mesh(new THREE.BoxGeometry(2, 0.9, 1.1), mat(0xb33a2b, { roughness: 0.6 }), 0, 0.85, 0));
    cart.add(
      mesh(
        new THREE.BoxGeometry(1.9, 0.06, 1.0),
        mat(0x2b2b2b, { metalness: 0.6, roughness: 0.4 }),
        0,
        1.33,
        0,
      ),
    ); // 철판
    [-0.7, 0.7].forEach((x) =>
      cart.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 14), mat(0x333333), x, 0.18, 0.56)),
    );
    const roof = mesh(new THREE.BoxGeometry(2.6, 0.06, 1.8), mat(0xf2c230, { roughness: 0.9 }), 0, 2.3, 0);
    cart.add(roof);
    [-1.2, 1.2].forEach((x) =>
      cart.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), mat(0x777777), x, 1.8, -0.8)),
    );
    const s = signBoard('호떡 1,000원', '#f2c230', '#7a2618', 1.8, 0.45);
    s.position.set(0, 1.95, 0.62);
    cart.add(s);
    group.add(cart);
    solid(cols, 3.2, -4.4, 2.2, 1.3);
  },
};
