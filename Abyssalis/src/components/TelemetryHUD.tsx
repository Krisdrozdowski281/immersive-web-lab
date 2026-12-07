import React from 'react';
import { Volume2, VolumeX, Radio, ArrowDownToLine, Pause, Waves, Trees } from 'lucide-react';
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

export type WorldTab = 'ocean' | 'rainforest';

interface TelemetryHUDProps {
  activeWorld: WorldTab;
  depthM: number;
  altitudeM: number;
  audioActive: boolean;
  autoDiving: boolean;
  onSwitchWorld: (world: WorldTab) => void;
  onToggleAudio: () => void;
  onTriggerPulse: () => void;
  onToggleAutoDive: () => void;
  onJumpToZone: (zoneId: string) => void;
}

export const TelemetryHUD: React.FC<TelemetryHUDProps> = ({
  activeWorld,
  depthM,
  altitudeM,
  audioActive,
  autoDiving,
  onSwitchWorld,
  onToggleAudio,
  onTriggerPulse,
  onToggleAutoDive,
  onJumpToZone,
}) => {
  const isOcean = activeWorld === 'ocean';

  // Ocean telemetry
  const oceanZone = getZoneForDepth(depthM);
  const atm = depthToPressureAtm(depthM);
  const oceanTemp = depthToTemperatureC(depthM);
  const oceanLight = depthToLightPercent(depthM);
  const soundSpeed = depthToSoundSpeedMs(depthM);
  const oceanNorm = Math.max(0, Math.min(1, depthM / MAX_DEPTH_M));

  // Rainforest telemetry
  const forestStratum = getStratumForAltitude(altitudeM);
  const humidity = altitudeToHumidityPct(altitudeM);
  const forestTemp = altitudeToTempC(altitudeM);
  const forestLight = altitudeToSunlightPct(altitudeM);
  const co2 = altitudeToCo2Ppm(altitudeM);
  const forestNorm = Math.max(0, Math.min(1, (MAX_ALTITUDE_M - altitudeM) / (MAX_ALTITUDE_M + 2)));

  const accentHex = isOcean ? oceanZone.accentHex : forestStratum.accentHex;
  const railNorm = isOcean ? oceanNorm : forestNorm;

  return (
    <>
      {/* Top Precision Navigation, World Switcher Tabs & Controls */}
      <header className="hud-topbar" onClick={(e) => e.stopPropagation()}>
        <div className="hud-left-cluster">
          {/* Dual-World Switcher Tabs */}
          <div className="world-switcher" role="tablist" aria-label="Switch Biosphere World">
            <button
              type="button"
              role="tab"
              aria-selected={isOcean}
              className={`world-tab ${isOcean ? 'is-active is-ocean' : ''}`}
              onClick={() => onSwitchWorld('ocean')}
            >
              <Waves size={13} />
              <span>ABYSSALIS</span>
              <small>Ocean</small>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={!isOcean}
              className={`world-tab ${!isOcean ? 'is-active is-forest' : ''}`}
              onClick={() => onSwitchWorld('rainforest')}
            >
              <Trees size={13} />
              <span>SYLVANIS</span>
              <small>Rainforest</small>
            </button>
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
              {isOcean
                ? `${oceanZone.name.toUpperCase()} · ${oceanZone.subtitle.toUpperCase()}`
                : `${forestStratum.name.toUpperCase()} · ${forestStratum.subtitle.toUpperCase()}`}
            </span>
          </div>
        </div>

        <div className="hud-controls">
          <button
            type="button"
            className={`hud-btn ${autoDiving ? (isOcean ? 'is-active' : 'is-forest-active') : ''}`}
            onClick={onToggleAutoDive}
            title="Autonomous slow descent"
          >
            {autoDiving ? <Pause size={13} /> : <ArrowDownToLine size={13} />}
            <span>{autoDiving ? 'Pause' : 'Auto-Descend'}</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onTriggerPulse}
            title={isOcean ? 'Emit acoustic sonar pulse (Space)' : 'Emit rainforest bioacoustic call (Space)'}
          >
            <Radio size={13} />
            <span>{isOcean ? 'Sonar' : 'Call'}</span>
            <kbd className="hud-kbd">SPC</kbd>
          </button>

          <button
            type="button"
            className={`hud-btn ${audioActive ? (isOcean ? 'is-active' : 'is-forest-active') : ''}`}
            onClick={onToggleAudio}
            title={isOcean ? 'Toggle deep-sea hydrophone audio' : 'Toggle rainforest bioacoustic audio'}
          >
            {audioActive ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>{isOcean ? 'Hydrophone' : 'Bioacoustics'}</span>
            {audioActive && (
              <span className={`audio-bars ${!isOcean ? 'is-forest-bars' : ''}`} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Right-Edge Vertical Elevation / Depth Rail */}
      <aside
        className="depth-rail"
        aria-label={isOcean ? 'Ocean Depth Navigation' : 'Rainforest Altitude Navigation'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="depth-rail-track">
          <div
            className="depth-rail-fill"
            style={{
              height: `${railNorm * 100}%`,
              background: isOcean
                ? `linear-gradient(180deg, #5eead4 0%, #38bdf8 30%, #22d3ee 60%, ${accentHex} 100%)`
                : `linear-gradient(180deg, #fbbf24 0%, #34d399 35%, #4ade80 70%, #2dd4bf 100%)`,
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
          {isOcean ? (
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
          ) : (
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
        </nav>
      </aside>

      {/* Bottom-Left Live Microclimate / Bathymetric Telemetry Dock */}
      <div className="telemetry-dock" aria-live="polite">
        <div className="telemetry-primary">
          <span className="telemetry-label">{isOcean ? 'DEPTH' : 'ALTITUDE'}</span>
          <span className="telemetry-depth-value">
            {isOcean
              ? Math.round(depthM).toLocaleString()
              : altitudeM < 0
                ? altitudeM.toFixed(1)
                : altitudeM.toFixed(1)}
            <small style={{ color: accentHex }}>m</small>
          </span>
        </div>

        {isOcean ? (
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
        ) : (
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
      </div>
    </>
  );
};
