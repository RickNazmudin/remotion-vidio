import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SsdShell } from "../components/SsdShell";
import { SsdThreeScene, SsdCameraSpec } from "../components/SsdThreeScene";
import { SSD_FPS, SSD_SCENES, ssdEase } from "../Timeline";

export const Scene07Read: React.FC = () => {
  const frame = useCurrentFrame();
  const durationFrames =
    (SSD_SCENES.s7Read.endSec - SSD_SCENES.s7Read.startSec) * SSD_FPS;
  const p = interpolate(frame, [0, durationFrames], [0, 1], {
    easing: ssdEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cameraSpec: SsdCameraSpec = {
    pos: [2.95, 2.25, 4.55],
    target: [0.45, 0.65, -0.45],
  };

  return (
    <SsdShell
      scene={SSD_SCENES.s7Read}
      readout={{ label: "OP", value: "READ · INSTANT ACCESS" }}
    >
      <SsdThreeScene
        mode="read"
        focusPart="hostScreen"
        progress={p}
        explode={0.55}
        cameraSpec={cameraSpec}
      />
    </SsdShell>
  );
};
