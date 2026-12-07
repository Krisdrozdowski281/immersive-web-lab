import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  OCEAN_ZONES,
  SPECIMENS,
  progressToDepth,
  getZoneForDepth,
} from './data/oceanData';
import {
  FOREST_STRATA,
  RAINFOREST_SPECIMENS,
  MAX_ALTITUDE_M,
  progressToAltitude,
  getStratumForAltitude,
} from './data/rainforestData';
import { hydrophone } from './audio/HydrophoneEngine';
import { rainforestAudio } from './audio/RainforestAudioEngine';
import { AbyssalCanvas, SonarWave } from './components/AbyssalCanvas';
import { TelemetryHUD, WorldTab } from './components/TelemetryHUD';
import { AbyssalHero } from './components/AbyssalHero';
import { ZoneDivider } from './components/ZoneDivider';
import { SpecimenInspector } from './components/SpecimenInspector';
import { BiolumSpectrumLab } from './components/BiolumSpectrumLab';
import { HydrothermalShowcase } from './components/HydrothermalShowcase';
import { BathymetrySonar3D } from './components/BathymetrySonar3D';
import { PressureChamberLab } from './components/PressureChamberLab';
import { ExpeditionEpilogue } from './components/ExpeditionEpilogue';

// Second World: SYLVANIS — The Vertical Rainforest (70m -> 0m -> -2m)
import { RainforestCanvas } from './components/rainforest/RainforestCanvas';
import { RainforestHero } from './components/rainforest/RainforestHero';
import { CanopyLightLab } from './components/rainforest/CanopyLightLab';
import { CanopyShowcase } from './components/rainforest/CanopyShowcase';
import { MyceliumNetwork3D } from './components/rainforest/MyceliumNetwork3D';
import { RainforestEpilogue } from './components/rainforest/RainforestEpilogue';

function getInitialWorld(): WorldTab {
  if (typeof window !== 'undefined' && window.location.hash === '#rainforest') {
    return 'rainforest';
  }
  return 'ocean';
}

