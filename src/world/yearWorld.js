import { THREE, setLights, disposeTree } from '../core/engine.js';
import { mergeStatic } from '../core/merge.js';
import { YEARS } from '../data/years/index.js';
import { SHOPS, COMMON_SHOPS, SLOTX, LAYOUT, shopInfo } from '../data/shops.js';
import { shopPosters } from '../data/shopPosters.js';
import { signTex, ledTex, texCanvas, SIGN_FONT } from './textures.js';
import { posterTex } from './posters.js';
import { cinemaPosters } from '../data/cinema.js';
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
  cinemaBodyMesh,
  aptBodyMesh,
  aptWindowMat,
  CINEMA_DOOR,
  APT_DOOR,
  ALLEY_END_Z,
  FIXED_CLICKABLES,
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

const FILLER_KIND = {
  tteok: '분식',
  cafe: '카페',
  tea: '버블티',
  bakery: '베이커리',
  beauty: '화장품',
  daiso: '생활용품',
};

/** 슬롯 코드('C0','Y2','F1')를 { key?, info } 로 (info: 간판 이름·색·입간판 문구) */
function slotShop(code, Y) {
  const i = +code[1];
  if (code[0] === 'F')
    return { info: { full: FILLER_KIND[Y.fillers[i].kind] || '', ...Y.fillers[i] }, filler: i };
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
  streetClickables.length = FIXED_CLICKABLES; // 학교 · 영화관 · 아파트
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
      const { key, info, filler } = slotShop(code, Y);
      const palette = Y.signs[(i * 2 + (side > 0 ? 0 : 1)) % Y.signs.length];
      const sign = {
        text: info.name,
        sub: info.full || '',
        bg: info.bg || palette[0],
        fg: info.fg || palette[1],
        style: info.style || Y.signStyle[(i + (side > 0 ? 0 : 2)) % Y.signStyle.length],
        font: info.font,
        mark: info.mark,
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

      if (filler != null) {
        // 모퉁이 가게: 실내는 fillers[i].kind 에 따라 (src/interiors/fillers.js)
        const hs = {
          id: `filler${filler}`,
          x: cx,
          z: zf - side * 1.4,
          label: `${info.name}${info.full ? ' · ' + info.full : ''}`,
          verb: '들어가기',
          act: () => onEnter('filler', { i: filler }, hs),
        };
        streetHotspots.push(hs);
        for (const m of [b.body, b.glass]) {
          m.userData.hotspot = hs;
          streetClickables.push(m);
        }
      }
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

  buildCinemaFront(Y, onEnter);
  const aptHs = {
    id: 'apartment',
    ...APT_DOOR,
    label: `${SHOPS.apartment.name} · 아파트`,
    verb: '집에 가기',
    act: () => onEnter('apartment'),
  };
  streetHotspots.push(aptHs);
  aptBodyMesh.userData.hotspot = aptHs;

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

/** 영화관 정면: 연도별 간판 · 라이트박스 포스터 · (2020) 방역 안내 */
function buildCinemaFront(Y, onEnter) {
  const C = Y.cinema;
  const z0 = ALLEY_END_Z - 0.12;
  const plane = (w, h, map, x, y, glow = true, z = z0) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      glow
        ? new THREE.MeshBasicMaterial({ map, toneMapped: false })
        : new THREE.MeshStandardMaterial({ map, roughness: 0.6 }),
    );
    m.position.set(x, y, z);
    m.rotation.y = Math.PI;
    yearGroup.add(m);
    return m;
  };
  const box = (w, h, d, color, x, y, z) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.4 }),
    );
    m.position.set(x, y, z);
    m.castShadow = true;
    yearGroup.add(m);
    return m;
  };
  // 건물 상단 대형 간판
  plane(
    11,
    2.4,
    signTex(C.name, C.bg, C.fg, { style: C.style, sub: 'CINEMA', font: 'sans', mark: 'film' }),
    0,
    12.2,
  );
  // 캐노피 앞면 간판 (골목에서 눈높이로 보이게)
  const canopyFront = ALLEY_END_Z - 2.6 - 0.02;
  plane(
    7.6,
    0.75,
    signTex(`${C.name} CINEMA`, C.bg, C.fg, { style: C.style, font: 'sans', mark: 'film' }),
    0,
    5.15,
    true,
    canopyFront,
  );
  box(7.8, 0.85, 0.12, 0x1b1c1e, 0, 5.15, canopyFront + 0.08);
  // 입구 양옆 라이트박스 (상영작 4편) — 받침대 위에 세운 액자
  const posters = cinemaPosters(Y);
  [-6.6, -4.2, 4.2, 6.6].forEach((x, i) => {
    const zp = ALLEY_END_Z - 0.45;
    box(1.9, 2.7, 0.22, 0x16171a, x, 1.85, zp + 0.13);
    box(1.9, 0.5, 0.4, 0x2a2c30, x, 0.25, zp + 0.1);
    plane(1.7, 2.45, posterTex(posters[i % posters.length]), x, 1.85, true, zp);
    streetColliders.push({ x0: x - 1, x1: x + 1, z0: zp - 0.1, z1: ALLEY_END_Z });
  });
  if (C.covid) {
    const t = texCanvas(256, 320, (g, w, h) => {
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#1f5fae';
      g.fillRect(0, 0, w, 60);
      g.fillStyle = '#fff';
      g.font = `34px ${SIGN_FONT}`;
      g.textAlign = 'center';
      g.fillText('입장 전 확인', w / 2, 42);
      g.fillStyle = '#222';
      g.font = `30px ${SIGN_FONT}`;
      ['마스크 착용', '발열 체크', 'QR 체크인', '좌석 띄어 앉기'].forEach((l, i) =>
        g.fillText('· ' + l, w / 2, 110 + i * 52),
      );
    });
    plane(0.8, 1.0, t, 2.15, 1.45, false, ALLEY_END_Z - 0.3);
  }
  const hs = {
    id: 'cinema',
    ...CINEMA_DOOR,
    label: `${C.name} · 영화관`,
    verb: '들어가기',
    act: () => onEnter('cinema'),
  };
  streetHotspots.push(hs);
  cinemaBodyMesh.userData.hotspot = hs;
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
  aptWindowMat.emissiveIntensity = glow * 1.4;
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
    y.cinema.name,
    ...y.cinema.halls,
    ...y.movies.flatMap((m) => [m.title, m.when, m.note]),
    ...(y.moreMovies || []),
    ...y.tv.flatMap((t) => [t.ch, t.slot, t.title]),
  ]);
  return [
    ...Object.values(SHOPS).map((s) => s.name + s.full),
    ...all,
    '호떡 1,000원 사회적 거리두기 2m 메뉴 계산대 노래 ♪ 층 OPEN 0123456789 CINEMA NOW SHOWING 입구 ENTRANCE 분식 카페 버블티 베이커리 화장품 생활용품 절찬 상영중 입장 전 확인 마스크 착용 발열 체크 QR 체크인 좌석 띄어 앉기 새빛마을 101동 드라마 사극 액션 스릴러 좀비 모험 SF',
  ].join('');
}
