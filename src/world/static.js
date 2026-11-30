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

export const STREET_BOUNDS = { x0: -33.4, x1: 35.8, z0: -16.9, z1: 16.9 };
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

/* ---------- LED 아케이드 (건물 경계 벽기둥 + 트러스 + LED 천장) ---------- */
// 가게 앞을 막던 독립 기둥은 없애고, 가게와 가게 사이 벽에 붙은 기둥으로만 받친다.
const steel = mat(0x8a8f94, { roughness: 0.45, metalness: 0.7 });
export const CANOPY_POSTS = [];
const PILLAR_X = [-24, -14.5, 14.5, 24];
const PILLAR_Z = FRONT_Z - 0.16;
PILLAR_X.forEach((x) => {
  [-1, 1].forEach((s) => {
    add(mesh(new THREE.BoxGeometry(0.34, 18, 0.32), steel, x, 9, s * PILLAR_Z));
    CANOPY_POSTS.push([x, s * PILLAR_Z]);
  });
  add(mesh(new THREE.BoxGeometry(0.3, 0.6, FRONT_Z * 2), steel, x, 18, 0)); // 가로 보
});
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
// 벽부등: 기둥에 팔을 달아 거리 쪽으로
PILLAR_X.forEach((x) =>
  [-1, 1].forEach((s) => {
    const z = s * (PILLAR_Z - 0.16);
    add(mesh(new THREE.BoxGeometry(0.08, 0.08, 0.7), poleMat, x, 4.3, z - s * 0.35));
    add(mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.35, 12), poleMat, x, 4.15, z - s * 0.7));
    add(mesh(new THREE.SphereGeometry(0.16, 12, 8), lampMat, x, 3.95, z - s * 0.7, false));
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

/* ---------- 전봇대 (차도변만) ---------- */
[
  [37, -24],
  [37, 24],
].forEach(([x, z]) => {
  add(mesh(new THREE.CylinderGeometry(0.14, 0.18, 10, 8), mat(0x9a968d), x, 5, z));
  add(mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), mat(0x9a968d), x, 9.2, z));
  add(
    mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.7, 10), mat(0x777b7e, { metalness: 0.4 }), x + 0.4, 8.4, z),
  ); // 변압기
});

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
    if (x > 10.5 || x + w < -10.5) backBlock(cx, s * (FRONT_Z + 12 + 4 + r() * 3), w - 0.4, 8, 16 + r() * 22);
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

