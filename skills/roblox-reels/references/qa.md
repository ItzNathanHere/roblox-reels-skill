# Picture QA: checks before rendering, and the bug log

Both picture bugs the channel owner caught by eye (a flat face card on a round head, a town too small for its people)
came from parts that were only ever seen from their best angle. Animation studios catch this with a **turnaround**
(a character from every side), a **lineup** (everything next to a person at true scale) and **layout checks** on every
shot. The soft-town template has all three as code. Run them in this order before any story still or render:

| Step | Command (in the project folder) | Time | Pass when |
|---|---|---|---|
| 1. Shot lint | `COMP=ReelLint node lint.mjs out/lint.md` | seconds | no `FAIL`; every `WARN` fixed or explained |
| 2. Scale | `COMP=Proportions node stills.mjs out/prop_ 0,1,2,3 0.5` | ~10 s | every report line `OK` |
| 3. Lineup | `COMP=ReelLineup node stills.mjs out/lineup_ 0,1 0.5` | ~5 s | every line `OK` or `BEAT`; the sheet looks right |
| 4. Turnaround | `COMP=ReelTurnaround node stills.mjs out/turn_ all 0.5` (one frame per character and monster form) | ~2 s a frame | every line `OK`; faces look right at every angle |
| 5. Story stills | `COMP=Reel node stills.mjs out/stills/a_ <frames> 0.5`, then `scripts/sheet.sh` | ~1 s a frame | include every shot the lint flagged |

`FAIL` means the picture is broken: the camera is inside something, someone is taller than the door beside them, a
face is painted off the head. `WARN` means look at that shot's still and either fix it or say why it is fine (a back
view on purpose, a crowd that should be tight).

| Turnaround (hero) | Turnaround (monster form) | Lineup |
|---|---|---|
| ![](qa/turnaround-hero.jpg) | ![](qa/turnaround-milo-monster.jpg) | ![](qa/lineup.jpg) |

## What each check catches
**Shot lint** (`src/Lint.tsx`, `look/qa.ts` `Linter`): steps the story's director through every frame without drawing,
finds the cuts, and checks the first, middle and last frame of each shot.
- camera inside a mesh or inside a head (`FAIL`); lens closer than 2 units to a head
- main subject's face turned away (over 100 degrees), or blocked by a wall, prop or another person
- main subject's face outside the phone safe area (x 0.08-0.85, y 0.12-0.78), or under the caption (y 0.68)
- someone taller than the door they stand at (`FAIL`), inside a house's walls, walking through a closed door
- feet more than 0.35 above or below what is under them; people standing inside each other or inside a car or furniture
- jump cuts (under 30 degrees and under 1.25x size change on the same subject) and crossing the line between two people

The main subject is the biggest named cast member in frame (an extra only when it is more than twice their size).
Crowd extras are not checked for facing, so crowd scenes stay quiet.

**Lineup** (`src/Lineup.tsx`, `look/registry.ts`): every prop is registered with a kind, measured from its built geometry
and compared with the person: `registerProp(obj, "hand", "front-door key")`. Kinds and ranges are in `PROP_KINDS`
(hand, ledge, seat, chair, table, counter, bed, shelf, mailbox, fence, car, lamp, tree, sign). A prop that is off-scale
on purpose says so: `registerProp(key, "hand", "giant key", { beat: "line 12: the key is huge" })` prints `BEAT`.

**Turnaround** (`src/Turnaround.tsx`, `look/qa.ts` `checkCharSheet`): body at 0-180 degrees, ten expressions, the face
at -60 to 60 degrees. Tests that the face decal lies on the head surface, that hair or a hat never hides an eye from the
front or a three-quarter view, and that no part floats free of the body.

## Hooking a story in
The starter story already has all three (`src/story/Reel.tsx`, registered in `Root.tsx`; `build.sh` runs steps 1-4).
For a story built another way, in its `Root.tsx` (the director is the class the reel already uses):
```tsx
import { makeLint } from "./Lint"; import { makeTurnaround } from "./Turnaround"; import { makeLineup } from "./Lineup";
const Lint = makeLint({ make: () => new Director(), total: TOTAL, shotOf: shotAt });  // shotOf optional: cuts are found from camera jumps
const Turn = makeTurnaround(() => new Director().w.cast);
const Lineup = makeLineup(() => new Director().w.root);
// <Composition id="Lint" component={Lint} durationInFrames={1} .../>, "Turnaround" (one frame per character and
// monster form), "Lineup" (2 frames)
```
- Register every prop the story builds (`registerProp` in `props.ts`, right after building it).
- `char.root.userData.air = true` for a jump or a fall (skips the feet check); `char.root.userData.beat = "why"` for
  someone who is meant to be too big for a door.
- Name characters through `w.cast`; anyone else is reported as `extra N`.
- Caption position other than y 0.68: `makeLint({ ..., opts: { captionY: 0.62 } })`.

## Bug log: every bug becomes a check
When the channel owner spots a new picture bug, add a line here, and a check (a lint rule, a Proportions or Lineup
still, a turnaround test) so it cannot come back.

| Found | What you saw | Why | Check that now catches it |
|---|---|---|---|
| Dec 2026 | The face was a flat square stuck on the round head | the face was a flat card built and checked head-on only | Turnaround: face decal on the head surface, faces at -60 to 60 degrees |
| Dec 2026 | Characters taller than the doors | the town was sized for wide shots, the people separately (town 1.6x too small) | `SCALE` + `checkScale()`; Lineup; lint "taller than the door" (`FAIL`) |
| Dec 2026 | Every shirt turned the same colour | `.map` set on a material from the shared `mat()` cache | style.md "Don't" (no automatic check yet: golden images would catch it) |
| Dec 2026 | Caption font missing in renders | Google Fonts cannot load inside Remotion's browser here | the font ships in `public/` |
| Nov 2026 | Black or single-colour frames | the camera inside a hat stack, a wall or a walking extra | lint "camera is inside" (`FAIL`); `short_qa.py` black frames after rendering |
| Dec 2026 | A person floating 0.3-0.4 above a garden path | placed at a guessed height instead of on the ground | lint feet check (found in the Proportions stills by the first lint run) |
| Dec 2026 | The street still showed the back of the baker's head | facing the way he walks, away from the camera | lint "back of the head" (main subject) |
