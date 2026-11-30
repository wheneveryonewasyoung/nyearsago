import { THREE, renderer, scene, camera, canvas, sun } from './core/engine.js';
import { $, rnd } from './core/utils.js';
import { S, saveProfile } from './core/state.js';
import { YEARS } from './data/years/index.js';
import { KEYS } from './data/buildings.js';
import { walkSurfaces, clickables } from './world/static.js';
import { buildYear, doors } from './world/yearWorld.js';
import { player, npcs, spawnNPCs, stepActor, wanderNPC, say, nearestNPC } from './actors/actors.js';
import { fitInfo, whisperLine } from './systems/fit.js';
import { BGM } from './systems/audio.js';
import { toast, updateFit, updateNowPlaying, renderMuteIcon, renderYearSegs } from './ui/hud.js';
import { closeModal, isModalOpen } from './ui/modal.js';
import { openBuilding } from './ui/buildings.js';
import { showPhone, togglePhone, renderPhone, npcPost } from './ui/phone.js';
import { initIntro, refreshIntro } from './ui/intro.js';

/* ---------- 튜닝 값 ---------- */
const CAM_DEFAULT = { theta: Math.PI / 2, phi: 1.16, dist: 13 };
const CAM_LIMITS = { phiMin: 0.45, phiMax: 1.42, distMin: 5, distMax: 24 };
const PLAYER_START = { x: 8, z: 0 };
const INTRO_SPOT = { x: 0, z: 10 }; // 교차로 북쪽 (NPC 동선과 떨어진 곳)
const DOOR_RADIUS = 3.2;
const LABEL_MAX_DIST = 34;
const TIMERS = { chatter: [2.6, 2.5], whisper: 2.2, feed: [16, 10] }; // [기본, 랜덤 추가] 초

const cam = { ...CAM_DEFAULT, look: new THREE.Vector3() };
const keys = {};
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const tmp = new THREE.Vector3();

/* ---------- 연도 전환 ---------- */
const MISMATCH_TIP = '주변 사람들이 옷차림을 보고 수군거려요. 옷가게에 들러보세요';

export function setYear(y, instant = false) {
  S.year = y;
  renderYearSegs();
  const apply = () => {
    buildYear(y);
    spawnNPCs(y);
    updateFit();
    updateNowPlaying();
    if (!$('#phone').hidden) renderPhone();
    if (isModalOpen()) closeModal();
  };
  saveProfile();
  if (instant) return apply();

  const f = $('#fade');
  f.textContent = y + '년 은행동';
  f.classList.add('on');
  setTimeout(() => {
    apply();
    if (S.started) BGM.play(y);
    setTimeout(() => {
      f.classList.remove('on');
      if (!S.started) return;
      toast(`${y}년 은행동에 도착했어요`);
      if (fitInfo().pct < 100) setTimeout(() => toast(MISMATCH_TIP), 1600);
    }, 350);
  }, 460);
}

/* ---------- 입장/나가기 ---------- */
function startGame() {
  S.started = true;
  saveProfile();
  $('#intro').hidden = true;
  $('#hud').hidden = false;
  camera.clearViewOffset();
  player.tag.textContent = S.nick;
  player.tag.hidden = false;
  player.pos.set(PLAYER_START.x, 0, PLAYER_START.z);
  player.heading = -Math.PI / 2;
  player.group.rotation.y = -Math.PI / 2;
  Object.assign(cam, CAM_DEFAULT);
  cam.look.set(PLAYER_START.x, 1.2, PLAYER_START.z);
  BGM.play(S.year);
  updateFit();
  updateNowPlaying();
  setTimeout(() => ($('#hint').style.opacity = 0), 9000);
  setTimeout(() => {
    toast(`${S.year}년 은행동에 오신 걸 환영해요, ${S.nick}님`);
    if (fitInfo().pct < 100) setTimeout(() => toast(MISMATCH_TIP), 1800);
  }, 300);
}

function backToIntro() {
  S.started = false;
  showPhone(false);
  closeModal();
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
  cam.theta -= dx * 0.006;
  cam.phi = Math.min(CAM_LIMITS.phiMax, Math.max(CAM_LIMITS.phiMin, cam.phi - dy * 0.005));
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
  keys[e.key.toLowerCase()] = true;
  if (e.key === 'Escape') {
    closeModal();
    showPhone(false);
  }
  if (e.key.toLowerCase() === 'e' && S.near && !isModalOpen()) openBuilding(S.near);
});
window.addEventListener('keyup', (e) => (keys[e.key.toLowerCase()] = false));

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

/** 바닥 클릭 → 이동, 건물 클릭 → 문 앞으로 이동 */
function clickWorld(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects([...walkSurfaces, ...clickables], false);
  if (!hits.length) return;
  const h = hits[0];
  const key = h.object.userData.key;
  const pt = key && doors[key] ? doors[key] : { x: h.point.x, z: h.point.z };
  player.target = new THREE.Vector3(pt.x, 0, pt.z);
  markAt(pt.x, pt.z);
}

