/** One shared audio element routed through an analyser so the stage can react to the music. */
class AudioEngine {
  el: HTMLAudioElement;
  ctx: AudioContext | null = null;
  analyser: AnalyserNode | null = null;
  gain: GainNode | null = null;
  data = new Uint8Array(128);
  private fadeTimer = 0;

  constructor() {
    this.el = new Audio();
    this.el.crossOrigin = 'anonymous';
    this.el.preload = 'auto';
  }

  /** Must be called from a click so browsers allow sound later. */
  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      const src = this.ctx.createMediaElementSource(this.el);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.82;
      this.gain = this.ctx.createGain();
      src.connect(this.analyser).connect(this.gain).connect(this.ctx.destination);
      this.data = new Uint8Array(this.analyser.frequencyBinCount);
    }
    void this.ctx.resume();
  }

  load(url: string) {
    if (this.el.src !== url) {
      this.el.src = url;
      this.el.load();
    }
  }

  play(url: string) {
    window.clearInterval(this.fadeTimer);
    this.load(url);
    this.el.currentTime = 0;
    if (this.gain) this.gain.gain.value = 1;
    void this.ctx?.resume();
    return this.el.play().catch(() => undefined);
  }

  fadeOut(ms = 900) {
    window.clearInterval(this.fadeTimer);
    const g = this.gain;
    if (!g) return void this.el.pause();
    const start = g.gain.value;
    const t0 = performance.now();
    this.fadeTimer = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      g.gain.value = start * (1 - k);
      if (k >= 1) {
        window.clearInterval(this.fadeTimer);
        this.el.pause();
      }
    }, 30);
  }

  pause() {
    window.clearInterval(this.fadeTimer);
    this.el.pause();
  }

  resume() {
    if (!this.el.src) return;
    if (this.gain) this.gain.gain.value = 1;
    void this.ctx?.resume();
    void this.el.play().catch(() => undefined);
  }

  stop() {
    window.clearInterval(this.fadeTimer);
    this.el.pause();
  }

  levels(): Uint8Array {
    if (this.analyser && !this.el.paused) this.analyser.getByteFrequencyData(this.data);
    else this.data.fill(0);
    return this.data;
  }
}

export const audio = new AudioEngine();
