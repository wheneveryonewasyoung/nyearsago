import { THREE, scene, setLights, disposeTree } from '../core/engine.js';
import { rnd } from '../core/utils.js';
import { S } from '../core/state.js';
import { YEARS } from '../data/years/index.js';
import { shopPosters } from '../data/shopPosters.js';
import { curShop } from '../core/shop.js';
import { withLoading } from '../ui/loading.js';
import { player, npcs, addNPC, clearNPCs, setActorVisible } from '../actors/actors.js';
import { buildAvatar, HAIRS } from '../actors/avatar.js';
import { makeKit } from '../interiors/kit.js';
import { INTERIORS } from '../interiors/index.js';
import { MAP, setMap } from './map.js';
import { streetRoot } from './static.js';
import { useStreetMap, applyStreetLights } from './yearWorld.js';
import { addPoster } from './posters.js';
import { toast, renderPlace } from '../ui/hud.js';
import { closeModal } from '../ui/modal.js';
import { closeInventory } from '../ui/inventory.js';

/*
 * 가게 실내 맵 관리: 들어가기/나가기.
 * 실내는 거리와 같은 씬에 짓고 거리(streetRoot)와 거리 NPC를 숨긴다.
 * 각 가게의 내용은 src/interiors/<가게>.js 의 build(ctx)가 만든다 — ctx 설명은 docs/INTERIORS.md
 */
const labels = document.getElementById('labels');
const INDOOR = {
  sun: 0xfff1dc,
  sunIntensity: 0.55,
  hemi: 0.65,
  sunPos: [3, 14, 10],
  exposure: 0.85,
  env: 0.4,
  bloom: 0.2,
  indoor: true,
};
const EXIT_R = 1.0;

let room = null;
let stash = []; // 숨겨둔 거리 NPC
let returnTo = null;

let hinted = false;
let frameFns = []; // 실내 매 프레임 콜백 (영화 스크린 애니메이션 등)
let rafOn = false;
function tick(t) {
  if (!room || !frameFns.length) return void (rafOn = false);
  frameFns.forEach((f) => f(t));
  requestAnimationFrame(tick);
}

/**
 * 거리의 문(hotspot) 앞에서 호출. instant=true면 페이드 없이.
 * 이미 실내에 있으면(영화관 로비 → 상영관) 거리로 돌아갈 위치는 그대로 두고 방만 바꾼다.
 * params: 방마다 쓰는 값 (예: 상영관 번호, spawn {x,z})
 */
export function enterShop(key, door, instant = false, params = {}) {
  const def = INTERIORS[key];
  if (!def) return toast('아직 준비 중인 가게예요');
  const go = () => build(key, def, door, params);
  if (instant) go();
  else withLoading(go, def.loading ? def.loading(YEARS[S.year], params) : undefined);
}

/** 지금 실내 방을 치움 (거리는 그대로 숨긴 채) */
function teardownRoom() {
  closeModal();
  closeInventory();
  clearNPCs();
  frameFns = [];
  for (const h of MAP.hotspots) if (h.el) h.el.remove();
  if (room) {
    scene.remove(room);
    disposeTree(room);
    room = null;
  }
}

