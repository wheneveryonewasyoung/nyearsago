import { THREE } from '../core/engine.js';

export const SIGN_FONT = '"Do Hyeon", sans-serif';

export function texCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

/** 간판 텍스처: 글자가 길면 자동으로 크기 축소 */
export function signTex(text, bg, fg) {
  return texCanvas(512, 128, (g, w, h) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.18)';
    g.lineWidth = 6;
    g.strokeRect(3, 3, w - 6, h - 6);
    let size = 78;
    g.font = `${size}px ${SIGN_FONT}`;
    while (g.measureText(text).width > w * 0.88 && size > 20) {
      size -= 3;
      g.font = `${size}px ${SIGN_FONT}`;
    }
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 5);
  });
}

export function ledTex(text, from, to) {
  return texCanvas(1024, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, from);
    gr.addColorStop(0.5, to);
    gr.addColorStop(1, from);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.95)';
    g.font = `64px ${SIGN_FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 4);
  });
}

export const tileTex = texCanvas(256, 256, (g, w, h) => {
  g.fillStyle = '#bdb4a2';
  g.fillRect(0, 0, w, h);
  const s = 64;
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      const v = 186 + ((x * 7 + y * 13) % 5) * 7;
      g.fillStyle = `rgb(${v},${v - 8},${v - 22})`;
      g.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
    }
});
tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
