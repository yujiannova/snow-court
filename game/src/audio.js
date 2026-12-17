// Wind-chime audio: every find rings one bell of a pentatonic ladder,
// a wrong click thuds softly in the snow, a cleared court chimes a chord.
// All synthesized with WebAudio — no files, no network.

const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5, 1568.0, 1760.0, 2093.0];

export class ChimeBox {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  bell(freq, when = 0, gain = 0.16, decay = 1.6) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when;
    for (const [mult, level] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * mult;
      amp.gain.setValueAtTime(gain * level, t);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      osc.connect(amp).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + decay + 0.05);
    }
  }

  found(step) {
    this.bell(LADDER[Math.min(step, LADDER.length - 1)]);
    this.bell(LADDER[Math.min(step, LADDER.length - 1)] * 2, 0.07, 0.05, 0.9);
  }

  hint() {
    this.bell(1568.0, 0, 0.08, 1.1);
    this.bell(2093.0, 0.12, 0.06, 1.1);
  }

  wrong() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(82, t + 0.18);
    amp.gain.setValueAtTime(0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  cleared() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.bell(f, i * 0.13, 0.14, 2.2));
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
