// Crisp wooden tabletop Web Audio SFX synthesizer for Toy Battle

class TabletopAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  tone(freq, dur, type = 'triangle', vol = 0.14, endFreq = null, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playTileSelect() {
    this.tone(420, 0.06, 'sine', 0.09, 580);
  }

  playTilePlace() {
    // Crisp wooden clack
    this.tone(190, 0.08, 'triangle', 0.22, 95);
    this.tone(520, 0.05, 'sine', 0.11, 310, 0.01);
  }

  playDraw() {
    this.tone(360, 0.07, 'sine', 0.1, 490);
    this.tone(460, 0.08, 'sine', 0.1, 610, 0.07);
  }

  playMedal() {
    this.tone(587, 0.12, 'triangle', 0.16, 659);
    this.tone(880, 0.2, 'triangle', 0.18, 1046, 0.09);
  }

  playVictory() {
    [523, 659, 784, 1046].forEach((f, i) => {
      this.tone(f, 0.2, 'triangle', 0.17, f * 1.02, i * 0.11);
    });
  }

  playError() {
    this.tone(210, 0.11, 'sawtooth', 0.09, 140);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}

window.TableAudio = new TabletopAudio();
