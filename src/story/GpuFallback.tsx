/**
 * When Skia cannot draw at all (react-native-skia 3 on a device without Vulkan 1.1: `Skia.gpu.isAvailable` false),
 * every canvas would stay blank. Instead of a black screen the child gets a calm night made of plain views: a soft
 * dusk-to-night gradient, a moon, a few stars and Pan Sowa's goodnight in words; the lullaby plays. The grown-ups'
 * corner stays (children). No interaction, nothing broken-looking.
 */
import { useEffect } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { music } from '@/audio';
import { ACCENTS, CREAM, FONT, INK } from '@/constants/ui';
import { mix } from '@/feel/color';
import { useLang } from '@/i18n';

import { ENGINE_LINES, tx } from './text';

const STARS = [
  [0.14, 0.12, 3],
  [0.78, 0.08, 4],
  [0.62, 0.22, 2],
  [0.3, 0.3, 3],
  [0.88, 0.34, 2],
  [0.46, 0.06, 2],
  [0.08, 0.42, 2],
] as const;

export function GpuFallback({ children }: { children?: React.ReactNode }) {
  const lang = useLang();
  const { width, height } = useWindowDimensions();
  useEffect(() => music.scene('lullaby'), []);
  const top = mix(INK.deep, ACCENTS.plum.deep, 0.22);
  const mid = mix(INK.DEFAULT, ACCENTS.plum.DEFAULT, 0.3);
  const low = mix(ACCENTS.plum.soft, ACCENTS.rose.soft, 0.4);
  const moon = Math.min(width, height) * 0.2;
  return (
    <View style={[styles.root, { experimental_backgroundImage: `linear-gradient(180deg, ${top} 0%, ${mid} 60%, ${low} 100%)` }]}>
      {STARS.map(([x, y, r], i) => (
        <View key={i} style={[styles.star, { left: x * width, top: y * height, width: r * 2, height: r * 2, borderRadius: r }]} />
      ))}
      <View style={[styles.moon, { width: moon, height: moon, borderRadius: moon / 2, left: width * 0.62, top: height * 0.14 }]} />
      <View style={[styles.hill, { top: height * 0.72, width: width * 1.6, left: -width * 0.3, height: height, borderRadius: width }]} />
      <Text style={[styles.text, { top: height * 0.5 }]}>{tx(ENGINE_LINES.end, lang)}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: INK.deep },
  star: { position: 'absolute', backgroundColor: CREAM[50], opacity: 0.8 },
  moon: { position: 'absolute', backgroundColor: ACCENTS.sun.soft, boxShadow: `0px 0px 60px ${ACCENTS.sun.tint}` },
  hill: { position: 'absolute', backgroundColor: mix(ACCENTS.leaf.deep, INK.deep, 0.55) },
  text: { position: 'absolute', left: 24, right: 24, textAlign: 'center', fontFamily: FONT, fontSize: 26, fontWeight: '800', color: CREAM[50] },
});
