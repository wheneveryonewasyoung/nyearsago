import { THREE, mesh, mat } from '../core/engine.js';
import { texCanvas, SIGN_FONT } from '../world/textures.js';

/*
 * 실내 가구 키트. 방 하나는 앞(+z, 카메라 쪽)이 트인 디오라마 형태.
 *   뒷벽 z = −d/2, 옆벽 x = ±w/2, 바닥 y = 0, 벽 높이 WALL_H
 * 모든 가구는 정면이 +z(카메라 쪽). solid 가구는 colliders에 자동 등록.
 */
export const WALL_H = 4;

function screenTex(lines, bg = '#101418', fg = '#ffffff') {
  const tex = texCanvas(512, 288, () => {});
  const draw = (ls, b = bg, f = fg) => {
    const c = tex.image;
    const g = c.getContext('2d');
    g.fillStyle = b;
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = f;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    ls.forEach((t, i) => {
      const size = i === 0 ? 54 : 32;
      g.font = `${size}px ${SIGN_FONT}`;
      let s = size;
      while (g.measureText(t).width > c.width * 0.9 && s > 18) {
        s -= 3;
        g.font = `${s}px ${SIGN_FONT}`;
      }
      g.fillText(t, c.width / 2, c.height / 2 + (i - (ls.length - 1) / 2) * 62);
    });
    tex.needsUpdate = true;
  };
  draw(lines);
  return { tex, draw };
}

