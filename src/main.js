import './styles.css';
import { S } from './core/state.js';
import { boot } from './game.js';
import { buildYear, signGlyphs } from './world/yearWorld.js';

/*
 * 진입점. 간판은 캔버스에 그리므로 한글 웹폰트(Do Hyeon)가 로드된 뒤에 그려야 깨지지 않음.
 * 폰트가 1.8초 안에 안 오면 일단 시작하고, 나중에 도착하면 간판만 다시 그림.
 */
let booted = false;
const start = () => {
  if (booted) return;
  booted = true;
  boot();
};

if (document.fonts && document.fonts.load) {
  const fontLoad = document.fonts.load('40px "Do Hyeon"', signGlyphs()).then(() => {
    if (booted) buildYear(S.year);
  });
  Promise.race([fontLoad, new Promise((r) => setTimeout(r, 1800))]).then(start, start);
} else {
  start();
}
