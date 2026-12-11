import React from "react";
import { Composition } from "remotion";
import { StyleLab, LAB_TOTAL } from "./StyleLab";
export const Root: React.FC = () => <Composition id="StyleLab" component={StyleLab} durationInFrames={LAB_TOTAL} fps={30} width={1080} height={1920} />;
