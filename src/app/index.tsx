import { useLocalSearchParams } from 'expo-router';
import { Platform, Settings } from 'react-native';

import { EdytaBlanketScene } from '@/scenes/edyta-blanket/EdytaBlanketScene';

/**
 * Prototype: the evening is one scene for now — „Edyta pod kocykiem” (docs/CONCEPT.md, screen 3a).
 * DEV only (no effect in release): the scene plays by itself for simulator screenshots, from a launch argument
 *   xcrun simctl launch <udid> com.tobob.dobranoc -dobranocAuto full      (or: pick)
 * or a link `dobranoc://?auto=full` (iOS asks to confirm a link from simctl).
 */
export default function Evening() {
  const { auto } = useLocalSearchParams<{ auto?: string }>();
  const arg = __DEV__ && Platform.OS === 'ios' ? (Settings.get('dobranocAuto') as string | undefined) : undefined;
  const want = auto ?? arg;
  const play = __DEV__ && (want === 'pick' || want === 'full') ? want : undefined;
  return <EdytaBlanketScene key={play ?? 'child'} autoPlay={play} />;
}
