/* ─── Audio Manager ─────────────────────────────────────
   Lightweight Web Audio API manager for game sounds.
   Uses oscillator-based synth (no external files needed).
   ──────────────────────────────────────────────────────── */

class AudioManager {
  constructor() {
    this.ctx = null;
    this.ambientNode = null;
    this.enabled = true;
    this.initialized = false;
  }

  _init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio not available');
      this.enabled = false;
    }
  }

  _playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
    if (!this.enabled) return;
    this._init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
    gain.gain.setValueAtTime(0, this.ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);

    osc.start(this.ctx.currentTime + delay);
    osc.stop(this.ctx.currentTime + delay + duration + 0.05);
  }

  play(sound) {
    switch (sound) {
      case 'notification':
        // Soft two-tone ping
        this._playTone(880, 0.12, 'sine', 0.06);
        this._playTone(1100, 0.15, 'sine', 0.05, 0.08);
        break;

      case 'send':
        // Quick chirp up
        this._playTone(440, 0.08, 'triangle', 0.04);
        this._playTone(660, 0.06, 'triangle', 0.03, 0.05);
        break;

      case 'unlock':
        // Triumphant ascending tones
        this._playTone(523, 0.15, 'sine', 0.08);      // C5
        this._playTone(659, 0.15, 'sine', 0.08, 0.1);  // E5
        this._playTone(784, 0.25, 'sine', 0.1, 0.2);   // G5
        this._playTone(1047, 0.4, 'sine', 0.08, 0.3);  // C6
        break;

      case 'alarm':
        // Urgent two-tone alarm
        this._playTone(440, 0.2, 'square', 0.04);
        this._playTone(220, 0.2, 'square', 0.04, 0.25);
        this._playTone(440, 0.2, 'square', 0.04, 0.5);
        break;

      case 'clip':
        // Soft click
        this._playTone(1200, 0.04, 'sine', 0.03);
        break;

      case 'typing':
        // Soft keystroke
        this._playTone(200 + Math.random() * 100, 0.03, 'triangle', 0.02);
        break;
    }
  }

  startAmbient() {
    if (!this.enabled) return;
    this._init();
    if (!this.ctx || this.ambientNode) return;

    // Low-frequency ambient hum
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(48, this.ctx.currentTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(120, this.ctx.currentTime);
    filter.Q.setValueAtTime(1, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.012, this.ctx.currentTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();

    this.ambientNode = { osc, gain, filter };
  }

  stopAmbient() {
    if (this.ambientNode) {
      try {
        this.ambientNode.osc.stop();
      } catch (e) {}
      this.ambientNode = null;
    }
  }
}

export const audioManager = new AudioManager();
