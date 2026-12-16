#!/usr/bin/env node
/**
 * App Store screenshots (store/screenshots/<locale>/<device>/NN-<id>.jpg), in two steps:
 *
 *   node tools/store/screenshots.mjs capture --device iphone|ipad|duo --lang pl|en [scene…]
 *       boots ONE simulator of ours (iPhone 17 Pro Max 1320×2868 or iPad Pro 13" 2064×2752), launches the DEV app
 *       with launch arguments (no taps: the DEV autoplay plays, src/app/index.tsx), and takes a `simctl io screenshot`
 *       every few seconds into tools/store/.out/<device>-<lang>/<scene>/NNN.png. No `-dobranocE2E`: the probe would
 *       draw its tiny texts in a corner. The status bar is overridden (9:41, full battery). The simulator is shut down
 *       at the end. Metro must run (`npx expo start --port 8099`, or --port).
 *       Retake one moment densely: `capture … sheep --from 10 --n 14 --every 1 --retake r1` (→ <scene>-r1/). The Dynamic
 *       Island pill shows up in some simulator frames (system UI, not the app): pick frames without it.
 *   node tools/store/screenshots.mjs compose --device iphone|ipad --lang pl|en
 *       puts the frames picked in tools/store/picks.json on a calm night background with a short caption (CAPTIONS
 *       below, BRAND §3/§11: 3–5 words, Nunito 900, cream on night) through headless Chrome, at the exact App Store
 *       size, into store/screenshots/<locale>/<device>/.
 *
 * Frames are real app frames (DEV build = release code paths with -dobranocRelease 1; DEV only adds the autoplay).
 * 1.0 ships with speech bubbles (no voices): the captions never mention voices.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const BUNDLE = 'com.tobob.dobranoc';
const OUT = join(ROOT, 'tools/store/.out');
const FONTS = resolve(ROOT, '..', '..', 'sites/dobranoc-site/assets/fonts');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const argv = process.argv.slice(2);
const opt = (k, d) => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv.splice(i, 2)[1] : d;
};
const DEVICE = opt('--device', 'iphone');
const LANG = opt('--lang', 'pl');
const PORT = Number(opt('--port', 8099));
// retakes: shoot one scene densely around a moment (e.g. --from 10 --n 14 --every 1); the frames go to <scene>-<tag>
const FROM = opt('--from', undefined);
const N = opt('--n', undefined);
const EVERY = opt('--every', undefined);
const RETAKE = opt('--retake', undefined);
const [MODE, ...SCENES] = argv;

const DEVICES = {
  iphone: { name: 'Dobranoc Store iPhone', type: 'com.apple.CoreSimulator.SimDeviceType.iPhone-17-Pro-Max', w: 1320, h: 2868, dir: 'iphone-6.9' },
  ipad: { name: 'Dobranoc Store iPad', type: 'com.apple.CoreSimulator.SimDeviceType.iPad-Pro-13-inch-M5-12GB', w: 2064, h: 2752, dir: 'ipad-13' },
  // iPhone Duo, folded (the outer display, 1398x2034, one of the sizes App Store Connect takes for APP_IPHONE_DUO).
  // simctl cannot unfold the simulator (Device Hub can), so the frames are from the outer display; the composer
  // (studio/tools/store-shots) puts them on the Duo canvases. Needs the iOS 27.2 runtime for iPhone Duo.
  duo: { name: 'Dobranoc Store Duo', type: 'com.apple.CoreSimulator.SimDeviceType.iPhone-Duo', w: 1398, h: 2034, dir: 'iphone-duo', display: 'primary' },
};
const LOCALE = { pl: 'pl', en: 'en-US' };
const D = DEVICES[DEVICE];
if (!D) throw new Error(`--device iphone|ipad|duo (got ${DEVICE})`);
const DISP = D.display ? [`--display=${D.display}`] : [];

/** scenes: launch arguments, when to start shooting (s), how many frames, seconds between them */
const SCENES_ALL = {
  wake: { args: { dobranocAuto: 'choose' }, from: 2, n: 8, every: 1.5 },
  choose: { args: { dobranocAuto: 'choose' }, from: 9, n: 10, every: 2.5 },
  edyta: { args: { dobranocAnimal: 'edyta', dobranocVariant: 'blanket' }, from: 4, n: 26, every: 3 },
  hedgehog: { args: { dobranocAnimal: 'hedgehog', dobranocVariant: 'leaves' }, from: 4, n: 22, every: 3 },
  whale: { args: { dobranocAnimal: 'whale', dobranocVariant: 'bubbles' }, from: 4, n: 22, every: 3 },
  firefly: { args: { dobranocAnimal: 'firefly', dobranocVariant: 'light' }, from: 4, n: 22, every: 3 },
  sheep: { args: { dobranocEnding: 'sheep', dobranocLambs: '5' }, from: 4, n: 18, every: 2.5 },
  stars: { args: { dobranocEnding: 'stars' }, from: 4, n: 18, every: 3 },
  sky: { args: { dobranocAuto: 'goodnight' }, from: 6, n: 22, every: 3 },
  valley: { args: { dobranocScreen: 'valley', dobranocAuto: 'none', dobranocReset: '0' }, from: 4, n: 3, every: 2 },
};

