import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SsdShell } from "../components/SsdShell";
import { SsdThreeScene, SsdCameraSpec } from "../components/SsdThreeScene";
import { SSD_FPS, SSD_SCENES, ssdEase } from "../Timeline";

export const Scene03Compare: React.FC = () => {
  const frame = useCurrentFrame();
  const durationFrames =
    (SSD_SCENES.s3Compare.endSec - SSD_SCENES.s3Compare.startSec) * SSD_FPS;
  const p = interpolate(frame, [0, durationFrames], [0, 1], {
    easing: ssdEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cameraSpec: SsdCameraSpec = {
    pos: [2.65, 3.35, 5.15],
    target: [0.0, 0.25, 0.0],
  };

  return (
    <SsdShell
      scene={SSD_SCENES.s3Compare}
      readout={{ label: "MOVING PARTS", value: "HDD 7200 RPM · SSD 0 RPM" }}
    >
      <SsdThreeScene
        mode="compare"
        focusPart={p > 0.3 ? "hddVsSsd" : "none"}
        progress={p}
        explode={0.45}
        cameraSpec={cameraSpec}
      />
    </SsdShell>
  );
};
