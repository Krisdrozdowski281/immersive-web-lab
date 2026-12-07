import React from 'react';
import {
  Volume2,
  VolumeX,
  Radio,
  ArrowDownToLine,
  Pause,
  Waves,
  Trees,
  Sparkles,
  Snowflake,
  Flame,
} from 'lucide-react';
import {
  OCEAN_ZONES,
  MAX_DEPTH_M,
  depthToPressureAtm,
  depthToTemperatureC,
  depthToLightPercent,
  depthToSoundSpeedMs,
  getZoneForDepth,
} from '../data/oceanData';
import {
  FOREST_STRATA,
  MAX_ALTITUDE_M,
  altitudeToHumidityPct,
  altitudeToTempC,
  altitudeToSunlightPct,
  altitudeToCo2Ppm,
  getStratumForAltitude,
} from '../data/rainforestData';
import {
  SPACE_STRATA,
  formatCosmicDistance,
  cosmicToTempK,
  cosmicToLightDelay,
  cosmicToRadiationMsv,
  getSpaceStratum,
} from '../data/astralisData';
import {
  GLACIER_STRATA,
  MAX_ICE_DEPTH_M,
  iceDepthToTempC,
  iceDepthToPressureBar,
  iceDepthToAgeKyr,
  iceDepthToLightPct,
  getGlacierStratum,
} from '../data/glacialisData';
import {
  VOLCANO_STRATA,
  MAX_VOLCANO_ELEV_M,
  MIN_VOLCANO_ELEV_M,
  volcanoElevToTempC,
  volcanoElevToPressureMpa,
  volcanoElevToSo2Ppm,
  volcanoElevToTremorHz,
  getVolcanoStratum,
} from '../data/vulcanisData';
import { WorldTab, WORLD_REGISTRY } from '../worlds/types';

export type { WorldTab };

interface TelemetryHUDProps {
  activeWorld: WorldTab;
  depthM: number;
  altitudeM: number;
  cosmicIndex: number;
  iceDepthM: number;
  volcanoElevM: number;
  audioActive: boolean;
  autoDiving: boolean;
  onSwitchWorld: (world: WorldTab) => void;
  onToggleAudio: () => void;
  onTriggerPulse: () => void;
  onToggleAutoDive: () => void;
  onJumpToZone: (zoneId: string) => void;
}

const WORLD_ICONS: Record<WorldTab, React.ReactNode> = {
  ocean: <Waves size={13} />,
  rainforest: <Trees size={13} />,
  space: <Sparkles size={13} />,
  glacier: <Snowflake size={13} />,
  volcano: <Flame size={13} />,
};

