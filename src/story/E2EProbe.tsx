/**
 * The e2e probe (DEV, `-dobranocE2E 1` only; src/story/e2e.ts): a column of tiny texts in the bottom-left corner,
 * each with testID `e2e-<field>` and the value as its text, so a Maestro flow can wait for a phase
 * (`extendedWaitUntil: visible: { id: e2e-phase, text: goodnight }`) or read the right answer
 * (`copyTextFrom: { id: e2e-answer }`). Not touchable, rendered over every screen by src/app/_layout.tsx.
 */
import { StyleSheet, Text, View } from 'react-native';

import { E2E, useProbe, type Probe } from './e2e';

const FIELDS: (keyof Probe)[] = ['phase', 'sowa', 'options', 'by', 'story', 'done', 'stage', 'step', 'answer', 'wrong', 'tries', 'glow', 'hand', 'ending', 'lambs', 'night', 'date', 'errors', 'lastError'];

export function E2EProbe() {
  if (!E2E) return null;
  return <ProbeView />;
}

function ProbeView() {
  const p = useProbe();
  return (
    <View pointerEvents="none" style={styles.box}>
      {FIELDS.map((f) => (
        <Text key={f} testID={`e2e-${f}`} style={styles.text} numberOfLines={1}>
          {p[f] ?? '-'}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', left: 2, bottom: 2, opacity: 0.5, zIndex: 9999 },
  text: { fontSize: 7, lineHeight: 8, color: '#fff', maxWidth: 160 },
});
