export class AudioManager {
  private ctx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;
  private bgmStarted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgmAudio) {
      this.bgmAudio.muted = muted;
      if (!muted && this.unlocked && this.bgmAudio.paused) {
        this.bgmAudio.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    this.startBgm();
  }

  private startBgm(): void {
    if (this.bgmStarted) return;
    this.bgmStarted = true;
    try {
      const audio = new Audio('assets/audio/bgm_adventure.mp3');
      audio.loop = true;
      audio.volume = 0.28;
      audio.muted = this.muted;
      this.bgmAudio = audio;
      if (!this.muted) {
        audio.play().catch(() => {});
      }
    } catch {
      // Audio playback not available in headless or restricted environment
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0,
    endFreq?: number
  ): void {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore WebAudio scheduling errors
    }
  }

  public playClick(): void {
    this.tone(520, 0.07, 'triangle', 0.14, 0, 680);
  }

  public playPop(): void {
    // Bright pop + sparkling chime
    this.tone(440, 0.09, 'sine', 0.18, 0, 880);
    this.tone(784, 0.16, 'triangle', 0.14, 0.06, 1046.5);
    this.tone(1318.5, 0.22, 'sine', 0.1, 0.11);
  }

  public playCombo(streak: number): void {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
    const baseIdx = Math.min(streak - 1, scale.length - 2);
    const f1 = scale[Math.max(0, baseIdx)];
    const f2 = scale[Math.min(scale.length - 1, baseIdx + 1)];
    this.tone(f1, 0.12, 'triangle', 0.18, 0);
    this.tone(f2, 0.22, 'sine', 0.16, 0.07, f2 * 1.15);
    if (streak >= 3) {
      this.tone(f2 * 1.5, 0.26, 'sine', 0.11, 0.14);
    }
  }

  public playGentleShake(): void {
    // Friendly soft woodblock double-boop (non-punitive)
    this.tone(260, 0.11, 'sine', 0.14, 0, 220);
    this.tone(220, 0.14, 'sine', 0.12, 0.11, 195);
  }

  public playDiscover(): void {
    this.tone(659.25, 0.1, 'sine', 0.14, 0);
    this.tone(880, 0.12, 'sine', 0.14, 0.08);
    this.tone(1174.66, 0.22, 'triangle', 0.14, 0.16);
  }

  public playMachine(): void {
    this.tone(180, 0.25, 'triangle', 0.1, 0, 320);
    this.tone(360, 0.25, 'sine', 0.12, 0.18, 620);
    this.tone(880, 0.22, 'sine', 0.12, 0.36);
  }

  public playStamp(): void {
    this.tone(160, 0.12, 'sine', 0.22, 0, 90);
    this.tone(523.25, 0.14, 'triangle', 0.16, 0.08);
    this.tone(783.99, 0.2, 'triangle', 0.16, 0.16);
    this.tone(1046.5, 0.3, 'sine', 0.16, 0.24);
  }

  public playFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, 0.18 + (i === 3 ? 0.25 : 0), 'triangle', 0.17, i * 0.11);
      this.tone(n * 1.5, 0.15, 'sine', 0.07, i * 0.11 + 0.03);
    });
  }

  private noiseBurst(duration: number, gainPeak: number, filterFreq: number, delay = 0): void {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const sampleRate = this.ctx.sampleRate;
      const len = Math.max(1, Math.floor(sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(1.8, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainPeak, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    } catch {
      // Ignore WebAudio scheduling errors
    }
  }

  public playCapTwist(step: number): void {
    // Crisp ratchet twist rising in pitch with each turn
    const base = 340 + step * 95;
    this.tone(base, 0.06, 'triangle', 0.16, 0, base * 1.35);
    this.tone(base * 1.5, 0.05, 'sine', 0.1, 0.04, base * 1.75);
  }

  public playCapPop(): void {
    // Satisfying cork-pop PON! + bright chime
    this.tone(240, 0.08, 'sine', 0.24, 0, 920);
    this.tone(880, 0.16, 'triangle', 0.16, 0.06, 1318.5);
    this.tone(1568, 0.2, 'sine', 0.1, 0.12);
  }

  public playLabelPeel(step: number): void {
    // Crisp peeling rip + bright upward tick
    this.noiseBurst(0.11, 0.15, 1600 + step * 450, 0);
    const base = 480 + step * 130;
    this.tone(base, 0.09, 'triangle', 0.14, 0.02, base * 1.3);
  }

  public playWaterPour(): void {
    // Sparkling cascading water droplets
    const freqs = [420, 560, 490, 680, 600, 820];
    freqs.forEach((f, i) => {
      this.tone(f, 0.08, 'sine', 0.12, i * 0.05, f * 1.25);
    });
    this.noiseBurst(0.28, 0.07, 1200, 0);
  }

  public playWaterShake(step: number): void {
    // Bubbly sloshing shake rising in pitch as bottle gets cleaner
    const base = 360 + step * 95;
    this.noiseBurst(0.1, 0.1, 1400 + step * 250, 0);
    this.tone(base, 0.08, 'sine', 0.15, 0, base * 1.45);
    this.tone(base * 1.25, 0.11, 'triangle', 0.13, 0.06, base * 1.6);
  }

  public playBottleCrush(step: number): void {
    // Playful plastic crinkle-squash sound
    this.noiseBurst(0.12, 0.18, step >= 2 ? 2200 : 1400, 0);
    this.tone(step >= 2 ? 220 : 300, 0.12, 'sawtooth', 0.09, 0, step >= 2 ? 120 : 180);
    if (step >= 2) {
      this.tone(784, 0.15, 'triangle', 0.16, 0.08, 1046.5);
      this.tone(1318.5, 0.22, 'sine', 0.13, 0.15);
    }
  }

  public playStopperBoing(): void {
    // Cute soft springy boing when an item bumps the gentle conveyor stopper
    this.tone(240, 0.14, 'sine', 0.13, 0, 390);
    this.tone(360, 0.16, 'triangle', 0.1, 0.09, 290);
  }

  public playFever(): void {
    // Sparkling rainbow fever arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.tone(n, 0.16, 'triangle', 0.15, i * 0.055);
    });
  }
}
