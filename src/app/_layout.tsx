import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { CREAM, INK } from '@/constants/ui';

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
      <Stack screenOptions={{ headerShown: false, animation: 'fade', animationDuration: 500, contentStyle: { backgroundColor: INK.deep } }}>
        {/* The evening has drags everywhere: no edge-swipe back. */}
        <Stack.Screen name="index" options={{ gestureEnabled: false, statusBarStyle: 'light' }} />
        <Stack.Screen name="valley" options={{ gestureEnabled: true }} />
        <Stack.Screen name="grown-ups" options={{ contentStyle: { backgroundColor: CREAM.DEFAULT } }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: INK.deep } });
