/**
 * A scarf worn round a character's neck (Bob 2026-12-10: “the scarf on the snowman looked poor: it can’t stay that way”): the warm
 * striped scarf of the library (`cieply-szalik-w-paski`: pink, a cream stripe, cream and yellow bands on the ends,
 * fringe, ink #4B4453 outline) drawn as a band wrapped round the neck with one end hanging down, instead of the flat
 * picture laid on the belly. Placed by the character's neck anchor (src/art/anchors.ts), in its 100-unit box, drawn
 * under the head (Character `beforeHead`), so the head sits in the scarf and it breathes with the body.
 */
import { Group, Path } from 'react-native-skia';
import type { SharedValue } from 'react-native-reanimated';

import type { NeckAnchor } from '@/art/anchors';

const INK = '#4B4453';
const PINK = '#F29BB8';
const CREAM = '#FAF7F0';
const YELLOW = '#F9DE8E';
const SHINE = '#F9C6D6';

const r = (n: number) => Math.round(n * 100) / 100;

/** the band (centred on 0, 0): a soft curved strip with round ends, its middle `sag` lower */
function bandPath(w: number, h: number, sag: number): string {
  const x0 = -w / 2 + h / 2;
  const x1 = w / 2 - h / 2;
  const t = -h / 2;
  const b = h / 2;
  return (
    `M${r(x0)} ${r(t)} Q0 ${r(t + 2 * sag)} ${r(x1)} ${r(t)} ` +
    `A${r(h / 2)} ${r(h / 2)} 0 0 1 ${r(x1)} ${r(b)} ` +
    `Q0 ${r(b + 2 * sag)} ${r(x0)} ${r(b)} ` +
    `A${r(h / 2)} ${r(h / 2)} 0 0 1 ${r(x0)} ${r(t)} Z`
  );
}

export function ScarfWrap({ a, opacity }: { a: NeckAnchor; opacity?: SharedValue<number> | number }) {
  const { w, h } = a;
  const sag = a.sag ?? 0;
  const sw = Math.min(3.5, Math.max(2.2, h * 0.32));
  const band = bandPath(w, h, sag);
  const x0 = -w / 2 + h / 2;
  const x1 = w / 2 - h / 2;
  const stripe = `M${r(x0)} ${r(h * 0.12)} Q0 ${r(h * 0.12 + 2 * sag)} ${r(x1)} ${r(h * 0.12)}`;
  const shine = `M${r(x0 + h * 0.2)} ${r(-h * 0.22)} Q${r(x0 + h * 0.9)} ${r(-h * 0.3 + sag * 0.4)} ${r(x0 + h * 1.6)} ${r(-h * 0.22 + sag * 0.7)}`;
  // the hanging end: from under the band on its `end` side, a little outwards
  const side = a.end ?? 1;
  const ew = h * 0.8;
  const len = a.endLen ?? h * 1.5;
  const ex = side * w * 0.2;
  const ey = h * 0.05;
  const end = `M${r(-ew / 2 + 1.2)} 0 H${r(ew / 2 - 1.2)} Q${r(ew / 2)} 0 ${r(ew / 2)} 1.2 V${r(len - 1.2)} Q${r(ew / 2)} ${r(len)} ${r(ew / 2 - 1.2)} ${r(len)} H${r(-ew / 2 + 1.2)} Q${r(-ew / 2)} ${r(len)} ${r(-ew / 2)} ${r(len - 1.2)} V1.2 Q${r(-ew / 2)} 0 ${r(-ew / 2 + 1.2)} 0 Z`;
  const bandsOnEnd = [
    [len * 0.42, CREAM],
    [len * 0.68, YELLOW],
  ] as const;
  const fringe = [-ew * 0.3, 0, ew * 0.3].map((fx) => `M${r(fx)} ${r(len + sw * 0.5)} V${r(len + Math.max(2, len * 0.16))}`).join(' ');
  return (
    <Group opacity={opacity ?? 1} transform={[{ translateX: a.x }, { translateY: a.y }, { rotate: ((a.rot ?? 0) * Math.PI) / 180 }]}>
      {/* the band round the neck */}
      <Path path={band} color={PINK} />
      <Group clip={band}>
        <Path path={stripe} color={CREAM} style="stroke" strokeWidth={h * 0.16} />
        <Path path={shine} color={SHINE} style="stroke" strokeWidth={Math.max(1.2, h * 0.14)} strokeCap="round" />
      </Group>
      <Path path={band} color={INK} style="stroke" strokeWidth={sw} strokeJoin="round" />
      {/* the end hanging down in front */}
      <Group transform={[{ translateX: ex }, { translateY: ey }, { rotate: (-side * 8 * Math.PI) / 180 }]}>
        <Path path={fringe} color={INK} style="stroke" strokeWidth={sw * 0.75} strokeCap="round" />
        <Path path={end} color={PINK} />
        <Group clip={end}>
          {bandsOnEnd.map(([y, c]) => (
            <Path key={y} path={`M${r(-ew)} ${r(y)} H${r(ew)}`} color={c} style="stroke" strokeWidth={Math.max(1.6, len * 0.12)} />
          ))}
        </Group>
        <Path path={end} color={INK} style="stroke" strokeWidth={sw} strokeJoin="round" />
      </Group>
    </Group>
  );
}
