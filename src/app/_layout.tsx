// DEV test hooks first (a fixed clock, a reset memory; nothing in release): src/story/e2e.ts
import '@/story/e2e';

import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { INK, NIGHT } from '@/constants/ui';
import { E2EProbe } from '@/story/E2EProbe';

/** a render error anywhere below (the valley, the grown-ups) ends in a calm night, never a blank screen */
export { CalmError as ErrorBoundary } from '@/story/CalmError';

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 600, fade: true });

export default function RootLayout() {
  // Hide the splash once the first screen has laid out (everything is bundled, nothing to wait for).
  const ready = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={styles.root} onLayout={ready}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade', animationDuration: 500, contentStyle: { backgroundColor: INK.deep }, statusBarStyle: 'light' }}>
        {/* The evening has drags everywhere: no edge-swipe back. */}
        <Stack.Screen name="index" options={{ gestureEnabled: false, statusBarStyle: 'light' }} />
        <Stack.Screen name="valley" options={{ gestureEnabled: true }} />
        <Stack.Screen name="grown-ups" options={{ contentStyle: { backgroundColor: NIGHT.bg } }} />
      </Stack>
      <E2EProbe />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: INK.deep } });
