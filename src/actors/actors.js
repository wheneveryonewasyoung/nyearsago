import { THREE, scene } from '../core/engine.js';
import { esc, rnd } from '../core/utils.js';
import { YEARS } from '../data/years/index.js';
import { DEFAULT_OUTFIT, getItem } from '../data/items.js';
import { MAP } from '../world/map.js';
import { STREET_WANDER } from '../world/static.js';
import { buildAvatar, HAIRS } from './avatar.js';

/*
 * 액터 = 플레이어 또는 NPC. { group, pos, target, heading, speed, outfit, bubble ... }
 * 멀티플레이어를 붙일 때 다른 접속자도 같은 액터로 만들고 pos/target만 서버에서 받아오면 됨.
 */

const labels = document.getElementById('labels');
const NPC_COUNT = 14;

export function makeActor(outfit, gender, hair, name, me = false) {
  const a = {
    outfit,
    gender,
    hair,
    name,
    me,
    pos: new THREE.Vector3(),
    target: null,
    speed: me ? 4.6 : 1.1 + Math.random() * 0.7,
    walkT: Math.random() * 6,
    wait: Math.random() * 3,
    heading: 0,
    bubble: null,
    bubbleUntil: 0,
    wave: 0,
    phone: false,
    idle: false,
  };
  a.group = buildAvatar(outfit, gender, hair);
  scene.add(a.group);
  if (me) {
    a.tag = document.createElement('div');
    a.tag.className = 'tag me';
    labels.appendChild(a.tag);
  }
  return a;
}

/** 옷을 바꾼 뒤 3D 모델 다시 만들기 */
export function rebuildActor(a) {
  const old = a.group;
  a.group = buildAvatar(a.outfit, a.gender, a.hair);
  a.group.position.copy(old.position);
  a.group.rotation.y = old.rotation.y;
  a.group.visible = old.visible;
  scene.remove(old);
  old.traverse((o) => o.geometry && o.geometry.dispose());
  scene.add(a.group);
}

export function removeActor(a) {
  scene.remove(a.group);
  a.group.traverse((o) => o.geometry && o.geometry.dispose());
  if (a.bubble) a.bubble.remove();
  if (a.tag) a.tag.remove();
}

export function setActorVisible(a, v) {
  a.group.visible = v;
  if (!v && a.bubble) {
    a.bubble.remove();
    a.bubble = null;
  }
}

/** 말풍선. whisper=true면 어두운 '수군수군' 스타일 */
export function say(a, text, whisper = false, dur = 3400, small = '') {
  if (!a.bubble) {
    a.bubble = document.createElement('div');
    labels.appendChild(a.bubble);
  }
  a.bubble.className = 'bub' + (whisper ? ' w' : '');
  a.bubble.innerHTML = (small ? '<small>' + esc(small) + '</small>' : '') + esc(text);
  a.bubble.style.animation = 'none';
  void a.bubble.offsetWidth;
  a.bubble.style.animation = '';
  a.bubbleUntil = performance.now() + dur;
}

export const player = makeActor({ ...DEFAULT_OUTFIT }, 'm', HAIRS[0], '', true);
player.tag.hidden = true;

/** 지금 맵에 있는 NPC (배열 자체는 유지하고 내용만 바꿈) */
export const npcs = [];

const genderFor = (lk) =>
  getItem('bottom', lk.bottom).s === 'skirt' ? 'f' : Math.random() < 0.5 ? 'f' : 'm';

/** 맵용 NPC 하나 추가 (실내 직원·손님 등) */
export function addNPC(lk, { x = 0, z = 0, heading = 0, idle = false, name = '', staff = false } = {}) {
  const a = makeActor({ ...lk }, genderFor(lk), rnd(HAIRS), name);
  a.pos.set(x, 0, z);
  a.heading = heading;
  a.group.rotation.y = heading;
  a.group.position.copy(a.pos);
  a.idle = idle;
  a.staff = staff;
  npcs.push(a);
  return a;
}

export function clearNPCs() {
  npcs.forEach(removeActor);
  npcs.length = 0;
}

