/**
 * The wind-down colour grade (src/story/calm.ts): a warm amber layer multiplied over the whole evening, so every
 * step is a little warmer and darker (less blue light, lower brightness) without touching the scenes. Plain RN view
 * with `mixBlendMode: 'multiply'`, no touches. In-app only: the screen brightness itself is never changed
 * (expo-brightness needs WRITE_SETTINGS on Android and leaves iOS dimmed after the app; docs/RELEASE-1.0.md).
 */
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { ACCENTS } from '@/constants/ui';
import { mix } from '@/feel/color';

import { CALM } from '../calm';

/** the amber of the grade (brand peach, deepened) and how strong it is at the end of the wind-down */
const AMBER = mix(ACCENTS.peach.soft, ACCENTS.peach.deep, 0.35);
const MAX = 0.55;

/** `k` scales the grade (the goodnight sky, the ending's reward, gets a lighter touch of it) */
export function CalmGrade({ k }: { k?: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: MAX * CALM.get() * (k ? k.get() : 1) }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.grade, style]} />;
}

const styles = StyleSheet.create({ grade: { backgroundColor: AMBER, mixBlendMode: 'multiply' } });
