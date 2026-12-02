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

const out = [];
out.push("# AI Math Atlas");
out.push("");
out.push("Interactive visualizations for all **745 mathematical preprints from OpenAI and Anthropic** — pairing every manuscript with an interactive simulation, plain-language intuition, full mathematical statement, original preprint link, and Lean 4 formalization link where available.");
out.push("");
out.push(`- **Live site:** [${SITE_URL}](${SITE_URL})`);
out.push(`- **Coverage:** 730 active + 3 withdrawn preprints from [openai/math](https://github.com/openai/math) and 12 results from [Anthropic](https://github.com/anthropics/formal-math) ([fermats-last-theorem](https://github.com/anthropics/fermats-last-theorem), [grh-lean](https://github.com/lsernau/grh-lean), and 3D quantum gravity)`);
out.push(`- **Simulators:** 81 distinct interactive Canvas 2D mathematical laboratories across 18 core engines`);
out.push(`- **Lean 4 formalizations:** ${data.meta.lean} of ${data.meta.total} entries linked directly to verified Lean source files`);
out.push("");

// Table of Contents
out.push("## Table of Contents");
out.push("");
out.push("- [Repository Structure](#repository-structure)");
out.push("- [Local Development & Verification](#local-development--verification)");
out.push("- [Anthropic 2026 Highlights (12)](#anthropic-2026-highlights-12)");
out.push("- [Complete Catalog of All 745 Demos & Preprints (17 Fields)](#complete-catalog-of-all-745-demos--preprints-17-fields)");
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
out.push("├── README.md                   # Complete English index of all 745 demos and preprints");
out.push("├── data/");
out.push("│   └── demos.json              # Dataset of 745 entries (statements, formulas, Lean 4 & PDF links)");
out.push("├── src/");
out.push("│   ├── css/");
out.push("│   │   └── styles.css          # Editorial paper (#f7f5f0) and warm graphite (#131312) themes");
out.push("│   └── js/");
out.push("│       ├── pixel-icons.js      # Crisp 16x16 SVG pixel emblems (Sigma logo, 17 fields, 18 engines)");
out.push("│       ├── i18n.js             # UI localization and RTL support");
out.push("│       ├── engines.js          # 18 core interactive Canvas 2D engines");
out.push("│       ├── engines-extra.js    # 31 additional bespoke mathematical laboratories (81 total)");
out.push("│       ├── mode-specs.js       # Per-simulator control, slider, preset, and hint specs (81/81)");
out.push("│       └── app.js              # Catalog controller, filters, formula rendering, hash routing");
out.push("└── scripts/");
out.push("    ├── verify.mjs              # Automated syntax, hygiene, and 745-demo x 81-simulator check");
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
out.push("# 2. Verify syntax, DOM bindings, and render all 745 demos x 81 simulators (Node 18+)");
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

// Anthropic 12
const antDemos = data.demos.filter(d => d.org === "anthropic").sort((a, b) => a.id - b.id);
out.push("## Anthropic 2026 Highlights (12)");
out.push("");
out.push(renderTable(antDemos));
out.push("");

// Complete 745 catalog by 17 mathematical fields
out.push("## Complete Catalog of All 745 Demos & Preprints (17 Fields)");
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
console.log(`Generated English README.md: ${totalListed}/745 demos across ${data.subjects.length} subjects (${kb} KB — GitHub limit 512 KB)`);
if (totalListed !== 745) process.exit(1);
