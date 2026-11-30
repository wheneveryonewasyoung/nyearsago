import { THREE, scene, mesh, mat } from '../core/engine.js';
import { mergeStatic } from '../core/merge.js';
import { GROUND, uvMeters, facadeMaterial, windowGridTex, texCanvas } from './textures.js';

/*
 * 연도와 무관한 거리 (1 단위 = 1m). 전부 streetRoot 아래 → 가게에 들어가면 통째로 숨김.
 *
 *   메인 거리: 차 없는 보행자 거리, 폭 약 14m (z −7.2 ~ 7.2), 길이 x −34 ~ 35
 *   LED 아케이드: 높이 약 18m 기둥 + 폭 13m LED 천장
 *   서쪽 끝(x < −34) 학교 · 동쪽 끝(x > 36.5) 차도 · 가운데 교차 골목(x −4.9 ~ 4.9)
 */
export const FRONT_Z = 7.2; // 건물 정면 위치
export const streetRoot = new THREE.Group();
scene.add(streetRoot);
const statics = new THREE.Group(); // 나중에 재질별로 합쳐서 성능 확보
streetRoot.add(statics);
const add = (o) => (statics.add(o), o);

/** 이동 불가 영역. 0..STATIC_COLLIDERS-1은 고정물, 그 뒤는 yearWorld가 매년 갈아 끼움 */
export const streetColliders = [];
/** 클릭하면 해당 hotspot 앞으로 걸어가는 메시. index 0은 학교 */
export const streetClickables = [];
const block = (x, z, w, d) =>
  streetColliders.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });

export const STREET_BOUNDS = { x0: -33.4, x1: 35.8, z0: -16, z1: 16 };
export const STREET_WANDER = { x0: -31, x1: 33, z0: -5.4, z1: 5.4 };

const planeXZ = (w, d, m, x, y, z) => {
  const p = mesh(uvMeters(new THREE.PlaneGeometry(w, d), w, d), m, x, y, z, false);
  p.rotation.x = -Math.PI / 2;
  p.receiveShadow = true;
  return add(p);
};
const boxM = (w, h, d, m, x, y, z, tile) =>
  add(mesh(uvMeters(new THREE.BoxGeometry(w, h, d), w, h, d, tile), m, x, y, z));

/* ---------- 바닥 ---------- */
export const ground = planeXZ(600, 600, GROUND.concrete, 0, -0.01, 0);
ground.userData.keep = true;
export const street = planeXZ(71, FRONT_Z * 2, GROUND.paving, 0.5, 0.005, 0);
street.userData.keep = true;
planeXZ(71, 2.4, GROUND.band, 0.5, 0.012, 0);
export const crossN = planeXZ(9.8, 26, GROUND.paving, 0, 0.006, FRONT_Z + 13);
export const crossS = planeXZ(9.8, 26, GROUND.paving, 0, 0.006, -FRONT_Z - 13);
crossN.userData.keep = crossS.userData.keep = true;
export const walkSurfaces = [ground, street, crossN, crossS];

// 배수로 (건물 앞 철제 그레이팅)
const grateMat = new THREE.MeshStandardMaterial({
  map: (() => {
    const t = texCanvas(128, 32, (g, w, h) => {
      g.fillStyle = '#2b2b2b';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#5a5a5a';
      for (let x = 0; x < w; x += 8) g.fillRect(x, 3, 4, h - 6);
    });
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(30, 1);
    return t;
  })(),
  roughness: 0.6,
  metalness: 0.6,
});
[-1, 1].forEach((s) => {
  planeXZ(28.6, 0.3, grateMat, -19.2, 0.015, s * (FRONT_Z - 0.35));
  planeXZ(28.6, 0.3, grateMat, 19.7, 0.015, s * (FRONT_Z - 0.35));
});
// 맨홀
[
  [-14, 2.6],
  [12, -2.9],
  [26, 3.2],
].forEach(([x, z]) => {
  const m = mesh(
    new THREE.CircleGeometry(0.35, 24),
    mat(0x67635e, { metalness: 0.3, roughness: 0.55 }),
    x,
    0.018,
    z,
    false,
  );
  m.rotation.x = -Math.PI / 2;
  add(m);
});

