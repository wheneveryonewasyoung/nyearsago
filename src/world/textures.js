import { THREE } from '../core/engine.js';

/*
 * 캔버스로 그리는 텍스처 모음 (외부 이미지 없이 절차적으로 생성).
 * 재질 텍스처는 "TILE_M 미터 = 텍스처 1장" 기준이라, 지오메트리 UV를 uvMeters()로 맞춰서 씀.
 * 나중에 실제 사진 텍스처(ambientCG, Poly Haven 등)로 바꾸려면 MATERIALS의 map만 교체하면 됨.
 */
export const SIGN_FONT = '"Do Hyeon", sans-serif';
export const TILE_M = 2; // 재질 텍스처 1장 = 2m × 2m

export function texCanvas(w, h, draw, { srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** 0~1 균일 난수 (시드 고정) */
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
const shade = (hex, d) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + d)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** 박스/평면 지오메트리 UV를 실제 크기(m)에 맞게 늘려서 텍스처가 tile(m)마다 반복되게 */
export function uvMeters(geo, w, h, d, tile = TILE_M) {
  const uv = geo.attributes.uv;
  // BoxGeometry 면 순서: +x, -x, +y, -y, +z, -z (각 4 정점)
  const dims = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ];
  if (geo.type !== 'BoxGeometry') {
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / tile, (uv.getY(i) * h) / tile);
  } else
    for (let f = 0; f < 6; f++)
      for (let i = 0; i < 4; i++) {
        const k = f * 4 + i;
        uv.setXY(k, (uv.getX(k) * dims[f][0]) / tile, (uv.getY(k) * dims[f][1]) / tile);
      }
  uv.needsUpdate = true;
  return geo;
}

function grime(g, w, h, r, amount = 0.12) {
  // 위에서 흘러내린 얼룩 + 아래쪽 때
  for (let i = 0; i < 14; i++) {
    const x = r() * w;
    const len = h * (0.2 + r() * 0.6);
    const gr = g.createLinearGradient(0, 0, 0, len);
    gr.addColorStop(0, `rgba(40,35,30,${amount})`);
    gr.addColorStop(1, 'rgba(40,35,30,0)');
    g.fillStyle = gr;
    g.fillRect(x, 0, 2 + r() * 6, len);
  }
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
}

/* ---------- 외벽 재질 ---------- */
const FACADES = {
  /** 90년대 근생 건물 타일 */
  tile(g, w, h, r, base = '#d9c7ad') {
    g.fillStyle = '#b8ab98';
    g.fillRect(0, 0, w, h);
    const tw = w / 8;
    const th = h / 16;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 8; x++) {
        g.fillStyle = shade(base, (r() - 0.5) * 18);
        g.fillRect(x * tw + 2, y * th + 2, tw - 4, th - 4);
      }
    grime(g, w, h, r);
  },
  brick(g, w, h, r, base = '#9b5a43') {
    g.fillStyle = '#b7a995';
    g.fillRect(0, 0, w, h);
    const bw = w / 9;
    const bh = h / 30;
    for (let y = 0; y < 30; y++)
      for (let x = -1; x < 10; x++) {
        g.fillStyle = shade(base, (r() - 0.5) * 40);
        g.fillRect(x * bw + (y % 2) * bw * 0.5 + 2, y * bh + 2, bw - 4, bh - 3);
      }
    grime(g, w, h, r, 0.16);
  },
  stucco(g, w, h, r, base = '#e8e2d6') {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`;
      g.fillRect(r() * w, r() * h, 2, 2);
    }
    grime(g, w, h, r, 0.18);
  },
  stone(g, w, h, r, base = '#b9b6b0') {
    g.fillStyle = '#8f8c86';
    g.fillRect(0, 0, w, h);
    const n = 3;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        g.fillStyle = shade(base, (r() - 0.5) * 16);
        g.fillRect((x * w) / n + 2, (y * h) / n + 2, w / n - 4, h / n - 4);
        for (let i = 0; i < 500; i++) {
          g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,40,40'},${r() * 0.25})`;
          g.fillRect((x * w) / n + r() * (w / n), (y * h) / n + r() * (h / n), 2, 2);
        }
      }
    grime(g, w, h, r, 0.1);
  },
  metal(g, w, h, r, base = '#3d4146') {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < 6; x++) {
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect((x * w) / 6, 0, 3, h);
      g.fillStyle = 'rgba(255,255,255,.06)';
      g.fillRect((x * w) / 6 + 4, 0, 2, h);
    }
    grime(g, w, h, r, 0.06);
  },
};

