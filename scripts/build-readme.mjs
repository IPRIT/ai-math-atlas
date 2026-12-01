#!/usr/bin/env node
// ============================================================================
// AI Math Atlas · Deterministic README.md Generator
// Usage: node scripts/build-readme.mjs
// Builds README.md with clickable Table of Contents and all 745 Demo + Preprint + Lean 4 links.
// ============================================================================

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = "https://iprit.github.io/ai-math-atlas/";
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data/demos.json"), "utf8"));

const SUBJ_RU = {
  "Theoretical computer science": "Теоретическая информатика",
  "Mathematical physics": "Математическая физика",
  "Number theory": "Теория чисел",
  "Partial differential equations": "Уравнения в частных производных (PDE)",
  "Algebraic and complex geometry": "Алгебраическая и комплексная геометрия",
  "Combinatorics": "Комбинаторика",
  "Real and complex analysis": "Вещественный и комплексный анализ",
  "Dynamical systems and ergodic theory": "Динамические системы и эргодическая теория",
  "Operator algebras": "Операторные алгебры",
  "Probability and statistical mechanics": "Теория вероятностей и статмеханика",
  "Differential geometry": "Дифференциальная геометрия",
  "Convex and metric geometry": "Выпуклая и метрическая геометрия",
  "Algebra": "Алгебра",
  "Topology": "Топология",
  "Group theory": "Теория групп",
  "Functional analysis": "Функциональный анализ",
  "Mathematical logic": "Математическая логика"
};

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

// GitHub-compatible anchor slug for headings
function ghAnchor(text) {
  return text.toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}

const out = [];
out.push("# AI Math Atlas");
out.push("");
out.push("Интерактивный каталог **745 математических препринтов OpenAI и Anthropic**: к каждой работе привязан живой симулятор, объяснение простыми словами (понятное даже школьнику), формулы в KaTeX, ссылки на исходный препринт и формализацию в Lean 4.");
out.push("");
out.push(`- **Онлайн-версия:** [${SITE_URL}](${SITE_URL})`);
out.push(`- **Состав каталога:** 730 активных + 3 отозванных препринта [openai/math](https://github.com/openai/math) и 12 работ [Anthropic](https://github.com/anthropics/formal-math) ([fermats-last-theorem](https://github.com/anthropics/fermats-last-theorem), [grh-lean](https://github.com/lsernau/grh-lean) и 3D-гравитация)`);
out.push(`- **Интерактивных симуляторов:** 81 специализированная математическая модель на базе 18 движков Canvas 2D`);
out.push(`- **Проверено в Lean 4:** ${data.meta.lean} из ${data.meta.total} записей с прямыми ссылками на исходники`);
out.push(`- **Языки:** 30 языков с автоопределением и поддержкой RTL (арабский, иврит, фарси)`);
out.push("");

// Table of Contents
out.push("## Оглавление");
out.push("");
out.push("- [Структура репозитория](#структура-репозитория)");
out.push("- [Локальный запуск и проверка](#локальный-запуск-и-проверка)");
out.push("- [Ключевые работы Anthropic (12)](#ключевые-работы-anthropic-12)");
out.push("- [Полный каталог всех 745 демо и препринтов по 17 разделам](#полный-каталог-всех-745-демо-и-препринтов-по-17-разделам)");
data.subjects.forEach((s, idx) => {
  const ru = SUBJ_RU[s.en] || s.en;
  const heading = `${idx + 1}. ${ru} (${s.count})`;
  out.push(`  - [${heading}](#${ghAnchor(heading)})`);
});
out.push("");