/* ---------- 동쪽 끝: 인도 + 차도 + 횡단보도 ---------- */
boxM(1.2, 0.16, 120, GROUND.concrete, 36.4, 0.08, 0, 2);
planeXZ(13, 160, GROUND.asphalt, 43.5, 0.004, 0);
for (let z = -78; z < 78; z += 6) planeXZ(0.15, 3, mat(0xe8e4d8, { roughness: 0.7 }), 43.5, 0.01, z); // 중앙 점선
for (let i = 0; i < 8; i++)
  planeXZ(12.4, 0.45, mat(0xeeeae0, { roughness: 0.7 }), 43.5, 0.011, -3.2 + i * 0.9); // 횡단보도
boxM(1.6, 0.16, 120, GROUND.concrete, 50.8, 0.08, 0, 2);

/* ---------- 학교 (정면 +x) ---------- */
export const school = add(new THREE.Group());
school.position.set(-39.5, 0, 0);
school.rotation.y = -Math.PI / 2;
const SW = 26;
const SD = 11;
const SH = 14.5;
const schoolBody = mesh(
  uvMeters(new THREE.BoxGeometry(SW, SH, SD), SW, SH, SD),
  facadeMaterial('stucco', '#e9e1cf'),
  0,
  SH / 2,
  0,
);
schoolBody.userData.keep = true;
school.add(schoolBody);
school.add(
  mesh(
    uvMeters(new THREE.BoxGeometry(SW + 0.1, 1.4, SD + 0.1), SW, 1.4, SD),
    facadeMaterial('brick', '#8c4f3c'),
    0,
    0.7,
    0,
  ),
);
school.add(mesh(new THREE.BoxGeometry(SW + 0.6, 0.4, SD + 0.6), mat(0x7a5a44), 0, SH + 0.2, 0));
const frameMat = mat(0xdedad2, { roughness: 0.5 });
const glassMat = mat(0x3a4a56, { roughness: 0.08, metalness: 0.6 });
for (let f = 0; f < 4; f++)
  for (let i = -5; i <= 5; i++) {
    if (f === 0 && Math.abs(i) <= 1) continue;
    const y = 2.4 + f * 3.3;
    school.add(mesh(new THREE.BoxGeometry(1.7, 1.7, 0.1), frameMat, i * 2.2, y, -SD / 2 - 0.02, false));
    const gl = mesh(new THREE.PlaneGeometry(1.5, 1.5), glassMat, i * 2.2, y, -SD / 2 - 0.08, false);
    gl.rotation.y = Math.PI;
    school.add(gl);
    school.add(
      mesh(new THREE.BoxGeometry(1.8, 0.1, 0.25), frameMat, i * 2.2, y - 0.9, -SD / 2 - 0.12, false),
    );
  }
// 현관 + 캐노피
school.add(mesh(new THREE.BoxGeometry(5, 0.3, 2.6), mat(0x8d8579), 0, 3.6, -SD / 2 - 1.3));
school.add(mesh(new THREE.BoxGeometry(4.2, 3.2, 0.1), glassMat, 0, 1.6, -SD / 2 - 0.05, false));
[-2.3, 2.3].forEach((x) =>
  school.add(mesh(new THREE.BoxGeometry(0.35, 3.6, 0.35), mat(0xbdb6a8), x, 1.8, -SD / 2 - 2.4)),
);
const sClock = mesh(new THREE.CircleGeometry(0.9, 32), mat(0xffffff), 0, 12.2, -SD / 2 - 0.03, false);
sClock.rotation.y = Math.PI;
school.add(sClock);
// 교문 + 담장
[-5, 5].forEach((z) =>
  add(
    mesh(
      uvMeters(new THREE.BoxGeometry(0.9, 2.6, 0.9), 0.9, 2.6, 0.9),
      facadeMaterial('brick', '#8c4f3c'),
      -33.4,
      1.3,
      z,
    ),
  ),
);
[-1, 1].forEach((s) => {
  boxM(0.4, 1.6, 7.6, facadeMaterial('brick', '#8c4f3c'), -33.6, 0.8, s * 9.2);
  block(-33.6, s * 9.2, 0.4, 7.6);
});
block(-39.5, 0, SD + 2, SW + 0.5); // 학교 건물
streetClickables.push(schoolBody);
export const schoolBodyMesh = schoolBody;
export const SCHOOL_DOOR = { x: -32.4, z: 0 };