const facadeCache = {};
/** 외벽 재질 (같은 종류·색이면 공유). kind: tile | brick | stucco | stone | metal */
export function facadeMaterial(kind, base) {
  const key = kind + base;
  if (facadeCache[key]) return facadeCache[key];
  const seed = [...key].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  const map = texCanvas(512, 512, (g, w, h) => FACADES[kind](g, w, h, rng(seed), base));
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.userData.shared = true;
  const m = new THREE.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: kind === 'stucco' ? 0.3 : 1.2,
    roughness: kind === 'metal' ? 0.5 : 0.9,
    metalness: kind === 'metal' ? 0.4 : 0,
  });
  m.userData.shared = true;
  return (facadeCache[key] = m);
}

/* ---------- 바닥 ---------- */
function pavers(g, w, h, r, colors, joint = '#85807a') {
  g.fillStyle = joint;
  g.fillRect(0, 0, w, h);
  const pw = w / 10; // 20cm
  const ph = h / 20; // 10cm
  for (let y = 0; y < 20; y++)
    for (let x = -1; x < 11; x++) {
      g.fillStyle = shade(colors[Math.floor(r() * colors.length)], (r() - 0.5) * 9);
      g.fillRect(x * pw + (y % 2) * pw * 0.5 + 1.5, y * ph + 1.5, pw - 3, ph - 3);
    }
  for (let i = 0; i < 4000; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.06})`;
    g.fillRect(r() * w, r() * h, 2, 2);
  }
  // 껌 자국·얼룩
  for (let i = 0; i < 10; i++) {
    g.fillStyle = `rgba(30,30,30,${0.1 + r() * 0.15})`;
    g.beginPath();
    g.arc(r() * w, r() * h, 2 + r() * 4, 0, Math.PI * 2);
    g.fill();
  }
}
function groundMat(draw, seed, { rough = 0.9, bump = 1 } = {}) {
  const map = texCanvas(512, 512, (g, w, h) => draw(g, w, h, rng(seed)));
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.userData.shared = true;
  const m = new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: bump, roughness: rough });
  m.userData.shared = true;
  return m;
}

export const GROUND = {
  /** 보도블록 (회색 + 연한 적색) */
  paving: groundMat(
    (g, w, h, r) => pavers(g, w, h, r, ['#a9a59e', '#a29e97', '#aeaaa3', '#a6a199', '#a18f84']),
    11,
  ),
  /** 가운데 띠 (진한 회색) */
  band: groundMat((g, w, h, r) => pavers(g, w, h, r, ['#6e6b67', '#77736d', '#66635f'], '#4d4a46'), 12),
  asphalt: groundMat(
    (g, w, h, r) => {
      g.fillStyle = '#3c3d3f';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 16000; i++) {
        g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.12})`;
        g.fillRect(r() * w, r() * h, 2, 2);
      }
    },
    13,
    { rough: 0.95, bump: 0.6 },
  ),
  concrete: groundMat(
    (g, w, h, r) => {
      g.fillStyle = '#9c9a95';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 8000; i++) {
        g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.08})`;
        g.fillRect(r() * w, r() * h, 3, 3);
      }
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(0, 0, w, 3);
      g.fillRect(0, 0, 3, h);
    },
    14,
    { bump: 0.5 },
  ),
  grass: groundMat(
    (g, w, h, r) => {
      g.fillStyle = '#6f8a4f';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 12000; i++) {
        g.fillStyle = shade(r() < 0.5 ? '#5f7a42' : '#86a05e', (r() - 0.5) * 20);
        g.fillRect(r() * w, r() * h, 2, 4);
      }
    },
    15,
    { bump: 0.4 },
  ),
};

/** 뒤쪽 건물용 창문 격자 (일부 창에 불) */
export function windowGridTex(seed, base = '#cfc8bb', litRatio = 0.15) {
  const t = texCanvas(256, 256, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    const cols = 4;
    const rows = 4;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const lit = r() < litRatio;
        g.fillStyle = lit ? '#ffd9a0' : shade('#4b5a66', (r() - 0.5) * 30);
        g.fillRect((x * w) / cols + 10, (y * h) / rows + 14, w / cols - 20, h / rows - 26);
      }
    grime(g, w, h, r, 0.1);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* ---------- 간판 ---------- */
function fitText(g, text, maxW, size, minSize = 18, family = SIGN_FONT, weight = '') {
  g.font = `${weight}${size}px ${family}`;
  while (g.measureText(text).width > maxW && size > minSize) {
    size -= 2;
    g.font = `${weight}${size}px ${family}`;
  }
  return size;
}

/** 간판 글꼴: 기본(두꺼운 손글씨풍) · sans(반듯한 고딕) · light(얇은 고딕, 미니멀 브랜드) */
const SIGN_FAMILIES = {
  default: ['', SIGN_FONT],
  sans: ['700 ', '"Noto Sans KR", sans-serif'],
  light: ['400 ', '"Noto Sans KR", sans-serif'],
};

/**
 * 간판 앞에 붙는 단순한 자체 도형(실제 브랜드 로고 아님).
 * kind: leaf · heart · cup · flame · star · drop · circle · bar · bolt · film
 */
function drawMark(g, kind, cx, cy, r, color) {
  g.save();
  g.fillStyle = color;
  g.strokeStyle = color;
  g.lineWidth = r * 0.18;
  g.beginPath();
  if (kind === 'leaf') {
    g.moveTo(cx - r, cy + r * 0.8);
    g.quadraticCurveTo(cx - r, cy - r, cx + r, cy - r);
    g.quadraticCurveTo(cx + r, cy + r * 0.8, cx - r, cy + r * 0.8);
    g.fill();
  } else if (kind === 'heart') {
    g.moveTo(cx, cy + r);
    g.bezierCurveTo(cx - r * 1.6, cy - r * 0.2, cx - r * 0.6, cy - r * 1.3, cx, cy - r * 0.4);
    g.bezierCurveTo(cx + r * 0.6, cy - r * 1.3, cx + r * 1.6, cy - r * 0.2, cx, cy + r);
    g.fill();
  } else if (kind === 'cup') {
    g.fillRect(cx - r * 0.7, cy - r * 0.5, r * 1.2, r * 1.2);
    g.arc(cx + r * 0.55, cy + r * 0.05, r * 0.35, -Math.PI / 2, Math.PI / 2);
    g.stroke();
    g.fillRect(cx - r * 0.9, cy + r * 0.75, r * 1.6, r * 0.18);
  } else if (kind === 'flame') {
    g.moveTo(cx, cy - r * 1.1);
    g.bezierCurveTo(cx + r * 1.2, cy - r * 0.1, cx + r * 0.7, cy + r, cx, cy + r);
    g.bezierCurveTo(cx - r * 0.7, cy + r, cx - r * 1.1, cy, cx, cy - r * 1.1);
    g.fill();
  } else if (kind === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    g.fill();
  } else if (kind === 'drop') {
    g.moveTo(cx, cy - r);
    g.bezierCurveTo(cx + r, cy, cx + r * 0.8, cy + r, cx, cy + r);
    g.bezierCurveTo(cx - r * 0.8, cy + r, cx - r, cy, cx, cy - r);
    g.fill();
  } else if (kind === 'bar') {
    g.fillRect(cx - r * 0.25, cy - r, r * 0.5, r * 2);
  } else if (kind === 'bolt') {
    g.moveTo(cx + r * 0.2, cy - r);
    g.lineTo(cx - r * 0.6, cy + r * 0.15);
    g.lineTo(cx, cy + r * 0.15);
    g.lineTo(cx - r * 0.2, cy + r);
    g.lineTo(cx + r * 0.6, cy - r * 0.15);
    g.lineTo(cx, cy - r * 0.15);
    g.closePath();
    g.fill();
  } else if (kind === 'film') {
    g.fillRect(cx - r, cy - r * 0.7, r * 2, r * 1.4);
    g.fillStyle = 'rgba(0,0,0,.55)';
    for (let i = 0; i < 4; i++) {
      g.fillRect(cx - r * 0.85 + i * r * 0.5, cy - r * 0.6, r * 0.25, r * 0.2);
      g.fillRect(cx - r * 0.85 + i * r * 0.5, cy + r * 0.4, r * 0.25, r * 0.2);
    }
  } else {
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/**
 * 가로 간판. style: 'panel'(아크릴 판) | 'channel'(어두운 바탕 + 빛나는 글자) | 'flat'(무광)
 */
export function signTex(text, bg, fg, { style = 'panel', sub = '', font = 'default', mark = null } = {}) {
  return texCanvas(1024, 192, (g, w, h) => {
    if (style === 'channel') {
      g.fillStyle = '#1b1c1e';
      g.fillRect(0, 0, w, h);
    } else {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, shade(bg, style === 'panel' ? 14 : 0));
      gr.addColorStop(1, shade(bg, style === 'panel' ? -14 : 0));
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    const ink = style === 'channel' ? bg : fg;
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const [weight, family] = SIGN_FAMILIES[font] || SIGN_FAMILIES.default;
    const markW = mark ? 120 : 0;
    const size = fitText(g, text, w * 0.86 - markW, font === 'default' ? 128 : 112, 18, family, weight);
    const tw = g.measureText(text).width;
    const ty = h / 2 + (sub ? -10 : 6);
    const tx = w / 2 + markW / 2;
    if (mark) drawMark(g, mark, tx - tw / 2 - 64, ty - 4, Math.min(48, size * 0.42), ink);
    if (style === 'panel') {
      g.shadowColor = 'rgba(0,0,0,.25)';
      g.shadowOffsetY = 4;
    }
    g.fillText(text, tx, ty);
    g.shadowColor = 'transparent';
    if (sub) {
      g.font = `34px ${SIGN_FONT}`;
      g.globalAlpha = 0.8;
      g.fillText(sub, w / 2, h - 30);
      g.globalAlpha = 1;
    }
    g.strokeStyle = 'rgba(0,0,0,.25)';
    g.lineWidth = 6;
    g.strokeRect(3, 3, w - 6, h - 6);
  });
}

/** 세로 돌출간판 (글자를 세로로 쌓음) */
export function verticalSignTex(lines, bg, fg) {
  return texCanvas(160, 640, (g, w, h) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const chars = lines.join('·').split('');
    const step = Math.min(96, (h - 30) / chars.length);
    g.font = `${Math.floor(step * 0.9)}px ${SIGN_FONT}`;
    chars.forEach((c, i) => g.fillText(c === '·' ? '•' : c, w / 2, 20 + step * (i + 0.5)));
    g.strokeStyle = 'rgba(255,255,255,.5)';
    g.lineWidth = 6;
    g.strokeRect(4, 4, w - 8, h - 8);
  });
}

/** 위층 유리창 시트지 글씨 (투명 배경) */
export function windowLetterTex(text, color) {
  return texCanvas(512, 160, (g, w, h) => {
    g.fillStyle = color;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    fitText(g, text, w * 0.92, 110);
    g.fillText(text, w / 2, h / 2 + 4);
  });
}

export function ledTex(text, from, to) {
  return texCanvas(2048, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, from);
    gr.addColorStop(0.5, to);
    gr.addColorStop(1, from);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    // LED 픽셀 느낌
    g.fillStyle = 'rgba(0,0,0,.25)';
    for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 1);
    g.fillStyle = 'rgba(255,255,255,.95)';
    g.font = `76px ${SIGN_FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) g.fillText(text, (w / 3) * (i + 0.5), h / 2 + 4);
  });
}

/** 예전 방식(가로 간판) 호환: 실내 키트·소품에서 사용 */
export const tileTex = GROUND.paving.map;
