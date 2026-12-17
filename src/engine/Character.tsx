/**
 * A living Pastelki character on a Skia canvas: draws a rig (src/art/rigs, made by tools/art/rig.mjs from the
 * library picture) and moves its `pk-*` parts for a pose that changes every frame (a Reanimated shared value),
 * the way the channel's video engine moves the same picture (pastelki frontend/src/video/scene.ts):
 *   - the whole picture: placed with its feet (the bottom middle of the 100-unit box) on (pose.x, pose.y),
 *     turned round the feet, squashed/stretched from the feet (breathing), mirrored by `face`;
 *   - parts: partTransform (rig.ts) — legs and arms swing from the top, the head turns round its bottom, the eyes
 *     look, blink, widen; a smile opens into a drawn mouth (face.ts openMouth) with a tongue;
 *   - joy: the eyes are swapped for happy arcs (^^); asleep (app addition): closed arcs (‿) — all or nothing,
 *     never half-transparent eyes (face.ts joyArcs).
 *
 *   <Character rig={SHEEP} pose={pose} beforeHead={<Blanket … />} />
 * `beforeHead` is drawn inside the character's own coordinates (its 100-unit box) right before the head, so a
 * blanket can lie over the body and under the face, breathing with her.
 */
import { Group, Path, Skia, type SkPath } from 'react-native-skia';
import { Fragment, useMemo, type ReactNode } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { joyArc, joyArcs, MOUTH_INSIDE, MOUTH_LINE, mouthMix, openMouth, sleepArc, TONGUE } from './face';
import type { PartName, Pose } from './life';
import { eyelidPath, rigLids, type Lid } from './lids';
import {
  beakGap,
  eyeShift,
  isNode,
  partNodes,
  partPivot,
  partTransform,
  rigJoints,
  rigParts,
  unionBox,
  type Box,
  type Joints,
  type Rig,
  type RigNode,
  type RigShape,
  type WingK,
} from './rig';

const INK = '#4B4453';
const pathCache = new Map<string, SkPath>();
function skPath(d: string): SkPath {
  let p = pathCache.get(d);
  if (!p) {
    p = Skia.Path.MakeFromSVGString(d) ?? Skia.Path.Make();
    pathCache.set(d, p);
  }
  return p;
}

type Ctx = {
  pose: SharedValue<Pose>;
  eyeK: number;
  winged: boolean;
  /** eyelids by the node holding the eyes (null: the eyes squash on a blink, as in the channel) */
  lids: Map<RigNode, Lid[]> | null;
  /** the middle of the face (beak and ear hinges) and of the body (wing tips), picture units */
  faceAt: { x: number; y: number };
  bodyAt: { x: number; y: number };
  /** the joints arms, legs, the tail and the head turn round (rigJoints, from the picture's anchors) */
  joints: Joints;
  /** face parts drawn outside the head node (a seahorse's snout): they turn with the head */
  followHead: Set<RigNode>;
  /** node ids not drawn (a prop on the character replaces them) */
  hide: Set<string>;
  /** the eyes have ink rings (owl): joy closes the lids over them instead of hiding them */
  ringed: boolean;
  /** a wing that turns at its shoulder joint and opens bigger as it rises (anchors `wing`) */
  wingK?: WingK;
};

/** the anchors Character needs from src/art/anchors.ts (kept structural: the engine does not import app data) */
export interface CharacterAnchors {
  pivots?: Partial<Record<PartName, [number, number]>>;
  headK?: number;
  wing?: WingK;
}

function ShapeView({ s }: { s: RigShape }) {
  const p = skPath(s.d);
  return (
    <Group opacity={s.op ?? 1}>
      {s.fill ? <Path path={p} color={s.fill} /> : null}
      {s.stroke ? (
        <Path
          path={p}
          color={s.stroke}
          style="stroke"
          strokeWidth={s.sw ?? 1}
          strokeCap={s.cap ?? 'butt'}
          strokeJoin={s.join ?? 'miter'}
          opacity={s.sop ?? 1}
        />
      ) : null}
    </Group>
  );
}

