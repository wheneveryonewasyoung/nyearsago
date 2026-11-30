import { THREE, scene, camera, canvas, sun, composer, resizeRenderer } from './core/engine.js';
import { FRONT_Z } from './world/static.js';
import { $, rnd } from './core/utils.js';
import { S, saveProfile } from './core/state.js';
import { YEARS } from './data/years/index.js';
import { MAP } from './world/map.js';
import { buildYear, useStreetMap } from './world/yearWorld.js';
import { enterShop, leaveShop } from './world/interior.js';
import {
  blocked,
  player,
  npcs,
  spawnStreetNPCs,
  stepActor,
  wanderNPC,
  say,
  nearestNPC,
} from './actors/actors.js';
import { fitInfo, whisperLine } from './systems/fit.js';
import { BGM } from './systems/audio.js';
import { toast, updateNowPlaying, renderMuteIcon, renderYearSegs, renderPlace } from './ui/hud.js';
import { closeModal, isModalOpen } from './ui/modal.js';
import { toggleInventory, closeInventory, isInventoryOpen } from './ui/inventory.js';
import { initIntro, refreshIntro, resetOutfit } from './ui/intro.js';
import { withLoading } from './ui/loading.js';

/* ---------- 튜닝 값 ---------- */
const CAM_DEFAULT = { theta: Math.PI / 2, phi: 1.36, dist: 12 };
const LOOK_Y = 2.1;
const CAM_LIMITS = { phiMin: 0.45, phiMax: 1.42, distMin: 5, distMax: 24 };
const PLAYER_START = { x: 8, z: 0 };
const INTRO_SPOT = { x: 0, z: 10 }; // 교차로 북쪽 (NPC 동선과 떨어진 곳)
const HOTSPOT_R = 1.6;
const LABEL_MAX_DIST = 34;
const TIMERS = { chatter: [2.6, 2.5], whisper: 2.2 }; // [기본, 랜덤 추가] 초

const cam = { ...CAM_DEFAULT, look: new THREE.Vector3() };
const keys = {};
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const tmp = new THREE.Vector3();

const onEnter = (key, params = {}, door = null) => {
  const h = door || MAP.hotspots.find((x) => x.id === key);
  enterShop(key, h || { x: player.pos.x, z: player.pos.z }, false, params);
};

/* ---------- 연도 전환 ---------- */
const MISMATCH_TIP = '주변 사람들이 옷차림을 보고 수군거려요. 옷가게에 들러보세요';

export function setYear(y, instant = false) {
  const apply = () => {
    if (S.place) leaveShop(true);
    S.year = y;
    renderYearSegs();
    buildYear(y, { onEnter });
    useStreetMap();
    spawnStreetNPCs(y);
    updateNowPlaying();
    closeModal();
    saveProfile();
  };
  if (instant) return apply();

  withLoading(() => {
    apply();
    if (S.started) BGM.play(y);
    if (S.started && fitInfo().pct < 100) setTimeout(() => toast(MISMATCH_TIP), 1400);
  });
}

/* ---------- 입장/처음 화면 ---------- */
function startGame() {
  S.started = true;
  saveProfile();
  $('#intro').hidden = true;
  $('#hud').hidden = false;
  camera.clearViewOffset();
  resetOutfit();
  player.gender = S.gender;
  refreshIntro();
  player.tag.textContent = S.nick;
  player.tag.hidden = false;
  player.pos.set(PLAYER_START.x, 0, PLAYER_START.z);
  player.heading = -Math.PI / 2;
  player.group.rotation.y = -Math.PI / 2;
  Object.assign(cam, CAM_DEFAULT);
  cam.look.set(PLAYER_START.x, 1.2, PLAYER_START.z);
  BGM.play(S.year);
  updateNowPlaying();
  renderPlace();
  setTimeout(() => ($('#hint').style.opacity = 0), 9000);
  setTimeout(() => {
    toast(`어서 오세요, ${S.nick}님`);
    if (fitInfo().pct < 100) setTimeout(() => toast(MISMATCH_TIP), 1800);
  }, 300);
}

function backToIntro() {
  if (S.place) leaveShop(true);
  S.started = false;
  closeModal();
  closeInventory();
  $('#hud').hidden = true;
  $('#intro').hidden = false;
  player.tag.hidden = true;
  player.target = null;
  refreshIntro();
  layoutIntroCam();
}

