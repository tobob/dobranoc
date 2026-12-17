/**
 * Content file (WORLD.md §4, as the region authors wrote it) → the engine's canonical shape (WORLD.md §5,
 * src/story/types.ts `Canon*`). Every guess is recorded, so the validator can print what it had to interpret.
 *
 * Accepted spellings (all seen in the region files):
 *   picture   "slug" | "animalId" | {slug} | {art} | {item} | {animal} | {shadow: slug} (+ optional color, label, line)
 *   colour    {color: "#hex" | "pink" | "różowy" …, name?, line?}
 *   pairs     [[a, b], …] | [{a, b}, …]
 *   groups    ["label-or-slug", …] | [{id, art|slug, label?}, …]
 *   items     [{art|slug, group}, …] | [[slug, group], …] | ["slug", …] (no group: either basket is fine)
 *   answer    "key" | ["key", …] | index
 *   question  "<line id>" | {pl, en} | "free word" (ignored)
 *   hint      "<line id>" | {id, who, pl, en} | "free word" (ignored)
 *   line.on   "right" | "wrong" | option key: the line plays as the reaction to that pick
 *   tuck.item "blanket-chosen" | "blanket" | "@choice": the colour picked in the previous `choose` (engine blanket)
 */
import { readFileSync } from 'node:fs';
import { isLine, isObj, TOUCH_PARTS } from './lib.mjs';

/** brand tokens (src/constants/ui.ts) for colour words */
const T = {
  rose: '#F29BB8', sky: '#4A90D9', skySoft: '#A9CDF1', sun: '#F6C945', leaf: '#5BB36A', leafSoft: '#AEDDB5', berry: '#E5534B',
  plum: '#9B6BC9', peach: '#F28C38', peachDeep: '#A8560F', cream: '#FFFCF6', inkFaint: '#6F6879', ink: '#4B4453',
};
export const COLORS = {
  pink: T.rose, rose: T.rose, 'różowy': T.rose, blue: T.sky, niebieski: T.sky, yellow: T.sun, 'żółty': T.sun, gold: T.sun, 'złoty': T.sun,
  green: T.leaf, zielony: T.leaf, red: T.berry, czerwony: T.berry, purple: T.plum, violet: T.plum, fioletowy: T.plum,
  orange: T.peach, 'pomarańczowy': T.peach, white: T.cream, 'biały': T.cream, brown: T.peachDeep, 'brązowy': T.peachDeep,
  grey: T.inkFaint, gray: T.inkFaint, szary: T.inkFaint, black: T.ink, czarny: T.ink, turquoise: T.skySoft, turkusowy: T.skySoft,
};
const COLOR_PL = { pink: 'różowy', rose: 'różowy', blue: 'niebieski', yellow: 'żółty', gold: 'złoty', green: 'zielony', red: 'czerwony', purple: 'fioletowy', violet: 'fioletowy', orange: 'pomarańczowy', white: 'biały', brown: 'brązowy', grey: 'szary', gray: 'szary', black: 'czarny', turquoise: 'turkusowy' };
const COLOR_EN = Object.fromEntries(Object.entries(COLOR_PL).reverse().map(([en, pl]) => [pl, en]));
/** the other languages of the colour names (keys: the English colour word) */
const COLOR_I18N = JSON.parse(readFileSync(new URL('./colors-i18n.json', import.meta.url), 'utf8'));
const colorLabel = (name, pl, en) => ({ ...COLOR_I18N[name], pl, en });

const PEEK_TOP = /(ear|uszy|uszk|horn|rog|róg|rożk|różk|comb|grzebie|head|głow|glow|szyj|neck|antler|poroż|czuł|czul|dziób|dziob|beak|crest|czub|czapecz|wąs|whisker|kły|tusk)/i;
const PEEK_SIDE = /(tail|ogon|feet|leg|nog|łap|lap|paw|płetw|fin|trunk|trąb|ramię|tentacle|mack|pancerz|shell|skorup|pióro|pior|wing|skrzyd)/i;