/* ---------- HUD 버튼 ---------- */
$('#ySeg').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b && +b.dataset.y !== S.year) setYear(+b.dataset.y);
});
$('#btnBack').addEventListener('click', backToIntro);
$('#btnMute').addEventListener('click', () => {
  S.muted = !S.muted;
  renderMuteIcon();
  if (!BGM.ctx && !S.muted) BGM.play(S.year);
  BGM.setMuted(S.muted);
});
$('#btnEnter').addEventListener('click', () => S.near && openBuilding(S.near));
$('#bar').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const act = b.dataset.act;
  if (act === 'phone') togglePhone(S.unread ? 'sns' : 'home');
  if (act === 'fit') {
    S.phoneView = 'trend';
    showPhone(true);
  }
  if (act === 'hello') greet();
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
    say(n, rnd(YEARS[S.year].greet), false, 3200, n.name);
  }, 800);
}

/* ---------- 레이아웃 ---------- */
function layoutIntroCam() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (S.started) return;
  if (w > 720) camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
  else camera.setViewOffset(w, h, 0, h * 0.24, w, h);
}
function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (!S.started) layoutIntroCam();
}
window.addEventListener('resize', resize);

/* ---------- 메인 루프 ---------- */
const timers = { chatter: 2, whisper: 3, feed: 14 };
let introRot = 0;
let last = performance.now();

/** 3D 위치 위에 HTML 라벨/말풍선 띄우기 */
function project(obj, yOff, el) {
  tmp.set(obj.position.x, obj.position.y + yOff, obj.position.z);
  const dist = tmp.distanceTo(camera.position);
  tmp.project(camera);
  const vis = tmp.z < 1 && dist < LABEL_MAX_DIST && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.2;
  el.style.display = vis ? '' : 'none';
  if (vis)
    el.style.transform = `translate(${(((tmp.x + 1) / 2) * window.innerWidth).toFixed(1)}px,${(((1 - tmp.y) / 2) * window.innerHeight).toFixed(1)}px) translate(-50%,-100%)`;
}

function keyboardMove() {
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
      say(n, rnd(Y.chatter), false, 3600, n.name);
    }
  }
  timers.whisper -= dt;
  if (timers.whisper <= 0) {
    timers.whisper = TIMERS.whisper;
    const line = whisperLine();
    const near = npcs.filter((n) => n.pos.distanceTo(player.pos) < 6.5 && now > n.bubbleUntil);
    if (line && near.length && Math.random() < 0.7) {
      const n = rnd(near);
      n.heading = Math.atan2(player.pos.x - n.pos.x, player.pos.z - n.pos.z);
      say(n, line, true, 3400, '수군수군');
    }
  }
  timers.feed -= dt;
  if (timers.feed <= 0) {
    timers.feed = TIMERS.feed[0] + Math.random() * TIMERS.feed[1];
    npcPost();
  }
}

function nearDoor() {
  let near = null;
  let nd = DOOR_RADIUS;
  for (const k in doors) {
    const d = doors[k];
    const dd = Math.hypot(d.x - player.pos.x, d.z - player.pos.z);
    if (dd < nd) {
      nd = dd;
      near = k;
    }
  }
  if (near !== S.near) {
    S.near = near;
    $('#prompt').hidden = !near;
    if (near) $('#promptTxt').textContent = `${KEYS[near].n} (${KEYS[near].full})`;
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (S.started) {
    keyboardMove();
    stepActor(player, dt);
    for (const n of npcs) {
      wanderNPC(n, dt);
      n.phone = n.idle;
      stepActor(n, dt);
    }
    ambient(dt);
    nearDoor();
    cam.look.lerp(tmp.set(player.pos.x, 1.2, player.pos.z), Math.min(1, dt * 6));
    camera.position.set(
      cam.look.x + cam.dist * Math.sin(cam.phi) * Math.sin(cam.theta),
      cam.look.y + cam.dist * Math.cos(cam.phi),
      cam.look.z + cam.dist * Math.sin(cam.phi) * Math.cos(cam.theta),
    );
    camera.lookAt(cam.look);
    project(player.group, 2.15, player.tag);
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
      } else project(a.group, a.me ? 2.55 : 2.2, a.bubble);
    }

  const off = sun.userData.offset || [30, 45, 20];
  sun.target.position.set(cam.look.x, 0, cam.look.z);
  sun.position.set(cam.look.x + off[0], off[1], cam.look.z + off[2]);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

/* ---------- 시작 ---------- */
export function boot() {
  renderMuteIcon();
  initIntro({ onYear: (y) => setYear(y, true), onStart: startGame });
  setYear(S.year, true);
  refreshIntro();
  resize();
  requestAnimationFrame(frame);
}