function checkerTex(a, b) {
  const t = texCanvas(128, 128, (g) => {
    g.fillStyle = a;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = b;
    g.fillRect(0, 0, 64, 64);
    g.fillRect(64, 64, 64, 64);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function makeKit(g, colliders, { w, d }) {
  const add = (o) => (g.add(o), o);
  const solid = (x, z, sw, sd) =>
    colliders.push({ x0: x - sw / 2, x1: x + sw / 2, z0: z - sd / 2, z1: z + sd / 2 });
  const backZ = -d / 2;

  const kit = {
    w,
    d,
    backZ,
    /** 바닥 + 뒷벽 + 옆벽. 반환: 바닥 메시(클릭 이동용) */
    room({ floor = ['#e8e3d8', '#dcd5c7'], wall = 0xf1ece2, trim = 0x8d8579 } = {}) {
      const ft = checkerTex(floor[0], floor[1]);
      ft.repeat.set(w / 1.6, d / 1.6);
      const fl = add(
        mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: ft }), 0, 0, 0),
      );
      fl.rotation.x = -Math.PI / 2;
      fl.castShadow = false;
      add(mesh(new THREE.BoxGeometry(w + 0.4, WALL_H, 0.2), mat(wall), 0, WALL_H / 2, backZ - 0.1));
      [-1, 1].forEach((s) =>
        add(mesh(new THREE.BoxGeometry(0.2, WALL_H, d), mat(wall), s * (w / 2 + 0.1), WALL_H / 2, 0)),
      );
      add(mesh(new THREE.BoxGeometry(w, 0.18, 0.05), mat(trim), 0, 0.09, backZ + 0.02));
      [-1, 1].forEach((s) =>
        add(mesh(new THREE.BoxGeometry(0.05, 0.18, d), mat(trim), s * (w / 2 - 0.02), 0.09, 0)),
      );
      add(mesh(new THREE.BoxGeometry(w + 0.4, 0.12, 0.3), mat(trim), 0, 0.06, d / 2 + 0.15)); // 문턱
      return fl;
    },
    box(bw, bh, bd, color, x, y, z, { block = true, emissive = 0, ei = 0.6 } = {}) {
      const m = add(
        mesh(
          new THREE.BoxGeometry(bw, bh, bd),
          emissive ? new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity: ei }) : mat(color),
          x,
          y,
          z,
        ),
      );
      if (block) solid(x, z, bw, bd);
      return m;
    },
    /** 뒷벽 간판 */
    wallSign(text, bg, fg, x, y, sw = 4, sh = 0.7) {
      const t = texCanvas(512, 96, (c) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, 512, 96);
        // 밝은 배경 간판은 흰 벽과 섞이지 않게 테두리
        let hx = String(bg).replace('#', '');
        if (hx.length === 3) hx = [...hx].map((ch) => ch + ch).join('');
        const lum = parseInt(hx.slice(0, 6), 16) || 0;
        if (((lum >> 16) & 255) + ((lum >> 8) & 255) + (lum & 255) > 600) {
          c.strokeStyle = 'rgba(0,0,0,0.18)';
          c.lineWidth = 6;
          c.strokeRect(3, 3, 506, 90);
        }
        c.fillStyle = fg;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        let s = 64;
        c.font = `${s}px ${SIGN_FONT}`;
        while (c.measureText(text).width > 480 && s > 20) c.font = `${(s -= 3)}px ${SIGN_FONT}`;
        c.fillText(text, 256, 52);
      });
      const m = add(
        new THREE.Mesh(
          new THREE.PlaneGeometry(sw, sh),
          new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false }),
        ),
      );
      m.position.set(x, y, backZ + 0.02);
      return m;
    },
    /** 진열대: goods 색으로 상품 3단 */
    shelf(
      x,
      z,
      sw = 2.6,
      { color = 0xe6e0d4, goods = [0xe85d4a, 0xf2c230, 0x4a90d9, 0x6cbf6a, 0xb57edc], h = 1.9 } = {},
    ) {
      const m = kit.box(sw, h, 0.6, color, x, h / 2, z);
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < Math.floor(sw / 0.32); i++)
          add(
            mesh(
              new THREE.BoxGeometry(0.22, 0.3, 0.1),
              mat(goods[(i + r * 2) % goods.length]),
              x - sw / 2 + 0.25 + i * 0.32,
              0.45 + r * 0.55,
              z + 0.31,
              false,
            ),
          );
      return m;
    },
    /** 냉장고 (앞면 유리 + 병) */
    fridge(x, z, fw = 3, { light = 0xd8f0ff } = {}) {
      const m = kit.box(fw, 2.3, 0.8, 0xdfe3e6, x, 1.15, z);
      const gl = add(
        mesh(
          new THREE.PlaneGeometry(fw - 0.2, 2),
          new THREE.MeshLambertMaterial({
            color: light,
            emissive: light,
            emissiveIntensity: 0.25,
            transparent: true,
            opacity: 0.28,
            depthWrite: false,
          }),
          x,
          1.15,
          z + 0.41,
          false,
        ),
      );
      gl.castShadow = false;
      const cols = [0xe85d4a, 0x4a90d9, 0xf2c230, 0x6cbf6a, 0xffffff];
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < Math.floor(fw / 0.28); i++)
          add(
            mesh(
              new THREE.CylinderGeometry(0.06, 0.06, 0.32, 8),
              mat(cols[(i + r) % cols.length]),
              x - fw / 2 + 0.25 + i * 0.28,
              0.45 + r * 0.6,
              z + 0.25,
              false,
            ),
          );
      return m;
    },
    counter(x, z, cw = 2.6, { color = 0x8a6b4a, top = 0xf2ede4, register = true } = {}) {
      const m = kit.box(cw, 1.05, 0.8, color, x, 0.52, z);
      add(mesh(new THREE.BoxGeometry(cw + 0.1, 0.06, 0.9), mat(top), x, 1.08, z));
      if (register)
        add(mesh(new THREE.BoxGeometry(0.45, 0.3, 0.35), mat(0x2b2b2b), x + cw / 2 - 0.4, 1.26, z));
      return m;
    },
    table(x, z, tw = 1.2, td = 0.8, color = 0xb08a64) {
      const m = kit.box(tw, 0.75, td, color, x, 0.375, z);
      return m;
    },
    sofa(x, z, sw = 3, color = 0x7a3b5a, { rotY = 0 } = {}) {
      const grp = add(new THREE.Group());
      grp.position.set(x, 0, z);
      grp.rotation.y = rotY;
      grp.add(mesh(new THREE.BoxGeometry(sw, 0.45, 0.8), mat(color), 0, 0.22, 0));
      grp.add(mesh(new THREE.BoxGeometry(sw, 0.6, 0.2), mat(color), 0, 0.6, -0.35));
      const rot = Math.abs(Math.sin(rotY)) > 0.5;
      solid(x, z, rot ? 0.8 : sw, rot ? sw : 0.8);
      return grp;
    },
    /** 화면 (노래방 TV, 칠판 등). 반환 { mesh, draw(lines, bg, fg) } */
    screen(x, y, z, sw, sh, lines, { bg, fg, frame = 0x1b1b1b, glow = true } = {}) {
      add(mesh(new THREE.BoxGeometry(sw + 0.15, sh + 0.15, 0.08), mat(frame), x, y, z - 0.03, false));
      const s = screenTex(lines, bg, fg);
      const m = add(
        new THREE.Mesh(
          new THREE.PlaneGeometry(sw, sh),
          glow ? new THREE.MeshBasicMaterial({ map: s.tex }) : new THREE.MeshLambertMaterial({ map: s.tex }),
        ),
      );
      m.position.set(x, y, z + 0.02);
      return { mesh: m, draw: s.draw };
    },
    /** 오락실 기계 */
    machine(x, z, color = 0x3b4cc0, screenColor = 0x7cf3ff) {
      const m = kit.box(1.1, 1.9, 0.9, color, x, 0.95, z);
      const s = add(
        mesh(
          new THREE.PlaneGeometry(0.8, 0.6),
          new THREE.MeshBasicMaterial({ color: screenColor }),
          x,
          1.45,
          z + 0.46,
          false,
        ),
      );
      s.castShadow = false;
      add(mesh(new THREE.BoxGeometry(1.1, 0.12, 0.4), mat(0x222222), x, 1.0, z + 0.6, false));
      return m;
    },
    /** 행거 (옷 걸린 봉) */
    rack(x, z, rw = 2.6, colors = [0xf1efe8, 0x2f3d63, 0xc9b38f]) {
      add(mesh(new THREE.BoxGeometry(rw, 0.05, 0.05), mat(0x555555), x, 1.75, z, false));
      [-1, 1].forEach((s) =>
        add(mesh(new THREE.BoxGeometry(0.05, 1.75, 0.05), mat(0x555555), x + (s * rw) / 2, 0.875, z, false)),
      );
      for (let i = 0; i < Math.floor(rw / 0.26); i++)
        add(
          mesh(
            new THREE.BoxGeometry(0.06, 0.9, 0.5),
            mat(colors[i % colors.length]),
            x - rw / 2 + 0.2 + i * 0.26,
            1.25,
            z,
          ),
        );
      solid(x, z, rw, 0.6);
    },
    mirror(x, z, { side = 0 } = {}) {
      const grp = add(new THREE.Group());
      grp.position.set(x, 0, z);
      grp.rotation.y = side ? -side * (Math.PI / 2) : 0;
      grp.add(mesh(new THREE.BoxGeometry(1.1, 2.2, 0.08), mat(0xc9a86a), 0, 1.3, 0));
      grp.add(
        mesh(
          new THREE.PlaneGeometry(0.95, 2.05),
          new THREE.MeshLambertMaterial({ color: 0xcfe0ea, emissive: 0xaecbdc, emissiveIntensity: 0.3 }),
          0,
          1.3,
          0.05,
          false,
        ),
      );
      return grp;
    },
    /** 학교 책상 + 의자 */
    desk(x, z, color = 0xc9a77c) {
      const m = kit.box(0.9, 0.72, 0.6, color, x, 0.36, z);
      add(mesh(new THREE.BoxGeometry(0.5, 0.45, 0.45), mat(0x6b7b8c), x, 0.22, z + 0.55, false));
      return m;
    },
    /** PC 자리 (책상 + 모니터 + 의자) */
    pc(x, z, glowColor = 0x6fb6ff) {
      const m = kit.box(1.3, 0.74, 0.7, 0x2b2d33, x, 0.37, z);
      add(mesh(new THREE.BoxGeometry(0.75, 0.48, 0.05), mat(0x111111), x, 1.05, z - 0.15, false));
      add(
        mesh(
          new THREE.PlaneGeometry(0.68, 0.4),
          new THREE.MeshBasicMaterial({ color: glowColor }),
          x,
          1.05,
          z - 0.12,
          false,
        ),
      );
      add(mesh(new THREE.BoxGeometry(0.55, 0.9, 0.5), mat(0xb3262e), x, 0.45, z + 0.65, false));
      return m;
    },
    kiosk(x, z) {
      const m = kit.box(0.8, 1.8, 0.5, 0xf3f3f3, x, 0.9, z);
      add(
        mesh(
          new THREE.PlaneGeometry(0.6, 0.8),
          new THREE.MeshBasicMaterial({ color: 0x8fd3ff }),
          x,
          1.3,
          z + 0.26,
          false,
        ),
      );
      return m;
    },
    /** 사진 부스 (커튼 달린 상자) */
    booth(x, z, color = 0xffc8dd) {
      const m = kit.box(2, 2.6, 1.8, color, x, 1.3, z);
      add(mesh(new THREE.PlaneGeometry(1.2, 2.1), mat(0x3a2b4a), x, 1.1, z + 0.91, false));
      return m;
    },
    plant(x, z) {
      add(mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.45, 10), mat(0xd7cbb6), x, 0.22, z));
      add(mesh(new THREE.IcosahedronGeometry(0.45, 0), mat(0x6f9a5c, { flatShading: true }), x, 0.85, z));
      solid(x, z, 0.5, 0.5);
    },
    /** 천장 조명 느낌의 빛나는 점 (노래방·오락실) */
    glowDot(x, y, z, color, r = 0.15) {
      const m = add(
        mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color }), x, y, z, false),
      );
      m.castShadow = false;
      return m;
    },
  };
  return kit;
}
