// Character archetypes: ready-made townsfolk for "In this town" stories. Each role fixes what makes it readable at
// a glance (the cop's hat and baton, the rich man's top hat and money) and rolls the rest from a seed (skin tone,
// hair colour, shirt shade, small extras), so the same role looks different in every reel. Use a NEW seed for each
// reel: house rule, no recurring main character.
//
//   const r = role("richest-man", 7);  const c = new Char(r.look);  c.root.scale.setScalar(r.scale);
//   act(c, r.idle, t, base);           // r.face is their default face, r.idle their default act (look/acting.ts)
//
// Scale: adults 1 (head top ~5.3 units, doors are 7.6), kids 0.72, little kids 0.62, babies 0.45.
import type { Look, Expr } from "./char";
import { rng } from "./mat";

export type Role = { role: string; look: Look; scale: number; face: Expr; idle: string; what: string };
const SKIN = ["#f3c9a2", "#e8b48f", "#c98b5e", "#a86b43", "#8d5a3b", "#5e3a24", "#ffd9b8"];
const HAIR = ["#2a1a10", "#4a2c1a", "#6a3a1a", "#a0522d", "#d9a441", "#1b1b1b", "#c4552b"];
const GREY = ["#d8d8d8", "#c9c9c9", "#ececec", "#b8b8b8"];
const BRIGHT = ["#ff6f61", "#ff9f43", "#ffd447", "#3fbf6a", "#4aa3ff", "#8f7cff", "#ff5fa2", "#2ec4b6", "#e2453c", "#5b8def"];
const PANTS = ["#2a3352", "#2c3e70", "#3b3b46", "#5a4632", "#1f5f8b", "#4a4f5a"];
const KID_HAIR: Look["hairStyle"][] = ["spiky", "swoop", "side", "cap", "bob"];

