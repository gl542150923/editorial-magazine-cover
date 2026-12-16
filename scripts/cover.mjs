#!/usr/bin/env node
/**
 * Aliang Editorial Cinema Cover Generator (v3.2 — 12 Flagship Masters × 3 Locked Ratios)
 *
 * Track A — 8 Cinema Editorial Masters (3:4 & 4:3, portrait or visual/no-person):
 *   Dark Cinema (5):
 *     D1 / gq-depth      : Midnight Black / Soft White / Acid Lime — GQ Depth-Sandwich + Hard Sans
 *     D2 / navy-thirds   : Deep Navy / Warm Cream / Coral — Asymmetric Thirds + 2:1 Serif
 *     D3 / wong-wide     : Forest Green / Sand Beige / Electric Purple — Wide Atmospheric + HuiwenMincho
 *     D4 / cobalt-ghost  : Cobalt Blue / Soft White / Acid Lime — Ghost Outline Depth + Highlighter Block
 *     D5 / noir-numeral  : Charcoal Noir / Warm Paper / Vermilion Amber — Sculptural Numeral + Chiaroscuro
 *   Daylight Editorial (3):
 *     L1 / warm-daylight : Warm Paper / Deep Ink / Burnt Amber — Kinfolk Thirds Daylight Serif
 *     L2 / cream-cobalt  : Cream Stone / Deep Cobalt / Vermilion — Daylight Depth-Sandwich Serif
 *     L3 / nordic-tech   : Nordic Silver Concrete / Charcoal / Cerulean — Architectural Numeral + Hard Sans
 *
 * Track B — 4 WeChat Cinemascope Art Gallery Masters (Pure 2.35:1, no 1:1 crop restriction):
 *     W1 / oil-painting  : Impasto Oil Painting (Turner × Hopper)
 *     W2 / surreal-arch  : Light Surreal Architecture (Magritte × Ando)
 *     W3 / woodblock     : Modern Ukiyo-e Woodblock Scroll (Kawase Hasui)
 *     W4 / bauhaus-prism : Bauhaus Optical Still-Life Sculpture (Wallpaper*)
 *
 * Strictly 3 Ratios ONLY (--ratio):
 *   3:4     (1080 x 1440)
 *   4:3     (1440 x 1080)
 *   2.35:1  (1800 x 766)
 *
 * Inline Highlight Syntax:
 *   Wrap highlighted keywords in square brackets, e.g. --title "先做件[小事]" or --line2 "动手[直接造]"
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const WORKSPACE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FONTS_CSS_URL = pathToFileURL(path.join(WORKSPACE_ROOT, "fonts", "fonts.css")).href;
const CUTOUT_SCRIPT = path.join(WORKSPACE_ROOT, "scripts", "cutout.swift");
const RENDER_SCRIPT = path.join(WORKSPACE_ROOT, "scripts", "render.mjs");

const TEMPLATE_ALIASES = {
  d1: "D1", "gq-depth": "D1", "01": "D1",
  d2: "D2", "navy-thirds": "D2", "02": "D2",
  d3: "D3", "wong-wide": "D3", "03": "D3",
  d4: "D4", "cobalt-ghost": "D4", "05": "D4",
  d5: "D5", "noir-numeral": "D5", "06": "D5",
  l1: "L1", "warm-daylight": "L1",
  l2: "L2", "cream-cobalt": "L2",
  l3: "L3", "nordic-tech": "L3",
  w1: "W1", "oil-painting": "W1", oil: "W1",
  w2: "W2", "surreal-arch": "W2", surreal: "W2",
  w3: "W3", woodblock: "W3", ukiyoe: "W3",
  w4: "W4", "bauhaus-prism": "W4", bauhaus: "W4",
};

const RATIO_SPECS = {
  "3:4": { key: "3:4", width: 1080, height: 1440 },
  "4:3": { key: "4:3", width: 1440, height: 1080 },
  "2.35:1": { key: "2.35:1", width: 1800, height: 766 },
};

const RATIO_ALIASES = {
  "3:4": "3:4", "3x4": "3:4", vertical: "3:4", channels: "3:4",
  "4:3": "4:3", "4x3": "4:3", landscape: "4:3", horizontal: "4:3",
  "2.35:1": "2.35:1", "235": "2.35:1", wechat: "2.35:1", banner: "2.35:1",
};

const DEFAULTS = {
  D1: {
    name: "GQ 景深穿插大片流",
    tone: "dark",
    defaultRatio: "3:4",
    needsCutout: true,
    image: "assets/demo_portraits/D1_midnight_lime.jpg",
    cutout: "assets/cutouts/D1_midnight_lime_cutout.png",
    en: "SYSTEM",
    tag: "AI 实操 · 效率系统",
    line1: "普通上班族的",
    line2: "AI [提效系统]",
    sub: "每天下班多留 2 小时给自己",
  },
  D2: {
    name: "三分法左对齐剧照流",
    tone: "dark",
    defaultRatio: "3:4",
    needsCutout: false,
    image: "assets/demo_portraits/D2_navy_coral.jpg",
    en: "Action",
    tag: "36 岁破局 · 晚间 1 小时",
    line1: "别急着找方向",
    line2: "先做件\n[小事]",
    sub: "今晚少买一门课，动手上场",
  },
  D3: {
    name: "王家卫大远景压底诗意流",
    tone: "dark",
    defaultRatio: "3:4",
    needsCutout: false,
    image: "assets/demo_portraits/D3_forest_purple.jpg",
    en: "GROWTH",
    tag: "长期主义 · 慢即是快",
    line1: "",
    line2: "慢慢[长出自己]",
    sub: "关掉噪音，找回属于你的心流节奏",
  },
  D4: {
    name: "克莱因蓝镂空巨字 + 荧光高亮流",
    tone: "dark",
    defaultRatio: "3:4",
    needsCutout: true,
    image: "assets/demo_portraits/D4_cobalt_corridor.jpg",
    cutout: "assets/cutouts/D4_cobalt_corridor_cutout.png",
    en: "BUILD\nFIRST",
    tag: "",
    line1: "别再死背教程",
    line2: "动手[直接造]",
    sub: "缺什么现学什么，比买十门课管用",
  },
  D5: {
    name: "雕塑巨数锚点 · 侧颜明暗流",
    tone: "dark",
    defaultRatio: "3:4",
    needsCutout: false,
    image: "assets/demo_portraits/D5_amber_noir.jpg",
    num: "36",
    numLabel: "岁还迷茫",
    tag: "深夜复盘 · 反熵增",
    line1: "",
    line2: "今晚就\n[先上场]",
    sub: "用作品对抗焦虑，比想明白重要",
  },
  L1: {
    name: "暖纸晨光 · Kinfolk 清透流",
    tone: "light",
    defaultRatio: "3:4",
    needsCutout: false,
    image: "assets/demo_portraits/L1_warm_daylight.jpg",
    en: "Clarity",
    tag: "清醒复盘 · 反焦虑",
    line1: "停止精神内耗",
    line2: "先找回\n[掌控感]",
    sub: "晚间 1 小时的清醒秩序",
  },
  L2: {
    name: "奶油宝蓝 · 浅底景深穿插流",
    tone: "light",
    defaultRatio: "3:4",
    needsCutout: true,
    image: "assets/demo_portraits/L2_cream_cobalt.jpg",
    cutout: "assets/cutouts/L2_cream_cobalt_cutout.png",
    en: "FOCUS",
    tag: "深度专注 · 拒绝伪努力",
    line1: "",
    line2: "只做[一件事]",
    sub: "把注意力从噪音里收回来，效率翻倍",
  },
  L3: {
    name: "北欧银白建筑 · 极简科技数字流",
    tone: "light",
    defaultRatio: "3:4",
    needsCutout: false,
    image: "assets/demo_portraits/L3_nordic_concrete.jpg",
    num: "01",
    tag: "普通人落地 AI 实测",
    line1: "",
    line2: "跑通[一人系统]",
    sub: "少追十个花哨工具，只留最稳一条路",
  },
  W1: {
    name: "古典厚涂油画 · 宽银幕史诗流（2.35:1 专属）",
    tone: "dark-art",
    defaultRatio: "2.35:1",
    needsCutout: false,
    image: "assets/wechat_art/W1_oil_lighthouse.jpg",
    en: "Before Dawn",
    tag: "",
    line1: "36 岁还迷茫",
    line2: "先做件[小事]",
    sub: "把焦虑关在门外，今晚先上场",
  },
  W2: {
    name: "浅色超现实建筑诗意画（2.35:1 专属）",
    tone: "light-art",
    defaultRatio: "2.35:1",
    needsCutout: false,
    image: "assets/wechat_art/W2_surreal_doorway.jpg",
    en: "Clarity",
    tag: "",
    line1: "停止精神内耗",
    line2: "先找回[掌控感]",
    sub: "普通上班族的晚间 1 小时秩序",
  },
  W3: {
    name: "现代浮世绘木刻版画 · 东方书脊长卷（2.35:1 专属）",
    tone: "dark-art",
    defaultRatio: "2.35:1",
    needsCutout: false,
    image: "assets/wechat_art/W3_woodblock_lantern.jpg",
    en: "GROWTH",
    tag: "长期主义",
    line1: "",
    line2: "慢慢\n[长出自己]",
    sub: "关掉噪音，找回属于你的心流节奏",
  },
  W4: {
    name: "包豪斯光学概念静物 · 工业美学流（2.35:1 专属）",
    tone: "dark-art",
    defaultRatio: "2.35:1",
    needsCutout: false,
    image: "assets/wechat_art/W4_bauhaus_prism.jpg",
    en: "SYSTEM",
    tag: "AI 实操 · 效率系统",
    line1: "别再死背教程",
    line2: "用 AI [造系统]",
    sub: "缺什么现学什么，普通人每天省下 2 小时",
  },
};

function parseArgs(argv) {
  const opts = { ratios: [] };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--template" || a === "-t") opts.template = argv[++i];
    else if (a === "--ratio" || a === "-r") opts.ratios.push(...argv[++i].split(","));
    else if (a === "--all-ratios") opts.ratios.push("3:4", "4:3", "2.35:1");
    else if (a === "--image" || a === "-i") opts.image = argv[++i];
    else if (a === "--cutout") opts.cutout = argv[++i];
    else if (a === "--no-cutout") opts.noCutout = true;
    else if (a === "--en") opts.en = argv[++i];
    else if (a === "--num") opts.num = argv[++i];
    else if (a === "--num-label") opts.numLabel = argv[++i];
    else if (a === "--tag") opts.tag = argv[++i];
    else if (a === "--line1") opts.line1 = argv[++i];
    else if (a === "--line2" || a === "--title") opts.line2 = argv[++i];
    else if (a === "--sub") opts.sub = argv[++i];
    else if (a === "--out" || a === "-o") opts.out = argv[++i];
    else if (a === "--html-out") opts.htmlOut = argv[++i];
    else if (a === "--no-thumb") opts.noThumb = true;
    else if (a === "--list") opts.list = true;
  }
  return opts;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderRichText(raw, { popClass = "pop", wrapLatin = false, newlineAsBreak = true } = {}) {
  const text = String(raw || "").replace(/\\n/g, "\n");
  const lines = text.split("\n");
  return lines
    .map((line, idx) => {
      const tokens = line.split(/(\[[^\]]+\])/g);
      const rendered = tokens
        .map((tok) => {
          if (!tok) return "";
          if (tok.startsWith("[") && tok.endsWith("]")) {
            return `<span class="${popClass}">${escapeHtml(tok.slice(1, -1))}</span>`;
          }
          if (wrapLatin) {
            return tok
              .split(/([A-Za-z0-9]+)/g)
              .map((part) =>
                /^[A-Za-z0-9]+$/.test(part)
                  ? `<span class="en-inline">${escapeHtml(part)}</span>`
                  : escapeHtml(part)
              )
              .join("");
          }
          return escapeHtml(tok);
        })
        .join("");
      if (!newlineAsBreak) return rendered;
      return idx === 0 ? rendered : `<br/>${rendered}`;
    })
    .join("");
}

function ensureCutout(imageAbsPath, explicitCutoutPath) {
  if (explicitCutoutPath && fs.existsSync(explicitCutoutPath)) {
    return explicitCutoutPath;
  }
  if (process.platform !== "darwin") {
    console.error(
      "Auto Apple Vision cutout requires macOS. On Linux/Windows, pass a transparent foreground PNG via --cutout <path.png> (e.g. from rembg), or use templates D2/D3/D5/L1/L3."
    );
    process.exit(1);
  }
  const hash = crypto
    .createHash("sha1")
    .update(imageAbsPath + ":" + fs.statSync(imageAbsPath).mtimeMs)
    .digest("hex")
    .slice(0, 10);
  const cached = path.join(
    WORKSPACE_ROOT,
    "assets",
    "cutouts",
    `auto_${path.basename(imageAbsPath, path.extname(imageAbsPath))}_${hash}.png`
  );
  if (fs.existsSync(cached)) return cached;
  fs.mkdirSync(path.dirname(cached), { recursive: true });
  try {
    execFileSync("swift", [CUTOUT_SCRIPT, imageAbsPath, cached], { stdio: ["ignore", "inherit", "pipe"] });
    return cached;
  } catch (err) {
    const stderr = err && err.stderr ? err.stderr.toString("utf8") : "";
    if (stderr.includes("No foreground subject detected")) {
      console.warn(
        "Warning: No foreground subject detected for cutout; continuing without depth-sandwich layer (pass --no-cutout to skip detection)."
      );
      return "";
    }
    if (stderr) process.stderr.write(stderr);
    throw err;
  }
}

const GRAIN_SVG = (opacity = 0.042, blend = "overlay") =>
  `<svg class="grain" style="opacity:${opacity};mix-blend-mode:${blend};" xmlns="http://www.w3.org/2000/svg"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`;

/**
 * Helper: renders the ambient blurred wing backdrop needed when a 3:4 portrait still
 * is staged cleanly at natural face-preserving scale on 4:3 or 2.35:1 canvases.
 */