export function spawnStreetNPCs(year) {
  clearNPCs();
  const Y = YEARS[year];
  const W = STREET_WANDER;
  for (let i = 0; i < NPC_COUNT; i++) {
    const a = addNPC(Y.npcLooks[i % Y.npcLooks.length], {
      x: W.x0 + Math.random() * (W.x1 - W.x0),
      z: W.z0 + Math.random() * (W.z1 - W.z0),
      heading: Math.random() * 6.28,
      idle: i % 6 === 0, // 제자리에서 폰 보는 NPC
      name: Y.names[i % Y.names.length],
    });
    a.phone = a.idle;
  }
}

export function nearestNPC(r) {
  let best = null;
  let bd = r;
  for (const n of npcs) {
    const d = n.pos.distanceTo(player.pos);
    if (d < bd) {
      bd = d;
      best = n;
    }
  }
  return best;
}

/* ---------- 이동/충돌 (현재 MAP 기준) ---------- */
export function blocked(x, z) {
  const b = MAP.bounds;
  if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) return true;
  for (const c of MAP.colliders)
    if (x > c.x0 - 0.35 && x < c.x1 + 0.35 && z > c.z0 - 0.35 && z < c.z1 + 0.35) return true;
  return false;
}

/** 한 프레임 이동 + 걷기/손 흔들기 애니메이션 */
export function stepActor(a, dt) {
  let moving = false;
  if (a.target) {
    const dx = a.target.x - a.pos.x;
    const dz = a.target.z - a.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.12) a.target = null;
    else {
      const s = Math.min(dist, a.speed * dt);
      const nx = a.pos.x + (dx / dist) * s;
      const nz = a.pos.z + (dz / dist) * s;
      // 이미 충돌 영역 안에 서 있으면(가구 바로 옆에서 시작 등) 빠져나갈 수 있게 충돌 검사를 건너뜀
      if (!blocked(nx, nz) || blocked(a.pos.x, a.pos.z)) {
        a.pos.x = nx;
        a.pos.z = nz;
      } else if (!blocked(nx, a.pos.z)) a.pos.x = nx;
      else if (!blocked(a.pos.x, nz)) a.pos.z = nz;
      else a.target = null;
      a.heading = Math.atan2(dx, dz);
      moving = true;
    }
  }
  a.moving = moving;

  const g = a.group;
  const p = g.userData.p;
  g.position.copy(a.pos);
  let dr = a.heading - g.rotation.y;
  dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  g.rotation.y += dr * Math.min(1, dt * 10);

  if (moving) a.walkT += dt * (a.me ? 10 : 7);
  const sw = moving ? Math.sin(a.walkT) : 0;
  const k = Math.min(1, dt * 12);
  p.legL.rotation.x += (sw * 0.6 - p.legL.rotation.x) * k;
  p.legR.rotation.x += (-sw * 0.6 - p.legR.rotation.x) * k;
  p.armL.rotation.x += (-sw * 0.5 - p.armL.rotation.x) * k;
  if (a.wave > 0) {
    a.wave -= dt;
    p.armR.rotation.z = 2.6 + Math.sin(a.wave * 14) * 0.3;
    p.armR.rotation.x = 0;
  } else {
    p.armR.rotation.x += (sw * 0.5 - p.armR.rotation.x) * k;
    p.armR.rotation.z += (0.12 - p.armR.rotation.z) * k;
  }
  p.body.position.y = moving ? Math.abs(Math.sin(a.walkT)) * 0.05 : 0;
  p.head.rotation.x = a.phone ? 0.35 : 0;
}

/** NPC 배회: 목적지가 없으면 잠깐 쉬었다가 MAP.wander 영역 안 아무 곳으로 */
export function wanderNPC(n, dt, range = 18) {
  if (n.target || n.idle) return;
  n.wait -= dt;
  if (n.wait > 0) return;
  const W = MAP.wander;
  let tx;
  let tz;
  let tries = 0;
  do {
    tx = Math.min(W.x1, Math.max(W.x0, n.pos.x + (Math.random() - 0.5) * range));
    tz = W.z0 + Math.random() * (W.z1 - W.z0);
    tries++;
  } while (blocked(tx, tz) && tries < 8);
  if (!blocked(tx, tz)) n.target = new THREE.Vector3(tx, 0, tz);
  n.wait = 1 + Math.random() * 4;
}
