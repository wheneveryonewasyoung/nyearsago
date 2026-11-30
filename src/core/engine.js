import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/*
 * 렌더러 · 씬 · 카메라 · 조명 · 후처리.
 * 1 단위 = 1m. sRGB 색 관리 + ACES 톤매핑 + 환경광(RoomEnvironment) + AO/Bloom 후처리.
 * QUALITY.high=false(모바일 등)면 AO를 끄고 그림자 해상도를 낮춤.
 */
export const canvas = document.getElementById('c');
const isMobile = matchMedia('(pointer: coarse)').matches || window.innerWidth < 720;
export const QUALITY = { high: !isMobile };

export const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  powerPreference: 'high-performance',
});
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, QUALITY.high ? 2 : 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

export const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe2e8, 60, 260);

export const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 700);

// 환경광: 반사·간접광. 연도별 세기는 setLights에서
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

export const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7d66, 0.6);
scene.add(hemi);

export const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.castShadow = true;
const SH = QUALITY.high ? 4096 : 2048;
sun.shadow.mapSize.set(SH, SH);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun);
scene.add(sun.target);

/* ---------- 하늘 (그라데이션 돔) ---------- */
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {
    top: { value: new THREE.Color(0x7fb2e0) },
    horizon: { value: new THREE.Color(0xdfe9ee) },
    glow: { value: new THREE.Color(0xffffff) },
  },
  vertexShader:
    'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader:
    'uniform vec3 top; uniform vec3 horizon; uniform vec3 glow; varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = mix(horizon, top, pow(h,0.5)); c += glow * pow(1.0-h, 8.0) * 0.2; gl_FragColor = vec4(c,1.0); }',
});
export const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat);
sky.renderOrder = -1;
sky.frustumCulled = false;
scene.add(sky);

/**
 * 연도·실내별 조명.
 * { sky: 지평선 색, skyTop?: 하늘 위쪽 색, sun, sunIntensity, hemi, sunPos, exposure?, env?, bloom?, indoor? }
 * sunIntensity·hemi는 0~1 정도의 상대값 (내부에서 실제 세기로 환산)
 */
export function setLights({
  sky: horizon,
  skyTop,
  sun: sunColor,
  sunIntensity,
  hemi: hemiIntensity,
  sunPos,
  exposure = 1,
  env = 0.45,
  bloom: bl = 0.25,
  indoor = false,
}) {
  skyMat.uniforms.horizon.value.setHex(horizon);
  skyMat.uniforms.top.value.setHex(skyTop ?? horizon);
  skyMat.uniforms.glow.value.setHex(sunColor);
  sky.visible = !indoor;
  scene.background = indoor ? new THREE.Color(horizon) : null;
  scene.fog.color.setHex(horizon);
  sun.color.setHex(sunColor);
  sun.intensity = sunIntensity * 4;
  hemi.intensity = hemiIntensity * 1.5;
  hemi.color.setHex(skyTop ?? 0xffffff);
  sun.userData.offset = sunPos;
  renderer.toneMappingExposure = exposure;
  scene.environmentIntensity = env;
  bloomPass.strength = bl;
}

/* ---------- 재질 ---------- */
const matCache = {};
/** 같은 색 PBR 재질 공유. opts: MeshStandardMaterial 옵션 (roughness 기본 0.85) */
export const mat = (c, opts) => {
  const k = c + (opts ? JSON.stringify(opts) : '');
  return (
    matCache[k] ||
    (matCache[k] = new THREE.MeshStandardMaterial(
      Object.assign({ color: c, roughness: 0.85, metalness: 0 }, opts || {}),
    ))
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

/** 그룹 안의 지오메트리/캔버스 텍스처 해제 (공유 재질·공유 텍스처는 유지) */
export function disposeTree(obj) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (!o.material) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (m.userData.shared) continue;
      for (const key of ['map', 'bumpMap', 'roughnessMap', 'emissiveMap'])
        if (m[key] && !m[key].userData.shared) m[key].dispose();
    }
  });
}

/* ---------- 후처리 ---------- */
const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: QUALITY.high ? 4 : 2 });
export const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
if (QUALITY.high) {
  const ao = new GTAOPass(scene, camera, 1, 1);
  ao.blendIntensity = 0.8;
  ao.updateGtaoMaterial({ radius: 0.8, distanceExponent: 1.4, thickness: 1.5, scale: 1 });
  composer.addPass(ao);
}
const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.25, 0.45, 0.92);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

export function resizeRenderer(w, h) {
  renderer.setSize(w, h, false);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);
}

export { THREE };
