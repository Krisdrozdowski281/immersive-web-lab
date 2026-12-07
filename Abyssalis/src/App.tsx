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
import {
  SPACE_STRATA,
  SPACE_SPECIMENS,
  SPACE_MILESTONES,
  progressToCosmicIndex,
  getSpaceStratum,
} from './data/astralisData';
import {
  GLACIER_STRATA,
  GLACIER_SPECIMENS,
  GLACIER_MILESTONES,
  progressToIceDepth,
  getGlacierStratum,
} from './data/glacialisData';
import {
  VOLCANO_STRATA,
  VOLCANO_SPECIMENS,
  VOLCANO_MILESTONES,
  MAX_VOLCANO_ELEV_M,
  progressToVolcanoElev,
  getVolcanoStratum,
} from './data/vulcanisData';
import {
  WORLD_REGISTRY,
  WorldTab,
  getSpecimensForZone,
} from './worlds/types';
import { hydrophone } from './audio/HydrophoneEngine';
import { rainforestAudio } from './audio/RainforestAudioEngine';
import {
  astralisAudio,
  glacialisAudio,
  vulcanisAudio,
} from './audio/WorldAudioEngines';

// Shared & Ocean (ABYSSALIS) components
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
import { WorldEpilogue } from './components/WorldEpilogue';

// World 2: SYLVANIS — The Vertical Rainforest (70m -> 0m -> -2m)
import { RainforestCanvas } from './components/rainforest/RainforestCanvas';
import { RainforestHero } from './components/rainforest/RainforestHero';
import { CanopyLightLab } from './components/rainforest/CanopyLightLab';
import { CanopyShowcase } from './components/rainforest/CanopyShowcase';
import { MyceliumNetwork3D } from './components/rainforest/MyceliumNetwork3D';
import { RainforestEpilogue } from './components/rainforest/RainforestEpilogue';

// World 3: ASTRALIS — Deep-Space & Exoplanet Observatory (100km -> 1,200ly)
import { AstralisCanvas } from './components/space/AstralisCanvas';
import { AstralisHero } from './components/space/AstralisHero';
import { OrbitalMechanicsLab } from './components/space/OrbitalMechanicsLab';
import { ExoplanetSpectrometerLab } from './components/space/ExoplanetSpectrometerLab';

// World 4: GLACIALIS — Polar & Sub-Glacial Abyss (0m -> -4,000m)
import { GlacialisCanvas } from './components/glacier/GlacialisCanvas';
import { GlacialisHero } from './components/glacier/GlacialisHero';
import { IceCoreLab } from './components/glacier/IceCoreLab';
import { SubglacialRadar3D } from './components/glacier/SubglacialRadar3D';

// World 5: VULCANIS — Volcanic & Tectonic Descent (+3,200m -> -12km)
import { VulcanisCanvas } from './components/volcano/VulcanisCanvas';
import { VulcanisHero } from './components/volcano/VulcanisHero';
import { MagmaDynamicsLab } from './components/volcano/MagmaDynamicsLab';
import { CalderaSeismic3D } from './components/volcano/CalderaSeismic3D';

function getInitialWorld(): WorldTab {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash;
    const match = WORLD_REGISTRY.find((w) => w.hash === hash);
    if (match) return match.id;
  }
  return 'ocean';
}

function stopAllAudio(): void {
  hydrophone.stop();
  rainforestAudio.stop();
  astralisAudio.stop();
  glacialisAudio.stop();
  vulcanisAudio.stop();
}

