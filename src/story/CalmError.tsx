/**
 * The screen a route shows when something in it throws while rendering (Expo Router `ErrorBoundary`, exported by
 * src/app/_layout.tsx and src/app/index.tsx). A child must never see a red box or a blank screen: they get the same
 * calm night as on a device without a GPU (GpuFallback: a moon, a few stars, “Dobranoc. Kolorowych snów.” (“Goodnight. Sweet dreams.”), the
 * lullaby) and one quiet button that renders the route again. Worklet errors on the UI thread never get here; the
 * drawing code guards those itself (StoryAnimal poseError).
 */
import type { ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { NIGHT, RADIUS } from '@/constants/ui';
import { useT } from '@/i18n';

import { GpuFallback } from './GpuFallback';

export function CalmError({ retry }: ErrorBoundaryProps) {
  const t = useT();
  // an error before the first layout would otherwise leave the splash screen up for good (src/app/_layout.tsx)
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);
  return (
    <GpuFallback>
      <View style={styles.bar} pointerEvents="box-none">
        <Pressable onPress={() => void retry()} testID="error-retry" accessibilityRole="button" accessibilityLabel={t('error.retry')} style={styles.retry}>
          <AppText style={styles.text}>{t('error.retry')}</AppText>
        </Pressable>
      </View>
    </GpuFallback>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 56, alignItems: 'center' },
  retry: {
    minHeight: 48,
    paddingHorizontal: 22,
    justifyContent: 'center',
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 248, 236, 0.12)',
  },
  text: { fontSize: 17, fontWeight: '700', color: NIGHT.soft },
});