/* ---------- 입력 ---------- */
let drag = null;
canvas.addEventListener('pointerdown', (e) => {
  drag = { x: e.clientX, y: e.clientY, moved: false };
  canvas.setPointerCapture(e.pointerId);
  canvas.focus({ preventScroll: true });
});
canvas.addEventListener('pointermove', (e) => {
  if (!drag || !S.started) return;
  const dx = e.clientX - drag.x;
  const dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 6) return;
  drag.moved = true;
  if (!MAP.camera) {
    cam.theta -= dx * 0.006;
    cam.phi = Math.min(CAM_LIMITS.phiMax, Math.max(CAM_LIMITS.phiMin, cam.phi - dy * 0.005));
  }
  drag.x = e.clientX;
  drag.y = e.clientY;
});
canvas.addEventListener('pointerup', (e) => {
  if (drag && !drag.moved && S.started) clickWorld(e.clientX, e.clientY);
  drag = null;
});
canvas.addEventListener(
  'wheel',
  (e) => {
    if (!S.started) return;
    e.preventDefault();
    cam.dist = Math.min(CAM_LIMITS.distMax, Math.max(CAM_LIMITS.distMin, cam.dist + e.deltaY * 0.012));
  },
  { passive: false },
);

window.addEventListener('keydown', (e) => {
  if (e.target.matches('input,textarea')) return;
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (!S.started) return;
  if (e.key === 'Escape') {
    closeModal();
    closeInventory();
    return;
  }
  if (e.repeat) return;
  // 한글 자판(ㅗ/ㅑ/ㄷ)에서도 동작하도록 code로 확인
  if (e.code === 'KeyI') return toggleInventory();
  if (isModalOpen() || isInventoryOpen()) return;
  if (e.code === 'KeyH') greet();
  if (e.code === 'KeyE' && S.near) S.near.act();
});
window.addEventListener('keyup', (e) => (keys[e.key.toLowerCase()] = false));
window.addEventListener('blur', () => Object.keys(keys).forEach((k) => (keys[k] = false)));

const marker = new THREE.Mesh(
  new THREE.RingGeometry(0.3, 0.42, 28),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }),
);
marker.rotation.x = -Math.PI / 2;
marker.position.y = 0.06;
scene.add(marker);

function markAt(x, z) {
  marker.position.x = x;
  marker.position.z = z;
  marker.material.opacity = 0.9;
  marker.scale.set(1, 1, 1);
}

/** 바닥 클릭 → 이동, 가구/건물 클릭 → 그 상호작용 지점으로 이동 */
function clickWorld(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects([...MAP.surfaces, ...MAP.clickables], false);
  if (!hits.length) return;
  const h = hits[0];
  const hs = h.object.userData.hotspot;
  const pt = hs ? { x: hs.x, z: hs.z } : { x: h.point.x, z: h.point.z };
  player.target = new THREE.Vector3(pt.x, 0, pt.z);
  markAt(pt.x, pt.z);
}

/* ---------- HUD 버튼 ---------- */
$('#ySeg').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b && +b.dataset.y !== S.year) setYear(+b.dataset.y);
});
$('#btnBack').addEventListener('click', () => (S.place ? leaveShop() : backToIntro()));
$('#btnMute').addEventListener('click', () => {
  S.muted = !S.muted;
  renderMuteIcon();
  if (!BGM.ctx && !S.muted) BGM.play(S.year);
  BGM.setMuted(S.muted);
});
$('#btnAct').addEventListener('click', () => S.near && S.near.act());
$('#keys').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.act === 'hello') greet();
  if (b.dataset.act === 'inv') toggleInventory();
});

function greet() {
  player.wave = 1.2;
  say(player, '안녕하세요!');
  const n = nearestNPC(7);
  if (!n) return setTimeout(() => toast('근처에 사람이 없어요'), 400);
  n.target = null;
  n.wait = 2.5;
  n.heading = Math.atan2(player.pos.x - n.pos.x, player.pos.z - n.pos.z);
  setTimeout(() => {
    n.wave = 1;
    say(n, n.staff ? '어서 오세요~' : rnd(YEARS[S.year].greet), false, 3200, n.name);
  }, 800);
}

/* ---------- 레이아웃 ---------- */
function layoutIntroCam() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (S.started) return;
  if (w > 720) camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
  else camera.setViewOffset(w, h, 0, h * 0.2, w, h);
}
function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  resizeRenderer(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (!S.started) layoutIntroCam();
}
window.addEventListener('resize', resize);

/* ---------- 메인 루프 ---------- */
const timers = { chatter: 2, whisper: 3 };
let lastKind = 'street';

/** 가게에서 나오면 방금 나온 가게 정면이 보이도록 카메라를 거리 쪽으로 돌림 */
function onMapChange() {
  if (MAP.kind !== 'street') return;
  const z = player.pos.z;
  cam.theta = z > 0.5 ? Math.PI : z < -0.5 ? 0 : Math.PI / 2;
  cam.phi = CAM_DEFAULT.phi;
  cam.dist = CAM_DEFAULT.dist;
  cam.look.set(player.pos.x, 1.2, player.pos.z);
}
let introRot = 0;
let last = performance.now();

