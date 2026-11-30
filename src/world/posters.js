import { THREE } from '../core/engine.js';
import { texCanvas, SIGN_FONT } from './textures.js';

/*
 * 그 해 유행 포스터 (글자 디자인만).
 * 실존 연예인 사진·얼굴은 초상권/퍼블리시티권 때문에 쓰지 않음.
 * 정식 이미지를 확보하면 poster.image(데이터 URL 또는 /public 경로)를 받아 그리도록 확장하면 됨.
 */
function wrap(g, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (g.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);

export function posterTex(p) {
  return texCanvas(256, 384, (g, w, h) => {
    g.fillStyle = p.bg;
    g.fillRect(0, 0, w, h);
    // 배경 장식 (제목마다 다른 추상 도형)
    const k = Math.abs(hash(p.title)) % 4;
    g.globalAlpha = 0.18;
    g.fillStyle = p.fg;
    if (k === 0) {
      g.beginPath();
      g.arc(w * 0.7, h * 0.38, 120, 0, Math.PI * 2);
      g.fill();
    } else if (k === 1) for (let i = 0; i < 7; i++) g.fillRect(0, 40 + i * 38, w, 14);
    else if (k === 2) {
      g.beginPath();
      g.moveTo(0, h * 0.75);
      g.lineTo(w, h * 0.15);
      g.lineTo(w, h * 0.55);
      g.closePath();
      g.fill();
    } else for (let i = 0; i < 18; i++) g.fillRect((i * 53) % w, (i * 97) % (h * 0.7), 22, 22);
    g.globalAlpha = 1;
    // 태그
    g.font = `22px ${SIGN_FONT}`;
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.fillStyle = p.fg;
    g.fillText(p.tag || '', 18, 18);
    // 제목
    let size = 64;
    g.font = `${size}px ${SIGN_FONT}`;
    let lines = wrap(g, p.title, w - 36);
    while ((lines.length > 3 || lines.some((l) => g.measureText(l).width > w - 36)) && size > 28) {
      size -= 4;
      g.font = `${size}px ${SIGN_FONT}`;
      lines = wrap(g, p.title, w - 36);
    }
    g.textBaseline = 'alphabetic';
    const base = h - 70 - (lines.length - 1) * size * 1.02;
    lines.forEach((l, i) => g.fillText(l, 18, base + i * size * 1.02));
    // 부제
    g.font = `24px ${SIGN_FONT}`;
    g.fillText(p.sub || '', 18, h - 26);
    g.strokeStyle = 'rgba(0,0,0,.25)';
    g.lineWidth = 4;
    g.strokeRect(2, 2, w - 4, h - 4);
  });
}

/** parent에 포스터 한 장. 평면의 앞면 방향 = rotY 회전 후 +z */
export function addPoster(parent, p, x, y, z, rotY = 0, wd = 1.2, ht = 1.8) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(wd, ht),
    new THREE.MeshStandardMaterial({ map: posterTex(p), roughness: 0.55 }),
  );
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  parent.add(m);
  return m;
}