/* ---------- 골목 끝: 영화관(북쪽) · 아파트(남쪽) ---------- */
// 건물 껍데기는 연도와 무관. 간판·포스터·안내문은 yearWorld가 연도별로 붙인다.
export const ALLEY_END_Z = 17.6;
const CW = 17; // 영화관 정면 폭
const CD = 14;
const CH = 17;
export const cinema = add(new THREE.Group());
cinema.position.set(0, 0, ALLEY_END_Z + CD / 2);
const cinemaBody = mesh(
  uvMeters(new THREE.BoxGeometry(CW, CH, CD), CW, CH, CD),
  facadeMaterial('metal', '#34373c'),
  0,
  CH / 2,
  0,
);
cinemaBody.userData.keep = true;
cinema.add(cinemaBody);
const cGlass = mat(0x1d2a33, { roughness: 0.08, metalness: 0.7 });
// 1층 로비 유리벽: 안쪽 로비(조명·매표·매점·포스터)가 비쳐 보이는 그림
const FZ = -CD / 2; // 정면 (그룹 로컬 z)
const lobbyTex = texCanvas(1024, 272, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#3a2a22');
  gr.addColorStop(0.55, '#5a3a2c');
  gr.addColorStop(1, '#2a1a16');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#20140f'; // 천장
  g.fillRect(0, 0, w, 34);
  for (let x = 40; x < w; x += 80) {
    const lg = g.createRadialGradient(x, 34, 2, x, 34, 60);
    lg.addColorStop(0, 'rgba(255,230,180,.95)');
    lg.addColorStop(1, 'rgba(255,230,180,0)');
    g.fillStyle = lg;
    g.fillRect(x - 60, 20, 120, 90);
  }
  // 안쪽 벽 포스터 액자
  ['#c84b3c', '#2f5f8f', '#d9a441', '#3c7a5a', '#7a4a8f'].forEach((c, i) => {
    g.fillStyle = '#111';
    g.fillRect(250 + i * 110, 70, 66, 96);
    g.fillStyle = c;
    g.fillRect(254 + i * 110, 74, 58, 88);
  });
  // 왼쪽 매표 · 오른쪽 매점 카운터
  g.fillStyle = '#1a1212';
  g.fillRect(40, 170, 190, 50);
  g.fillRect(800, 170, 190, 50);
  g.font = 'bold 30px sans-serif';
  g.textAlign = 'center';
  g.fillStyle = '#ff4a4a';
  g.fillText('TICKET', 135, 150);
  g.fillStyle = '#ffd23f';
  g.fillText('SNACK', 895, 150);
  // 붉은 카펫 바닥
  g.fillStyle = '#6a1a22';
  g.fillRect(0, 222, w, h - 222);
  // 유리 반사
  g.fillStyle = 'rgba(255,255,255,.07)';
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(i * 190, h);
    g.lineTo(i * 190 + 60, h);
    g.lineTo(i * 190 + 170, 0);
    g.lineTo(i * 190 + 110, 0);
    g.fill();
  }
});
const lobby = mesh(
  new THREE.PlaneGeometry(CW - 1, 4.2),
  new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xffffff,
    emissiveMap: lobbyTex,
    emissiveIntensity: 0.85,
    roughness: 0.15,
    metalness: 0.3,
  }),
  0,
  2.25,
  FZ - 0.02,
  false,
);
lobby.rotation.y = Math.PI;
lobby.userData.keep = true;
cinema.add(lobby);
// 유리 프레임: 세로 멀리언 · 위아래 레일
const frameM = mat(0x2a2c30, { metalness: 0.7, roughness: 0.35 });
for (let x = -7.5; x <= 7.5; x += 2.5)
  if (Math.abs(x) > 1.4) cinema.add(mesh(new THREE.BoxGeometry(0.12, 4.2, 0.14), frameM, x, 2.25, FZ - 0.08));
[0.12, 4.38, 3.0].forEach((y) =>
  cinema.add(mesh(new THREE.BoxGeometry(CW - 1, 0.12, 0.14), frameM, 0, y, FZ - 0.08)),
);
// 가운데 출입문 (양여닫이 유리문 + 손잡이)
const doorGlass = new THREE.MeshStandardMaterial({ color: 0x1b2328, roughness: 0.05, metalness: 0.6 });
[-0.62, 0.62].forEach((x) => {
  cinema.add(mesh(new THREE.BoxGeometry(1.2, 2.7, 0.06), doorGlass, x, 1.35, FZ - 0.12));
  cinema.add(mesh(new THREE.BoxGeometry(1.24, 2.74, 0.04), frameM, x, 1.35, FZ - 0.09, false));
  cinema.add(
    mesh(
      new THREE.BoxGeometry(0.05, 0.9, 0.05),
      mat(0xd8d8d8, { metalness: 0.9 }),
      x - Math.sign(x) * 0.48,
      1.2,
      FZ - 0.2,
    ),
  );
});
const entTex = texCanvas(512, 72, (g, w, h) => {
  g.fillStyle = '#111214';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff';
  g.font = '40px "Do Hyeon", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('입구  ENTRANCE', w / 2, h / 2 + 2);
});
const ent = mesh(
  new THREE.PlaneGeometry(2.4, 0.34),
  new THREE.MeshBasicMaterial({ map: entTex }),
  0,
  2.95,
  FZ - 0.16,
  false,
);
ent.rotation.y = Math.PI;
cinema.add(ent);
// 캐노피 + 아래 다운라이트 · 입구 앞 화강석 바닥
cinema.add(mesh(new THREE.BoxGeometry(8, 0.35, 2.6), mat(0x22252a, { metalness: 0.5 }), 0, 4.6, FZ - 1.3));
[-2.6, 0, 2.6].forEach((x) => {
  const dl = mesh(
    new THREE.CircleGeometry(0.16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff1d0 }),
    x,
    4.41,
    FZ - 1.3,
    false,
  );
  dl.rotation.x = Math.PI / 2;
  cinema.add(dl);
});
const apron = mesh(
  new THREE.PlaneGeometry(10, 2.6),
  mat(0x4a4b4e, { roughness: 0.5 }),
  0,
  0.014,
  FZ - 1.3,
  false,
);
apron.rotation.x = -Math.PI / 2;
apron.receiveShadow = true;
cinema.add(apron);
// 2~4층 상영관 매스 (창 없는 벽 + 가로 줄눈)
for (let i = 0; i < 3; i++)
  cinema.add(
    mesh(new THREE.BoxGeometry(CW + 0.1, 0.12, 0.1), mat(0x24262a), 0, 6.5 + i * 3.4, -CD / 2 - 0.03, false),
  );
