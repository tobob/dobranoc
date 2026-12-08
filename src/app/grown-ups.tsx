import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { ParentalGate } from '@/components/parental-gate';
import { CREAM, INK, RADIUS } from '@/constants/ui';
import { useT } from '@/i18n';

/**
 * Grown-ups' area behind the parental gate. Prototype: the gate works; the settings (evening length, lullaby,
 * second language, lock until morning — docs/CONCEPT.md §6) are only announced.
 */
export default function GrownUps() {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <SafeAreaView style={styles.root}>
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={styles.back}>
        <AppText style={styles.backText}>‹ {t('grownups.back')}</AppText>
      </Pressable>
      <ScrollView contentContainerStyle={styles.body}>
        {open ? (
          <View style={styles.card}>
            <AppText style={styles.title}>{t('grownups.title')}</AppText>
            <AppText style={styles.text}>{t('grownups.soon')}</AppText>
          </View>
        ) : (
          <ParentalGate onPass={() => setOpen(true)} onFail={() => router.back()} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: CREAM.DEFAULT },
  back: { paddingHorizontal: 20, paddingVertical: 12, alignSelf: 'flex-start', minHeight: 44 },
  backText: { fontSize: 18, fontWeight: '600', color: INK.soft },
  body: { flexGrow: 1, justifyContent: 'center', padding: 16, paddingBottom: 60 },
  card: { backgroundColor: '#FFFFFF', borderRadius: RADIUS.card, padding: 24, gap: 12, maxWidth: 560, alignSelf: 'center' },
  title: { fontSize: 26, fontWeight: '800' },
  text: { fontSize: 18, lineHeight: 26, color: INK.soft },
});
