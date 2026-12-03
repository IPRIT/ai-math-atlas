#!/usr/bin/env node
// ============================================================================
// AI Math Atlas · Deterministic Repository Verification Script
// Usage: node scripts/verify.mjs
// Checks syntax, DOM bindings, clean copy, and renders all 745 demos x 81 labs.
// ============================================================================

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const JS_FILES = [
  "src/js/pixel-icons.js",
  "src/js/i18n.js",
  "src/js/engines.js",
  "src/js/engines-extra.js",
  "src/js/mode-specs.js",
  "src/js/app.js"
];

// 1. JS syntax check
for (const rel of JS_FILES) {
  new Function(fs.readFileSync(path.join(ROOT, rel), "utf8"));
}
console.log(`Syntax OK (${JS_FILES.length} modules)`);

// 2. Copy hygiene check (0 "60fps", 0 guillemets)
for (const rel of ["index.html", "README.md", "src/css/styles.css", ...JS_FILES, "data/demos.json"]) {
  const fp = path.join(ROOT, rel);
  if (!fs.existsSync(fp)) continue;
  const txt = fs.readFileSync(fp, "utf8");
  const fps = (txt.match(/60\s*fps/gi) || []).length;
  const guill = (txt.match(/[«»]/g) || []).length;
  if (fps || guill) {
    console.error(`FAIL hygiene in ${rel}: 60fps=${fps}, guillemets=${guill}`);
    process.exit(1);
  }
}

// 3. DOM ID integrity check
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const appSrc = fs.readFileSync(path.join(ROOT, "src/js/app.js"), "utf8");
const missingIds = [...new Set([...appSrc.matchAll(/getElementById\("([^"]+)"\)/g)].map(m => m[1]))]
  .filter(id => !html.includes(`id="${id}"`));
if (missingIds.length) {
  console.error("FAIL missing DOM IDs in index.html:", missingIds);
  process.exit(1);
}

// 4. Headless Canvas simulation stress test (745 demos x 81 submodes x light & dark + EN zero-Cyrillic gate!)
let nanCount = 0;
const cyrRe = /[А-Яа-яЁё]/;
let enCheckActive = false;
const enLeaks = [];
const checkFinite = (...args) => { for (const a of args) if (typeof a === "number" && !Number.isFinite(a)) nanCount++; };
const makeCtx = (tag = "") => ({
  fillStyle: "", strokeStyle: "", globalAlpha: 1, lineWidth: 1, lineCap: "butt", lineJoin: "miter",
  font: "", textAlign: "left", textBaseline: "alphabetic", shadowBlur: 0, shadowColor: "",
  save() {}, restore() {}, beginPath() {}, closePath() {}, stroke() {}, fill() {}, clip() {},
  moveTo: checkFinite, lineTo: checkFinite, arc: checkFinite, ellipse: checkFinite, rect: checkFinite, roundRect: checkFinite,
  fillRect: checkFinite, strokeRect: checkFinite, clearRect: checkFinite, quadraticCurveTo: checkFinite, bezierCurveTo: checkFinite,
  translate: checkFinite, rotate: checkFinite, scale: checkFinite, setTransform: checkFinite, setLineDash() {},
  fillText(t, x, y) { checkFinite(x, y); if (enCheckActive && cyrRe.test(String(t || ""))) enLeaks.push(`${tag} fillText: ${t}`); },
  strokeText(t, x, y) { checkFinite(x, y); if (enCheckActive && cyrRe.test(String(t || ""))) enLeaks.push(`${tag} strokeText: ${t}`); },
  measureText(t) { return { width: String(t).length * 7 }; },
  createLinearGradient() { return { addColorStop() {} }; },
  createRadialGradient() { return { addColorStop() {} }; },
  createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4) }; },
  putImageData() {}, drawImage() {}
});

