---
name: roblox-reels
description: Make a 1:30-2:15 vertical (9:16) narrated "In this town, ..." story reel with original blocky characters, rendered in code with three.js inside Remotion - no Roblox Studio, no AI video generator. Covers the rule-story script, local AI voice, word-synced timing, soft-lit 3D world (the channel's soft-town look), drawn faces, comic stickers, music and SFX mix, Shorts-safe captions (burned in plus a separate green-screen and alpha clip), frame-by-frame QA and a swipeable reels page. Use when the user asks for a Roblox-style story reel, an "In this town" short, a blocky storytime Short/Reel/TikTok, or says "use the roblox reels skill".
---

# Roblox-style story reels, rendered in code

One skill that joins three others in this repo:

| From | What this skill takes |
|---|---|
| `roblox-in-this-town` | What makes these shorts work: the rule story, the hook, few places revisited, the player camera, faces, stickers |
| `cartoon-3d-short` / `claude-animated-shorts` | The render method: three.js in Remotion, toon shading, ink outlines, glide cameras, synthesized sound, QA |
| `captions` | Word-synced captions kept clear of the Shorts UI, delivered burned in and as separate clips |

Read those skills when you need depth on one area. This file is the short path from idea to finished file.

## House rules for this channel (override the defaults below unless the user says otherwise)
- **Voice:** Kokoro `af_heart` ("Heart", US female) for every reel.
- **Length:** never under 1:00, never over 3:00. Aim for 2:00-2:30 (the length of every hit in
  [references/formula.md](references/formula.md)). At about 195 words a minute including pauses that is 390-490
  narration words, and roughly 70-110 shots of 1-2 s each.
- **Story formula:** every story passes the premise test and follows the 10-beat template in
  [references/formula.md](references/formula.md) (measured on 11 videos of one creator: 7 hits at 2.2M-16.9M views,
  4 flops at 111k-247k). No "check my profile" plug.
- **Look:** the soft-town style for every reel: soft-lit 3D, no outlines, candy town, gentle bloom, one-word yellow
  captions. World, cast, effects and render setup come from `templates/soft-town/src/look/`; the style guide and
  reference stills are in [references/style.md](references/style.md). The toon/ink look described below is the old default.
- **Scale makes sense:** people, doors, windows, furniture and props share one scale (`SCALE` in
  `templates/soft-town/src/look/town.ts`; table in [references/style.md](references/style.md#scale-the-set-is-built-around-the-people)).
  A person fits through a door with headroom, stands hip-high to a fence and chest-high to a window sill. Run the
  `Proportions` stills (`COMP=Proportions node stills.mjs out/prop_ 0,1,2,3 0.5`) and check every report line says OK
  before rendering, and check each story still for anything bigger or smaller than it should be. Register every story
  prop (`registerProp`) so the Lineup sheet measures it.
- **Picture QA before any render:** shot lint, Proportions, Lineup and Turnaround, in that order
  ([references/qa.md](references/qa.md)). No `FAIL` lines; fix or explain every `WARN`. When the user spots a new
  picture bug, add it to the bug log there with a check that catches it.
- **No recurring main character, one recurring pet:** a fresh human cast per reel, but the narrator's pet is always
  the channel mascot, the yellow duck (`makeMascot()` in `look/pets.ts`), in beat 6 of the formula and the payoff. Treat the sets as an idea pool so reels don't repeat.
- **Cast from the character kit:** build townsfolk with `role(name, seed)` (26 archetypes: richest man, scariest cop,
  grandma, narrator, little brother...), stage them with `act()` (40 gestures and reactions) and the 26 faces, and use
  a new seed per reel. Guide and check sheets: [references/cast.md](references/cast.md).
- **Dance reels:** see [references/dance.md](references/dance.md) (TikTok cut only, real song snippets).
- Long stories need a real middle: more of the town, a setback or rival, a bigger climax, and more than one place
  (still revisited, not a new set per line).

The characters are original blocky figures. Never use Roblox logos, other creators' avatars, faces, scripts or videos.

## What you need
- Node 20+, ffmpeg, Python 3.10+ with `kokoro`, `faster-whisper`, `soundfile`, `numpy`, `scipy`, `pillow`.
- No GPU needed: Remotion renders with software GL (`--gl=swangle`).

## Workflow
1. **Script** (`story/script.txt`, one sentence per line). Run the premise test and write to the 10-beat template in
   [references/formula.md](references/formula.md): absurd rule + stakes, "See that guy?", name, "Here's how it
   works", the gag roll call, "And me?" + the pet, the whole town tries and fails, the twist from the smallest
   character, the payoff, a closing question to the viewer. Write numbers as words. Aim for 390-490 words. Show the user the script and the planted details before building.
2. **Project.** Copy `templates/hat-town/` to a new folder and run `npm install`. It is a full working reel; change the story, keep the machinery. Then swap in the soft-town look (`templates/soft-town/README.md`, "Making a reel with it").
3. **Voice and word times.** `scripts/tts.py` (Kokoro, local) then `scripts/words.py` (faster-whisper, aligned to the script's own spelling). Target about 195 words a minute over the whole voice track, pauses included (`--speed 1.3`; check the result and adjust). The voice is the clock: every cut, pop and face change is anchored to a word with `W(line, word)` in `src/hat/story.ts`.
4. **Shot plan** in `story.ts`. One shot per phrase of 3-8 words (mean shot 1-2 s; the hits average 1.6-2.5 s, see [references/formula.md](references/formula.md); none over 3 s except the opener and big reveals). Use title cards (`DAY 1`, `1 WEEK LATER`) and number pops from `look/cards.tsx` on time jumps and counts. Per shot: where the camera is, what it looks at, the field of view, and what changes on which word.
5. **Checks, then stills, before rendering.** First the automatic checks in [references/qa.md](references/qa.md):
   `COMP=Lint node lint.mjs out/lint.md` (every shot, in seconds), then the Proportions, Lineup and Turnaround sheets.
   Then the story stills, including every shot the lint flagged: `node stills.mjs out/stills/a_ 20,100,300 0.5` (in the project folder; it ships with the template), then `scripts/sheet.sh out/sheet.jpg out/stills/a_*.jpg`. Look at the sheet, fix everything in one pass, re-render only the frames you changed. In every still ask: does each person fit the door, window, chair or car next to them? Is anything (a prop, a lamp, a fence) in front of a door or through a wall?
6. **Sound.** `scripts/mix.py`: an event table of synthesized pops, dings and thumps on visible events, the music bed ducked under the voice, mastered to -14 LUFS.
7. **Render, captions, QA.** `scripts/build.sh` runs the whole chain and ends with the QA report.
8. **Show it.** `templates/reels-site/` is a swipeable reels page with a small server that supports video seeking. Put the videos in `v/` and list them in `meta.json`.

## Rules that decide whether it looks good
- **A character big and readable in the first second.** The rule must be visible on them with the sound off (here: a block pops onto the hat on the word "lie").
- **One place, revisited.** Fill it with its own people doing what the place is for.
- **Vertical frames are narrow.** At 9:16 the horizontal view is about half the vertical one. For a medium close-up use a field of view of 50 at 7-8 units, not 40 at 5: the tighter one fills the frame with a forehead.
- **Faces toward the camera.** Check every still for backs of heads. For a line of dialogue shoot over the listener's shoulder, offset sideways so the listener's head does not cover the speaker.
- **Keep the lens out of things.** A camera inside a hat stack or a wall renders black. The QA report lists black frames; extras that walk in loops are the usual cause. Move them off the camera path.
- **Every hold creeps in.** No static shot. Glides use smootherstep. Impacts get a 7-frame flip-kick.
- **Big expressions only at turning points.** Calm faces most of the time, blinks, mouth flaps only on quoted lines.
- **Stickers land on the word.** "+1", a number, "???", "!!!". One idea per moment.
- **A refrain is the hero's signature.** A short chant on its own script line, one cut per beat, low-angle hero; it returns at the climax and as the last beat. See [references/direction.md](references/direction.md).
- **Hide the twist honestly or not at all.** If a prop would give the ending away, keep it out of frame or hide it until the reveal shot.

## Captions
House style (soft-town): one lowercase word, Montserrat Black, yellow with a thick black outline; the exact
`captions.py` flags are in [references/style.md](references/style.md). Other styles: one word at a time (`--max-words 1 --case lower --shout HUSS`) matches the fastest-cut reels; 2-3 words suits slower stories.
`scripts/captions.py words.json outdir --w 1440 --h 2560 --frames 1260 --keys "LIE,BLOCK" --keep "clock tower"`
- 2-3 words, uppercase, white with a black outline and a hard shadow, key words in yellow.
- Middle of the capitals at 71.5 % of the height, size 3.2 % of the height.
- Never deliver with a `WARNING outside the Shorts safe zone` line: lower `--max-width` (0.62-0.64 works).
- Outputs `captions_green.mp4`, `captions_alpha.mov` (ProRes 4444) and `captions.json`.

## Rendering notes
- Software GL times out with many tabs at 2K. Use `--concurrency 8` to `16` and `--timeout 240000`.
- If Remotion's own encoder fails, render a JPEG sequence (`--sequence`) and encode with system ffmpeg. `build.sh` does this.
- 1260 frames at 1440x2560 take about 6 minutes on a 64-core machine without a GPU.

## Assets
`assets/audio/`: `numbers-bgm.mp3` (music bed), `in-this-town-huss.mp3` and `huss-huss-huss.mp3` (whooshes). Check that you have the right to use a music track before you post a video with it; swap in your own with the same file name.

## Deliver
`out/final/captioned.mp4` (ready to post), `out/final/clean.mp4`, the caption clips, `audio/cues.md` and the QA report. Tell the user what you did not check.
Also give posting copy with every reel: 2-3 TikTok descriptions in the format `In this town… <hook>!?<emoji>` and 4-6
hashtags (`#roblox #inthistown #robloxstory #fyp` plus one or two about the story).
