#!/usr/bin/env node
/**
 * Headless e2e runner (docs/E2E.md §Harness). Runs the suites in tools/e2e/suites.mjs on ONE booted iOS simulator
 * with the DEV build, without any UI driver: it launches the app with launch arguments (xcrun simctl launch) and
 * reads the probe history the app keeps in its key-value store (src/story/e2e.ts → `dobranoc.e2e.log` in
 * Documents/SQLite/ExpoSQLiteStorage of the app container).
 *
 *   node tools/e2e/run.mjs                 all suites
 *   node tools/e2e/run.mjs var-edyta        suites whose id starts with (or matches) this
 *   node tools/e2e/run.mjs --list           list the suites
 *   options: --udid <udid> (default: env E2E_UDID, else the simulator named "Dobranoc E2E", else the booted one)
 *            --port <n> (Metro, default 8097; started here with `npx expo start --port` when it is not running)
 *
 * Needs: the DEV app installed on that simulator (`npx expo run:ios` once, or `xcrun simctl install` of
 * Debug-iphonesimulator/Dobranoczwierzatka.app), `sqlite3` (macOS has it). Screenshots and logs: tools/e2e/.out/.
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { BASE, SUITES } from './suites.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'tools/e2e/.out');
const BUNDLE = 'com.tobob.dobranoc';
const LOG_KEY = 'dobranoc.e2e.log';

const argv = process.argv.slice(2);
const opt = (k, d) => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv.splice(i, 2)[1] : d;
};
const port = Number(opt('--port', process.env.E2E_PORT ?? 8097));
let udid = opt('--udid', process.env.E2E_UDID);
const list = argv.includes('--list');
const filters = argv.filter((a) => !a.startsWith('--'));

const sh = (cmd, args, o = {}) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...o });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (list) {
  for (const s of SUITES) console.log(`${s.id.padEnd(28)} ${s.title}`);
  process.exit(0);
}

function pickDevice() {
  const devs = Object.values(JSON.parse(sh('xcrun', ['simctl', 'list', 'devices', 'available', '-j'])).devices).flat();
  if (udid) return devs.find((d) => d.udid === udid) ?? { udid, state: 'Booted', name: udid };
  return devs.find((d) => d.name === 'Dobranoc E2E') ?? devs.find((d) => d.state === 'Booted');
}

async function ensureMetro() {
  const up = async () => {
    try {
      const r = await fetch(`http://localhost:${port}/status`);
      return (await r.text()).includes('running');
    } catch {
      return false;
    }
  };
  if (await up()) return;
  console.log(`starting Metro on :${port} (log: tools/e2e/.out/metro.log)`);
  const fd = openSync(join(OUT, 'metro.log'), 'a');
  spawn('npx', ['expo', 'start', '--port', String(port)], { cwd: ROOT, detached: true, stdio: ['ignore', fd, fd], env: Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'CI')) }).unref();
  for (let i = 0; i < 90; i++) {
    if (await up()) return;
    await sleep(1000);
  }
  throw new Error(`Metro did not start on :${port}`);
}

function readLog() {
  try {
    const dir = sh('xcrun', ['simctl', 'get_app_container', udid, BUNDLE, 'data']).trim();
    const db = join(dir, 'Documents/SQLite/ExpoSQLiteStorage');
    if (!existsSync(db)) return '';
    return sh('sqlite3', ['-readonly', db, `select value from storage where key='${LOG_KEY}'`]);
  } catch {
    return '';
  }
}

function launch(args) {
  try {
    sh('xcrun', ['simctl', 'terminate', udid, BUNDLE]);
  } catch {
    // not running
  }
  const all = { RCT_jsLocation: `localhost:${port}`, dobranocE2E: '1', ...BASE, ...args };
  const flat = Object.entries(all).flatMap(([k, v]) => [`-${k}`, String(v)]);
  sh('xcrun', ['simctl', 'launch', udid, BUNDLE, ...flat]);
  return all;
}

async function runLaunch(suite, L, k) {
  const run = `${Date.now().toString(36)}${k}`;
  const all = launch({ ...L.args, dobranocRun: run });
  const deadline = Date.now() + suite.timeout * 1000;
  let started = false;
  let log = '';
  let at = 0;
  const lines = () => log.split('\n').filter(Boolean);
  while (Date.now() < deadline) {
    await sleep(1000);
    log = readLog();
    if (!started) {
      // this launch's history begins with `<ms> launch run=<run> …`
      if (new RegExp(`^\\d+ launch run=${run} `).test(log)) started = true;
      else continue;
    }
    const ls = lines();
    const err = ls.find((l) => /errors=[1-9]/.test(l));
    if (err) return { ok: false, why: `error in the app: ${ls.filter((l) => /lastError=/.test(l)).pop() ?? err}`, log, all };
    for (const f of L.forbid ?? []) {
      const bad = ls.find((l) => new RegExp(f).test(l));
      if (bad) return { ok: false, why: `forbidden ${f}: ${bad}`, log, all };
    }
    // the expectations in order
    let i = 0;
    for (const l of ls) if (i < L.expect.length && new RegExp(L.expect[i]).test(l)) i++;
    at = i;
    if (i >= L.expect.length) {
      const missing = (L.must ?? []).filter((m) => !ls.some((l) => new RegExp(m).test(l)));
      if (missing.length) return { ok: false, why: `never saw ${missing.join(', ')}`, log, all };
      return { ok: true, log, all };
    }
  }
  return { ok: false, why: started ? `timed out waiting for /${L.expect[at]}/ (launch ${k + 1})` : 'the app never started an e2e history (is the DEV build installed, Metro up?)', log, all };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const suites = SUITES.filter((s) => !filters.length || filters.some((f) => s.id === f || s.id.startsWith(f) || new RegExp(f).test(s.id)));
  if (!suites.length) throw new Error(`no suite matches ${filters.join(' ')} (see --list)`);
  const dev = pickDevice();
  if (!dev) throw new Error('no simulator: create one named "Dobranoc E2E" or pass --udid');
  udid = dev.udid;
  if (dev.state !== 'Booted') sh('xcrun', ['simctl', 'boot', udid]);
  await ensureMetro();
  console.log(`device ${dev.name} (${udid}), Metro :${port}, ${suites.length} suite(s)`);
  const results = [];
  for (const s of suites) {
    const t0 = Date.now();
    let r = { ok: true };
    for (let k = 0; k < s.launches.length && r.ok; k++) r = await runLaunch(s, s.launches[k], k);
    const secs = Math.round((Date.now() - t0) / 1000);
    const shot = join(OUT, `${s.id}.png`);
    try {
      sh('xcrun', ['simctl', 'io', udid, 'screenshot', shot]);
    } catch {
      // no screenshot
    }
    writeFileSync(join(OUT, `${s.id}.log`), `${JSON.stringify(r.all)}\n${r.log ?? ''}`);
    console.log(`${r.ok ? 'PASS' : 'FAIL'} ${s.id} (${secs} s)${r.ok ? '' : `: ${r.why}`}`);
    results.push({ id: s.id, ok: r.ok, secs, why: r.why });
  }
  try {
    sh('xcrun', ['simctl', 'terminate', udid, BUNDLE]);
  } catch {
    // gone
  }
  writeFileSync(join(OUT, 'results.json'), JSON.stringify(results, null, 2));
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed${failed.length ? `; failed: ${failed.map((f) => f.id).join(', ')}` : ''}`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(2);
});