/* ---------- LED 아케이드 (기둥 + 트러스 + LED 천장) ---------- */
const steel = mat(0x8a8f94, { roughness: 0.45, metalness: 0.7 });
export const CANOPY_POSTS = [];
for (let x = -30; x <= 30; x += 12) {
  [-6.3, 6.3].forEach((z) => {
    add(mesh(new THREE.CylinderGeometry(0.22, 0.28, 18, 12), steel, x, 9, z));
    add(mesh(new THREE.BoxGeometry(0.9, 0.12, 0.9), steel, x, 0.06, z));
    CANOPY_POSTS.push([x, z]);
    block(x, z, 0.6, 0.6);
  });
  add(mesh(new THREE.BoxGeometry(0.3, 0.6, 12.8), steel, x, 18, 0)); // 가로 보
  // 사선 버팀대
  [-1, 1].forEach((s) => {
    const br = add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 6), steel, x, 16.4, s * 4.9));
    br.rotation.x = s * 0.85;
  });
}
[-6.3, 6.3].forEach((z) => add(mesh(new THREE.BoxGeometry(62, 0.5, 0.35), steel, 0, 18, z)));
[-2.2, 2.2].forEach((z) => add(mesh(new THREE.BoxGeometry(62, 0.2, 0.2), steel, 0, 18.3, z)));
export const ledMat = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  side: THREE.DoubleSide,
  toneMapped: false,
});
const led = new THREE.Mesh(new THREE.PlaneGeometry(60, 12.6), ledMat);
led.rotation.x = Math.PI / 2;
led.position.set(0, 17.6, 0);
led.userData.keep = true;
streetRoot.add(led);

/* ---------- 보행등 ---------- */
export const lampMat = new THREE.MeshStandardMaterial({
  color: 0xfff3d6,
  emissive: 0xffd9a0,
  emissiveIntensity: 0,
});
const poleMat = mat(0x2f3234, { roughness: 0.5, metalness: 0.6 });
[-24, -12, 12, 24].forEach((x) =>
  [-5.6, 5.6].forEach((z) => {
    add(mesh(new THREE.CylinderGeometry(0.06, 0.09, 4, 8), poleMat, x, 2, z));
    add(mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.5, 12), poleMat, x, 4.1, z));
    add(mesh(new THREE.SphereGeometry(0.18, 12, 8), lampMat, x, 3.85, z, false));
  }),
);

/* ---------- 거리 가구: 화단 · 벤치 · 쓰레기통 · 볼라드 ---------- */
const woodMat = mat(0x8a6446, { roughness: 0.8 });
const planterMat = facadeMaterial('stone', '#a9a6a0');
const shrubMat = mat(0x4f6e3c, { roughness: 0.9, flatShading: true });
[-22, 22].forEach((x) => {
  boxM(4, 0.6, 1.4, planterMat, x, 0.3, 0);
  for (let i = 0; i < 4; i++)
    add(mesh(new THREE.IcosahedronGeometry(0.45, 0), shrubMat, x - 1.5 + i, 0.85, (i % 2) * 0.2 - 0.1));
  block(x, 0, 4, 1.4);
  [-1, 1].forEach((s) => {
    // 화단 양옆 벤치
    add(mesh(new THREE.BoxGeometry(2, 0.08, 0.5), woodMat, x + s * 3.2, 0.45, 0));
    [-0.8, 0.8].forEach((dx) =>
      add(mesh(new THREE.BoxGeometry(0.08, 0.45, 0.45), poleMat, x + s * 3.2 + dx, 0.22, 0)),
    );
    block(x + s * 3.2, 0, 2, 0.5);
  });
});
// 쓰레기통 (일반 / 재활용)
[
  [-16, 5.9],
  [16, -5.9],
  [33, 5.9],
].forEach(([x, z]) => {
  add(mesh(new THREE.BoxGeometry(0.5, 0.9, 0.45), mat(0x3d6b4f, { roughness: 0.6 }), x, 0.45, z));
  add(mesh(new THREE.BoxGeometry(0.5, 0.9, 0.45), mat(0x2f5a8a, { roughness: 0.6 }), x + 0.55, 0.45, z));
});
// 볼라드 (차도 쪽 · 골목 끝)
for (let z = -6; z <= 6; z += 1.5)
  add(
    mesh(
      new THREE.CylinderGeometry(0.1, 0.12, 0.9, 10),
      mat(0x555a5e, { metalness: 0.5, roughness: 0.4 }),
      35.6,
      0.45,
      z,
    ),
  );