/** 3D 위치 위에 HTML 라벨/말풍선 띄우기 */
function project(x, y, z, el, maxDist = LABEL_MAX_DIST) {
  tmp.set(x, y, z);
  const dist = tmp.distanceTo(camera.position);
  tmp.project(camera);
  const vis = tmp.z < 1 && dist < maxDist && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.2;
  el.style.display = vis ? '' : 'none';
  if (vis)
    el.style.transform = `translate(${(((tmp.x + 1) / 2) * window.innerWidth).toFixed(1)}px,${(((1 - tmp.y) / 2) * window.innerHeight).toFixed(1)}px) translate(-50%,-100%)`;
}
const projectActor = (a, yOff, el) =>
  project(a.group.position.x, a.group.position.y + yOff, a.group.position.z, el);

function keyboardMove() {
  if (isModalOpen() || isInventoryOpen()) return;
  const fx = -Math.sin(cam.theta);
  const fz = -Math.cos(cam.theta);
  const rx = Math.cos(cam.theta);
  const rz = -Math.sin(cam.theta);
  let mx = 0;
  let mz = 0;
  if (keys.w || keys.arrowup) ((mx += fx), (mz += fz));
  if (keys.s || keys.arrowdown) ((mx -= fx), (mz -= fz));
  if (keys.d || keys.arrowright) ((mx += rx), (mz += rz));
  if (keys.a || keys.arrowleft) ((mx -= rx), (mz -= rz));
  if (mx || mz) {
    const l = Math.hypot(mx, mz);
    player.target = new THREE.Vector3(player.pos.x + (mx / l) * 0.6, 0, player.pos.z + (mz / l) * 0.6);
  }
}

function ambient(dt) {
  const Y = YEARS[S.year];
  const now = performance.now();
  timers.chatter -= dt;
  if (timers.chatter <= 0) {
    timers.chatter = TIMERS.chatter[0] + Math.random() * TIMERS.chatter[1];
    const cand = npcs.filter((n) => n.pos.distanceTo(player.pos) < 22 && now > n.bubbleUntil);
    if (cand.length) {
      const n = rnd(cand);
      say(n, rnd(MAP.chatter || Y.chatter), false, 3600, n.name);
    }
  }
  timers.whisper -= dt;
  if (timers.whisper <= 0) {
    timers.whisper = TIMERS.whisper;
    const line = whisperLine();
    const near = npcs.filter((n) => !n.staff && n.pos.distanceTo(player.pos) < 6.5 && now > n.bubbleUntil);
    if (line && near.length && Math.random() < 0.7) {
      const n = rnd(near);
      n.heading = Math.atan2(player.pos.x - n.pos.x, player.pos.z - n.pos.z);
      say(n, line, true, 3400, '수군수군');
    }
  }
}

/** 거리에서 카메라가 건물 안으로 들어가면 거리 쪽으로 당김 (건물 정면 |z| = FRONT_Z) */
function keepCameraOutOfBuildings() {
  const lim = FRONT_Z - 0.4;
  const p = camera.position;
  const inCross = Math.abs(p.x) < 4.4 && Math.abs(cam.look.x) < 4.4;
  const inEast = p.x > 34;
  if (inCross && Math.abs(p.z) > 17.2) {
    // 골목 끝 영화관·아파트 벽 안으로 카메라가 들어가지 않게
    const dz0 = p.z - cam.look.z;
    if (Math.abs(dz0) > 1e-3) {
      const t0 = (Math.sign(p.z) * 17.2 - cam.look.z) / dz0;
      if (t0 > 0 && t0 < 1) {
        p.x = cam.look.x + (p.x - cam.look.x) * t0;
        p.z = cam.look.z + dz0 * t0;
        p.y = cam.look.y + (p.y - cam.look.y) * t0 + (1 - t0) * 3;
      }
    }
    return;
  }
  if (Math.abs(p.z) <= lim || inCross || inEast) return;
  const dz = p.z - cam.look.z;
  if (Math.abs(dz) < 1e-3) return;
  const t = (Math.sign(p.z) * lim - cam.look.z) / dz;
  if (t > 0 && t < 1) {
    p.x = cam.look.x + (p.x - cam.look.x) * t;
    p.z = cam.look.z + dz * t;
    p.y = cam.look.y + (p.y - cam.look.y) * t + (1 - t) * 3; // 가까워진 만큼 조금 위에서
  }
}

