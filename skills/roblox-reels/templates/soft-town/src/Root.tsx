import React from "react";
import { Composition } from "remotion";
import { StyleLab, LAB_TOTAL } from "./StyleLab";
import { Proportions, PROP_TOTAL } from "./Proportions";
export const Root: React.FC = () => (
  <>
    <Composition id="StyleLab" component={StyleLab} durationInFrames={LAB_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Proportions" component={Proportions} durationInFrames={PROP_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
