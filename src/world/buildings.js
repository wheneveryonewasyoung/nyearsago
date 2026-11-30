import { THREE, mesh, mat } from '../core/engine.js';
import {
  facadeMaterial,
  uvMeters,
  texCanvas,
  signTex,
  verticalSignTex,
  windowLetterTex,
} from './textures.js';
import { addPoster } from './posters.js';

/*
 * 한국 상가 건물 1채 (근린생활시설 느낌).
 *   1층: 안쪽으로 들어간 통유리 상가 + 양옆 기둥 + 셔터함 + 가로 간판
 *   2층~: 층마다 창(띠창/개별창) · 층 구분 띠 · 시트지 글씨 · 에어컨 실외기
 *   옆: 세로 돌출간판 / 옥상: 난간 · 물탱크 · 옥상 광고판
 * 로컬 좌표에서 정면은 −z. 남쪽 건물은 그룹을 180° 돌려 씀.
 * 건물 "모양"은 슬롯마다 고정이고(같은 건물), 간판·세입자·재질(리모델링)만 연도별로 바뀜.
 */
export const DEPTH = 12;
export const GROUND_H = 4.2;
export const FLOOR_H = 3.3;

const glassDark = mat(0x2a3640, { roughness: 0.06, metalness: 0.7 });
glassDark.userData.shared = true;
const frameAlu = mat(0x9aa0a4, { roughness: 0.35, metalness: 0.8 });
const frameDark = mat(0x34383b, { roughness: 0.4, metalness: 0.6 });
const metalGray = mat(0x7d8286, { roughness: 0.45, metalness: 0.6 });
const coreMat = mat(0x6f6a63, { roughness: 0.9 });

// 실외기 (앞면 그릴 텍스처)
const acMat = (() => {
  const t = texCanvas(128, 96, (g, w, h) => {
    g.fillStyle = '#d9d8d2';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#9a9a94';
    g.beginPath();
    g.arc(w * 0.62, h / 2, h * 0.38, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#6f6f69';
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.arc(w * 0.62, h / 2, h * 0.06 * (i + 1), 0, Math.PI * 2);
      g.stroke();
    }
  });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
  m.userData.shared = true;
  return m;
})();

/** 진열창 너머로 보이는 가게 안 (가게 색으로 톤) */
const interiorCache = {};
function interiorMaterial(tint, glow) {
  const key = tint + glow.toFixed(2);
  if (interiorCache[key]) return interiorCache[key];
  const t = texCanvas(256, 128, (g, w, h) => {
    g.fillStyle = '#f2ece2';
    g.fillRect(0, 0, w, h);
    g.fillStyle = tint;
    g.globalAlpha = 0.35;
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      g.fillStyle = 'rgba(60,50,40,.35)';
      g.fillRect(10 + i * 50, 40, 36, 70);
      for (let r = 0; r < 3; r++) {
        g.fillStyle = `hsla(${(i * 67 + r * 40) % 360},55%,55%,.7)`;
        g.fillRect(14 + i * 50, 46 + r * 22, 28, 12);
      }
    }
    g.fillStyle = 'rgba(255,255,240,.9)';
    for (let i = 0; i < 4; i++) g.fillRect(20 + i * 62, 8, 40, 5);
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, 'rgba(255,255,255,.35)');
    gr.addColorStop(0.4, 'rgba(255,255,255,0)');
    gr.addColorStop(0.6, 'rgba(255,255,255,.12)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const m = new THREE.MeshStandardMaterial({
    map: t,
    emissiveMap: t,
    emissive: 0xffffff,
    emissiveIntensity: 0.15 + glow * 0.55,
    roughness: 0.12,
    metalness: 0.2,
  });
  m.userData.shared = true;
  return (interiorCache[key] = m);
}

const litCache = {};
function litGlass(glow) {
  const k = glow.toFixed(2);
  if (!litCache[k]) {
    litCache[k] = new THREE.MeshStandardMaterial({
      color: 0x5a6670,
      emissive: 0xffd9a0,
      emissiveIntensity: 0.15 + glow * 0.75,
      roughness: 0.1,
      metalness: 0.3,
    });
    litCache[k].userData.shared = true;
  }
  return litCache[k];
}

