/**
 * Android: one back swipe from the screen's edge used to leave the evening at once, and testers read it as the app
 * closing (closed test, 2026-12; children drag near the edges all the time). On the evening screen the first back only
 * says how to leave; a second one within a moment does what back always did. Nothing on iOS (no system back).
 */
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { BackHandler, Platform, ToastAndroid } from 'react-native';

const AGAIN_MS = 2500;

export function useDoubleBack(message: string) {
  const last = useRef(0);
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        const now = Date.now();
        if (now - last.current < AGAIN_MS) return false;
        last.current = now;
        ToastAndroid.show(message, ToastAndroid.SHORT);
        return true;
      });
      return () => sub.remove();
    }, [message]),
  );
}
