import { $ } from '../core/utils.js';

/*
 * 맵 이동(가게 출입 · 연도 변경) 때 보여주는 로딩 바.
 * work()는 화면이 덮인 뒤 한 프레임 쉬고 실행 → 무거운 빌드 중에도 화면이 덜컥거리지 않음.
 */
const el = $('#fade');
const bar = $('#loadBar');
const text = el.querySelector('.load span');
let busy = false;

/** label: 로딩 바 위 문구 (예: '12층으로 올라가는 중') */
export function withLoading(work, label = '불러오는 중') {
  if (busy) return;
  busy = true;
  if (text) text.textContent = label;
  bar.style.transition = 'none';
  bar.style.width = '0%';
  void bar.offsetWidth;
  el.classList.add('on');
  bar.style.transition = 'width .35s ease-out';
  bar.style.width = '65%';
  setTimeout(() => {
    requestAnimationFrame(() => {
      try {
        work();
      } finally {
        bar.style.transition = 'width .2s ease-in';
        bar.style.width = '100%';
        setTimeout(() => {
          el.classList.remove('on');
          busy = false;
        }, 260);
      }
    });
  }, 380);
}
