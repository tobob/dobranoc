#!/usr/bin/env node
/**
 * Frames for visual review (docs/E2E.md, code S): E2E-VAR-35 (every release story at a child's pace, a frame every
 * 2.5 s, one contact sheet per story), E2E-LAYOUT-0x (the main screens on other devices) and E2E-A11Y-01/03 (Reduce
 * Motion, large text). No UI driver: the DEV app is launched with launch arguments and the DEV autoplay plays; the
 * runner follows the probe history in the app's key-value store (src/story/e2e.ts) and takes `simctl io screenshot`s.
 *
 *   node tools/e2e/shots.mjs var [filter…]        release stories (all 33, or ids starting with a filter: edyta cat.ears)
 *   node tools/e2e/shots.mjs screens              sunset, choice, one story per mechanic, both endings, goodnight
 *   node tools/e2e/shots.mjs grownups             the grown-ups screen (and the gate) — for large text / small screens
 *   node tools/e2e/shots.mjs resheet [filter…]    cut frames and sheets again from the kept videos (same options/tag)
 *   options:
 *     --type "iPhone SE (3rd generation)"   device type of the simulator (default "iPhone 17 Pro")
 *     --name "Dobranoc Shots SE"            the simulator's name (created when missing; default "Dobranoc Shots")
 *     --tag se                              output subfolder (default: derived from the name)
 *     --port 8099                           Metro (started here when not running)
 *     --pace 2.5 --every 2.5 --fast 1       autoplay pace, seconds between frames, story waits speed-up
 *     --lang pl|en                          app language
 *     --reduce-motion                       switch Reduce Motion on (simulator accessibility defaults) for the run
 *     --text XXL                            Dynamic Type size (simctl ui content_size: extra-small … accessibility-extra-extra-extra-large)
 *     --landscape                           turn the simulator to landscape first (a tiny XCUITest built here once with
 *                                           xcodegen: XCUIDevice.orientation — simctl cannot rotate, Simulator.app is missing)
 *     --lag 30                              seconds to keep recording after the end (simctl's encoder runs behind on a busy Mac)
 *     --keep-video                          keep run.mp4 next to the frames (big: ~0.5 GB a story; needed for `resheet`)
 *     --keep                                leave the simulator booted at the end
 *     --display primary                     which screen to record on a multi-display simulator (iPhone Duo: primary =
 *                                           the outer display, folded; simctl cannot unfold it, Device Hub can)
 *
 * Output: tools/e2e/.out/shots/<tag>/<run>/NNN.png (+ probe.log) and tools/e2e/.out/shots/<tag>/<run>.sheet.jpg
 * (ImageMagick `montage`). Only one simulator of ours at a time; it is shut down at the end unless --keep.
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const BUNDLE = 'com.tobob.dobranoc';
const LOG_KEY = 'dobranoc.e2e.log';
const APP = process.env.DOBRANOC_APP ?? findApp();

const argv = process.argv.slice(2);
const opt = (k, d) => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv.splice(i, 2)[1] : d;
};
const flag = (k) => {
  const i = argv.indexOf(k);
  return i >= 0 ? (argv.splice(i, 1), true) : false;
};
const TYPE = opt('--type', 'iPhone 17 Pro');
const NAME = opt('--name', 'Dobranoc Shots');
const TAG = opt('--tag', undefined);
const PORT = Number(opt('--port', 8099));
const PACE = opt('--pace', '2.5');
const EVERY = Number(opt('--every', 2.5));
const FAST = opt('--fast', '1');
const LANG = opt('--lang', 'pl');
const TEXT = opt('--text', undefined);
const REDUCE = flag('--reduce-motion');
const KEEP = flag('--keep');
const LANDSCAPE = flag('--landscape');
const LAG = Number(opt('--lag', 30));
const KEEP_VIDEO = flag('--keep-video');
const DISPLAY = opt('--display', undefined);
const DISP = DISPLAY ? [`--display=${DISPLAY}`] : [];
const [MODE = 'var', ...FILTERS] = argv;
const OUT = join(ROOT, 'tools/e2e/.out/shots', TAG ?? ((NAME.replace(/^Dobranoc Shots ?/, '').toLowerCase().replace(/\W+/g, '-') || 'iphone') + (LANDSCAPE ? '-landscape' : '')));

const sh = (cmd, args, o = {}) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...o });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findApp() {
  const dd = join(process.env.HOME, 'Library/Developer/Xcode/DerivedData');
  for (const d of existsSync(dd) ? readdirSync(dd) : []) {
    const p = join(dd, d, 'Build/Products/Debug-iphonesimulator/Dobranoczwierzatka.app');
    if (d.startsWith('Dobranoczwierzatka-') && existsSync(p)) return p;
  }
  return undefined;
}

// ── the simulator ───────────────────────────────────────────────────────────────────────────────────────────────
let udid;
function device() {
  const devs = Object.values(JSON.parse(sh('xcrun', ['simctl', 'list', 'devices', 'available', '-j'])).devices).flat();
  let d = devs.find((x) => x.name === NAME);
  if (!d) {
    const types = JSON.parse(sh('xcrun', ['simctl', 'list', 'devicetypes', '-j'])).devicetypes;
    const t = types.find((x) => x.name === TYPE);
    if (!t) throw new Error(`no device type "${TYPE}"`);
    const id = sh('xcrun', ['simctl', 'create', NAME, t.identifier]).trim();
    d = { udid: id, name: NAME, state: 'Shutdown' };
    console.log(`created ${NAME} (${TYPE})`);
  }
  return d;
}
function boot(d) {
  udid = d.udid;
  if (d.state !== 'Booted') sh('xcrun', ['simctl', 'boot', udid]);
  sh('xcrun', ['simctl', 'bootstatus', udid, '-b']);
  let installed = true;
  try {
    sh('xcrun', ['simctl', 'get_app_container', udid, BUNDLE]);
  } catch {
    installed = false;
  }
  if (!installed) {
    if (!APP) throw new Error('no DEV app build found (DerivedData …/Debug-iphonesimulator/Dobranoczwierzatka.app); set DOBRANOC_APP');
    console.log(`installing ${APP}`);
    sh('xcrun', ['simctl', 'install', udid, APP]);
  }
  sh('xcrun', ['simctl', 'ui', udid, 'appearance', 'dark']);
  // Reduce Motion: the accessibility default the system reads (no simctl ui option for it); the app reads it at launch
  sh('xcrun', ['simctl', 'spawn', udid, 'defaults', 'write', 'com.apple.Accessibility', 'ReduceMotionEnabled', '-bool', REDUCE ? 'true' : 'false']);
  if (TEXT) sh('xcrun', ['simctl', 'ui', udid, 'content_size', TEXT]);
  // always set: the orientation stays as the last run left it
  rotate(LANDSCAPE ? 'landscapeLeft' : 'portrait');
}
// ── rotation: simctl has no orientation command, so a one-test UI-testing bundle sets XCUIDevice.orientation ──────
const ROT = join(ROOT, 'tools/e2e/.out/rotator');
function rotatorRun() {
  const products = join(ROT, 'dd/Build/Products');
  const find = () => (existsSync(products) ? readdirSync(products).find((f) => f.endsWith('.xctestrun')) : undefined);
  if (!find()) {
    mkdirSync(join(ROT, 'Host'), { recursive: true });
    mkdirSync(join(ROT, 'UITests'), { recursive: true });
    writeFileSync(
      join(ROT, 'project.yml'),
      `name: Rotator
options:
  bundleIdPrefix: com.tobob.rotator
  deploymentTarget:
    iOS: "17.0"
targets:
  RotHost:
    type: application
    platform: iOS
    sources: [Host]
    info:
      path: Host/Info.plist
      properties:
        UILaunchScreen: {}
    settings:
      CODE_SIGNING_ALLOWED: NO
  RotUITests:
    type: bundle.ui-testing
    platform: iOS
    sources: [UITests]
    dependencies:
      - target: RotHost
    settings:
      TEST_TARGET_NAME: RotHost
      CODE_SIGNING_ALLOWED: NO
      GENERATE_INFOPLIST_FILE: YES
`,
    );
    writeFileSync(join(ROT, 'Host/App.swift'), 'import SwiftUI\n@main struct RotHostApp: App { var body: some Scene { WindowGroup { Text("rotator") } } }\n');
    writeFileSync(
      join(ROT, 'UITests/Rotate.swift'),
      `import XCTest
final class Rotate: XCTestCase {
  func testRotate() {
    let env = ProcessInfo.processInfo.environment
    let o: UIDeviceOrientation = env["ROT"] == "portrait" ? .portrait : env["ROT"] == "landscapeRight" ? .landscapeRight : .landscapeLeft
    if let b = env["ROT_BUNDLE"], !b.isEmpty { XCUIApplication(bundleIdentifier: b).activate() }
    XCUIDevice.shared.orientation = o
    sleep(1)
  }
}
`,
    );
    console.log('building the rotator (xcodegen + xcodebuild build-for-testing, once)');
    sh('xcodegen', ['generate', '-q'], { cwd: ROT });
    sh('xcodebuild', ['-project', 'Rotator.xcodeproj', '-scheme', 'RotHost', '-sdk', 'iphonesimulator', '-destination', 'generic/platform=iOS Simulator', '-derivedDataPath', 'dd', 'build-for-testing', 'CODE_SIGNING_ALLOWED=NO'], { cwd: ROT, maxBuffer: 1 << 28 });
  }
  return join(products, find());
}
/** turn the simulator (portrait | landscapeLeft | landscapeRight); the app, when running, follows */
function rotate(to) {
  sh('xcodebuild', ['test-without-building', '-xctestrun', rotatorRun(), '-destination', `id=${udid}`], {
    env: { ...process.env, TEST_RUNNER_ROT: to, TEST_RUNNER_ROT_BUNDLE: '' },
    maxBuffer: 1 << 28,
  });
}

