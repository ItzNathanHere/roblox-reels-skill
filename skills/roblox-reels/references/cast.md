# Character kit: roles, wardrobe, faces and acting

Everything lives in `templates/soft-town/src/look/`: `cast.ts` (roles), `wear.ts` (wardrobe), `char.ts` (faces,
hair, shirt styles) and `acting.ts` (gestures). Everyone has the R15 body by default (elbows, knees, one bendy block per
limb), in story and dance shots, so a role can step on stage and dance (references/dance.md) in the same clothes.
`Look.body = "r6"` gives the classic one-piece limbs if a reel wants them.

```ts
import { role } from "./look/cast";
import { act } from "./look/acting";
const cop = role("scariest-cop", 41);                 // NEW seed every reel: house rule, no recurring characters
const c = new Char(cop.look); c.root.scale.setScalar(cop.scale);
act(c, "angry", t, { x, y: 0, z, ry });              // pose + face (the act's own, or pass { face: "evil" })
c.root.scale.setScalar(cop.scale);                    // setPose leaves scale alone; set it once after making the Char
```

A role fixes what makes it readable at a glance (the cop's hat, sunglasses and baton) and the seed rolls the rest:
skin tone, hair colour, shirt shade and small extras. Mix roles freely, or write a Look by hand from the parts below.

## Roles (26)

| role | what it is |
|---|---|
| `narrator` | the 'me' of the story: a kid or teen, different every reel |
| `little-brother` | cheeky little kid |
| `little-sister` | little sister in a skirt with a bow |
| `baby` | baby in a onesie |
| `mom` | mum |
| `dad` | dad |
| `grandma` | grandma with a bun, pearls, round glasses and a cane |
| `grandpa` | grandpa with a moustache, vest and cane |
| `richest-man` | the richest man in town: top hat, monocle, gold chain, money |
| `scariest-cop` | the scariest cop: big, sunglasses, police hat, baton |
| `teacher` | teacher with glasses and a book |
| `principal` | strict principal in a suit and tie |
| `mayor` | the mayor with a sash |
| `chef` | chef with a tall hat and spatula |
| `doctor` | doctor in a white coat |
| `scientist` | mad scientist: wild grey hair, lab coat |
| `nerd` | nerd with big glasses and a bow tie |
| `bully` | school bully: big, hoodie, mohawk |
| `popular-girl` | popular girl: sunglasses, bow, phone |
| `rockstar` | rock star with star glasses and a mic |
| `builder` | builder in a hard hat and overalls |
| `farmer` | farmer in a cowboy hat and overalls |
| `robber` | robber: striped shirt, beanie, money bag |
| `witch` | spooky neighbour witch with a wand |
| `party-kid` | birthday kid in a party hat |
| `giant` | a giant (shoot from low, he towers over the houses) |

Scale: adults 1 (head top about 5.3 units; doors are 7.6), kids 0.72, little kids 0.62, babies 0.45. Hats add height:
a top hat or witch hat reaches about 6.6 at scale 1, still under the door.

## Wardrobe (Look fields)

- `hat`: top, police, chef, beanie, cowboy, crown, party, hardhat, witch, bow, headphones, beret (`hatColor`). Hats
  that cover the crown hide spiky and swoop tufts.
- `eyewear`: sun, round, nerd, monocle, star (`eyewearColor`). The old `glasses: true` is `eyewear: "sun"`.
- `facial`: mustache, beard, goatee, stubble (`facialColor`, default the hair colour).
- `neck`: tie, bowtie, chain (gold, with a medallion), scarf, pearls, sash (`neckColor`).
- `shirtStyle`: plain, suit, police, hoodie (adds a hood), labcoat, stripes, overalls (uses the pants colour), vest,
  cardigan, jersey. `logoColor` is the second colour.
- `skirt`: a colour; a flared skirt from the belt to mid-thigh.
- `held`: cane, phone, money, briefcase, mic, book, spatula, baton, clipboard, moneybag, wand, flashlight
  (`heldColor`), in the right hand.
- `hairStyle` adds long, pony, afro, mohawk, pigtails and side to spiky, bob, bun, cap, bald and swoop.
- `build: "big"`: broad shoulders and belly (head kept the same size).

## Faces (26)

Story faces: happy, smile, soft, neutral, talk, proud, smirk, determined, worried, sad, scared, shocked.
Reactions: cry (tear streams), laugh (tears of joy), angry (gritted teeth, anger mark), evil (wide grin), love
(heart eyes), sleepy (z's), embarrassed (big blush, sweat drop), sus (side-eye), dead (X eyes), starstruck (star
eyes), nervous (sweat, gritted smile), disgust (tongue out), cool (half lids, smirk), pout.
`c.setFace(e, talking, blinking)`; `act()` blinks and moves the mouth for you.

## Acting (43 acts)

Times are in seconds. One-off acts (point, shocked, faint, bow...) land and hold, so start them on the word they
react to; looping acts can run under a whole line. Elbows and knees bend (R15), so hands reach the hips, the chin, an
ear or the other arm. Walk and run move the legs only: move the root yourself (about 3.2 and 7 units a second).

| act | what | face |
|---|---|---|
| `idle` | standing, breathing, small weight shifts | smile |
| `talk` | talking with one hand, small nods | talk |
| `explain` | talking with both hands out | talk |
| `walk` | walking (move the root yourself, about 3.2 units/s) | smile |
| `run` | running, leaning in (about 7 units/s) | determined |
| `sneak` | tiptoe sneaking, crouched and leaning | nervous |
| `wave` | waving hello | happy |
| `point` | pointing ahead at something | determined |
| `point-up` | pointing at the sky | shocked |
| `knock` | knocking on a door | neutral |
| `offer` | holding something out (a prop in the hand) to someone | smile |
| `show-off` | holding a prop up high, proud | proud |
| `hands-behind` | stern, hands behind the back, rocking on the heels | determined |
| `salute` | a sharp salute | determined |
| `bow` | a polite bow | smile |
| `nod` | nodding yes | smile |
| `head-shake` | shaking the head no | neutral |
| `look-around` | nervously looking left and right | worried |
| `think` | hand at the chin, head tilted | neutral |
| `sit` | sitting (set dy so the seat is under the hips: dy = seat height - 2) | smile |
| `cheer` | both arms up, bouncing | happy |
| `clap` | clapping | happy |
| `jump-joy` | jumping for joy, once | laugh |
| `laugh` | laughing, holding the belly | laugh |
| `evil-laugh` | arms raised, leaning back, cackling | evil |
| `shocked` | jumps back, arms flung up | shocked |
| `gasp` | a small gasp, hands to the mouth | shocked |
| `scared` | cowering, arms up to shield the face, trembling | scared |
| `facepalm` | hand on the face, head down | sad |
| `cry` | sobbing into both hands, shoulders shaking | cry |
| `sad` | slumped, head hanging, slow sway | sad |
| `shrug` | shrugging: no idea | neutral |
| `angry` | stomping, fists down, head shaking | angry |
| `tantrum` | kid tantrum: flailing arms, stamping | cry |
| `plead` | begging: arms out in front, bobbing | worried |
| `faint` | fainting backwards, once (lands lying on the ground) | dead |
| `yawn` | stretching and yawning | sleepy |
| `flex` | showing off strength, chest out | cool |
| `in-love` | swaying dreamily, hands together | love |
| `sus` | leaning in, side-eye, one hand on the chin | sus |
| `hands-on-hips` | hands on the hips, impatient or proud (R15) | determined |
| `arms-crossed` | arms crossed, not impressed (R15) | smirk |
| `phone-call` | talking on a phone held to the ear (R15) | talk |

Mix with `addPose(actPose("talk", t), { head: [0, 20, 0] })` to aim the head, or `blendPose(a, b, k)` to ease from
one act into the next over 0.2-0.3 s.

## Check sheets (run after adding or changing a role, face or act)

- `COMP=CastSheet node stills.mjs out/cast_ 0,1,2,3,4 0.5`: six roles a page beside a door at true scale; frames
  5-9 and 10-14 re-roll the seeds to show the variety.
- `COMP=CastTurnaround node stills.mjs out/turn_ 0 0.5`: the console prints the face, eye and attachment checks for
  every role (hats and glasses must not hide the eyes; nothing floats). All 26 roles pass.
- `COMP=FaceSheet node stills.mjs out/face_ 0,1 1`: every face on two skin tones.
- `COMP=ActSheet node stills.mjs out/act_ all 0.4`: each act at five moments.
- `COMP=CastDemo node stills.mjs out/demo_ 0,1,2 0.5`: a street scene of roles acting, in the reel's look.

A story still uses its own Turnaround (`makeTurnaround`) with its real cast, as in references/qa.md.

## Formula props (references/formula.md)

- `look/pile.ts`: `new Pile({ kind, radius, height, count, seed })`, kinds key, straw, potato, coin, apple, box, sock
  or `custom` with your own geometry. `setSize(1)` is the full mountain; shrink it through the whole-town attempt
  (`setSize(0, true)` leaves the single last item). Thousands of instanced items over a solid core: cheap to render.
- `look/cards.tsx`: `<TitleCard text="1 WEEK LATER" from={f} />` for time jumps and `<NumberPop value={5000000} from={f} />`
  for counts. HTML overlays above the caption band; they use the story's Montserrat.
- `look/pets.ts`: `new Pet(kind, { color })`, kinds dog, cat, duck, hamster, frog, pig; `pet.update(t, face, hop)` wags,
  hops and blinks. The face wraps the rounded head like the cast's. Never copy another creator's pet.
- Running cast: none. Every reel re-rolls its whole human cast with a new seed; the only recurring character is the
  duck mascot (`makeMascot()` in `look/pets.ts`).
- Check: `COMP=FormulaSheet node stills.mjs out/formula_ 0,1,2,18 0.5` (each pile at full, half and last-one size with a
  number pop and a title card; frame 18 = every pet).