/** captions per scene id (3–5 words, true to the app; no voices, no claims) */
const CAPTIONS = {
  pl: {
    wake: 'Spokojny wieczór z Panem Sową',
    choose: 'Komu dziś pomożemy zasnąć?',
    edyta: 'Kocyk dla owcy Edyty',
    hedgehog: 'Prawdziwe fakty o śnie',
    whale: 'Prawdziwe fakty o śnie',
    firefly: 'Proste zabawy jednym palcem',
    sheep: 'Liczymy owieczki z Edytą',
    stars: 'Zapalamy gwiazdki na dobranoc',
    sky: 'Wieczór, który ma koniec',
    valley: 'Dolina Snów',
  },
  en: {
    wake: 'A calm evening with Mr Owl',
    choose: 'Who shall we help sleep?',
    edyta: 'A blanket for Edyta',
    hedgehog: 'True facts about sleep',
    whale: 'True facts about sleep',
    firefly: 'Simple games for one finger',
    sheep: 'Counting sheep with Edyta',
    stars: 'Lighting stars for goodnight',
    sky: 'An evening that ends',
    valley: 'The Valley of Dreams',
  },
};

const sh = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findApp() {
  if (process.env.DOBRANOC_APP) return process.env.DOBRANOC_APP;
  const dd = join(process.env.HOME, 'Library/Developer/Xcode/DerivedData');
  for (const d of existsSync(dd) ? readdirSync(dd) : []) {
    const p = join(dd, d, 'Build/Products/Debug-iphonesimulator/Dobranoczwierzatka.app');
    if (d.startsWith('Dobranoczwierzatka-') && existsSync(p)) return p;
  }
  throw new Error('no DEV simulator build (DerivedData …/Debug-iphonesimulator/Dobranoczwierzatka.app); set DOBRANOC_APP');
}

let udid;
function boot() {
  const devs = Object.values(JSON.parse(sh('xcrun', ['simctl', 'list', 'devices', 'available', '-j'])).devices).flat();
  let d = devs.find((x) => x.name === D.name);
  if (!d) {
    d = { udid: sh('xcrun', ['simctl', 'create', D.name, D.type]).trim(), state: 'Shutdown' };
    console.log(`created ${D.name}`);
  }
  udid = d.udid;
  if (d.state !== 'Booted') sh('xcrun', ['simctl', 'boot', udid]);
  sh('xcrun', ['simctl', 'bootstatus', udid, '-b']);
  try {
    sh('xcrun', ['simctl', 'get_app_container', udid, BUNDLE]);
  } catch {
    console.log('installing the DEV app');
    sh('xcrun', ['simctl', 'install', udid, findApp()]);
  }
  sh('xcrun', ['simctl', 'ui', udid, 'appearance', 'dark']);
  sh('xcrun', ['simctl', 'spawn', udid, 'defaults', 'write', 'com.apple.Accessibility', 'ReduceMotionEnabled', '-bool', 'false']);
  sh('xcrun', ['simctl', 'status_bar', udid, 'override', '--time', '9:41', '--dataNetwork', 'wifi', '--wifiMode', 'active', '--wifiBars', '3',
    '--cellularMode', 'active', '--cellularBars', '4', '--batteryState', 'charged', '--batteryLevel', '100']);
}
const terminate = () => spawnSync('xcrun', ['simctl', 'terminate', udid, BUNDLE]);

