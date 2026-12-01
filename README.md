# Roblox Reels

Claude skills that make story videos in code: Roblox-style "In this town, ..." shorts, cartoon 3D shorts, 2D cutout story explainers, word-synced captions and Minecraft shorts. The picture is rendered with three.js inside [Remotion](https://www.remotion.dev/) on your own machine. No Roblox Studio and no AI video generator are needed for the main skill.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE) [![Project page](https://img.shields.io/badge/demo-GitHub%20Pages-ffd21f)](https://playlikemen.github.io/roblox-reels-skill/) [![Release](https://img.shields.io/github/v/release/playlikemen/roblox-reels-skill)](https://github.com/playlikemen/roblox-reels-skill/releases/latest)

<p align="center">
  <img src="docs/demo.gif" width="270" alt="Clip from Hat Town: the camera climbs a tower of hat blocks to a clock">
</p>
<p align="center"><i>"Hat Town", 42 s, made with the <code>roblox-reels</code> skill. <a href="https://playlikemen.github.io/roblox-reels-skill/">Watch it on the project page</a> or <a href="https://playlikemen.github.io/roblox-reels-skill/sample/hat-town.mp4">download the sample MP4</a>.</i></p>

## Skills

<table>
  <tr>
    <td align="center" valign="top" width="25%">
      <a href="skills/roblox-reels"><img src="docs/skills/roblox-reels.gif" width="150" alt="roblox-reels demo"></a><br>
      <a href="skills/roblox-reels"><b><code>roblox-reels</code></b></a><br>
      <sub>Hat Town, rendered by this skill</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <a href="skills/roblox-in-this-town"><img src="docs/skills/roblox-in-this-town.gif" width="150" alt="roblox-in-this-town demo"></a><br>
      <a href="skills/roblox-in-this-town"><b><code>roblox-in-this-town</code></b></a><br>
      <sub>The rule-story format it teaches (Hat Town)</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <a href="skills/cartoon-3d-short"><img src="docs/skills/cartoon-3d-short.gif" width="150" alt="cartoon-3d-short demo"></a><br>
      <a href="skills/cartoon-3d-short"><b><code>cartoon-3d-short</code></b></a><br>
      <sub>"Cut the Rope" by fahniazz, made with this skill</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <a href="skills/claude-animated-shorts"><img src="docs/skills/claude-animated-shorts.gif" width="150" alt="claude-animated-shorts demo"></a><br>
      <a href="skills/claude-animated-shorts"><b><code>claude-animated-shorts</code></b></a><br>
      <sub>Illustration of its <code>templates/bridge</code> pipeline</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="25%">
      <a href="skills/captions"><img src="docs/skills/captions.gif" width="150" alt="captions demo"></a><br>
      <a href="skills/captions"><b><code>captions</code></b></a><br>
      <sub>The alpha caption layer from Hat Town</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <a href="skills/minecraft-shorts"><img src="docs/skills/minecraft-shorts.gif" width="150" alt="minecraft-shorts demo"></a><br>
      <a href="skills/minecraft-shorts"><b><code>minecraft-shorts</code></b></a><br>
      <sub>Illustration of the <code>SCRIPT.md</code> it writes</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <a href="skills/minecraft-story"><img src="docs/skills/minecraft-story.gif" width="150" alt="minecraft-story demo"></a><br>
      <a href="skills/minecraft-story"><b><code>minecraft-story</code></b></a><br>
      <sub>Illustration of its layout and shot check</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <a href="skills/growkaz-cutout-tales"><img src="docs/skills/growkaz-cutout-tales.gif" width="150" alt="growkaz-cutout-tales demo"></a><br>
      <a href="skills/growkaz-cutout-tales"><b><code>growkaz-cutout-tales</code></b></a><br>
      <sub>"The Dustwater Gang" example, rendered by this skill</sub>
    </td>
  </tr>
</table>

| Skill | What it does |
|---|---|
| [`roblox-reels`](skills/roblox-reels) | **Start here.** A 30-60 s narrated "In this town" reel with original blocky characters: script, local AI voice, word-synced shot plan, toon 3D world, stickers, music and sound effects, captions, QA and a reels page. Ships a full worked example and the audio assets. |
| [`roblox-in-this-town`](skills/roblox-in-this-town) | Know-how for Roblox story shorts made in Roblox Studio over MCP: what goes viral, story, camera, faces, pitfalls. |
| [`cartoon-3d-short`](skills/cartoon-3d-short) | 55-70 s cartoon story shorts: 2D characters in a 3D world, with script formulas, acting presets, sound mix and QA agents. |
| [`claude-animated-shorts`](skills/claude-animated-shorts) | The original bridge-short version of the cartoon 3D skill, with its full source template and measured look reports. |
| [`captions`](skills/captions) | Word-synced captions as a separate green-screen or alpha clip, kept clear of the Shorts UI. |
| [`minecraft-shorts`](skills/minecraft-shorts) | Minecraft short scripts with an in-game test list and a shot list. Script only: you record and voice it. |
| [`minecraft-story`](skills/minecraft-story) | 2:15 "In this world" Minecraft story videos, built code-first with sub-agents. |
| [`growkaz-cutout-tales`](skills/growkaz-cutout-tales) | 2D cutout/puppet story videos ("What if you were born as...", westerns, life stories) drawn in Python + pycairo: character rigs, sets, pop-in tags, stamps and bubbles, local voice, auto sound effects and a ducked music bed. No GPU, no Node. |

GIFs are 4 s, 270x480 (the cutout GIF is a vertical crop of a 16:9 video). The two Minecraft skills produce scripts and in-game takes rather than renders, and the <code>templates/bridge</code> render needs a large asset folder that is not bundled, so those three GIFs illustrate what the skill does.

## Install

### Claude Code: plugin (recommended)

Run these inside Claude Code:

```
/plugin marketplace add playlikemen/roblox-reels-skill
/plugin install roblox-reels@roblox-reels
```

Skills then appear as `roblox-reels:roblox-reels`, `roblox-reels:captions` and so on.

To update:

```
/plugin marketplace update roblox-reels
/plugin update roblox-reels@roblox-reels
```

### Claude Code: copy the skills

Installs every skill into `~/.claude/skills`. Run the same command again to update.

```bash
curl -fsSL https://raw.githubusercontent.com/playlikemen/roblox-reels-skill/main/install.sh | bash
```

Only some skills, or into the current project:

```bash
curl -fsSL https://raw.githubusercontent.com/playlikemen/roblox-reels-skill/main/install.sh | bash -s -- roblox-reels captions
curl -fsSL https://raw.githubusercontent.com/playlikemen/roblox-reels-skill/main/install.sh | SKILLS_DIR=.claude/skills bash
```

By hand:

```bash
git clone https://github.com/playlikemen/roblox-reels-skill
mkdir -p ~/.claude/skills && cp -R roblox-reels-skill/skills/* ~/.claude/skills/
```

`minecraft-story` also needs its sub-agents: `node ~/.claude/skills/minecraft-story/scripts/install.mjs`.

### Claude apps (claude.ai, desktop)

1. Download a skill ZIP from the [latest release](https://github.com/playlikemen/roblox-reels-skill/releases/latest), for example `roblox-reels.zip`.
2. In Claude, open **Settings > Capabilities > Skills** and upload the ZIP.

To update, upload the ZIP from a newer release.

## Requirements

| Tool | Used for |
|---|---|
| Node 20+ | Remotion and three.js rendering |
| ffmpeg | encoding, audio, captions |
| Python 3.10+ | voice, word timing, sound mix, captions, QA |

Python packages for `roblox-reels`:

```bash
pip install kokoro faster-whisper soundfile numpy scipy pillow
```

Python packages for `growkaz-cutout-tales` (no Node needed):

```bash
pip install pycairo numpy pillow                       # required
pip install kokoro-onnx "misaki[en]" soundfile faster-whisper   # optional: local voice and word timing
```

No GPU is needed. Rendering uses software GL.

## Quick start

In Claude Code, after installing:

> Use the roblox reels skill and make an "In this town" reel about a town where it rains whatever people are thinking.

Or run the worked example yourself:

```bash
cp -R ~/.claude/skills/roblox-reels/templates/hat-town my-reel && cd my-reel
npm install
bash ~/.claude/skills/roblox-reels/scripts/build.sh
# -> out/final/captioned.mp4 (1440x2560, 30 fps), clean.mp4, caption clips, QA report
```

`build.sh` runs voice, word timing, sound mix, frame render, encode, captions and QA in order. Set `CONCURRENCY`, `SCALE` or `KEYS="LIE,BLOCK"` to change the render load, output size or highlighted caption words.

<p align="center"><img src="docs/stills.jpg" width="720" alt="Eight frames from Hat Town with captions"></p>

## What is in the `roblox-reels` skill

```
skills/roblox-reels/
  SKILL.md                  workflow and the rules that decide whether it looks good
  assets/audio/             numbers-bgm.mp3, in-this-town-huss.mp3, huss-huss-huss.mp3
  scripts/
    build.sh                the whole chain
    tts.py  words.py        Kokoro voice, faster-whisper word times aligned to the script
    mix.py                  synthesized sound effects, ducked music, cue sheet
    captions.py             2-3 word captions, Shorts safe-zone check, green + alpha clips
    sheet.sh                contact sheets
    short_qa.py             black, white, frozen and pop frames, loudness
  templates/
    hat-town/               full source of the example reel, with stills.mjs
    reels-site/             swipeable reels page with a seek-capable server
```

## Credits

This repository bundles MIT-licensed skills by [laSenu](https://github.com/laSenu/roblox-in-this-town), [mromidev](https://github.com/mromidev/claude-animated-shorts) and [fahniazz](https://github.com/fahniazz/claude-shorts-skills). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for sources, licenses and the changes made here, and for a note on the audio files.

Not affiliated with or endorsed by Roblox Corporation, Mojang or Microsoft.

## License

[MIT](LICENSE). Bundled skills keep their own license files.
