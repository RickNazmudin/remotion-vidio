import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SsdShell } from "../components/SsdShell";
import { SsdThreeScene, SsdCameraSpec } from "../components/SsdThreeScene";
import { SSD_FPS, SSD_PALETTE, SSD_SCENES, ssdEase } from "../Timeline";

export const Scene08Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const durationFrames =
    (SSD_SCENES.s8Outro.endSec - SSD_SCENES.s8Outro.startSec) * SSD_FPS;
  const p = interpolate(frame, [0, durationFrames], [0, 1], {
    easing: ssdEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const explode = interpolate(p, [0, 0.4], [0.45, 0], {
    easing: ssdEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cameraSpec: SsdCameraSpec = {
    pos: [
      interpolate(p, [0, 1], [2.45, 3.35]),
      interpolate(p, [0, 1], [1.7, 2.25]),
      interpolate(p, [0, 1], [3.35, 4.45]),
    ],
    target: [0, 0.25, 0],
  };

  const titleOpacity = interpolate(p, [0.45, 0.72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SsdShell
      scene={SSD_SCENES.s8Outro}
      readout={{ label: "STATUS", value: "0 RPM · SOLID STATE", accent: true }}
    >
      <SsdThreeScene
        mode="outro"
        focusPart="none"
        progress={p}
        explode={explode}
        cameraSpec={cameraSpec}
      />

      {/* Closing title overlay */}
      <div
        style={{
          position: "absolute",
          top: 260,
          left: 72,
          right: 72,
          textAlign: "center",
          opacity: titleOpacity,
          pointerEvents: "none",
          zIndex: 18,
        }}
      >
        <div
          style={{
            fontFamily: "monospace",
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.22em",
            color: SSD_PALETTE.accent,
            marginBottom: 12,
          }}
        >
          NVMe SOLID STATE DRIVE
        </div>
        <div
          style={{
            fontSize: 42,
            fontWeight: 700,
            lineHeight: 1.2,
            color: SSD_PALETTE.ink,
            letterSpacing: "-0.02em",
          }}
        >
          Ribuan File,{" "}
          <span style={{ color: SSD_PALETTE.accent }}>Tanpa Bagian Bergerak.</span>
        </div>
      </div>
    </SsdShell>
  );
};
