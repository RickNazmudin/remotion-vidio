import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BrandMark } from "./BrandMark";
import {
  SSD_FPS,
  SSD_HEIGHT,
  SSD_PALETTE,
  SSD_SUBTITLES,
  SSD_WIDTH,
  SsdSceneConfig,
} from "../Timeline";

interface SsdShellProps {
  scene: SsdSceneConfig;
  readout?: { label: string; value: string; accent?: boolean };
  children: React.ReactNode;
}

const highlightText = (text: string, highlight?: string) => {
  if (!highlight) return text;
  const idx = text.indexOf(highlight);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span style={{ color: SSD_PALETTE.accent, fontWeight: 700 }}>
        {highlight}
      </span>
      {text.slice(idx + highlight.length)}
    </>
  );
};

export const SsdShell: React.FC<SsdShellProps> = ({
  scene,
  readout,
  children,
}) => {
  const frame = useCurrentFrame();
  const globalSec = scene.startSec + frame / SSD_FPS;

  const cue = SSD_SUBTITLES.find(
    (c) => globalSec >= c.startSec && globalSec < c.endSec
  );
  const cueIn = cue
    ? interpolate(globalSec - cue.startSec, [0, 0.18], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
    : 0;
  const cueOut = cue
    ? interpolate(cue.endSec - globalSec, [0, 0.12], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
    : 0;

  const headerIn = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        width: SSD_WIDTH,
        height: SSD_HEIGHT,
        overflow: "hidden",
        background: `radial-gradient(circle at 50% 42%, ${SSD_PALETTE.bgCenter} 0%, #1B1D21 58%, ${SSD_PALETTE.bgEdge} 100%)`,
        fontFamily: "'IBM Plex Sans', 'Inter', 'Segoe UI', sans-serif",
        color: SSD_PALETTE.ink,
      }}
    >
      {/* 3D stage + world-anchored overlays */}
      <div style={{ position: "absolute", inset: 0, zIndex: 5 }}>
        {children}
      </div>

      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 52,
          right: 52,
          zIndex: 20,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          paddingBottom: 14,
          borderBottom: `1px solid ${SSD_PALETTE.hairline}`,
        }}
      >
        <BrandMark />
        <div style={{ textAlign: "right", opacity: headerIn }}>
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: SSD_PALETTE.accent,
              marginBottom: 6,
            }}
          >
            {scene.figTag}
          </div>
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 13,
              letterSpacing: "0.12em",
              color: SSD_PALETTE.inkMuted,
            }}
          >
            {scene.subTag}
          </div>
        </div>
      </div>

      {/* Measurement readout */}
      {readout && (
        <div
          style={{
            position: "absolute",
            top: 138,
            right: 52,
            zIndex: 20,
            display: "flex",
            gap: 10,
            padding: "4px 10px",
            borderRight: `2px solid ${readout.accent ? SSD_PALETTE.accent : SSD_PALETTE.hairline
              }`,
            fontFamily: "monospace",
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: readout.accent ? SSD_PALETTE.accent : SSD_PALETTE.inkMuted,
            opacity: headerIn,
          }}
        >
          <span style={{ opacity: 0.75 }}>{readout.label}</span>
          <span
            style={{ color: readout.accent ? SSD_PALETTE.accent : SSD_PALETTE.ink }}
          >
            {readout.value}
          </span>
        </div>
      )}

      {/* Subtitle: centred strip, soft shadow, no box (teardown §4) */}
      {cue && (
        <div
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            bottom: 120,
            zIndex: 25,
            textAlign: "center",
            opacity: Math.min(cueIn, cueOut),
            transform: `translateY(${(1 - cueIn) * 8}px)`,
            fontSize: 34,
            fontWeight: 500,
            lineHeight: 1.36,
            textShadow:
              "0 2px 18px rgba(0,0,0,0.9), 0 1px 4px rgba(0,0,0,0.95)",
          }}
        >
          {highlightText(cue.text, cue.highlight)}
        </div>
      )}
    </div>
  );
};
