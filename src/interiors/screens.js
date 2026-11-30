import { THREE, mesh, mat } from '../core/engine.js';
import { texCanvas, SIGN_FONT } from '../world/textures.js';
import { GENRE } from '../data/cinema.js';

/*
 * 움직이는 화면 (아파트 TV · 영화관 스크린).
 * 실제 방송·영화 장면은 쓰지 않는다 (저작권·초상권). 프로그램 성격/장르에 맞춘 추상 도형 애니메이션 + 제목 자막만.
 * 사용: const s = liveScreen(group, { w, h, x, y, z, rotY }); ctx.onFrame((t) => s.update(t)); s.show(...)
 */

const KIND = {
  variety: { a: '#ffd23f', b: '#ff7a59', label: '예능' },
  drama: { a: '#2b3a55', b: '#c9a37a', label: '드라마' },
  audition: { a: '#120a2a', b: '#5a2a8a', label: '오디션' },
  news: { a: '#0b2a55', b: '#2a5a9a', label: '뉴스' },
};

function grad(g, w, h, a, b) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, a);
  gr.addColorStop(1, b);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
}

function fit(g, text, maxW, size, weight = '') {
  g.font = `${weight}${size}px ${SIGN_FONT}`;
  while (g.measureText(text).width > maxW && size > 14) {
    size -= 2;
    g.font = `${weight}${size}px ${SIGN_FONT}`;
  }
}

