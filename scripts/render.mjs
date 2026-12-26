#!/usr/bin/env node
/**
 * Lossless Editorial Magazine Cover Exporter (v3.1 — Portable Cross-Platform Edition)
 * Strictly supports ONLY 3 canvas ratios:
 *   - 3:4     (1080 x 1440)  Vertical portrait cinema cover
 *   - 4:3     (1440 x 1080)  Horizontal portrait cinema cover
 *   - 2.35:1  (1800 x 766)   Pure full-width Cinemascope WeChat art banner
 *
 * Automatically waits for document.fonts.ready & image decode,
 * and exports a 160px-wide mobile anti-blur thumbnail (*_thumb160.png) on macOS (or via CHROME_PATH / Chromium).
 *
 * Usage:
 *   node scripts/render.mjs <input.html> <output.png> --preset <3:4|4:3|2.35:1> [--no-thumb]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";

const WORKSPACE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BRAND_CONFIG_PATH = path.join(WORKSPACE_ROOT, "config", "brand.json");

function resolveChromeExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

const PRESET_ALIASES = {
  "3:4": "3:4",
  "3x4": "3:4",
  vertical: "3:4",
  channels: "3:4",
  "4:3": "4:3",
  "4x3": "4:3",
  landscape: "4:3",
  horizontal: "4:3",
  "2.35:1": "2.35:1",
  "235": "2.35:1",
  wechat: "2.35:1",
  banner: "2.35:1",
};

function parseArgs(argv) {
  const args = { preset: "3:4", thumb: true, positional: [] };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--preset" || a === "--ratio") args.preset = argv[++i];
    else if (a === "--no-thumb") args.thumb = false;
    else if (!a.startsWith("-")) args.positional.push(a);
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.positional.length < 2) {
    console.error("Usage: node scripts/render.mjs <input.html> <output.png> --preset <3:4|4:3|2.35:1> [--no-thumb]");
    process.exit(1);
  }

  const inputPath = path.resolve(args.positional[0]);
  const outputPath = path.resolve(args.positional[1]);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input HTML not found: ${inputPath}`);
    process.exit(1);
  }

  const canonical = PRESET_ALIASES[String(args.preset || "").toLowerCase()];
  if (!canonical) {
    console.error(`Unsupported format "${args.preset}". Only 3 formats are allowed: 3:4, 4:3, 2.35:1`);
    process.exit(1);
  }

  const config = JSON.parse(fs.readFileSync(BRAND_CONFIG_PATH, "utf8"));
  const spec = config.formats[canonical];
  if (!spec) {
    console.error(`Format "${canonical}" missing from config/brand.json`);
    process.exit(1);
  }

  const { width, height } = spec;
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const launchOpts = { headless: true };
  const chromeExe = resolveChromeExecutable();
  if (chromeExe) {
    launchOpts.executablePath = chromeExe;
  }

  const browser = await chromium.launch(launchOpts);
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
    });

    await page.goto(pathToFileURL(inputPath).href, { waitUntil: "networkidle" });

    const fontReport = await page.evaluate(async () => {
      await document.fonts.ready;
      const imgs = Array.from(document.images);
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? img.decode().catch(() => {})
            : new Promise((r) => {
                img.onload = r;
                img.onerror = r;
              })
        )
      );
      if (typeof window.__autoFit === "function") {
        await window.__autoFit();
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      return Array.from(document.fonts)
        .filter((f) => f.status === "loaded")
        .map((f) => `${f.family} (${f.weight} ${f.style})`);
    });

    await page.screenshot({
      path: outputPath,
      type: "png",
      fullPage: false,
      omitBackground: false,
    });

    const stat = fs.statSync(outputPath);
    console.log(`Rendered [${canonical}]: ${outputPath} (${width}x${height}, ${(stat.size / 1024).toFixed(1)} KB)`);
    console.log(`Loaded fonts: ${fontReport.length ? [...new Set(fontReport)].join(", ") : "(none)"}`);

    if (args.thumb && process.platform === "darwin") {
      const ext = path.extname(outputPath);
      const stem = outputPath.slice(0, -ext.length);
      const thumbPath = `${stem}_thumb160.png`;
      try {
        execFileSync("sips", ["--resampleWidth", "160", outputPath, "--out", thumbPath], {
          stdio: "ignore",
        });
        console.log(`Thumbnail (160px): ${thumbPath}`);
      } catch {
        // Skip thumbnail silently if sips is unavailable
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