export const App: React.FC = () => {
  const [activeWorld, setActiveWorld] = useState<WorldTab>(getInitialWorld);
  const [depthM, setDepthM] = useState(0);
  const [altitudeM, setAltitudeM] = useState(MAX_ALTITUDE_M);
  const [cosmicIndex, setCosmicIndex] = useState(0);
  const [iceDepthM, setIceDepthM] = useState(0);
  const [volcanoElevM, setVolcanoElevM] = useState(MAX_VOLCANO_ELEV_M);
  const [audioActive, setAudioActive] = useState(false);
  const [autoDiving, setAutoDiving] = useState(false);

  const activeWorldRef = useRef<WorldTab>(activeWorld);
  const depthRef = useRef(0);
  const altitudeRef = useRef(MAX_ALTITUDE_M);
  const cosmicRef = useRef(0);
  const iceDepthRef = useRef(0);
  const volcanoElevRef = useRef(MAX_VOLCANO_ELEV_M);
  const accentColorRef = useRef('#5eead4');
  const sonarWavesRef = useRef<SonarWave[]>([]);
  const nextWaveIdRef = useRef(1);
  const autoDiveRef = useRef(false);

  useEffect(() => {
    activeWorldRef.current = activeWorld;
    const entry = WORLD_REGISTRY.find((w) => w.id === activeWorld);
    if (entry) {
      document.title = `${entry.name} — ${entry.tagline} (${entry.rangeLabel})`;
    }
  }, [activeWorld]);

  useEffect(() => {
    autoDiveRef.current = autoDiving;
  }, [autoDiving]);

  const emitPulse = useCallback((clientX?: number, clientY?: number) => {
    const x = clientX ?? window.innerWidth * 0.5;
    const y = clientY ?? window.innerHeight * 0.5;
    const world = activeWorldRef.current;

    let color = '#5eead4';
    if (world === 'ocean') {
      color = getZoneForDepth(depthRef.current).accentHex;
      hydrophone.triggerSonarPing();
    } else if (world === 'rainforest') {
      color = getStratumForAltitude(altitudeRef.current).accentHex;
      rainforestAudio.triggerCanopyCall();
    } else if (world === 'space') {
      color = getSpaceStratum(cosmicRef.current).accentHex;
      astralisAudio.triggerPulse();
    } else if (world === 'glacier') {
      color = getGlacierStratum(iceDepthRef.current).accentHex;
      glacialisAudio.triggerPulse();
    } else {
      color = getVolcanoStratum(volcanoElevRef.current).accentHex;
      vulcanisAudio.triggerPulse();
    }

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
  }, []);

  const handleSwitchWorld = useCallback(
    (nextWorld: WorldTab) => {
      if (nextWorld === activeWorldRef.current) return;

      setAutoDiving(false);
      sonarWavesRef.current = [];
      setActiveWorld(nextWorld);

      const entry = WORLD_REGISTRY.find((w) => w.id === nextWorld);
      if (entry) {
        window.history.replaceState(null, '', entry.hash);
      }

      window.scrollTo({ top: 0, behavior: 'auto' });

      depthRef.current = 0;
      setDepthM(0);
      altitudeRef.current = MAX_ALTITUDE_M;
      setAltitudeM(MAX_ALTITUDE_M);
      cosmicRef.current = 0;
      setCosmicIndex(0);
      iceDepthRef.current = 0;
      setIceDepthM(0);
      volcanoElevRef.current = MAX_VOLCANO_ELEV_M;
      setVolcanoElevM(MAX_VOLCANO_ELEV_M);

      if (audioActive) {
        stopAllAudio();
        if (nextWorld === 'ocean') {
          hydrophone.start();
          hydrophone.updateDepth(0);
        } else if (nextWorld === 'rainforest') {
          rainforestAudio.start();
          rainforestAudio.updateAltitude(MAX_ALTITUDE_M);
        } else if (nextWorld === 'space') {
          astralisAudio.start();
          astralisAudio.updateProgress(0);
        } else if (nextWorld === 'glacier') {
          glacialisAudio.start();
          glacialisAudio.updateProgress(0);
        } else {
          vulcanisAudio.start();
          vulcanisAudio.updateProgress(0);
        }
      }
    },
    [audioActive]
  );

  // Scroll-to-vertical-coordinate engine across all 5 worlds
  useEffect(() => {
    let ticking = false;

    const updateFromScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
      const world = activeWorldRef.current;

      if (world === 'ocean') {
        const nextDepth = progressToDepth(progress);
        depthRef.current = nextDepth;
        accentColorRef.current = getZoneForDepth(nextDepth).accentHex;
        hydrophone.updateDepth(nextDepth);
        setDepthM(nextDepth);
      } else if (world === 'rainforest') {
        const nextAlt = progressToAltitude(progress);
        altitudeRef.current = nextAlt;
        accentColorRef.current = getStratumForAltitude(nextAlt).accentHex;
        rainforestAudio.updateAltitude(nextAlt);
        setAltitudeM(nextAlt);
      } else if (world === 'space') {
        const nextCosmic = progressToCosmicIndex(progress);
        cosmicRef.current = nextCosmic;
        accentColorRef.current = getSpaceStratum(nextCosmic).accentHex;
        astralisAudio.updateProgress(progress);
        setCosmicIndex(nextCosmic);
      } else if (world === 'glacier') {
        const nextIce = progressToIceDepth(progress);
        iceDepthRef.current = nextIce;
        accentColorRef.current = getGlacierStratum(nextIce).accentHex;
        glacialisAudio.updateProgress(progress);
        setIceDepthM(nextIce);
      } else {
        const nextElev = progressToVolcanoElev(progress);
        volcanoElevRef.current = nextElev;
        accentColorRef.current = getVolcanoStratum(nextElev).accentHex;
        vulcanisAudio.updateProgress(progress);
        setVolcanoElevM(nextElev);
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

  // Keyboard shortcuts: Space for pulse, 1–5 for instant world switching
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        emitPulse();
      } else if (e.key >= '1' && e.key <= String(WORLD_REGISTRY.length)) {
        const idx = Number(e.key) - 1;
        const target = WORLD_REGISTRY[idx];
        if (target) {
          handleSwitchWorld(target.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [emitPulse, handleSwitchWorld]);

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
    const world = activeWorldRef.current;
    if (audioActive) {
      stopAllAudio();
      setAudioActive(false);
    } else {
      if (world === 'ocean') {
        hydrophone.start();
        hydrophone.updateDepth(depthRef.current);
      } else if (world === 'rainforest') {
        rainforestAudio.start();
        rainforestAudio.updateAltitude(altitudeRef.current);
      } else if (world === 'space') {
        astralisAudio.start();
        astralisAudio.updateProgress(cosmicRef.current / 1000);
      } else if (world === 'glacier') {
        glacialisAudio.start();
        glacialisAudio.updateProgress(iceDepthRef.current / 4000);
      } else {
        vulcanisAudio.start();
        vulcanisAudio.updateProgress((MAX_VOLCANO_ELEV_M - volcanoElevRef.current) / 15200);
      }
      setAudioActive(true);
      setTimeout(() => emitPulse(), 180);
    }
  }, [audioActive, emitPulse]);

  const handleJumpToZone = useCallback((zoneId: string) => {
    setAutoDiving(false);
    if (
      zoneId === 'epipelagic' ||
      zoneId === 'emergent' ||
      zoneId === 'karman' ||
      zoneId === 'polar-surface' ||
      zoneId === 'ash-plume'
    ) {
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

  const worldRootClass =
    activeWorld === 'rainforest'
      ? 'is-rainforest-world'
      : activeWorld === 'space'
        ? 'is-space-world'
        : activeWorld === 'glacier'
          ? 'is-glacier-world'
          : activeWorld === 'volcano'
            ? 'is-volcano-world'
            : '';

  return (
    <div
      className={`abyssalis-root ${worldRootClass}`}
      onClick={handleBackgroundClick}
    >
      {/* Live 60fps Atmosphere Canvas for Active World */}
      {activeWorld === 'ocean' && (
        <AbyssalCanvas
          depthRef={depthRef}
          accentColorRef={accentColorRef}
          sonarWavesRef={sonarWavesRef}
        />
      )}
      {activeWorld === 'rainforest' && (
        <RainforestCanvas
          altitudeRef={altitudeRef}
          pulseWavesRef={sonarWavesRef}
        />
      )}
      {activeWorld === 'space' && (
        <AstralisCanvas
          cosmicRef={cosmicRef}
          pulseWavesRef={sonarWavesRef}
        />
      )}
      {activeWorld === 'glacier' && (
        <GlacialisCanvas
          iceDepthRef={iceDepthRef}
          pulseWavesRef={sonarWavesRef}
        />
      )}
      {activeWorld === 'volcano' && (
        <VulcanisCanvas
          volcanoElevRef={volcanoElevRef}
          pulseWavesRef={sonarWavesRef}
        />
      )}

      {/* Multi-World Switcher Tabs + Elevation Rail + Live Telemetry Dock */}
      <TelemetryHUD
        activeWorld={activeWorld}
        depthM={depthM}
        altitudeM={altitudeM}
        cosmicIndex={cosmicIndex}
        iceDepthM={iceDepthM}
        volcanoElevM={volcanoElevM}
        audioActive={audioActive}
        autoDiving={autoDiving}
        onSwitchWorld={handleSwitchWorld}
        onToggleAudio={handleToggleAudio}
        onTriggerPulse={() => emitPulse()}
        onToggleAutoDive={() => setAutoDiving((v) => !v)}
        onJumpToZone={handleJumpToZone}
      />

      {/* ================= WORLD 1: ABYSSALIS (OCEAN) ================= */}
      {activeWorld === 'ocean' && (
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
      )}

      {/* ================= WORLD 2: SYLVANIS (RAINFOREST) ================= */}
      {activeWorld === 'rainforest' && (
        <main key="world-rainforest" className="expedition-stream">
          <RainforestHero
            audioActive={audioActive}
            onBeginDescent={() => handleJumpToZone('canopy')}
            onToggleAudio={handleToggleAudio}
            onTriggerPulse={() => emitPulse()}
          />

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

          <section className="content-band">
            <ZoneDivider stratum={FOREST_STRATA[1]} index={1} />
            <SpecimenInspector specimen={blueMorpho} world="rainforest" />
            <CanopyShowcase />
          </section>

          <section className="content-band">
            <ZoneDivider stratum={FOREST_STRATA[2]} index={2} />
            <SpecimenInspector specimen={glassFrog} reversed world="rainforest" />
            <CanopyLightLab />
          </section>

          <section className="content-band">
            <ZoneDivider stratum={FOREST_STRATA[3]} index={3} />
            <SpecimenInspector specimen={biolumFungi} world="rainforest" />
          </section>

          <section className="content-band">
            <ZoneDivider stratum={FOREST_STRATA[4]} index={4} />
            <MyceliumNetwork3D />
          </section>

          <RainforestEpilogue
            onAscend={() => handleJumpToZone('emergent')}
            onTriggerPulse={() => emitPulse()}
            onSwitchToOcean={() => handleSwitchWorld('ocean')}
          />
        </main>
      )}

      {/* ================= WORLD 3: ASTRALIS (DEEP SPACE & EXOPLANETS) ================= */}
      {activeWorld === 'space' && (
        <main key="world-space" className="expedition-stream">
          <AstralisHero
            audioActive={audioActive}
            onBeginVoyage={() => handleJumpToZone('heliosphere')}
            onToggleAudio={handleToggleAudio}
            onTriggerPulse={() => emitPulse()}
          />

          <section className="content-band prelude-band">
            <div className="editorial-callout">
              <span className="callout-depth is-space-kicker">
                100 KM · ATMOSPHERIC LIMB
              </span>
              <p className="callout-quote">
                “Every star visible to the naked eye is statistically accompanied by worlds—from
                subsurface cryo-oceans around Saturn to twilight seas circling red dwarfs.”
              </p>
              <div className="callout-meta">
                <span>MILKY WAY PLANETS: ~100–400 BILLION</span>
                <span className="dot-sep">·</span>
                <span>NEAREST EXOPLANET: 4.24 LIGHT-YEARS</span>
              </div>
            </div>
          </section>

          {SPACE_STRATA.slice(1).map((stratum, idx) => {
            const stratumSpecimens = getSpecimensForZone(SPACE_SPECIMENS, stratum.id);
            return (
              <section key={stratum.id} className="content-band">
                <ZoneDivider worldStratum={stratum} codePrefix="SECTOR" index={idx + 1} />
                {stratumSpecimens.map((sp, spIdx) => (
                  <SpecimenInspector
                    key={sp.id}
                    specimen={sp}
                    reversed={(idx + spIdx) % 2 === 1}
                    world="space"
                  />
                ))}
                {stratum.id === 'exoplanets' && <OrbitalMechanicsLab />}
                {stratum.id === 'deep-field' && <ExoplanetSpectrometerLab />}
              </section>
            );
          })}

          <WorldEpilogue
            id="astralis-end"
            activeWorld="space"
            badgeLabel="OBSERVATORY DEEP-FIELD ARRIVAL"
            monumentValue="1,200"
            monumentUnit="LY"
            title="The Exoplanet Horizon"
            lead="From microscopic vacuum-hardened tardigrades in Low Earth Orbit to spectroscopic water vapor across red-dwarf systems, every new observatory expands the census of living worlds."
            accentHex="#f5b942"
            ascendLabel="Return to Kármán Line"
            pulseLabel="Transmit Radio Ping"
            milestones={SPACE_MILESTONES}
            specimenCount={SPACE_SPECIMENS.length}
            stratumCount={SPACE_STRATA.length}
            onAscend={() => handleJumpToZone('karman')}
            onTriggerPulse={() => emitPulse()}
            onSwitchWorld={handleSwitchWorld}
          />
        </main>
      )}

      {/* ================= WORLD 4: GLACIALIS (POLAR & SUB-GLACIAL ABYSS) ================= */}
      {activeWorld === 'glacier' && (
        <main key="world-glacier" className="expedition-stream">
          <GlacialisHero
            audioActive={audioActive}
            onBeginDescent={() => handleJumpToZone('crevasse')}
            onToggleAudio={handleToggleAudio}
            onTriggerPulse={() => emitPulse()}
          />

          <section className="content-band prelude-band">
            <div className="editorial-callout">
              <span className="callout-depth is-glacier-kicker">
                0 M – -60 M · POLAR FIRN BOUNDARY
              </span>
              <p className="callout-quote">
                “Antarctica’s four-kilometer ice cap is both a frozen library of ancient skies and
                a living crucible where clear-blooded fish and winged mollusks thrive below zero.”
              </p>
              <div className="callout-meta">
                <span>ANTARCTIC ICE VOLUME: 26.5 MILLION KM³</span>
                <span className="dot-sep">·</span>
                <span>SUBGLACIAL LAKES: 400+ MAPPED</span>
              </div>
            </div>
          </section>

          {GLACIER_STRATA.slice(1).map((stratum, idx) => {
            const stratumSpecimens = getSpecimensForZone(GLACIER_SPECIMENS, stratum.id);
            return (
              <section key={stratum.id} className="content-band">
                <ZoneDivider worldStratum={stratum} codePrefix="STRATUM" index={idx + 1} />
                {stratumSpecimens.map((sp, spIdx) => (
                  <SpecimenInspector
                    key={sp.id}
                    specimen={sp}
                    reversed={(idx + spIdx) % 2 === 1}
                    world="glacier"
                  />
                ))}
                {stratum.id === 'ancient-ice' && <IceCoreLab />}
                {stratum.id === 'subglacial-lake' && <SubglacialRadar3D />}
              </section>
            );
          })}

          <WorldEpilogue
            id="glacialis-end"
            activeWorld="glacier"
            badgeLabel="LAKE VOSTOK BASIN ARRIVAL"
            monumentValue="-4,000"
            monumentUnit="M"
            title="The Sealed Subglacial Sea"
            lead="Beneath 350 atmospheres of ancient ice lies a liquid freshwater abyss cut off from sunlight for fifteen million years—our closest terrestrial preview of Jupiter’s icy moon Europa."
            accentHex="#7dd3fc"
            ascendLabel="Ascend to Antarctic Plateau"
            pulseLabel="Emit Ice Echo"
            milestones={GLACIER_MILESTONES}
            specimenCount={GLACIER_SPECIMENS.length}
            stratumCount={GLACIER_STRATA.length}
            onAscend={() => handleJumpToZone('polar-surface')}
            onTriggerPulse={() => emitPulse()}
            onSwitchWorld={handleSwitchWorld}
          />
        </main>
      )}

      {/* ================= WORLD 5: VULCANIS (VOLCANIC & TECTONIC DESCENT) ================= */}
      {activeWorld === 'volcano' && (
        <main key="world-volcano" className="expedition-stream">
          <VulcanisHero
            audioActive={audioActive}
            onBeginDescent={() => handleJumpToZone('caldera-rim')}
            onToggleAudio={handleToggleAudio}
            onTriggerPulse={() => emitPulse()}
          />

          <section className="content-band prelude-band">
            <div className="editorial-callout">
              <span className="callout-depth is-volcano-kicker">
                +3,200 M → +1,400 M · SUMMIT CALDERA
              </span>
              <p className="callout-quote">
                “Volcanism is Earth’s planetary heartbeat—forging fresh basalt crust, sculpting
                atmospheres, and sustaining iron-armored fauna in superheated darkness.”
              </p>
              <div className="callout-meta">
                <span>ACTIVE SUBAERIAL VOLCANOES: ~1,350</span>
                <span className="dot-sep">·</span>
                <span>MID-OCEAN RIFT LENGTH: 65,000 KM</span>
              </div>
            </div>
          </section>

          {VOLCANO_STRATA.slice(1).map((stratum, idx) => {
            const stratumSpecimens = getSpecimensForZone(VOLCANO_SPECIMENS, stratum.id);
            return (
              <section key={stratum.id} className="content-band">
                <ZoneDivider worldStratum={stratum} codePrefix="CONDUIT" index={idx + 1} />
                {stratumSpecimens.map((sp, spIdx) => (
                  <SpecimenInspector
                    key={sp.id}
                    specimen={sp}
                    reversed={(idx + spIdx) % 2 === 1}
                    world="volcano"
                  />
                ))}
                {stratum.id === 'caldera-rim' && <MagmaDynamicsLab />}
                {stratum.id === 'magma-chamber' && <CalderaSeismic3D />}
              </section>
            );
          })}

          <WorldEpilogue
            id="vulcanis-end"
            activeWorld="volcano"
            badgeLabel="ASTHENOSPHERIC CHAMBER ARRIVAL"
            monumentValue="-12,000"
            monumentUnit="M"
            title="The Silicate Reservoir"
            lead="Twelve kilometers down, molten rock and dissolved volatiles slowly drive the renewal of continents—while iron-plated snails and hyperthermophiles rewrite the thermal boundaries of life."
            accentHex="#f97316"
            ascendLabel="Ascend to Summit Plume"
            pulseLabel="Trigger Seismic Wave"
            milestones={VOLCANO_MILESTONES}
            specimenCount={VOLCANO_SPECIMENS.length}
            stratumCount={VOLCANO_STRATA.length}
            onAscend={() => handleJumpToZone('ash-plume')}
            onTriggerPulse={() => emitPulse()}
            onSwitchWorld={handleSwitchWorld}
          />
        </main>
      )}
    </div>
  );
};

export default App;
