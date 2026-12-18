/// <reference types="jest" />
/**
 * Static checks of the source and the app config: docs/E2E.md E2E-OFF-02 (no network calls in app code), E2E-OFF-03
 * (no permissions requested, no analytics/ads/tracking SDKs) and the code half of E2E-REL-02 (every DEV launch
 * argument is read behind `__DEV__`, so a release build ignores them).
 */
// node's fs/path, typed by hand (the app has no @types/node)
interface Dirent {
  name: string;
  isDirectory(): boolean;
}
const fs = require('fs') as {
  readFileSync(p: string, enc: 'utf8'): string;
  readdirSync(p: string, o: { withFileTypes: true }): Dirent[];
  existsSync(p: string): boolean;
};
const path = require('path') as { join(...a: string[]): string; resolve(...a: string[]): string };
declare const __dirname: string;

const ROOT = path.resolve(__dirname, '../..');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');

/** app code: src/**\/*.ts(x), without the generated index and the embedded library pictures (data, not code) */
function sources(dir = 'src'): string[] {
  const out: string[] = [];
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (p === path.join('src', 'story', 'generated')) continue;
      out.push(...sources(p));
    } else if (/\.(ts|tsx|js|jsx|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
}
const SRC = sources();
/** the grown-ups area's links to pastelki.club (gate + notice), the only allowed exit from the app */
const SITE_LINKS = path.join('src', 'components', 'site-links.tsx');
/** the code without comments (`// …` lines, block comments) and without the SVG/XML namespace strings */
const code = (p: string) =>
  read(p)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/xmlns(:\w+)?=\\?"http:\/\/www\.w3\.org\/[^"\\]*\\?"/g, '');

const pkg = JSON.parse(read('package.json')) as { dependencies: Record<string, string>; devDependencies: Record<string, string> };
const app = (JSON.parse(read('app.json')) as { expo: Record<string, any> }).expo;

