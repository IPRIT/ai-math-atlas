#!/usr/bin/env node
// ============================================================================
// AI Math Atlas · Deterministic English README.md Generator
// Usage: node scripts/build-readme.mjs
// Builds README.md with clickable TOC and all 745 Demo + Preprint + Lean 4 links.
// ============================================================================

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = "https://iprit.github.io/ai-math-atlas/";
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data/demos.json"), "utf8"));

function expandUrl(u) {
  if (!u) return "";
  if (u.startsWith("o:")) return "https://github.com/openai/math/" + u.slice(2);
  if (u.startsWith("a:")) return "https://github.com/anthropics/formal-math/" + u.slice(2);
  return u;
}

function demoSlug(d) {
  const s = String(d.t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 44).replace(/-+$/, "");
  return s ? `${d.id}-${s}` : String(d.id);
}

function mdEsc(s) {
  return String(s || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").replace(/[«»]/g, '"').trim();
}

function ghAnchor(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

const N = data.meta.total;
const ANT = data.meta.anthropic;
const SIMS = 93;

const out = [];
out.push("# AI Math Atlas");
out.push("");
out.push(`Interactive visualizations for all **${N} mathematical preprints from OpenAI and Anthropic** — pairing every manuscript with an interactive simulation, plain-language intuition, full mathematical statement, original preprint link, and Lean 4 formalization link where available.`);
out.push("");
out.push(`- **Live site:** [${SITE_URL}](${SITE_URL})`);
out.push(`- **Coverage:** 730 active + 3 withdrawn preprints from [openai/math](https://github.com/openai/math) and ${ANT} results from [Anthropic](https://github.com/anthropics/formal-math) (including [isp-hilbert-spaces](https://github.com/anthropics/formal-math/tree/main/isp-hilbert-spaces), [fermats-last-theorem](https://github.com/anthropics/fermats-last-theorem), [grh-lean](https://github.com/lsernau/grh-lean), and 3D quantum gravity)`);
out.push(`- **Simulators:** ${SIMS} distinct interactive Canvas 2D mathematical laboratories across 18 core engines`);
out.push(`- **Lean 4 formalizations:** ${data.meta.lean} of ${N} entries linked directly to verified Lean source files`);
out.push("");

// Table of Contents
out.push("## Table of Contents");
out.push("");
out.push("- [Repository Structure](#repository-structure)");
out.push("- [Local Development & Verification](#local-development--verification)");
out.push(`- [Anthropic 2026 Highlights (${ANT})](#anthropic-2026-highlights-${ANT})`);
out.push(`- [Complete Catalog of All ${N} Demos & Preprints (17 Fields)](#complete-catalog-of-all-${N}-demos--preprints-17-fields)`);
data.subjects.forEach((s, idx) => {
  const heading = `${idx + 1}. ${s.en} (${s.count})`;
  out.push(`  - [${heading}](#${ghAnchor(heading)})`);
});
out.push("");

// Repository structure
out.push("## Repository Structure");
out.push("");
out.push("```text");
out.push("ai-math-atlas/");
out.push("├── index.html                  # Single-page entry point");
out.push(`├── README.md                   # Complete English index of all ${N} demos and preprints`);
out.push("├── data/");
out.push(`│   └── demos.json              # Dataset of ${N} entries (statements, formulas, dates, Lean 4 & PDF links)`);
out.push("├── src/");
out.push("│   ├── css/");
out.push("│   │   └── styles.css          # Editorial paper (#f7f5f0) and warm graphite (#131312) themes");
out.push("│   └── js/");
out.push("│       ├── pixel-icons.js      # Crisp 16x16 SVG pixel emblems (Sigma logo, 17 fields, 18 engines)");
out.push("│       ├── i18n.js             # UI localization and RTL support");
out.push("│       ├── engines.js          # 18 core interactive Canvas 2D engines");
out.push(`│       ├── engines-extra.js    # 43 additional bespoke mathematical laboratories (${SIMS} total)`);
out.push(`│       ├── mode-specs.js       # Per-simulator control, slider, preset, and hint specs (${SIMS}/${SIMS})`);
out.push("│       └── app.js              # Catalog controller, Latest 20 feed, filters, formula rendering");
out.push("└── scripts/");
out.push(`    ├── verify.mjs              # Automated syntax, mapping, EN zero-Cyrillic, and ${N}x${SIMS} check`);
out.push("    └── build-readme.mjs        # Deterministic generator for this README.md");
out.push("```");
out.push("");

// Local development
out.push("## Local Development & Verification");
out.push("");
out.push("```bash");
out.push("# 1. Serve locally (zero build step required)");
out.push("python3 -m http.server 8080");
out.push("# Open http://localhost:8080");
out.push("");
out.push(`# 2. Verify syntax, exact mappings, EN zero-Cyrillic, and render all ${N} demos x ${SIMS} simulators`);
out.push("node scripts/verify.mjs");
out.push("");
out.push("# 3. Regenerate README.md after updating data/demos.json");
out.push("node scripts/build-readme.mjs");
out.push("```");
out.push("");

function renderTable(items) {
  const rows = [
    "| # | Tier | Manuscript | Demo | Preprint | Lean 4 |",
    "|---:|:---:|---|---:|---:|---:|"
  ];
  for (const d of items) {
    const demoUrl = `${SITE_URL}#${demoSlug(d)}`;
    const preUrl = expandUrl(d.url);
    const leanUrl = expandUrl(d.lu);
    const title = mdEsc(d.t || d.rt);
    const tier = d.r === "R" ? "Withdrawn" : d.r;
    const preCell = preUrl ? `[Preprint](${preUrl})` : "—";
    const leanCell = leanUrl ? `[Lean 4](${leanUrl})` : "—";
    rows.push(`| ${d.id} | ${tier} | ${title} | [Open](${demoUrl}) | ${preCell} | ${leanCell} |`);
  }
  return rows.join("\n");
}

// Anthropic highlights (newest first)
const antDemos = data.demos.filter(d => d.org === "anthropic").sort((a, b) => b.id - a.id);
out.push(`## Anthropic 2026 Highlights (${ANT})`);
out.push("");
out.push(renderTable(antDemos));
out.push("");

// Complete catalog by 17 mathematical fields
out.push(`## Complete Catalog of All ${N} Demos & Preprints (17 Fields)`);
out.push("");
out.push("Every row links directly to the live interactive demo alongside its original preprint and Lean 4 formalization.");
out.push("");

let totalListed = 0;
data.subjects.forEach((s, idx) => {
  const items = data.demos.filter(d => d.s === s.en).sort((a, b) => a.id - b.id);
  totalListed += items.length;
  out.push(`### ${idx + 1}. ${s.en} (${items.length})`);
  out.push("");
  out.push(`${mdEsc(s.tagline_en || s.en)} — [Back to top](#table-of-contents)`);
  out.push("");
  out.push(renderTable(items));
  out.push("");
});

const finalMd = out.join("\n");
fs.writeFileSync(path.join(ROOT, "README.md"), finalMd, "utf8");
const kb = (Buffer.byteLength(finalMd, "utf8") / 1024).toFixed(1);
console.log(`Generated English README.md: ${totalListed}/${N} demos across ${data.subjects.length} subjects (${kb} KB — GitHub limit 512 KB)`);
if (totalListed !== N) process.exit(1);
