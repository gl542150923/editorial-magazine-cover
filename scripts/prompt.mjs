#!/usr/bin/env node
/**
 * 21-Template Nano Banana 3 Cover Prompt Builder (v5.0)
 * Zero external dependencies. Lists all 21 curated templates (A01-A12 + B01-B09)
 * and builds ready-to-run Nano Banana 3 prompts + reference image paths.
 *
 * Usage:
 *   node scripts/prompt.mjs --list
 *   node scripts/prompt.mjs --id A05 --line1 "这些AI工具" --line2 "替你上班"
 *   node scripts/prompt.mjs --id B06 --stickyTop "AI实战" --stickyBot "晚间1小时" --leftVertical "下班怎么选AI工具"
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_PATH = path.join(ROOT, "config", "templates.json");

function parseArgs(argv) {
  const opts = { slots: {} };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--list") opts.list = true;
    else if (a === "--json") opts.json = true;
    else if (a === "--id" || a === "-t") opts.id = argv[++i];
    else if (a === "--face") opts.face = argv[++i];
    else if (a === "--ratio" || a === "-r") opts.ratio = argv[++i];
    else if (a === "--palette" || a === "-p") opts.palette = argv[++i];
    else if (a.startsWith("--")) {
      opts.slots[a.slice(2)] = argv[++i];
    }
  }
  return opts;
}

function findIdentityImage(custom) {
  if (custom) return path.resolve(ROOT, custom);
  const idDir = path.join(ROOT, "assets", "identity");
  if (fs.existsSync(idDir)) {
    const f = fs
      .readdirSync(idDir)
      .find((n) => /\.(jpg|jpeg|png|webp)$/i.test(n) && !n.startsWith("."));
    if (f) return path.join(idDir, f);
  }
  return path.join(ROOT, "assets", "identity", "me.jpg");
}

function main() {
  const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  const opts = parseArgs(process.argv);

  if (opts.list || !opts.id) {
    console.log("=== 21 Viral Cover Templates (Nano Banana 3 · v5.0) ===");
    let lastGroup = "";
    for (const t of cfg.templates) {
      if (t.group !== lastGroup) {
        console.log(`\n[${t.group}]`);
        lastGroup = t.group;
      }
      console.log(`  - ${t.id}  ${t.name}`);
      console.log(`         适用: ${t.bestFor} | 槽位: ${t.slots.join(", ")}`);
    }
    if (cfg.palettes) {
      console.log("\n[可选配色预设 --palette <key>]");
      for (const [k, p] of Object.entries(cfg.palettes)) {
        console.log(`  - ${k.padEnd(7)} ${p.name}`);
      }
    }
    return;
  }

  const target = cfg.templates.find((t) => t.id.toUpperCase() === opts.id.toUpperCase());
  if (!target) {
    console.error(`Unknown template ID "${opts.id}". Use A01..A12 or B01..B09.`);
    process.exit(1);
  }

  let prompt = target.promptTemplate;
  for (const slot of target.slots) {
    const val = opts.slots[slot] ?? `[${slot}]`;
    prompt = prompt.replaceAll(`{${slot}}`, val);
  }
  if (opts.palette && cfg.palettes?.[opts.palette]) {
    prompt = `${prompt} ${cfg.palettes[opts.palette].promptOverride}`;
  }

  const facePath = findIdentityImage(opts.face);
  const refPath = path.join(ROOT, target.refImage);
  const ratio = opts.ratio || cfg.defaultRatio;

  const result = {
    id: target.id,
    name: target.name,
    model: "nano3",
    aspect: ratio,
    reference_images: [facePath, refPath],
    prompt,
  };

  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`Template : ${result.id} — ${result.name}`);
    console.log(`Model    : ${result.model} (Nano Banana 3) | Aspect: ${result.aspect}`);
    console.log(`Ref 1    : ${result.reference_images[0]}`);
    console.log(`Ref 2    : ${result.reference_images[1]}`);
    console.log(`\nPrompt:\n${result.prompt}`);
  }
}

main();