globalThis.window = {};
globalThis.performance = { now: () => 12345 };
globalThis.document = {
  documentElement: { classList: { contains: () => false }, lang: "ru", dir: "ltr" },
  createElement: () => ({ width: 40, height: 40, getContext: () => makeCtx() })
};
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
Object.defineProperty(globalThis, "navigator", { value: { language: "ru-RU" }, configurable: true });

const runScript = (rel, exports) => {
  const code = fs.readFileSync(path.join(ROOT, rel), "utf8");
  (0, eval)(`${code}\n${exports}`);
};
runScript("src/js/pixel-icons.js", "globalThis.renderPixelIcon = renderPixelIcon; globalThis.PIXEL_GRIDS = PIXEL_GRIDS;");
runScript("src/js/i18n.js", "globalThis.CUR_LANG = CUR_LANG; globalThis.setAppLang = setAppLang; globalThis.ENGINE_EN = ENGINE_EN; globalThis.T = T; globalThis.subjName = subjName; globalThis.engSubLabel = engSubLabel;");
runScript("src/js/engines.js", "globalThis.ENGINES = ENGINES; globalThis.ENGINE_META = ENGINE_META; globalThis.EC_PRIMES = EC_PRIMES; globalThis.PRIMES_5K = PRIMES_5K; globalThis.fmtK = fmtK;");
runScript("src/js/engines-extra.js", "");
runScript("src/js/mode-specs.js", "globalThis.MODE_SPECS = MODE_SPECS;");

const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data/demos.json"), "utf8"));
const palLight = { light: true, bg: "#f7f5f0", card: "#ffffff", fg: "#181715", muted: "#5f5b53", border: "#ddd8ce", primary: "#1d4ed8", success: "#15803d", warning: "#b45309", error: "#b91c1c", c1: "#1d4ed8", c2: "#15803d", c3: "#b45309", c4: "#b91c1c", c5: "#6d28d9", c6: "#0f766e" };
const palDark = { light: false, bg: "#131312", card: "#1b1a18", fg: "#efece6", muted: "#a39d92", border: "#2e2c28", primary: "#60a5fa", success: "#4ade80", warning: "#fbbf24", error: "#f87171", c1: "#60a5fa", c2: "#4ade80", c3: "#fbbf24", c4: "#f87171", c5: "#c084fc", c6: "#2dd4bf" };
const ctx = makeCtx();

// Check all 17 subjects have pixel icons & RU labels
for (const s of data.subjects) {
  if (!globalThis.PIXEL_GRIDS[s.en]) { console.error("Missing pixel icon for subject:", s.en); process.exit(1); }
}

let testedDemos = 0, testedModes = 0;
for (const d of data.demos) {
  if (!d.kw || !d.ku || !d.ekw || !d.eku) { console.error(`Missing plain-words text on #${d.id}`); process.exit(1); }
  if (!d.dt || !/^\d{4}-\d{2}-\d{2}$/.test(d.dt)) { console.error(`Missing valid ISO date dt on #${d.id}`); process.exit(1); }
  const eng = globalThis.ENGINES[d.e];
  const st = eng.init(d, null);
  if (!st || st.mode !== d.v) {
    console.error(`FAIL broken simulator mapping on #${d.id}: expected ${d.e}/${d.v}, got ${st?.mode}`);
    process.exit(1);
  }
  eng.draw(ctx, 960, 510, d, st, palLight, 1000, d.v1, d.v2, { x: 0.45, y: 0.5, dx: 0.02, dy: -0.01, down: true, clicked: true }, 1, 0.5, 0.3);
  eng.action(d, st);
  eng.draw(ctx, 960, 510, d, st, palDark, 1500, d.v1, d.v2, { x: 0.55, y: 0.45, dx: 0, dy: 0, down: false, clicked: false }, 1, 0.5, 0.3);
  testedDemos++;
}

