/**
 * The soft speech bubble (a placeholder until voices exist): frosted, a tiny living portrait of who speaks, the
 * text in the rounded font (Polish letters ą ć ę ł ń ó ś ź ż render as in any RN Text). Fades in and out.
 */
import { Canvas } from 'react-native-skia';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, type SharedValue } from 'react-native-reanimated';

import { useAppInsets } from '@/components/insets';
import { FONT, INK, RADIUS } from '@/constants/ui';

import { Picture } from '../art/Picture';
import { picOf } from '../content';
import type { Speech } from '../voice';

const AV = 46;

export function Bubble({ speech, top, clock, maxWidth }: { speech: Speech; top: number; clock: SharedValue<number>; maxWidth: number }) {
  // centred in the room between the side insets (the iPhone Duo's status-bar rail sits on one side)
  const ins = useAppInsets();
  const s = speech.said;
  if (!s) return null;
  return (
    <Animated.View key={s.n} entering={FadeIn.duration(350)} exiting={FadeOut.duration(350)} pointerEvents="none" style={[styles.wrap, { top, left: 16 + ins.left, right: 16 + ins.right }]}>
      <View style={[styles.bubble, { maxWidth }]}>
        <View style={styles.avatar}>
          <Canvas style={styles.avatarCanvas}>
            <Picture pic={picOf(s.line.who)} x={2} y={4} size={AV - 4} clock={clock} life={0.6} id={`bubble-${s.line.who}`} />
          </Canvas>
        </View>
        <Text style={styles.text}>{s.text}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255, 252, 246, 0.76)',
    borderRadius: RADIUS.card,
    paddingLeft: 10,
    paddingRight: 22,
    paddingVertical: 10,
    boxShadow: '0px 0px 28px rgba(254, 246, 216, 0.55)',
  },
  avatar: { width: AV, height: AV, borderRadius: AV / 2, backgroundColor: 'rgba(240, 232, 248, 0.9)', overflow: 'hidden' },
  avatarCanvas: { width: AV, height: AV },
  text: { flexShrink: 1, fontFamily: FONT, fontSize: 22, lineHeight: 28, fontWeight: '800', color: INK.DEFAULT },
});
