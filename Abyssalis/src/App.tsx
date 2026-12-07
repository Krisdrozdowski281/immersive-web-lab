import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  OCEAN_ZONES,
  SPECIMENS,
  progressToDepth,
  getZoneForDepth,
} from './data/oceanData';
import { hydrophone } from './audio/HydrophoneEngine';
import { AbyssalCanvas, SonarWave } from './components/AbyssalCanvas';
import { TelemetryHUD } from './components/TelemetryHUD';
import { AbyssalHero } from './components/AbyssalHero';
import { ZoneDivider } from './components/ZoneDivider';
import { SpecimenInspector } from './components/SpecimenInspector';
import { BiolumSpectrumLab } from './components/BiolumSpectrumLab';
import { HydrothermalShowcase } from './components/HydrothermalShowcase';
import { BathymetrySonar3D } from './components/BathymetrySonar3D';
import { PressureChamberLab } from './components/PressureChamberLab';
import { ExpeditionEpilogue } from './components/ExpeditionEpilogue';

export const App: React.FC = () => {
  const [depthM, setDepthM] = useState(0);
  const [audioActive, setAudioActive] = useState(false);
  const [autoDiving, setAutoDiving] = useState(false);

  const depthRef = useRef(0);
  const accentColorRef = useRef('#5eead4');
  const sonarWavesRef = useRef<SonarWave[]>([]);
  const nextWaveIdRef = useRef(1);
  const autoDiveRef = useRef(false);

  useEffect(() => {
    autoDiveRef.current = autoDiving;
  }, [autoDiving]);

  const emitSonar = useCallback((clientX?: number, clientY?: number) => {
    const x = clientX ?? window.innerWidth * 0.5;
    const y = clientY ?? window.innerHeight * 0.5;
    const zone = getZoneForDepth(depthRef.current);

    sonarWavesRef.current.push({
      id: nextWaveIdRef.current++,
      x,
      y,
      createdAt: performance.now(),
      color: zone.accentHex,
    });

    if (sonarWavesRef.current.length > 6) {
      sonarWavesRef.current.shift();
    }

    hydrophone.triggerSonarPing();
  }, []);

  // Scroll-to-depth engine (throttled via rAF for ultra-smooth 60fps updates)
  useEffect(() => {
    let ticking = false;

    const updateFromScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? window.scrollY / docHeight : 0;
      const nextDepth = progressToDepth(progress);

      depthRef.current = nextDepth;
      const zone = getZoneForDepth(nextDepth);
      accentColorRef.current = zone.accentHex;

      hydrophone.updateDepth(nextDepth);
      setDepthM(nextDepth);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Spacebar shortcut for sonar ping
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault();
        emitSonar();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [emitSonar]);

  // Autonomous cinematic submersible cruise (pauses automatically on user wheel/touch)
  useEffect(() => {
    if (!autoDiving) return;

    let rafId = 0;
    const cancelOnManualInput = () => {
      setAutoDiving(false);
    };

    window.addEventListener('wheel', cancelOnManualInput, { passive: true });
    window.addEventListener('touchstart', cancelOnManualInput, { passive: true });

    const step = () => {
      if (!autoDiveRef.current) return;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxScroll - 2) {
        setAutoDiving(false);
        return;
      }
      window.scrollBy({ top: 1.75, behavior: 'auto' });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', cancelOnManualInput);
      window.removeEventListener('touchstart', cancelOnManualInput);
    };
  }, [autoDiving]);

  const handleToggleAudio = useCallback(() => {
    const next = hydrophone.toggle();
    setAudioActive(next);
    if (next) {
      hydrophone.updateDepth(depthRef.current);
      setTimeout(() => emitSonar(), 180);
    }
  }, [emitSonar]);

  const handleJumpToZone = useCallback((zoneId: string) => {
    setAutoDiving(false);
    if (zoneId === 'epipelagic') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(`zone-${zoneId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleOceanClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (target.closest('button, a, input, canvas.sonar-3d-canvas')) return;
      emitSonar(e.clientX, e.clientY);
    },
    [emitSonar]
  );

  const siphonophore = SPECIMENS[0];
  const atolla = SPECIMENS[1];
  const vampireSquid = SPECIMENS[2];

  return (
    <div className="abyssalis-root" onClick={handleOceanClick}>
      {/* Live 60fps Volumetric Ocean, Marine Snow, Bioluminescence & Sonar Canvas */}
      <AbyssalCanvas
        depthRef={depthRef}
        accentColorRef={accentColorRef}
        sonarWavesRef={sonarWavesRef}
      />

      {/* Precision Submersible Telemetry HUD */}
      <TelemetryHUD
        depthM={depthM}
        audioActive={audioActive}
        autoDiving={autoDiving}
        onToggleAudio={handleToggleAudio}
        onTriggerSonar={() => emitSonar()}
        onToggleAutoDive={() => setAutoDiving((v) => !v)}
        onJumpToZone={handleJumpToZone}
      />

      {/* Vertical Pelagic Exhibition Stream */}
      <main className="expedition-stream">
        {/* 0m — Epipelagic Hero */}
        <AbyssalHero
          audioActive={audioActive}
          onBeginDescent={() => handleJumpToZone('mesopelagic')}
          onToggleAudio={handleToggleAudio}
          onTriggerSonar={() => emitSonar()}
        />

        {/* Epipelagic Editorial Prelude */}
        <section className="content-band prelude-band">
          <div className="editorial-callout">
            <span className="callout-depth">0m – 200m · PHOTIC BOUNDARY</span>
            <p className="callout-quote">
              “Below two hundred meters lies ninety-five percent of Earth&apos;s livable biosphere—a
              three-dimensional nocturnal universe larger than all continents combined.”
            </p>
            <div className="callout-meta">
              <span>OCEANIC VOLUME: 1.335 BILLION KM³</span>
              <span className="dot-sep">·</span>
              <span>AVERAGE DEPTH: 3,688 METERS</span>
            </div>
          </div>
        </section>

        {/* 200m — Mesopelagic (Twilight Zone) */}
        <section className="content-band">
          <ZoneDivider zone={OCEAN_ZONES[1]} index={1} />
          <SpecimenInspector specimen={siphonophore} />
        </section>

        {/* 1,000m — Bathypelagic (Midnight Zone) */}
        <section className="content-band">
          <ZoneDivider zone={OCEAN_ZONES[2]} index={2} />
          <SpecimenInspector specimen={atolla} reversed />
          <BiolumSpectrumLab
            onSelectAccent={(hex) => {
              accentColorRef.current = hex;
            }}
          />
          <SpecimenInspector specimen={vampireSquid} />
        </section>

        {/* 4,000m — Abyssopelagic (Abyssal Plain & Hydrothermal Vents) */}
        <section className="content-band">
          <ZoneDivider zone={OCEAN_ZONES[3]} index={3} />
          <HydrothermalShowcase />
        </section>

        {/* 6,000m — Hadalpelagic (Mariana Trench 3D Sonar & Pressure Lab) */}
        <section className="content-band">
          <ZoneDivider zone={OCEAN_ZONES[4]} index={4} />
          <BathymetrySonar3D />
          <PressureChamberLab />
        </section>

        {/* 10,935m — Challenger Deep Arrival */}
        <ExpeditionEpilogue
          onAscend={() => handleJumpToZone('epipelagic')}
          onTriggerSonar={() => emitSonar()}
        />
      </main>
    </div>
  );
};

export default App;