async function capture() {
  const pick = SCENES.length ? SCENES : Object.keys(SCENES_ALL).filter((s) => s !== 'valley');
  boot();
  try {
    // warm-up: the first boot of a new simulator keeps its Apple-logo screen for a while, and the first launch makes
    // Metro build the bundle; wait until the app has drawn a non-black frame
    sh('xcrun', ['simctl', 'launch', udid, BUNDLE, '-RCT_jsLocation', `localhost:${PORT}`, '-dobranocAuto', 'none', '-dobranocLang', LANG]);
    const probe = join(OUT, 'warm.png');
    for (let i = 0; i < 40; i++) {
      await sleep(5000);
      sh('xcrun', ['simctl', 'io', udid, 'screenshot', ...DISP, probe]);
      const mean = Number(sh('magick', [probe, '-colorspace', 'Gray', '-format', '%[fx:mean]', 'info:']));
      if (mean > 0.15) break;
    }
    await sleep(5000);
    for (const id of pick) {
      const base = SCENES_ALL[id];
      if (!base) throw new Error(`unknown scene ${id} (${Object.keys(SCENES_ALL).join(' ')})`);
      const s = { ...base, from: FROM ? Number(FROM) : base.from, n: N ? Number(N) : base.n, every: EVERY ? Number(EVERY) : base.every };
      const dir = join(OUT, `${DEVICE}-${LANG}`, RETAKE ? `${id}-${RETAKE}` : id);
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      const args = {
        RCT_jsLocation: `localhost:${PORT}`,
        dobranocDate: '2026-12-10',
        dobranocReset: '1',
        dobranocRelease: '1',
        dobranocNoHMR: '1',
        dobranocLang: LANG,
        dobranocPace: '2.5',
        ...s.args,
      };
      terminate();
      sh('xcrun', ['simctl', 'launch', udid, BUNDLE, ...Object.entries(args).flatMap(([k, v]) => [`-${k}`, String(v)])]);
      const t0 = Date.now();
      for (let i = 0; i < s.n; i++) {
        const at = t0 + (s.from + i * s.every) * 1000;
        if (Date.now() < at) await sleep(at - Date.now());
        sh('xcrun', ['simctl', 'io', udid, 'screenshot', ...DISP, '--mask=ignored', join(dir, `${String(i + 1).padStart(3, '0')}.png`)]);
      }
      // a contact sheet to pick from
      const frames = readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
      sh('montage', [...frames.map((f) => join(dir, f)), '-label', '%t', '-pointsize', '18', '-fill', '#ddd', '-background', '#222',
        '-tile', DEVICE === 'ipad' ? '6x' : '8x', '-geometry', DEVICE === 'ipad' ? '300x+4+4' : '220x+4+4', `${dir}.sheet.jpg`]);
      console.log(`${id}: ${frames.length} frames → ${dir}.sheet.jpg`);
    }
  } finally {
    terminate();
    spawnSync('xcrun', ['simctl', 'status_bar', udid, 'clear']);
    spawnSync('xcrun', ['simctl', 'shutdown', udid]);
  }
}

/** one store image: night background, caption on top, the app frame with rounded corners below */
function page(frame, caption) {
  const ipad = DEVICE === 'ipad';
  const scale = ipad ? 0.8 : 0.83;
  const fw = Math.round(D.w * scale);
  const fh = Math.round(D.h * scale);
  const top = D.h - fh - (ipad ? 96 : 110);
  const radius = Math.round(fw * (ipad ? 0.035 : 0.085));
  const font = (f) => pathToFileURL(join(FONTS, f)).href;
  const size = ipad ? 112 : 104;
  return `<!doctype html><html lang="${LANG}"><head><meta charset="utf-8"><style>
@font-face{font-family:Nunito;src:url('${font('nunito-latin-wght-normal.woff2')}') format('woff2');font-weight:200 1000;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:Nunito;src:url('${font('nunito-latin-ext-wght-normal.woff2')}') format('woff2');font-weight:200 1000;unicode-range:U+0100-02AF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20CF,U+2113,U+2C60-2C7F,U+A720-A7FF}
html,body{margin:0;width:${D.w}px;height:${D.h}px;overflow:hidden}
body{position:relative;background:
  radial-gradient(ellipse 70% 38% at 78% 6%, rgba(242,155,184,.28), transparent 70%),
  radial-gradient(ellipse 80% 42% at 12% 22%, rgba(155,107,201,.35), transparent 70%),
  linear-gradient(180deg,#4F3E66 0%,#3A3152 36%,#2E2A3F 70%,#221E33 100%)}
.stars{position:absolute;inset:0;background-image:
  radial-gradient(2.4px 2.4px at 9% 7%,#FFFCF6 60%,transparent),radial-gradient(1.8px 1.8px at 23% 13%,#FBE59E 60%,transparent),
  radial-gradient(2px 2px at 41% 4%,#FFFCF6 60%,transparent),radial-gradient(2.6px 2.6px at 64% 10%,#FFFCF6 60%,transparent),
  radial-gradient(1.6px 1.6px at 83% 15%,#FBE59E 60%,transparent),radial-gradient(2.2px 2.2px at 93% 5%,#FFFCF6 60%,transparent),
  radial-gradient(1.6px 1.6px at 5% 17%,#FFFCF6 60%,transparent),radial-gradient(2px 2px at 54% 16%,#FFFCF6 50%,transparent);opacity:.85}
h1{position:absolute;left:${ipad ? 120 : 80}px;right:${ipad ? 120 : 80}px;top:0;height:${top}px;margin:0;display:flex;align-items:center;justify-content:center;
  text-align:center;font-family:Nunito,ui-rounded,sans-serif;font-weight:900;font-size:${size}px;line-height:1.12;color:#FFFCF6;letter-spacing:.2px;
  text-shadow:0 4px 24px rgba(34,30,51,.55);text-wrap:balance}
.frame{position:absolute;left:${Math.round((D.w - fw) / 2)}px;top:${top}px;width:${fw}px;height:${fh}px;border-radius:${radius}px;overflow:hidden;
  box-shadow:0 30px 90px rgba(20,16,32,.6),0 0 0 6px rgba(255,252,246,.14)}
.frame img{width:100%;height:100%;display:block}
</style></head><body><div class="stars"></div><h1>${caption}</h1><div class="frame"><img src="${pathToFileURL(frame).href}"></div></body></html>`;
}