/* ---------- 은행나무 (11월이라 노랗게) ---------- */
const trunkMat = mat(0x5b4636);
const ginkgoMat = mat(0xe8b923, { roughness: 0.8, flatShading: true });
const ginkgo = (x, z, s = 1) => {
  add(mesh(new THREE.CylinderGeometry(0.15 * s, 0.22 * s, 4 * s, 8), trunkMat, x, 2 * s, z));
  [
    [0, 4.2, 0, 1.6],
    [0.6, 5.2, 0.3, 1.2],
    [-0.5, 5.6, -0.2, 1.0],
    [0, 6.4, 0, 0.8],
  ].forEach(([dx, y, dz, r]) =>
    add(mesh(new THREE.IcosahedronGeometry(r * s, 1), ginkgoMat, x + dx * s, y * s, z + dz * s)),
  );
};
for (let z = -60; z <= 60; z += 9) if (Math.abs(z) > 4) ginkgo(36.9, z, 1.1);
for (let z = -60; z <= 60; z += 9) ginkgo(50.4, z, 1.1);
[
  [-3.6, 12],
  [3.6, 15],
  [-3.6, -13],
  [3.6, -11],
].forEach(([x, z]) => {
  ginkgo(x, z);
  block(x, z, 0.5, 0.5);
});

/* ---------- 전봇대 + 전선 (골목·차도변) ---------- */
const wireMat = mat(0x1c1c1c, { roughness: 0.6 });
const poles = [
  [-4.3, 18],
  [4.3, 26],
  [-4.3, -18],
  [4.3, -26],
  [37, -24],
  [37, 24],
];
poles.forEach(([x, z]) => {
  add(mesh(new THREE.CylinderGeometry(0.14, 0.18, 10, 8), mat(0x9a968d), x, 5, z));
  add(mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), mat(0x9a968d), x, 9.2, z));
  add(
    mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.7, 10), mat(0x777b7e, { metalness: 0.4 }), x + 0.4, 8.4, z),
  ); // 변압기
});
function wire(a, b, sag = 0.6) {
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    pts.push(
      new THREE.Vector3(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * sag,
        a[2] + (b[2] - a[2]) * t,
      ),
    );
  }
  add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.02, 4), wireMat, 0, 0, 0, false));
}
[
  [poles[0], poles[1]],
  [poles[2], poles[3]],
].forEach(([p, q]) => [-0.6, 0, 0.6].forEach((o) => wire([p[0] + o, 9.1, p[1]], [q[0] + o, 9.1, q[1]], 0.5)));
// 건물 벽으로 들어가는 인입선
[
  [-4.3, 18, -8, 12, 19.6],
  [4.3, 26, 9, 11, 19.6],
  [-4.3, -18, -9, 10, -19.6],
].forEach(([x, z, bx, by, bz]) => wire([x, 9, z], [bx, by, bz], 0.4));

