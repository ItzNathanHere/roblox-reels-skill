import React from "react";
import { Composition } from "remotion";
import { StyleLab, LAB_TOTAL } from "./StyleLab";
import { Proportions, PROP_TOTAL, Director as PropDirector } from "./Proportions";
import { TemplateTurnaround, TURN_TOTAL } from "./Turnaround";
import { TemplateLineup } from "./Lineup";
import { makeLint } from "./Lint";
import { RigPoses, RIG_TOTAL } from "./RigPoses";
import { DanceSheet, SHEET_TOTAL } from "./DanceSheet";
import { DanceTest, DANCE_TOTAL } from "./DanceTest";
import { CastSheet, FaceSheet, ActSheet, CastTurnaround, CastDemo, FormulaSheet, FORMULA_TOTAL, CAST_TOTAL, ACT_TOTAL } from "./Casting";
import { ROLES } from "./look/cast";
import { Reel, ReelLint, ReelTurnaround, ReelLineup, Cover, TOTAL } from "./story/Reel";

// the template lints its own Proportions stills; a story registers makeLint({ make: () => new Director(), ... })
const PropLint = makeLint({ make: () => new PropDirector(), total: PROP_TOTAL, shotOf: (f) => f, shotName: (f) => ["doorway", "porch", "street", "night"][f] });

export const Root: React.FC = () => (
  <>
    {/* the reel (src/story/) and its checks: the ones build.sh runs */}
    <Composition id="Reel" component={Reel} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="ReelLint" component={ReelLint} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="ReelTurnaround" component={ReelTurnaround.Comp} durationInFrames={Math.max(1, ReelTurnaround.count())} fps={30} width={1080} height={1920} />
    <Composition id="ReelLineup" component={ReelLineup} durationInFrames={2} fps={30} width={1080} height={1920} />
    <Composition id="Cover" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
    {/* the look kit's own sheets (run after changing src/look/) */}
    <Composition id="StyleLab" component={StyleLab} durationInFrames={LAB_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Proportions" component={Proportions} durationInFrames={PROP_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Turnaround" component={TemplateTurnaround.Comp} durationInFrames={TURN_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Lineup" component={TemplateLineup} durationInFrames={2} fps={30} width={1080} height={1920} />
    <Composition id="DanceSheet" component={DanceSheet} durationInFrames={SHEET_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="RigPoses" component={RigPoses} durationInFrames={RIG_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="DanceTest" component={DanceTest} durationInFrames={DANCE_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={CAST_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="FaceSheet" component={FaceSheet} durationInFrames={2} fps={30} width={1920} height={1080} />
    <Composition id="ActSheet" component={ActSheet} durationInFrames={ACT_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="CastTurnaround" component={CastTurnaround.Comp} durationInFrames={ROLES.length} fps={30} width={1080} height={1920} />
    <Composition id="CastDemo" component={CastDemo} durationInFrames={3} fps={30} width={1080} height={1920} />
    <Composition id="FormulaSheet" component={FormulaSheet} durationInFrames={FORMULA_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Lint" component={PropLint} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
