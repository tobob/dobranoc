/**
 * Dolina Snów (Valley of Dreams; docs/scenarios/WORLD.md §2): the six lands, one soft island each, from the farm down to the far
 * journey. Every animal the child has helped sleeps there (closed eyes, breathing); the ones not met yet wait a
 * little faded — still there to touch: a tap goes back to the evening and that animal comes next. No points, badges,
 * counters, streaks or locks.
 */
import { Canvas, Circle, Group, LinearGradient, Paint, RoundedRect, vec } from 'react-native-skia';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { useAppInsets } from '@/components/insets';
import { CREAM, FONT, INK, RADIUS } from '@/constants/ui';
import { mix, rgba } from '@/feel/color';
import { translate, useLang, useT } from '@/i18n';

import { Picture } from './art/Picture';
import { valleyAnimalsIn } from './content';
import { tapHaptic } from './stage/api';
import { useMemory } from './memory';
import { REGION_INFO } from './regions';
import { tx } from './text';
import { REGIONS, type CatalogEntry, type Region } from './types';

const CELL = 112;

/** the grid of a land's card: columns, cell width, the centre of animal i and the card's height */
function landGrid(region: Region, width: number) {
  const animals = valleyAnimalsIn(region);
  const cols = Math.max(2, Math.floor((width - 24) / CELL));
  const rows = Math.ceil(animals.length / cols);
  const cellW = (width - 24) / cols;
  const pos = (i: number) => ({ x: 12 + (i % cols) * cellW + cellW / 2, y: 52 + Math.floor(i / cols) * CELL + CELL / 2 });
  return { animals, h: rows * CELL + 64, pos };
}
export const valleyLandHeight = (region: Region, width: number) => landGrid(region, width).h;

/**
 * What the land's card draws (Skia): its tinted card and the animals. Crisp on purpose (Google Play test feedback,
 * 2026-12-17: the cards looked blurry behind a frosted layer): sharp card edges with a faint rim, the animals not
 * met yet drawn a little faded on a soft round spot instead of under a blurred mist.
 */
export function ValleyLandArt({ region, width, clock, met }: { region: Region; width: number; clock: SharedValue<number>; met: Record<string, unknown> }) {
  const info = REGION_INFO[region];
  const { animals, h, pos } = landGrid(region, width);
  const top = mix(info.palette.sky[1], INK.soft, 0.45);
  const low = mix(info.palette.hillBack, INK.soft, 0.3);
  return (
    <Group>
      <RoundedRect x={4} y={4} width={width - 8} height={h - 8} r={RADIUS.card * 1.6}>
        <LinearGradient start={vec(0, 0)} end={vec(0, h)} colors={[rgba(top, 0.85), rgba(low, 0.9)]} />
      </RoundedRect>
      <RoundedRect x={4.5} y={4.5} width={width - 9} height={h - 9} r={RADIUS.card * 1.6} color={rgba(CREAM[50], 0.14)} style="stroke" strokeWidth={1} />
      {animals.map((a, i) => {
        const p = pos(i);
        const s = CELL * 0.86;
        const seen = !!met[a.id];
        return (
          <Group key={a.id}>
            {seen ? null : <Circle cx={p.x} cy={p.y} r={s * 0.5} color={rgba(CREAM[50], 0.1)} />}
            {/* one layer, so the faded picture's overlapping parts do not show through each other */}
            <Group layer={seen ? undefined : <Paint opacity={0.62} />}>
              <Picture pic={{ key: a.id, slug: a.pic, animal: a.id }} x={p.x - s / 2} y={p.y - s / 2 - 4} size={s} clock={clock} life={seen ? 0.7 : 0.25} asleep={seen} id={`valley-${a.id}`} />
            </Group>
          </Group>
        );
      })}
    </Group>
  );
}

function Land({ region, width, clock, met }: { region: Region; width: number; clock: SharedValue<number>; met: Record<string, unknown> }) {
  const lang = useLang();
  const info = REGION_INFO[region];
  const { animals, h, pos } = landGrid(region, width);
  if (!animals.length) return null;
  return (
    <View style={{ width, height: h, marginBottom: 18 }}>
      <Canvas style={StyleSheet.absoluteFill}>
        <ValleyLandArt region={region} width={width} clock={clock} met={met} />
      </Canvas>
      <Text style={styles.land} accessibilityRole="header">
        {tx(info.name, lang)}
      </Text>
      {animals.map((a: CatalogEntry, i) => {
        const p = pos(i);
        return (
          <Pressable
            key={a.id}
            testID={`valley-${a.id}`}
            accessibilityRole="button"
            accessibilityLabel={translate(lang, met[a.id] ? 'a11y.valleyAsleep' : 'a11y.valleyNew', { name: tx(a.name, lang) })}
            accessibilityHint={translate(lang, 'a11y.valleyHint')}
            onPress={() => {
              tapHaptic();
              router.dismissTo({ pathname: '/', params: { animal: a.id } });
            }}
            style={[styles.hit, { left: p.x - CELL / 2, top: p.y - CELL / 2, width: CELL, height: CELL }]}
          />
        );
      })}
    </View>
  );
}

export function ValleyScreen() {
  const t = useT();
  const { width } = useWindowDimensions();
  const insets = useAppInsets();
  const mem = useMemory();
  const clock = useSharedValue(0);
  const t0 = useSharedValue(-1);
  useFrameCallback((f) => {
    if (t0.get() < 0) t0.set(f.timestamp);
    clock.set((f.timestamp - t0.get()) / 1000);
  });
  const w = Math.min(width - insets.left - insets.right - 24, 720);
  const lands = useMemo(() => REGIONS.filter((r) => valleyAnimalsIn(r).length), []);
  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: insets.top + 64, paddingBottom: insets.bottom + 40 }]}>
        <Text style={styles.hint}>{t('valley.hint')}</Text>
        {lands.map((r) => (
          <Land key={r} region={r} width={w} clock={clock} met={mem.met} />
        ))}
      </ScrollView>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
        <Pressable onPress={() => router.back()} testID="valley-back" accessibilityRole="button" accessibilityLabel={t('grownups.back')} hitSlop={10} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          {t('valley.title')}
        </Text>
        {/* keeps the title centred; no background, or it reads as an empty button */}
        <View style={styles.spacer} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: mix(INK.deep, INK.soft, 0.25) },
  body: { alignItems: 'center' },
  header: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 8, backgroundColor: 'rgba(63, 57, 70, 0.72)' },
  back: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 248, 236, 0.12)' },
  spacer: { width: 52, height: 52 },
  backText: { fontSize: 34, lineHeight: 38, color: CREAM[50], fontWeight: '600' },
  title: { fontFamily: FONT, fontSize: 24, fontWeight: '800', color: CREAM[50] },
  land: { position: 'absolute', left: 26, top: 16, fontFamily: FONT, fontSize: 19, fontWeight: '800', color: rgba(CREAM[50], 0.92) },
  hit: { position: 'absolute' },
  hint: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '700', color: rgba(CREAM[50], 0.85), textAlign: 'center', paddingHorizontal: 24, marginBottom: 14 },
});
