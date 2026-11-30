import { THREE, scene, mesh, mat, setLights, disposeTree } from '../core/engine.js';
import { YEARS } from '../data/years/index.js';
import { KEYS, SLOTX, NORTH, SOUTH } from '../data/buildings.js';
import { signTex, ledTex, tileTex } from './textures.js';
import { colliders, clickables, lampHeads, ledMat, school, bus, SCHOOL_DOOR } from './static.js';
import { PROPS } from './props.js';

/** 건물 key → 문 앞 좌표 { x, z, name } */
export const doors = {};

const BODY = [0xe8e1d3, 0xd9cfbd, 0xcfd5d2, 0xe3d6c4, 0xbfc7c0, 0xd8c7b8, 0xe2d9cf];
const STREET_EDGE = 5.6;
const DEPTH = 7;

let yearGroup = new THREE.Group();
scene.add(yearGroup);
let schoolSign = null;
let busAd = null;

/**
 * 상가 건물 1채. side=+1 북쪽(정면이 -z), side=-1 남쪽(정면이 +z)
 */
function makeBuilding(cx, side, w, name, style, key, idx) {
  const d = DEPTH;
  const h = key ? 7 : [6, 8.5, 11, 7.5][idx % 4];
  const zf = side * STREET_EDGE;
  const g = new THREE.Group();
  g.position.set(cx, 0, zf + (side * d) / 2);
  g.rotation.y = side > 0 ? 0 : Math.PI;

  const body = mesh(
    new THREE.BoxGeometry(w, h, d),
    mat(BODY[(idx * 3 + (side > 0 ? 1 : 4)) % BODY.length]),
    0,
    h / 2,
    0,
  );
  g.add(body);
  g.add(mesh(new THREE.BoxGeometry(w + 0.2, 0.25, d + 0.2), mat(0x8d8579), 0, h + 0.12, 0));

  const glass = mesh(
    new THREE.PlaneGeometry(w * 0.8, 2.4),
    new THREE.MeshLambertMaterial({ color: 0xa9c3cc, emissive: 0xffe2b0, emissiveIntensity: 0 }),
    0,
    1.3,
    -d / 2 - 0.01,
    false,
  );
  glass.rotation.y = Math.PI;
  glass.userData.win = 1;
  g.add(glass);

  const aw = mesh(
    new THREE.BoxGeometry(w * 0.9, 0.1, 1.2),
    mat(new THREE.Color(style[0]).getHex()),
    0,
    2.85,
    -d / 2 - 0.55,
  );
  aw.rotation.x = -0.25;
  g.add(aw);

  const sg = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.86, 1.05),
    new THREE.MeshBasicMaterial({ map: signTex(name, style[0], style[1]) }),
  );
  sg.position.set(0, 3.75, -d / 2 - 0.03);
  sg.rotation.y = Math.PI;
  g.add(sg);

  for (let y = 5.4; y < h - 0.6; y += 2.2)
    for (let x = -w / 2 + 1.4; x <= w / 2 - 1.3; x += 2) {
      const wi = mesh(
        new THREE.PlaneGeometry(1.1, 1.2),
        new THREE.MeshLambertMaterial({ color: 0x7d97a6, emissive: 0xffd9a0, emissiveIntensity: 0 }),
        x,
        y,
        -d / 2 - 0.01,
        false,
      );
      wi.rotation.y = Math.PI;
      wi.userData.win = 1;
      g.add(wi);
    }

  yearGroup.add(g);
  colliders.push({
    x0: cx - w / 2,
    x1: cx + w / 2,
    z0: Math.min(zf, zf + side * d),
    z1: Math.max(zf, zf + side * d),
  });
  if (key) {
    body.userData.key = key;
    clickables.push(body);
    doors[key] = { x: cx, z: zf - side * 1.2, name };
  }
}

/** 연도에 맞게 간판·소품·조명을 다시 짓는다 */
export function buildYear(year) {
  const Y = YEARS[year];

  scene.remove(yearGroup);
  disposeTree(yearGroup, [tileTex]);
  yearGroup = new THREE.Group();
  scene.add(yearGroup);
  clickables.length = 1; // 0: 학교
  colliders.length = 1;
  for (const k in doors) delete doors[k];

  let fi = 0;
  [
    [1, NORTH],
    [-1, SOUTH],
  ].forEach(([side, map]) =>
    SLOTX.forEach(([cx, w], i) => {
      const key = map[i];
      const name = key ? KEYS[key].n : Y.fillers[fi++ % Y.fillers.length];
      const style = Y.signs[(i + (side > 0 ? 0 : 2)) % Y.signs.length];
      makeBuilding(cx, side, w, name, style, key, i + (side > 0 ? 0 : 3));
    }),
  );
  doors.school = { ...SCHOOL_DOOR, name: KEYS.school.n };

  if (schoolSign) {
    school.remove(schoolSign);
    schoolSign.material.map.dispose();
  }
  schoolSign = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 1.3),
    new THREE.MeshBasicMaterial({ map: signTex(KEYS.school.n, '#f6f1e6', '#2c3b2f') }),
  );
  schoolSign.position.set(0, 6.2, -5.04);
  schoolSign.rotation.y = Math.PI;
  school.add(schoolSign);

  if (busAd) {
    bus.remove(busAd);
    busAd.material.map.dispose();
  }
  busAd = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 1.3),
    new THREE.MeshBasicMaterial({
      map: signTex(Y.busAd, Y.signs[0][0], Y.signs[0][1]),
      side: THREE.DoubleSide,
    }),
  );
  busAd.position.set(0, 1.4, -0.55);
  bus.add(busAd);

  if (ledMat.map) ledMat.map.dispose();
  ledMat.map = ledTex(Y.led.text, Y.led.from, Y.led.to);
  ledMat.needsUpdate = true;

  for (const name of Y.props || []) {
    if (PROPS[name]) PROPS[name](yearGroup);
    else console.warn(`[props] 알 수 없는 소품: ${name}`);
  }

  setLights(Y.scene);
  const glow = Y.scene.glow;
  lampHeads.forEach((l) => (l.material.emissiveIntensity = glow * 1.4));
  yearGroup.traverse((o) => {
    if (o.userData.win) o.material.emissiveIntensity = glow * 0.6;
  });
  ledMat.opacity = 0.75 + glow * 0.4;
}

/** 간판 글꼴(한글 서브셋) 미리 로드용 문자열 */
export function signGlyphs() {
  const all = Object.values(YEARS).flatMap((y) => [...y.fillers, y.led.text, y.busAd]);
  return [...Object.values(KEYS).map((k) => k.n), ...all, '호떡 1,000원 사회적 거리두기 2m'].join('');
}
