// Renders scene.html into the home page hero video (public/hero/*). No AI tools: the scene is
// HTML/CSS/SVG, stepped frame by frame in headless Chrome and encoded with ffmpeg.
//
//   node scripts/hero-video/render.mjs            full video (public/hero/hero.*)
//   node scripts/hero-video/render.mjs --rtl      Urdu version, cards on the left (public/hero/hero-rtl.*)
//   node scripts/hero-video/render.mjs --preview  4 still frames in scripts/hero-video/preview/
//
// Needs Google Chrome and ffmpeg (on PATH, or set CHROME / FFMPEG).
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const FPS = 30;
const preview = process.argv.includes("--preview");
const rtl = process.argv.includes("--rtl");
const name = rtl ? "hero-rtl" : "hero";

const port = 9200 + Math.floor(Math.random() * 500);
const profile = mkdtempSync(join(tmpdir(), "hero-chrome-"));
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let target;
for (let i = 0; i < 60 && !target; i++) {
  await sleep(250);
  target = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null);
}
if (!target) throw new Error("Chrome did not start");
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let seq = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) pending.get(m.id)(m.result ?? m.error), pending.delete(m.id);
});
const send = (method, params = {}) => new Promise((r) => (pending.set(++seq, r), ws.send(JSON.stringify({ id: seq, method, params }))));
const run = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: pathToFileURL(join(here, "scene.html")).href + (rtl ? "#rtl" : "") });
await sleep(1500);
await run("Promise.all([...document.images].map((i) => i.decode()))");
const loop = await run("window.LOOP");
const paint = (t) => run(`render(${t}); new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))`);
const shoot = async (file, format = "png") => writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format, quality: format === "jpeg" ? 90 : undefined })).data, "base64"));

if (preview) {
  const dir = join(here, "preview");
  mkdirSync(dir, { recursive: true });
  for (const f of [0, 0.25, 0.5, 0.75]) {
    await paint(f * loop);
    await shoot(join(dir, `${name}-${f * 100}.png`));
  }
  console.log(`Preview frames in ${dir}`);
} else {
  const frames = mkdtempSync(join(tmpdir(), "hero-frames-"));
  const total = Math.round(loop * FPS);
  for (let i = 0; i < total; i++) {
    await paint(i / FPS);
    await shoot(join(frames, `f${String(i).padStart(4, "0")}.png`));
    if (i % 30 === 0) console.log(`frame ${i}/${total}`);
  }
  const out = join(root, "public", "hero");
  mkdirSync(out, { recursive: true });
  const input = ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(frames, "f%04d.png")];
  const ff = (args) => {
    const r = spawnSync(FFMPEG, args, { stdio: "inherit" });
    if (r.status !== 0) throw new Error(`ffmpeg failed: ${args.join(" ")}`);
  };
  // H.264 MP4 plays everywhere; VP9 WebM is smaller where supported. No audio track.
  ff([...input, "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", join(out, `${name}.mp4`)]);
  ff([...input, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "36", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-pix_fmt", "yuv420p", "-an", join(out, `${name}.webm`)]);
  // Poster: shown instantly while the video loads, and instead of it for reduced-motion visitors.
  ff(["-y", "-loglevel", "error", "-i", join(frames, "f0000.png"), "-q:v", "4", join(out, `${name}-poster.jpg`)]);
  rmSync(frames, { recursive: true, force: true });
  console.log(`Wrote ${out}/${name}.mp4, ${name}.webm, ${name}-poster.jpg`);
}

ws.close();
chrome.kill();
rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
process.exit(0);
