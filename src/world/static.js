import { THREE, scene, mesh, mat } from '../core/engine.js';
import { tileTex } from './textures.js';

/*
 * 연도와 무관한 은행동 거리 지형. 전부 streetRoot 아래에 있어서 가게에 들어가면 통째로 숨김.
 * 좌표계: 메인 거리 x −34~31, 폭 z −5.5~5.5. 학교는 서쪽 끝(x < −34), 교차로 x −4.75~4.75.
 */
export const streetRoot = new THREE.Group();
scene.add(streetRoot);
const add = (o) => (streetRoot.add(o), o);

/** 이동 불가 영역. index 0은 학교 — yearWorld가 1번부터 갈아 끼움 */
export const streetColliders = [];
/** 클릭하면 해당 hotspot 앞으로 걸어가는 메시. index 0은 학교 */
export const streetClickables = [];
export const lampHeads = [];

export const STREET_BOUNDS = { x0: -33.4, x1: 30.5, z0: -14.5, z1: 14.5 };
export const STREET_WANDER = { x0: -31, x1: 28, z0: -4, z1: 4 };

export const ground = add(mesh(new THREE.PlaneGeometry(400, 400), mat(0xc3b9a2), 0, 0, 0));
ground.rotation.x = -Math.PI / 2;
ground.castShadow = false;

const streetTex = tileTex.clone();
streetTex.repeat.set(17, 3);
streetTex.needsUpdate = true;
export const street = add(
  mesh(new THREE.PlaneGeometry(68, 11), new THREE.MeshLambertMaterial({ map: streetTex }), -1.5, 0.02, 0),
);
street.rotation.x = -Math.PI / 2;
street.castShadow = false;

const crossTex = tileTex.clone();
crossTex.repeat.set(2, 7);
crossTex.needsUpdate = true;
export const cross = add(
  mesh(new THREE.PlaneGeometry(9.5, 30), new THREE.MeshLambertMaterial({ map: crossTex }), 0, 0.021, 0),
);
cross.rotation.x = -Math.PI / 2;
cross.castShadow = false;

export const walkSurfaces = [ground, street, cross];

// 먼 산 [x, z, 반지름, 높이, 색]
[
  [-90, -110, 40, 30, 0x9fae8f],
  [-30, -130, 55, 38, 0xa9b598],
  [50, -120, 45, 28, 0x9aa98a],
  [110, -90, 35, 24, 0xb2baa1],
  [-120, 40, 40, 26, 0xa3b093],
  [120, 60, 50, 30, 0x9fae8f],
  [20, 140, 60, 34, 0xaab496],
  [-60, 130, 45, 26, 0xa3ad94],
].forEach(([x, z, r, h, c]) =>
  add(mesh(new THREE.ConeGeometry(r, h, 7), mat(c, { flatShading: true }), x, h / 2 - 2, z, false)),
);

// 학교 (정면이 +x, 거리 쪽)
export const school = add(new THREE.Group());
school.position.set(-39, 0, 0);
school.rotation.y = -Math.PI / 2;
const schoolBody = mesh(new THREE.BoxGeometry(22, 10, 10), mat(0xe6dccb), 0, 5, 0);
school.add(schoolBody);
school.add(mesh(new THREE.BoxGeometry(22.4, 0.4, 10.4), mat(0x8b5a3c), 0, 10.2, 0));
for (let f = 0; f < 2; f++)
  for (let i = -4; i <= 4; i++) {
    if (i === 0 && f === 0) continue;
    const w = mesh(new THREE.PlaneGeometry(1.6, 1.6), mat(0x6f8fa3), i * 2.3, 3 + f * 4, -5.02, false);
    w.rotation.y = Math.PI;
    school.add(w);
  }
const sDoor = mesh(new THREE.PlaneGeometry(2.6, 3.2), mat(0x5c4a3a), 0, 1.6, -5.03, false);
sDoor.rotation.y = Math.PI;
school.add(sDoor);
const sClock = mesh(new THREE.CircleGeometry(0.9, 24), mat(0xffffff), 0, 8.4, -5.05, false);
sClock.rotation.y = Math.PI;
school.add(sClock);
[-4, 4].forEach((z) => add(mesh(new THREE.BoxGeometry(0.8, 3, 0.8), mat(0xbfb6a6), -33, 1.5, z)));
streetColliders.push({ x0: -50, x1: -34, z0: -11, z1: 11 });
streetClickables.push(schoolBody);
export const schoolBodyMesh = schoolBody;
export const SCHOOL_DOOR = { x: -32.6, z: 0 };

// 아케이드(캐노피) + LED 천장
export const CANOPY_POSTS = [];
for (let x = -28; x <= 28; x += 8) {
  [-5.2, 5.2].forEach((z) => {
    add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 8.4, 8), mat(0x7c7f80), x, 4.2, z));
    CANOPY_POSTS.push([x, z]);
  });
  add(mesh(new THREE.BoxGeometry(0.2, 0.25, 10.4), mat(0x7c7f80), x, 8.4, 0));
}
[-5.2, 5.2].forEach((z) => add(mesh(new THREE.BoxGeometry(56, 0.3, 0.25), mat(0x7c7f80), 0, 8.4, z)));
export const ledMat = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.9,
  side: THREE.DoubleSide,
});
const led = add(new THREE.Mesh(new THREE.PlaneGeometry(48, 4), ledMat));
led.rotation.x = Math.PI / 2;
led.position.set(0, 8.6, 0);

// 광고탑 (포스터는 연도별로 yearWorld가 붙임)
export const POSTER_COLUMNS = [
  [-30.5, 3],
  [27, -3],
];
POSTER_COLUMNS.forEach(([x, z]) => {
  add(mesh(new THREE.BoxGeometry(1.3, 2.8, 1.3), mat(0x6d7072), x, 1.4, z));
  add(mesh(new THREE.BoxGeometry(1.5, 0.2, 1.5), mat(0x4b4e50), x, 2.9, z));
  streetColliders.push({ x0: x - 0.65, x1: x + 0.65, z0: z - 0.65, z1: z + 0.65 });
});

// 가로등
[-24, -14, 14, 24].forEach((x) =>
  [-4.6, 4.6].forEach((z) => {
    add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.6, 6), mat(0x3c3f40), x, 1.8, z));
    const h = mesh(
      new THREE.SphereGeometry(0.28, 12, 8),
      new THREE.MeshLambertMaterial({ color: 0xfff3d6, emissive: 0xffd99a, emissiveIntensity: 0 }),
      x,
      3.7,
      z,
      false,
    );
    lampHeads.push(h);
    add(h);
  }),
);

// 나무
[
  [-6.5, -17],
  [6.5, -17],
  [-6.5, 17],
  [6.5, 17],
  [-12, 15.5],
  [14, 16],
  [-26, 16],
  [26, -16],
  [-20, -16],
].forEach(([x, z]) => {
  add(mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.2, 6), mat(0x6b5440), x, 1.1, z));
  add(mesh(new THREE.IcosahedronGeometry(1.7, 0), mat(0x7f9a68, { flatShading: true }), x, 3.3, z));
});

// 버스 정류장 (광고판은 연도별)
export const bus = add(new THREE.Group());
bus.position.set(29.5, 0, -4.4);
bus.add(mesh(new THREE.BoxGeometry(3.4, 0.15, 1.4), mat(0x4b5d6b), 0, 2.6, 0));
[-1.5, 1.5].forEach((x) => bus.add(mesh(new THREE.BoxGeometry(0.1, 2.6, 0.1), mat(0x4b5d6b), x, 1.3, -0.5)));
