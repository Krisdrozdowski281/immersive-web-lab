// Procedural Web Audio API Hydrophone & Submarine Sonar Synthesizer
// Zero external audio dependencies — dynamically responds to ocean depth (0m -> 10,935m)

class HydrophoneEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private subOsc1: OscillatorNode | null = null;
  private subOsc2: OscillatorNode | null = null;
  private subGain: GainNode | null = null;
  private shimmerOsc: OscillatorNode | null = null;
  private shimmerGain: GainNode | null = null;
  private active = false;
  private currentDepth = 0;

  public isActive(): boolean {
    return this.active;
  }

  public toggle(): boolean {
    if (this.active) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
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
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.45, now + 1.4);
    }

    this.active = true;
    this.updateDepth(this.currentDepth);
  }

  public stop(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.7);
    this.active = false;
  }

  private buildGraph(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(ctx.destination);

    // 1. Filtered Brownian Ocean Current Noise
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.2;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    this.noiseFilter = ctx.createBiquadFilter();
    this.noiseFilter.type = 'lowpass';
    this.noiseFilter.frequency.value = 320;
    this.noiseFilter.Q.value = 1.4;

    // Gentle LFO breathing on the ocean swell filter
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.11;
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain);
    lfoGain.connect(this.noiseFilter.frequency);
    lfo.start();

    this.noiseGain = ctx.createGain();
    this.noiseGain.gain.value = 0.34;

    noiseSource.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.masterGain);
    noiseSource.start();

    // 2. Deep Hydrostatic Pressure Sub-Drone (detuned dual oscillators)
    this.subOsc1 = ctx.createOscillator();
    this.subOsc2 = ctx.createOscillator();
    this.subOsc1.type = 'sine';
    this.subOsc2.type = 'triangle';
    this.subOsc1.frequency.value = 46;
    this.subOsc2.frequency.value = 69.2;

    const subFilter = ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.value = 130;

    this.subGain = ctx.createGain();
    this.subGain.gain.value = 0.04;

    this.subOsc1.connect(subFilter);
    this.subOsc2.connect(subFilter);
    subFilter.connect(this.subGain);
    this.subGain.connect(this.masterGain);

    this.subOsc1.start();
    this.subOsc2.start();

    // 3. Ethereal Crystalline Abyssal Harmonic Shimmer
    this.shimmerOsc = ctx.createOscillator();
    this.shimmerOsc.type = 'sine';
    this.shimmerOsc.frequency.value = 261.63; // C4

    this.shimmerGain = ctx.createGain();
    this.shimmerGain.gain.value = 0.012;

    const shimmerLfo = ctx.createOscillator();
    const shimmerLfoGain = ctx.createGain();
    shimmerLfo.frequency.value = 0.07;
    shimmerLfoGain.gain.value = 0.008;
    shimmerLfo.connect(shimmerLfoGain);
    shimmerLfoGain.connect(this.shimmerGain.gain);
    shimmerLfo.start();

    this.shimmerOsc.connect(this.shimmerGain);
    this.shimmerGain.connect(this.masterGain);
    this.shimmerOsc.start();
  }

  public updateDepth(depthM: number): void {
    this.currentDepth = depthM;
    if (!this.active || !this.ctx) return;

    const now = this.ctx.currentTime;
    const norm = Math.max(0, Math.min(1, depthM / 10935));

    // As depth increases: water surf filter darkens from 380Hz -> 90Hz
    if (this.noiseFilter) {
      const targetFreq = 380 * Math.pow(0.24, norm) + 55;
      this.noiseFilter.frequency.setTargetAtTime(targetFreq, now, 0.25);
    }

    // Sub-bass hydrostatic drone deepens and grows more resonant
    if (this.subGain && this.subOsc1 && this.subOsc2) {
      const droneVol = 0.03 + norm * 0.22;
      this.subGain.gain.setTargetAtTime(droneVol, now, 0.3);
      const baseHz = 52 - norm * 16; // 52Hz -> 36Hz
      this.subOsc1.frequency.setTargetAtTime(baseHz, now, 0.4);
      this.subOsc2.frequency.setTargetAtTime(baseHz * 1.498, now, 0.4);
    }

    // Ethereal shimmer pitch descends subtly from bright fifth to haunting minor
    if (this.shimmerOsc && this.shimmerGain) {
      const shimmerHz = 329.63 - norm * 110;
      this.shimmerOsc.frequency.setTargetAtTime(shimmerHz, now, 0.4);
      this.shimmerGain.gain.setTargetAtTime(0.01 + Math.sin(norm * Math.PI) * 0.022, now, 0.3);
    }
  }

  public triggerSonarPing(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Deep-sea submarine active sonar ping + cavernous echo taps
    const delays = [0, 0.42, 0.88, 1.4];
    const gains = [0.22, 0.09, 0.04, 0.016];

    delays.forEach((delay, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      const startFreq = 1280 - idx * 14 - (this.currentDepth / 10935) * 240;
      osc.frequency.setValueAtTime(startFreq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 0.96, now + delay + 0.9);

      filter.type = 'bandpass';
      filter.frequency.value = startFreq;
      filter.Q.value = 6;

      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(gains[idx], now + delay + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 1.35);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(now + delay);
      osc.stop(now + delay + 1.45);
    });
  }

  public triggerBiolumChime(wavelengthNm: number): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Map wavelength (445nm..705nm) inversely to pitch (higher energy photon = higher crystalline note)
    const ratio = (705 - Math.max(445, Math.min(705, wavelengthNm))) / 260;
    const freq = 340 + ratio * 460;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.6);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.9);
  }
}

export const hydrophone = new HydrophoneEngine();