function rng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/**
 * spec: { w, floors, kind, base, windows: 'band'|'punched', projecting, rooftop: 'tank'|'billboard'|'none', awning }
 * look: { sign: {text, sub, bg, fg, style}, uppers: [], glow, acRate, windowPosters: [], seed }
 */
export function buildShopBuilding(spec, look) {
  const g = new THREE.Group();
  const { w, floors } = spec;
  const D = DEPTH;
  const front = -D / 2;
  const H = GROUND_H + FLOOR_H * (floors - 1);
  const upH = H - GROUND_H;
  const r = rng(look.seed);
  const facade = facadeMaterial(spec.kind, spec.base);
  const add = (o) => (g.add(o), o);

  // 위층 몸체
  const body = add(
    mesh(uvMeters(new THREE.BoxGeometry(w, upH, D), w, upH, D), facade, 0, GROUND_H + upH / 2, 0),
  );
  body.userData.keep = true;
  // 1층: 안쪽 코어 + 양옆 기둥
  add(mesh(new THREE.BoxGeometry(w - 0.3, GROUND_H, D - 0.7), coreMat, 0, GROUND_H / 2, 0.35));
  [-1, 1].forEach((s) =>
    add(
      mesh(
        uvMeters(new THREE.BoxGeometry(0.45, GROUND_H, 0.7), 0.45, GROUND_H, 0.7),
        facade,
        s * (w / 2 - 0.225),
        GROUND_H / 2,
        front + 0.35,
      ),
    ),
  );

  // 진열창 + 문 + 멀리언
  const gw = w - 0.9;
  const glass = add(
    mesh(
      new THREE.PlaneGeometry(gw, 3.05),
      interiorMaterial(look.sign.bg, look.glow),
      0,
      1.6,
      front + 0.66,
      false,
    ),
  );
  glass.rotation.y = Math.PI;
  glass.userData.keep = true;
  const door = add(mesh(new THREE.PlaneGeometry(1.7, 2.5), glassDark, 0, 1.25, front + 0.64, false));
  door.rotation.y = Math.PI;
  [-0.25, 0.25].forEach((dx) =>
    add(mesh(new THREE.BoxGeometry(0.04, 0.9, 0.04), frameAlu, dx, 1.2, front + 0.58, false)),
  );
  const nM = Math.max(2, Math.round(gw / 1.6));
  for (let i = 0; i <= nM; i++)
    add(
      mesh(
        new THREE.BoxGeometry(0.07, 3.1, 0.08),
        frameAlu,
        -gw / 2 + (gw * i) / nM,
        1.6,
        front + 0.62,
        false,
      ),
    );
  add(mesh(new THREE.BoxGeometry(gw, 0.08, 0.08), frameAlu, 0, 3.1, front + 0.62, false));
  add(mesh(new THREE.BoxGeometry(gw, 0.1, 0.1), frameAlu, 0, 0.05, front + 0.62, false));
  // 진열창 안쪽 포스터 (가게에 어울리는 것만, 1~2장)
  (look.windowPosters || [])
    .slice(0, 2)
    .forEach((p, k) =>
      addPoster(g, p, (k ? 1 : -1) * (gw / 2 - 0.75), 1.45, front + 0.63, Math.PI, 0.7, 1.0),
    );
  // 셔터함
  add(mesh(new THREE.BoxGeometry(gw, 0.3, 0.4), metalGray, 0, 3.33, front + 0.45));

  // 가로 간판 (빛남)
  const st = look.sign;
  const signMap = signTex(st.text, st.bg, st.fg, {
    style: st.style,
    sub: st.sub,
    font: st.font,
    mark: st.mark,
  });
  const signIntensity = (st.style === 'channel' ? 0.5 : 0.25) + look.glow * (st.style === 'flat' ? 0.5 : 1.1);
  add(mesh(new THREE.BoxGeometry(w - 0.1, 1.15, 0.28), frameDark, 0, 4.12, front - 0.14));
  const sign = add(
    mesh(
      new THREE.PlaneGeometry(w - 0.3, 1.0),
      new THREE.MeshStandardMaterial({
        map: signMap,
        emissiveMap: signMap,
        emissive: 0xffffff,
        emissiveIntensity: signIntensity,
        roughness: 0.4,
      }),
      0,
      4.12,
      front - 0.29,
      false,
    ),
  );
  sign.rotation.y = Math.PI;

  // 차양 (일부 가게)
  if (spec.awning) {
    const aw = add(
      mesh(
        new THREE.BoxGeometry(gw, 0.06, 1.3),
        mat(new THREE.Color(st.bg).getHex(), { roughness: 0.9 }),
        0,
        3.0,
        front - 0.5,
      ),
    );
    aw.rotation.x = -0.32;
  }

  // 위층들
  const uppers = look.uppers;
  for (let f = 1; f < floors; f++) {
    const y0 = GROUND_H + FLOOR_H * (f - 1);
    add(mesh(new THREE.BoxGeometry(w + 0.06, 0.18, 0.1), frameDark, 0, y0 + 0.05, front - 0.05)); // 층 구분 띠
    const yc = y0 + 1.75;
    const wins = [];
    if (spec.windows === 'band') wins.push([0, w - 1.4, 1.7]);
    else {
      const n = Math.max(2, Math.floor(w / 3));
      for (let i = 0; i < n; i++) wins.push([-w / 2 + (w / n) * (i + 0.5), 1.8, 1.6]);
    }
    const lit = r() < 0.15 + look.glow * 0.55;
    for (const [x, ww, wh] of wins) {
      add(
        mesh(
          new THREE.BoxGeometry(ww + 0.16, wh + 0.16, 0.08),
          spec.windows === 'band' ? frameDark : frameAlu,
          x,
          yc,
          front - 0.02,
          false,
        ),
      );
      const gl = add(
        mesh(
          new THREE.PlaneGeometry(ww, wh),
          lit ? litGlass(look.glow) : glassDark,
          x,
          yc,
          front - 0.07,
          false,
        ),
      );
      gl.rotation.y = Math.PI;
      if (spec.windows === 'band')
        for (let m = 1; m < Math.round(ww / 1.5); m++)
          add(
            mesh(
              new THREE.BoxGeometry(0.05, wh, 0.05),
              frameDark,
              x - ww / 2 + (ww * m) / Math.round(ww / 1.5),
              yc,
              front - 0.09,
              false,
            ),
          );
      add(
        mesh(
          new THREE.BoxGeometry(ww + 0.25, 0.08, 0.22),
          frameAlu,
          x,
          yc - wh / 2 - 0.1,
          front - 0.12,
          false,
        ),
      ); // 창턱
    }
    // 시트지 글씨 (세입자)
    if (uppers.length && r() < 0.75) {
      const name = uppers[Math.floor(r() * uppers.length)];
      const col = ['#d7262b', '#1f5fae', '#f2c230', '#ffffff', '#1b8a4c'][Math.floor(r() * 5)];
      const tw = Math.min(w - 1.8, 5.5);
      const lt = add(
        mesh(
          new THREE.PlaneGeometry(tw, tw * 0.3),
          new THREE.MeshBasicMaterial({
            map: windowLetterTex(`${f + 1}층 ${name}`, col),
            transparent: true,
            depthWrite: false,
          }),
          0,
          yc,
          front - 0.1,
          false,
        ),
      );
      lt.rotation.y = Math.PI;
    }
    // 실외기
    if (r() < look.acRate) {
      const ax = (r() < 0.5 ? -1 : 1) * (w / 2 - 0.8);
      const ac = add(mesh(new THREE.BoxGeometry(0.78, 0.58, 0.32), acMat, ax, y0 + 0.55, front - 0.2));
      ac.rotation.y = Math.PI;
      add(mesh(new THREE.BoxGeometry(0.9, 0.04, 0.4), metalGray, ax, y0 + 0.24, front - 0.2, false));
    }
  }

  // 세로 돌출간판
  if (spec.projecting && floors > 2 && uppers.length) {
    const ph = Math.min(H - GROUND_H - 1, 8);
    const lines = [uppers[Math.floor(r() * uppers.length)], uppers[Math.floor(r() * uppers.length)]];
    const vt = verticalSignTex(lines, look.sign.bg, look.sign.fg);
    const vm = new THREE.MeshStandardMaterial({
      map: vt,
      emissiveMap: vt,
      emissive: 0xffffff,
      emissiveIntensity: 0.3 + look.glow * 1.1,
      roughness: 0.4,
    });
    const side = spec.projecting;
    const pj = add(
      mesh(
        new THREE.BoxGeometry(0.22, ph, 0.9),
        [vm, vm, frameDark, frameDark, frameDark, frameDark],
        side * (w / 2 - 0.45),
        GROUND_H + 0.6 + ph / 2,
        front - 0.5,
      ),
    );
    pj.castShadow = true;
    [0.3, ph - 0.3].forEach((dy) =>
      add(
        mesh(
          new THREE.BoxGeometry(0.06, 0.06, 0.5),
          metalGray,
          side * (w / 2 - 0.45),
          GROUND_H + 0.6 + dy,
          front - 0.2,
          false,
        ),
      ),
    );
  }

  // 옥상
  const roofY = H;
  add(mesh(new THREE.BoxGeometry(w, 0.9, 0.18), facade, 0, roofY + 0.45, front + 0.09));
  [-1, 1].forEach((s) =>
    add(mesh(new THREE.BoxGeometry(0.18, 0.9, D), facade, s * (w / 2 - 0.09), roofY + 0.45, 0)),
  );
  add(mesh(new THREE.BoxGeometry(w + 0.1, 0.12, 0.3), frameDark, 0, roofY + 0.95, front + 0.1, false));
  if (spec.rooftop === 'tank') {
    add(
      mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 2, 14),
        mat(0x5f87a8, { roughness: 0.4 }),
        w * 0.2,
        roofY + 1,
        2,
      ),
    );
    add(mesh(new THREE.BoxGeometry(2.6, 0.3, 2.6), metalGray, w * 0.2, roofY + 0.15, 2));
  } else if (spec.rooftop === 'billboard') {
    // 옥상 창고 + 실외기 (거리 광고판 없음)
    add(mesh(new THREE.BoxGeometry(2.4, 2.2, 2), mat(0xcfcac0), -w * 0.2, roofY + 1.1, 2.5));
    add(mesh(new THREE.BoxGeometry(0.9, 0.7, 0.6), acMat, w * 0.25, roofY + 0.35, 1));
  }
  // 안테나
  if (r() < 0.5)
    add(
      mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6),
        metalGray,
        -w * 0.25,
        roofY + 1.25,
        D * 0.25,
        false,
      ),
    );

  return { group: g, body, glass, height: H };
}

