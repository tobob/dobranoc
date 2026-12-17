/**
 * A tree branch the animal sits on (a variant's `scene.perch: "branch"`, WORLD.md §5): so a story that says "na
 * gałęzi" (on a branch) or "na drzewie" (in a tree) shows it. Drawn in the library's style (flat fills, the ink
 * outline, the tree picture's bark and leaf colours): a trunk at the side of the stage, a crown of leaves above it and
 * one long branch under the animal's feet, ending in a few leaves. Fades in with `opacity`.
 */
import { Circle, Group, Path, Skia, type SkPath } from 'react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, INK } from '@/constants/ui';

import type { StageLayout } from '../stage/layout';

const BARK = '#9A6B4A';
const GROOVE = '#7E563B';
const LEAF = ACCENTS.leaf.DEFAULT;
const LEAF_LIGHT = '#8CCA97';

/** where the branch is for a stage: its top edge (the animal's feet rest on it) and its ends */
export function branchGeometry(L: StageLayout) {
  const a = L.animal;
  const S = a.size;
  const trunkW = S * 0.17;
  const trunkX = Math.max(trunkW * 0.55, a.x - S * 0.6);
  // the picture's feet sit a little above its box's bottom edge
  const top = a.feet - S * 0.045;
  const thick = S * 0.085;
  const tip = Math.min(L.width - S * 0.04, a.x + S * 0.52);
  return { S, trunkX, trunkW, top, thick, tip, stroke: Math.max(2, S * 0.022) };
}

function leaf(b: ReturnType<typeof Skia.PathBuilder.Make>, x: number, y: number, len: number, deg: number) {
  // a pointed leaf: two arcs between its base and tip
  const a = (deg * Math.PI) / 180;
  const tx = x + Math.cos(a) * len;
  const ty = y + Math.sin(a) * len;
  const nx = -Math.sin(a) * len * 0.36;
  const ny = Math.cos(a) * len * 0.36;
  const mx = (x + tx) / 2;
  const my = (y + ty) / 2;
  b.moveTo(x, y);
  b.quadTo(mx + nx, my + ny, tx, ty);
  b.quadTo(mx - nx, my - ny, x, y);
  b.close();
}

export function Branch({ layout, opacity }: { layout: StageLayout; opacity: SharedValue<number> }) {
  const g = useMemo(() => branchGeometry(layout), [layout]);
  const paths = useMemo(() => {
    const { S, trunkX, trunkW, top, thick, tip } = g;
    // the trunk: from below the stage's bottom up into the crown, a little wider at the foot
    const tb = Skia.PathBuilder.Make();
    const bottom = layout.height + S * 0.1;
    const crownY = top - S * 0.95;
    tb.moveTo(trunkX - trunkW * 0.62, bottom);
    tb.quadTo(trunkX - trunkW * 0.48, (bottom + top) / 2, trunkX - trunkW * 0.5, crownY);
    tb.lineTo(trunkX + trunkW * 0.5, crownY);
    tb.quadTo(trunkX + trunkW * 0.48, (bottom + top) / 2, trunkX + trunkW * 0.62, bottom);
    tb.close();
    // the branch: out of the trunk under the feet, thinner towards its tip, which lifts a little
    const bb = Skia.PathBuilder.Make();
    const x0 = trunkX + trunkW * 0.3;
    bb.moveTo(x0, top - thick * 0.15);
    bb.quadTo((x0 + tip) / 2, top + thick * 0.05, tip, top - thick * 0.35);
    bb.quadTo(tip + thick * 0.45, top + thick * 0.05, tip - thick * 0.1, top + thick * 0.45);
    bb.quadTo((x0 + tip) / 2, top + thick * 1.15, x0, top + thick * 1.35);
    bb.close();
    // grooves in the bark
    const gb = Skia.PathBuilder.Make();
    gb.moveTo(trunkX - trunkW * 0.15, top + S * 0.25);
    gb.quadTo(trunkX - trunkW * 0.25, top + S * 0.38, trunkX - trunkW * 0.1, top + S * 0.5);
    gb.moveTo(trunkX + trunkW * 0.18, top - S * 0.45);
    gb.quadTo(trunkX + trunkW * 0.28, top - S * 0.35, trunkX + trunkW * 0.12, top - S * 0.25);
    gb.moveTo(x0 + (tip - x0) * 0.3, top + thick * 0.45);
    gb.quadTo(x0 + (tip - x0) * 0.42, top + thick * 0.62, x0 + (tip - x0) * 0.55, top + thick * 0.5);
    // leaves at the tip and a twig of them below the branch
    const lb = Skia.PathBuilder.Make();
    leaf(lb, tip - thick * 0.2, top - thick * 0.2, S * 0.13, -50);
    leaf(lb, tip, top + thick * 0.1, S * 0.12, 10);
    leaf(lb, tip - S * 0.12, top + thick * 0.9, S * 0.11, 70);
    leaf(lb, x0 + (tip - x0) * 0.35, top + thick * 1.05, S * 0.1, 110);
    return { trunk: tb.build() as SkPath, branch: bb.build() as SkPath, grooves: gb.build() as SkPath, leaves: lb.build() as SkPath, crownY };
  }, [g, layout.height]);
  const op = useDerivedValue(() => opacity.get());
  const { S, trunkX, stroke } = g;
  const crown = [
    { x: trunkX - S * 0.18, y: paths.crownY - S * 0.02, r: S * 0.27 },
    { x: trunkX + S * 0.16, y: paths.crownY - S * 0.06, r: S * 0.22 },
    { x: trunkX - S * 0.02, y: paths.crownY - S * 0.26, r: S * 0.24 },
  ];
  return (
    <Group opacity={op}>
      <Path path={paths.trunk} color={BARK} />
      <Path path={paths.trunk} color={INK.DEFAULT} style="stroke" strokeWidth={stroke} strokeJoin="round" />
      {crown.map((c, i) => (
        <Circle key={`c${i}`} cx={c.x} cy={c.y} r={c.r + stroke / 2} color={INK.DEFAULT} />
      ))}
      {crown.map((c, i) => (
        <Circle key={`f${i}`} cx={c.x} cy={c.y} r={c.r - stroke / 2} color={i === 2 ? LEAF_LIGHT : LEAF} />
      ))}
      <Path path={paths.branch} color={BARK} />
      <Path path={paths.branch} color={INK.DEFAULT} style="stroke" strokeWidth={stroke} strokeJoin="round" />
      <Path path={paths.grooves} color={GROOVE} style="stroke" strokeWidth={stroke * 0.8} strokeCap="round" />
      <Path path={paths.leaves} color={LEAF} />
      <Path path={paths.leaves} color={INK.DEFAULT} style="stroke" strokeWidth={stroke * 0.8} strokeJoin="round" />
    </Group>
  );
}