// Repo structure
out.push("## Структура репозитория");
out.push("");
out.push("```text");
out.push("ai-math-atlas/");
out.push("├── index.html                  # Точка входа (Editorial Swiss Monograph UI)");
out.push("├── README.md                   # Оглавление и каталог всех 745 демо + препринтов");
out.push("├── data/");
out.push("│   └── demos.json              # База 745 записей: описания, формулы LaTeX, Lean 4 и ссылки");
out.push("├── src/");
out.push("│   ├── css/");
out.push("│   │   └── styles.css          # Тема светлой бумаги (#f7f5f0) и тёмного графита (#131312)");
out.push("│   └── js/");
out.push("│       ├── pixel-icons.js      # Пиксельные 16x16 SVG-иконки (эмблема Sigma, 17 областей)");
out.push("│       ├── i18n.js             # Локализация на 30 языков + RTL");
out.push("│       ├── engines.js          # 18 базовых интерактивных математических движков");
out.push("│       ├── engines-extra.js    # 31 дополнительная специализированная лаборатория (всего 81)");
out.push("│       └── app.js              # Контроллер каталога, фильтры, KaTeX, URL-маршрутизация");
out.push("└── scripts/");
out.push("    ├── verify.mjs              # Автопроверка синтаксиса и рендера всех 745 демо x 81 модель");
out.push("    └── build-readme.mjs        # Генератор этого README.md из data/demos.json");
out.push("```");
out.push("");

// Local run & verification
out.push("## Локальный запуск и проверка");
out.push("");
out.push("```bash");
out.push("# 1. Запустить локальный статический сервер");
out.push("python3 -m http.server 8080");
out.push("# Открыть http://localhost:8080");
out.push("");
out.push("# 2. Прогнать автопроверку всех 745 демо и 81 симулятора (Node 18+)");
out.push("node scripts/verify.mjs");
out.push("");
out.push("# 3. Пересобрать README.md после обновления data/demos.json");
out.push("node scripts/build-readme.mjs");
out.push("```");
out.push("");

// Helper to build clean table rows
function renderTable(items) {
  const rows = [
    "| # | Уровень | Название | Демо | Препринт | Lean 4 |",
    "|---:|:---:|---|---:|---:|---:|"
  ];
  for (const d of items) {
    const demoUrl = `${SITE_URL}#${demoSlug(d)}`;
    const preUrl = expandUrl(d.url);
    const leanUrl = expandUrl(d.lu);
    const ruT = mdEsc(d.rt || "");
    const enT = mdEsc(d.t || "");
    const title = ruT && enT && ruT !== enT ? `**${ruT}** — ${enT}` : (ruT || enT);
    const tier = d.r === "R" ? "Отозв." : d.r;
    const preCell = preUrl ? `[Препринт](${preUrl})` : "—";
    const leanCell = leanUrl ? `[Lean 4](${leanUrl})` : "—";
    rows.push(`| ${d.id} | ${tier} | ${title} | [Открыть](${demoUrl}) | ${preCell} | ${leanCell} |`);
  }
  return rows.join("\n");
}

// Highlight Anthropic 12
const antDemos = data.demos.filter(d => d.org === "anthropic").sort((a, b) => a.id - b.id);
out.push("## Ключевые работы Anthropic (12)");
out.push("");
out.push(renderTable(antDemos));
out.push("");

// Full 745 catalog grouped by 17 mathematical fields
out.push("## Полный каталог всех 745 демо и препринтов по 17 разделам");
out.push("");
out.push("Каждая строка содержит прямую ссылку на живое интерактивное демо и сразу рядом ссылку на исходный препринт и Lean 4.");
out.push("");

let totalListed = 0;
data.subjects.forEach((s, idx) => {
  const ru = SUBJ_RU[s.en] || s.en;
  const items = data.demos.filter(d => d.s === s.en).sort((a, b) => a.id - b.id);
  totalListed += items.length;
  out.push(`### ${idx + 1}. ${ru} (${items.length})`);
  out.push("");
  out.push(`${mdEsc(s.tagline)} — [Наверх к оглавлению](#оглавление)`);
  out.push("");
  out.push(renderTable(items));
  out.push("");
});

const finalMd = out.join("\n");
fs.writeFileSync(path.join(ROOT, "README.md"), finalMd, "utf8");
const kb = (Buffer.byteLength(finalMd, "utf8") / 1024).toFixed(1);
console.log(`Generated README.md: ${totalListed}/745 demos across ${data.subjects.length} subjects (${kb} KB — GitHub limit 512 KB)`);
if (totalListed !== 745) process.exit(1);
