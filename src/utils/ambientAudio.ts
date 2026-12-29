/**
 * Gentle procedural nature soundscape using Web Audio API
 * (soft woodland breeze, babbling brook filter, and occasional warm bird chirps).
 * Zero external assets, starts only on explicit user interaction.
 */
class NatureAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private chirpTimer: number | null = null;
  private active = false;

  public toggle(): boolean {
    if (this.active) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public start(): void {
    if (this.active) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    const ctx = this.ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 1.2);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Gentle filtered brook / breeze noise buffer
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.025 * white) / 1.025;
      lastOut = data[i];
      data[i] *= 2.8;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const brookFilter = ctx.createBiquadFilter();
    brookFilter.type = 'bandpass';
    brookFilter.frequency.value = 520;
    brookFilter.Q.value = 0.9;

    const brookGain = ctx.createGain();
    brookGain.gain.value = 0.36;

    noise.connect(brookFilter);
    brookFilter.connect(brookGain);
    brookGain.connect(master);
    noise.start();

    // Soft LFO modulating brook shimmer
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.22;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(brookFilter.frequency);
    lfo.start();

    this.active = true;
    this.scheduleChirp();
  }

  private scheduleChirp(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const delay = 2200 + Math.random() * 3800;
    this.chirpTimer = window.setTimeout(() => {
      this.playBirdChirp();
      this.scheduleChirp();
    }, delay);
  }

  private playBirdChirp(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const baseFreq = 1900 + Math.random() * 900;

    for (let note = 0; note < 2; note++) {
      const start = now + note * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * (note === 0 ? 1.32 : 1.18), start + 0.08);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, start + 0.13);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.15);
    }
  }

  public playGreetingChime(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.065 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.3);
    });
  }

  public stop(): void {
    this.active = false;
    if (this.chirpTimer !== null) {
      clearTimeout(this.chirpTimer);
      this.chirpTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const natureAudio = new NatureAudioEngine();
