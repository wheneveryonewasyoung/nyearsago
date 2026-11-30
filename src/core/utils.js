export const $ = (s) => document.querySelector(s);

/** 외부/사용자 입력 문자열을 HTML에 넣기 전에 반드시 통과시킬 것 */
export const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

export const rnd = (a) => a[Math.floor(Math.random() * a.length)];

export const hex = (n) => '#' + n.toString(16).padStart(6, '0');
