import React from "react";
import { Composition } from "remotion";
import { SsdNandTeardownComposition } from "./components/SsdComposition";
import {
  SSD_FPS,
  SSD_HEIGHT,
  SSD_TOTAL_FRAMES,
  SSD_WIDTH,
} from "./Timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SsdNandTeardown"
      component={SsdNandTeardownComposition}
      durationInFrames={SSD_TOTAL_FRAMES}
      fps={SSD_FPS}
      width={SSD_WIDTH}
      height={SSD_HEIGHT}
    />
  );
};
