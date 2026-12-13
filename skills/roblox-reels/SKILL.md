---
name: roblox-reels
description: Make a 2:00-2:30 vertical (9:16) narrated "In this town, ..." story reel with original blocky characters, rendered in code with three.js inside Remotion - no Roblox Studio, no AI video generator. Covers the rule-story script, local AI voice, word-synced timing, soft-lit 3D world (the channel's soft-town look), drawn faces, comic stickers, music and SFX mix, Shorts-safe captions burned in, and frame-by-frame QA. Use when the user asks for a Roblox-style story reel, an "In this town" short, a blocky storytime Short/Reel/TikTok, or says "use the roblox reels skill".
---

# Roblox-style story reels, rendered in code

One skill that joins three others in this repo:

| From | What this skill takes |
|---|---|
| `roblox-in-this-town` | What makes these shorts work: the rule story, the hook, few places revisited, the player camera, faces, stickers |
| `cartoon-3d-short` / `claude-animated-shorts` | The render method: three.js in Remotion, glide cameras, synthesized sound, QA (this skill swaps their toon look for the soft-town look) |
| `captions` | Word-synced captions kept clear of the Shorts UI, burned in |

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
  reference stills are in [references/style.md](references/style.md).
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
  grandma, narrator, little brother...), stage them with `act()` (43 gestures and reactions) and the 26 faces, and use
  a new seed per reel. Everyone has the R15 body (elbows and knees) by default, in story and dance shots alike. Guide and check sheets: [references/cast.md](references/cast.md).
- **Cover frame with every reel:** `COVER` in `src/story/Reel.tsx` (a frame with the main character big and the hunted
  thing in shot, plus a 2-4 word title); `build.sh` renders it to `out/final/cover.jpg`.
- **Dance reels:** see [references/dance.md](references/dance.md) (TikTok cut only, real song snippets).
- Long stories need a real middle: more of the town, a setback or rival, a bigger climax, and more than one place
  (still revisited, not a new set per line).

The characters are original blocky figures. Never use Roblox logos, other creators' avatars, faces, scripts or videos.

## What you need
- Node 20+, ffmpeg, Python 3.12 with `kokoro`, `faster-whisper`, `soundfile`, `numpy`, `scipy`, `pillow`. In the cloud
  container, install everything from the offline kit: `bash /mnt/project-files/offline-kit/install-offline.sh <project>`,
  then `source ~/.reels-kit/env.sh`.
- No GPU needed: Remotion renders with software GL (`--gl=swangle`).

## Workflow
1. **Script** (`story/script.txt`, one sentence per line). Run the premise test and write to the 10-beat template in
   [references/formula.md](references/formula.md): absurd rule + stakes, "See that guy?", name, "Here's how it
   works", the gag roll call, "And me?" + the duck, the whole town tries and fails, the twist from the smallest
   character, the payoff, a closing question to the viewer. Write numbers as words. End a line with `...` (or
   `[pause 0.8]`) for a longer breath. Aim for 390-490 words. Show the user the script and the planted details before building.
2. **Project.** Copy `templates/soft-town/` to a new folder and install it (offline kit, or `npm install`). It is the
   channel's look plus a working starter story in `story/` and `src/story/`: replace the sample script, write the new
   story in `src/story/story.ts`, keep the machinery (word clock, shot list, cards, checks, cover).
3. **Voice and word times.** `scripts/tts.py` (Kokoro `af_heart`) then `scripts/words.py` (faster-whisper, aligned to the
   script's own spelling; the script's names are passed to whisper, add odd words to `story/names.txt`). Target about 195
   words a minute over the whole voice track, pauses included (speed 1.3; tts.py prints the wpm, adjust and re-run). The
   voice is the clock: every cut, card, act and sound is anchored to a word with `W(line, word)` in `src/story/story.ts`.
4. **Shot plan** in `src/story/story.ts`. One shot per phrase of 3-8 words (mean shot 1-2 s; the hits average 1.6-2.5 s,
   see [references/formula.md](references/formula.md); none over 3 s except the opener and big reveals). Title cards
   (`DAY 1`, `1 WEEK LATER`) and number pops go in `CARDS`. Per shot: where the camera is, what it looks at, the field of
   view, who acts what, and what changes on which word. Sound effects go in `story/sfx.txt` (`<line> <word> <sound>`).