cinema.add(mesh(new THREE.BoxGeometry(CW + 0.6, 0.5, CD + 0.6), mat(0x1e2024), 0, CH + 0.25, 0));
block(0, ALLEY_END_Z + CD / 2, CW, CD);
export const cinemaBodyMesh = cinemaBody;
export const CINEMA_DOOR = { x: 0, z: ALLEY_END_Z - 1.2 };
/** 영화관 정면에 연도별 간판/포스터를 붙일 기준 (정면 z, 그룹 로컬 −CD/2) */
export const CINEMA_FRONT = { group: cinema, z: -CD / 2, w: CW, h: CH };

const AW = 18;
const AD = 12;
const FLOORS = 15;
const AH = 1.2 + FLOORS * 2.8;
export const apartment = add(new THREE.Group());
apartment.position.set(0, 0, -ALLEY_END_Z - AD / 2);
apartment.rotation.y = Math.PI; // 정면이 거리(+z → 북쪽) 쪽을 보게
// 판상형 아파트 정면: 층마다 발코니 창 + 난간
const aptTex = texCanvas(512, 512, (g, w, h) => {
  g.fillStyle = '#ece7dc';
  g.fillRect(0, 0, w, h);
  for (let f = 0; f < 4; f++)
    for (let c = 0; c < 4; c++) {
      const x = c * 128;
      const y = f * 128;
      g.fillStyle = '#5f6e78';
      g.fillRect(x + 10, y + 22, 108, 70); // 발코니 창
      g.fillStyle = 'rgba(255,255,255,.25)';
      g.fillRect(x + 12, y + 24, 50, 66);
      g.fillStyle = '#d9d3c6';
      g.fillRect(x + 6, y + 92, 116, 8); // 난간 상단
      g.fillStyle = 'rgba(80,90,96,.55)';
      for (let k = 0; k < 9; k++) g.fillRect(x + 12 + k * 12, y + 98, 3, 26);
      g.fillStyle = '#cfc8ba';
      g.fillRect(x, y + 122, 128, 6); // 층 슬래브
    }
});
aptTex.wrapS = aptTex.wrapT = THREE.RepeatWrapping;
aptTex.repeat.set(AW / 9, (AH - 1.2) / 11.2);
// 밤에 켜지는 창 (불 켜진 집만 노란색, 나머지는 검정)
const aptLit = texCanvas(512, 512, (g, w, h) => {
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  let s = 77;
  const rr = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let f = 0; f < 4; f++)
    for (let c = 0; c < 4; c++)
      if (rr() < 0.55) {
        g.fillStyle = rr() < 0.7 ? '#ffd9a0' : '#cfe6ff';
        g.fillRect(c * 128 + 10, f * 128 + 22, 108, 70);
      }
});
aptLit.wrapS = aptLit.wrapT = THREE.RepeatWrapping;
aptLit.repeat.copy(aptTex.repeat);
export const aptWindowMat = new THREE.MeshStandardMaterial({
  map: aptTex,
  roughness: 0.8,
  emissiveMap: aptLit,
  emissive: 0xffffff,
  emissiveIntensity: 0,
});
aptWindowMat.userData.shared = true;
const aptBody = mesh(
  new THREE.BoxGeometry(AW, AH, AD),
  [mat(0xe2dccf), mat(0xe2dccf), mat(0xd2ccbf), mat(0xd2ccbf), mat(0xe2dccf), aptWindowMat],
  0,
  AH / 2,
  0,
);
aptBody.userData.keep = true;
// BoxGeometry 면 순서: +x, −x, +y, −y, +z, −z → 그룹이 π 회전했으니 거리 쪽은 로컬 −z
apartment.add(aptBody);
apartment.add(mesh(new THREE.BoxGeometry(AW + 0.4, 0.6, AD + 0.4), mat(0xb9b2a4), 0, AH + 0.3, 0));
apartment.add(mesh(new THREE.BoxGeometry(5, 2.6, 2.2), mat(0xd8d1c2), 0, AH + 1.6, 0)); // 옥탑(엘리베이터 기계실)
// 1층 공동현관
apartment.add(mesh(new THREE.BoxGeometry(4.2, 3, 0.12), cGlass, 0, 1.5, -AD / 2 - 0.06, false));
apartment.add(mesh(new THREE.BoxGeometry(5.4, 0.3, 2), mat(0x8d8579), 0, 3.3, -AD / 2 - 1));
[-2.4, 2.4].forEach((x) =>
  apartment.add(mesh(new THREE.BoxGeometry(0.3, 3.2, 0.3), mat(0xbdb6a8), x, 1.6, -AD / 2 - 1.8)),
);
block(0, -ALLEY_END_Z - AD / 2, AW, AD);
// 단지 표지석 + 화단
boxM(3.2, 1.1, 0.7, facadeMaterial('stone', '#a9a6a0'), -6.5, 0.55, -ALLEY_END_Z + 1.2);
block(-6.5, -ALLEY_END_Z + 1.2, 3.2, 0.7);
boxM(4, 0.5, 1.2, planterMat, 6.5, 0.25, -ALLEY_END_Z + 1.2);
for (let i = 0; i < 4; i++)
  add(mesh(new THREE.IcosahedronGeometry(0.4, 0), shrubMat, 5 + i, 0.75, -ALLEY_END_Z + 1.2));