function compose() {
  const picks = JSON.parse(readFileSync(join(ROOT, 'tools/store/picks.json'), 'utf8'))[`${DEVICE}-${LANG}`];
  if (!picks?.length) throw new Error(`no picks for ${DEVICE}-${LANG} in tools/store/picks.json`);
  const dest = join(ROOT, 'store/screenshots', LOCALE[LANG], D.dir);
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  const tmp = join(OUT, 'compose');
  mkdirSync(tmp, { recursive: true });
  picks.forEach(({ scene, frame, caption }, i) => {
    // `frame` is "NNN.png" in the scene's folder, or "<folder>/NNN.png" for a retake (e.g. "sheep-r1/012.png")
    const src = frame.startsWith('/') ? frame : frame.includes('/') ? join(OUT, `${DEVICE}-${LANG}`, frame) : join(OUT, `${DEVICE}-${LANG}`, scene, frame);
    const html = join(tmp, `${DEVICE}-${LANG}-${i}.html`);
    let frameSrc = src;
    if (DEVICE === 'ipad') {
      // iPadOS draws its window resize handle (a small grey arc) in the bottom-right corner of a multitasking app: system
      // chrome, not the app. Cover it with the patch of the app's own background just left of it.
      frameSrc = join(tmp, `${DEVICE}-${LANG}-${i}-frame.png`);
      sh('magick', [src, '(', '+clone', '-crop', `130x130+${D.w - 270}+${D.h - 130}`, '+repage', ')', '-geometry', `+${D.w - 130}+${D.h - 130}`, '-composite', frameSrc]);
    }
    writeFileSync(html, page(frameSrc, caption ?? CAPTIONS[LANG][scene]));
    const png = join(tmp, `${DEVICE}-${LANG}-${i}.png`);
    const jpg = join(dest, `${String(i + 1).padStart(2, '0')}-${scene}.jpg`);
    rmSync(png, { force: true });
    const r = spawnSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
      `--user-data-dir=${join(tmp, 'chrome-profile')}`, '--force-device-scale-factor=1', `--window-size=${D.w},${D.h}`,
      '--default-background-color=00000000', '--virtual-time-budget=3000', `--screenshot=${png}`, pathToFileURL(html).href], { encoding: 'utf8' });
    // headless Chrome sometimes exits non-zero on teardown after writing the file: the fresh file is what counts
    if (!existsSync(png)) throw new Error(`chrome failed for ${scene}: ${r.stderr.slice(-400)}`);
    // App Store: RGB without alpha; JPEG q92 keeps the gradients clean at ~1 MB (a PNG is ~5 MB)
    sh('magick', [png, '-background', '#221E33', '-alpha', 'remove', '-alpha', 'off', '-strip', '-colorspace', 'sRGB',
      '-sampling-factor', '4:4:4', '-quality', '92', jpg]);
    const size = sh('magick', ['identify', '-format', '%wx%h', jpg]);
    if (size !== `${D.w}x${D.h}`) throw new Error(`${jpg} is ${size}, wanted ${D.w}x${D.h}`);
    console.log(`${jpg} (${size})`);
  });
}

if (MODE === 'capture') await capture();
else if (MODE === 'compose') compose();
else console.log('usage: node tools/store/screenshots.mjs capture|compose --device iphone|ipad --lang pl|en [scene…]');
