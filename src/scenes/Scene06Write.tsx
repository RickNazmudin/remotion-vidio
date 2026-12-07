import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SsdShell } from "../components/SsdShell";
import { SsdThreeScene, SsdCameraSpec } from "../components/SsdThreeScene";
import { SSD_FPS, SSD_SCENES, ssdEase } from "../Timeline";

export const Scene06Write: React.FC = () => {
  const frame = useCurrentFrame();
  const durationFrames =
    (SSD_SCENES.s6Write.endSec - SSD_SCENES.s6Write.startSec) * SSD_FPS;
  const p = interpolate(frame, [0, durationFrames], [0, 1], {
    easing: ssdEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cameraSpec: SsdCameraSpec = {
    pos: [2.45, 1.95, 3.65],
    target: [0.0, 0.42, 0.0],
  };

  return (
    <SsdShell
      scene={SSD_SCENES.s6Write}
      readout={{ label: "OP", value: "WRITE · PROGRAMMING", accent: true }}
    >
      <SsdThreeScene
        mode="write"
        focusPart="controller"
        progress={p}
        explode={0.78}
        cameraSpec={cameraSpec}
      />
    </SsdShell>
  );
};