5. **Checks, then stills, before rendering.** The automatic checks in [references/qa.md](references/qa.md):
   `COMP=ReelLint node lint.mjs out/lint.md` (every shot, in seconds), then the Proportions, `ReelLineup` and
   `ReelTurnaround` sheets. Then the story stills, including every shot the lint flagged:
   `COMP=Reel node stills.mjs out/stills/a_ 20,100,300 0.5`, then `scripts/sheet.sh out/sheet.jpg out/stills/a_*.jpg`.
   Look at the sheet, fix everything in one pass. In every still ask: does each person fit the door, window, chair or car
   next to them? Is anything (a prop, a lamp, a fence) in front of a door or through a wall? Is a parked car or tree
   between the lens and the subject?
6. **Build.** `bash <skill>/scripts/build.sh af_heart 1.3` runs the whole chain: voice, word times, the mix (your music
   ducked under the voice, the effects, -14 LUFS), the checks (stops on a lint `FAIL`), the render in chunks at 1080x1920
   (re-run it after a crash and it carries on), captions in the house style, the cover frame and the QA report. After
   fixing shots only, `SKIP_VOICE=1` keeps the voice; for a YouTube cut, `BGM=/mnt/project-files/reels/music/youtube-safe-bgm.wav`.

## Rules that decide whether it looks good
- **A character big and readable in the first second.** The rule must be visible on them with the sound off (the hunted pile, the giant, the odd rule).
- **One place, revisited.** Fill it with its own people doing what the place is for.
- **Vertical frames are narrow.** At 9:16 the horizontal view is about half the vertical one. For a medium close-up use a field of view of 50 at 7-8 units, not 40 at 5: the tighter one fills the frame with a forehead.
- **Faces toward the camera.** Check every still for backs of heads. For a line of dialogue shoot over the listener's shoulder, offset sideways so the listener's head does not cover the speaker.
- **Keep the lens out of things.** A camera inside a hat stack or a wall renders black. The QA report lists black frames; extras that walk in loops are the usual cause. Move them off the camera path.
- **Every hold creeps in.** No static shot. Glides use smootherstep; long holds get a punch-in every 1.5 s.
- **Big expressions only at turning points.** Calm faces most of the time, blinks, mouth flaps only on quoted lines.
- **Stickers land on the word.** "+1", a number, "???", "!!!". One idea per moment.
- **A refrain is the hero's signature.** A short chant on its own script line, one cut per beat, low-angle hero; it returns at the climax and as the last beat. See [references/direction.md](references/direction.md).
- **Hide the twist honestly or not at all.** If a prop would give the ending away, keep it out of frame or hide it until the reveal shot.

## Captions
House style (soft-town), as `build.sh` runs it: one lowercase word, Montserrat Black, yellow `#FFEE2E` with a thick black
outline, centred at 68 % of the height:
`captions.py words.json outdir --w 1080 --h 1920 --frames N --max-words 1 --case lower --fill FFEE2E --stroke-k 0.2 --variation Black --font public/Montserrat.ttf --size 0.042 --y 0.68 --max-width 0.62`
- `--keep "clock tower"` keeps a phrase together; `--shout HUSS` always shows a refrain word in capitals.
- Never deliver with a `WARNING outside the Shorts safe zone` line: lower `--max-width`.
- Outputs `captions_alpha.mov` (ProRes 4444, the overlay that gets burned in) and `captions.json`.

## Rendering notes
- About 0.9 frames a second at concurrency 4 in the cloud container (a 2:10 reel takes about 45 minutes). More than
  about 16 parallel stills runs out of memory, and so does running captions during a render.
- The container can restart mid-render: `build.sh` renders in chunks (`CHUNK`, default 450 frames) and skips frames
  it already has, so just run it again.

## Assets
Music: Nathan's edit `/mnt/project-files/roblox-background-music.WAV` (default, TikTok), or the original YouTube-safe bed
`/mnt/project-files/reels/music/youtube-safe-bgm.wav` (no Content ID match). `assets/audio/`: `in-this-town-huss.mp3`
and `huss-huss-huss.mp3` (whooshes for `story/sfx.txt`) and the old `numbers-bgm.mp3` (not used by default).

## Deliver
`out/final/captioned.mp4` (ready to post), `out/final/clean.mp4`, `out/final/cover.jpg` (upload as the cover), `out/final/cues.md` and the QA report. Tell the user what you did not check.
Also give posting copy with every reel: 2-3 TikTok descriptions in the format `In this town… <hook>!?<emoji>` and 4-6
hashtags (`#roblox #inthistown #robloxstory #fyp` plus one or two about the story).
