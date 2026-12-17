export class AudioSystem {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.ctx = null;
    this.bgmTimer = null;
    this.step = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  get sfxVol() {
    return this.saveSystem.data.settings.sfxVolume;
  }

  get musicVol() {
    return this.saveSystem.data.settings.musicVolume;
  }

  playTone(freq, type = "sine", duration = 0.12, gainScale = 0.25, slideTo = null) {
    if (this.sfxVol <= 0.01) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(this.sfxVol * gainScale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    this.playTone(280, "triangle", 0.14, 0.24, 540);
  }

  playDash() {
    this.playTone(520, "sawtooth", 0.11, 0.2, 210);
  }

  playPulse() {
    this.playTone(620, "sine", 0.18, 0.28, 960);
  }

  playRestore() {
    this.playTone(587.33, "triangle", 0.12, 0.28);
    setTimeout(() => this.playTone(880, "sine", 0.18, 0.28), 70);
  }

  playPurge() {
    this.playTone(740, "square", 0.12, 0.2, 260);
  }

  playDamage() {
    this.playTone(150, "sawtooth", 0.28, 0.35, 55);
  }

  playShift() {
    this.playTone(220, "triangle", 0.22, 0.24, 330);
  }

  playUiClick() {
    this.playTone(640, "sine", 0.06, 0.18, 860);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      setTimeout(() => this.playTone(n, "triangle", 0.25, 0.3), i * 110);
    });
  }

  playGameOver() {
    [311.13, 277.18, 233.08, 174.61].forEach((n, i) => {
      setTimeout(() => this.playTone(n, "sawtooth", 0.3, 0.25), i * 130);
    });
  }

  startAmbience() {
    if (this.bgmTimer) return;
    const notes = [110, 130.81, 164.81, 196, 164.81, 146.83];
    this.bgmTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== "running" || this.musicVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(notes[this.step % notes.length], now);
      this.step++;
      gain.gain.setValueAtTime(this.musicVol * 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    }, 520);
  }

  stopAmbience() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}
