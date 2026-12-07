// Procedural Web Audio Synthesizers for ASTRALIS (Space), GLACIALIS (Glacier), and VULCANIS (Volcano)
// Zero external audio dependencies — designed for smooth crossfading across worlds.

type AudioMode = 'space' | 'glacier' | 'volcano';

class ProceduralWorldAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private droneA: OscillatorNode | null = null;
  private droneB: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private shimmerOsc: OscillatorNode | null = null;
  private shimmerGain: GainNode | null = null;
  private active = false;
  private progress = 0;

  constructor(private readonly mode: AudioMode) {}

  public isActive(): boolean {
    return this.active;
  }

  public start(): void {
    if (this.active) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.buildGraph();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.42, now + 1.2);
    }

    this.active = true;
    this.updateProgress(this.progress);
  }

  public stop(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.65);
    this.active = false;
  }

  private buildGraph(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(ctx.destination);

    // Filtered noise bed (solar wind / katabatic gale / volcanic rumble)
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      data[i] = lastOut * 3.1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    this.noiseFilter = ctx.createBiquadFilter();
    this.noiseFilter.type = this.mode === 'glacier' ? 'bandpass' : 'lowpass';
    this.noiseFilter.frequency.value =
      this.mode === 'space' ? 280 : this.mode === 'glacier' ? 520 : 140;
    this.noiseFilter.Q.value = this.mode === 'glacier' ? 2.4 : 1.2;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = this.mode === 'space' ? 0.08 : this.mode === 'glacier' ? 0.14 : 0.19;
    lfoGain.gain.value = this.mode === 'glacier' ? 140 : 45;
    lfo.connect(lfoGain);
    lfoGain.connect(this.noiseFilter.frequency);
    lfo.start();

    this.noiseGain = ctx.createGain();
    this.noiseGain.gain.value = this.mode === 'space' ? 0.18 : this.mode === 'glacier' ? 0.28 : 0.36;

    noiseSource.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.masterGain);
    noiseSource.start();

    // Harmonic drone pair
    this.droneA = ctx.createOscillator();
    this.droneB = ctx.createOscillator();
    this.droneGain = ctx.createGain();

    if (this.mode === 'space') {
      this.droneA.type = 'sine';
      this.droneB.type = 'triangle';
      this.droneA.frequency.value = 65.41; // C2
      this.droneB.frequency.value = 98.0; // G2 (open cosmic fifth)
      this.droneGain.gain.value = 0.16;
    } else if (this.mode === 'glacier') {
      this.droneA.type = 'sine';
      this.droneB.type = 'sine';
      this.droneA.frequency.value = 110.0; // A2
      this.droneB.frequency.value = 164.81; // E3
      this.droneGain.gain.value = 0.12;
    } else {
      this.droneA.type = 'triangle';
      this.droneB.type = 'sine';
      this.droneA.frequency.value = 41.2; // E1 deep magma sub
      this.droneB.frequency.value = 44.0; // slow tectonic beating
      this.droneGain.gain.value = 0.22;
    }

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = this.mode === 'volcano' ? 160 : 420;

    this.droneA.connect(droneFilter);
    this.droneB.connect(droneFilter);
    droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.masterGain);
    this.droneA.start();
    this.droneB.start();

    // Subtle upper crystalline / pulsar shimmer layer
    this.shimmerOsc = ctx.createOscillator();
    this.shimmerGain = ctx.createGain();
    this.shimmerOsc.type = 'sine';
    this.shimmerOsc.frequency.value =
      this.mode === 'space' ? 523.25 : this.mode === 'glacier' ? 659.25 : 196.0;
    this.shimmerGain.gain.value = this.mode === 'volcano' ? 0.015 : 0.03;

    this.shimmerOsc.connect(this.shimmerGain);
    this.shimmerGain.connect(this.masterGain);
    this.shimmerOsc.start();
  }

  public updateProgress(norm: number): void {
    const t = Math.max(0, Math.min(1, norm));
    this.progress = t;
    if (!this.ctx || !this.active) return;

    const now = this.ctx.currentTime;
    if (this.mode === 'space') {
      this.noiseFilter?.frequency.setTargetAtTime(320 - t * 180, now, 0.25);
      this.droneA?.frequency.setTargetAtTime(65.4 - t * 14, now, 0.35);
      this.droneB?.frequency.setTargetAtTime(98.0 - t * 18, now, 0.35);
      this.shimmerOsc?.frequency.setTargetAtTime(440 + t * 220, now, 0.3);
      this.shimmerGain?.gain.setTargetAtTime(0.025 + t * 0.04, now, 0.3);
    } else if (this.mode === 'glacier') {
      // Surface katabatic wind fades into deep crystalline subglacial silence
      this.noiseFilter?.frequency.setTargetAtTime(680 - t * 490, now, 0.25);
      this.noiseGain?.gain.setTargetAtTime(0.32 - t * 0.16, now, 0.25);
      this.droneA?.frequency.setTargetAtTime(110 - t * 48, now, 0.3);
      this.shimmerOsc?.frequency.setTargetAtTime(784 - t * 240, now, 0.3);
    } else {
      // Descending from summit fumaroles into deep magma chamber rumble
      this.noiseFilter?.frequency.setTargetAtTime(340 - t * 220, now, 0.25);
      this.droneA?.frequency.setTargetAtTime(48 - t * 12, now, 0.3);
      this.droneB?.frequency.setTargetAtTime(51 - t * 12.5, now, 0.3);
      this.droneGain?.gain.setTargetAtTime(0.14 + t * 0.18, now, 0.25);
    }
  }

  public triggerPulse(): void {
    if (!this.ctx || !this.masterGain || !this.active) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (this.mode === 'space') {
      // Radio-telescope telemetry double ping
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.55);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.4);
    } else if (this.mode === 'glacier') {
      // Crystalline ice-crevasse acoustic echo
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1318.5, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.3);
    } else {
      // Deep seismic geophone P-wave thump
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.75);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.2);
    }
  }

  public triggerSpecimenChime(wavelengthNm: number): void {
    if (!this.ctx || !this.masterGain || !this.active) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const clamped = Math.max(420, Math.min(680, wavelengthNm));
    const baseFreq =
      this.mode === 'volcano'
        ? 220 + ((680 - clamped) / 260) * 260
        : 390 + ((680 - clamped) / 260) * 520;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = this.mode === 'glacier' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.35);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.76);
  }
}

export const astralisAudio = new ProceduralWorldAudio('space');
export const glacialisAudio = new ProceduralWorldAudio('glacier');
export const vulcanisAudio = new ProceduralWorldAudio('volcano');