const hasPart = (n: RigNode, part: PartName): boolean => n.part === part || n.items.some((it) => isNode(it) && hasPart(it, part));

const isSmile = (n: RigNode) => n.items.length > 0 && n.items.every((it) => !isNode(it) && !it.fill && !!it.stroke);

/** A plain group or a part that moves with the pose. */
function NodeView({ node, ctx, beforeHead, overHead }: { node: RigNode; ctx: Ctx; beforeHead?: ReactNode; overHead?: ReactNode }) {
  // an open beak's dark inside goes under its first half
  const beakAt = node.items.findIndex((it) => isNode(it) && (it.part === 'beakTop' || it.part === 'beakBottom'));
  if (node.id && ctx.hide.has(node.id)) return null;
  // the prop goes before the first head node only (a head in two nodes keeps its parts together over the prop)
  const firstHead = node.items.findIndex((it) => isNode(it) && it.part === 'head');
  // no head here: the prop goes down to the group that holds it (a picture wrapped in one styling group)
  const holder = (beforeHead || overHead) && firstHead < 0 ? node.items.findIndex((it) => isNode(it) && hasPart(it, 'head')) : -1;
  const children = (
    <>
      {node.items.map((it, i) =>
        isNode(it) ? (
          <Fragment key={i}>
            {i === firstHead && beforeHead}
            {i === beakAt ? <BeakGap node={node} ctx={ctx} /> : null}
            <NodeView node={it} ctx={ctx} beforeHead={i === holder ? beforeHead : undefined} overHead={i === holder ? overHead : undefined} />
            {i === firstHead && overHead}
          </Fragment>
        ) : (
          <ShapeView key={i} s={it} />
        ),
      )}
      <EyeArcs node={node} ctx={ctx} />
    </>
  );
  // the group's own SVG transform, clip and opacity sit inside the part's movement (the part box is in parent units)
  const own =
    node.m || node.clip || node.op != null ? (
      <Group matrix={node.m} clip={node.clip ? skPath(node.clip) : undefined} opacity={node.op ?? 1}>
        {children}
      </Group>
    ) : (
      children
    );
  if (!node.part || !node.box) return own;
  if (node.part === 'mouth' && isSmile(node) && !node.m) return <SmileMouth node={node} ctx={ctx} />;
  return (
    <PartView node={node} ctx={ctx}>
      {own}
    </PartView>
  );
}

function PartView({ node, ctx, children }: { node: RigNode; ctx: Ctx; children: ReactNode }) {
  const { pose, eyeK, winged, faceAt, bodyAt, joints, wingK } = ctx;
  const part = node.part!;
  const box = node.box!;
  const side = node.side;
  const lids = !!ctx.lids;
  const pivot = useMemo(() => joints[part] ?? partPivot(part, box, part === 'tipL' || part === 'tipR' ? bodyAt : faceAt), [part, box, faceAt, bodyAt, joints]);
  const head = ctx.followHead.has(node) ? (joints.head ?? null) : null;
  // a mouth made of beak halves opens by its halves (and their dark inside), never by stretching the whole beak
  const beaky = useMemo(() => part === 'mouth' && hasPart({ items: node.items }, 'beakTop'), [part, node]);
  const transform = useDerivedValue(() => {
    const p = pose.value;
    const t = beaky ? [] : partTransform(part, box, p.parts, p.face, eyeK, false, undefined, winged, lids, pivot, wingK);
    if (!head || !p.parts.head) return t;
    const a = (p.parts.head * head[2] * Math.PI) / 180;
    return [{ translateX: head[0] }, { translateY: head[1] }, { rotate: a }, { translateX: -head[0] }, { translateY: -head[1] }, ...t];
  });
  // eyes give way to joy's arcs, and to sleeping arcs when they have no lids (lids close over them instead)
  const opacity = useDerivedValue(() => {
    if (part !== 'eyes' || !side) return 1;
    const v = pose.value.parts;
    return (joyArcs(v.joy) && !ctx.ringed) || (!lids && (v.asleep ?? 0) >= 0.5) ? 0 : 1;
  });
  return (
    <Group transform={transform} opacity={opacity}>
      {children}
    </Group>
  );
}

