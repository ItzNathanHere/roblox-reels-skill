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
