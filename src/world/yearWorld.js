import { THREE, mesh, mat, setLights, disposeTree } from '../core/engine.js';
import { YEARS } from '../data/years/index.js';
import { SHOPS, COMMON_SHOPS, SLOTX, LAYOUT } from '../data/shops.js';
import { signTex, ledTex, tileTex } from './textures.js';
import { addPoster } from './posters.js';
import {
  streetRoot,
  streetColliders,
  streetClickables,
  lampHeads,
  ledMat,
  school,
  schoolBodyMesh,
  bus,
  SCHOOL_DOOR,
  CANOPY_POSTS,
  POSTER_COLUMNS,
  STREET_BOUNDS,
  STREET_WANDER,
  walkSurfaces,
} from './static.js';
import { PROPS } from './props.js';
import { setMap } from './map.js';

/** 거리의 상호작용 지점 (가게 문 앞). game.js가 MAP.hotspots로 사용 */
export const streetHotspots = [];

const BODY = [0xe8e1d3, 0xd9cfbd, 0xcfd5d2, 0xe3d6c4, 0xbfc7c0, 0xd8c7b8, 0xe2d9cf];
const HEIGHTS = [7.5, 9.5, 8, 10.5];
const STREET_EDGE = 5.6;
const DEPTH = 7;

let yearGroup = new THREE.Group();
streetRoot.add(yearGroup);
let schoolSign = null;
let busAd = null;

/** 슬롯 코드('C0','Y2')를 그 해의 가게 key로 */
const slotShop = (code, Y) => (code[0] === 'C' ? COMMON_SHOPS : Y.shops)[+code[1]];

/**
 * 가게 건물 1채. side=+1 북쪽(정면이 −z), side=−1 남쪽(정면이 +z)
 */
function makeBuilding(cx, side, w, key, style, idx, nextPoster, onEnter) {
  const d = DEPTH;
  const h = HEIGHTS[idx % HEIGHTS.length];
  const zf = side * STREET_EDGE;
  const g = new THREE.Group();
  g.position.set(cx, 0, zf + (side * d) / 2);
  g.rotation.y = side > 0 ? 0 : Math.PI;
  const front = -d / 2;

  const body = mesh(
    new THREE.BoxGeometry(w, h, d),
    mat(BODY[(idx * 3 + (side > 0 ? 1 : 4)) % BODY.length]),
    0,
    h / 2,
    0,
  );
  g.add(body);
  g.add(mesh(new THREE.BoxGeometry(w + 0.2, 0.25, d + 0.2), mat(0x8d8579), 0, h + 0.12, 0));

  // 쇼윈도 + 문
  const glass = mesh(
    new THREE.PlaneGeometry(w * 0.48, 2.5),
    new THREE.MeshLambertMaterial({ color: 0xa9c3cc, emissive: 0xffe2b0, emissiveIntensity: 0 }),
    0,
    1.3,
    front - 0.01,
    false,
  );
  glass.rotation.y = Math.PI;
  glass.userData.win = 1;
  g.add(glass);
  const door = mesh(new THREE.PlaneGeometry(1.2, 2.3), mat(0x5a4a3c), 0, 1.15, front - 0.02, false);
  door.rotation.y = Math.PI;
  g.add(door);

  const aw = mesh(
    new THREE.BoxGeometry(w * 0.9, 0.1, 1.2),
    mat(new THREE.Color(style[0]).getHex()),
    0,
    2.85,
    front - 0.55,
  );
  aw.rotation.x = -0.25;
  g.add(aw);

  const shop = SHOPS[key];
  const sg = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.86, 1.05),
    new THREE.MeshBasicMaterial({ map: signTex(shop.name, style[0], style[1]) }),
  );
  sg.position.set(0, 3.75, front - 0.03);
  sg.rotation.y = Math.PI;
  g.add(sg);

  // 쇼윈도 양옆 포스터 + 윗층 대형 포스터
  [-1, 1].forEach((s) =>
    addPoster(g, nextPoster(), s * (w / 2 - 1.15), 1.55, front - 0.03, Math.PI, 1.25, 1.85),
  );
  addPoster(g, nextPoster(), -w / 2 + 1.7, 5.9, front - 0.03, Math.PI, 2.2, 3.2);

  // 윗층 창문
  for (let y = 5.4; y < h - 0.6; y += 2.2)
    for (let x = 0.4; x <= w / 2 - 1.1; x += 1.9) {
      const wi = mesh(
        new THREE.PlaneGeometry(1.1, 1.2),
        new THREE.MeshLambertMaterial({ color: 0x7d97a6, emissive: 0xffd9a0, emissiveIntensity: 0 }),
        x,
        y,
        front - 0.01,
        false,
      );
      wi.rotation.y = Math.PI;
      wi.userData.win = 1;
      g.add(wi);
    }

  yearGroup.add(g);
  streetColliders.push({
    x0: cx - w / 2,
    x1: cx + w / 2,
    z0: Math.min(zf, zf + side * d),
    z1: Math.max(zf, zf + side * d),
  });

  const hs = {
    id: key,
    x: cx,
    z: zf - side * 1.2,
    label: `${shop.name} · ${shop.full}`,
    verb: '들어가기',
    act: () => onEnter(key),
  };
  streetHotspots.push(hs);
  body.userData.hotspot = hs;
  streetClickables.push(body);
}

