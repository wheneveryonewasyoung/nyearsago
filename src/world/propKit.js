import { THREE } from '../core/engine.js';
import { signTex } from './textures.js';

/*
 * 거리 소품 공용 도구. 실제 소품은 연도 폴더(src/years/<연도>/props.js)에 있음.
 */
/** 지나갈 수 없는 영역 추가 */
export const solid = (cols, x, z, w, d) =>
  cols.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
/** 글자 판 (현수막·안내판) */
export const signBoard = (text, bg, fg, w, h) =>
  new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: signTex(text, bg, fg, { style: 'flat' }),
      side: THREE.DoubleSide,
      roughness: 0.7,
    }),
  );
