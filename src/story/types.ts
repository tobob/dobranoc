/**
 * The scenario format (docs/scenarios/WORLD.md §4, the contract with the content authors) and the engine's
 * extensions (WORLD.md §5 "Zmiany silnika"). One JSON file per animal: content/scenarios/<region>/<animalId>.json.
 *
 * `params` stay loosely typed on purpose: authors write them by hand, so every mechanic reads them through the
 * normalisers in src/story/params.ts and falls back gently when something is missing.
 */

export const REGIONS = ['farm', 'forest', 'meadow', 'winter', 'sea', 'faraway'] as const;
export type Region = (typeof REGIONS)[number];

export const MECHANICS = ['say', 'tuck', 'choose', 'find', 'count', 'match', 'sort', 'sequence', 'hide', 'sound', 'stroke', 'lights', 'memory', 'touch'] as const;
export type Mechanic = (typeof MECHANICS)[number];

/** pl and en are required; any of the 17 app languages may be added */
export type Texts = { pl: string; en: string } & Partial<Record<string, string>>;

export interface Line extends Texts {
  /** `<animalId>.<variantId>.<n>` (`gn` for goodnight) — unique in the app, also the recording's file name */
  id: string;
  /** who speaks: an animal id (`owl` = Mr Owl) */
  who: string;
}

export interface Fact extends Texts {
  id: string;
  source?: string;
  /** `pewne` or `do sprawdzenia …` */
  check?: string;
}

export interface Step {
  mechanic: Mechanic | string;
  params?: Record<string, unknown>;
  lines?: Line[];
  /** a fact id from the animal's `facts`, told at this step (and shown to the parents tonight) */
  fact?: string;
}

export interface Variant {
  id: string;
  title: Texts;
  age?: string;
  steps: Step[];
  sleep?: { pose?: string; lines?: Line[] };
  /** the variant's own scene: a home picture (or "none") and a perch, from a step on (WORLD.md §5) */
  scene?: { home?: string | null; perch?: 'branch'; from?: number | 'sleep' };
  /** proposed mechanics this variant needs (it is skipped until the engine has them) */
  needs?: string[];
  /** what this variant teaches (falls back to the animal's `learning`) */
  learning?: string[];
}

export interface Scenario {
  id: string;
  region: Region | string;
  name: Texts;
  art: { library: string; version?: number; home?: string; channel?: string };
  voice?: string;
  age?: string;
  learning?: string[];
  friends?: string[];
  facts?: Fact[];
  variants: Variant[];
  assets?: { have?: string[]; missing?: { what: string; why?: string; where?: string }[] };
}

// ── the engine's canonical shape (tools/scenarios/normalize.mjs → src/story/generated, WORLD.md §5) ─────────────

export type Gender = 'm' | 'f' | 'n';

/** a line as the engine plays it; `on` = the reaction to a pick ("right", "wrong" or an option key) */
export interface CanonLine extends Texts {
  id: string;
  who: string;
  on?: string;
}

/** `touch`: which part of the animal the child touches (src/story/mechanics/Touch.tsx finds it in the rig) */
export const TOUCH_PARTS = ['nose', 'ear', 'tail', 'wing', 'paw', 'head', 'beak', 'body'] as const;
export type TouchPart = (typeof TOUCH_PARTS)[number];

/** something drawn on a card: a library picture (an animal's own picture for animal ids), a colour or an engine prop */
export interface Pic {
  key: string;
  slug?: string;
  /** an animal id (the picture is that animal's) */
  animal?: string;
  color?: string;
  /** drawn by the engine: the chosen blanket, a star, a firefly, a window, a lantern */
  prop?: 'blanket' | 'star' | 'firefly' | 'window' | 'lantern';
  /** drawn as a soft ink silhouette */
  shadow?: boolean;
  /** not in the library yet: a soft placeholder */
  missing?: boolean;
  label?: Texts;
  /** what the animal says when this option is picked */
  line?: CanonLine;
}

export interface SortGroup {
  key: string;
  pic?: Pic;
  label?: Texts;
}

export interface CanonStep {
  mechanic: Exclude<Mechanic, 'sound' | 'memory'>;
  /** the mechanic in the file when the engine plays a fallback (`sound`, `memory` → `find`) */
  was?: Mechanic;
  /** said when the step starts (the question first) */
  intro: CanonLine[];
  question?: string;
  hint?: CanonLine;
  right?: CanonLine[];
  wrong?: CanonLine[];
  fact?: Fact;
  /** lights: touch them in order — each shows its number (1, 2, 3…) so a grown-up knows the order (the lullaby stars) */
  ordered?: boolean;
  // choose / find / hide
  options?: Pic[];
  answers?: string[];
  prompt?: Pic;
  peek?: 'top' | 'side' | 'shadow';
  mode?: string;
  sound?: string;
  // tuck / count / stroke / lights
  item?: Pic;
  target?: Pic;
  n?: number;
  gender?: Gender;
  strokes?: number;
  // touch: the part of the animal on the stage to touch (taps counted when `n` > 1: each tap is a hop, the voice counts);
  // count: the part the gathered things go to ("three flakes on the tail"), else the chest
  part?: TouchPart;
  /** touch: the spot in the picture's 100 units when the rig has no such part (a nose) or the guess is off */
  at?: [number, number];
  // match / sort / sequence
  pairs?: [Pic, Pic][];
  groups?: SortGroup[];
  items?: (Pic & { group: number })[];
  steps?: Pic[];
}

export interface CanonVariant {
  id: string;
  title: Texts;
  age: string;
  learning: string[];
  playable: boolean;
  steps: CanonStep[];
  sleep: CanonLine[];
  sounds?: string[];
  /** the variant's own scene (normalize.mjs sceneOf): from step `from` (1-based; steps + 1 = the goodnight) the home
   * picture is `home` (null = none) and the animal sits on a `perch`; before it, no home and no perch */
  scene?: VariantScene;
}

export interface VariantScene {
  home?: string | null;
  perch?: 'branch';
  from: number;
}

export interface CanonScenario {
  id: string;
  region: Region;
  /** far away: the habitat behind the animal (src/feel/Scenery.tsx HABITATS; none = the savanna) */
  habitat?: string;
  name: Texts;
  /** the library picture (or the stand-in while the real one is missing) */
  pic: string;
  home?: string;
  friends: string[];
  learning: string[];
  facts: Fact[];
  variants: CanonVariant[];
}

export interface CatalogEntry {
  id: string;
  region: Region;
  habitat?: string;
  name: Texts;
  pic: string;
  demo: boolean;
  friends: string[];
  learning: string[];
  /** drawn with a stand-in picture (art.stand_in): never in a release build */
  standIn?: boolean;
  /** `mech`: the mechanics of the variant's steps, in order (say included) */
  variants: { id: string; title: Texts; age: string; mech: string[] }[];
}
