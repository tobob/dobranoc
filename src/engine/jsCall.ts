/**
 * Calls from a worklet (gesture callbacks, animated reactions) back to the JS thread that never keep a screen alive
 * (E2E-STAB-03, 2026-12-10).
 *
 * `scheduleOnRN(fn)` inside a worklet makes `fn` a remote function: native code holds `fn` strongly for as long as the
 * worklet's serialized copy lives, and that copy lives as long as the worklet object itself (react-native-worklets keeps
 * it in a WeakMap keyed by the worklet). When `fn` is a component's own closure, it sees the component's scope, which
 * holds the gesture config, which holds the worklet: a cycle through a native root that no garbage collection can
 * break. Every card, light and stroke area ever shown stayed in memory with its shared values and the whole stage
 * behind it (the soak test: +35 MB of JS heap per evening, 170 cards an evening never freed).
 *
 * Instead the worklet calls one module-level dispatcher with a small number, `scheduleOnRN(callJs, id, …args)`, and
 * the component registers its handler under that number while it is mounted (`useJsCall`). The dispatcher only sees
 * this module, so nothing per screen is ever held by native code.
 */
import { useEffect, useRef, useState } from 'react';

const handlers = new Map<number, (...args: unknown[]) => void>();
let next = 1;

/** the dispatcher a worklet schedules on the JS thread: `scheduleOnRN(callJs, id, …args)`; a no-op after unmount */
export function callJs(id: number, ...args: unknown[]): void {
  handlers.get(id)?.(...args);
}

/**
 * A number for `callJs` that runs the latest `fn` while the component is mounted. Use it in place of a component
 * closure inside a worklet: `const tapId = useJsCall(tapped)` … `onActivate: () => scheduleOnRN(callJs, tapId)`.
 */
export function useJsCall<A extends unknown[]>(fn: (...args: A) => void): number {
  const [id] = useState(() => next++);
  const latest = useRef(fn);
  useEffect(() => {
    latest.current = fn;
  });
  useEffect(() => {
    handlers.set(id, (...args: unknown[]) => latest.current(...(args as A)));
    return () => {
      handlers.delete(id);
    };
  }, [id]);
  return id;
}