function shutdown() {
  if (!udid) return;
  try {
    if (TEXT) sh('xcrun', ['simctl', 'ui', udid, 'content_size', 'large']);
    if (REDUCE) sh('xcrun', ['simctl', 'spawn', udid, 'defaults', 'write', 'com.apple.Accessibility', 'ReduceMotionEnabled', '-bool', 'false']);
    if (LANDSCAPE) rotate('portrait');
  } catch {
    // best effort
  }
  if (!KEEP) sh('xcrun', ['simctl', 'shutdown', udid]);
}

async function ensureMetro() {
  const up = async () => {
    try {
      const r = await fetch(`http://localhost:${PORT}/status`);
      return (await r.text()).includes('running');
    } catch {
      return false;
    }
  };
  if (await up()) return;
  mkdirSync(OUT, { recursive: true });
  console.log(`starting Metro on :${PORT} (log: ${join(OUT, 'metro.log')})`);
  const fd = openSync(join(OUT, 'metro.log'), 'a');
  spawn('npx', ['expo', 'start', '--port', String(PORT)], { cwd: ROOT, detached: true, stdio: ['ignore', fd, fd], env: Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'CI')) }).unref();
  for (let i = 0; i < 120; i++) {
    if (await up()) return;
    await sleep(1000);
  }
  throw new Error(`Metro did not start on :${PORT}`);
}