/* ---------- TV 프로그램 장면 (추상) ---------- */
function drawProgram(g, w, h, t, p) {
  const k = KIND[p.kind] || KIND.drama;
  grad(g, w, h, k.a, k.b);
  const s = t / 1000;
  g.save();
  if (p.kind === 'variety') {
    // 통통 튀는 동그라미들 + 자막 박스
    for (let i = 0; i < 6; i++) {
      const x = w * (0.15 + i * 0.14);
      const y = h * 0.55 - Math.abs(Math.sin(s * 3 + i)) * h * 0.18;
      g.fillStyle = ['#ffffff', '#5ad1ff', '#ff5fa2', '#7cf37c', '#ffe066', '#b57edc'][i];
      g.beginPath();
      g.arc(x, y, h * 0.07, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.9)';
    g.fillRect(w * 0.1, h * 0.12, w * 0.5, h * 0.11);
    g.fillStyle = '#e8453c';
    fit(g, ['오늘의 미션!', '대 성 공', '과연 결과는?'][Math.floor(s / 2) % 3], w * 0.46, h * 0.08);
    g.textBaseline = 'middle';
    g.fillText(['오늘의 미션!', '대 성 공', '과연 결과는?'][Math.floor(s / 2) % 3], w * 0.12, h * 0.18);
  } else if (p.kind === 'audition') {
    // 무대 조명이 흔들림
    for (let i = 0; i < 3; i++) {
      const cx = w * (0.3 + i * 0.2) + Math.sin(s * 1.3 + i * 2) * w * 0.12;
      const gr = g.createLinearGradient(cx, 0, cx, h);
      gr.addColorStop(0, 'rgba(255,240,200,.55)');
      gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(cx - 10, 0);
      g.lineTo(cx + 10, 0);
      g.lineTo(cx + w * 0.12, h * 0.8);
      g.lineTo(cx - w * 0.12, h * 0.8);
      g.fill();
    }
    g.fillStyle = '#1a1030';
    g.fillRect(0, h * 0.78, w, h * 0.22);
    g.fillStyle = '#ffd23f';
    g.font = `${h * 0.07}px ${SIGN_FONT}`;
    g.textBaseline = 'middle';
    g.fillText(`점수 ${(90 + ((s * 7) % 10)).toFixed(0)}점`, w * 0.72, h * 0.12);
  } else if (p.kind === 'news') {
    g.fillStyle = 'rgba(255,255,255,.12)';
    for (let i = 0; i < 8; i++) g.fillRect(0, i * h * 0.12 + ((s * 20) % (h * 0.12)), w, 2);
    g.fillStyle = '#1b3f7a';
    g.fillRect(w * 0.3, h * 0.45, w * 0.4, h * 0.25); // 브리핑 단상
    g.fillStyle = '#c8102e';
    g.fillRect(0, h * 0.72, w * 0.16, h * 0.1);
    g.fillStyle = '#fff';
    g.font = `${h * 0.06}px ${SIGN_FONT}`;
    g.textBaseline = 'middle';
    g.fillText('LIVE', w * 0.03, h * 0.77);
  } else {
    // 드라마: 천천히 흐르는 빛망울
    for (let i = 0; i < 14; i++) {
      const x = w * ((i * 0.137 + s * 0.02) % 1.1) - w * 0.05;
      const y = h * (0.2 + ((i * 0.31) % 0.6));
      g.fillStyle = `rgba(255,236,200,${0.08 + (i % 4) * 0.05})`;
      g.beginPath();
      g.arc(x, y, h * (0.04 + (i % 3) * 0.03), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  // 채널 로고 자리(글자만) + 제목 자막
  g.fillStyle = 'rgba(255,255,255,.85)';
  g.font = `${h * 0.06}px ${SIGN_FONT}`;
  g.textBaseline = 'top';
  g.textAlign = 'left';
  g.fillText(p.ch, w * 0.03, h * 0.04);
  g.fillStyle = 'rgba(0,0,0,.55)';
  g.fillRect(0, h * 0.84, w, h * 0.16);
  g.fillStyle = '#fff';
  g.textBaseline = 'middle';
  fit(g, p.title, w * 0.9, h * 0.08);
  g.fillText(p.title, w * 0.04, h * 0.92);
}

/* ---------- 영화 장면 (추상, 장르별) ---------- */
function drawMovie(g, w, h, t, m) {
  const G = GENRE[m.genre] || GENRE.drama;
  const s = t / 1000;
  grad(g, w, h, G.sky[0], G.sky[1]);
  g.save();
  switch (m.genre) {
    case 'scifi':
      for (let i = 0; i < 90; i++) {
        const a = i * 2.39996;
        const r = ((i * 37 + s * 120) % 600) / 600;
        const x = w / 2 + Math.cos(a) * r * w * 0.6;
        const y = h / 2 + Math.sin(a) * r * h * 0.7;
        g.fillStyle = `rgba(200,230,255,${r})`;
        g.fillRect(x, y, 2 + r * 4, 2 + r * 4);
      }
      break;
    case 'action':
      g.strokeStyle = 'rgba(255,220,160,.5)';
      g.lineWidth = 3;
      for (let i = 0; i < 26; i++) {
        const x = ((i * 97 + s * 900) % (w + 200)) - 100;
        const y = (i * 53) % h;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 120, y + 40);
        g.stroke();
      }
      if (Math.sin(s * 2.3) > 0.92) {
        g.fillStyle = 'rgba(255,240,200,.6)';
        g.fillRect(0, 0, w, h);
      }
      break;
    case 'historical':
      [0.55, 0.65, 0.78].forEach((base, k) => {
        g.fillStyle = `rgba(20,14,10,${0.35 + k * 0.2})`;
        g.beginPath();
        g.moveTo(0, h);
        for (let x = 0; x <= w; x += 16)
          g.lineTo(x, h * base + Math.sin(x * 0.01 + k * 2 + s * 0.05 * (k + 1)) * h * 0.08);
        g.lineTo(w, h);
        g.fill();
      });
      g.fillStyle = 'rgba(255,240,220,.08)';
      g.fillRect(0, h * 0.5 + Math.sin(s * 0.4) * 10, w, h * 0.08); // 안개
      break;
    case 'thriller': {
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(0, 0, w, h);
      const cx = w / 2 + Math.sin(s * 0.9) * w * 0.3;
      const cy = h / 2 + Math.cos(s * 1.3) * h * 0.2;
      const gr = g.createRadialGradient(cx, cy, 5, cx, cy, h * 0.4);
      gr.addColorStop(0, 'rgba(230,235,240,.55)');
      gr.addColorStop(1, 'rgba(230,235,240,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      break;
    }
    case 'zombie':
      g.fillStyle = 'rgba(255,60,40,.12)';
      for (let i = 0; i < 5; i++) g.fillRect(0, h * (0.3 + i * 0.1) + Math.sin(s + i) * 8, w, h * 0.06);
      g.fillStyle = 'rgba(10,4,4,.85)';
      for (let i = 0; i < 9; i++) {
        const x = ((i * 131 + s * 40) % (w + 80)) - 40;
        const jit = Math.sin(s * 9 + i) * 3;
        g.fillRect(x + jit, h * 0.55, 22, h * 0.32);
        g.beginPath();
        g.arc(x + 11 + jit, h * 0.52, 14, 0, Math.PI * 2);
        g.fill();
      }
      break;
    case 'adventure':
      for (let k = 0; k < 4; k++) {
        g.fillStyle = `rgba(8,40,60,${0.35 + k * 0.15})`;
        g.beginPath();
        g.moveTo(0, h);
        for (let x = 0; x <= w; x += 12)
          g.lineTo(x, h * (0.6 + k * 0.08) + Math.sin(x * 0.02 + s * (1 + k * 0.4)) * 10);
        g.lineTo(w, h);
        g.fill();
      }
      g.fillStyle = 'rgba(20,16,12,.9)'; // 돛단배 실루엣
      g.beginPath();
      g.moveTo(w * 0.45, h * 0.6);
      g.lineTo(w * 0.58, h * 0.6);
      g.lineTo(w * 0.55, h * 0.66);
      g.lineTo(w * 0.47, h * 0.66);
      g.fill();
      g.fillRect(w * 0.51, h * 0.36, 3, h * 0.24);
      g.beginPath();
      g.moveTo(w * 0.515, h * 0.37);
      g.lineTo(w * 0.57, h * 0.55);
      g.lineTo(w * 0.515, h * 0.55);
      g.fill();
      break;
    default: {
      // drama: 노을 + 흩날리는 꽃잎
      g.fillStyle = 'rgba(255,240,200,.75)';
      g.beginPath();
      g.arc(w * 0.7, h * 0.62, h * 0.16, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(60,30,20,.55)';
      g.fillRect(0, h * 0.7, w, h * 0.3);
      for (let i = 0; i < 24; i++) {
        const x = (i * 83 + s * 30) % w;
        const y = (i * 47 + s * 25) % h;
        g.fillStyle = 'rgba(255,200,210,.7)';
        g.fillRect(x, y, 6, 4);
      }
    }
  }
  g.restore();
  // 시네마스코프 레터박스
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h * 0.08);
  g.fillRect(0, h * 0.92, w, h * 0.08);
}

function drawCard(g, w, h, lines, bg = '#000', fg = '#fff') {
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  lines.forEach((l, i) => {
    const size = i === 0 ? h * 0.15 : h * 0.07;
    fit(g, l, w * 0.86, size);
    g.globalAlpha = i === 0 ? 1 : 0.75;
    g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * h * 0.18);
  });
  g.globalAlpha = 1;
}

/**
 * 움직이는 화면 하나.
 * show({ kind: 'off'|'program'|'movie'|'card', ... }) 로 내용 교체, update(t) 를 매 프레임 호출.
 * 영화는 cards(상영 전 안내)를 먼저 보여주고 제목 → 장면 반복.
 */
export function liveScreen(parent, { w, h, x, y, z, rotY = 0, px = 512, frame = 0x111111, emissive = true }) {
  const ph = Math.round((px * h) / w);
  const tex = texCanvas(px, ph, (g) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, px, ph);
  });
  const g = tex.image.getContext('2d');
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  parent.add(grp);
  if (frame != null)
    grp.add(mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.08), mat(frame), 0, 0, -0.05, false));
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    emissive
      ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
      : new THREE.MeshLambertMaterial({ map: tex }),
  );
  scr.position.z = 0.001;
  grp.add(scr);

  let cur = { kind: 'off' };
  let t0 = 0;
  let last = 0;
  const api = {
    group: grp,
    mesh: scr,
    canvas: tex.image,
    show(c) {
      cur = c;
      t0 = performance.now();
      last = 0;
      api.update(t0, true);
      return api;
    },
    update(t, force = false) {
      if (!force && t - last < 66) return; // 약 15fps
      last = t;
      const e = t - t0;
      g.textAlign = 'left';
      if (cur.kind === 'off') {
        g.fillStyle = '#0c0d0f';
        g.fillRect(0, 0, px, ph);
      } else if (cur.kind === 'card') drawCard(g, px, ph, cur.lines, cur.bg, cur.fg);
      else if (cur.kind === 'program') drawProgram(g, px, ph, e, cur.program);
      else if (cur.kind === 'movie') {
        const pre = cur.cards || [];
        const per = 3200;
        const idx = Math.floor(e / per);
        if (idx < pre.length) drawCard(g, px, ph, pre[idx].lines, pre[idx].bg, pre[idx].fg);
        else if (idx === pre.length) {
          const G = GENRE[cur.movie.genre] || GENRE.drama;
          drawCard(g, px, ph, [cur.movie.title, G.label], '#000', G.fg);
        } else drawMovie(g, px, ph, e, cur.movie);
      }
      tex.needsUpdate = true;
    },
  };
  return api;
}
