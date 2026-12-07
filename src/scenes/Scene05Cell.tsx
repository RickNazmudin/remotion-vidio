import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SsdShell } from "../components/SsdShell";
import { SsdThreeScene, SsdCameraSpec } from "../components/SsdThreeScene";
import { SSD_FPS, SSD_SCENES, ssdEase } from "../Timeline";

export const Scene05Cell: React.FC = () => {
  const frame = useCurrentFrame();
  const durationFrames =
    (SSD_SCENES.s5Cell.endSec - SSD_SCENES.s5Cell.startSec) * SSD_FPS;
  const p = interpolate(frame, [0, durationFrames], [0, 1], {
    easing: ssdEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cameraSpec: SsdCameraSpec = {
    pos: [
      interpolate(p, [0, 1], [2.55, 2.15]),
      interpolate(p, [0, 1], [1.85, 1.48]),
      interpolate(p, [0, 1], [3.5, 2.88]),
    ],
    target: [0, 0.52, 0],
  };

  return (
    <SsdShell
      scene={SSD_SCENES.s5Cell}
      readout={{ label: "STATE", value: "ELECTRONS TRAPPED", accent: true }}
    >
      <SsdThreeScene
        mode="cell"
        focusPart="transistor"
        progress={p}
        explode={0}
        cameraSpec={cameraSpec}
      />
    </SsdShell>
  );
};
