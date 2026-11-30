import { THREE, mesh, mat } from '../core/engine.js';
import { getItem } from '../data/items.js';

/*
 * 치비 아바타 (큰 머리 + 짧은 몸). 정면은 +z.
 * 반환 그룹의 userData.p 에 애니메이션용 부위(body, head, legL/R, armL/R)가 들어있음.
 * 3D 모델(glTF)로 교체할 때는 이 함수만 바꾸고 같은 userData.p 구조를 맞추면 됨.
 */
export const SKIN = 0xf3cfae;
export const HAIRS = [0x2b2320, 0x3d2b20, 0x1c1b1d, 0x6b4a33, 0x4a3426];

export function buildAvatar(outfit, gender, hair) {
  const g = new THREE.Group();
  const p = {};
  const body = new THREE.Group();
  g.add(body);
  p.body = body;

  const T = getItem('top', outfit.top);
  const B = getItem('bottom', outfit.bottom);
  const skirt = B.s === 'skirt';
  const lr = B.s === 'wide' ? 0.13 : B.s === 'skinny' ? 0.085 : 0.105;

  // 다리 (엉덩이 높이 0.5에 피벗)
  ['L', 'R'].forEach((s, i) => {
    const leg = new THREE.Group();
    leg.position.set(i ? 0.12 : -0.12, 0.5, 0);
    leg.add(
      mesh(
        new THREE.CylinderGeometry(
          skirt ? 0.07 : lr,
          skirt ? 0.07 : lr * (B.s === 'wide' ? 1.15 : 1),
          0.42,
          10,
        ),
        mat(skirt ? SKIN : B.c),
        0,
        -0.23,
        0,
      ),
    );
    leg.add(mesh(new THREE.BoxGeometry(0.17, 0.1, 0.26), mat(0x2a2a2a), 0, -0.45, 0.04));
    body.add(leg);
    p['leg' + s] = leg;
  });
  if (skirt) body.add(mesh(new THREE.CylinderGeometry(0.2, 0.31, 0.3, 14), mat(B.c), 0, 0.47, 0));

  // 몸통
  const long = T.s === 'long';
  const puffy = T.s === 'puffy' || long;
  body.add(
    mesh(
      new THREE.CylinderGeometry(
        puffy ? 0.25 : 0.2,
        long ? 0.31 : puffy ? 0.29 : 0.25,
        long ? 0.85 : 0.52,
        14,
      ),
      mat(T.c),
      0,
      long ? 0.66 : 0.79,
      0,
    ),
  );
  if (outfit.top === 'uniform_j')
    body.add(mesh(new THREE.BoxGeometry(0.08, 0.3, 0.02), mat(0x9a2a2a), 0, 0.86, 0.215, false));
  if (outfit.top === 'varsity' || outfit.top === 'gwajam')
    body.add(mesh(new THREE.BoxGeometry(0.12, 0.12, 0.02), mat(0xf2e6c8), -0.1, 0.9, 0.235, false));

  // 팔 (어깨 피벗)
  ['L', 'R'].forEach((s, i) => {
    const arm = new THREE.Group();
    arm.position.set(i ? 0.29 : -0.29, 1.0, 0);
    arm.add(
      mesh(
        new THREE.CylinderGeometry(puffy ? 0.085 : 0.065, puffy ? 0.09 : 0.07, 0.42, 8),
        mat(T.c),
        0,
        -0.2,
        0,
      ),
    );
    arm.add(mesh(new THREE.SphereGeometry(0.065, 8, 6), mat(SKIN), 0, -0.44, 0));
    arm.rotation.z = i ? 0.12 : -0.12;
    body.add(arm);
    p['arm' + s] = arm;
  });

  // 머리
  const head = new THREE.Group();
  head.position.y = 1.38;
  body.add(head);
  p.head = head;
  head.add(mesh(new THREE.SphereGeometry(0.38, 24, 18), mat(SKIN)));
  [-0.13, 0.13].forEach((x) => {
    head.add(mesh(new THREE.SphereGeometry(0.035, 8, 6), mat(0x221d1a), x, 0, 0.355, false));
    head.add(
      mesh(
        new THREE.CircleGeometry(0.05, 12),
        new THREE.MeshBasicMaterial({ color: 0xf4a8a0, transparent: true, opacity: 0.6 }),
        x * 1.55,
        -0.08,
        0.335,
        false,
      ),
    );
  });

  // 머리카락
  const hm = mat(hair);
  const cap = mesh(
    new THREE.SphereGeometry(0.395, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    hm,
    0,
    0.02,
    -0.02,
  );
  cap.rotation.x = -0.28;
  head.add(cap);
  if (gender === 'f')
    head.add(
      mesh(
        new THREE.CylinderGeometry(0.3, 0.36, 0.62, 14, 1, true, Math.PI * 0.55, Math.PI * 0.9),
        hm,
        0,
        -0.22,
        -0.03,
      ),
    );

  // 모자
  const H = getItem('head', outfit.head);
  if (H.s === 'cap' || H.s === 'snap') {
    head.add(
      mesh(new THREE.SphereGeometry(0.405, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(H.c), 0, 0.05, 0),
    );
    const br = mesh(
      new THREE.BoxGeometry(H.s === 'snap' ? 0.42 : 0.34, 0.035, 0.3),
      mat(H.s === 'snap' ? 0x1d1d1d : H.c),
      0,
      0.17,
      0.38,
    );
    br.rotation.x = H.s === 'snap' ? 0 : 0.25;
    head.add(br);
  }
  if (H.s === 'beanie') {
    head.add(
      mesh(new THREE.SphereGeometry(0.41, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.44), mat(H.c), 0, 0.06, 0),
    );
    head.add(mesh(new THREE.CylinderGeometry(0.4, 0.405, 0.1, 20), mat(H.c), 0, 0.13, 0));
  }

  // 마스크 (얼굴 아래쪽 구면 조각)
  if (outfit.face === 'mask')
    head.add(
      mesh(
        new THREE.SphereGeometry(0.385, 16, 10, Math.PI / 2 - 0.75, 1.5, Math.PI * 0.52, Math.PI * 0.22),
        mat(getItem('face', 'mask').c),
        0,
        0,
        0.005,
      ),
    );

  // 이어폰
  if (outfit.ear !== 'none') {
    [-1, 1].forEach((s) =>
      head.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0xf7f7f7), s * 0.37, -0.03, 0.04, false)),
    );
    if (outfit.ear === 'wired')
      [-1, 1].forEach((s) => {
        const w = mesh(
          new THREE.CylinderGeometry(0.008, 0.008, 0.62, 4),
          mat(0xf7f7f7),
          s * 0.2,
          -0.38,
          0.18,
          false,
        );
        w.rotation.z = s * 0.5;
        head.add(w);
      });
  }

  // 바닥 그림자 원
  const sh = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.14, depthWrite: false }),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.03;
  g.add(sh);

  g.userData.p = p;
  return g;
}