describe('no network in app code (E2E-OFF-02)', () => {
  it('finds the app sources', () => {
    expect(SRC.length).toBeGreaterThan(30);
  });
  it.each([
    ['fetch(', /\bfetch\s*\(/],
    ['XMLHttpRequest', /XMLHttpRequest/],
    ['WebSocket', /\bWebSocket\b/],
    ['EventSource', /\bEventSource\b/],
    ['navigator.sendBeacon', /sendBeacon/],
    ['an http(s) URL in code', /['"`]https?:\/\//],
    ['Linking.openURL (leaving the app)', /openURL\s*\(/],
    ['a remote image/sound source', /uri\s*:\s*['"`]https?:/],
  ])('no %s', (_name, re) => {
    // the one way out of the app (Bob 2026-12-17): the grown-ups area's links to our own pages on pastelki.club,
    // behind the parental gate and a "we're opening the browser" notice; checked on its own below
    const hits = SRC.filter((p) => p !== SITE_LINKS && re.test(code(p)));
    expect(hits).toEqual([]);
  });
  it("the only links out are https://pastelki.club pages and the app's own store page, opened after the notice", () => {
    const src = code(SITE_LINKS);
    const urls = src.match(/https?:\/\/[^'"`\s)]+/g) ?? [];
    expect(urls.length).toBeGreaterThan(0);
    // "Check for updates" (Bob 2026-12-18): exactly these two store pages, no tracking parameters
    const STORE = ['https://apps.apple.com/app/id6845745393', 'https://play.google.com/store/apps/details?id=com.tobob.dobranoc'];
    for (const u of urls) if (!STORE.includes(u)) expect(u).toMatch(/^https:\/\/pastelki\.club(\/|$)/);
    expect(src).toMatch(/leave(Ios|Android|Title)/);
    expect(src).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/);
  });
  it('no network or web-view packages in the dependencies', () => {
    const banned = /^(axios|ky|got|superagent|socket\.io|expo-web-browser|react-native-webview|expo-updates|expo-network|@react-native-community\/netinfo|expo-auth-session)/;
    expect(Object.keys(pkg.dependencies).filter((d) => banned.test(d))).toEqual([]);
  });
});

describe('no permissions, no tracking (E2E-OFF-03)', () => {
  it('no analytics, ads, crash reporting or tracking SDKs', () => {
    const banned =
      /(firebase|analytics|amplitude|mixpanel|segment|posthog|sentry|bugsnag|crashlytics|appsflyer|adjust|branch|facebook|fbsdk|admob|google-mobile-ads|ads|tracking-transparency|onesignal|notifications|revenuecat|purchases|iap|datadog|newrelic|instabug|smartlook|clarity)/i;
    const all = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.devDependencies)];
    expect(all.filter((d) => banned.test(d))).toEqual([]);
  });
  it('no permission-requiring Expo modules', () => {
    const banned = /^expo-(camera|location|contacts|calendar|media-library|image-picker|notifications|sensors|av|tracking-transparency|local-authentication|brightness|cellular|background-fetch|task-manager|barcode-scanner|document-picker|speech-recognition)$/;
    expect(Object.keys(pkg.dependencies).filter((d) => banned.test(d))).toEqual([]);
  });
  it('no *UsageDescription (or other permission) keys in the iOS Info.plist config', () => {
    const keys = Object.keys(app.ios?.infoPlist ?? {});
    expect(keys.filter((k) => /UsageDescription$|^NSLocation|^NSUserTracking|^UIBackgroundModes$/.test(k))).toEqual([]);
    expect(app.ios?.entitlements ?? {}).toEqual({});
  });
  it('expo-audio is set up without the microphone and without background audio', () => {
    const audio = (app.plugins as unknown[]).find((p) => Array.isArray(p) && p[0] === 'expo-audio') as [string, Record<string, boolean>] | undefined;
    expect(audio).toBeDefined();
    expect(audio![1]).toMatchObject({ microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false, enableBackgroundRecording: false });
  });
  it('the privacy manifest declares no tracking and no collected data', () => {
    const pm = app.ios?.privacyManifests;
    expect(pm?.NSPrivacyTracking).toBe(false);
    expect(pm?.NSPrivacyTrackingDomains).toEqual([]);
    expect(pm?.NSPrivacyCollectedDataTypes).toEqual([]);
  });
  it('Android: no permissions added, the dangerous ones and the advertising id blocked', () => {
    expect(app.android?.permissions ?? []).toEqual([]);
    const blocked: string[] = app.android?.blockedPermissions ?? [];
    for (const p of [
      'android.permission.RECORD_AUDIO',
      'android.permission.CAMERA',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.ACCESS_COARSE_LOCATION',
      'com.google.android.gms.permission.AD_ID',
    ])
      expect(blocked).toContain(p);
  });
  it('the generated native projects (when present locally) ask for nothing either', () => {
    const plist = path.join(ROOT, 'ios', 'Dobranoczwierzatka', 'Info.plist');
    if (fs.existsSync(plist)) expect(fs.readFileSync(plist, 'utf8').match(/<key>\w*UsageDescription<\/key>/g) ?? []).toEqual([]);
    const manifest = path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
    if (fs.existsSync(manifest)) {
      const asked = [...fs.readFileSync(manifest, 'utf8').matchAll(/<uses-permission android:name="([^"]+)"(?![^>]*tools:node="remove")/g)].map((m) => m[1]);
      // INTERNET comes with React Native (the DEV bundle, Metro); nothing in the app uses it (see the network checks above)
      expect(asked.filter((p) => !['android.permission.INTERNET', 'android.permission.MODIFY_AUDIO_SETTINGS'].includes(p!))).toEqual([]);
    }
  });
});

describe('a release build ignores the DEV launch arguments (E2E-REL-02, code)', () => {
  it('every Settings.get (NSUserDefaults launch argument) sits behind __DEV__', () => {
    const offenders: string[] = [];
    for (const p of SRC) {
      const lines = read(p).split('\n');
      lines.forEach((l: string, i: number) => {
        if (!/Settings\.get\(/.test(l)) return;
        const near = lines.slice(Math.max(0, i - 3), i + 1).join('\n');
        if (!/__DEV__/.test(near)) offenders.push(`${p}:${i + 1}`);
      });
    }
    expect(offenders).toEqual([]);
  });
  it('devArg (src/story/e2e.ts) returns nothing outside DEV', () => {
    expect(read('src/story/e2e.ts')).toMatch(/export function devArg[\s\S]{0,120}if \(!__DEV__ \|\| Platform\.OS !== 'ios'\) return undefined;/);
  });
  it('the DEV deep-link parameters (dobranoc://?auto=…) are read only in DEV', () => {
    expect(read('src/app/index.tsx')).toMatch(/const dev = useMemo<DevStart \| undefined>\(\(\) => \{\s*if \(!__DEV__\) return undefined;/);
  });
  it('with __DEV__ false the hooks are off (no probe, no fast waits, no fixed flock, no fixed date)', () => {
    (globalThis as { __DEV__?: boolean }).__DEV__ = false;
    try {
      jest.isolateModules(() => {
        const realDate = Date;
        const e2e = require('@/story/e2e') as typeof import('@/story/e2e');
        expect(e2e.devArg('dobranocE2E')).toBeUndefined();
        expect(e2e.E2E).toBe(false);
        expect(e2e.FAST).toBe(1);
        expect(e2e.DEV_LAMBS).toBeUndefined();
        expect(e2e.DEV_NO_DEVTOOLS).toBe(false);
        expect(e2e.DEV_DATE).toBeUndefined();
        expect(globalThis.Date).toBe(realDate);
        const rel = require('@/story/release') as typeof import('@/story/release');
        expect(rel.RELEASE_ONLY).toBe(true);
      });
    } finally {
      (globalThis as { __DEV__?: boolean }).__DEV__ = true;
    }
  });
});