type Make = (p: <T>(a: T[]) => T, r: () => number) => Omit<Role, "role">;
const R: Record<string, Make> = {
  "narrator": (p, r) => { const hs = p(["spiky", "swoop", "side", "bob", "pony", "long", "afro"] as Look["hairStyle"][]); return {
    look: { skin: p(SKIN), hair: p(HAIR), hairStyle: hs, shirt: p(BRIGHT), shirtStyle: p(["plain", "hoodie", "stripes", "plain"] as Look["shirtStyle"][]), logo: p(["star", "bolt", "heart", "none"] as Look["logo"][]), logoColor: "#ffffff", pants: p(PANTS), hat: r() < 0.2 ? "headphones" : undefined },
    scale: 0.8, face: "smile", idle: "talk", what: "the 'me' of the story: a kid or teen, different every reel" }; },
  "little-brother": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: p(KID_HAIR), cap: p(BRIGHT), shirt: p(BRIGHT), shirtStyle: p(["stripes", "plain", "jersey"] as Look["shirtStyle"][]), logoColor: "#ffffff", logo: "bolt", pants: p(PANTS) },
    scale: 0.62, face: "smirk", idle: "idle", what: "cheeky little kid" }),
  "little-sister": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: p(["pigtails", "pony", "bob"] as Look["hairStyle"][]), hatColor: p(["#ff5fa2", "#ffd447", "#8f7cff"]), hat: "bow", shirt: p(["#ffb3d1", "#b49cff", "#8fd3ff", "#ffd447"]), logo: "heart", logoColor: "#ffffff", pants: "#ffffff", skirt: p(["#ff5fa2", "#8f7cff", "#4aa3ff"]) },
    scale: 0.62, face: "happy", idle: "idle", what: "little sister in a skirt with a bow" }),
  "baby": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: "bald", shirt: p(["#bfe6ff", "#ffd1e0", "#fff2a8"]), shirtStyle: "overalls", pants: p(["#8fd3ff", "#ffb3d1", "#ffe680"]), logo: "none" },
    scale: 0.45, face: "happy", idle: "idle", what: "baby in a onesie" }),
  "mom": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: p(["pony", "long", "bob", "bun"] as Look["hairStyle"][]), hatColor: p(BRIGHT), shirt: p(BRIGHT), shirtStyle: p(["cardigan", "plain"] as Look["shirtStyle"][]), logoColor: "#fff8ee", logo: "none", pants: p(PANTS), held: p(["phone", undefined, undefined] as Look["held"][]) },
    scale: 1, face: "smile", idle: "talk", what: "mum" }),
  "dad": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: p(["side", "swoop", "bald"] as Look["hairStyle"][]), facial: p(["beard", "mustache", "stubble", undefined] as Look["facial"][]), shirt: p(BRIGHT), shirtStyle: p(["plain", "vest", "jersey"] as Look["shirtStyle"][]), logoColor: "#ffffff", logo: "none", pants: p(PANTS), build: p(["normal", "big"] as Look["build"][]) },
    scale: 1.04, face: "smile", idle: "talk", what: "dad" }),
  "grandma": (p) => ({ look: { skin: p(SKIN), hair: p(GREY), hairStyle: "bun", eyewear: "round", eyewearColor: "#8a6a3a", neck: "pearls", shirt: p(["#ff9ec7", "#b49cff", "#7fd1c7", "#ffb36b"]), shirtStyle: "cardigan", logoColor: "#fff8ee", pants: "#ffffff", skirt: p(["#8f7cff", "#4a6fa5", "#c0507a"]), held: "cane" },
    scale: 0.92, face: "smile", idle: "idle", what: "grandma with a bun, pearls, round glasses and a cane" }),
  "grandpa": (p) => ({ look: { skin: p(SKIN), hair: p(GREY), hairStyle: "bald", facial: p(["mustache", "beard"] as Look["facial"][]), facialColor: p(GREY), eyewear: "round", shirt: p(["#7a8f6a", "#8a6a4a", "#5b6f8f"]), shirtStyle: "vest", logoColor: "#f2e6cf", pants: p(["#5a4632", "#4a4f5a"]), held: "cane", hat: p(["beret", undefined] as Look["hat"][]), hatColor: "#5a4632" },
    scale: 0.94, face: "smile", idle: "idle", what: "grandpa with a moustache, vest and cane" }),
  "richest-man": (p) => ({ look: { skin: p(SKIN), hair: p([...HAIR, ...GREY]), hairStyle: "side", hat: "top", eyewear: "monocle", facial: "mustache", neck: "chain", shirt: p(["#1d1d24", "#3a2a5a", "#5a1d2a"]), shirtStyle: "suit", logoColor: "#ffffff", pants: "#1d1d24", held: p(["money", "moneybag", "briefcase"] as Look["held"][]), build: "big" },
    scale: 1.05, face: "smirk", idle: "show-off", what: "the richest man in town: top hat, monocle, gold chain, money" }),
  "scariest-cop": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: "bald", hat: "police", eyewear: "sun", facial: p(["mustache", "stubble"] as Look["facial"][]), shirt: "#1f2a4d", shirtStyle: "police", pants: "#1a2238", held: "baton", build: "big" },
    scale: 1.12, face: "angry", idle: "hands-behind", what: "the scariest cop: big, sunglasses, police hat, baton" }),
  "teacher": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: p(["bun", "side", "bob"] as Look["hairStyle"][]), eyewear: p(["round", "nerd"] as Look["eyewear"][]), shirt: p(["#7fb069", "#d68c45", "#6a8ec8"]), shirtStyle: "cardigan", logoColor: "#fff8ee", pants: p(PANTS), held: p(["book", "clipboard"] as Look["held"][]) },
    scale: 1, face: "neutral", idle: "explain", what: "teacher with glasses and a book" }),
  "principal": (p) => ({ look: { skin: p(SKIN), hair: p(GREY), hairStyle: "bald", eyewear: "nerd", facial: p(["mustache", undefined] as Look["facial"][]), facialColor: "#9a9a9a", shirt: "#3b3b46", shirtStyle: "suit", logoColor: "#ffffff", neck: "tie", neckColor: p(["#c0392b", "#2e86de"]), pants: "#3b3b46", held: "clipboard" },
    scale: 1.04, face: "determined", idle: "hands-behind", what: "strict principal in a suit and tie" }),
  "mayor": (p) => ({ look: { skin: p(SKIN), hair: p([...GREY, ...HAIR]), hairStyle: "side", hat: "top", hatColor: "#2a2a3a", neck: "sash", neckColor: "#d63031", shirt: "#2a2a3a", shirtStyle: "suit", logoColor: "#ffffff", pants: "#2a2a3a", build: "big" },
    scale: 1.04, face: "proud", idle: "explain", what: "the mayor with a sash" }),
  "chef": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: "side", hat: "chef", facial: p(["mustache", undefined] as Look["facial"][]), shirt: "#ffffff", shirtStyle: "labcoat", logoColor: "#e2453c", neck: "scarf", neckColor: "#e2453c", pants: "#3b3b46", held: "spatula", build: p(["normal", "big"] as Look["build"][]) },
    scale: 1, face: "happy", idle: "talk", what: "chef with a tall hat and spatula" }),
  "doctor": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: p(["side", "bob", "pony"] as Look["hairStyle"][]), eyewear: p(["round", undefined] as Look["eyewear"][]), shirt: "#ffffff", shirtStyle: "labcoat", logoColor: "#7fd1c7", pants: "#5aa6a0", held: "clipboard" },
    scale: 1, face: "smile", idle: "explain", what: "doctor in a white coat" }),
  "scientist": (p) => ({ look: { skin: p(SKIN), hair: p(GREY), hairStyle: "afro", eyewear: "nerd", shirt: "#f4f6fb", shirtStyle: "labcoat", logoColor: p(BRIGHT), pants: "#4a4f5a", held: p(["flashlight", "clipboard"] as Look["held"][]) },
    scale: 0.98, face: "evil", idle: "evil-laugh", what: "mad scientist: wild grey hair, lab coat" }),
  "nerd": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: "side", eyewear: "nerd", neck: "bowtie", neckColor: p(BRIGHT), shirt: p(["#f2e6cf", "#cfe3ff", "#e8ffd6"]), shirtStyle: p(["vest", "plain"] as Look["shirtStyle"][]), logoColor: p(["#8a6a4a", "#5b6f8f"]), logo: "none", pants: "#8a6a4a", held: "book" },
    scale: 0.85, face: "smile", idle: "explain", what: "nerd with big glasses and a bow tie" }),
  "bully": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: p(["mohawk", "spiky"] as Look["hairStyle"][]), shirt: p(["#2b2f3a", "#5a1d2a", "#3a3f4b"]), shirtStyle: "hoodie", logo: "none", pants: "#2a3352", build: "big" },
    scale: 0.92, face: "smirk", idle: "hands-behind", what: "school bully: big, hoodie, mohawk" }),
  "popular-girl": (p) => ({ look: { skin: p(SKIN), hair: p(["#d9a441", "#2a1a10", "#6a3a1a", "#f2d07a"]), hairStyle: "long", eyewear: "sun", eyewearColor: "#ff5fa2", hat: "bow", hatColor: "#ff5fa2", shirt: p(["#ff8fc2", "#ffffff", "#c9a7ff"]), logo: "heart", logoColor: "#ff5fa2", pants: "#ffffff", skirt: p(["#ff5fa2", "#ffffff", "#c9a7ff"]), held: "phone" },
    scale: 0.86, face: "cool", idle: "idle", what: "popular girl: sunglasses, bow, phone" }),
  "rockstar": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: "long", eyewear: "star", eyewearColor: p(BRIGHT), neck: "chain", shirt: "#1d1d24", logo: "bolt", logoColor: p(BRIGHT), pants: "#2b2f3a", held: "mic" },
    scale: 1, face: "cool", idle: "flex", what: "rock star with star glasses and a mic" }),
  "builder": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: "side", hat: "hardhat", facial: p(["beard", "stubble", undefined] as Look["facial"][]), shirt: p(["#ff8a3a", "#ffd447"]), shirtStyle: "overalls", pants: "#1f5f8b", logo: "none", build: "big" },
    scale: 1.04, face: "smile", idle: "idle", what: "builder in a hard hat and overalls" }),
  "farmer": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: "side", hat: "cowboy", facial: p(["beard", "mustache"] as Look["facial"][]), shirt: p(["#d63031", "#c0392b", "#3a6fd8"]), shirtStyle: "overalls", pants: "#3a5a8a", logo: "none" },
    scale: 1, face: "smile", idle: "idle", what: "farmer in a cowboy hat and overalls" }),
  "robber": (p) => ({ look: { skin: p(SKIN), hair: "#1b1b1b", hairStyle: "bald", hat: "beanie", hatColor: "#1d1d24", eyewear: "sun", shirt: "#1d1d24", shirtStyle: "stripes", logoColor: "#f4f4f4", pants: "#2b2f3a", held: "moneybag", facial: p(["stubble", undefined] as Look["facial"][]), facialColor: "#1b1b1b" },
    scale: 1, face: "evil", idle: "sneak", what: "robber: striped shirt, beanie, money bag" }),
  "witch": (p) => ({ look: { skin: p(["#b5e3a0", ...SKIN]), hair: p(["#1b1b1b", "#6a3a8a", "#c4552b"]), hairStyle: "long", hat: "witch", shirt: "#3b2a5a", logo: "none", pants: "#1d1d24", skirt: "#3b2a5a", held: "wand" },
    scale: 1, face: "evil", idle: "evil-laugh", what: "spooky neighbour witch with a wand" }),
  "party-kid": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: p(KID_HAIR), hat: "party", hatColor: p(BRIGHT), shirt: p(BRIGHT), logo: "star", logoColor: "#ffffff", pants: p(PANTS) },
    scale: 0.72, face: "happy", idle: "cheer", what: "birthday kid in a party hat" }),
  "giant": (p) => ({ look: { skin: p(SKIN), hair: p(HAIR), hairStyle: p(["spiky", "mohawk", "bald"] as Look["hairStyle"][]), facial: p(["beard", undefined] as Look["facial"][]), shirt: p(BRIGHT), logo: "star", logoColor: "#ffd447", pants: "#3a2a22", build: "big" },
    scale: 5.5, face: "smirk", idle: "idle", what: "a giant (shoot from low, he towers over the houses)" }),
};
export const ROLES = Object.keys(R);

