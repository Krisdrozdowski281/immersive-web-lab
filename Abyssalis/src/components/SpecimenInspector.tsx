import React, { useState } from 'react';
import { Sparkles, Eye, Crosshair } from 'lucide-react';
import { Specimen, AnatomyHotspot } from '../data/oceanData';
import { ExtensibleSpecimen, WorldTab, resolveAssetUrl } from '../worlds/types';
import { hydrophone } from '../audio/HydrophoneEngine';
import { rainforestAudio } from '../audio/RainforestAudioEngine';
import { astralisAudio, glacialisAudio, vulcanisAudio } from '../audio/WorldAudioEngines';
import { SpecimenCanvasArt } from './SpecimenCanvasArt';

interface SpecimenInspectorProps {
  specimen: Specimen | ExtensibleSpecimen;
  reversed?: boolean;
  world?: WorldTab;
}

export const SpecimenInspector: React.FC<SpecimenInspectorProps> = ({
  specimen,
  reversed = false,
  world = 'ocean',
}) => {
  const [activeHotspot, setActiveHotspot] = useState<AnatomyHotspot>(
    specimen.hotspots[1] || specimen.hotspots[0]
  );
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const animatedVisual = 'animatedVisual' in specimen ? specimen.animatedVisual : undefined;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 7, ry: nx * 7 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const selectHotspot = (hs: AnatomyHotspot) => {
    setActiveHotspot(hs);
    const wl = hs.wavelengthNm ?? specimen.wavelengthNm;
    if (world === 'rainforest') {
      rainforestAudio.triggerBotanicalChime(wl);
    } else if (world === 'space') {
      astralisAudio.triggerSpecimenChime(wl);
    } else if (world === 'glacier') {
      glacialisAudio.triggerSpecimenChime(wl);
    } else if (world === 'volcano') {
      vulcanisAudio.triggerSpecimenChime(wl);
    } else {
      hydrophone.triggerBiolumChime(wl);
    }
  };

  return (
    <article className={`specimen-showcase ${reversed ? 'is-reversed' : ''}`}>
      {/* Visual Stage with Seamless Dark-Field Photo or Live Animated Specimen Canvas */}
      <div
        className="specimen-stage"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="specimen-frame"
          style={{
            transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          {/* Ambient back-glow matching organism emission spectrum */}
          <div
            className="specimen-aura"
            style={{
              background: `radial-gradient(circle at 50% 48%, ${specimen.accentColor}2e 0%, ${specimen.accentColor}0a 42%, transparent 72%)`,
            }}
          />

          {animatedVisual ? (
            <SpecimenCanvasArt visualId={animatedVisual} accentColor={specimen.accentColor} />
          ) : (
            <img
              src={resolveAssetUrl(specimen.image)}
              alt={`${specimen.commonName} (${specimen.scientificName})`}
              className="specimen-photo"
              decoding="async"
            />
          )}

          {/* Subtle Optical Measurement Reticle Corners */}
          <div className="specimen-reticle-tl" />
          <div className="specimen-reticle-tr" />
          <div className="specimen-reticle-bl" />
          <div className="specimen-reticle-br" />

          <div className="specimen-stamp">
            <Crosshair size={11} />
            <span>{specimen.catalogId}</span>
          </div>

          {/* Interactive Anatomical Callout Hotspots */}
          {specimen.hotspots.map((hs, idx) => {
            const isSelected = activeHotspot.id === hs.id;
            return (
              <button
                key={hs.id}
                type="button"
                className={`anatomy-pin ${isSelected ? 'is-selected' : ''}`}
                style={{
                  left: `${hs.x}%`,
                  top: `${hs.y}%`,
                  ['--pin-color' as string]: specimen.accentColor,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  selectHotspot(hs);
                }}
                onMouseEnter={() => selectHotspot(hs)}
                aria-label={`Inspect ${hs.label}`}
              >
                <span className="anatomy-pin-pulse" />
                <span className="anatomy-pin-core">{idx + 1}</span>
              </button>
            );
          })}
        </div>

        <p className="specimen-hint">
          <Eye size={12} />
          <span>Hover or click numbered anatomical nodes to inspect biological structures</span>
        </p>
      </div>

      {/* Editorial Dossier + Active Anatomy Loupe Card */}
      <div className="specimen-dossier">
        <div className="specimen-eyebrow" style={{ color: specimen.accentColor }}>
          <span>{specimen.depthRange}</span>
          <span className="dot-sep">·</span>
          <span>{specimen.wavelengthNm} nm PEAK</span>
        </div>

        <h3 className="specimen-title">{specimen.commonName}</h3>
        <p className="specimen-latin">{specimen.scientificName}</p>
        <p className="specimen-narrative">{specimen.narrative}</p>

        <div className="specimen-specs-row">
          <div className="spec-chip">
            <span className="spec-chip-label">SCALE</span>
            <span className="spec-chip-val">{specimen.lengthLabel}</span>
          </div>
          <div className="spec-chip">
            <span className="spec-chip-label">TOLERANCE</span>
            <span className="spec-chip-val">{specimen.pressureTolerance}</span>
          </div>
          <div className="spec-chip">
            <span className="spec-chip-label">SPECTRUM</span>
            <span className="spec-chip-val">{specimen.wavelengthNm} nm</span>
          </div>
        </div>

        {/* Active Anatomical Feature Inspector */}
        <div
          className="anatomy-card"
          style={{
            borderColor: `${specimen.accentColor}44`,
          }}
        >
          <div className="anatomy-card-tabs">
            {specimen.hotspots.map((hs, idx) => (
              <button
                key={hs.id}
                type="button"
                className={`anatomy-tab ${activeHotspot.id === hs.id ? 'is-active' : ''}`}
                style={
                  activeHotspot.id === hs.id
                    ? { borderColor: specimen.accentColor, color: specimen.accentColor }
                    : undefined
                }
                onClick={(e) => {
                  e.stopPropagation();
                  selectHotspot(hs);
                }}
              >
                0{idx + 1}
              </button>
            ))}
            <span className="anatomy-card-kicker">
              <Sparkles size={11} />
              ANATOMICAL LOUPE
            </span>
          </div>

          <h4 className="anatomy-card-title">{activeHotspot.label}</h4>
          <p className="anatomy-card-summary">{activeHotspot.summary}</p>
          <div
            className="anatomy-card-metric"
            style={{ color: specimen.accentColor }}
          >
            {activeHotspot.metric}
          </div>
        </div>
      </div>
    </article>
  );
};
