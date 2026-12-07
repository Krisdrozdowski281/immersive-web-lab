// Procedural Web Audio API Tropical Rainforest Bioacoustics Synthesizer
// Zero external audio files — dynamically responds to canopy altitude (70m -> -2m)

class RainforestAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private cicadaOsc: OscillatorNode | null = null;
  private cicadaGain: GainNode | null = null;
  private earthOsc: OscillatorNode | null = null;
  private earthGain: GainNode | null = null;
  private active = false;
  private currentAltM = 70;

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
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.42, now + 1.2);
    }

    this.active = true;
    this.updateAltitude(this.currentAltM);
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

    // 1. Pink-ish Canopy Wind & Gentle Rainforest Foliage Rustle
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 1.4;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 740;
    this.windFilter.Q.value = 0.85;

    const gustLfo = ctx.createOscillator();
    const gustDepth = ctx.createGain();
    gustLfo.frequency.value = 0.14;
    gustDepth.gain.value = 210;
    gustLfo.connect(gustDepth);
    gustDepth.connect(this.windFilter.frequency);
    gustLfo.start();

    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.28;

    noiseSrc.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);
    noiseSrc.start();

    // 2. Soft High-Canopy Cicada / Tropical Cricket Harmonic Shimmer
    this.cicadaOsc = ctx.createOscillator();
    this.cicadaOsc.type = 'triangle';
    this.cicadaOsc.frequency.value = 4120;

    const cicadaFilter = ctx.createBiquadFilter();
    cicadaFilter.type = 'bandpass';
    cicadaFilter.frequency.value = 4120;
    cicadaFilter.Q.value = 12;

    this.cicadaGain = ctx.createGain();
    this.cicadaGain.gain.value = 0.008;

    const pulseLfo = ctx.createOscillator();
    const pulseDepth = ctx.createGain();
    pulseLfo.frequency.value = 6.5;
    pulseDepth.gain.value = 0.005;
    pulseLfo.connect(pulseDepth);
    pulseDepth.connect(this.cicadaGain.gain);
    pulseLfo.start();

    this.cicadaOsc.connect(cicadaFilter);
    cicadaFilter.connect(this.cicadaGain);
    this.cicadaGain.connect(this.masterGain);
    this.cicadaOsc.start();

    // 3. Warm Earthy Forest-Floor / Mycelial Resonance Drone
    this.earthOsc = ctx.createOscillator();
    this.earthOsc.type = 'sine';
    this.earthOsc.frequency.value = 110; // warm A2

    this.earthGain = ctx.createGain();
    this.earthGain.gain.value = 0.02;

    this.earthOsc.connect(this.earthGain);
    this.earthGain.connect(this.masterGain);
    this.earthOsc.start();
  }

  public updateAltitude(altM: number): void {
    this.currentAltM = altM;
    if (!this.active || !this.ctx) return;
    const now = this.ctx.currentTime;
    // norm: 1 at 70m emergent crown, 0 at forest floor/mycelium
    const norm = Math.max(0, Math.min(1, altM / 70));

    // High crown = airy wind (950Hz); floor = damp hushed rain/mist (280Hz)
    if (this.windFilter && this.windGain) {
      this.windFilter.frequency.setTargetAtTime(260 + norm * 720, now, 0.3);
      this.windGain.gain.setTargetAtTime(0.16 + norm * 0.22, now, 0.3);
    }

    // Cicada chorus peaks in the warm mid-canopy & understory (10m..40m)
    if (this.cicadaGain) {
      const midPeak = Math.sin(norm * Math.PI);
      this.cicadaGain.gain.setTargetAtTime(0.003 + midPeak * 0.015, now, 0.35);
    }

    // Warm mycelial resonance grows gently near the forest floor
    if (this.earthGain && this.earthOsc) {
      const floorFactor = 1 - norm;
      this.earthGain.gain.setTargetAtTime(0.012 + floorFactor * 0.08, now, 0.35);
      this.earthOsc.frequency.setTargetAtTime(110 - floorFactor * 28, now, 0.4);
    }
  }

  // Synthesized tropical canopy bird / glass-frog bioacoustic call with lush echo
  public triggerCanopyCall(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const isFloor = this.currentAltM < 12;

    const notes = isFloor ? [587.33, 440, 523.25] : [1174.66, 1567.98, 1318.51];
    const delays = [0, 0.14, 0.34];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + delays[idx];

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * (isFloor ? 0.96 : 1.07), t0 + 0.16);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.095 - idx * 0.02, t0 + 0.022);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t0);
      osc.stop(t0 + 0.6);
    });
  }

  public triggerBotanicalChime(wavelengthNm = 525): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const ratio = (700 - Math.max(440, Math.min(700, wavelengthNm))) / 260;
    const freq = 392 + ratio * 380;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }
}

export const rainforestAudio = new RainforestAudioEngine();
