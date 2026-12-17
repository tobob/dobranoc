/**
 * The e2e probe (DEV, `-dobranocE2E 1` only; src/story/e2e.ts): a column of tiny texts in the bottom-left corner,
 * each with testID `e2e-<field>` and the value as its text, so a Maestro flow can wait for a phase
 * (`extendedWaitUntil: visible: { id: e2e-phase, text: goodnight }`) or read the right answer
 * (`copyTextFrom: { id: e2e-answer }`). Not touchable, rendered over every screen by src/app/_layout.tsx.
 *
 * It also watches the app from the outside for the headless runner (tools/e2e/run.mjs): the music scene, the route,
 * the JS heap, and frame stalls (E2E-PERF-01: every UI frame's dt from Reanimated's frame callback, and the JS thread's
 * timer drift; a freeze is reported as `stall`, which fails the suite).
 */
import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFrameCallback, useSharedValue } from 'react-native-reanimated';

import { music } from '@/audio';
import { useLang } from '@/i18n';

import { devArg, E2E, report, useProbe, type Probe } from './e2e';

/** DEV: `-dobranocProbeHidden 1` keeps the probe working but invisible (clean review screenshots) */
const HIDDEN = devArg('dobranocProbeHidden') === '1';

const FIELDS: (keyof Probe)[] = ['phase', 'sowa', 'options', 'by', 'story', 'done', 'stage', 'step', 'answer', 'wrong', 'tries', 'glow', 'hand', 'busy', 'count', 'landed', 'ending', 'lambs', 'lit', 'litSkip', 'night', 'music', 'lang', 'screen', 'gpu', 'keep', 'date', 'perf', 'stall', 'errors', 'lastError'];

/**
 * A UI frame later than this is a freeze the child sees (animations stop). The JS thread may be busy longer while the
 * UI keeps animating (a new scene mounts: in a DEV build on the simulator 0.5–0.9 s, several times what a release
 * build takes); it counts as a freeze from JS_STALL_MS (the pick → tap freeze regression was several seconds) and is
 * logged as `jsSlow` from STALL_MS.
 */
export const STALL_MS = 500;
export const JS_STALL_MS = 1500;
/** long frame: more than this between two UI frames */
const LONG_MS = 50;
/** the first seconds after launch (bundle load, first layout) are not measured */
const WARMUP_MS = 5000;

export function E2EProbe() {
  if (!E2E) return null;
  return <ProbeView />;
}

function ProbeView() {
  const p = useProbe();
  const lang = useLang();
  const path = usePathname();
  useEffect(() => report({ lang }), [lang]);
  useEffect(() => report({ screen: path }), [path]);
  // the music scene (polled: the audio module stays free of test code)
  useEffect(() => {
    const id = setInterval(() => report({ music: music.current() }), 300);
    return () => clearInterval(id);
  }, []);
  // the JS heap (Hermes), every 10 s
  useEffect(() => {
    const h = (globalThis as unknown as { HermesInternal?: { getInstrumentedStats?: () => Record<string, number> } }).HermesInternal;
    const mb = (b: number | undefined) => (b ? Math.round(b / 1e5) / 10 : undefined);
    const sample = () => {
      const st = h?.getInstrumentedStats?.();
      // allocated = live objects after the last collection (what a leak grows); heapSize = what Hermes has reserved
      if (st) report({ heap: mb(st.js_allocatedBytes), heapSize: `${mb(st.js_heapSize)}/gc${st.js_numGCs ?? '?'}` });
    };
    sample();
    const id = setInterval(sample, 10000);
    return () => clearInterval(id);
  }, []);
  // frames on the UI thread (worklet: only counters, read from JS every second)
  const frames = useSharedValue(0);
  const long = useSharedValue(0);
  const max = useSharedValue(0);
  const worst = useSharedValue(0);
  useFrameCallback((f) => {
    const dt = f.timeSincePreviousFrame ?? 0;
    frames.set(frames.get() + 1);
    if (dt > LONG_MS) long.set(long.get() + 1);
    if (dt > max.get()) max.set(dt);
    if (dt > worst.get()) worst.set(dt);
  });
  useEffect(() => {
    const t0 = performance.now();
    let stalls = 0;
    let slow = 0;
    let last = performance.now();
    let tick = 0;
    const stall = (ms: number, where: string) => report({ stall: `${++stalls}:${Math.round(ms)}ms@${where}` });
    const id = setInterval(() => {
      const now = performance.now();
      const late = now - last - 100;
      last = now;
      if (now - t0 < WARMUP_MS) {
        worst.set(0);
        max.set(0);
        frames.set(0);
        long.set(0);
        return;
      }
      // the JS thread was blocked
      if (late > JS_STALL_MS) stall(late, 'js');
      else if (late > STALL_MS) report({ jsSlow: `${++slow}:${Math.round(late)}ms` });
      // a UI frame took too long (read and cleared once a second)
      if (++tick % 10 === 0) {
        const w = worst.get();
        worst.set(0);
        if (w > STALL_MS) stall(w, 'ui');
      }
      if (tick % 100 === 0) report({ perf: `${long.get()}/${frames.get()}/${Math.round(max.get())}ms` });
    }, 100);
    return () => clearInterval(id);
  }, [frames, long, max, worst]);
  return (
    <View pointerEvents="none" style={[styles.box, HIDDEN && { opacity: 0 }]}>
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
