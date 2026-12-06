// 소리: 관중 함성(필터 거친 잡음)·휘슬·킥 — 파일 없이 Web Audio로 만든다
export class Sound {
  constructor() { this.ctx = null; this.on = true; }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = (this.ctx = new AC());
    const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = last * 6; }
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.6;
    this.crowd = c.createGain(); this.crowd.gain.value = 0.06;
    this.master = c.createGain(); this.master.gain.value = this.on ? 1 : 0;
    src.connect(bp).connect(this.crowd).connect(this.master).connect(c.destination);
    src.start();
  }

  setOn(v) { this.on = v; if (this.master) this.master.gain.setTargetAtTime(v ? 1 : 0, this.ctx.currentTime, 0.05); }

  roar(level = 0.5, sec = 4) {
    if (!this.ctx) return;
    const g = this.crowd.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(level, t + 0.25); g.linearRampToValueAtTime(0.06, t + sec);
  }

  whistle(n = 1) {
    if (!this.ctx) return;
    const c = this.ctx;
    for (let i = 0; i < n; i++) {
      const t = c.currentTime + i * 0.42, dur = i === n - 1 && n > 1 ? 0.7 : 0.3;
      const o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain();
      o.type = 'square'; o.frequency.value = 2650; lfo.frequency.value = 38; lg.gain.value = 90;
      lfo.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.02); g.gain.setValueAtTime(0.05, t + dur - 0.04); g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g).connect(this.master); o.start(t); lfo.start(t); o.stop(t + dur); lfo.stop(t + dur);
    }
  }

  kick(power = 0.5) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.08);
    g.gain.setValueAtTime(0.12 * (0.4 + power), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.12);
  }
}