/* ---------- 배경 스카이라인 (뒤쪽 블록 + 먼 아파트) ---------- */
function rnd(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const r = rnd(42);
const backBases = ['#cfc8bb', '#bdb6aa', '#d8d2c6', '#a9a49b', '#c9c2b4'];
const backMats = backBases.map((b, i) => {
  const t = windowGridTex(100 + i, b, 0.08);
  const m = new THREE.MeshStandardMaterial({
    map: t,
    roughness: 0.85,
    emissiveMap: t,
    emissive: 0xffffff,
    emissiveIntensity: 0,
  });
  m.userData.shared = true;
  return m;
});
export const backWindowMats = backMats;
function backBlock(x, z, w, d, h) {
  const m = backMats[Math.floor(r() * backMats.length)];
  const b = boxM(w, h, d, m, x, h / 2, z, 8);
  add(mesh(new THREE.BoxGeometry(w + 0.3, 0.5, d + 0.3), mat(0x8d8a84), x, h + 0.25, z)); // 옥상 난간
  if (r() < 0.5)
    add(
      mesh(
        new THREE.CylinderGeometry(1, 1, 1.8, 12),
        mat(0x6c90b0, { roughness: 0.4 }),
        x + w * 0.2,
        h + 0.9,
        z,
      ),
    ); // 물탱크
  return b;
}
// 상가 바로 뒤 블록 (골목 양쪽)
[-1, 1].forEach((s) => {
  for (let x = -46; x < 46; ) {
    const w = 8 + r() * 6;
    const cx = x + w / 2;
    if (Math.abs(cx) > 9 && Math.abs(x + w) > 5 && Math.abs(x) > 5)
      backBlock(cx, s * (FRONT_Z + 12 + 4 + r() * 3), w - 0.4, 8, 16 + r() * 22);
    x += w;
  }
});
// 길 건너편(동쪽) · 학교 뒤
for (let z = -70; z < 70; z += 12) backBlock(57 + r() * 3, z, 10, 10, 18 + r() * 30);
for (let z = -40; z < 40; z += 14) backBlock(-56 - r() * 4, z, 10, 12, 12 + r() * 20);
// 먼 아파트 단지 (안개 속)
for (let i = 0; i < 26; i++) {
  const a = (i / 26) * Math.PI * 2 + r() * 0.1;
  const rad = 120 + r() * 60;
  backBlock(Math.cos(a) * rad, Math.sin(a) * rad, 22, 12, 45 + r() * 40);
}

/* ---------- 버스 정류장 (노선도) ---------- */
export const bus = add(new THREE.Group());
bus.position.set(35.2, 0, -5.2);
bus.rotation.y = Math.PI / 2;
bus.add(
  mesh(new THREE.BoxGeometry(3.6, 0.12, 1.5), mat(0x3e4a55, { metalness: 0.4, roughness: 0.4 }), 0, 2.6, 0),
);
[-1.7, 1.7].forEach((x) => bus.add(mesh(new THREE.BoxGeometry(0.08, 2.6, 0.08), steel, x, 1.3, -0.6)));
bus.add(mesh(new THREE.BoxGeometry(3, 0.08, 0.4), woodMat, 0, 0.5, -0.4));
const routeTex = texCanvas(256, 320, (g, w, h) => {
  g.fillStyle = '#f4f4f0';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1f5fae';
  g.fillRect(0, 0, w, 46);
  g.fillStyle = '#ffffff';
  g.font = '28px "Noto Sans KR", sans-serif';
  g.fillText('버스 노선도', 16, 33);
  ['#1f5fae', '#2f9e5e', '#e2683c'].forEach((c, i) => {
    g.strokeStyle = c;
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(30, 80 + i * 70);
    g.lineTo(226, 80 + i * 70 + (i - 1) * 20);
    g.stroke();
    for (let k = 0; k < 5; k++) {
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(30 + k * 49, 80 + i * 70 + ((i - 1) * 20 * k) / 4, 7, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  });
});
const route = mesh(
  new THREE.PlaneGeometry(1.1, 1.4),
  new THREE.MeshStandardMaterial({ map: routeTex, roughness: 0.5 }),
  1.4,
  1.5,
  -0.6,
  false,
);
route.rotation.y = Math.PI / 2;
bus.add(route);

/** (예전 광고탑 자리 — 거리 포스터를 없애서 비어 있음) */
export const POSTER_COLUMNS = [];

export const STATIC_COLLIDERS = streetColliders.length;

// 고정물 합치기 (draw call 감소)
mergeStatic(statics);