export const App: React.FC = () => {
  const [activeWorld, setActiveWorld] = useState<WorldTab>(getInitialWorld);
  const [depthM, setDepthM] = useState(0);
  const [altitudeM, setAltitudeM] = useState(MAX_ALTITUDE_M);
  const [audioActive, setAudioActive] = useState(false);
  const [autoDiving, setAutoDiving] = useState(false);

  const activeWorldRef = useRef<WorldTab>(activeWorld);
  const depthRef = useRef(0);
  const altitudeRef = useRef(MAX_ALTITUDE_M);
  const accentColorRef = useRef('#5eead4');
  const sonarWavesRef = useRef<SonarWave[]>([]);
  const nextWaveIdRef = useRef(1);
  const autoDiveRef = useRef(false);

  useEffect(() => {
    activeWorldRef.current = activeWorld;
    document.title =
      activeWorld === 'ocean'
        ? 'ABYSSALIS — The Vertical Sea (0m → 10,935m)'
        : 'SYLVANIS — The Vertical Rainforest (70m → 0m)';
  }, [activeWorld]);

  useEffect(() => {
    autoDiveRef.current = autoDiving;
  }, [autoDiving]);

  const emitPulse = useCallback((clientX?: number, clientY?: number) => {
    const x = clientX ?? window.innerWidth * 0.5;
    const y = clientY ?? window.innerHeight * 0.5;
    const isOcean = activeWorldRef.current === 'ocean';
    const color = isOcean
      ? getZoneForDepth(depthRef.current).accentHex
      : getStratumForAltitude(altitudeRef.current).accentHex;

    sonarWavesRef.current.push({
      id: nextWaveIdRef.current++,
      x,
      y,
      createdAt: performance.now(),
      color,
    });

    if (sonarWavesRef.current.length > 6) {
      sonarWavesRef.current.shift();
    }

    if (isOcean) {
      hydrophone.triggerSonarPing();
    } else {
      rainforestAudio.triggerCanopyCall();
    }
  }, []);

  // Switch seamlessly between Ocean (ABYSSALIS) and Rainforest (SYLVANIS)
  const handleSwitchWorld = useCallback(
    (nextWorld: WorldTab) => {
      if (nextWorld === activeWorldRef.current) return;

      setAutoDiving(false);
      sonarWavesRef.current = [];
      setActiveWorld(nextWorld);

      // Update URL hash cleanly without jarring jump
      window.history.replaceState(
        null,
        '',
        nextWorld === 'rainforest' ? '#rainforest' : '#ocean'
      );

      // Reset scroll to the top of the newly entered biosphere
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (nextWorld === 'ocean') {
        depthRef.current = 0;
        setDepthM(0);
      } else {
        altitudeRef.current = MAX_ALTITUDE_M;
        setAltitudeM(MAX_ALTITUDE_M);
      }

      // Crossfade procedural Web Audio engine if audio is currently enabled
      if (audioActive) {
        if (nextWorld === 'ocean') {
          rainforestAudio.stop();
          hydrophone.start();
          hydrophone.updateDepth(0);
        } else {
          hydrophone.stop();
          rainforestAudio.start();
          rainforestAudio.updateAltitude(MAX_ALTITUDE_M);
        }
      }
    },
    [audioActive]
  );

  // Scroll-to-vertical-coordinate engine (Ocean Depth OR Rainforest Altitude)
  useEffect(() => {
    let ticking = false;

    const updateFromScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? window.scrollY / docHeight : 0;

      if (activeWorldRef.current === 'ocean') {
        const nextDepth = progressToDepth(progress);
        depthRef.current = nextDepth;
        accentColorRef.current = getZoneForDepth(nextDepth).accentHex;
        hydrophone.updateDepth(nextDepth);
        setDepthM(nextDepth);
      } else {
        const nextAlt = progressToAltitude(progress);
        altitudeRef.current = nextAlt;
        accentColorRef.current = getStratumForAltitude(nextAlt).accentHex;
        rainforestAudio.updateAltitude(nextAlt);
        setAltitudeM(nextAlt);
      }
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
  }, [activeWorld]);

  // Spacebar shortcut for sonar / bioacoustic call
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault();
        emitPulse();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [emitPulse]);

  // Autonomous cinematic vertical descent (pauses on user wheel/touch)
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
    const isOcean = activeWorldRef.current === 'ocean';
    if (audioActive) {
      hydrophone.stop();
      rainforestAudio.stop();
      setAudioActive(false);
    } else {
      if (isOcean) {
        hydrophone.start();
        hydrophone.updateDepth(depthRef.current);
      } else {
        rainforestAudio.start();
        rainforestAudio.updateAltitude(altitudeRef.current);
      }
      setAudioActive(true);
      setTimeout(() => emitPulse(), 180);
    }
  }, [audioActive, emitPulse]);

  const handleJumpToZone = useCallback((zoneId: string) => {
    setAutoDiving(false);
    if (zoneId === 'epipelagic' || zoneId === 'emergent') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(`zone-${zoneId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleBackgroundClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (target.closest('button, a, input, canvas.sonar-3d-canvas')) return;
      emitPulse(e.clientX, e.clientY);
    },
    [emitPulse]
  );

  const [siphonophore, atolla, vampireSquid] = SPECIMENS;
  const [blueMorpho, glassFrog, biolumFungi] = RAINFOREST_SPECIMENS;

  return (
    <div
      className={`abyssalis-root ${activeWorld === 'rainforest' ? 'is-rainforest-world' : ''}`}
      onClick={handleBackgroundClick}
    >
      {/* Live 60fps Atmosphere Canvas for Active World */}
      {activeWorld === 'ocean' ? (
        <AbyssalCanvas
          depthRef={depthRef}
          accentColorRef={accentColorRef}
          sonarWavesRef={sonarWavesRef}
        />
      ) : (
        <RainforestCanvas
          altitudeRef={altitudeRef}
          pulseWavesRef={sonarWavesRef}
        />
      )}

      {/* Dual-World Top Switcher Tabs + Elevation Rail + Live Telemetry Dock */}
      <TelemetryHUD
        activeWorld={activeWorld}
        depthM={depthM}
        altitudeM={altitudeM}
        audioActive={audioActive}
        autoDiving={autoDiving}
        onSwitchWorld={handleSwitchWorld}
        onToggleAudio={handleToggleAudio}
        onTriggerPulse={() => emitPulse()}
        onToggleAutoDive={() => setAutoDiving((v) => !v)}
        onJumpToZone={handleJumpToZone}
      />

      {/* Active World Vertical Exhibition Stream */}
      {activeWorld === 'ocean' ? (
        <main key="world-ocean" className="expedition-stream">
          <AbyssalHero
            audioActive={audioActive}
            onBeginDescent={() => handleJumpToZone('mesopelagic')}
            onToggleAudio={handleToggleAudio}
            onTriggerSonar={() => emitPulse()}
          />

          <section className="content-band prelude-band">
            <div className="editorial-callout">
              <span className="callout-depth">0m – 200m · PHOTIC BOUNDARY</span>
              <p className="callout-quote">
                “Below two hundred meters lies ninety-five percent of Earth&apos;s livable
                biosphere—a three-dimensional nocturnal universe larger than all continents
                combined.”
              </p>
              <div className="callout-meta">
                <span>OCEANIC VOLUME: 1.335 BILLION KM³</span>
                <span className="dot-sep">·</span>
                <span>AVERAGE DEPTH: 3,688 METERS</span>
              </div>
            </div>
          </section>

          <section className="content-band">
            <ZoneDivider zone={OCEAN_ZONES[1]} index={1} />
            <SpecimenInspector specimen={siphonophore} world="ocean" />
          </section>

          <section className="content-band">
            <ZoneDivider zone={OCEAN_ZONES[2]} index={2} />
            <SpecimenInspector specimen={atolla} reversed world="ocean" />
            <BiolumSpectrumLab
              onSelectAccent={(hex) => {
                accentColorRef.current = hex;
              }}
            />
            <SpecimenInspector specimen={vampireSquid} world="ocean" />
          </section>

          <section className="content-band">
            <ZoneDivider zone={OCEAN_ZONES[3]} index={3} />
            <HydrothermalShowcase />
          </section>

          <section className="content-band">
            <ZoneDivider zone={OCEAN_ZONES[4]} index={4} />
            <BathymetrySonar3D />
            <PressureChamberLab />
          </section>

          <ExpeditionEpilogue
            onAscend={() => handleJumpToZone('epipelagic')}
            onTriggerSonar={() => emitPulse()}
            onSwitchToRainforest={() => handleSwitchWorld('rainforest')}
          />
        </main>
      ) : (
        <main key="world-rainforest" className="expedition-stream">
          {/* 70m — Emergent Crown Hero */}
          <RainforestHero
            audioActive={audioActive}
            onBeginDescent={() => handleJumpToZone('canopy')}
            onToggleAudio={handleToggleAudio}
            onTriggerPulse={() => emitPulse()}
          />

          {/* Emergent Editorial Prelude */}
          <section className="content-band prelude-band">
            <div className="editorial-callout is-forest-callout">
              <span className="callout-depth is-forest-kicker">
                70m – 45m · EMERGENT SKYLINE
              </span>
              <p className="callout-quote">
                “A tropical rainforest is not a flat carpet of trees—it is a seventy-meter-tall
                vertical metropolis where sunlight, wind, and entire food webs stratify floor by
                floor.”
              </p>
              <div className="callout-meta">
                <span>CANOPY BIODIVERSITY: &gt; 70% ABOVE 25M</span>
                <span className="dot-sep">·</span>
                <span>ANNUAL RAINFALL: 3,200 MM</span>
              </div>
            </div>
          </section>

          {/* 45m — Upper Canopy */}
          <section className="content-band">
            <ZoneDivider stratum={FOREST_STRATA[1]} index={1} />
            <SpecimenInspector specimen={blueMorpho} world="rainforest" />
            <CanopyShowcase />
          </section>

          {/* 25m — Understory */}
          <section className="content-band">
            <ZoneDivider stratum={FOREST_STRATA[2]} index={2} />
            <SpecimenInspector specimen={glassFrog} reversed world="rainforest" />
            <CanopyLightLab />
          </section>

          {/* 5m — Forest Floor */}
          <section className="content-band">
            <ZoneDivider stratum={FOREST_STRATA[3]} index={3} />
            <SpecimenInspector specimen={biolumFungi} world="rainforest" />
          </section>

          {/* 0m -> -2m — Mycelial Web */}
          <section className="content-band">
            <ZoneDivider stratum={FOREST_STRATA[4]} index={4} />
            <MyceliumNetwork3D />
          </section>

          {/* 0.0m — Forest Floor & Rhizosphere Arrival */}
          <RainforestEpilogue
            onAscend={() => handleJumpToZone('emergent')}
            onTriggerPulse={() => emitPulse()}
            onSwitchToOcean={() => handleSwitchWorld('ocean')}
          />
        </main>
      )}
    </div>
  );
};

export default App;