/** The happy (^) and sleeping (‿) eye arcs of the eye parts directly inside `node`, one per side. */
function EyeArcs({ node, ctx }: { node: RigNode; ctx: Ctx }) {
  const sides = useMemo(() => {
    const out: { side: string; box: Box }[] = [];
    for (const side of ['l', 'r'] as const) {
      const boxes = node.items.filter((it): it is RigNode => isNode(it) && it.part === 'eyes' && it.side === side && !!it.box).map((n) => n.box!);
      const b = unionBox(boxes);
      if (b) out.push({ side, box: b });
    }
    return out;
  }, [node]);
  if (!sides.length) return null;
  const lids = ctx.lids?.get(node) ?? [];
  return (
    <>
      {lids.map((lid) => (
        <EyeLid key={`lid-${lid.side}`} lid={lid} ctx={ctx} />
      ))}
      {sides.map(({ side, box }) => (
        <EyeArc key={side} box={box} ctx={ctx} lids={lids.length > 0} />
      ))}
    </>
  );
}

/**
 * An eyelid (lids.ts): the face/fur colour slides down over the eye, clipped to the eye, with a curved lower edge and
 * the library ink line on it; the eye's own ring is drawn again on top. It follows the eyes' gaze shift and goes
 * away when the closed arcs (joy ^, sleep ‿) take the eye's place.
 */
function EyeLid({ lid, ctx }: { lid: Lid; ctx: Ctx }) {
  const { pose, eyeK, ringed } = ctx;
  const pad = lid.sw;
  const shape = useDerivedValue(() => {
    const v = pose.value.parts;
    // joy: plain eyes give way to the ^ arcs; ringed eyes shut their lids under the arcs (no closed-eye line)
    if (joyArcs(v.joy)) {
      if (!ringed) return null;
      const s = eyelidPath(lid.box, 1, pad);
      return s ? { fill: s.fill, edge: '' } : null;
    }
    // asleep: the lids stay shut (the same closed eye the slow closing ends in — no switch to other arcs)
    return eyelidPath(lid.box, (v.asleep ?? 0) >= 0.5 ? 1 : v.blink, pad);
  });
  const fill = useDerivedValue(() => (shape.value ? (Skia.Path.MakeFromSVGString(shape.value.fill) ?? Skia.Path.Make()) : Skia.Path.Make()));
  const edge = useDerivedValue(() => (shape.value?.edge ? (Skia.Path.MakeFromSVGString(shape.value.edge) ?? Skia.Path.Make()) : Skia.Path.Make()));
  const on = useDerivedValue(() => (shape.value ? 1 : 0));
  const transform = useDerivedValue(() => {
    const p = pose.value;
    const gx = p.parts.gazeX * eyeK * p.face;
    const gy = p.parts.gazeY * eyeK * 0.6;
    return [{ translateX: gx }, { translateY: gy }];
  });
  return (
    <Group transform={transform} opacity={on}>
      <Group matrix={lid.eye.m}>
        <Group clip={lid.clip}>
          <Path path={fill} color={lid.color} />
        </Group>
        {lid.ring ? <Path path={lid.ring.path} color={INK} style="stroke" strokeWidth={lid.ring.sw} /> : null}
        <Path path={edge} color={INK} style="stroke" strokeWidth={lid.sw} strokeCap="round" />
      </Group>
    </Group>
  );
}