/** a townsperson of the given role; the seed picks their colours and small extras (same seed = same person) */
export const role = (name: string, seed: number): Role => {
  const m = R[name]; if (!m) throw new Error(`unknown role "${name}"; roles: ${ROLES.join(", ")}`);
  const r = rng(Math.floor(seed * 7919 + name.length * 131 + 17) % 2147483646 + 1);
  r(); const p = <T,>(a: T[]): T => a[Math.floor(r() * a.length)];
  const o = m(p, r);
  // drop undefined keys so the Look stays tidy
  for (const k of Object.keys(o.look) as (keyof Look)[]) if (o.look[k] === undefined) delete o.look[k];
  return { role: name, ...o };
};

/** Running cast: the roles listed in `recurring` keep one fixed look across every reel (a series), everyone else is
 *  re-rolled from the reel's own seed. Leave `recurring` empty for the old rule (a fresh cast every reel).
 *    const cast = castFor(["narrator", "grandma", "mayor", "scariest-cop"], reelSeed, SERIES.recurring);   */
export const SERIES = { seed: 2026, recurring: [] as string[] };
export const castFor = (names: string[], reelSeed: number, recurring: string[] = SERIES.recurring): Record<string, Role> =>
  Object.fromEntries(names.map((n) => [n, role(n, recurring.includes(n) ? SERIES.seed : reelSeed)]));