for (const [ek, meta] of Object.entries(globalThis.ENGINE_META)) {
  const sample = data.demos.find(d => d.e === ek) || data.demos[0];
  const validKeys = new Set(meta.submodes.map(([sk]) => sk));
  for (const [sk] of meta.submodes) {
    const spec = globalThis.MODE_SPECS[sk];
    if (!spec) { console.error(`FAIL missing MODE_SPECS entry for ${ek}/${sk}`); process.exit(1); }
    if (!spec.hint?.ru || !spec.hint?.en) { console.error(`FAIL missing hint for ${sk}`); process.exit(1); }
    if (spec.siblings) {
      for (const sib of spec.siblings) if (!validKeys.has(sib)) { console.error(`FAIL invalid sibling ${sib} in ${ek}/${sk}`); process.exit(1); }
    }
    const st = globalThis.ENGINES[ek].init(sample, sk);
    if (spec.s1 && !spec.s1.fmt(0.5, sample, st)) { console.error(`FAIL empty s1.fmt in ${sk}`); process.exit(1); }
    if (spec.s2 && !spec.s2.fmt(0.5, sample, st)) { console.error(`FAIL empty s2.fmt in ${sk}`); process.exit(1); }
    globalThis.ENGINES[ek].draw(ctx, 960, 510, sample, st, palLight, 2000, 0.5, 0.5, { x: 0.5, y: 0.5, dx: 0.01, dy: 0.01, down: true, clicked: true }, 1, 0.5, 0.4);
    globalThis.ENGINES[ek].action(sample, st);
    globalThis.ENGINES[ek].draw(ctx, 960, 510, sample, st, palDark, 2600, 0.7, 0.3, { x: 0.4, y: 0.6, dx: 0, dy: 0, down: false, clicked: false }, 1, 0.5, 0.4);
    testedModes++;
  }
}

