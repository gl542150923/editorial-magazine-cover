#!/usr/bin/env node
/**
 * Minimalist Editorial Cover Composer (v4.0 — Less Is More Edition)
 * 8 ultra-clean layouts calibrated directly to viral Xiaohongshu & Douyin covers:
 *   M1 (bw-orange)      : Leica B&W portrait + clean off-white + single accent vertical overlap
 *   M2 (charcoal-red)   : Deep charcoal + thin/bold contrast + single solid cube + B&W cinema still
 *   M3 (white-brush)    : Warm paper + black/accent bold calligraphy + Apple Vision depth cutout
 *   M4 (cobalt-gallery) : Crisp white + Klein blue HuiwenMincho + no-person art frame
 *   M5 (cream-feather)  : Soft warm-cream feathered top + 2.1:1 bold serif inverted pyramid
 *   M6 (douyin-minimal) : Darkened cinematic frame + centered crisp 3-line big white type (Douyin wall)
 *   M7 (corner-frame)   : 4 giant corner characters framing centered subject (zero face occlusion)
 *   M8 (serif-split)    : Top dark serif question + lower-left vertical giant + right art scene
 *
 * Hard Rules:
 *   - ZERO fake SVG backgrounds, ZERO neon text gradients, ZERO heavy colorful drop-shadows
 *   - Strictly <= 2 Chinese font families and <= 1 accent color per cover
 *   - Only 3 allowed canvas ratios: 3:4 (1080x1440), 4:3 (1440x1080), 2.35:1 (1800x766)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const WORKSPACE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LIBRARY_PATH = path.join(WORKSPACE_ROOT, "config", "library.json");
const FONTS_CSS_URL = pathToFileURL(path.join(WORKSPACE_ROOT, "fonts", "fonts.css")).href;
const RENDER_SCRIPT = path.join(WORKSPACE_ROOT, "scripts", "render.mjs");

const RATIO_SPECS = {
  "3:4": { key: "3:4", width: 1080, height: 1440 },
  "4:3": { key: "4:3", width: 1440, height: 1080 },
  "2.35:1": { key: "2.35:1", width: 1800, height: 766 },
};

const RATIO_ALIASES = {
  "3:4": "3:4", "3x4": "3:4", vertical: "3:4",
  "4:3": "4:3", "4x3": "4:3", landscape: "4:3",
  "2.35:1": "2.35:1", "235": "2.35:1", wechat: "2.35:1",
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function highlightInline(raw) {
  return String(raw || "")
    .split(/(\[[^\]]+\])/g)
    .map((tok) => {
      if (!tok) return "";
      if (tok.startsWith("[") && tok.endsWith("]")) {
        return `<span class="accent">${esc(tok.slice(1, -1))}</span>`;
      }
      return esc(tok);
    })
    .join("");
}

function parseArgs(argv) {
  const opts = { ratio: "3:4", batch: 1 };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--list") opts.list = true;
    else if (a === "--random") opts.random = true;
    else if (a === "--batch") opts.batch = Math.max(1, Number(argv[++i]) || 1);
    else if (a === "--seed") opts.seed = Number(argv[++i]);
    else if (a === "--ratio" || a === "-r") opts.ratio = argv[++i];
    else if (a === "--layout" || a === "-l") opts.layout = argv[++i];
    else if (a === "--bg" || a === "-i") opts.bg = argv[++i];
    else if (a === "--bg-type") opts.bgType = argv[++i]; // art | portrait | no-person
    else if (a === "--accent") opts.accent = argv[++i];
    else if (a === "--cutout") opts.cutout = argv[++i];
    else if (a === "--kicker") opts.kicker = argv[++i];
    else if (a === "--en") opts.en = argv[++i];
    else if (a === "--giant") opts.giant = argv[++i];
    else if (a === "--four") opts.four = argv[++i];
    else if (a === "--line1") opts.line1 = argv[++i];
    else if (a === "--line2" || a === "--title") opts.line2 = argv[++i];
    else if (a === "--line3") opts.line3 = argv[++i];
    else if (a === "--sub") opts.sub = argv[++i];
    else if (a === "--stamp") opts.stamp = argv[++i];
    else if (a === "--out" || a === "-o") opts.out = argv[++i];
  }
  return opts;
}

function resolveLayoutId(lib, raw) {
  if (!raw) return null;
  const up = raw.toUpperCase();
  if (lib.layouts[up]) return up;
  const low = raw.toLowerCase();
  for (const [k, v] of Object.entries(lib.layouts)) {
    if (v.alias === low) return k;
  }
  throw new Error(`Unknown layout "${raw}". Run --list to see M1..M8.`);
}

function resolveAccent(lib, raw, fallbackKey) {
  if (!raw) return lib.accents[fallbackKey]?.hex || "#EB5B28";
  if (raw.startsWith("#")) return raw;
  if (lib.accents[raw]) return lib.accents[raw].hex;
  return lib.accents[fallbackKey]?.hex || "#EB5B28";
}

function buildHtml({ ratioKey, layoutId, bgObj, accentHex, copy }) {
  const { width, height } = RATIO_SPECS[ratioKey];
  const isV = ratioKey === "3:4";
  const isH = ratioKey === "4:3";
  const isW = ratioKey === "2.35:1";
  const imgUrl = pathToFileURL(path.resolve(WORKSPACE_ROOT, bgObj.path)).href;
  const cutoutPath = copy.cutout || bgObj.cutout;
  const cutoutUrl =
    cutoutPath && fs.existsSync(path.resolve(WORKSPACE_ROOT, cutoutPath))
      ? pathToFileURL(path.resolve(WORKSPACE_ROOT, cutoutPath)).href
      : imgUrl;

  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${width}px; height: ${height}px; overflow: hidden;
      -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
    }
    .canvas { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; }
    .accent { color: ${accentHex}; }
    .grain { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 99; }
  `;

  let css = "";
  let body = "";

  // M1: bw-orange — Leica B&W portrait + clean warm-white + single accent vertical overlap
  if (layoutId === "M1") {
    css = `
      .canvas { background: #F5F5F3; }
      .kicker-top {
        position: absolute; left: ${isW ? "84px" : "68px"}; top: ${isW ? "68px" : "108px"}; z-index: 4;
        display: flex; flex-direction: column; gap: 10px;
      }
      .k-main {
        font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700;
        font-size: ${isW ? "82px" : "92px"}; line-height: 1.04; color: ${accentHex}; letter-spacing: 0.02em;
      }
      .k-en {
        font-family: "JetBrainsMono", monospace; font-size: 26px; letter-spacing: 0.18em; color: #848480;
      }
      .bg-giant {
        position: absolute; right: ${isW ? "72px" : "36px"}; top: ${isW ? "48px" : "84px"}; z-index: 2;
        writing-mode: vertical-rl; text-orientation: upright;
        font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700;
        font-size: ${isW ? "260px" : "316px"}; line-height: 0.92; letter-spacing: 0.04em; color: ${accentHex};
      }
      .portrait-bw {
        position: absolute;
        ${isW ? "right: 260px; bottom: 0; width: 760px; height: 760px;" : "left: 50%; bottom: 0; transform: translateX(-52%) scale(1.22); transform-origin: 50% 100%; width: 1080px; height: 1280px;"}
        object-fit: cover; object-position: 50% 18%;
        filter: grayscale(100%) contrast(1.26) brightness(1.02);
        z-index: 3;
      }
      .bot-grad {
        position: absolute; left: 0; right: 0; bottom: 0; height: ${isW ? "340px" : "420px"}; z-index: 4;
        background: linear-gradient(180deg, rgba(16,16,18,0) 0%, rgba(16,16,18,0.62) 56%, rgba(16,16,18,0.92) 100%);
      }
      .title-bot {
        position: absolute; left: ${isW ? "84px" : "68px"}; right: 68px; bottom: ${isW ? "64px" : "104px"}; z-index: 5;
        display: flex; flex-direction: column; gap: 14px;
      }
      .tb-1 {
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: ${isW ? "74px" : "86px"}; line-height: 1.1; color: #F5F5F3; letter-spacing: 0.03em;
        text-shadow: 0 6px 22px rgba(0,0,0,0.45);
      }
      .tb-2 {
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: ${isW ? "98px" : "112px"}; line-height: 1.06; color: #F5F5F3; letter-spacing: 0.02em;
        text-shadow: 0 6px 24px rgba(0,0,0,0.5); white-space: nowrap;
      }
      .tb-bar { margin-top: 8px; width: 88px; height: 6px; background: ${accentHex}; }
      .grain { opacity: 0.034; mix-blend-mode: multiply; }
    `;
    body = `
      <div class="kicker-top">
        ${copy.kicker ? `<div class="k-main">${esc(copy.kicker)}</div>` : ""}
        ${copy.en ? `<div class="k-en">${esc(copy.en)}</div>` : ""}
      </div>
      <div class="bg-giant">${esc(copy.giant || "行动")}</div>
      <img class="portrait-bw" src="${cutoutUrl}" alt="" />
      <div class="bot-grad"></div>
      <div class="title-bot">
        ${copy.line1 ? `<div class="tb-1">${esc(copy.line1)}</div>` : ""}
        <div class="tb-2" data-fit="max" data-max="${width - 140}">${highlightInline(copy.line2)}</div>
        <div class="tb-bar"></div>
      </div>
    `;
  }

  // M2: charcoal-red — Deep charcoal + razor thin vs heavy bold + single solid cube + B&W still (No-person flagship)
  else if (layoutId === "M2") {
    css = `
      .canvas { background: #111214; }
      .top-zone {
        position: absolute;
        ${isW ? "top: 50%; transform: translateY(-50%); left: 88px; width: 780px;" : `top: ${isH ? "64px" : "84px"}; left: 76px; right: 76px;`}
        z-index: 4; display: flex; flex-direction: column; gap: 14px;
      }
      .thin-row {
        font-family: "ZCOOLXiaoWei", serif; font-weight: 400;
        font-size: ${isW ? "96px" : isH ? "104px" : "122px"}; line-height: 1.08;
        letter-spacing: 0.06em; color: rgba(244,243,238,0.88); white-space: nowrap;
      }
      .cube-row { display: flex; align-items: center; gap: 28px; }
      .accent-cube { width: ${isW ? "86px" : "116px"}; height: ${isW ? "86px" : "116px"}; background: ${accentHex}; flex-shrink: 0; }
      .bold-row {
        margin-top: 8px; font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700;
        font-size: ${isW ? "154px" : isH ? "164px" : "186px"}; line-height: 0.98;
        letter-spacing: 0.04em; color: #F6F5F0; white-space: nowrap;
      }
      .photo-box {
        position: absolute;
        ${isW ? "right: 76px; top: 68px; bottom: 68px; width: 820px;" : isH ? "right: 72px; top: 72px; bottom: 72px; width: 640px;" : "left: 76px; right: 76px; bottom: 76px; height: 610px;"}
        overflow: hidden; z-index: 2;
      }
      .photo-box img {
        width: 100%; height: 100%; object-fit: cover; object-position: ${bgObj.objectPosition || "56% 58%"};
        filter: grayscale(100%) contrast(1.26) brightness(0.92);
      }
      .photo-cap {
        position: absolute; left: 28px; bottom: 26px; z-index: 4;
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: 42px; letter-spacing: 0.08em; color: #F6F5F0;
        text-shadow: 0 4px 18px rgba(0,0,0,0.88);
      }
      .grain { opacity: 0.045; mix-blend-mode: overlay; }
    `;
    body = `
      <div class="top-zone">
        ${copy.line1 ? `<div class="thin-row">${esc(copy.line1)}</div>` : ""}
        ${copy.line2 ? `<div class="thin-row">${esc(copy.line2)}</div>` : ""}
        <div class="cube-row">
          <div class="thin-row">${esc(copy.line3 || "完全")}</div>
          <div class="accent-cube"></div>
        </div>
        <div class="bold-row">${esc(copy.giant || "反了")}</div>
      </div>
      <div class="photo-box">
        <img src="${imgUrl}" alt="" />
        ${copy.sub ? `<div class="photo-cap">${esc(copy.sub)}</div>` : ""}
      </div>
    `;
  }

  // M3: white-brush — Warm paper + black & single-accent MaShanZheng calligraphy + Apple Vision cutout depth
  else if (layoutId === "M3") {
    css = `
      .canvas { background: #F4F2EC; }
      .callig-wrap {
        position: absolute;
        ${isW ? "left: 84px; top: 50%; transform: translateY(-50%); align-items: flex-start;" : "top: 76px; left: 56px; right: 56px; align-items: center;"}
        z-index: 2; display: flex; flex-direction: column; gap: 10px;
      }
      .c-l1 {
        font-family: "MaShanZheng", serif;
        font-size: ${isW ? "172px" : "206px"}; line-height: 0.96; color: #141518;
        letter-spacing: 0.01em; transform: rotate(-2.0deg); white-space: nowrap;
      }
      .c-l2 {
        font-family: "MaShanZheng", serif;
        font-size: ${isW ? "188px" : "224px"}; line-height: 0.94; color: ${accentHex};
        letter-spacing: 0.01em; transform: rotate(-2.8deg); white-space: nowrap;
      }
      .fg-person {
        position: absolute;
        ${isW ? "right: 120px; bottom: 0; width: 760px; height: 760px;" : "left: 50%; bottom: 0; transform: translateX(-50%) scale(1.24); transform-origin: 50% 100%; width: 1080px; height: 1280px;"}
        object-fit: cover; object-position: 50% 16%;
        filter: contrast(1.06) saturate(0.88);
        z-index: 4;
      }
      .sub-stamp {
        position: absolute; right: 58px; bottom: 84px; z-index: 5;
        writing-mode: vertical-rl; text-orientation: upright;
        font-family: "HuiwenMincho", serif; font-weight: 600;
        font-size: 46px; letter-spacing: 0.16em;
        color: #F4F2EC; background: #141518; padding: 20px 14px;
      }
      .grain { opacity: 0.036; mix-blend-mode: multiply; }
    `;
    const maxW3 = isW ? 880 : width - 112;
    body = `
      <div class="callig-wrap">
        <div class="c-l1" data-fit="max" data-max="${maxW3}">${esc(copy.line1)}</div>
        <div class="c-l2" data-fit="max" data-max="${maxW3}">${esc(copy.line2)}</div>
      </div>
      <img class="fg-person" src="${cutoutUrl}" alt="" />
      ${copy.stamp ? `<div class="sub-stamp">${esc(copy.stamp)}</div>` : ""}
    `;
  }

  // M4: cobalt-gallery — Crisp white + Klein blue HuiwenMincho + gallery art frame (No-person flagship)
  else if (layoutId === "M4") {
    css = `
      .canvas { background: #F6F5F1; }
      .top-header {
        position: absolute; top: ${isW ? "48px" : "56px"}; left: 68px; right: 68px; z-index: 4;
        display: flex; justify-content: space-between; align-items: flex-end;
        border-bottom: 3px solid ${accentHex}; padding-bottom: 18px;
      }
      .th-l {
        font-family: "HuiwenMincho", serif; font-weight: 600;
        font-size: ${isW ? "118px" : "152px"}; line-height: 0.94; color: ${accentHex}; letter-spacing: 0.03em;
      }
      .th-r {
        font-family: "HuiwenMincho", serif; font-weight: 600;
        font-size: ${isW ? "38px" : "44px"}; line-height: 1.35; color: ${accentHex}; text-align: right;
      }
      .art-frame {
        position: absolute;
        ${isW ? "left: 68px; right: 68px; top: 204px; height: 390px;" : isH ? "left: 68px; right: 68px; top: 248px; height: 610px;" : "left: 68px; right: 68px; top: 274px; height: 910px;"}
        overflow: hidden; z-index: 2;
      }
      .art-frame img {
        width: 100%; height: 100%; object-fit: cover; object-position: ${bgObj.objectPosition || "62% 54%"};
        filter: contrast(1.06) saturate(1.04);
      }
      .foot-row {
        position: absolute; left: 68px; right: 68px; bottom: ${isW ? "42px" : "74px"}; z-index: 4;
      }
      .f-main {
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: ${isW ? "96px" : "114px"}; line-height: 1.0; color: #141518; letter-spacing: 0.03em;
        white-space: nowrap;
      }
      .grain { opacity: 0.032; mix-blend-mode: multiply; }
    `;
    const subLines = esc(copy.sub || "晚间一小时\n反内耗实录").replace(/\\n|\n/g, "<br/>");
    body = `
      <div class="top-header">
        <div class="th-l">${esc(copy.line1)}</div>
        <div class="th-r">${subLines}</div>
      </div>
      <div class="art-frame"><img src="${imgUrl}" alt="" /></div>
      <div class="foot-row">
        <div class="f-main" data-fit="max" data-max="${width - 136}">${highlightInline(copy.line2)}</div>
      </div>
    `;
  }

  // M5: cream-feather — Soft warm cream feathered top + 2.1:1 clean serif inverted pyramid (Ref 预设58)
  else if (layoutId === "M5") {
    css = `
      .canvas { background: #EAE8DC; }
      .photo-58 {
        position: absolute;
        ${isW ? "right:0; top:0; width:58%; height:100%;" : `left:0; right:0; bottom:0; height:${isH ? "74%" : "75%"};`}
        object-fit: cover; object-position: ${bgObj.objectPosition || "50% 24%"}; z-index: 1;
      }
      .feather-58 {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background: ${
          isW
            ? "linear-gradient(90deg, #EAE8DC 0%, #EAE8DC 42%, rgba(234,232,220,0) 66%)"
            : `linear-gradient(180deg, #EAE8DC 0%, #EAE8DC ${isH ? "34%" : "31%"}, rgba(234,232,220,0) ${isH ? "48%" : "44%"})`
        };
      }
      .type-58 {
        position: absolute;
        ${isW ? "left:84px; top:50%; transform:translateY(-50%); width:760px; align-items:flex-start; text-align:left;" : "top:68px; left:72px; right:72px; align-items:center; text-align:center;"}
        z-index: 4; display: flex; flex-direction: column; gap: 24px;
      }
      .t58-main {
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: ${isW ? "168px" : isH ? "184px" : "220px"}; line-height: 0.98;
        letter-spacing: 0.04em; color: #151618; white-space: nowrap;
      }
      .t58-sub {
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: ${isW ? "84px" : isH ? "90px" : "104px"}; line-height: 1.08;
        letter-spacing: 0.06em; color: #151618; white-space: nowrap;
      }
      .grain { opacity: 0.032; mix-blend-mode: multiply; }
    `;
    body = `
      <img class="photo-58" src="${imgUrl}" alt="" />
      <div class="feather-58"></div>
      <div class="type-58">
        <div class="t58-main" data-fit="max" data-max="${isW ? 740 : width - 160}">${highlightInline(copy.line1)}</div>
        <div class="t58-sub" data-fit="max" data-max="${isW ? 740 : width - 180}">${highlightInline(copy.line2)}</div>
      </div>
    `;
  }

  // M6: douyin-minimal — Darkened cinema still + centered ultra-clean 3-line big white typography (Douyin 50k-490k like grid)
  else if (layoutId === "M6") {
    css = `
      .canvas { background: #0C0D10; }
      .bg-6 {
        position: absolute; inset: 0; width: 100%; height: 100%;
        object-fit: cover; object-position: ${bgObj.objectPosition || "50% 50%"};
        filter: brightness(0.42) contrast(1.12) saturate(0.85);
        z-index: 1;
      }
      .vig-6 {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background: radial-gradient(ellipse at 50% 50%, rgba(12,13,16,0.18) 0%, rgba(12,13,16,0.78) 100%);
      }
      .center-6 {
        position: absolute; inset: 0; z-index: 4; padding: ${isW ? "64px 120px" : "120px 84px"};
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        text-align: center; gap: ${isW ? "20px" : "28px"};
      }
      .c6-line {
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: ${isW ? "118px" : "136px"}; line-height: 1.12;
        letter-spacing: 0.06em; color: #F5F5F2;
        text-shadow: 0 12px 34px rgba(0,0,0,0.65); white-space: nowrap;
      }
      .c6-rule { width: 72px; height: 4px; background: ${accentHex}; margin-top: 12px; }
      .grain { opacity: 0.044; mix-blend-mode: overlay; }
    `;
    const maxW6 = width - (isW ? 240 : 168);
    body = `
      <img class="bg-6" src="${imgUrl}" alt="" />
      <div class="vig-6"></div>
      <div class="center-6">
        ${copy.line1 ? `<div class="c6-line" data-fit="max" data-max="${maxW6}">${highlightInline(copy.line1)}</div>` : ""}
        ${copy.line2 ? `<div class="c6-line" data-fit="max" data-max="${maxW6}">${highlightInline(copy.line2)}</div>` : ""}
        ${copy.line3 ? `<div class="c6-line" data-fit="max" data-max="${maxW6}">${highlightInline(copy.line3)}</div>` : ""}
        <div class="c6-rule"></div>
      </div>
    `;
  }

  // M7: corner-frame — 4 giant clean corner characters + centered subject zero face occlusion (Ref 预设75)
  else if (layoutId === "M7") {
    const four = Array.from(String(copy.four || "一人系统")).slice(0, 4);
    while (four.length < 4) four.push(" ");
    const cPx = isW ? 210 : isH ? 236 : 292;
    css = `
      .canvas { background: #0C0E14; }
      .bg-7 {
        position: absolute; inset: 0; width: 100%; height: 100%;
        object-fit: cover; object-position: ${bgObj.objectPosition || "50% 24%"};
        filter: contrast(1.06) brightness(0.92); z-index: 1;
      }
      .scrim-7 {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background: radial-gradient(ellipse at 50% 48%, transparent 32%, rgba(0,0,0,0.56) 100%);
      }
      .c7 {
        position: absolute; z-index: 4;
        font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700;
        font-size: ${cPx}px; line-height: 0.92; color: ${accentHex};
        text-shadow: 0 14px 36px rgba(0,0,0,0.68);
      }
      .c-tl { top: 44px; left: 48px; }
      .c-tr { top: 44px; right: 48px; }
      .c-bl { bottom: 52px; left: 48px; }
      .c-br { bottom: 52px; right: 48px; }
      .hook-7 {
        position: absolute; left: 48px; top: ${isW ? "50%" : "58%"}; transform: translateY(-50%);
        z-index: 5; background: rgba(12,14,20,0.72); backdrop-filter: blur(8px);
        padding: 18px 24px; border-left: 6px solid ${accentHex};
        display: flex; flex-direction: column; gap: 6px;
      }
      .h7-1 { font-family: "HarmonyOSSansSC", sans-serif; font-weight: 700; font-size: 52px; line-height: 1.22; color: #F5F6F8; }
      .h7-2 { font-family: "HarmonyOSSansSC", sans-serif; font-weight: 700; font-size: 52px; line-height: 1.22; color: ${accentHex}; }
      .grain { opacity: 0.042; mix-blend-mode: overlay; }
    `;
    body = `
      <img class="bg-7" src="${imgUrl}" alt="" />
      <div class="scrim-7"></div>
      <div class="c7 c-tl">${esc(four[0])}</div>
      <div class="c7 c-tr">${esc(four[1])}</div>
      <div class="c7 c-bl">${esc(four[2])}</div>
      <div class="c7 c-br">${esc(four[3])}</div>
      ${
        copy.line1 || copy.line2
          ? `<div class="hook-7">
              ${copy.line1 ? `<div class="h7-1">${esc(copy.line1)}</div>` : ""}
              ${copy.line2 ? `<div class="h7-2">${esc(copy.line2)}</div>` : ""}
            </div>`
          : ""
      }
    `;
  }

  // M8: serif-split — Top dark serif question + lower-left vertical accent giant + right cinema art (Ref 预设65)
  else {
    const leftW = isW ? "34%" : "40%";
    const topH = isW ? "34%" : "30%";
    css = `
      .canvas { background: #0D141F; }
      .scene-8 {
        position: absolute; left: ${leftW}; right: 0; top: ${topH}; bottom: 0;
        overflow: hidden; z-index: 1;
      }
      .scene-8 img {
        width: 100%; height: 100%; object-fit: cover; object-position: ${bgObj.objectPosition || "72% 60%"};
        filter: contrast(1.06) saturate(1.06);
      }
      .scene-8::after {
        content: ""; position: absolute; inset: 0; z-index: 2;
        background: linear-gradient(180deg, #0D141F 0%, transparent 24%),
                    linear-gradient(90deg, #0D141F 0%, transparent 22%);
      }
      .top-8 {
        position: absolute; top: ${isW ? "36px" : "64px"}; left: 60px; right: 60px; z-index: 4;
        display: flex; flex-direction: column; gap: 18px;
      }
      .t8-1 {
        font-family: "ZCOOLXiaoWei", "SourceHanSerifCN", serif; font-weight: 400;
        font-size: ${isW ? "124px" : "178px"}; line-height: 1.0; letter-spacing: 0.05em;
        color: #F5F2EB; white-space: nowrap;
      }
      .t8-2 {
        font-family: "ZCOOLXiaoWei", "SourceHanSerifCN", serif; font-weight: 400;
        font-size: ${isW ? "64px" : "92px"}; line-height: 1.08; letter-spacing: 0.04em;
        color: rgba(245,242,235,0.78); white-space: nowrap;
      }
      .vert-8 {
        position: absolute; left: 52px; top: ${isW ? "294px" : "504px"}; bottom: 68px; z-index: 4;
        writing-mode: vertical-rl; text-orientation: upright;
        font-family: "MaShanZheng", serif;
        font-size: ${isW ? "186px" : "298px"}; line-height: 0.94; letter-spacing: 0.06em;
        color: ${accentHex};
      }
      .grain { opacity: 0.044; mix-blend-mode: overlay; }
    `;
    body = `
      <div class="scene-8"><img src="${imgUrl}" alt="" /></div>
      <div class="top-8">
        <div class="t8-1" data-fit="max" data-max="${width - 130}">${highlightInline(copy.line1)}</div>
        <div class="t8-2" data-fit="max" data-max="${width - 144}">${esc(copy.line2)}</div>
      </div>
      <div class="vert-8">${esc(copy.giant || "破局")}</div>
    `;
  }

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <link rel="stylesheet" href="${FONTS_CSS_URL}" />
  <style>${baseCss}\n${css}</style>
</head>
<body>
  <div class="canvas">${body}</div>
  <svg class="grain" xmlns="http://www.w3.org/2000/svg"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>
  <script>
    window.__autoFit = async function() {
      await document.fonts.ready;
      const els = document.querySelectorAll('[data-fit="max"]');
      for (const el of els) {
        const maxW = parseFloat(el.getAttribute('data-max')) || 920;
        let fs = parseFloat(getComputedStyle(el).fontSize) || 140;
        const w = el.getBoundingClientRect().width;
        if (w > maxW) {
          fs = fs * ((maxW - 6) / w);
          el.style.fontSize = fs.toFixed(1) + 'px';
        }
      }
    };
  </script>
</body>
</html>`;
}

function selectRecipe(lib, opts, rng, used) {
  let layoutKeys = Object.keys(lib.layouts);
  if (opts.bgType === "no-person" || opts.bgType === "art") {
    layoutKeys = layoutKeys.filter((k) => lib.layouts[k].supportsNoPerson);
  }
  const layoutId = resolveLayoutId(lib, opts.layout) || pick(layoutKeys, rng);
  const lSpec = lib.layouts[layoutId];

  let bgObj;
  if (opts.bg) {
    const found = lib.backgrounds.find((b) => b.id === opts.bg);
    if (found) bgObj = found;
    else if (fs.existsSync(path.resolve(WORKSPACE_ROOT, opts.bg))) {
      bgObj = {
        id: "custom",
        type: opts.bgType === "portrait" ? "portrait" : "art",
        tone: lSpec.tone,
        name: path.basename(opts.bg),
        path: opts.bg,
        objectPosition: "50% 35%",
      };
    } else {
      throw new Error(`Background not found: ${opts.bg}`);
    }
  } else if (opts.random || opts.batch > 1) {
    let pool = lib.backgrounds.slice();
    if (opts.bgType === "no-person" || opts.bgType === "art") pool = pool.filter((b) => b.type === "art");
    else if (opts.bgType === "portrait") pool = pool.filter((b) => b.type === "portrait");
    if (layoutId === "M1" || layoutId === "M3") pool = pool.filter((b) => b.cutout);
    bgObj = pick(pool.length ? pool : lib.backgrounds, rng);
  } else {
    bgObj = lib.backgrounds.find((b) => b.id === lSpec.defaultBg) || lib.backgrounds[0];
  }

  const accentHex = resolveAccent(lib, opts.accent, lSpec.defaultAccent);
  const sig = `${layoutId}|${bgObj.id}|${accentHex}`;
  used.add(sig);
  return { layoutId, bgObj, accentHex };
}

function main() {
  const lib = JSON.parse(fs.readFileSync(LIBRARY_PATH, "utf8"));
  const opts = parseArgs(process.argv);

  if (opts.list) {
    console.log("=== Minimalist Editorial Cover Library v4.0 (Less Is More) ===");
    console.log("\n[1] 8 Clean Viral Layouts (M1..M8):");
    for (const [k, v] of Object.entries(lib.layouts)) {
      console.log(`  - ${k} (${v.alias.padEnd(14)}) [${v.tone.padEnd(5)}|${v.supportsNoPerson ? "人/景通用" : "真景深人像"}] ${v.name}`);
    }
    console.log("\n[2] 6 Pure Single-Accent Colors (--accent):");
    for (const [k, v] of Object.entries(lib.accents)) console.log(`  - ${k.padEnd(16)} ${v.hex} (${v.name})`);
    console.log("\n[3] 10 Built-in Real Art & Portrait Backgrounds (--bg):");
    for (const b of lib.backgrounds) console.log(`  - ${b.id.padEnd(24)} (${b.type}/${b.tone}) ${b.name}`);
    return;
  }

  const ratioKey = RATIO_ALIASES[String(opts.ratio || "3:4").toLowerCase()];
  if (!ratioKey) {
    console.error(`Unsupported ratio "${opts.ratio}". Allowed: 3:4, 4:3, 2.35:1`);
    process.exit(1);
  }

  const rng = mulberry32(opts.seed !== undefined ? opts.seed : Date.now());
  const used = new Set();
  const copy = {
    kicker: opts.kicker || "",
    en: opts.en || "",
    giant: opts.giant || "",
    four: opts.four || "一人系统",
    line1: opts.line1 !== undefined ? opts.line1 : "36岁还迷茫",
    line2: opts.line2 !== undefined ? opts.line2 : "先做件[小事]",
    line3: opts.line3 || "",
    sub: opts.sub || "",
    stamp: opts.stamp || "",
    cutout: opts.cutout || "",
  };

  const outBase = path.resolve(WORKSPACE_ROOT, opts.out || "output/minimal/cover.png");
  const outExt = path.extname(outBase) || ".png";
  const outStem = outBase.endsWith(outExt) ? outBase.slice(0, -outExt.length) : outBase;

  for (let i = 0; i < opts.batch; i++) {
    const recipe = selectRecipe(lib, opts, rng, used);
    const suffix = opts.batch > 1 ? `_${String(i + 1).padStart(2, "0")}` : "";
    const pngPath = `${outStem}${suffix}${outExt}`;
    const htmlPath = path.join(WORKSPACE_ROOT, "drafts", "minimal", `${path.basename(outStem)}${suffix}.html`);
    fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
    fs.writeFileSync(htmlPath, buildHtml({ ratioKey, ...recipe, copy }), "utf8");
    console.log(`\n[${recipe.layoutId}] bg=${recipe.bgObj.id} | accent=${recipe.accentHex}`);
    execFileSync("node", [RENDER_SCRIPT, htmlPath, pngPath, "--preset", ratioKey], { stdio: "inherit" });
  }
}

main();
