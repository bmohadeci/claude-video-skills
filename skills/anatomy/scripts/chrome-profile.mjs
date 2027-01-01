// One throwaway folder per Chrome run: the profile, and inside it Chrome's own temp files (extension installs leave
// about 15 MB each there). It is deleted however the run ends, so nothing piles up in the system temp folder.
import { lstatSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// macOS: /tmp, because Chrome's socket path must stay under 104 characters
const BASE = process.platform === "darwin" ? "/tmp" : tmpdir();
const DAY = 864e5;

// maxRetries: Windows holds files for a moment after Chrome has gone
export function dropFolder(folder, maxRetries = 8) {
  try {
    rmSync(folder, { recursive: true, force: true, maxRetries, retryDelay: 250 });
  } catch {}
}

// folders of runs that were killed outright: same prefix, untouched for a day
function sweep(prefix) {
  for (const name of readdirSync(BASE)) {
    if (!name.startsWith(prefix) || !/^\w{6}$/.test(name.slice(prefix.length))) continue;
    try {
      const stat = lstatSync(join(BASE, name));
      if (stat.isDirectory() && Date.now() - stat.mtimeMs > DAY) dropFolder(join(BASE, name), 0);
    } catch {}
  }
}

export function tempProfile(prefix) {
  sweep(prefix);
  const profile = mkdtempSync(join(BASE, prefix));
  const temp = join(profile, "t");
  mkdirSync(temp);
  return { profile, env: { ...process.env, TEMP: temp, TMP: temp, TMPDIR: temp } };
}

// a crash, process.exit() or Ctrl+C must not leave Chrome or its folder behind
export function cleanOnExit(chrome, profile) {
  process.once("exit", () => {
    chrome.kill("SIGKILL");
    dropFolder(profile);
  });
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(signal, () => process.exit(130));
}

// ask Chrome to quit by itself first: a killed Chrome leaves its own temporary files behind
export async function closeChrome(chrome, port, profile) {
  const gone = new Promise((done) => (chrome.exitCode !== null || chrome.signalCode ? done() : chrome.once("exit", done)));
  const patience = new Promise((done) => setTimeout(done, 4000));
  try {
    const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(2000) })).json();
    const socket = new WebSocket(webSocketDebuggerUrl);
    socket.onerror = () => {};
    socket.onopen = () => socket.send(JSON.stringify({ id: 1, method: "Browser.close" }));
    await Promise.race([gone, patience]);
  } catch {}
  chrome.kill("SIGKILL");
  dropFolder(profile);
}
