# Channel look: "soft-town" (default for every reel)

Approved by the channel owner on Dec 11 2026 from round-1 test renders. Code: `templates/soft-town/src/look/`.
Reference stills: [style/](style/) (day street, night square, close-up, stadium).

| | 1-street | 2-night | 3-closeup | 4-stadium |
|---|---|---|---|---|
| | ![](style/1-street.jpg) | ![](style/2-night.jpg) | ![](style/3-closeup.jpg) | ![](style/4-stadium.jpg) |

## What makes the look
- **Light, not ink.** `MeshStandardMaterial` everywhere, no outlines, no toon ramp. Hemisphere fill + one soft-shadow sun
  (`PCFSoftShadowMap`, radius 4), `NeutralToneMapping`, haze fog in the horizon colour, a gentle bloom pass
  (`look/post.ts`: day strength 0.32 / threshold 0.88, night 0.5 / 0.72).
- **Soft blocks.** Rounded boxes (`rgeo`, radius 0.06-0.3) for people, cars, props; a strongly rounded head (radius 0.34).
- **Candy town.** Gable-roof houses in saturated pastels with white window frames and picket fences, sidewalks, asphalt road
  with yellow dashes, glass towers (blue window grid by day, warm lit windows at night), faceted low-poly trees, snowy
  low-poly mountains, puffy clouds.
- **Night is navy, not black.** Navy sky with stars, blue-lavender fill (hemi 1.5), moon light from the camera side, lit
  windows and lamp glows doing the bloom.
- **Faces.** Drawn on a plane over the head: black oval eyes with two white highlights, thick brows that carry the
  emotion, pink blush, closed-eye smile (`happy`, `proud`), `smirk`, `determined`, `shocked`, `worried`, `talk`.
- **Feel layer** (`look/fx.ts`): drifting hexagonal bokeh orbs, four-point sparkles, golden glow rings, white "+1" pops.
- **Captions:** one lowercase word, Montserrat Black, yellow `#FFEE2E`, thick black outline, centred at ~68 % height:
  `captions.py ... --max-words 1 --case lower --fill FFEE2E --stroke-k 0.2 --variation Black --font <project>/public/Montserrat.ttf --size 0.042 --y 0.68 --max-width 0.62`

## Scale: the set is built around the people
Everything is sized from the cast (`SCALE` in `look/town.ts`). A person is 5.3 units to the top of the head
(about 5.9 with spiky hair), 4 wide at the arms, hips at 2, shoulders at 3.9: roughly 1 m = 3 units.

| Thing | Size | Rule |
|---|---|---|
| Door | 4.6 x 7.6 | at least 1.25x a person with hair and person width + 0.5: anyone walks through with headroom |
| Storey | 9 floor to floor | door + lintel + floor; two storeys + plinth = 19 |
| Window | 3.4 x 3.8, sill 2.6 above the floor | sill between hips and shoulders, top above head height |
| Fence | 2.6 | about hip height (0.35-0.6x a person); a gap and a path at every front door |
| Street lamp | 11 | about 2x a person; at the back of the sidewalk between doors, never in front of one |
| Car | body scale 1.6 (roof 4.6) | roof between shoulder and head height |
| Street tree | scale 1.35 | crown well above heads |

Before / after the rescale (Dec 2026): characters used to be 5.3 tall next to 3.4-tall doors.

| doorway | porch | street | night close-up |
|---|---|---|---|
| ![](scale/before-doorway.jpg) ![](scale/after-doorway.jpg) | ![](scale/before-porch.jpg) ![](scale/after-porch.jpg) | ![](scale/before-street.jpg) ![](scale/after-street.jpg) | ![](scale/before-night.jpg) ![](scale/after-night.jpg) |

**Check it.** `COMP=Proportions node stills.mjs out/prop_ 0,1,2,3 0.5` renders four stills (someone in an open door,
porch, street, night close-up) and prints `checkScale()`'s report; every line must say `OK`. Fences, lamps, cars and
trees are measured from their built geometry through the prop registry (`look/registry.ts`): register every prop a
story builds with its kind (`registerProp(obj, "hand", "key")`) and `COMP=Lineup node stills.mjs out/lineup_ 0,1 0.5`
measures it and shows it next to a person. The shot lint also fails any shot where someone is taller than the door
beside them. All checks: [qa.md](qa.md). The rules behind the numbers:
- a person fits through every door they use, with headroom; nobody is taller than a doorway they stand in;
- furniture is sized to the person: seat ~2, table ~2.6-3, bed ~1.8 high, counter ~3, shelf tops below 7;
- props in hands are hand-sized (a key is under 1 unit), a window ledge prop sits on `house.sillY` at `house.winX`;
- a giant or tiny character is a story beat (say so in the script), not an accident of scale;
- doors swing on their hinge (`house.door.rotation.y` negative, or `house.setOpen(0..1)`), with the dark opening behind.

## Sets (an idea pool, so reels don't repeat)
Main street (day), town-hall square with clock tower and checkered tiles (night or day), close-ups in front of a house,
sports field with rainbow bleachers and a crowd, the forest gate at the east end of the road. Mix and add sets per story.

## Cast
No recurring main character: build a fresh cast per reel from `Look` (skin, shirt colour + logo, pants, hair style/colour,
cap, glasses, apron). Keep crowds varied in skin tone, shirt colour and hair.

## Don't
- Don't copy another creator's characters, buildings or layouts; match the general feel only.
- Don't put `.map` on a material from the shared `mat()` cache: every mesh using it changes (make a new material).
- Don't load Google Fonts over the network inside Remotion's browser; the font ships in `public/`.
