import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Platform, Settings } from 'react-native';

import { EveningScreen, type DevStart } from '@/story/EveningScreen';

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
 *   add `-dobranocLang pl` to any of them to force the language
 * (`-dobranocAuto none` with an animal: open it without auto-play; `-dobranocAuto full` = the old Edyta prototype)
 * or the same as a link: dobranoc://?auto=evening, dobranoc://?devAnimal=edyta&variant=blanket.
 */
export default function Evening() {
  const params = useLocalSearchParams<{ auto?: string; devAnimal?: string; variant?: string; ending?: string; animal?: string }>();
  const dev = useMemo<DevStart | undefined>(() => {
    if (!__DEV__) return undefined;
    const arg = (k: string) => (Platform.OS === 'ios' ? (Settings.get(k) as string | undefined) : undefined);
    let auto = params.auto ?? arg('dobranocAuto');
    let animal = params.devAnimal ?? arg('dobranocAnimal');
    let variant = params.variant ?? arg('dobranocVariant');
    const ending = params.ending ?? arg('dobranocEnding');
    const nightArg = Number(arg('dobranocNight'));
    if (auto === 'full' || auto === 'pick') [auto, animal, variant] = ['story', 'edyta', 'blanket'];
    const out: DevStart = {
      auto: auto === 'evening' || auto === 'choose' || auto === 'goodnight' ? auto : (animal || ending) && auto !== 'none' ? 'story' : null,
      animal: animal || undefined,
      variant: variant || undefined,
      ending: ending === 'sheep' || ending === 'stars' ? ending : undefined,
      night: nightArg >= 0 && nightArg <= 1 && arg('dobranocNight') != null ? nightArg : undefined,
    };
    return out.auto || out.animal || out.ending || out.night != null ? out : undefined;
  }, [params.auto, params.devAnimal, params.variant, params.ending]);
  useEffect(() => {
    if (!__DEV__ || Platform.OS !== 'ios') return;
    const screen = Settings.get('dobranocScreen') as string | undefined;
    if (screen === 'valley' || screen === 'grown-ups') setTimeout(() => router.push(`/${screen}`), 600);
  }, []);
  return <EveningScreen key={dev ? JSON.stringify(dev) : 'child'} dev={dev} wish={params.animal} />;
}