function EyeArc({ box, ctx, lids }: { box: Box; ctx: Ctx; lids: boolean }) {
  const { pose } = ctx;
  // a ringed eye's arc sits inside its ring
  const joy = useMemo(() => {
    if (!ctx.ringed) return joyArc(box);
    const k = 0.55;
    return joyArc({ x: box.x + (box.width * (1 - k)) / 2, y: box.y + (box.height * (1 - k)) / 2, width: box.width * k, height: box.height * k });
  }, [box, ctx.ringed]);
  const sleep = useMemo(() => sleepArc(box), [box]);
  const joyOn = useDerivedValue(() => (joyArcs(pose.value.parts.joy) ? 1 : 0));
  const sleepOn = useDerivedValue(() => {
    const v = pose.value.parts;
    return !lids && !joyArcs(v.joy) && (v.asleep ?? 0) >= 0.5 ? 1 : 0;
  });
  return (
    <>
      <Path path={skPath(joy.d)} color={INK} style="stroke" strokeWidth={joy.width} strokeCap="round" strokeJoin="round" opacity={joyOn} />
      <Path path={skPath(sleep.d)} color={INK} style="stroke" strokeWidth={sleep.width} strokeCap="round" strokeJoin="round" opacity={sleepOn} />
    </>
  );
}

/** The dark inside of an open beak, under its two halves (rig.ts beakGap). */
function BeakGap({ node, ctx }: { node: RigNode; ctx: Ctx }) {
  const { pose, faceAt } = ctx;
  const halves = useMemo(() => {
    const top = node.items.find((it): it is RigNode => isNode(it) && it.part === 'beakTop' && !!it.box);
    const bottom = node.items.find((it): it is RigNode => isNode(it) && it.part === 'beakBottom' && !!it.box);
    if (!top || !bottom) return null;
    const pt = partPivot('beakTop', top.box!, faceAt);
    const pb = partPivot('beakBottom', bottom.box!, faceAt);
    return pt && pb ? { top: top.box!, bottom: bottom.box!, pt, pb } : null;
  }, [node, faceAt]);
  const path = useDerivedValue(() => {
    if (!halves) return Skia.Path.Make();
    const d = beakGap(halves.top, halves.bottom, halves.pt, halves.pb, pose.value.parts.mouth);
    return d ? (Skia.Path.MakeFromSVGString(d) ?? Skia.Path.Make()) : Skia.Path.Make();
  });
  if (!halves) return null;
  return <Path path={path} color={MOUTH_INSIDE} />;
}

/** A smile that opens as a drawn mouth while talking or yawning (scene.ts drawMouth). */
function SmileMouth({ node, ctx }: { node: RigNode; ctx: Ctx }) {
  const { pose } = ctx;
  const box = node.box!;
  const sw = (node.items[0] as RigShape).sw ?? 3;
  const transform = useDerivedValue(() => {
    const p = pose.value;
    return partTransform('mouth', box, p.parts, p.face, 0, true);
  });
  const mix = useDerivedValue(() => mouthMix(pose.value.parts.mouth));
  const smileOpacity = useDerivedValue(() => 1 - mix.value);
  const shape = useDerivedValue(() => {
    const v = pose.value.parts;
    return openMouth(box, v.mouth, v.mouthW);
  });
  const outline = useDerivedValue(() => Skia.Path.MakeFromSVGString(shape.value?.d ?? 'M0 0') ?? Skia.Path.Make());
  const tongue = useDerivedValue(() => {
    const t = shape.value?.tongue;
    return t ? Skia.Path.Oval({ x: t.cx - t.rx, y: t.cy - t.ry, width: t.rx * 2, height: t.ry * 2 }) : Skia.Path.Make();
  });
  return (
    <>
      <Group transform={transform} opacity={smileOpacity}>
        {node.items.map((it, i) => (
          <ShapeView key={i} s={it as RigShape} />
        ))}
      </Group>
      <Group opacity={mix}>
        <Path path={outline} color={MOUTH_INSIDE} />
        <Group clip={outline}>
          <Path path={tongue} color={TONGUE} />
        </Group>
        <Path path={outline} color={INK} style="stroke" strokeWidth={sw * MOUTH_LINE} strokeJoin="round" strokeCap="round" />
      </Group>
    </>
  );
}