/** 가장 가까운 상호작용 지점 → 하단 버튼 */
function nearHotspot() {
  let near = null;
  let nd = Infinity;
  for (const h of MAP.hotspots) {
    const dd = Math.hypot(h.x - player.pos.x, h.z - player.pos.z);
    if (dd < (h.r || HOTSPOT_R) && dd < nd) {
      nd = dd;
      near = h;
    }
  }
  if (near !== S.near) {
    S.near = near;
    $('#prompt').hidden = !near;
    if (near) {
      $('#promptTxt').textContent = near.label;
      $('#btnAct').innerHTML = `<kbd>E</kbd>${near.verb || '하기'}`;
    }
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (MAP.kind !== lastKind) {
    lastKind = MAP.kind;
    onMapChange();
  }
  if (S.started) {
    keyboardMove();
    stepActor(player, dt);
    for (const n of npcs) {
      wanderNPC(n, dt);
      stepActor(n, dt);
    }
    ambient(dt);
    nearHotspot();
    if (MAP.camera) {
      const k = Math.min(1, dt * 5);
      cam.theta += (MAP.camera.theta - cam.theta) * k;
      cam.phi += (MAP.camera.phi - cam.phi) * k;
    }
    cam.look.lerp(tmp.set(player.pos.x, MAP.camera ? 1.2 : LOOK_Y, player.pos.z), Math.min(1, dt * 6));
    const dist = MAP.camera ? Math.min(cam.dist, MAP.camera.dist) : cam.dist;
    camera.position.set(
      cam.look.x + dist * Math.sin(cam.phi) * Math.sin(cam.theta),
      cam.look.y + dist * Math.cos(cam.phi),
      cam.look.z + dist * Math.sin(cam.phi) * Math.cos(cam.theta),
    );
    if (MAP.kind === 'street') keepCameraOutOfBuildings();
    camera.lookAt(cam.look);
    projectActor(player, 2.15, player.tag);
    // 실내 상호작용 이름표 + 바닥 링 깜빡임
    const pulse = 0.55 + Math.sin(now / 300) * 0.3;
    for (const h of MAP.hotspots) {
      if (h.marker) h.marker.material.opacity = h === S.near ? 1 : pulse;
      if (h.el) {
        if (h === S.near) h.el.style.display = 'none';
        else project(h.x, 1.9, h.z, h.el, 30);
      }
    }
  } else {
    // 온보딩: 아바타가 천천히 좌우로 돌며 미리보기
    introRot += dt * 0.5;
    player.pos.set(INTRO_SPOT.x, 0, INTRO_SPOT.z);
    player.target = null;
    stepActor(player, dt);
    player.group.rotation.y = Math.sin(introRot) * 0.6;
    for (const n of npcs) {
      wanderNPC(n, dt, 14);
      stepActor(n, dt);
    }
    const cd = camera.aspect < 0.8 ? 8 : 5.8;
    camera.position.set(INTRO_SPOT.x + Math.sin(0.35) * cd, 2.1, INTRO_SPOT.z + Math.cos(0.35) * cd);
    camera.lookAt(INTRO_SPOT.x, 1.05, INTRO_SPOT.z);
    cam.look.set(INTRO_SPOT.x, 0, INTRO_SPOT.z);
  }

  if (marker.material.opacity > 0) {
    marker.material.opacity = Math.max(0, marker.material.opacity - dt * 1.2);
    marker.scale.multiplyScalar(1 + dt * 0.6);
  }
  const t = performance.now();
  for (const a of [player, ...npcs])
    if (a.bubble) {
      if (t > a.bubbleUntil) {
        a.bubble.remove();
        a.bubble = null;
      } else projectActor(a, a.me ? 2.55 : 2.2, a.bubble);
    }

  const off = sun.userData.offset || [30, 45, 20];
  sun.target.position.set(cam.look.x, 0, cam.look.z);
  sun.position.set(cam.look.x + off[0], off[1], cam.look.z + off[2]);
  composer.render();
  requestAnimationFrame(frame);
}

/** 폰트가 늦게 도착했을 때 간판을 다시 그림 */
export function rebuildStreet() {
  if (MAP.kind === 'street') buildYear(S.year, { onEnter });
}

/* ---------- 시작 ---------- */
export function boot() {
  renderMuteIcon();
  initIntro({ onYear: (y) => setYear(y, true), onStart: startGame });
  setYear(S.year, true);
  refreshIntro();
  resize();
  requestAnimationFrame(frame);
  // 개발 모드 전용 디버그 핸들 (콘솔에서 __nyears.enter('pcbang') 등)
  if (import.meta.env.DEV)
    window.__nyears = {
      S,
      MAP,
      player,
      setYear,
      enter: (k, p) => enterShop(k, { x: player.pos.x, z: player.pos.z }, true, p),
      leave: () => leaveShop(true),
      cam,
      blocked,
      startGame,
    };
}