function wingBackdropCss(blurPx = 44, brightness = 0.82, objPos = "50% 45%") {
  return `
    .wing-bg {
      position: absolute; inset: -40px; width: calc(100% + 80px); height: calc(100% + 80px);
      object-fit: cover; object-position: ${objPos};
      filter: blur(${blurPx}px) brightness(${brightness}) saturate(1.04);
      z-index: 0; pointer-events: none;
    }
  `;
}

function buildHtml(tpl, ratioKey, data) {
  const { width, height } = RATIO_SPECS[ratioKey];
  const imgUrl = pathToFileURL(data.imageAbs).href;
  const cutUrl = data.cutoutAbs ? pathToFileURL(data.cutoutAbs).href : "";
  const isV = ratioKey === "3:4";
  const isH = ratioKey === "4:3";
  const isW = ratioKey === "2.35:1";

  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${width}px; height: ${height}px; overflow: hidden;
      -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
    }
    .canvas { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; }
    .grain { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 99; }
  `;

  // ---------------------------------------------------------------------------
  // D1 — GQ Depth-Sandwich Hero (Midnight Black / Soft White / Acid Lime)
  // ---------------------------------------------------------------------------
  if (tpl === "D1") {
    const titleHtml = renderRichText(data.line2, { popClass: "accent", wrapLatin: true });
    // In 4:3, stage portrait naturally on right-center (width 940px) so left headline never touches face;
    // In 2.35:1, stage portrait naturally inside centered 766px square (height 100%, width 680px) so FULL face + shoulders stay crisp inside 1:1 crop!
    const stageRect = isV
      ? "inset: 0; width: 1080px; height: 1440px; object-fit: cover; object-position: 50% 48%; transform: scale(1.04);"
      : isH
      ? "top: 0; right: -40px; width: 920px; height: 1080px; object-fit: cover; object-position: 50% 34%; -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 22%, black 100%); mask-image: linear-gradient(90deg, transparent 0%, black 22%, black 100%);"
      : "top: 0; left: 572px; width: 656px; height: 766px; object-fit: cover; object-position: 50% 34%; -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%); mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%);";

    const css = `
      ${baseCss}
      html, body, .canvas { background: #0B0B0C; }
      ${wingBackdropCss(48, 0.55)}
      .still-bg, .still-fg { position: absolute; ${stageRect} }
      .still-bg { filter: contrast(1.06) saturate(1.08) brightness(0.95); z-index: 1; }
      .still-fg { filter: contrast(1.06) saturate(1.08); z-index: 4; pointer-events: none; }
      .top-vignette {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background: ${
          isW
            ? "linear-gradient(180deg, rgba(11,11,12,0.72) 0%, rgba(11,11,12,0.12) 34%, rgba(11,11,12,0.0) 56%)"
            : "linear-gradient(180deg, rgba(11,11,12,0.72) 0%, rgba(11,11,12,0.20) 28%, rgba(11,11,12,0.0) 48%)"
        };
      }
      .masthead-back {
        position: absolute; z-index: 3; text-align: center;
        font-family: "Anton", sans-serif; line-height: 0.88;
        letter-spacing: 0.03em; padding-left: 0.03em;
        background: linear-gradient(180deg, rgba(244,245,247,0.95) 0%, rgba(244,245,247,0.56) 100%);
        -webkit-background-clip: text; background-clip: text; color: transparent;
        ${
          isV
            ? "top: 266px; left: 0; right: 0; font-size: 342px;"
            : isH
            ? "top: 74px; left: 60px; right: 60px; font-size: 318px;"
            : "top: 48px; left: 517px; width: 766px; font-size: 218px;"
        }
      }
      .bottom-scrim {
        position: absolute; inset: 0; z-index: 5; pointer-events: none;
        background: ${
          isH
            ? "linear-gradient(90deg, rgba(11,11,12,0.92) 0%, rgba(11,11,12,0.72) 42%, rgba(11,11,12,0.0) 68%), linear-gradient(180deg, rgba(11,11,12,0.0) 64%, rgba(11,11,12,0.92) 100%)"
            : isW
            ? "linear-gradient(180deg, rgba(11,11,12,0.0) 50%, rgba(11,11,12,0.72) 74%, rgba(11,11,12,0.96) 100%)"
            : "linear-gradient(180deg, rgba(11,11,12,0.0) 56%, rgba(11,11,12,0.70) 75%, rgba(11,11,12,0.96) 94%)"
        };
      }
      .title-block {
        position: absolute; z-index: 6; display: flex; flex-direction: column;
        ${
          isV
            ? "left: 84px; right: 84px; bottom: 142px; align-items: flex-start;"
            : isH
            ? "left: 96px; bottom: 92px; width: 690px; align-items: flex-start;"
            : "left: 552px; width: 696px; bottom: 38px; align-items: center; text-align: center;"
        }
      }
      .eyebrow { display: inline-flex; align-items: center; gap: 12px; margin-bottom: ${isW ? "8px" : "16px"}; }
      .eyebrow-bar { width: 5px; height: ${isW ? "20px" : "26px"}; background: #C6F432; }
      .eyebrow-text {
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: 700;
        font-size: ${isW ? "20px" : "26px"}; letter-spacing: 0.16em; color: rgba(244,245,247,0.9);
      }
      .cn-line1 {
        font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700;
        font-size: ${isW ? "38px" : isH ? "52px" : "66px"}; line-height: 1.14;
        letter-spacing: 0.04em; color: rgba(244,245,247,0.92);
      }
      .cn-line2 {
        margin-top: 4px; font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700;
        font-size: ${isW ? "86px" : isH ? "112px" : "136px"}; line-height: 1.06;
        letter-spacing: 0.02em; color: #F4F5F7; text-shadow: 0 12px 36px rgba(0,0,0,0.65); white-space: nowrap;
      }
      .cn-line2 .en-inline {
        font-family: "InterTight", sans-serif; font-weight: 800;
        font-size: ${isW ? "88px" : isH ? "114px" : "138px"}; letter-spacing: -0.02em; margin-right: 10px;
      }
      .cn-line2 .accent { color: #C6F432; }
      .sub-row {
        margin-top: ${isW ? "12px" : "22px"}; width: 100%; padding-top: ${isW ? "10px" : "18px"};
        border-top: 1px solid rgba(244,245,247,0.2);
        display: flex; align-items: center; justify-content: ${isW ? "center" : "space-between"}; gap: 14px;
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: 500;
        font-size: ${isW ? "20px" : "25px"}; letter-spacing: 0.10em; color: rgba(244,245,247,0.74);
      }
      .sub-row .dot { width: 9px; height: 9px; border-radius: 50%; background: #C6F432; box-shadow: 0 0 14px rgba(198,244,50,0.65); }
    `;
    const body = `
      <div class="canvas">
        ${isV ? "" : `<img class="wing-bg" src="${imgUrl}" alt="" />`}
        <img class="still-bg" src="${imgUrl}" alt="" />
        <div class="top-vignette"></div>
        <div class="masthead-back">${escapeHtml(data.en)}</div>
        ${cutUrl ? `<img class="still-fg" src="${cutUrl}" alt="" />` : ""}
        <div class="bottom-scrim"></div>
        <div class="title-block">
          ${data.tag ? `<div class="eyebrow"><span class="eyebrow-bar"></span><span class="eyebrow-text">${escapeHtml(data.tag)}</span></div>` : ""}
          ${data.line1 ? `<div class="cn-line1">${escapeHtml(data.line1)}</div>` : ""}
          <h1 class="cn-line2">${titleHtml}</h1>
          ${data.sub ? `<div class="sub-row"><span>${escapeHtml(data.sub)}</span>${isW ? "" : '<span class="dot"></span>'}</div>` : ""}
        </div>
      </div>
      ${GRAIN_SVG(0.042, "overlay")}
    `;
    return wrapDoc(css, body);
  }

  // ---------------------------------------------------------------------------
  // D2 (Deep Navy Coral) & L1 (Warm Paper Daylight) — Asymmetric Thirds Split
  // ---------------------------------------------------------------------------
  if (tpl === "D2" || tpl === "L1") {
    const isLight = tpl === "L1";
    const bg = isLight ? "#F4EFE6" : "#14213D";
    const ink = isLight ? "#16181D" : "#F4EDE0";
    const leadInk = isLight ? "#34373F" : "rgba(244,237,224,0.88)";
    const accent = isLight ? "#C45318" : "#FF6B5B";
    const tagInk = isLight ? "#F6F3EC" : "#14213D";
    const titleHtml = renderRichText(data.line2, { popClass: "pop", newlineAsBreak: true });

    // In 2.35:1, place portrait cleanly at natural scale on center-right [left: 720px, width: 640px]
    // so inside the 766x766 center crop [517..1283], left half has crisp headline & right half has FULL face + shoulders!
    const stillRect = isV
      ? "inset: 0; width: 1080px; height: 1440px; object-fit: cover; object-position: 50% 50%;"
      : isH
      ? "inset: 0; width: 1440px; height: 1080px; object-fit: cover; object-position: 64% 34%;"
      : "top: 0; left: 740px; width: 620px; height: 766px; object-fit: cover; object-position: 62% 38%; -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 22%, black 82%, transparent 100%); mask-image: linear-gradient(90deg, transparent 0%, black 22%, black 82%, transparent 100%);";

    const css = `
      ${baseCss}
      html, body, .canvas { background: ${bg}; }
      ${wingBackdropCss(64, isLight ? 1.03 : 0.72, isLight ? "10% 10%" : "50% 20%")}
      .still { position: absolute; ${stillRect} filter: contrast(1.04) saturate(1.06); z-index: 1; }
      .scrim {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background: ${
          isLight
            ? isW
              ? "linear-gradient(90deg, rgba(244,239,230,0.86) 0%, rgba(244,239,230,0.72) 48%, rgba(244,239,230,0.0) 64%, rgba(244,239,230,0.28) 100%)"
              : "linear-gradient(120deg, rgba(245,240,231,0.52) 0%, rgba(245,240,231,0.16) 44%, rgba(245,240,231,0.0) 68%)"
            : isW
            ? "linear-gradient(90deg, rgba(14,24,46,0.88) 0%, rgba(14,24,46,0.76) 48%, rgba(14,24,46,0.0) 64%, rgba(14,24,46,0.68) 100%)"
            : "linear-gradient(180deg, rgba(14,24,46,0.70) 0%, rgba(14,24,46,0.18) 38%, rgba(14,24,46,0.0) 62%, rgba(14,24,46,0.45) 100%), linear-gradient(90deg, rgba(14,24,46,0.72) 0%, rgba(14,24,46,0.34) 46%, rgba(14,24,46,0.0) 72%)"
        };
      }
      .editorial-left {
        position: absolute; z-index: 4; display: flex; flex-direction: column; align-items: flex-start;
        ${
          isV
            ? "top: 102px; left: 82px; width: 620px;"
            : isH
            ? "top: 86px; left: 96px; width: 720px;"
            : "top: 56px; left: 556px; width: 420px;"
        }
      }
      .en-row {
        display: flex; align-items: center; gap: 20px;
        width: ${isV ? "916px" : isH ? "820px" : "688px"};
      }
      .en-italic {
        font-family: "InstrumentSerif", serif; font-style: italic; font-weight: 400;
        font-size: ${isW ? "122px" : isH ? "164px" : "184px"}; line-height: 0.86;
        letter-spacing: 0.01em; color: ${ink};
        ${isLight ? "" : "text-shadow: 0 10px 30px rgba(10,18,36,0.45);"}
      }
      .accent-rule {
        flex: 1; height: 1.5px; margin-top: 16px;
        background: linear-gradient(90deg, ${accent} 0%, transparent 100%);
      }
      .tag-ribbon {
        margin-top: ${isW ? "18px" : "30px"}; display: inline-block;
        padding: ${isW ? "6px 14px" : "8px 18px"}; border-radius: 2px;
        background: ${accent}; color: ${tagInk};
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: 700;
        font-size: ${isW ? "19px" : "24px"}; letter-spacing: 0.16em;
        padding-left: calc(${isW ? "14px" : "18px"} + 0.16em);
      }
      .cn-lead {
        margin-top: ${isW ? "18px" : "28px"};
        font-family: "SourceHanSerifCN", serif; font-weight: 600;
        font-size: ${isW ? "42px" : isH ? "54px" : "62px"}; line-height: 1.24;
        letter-spacing: 0.05em; color: ${leadInk};
      }
      .cn-hero {
        margin-top: ${isW ? "8px" : "12px"};
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: ${isW ? "92px" : isH ? "122px" : "136px"}; line-height: 1.06;
        letter-spacing: 0.02em; color: ${ink};
        ${isLight ? "" : "text-shadow: 0 14px 36px rgba(10,18,36,0.58);"}
      }
      .cn-hero .pop {
        font-size: ${isW ? "100px" : isH ? "134px" : "148px"}; color: ${accent};
      }
      .sub-caption {
        margin-top: ${isW ? "22px" : isH ? "42px" : "36px"};
        display: flex; align-items: center; gap: 14px;
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: ${isLight ? "700" : "500"};
        font-size: ${isW ? "20px" : "26px"}; letter-spacing: 0.11em;
        color: ${isLight ? "#2A2D34" : "rgba(244,237,224,0.84)"};
      }
      .sub-caption .dash { width: 28px; height: 2.5px; background: ${accent}; }
    `;
    const body = `
      <div class="canvas">
        ${isW ? `<img class="wing-bg" src="${imgUrl}" alt="" />` : ""}
        <img class="still" src="${imgUrl}" alt="" />
        <div class="scrim"></div>
        <div class="editorial-left">
          <div class="en-row">
            <div class="en-italic">${escapeHtml(data.en)}</div>
            <div class="accent-rule"></div>
          </div>
          ${data.tag ? `<div class="tag-ribbon">${escapeHtml(data.tag)}</div>` : ""}
          ${data.line1 ? `<div class="cn-lead">${escapeHtml(data.line1)}</div>` : ""}
          <h1 class="cn-hero">${titleHtml}</h1>
          ${data.sub ? `<div class="sub-caption"><span class="dash"></span><span>${escapeHtml(data.sub)}</span></div>` : ""}
        </div>
      </div>
      ${GRAIN_SVG(isLight ? 0.038 : 0.04, isLight ? "multiply" : "overlay")}
    `;
    return wrapDoc(css, body);
  }

  // ---------------------------------------------------------------------------
  // D3 — Wong Kar-wai Wide Poetic Cinema (Forest Green / Sand Beige / Purple)
  // ---------------------------------------------------------------------------
  if (tpl === "D3") {
    const titleHtml = renderRichText(data.line2, { popClass: "pop" });
    const stillRect = isV
      ? "inset: 0; width: 1080px; height: 1440px; object-fit: cover; object-position: 50% 42%;"
      : isH
      ? "inset: 0; width: 1440px; height: 1080px; object-fit: cover; object-position: 50% 34%;"
      : "top: 0; left: 517px; width: 766px; height: 766px; object-fit: cover; object-position: 50% 32%; -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%); mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%);";

    const css = `
      ${baseCss}
      html, body, .canvas { background: #14261B; }
      ${wingBackdropCss(44, 0.72)}
      .still { position: absolute; ${stillRect} filter: contrast(1.06) saturate(1.06); z-index: 1; }
      .scrim {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background: linear-gradient(180deg,
          rgba(15,31,22,0.72) 0%, rgba(15,31,22,0.12) 24%,
          rgba(15,31,22,0.0) 46%, rgba(15,31,22,0.68) 72%, rgba(15,31,22,0.96) 96%
        );
      }
      .top-credits {
        position: absolute; z-index: 4; display: flex; flex-direction: column; align-items: center;
        ${isW ? "top: 40px; left: 517px; width: 766px;" : isH ? "top: 66px; left: 0; right: 0;" : "top: 96px; left: 0; right: 0;"}
      }
      .en-spaced {
        font-family: "DMSerifDisplay", serif; font-size: ${isW ? "38px" : isH ? "50px" : "56px"};
        letter-spacing: 0.54em; padding-left: 0.54em; color: rgba(232,220,196,0.88);
        text-shadow: 0 6px 24px rgba(0,0,0,0.55);
      }
      .purple-needle {
        margin-top: ${isW ? "12px" : "22px"}; width: 1.5px; height: ${isW ? "30px" : "52px"};
        background: linear-gradient(180deg, #B49BFF 0%, rgba(180,155,255,0) 100%);
      }
      .bottom-poetry {
        position: absolute; z-index: 4; display: flex; flex-direction: column; align-items: center; text-align: center;
        ${
          isV
            ? "left: 80px; right: 80px; bottom: 146px;"
            : isH
            ? "left: 96px; right: 96px; bottom: 86px;"
            : "left: 536px; width: 728px; bottom: 42px;"
        }
      }
      .flank-label { display: flex; align-items: center; gap: 18px; margin-bottom: ${isW ? "10px" : "20px"}; }
      .flank-line { width: ${isW ? "48px" : "72px"}; height: 1px; background: rgba(180,155,255,0.62); }
      .flank-text {
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: 500;
        font-size: ${isW ? "20px" : "25px"}; letter-spacing: 0.24em; padding-left: 0.24em; color: #E8DCC4;
      }
      .cn-title {
        font-family: "HuiwenMincho", "SourceHanSerifCN", serif; font-weight: 600;
        font-size: ${isW ? "92px" : isH ? "124px" : "132px"}; line-height: 1.12;
        letter-spacing: 0.06em; padding-left: 0.06em; color: #E8DCC4;
        text-shadow: 0 12px 34px rgba(0,0,0,0.72); white-space: nowrap;
      }
      .cn-title .pop {
        color: #C2A8FF; text-shadow: 0 0 38px rgba(139,92,246,0.48), 0 12px 34px rgba(0,0,0,0.68);
      }
      .cinema-sub {
        margin-top: ${isW ? "12px" : "22px"}; font-family: "HarmonyOSSansSC", sans-serif; font-weight: 500;
        font-size: ${isW ? "20px" : "27px"}; letter-spacing: 0.16em; padding-left: 0.16em; color: rgba(232,220,196,0.76);
      }
    `;
    const body = `
      <div class="canvas">
        ${isW ? `<img class="wing-bg" src="${imgUrl}" alt="" />` : ""}
        <img class="still" src="${imgUrl}" alt="" />
        <div class="scrim"></div>
        <div class="top-credits">
          <div class="en-spaced">${escapeHtml(data.en)}</div>
          <div class="purple-needle"></div>
        </div>
        <div class="bottom-poetry">
          ${data.tag ? `<div class="flank-label"><span class="flank-line"></span><span class="flank-text">${escapeHtml(data.tag)}</span><span class="flank-line"></span></div>` : ""}
          <h1 class="cn-title">${titleHtml}</h1>
          ${data.sub ? `<p class="cinema-sub">${escapeHtml(data.sub)}</p>` : ""}
        </div>
      </div>
      ${GRAIN_SVG(0.045, "overlay")}
    `;
    return wrapDoc(css, body);
  }

  // ---------------------------------------------------------------------------
  // D4 — Cobalt Architectural Ghost Outline Depth + Neon Lime Highlighter
  // ---------------------------------------------------------------------------
  if (tpl === "D4") {
    const ghostLines = String(data.en || "BUILD\nFIRST").replace(/\\n/g, "\n").split("\n");
    const titleHtml = renderRichText(data.line2, { popClass: "hl-mark" });
    const stageRect = isV
      ? "inset: 0; width: 1080px; height: 1440px; object-fit: cover; object-position: 50% 50%; transform: scale(1.03);"
      : isH
      ? "inset: 0; width: 1440px; height: 1080px; object-fit: cover; object-position: 50% 34%;"
      : "top: 0; left: 562px; width: 676px; height: 766px; object-fit: cover; object-position: 50% 36%; -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%); mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%);";

    const css = `
      ${baseCss}
      html, body, .canvas { background: #071948; }
      ${wingBackdropCss(44, 0.72)}
      .still-bg, .still-fg { position: absolute; ${stageRect} }
      .still-bg { filter: contrast(1.08) saturate(1.22) brightness(0.95); z-index: 1; }
      .cobalt-grade {
        position: absolute; inset: 0; z-index: 2; pointer-events: none; mix-blend-mode: multiply;
        background: linear-gradient(180deg, rgba(3,28,118,0.44) 0%, rgba(3,28,118,0.16) 45%, rgba(4,16,56,0.0) 60%);
      }
      .ghost-stack {
        position: absolute; z-index: 3; display: flex; flex-direction: column; align-items: center; pointer-events: none;
        ${
          isV
            ? "top: 152px; left: 0; right: 0;"
            : isH
            ? "top: 56px; left: 0; right: 0;"
            : "top: 28px; left: 517px; width: 766px;"
        }
      }
      .ghost-word {
        font-family: "BebasNeue", sans-serif;
        font-size: ${isW ? "174px" : isH ? "244px" : "294px"};
        line-height: 0.83; letter-spacing: 0.08em; padding-left: 0.08em;
        color: transparent; -webkit-text-stroke: ${isW ? "2.4px" : "3px"} rgba(185,252,1,0.58);
      }
      .ghost-word.second { -webkit-text-stroke: ${isW ? "2px" : "2.5px"} rgba(244,245,247,0.42); }
      .still-fg { filter: contrast(1.06) saturate(1.1); z-index: 4; pointer-events: none; }
      .scrim {
        position: absolute; inset: 0; z-index: 5; pointer-events: none;
        background: linear-gradient(180deg,
          rgba(4,16,58,0.34) 0%, rgba(4,16,58,0.0) 18%,
          rgba(4,16,58,0.0) 52%, rgba(4,16,58,0.78) 76%, rgba(4,16,58,0.96) 95%
        );
      }
      .bottom-punch {
        position: absolute; z-index: 6; display: flex; flex-direction: column; align-items: center; text-align: center;
        ${
          isV
            ? "left: 80px; right: 80px; bottom: 142px;"
            : isH
            ? "left: 96px; right: 96px; bottom: 84px;"
            : "left: 540px; width: 720px; bottom: 38px;"
        }
      }
      .cn-top {
        font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700;
        font-size: ${isW ? "52px" : isH ? "76px" : "84px"}; line-height: 1.12;
        letter-spacing: 0.04em; color: #F4F5F7; text-shadow: 0 10px 30px rgba(3,12,48,0.72);
      }
      .cn-bottom {
        margin-top: ${isW ? "8px" : "14px"}; display: inline-flex; align-items: center; gap: 14px;
        font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700;
        font-size: ${isW ? "74px" : isH ? "104px" : "112px"}; line-height: 1.05; color: #F4F5F7; white-space: nowrap;
      }
      .hl-mark {
        display: inline-block; padding: ${isW ? "4px 18px 7px 18px" : "6px 26px 10px 26px"};
        background: #B9FC01; color: #061447; border-radius: 3px; letter-spacing: 0.03em;
        box-shadow: 0 12px 36px rgba(185,252,1,0.28);
      }
      .sub {
        margin-top: ${isW ? "12px" : "22px"}; font-family: "HarmonyOSSansSC", sans-serif; font-weight: 500;
        font-size: ${isW ? "20px" : "27px"}; letter-spacing: 0.14em; color: rgba(244,245,247,0.82);
      }
    `;
    const body = `
      <div class="canvas">
        ${isW ? `<img class="wing-bg" src="${imgUrl}" alt="" />` : ""}
        <img class="still-bg" src="${imgUrl}" alt="" />
        <div class="cobalt-grade"></div>
        <div class="ghost-stack">
          ${ghostLines.map((w, i) => `<div class="ghost-word ${i > 0 ? "second" : ""}">${escapeHtml(w)}</div>`).join("")}
        </div>
        ${cutUrl ? `<img class="still-fg" src="${cutUrl}" alt="" />` : ""}
        <div class="scrim"></div>
        <div class="bottom-punch">
          ${data.line1 ? `<div class="cn-top">${escapeHtml(data.line1)}</div>` : ""}
          <h1 class="cn-bottom">${titleHtml}</h1>
          ${data.sub ? `<p class="sub">${escapeHtml(data.sub)}</p>` : ""}
        </div>
      </div>
      ${GRAIN_SVG(0.042, "overlay")}
    `;
    return wrapDoc(css, body);
  }

  // ---------------------------------------------------------------------------
  // D5 — Sculptural Numeral Anchor + Chiaroscuro Side Profile
  // ---------------------------------------------------------------------------
  if (tpl === "D5") {
    const titleHtml = renderRichText(data.line2, { popClass: "pop", newlineAsBreak: true });
    const stillRect = isV
      ? "inset: 0; width: 1080px; height: 1440px; object-fit: cover; object-position: 50% 50%;"
      : isH
      ? "inset: 0; width: 1440px; height: 1080px; object-fit: cover; object-position: 64% 40%;"
      : "top: 0; left: 730px; width: 640px; height: 766px; object-fit: cover; object-position: 58% 42%; -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 22%, black 82%, transparent 100%); mask-image: linear-gradient(90deg, transparent 0%, black 22%, black 82%, transparent 100%);";

    const css = `
      ${baseCss}
      html, body, .canvas { background: #141416; }
      ${wingBackdropCss(44, 0.6)}
      .still { position: absolute; ${stillRect} filter: contrast(1.06) saturate(1.05); z-index: 1; }
      .scrim {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background: ${
          isW
            ? "linear-gradient(90deg, rgba(18,18,20,0.88) 0%, rgba(18,18,20,0.74) 48%, rgba(18,18,20,0.0) 64%, rgba(18,18,20,0.72) 100%)"
            : "linear-gradient(125deg, rgba(18,18,20,0.72) 0%, rgba(18,18,20,0.22) 44%, rgba(18,18,20,0.0) 68%), linear-gradient(180deg, rgba(18,18,20,0.0) 70%, rgba(18,18,20,0.76) 100%)"
        };
      }
      .stage-left {
        position: absolute; z-index: 4; display: flex; flex-direction: column; align-items: flex-start;
        ${
          isV
            ? "top: 84px; left: 78px;"
            : isH
            ? "top: 82px; left: 96px;"
            : "top: 52px; left: 556px; width: 420px;"
        }
      }
      .numeral-row { display: flex; align-items: flex-end; gap: 16px; }
      .giant-num {
        font-family: "DMSerifDisplay", serif; font-style: italic;
        font-size: ${isW ? "196px" : isH ? "274px" : "316px"}; line-height: 0.78;
        letter-spacing: -0.04em; padding-right: 12px;
        background: linear-gradient(180deg, #F06A38 0%, #C84418 100%);
        -webkit-background-clip: text; background-clip: text; color: transparent;
      }
      .side-cn {
        padding-bottom: ${isW ? "12px" : "18px"};
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: ${isW ? "44px" : isH ? "58px" : "62px"}; line-height: 1.08; color: #F4EDE0;
      }
      .divider {
        margin-top: ${isW ? "18px" : "28px"}; width: ${isW ? "340px" : "440px"}; height: 1px;
        background: linear-gradient(90deg, rgba(240,106,56,0.85) 0%, rgba(244,237,224,0.12) 100%);
      }
      .cn-headline {
        margin-top: ${isW ? "16px" : "26px"};
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: ${isW ? "84px" : isH ? "104px" : "112px"}; line-height: 1.12;
        letter-spacing: 0.03em; color: #F4EDE0; text-shadow: 0 12px 32px rgba(0,0,0,0.62);
      }
      .cn-headline .pop { color: #F06A38; }
      .bottom-note {
        position: absolute; z-index: 4; display: flex; flex-direction: column; gap: 8px;
        ${
          isV
            ? "left: 82px; bottom: 144px;"
            : isH
            ? "left: 96px; bottom: 86px;"
            : "left: 556px; bottom: 44px;"
        }
      }
      .note-tag {
        display: inline-flex; align-items: center; gap: 10px;
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: 700;
        font-size: ${isW ? "19px" : "24px"}; letter-spacing: 0.14em; color: #F06A38;
      }
      .note-sq { width: 8px; height: 8px; background: #F06A38; }
      .note-sub {
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: 500;
        font-size: ${isW ? "20px" : "27px"}; letter-spacing: 0.10em; color: rgba(244,237,224,0.82);
      }
    `;
    const body = `
      <div class="canvas">
        ${isW ? `<img class="wing-bg" src="${imgUrl}" alt="" />` : ""}
        <img class="still" src="${imgUrl}" alt="" />
        <div class="scrim"></div>
        <div class="stage-left">
          <div class="numeral-row">
            <div class="giant-num">${escapeHtml(data.num)}</div>
            ${data.numLabel ? `<div class="side-cn">${escapeHtml(data.numLabel)}</div>` : ""}
          </div>
          <div class="divider"></div>
          <h1 class="cn-headline">${titleHtml}</h1>
        </div>
        <div class="bottom-note">
          ${data.tag ? `<div class="note-tag"><span class="note-sq"></span>${escapeHtml(data.tag)}</div>` : ""}
          ${data.sub ? `<div class="note-sub">${escapeHtml(data.sub)}</div>` : ""}
        </div>
      </div>
      ${GRAIN_SVG(0.044, "overlay")}
    `;
    return wrapDoc(css, body);
  }

  // ---------------------------------------------------------------------------
  // L2 — Cream Cobalt Daylight Depth Hero (Warm Cream / Deep Cobalt / Vermilion)
  // ---------------------------------------------------------------------------
  if (tpl === "L2") {
    const titleHtml = renderRichText(data.line2, { popClass: "pop" });
    const stageRect = isV
      ? "inset: 0; width: 1080px; height: 1440px; object-fit: cover; object-position: 50% 48%; transform: scale(1.03);"
      : isH
      ? "inset: 0; width: 1440px; height: 1080px; object-fit: cover; object-position: 50% 34%;"
      : "top: 0; left: 562px; width: 676px; height: 766px; object-fit: cover; object-position: 50% 36%; -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%); mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%);";

    const css = `
      ${baseCss}
      html, body, .canvas { background: #F4ECE0; }
      ${wingBackdropCss(64, 1.03, "50% 8%")}
      .still-bg, .still-fg { position: absolute; ${stageRect} filter: contrast(1.03) saturate(1.04); }
      .still-bg { z-index: 1; }
      .masthead-back {
        position: absolute; z-index: 3; text-align: center;
        font-family: "Anton", sans-serif; line-height: 0.88;
        letter-spacing: 0.03em; padding-left: 0.03em;
        background: linear-gradient(180deg, #0032A8 0%, #1B4FD1 100%);
        -webkit-background-clip: text; background-clip: text; color: transparent;
        ${
          isV
            ? "top: 274px; left: 0; right: 0; font-size: 364px;"
            : isH
            ? "top: 66px; left: 0; right: 0; font-size: 318px;"
            : "top: 38px; left: 517px; width: 766px; font-size: 224px;"
        }
      }
      .still-fg { z-index: 4; pointer-events: none; }
      .bottom-scrim {
        position: absolute; inset: 0; z-index: 5; pointer-events: none;
        background: linear-gradient(180deg,
          rgba(12,24,58,0.0) 0%, rgba(12,24,58,0.0) ${isW ? "56%" : "68%"},
          rgba(12,24,58,0.72) ${isW ? "74%" : "81%"}, rgba(10,20,48,0.95) 95%
        );
      }
      .title-block {
        position: absolute; z-index: 6; display: flex; flex-direction: column; align-items: center; text-align: center;
        ${
          isV
            ? "left: 84px; right: 84px; bottom: 140px;"
            : isH
            ? "left: 96px; right: 96px; bottom: 82px;"
            : "left: 536px; width: 728px; bottom: 38px;"
        }
      }
      .eyebrow {
        display: inline-flex; align-items: center; gap: 14px; margin-bottom: ${isW ? "8px" : "16px"};
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: 700;
        font-size: ${isW ? "19px" : "25px"}; letter-spacing: 0.18em; color: #FAF3E3;
      }
      .eyebrow .dot { width: 8px; height: 8px; background: #FF4D3D; border-radius: 50%; }
      .cn-title {
        font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: ${isW ? "90px" : isH ? "122px" : "134px"}; line-height: 1.08;
        letter-spacing: 0.04em; padding-left: 0.04em; color: #FAF3E3;
        text-shadow: 0 10px 30px rgba(6,14,36,0.55); white-space: nowrap;
      }
      .cn-title .pop { color: #FF5545; }
      .cn-sub {
        margin-top: ${isW ? "10px" : "18px"}; font-family: "HarmonyOSSansSC", sans-serif; font-weight: 500;
        font-size: ${isW ? "20px" : "27px"}; letter-spacing: 0.14em; color: rgba(250,243,227,0.82);
      }
    `;
    const body = `
      <div class="canvas">
        ${isW ? `<img class="wing-bg" src="${imgUrl}" alt="" />` : ""}
        <img class="still-bg" src="${imgUrl}" alt="" />
        <div class="masthead-back">${escapeHtml(data.en)}</div>
        ${cutUrl ? `<img class="still-fg" src="${cutUrl}" alt="" />` : ""}
        <div class="bottom-scrim"></div>
        <div class="title-block">
          ${data.tag ? `<div class="eyebrow"><span class="dot"></span>${escapeHtml(data.tag)}<span class="dot"></span></div>` : ""}
          <h1 class="cn-title">${titleHtml}</h1>
          ${data.sub ? `<p class="cn-sub">${escapeHtml(data.sub)}</p>` : ""}
        </div>
      </div>
      ${GRAIN_SVG(0.036, "multiply")}
    `;
    return wrapDoc(css, body);
  }

  // ---------------------------------------------------------------------------
  // W1–W4 — Dedicated Unchained 2.35:1 Cinemascope WeChat Art Gallery Masters
  // ---------------------------------------------------------------------------
  if (tpl === "W1") {
    const titleHtml = renderRichText(data.line2, { popClass: "gold" });
    const css = `
      ${baseCss}
      html, body, .canvas { background: #0D1622; }
      .art {
        position: absolute; inset: 0; width: 100%; height: 100%;
        object-fit: cover; object-position: 50% 60%; filter: contrast(1.05) saturate(1.08); z-index: 1;
      }
      .scrim {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background:
          linear-gradient(90deg, rgba(8,14,22,0.82) 0%, rgba(8,14,22,0.58) 38%, rgba(8,14,22,0.14) 60%, rgba(8,14,22,0.0) 76%),
          linear-gradient(180deg, rgba(8,14,22,0.32) 0%, rgba(8,14,22,0.0) 40%, rgba(8,14,22,0.38) 100%);
      }
      .cine-left {
        position: absolute; top: 0; bottom: 0; left: 118px; width: 860px; z-index: 4;
        display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
      }
      .en-row { display: flex; align-items: center; gap: 26px; width: 760px; }
      .en-poem {
        font-family: "InstrumentSerif", serif; font-style: italic; font-weight: 400;
        font-size: 92px; line-height: 0.88; letter-spacing: 0.02em;
        color: rgba(246,236,216,0.9); white-space: nowrap; text-shadow: 0 8px 28px rgba(6,11,18,0.55);
      }
      .gold-horizon { flex: 1; height: 1.5px; margin-top: 12px; background: linear-gradient(90deg, #F6B254 0%, transparent 100%); }
      .cn-lead {
        margin-top: 28px; font-family: "HuiwenMincho", "SourceHanSerifCN", serif; font-weight: 600;
        font-size: 52px; line-height: 1.2; letter-spacing: 0.12em; color: rgba(246,236,216,0.88);
        text-shadow: 0 6px 24px rgba(6,11,18,0.72);
      }
      .cn-hero {
        margin-top: 14px; font-family: "HuiwenMincho", "SourceHanSerifCN", serif; font-weight: 600;
        font-size: 138px; line-height: 1.04; letter-spacing: 0.06em; color: #F6ECD8;
        text-shadow: 0 14px 40px rgba(6,11,18,0.8); white-space: nowrap;
      }
      .cn-hero .gold { color: #F6B254; text-shadow: 0 0 42px rgba(246,178,84,0.36), 0 14px 40px rgba(6,11,18,0.78); }
      .sub-row {
        margin-top: 34px; display: flex; align-items: center; gap: 18px;
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: 500; font-size: 25px; letter-spacing: 0.16em;
        color: rgba(246,236,216,0.8); text-shadow: 0 4px 18px rgba(6,11,18,0.85);
      }
      .sub-row .dash { width: 38px; height: 2px; background: #F6B254; }
    `;
    const body = `
      <div class="canvas">
        <img class="art" src="${imgUrl}" alt="" />
        <div class="scrim"></div>
        <div class="cine-left">
          ${data.en ? `<div class="en-row"><div class="en-poem">${escapeHtml(data.en)}</div><div class="gold-horizon"></div></div>` : ""}
          ${data.line1 ? `<div class="cn-lead">${escapeHtml(data.line1)}</div>` : ""}
          <h1 class="cn-hero">${titleHtml}</h1>
          ${data.sub ? `<div class="sub-row"><span class="dash"></span><span>${escapeHtml(data.sub)}</span></div>` : ""}
        </div>
      </div>
      ${GRAIN_SVG(0.038, "overlay")}
    `;
    return wrapDoc(css, body);
  }

  if (tpl === "W2") {
    const titleHtml = renderRichText(data.line2, { popClass: "amber" });
    const css = `
      ${baseCss}
      html, body, .canvas { background: #EFE9DF; }
      .art {
        position: absolute; inset: 0; width: 100%; height: 100%;
        object-fit: cover; object-position: 50% 58%; filter: contrast(1.03) saturate(1.05); z-index: 1;
      }
      .veil {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background: linear-gradient(90deg, rgba(242,237,228,0.52) 0%, rgba(242,237,228,0.22) 38%, rgba(242,237,228,0.0) 56%);
      }
      .cine-left {
        position: absolute; top: 0; bottom: 0; left: 118px; width: 840px; z-index: 4;
        display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
      }
      .en-row { display: flex; align-items: center; gap: 26px; width: 780px; }
      .en-italic {
        font-family: "InstrumentSerif", serif; font-style: italic; font-weight: 400;
        font-size: 118px; line-height: 0.84; color: #1A1C21; white-space: nowrap;
      }
      .rule { flex: 1; height: 1.5px; margin-top: 14px; background: linear-gradient(90deg, #C45318 0%, transparent 100%); }
      .cn-lead {
        margin-top: 28px; font-family: "SourceHanSerifCN", serif; font-weight: 600;
        font-size: 46px; line-height: 1.24; letter-spacing: 0.08em; color: #363940;
      }
      .cn-hero {
        margin-top: 10px; font-family: "SourceHanSerifCN", serif; font-weight: 700;
        font-size: 132px; line-height: 1.06; letter-spacing: 0.03em; color: #16181D; white-space: nowrap;
      }
      .cn-hero .amber { color: #C45318; }
      .bottom-note {
        margin-top: 38px; display: flex; align-items: center; gap: 16px;
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: 700; font-size: 24px; letter-spacing: 0.14em; color: #24272E;
      }
      .bottom-note .dash { width: 34px; height: 2.5px; background: #C45318; }
    `;
    const body = `
      <div class="canvas">
        <img class="art" src="${imgUrl}" alt="" />
        <div class="veil"></div>
        <div class="cine-left">
          ${data.en ? `<div class="en-row"><div class="en-italic">${escapeHtml(data.en)}</div><div class="rule"></div></div>` : ""}
          ${data.line1 ? `<div class="cn-lead">${escapeHtml(data.line1)}</div>` : ""}
          <h1 class="cn-hero">${titleHtml}</h1>
          ${data.sub ? `<div class="bottom-note"><span class="dash"></span><span>${escapeHtml(data.sub)}</span></div>` : ""}
        </div>
      </div>
      ${GRAIN_SVG(0.035, "multiply")}
    `;
    return wrapDoc(css, body);
  }

  if (tpl === "W3") {
    const titleHtml = renderRichText(data.line2, { popClass: "lantern", newlineAsBreak: true });
    const css = `
      ${baseCss}
      html, body, .canvas { background: #10201A; }
      .art {
        position: absolute; inset: 0; width: 100%; height: 100%;
        object-fit: cover; object-position: 50% 66%; filter: contrast(1.05) saturate(1.07); z-index: 1;
      }
      .scrim {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background: linear-gradient(90deg, rgba(10,22,18,0.80) 0%, rgba(10,22,18,0.58) 38%, rgba(10,22,18,0.12) 60%, rgba(10,22,18,0.0) 76%);
      }
      .scroll-left { position: absolute; top: 0; bottom: 0; left: 124px; z-index: 4; display: flex; align-items: center; }
      .lockup { display: flex; align-items: flex-start; gap: 36px; }
      .spine-col {
        display: flex; flex-direction: column; align-items: center; gap: 18px;
        padding-top: 12px; padding-right: 34px; border-right: 1px solid rgba(242,233,216,0.3);
      }
      .seal-dot { width: 12px; height: 12px; background: #F08243; box-shadow: 0 0 20px rgba(240,130,67,0.72); }
      .spine-text {
        writing-mode: vertical-rl; font-family: "HarmonyOSSansSC", sans-serif;
        font-weight: 500; font-size: 26px; letter-spacing: 0.42em; color: rgba(242,233,216,0.9);
      }
      .title-col { display: flex; flex-direction: column; align-items: flex-start; }
      .en-sub {
        font-family: "DMSerifDisplay", serif; font-size: 32px; letter-spacing: 0.44em;
        color: rgba(242,233,216,0.72); margin-bottom: 18px;
      }
      .cn-hero {
        font-family: "HuiwenMincho", "SourceHanSerifCN", serif; font-weight: 600;
        font-size: 124px; line-height: 1.12; letter-spacing: 0.06em; color: #F2E9D8;
        text-shadow: 0 12px 36px rgba(6,14,11,0.82);
      }
      .cn-hero .lantern { color: #F49757; text-shadow: 0 0 38px rgba(244,151,87,0.36), 0 12px 36px rgba(6,14,11,0.82); }
      .sub {
        margin-top: 32px; font-family: "HarmonyOSSansSC", sans-serif; font-weight: 500;
        font-size: 25px; letter-spacing: 0.16em; color: rgba(242,233,216,0.82);
        text-shadow: 0 4px 18px rgba(6,14,11,0.88);
      }
    `;
    const body = `
      <div class="canvas">
        <img class="art" src="${imgUrl}" alt="" />
        <div class="scrim"></div>
        <div class="scroll-left">
          <div class="lockup">
            ${data.tag ? `<div class="spine-col"><span class="seal-dot"></span><span class="spine-text">${escapeHtml(data.tag)}</span></div>` : ""}
            <div class="title-col">
              ${data.en ? `<div class="en-sub">${escapeHtml(data.en)}</div>` : ""}
              <h1 class="cn-hero">${titleHtml}</h1>
              ${data.sub ? `<p class="sub">${escapeHtml(data.sub)}</p>` : ""}
            </div>
          </div>
        </div>
      </div>
      ${GRAIN_SVG(0.04, "overlay")}
    `;
    return wrapDoc(css, body);
  }

  if (tpl === "W4") {
    const titleHtml = renderRichText(data.line2, { popClass: "hl-prism", wrapLatin: true });
    const css = `
      ${baseCss}
      html, body, .canvas { background: #080E1A; }
      .art {
        position: absolute; inset: 0; width: 100%; height: 100%;
        object-fit: cover; object-position: 50% 68%; filter: contrast(1.06) saturate(1.12); z-index: 1;
      }
      .scrim {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        background:
          linear-gradient(90deg, rgba(6,11,22,0.86) 0%, rgba(6,11,22,0.58) 44%, rgba(6,11,22,0.0) 68%),
          linear-gradient(180deg, rgba(6,11,22,0.58) 0%, rgba(6,11,22,0.0) 58%);
      }
      .cine-left {
        position: absolute; top: 94px; left: 118px; width: 920px; z-index: 4;
        display: flex; flex-direction: column; align-items: flex-start;
      }
      .ghost-en {
        position: absolute; top: -36px; left: -6px;
        font-family: "BebasNeue", sans-serif; font-size: 260px; line-height: 0.84;
        letter-spacing: 0.06em; color: transparent; -webkit-text-stroke: 2px rgba(198,244,50,0.22);
        pointer-events: none; user-select: none; z-index: 1;
      }
      .fg-stack { position: relative; z-index: 2; margin-top: 64px; display: flex; flex-direction: column; align-items: flex-start; }
      .eyebrow { display: inline-flex; align-items: center; gap: 14px; margin-bottom: 18px; }
      .eyebrow .bar { width: 6px; height: 26px; background: #C6F432; }
      .eyebrow span {
        font-family: "HarmonyOSSansSC", sans-serif; font-weight: 700; font-size: 26px;
        letter-spacing: 0.16em; color: rgba(244,245,247,0.88);
      }
      .cn-top {
        font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700; font-size: 62px;
        line-height: 1.15; letter-spacing: 0.05em; color: rgba(244,245,247,0.92);
      }
      .cn-main {
        margin-top: 14px; display: inline-flex; align-items: center; gap: 14px;
        font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700; font-size: 118px;
        line-height: 1.04; color: #F4F5F7; white-space: nowrap;
      }
      .cn-main .en-inline { font-family: "InterTight", sans-serif; font-weight: 800; font-size: 120px; letter-spacing: -0.02em; }
      .hl-prism {
        display: inline-block; padding: 6px 28px 10px 28px;
        background: #C6F432; color: #080E1A; border-radius: 3px;
        box-shadow: 0 12px 36px rgba(198,244,50,0.3);
      }
      .sub {
        margin-top: 28px; font-family: "HarmonyOSSansSC", sans-serif; font-weight: 500;
        font-size: 25px; letter-spacing: 0.14em; color: rgba(244,245,247,0.78);
      }
    `;
    const body = `
      <div class="canvas">
        <img class="art" src="${imgUrl}" alt="" />
        <div class="scrim"></div>
        <div class="cine-left">
          ${data.en ? `<div class="ghost-en">${escapeHtml(data.en)}</div>` : ""}
          <div class="fg-stack">
            ${data.tag ? `<div class="eyebrow"><span class="bar"></span><span>${escapeHtml(data.tag)}</span></div>` : ""}
            ${data.line1 ? `<div class="cn-top">${escapeHtml(data.line1)}</div>` : ""}
            <h1 class="cn-main">${titleHtml}</h1>
            ${data.sub ? `<p class="sub">${escapeHtml(data.sub)}</p>` : ""}
          </div>
        </div>
      </div>
      ${GRAIN_SVG(0.04, "overlay")}
    `;
    return wrapDoc(css, body);
  }

  // ---------------------------------------------------------------------------
  // L3 — Nordic Concrete Architectural Tech (Silver Concrete / Charcoal / Cerulean)
  // ---------------------------------------------------------------------------
  const titleHtml = renderRichText(data.line2, { popClass: "pop" });
  const stillRect = isV
    ? "inset: 0; width: 1080px; height: 1440px; object-fit: cover; object-position: 50% 42%;"
    : isH
    ? "inset: 0; width: 1440px; height: 1080px; object-fit: cover; object-position: 50% 34%;"
    : "top: 0; left: 530px; width: 740px; height: 766px; object-fit: cover; object-position: 50% 36%; -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%); mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%);";

  const css = `
    ${baseCss}
    html, body, .canvas { background: #E8ECEF; }
    ${wingBackdropCss(64, 1.04, "50% 6%")}
    .still { position: absolute; ${stillRect} filter: contrast(1.04) saturate(0.96); z-index: 1; }
    .top-wash {
      position: absolute; inset: 0; z-index: 2; pointer-events: none;
      background: ${
        isH
          ? "linear-gradient(180deg, rgba(235,239,243,0.92) 0%, rgba(235,239,243,0.74) 28%, rgba(235,239,243,0.0) 48%)"
          : isW
          ? "linear-gradient(180deg, rgba(235,239,243,0.92) 0%, rgba(235,239,243,0.78) 34%, rgba(235,239,243,0.0) 56%)"
          : "linear-gradient(180deg, rgba(235,239,243,0.88) 0%, rgba(235,239,243,0.72) 24%, rgba(235,239,243,0.12) 44%, rgba(235,239,243,0.0) 58%)"
      };
    }
    .arch-header {
      position: absolute; z-index: 4; display: flex; flex-direction: column; align-items: flex-start;
      ${
        isV
          ? "top: 124px; left: 82px; right: 82px;"
          : isH
          ? "top: 74px; left: 96px; right: 96px;"
          : "top: 44px; left: 544px; width: 712px;"
      }
    }
    .headline-row { display: flex; align-items: center; gap: ${isW ? "20px" : "28px"}; }
    .num-accent {
      font-family: "DMSerifDisplay", serif; font-style: italic;
      font-size: ${isW ? "132px" : isH ? "168px" : "198px"}; line-height: 0.80;
      color: #0369A1; letter-spacing: -0.04em;
      padding-right: ${isW ? "14px" : "18px"}; border-right: 2px solid rgba(3,105,161,0.28);
    }
    .title-col { display: flex; flex-direction: column; justify-content: center; }
    .cn-kicker {
      font-family: "HarmonyOSSansSC", sans-serif; font-weight: 700;
      font-size: ${isW ? "23px" : "30px"}; letter-spacing: 0.14em; color: rgba(20,24,31,0.72); margin-bottom: 8px;
    }
    .cn-main {
      font-family: "AlimamaShuHeiTi", sans-serif; font-weight: 700;
      font-size: ${isW ? "76px" : isH ? "102px" : "112px"}; line-height: 1.04;
      letter-spacing: 0.02em; color: #14171F; white-space: nowrap;
    }
    .cn-main .pop { color: #0369A1; }
    .arch-sub {
      margin-top: ${isW ? "16px" : "20px"}; display: inline-flex; align-items: center; gap: 14px;
      font-family: "HarmonyOSSansSC", sans-serif; font-weight: 500;
      font-size: ${isW ? "20px" : "26px"}; letter-spacing: 0.10em; color: #2E3440;
    }
    .arch-sub .bar { width: 28px; height: 3px; background: #0369A1; }
  `;
  const body = `
    <div class="canvas">
      ${isW ? `<img class="wing-bg" src="${imgUrl}" alt="" />` : ""}
      <img class="still" src="${imgUrl}" alt="" />
      <div class="top-wash"></div>
      <div class="arch-header">
        <div class="headline-row">
          <div class="num-accent">${escapeHtml(data.num)}</div>
          <div class="title-col">
            ${data.tag ? `<div class="cn-kicker">${escapeHtml(data.tag)}</div>` : ""}
            <h1 class="cn-main">${titleHtml}</h1>
          </div>
        </div>
        ${data.sub ? `<div class="arch-sub"><span class="bar"></span><span>${escapeHtml(data.sub)}</span></div>` : ""}
      </div>
    </div>
    ${GRAIN_SVG(0.036, "multiply")}
  `;
  return wrapDoc(css, body);
}

function wrapDoc(css, body) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <link rel="stylesheet" href="${FONTS_CSS_URL}" />
  <style>${css}</style>
</head>
<body>${body}</body>
</html>`;
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.list) {
    console.log("Track A — Cinema Editorial Masters (3:4 & 4:3 — Portrait or Visual/No-Person, 5 Dark + 3 Light):");
    for (const k of ["D1", "D2", "D3", "D4", "D5", "L1", "L2", "L3"]) {
      console.log(`  ${k} (${DEFAULTS[k].tone}): ${DEFAULTS[k].name}`);
    }
    console.log("\nTrack B — WeChat Cinemascope Art Gallery Masters (Pure 2.35:1 — No 1:1 constraint):");
    for (const k of ["W1", "W2", "W3", "W4"]) {
      console.log(`  ${k} (${DEFAULTS[k].tone}): ${DEFAULTS[k].name}`);
    }
    console.log("\n3 Locked Formats ONLY: 3:4 (1080x1440), 4:3 (1440x1080), 2.35:1 (1800x766)");
    return;
  }

  const tpl = TEMPLATE_ALIASES[String(opts.template || "").toLowerCase()];
  if (!tpl) {
    console.error("Specify --template <D1..D5|L1..L3|W1..W4> (or run --list).");
    process.exit(1);
  }

  const def = DEFAULTS[tpl];
  const rawRatios = opts.ratios.length ? opts.ratios : [def.defaultRatio || "3:4"];
  const ratios = [...new Set(rawRatios.map((r) => RATIO_ALIASES[String(r).trim().toLowerCase()]))];
  if (ratios.some((r) => !r)) {
    console.error(`Unsupported ratio in [${rawRatios.join(", ")}]. Only 3:4, 4:3, 2.35:1 are allowed.`);
    process.exit(1);
  }
  const imageAbs = path.resolve(WORKSPACE_ROOT, opts.image || def.image);
  if (!fs.existsSync(imageAbs)) {
    console.error(`Image not found: ${imageAbs}`);
    process.exit(1);
  }

  let cutoutAbs = "";
  if (def.needsCutout && !opts.noCutout) {
    const candidateCutout = opts.cutout
      ? path.resolve(WORKSPACE_ROOT, opts.cutout)
      : !opts.image && def.cutout
      ? path.resolve(WORKSPACE_ROOT, def.cutout)
      : "";
    cutoutAbs = ensureCutout(imageAbs, candidateCutout);
  }

  const data = {
    imageAbs,
    cutoutAbs,
    en: opts.en !== undefined ? opts.en : def.en,
    num: opts.num !== undefined ? opts.num : def.num,
    numLabel: opts.numLabel !== undefined ? opts.numLabel : def.numLabel,
    tag: opts.tag !== undefined ? opts.tag : def.tag,
    line1: opts.line1 !== undefined ? opts.line1 : def.line1,
    line2: opts.line2 !== undefined ? opts.line2 : def.line2,
    sub: opts.sub !== undefined ? opts.sub : def.sub,
  };

  const outBase = path.resolve(WORKSPACE_ROOT, opts.out || `output/covers/${tpl.toLowerCase()}.png`);
  const outExt = path.extname(outBase) || ".png";
  const outStem = outBase.endsWith(outExt) ? outBase.slice(0, -outExt.length) : outBase;

  for (const ratioKey of ratios) {
    const suffix = ratios.length > 1 ? `_${ratioKey.replace(":", "x").replace(".", "_")}` : "";
    const pngPath = `${outStem}${suffix}${outExt}`;
    const htmlPath = opts.htmlOut
      ? path.resolve(WORKSPACE_ROOT, opts.htmlOut)
      : path.join(WORKSPACE_ROOT, "drafts", "generated", `${path.basename(outStem)}${suffix}.html`);

    fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
    fs.writeFileSync(htmlPath, buildHtml(tpl, ratioKey, data), "utf8");

    const renderArgs = [RENDER_SCRIPT, htmlPath, pngPath, "--preset", ratioKey];
    if (opts.noThumb) renderArgs.push("--no-thumb");
    execFileSync("node", renderArgs, { stdio: "inherit" });
  }
}

main();
