import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SsdShell } from "../components/SsdShell";
import { SsdThreeScene, SsdCameraSpec } from "../components/SsdThreeScene";
import { SSD_FPS, SSD_SCENES, ssdEase } from "../Timeline";

export const Scene01Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const durationFrames =
    (SSD_SCENES.s1Intro.endSec - SSD_SCENES.s1Intro.startSec) * SSD_FPS;
  const p = interpolate(frame, [0, durationFrames], [0, 1], {
    easing: ssdEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cameraSpec: SsdCameraSpec = {
    pos: [
      interpolate(p, [0, 1], [3.2, 2.4]),
      interpolate(p, [0, 1], [2.25, 1.65]),
      interpolate(p, [0, 1], [4.2, 3.25]),
    ],
    target: [0, 0.25, 0],
  };

  return (
    <SsdShell
      scene={SSD_SCENES.s1Intro}
      readout={{ label: "FORM", value: "M.2 2280 · 80 mm" }}
    >
      <SsdThreeScene
        mode="intro"
        focusPart={p > 0.25 ? "ssd" : "none"}
        progress={p}
        explode={0}
        cameraSpec={cameraSpec}
      />
    </SsdShell>
  );
};
