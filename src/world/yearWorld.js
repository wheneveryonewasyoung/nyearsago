import { THREE, mesh, mat, setLights, disposeTree } from '../core/engine.js';
import { mergeStatic } from '../core/merge.js';
import { YEARS } from '../data/years/index.js';
import { SHOPS, COMMON_SHOPS, SLOTX, LAYOUT } from '../data/shops.js';
import { signTex, ledTex } from './textures.js';
import { addPoster } from './posters.js';
import { buildShopBuilding, aFrameSign, DEPTH } from './buildings.js';
import {
  streetRoot,
  streetColliders,
  streetClickables,
  lampMat,
  ledMat,
  backWindowMats,
  school,
  schoolBodyMesh,
  bus,
  SCHOOL_DOOR,
  CANOPY_POSTS,
  POSTER_COLUMNS,
  STREET_BOUNDS,
  STREET_WANDER,
  STATIC_COLLIDERS,
  FRONT_Z,
  walkSurfaces,
} from './static.js';
import { PROPS } from './props.js';
import { setMap } from './map.js';

/** 거리의 상호작용 지점 (가게 문 앞). game.js가 MAP.hotspots로 사용 */
export const streetHotspots = [];

/**
 * 슬롯별 건물 모양 (연도와 무관하게 같은 건물). 북쪽 0~5, 남쪽 6~11.
 * renovated: 그 연도부터 외벽을 리모델링 (재질 교체)
 */
const SPECS = [
  { floors: 4, kind: 'tile', base: '#d8c3a5', windows: 'punched', projecting: -1, rooftop: 'tank' },
  {
    floors: 3,
    kind: 'brick',
    base: '#9b5a43',
    windows: 'punched',
    projecting: 0,
    rooftop: 'billboard',
    awning: true,
  },
  {
    floors: 5,
    kind: 'stone',
    base: '#bdb9b2',
    windows: 'band',
    projecting: 1,
    rooftop: 'tank',
    renovated: { year: 2026, kind: 'metal', base: '#3d4146' },
  },
  { floors: 4, kind: 'tile', base: '#c9b7a0', windows: 'band', projecting: -1, rooftop: 'none' },
  { floors: 6, kind: 'stucco', base: '#e4ddd0', windows: 'punched', projecting: 1, rooftop: 'billboard' },
  {
    floors: 3,
    kind: 'brick',
    base: '#8a4a3a',
    windows: 'punched',
    projecting: 0,
    rooftop: 'tank',
    awning: true,
  },
  { floors: 5, kind: 'stucco', base: '#ddd5c6', windows: 'band', projecting: 1, rooftop: 'billboard' },
  {
    floors: 4,
    kind: 'brick',
    base: '#a4664e',
    windows: 'punched',
    projecting: -1,
    rooftop: 'tank',
    awning: true,
  },
  {
    floors: 3,
    kind: 'tile',
    base: '#e0cfb4',
    windows: 'punched',
    projecting: 0,
    rooftop: 'none',
    awning: true,
  },
  {
    floors: 5,
    kind: 'stone',
    base: '#a9a59e',
    windows: 'band',
    projecting: 1,
    rooftop: 'billboard',
    renovated: { year: 2020, kind: 'stucco', base: '#efeae0' },
  },
  { floors: 4, kind: 'tile', base: '#d2bd9e', windows: 'punched', projecting: -1, rooftop: 'tank' },
  { floors: 6, kind: 'stucco', base: '#d9d1c2', windows: 'band', projecting: 1, rooftop: 'billboard' },
];

let yearGroup = new THREE.Group();
streetRoot.add(yearGroup);
let schoolSign = null;
let busAd = null;

/** 슬롯 코드('C0','Y2','F1')를 { key?, name } 로 */
function slotShop(code, Y) {
  const i = +code[1];
  if (code[0] === 'C') return { key: COMMON_SHOPS[i] };
  if (code[0] === 'Y') return { key: Y.shops[i] };
  return { name: Y.fillers[i] };
}

