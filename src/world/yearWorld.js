import { THREE, setLights, disposeTree } from '../core/engine.js';
import { mergeStatic } from '../core/merge.js';
import { YEARS } from '../data/years/index.js';
import { SHOPS, COMMON_SHOPS, SLOTX, LAYOUT, shopInfo } from '../data/shops.js';
import { shopPosters } from '../data/shopPosters.js';
import { signTex, ledTex } from './textures.js';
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
  SCHOOL_DOOR,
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

/** 슬롯 코드('C0','Y2','F1')를 { key?, info } 로 (info: 간판 이름·색·입간판 문구) */
function slotShop(code, Y) {
  const i = +code[1];
  if (code[0] === 'F') return { info: { full: '', ...Y.fillers[i] } };
  const key = (code[0] === 'C' ? COMMON_SHOPS : Y.shops)[i];
  return { key, info: shopInfo(key, Y) };
}

/** 연도에 맞게 건물 간판·세입자·입간판·소품·조명을 다시 짓는다. onEnter(key): 가게 입장 */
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

  const acRate = { 2013: 0.55, 2020: 0.45, 2026: 0.25 }[year] ?? 0.4;
  let aframes = 0;

  [
    [1, LAYOUT.north, 0],
    [-1, LAYOUT.south, 6],
  ].forEach(([side, codes, base]) =>
    codes.forEach((code, i) => {
      const [cx, w] = SLOTX[i];
      const { key, info } = slotShop(code, Y);
      const palette = Y.signs[(i * 2 + (side > 0 ? 0 : 1)) % Y.signs.length];
      const sign = {
        text: info.name,
        sub: key && key !== 'school' ? info.full : '',
        bg: info.bg || palette[0],
        fg: info.fg || palette[1],
        style: info.style || Y.signStyle[(i + (side > 0 ? 0 : 2)) % Y.signStyle.length],
      };
      let spec = { ...SPECS[base + i], w: w - 0.1 };
      if (spec.renovated && year >= spec.renovated.year)
        spec = { ...spec, kind: spec.renovated.kind, base: spec.renovated.base };
      const b = buildShopBuilding(spec, {
        sign,
        uppers: Y.uppers,
        glow,
        acRate,
        windowPosters: key ? shopPosters(key, Y) : [],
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

      if (key) {
        const hs = {
          id: key,
          x: cx,
          z: zf - side * 1.4,
          label: `${info.name} · ${info.full}`,
          verb: '들어가기',
          act: () => onEnter(key),
        };
        streetHotspots.push(hs);
        for (const m of [b.body, b.glass]) {
          m.userData.hotspot = hs;
          streetClickables.push(m);
        }
      }
      // 입간판: 문구가 있는 가게만, 한 해에 최대 6개 (과하지 않게)
      if (info.aframe && aframes < 6) {
        aframes++;
        const af = aFrameSign(
          info.name,
          info.aframe,
          sign.style === 'channel' ? '#1b1c1e' : sign.bg,
          sign.style === 'channel' ? sign.bg : sign.fg,
        );
        af.position.set(cx + (i % 2 ? -1 : 1) * 2.6, 0, zf - side * 1.0);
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
    ...y.fillers.map((f) => f.name + (f.aframe || '')),
    ...Object.values(y.storefronts || {}).map((f) => f.name + (f.aframe || '')),
    ...y.uppers,
    ...y.posters.flatMap((p) => [p.title, p.sub, p.tag]),
  ]);
  return [
    ...Object.values(SHOPS).map((s) => s.name + s.full),
    ...all,
    '호떡 1,000원 사회적 거리두기 2m 메뉴 계산대 노래 ♪ 층 OPEN 0123456789',
  ].join('');
}
