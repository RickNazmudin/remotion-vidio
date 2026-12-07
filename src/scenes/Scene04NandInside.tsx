import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SsdShell } from "../components/SsdShell";
import { SsdThreeScene, SsdCameraSpec } from "../components/SsdThreeScene";
import { SSD_FPS, SSD_SCENES, ssdEase } from "../Timeline";

export const Scene04NandInside: React.FC = () => {
  const frame = useCurrentFrame();
  const durationFrames =
    (SSD_SCENES.s4NandInside.endSec - SSD_SCENES.s4NandInside.startSec) *
    SSD_FPS;
  const p = interpolate(frame, [0, durationFrames], [0, 1], {
    easing: ssdEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cameraSpec: SsdCameraSpec = {
    pos: [
      interpolate(p, [0, 1], [2.95, 2.25]),
      interpolate(p, [0, 1], [2.15, 1.55]),
      interpolate(p, [0, 1], [3.8, 2.95]),
    ],
    target: [0, 0.68, 0],
  };

  return (
    <SsdShell
      scene={SSD_SCENES.s4NandInside}
      readout={{ label: "SCALE", value: "NANOMETER 3D ARRAY" }}
    >
      <SsdThreeScene
        mode="nandInside"
        focusPart="cellArray"
        progress={p}
        explode={0}
        cameraSpec={cameraSpec}
      />
    </SsdShell>
  );
};
