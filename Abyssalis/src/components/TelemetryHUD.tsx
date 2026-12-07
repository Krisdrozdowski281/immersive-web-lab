import React from 'react';
import { Volume2, VolumeX, Radio, ArrowDownToLine, Pause } from 'lucide-react';
import {
  OCEAN_ZONES,
  MAX_DEPTH_M,
  depthToPressureAtm,
  depthToTemperatureC,
  depthToLightPercent,
  depthToSoundSpeedMs,
  getZoneForDepth,
} from '../data/oceanData';

interface TelemetryHUDProps {
  depthM: number;
  audioActive: boolean;
  autoDiving: boolean;
  onToggleAudio: () => void;
  onTriggerSonar: () => void;
  onToggleAutoDive: () => void;
  onJumpToZone: (zoneId: string) => void;
}

export const TelemetryHUD: React.FC<TelemetryHUDProps> = ({
  depthM,
  audioActive,
  autoDiving,
  onToggleAudio,
  onTriggerSonar,
  onToggleAutoDive,
  onJumpToZone,
}) => {
  const zone = getZoneForDepth(depthM);
  const atm = depthToPressureAtm(depthM);
  const temp = depthToTemperatureC(depthM);
  const lightPct = depthToLightPercent(depthM);
  const soundSpeed = depthToSoundSpeedMs(depthM);

  const depthNorm = Math.max(0, Math.min(1, depthM / MAX_DEPTH_M));

  return (
    <>
      {/* Top Precision Navigation & Submersible Controls */}
      <header className="hud-topbar">
        <div className="hud-brand">
          <span
            className="hud-brand-dot"
            style={{
              backgroundColor: zone.accentHex,
              boxShadow: `0 0 12px ${zone.accentHex}`,
            }}
          />
          <span className="hud-brand-title">ABYSSALIS</span>
          <span className="hud-brand-divider">/</span>
          <span className="hud-zone-pill" style={{ color: zone.accentHex }}>
            {zone.name.toUpperCase()} · {zone.subtitle.toUpperCase()}
          </span>
        </div>

        <div className="hud-controls">
          <button
            type="button"
            className={`hud-btn ${autoDiving ? 'is-active' : ''}`}
            onClick={onToggleAutoDive}
            title="Autonomous slow descent through the water column"
          >
            {autoDiving ? <Pause size={13} /> : <ArrowDownToLine size={13} />}
            <span>{autoDiving ? 'Pause Dive' : 'Auto-Dive'}</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onTriggerSonar}
            title="Emit acoustic sonar pulse (Spacebar or click ocean)"
          >
            <Radio size={13} />
            <span>Sonar</span>
            <kbd className="hud-kbd">SPC</kbd>
          </button>

          <button
            type="button"
            className={`hud-btn ${audioActive ? 'is-active' : ''}`}
            onClick={onToggleAudio}
            title="Toggle real-time synthesized deep-sea hydrophone audio"
          >
            {audioActive ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>Hydrophone</span>
            {audioActive && (
              <span className="audio-bars" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Right-Edge Bathymetric Depth Rail */}
      <aside className="depth-rail" aria-label="Ocean Depth Navigation">
        <div className="depth-rail-track">
          <div
            className="depth-rail-fill"
            style={{
              height: `${depthNorm * 100}%`,
              background: `linear-gradient(180deg, #5eead4 0%, #38bdf8 30%, #22d3ee 60%, ${zone.accentHex} 100%)`,
            }}
          />
          <div
            className="depth-rail-cursor"
            style={{
              top: `${depthNorm * 100}%`,
              borderColor: zone.accentHex,
              boxShadow: `0 0 14px ${zone.accentHex}`,
            }}
          />
        </div>

        <nav className="depth-rail-stops">
          {OCEAN_ZONES.map((z) => {
            const isCurrent = z.id === zone.id;
            return (
              <button
                key={z.id}
                type="button"
                className={`depth-stop ${isCurrent ? 'is-current' : ''}`}
                onClick={() => onJumpToZone(z.id)}
              >
                <span className="depth-stop-name">{z.name}</span>
                <span className="depth-stop-meters">
                  {z.minDepth.toLocaleString()}m
                </span>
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
        </nav>
      </aside>

      {/* Bottom-Left Live Submersible Telemetry Strip */}
      <div className="telemetry-dock" aria-live="polite">
        <div className="telemetry-primary">
          <span className="telemetry-label">DEPTH</span>
          <span className="telemetry-depth-value">
            {Math.round(depthM).toLocaleString()}
            <small>m</small>
          </span>
        </div>

        <div className="telemetry-grid">
          <div className="telemetry-cell">
            <span className="telemetry-label">PRESSURE</span>
            <span className="telemetry-val">{atm.toFixed(1)} ATM</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-label">TEMP</span>
            <span className="telemetry-val">{temp.toFixed(1)} °C</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-label">SUNLIGHT</span>
            <span className="telemetry-val">
              {lightPct === 0
                ? '0.000%'
                : lightPct < 1
                  ? `${lightPct.toFixed(3)}%`
                  : `${lightPct.toFixed(1)}%`}
            </span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-label">SOUND VEL</span>
            <span className="telemetry-val">{Math.round(soundSpeed)} m/s</span>
          </div>
        </div>
      </div>
    </>
  );
};