/** 연도에 맞게 가게·간판·포스터·소품·조명을 다시 짓는다. onEnter(key): 가게 입장 */
export function buildYear(year, { onEnter }) {
  const Y = YEARS[year];

  streetRoot.remove(yearGroup);
  disposeTree(yearGroup, [tileTex]);
  yearGroup = new THREE.Group();
  streetRoot.add(yearGroup);
  streetClickables.length = 1; // 0: 학교
  streetColliders.length = 1 + POSTER_COLUMNS.length; // 학교 + 광고탑
  streetHotspots.length = 0;

  let pi = 0;
  const nextPoster = () => Y.posters[pi++ % Y.posters.length];

  [
    [1, LAYOUT.north],
    [-1, LAYOUT.south],
  ].forEach(([side, codes]) =>
    codes.forEach((code, i) => {
      const [cx, w] = SLOTX[i];
      const key = slotShop(code, Y);
      const style = Y.signs[(i + (side > 0 ? 0 : 2)) % Y.signs.length];
      makeBuilding(cx, side, w, key, style, i + (side > 0 ? 0 : 2), nextPoster, onEnter);
    }),
  );

  // 학교
  const schoolHs = {
    id: 'school',
    ...SCHOOL_DOOR,
    label: `${SHOPS.school.name} · 학교`,
    verb: '들어가기',
    act: () => onEnter('school'),
  };
  streetHotspots.push(schoolHs);
  schoolBodyMesh.userData.hotspot = schoolHs;
  if (schoolSign) {
    school.remove(schoolSign);
    schoolSign.material.map.dispose();
  }
  schoolSign = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 1.3),
    new THREE.MeshBasicMaterial({ map: signTex(SHOPS.school.name, '#f6f1e6', '#2c3b2f') }),
  );
  schoolSign.position.set(0, 6.2, -5.04);
  schoolSign.rotation.y = Math.PI;
  school.add(schoolSign);

  // 아케이드 기둥 포스터 (거리 쪽을 향함)
  for (const [x, z] of CANOPY_POSTS)
    addPoster(yearGroup, nextPoster(), x, 2.1, z - Math.sign(z) * 0.16, z > 0 ? Math.PI : 0, 0.7, 1.05);
  // 광고탑 4면
  for (const [x, z] of POSTER_COLUMNS) {
    addPoster(yearGroup, nextPoster(), x, 1.45, z + 0.66, 0, 1.1, 1.7);
    addPoster(yearGroup, nextPoster(), x, 1.45, z - 0.66, Math.PI, 1.1, 1.7);
    addPoster(yearGroup, nextPoster(), x + 0.66, 1.45, z, Math.PI / 2, 1.1, 1.7);
    addPoster(yearGroup, nextPoster(), x - 0.66, 1.45, z, -Math.PI / 2, 1.1, 1.7);
  }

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

  applyStreetLights(year);
}

/** 현재 맵을 거리로 */
export function useStreetMap() {
  setMap({
    kind: 'street',
    key: null,
    bounds: STREET_BOUNDS,
    wander: STREET_WANDER,
    colliders: streetColliders,
    surfaces: walkSurfaces,
    clickables: streetClickables,
    hotspots: streetHotspots,
  });
}

export function applyStreetLights(year) {
  const Y = YEARS[year];
  setLights(Y.scene);
  const glow = Y.scene.glow;
  lampHeads.forEach((l) => (l.material.emissiveIntensity = glow * 1.4));
  yearGroup.traverse((o) => {
    if (o.userData.win) o.material.emissiveIntensity = glow * 0.6;
  });
  ledMat.opacity = 0.75 + glow * 0.4;
}

/** 간판·포스터 글꼴(한글 서브셋) 미리 로드용 문자열 */
export function signGlyphs() {
  const all = Object.values(YEARS).flatMap((y) => [
    y.led.text,
    y.busAd,
    ...y.posters.flatMap((p) => [p.title, p.sub, p.tag]),
  ]);
  return [
    ...Object.values(SHOPS).map((s) => s.name + s.full),
    ...all,
    '호떡 1,000원 사회적 거리두기 2m 메뉴 계산대 노래 ♪',
  ].join('');
}