/** 가게 앞 입간판 (A형): 위에 가게 이름, 아래에 홍보 문구 */
export function aFrameSign(title, line, bg, fg) {
  const g = new THREE.Group();
  const t = texCanvas(160, 240, (c, w, h) => {
    c.fillStyle = '#fbfaf6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = bg === '#ffffff' ? fg : bg;
    c.fillRect(0, 0, w, 64);
    c.fillStyle = bg === '#ffffff' ? '#ffffff' : fg;
    c.textAlign = 'center';
    let size = 34;
    c.font = `${size}px "Do Hyeon", sans-serif`;
    while (c.measureText(title).width > w - 16 && size > 14)
      c.font = `${(size -= 2)}px "Do Hyeon", sans-serif`;
    c.fillText(title, w / 2, 44);
    c.fillStyle = '#26271f';
    const words = line.split(' ');
    const mid = Math.ceil(words.length / 2);
    const lines = line.length > 7 ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')] : [line];
    size = 34;
    c.font = `${size}px "Do Hyeon", sans-serif`;
    while (lines.some((l) => c.measureText(l).width > w - 16) && size > 14)
      c.font = `${(size -= 2)}px "Do Hyeon", sans-serif`;
    lines.forEach((l, i) => c.fillText(l, w / 2, 130 + i * 44 - (lines.length - 1) * 18));
  });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
  [-1, 1].forEach((s) => {
    const p = mesh(
      new THREE.BoxGeometry(0.6, 0.9, 0.03),
      [frameDark, frameDark, frameDark, frameDark, m, m],
      0,
      0.45,
      s * 0.14,
    );
    p.rotation.x = s * 0.18;
    g.add(p);
  });
  return g;
}