block(6.5, -ALLEY_END_Z + 1.2, 4, 1.2);
const stoneSign = mesh(
  new THREE.PlaneGeometry(3, 0.7),
  new THREE.MeshStandardMaterial({
    map: texCanvas(512, 120, (g, w, h) => {
      g.fillStyle = '#a9a6a0';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#2f3a33';
      g.font = `72px ${'"Do Hyeon", sans-serif'}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('새빛마을 101동', w / 2, h / 2 + 4);
    }),
    roughness: 0.8,
  }),
  -6.5,
  0.6,
  -ALLEY_END_Z + 1.56,
  false,
);
add(stoneSign);
// 동 번호 (옥상 아래 큰 글씨)
const dongNo = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 2.4),
  new THREE.MeshStandardMaterial({
    transparent: true,
    roughness: 0.8,
    map: texCanvas(512, 200, (g, w, h) => {
      g.fillStyle = '#4a5a6a';
      g.font = '170px "Do Hyeon", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('101', w / 2, h / 2 + 10);
    }),
  }),
);
dongNo.position.set(0, AH - 2, -AD / 2 - 0.05);
dongNo.rotation.y = Math.PI;
apartment.add(dongNo);
export const aptBodyMesh = aptBody;
export const APT_DOOR = { x: 0, z: -ALLEY_END_Z + 1.2 };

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

streetClickables.push(cinemaBody, aptBody);
export const FIXED_CLICKABLES = streetClickables.length;
export const STATIC_COLLIDERS = streetColliders.length;

// 고정물 합치기 (draw call 감소)
mergeStatic(statics);
