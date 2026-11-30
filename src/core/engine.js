import * as THREE from 'three';

/*
 * 렌더러/씬/카메라/조명과 메시 헬퍼.
 * 프로토타입(three r128)과 같은 색감을 유지하려고 색 관리를 끄고 선형 출력으로 둠.
 * 조명 세기는 r155+ 물리 기반 단위라 PI를 곱해 예전 밝기와 맞춤 (setLights 참고).
 */
THREE.ColorManagement.enabled = false;

export const canvas = document.getElementById('c');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

export const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe2e8, 40, 150);

export const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);

export const hemi = new THREE.HemisphereLight(0xffffff, 0xb7a98c, 0.6 * Math.PI);
scene.add(hemi);

export const sun = new THREE.DirectionalLight(0xffffff, Math.PI);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 40, bottom: -40, near: 1, far: 160 });
sun.shadow.bias = -0.0005;
scene.add(sun);
scene.add(sun.target);

/** 연도별 조명 적용 (값은 r128 기준 세기) */
export function setLights({ sky, sun: sunColor, sunIntensity, hemi: hemiIntensity, sunPos }) {
  scene.background = new THREE.Color(sky);
  scene.fog.color.setHex(sky);
  sun.color.setHex(sunColor);
  sun.intensity = sunIntensity * Math.PI;
  hemi.intensity = hemiIntensity * Math.PI;
  sun.userData.offset = sunPos;
}

const matCache = {};
/** 같은 색 Lambert 재질 공유 */
export const mat = (c, opts) => {
  const k = c + (opts ? JSON.stringify(opts) : '');
  return (
    matCache[k] || (matCache[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opts || {})))
  );
};

export function mesh(geo, m, x = 0, y = 0, z = 0, shadow = true) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  if (shadow) {
    o.castShadow = true;
    o.receiveShadow = true;
  }
  return o;
}

/** 그룹 안의 지오메트리/캔버스 텍스처 해제 (공유 재질은 유지) */
export function disposeTree(obj, keepMaps = []) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material && o.material.map && !keepMaps.includes(o.material.map)) o.material.map.dispose();
  });
}

export { THREE };