// ── the app ─────────────────────────────────────────────────────────────────────────────────────────────────────
const sqlStr = (v) => `'${String(v).replace(/'/g, "''")}'`;
let dbPath;
function readLog() {
  try {
    // the data container stays put while the app is installed: look it up once
    dbPath ??= join(sh('xcrun', ['simctl', 'get_app_container', udid, BUNDLE, 'data']).trim(), 'Documents/SQLite/ExpoSQLiteStorage');
    const db = dbPath;
    if (!existsSync(db)) return '';
    return sh('sqlite3', ['-readonly', db, `select value from storage where key=${sqlStr(LOG_KEY)}`]);
  } catch {
    return '';
  }
}
const terminate = () => {
  try {
    sh('xcrun', ['simctl', 'terminate', udid, BUNDLE]);
  } catch {
    // not running
  }
};
function launch(args) {
  const every = {
    RCT_jsLocation: `localhost:${PORT}`,
    dobranocE2E: '1',
    dobranocDate: '2026-12-10',
    dobranocReset: '1',
    dobranocRelease: '1',
    dobranocNoHMR: '1',
    dobranocLang: LANG,
    dobranocPace: PACE,
    dobranocFast: FAST,
    ...args,
  };
  terminate();
  sh('xcrun', ['simctl', 'launch', udid, BUNDLE, ...Object.entries(every).flatMap(([k, v]) => [`-${k}`, String(v)])]);
  return every;
}

/**
 * one run: launch, a frame every EVERY seconds until `done(lines)` says so (then `tail` more frames) or the timeout;
 * then the contact sheet
 */