const ENGINE_LIGHTS = { star: 'star', gwiazda: 'star', gwiazdka: 'star', gwiazdy: 'star', firefly: 'firefly', swietlik: 'firefly', 'świetlik': 'firefly', 'swietliki': 'firefly', window: 'window', okno: 'window', okienko: 'window', lantern: 'lantern', latarenka: 'lantern' };
const CHOSEN = new Set(['blanket-chosen', 'blanket', 'kocyk', '@choice']);
const FALLBACK = { sound: 'find', memory: 'find' };
export const ENGINE_MECHANICS = ['say', 'tuck', 'choose', 'find', 'count', 'match', 'sort', 'sequence', 'hide', 'stroke', 'lights', 'sound', 'memory', 'touch'];

const textsOf = (x) => (isObj(x) && typeof x.pl === 'string' ? Object.fromEntries(Object.entries(x).filter(([k, v]) => typeof v === 'string' && /^[a-z]{2}$/.test(k))) : null);
const lineOf = (l) => ({ ...textsOf(l), id: l.id, who: l.who, ...(l.on != null ? { on: String(l.on) } : {}) });

/**
 * @param sc the parsed file
 * @param ctx { library: Map, animals: Map<id, {pic}>, stand: (sc) => slug }
 */
export function normalize(sc, ctx) {
  const guesses = [];
  const guess = (w) => guesses.push(w);
  const facts = new Map((sc.facts ?? []).filter(isObj).map((f) => [f.id, { ...textsOf(f), id: f.id, ...(f.check ? { check: f.check } : {}), ...(f.source ? { source: f.source } : {}) }]));

  /** a picture name → Pic */
  function pic(name, where) {
    if (typeof name !== 'string' || !name) return null;
    const lower = name.toLowerCase();
    if (COLORS[lower]) return { key: name, color: COLORS[lower], label: colorLabel(COLOR_PL[lower] ? lower : (COLOR_EN[lower] ?? lower), COLOR_PL[lower] ?? lower, COLOR_EN[lower] ?? lower) };
    if (/^#[0-9a-f]{6}$/i.test(name)) return { key: name, color: name };
    const a = ctx.animals.get(name);
    if (a) return { key: name, slug: a.pic, animal: name };
    if (ctx.library.has(name)) return { key: name, slug: name };
    if (ENGINE_LIGHTS[lower]) return { key: name, prop: ENGINE_LIGHTS[lower] };
    if (where !== 'quiet') guess(`${where}: "${name}" is not a library picture or an animal — soft placeholder`);
    return { key: name, slug: name, missing: true };
  }

  /** any option-like value → Option {key, slug?|color?, shadow?, label?, line?} */
  function option(o, where) {
    if (typeof o === 'string') return pic(o, where);
    if (!isObj(o)) return null;
    let base = null;
    for (const k of ['slug', 'art', 'item', 'animal', 'picture']) if (typeof o[k] === 'string') { base = pic(o[k], where); break; }
    if (!base && typeof o.shadow === 'string') base = { ...pic(o.shadow, where), shadow: true };
    if (typeof o.color === 'string') {
      const c = pic(o.color, 'quiet');
      const colour = c?.color ?? null;
      if (!colour) guess(`${where}: colour "${o.color}" unknown — ink`);
      base = base ? { ...base, color: colour ?? T.ink } : { key: o.name ?? o.color, color: colour ?? T.ink, label: c?.label };
      if (typeof o.name === 'string') base.label = colorLabel(COLOR_EN[o.name] ?? o.name, o.name, COLOR_EN[o.name] ?? o.name);
    }
    if (!base) {
      guess(`${where}: option ${JSON.stringify(o).slice(0, 60)} has no picture or colour — skipped`);
      return null;
    }
    if (typeof o.id === 'string') base.key = o.id;
    if (o.shadow === true) base.shadow = true;
    const label = textsOf(o.label) ?? (typeof o.label === 'string' ? { pl: o.label, en: o.label } : null);
    if (label) base.label = label;
    if (isLine(o.line)) base.line = lineOf(o.line);
    return base;
  }

  const keyMatches = (opt, k) => opt && (opt.key === k || opt.slug === k || opt.animal === k);

  function step(st, v, i) {
    const where = `${v.id} step ${i + 1} (${st.mechanic})`;
    const p = isObj(st.params) ? st.params : {};
    const lines = (Array.isArray(st.lines) ? st.lines : []).filter(isLine).map(lineOf);
    const byId = new Map(lines.map((l) => [l.id, l]));
    const used = new Set();
    const out = { mechanic: st.mechanic };
    if (FALLBACK[st.mechanic]) {
      out.mechanic = FALLBACK[st.mechanic];
      out.was = st.mechanic;
    }
    if (st.fact) {
      if (facts.has(st.fact)) out.fact = facts.get(st.fact);
      else guess(`${where}: fact "${st.fact}" not found — left out`);
    }

    // question / hint
    if (typeof p.question === 'string') {
      if (byId.has(p.question)) out.question = p.question;
      else guess(`${where}: question "${p.question}" is not a line id — ignored`);
    } else if (textsOf(p.question)) {
      const q = { ...textsOf(p.question), id: `${sc.id}.${v.id}.q${i + 1}`, who: 'owl' };
      lines.unshift(q);
      out.question = q.id;
      guess(`${where}: question without id → line ${q.id} (owl)`);
    }
    if (typeof p.hint === 'string') {
      if (byId.has(p.hint)) {
        out.hint = byId.get(p.hint);
        used.add(p.hint);
      } else guess(`${where}: hint "${p.hint.slice(0, 30)}" is not a line id — the engine's own hint is used`);
    } else if (isLine(p.hint)) out.hint = lineOf(p.hint);

    // reactions
    const right = [], wrong = [], perKey = new Map();
    for (const l of lines) {
      if (l.on == null) continue;
      used.add(l.id);
      if (l.on === 'right') right.push(l);
      else if (l.on === 'wrong') wrong.push(l);
      else perKey.set(l.on, l);
    }

    const m = out.mechanic;
    const opts = (arr, w) => (Array.isArray(arr) ? arr.map((o, k) => option(o, `${w} ${k + 1}`)).filter(Boolean) : []);
    if (m === 'choose' || m === 'find' || m === 'hide') {
      let options = opts(p.options, `${where} option`);
      if (st.mechanic === 'memory') {
        const pairs = Array.isArray(p.pairs) ? p.pairs : [];
        const firsts = pairs.map((pr) => option(Array.isArray(pr) ? pr[0] : isObj(pr) ? pr.a ?? pr.left : pr, `${where} pair`)).filter(Boolean);
        options = firsts.slice(0, 3);
        if (options.length) {
          out.prompt = options[0];
          out.answers = [options[0].key];
        }
        guess(`${where}: memory → find "the same one" (prompt ${options[0]?.key ?? '—'})`);
      }
      if (options.length > 4) {
        guess(`${where}: ${options.length} options → first 4`);
        options = options.slice(0, 4);
      }
      for (const [k, l] of perKey) {
        const o = options.find((x) => keyMatches(x, k));
        if (o) o.line = o.line ?? l;
        else guess(`${where}: line ${l.id} on "${k}" matches no option`);
      }
      if (m === 'choose' && !options.some((o) => o.line)) {
        const free = lines.filter((l) => !used.has(l.id));
        if (free.length === options.length + 1) {
          options.forEach((o, k) => {
            o.line = free[k + 1];
            used.add(free[k + 1].id);
          });
          guess(`${where}: lines 2…${free.length} read as the options' reactions, in order`);
        }
      }
      out.options = options;
      if (m !== 'choose' && !out.answers) {
        const ans = Array.isArray(p.answer) ? p.answer : p.answer != null ? [p.answer] : [];
        const keys = ans
          .map((a) => (typeof a === 'number' ? options[a]?.key : options.find((o) => keyMatches(o, String(a)))?.key))
          .filter(Boolean);
        if (!keys.length) {
          guess(`${where}: answer ${JSON.stringify(p.answer)} matches no option — every option is right`);
          out.answers = options.map((o) => o.key);
        } else out.answers = keys;
      }
      if (st.mechanic === 'sound') {
        out.sound = typeof p.sound === 'string' ? p.sound : undefined;
        guess(`${where}: sound → find (no audio yet)`);
      }
      if (m === 'hide') {
        const peek = String(p.peek ?? '');
        out.peek = PEEK_TOP.test(peek) ? 'top' : PEEK_SIDE.test(peek) ? 'side' : 'shadow';
        if (!PEEK_TOP.test(peek) && !PEEK_SIDE.test(peek)) guess(`${where}: peek "${peek}" → shadow`);
      }
      if (p.mode) out.mode = String(p.mode);
    } else if (m === 'tuck') {
      if (typeof p.item === 'string' && CHOSEN.has(p.item)) out.item = { key: 'chosen', prop: 'blanket' };
      else out.item = option(p.item, `${where} item`) ?? { key: 'blanket', prop: 'blanket' };
      if (p.target != null) out.target = option(p.target, `${where} target`) ?? undefined;
    } else if (m === 'count') {
      out.item = option(p.item, `${where} item`) ?? { key: 'star', prop: 'star' };
      out.n = Math.max(1, Math.min(10, Number(p.n) || 3));
      out.gender = ['m', 'f', 'n'].includes(p.gender) ? p.gender : 'm';
      if (p.target != null) out.target = option(p.target, `${where} target`) ?? undefined;
      // the things go to a part of the animal ("three flakes on the tail") instead of its chest
      if (p.part != null) {
        const part = TOUCH_PARTS[String(p.part).toLowerCase()];
        if (!part) guess(`${where}: part "${p.part}" unknown — the chest`);
        else out.part = part;
      }
    } else if (m === 'match') {
      const pairs = (Array.isArray(p.pairs) ? p.pairs : []).map((pr, k) => {
        const [a, b] = Array.isArray(pr) ? pr : isObj(pr) ? [pr.a ?? pr.left ?? pr.from ?? pr.mama, pr.b ?? pr.right ?? pr.to ?? pr.baby] : [];
        const A = option(a, `${where} pair ${k + 1}`), B = option(b, `${where} pair ${k + 1}`);
        return A && B ? [A, B] : null;
      }).filter(Boolean);
      if (pairs.length > 3) guess(`${where}: ${pairs.length} pairs → first 3`);
      out.pairs = pairs.slice(0, 3);
    } else if (m === 'sort') {
      const groups = (Array.isArray(p.groups) ? p.groups : []).slice(0, 2).map((g, k) => {
        if (typeof g === 'string') {
          const known = ctx.library.has(g) || ctx.animals.has(g) || COLORS[g.toLowerCase()];
          return { key: g, ...(known ? { pic: pic(g, 'quiet') } : {}), label: { pl: g, en: g } };
        }
        if (isObj(g)) {
          const o = option(g, `${where} group ${k + 1}`);
          return { key: typeof g.id === 'string' ? g.id : o?.key ?? String(k), ...(o ? { pic: o } : {}), ...(textsOf(g.label) ? { label: textsOf(g.label) } : typeof g.label === 'string' ? { label: { pl: g.label, en: g.label } } : {}) };
        }
        return { key: String(k) };
      });
      const gi = (x) => {
        if (typeof x === 'number') return x;
        const k = groups.findIndex((g) => g.key === x || g.pic?.slug === x || g.pic?.key === x);
        return k;
      };
      let loose = 0;
      const items = (Array.isArray(p.items) ? p.items : []).map((it, k) => {
        let o, g;
        if (Array.isArray(it)) [o, g] = [option(it[0], `${where} item ${k + 1}`), it[1]];
        else if (isObj(it)) [o, g] = [option(it, `${where} item ${k + 1}`), it.group];
        else o = option(it, `${where} item ${k + 1}`);
        if (!o) return null;
        const group = g == null ? -1 : gi(g);
        if (group < 0) loose++;
        return { ...o, group };
      }).filter(Boolean);
      if (loose) guess(`${where}: ${loose} item(s) without a known group — either basket is fine`);
      if (groups.length < 2) guess(`${where}: fewer than 2 groups`);
      out.groups = groups;
      out.items = items.slice(0, 6);
    } else if (m === 'sequence') {
      out.steps = opts(p.steps, `${where} step`).slice(0, 4);
      if (Array.isArray(p.labels)) out.steps.forEach((s, k) => typeof p.labels[k] === 'string' && (s.label = s.label ?? { pl: p.labels[k], en: p.labels[k] }));
    } else if (m === 'stroke') {
      out.strokes = Math.max(1, Math.min(6, Number(p.strokes) || 3));
      if (p.target != null) out.target = option(p.target, `${where} target`) ?? undefined;
    } else if (m === 'touch') {
      const part = TOUCH_PARTS[String(p.part ?? '').toLowerCase()];
      if (!part) guess(`${where}: part "${p.part}" unknown — the head`);
      out.part = part ?? 'head';
      out.n = Math.max(1, Math.min(10, Number(p.n) || 1));
      out.gender = ['m', 'f', 'n'].includes(p.gender) ? p.gender : 'm';
      if (Array.isArray(p.at) && p.at.length === 2 && p.at.every((v) => typeof v === 'number')) out.at = [p.at[0], p.at[1]];
    } else if (m === 'lights') {
      const it = typeof p.items === 'string' ? p.items : typeof p.item === 'string' ? p.item : 'star';
      out.item = option(it, `${where} item`) ?? { key: 'star', prop: 'star' };
      out.n = Math.max(1, Math.min(8, Number(p.n) || 3));
      out.mode = p.mode === 'on' ? 'on' : 'off';
      out.gender = ['m', 'f', 'n'].includes(p.gender) ? p.gender : 'f';
    }
    out.intro = lines.filter((l) => !used.has(l.id));
    if (right.length) out.right = right;
    if (wrong.length) out.wrong = wrong;
    return out;
  }

  const variants = (sc.variants ?? []).filter(isObj).map((v) => {
    const unknown = (v.steps ?? []).map((s) => s?.mechanic).filter((x) => !ENGINE_MECHANICS.includes(x));
    const steps = unknown.length ? [] : (v.steps ?? []).map((s, i) => step(s, v, i));
    // colours picked for a blanket are shown as folded blankets (the Edyta prototype's cards)
    steps.forEach((st, i) => {
      const next = steps.slice(i + 1).find((x) => x.mechanic !== 'say');
      if (st.mechanic === 'choose' && next?.mechanic === 'tuck' && next.item?.key === 'chosen')
        st.options.forEach((o) => o.color && !o.slug && (o.prop = 'blanket'));
    });
    if (unknown.length) guess(`${v.id}: needs ${[...new Set(unknown)].join(', ')} — variant not playable yet`);
    const needSound = (v.needs ?? []).filter((n) => typeof n === 'string' && /^sound:/.test(n));
    const scene = sceneOf(v, steps.length);
    return {
      id: v.id,
      title: textsOf(v.title) ?? { pl: v.id, en: v.id },
      age: typeof v.age === 'string' ? v.age : sc.age ?? '2+',
      learning: Array.isArray(v.learning) ? v.learning : sc.learning ?? [],
      playable: !unknown.length,
      steps,
      sleep: (v.sleep?.lines ?? []).filter(isLine).map(lineOf),
      ...(needSound.length ? { sounds: needSound.map((n) => n.slice(6)) } : {}),
      ...(scene ? { scene } : {}),
    };
  });

  /**
   * A variant's own scene (so what is said matches what is shown): `home` replaces the animal's home picture
   * (a library slug, or "none"), `perch: "branch"` puts the animal on a tree branch, both from step `from`
   * (1-based, "sleep" = at the goodnight; default 1). Before `from` the variant shows no home and no branch.
   */
  function sceneOf(v, n) {
    if (v.scene == null) return undefined;
    if (!isObj(v.scene)) {
      guess(`${v.id}: scene is not an object — ignored`);
      return undefined;
    }
    const s = v.scene;
    const out = {};
    if (s.home === 'none' || s.home === null) out.home = null;
    else if (typeof s.home === 'string') {
      if (ctx.library.has(s.home)) out.home = s.home;
      else guess(`${v.id}: scene.home "${s.home}" is not in the library — the animal's own home stays`);
    }
    if (s.perch === 'branch') out.perch = 'branch';
    else if (s.perch != null) guess(`${v.id}: scene.perch "${s.perch}" unknown (only "branch") — ignored`);
    const from = s.from === 'sleep' ? n + 1 : Number(s.from) || 1;
    out.from = Math.max(1, Math.min(n + 1, Math.round(from)));
    return Object.keys(out).length > 1 ? out : undefined;
  }

  return {
    canon: {
      id: sc.id,
      region: sc.region,
      ...(typeof sc.habitat === 'string' ? { habitat: sc.habitat } : {}),
      name: textsOf(sc.name),
      pic: ctx.stand(sc),
      home: typeof sc.art?.home === 'string' && (ctx.library.has(sc.art.home)) ? sc.art.home : undefined,
      friends: (sc.friends ?? []).filter((x) => typeof x === 'string'),
      learning: sc.learning ?? [],
      facts: [...facts.values()],
      variants,
    },
    guesses,
  };
}