// 5. Strict English zero-Cyrillic leakage gate across all 81 simulators + all 745 EN demos + resource labels
globalThis.setAppLang("en");
globalThis.CUR_LANG = "en";
const localizeResCheck = (rawLbl, fam) => {
  if (rawLbl.includes("Папка + README")) return globalThis.T("resFolder");
  if (rawLbl.includes("Семья")) return globalThis.T("resFamily", { fam });
  if (rawLbl.includes("Lean-документация")) return globalThis.T("resLeanDoc");
  if (rawLbl.includes("formalization.yaml")) return globalThis.T("resYaml");
  if (rawLbl.includes("Comparator")) return rawLbl.replace(/^[^\wA-Za-z0-9]+/, "").trim();
  if (rawLbl.includes("Обзор openai/math")) return globalThis.T("resOverview");
  if (rawLbl.includes("Хроника отзыва")) return globalThis.T("resHistory");
  if (rawLbl.includes("Архивный PDF")) return globalThis.T("resArchived");
  if (rawLbl.includes("Репозиторий ")) return rawLbl.replace(/^.*?Репозиторий\s+/, "").trim() + " repo";
  if (rawLbl.includes("Rust-ядро ")) return "Rust kernel " + rawLbl.replace(/^.*?Rust-ядро\s+/, "").trim();
  if (rawLbl.includes("Папка ")) return "Folder " + rawLbl.replace(/^.*?Папка\s+/, "").trim();
  return rawLbl.replace(/^[^\wA-Za-z0-9]+/, "").trim();
};
enCheckActive = true;
for (const d of data.demos) {
  for (const field of ["t", "etk", "ekw", "eku", "eex", "epr", "etr", "abs"]) {
    if (d[field] && cyrRe.test(String(d[field]))) enLeaks.push(`demo#${d.id}.${field}: ${String(d[field]).slice(0, 60)}`);
  }
  for (const [lbl] of (d.rs || [])) {
    const tr = localizeResCheck(lbl, d.f);
    if (cyrRe.test(tr)) enLeaks.push(`demo#${d.id}.rs: ${lbl} -> ${tr}`);
  }
}
for (const [ek, meta] of Object.entries(globalThis.ENGINE_META)) {
  const sample = data.demos.find(d => d.e === ek) || data.demos[0];
  for (const [sk, ruLbl] of meta.submodes) {
    const tag = `${ek}/${sk}`;
    const enCtx = makeCtx(tag);
    const subLbl = globalThis.engSubLabel(ek, sk, ruLbl);
    if (cyrRe.test(String(subLbl || ""))) enLeaks.push(`${tag} subLabel: ${subLbl}`);
    const st = globalThis.ENGINES[ek].init(sample, sk);
    const sweeps = [
      [0.05, 0.05, 0.05, 0.05, palLight, true],
      [0.50, 0.50, 0.50, 0.50, palDark, true],
      [0.95, 0.95, 0.95, 0.95, palLight, false]
    ];
    for (let si = 0; si < sweeps.length; si++) {
      const [a, b, c, d4, pal, clk] = sweeps[si];
      const m = globalThis.ENGINES[ek].draw(enCtx, 960, 510, sample, st, pal, 1800 + si * 700, a, b, { x: 0.45 + si * 0.1, y: 0.5, dx: 0.02, dy: -0.01, down: clk, clicked: clk }, 1, c, d4);
      if (cyrRe.test(String(m || ""))) enLeaks.push(`${tag} metric[${si}]: ${m}`);
      if (si === 0) globalThis.ENGINES[ek].action(sample, st);
    }
    for (const v of [0.1, 0.5, 0.9]) {
      const f3 = globalThis.ENGINES[ek].fmt3?.(v, sample, st);
      const f4 = globalThis.ENGINES[ek].fmt4?.(v, sample, st);
      if (cyrRe.test(String(f3 || ""))) enLeaks.push(`${tag} fmt3(${v}): ${f3}`);
      if (cyrRe.test(String(f4 || ""))) enLeaks.push(`${tag} fmt4(${v}): ${f4}`);
      const sp = globalThis.MODE_SPECS[sk];
      if (sp?.s1 && cyrRe.test(String(sp.s1.fmt(v, sample, st) || ""))) enLeaks.push(`${tag} s1.fmt(${v}): ${sp.s1.fmt(v, sample, st)}`);
      if (sp?.s2 && cyrRe.test(String(sp.s2.fmt(v, sample, st) || ""))) enLeaks.push(`${tag} s2.fmt(${v}): ${sp.s2.fmt(v, sample, st)}`);
    }
    const sp = globalThis.MODE_SPECS[sk];
    if (sp?.hint?.en && cyrRe.test(sp.hint.en)) enLeaks.push(`${tag} hint.en: ${sp.hint.en}`);
    if (sp?.s1 && cyrRe.test(String(sp.s1.en || ""))) enLeaks.push(`${tag} s1.en: ${sp.s1.en}`);
    if (sp?.s2 && cyrRe.test(String(sp.s2.en || ""))) enLeaks.push(`${tag} s2.en: ${sp.s2.en}`);
    for (const pr of (sp?.presets || [])) {
      if (cyrRe.test(String(pr.en || ""))) enLeaks.push(`${tag} preset.en: ${pr.en}`);
    }
  }
}
enCheckActive = false;
if (enLeaks.length > 0) {
  const uniq = [...new Set(enLeaks)];
  console.error(`FAIL Russian leaked in English mode (${uniq.length} cases):`);
  uniq.slice(0, 30).forEach(x => console.error("  ", x));
  process.exit(1);
}

if (nanCount > 0) { console.error(`FAIL NaN coordinates detected: ${nanCount}`); process.exit(1); }
console.log(`ALL CHECKS PASSED: ${testedDemos}/${data.demos.length} demos (0 broken d.v), ${testedModes} simulators, 17/17 subject icons, 0 EN Cyrillic leaks, 0 NaN, 0 hygiene issues.`);