function build(key, def, door, params = {}) {
  const Y = YEARS[S.year];
  const shop = curShop(key);
  const { w, d } = def.size;
  closeModal();
  closeInventory();

  if (room) teardownRoom();
  else {
    returnTo = { x: door.x, z: door.z };
    stash = npcs.splice(0);
    stash.forEach((n) => setActorVisible(n, false));
    streetRoot.visible = false;
  }

  room = new THREE.Group();
  scene.add(room);
  const colliders = [];
  const clickables = [];
  const hotspots = [];
  const kit = makeKit(room, colliders, { w, d });
  const theme = typeof def.theme === 'function' ? def.theme(Y) : def.theme || {};
  const floor = kit.room(theme);

  // 이 가게에 어울리는 포스터만 (없으면 안 붙임)
  const posters = shopPosters(key, Y);
  let pi = 0;
  const nextPoster = () => posters[pi++ % posters.length];

  const ctx = {
    key,
    shop,
    params,
    Y,
    year: S.year,
    w,
    d,
    g: room,
    kit,
    /** 상호작용 지점 추가. mesh를 주면 그 가구를 클릭해도 이 지점으로 걸어감 */
    hotspot(h) {
      hotspots.push(h);
      if (h.mesh) {
        h.mesh.userData.hotspot = h;
        clickables.push(h.mesh);
      }
      return h;
    },
    /** 직원 (제자리, 정면) */
    staff(x, z, look) {
      return addNPC(look || rnd(Y.npcLooks), { x, z, heading: 0, idle: true, staff: true, name: '직원' });
    },
    /** 돌아다니는 손님 n명 */
    customers(n) {
      for (let i = 0; i < n; i++)
        addNPC(rnd(Y.npcLooks), {
          x: (Math.random() - 0.5) * (w - 3),
          z: d / 2 - 2.2 - Math.random(),
          heading: Math.PI,
          name: rnd(Y.names),
        });
    },
    /** 제자리에 있는 손님 (PC 앞 등) */
    sitter(x, z, heading = Math.PI, { name, look } = {}) {
      return addNPC(look || rnd(Y.npcLooks), { x, z, heading, idle: true, name: name || rnd(Y.names) });
    },
    /** 마네킹 (그 해 유행 옷) */
    mannequin(look, x, z) {
      const m = buildAvatar(look, 'f', HAIRS[2]);
      m.position.set(x, 0.12, z);
      room.add(m);
      kit.box(0.9, 0.12, 0.9, 0xd8d2c6, x, 0.06, z);
      return m;
    },
    /** 포스터 1장 (rotY: 0 = 뒷벽, ±π/2 = 옆벽) */
    poster(x, y, z, rotY = 0, pw = 1.1, ph = 1.6) {
      return posters.length ? addPoster(room, nextPoster(), x, y, z, rotY, pw, ph) : null;
    },
    /** 뒷벽 위쪽에 포스터 n장을 x0~x1 사이에 */
    wallPosters(n, x0 = -w / 2 + 1, x1 = w / 2 - 1, y = 2.6) {
      for (let i = 0; i < n; i++)
        ctx.poster(n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (n - 1), y, kit.backZ + 0.03);
    },
    /** 다른 실내로 이동 (영화관 로비 ↔ 상영관) */
    enter(k, p = {}) {
      enterShop(k, null, false, p);
    },
    /** 매 프레임 호출 (t: ms). 방을 나가면 자동으로 멈춤 */
    onFrame(fn) {
      frameFns.push(fn);
      if (!rafOn) {
        rafOn = true;
        requestAnimationFrame(tick);
      }
    },
    /** 포스터 데이터로 직접 붙이기 (영화 포스터 등) */
    posterOf(p, x, y, z, rotY = 0, pw = 1.1, ph = 1.6) {
      return addPoster(room, p, x, y, z, rotY, pw, ph);
    },
    /** 옆벽 포스터 (side: −1 왼쪽, 1 오른쪽) */
    sidePosters(side, zs, y = 2.3) {
      zs.forEach((z) => ctx.poster(side * (w / 2 - 0.03), y, z, -side * (Math.PI / 2)));
    },
  };

  def.build(ctx);

  // 출구 (상영관처럼 다른 방으로 나가는 경우 def.exit가 바꿈)
  const ex = def.exit ? def.exit(ctx) : {};
  hotspots.push({
    id: 'exit',
    x: ex.x ?? 0,
    z: d / 2 - 0.6,
    r: EXIT_R,
    label: ex.label || '거리로',
    verb: ex.verb || '나가기',
    act: ex.act || (() => leaveShop()),
  });

  // 바닥 표시 링 + 이름표
  for (const h of hotspots) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 32),
      new THREE.MeshBasicMaterial({
        color: h.id === 'exit' ? 0xffffff : 0xffd36b,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(h.x, 0.03, h.z);
    room.add(ring);
    h.marker = ring;
    if (h.id !== 'exit') {
      h.el = document.createElement('div');
      h.el.className = 'hs';
      h.el.textContent = h.label;
      labels.appendChild(h.el);
    }
  }

  setMap({
    kind: 'interior',
    key,
    bounds: { x0: -w / 2 + 0.45, x1: w / 2 - 0.45, z0: -d / 2 + 0.45, z1: d / 2 - 0.2 },
    wander: { x0: -w / 2 + 1, x1: w / 2 - 1, z0: -d / 2 + 1.6, z1: d / 2 - 1.4 },
    colliders,
    surfaces: [floor],
    clickables,
    hotspots,
    camera: {
      theta: def.camera?.theta ?? 0,
      phi: def.camera?.phi ?? 0.98,
      dist: def.camera?.dist ?? Math.max(10, w * 0.9),
    },
    chatter: def.chatter ? def.chatter(Y, params) : null,
  });

  setLights({ sky: theme.bg ?? 0x2b2722, ...INDOOR, ...(def.lights || {}) });
  player.pos.set(params.spawn?.x ?? 0, 0, params.spawn?.z ?? d / 2 - 1.8);
  player.target = null;
  player.heading = Math.PI;
  player.group.rotation.y = Math.PI;
  S.place = key;
  renderPlace();
  if (!hinted) {
    hinted = true;
    toast('바닥의 노란 원으로 가서 E');
  }
}

/** 거리로 나가기. instant=true면 페이드 없이 (연도 전환 등) */
export function leaveShop(instant = false) {
  if (!S.place) return;
  const go = () => {
    teardownRoom();
    npcs.push(...stash);
    stash.forEach((n) => setActorVisible(n, true));
    stash = [];
    streetRoot.visible = true;
    useStreetMap();
    applyStreetLights(S.year);
    const r = returnTo || { x: 0, z: 0 };
    player.pos.set(r.x, 0, r.z);
    player.target = null;
    player.heading = Math.abs(r.z) > 0.5 ? (r.z > 0 ? Math.PI : 0) : Math.PI / 2;
    player.group.rotation.y = player.heading;
    S.place = null;
    renderPlace();
  };
  if (instant) go();
  else withLoading(go);
}