export function Character({
  rig,
  pose,
  beforeHead,
  overHead,
  onTop,
  underAll,
  winged = false,
  anchors,
  hide,
}: {
  rig: Rig;
  pose: SharedValue<Pose>;
  beforeHead?: ReactNode;
  /** drawn right after the head (a scarf over a bird's neck, where the head sits on the body) */
  overHead?: ReactNode;
  /** drawn over the whole picture (a leaf laid over a snail's body and shell) */
  onTop?: ReactNode;
  /** drawn under the whole picture (a leaf lying flat on the ground under a hedgehog) */
  underAll?: ReactNode;
  winged?: boolean;
  /** the picture's joints (src/art/anchors.ts) */
  anchors?: CharacterAnchors;
  /** node ids not to draw (replaced by a prop) */
  hide?: string[];
}) {
  const eyeK = useMemo(() => eyeShift(rig), [rig]);
  // a picture without a `pk-head` part gets `beforeHead` on top of everything (still inside its own box)
  const hasHead = useMemo(() => !!rigParts(rig).head, [rig]);
  const lids = useMemo(() => rigLids(rig), [rig]);
  const { faceAt, bodyAt } = useMemo(() => {
    const body = rig.root.box ?? { x: 0, y: 0, width: 100, height: 100 };
    const eyes = unionBox(partNodes(rig, 'eyes').map((n) => n.box!).filter(Boolean));
    const head = unionBox(partNodes(rig, 'head').map((n) => n.box!).filter(Boolean));
    const f = eyes ?? head ?? body;
    return { faceAt: { x: f.x + f.width / 2, y: f.y + f.height / 2 }, bodyAt: { x: body.x + body.width / 2, y: body.y + body.height / 2 } };
  }, [rig]);
  const joints = useMemo(() => rigJoints(rig, anchors), [rig, anchors]);
  const followHead = useMemo(() => {
    const out = new Set<RigNode>();
    if (!hasHead) return out;
    const walk = (n: RigNode, inHead: boolean) => {
      for (const it of n.items) {
        if (!isNode(it)) continue;
        const face = it.part === 'mouth' || it.part === 'eyes' || it.part === 'beak' || it.part === 'beakTop' || it.part === 'beakBottom';
        if (face && !inHead) out.add(it);
        walk(it, inHead || it.part === 'head' || (face && !inHead));
      }
    };
    walk(rig.root, false);
    return out;
  }, [rig, hasHead]);
  const hideKey = (hide ?? []).join(',');
  const hidden = useMemo(() => new Set(hideKey ? hideKey.split(',') : []), [hideKey]);
  const ringed = useMemo(() => !!lids && [...lids.values()].some((ls) => ls.some((l) => l.eyeball)), [lids]);
  const ctx = useMemo(
    () => ({ pose, eyeK, winged, lids, faceAt, bodyAt, joints, followHead, hide: hidden, ringed, wingK: anchors?.wing }),
    [pose, eyeK, winged, lids, faceAt, bodyAt, joints, followHead, hidden, ringed, anchors?.wing],
  );
  const transform = useDerivedValue(() => {
    const p = pose.value;
    const k = p.size / 100;
    return [
      { translateX: p.x },
      { translateY: p.y },
      { rotate: (p.rot * Math.PI) / 180 },
      { scaleX: p.face * p.sx * k },
      { scaleY: p.sy * k },
      { translateX: -50 },
      { translateY: -100 },
    ];
  });
  const opacity = useDerivedValue(() => (pose.value.visible ? pose.value.opacity : 0));
  return (
    <Group transform={transform} opacity={opacity}>
      {underAll}
      <NodeView node={rig.root} ctx={ctx} beforeHead={hasHead ? beforeHead : undefined} overHead={hasHead ? overHead : undefined} />
      {hasHead ? null : beforeHead}
      {hasHead ? null : overHead}
      {onTop}
    </Group>
  );
}