async function shoot(id, args, { done, timeout = 360, tail = 2 } = {}) {
  const dir = join(OUT, id);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const run = Date.now().toString(36);
  // the screen is recorded as a video and cut into frames afterwards: a screenshot every 2.5 s cannot keep up on a
  // busy Mac (each `simctl io screenshot` takes seconds), a recording keeps the real timing
  const video = join(dir, 'run.mp4');
  const rec = spawn('xcrun', ['simctl', 'io', udid, 'recordVideo', ...DISP, '--codec=h264', '--force', video], { stdio: 'ignore' });
  await sleep(500);
  const recAt = Date.now();
  const all = launch({ ...args, dobranocRun: run });
  const t0 = Date.now();
  let started = false;
  let endAt = 0;
  let log = '';
  while (Date.now() - t0 < timeout * 1000) {
    await sleep(2000);
    log = readLog();
    if (!started && new RegExp(`launch run=${run} `).test(log)) started = true;
    const lines = started ? log.split('\n').filter(Boolean) : [];
    if (!endAt && started && done(lines)) endAt = Date.now() + (tail * EVERY + LAG) * 1000;
    if (endAt && Date.now() >= endAt) break;
  }
  const finished = !!endAt;
  // a real screenshot of the end, as the sheet's last tile: the recording can stall on a busy Mac (the last frames
  // repeat), and this shows what the screen really was
  try {
    sh('xcrun', ['simctl', 'io', udid, 'screenshot', ...DISP, join(dir, 'zz-end.png')]);
    sh('magick', [join(dir, 'zz-end.png'), '-resize', LANDSCAPE ? '900x' : 'x900', join(dir, 'zz-end.png')]);
  } catch {
    // no screenshot
  }
  const wall = (Date.now() - recAt) / 1000;
  await new Promise((r) => {
    rec.once('exit', r);
    rec.kill('SIGINT');
    setTimeout(r, 15000);
  });
  cutFrames(dir);
  writeFileSync(join(dir, 'probe.log'), `${JSON.stringify(all)}\n${log}`);
  const errors = /errors=[1-9]/.test(log) ? (log.match(/lastError=.*/g) ?? ['errors>0']).pop() : '';
  const n = readdirSync(dir).filter((f) => /^\d+\.png$/.test(f)).length;
  let dur = 0;
  try {
    dur = Number(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]));
  } catch {
    // no video
  }
  // the end of the story is in the video only when the encoder caught up (it drops what it had not written yet)
  const short = dur && finished && dur < wall - (tail * EVERY + LAG) ? `  SHORT VIDEO ${Math.round(dur)} s of ${Math.round(wall)} s (raise --lag)` : '';
  const sheet = contactSheet(dir, id);
  if (!KEEP_VIDEO) rmSync(video, { force: true });
  const secs = Math.round((Date.now() - t0) / 1000);
  console.log(`${finished ? 'done' : 'TIMEOUT'} ${id}: ${n} frames, ${secs} s → ${sheet}${errors ? `  ERRORS: ${errors}` : ''}${short}`);
  return { id, frames: n, secs, sheet, finished, errors, short: !!short };
}

/**
 * the video's frames, one every EVERY seconds (ffmpeg applies the recording's rotation, so a landscape run comes out
 * landscape); the longer side is scaled to 900 px
 */
function cutFrames(dir) {
  const video = join(dir, 'run.mp4');
  for (const f of readdirSync(dir)) if (/^\d+\.png$/.test(f)) rmSync(join(dir, f));
  try {
    sh('ffmpeg', ['-loglevel', 'error', '-y', '-i', video, '-vf', `fps=1/${EVERY},scale='if(gt(iw,ih),900,-2)':'if(gt(iw,ih),-2,900)'`, join(dir, '%03d.png')]);
  } catch (e) {
    console.log(`  no frames from the video: ${String(e.message ?? e).slice(0, 200)}`);
  }
}

function contactSheet(dir, id) {
  const frames = readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
  if (!frames.length) return '';
  const out = join(OUT, `${id}.sheet.jpg`);
  const portrait = sh('magick', ['identify', '-format', '%w %h', join(dir, frames[0])]).split(' ').map(Number);
  const wide = portrait[0] > portrait[1];
  const cols = wide ? 5 : 8;
  const tile = wide ? '360x' : '230x';
  sh('montage', [
    ...frames.map((f) => join(dir, f)),
    '-label',
    `%t × ${EVERY}s`,
    '-pointsize',
    '14',
    '-fill',
    '#ddd',
    '-background',
    '#222',
    '-tile',
    `${cols}x`,
    '-geometry',
    `${tile}+4+4`,
    '-title',
    `${id}  ${OUT.split('/').pop()}  pace ${PACE}`,
    '-quality',
    '82',
    out,
  ]);
  return out;
}