/** 연도에 맞게 건물 간판·세입자·포스터·소품·조명을 다시 짓는다. onEnter(key): 가게 입장 */
export function buildYear(year, { onEnter }) {
  const Y = YEARS[year];
  const glow = Y.scene.glow;

  streetRoot.remove(yearGroup);
  disposeTree(yearGroup);
  yearGroup = new THREE.Group();
  streetRoot.add(yearGroup);
  streetClickables.length = 1; // 0: 학교
  streetColliders.length = STATIC_COLLIDERS;
  streetHotspots.length = 0;

  let pi = 0;
  const nextPoster = () => Y.posters[pi++ % Y.posters.length];
  const acRate = { 2013: 0.55, 2020: 0.45, 2026: 0.25 }[year] ?? 0.4;

  [
    [1, LAYOUT.north, 0],
    [-1, LAYOUT.south, 6],
  ].forEach(([side, codes, base]) =>
    codes.forEach((code, i) => {
      const [cx, w] = SLOTX[i];
      const slot = slotShop(code, Y);
      const shop = slot.key ? SHOPS[slot.key] : null;
      const name = shop ? shop.name : slot.name;
      const palette = Y.signs[(i * 2 + (side > 0 ? 0 : 1)) % Y.signs.length];
      const style = Y.signStyle[(i + (side > 0 ? 0 : 2)) % Y.signStyle.length];
      let spec = { ...SPECS[base + i], w: w - 0.1 };
      if (spec.renovated && year >= spec.renovated.year)
        spec = { ...spec, kind: spec.renovated.kind, base: spec.renovated.base };
      const b = buildShopBuilding(spec, {
        sign: { text: name, sub: shop ? shop.full : '', bg: palette[0], fg: palette[1], style },
        uppers: Y.uppers,
        glow,
        acRate,
        posters: nextPoster,
        seed: 1000 + (base + i) * 97 + year,
      });
      const zf = side * FRONT_Z;
      b.group.position.set(cx, 0, zf + (side * DEPTH) / 2);
      b.group.rotation.y = side > 0 ? 0 : Math.PI;
      yearGroup.add(b.group);
      streetColliders.push({
        x0: cx - w / 2,
        x1: cx + w / 2,
        z0: Math.min(zf, zf + side * DEPTH),
        z1: Math.max(zf, zf + side * DEPTH),
      });

      if (slot.key) {
        const hs = {
          id: slot.key,
          x: cx,
          z: zf - side * 1.4,
          label: `${shop.name} · ${shop.full}`,
          verb: '들어가기',
          act: () => onEnter(slot.key),
        };
        streetHotspots.push(hs);
        for (const m of [b.body, b.glass]) {
          m.userData.hotspot = hs;
          streetClickables.push(m);
        }
        // 입간판
        const af = aFrameSign(shop.name, palette[0], palette[1]);
        af.position.set(cx + (i % 2 ? -1 : 1) * 2.4, 0, zf - side * 1.1);
        af.rotation.y = Math.PI / 2;
        yearGroup.add(af);
        streetColliders.push({
          x0: af.position.x - 0.3,
          x1: af.position.x + 0.3,
          z0: af.position.z - 0.3,
          z1: af.position.z + 0.3,
        });
      }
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
    new THREE.PlaneGeometry(9, 1.3),
    new THREE.MeshStandardMaterial({
      map: signTex(SHOPS.school.name, '#f6f1e6', '#2c3b2f', { style: 'flat' }),
      roughness: 0.6,
    }),
  );
  schoolSign.position.set(0, 10.6, -5.56);
  schoolSign.rotation.y = Math.PI;
  school.add(schoolSign);

  // 스카이로드 기둥 포스터 (거리 쪽)
  for (const [x, z] of CANOPY_POSTS) {
    const s = Math.sign(z);
    yearGroup.add(
      mesh(
        new THREE.BoxGeometry(1.1, 1.6, 0.06),
        mat(0x2f3234, { metalness: 0.5, roughness: 0.4 }),
        x,
        2.1,
        z - s * 0.29,
      ),
    );
    addPoster(yearGroup, nextPoster(), x, 2.1, z - s * 0.33, s > 0 ? Math.PI : 0, 0.95, 1.45);
  }
  // 광고탑 (둥근 기둥 둘레에 4장)
  for (const [x, z] of POSTER_COLUMNS)
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      addPoster(yearGroup, nextPoster(), x + Math.sin(a) * 0.77, 1.55, z + Math.cos(a) * 0.77, a, 1.0, 1.6);
    }

  if (busAd) {
    bus.remove(busAd);
    busAd.material.map.dispose();
  }
  busAd = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 2),
    new THREE.MeshStandardMaterial({
      map: signTex(Y.busAd, Y.signs[0][0], Y.signs[0][1]),
      emissive: 0xffffff,
      emissiveIntensity: 0.3 + glow,
      side: THREE.DoubleSide,
    }),
  );
  busAd.material.emissiveMap = busAd.material.map;
  busAd.position.set(1.4, 1.3, -0.6);
  busAd.rotation.y = Math.PI / 2;
  bus.add(busAd);

  if (ledMat.map) ledMat.map.dispose();
  ledMat.map = ledTex(Y.led.text, Y.led.from, Y.led.to);
  ledMat.map.wrapS = THREE.RepeatWrapping;
  ledMat.needsUpdate = true;

  for (const name of Y.props || []) {
    if (PROPS[name]) PROPS[name](yearGroup, streetColliders);
    else console.warn(`[props] 알 수 없는 소품: ${name}`);
  }

  mergeStatic(yearGroup);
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
  lampMat.emissiveIntensity = glow * 1.8;
  backWindowMats.forEach((m) => (m.emissiveIntensity = glow * 0.9));
  ledMat.color.setScalar(0.55 + glow * 0.6);
}

/** 간판·포스터 글꼴(한글 서브셋) 미리 로드용 문자열 */
export function signGlyphs() {
  const all = Object.values(YEARS).flatMap((y) => [
    y.led.text,
    y.busAd,
    ...y.fillers,
    ...y.uppers,
    ...y.posters.flatMap((p) => [p.title, p.sub, p.tag]),
  ]);
  return [
    ...Object.values(SHOPS).map((s) => s.name + s.full),
    ...all,
    '호떡 1,000원 사회적 거리두기 2m 메뉴 계산대 노래 ♪ 층 OPEN 0123456789',
  ].join('');
}
