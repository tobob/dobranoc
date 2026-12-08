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
import type { Pose } from './life';
import { eyelidPath, rigLids, type Lid } from './lids';
import { eyeShift, isNode, partNodes, partPivot, partTransform, rigParts, unionBox, type Box, type Rig, type RigNode, type RigShape } from './rig';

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
};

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

const isSmile = (n: RigNode) => n.items.length > 0 && n.items.every((it) => !isNode(it) && !it.fill && !!it.stroke);

/** A plain group or a part that moves with the pose. */
function NodeView({ node, ctx, beforeHead }: { node: RigNode; ctx: Ctx; beforeHead?: ReactNode }) {
  const children = (
    <>
      {node.items.map((it, i) =>
        isNode(it) ? (
          <Fragment key={i}>
            {it.part === 'head' && beforeHead}
            <NodeView node={it} ctx={ctx} />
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
  const { pose, eyeK, winged, faceAt, bodyAt } = ctx;
  const part = node.part!;
  const box = node.box!;
  const side = node.side;
  const lids = !!ctx.lids;
  const pivot = useMemo(() => partPivot(part, box, part === 'tipL' || part === 'tipR' ? bodyAt : faceAt), [part, box, faceAt, bodyAt]);
  const transform = useDerivedValue(() => {
    const p = pose.value;
    return partTransform(part, box, p.parts, p.face, eyeK, false, undefined, winged, lids, pivot);
  });
  // eyes give way to joy's arcs and to sleeping arcs
  const opacity = useDerivedValue(() => {
    if (part !== 'eyes' || !side) return 1;
    const v = pose.value.parts;
    return joyArcs(v.joy) || (v.asleep ?? 0) >= 0.5 ? 0 : 1;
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
        <EyeArc key={side} box={box} ctx={ctx} />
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
  const { pose, eyeK } = ctx;
  const pad = lid.sw;
  const shape = useDerivedValue(() => {
    const v = pose.value.parts;
    if (joyArcs(v.joy) || (v.asleep ?? 0) >= 0.5) return null;
    return eyelidPath(lid.box, v.blink, pad);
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

function EyeArc({ box, ctx }: { box: Box; ctx: Ctx }) {
  const { pose } = ctx;
  const joy = useMemo(() => joyArc(box), [box]);
  const sleep = useMemo(() => sleepArc(box), [box]);
  const joyOn = useDerivedValue(() => (joyArcs(pose.value.parts.joy) ? 1 : 0));
  const sleepOn = useDerivedValue(() => {
    const v = pose.value.parts;
    return !joyArcs(v.joy) && (v.asleep ?? 0) >= 0.5 ? 1 : 0;
  });
  return (
    <>
      <Path path={skPath(joy.d)} color={INK} style="stroke" strokeWidth={joy.width} strokeCap="round" strokeJoin="round" opacity={joyOn} />
      <Path path={skPath(sleep.d)} color={INK} style="stroke" strokeWidth={sleep.width} strokeCap="round" strokeJoin="round" opacity={sleepOn} />
    </>
  );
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

export function Character({ rig, pose, beforeHead, winged = false }: { rig: Rig; pose: SharedValue<Pose>; beforeHead?: ReactNode; winged?: boolean }) {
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
  const ctx = useMemo(() => ({ pose, eyeK, winged, lids, faceAt, bodyAt }), [pose, eyeK, winged, lids, faceAt, bodyAt]);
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
      <NodeView node={rig.root} ctx={ctx} beforeHead={hasHead ? beforeHead : undefined} />
      {hasHead ? null : beforeHead}
    </Group>
  );
}
