import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { LogBox, Platform, Settings, TurboModuleRegistry } from 'react-native';

import { EveningScreen, type DevStart } from '@/story/EveningScreen';

/** a render error in the evening: the calm night with the lullaby and a quiet "try again" (src/story/CalmError.tsx) */
export { CalmError as ErrorBoundary } from '@/story/CalmError';

/**
 * The evening (src/story/EveningScreen.tsx). `?animal=<id>` is a wish from the valley map (meet this one next).
 *
 * DEV only (no effect in release): play by itself for simulator screenshots — there is no automated tapping —
 * from launch arguments
 *   xcrun simctl launch <udid> com.tobob.dobranoc -dobranocAuto evening              # the whole evening
 *   xcrun simctl launch <udid> com.tobob.dobranoc -dobranocAuto choose               # wake the owl, stop at the choice
 *   xcrun simctl launch <udid> com.tobob.dobranoc -dobranocAnimal edyta -dobranocVariant blanket   # one story, auto
 *   xcrun simctl launch <udid> com.tobob.dobranoc -dobranocEnding stars              # an ending (sheep | stars)
 *   xcrun simctl launch <udid> com.tobob.dobranoc -dobranocAuto goodnight           # straight to the goodnight sky
 *   add `-dobranocNight 0.7` to start the sky that dark, `-dobranocTilt sweep` to fake a slow tilt (no sensor)
 *   xcrun simctl launch <udid> com.tobob.dobranoc -dobranocScreen valley              # or grown-ups (gate skipped)
 *   add `-dobranocLang pl` to any of them to force the language, `-dobranocRelease 1` to play only the release set
 *   (src/story/release.ts), `-dobranocAnimals 4` for that many animals tonight, `-dobranocPace 2.5` for a child's pace
 *   in the autoplay and `-dobranocNoHMR 1` to switch hot reloading off for a long timing run (EveningScreen
 *   logs `[dobranoc timing]` at the end of an auto-played evening; edits elsewhere would otherwise reload it)
 *   `-dobranocScroll end` with `-dobranocScreen grown-ups` scrolls to the last cards; `-dobranocCrash 1` shows the calm
 *   error screen (the route's ErrorBoundary)
 * (`-dobranocAuto none` with an animal: open it without auto-play; `-dobranocAuto full` = the old Edyta prototype)
 * or the same as a link: dobranoc://?auto=evening, dobranoc://?devAnimal=edyta&variant=blanket.
 * Test hooks for the e2e suites (fixed date, reset, faster waits, the probe): src/story/e2e.ts, docs/E2E.md.
 */
export default function Evening() {
  // DEV only: `-dobranocCrash 1` throws here, to see the calm error screen (src/story/CalmError.tsx) as a release build
  // shows it (LogBox off, it would cover it); never in release
  if (__DEV__ && Platform.OS === 'ios' && Settings.get('dobranocCrash') === '1') {
    LogBox.uninstall();
    throw new Error('DEV: -dobranocCrash 1');
  }
  const params = useLocalSearchParams<{ auto?: string; devAnimal?: string; variant?: string; ending?: string; animal?: string }>();
  const dev = useMemo<DevStart | undefined>(() => {
    if (!__DEV__) return undefined;
    const arg = (k: string) => (Platform.OS === 'ios' ? (Settings.get(k) as string | undefined) : undefined);
    let auto = params.auto ?? arg('dobranocAuto');
    let animal = params.devAnimal ?? arg('dobranocAnimal');
    let variant = params.variant ?? arg('dobranocVariant');
    const ending = params.ending ?? arg('dobranocEnding');
    const nightArg = Number(arg('dobranocNight'));
    const animalsArg = Number(arg('dobranocAnimals'));
    if (auto === 'full' || auto === 'pick') [auto, animal, variant] = ['story', 'edyta', 'blanket'];
    const out: DevStart = {
      auto: auto === 'evening' || auto === 'choose' || auto === 'goodnight' ? auto : (animal || ending) && auto !== 'none' ? 'story' : null,
      animal: animal || undefined,
      variant: variant || undefined,
      ending: ending === 'sheep' || ending === 'stars' ? ending : undefined,
      night: nightArg >= 0 && nightArg <= 1 && arg('dobranocNight') != null ? nightArg : undefined,
      animals: animalsArg >= 1 && animalsArg <= 10 ? animalsArg : undefined,
    };
    return out.auto || out.animal || out.ending || out.night != null ? out : undefined;
  }, [params.auto, params.devAnimal, params.variant, params.ending]);
  useEffect(() => {
    if (!__DEV__ || Platform.OS !== 'ios') return;
    if (Settings.get('dobranocNoHMR') === '1') TurboModuleRegistry.get<{ setHotLoadingEnabled: (on: boolean) => void } & import('react-native').TurboModule>('DevSettings')?.setHotLoadingEnabled(false);
    const screen = Settings.get('dobranocScreen') as string | undefined;
    if (screen === 'valley' || screen === 'grown-ups') setTimeout(() => router.push(`/${screen}`), 600);
  }, []);
  return <EveningScreen key={dev ? JSON.stringify(dev) : 'child'} dev={dev} wish={params.animal} />;
}
