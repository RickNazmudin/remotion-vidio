import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SsdShell } from "../components/SsdShell";
import { SsdThreeScene, SsdCameraSpec } from "../components/SsdThreeScene";
import { SSD_FPS, SSD_SCENES, ssdEase } from "../Timeline";

export const Scene02Exploded: React.FC = () => {
  const frame = useCurrentFrame();
  const durationFrames =
    (SSD_SCENES.s2Exploded.endSec - SSD_SCENES.s2Exploded.startSec) * SSD_FPS;
  const p = interpolate(frame, [0, durationFrames], [0, 1], {
    easing: ssdEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const explode = interpolate(p, [0, 0.55], [0, 1.0], {
    easing: ssdEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cameraSpec: SsdCameraSpec = {
    pos: [
      interpolate(p, [0, 1], [2.6, 2.35]),
      interpolate(p, [0, 1], [1.8, 1.6]),
      interpolate(p, [0, 1], [3.5, 3.15]),
    ],
    target: [0.15, 0.45, 0],
  };

  return (
    <SsdShell
      scene={SSD_SCENES.s2Exploded}
      readout={{ label: "CHIP", value: "3D NAND FLASH", accent: true }}
    >
      <SsdThreeScene
        mode="exploded"
        focusPart={p > 0.35 ? "nand" : "none"}
        progress={p}
        explode={explode}
        cameraSpec={cameraSpec}
      />
    </SsdShell>
  );
};