// ── the runs ────────────────────────────────────────────────────────────────────────────────────────────────────
const release = JSON.parse(readFileSync(join(ROOT, 'content/release-1.0.json'), 'utf8')).animals;
const VARIANTS = Object.entries(release).flatMap(([a, vs]) => vs.map((v) => `${a}.${v}`));
const phaseIs = (re) => (lines) => lines.some((l) => re.test(l));

async function main() {
  if (MODE === 'resheet') {
    // cut the frames and the sheets again from the kept videos (no simulator)
    for (const d of readdirSync(OUT, { withFileTypes: true }))
      if (d.isDirectory() && existsSync(join(OUT, d.name, 'run.mp4')) && (!FILTERS.length || FILTERS.some((f) => d.name.startsWith(f)))) {
        cutFrames(join(OUT, d.name));
        console.log(contactSheet(join(OUT, d.name), d.name));
      }
    return;
  }
  if (!['var', 'screens', 'grownups'].includes(MODE)) throw new Error(`unknown mode ${MODE} (var | screens | grownups | resheet)`);
  mkdirSync(OUT, { recursive: true });
  const d = device();
  boot(d);
  await ensureMetro();
  console.log(`${NAME} (${udid}) Metro :${PORT}, mode ${MODE}${REDUCE ? ', Reduce Motion' : ''}${TEXT ? `, text ${TEXT}` : ''}`);
  const results = [];
  try {
    if (MODE === 'var') {
      const pick = VARIANTS.filter((v) => !FILTERS.length || FILTERS.some((f) => v === f || v.startsWith(f)));
      for (const v of pick) {
        const [a, variant] = v.split('.');
        results.push(await shoot(`var-${v}`, { dobranocAnimal: a, dobranocVariant: variant }, { done: phaseIs(new RegExp(`\\bby=${a}\\b`)) }));
      }
    } else if (MODE === 'screens') {
      const runs = [
        ['sunset', { dobranocAuto: 'none' }, { done: () => true, tail: 4, timeout: 30 }],
        ['choose', { dobranocAuto: 'choose' }, { done: phaseIs(/phase=choose/), tail: 3, timeout: 60 }],
        // one story per mechanic family: choose+tuck+stroke+lights, hide+count, match, touch, sort, find, count aloft
        ['story-edyta.blanket', { dobranocAnimal: 'edyta', dobranocVariant: 'blanket' }, { done: phaseIs(/stage=finished/), tail: 1 }],
        ['story-cat.ears', { dobranocAnimal: 'cat', dobranocVariant: 'ears' }, { done: phaseIs(/stage=finished/), tail: 1 }],
        ['story-horse.foal', { dobranocAnimal: 'horse', dobranocVariant: 'foal' }, { done: phaseIs(/stage=finished/), tail: 1 }],
        ['story-firefly.daynight', { dobranocAnimal: 'firefly', dobranocVariant: 'daynight' }, { done: phaseIs(/stage=finished/), tail: 1 }],
        ['story-kangaroo.skoki', { dobranocAnimal: 'kangaroo', dobranocVariant: 'skoki' }, { done: phaseIs(/stage=finished/), tail: 1 }],
        ['ending-sheep', { dobranocEnding: 'sheep', dobranocLambs: '5' }, { done: phaseIs(/phase=goodnight/), tail: 2 }],
        ['ending-stars', { dobranocEnding: 'stars' }, { done: phaseIs(/phase=goodnight/), tail: 2 }],
        ['goodnight', { dobranocAuto: 'goodnight', dobranocFast: '6' }, { done: phaseIs(/night=dim/), tail: 2, timeout: 120 }],
        ['grownups', { dobranocScreen: 'grown-ups', dobranocAuto: 'none' }, { done: () => true, tail: 3, timeout: 30 }],
      ];
      for (const [id, args, o] of runs) if (!FILTERS.length || FILTERS.some((f) => id.startsWith(f))) results.push(await shoot(id, args, o));
    } else {
      results.push(await shoot('grownups', { dobranocScreen: 'grown-ups', dobranocAuto: 'none' }, { done: () => true, tail: 3, timeout: 30 }));
    }
  } finally {
    terminate();
    writeFileSync(join(OUT, `${MODE}.results.json`), JSON.stringify(results, null, 2));
    shutdown();
  }
  const bad = results.filter((r) => !r.finished || r.errors || r.short);
  console.log(`\n${results.length - bad.length}/${results.length} runs finished cleanly; sheets in ${OUT}`);
}

main().catch((e) => {
  console.error(e.message ?? e);
  shutdown();
  process.exit(2);
});
