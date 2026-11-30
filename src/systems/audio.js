import { YEARS } from '../data/years/index.js';

/*
 * 오리지널 합성 BGM (Web Audio). 실제 음원이 아님!
 * 실제 곡을 쓰려면 저작권(음저협 등) 계약 후 HTMLAudioElement로 교체 — docs/ROADMAP.md 참고.
 * 패턴: 8분음표 16스텝 루프. 연도 데이터의 bgm 필드를 읽음.
 */
const VOLUME = 0.13;
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export const BGM = {
  ctx: null,
  out: null,
  noise: null,
  timer: null,
  step: 0,
  next: 0,
  pat: null,
  muted: false,

  init() {
    if (this.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
    } catch (e) {
      return false;
    }
    this.out = this.ctx.createGain();
    this.out.gain.value = this.muted ? 0 : VOLUME;
    this.out.connect(this.ctx.destination);
    const n = Math.floor(this.ctx.sampleRate * 0.2);
    this.noise = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return true;
  },

  /** 사용자 클릭 핸들러 안에서 처음 호출해야 브라우저가 소리를 허용함 */
  play(year) {
    if (!this.init()) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    this.pat = YEARS[year].bgm;
    this.step = 0;
    this.next = this.ctx.currentTime + 0.15;
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 50);
  },

  tick() {
    const p = this.pat;
    if (!p) return;
    const e = 60 / p.bpm / 2;
    while (this.next < this.ctx.currentTime + 0.25) {
      const s = this.step % 16;
      this.fire(s, this.next, e);
      this.next += p.swing ? (s % 2 ? e * 0.86 : e * 1.14) : e;
      this.step++;
    }
  },

  fire(s, t, e) {
    const p = this.pat;
    if (p.lead[s] != null)
      this.tone(mtof(p.lead[s]), t, e * p.leadLen, p.wave, p.wave === 'square' ? 0.07 : 0.16);
    if (p.bass[s] != null)
      this.tone(mtof(p.bass[s]), t, e * 0.85, p.bassWave, p.bassWave === 'sine' ? 0.32 : 0.08);
    if (p.kick.includes(s)) this.kick(t);
    if (p.hat.includes(s)) this.hat(t, 0.05);
    if (p.clap && p.clap.includes(s)) this.hat(t, 0.14, 1800);
    if (p.pad && s % 8 === 0) p.pad[s / 8].forEach((n) => this.tone(mtof(n), t, e * 7.6, 'sine', 0.035));
  },

  tone(f, t, d, type, v) {
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(this.out);
    o.start(t);
    o.stop(t + d + 0.05);
  },

  kick(t) {
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
    g.gain.setValueAtTime(0.7, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g);
    g.connect(this.out);
    o.start(t);
    o.stop(t + 0.22);
  },

  hat(t, v, fq = 7000) {
    const c = this.ctx;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.noise;
    f.type = 'highpass';
    f.frequency.value = fq;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (fq < 5000 ? 0.12 : 0.05));
    s.connect(f);
    f.connect(g);
    g.connect(this.out);
    s.start(t);
    s.stop(t + 0.15);
  },

  setMuted(m) {
    this.muted = m;
    if (this.out) this.out.gain.setTargetAtTime(m ? 0 : VOLUME, this.ctx.currentTime, 0.05);
  },
};