export const TelemetryHUD: React.FC<TelemetryHUDProps> = ({
  activeWorld,
  depthM,
  altitudeM,
  cosmicIndex,
  iceDepthM,
  volcanoElevM,
  audioActive,
  autoDiving,
  onSwitchWorld,
  onToggleAudio,
  onTriggerPulse,
  onToggleAutoDive,
  onJumpToZone,
}) => {
  const entry = WORLD_REGISTRY.find((w) => w.id === activeWorld) ?? WORLD_REGISTRY[0];

  // Resolve current stratum, accent, rail norm & rail gradient per active world
  let accentHex = '#22d3ee';
  let zoneBadgeText = '';
  let railNorm = 0;
  let railGradient = '';

  const oceanZone = getZoneForDepth(depthM);
  const forestStratum = getStratumForAltitude(altitudeM);
  const spaceStratum = getSpaceStratum(cosmicIndex);
  const glacierStratum = getGlacierStratum(iceDepthM);
  const volcanoStratum = getVolcanoStratum(volcanoElevM);

  if (activeWorld === 'ocean') {
    accentHex = oceanZone.accentHex;
    zoneBadgeText = `${oceanZone.name.toUpperCase()} · ${oceanZone.subtitle.toUpperCase()}`;
    railNorm = Math.max(0, Math.min(1, depthM / MAX_DEPTH_M));
    railGradient = `linear-gradient(180deg, #5eead4 0%, #38bdf8 30%, #22d3ee 60%, ${accentHex} 100%)`;
  } else if (activeWorld === 'rainforest') {
    accentHex = forestStratum.accentHex;
    zoneBadgeText = `${forestStratum.name.toUpperCase()} · ${forestStratum.subtitle.toUpperCase()}`;
    railNorm = Math.max(0, Math.min(1, (MAX_ALTITUDE_M - altitudeM) / (MAX_ALTITUDE_M + 2)));
    railGradient = 'linear-gradient(180deg, #fbbf24 0%, #34d399 35%, #4ade80 70%, #2dd4bf 100%)';
  } else if (activeWorld === 'space') {
    accentHex = spaceStratum.accentHex;
    zoneBadgeText = `${spaceStratum.name.toUpperCase()} · ${spaceStratum.subtitle.toUpperCase()}`;
    railNorm = Math.max(0, Math.min(1, cosmicIndex / 1000));
    railGradient = 'linear-gradient(180deg, #5ec4d4 0%, #f5b942 45%, #7dd3fc 75%, #e2c275 100%)';
  } else if (activeWorld === 'glacier') {
    accentHex = glacierStratum.accentHex;
    zoneBadgeText = `${glacierStratum.name.toUpperCase()} · ${glacierStratum.subtitle.toUpperCase()}`;
    railNorm = Math.max(0, Math.min(1, iceDepthM / MAX_ICE_DEPTH_M));
    railGradient = 'linear-gradient(180deg, #e0f2fe 0%, #7dd3fc 35%, #5eead4 70%, #38bdf8 100%)';
  } else {
    accentHex = volcanoStratum.accentHex;
    zoneBadgeText = `${volcanoStratum.name.toUpperCase()} · ${volcanoStratum.subtitle.toUpperCase()}`;
    railNorm = Math.max(
      0,
      Math.min(1, (MAX_VOLCANO_ELEV_M - volcanoElevM) / (MAX_VOLCANO_ELEV_M - MIN_VOLCANO_ELEV_M))
    );
    railGradient = 'linear-gradient(180deg, #fbbf24 0%, #f97316 40%, #fb7185 75%, #ef4444 100%)';
  }

  // World-specific telemetry values
  const atm = depthToPressureAtm(depthM);
  const oceanTemp = depthToTemperatureC(depthM);
  const oceanLight = depthToLightPercent(depthM);
  const soundSpeed = depthToSoundSpeedMs(depthM);

  const humidity = altitudeToHumidityPct(altitudeM);
  const forestTemp = altitudeToTempC(altitudeM);
  const forestLight = altitudeToSunlightPct(altitudeM);
  const co2 = altitudeToCo2Ppm(altitudeM);

  const cosmicDist = formatCosmicDistance(cosmicIndex);
  const cosmicTemp = cosmicToTempK(cosmicIndex);
  const cosmicDelay = cosmicToLightDelay(cosmicIndex);
  const cosmicRad = cosmicToRadiationMsv(cosmicIndex);

  const iceTemp = iceDepthToTempC(iceDepthM);
  const icePress = iceDepthToPressureBar(iceDepthM);
  const iceAge = iceDepthToAgeKyr(iceDepthM);
  const iceLight = iceDepthToLightPct(iceDepthM);

  const volcTemp = volcanoElevToTempC(volcanoElevM);
  const volcPress = volcanoElevToPressureMpa(volcanoElevM);
  const volcSo2 = volcanoElevToSo2Ppm(volcanoElevM);
  const volcTremor = volcanoElevToTremorHz(volcanoElevM);

  const activeBtnStyle = (on: boolean): React.CSSProperties | undefined =>
    on
      ? {
          background: `${accentHex}24`,
          borderColor: `${accentHex}88`,
          color: accentHex,
          boxShadow: `0 0 22px ${accentHex}33`,
        }
      : undefined;

  return (
    <>
      {/* Top Precision Navigation, Multi-World Switcher Tabs & Controls */}
      <header className="hud-topbar" onClick={(e) => e.stopPropagation()}>
        <div className="hud-left-cluster">
          <div className="world-switcher" role="tablist" aria-label="Switch Immersive World">
            {WORLD_REGISTRY.map((w, idx) => {
              const isSelected = w.id === activeWorld;
              return (
                <button
                  key={w.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`world-tab ${isSelected ? `is-active is-world-${w.id}` : ''}`}
                  onClick={() => onSwitchWorld(w.id)}
                  title={`${w.name} — ${w.tagline} (Key ${idx + 1})`}
                >
                  {WORLD_ICONS[w.id]}
                  <span>{w.name}</span>
                  <small>{w.shortLabel}</small>
                </button>
              );
            })}
          </div>

          <div className="hud-zone-badge">
            <span
              className="hud-brand-dot"
              style={{
                backgroundColor: accentHex,
                boxShadow: `0 0 12px ${accentHex}`,
              }}
            />
            <span className="hud-zone-pill" style={{ color: accentHex }}>
              {zoneBadgeText}
            </span>
          </div>
        </div>

        <div className="hud-controls">
          <button
            type="button"
            className={`hud-btn ${autoDiving ? 'is-active' : ''}`}
            style={activeBtnStyle(autoDiving)}
            onClick={onToggleAutoDive}
            title="Autonomous slow expedition transit"
          >
            {autoDiving ? <Pause size={13} /> : <ArrowDownToLine size={13} />}
            <span>{autoDiving ? 'Pause' : activeWorld === 'space' ? 'Auto-Transit' : 'Auto-Descend'}</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onTriggerPulse}
            title={`Emit ${entry.pulseLabel} pulse (Space)`}
          >
            <Radio size={13} />
            <span>{entry.pulseLabel}</span>
            <kbd className="hud-kbd">SPC</kbd>
          </button>

          <button
            type="button"
            className={`hud-btn ${audioActive ? 'is-active' : ''}`}
            style={activeBtnStyle(audioActive)}
            onClick={onToggleAudio}
            title={`Toggle ${entry.audioLabel} procedural Web Audio`}
          >
            {audioActive ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>{entry.audioLabel}</span>
            {audioActive && (
              <span className="audio-bars" aria-hidden="true">
                <i style={{ background: accentHex }} />
                <i style={{ background: accentHex }} />
                <i style={{ background: accentHex }} />
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Right-Edge Vertical Navigation Rail */}
      <aside
        className="depth-rail"
        aria-label={`${entry.name} Vertical Navigation`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="depth-rail-track">
          <div
            className="depth-rail-fill"
            style={{
              height: `${railNorm * 100}%`,
              background: railGradient,
            }}
          />
          <div
            className="depth-rail-cursor"
            style={{
              top: `${railNorm * 100}%`,
              borderColor: accentHex,
              boxShadow: `0 0 14px ${accentHex}`,
            }}
          />
        </div>

        <nav className="depth-rail-stops">
          {activeWorld === 'ocean' && (
            <>
              {OCEAN_ZONES.map((z) => {
                const isCurrent = z.id === oceanZone.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    className={`depth-stop ${isCurrent ? 'is-current' : ''}`}
                    onClick={() => onJumpToZone(z.id)}
                  >
                    <span className="depth-stop-name">{z.name}</span>
                    <span className="depth-stop-meters">{z.minDepth.toLocaleString()}m</span>
                  </button>
                );
              })}
              <button
                type="button"
                className={`depth-stop ${depthM > 10200 ? 'is-current' : ''}`}
                onClick={() => onJumpToZone('challenger-deep')}
              >
                <span className="depth-stop-name">Challenger Deep</span>
                <span className="depth-stop-meters">10,935m</span>
              </button>
            </>
          )}

          {activeWorld === 'rainforest' && (
            <>
              {FOREST_STRATA.map((s) => {
                const isCurrent = s.id === forestStratum.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`depth-stop is-forest-stop ${isCurrent ? 'is-current' : ''}`}
                    onClick={() => onJumpToZone(s.id)}
                  >
                    <span className="depth-stop-name">{s.name}</span>
                    <span className="depth-stop-meters">
                      {s.topAltitudeM > 0 ? `${s.topAltitudeM}m` : '0m'}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                className={`depth-stop is-forest-stop ${altitudeM <= -1 ? 'is-current' : ''}`}
                onClick={() => onJumpToZone('forest-floor-end')}
              >
                <span className="depth-stop-name">Rhizosphere</span>
                <span className="depth-stop-meters">-2m</span>
              </button>
            </>
          )}

          {activeWorld === 'space' && (
            <>
              {SPACE_STRATA.map((s) => {
                const isCurrent = s.id === spaceStratum.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`depth-stop ${isCurrent ? 'is-current' : ''}`}
                    style={isCurrent ? { ['--stop-accent' as string]: accentHex } : undefined}
                    onClick={() => onJumpToZone(s.id)}
                  >
                    <span className="depth-stop-name">{s.name}</span>
                    <span className="depth-stop-meters" style={isCurrent ? { color: accentHex } : undefined}>
                      {s.railLabel}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                className={`depth-stop ${cosmicIndex > 940 ? 'is-current' : ''}`}
                onClick={() => onJumpToZone('astralis-end')}
              >
                <span className="depth-stop-name">Deep Field</span>
                <span className="depth-stop-meters">1,200 ly</span>
              </button>
            </>
          )}

          {activeWorld === 'glacier' && (
            <>
              {GLACIER_STRATA.map((s) => {
                const isCurrent = s.id === glacierStratum.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`depth-stop ${isCurrent ? 'is-current' : ''}`}
                    onClick={() => onJumpToZone(s.id)}
                  >
                    <span className="depth-stop-name">{s.name}</span>
                    <span className="depth-stop-meters" style={isCurrent ? { color: accentHex } : undefined}>
                      {s.railLabel}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                className={`depth-stop ${iceDepthM > 3750 ? 'is-current' : ''}`}
                onClick={() => onJumpToZone('glacialis-end')}
              >
                <span className="depth-stop-name">Lake Vostok</span>
                <span className="depth-stop-meters">-4,000 m</span>
              </button>
            </>
          )}

          {activeWorld === 'volcano' && (
            <>
              {VOLCANO_STRATA.map((s) => {
                const isCurrent = s.id === volcanoStratum.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`depth-stop ${isCurrent ? 'is-current' : ''}`}
                    onClick={() => onJumpToZone(s.id)}
                  >
                    <span className="depth-stop-name">{s.name}</span>
                    <span className="depth-stop-meters" style={isCurrent ? { color: accentHex } : undefined}>
                      {s.railLabel}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                className={`depth-stop ${volcanoElevM < -10500 ? 'is-current' : ''}`}
                onClick={() => onJumpToZone('vulcanis-end')}
              >
                <span className="depth-stop-name">Magma Core</span>
                <span className="depth-stop-meters">-12 km</span>
              </button>
            </>
          )}
        </nav>
      </aside>

      {/* Bottom-Left Live World Telemetry Dock */}
      <div className="telemetry-dock" aria-live="polite">
        <div className="telemetry-primary">
          <span className="telemetry-label">
            {activeWorld === 'ocean'
              ? 'DEPTH'
              : activeWorld === 'rainforest'
                ? 'ALTITUDE'
                : activeWorld === 'space'
                  ? 'RANGE'
                  : activeWorld === 'glacier'
                    ? 'ICE DEPTH'
                    : 'ELEVATION'}
          </span>
          <span className="telemetry-depth-value">
            {activeWorld === 'ocean' && (
              <>
                {Math.round(depthM).toLocaleString()}
                <small style={{ color: accentHex }}>m</small>
              </>
            )}
            {activeWorld === 'rainforest' && (
              <>
                {altitudeM.toFixed(1)}
                <small style={{ color: accentHex }}>m</small>
              </>
            )}
            {activeWorld === 'space' && (
              <>
                {cosmicDist.value}
                <small style={{ color: accentHex }}> {cosmicDist.unit}</small>
              </>
            )}
            {activeWorld === 'glacier' && (
              <>
                {iceDepthM > 0 ? `-${Math.round(iceDepthM).toLocaleString()}` : '0'}
                <small style={{ color: accentHex }}>m</small>
              </>
            )}
            {activeWorld === 'volcano' && (
              <>
                {volcanoElevM > 0
                  ? `+${Math.round(volcanoElevM).toLocaleString()}`
                  : Math.round(volcanoElevM).toLocaleString()}
                <small style={{ color: accentHex }}>m</small>
              </>
            )}
          </span>
        </div>

        {activeWorld === 'ocean' && (
          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <span className="telemetry-label">PRESSURE</span>
              <span className="telemetry-val">{atm.toFixed(1)} ATM</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">TEMP</span>
              <span className="telemetry-val">{oceanTemp.toFixed(1)} °C</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">SUNLIGHT</span>
              <span className="telemetry-val">
                {oceanLight === 0
                  ? '0.000%'
                  : oceanLight < 1
                    ? `${oceanLight.toFixed(3)}%`
                    : `${oceanLight.toFixed(1)}%`}
              </span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">SOUND VEL</span>
              <span className="telemetry-val">{Math.round(soundSpeed)} m/s</span>
            </div>
          </div>
        )}

        {activeWorld === 'rainforest' && (
          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <span className="telemetry-label">HUMIDITY</span>
              <span className="telemetry-val">{humidity.toFixed(0)}% RH</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">TEMP</span>
              <span className="telemetry-val">{forestTemp.toFixed(1)} °C</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">SUNLIGHT</span>
              <span className="telemetry-val">
                {forestLight === 0
                  ? '0.0%'
                  : forestLight < 10
                    ? `${forestLight.toFixed(1)}%`
                    : `${Math.round(forestLight)}%`}
              </span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">CO₂ FLUX</span>
              <span className="telemetry-val">{co2} ppm</span>
            </div>
          </div>
        )}

        {activeWorld === 'space' && (
          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <span className="telemetry-label">EQUIL TEMP</span>
              <span className="telemetry-val">{cosmicTemp < 10 ? cosmicTemp.toFixed(1) : Math.round(cosmicTemp)} K</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">LIGHT DELAY</span>
              <span className="telemetry-val">{cosmicDelay}</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">RADIATION</span>
              <span className="telemetry-val">{cosmicRad.toFixed(1)} mSv/d</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">PRESSURE</span>
              <span className="telemetry-val">10⁻¹⁴ ATM</span>
            </div>
          </div>
        )}

        {activeWorld === 'glacier' && (
          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <span className="telemetry-label">ICE TEMP</span>
              <span className="telemetry-val">{iceTemp.toFixed(1)} °C</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">OVERBURDEN</span>
              <span className="telemetry-val">{Math.round(icePress)} BAR</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">ICE AGE</span>
              <span className="telemetry-val">
                {iceAge >= 1000 ? `${(iceAge / 1000).toFixed(0)} Myr` : `${iceAge} kyr`}
              </span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">SUNLIGHT</span>
              <span className="telemetry-val">
                {iceLight < 0.1 ? '0.0%' : `${iceLight.toFixed(1)}%`}
              </span>
            </div>
          </div>
        )}

        {activeWorld === 'volcano' && (
          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <span className="telemetry-label">ROCK TEMP</span>
              <span className="telemetry-val">{volcTemp} °C</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">PRESSURE</span>
              <span className="telemetry-val">{volcPress} MPa</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">SO₂ FLUX</span>
              <span className="telemetry-val">{volcSo2} ppm</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">TREMOR</span>
              <span className="telemetry-val">{volcTremor} Hz</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
