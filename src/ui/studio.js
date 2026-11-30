import { THREE } from '../core/engine.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildAvatar } from '../actors/avatar.js';

/*
 * 아바타 미리보기 전용 작은 렌더러 (인벤토리 화면 + 셀프 사진관 촬영).
 * 메인 씬과 분리되어 있어서 배경 없이 내 모습만 그림.
 */
const canvas = document.getElementById('studio');
const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
r.outputColorSpace = THREE.SRGBColorSpace;
r.toneMapping = THREE.ACESFilmicToneMapping;
r.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const sc = new THREE.Scene();
sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
sc.environmentIntensity = 0.5;
sc.add(new THREE.HemisphereLight(0xffffff, 0xb7a98c, 1.2));
const key = new THREE.DirectionalLight(0xfff4e0, 2.2);
key.position.set(2, 4, 5);
sc.add(key);
const base = new THREE.Mesh(
  new THREE.CylinderGeometry(0.75, 0.8, 0.1, 32),
  new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.6 }),
);
base.position.y = -0.05;
sc.add(base);

const cam = new THREE.PerspectiveCamera(28, 0.75, 0.1, 50);
cam.position.set(0, 1.15, 6.4);
cam.lookAt(0, 0.95, 0);

let avatar = null;

export function setStudioAvatar(outfit, gender, hair) {
  if (avatar) {
    sc.remove(avatar);
    avatar.traverse((o) => o.geometry && o.geometry.dispose());
  }
  avatar = buildAvatar(outfit, gender, hair);
  sc.add(avatar);
}

export function sizeStudio(w, h) {
  r.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}

/** pose: 'stand' | 'wave' | 'peace'(양팔 들기) */
export function renderStudio({ rotY = 0, bg = null, pose = 'stand' } = {}) {
  if (!avatar) return;
  avatar.rotation.y = rotY;
  const p = avatar.userData.p;
  p.armR.rotation.z = pose === 'stand' ? 0.12 : 2.5;
  p.armL.rotation.z = pose === 'peace' ? -2.5 : -0.12;
  p.head.rotation.z = pose === 'peace' ? 0.15 : 0;
  sc.background = bg ? new THREE.Color(bg) : null;
  base.visible = !bg;
  r.render(sc, cam);
}

/** 현재 아바타를 사진으로 (data URL) */
export function snapshot(opts) {
  renderStudio(opts);
  return canvas.toDataURL('image/jpeg', 0.9);
}
