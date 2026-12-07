import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import {
  SSD_AUDIO_FILE,
  SSD_SCENES,
  SSD_TOTAL_FRAMES,
  ssdSecToFrame,
} from "../Timeline";
import { Scene01Intro } from "../scenes/Scene01Intro";
import { Scene02Exploded } from "../scenes/Scene02Exploded";
import { Scene03Compare } from "../scenes/Scene03Compare";
import { Scene04NandInside } from "../scenes/Scene04NandInside";
import { Scene05Cell } from "../scenes/Scene05Cell";
import { Scene06Write } from "../scenes/Scene06Write";
import { Scene07Read } from "../scenes/Scene07Read";
import { Scene08Outro } from "../scenes/Scene08Outro";

export const SsdNandTeardownComposition: React.FC = () => {
  return (
    <>
      {SSD_AUDIO_FILE && <Audio src={staticFile(SSD_AUDIO_FILE)} />}

      <Sequence
        name="Ssd01Intro"
        from={ssdSecToFrame(SSD_SCENES.s1Intro.startSec)}
        durationInFrames={
          ssdSecToFrame(SSD_SCENES.s1Intro.endSec) -
          ssdSecToFrame(SSD_SCENES.s1Intro.startSec)
        }
      >
        <Scene01Intro />
      </Sequence>

      <Sequence
        name="Ssd02Exploded"
        from={ssdSecToFrame(SSD_SCENES.s2Exploded.startSec)}
        durationInFrames={
          ssdSecToFrame(SSD_SCENES.s2Exploded.endSec) -
          ssdSecToFrame(SSD_SCENES.s2Exploded.startSec)
        }
      >
        <Scene02Exploded />
      </Sequence>

      <Sequence
        name="Ssd03Compare"
        from={ssdSecToFrame(SSD_SCENES.s3Compare.startSec)}
        durationInFrames={
          ssdSecToFrame(SSD_SCENES.s3Compare.endSec) -
          ssdSecToFrame(SSD_SCENES.s3Compare.startSec)
        }
      >
        <Scene03Compare />
      </Sequence>

      <Sequence
        name="Ssd04NandInside"
        from={ssdSecToFrame(SSD_SCENES.s4NandInside.startSec)}
        durationInFrames={
          ssdSecToFrame(SSD_SCENES.s4NandInside.endSec) -
          ssdSecToFrame(SSD_SCENES.s4NandInside.startSec)
        }
      >
        <Scene04NandInside />
      </Sequence>

      <Sequence
        name="Ssd05Cell"
        from={ssdSecToFrame(SSD_SCENES.s5Cell.startSec)}
        durationInFrames={
          ssdSecToFrame(SSD_SCENES.s5Cell.endSec) -
          ssdSecToFrame(SSD_SCENES.s5Cell.startSec)
        }
      >
        <Scene05Cell />
      </Sequence>

      <Sequence
        name="Ssd06Write"
        from={ssdSecToFrame(SSD_SCENES.s6Write.startSec)}
        durationInFrames={
          ssdSecToFrame(SSD_SCENES.s6Write.endSec) -
          ssdSecToFrame(SSD_SCENES.s6Write.startSec)
        }
      >
        <Scene06Write />
      </Sequence>

      <Sequence
        name="Ssd07Read"
        from={ssdSecToFrame(SSD_SCENES.s7Read.startSec)}
        durationInFrames={
          ssdSecToFrame(SSD_SCENES.s7Read.endSec) -
          ssdSecToFrame(SSD_SCENES.s7Read.startSec)
        }
      >
        <Scene07Read />
      </Sequence>

      <Sequence
        name="Ssd08Outro"
        from={ssdSecToFrame(SSD_SCENES.s8Outro.startSec)}
        durationInFrames={
          SSD_TOTAL_FRAMES - ssdSecToFrame(SSD_SCENES.s8Outro.startSec)
        }
      >
        <Scene08Outro />
      </Sequence>
    </>
  );
};
