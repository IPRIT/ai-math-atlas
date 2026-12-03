// ============================================================================
// AI Math Atlas · 30-Language Controller, KaTeX Math, Pixel Art & 745 Models
// ============================================================================

let DATA = null;
let DEMOS = [];
let SUBJ_MAP = {};

let curView = "atlas";
let curDemo = null;
let curSubmode = null;
let v1 = 0.5, v2 = 0.5, v3 = 0.4, v4 = 0.3;
let ES = {};
let paused = false, speed = 1;
let atlasOrg = "all";
const F = { q: "", org: "all", subj: "all", eng: "all", tier: "all", limit: 80 };
let filtered = [];
let curIdx = 0;

const cv = document.getElementById("stage");
const ctx = cv.getContext("2d");
let W = 960, H = 510, DPR = 1;
const PTR = { x: 0.5, y: 0.5, dx: 0, dy: 0, down: false, clicked: false };
let lastFrameT = performance.now();

function cssV(n, fb) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb; }
function getPal() {
  const dark = document.documentElement.classList.contains("dark");
  const light = !dark;
  return {
    light,
    bg: cssV("--background", light ? "#f7f5f0" : "#131312"),
    card: cssV("--card", light ? "#ffffff" : "#1b1a18"),
    fg: cssV("--foreground", light ? "#181715" : "#efece6"),
    muted: cssV("--muted-foreground", light ? "#5f5b53" : "#a39d92"),
    border: cssV("--border", light ? "#ddd8ce" : "#2e2c28"),
    primary: cssV("--primary", light ? "#1d4ed8" : "#60a5fa"),
    success: cssV("--success", light ? "#15803d" : "#4ade80"),
    warning: cssV("--warning", light ? "#b45309" : "#fbbf24"),
    error: cssV("--error", light ? "#b91c1c" : "#f87171"),
    c1: cssV("--chart-1", light ? "#1d4ed8" : "#60a5fa"),
    c2: cssV("--chart-2", light ? "#15803d" : "#4ade80"),
    c3: cssV("--chart-3", light ? "#b45309" : "#fbbf24"),
    c4: cssV("--chart-4", light ? "#b91c1c" : "#f87171"),
    c5: cssV("--chart-5", light ? "#6d28d9" : "#c084fc"),
    c6: cssV("--chart-6", light ? "#0f766e" : "#2dd4bf")
  };
}
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function expandUrl(u) {
  if (!u) return "";
  if (u.startsWith("o:")) return "https://github.com/openai/math/" + u.slice(2);
  if (u.startsWith("a:")) return "https://github.com/anthropics/formal-math/" + u.slice(2);
  return u;
}

// KaTeX helpers (safe even before CDN finishes loading!)
function renderFormulaInto(el, texStr, fallbackStr, displayMode = false) {
  if (!el) return;
  if (typeof katex !== "undefined" && texStr) {
    try {
      katex.render(texStr, el, { displayMode, throwOnError: false, strict: "ignore" });
      return;
    } catch {}
  }
  el.textContent = fallbackStr || texStr || "";
}
function renderInlineMath(el, rawText) {
  if (!el) return;
  el.textContent = rawText || "";
  if (typeof renderMathInElement === "function" && rawText && rawText.includes("$")) {
    try {
      renderMathInElement(el, {
        delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
        throwOnError: false, strict: "ignore"
      });
    } catch {}
  }
}

// Clear, concrete, accurate action button label matching what visibly happens on canvas!
const ACTION_LABELS = {
  fluid:       { ru: { navier_gate: "Переключить биты A / B", plasma_vlasov: "Импульс поля (E, B)", boltzmann_gas: "Впрыснуть пучок частиц", _: "Вбросить возмущение" }, en: { navier_gate: "Flip input bits A / B", plasma_vlasov: "Inject (E, B) pulse", boltzmann_gas: "Inject non-eq. beam", _: "Inject perturbation" } },
  heat:        { ru: { ricci_flow: "Новая неровная кривая", schrodinger_blowup: "Перезапустить солитон", bernoulli_free: "Изменить волну границы", _: "Новый тепловой импульс" }, en: { ricci_flow: "New bumpy curve", schrodinger_blowup: "Restart soliton", bernoulli_free: "Perturb interface", _: "Reset heat pulse" } },
  color_graph: { ru: { ramsey_edge: "Перекрасить рёбра", expander_net: "Сбросить импульс", matching_flow: "Добавить поток (путь)", clique_minor: "Стянуть ребро в минор", _: "Найти раскраску" }, en: { ramsey_edge: "Re-roll edge colors", expander_net: "Drop probability pulse", matching_flow: "Augment matching", clique_minor: "Contract edge to minor", _: "Solve coloring" } },
  poly3d:      { ru: { borsuk_sphere: "Изменить число частей", tiling_3d: "Сдвинуть фазу мозаики", symplectic_pack: "Проверить сжатие", _: "Перезапустить гонку" }, en: { borsuk_sphere: "Change part count", tiling_3d: "Shift quasicrystal", symplectic_pack: "Toggle squeeze", _: "Restart race" } },
  moat:        { ru: { heilbronn_pts: "Перемешать точки", distance_lattice: "Сменить решётку (A₂ / ℤ²)", _: "Запустить волну BFS" }, en: { heilbronn_pts: "Shuffle points", distance_lattice: "Toggle A₂ / ℤ² lattice", _: "Run BFS wave" } },
  zeta:        { ru: { fourier_wave: "Сменить форму волны", hilbert_tri: "Вбросить резонансный импульс", diophantine_approx: "Сменить константу (G / π / φ)", prime_gaps: "Сдвинуть окно простых", _: "Переключить границу" }, en: { fourier_wave: "Switch waveform", hilbert_tri: "Inject wave spike", diophantine_approx: "Switch constant (G / π / φ)", prime_gaps: "Shift prime window", _: "Toggle zero bound" } },
  elliptic:    { ru: { ec_modp: "Сделать шаг +G", fermat_frey: "Сменить корни", modular_galois: "Применить инверсию −1/τ", hilbert10_dio: "Следующее число D", hodge_cm: "Сменить CM-поле", _: "Добавить шаг +Q" }, en: { ec_modp: "Step +G", fermat_frey: "Shift roots", modular_galois: "Apply inversion −1/τ", hilbert10_dio: "Next Pell D", hodge_cm: "Switch CM field", _: "Add step +Q" } },
  tensor:      { ru: { vp_vnp: "Пустить сигнал по схемам", sunflower_sets: "Выделить ядро", fft_fast: "Пустить импульс БПФ", _: "Сравнить: 8 / Штрассен 7 / ω=9/4" }, en: { vp_vnp: "Pulse circuit signal", sunflower_sets: "Highlight core", fft_fast: "Pulse FFT wave", _: "Cycle: Naive 8 / Strassen 7 / ω=9/4" } },
  complexity:  { ru: { eth_3sat: "Прогнать рост n через n*", circuit_depth: "Случайные входные биты", logspace_walk: "Перезапустить обход", mean_payoff: "Сменить веса циклов", _: "Переключить случайность" }, en: { eth_3sat: "Sweep n across n*", circuit_depth: "Randomize input bits", logspace_walk: "Restart walks", mean_payoff: "Shift cycle weights", _: "Toggle randomness" } },
  percolation: { ru: { thorp_shuffle: "Сделать раунд тасования", saw_honeycomb: "Новое блуждание", spin_glass: "Новые случайные связи ±J", random_map: "Новое отображение f", _: "Сбросить решётку" }, en: { thorp_shuffle: "Run shuffle pass", saw_honeycomb: "Restart walk", spin_glass: "Re-roll ±J bonds", random_map: "New random map", _: "Reset lattice" } },
  quantum:     { ru: { shor_exact: "Новая целевая точка", mub_6d: "Повернуть базисы", bec_condensate: "Ускорить вращение", laughlin_gap: "Перемешать электроны", entanglement_key: "Сменить область A", _: "Сбросить пакет" }, en: { shor_exact: "New target point", mub_6d: "Rotate bases", bec_condensate: "Kick rotation", laughlin_gap: "Reseed electrons", entanglement_key: "Resize region A", _: "Reset wavepacket" } },
  blackhole:   { ru: { ads_gravity: "Переключить AdS ↔ BTZ", _: "Залп фотонов" }, en: { ads_gravity: "Toggle AdS ↔ BTZ", _: "Fire photons" } },
  dynamics:    { ru: { billiard_chaos: "Новый луч бильярда", chirikov_map: "Очистить орбиты", ergodic_mix: "Сделать 1 шаг кота", mass_action: "Сменить скорости реакций", _: "Перезапустить частицы" }, en: { billiard_chaos: "Fire new ray", chirikov_map: "Clear custom orbits", ergodic_mix: "Step Arnold map", mass_action: "Shift reaction rates", _: "Reseed orbits" } },
  hyperbolic:  { ru: { cat0_space: "Изменить кривизну", _: "Вернуться в центр диска" }, en: { cat0_space: "Toggle curvature", _: "Reset to disk center" } },
  topology:    { ru: { homotopy_loop: "Сменить форму петли", spectral_sheaf: "Следующая страница E_r", kahler_fibration: "Выполнить флип X⁻ → X⁺", _: "Сменить деформацию" }, en: { homotopy_loop: "Switch loop shape", spectral_sheaf: "Advance page E_r", kahler_fibration: "Run flip X⁻ → X⁺", _: "Cycle surgery" } },
  algebra:     { ru: { sign_error: "Переключить знак ±1", galois_sym: "Сменить автоморфизм", logic_turing: "Перезапустить ленту", ideal_lattice: "Сменить идеал I", zero_divisor: "Сменить характеристику p", _: "Сбросить диаграмму" }, en: { sign_error: "Toggle sign ±1", galois_sym: "Next automorphism", logic_turing: "Reset tape", ideal_lattice: "Cycle ideal I", zero_divisor: "Switch characteristic p", _: "Reset partition" } },
  banach:      { ru: { optimal_transport: "Перемешать цели", operator_spec: "Новые центры матрицы", metric_embed: "Выровнять узлы", invariant_subspace: "Запустить из другой комнаты", c_star_alg: "Новый проектор p² = p", _: "Сменить норму ℓ_p" }, en: { optimal_transport: "Shuffle targets", operator_spec: "Randomize centers", metric_embed: "Reset polygon", invariant_subspace: "Launch from another room", c_star_alg: "New projection p² = p", _: "Cycle ℓ_p norm" } },
  egypt_arith: { ru: { totient_p1: "Прогнать рост простых p", erdos_ap: "Случайный набор чисел", additive_primes: "Сумма A+B / Корни mod p", _: "Следующая дробь" }, en: { totient_p1: "Animate prime growth", erdos_ap: "Randomize set", additive_primes: "Toggle A+B / Roots mod p", _: "Next classic fraction" } }
};
function getActionLabel(engKey, modeKey) {
  const lang = CUR_LANG === "ru" ? "ru" : "en";
  const m = ACTION_LABELS[engKey]?.[lang];
  return (m && (m[modeKey] || m._)) || T("actFallback");
}

// Clear English slider labels (when viewing in any of the 29 non-Russian languages)
const SLIDER_EN = {
  fluid: ["Vortex strength", "Noise / viscosity"],
  heat: ["Diffusivity", "Brush: Heat / Cold"],
  color_graph: ["Angle / Graph size", "Palette size"],
  poly3d: ["Scale", "Bit precision L / Radius"],
  moat: ["Jump step D", "Zoom"],
  zeta: ["Zeros on Re=1/2", "Off-line test Re(s)"],
  elliptic: ["Parameter a", "Parameter b"],
  tensor: ["Matrix size", "Grid / Depth"],
  complexity: ["Constant C / Speed", "Size n / Step"],
  percolation: ["Temperature / Probability", "Field h / Deck"],
  quantum: ["Disorder W / Bases / Period", "Width / Skew"],
  blackhole: ["Impact b / Temp T", "Kerr spin a / Charge c"],
  dynamics: ["Cycles / Chaos K / Tilt", "Skew / Orbits / Bounces"],
  hyperbolic: ["Branching p", "Depth"],
  topology: ["Windings p", "Windings q"],
  algebra: ["Rows / Sign", "Width / Speed"],
  banach: ["Norm p / Time t", "Angle / Points N"],
  egypt_arith: ["Denominator / Primes / N", "Numerator / Bins"]
};

// Web Audio for Zeta harmonics
let audioCtx = null, soundOn = false, oscNodes = [];
function stopAudio() { oscNodes.forEach(o => { try { o.stop(); } catch {} }); oscNodes = []; }
function startZetaAudio() {
  if (!soundOn || typeof AudioContext === "undefined") return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    stopAudio();
    [14.13, 21.02, 25.01, 30.42, 32.94].forEach((g, i) => {
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = i === 4 ? "triangle" : "sine";
      osc.frequency.value = 110 + g * 8;
      gain.gain.value = 0.022 / (i + 1);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(); oscNodes.push(osc);
    });
  } catch {}
}
window.__updateZetaAudio = (sigma) => {
  if (!soundOn || !oscNodes.length) return;
  const det = Math.max(0, sigma - 0.5) * 440;
  oscNodes.forEach((o, i) => { try { o.detune.value = (i % 2 ? 1 : -1) * det; } catch {} });
};
document.getElementById("tb-audio").addEventListener("click", () => {
  soundOn = !soundOn;
  document.getElementById("tb-audio").classList.toggle("text-[var(--primary)]", soundOn);
  if (soundOn && curDemo && curDemo.e === "zeta") startZetaAudio(); else stopAudio();
});

// Theme switch (Editorial warm archival paper default, html.dark for warm graphite dark mode)
const savedTheme = localStorage.getItem("aimath_theme");
if (savedTheme === "dark") document.documentElement.classList.add("dark");
function syncThemeBtn() {
  const isDark = document.documentElement.classList.contains("dark");
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = isDark ? (T("themeLight") || "Light") : (T("themeDark") || "Dark");
}
syncThemeBtn();
document.getElementById("theme-toggle").addEventListener("click", () => {
  const isDark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("aimath_theme", isDark ? "dark" : "light");
  syncThemeBtn();
  document.getElementById("brand-icon").innerHTML = renderPixelIcon("brand_sigma", getPal().fg, 20);
  if (DATA) { renderAtlas(); renderDuels(); }
  if (curDemo) { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = getPal().bg; ctx.fillRect(0, 0, W, H); }
});

// ---- APPLY LANGUAGE TO ALL STATIC UI CHROME (30 LANGUAGES!) ----
function applyStaticI18n() {
  const set = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = T(key); };
  document.getElementById("brand-icon").innerHTML = renderPixelIcon("brand_sigma", getPal().fg, 20);
  syncThemeBtn();
  set("ui-badge-count", "badgeCount");
  set("ui-brand-sub", "brandSub");
  set("nav-atlas", "navAtlas");
  set("nav-studio", "navStudio");
  set("nav-duels", "navDuels");
  set("ui-search-btn", "searchBtn");
  document.getElementById("global-rand").title = T("randTitle");
  document.getElementById("theme-toggle").title = T("themeTitle");
  set("ui-hero-tag1", "heroTag1");
  set("ui-hero-tag2", "heroTag2");
  set("ui-hero-tag3", "heroTag3");
  set("ui-hero-title", "heroTitle");
  set("ui-hero-desc", "heroDesc");
  set("ui-hbtn1", "heroBtn1");
  set("ui-hbtn2", "heroBtn2");
  set("ui-hbtn3", "heroBtn3");
  set("ui-hbtn4", "heroBtn4");
  set("ui-stat-total", "statTotal");
  set("ui-stat-total-sub", "statTotalSub");
  set("ui-stat-s", "statS");
  set("ui-stat-s-sub", "statSSub");
  set("ui-stat-ant", "statAnt");
  set("ui-stat-ant-sub", "statAntSub");
  set("ui-stat-lean", "statLean");
  set("ui-stat-lean-sub", "statLeanSub");
  set("ui-sec-latest", "secLatest");
  set("ui-sec-latest-sub", "secLatestSub");
  set("ui-sec-col", "secCollections");
  set("ui-sec-col-sub", "secCollectionsSub");
  set("ui-sec-top", "secTopics");
  set("ui-sec-top-sub", "secTopicsSub");
  set("ui-sec-eng", "secEngines");
  const engSub = document.getElementById("ui-sec-eng-sub");
  if (engSub) engSub.textContent = CUR_LANG === "ru" ? "Нажмите на любой симулятор, чтобы открыть задачу" : "Click any simulator to open a matching preprint";
  set("bc-atlas", "bcAtlas");
  set("toggle-drawer", "drawerBtn");
  set("st-prev", "prevBtn");
  set("st-next", "nextBtn");
  document.getElementById("f-search").placeholder = T("searchPh");
  document.querySelector('#f-org-btns [data-org="all"]').textContent = T("orgAll");
  set("f-clear", "resetFilters");
  set("f-more", "showMore");
  set("btn-reset", "resetBtn");
  set("btn-share", "shareBtn");
  document.getElementById("lnk-lean").textContent = `${T("leanBtn")} ↗`;
  document.getElementById("lnk-src").textContent = `${T("pdfBtn")} ↗`;
  set("ui-pro-sum", "proSummary");
  document.getElementById("ui-pro-meta").textContent = `${T("proMeta")} ▾`;
  set("btn-wild", "wildBtn");
  set("btn-share-exact", "exactUrlBtn");
  set("ui-kid-header", "kidHeader");
  set("ui-kid-what", "kidWhat");
  set("ui-kid-life", "kidLife");
  set("ui-card-plain", "cardPlain");
  set("ui-card-try", "cardTry");
  set("ui-card-prac", "cardPrac");
  const absLbl = document.getElementById("ui-card-abs");
  if (absLbl) absLbl.textContent = CUR_LANG === "ru" ? "Оригинальный абстракт препринта" : "Original manuscript abstract";
  document.getElementById("ui-card-ex").textContent = CUR_LANG === "ru" ? "Пример и аналогия" : "Real-world example";
  set("ui-duels-title", "duelsTitle");
  set("ui-duels-sub", "duelsSub");
  set("ui-oai-sub", "oaiCardSub");
  set("ui-oai-desc", "oaiCardDesc");
  set("ui-ant-sub", "antCardSub");
  set("ui-ant-desc", "antCardDesc");
  set("ui-sec-duels", "secDuels");
  set("ui-sec-ant12", "secAnt12");
  document.getElementById("cmdk-input").placeholder = T("cmdkPh");
  set("ui-footer-note", "footerNote");
  set("ui-and-word", "andWord");

  // Repopulate filter dropdowns in active language
  if (DATA) {
    const sSel = document.getElementById("f-subj"), sPrev = sSel.value || "all";
    sSel.innerHTML = `<option value="all">${esc(T("allTopics"))}</option>` +
      DATA.subjects.map(s => `<option value="${esc(s.en)}">${esc(subjName(s.en))} (${s.count})</option>`).join("");
    sSel.value = sPrev;

    const eSel = document.getElementById("f-eng"), ePrev = eSel.value || "all";
    eSel.innerHTML = `<option value="all">${esc(T("allEngines"))}</option>` +
      Object.keys(ENGINE_META).map(k => `<option value="${k}">${esc(engName(k))} (${DEMOS.filter(d => d.e === k).length})</option>`).join("");
    eSel.value = ePrev;

    const tSel = document.getElementById("f-tier"), tPrev = tSel.value || "all";
    tSel.innerHTML = [
      ["all", T("allTiers")], ["S", T("tierS")], ["A", T("tierA")], ["B", T("tierB")], ["C", T("tierC")], ["R", T("tierR")]
    ].map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join("");
    tSel.value = tPrev;

    document.querySelector('#atlas-org-filter [data-aorg="all"]').textContent = `${T("orgAll")} (${DATA.meta.total})`;
    document.querySelector('#atlas-org-filter [data-aorg="openai"]').textContent = `OpenAI (${DATA.meta.total - DATA.meta.anthropic})`;
    document.querySelector('#atlas-org-filter [data-aorg="anthropic"]').textContent = `Anthropic (${DATA.meta.anthropic})`;
  }
}

// ---- VIEW SWITCHING ----
function setView(v, skipAutoLaunch = false) {
  curView = v;
  ["atlas", "studio", "duels"].forEach(k => document.getElementById("view-" + k).classList.toggle("hidden", k !== v));
  document.querySelectorAll("nav [data-view]").forEach(b => {
    const on = b.dataset.view === v;
    b.className = on
      ? "btn px-3 py-1.5 rounded text-xs font-semibold border border-transparent bg-[var(--foreground)] text-[var(--background)] cursor-pointer"
      : "btn px-3 py-1.5 rounded text-xs font-medium border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--foreground)] cursor-pointer";
  });
  if (v === "studio") {
    resizeStage();
    if (!curDemo && !skipAutoLaunch) launchDemo(746);
  } else {
    stopAudio();
    if (!skipAutoLaunch) {
      const targetHash = v === "duels" ? "#duels" : "";
      if (location.hash !== targetHash) history.replaceState(null, "", targetHash || location.pathname);
    }
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}
document.querySelectorAll("nav [data-view]").forEach(b => b.addEventListener("click", () => setView(b.dataset.view)));
document.getElementById("brand-home").addEventListener("click", () => setView("atlas"));

// ---- RENDER VIEW 1: TOPIC ATLAS (WITH CRISP 16x16 PIXEL-ART ICONS!) ----
function getPlaylists() {
  return [
    { iconKey: "col_tier_s", title: T("pl1t"), desc: T("pl1d"), color: "#f43f5e", apply: () => openFiltered({ tier: "S" }, 746) },
    { iconKey: "col_anthropic", title: T("pl2t"), desc: T("pl2d"), color: "#d97757", apply: () => openFiltered({ org: "anthropic" }, 746) },
    { iconKey: "col_duels", title: T("pl3t"), desc: T("pl3d"), color: "#a855f7", apply: () => setView("duels") },
    { iconKey: "Mathematical physics", title: T("pl4t"), desc: T("pl4d"), color: "#38bdf8", apply: () => openFiltered({ subj: "Mathematical physics" }, 508) },
    { iconKey: "Theoretical computer science", title: T("pl5t"), desc: T("pl5d"), color: "#34d399", apply: () => openFiltered({ subj: "Theoretical computer science" }, 729) },
    { iconKey: "col_withdrawn", title: T("pl6t"), desc: T("pl6d"), color: "#fbbf24", apply: () => openFiltered({ tier: "R" }, 731) }
  ];
}

function demoTitle(d) { return CUR_LANG === "ru" ? (d.rt || d.t) : d.t; }
function demoSummary(d) { return CUR_LANG === "ru" ? d.tk : (d.etk || d.t); }
function demoExample(d) { return CUR_LANG === "ru" ? d.ex : (d.eex || ""); }
function demoPrac(d) { return CUR_LANG === "ru" ? d.pr : (d.epr || ""); }
function demoGuide(d) { return CUR_LANG === "ru" ? d.tr : (d.etr || engHint(d.e)); }

function renderAtlas() {
  document.getElementById("st-total").textContent = DATA.meta.total;
  document.getElementById("st-s").textContent = DATA.meta.tierS;
  document.getElementById("st-ant").textContent = DATA.meta.anthropic;
  document.getElementById("st-lean").textContent = DATA.meta.lean;

  // Latest 20 Discoveries (chronological descending, #746 Invariant Subspace Problem strictly #1!)
  const latestBox = document.getElementById("latest-20-grid");
  if (latestBox) {
    const latest20 = [...DEMOS]
      .filter(d => d.r !== "R")
      .sort((a, b) => String(b.dt || "").localeCompare(String(a.dt || "")) || (b.id - a.id))
      .slice(0, 20);
    latestBox.innerHTML = latest20.map((d, idx) => {
      const isNewest = idx === 0;
      const orgLbl = d.org === "anthropic" ? "Anthropic" : "OpenAI";
      const orgCls = d.org === "anthropic" ? "b-ant" : "b-oai";
      return `
        <button data-latest-id="${d.id}" class="topic-card text-left rounded-lg bg-[var(--card)] border ${isNewest ? "border-[var(--foreground)] ring-1 ring-[var(--foreground)]/15" : "border-[var(--border)]"} px-3.5 py-3 flex items-start justify-between gap-3 cursor-pointer">
          <div class="min-w-0 space-y-1">
            <div class="flex items-center gap-1.5 flex-wrap text-[10.5px] font-mono">
              <span class="text-[var(--muted-foreground)]">${esc(d.dt || "")}</span>
              <span class="px-1.5 py-0.2 rounded border font-semibold ${orgCls}">${orgLbl}</span>
              <span class="text-[var(--muted-foreground)]">#${d.id}</span>
              <span class="px-1 py-0.2 rounded border b-${d.r}">${d.r}</span>
              ${d.l ? `<span class="px-1 py-0.2 rounded border b-L">Lean 4</span>` : ""}
              ${isNewest ? `<span class="px-1.5 py-0.2 rounded bg-[var(--foreground)] text-[var(--background)] font-semibold">${esc(T("latestBadge"))}</span>` : ""}
            </div>
            <div class="font-semibold text-[13px] leading-snug text-[var(--foreground)] line-clamp-1">${esc(demoTitle(d))}</div>
            <div class="text-[11px] text-[var(--muted-foreground)] truncate">${esc(subjName(d.s))}</div>
          </div>
          <span class="font-mono text-xs text-[var(--muted-foreground)] shrink-0 mt-1">→</span>
        </button>
      `;
    }).join("");
    latestBox.querySelectorAll("[data-latest-id]").forEach(el => el.addEventListener("click", () => {
      setView("studio", true);
      launchDemo(parseInt(el.dataset.latestId, 10));
    }));
  }

  const pls = getPlaylists();
  const plBox = document.getElementById("playlists-grid");
  plBox.innerHTML = pls.map((pl, idx) => `
    <button data-pl="${idx}" class="topic-card text-left rounded-lg bg-[var(--card)] border border-[var(--border)] p-4 flex items-start gap-3.5 cursor-pointer">
      <div class="w-10 h-10 rounded flex items-center justify-center shrink-0 bg-[var(--card-2)] border border-[var(--border)]">
        ${renderPixelIcon(pl.iconKey, pl.color, 24)}
      </div>
      <div class="min-w-0">
        <div class="font-semibold text-sm text-[var(--foreground)]">${esc(pl.title)}</div>
        <div class="text-xs text-[var(--muted-foreground)] mt-1 leading-relaxed">${esc(pl.desc)}</div>
      </div>
    </button>
  `).join("");
  plBox.querySelectorAll("[data-pl]").forEach(b => b.addEventListener("click", () => pls[+b.dataset.pl].apply()));

  document.querySelectorAll("#atlas-org-filter button").forEach(b => {
    const on = b.dataset.aorg === atlasOrg;
    b.className = on
      ? "btn px-2.5 py-1 rounded border border-transparent bg-[var(--foreground)] text-[var(--background)] font-semibold cursor-pointer"
      : "btn px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--foreground)] font-medium cursor-pointer";
    b.onclick = () => { atlasOrg = b.dataset.aorg; renderAtlas(); };
  });

  const grid = document.getElementById("atlas-grid");
  const cards = DATA.subjects.filter(s => atlasOrg !== "anthropic" || s.anthropic > 0);
  grid.innerHTML = cards.map(s => {
    const subDemos = DEMOS.filter(d => d.s === s.en && (atlasOrg === "all" || d.org === atlasOrg));
    const cnt = subDemos.length;
    const leanPct = cnt ? Math.round((subDemos.filter(d => d.l).length / cnt) * 100) : 0;
    const sCnt = subDemos.filter(d => d.r === "S").length;
    const feat = subDemos.sort((a, b) => (a.r === "S" ? 0 : 1) - (b.r === "S" ? 0 : 1) || (b.org === "anthropic" ? 1 : 0) - (a.org === "anthropic" ? 1 : 0))[0] || DEMOS[0];
    const tag = CUR_LANG === "ru" ? s.tagline : (s.tagline_en || s.en);
    return `
      <div data-open-subj="${esc(s.en)}" data-feat="${feat.id}" class="topic-card rounded-lg bg-[var(--card)] border border-[var(--border)] p-4 flex flex-col justify-between gap-3 cursor-pointer">
        <div class="space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-3">
              <span class="w-9 h-9 rounded flex items-center justify-center shrink-0 bg-[var(--card-2)] border border-[var(--border)]">
                ${renderPixelIcon(s.en, s.color, 22)}
              </span>
              <div>
                <div class="font-semibold text-sm leading-snug">${esc(subjName(s.en))}</div>
                <div class="text-[11px] font-mono text-[var(--muted-foreground)]">${cnt} · ${leanPct}% Lean</div>
              </div>
            </div>
            <div class="flex flex-col items-end gap-1 shrink-0">
              ${sCnt ? `<span class="px-1.5 py-0.2 rounded border text-[10px] font-mono font-semibold b-S">${sCnt} S</span>` : ""}
              ${s.anthropic && atlasOrg !== "openai" ? `<span class="px-1.5 py-0.2 rounded border text-[10px] font-mono font-semibold b-ant">+${s.anthropic} Ant</span>` : ""}
            </div>
          </div>
          <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${esc(tag)}</p>
          <div class="w-full h-1 rounded-full bg-[var(--card-2)] overflow-hidden">
            <div class="h-full rounded-full" style="width:${leanPct}%;background:${s.color}"></div>
          </div>
        </div>
        <div class="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2 text-[11px]">
          <span class="truncate text-[var(--muted-foreground)]">${esc(T("hitLbl"))} <b class="text-[var(--foreground)] font-medium">${esc(demoTitle(feat))}</b></span>
          <span class="font-mono font-semibold text-[var(--foreground)] shrink-0">→</span>
        </div>
      </div>
    `;
  }).join("");
  grid.querySelectorAll("[data-open-subj]").forEach(el => el.addEventListener("click", () => {
    openFiltered({ subj: el.dataset.openSubj, org: atlasOrg }, parseInt(el.dataset.feat, 10));
  }));

  // Expose ALL 81 distinct interactive simulators (not just 18 broad engines!)
  const engBox = document.getElementById("atlas-engines");
  const allSims = [];
  Object.entries(ENGINE_META).forEach(([ek, meta]) => {
    (meta.submodes || []).forEach(([sk, ruLbl]) => {
      const exactMatches = DEMOS.filter(d => d.e === ek && (d.v === sk || (ENGINES[ek] && ENGINES[ek].init(d, null)?.mode === sk)));
      const fallback = DEMOS.find(d => d.e === ek);
      const target = exactMatches.sort((a, b) => (a.r === "S" ? 0 : 1) - (b.r === "S" ? 0 : 1))[0] || fallback || DEMOS[0];
      allSims.push({ ek, sk, label: engSubLabel(ek, sk, ruLbl), count: exactMatches.length, targetId: target.id });
    });
  });
  const secEngEl = document.getElementById("ui-sec-eng");
  if (secEngEl) {
    secEngEl.textContent = CUR_LANG === "ru"
      ? `Интерактивные симуляторы (${allSims.length})`
      : T("secEngines").replace(/\(\d+\)/, `(${allSims.length})`);
  }
  engBox.innerHTML = allSims.map(sim => `
    <button data-jeng="${sim.ek}" data-jsub="${sim.sk}" data-jdemo="${sim.targetId}" class="btn px-2.5 py-1.5 rounded bg-[var(--card)] border border-[var(--border)] hover:border-[var(--foreground)] text-xs font-medium cursor-pointer flex items-center gap-1.5">
      ${renderPixelIcon(sim.ek, getPal().primary, 14)}
      <span>${esc(sim.label)}</span>
      ${sim.count ? `<span class="font-mono text-[11px] text-[var(--muted-foreground)]">(${sim.count})</span>` : ""}
    </button>
  `).join("");
  engBox.querySelectorAll("[data-jeng]").forEach(b => b.addEventListener("click", () => {
    openFiltered({ eng: b.dataset.jeng }, parseInt(b.dataset.jdemo, 10), b.dataset.jsub);
  }));
}

// ---- RENDER VIEW 3: OPENAI & ANTHROPIC COMPARISON ----
function renderDuels() {
  const ru = CUR_LANG === "ru";
  const box = document.getElementById("duels-list");
  box.innerHTML = DATA.duels.map((dl, idx) => `
    <div class="rounded-lg bg-[var(--card)] border border-[var(--border)] p-4 sm:p-5 space-y-3">
      <div class="font-serif-display font-semibold text-base sm:text-lg">${esc(T("duelWord"))} #${idx + 1}: ${esc(ru ? dl.topic : (dl.topic_en || dl.topic))}</div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-[13px]">
        <div class="rounded bg-[var(--background)] border border-[var(--border)] p-4 flex flex-col justify-between gap-3">
          <div>
            <span class="px-2 py-0.5 rounded font-mono font-semibold text-[11px] border b-oai">OpenAI · #${dl.oaiId}</span>
            <p class="text-[var(--foreground)] mt-2 leading-relaxed">${esc(ru ? dl.oaiClaim : (dl.oaiClaim_en || dl.oaiClaim))}</p>
          </div>
          <button data-launch="${dl.oaiId}" class="btn self-start px-3 py-1.5 rounded bg-[var(--card)] border border-[var(--border)] hover:border-[var(--foreground)] font-medium cursor-pointer">${esc(T("openOai"))}</button>
        </div>
        <div class="rounded bg-[var(--background)] border border-[var(--border)] p-4 flex flex-col justify-between gap-3">
          <div>
            <span class="px-2 py-0.5 rounded font-mono font-semibold text-[11px] border b-ant">Anthropic · #${dl.antId}</span>
            <p class="text-[var(--foreground)] mt-2 leading-relaxed">${esc(ru ? dl.antClaim : (dl.antClaim_en || dl.antClaim))}</p>
          </div>
          <button data-launch="${dl.antId}" class="btn self-start px-3 py-1.5 rounded bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 font-semibold cursor-pointer">${esc(T("openAnt"))}</button>
        </div>
      </div>
      <div class="text-xs text-[var(--muted-foreground)] border-s-2 border-[var(--foreground)] ps-3">${esc(ru ? dl.verdict : (dl.verdict_en || dl.verdict))}</div>
    </div>
  `).join("");

  const antBox = document.getElementById("anthropic-cards");
  const ants = DEMOS.filter(d => d.org === "anthropic");
  antBox.innerHTML = ants.map(d => `
    <div class="topic-card rounded-lg bg-[var(--card)] border border-[var(--border)] p-4 flex flex-col justify-between gap-3 text-xs">
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          <span class="font-mono font-semibold" style="color:var(--anthropic)">${d.f} · #${d.id}</span>
          <div class="flex gap-1">
            <span class="px-1.5 py-0.2 rounded border font-mono font-semibold b-${d.r}">${esc(T("tierWord"))} ${d.r}</span>
            ${d.l ? `<span class="px-1.5 py-0.2 rounded border font-mono b-L">${esc(T("leanBadge"))}</span>` : `<span class="px-1.5 py-0.2 rounded border border-[var(--border)] font-mono text-[var(--muted-foreground)]">${esc(T("physicsBadge"))}</span>`}
          </div>
        </div>
        <div class="font-serif-display font-semibold text-[15px] leading-snug">${esc(demoTitle(d))}</div>
        <p class="ant-sum text-[var(--muted-foreground)] leading-relaxed text-[13px]" data-raw="${esc(CUR_LANG === "ru" ? (d.kw || demoSummary(d)) : (d.ekw || demoSummary(d)))}"></p>
      </div>
      <div class="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--border)] flex-wrap">
        <button data-launch="${d.id}" class="btn px-3 py-1.5 rounded bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 font-semibold cursor-pointer">${esc(T("openDemo"))}</button>
        <div class="flex items-center gap-2 font-mono">
          ${d.lu ? `<a href="${esc(expandUrl(d.lu))}" target="_blank" rel="noopener" class="px-2 py-1 rounded border b-L text-[11px] font-semibold hover:opacity-85">${esc(T("leanBtn"))} ↗</a>` : ""}
          <a href="${esc(expandUrl(d.url))}" target="_blank" rel="noopener" class="text-[var(--link)] hover:underline">${esc(T("sourceLink"))} ↗</a>
        </div>
      </div>
    </div>
  `).join("");
  antBox.querySelectorAll(".ant-sum").forEach(el => renderInlineMath(el, el.dataset.raw));
  document.querySelectorAll("#view-duels [data-launch]").forEach(b => b.addEventListener("click", () => {
    setView("studio", true); launchDemo(parseInt(b.dataset.launch, 10));
  }));
}

// ---- FILTERING & LIST ----
function openFiltered(overrides, demoId, forcedSubmode = null) {
  F.q = ""; F.org = overrides.org || "all"; F.subj = overrides.subj || "all"; F.eng = overrides.eng || "all"; F.tier = overrides.tier || "all"; F.limit = 80;
  document.getElementById("f-search").value = "";
  document.getElementById("f-subj").value = F.subj;
  document.getElementById("f-eng").value = F.eng;
  document.getElementById("f-tier").value = F.tier;
  applyFilter();
  setView("studio", true);
  launchDemo(demoId || (filtered[0] ? filtered[0].id : 734), forcedSubmode);
}

function applyFilter() {
  const q = F.q.trim().toLowerCase();
  filtered = DEMOS.filter(d => {
    if (F.org !== "all" && d.org !== F.org) return false;
    if (F.subj !== "all" && d.s !== F.subj) return false;
    if (F.eng !== "all" && d.e !== F.eng) return false;
    if (F.tier !== "all" && d.r !== F.tier) return false;
    if (q) {
      const hay = (d.id + " " + d.f + " " + d.rt + " " + d.t + " " + d.tk + " " + (d.etk || "") + " " + (d.kw || "") + " " + d.fm + " " + subjName(d.s) + " " + engName(d.e) + " " + d.org).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  document.querySelectorAll("#f-org-btns button").forEach(b => {
    const on = b.dataset.org === F.org;
    b.className = on
      ? "btn flex-1 py-1 rounded border border-transparent bg-[var(--foreground)] text-[var(--background)] text-[11px] font-semibold cursor-pointer"
      : "btn flex-1 py-1 rounded border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:border-[var(--foreground)] text-[11px] font-medium cursor-pointer";
  });
  renderList();
}

function renderList() {
  const box = document.getElementById("f-list");
  const shown = filtered.slice(0, F.limit);
  document.getElementById("f-count").textContent = T("foundFmt", { n: filtered.length, total: DEMOS.length });
  document.getElementById("f-more-wrap").classList.toggle("hidden", shown.length >= filtered.length);
  box.innerHTML = shown.map(d => {
    const active = curDemo && curDemo.id === d.id;
    return `
      <button data-did="${d.id}" class="w-full text-left px-2.5 py-2 rounded border text-xs cursor-pointer block transition-colors ${active ? "bg-[var(--card-2)] border-[var(--foreground)]" : "bg-[var(--card)] border-transparent hover:border-[var(--border)]"}">
        <div class="flex items-center justify-between gap-1">
          <span class="font-mono font-bold text-[10px] ${d.org === "anthropic" ? "" : "text-[var(--muted-foreground)]"}" style="${d.org === "anthropic" ? "color:var(--anthropic)" : ""}">
            #${d.id} · ${d.f}
          </span>
          <div class="flex items-center gap-1">
            <span class="px-1 rounded border text-[10px] font-mono font-semibold b-${d.r}">${d.r}</span>
            ${d.l ? '<span class="text-[10px] font-mono text-[var(--success)]">L</span>' : ""}
          </div>
        </div>
        <div class="font-semibold text-[var(--foreground)] truncate mt-0.5">${esc(demoTitle(d))}</div>
        ${CUR_LANG === "ru" ? `<div class="text-[11px] text-[var(--muted-foreground)] truncate">${esc(d.t)}</div>` : ""}
      </button>
    `;
  }).join("");
  box.querySelectorAll("[data-did]").forEach(b => b.addEventListener("click", () => {
    launchDemo(parseInt(b.dataset.did, 10));
    if (window.innerWidth < 1024) document.getElementById("studio-rail").classList.add("hidden");
  }));
}

function getModeSpec(modeKey) {
  return (typeof MODE_SPECS !== "undefined" && MODE_SPECS[modeKey]) || null;
}

function updateSliderLabels() {
  if (!curDemo) return;
  const eng = ENGINES[curDemo.e];
  const spec = getModeSpec(ES.mode || curSubmode || curDemo.v);
  document.getElementById("val-1").textContent = (spec?.s1?.fmt ? spec.s1.fmt(v1, curDemo, ES) : (eng.fmt1 ? eng.fmt1(v1, curDemo, ES) : v1.toFixed(2)));
  document.getElementById("val-2").textContent = (spec?.s2?.fmt ? spec.s2.fmt(v2, curDemo, ES) : (eng.fmt2 ? eng.fmt2(v2, curDemo, ES) : v2.toFixed(2)));
  document.getElementById("val-3").textContent = eng.fmt3 ? eng.fmt3(v3, curDemo, ES) : v3.toFixed(2);
  document.getElementById("val-4").textContent = eng.fmt4 ? eng.fmt4(v4, curDemo, ES) : v4.toFixed(2);
}

function demoSlug(d) {
  const s = String(d.t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 44).replace(/-+$/, "");
  return s ? `${d.id}-${s}` : String(d.id);
}

function buildStateUrl(exact) {
  if (!curDemo) return location.href;
  const base = `${location.origin}${location.pathname}#${demoSlug(curDemo)}`;
  if (!exact) return base;
  const sub = ES.mode || curSubmode || curDemo.v || "";
  return `${base}?sub=${encodeURIComponent(sub)}&v1=${v1.toFixed(3)}&v2=${v2.toFixed(3)}&v3=${v3.toFixed(3)}&v4=${v4.toFixed(3)}`;
}

function parseHashState() {
  const h = (location.hash || "").replace(/^#/, "");
  if (!h) return null;
  if (h === "atlas" || h === "duels") return { view: h };
  const num = (params, k) => {
    const raw = params.get(k);
    if (raw === null) return null;
    const f = parseFloat(raw);
    return Number.isFinite(f) ? Math.max(0, Math.min(1, f)) : null;
  };
  const slugMatch = h.match(/^(\d+)(?:-[^?]*)?(?:\?(.*))?$/);
  if (slugMatch) {
    const params = new URLSearchParams(slugMatch[2] || "");
    return { view: "studio", id: parseInt(slugMatch[1], 10), sub: params.get("sub") || null, v1: num(params, "v1"), v2: num(params, "v2"), v3: num(params, "v3"), v4: num(params, "v4") };
  }
  const params = new URLSearchParams(h);
  const idStr = params.get("demo");
  if (!idStr || !/^\d+$/.test(idStr)) return null;
  return { view: "studio", id: parseInt(idStr, 10), sub: params.get("sub") || null, v1: num(params, "v1"), v2: num(params, "v2"), v3: num(params, "v3"), v4: num(params, "v4") };
}

function localizeResLabel(rawLbl, fam) {
  if (CUR_LANG === "ru") return rawLbl.replace(/^[^\wА-Яа-яЁёA-Za-z]+/, "").trim();
  if (rawLbl.includes("Папка + README")) return T("resFolder");
  if (rawLbl.includes("Семья")) return T("resFamily", { fam });
  if (rawLbl.includes("Lean-документация")) return T("resLeanDoc");
  if (rawLbl.includes("formalization.yaml")) return T("resYaml");
  if (rawLbl.includes("Comparator")) return rawLbl.replace(/^[^\wA-Za-z0-9]+/, "").trim();
  if (rawLbl.includes("Обзор openai/math")) return T("resOverview");
  if (rawLbl.includes("Хроника отзыва")) return T("resHistory");
  if (rawLbl.includes("Архивный PDF")) return T("resArchived");
  if (rawLbl.includes("Репозиторий ")) return rawLbl.replace(/^.*?Репозиторий\s+/, "").trim() + " repo";
  if (rawLbl.includes("Rust-ядро ")) return "Rust kernel " + rawLbl.replace(/^.*?Rust-ядро\s+/, "").trim();
  if (rawLbl.includes("Папка ")) return "Folder " + rawLbl.replace(/^.*?Папка\s+/, "").trim();
  return rawLbl.replace(/^[^\wA-Za-z0-9]+/, "").trim();
}

function launchDemo(id, forcedSubmode, opts = {}) {
  const found = DEMOS.find(d => d.id === id) || DEMOS[0];
  const eng = ENGINES[found.e];
  const meta = ENGINE_META[found.e] || {};
  const pres = eng.presets ? eng.presets(found) : [];
  const p0 = pres[0] || {};
  curDemo = found;
  curSubmode = forcedSubmode || null;
  v1 = opts.v1 !== undefined && opts.v1 !== null ? opts.v1 : found.v1;
  v2 = opts.v2 !== undefined && opts.v2 !== null ? opts.v2 : found.v2;
  v3 = opts.v3 !== undefined && opts.v3 !== null ? opts.v3 : (p0.v3 !== undefined ? p0.v3 : 0.4);
  v4 = opts.v4 !== undefined && opts.v4 !== null ? opts.v4 : (p0.v4 !== undefined ? p0.v4 : 0.3);

  ES = eng.init(found, curSubmode);

  document.getElementById("sl-1").value = v1;
  document.getElementById("sl-2").value = v2;
  document.getElementById("sl-3").value = v3;
  document.getElementById("sl-4").value = v4;
  const activeMode = ES.mode || curSubmode || found.v;
  const spec = getModeSpec(activeMode);

  // Show ONLY sliders that genuinely control this simulator, with 100% matched labels!
  const hasS1 = spec ? !!spec.s1 : true;
  const hasS2 = spec ? !!spec.s2 : true;
  const slGrid = document.getElementById("sliders-grid");
  document.getElementById("sl-1-wrap").classList.toggle("hidden", !hasS1);
  document.getElementById("sl-2-wrap").classList.toggle("hidden", !hasS2);
  slGrid.classList.toggle("hidden", !hasS1 && !hasS2);
  slGrid.classList.toggle("md:grid-cols-2", hasS1 && hasS2);
  slGrid.classList.toggle("md:grid-cols-1", !(hasS1 && hasS2));

  const lbl1 = spec?.s1 ? (CUR_LANG === "ru" ? spec.s1.ru : spec.s1.en) : (CUR_LANG === "ru" ? found.p1 : ((SLIDER_EN[found.e] && SLIDER_EN[found.e][0]) || T("p1Fallback")));
  const lbl2 = spec?.s2 ? (CUR_LANG === "ru" ? spec.s2.ru : spec.s2.en) : (CUR_LANG === "ru" ? found.p2 : ((SLIDER_EN[found.e] && SLIDER_EN[found.e][1]) || T("p2Fallback")));
  document.getElementById("lbl-1").textContent = lbl1;
  document.getElementById("lbl-2").textContent = lbl2;
  document.getElementById("lbl-3").textContent = engParam(found.e, "p3");
  document.getElementById("lbl-4").textContent = engParam(found.e, "p4");
  document.getElementById("btn-act").textContent = getActionLabel(found.e, activeMode);

  // Hide Advanced v3/v4 panel and Audio toggle when this simulator doesn't use them!
  const proEl = document.getElementById("pro-lab");
  if (proEl) proEl.classList.toggle("hidden", spec ? !spec.pro : false);
  const audioEl = document.getElementById("tb-audio");
  if (audioEl) audioEl.classList.toggle("hidden", spec ? !spec.audio : found.e !== "zeta");

  const srcUrl = expandUrl(found.url);
  const leanUrl = expandUrl(found.lu);
  document.getElementById("lnk-src").href = srcUrl;
  const lnkLean = document.getElementById("lnk-lean");
  if (leanUrl) { lnkLean.href = leanUrl; lnkLean.classList.remove("hidden"); }
  else { lnkLean.classList.add("hidden"); }

  // Verified Lean 4 + companion resources strip
  const resBox = document.getElementById("res-links");
  const chips = [
    `<a href="${esc(srcUrl)}" target="_blank" rel="noopener" class="btn px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--link)] font-medium">${esc(T("resPrimary"))} ↗</a>`
  ];
  if (leanUrl) {
    chips.push(`<a href="${esc(leanUrl)}" target="_blank" rel="noopener" class="btn px-2.5 py-1 rounded-lg border b-L font-semibold hover:opacity-85">${esc(T("resLean"))} ↗</a>`);
  } else {
    chips.push(`<span class="px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)] font-mono text-[11px]">${esc(T("resNoLean"))}</span>`);
  }
  const seenUrls = new Set([srcUrl, leanUrl].filter(Boolean));
  (found.rs || []).forEach(([lbl, rawU]) => {
    const u = expandUrl(rawU);
    if (!u || seenUrls.has(u)) return;
    seenUrls.add(u);
    chips.push(`<a href="${esc(u)}" target="_blank" rel="noopener" class="btn px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--foreground)] font-medium">${esc(localizeResLabel(lbl, found.f))} ↗</a>`);
  });
  resBox.innerHTML = `<span class="text-[var(--muted-foreground)] font-semibold mr-1">${esc(T("resHeading"))}</span>` + chips.join("");

  // Breadcrumbs & HUD
  document.getElementById("bc-subj").textContent = subjName(found.s);
  document.getElementById("bc-subj").onclick = () => openFiltered({ subj: found.s }, found.id);
  document.getElementById("bc-id").textContent = `#${found.id} (${found.f})`;

  const oEl = document.getElementById("h-org");
  oEl.textContent = found.org === "anthropic" ? "Anthropic" : "OpenAI";
  oEl.className = `px-1.5 py-0.2 rounded border font-mono font-bold text-[10px] ${found.org === "anthropic" ? "b-ant" : "b-oai"}`;
  document.getElementById("h-id").textContent = `#${found.id} · ${found.f}`;
  const tEl = document.getElementById("h-tier");
  tEl.textContent = found.r === "R" ? T("withdrawnBadge") : `${T("tierWord")} ${found.r}`;
  tEl.className = `px-1.5 py-0.2 rounded border font-mono font-semibold text-[10px] b-${found.r}`;
  const lEl = document.getElementById("h-lean");
  lEl.textContent = found.l ? T("leanBadge") : T("noLeanBadge");
  lEl.className = found.l ? "px-1.5 py-0.2 rounded border font-mono text-[10px] b-L" : "px-1.5 py-0.2 rounded border border-[var(--border)] font-mono text-[10px] text-[var(--muted-foreground)]";
  document.getElementById("h-title").textContent = demoTitle(found);
  document.getElementById("h-hint").textContent = spec?.hint ? (CUR_LANG === "ru" ? spec.hint.ru : spec.hint.en) : engHint(found.e);

  // Render real KaTeX formulas in HUD and Lead Documentation Box!
  renderFormulaInto(document.getElementById("h-formula"), found.tex || found.fm, found.fm, false);
  renderFormulaInto(document.getElementById("b-formula-big"), found.tex || found.fm, found.fm, false);

  // Plain-language overview block (supports inline math cleanly!)
  const kidWhatEl = document.getElementById("b-kid-what");
  const kidLifeEl = document.getElementById("b-kid-life");
  if (kidWhatEl) renderInlineMath(kidWhatEl, CUR_LANG === "ru" ? (found.kw || demoSummary(found)) : (found.ekw || demoSummary(found)));
  if (kidLifeEl) renderInlineMath(kidLifeEl, CUR_LANG === "ru" ? (found.ku || demoPrac(found)) : (found.eku || demoPrac(found)));

  // Above-canvas immediate context strip + Spacious readable documentation with inline math
  document.getElementById("lead-title").textContent = demoTitle(found);
  renderInlineMath(document.getElementById("lead-brief"), CUR_LANG === "ru" ? (found.kw || demoSummary(found)) : (found.ekw || demoSummary(found)));
  renderInlineMath(document.getElementById("b-plain"), demoSummary(found));
  const absEl = document.getElementById("b-abs");
  if (absEl) renderInlineMath(absEl, found.abs || found.etk || "");
  document.getElementById("b-orig").textContent = found.t;
  renderInlineMath(document.getElementById("b-ex"), demoExample(found));
  renderInlineMath(document.getElementById("b-try"), demoGuide(found));
  renderInlineMath(document.getElementById("b-prac"), demoPrac(found));

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = getPal().bg; ctx.fillRect(0, 0, W, H);
  updateSliderLabels();

  // Submode pills: show ONLY genuinely related sibling modes for this specific problem!
  const allSubs = meta.submodes || [];
  const allowedSubs = spec ? (spec.siblings ? allSubs.filter(([sk]) => spec.siblings.includes(sk)) : []) : allSubs;
  const subBox = document.getElementById("submode-pills");
  const showSubs = allowedSubs.length > 1;
  subBox.classList.toggle("hidden", !showSubs);
  subBox.innerHTML = showSubs ? (`<span class="text-[var(--muted-foreground)] font-medium mr-1">${esc(T("modeLbl"))}</span>` + allowedSubs.map(([sk, sl]) => {
    const active = activeMode === sk;
    return `<button data-sub="${sk}" class="btn px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer ${active ? "bg-[var(--foreground)] text-[var(--background)] border-transparent font-semibold" : "bg-[var(--background)] border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--foreground)]"}">${esc(engSubLabel(found.e, sk, sl))}</button>`;
  }).join("")) : "";
  subBox.querySelectorAll("[data-sub]").forEach(b => b.addEventListener("click", () => launchDemo(found.id, b.dataset.sub)));

  // Contextual presets tailored specifically to THIS simulator!
  const activePresets = spec ? (spec.presets || []) : pres;
  const preBox = document.getElementById("preset-pills");
  const showPresets = activePresets.length > 0;
  preBox.classList.toggle("hidden", !showPresets);
  preBox.innerHTML = showPresets ? (`<span class="text-[var(--muted-foreground)] font-medium mr-1">${esc(T("presetLbl"))}</span>` + activePresets.map((pr, i) => {
    const pLbl = pr.ru ? (CUR_LANG === "ru" ? pr.ru : pr.en) : String(pr.name || "").replace(/^[🎯🔥☢️⚠️💥🍫🌀🧱🔒🌊]+\s*/, "");
    return `<button data-pre="${i}" class="btn px-2.5 py-1 rounded bg-[var(--background)] border border-[var(--border)] hover:border-[var(--foreground)] text-[11px] font-medium cursor-pointer">${esc(pLbl)}</button>`;
  }).join("")) : "";
  preBox.querySelectorAll("[data-pre]").forEach(b => b.addEventListener("click", () => {
    const pr = activePresets[+b.dataset.pre];
    if (pr.sub && activeMode !== pr.sub) {
      launchDemo(found.id, pr.sub, { v1: pr.v1, v2: pr.v2, v3: pr.v3, v4: pr.v4 });
      return;
    }
    if (pr.v1 !== undefined) v1 = pr.v1;
    if (pr.v2 !== undefined) v2 = pr.v2;
    if (pr.v3 !== undefined) v3 = pr.v3;
    if (pr.v4 !== undefined) v4 = pr.v4;
    document.getElementById("sl-1").value = v1;
    document.getElementById("sl-2").value = v2;
    document.getElementById("sl-3").value = v3;
    document.getElementById("sl-4").value = v4;
    updateSliderLabels();
  }));
  const topBar = document.getElementById("controls-top-bar");
  if (topBar) topBar.classList.toggle("hidden", !showSubs && !showPresets);

  if (soundOn) { if (spec?.audio) startZetaAudio(); else stopAudio(); }

  curIdx = Math.max(0, filtered.findIndex(x => x.id === found.id));
  document.getElementById("st-pos").textContent = `${curIdx + 1} / ${filtered.length || DEMOS.length}`;
  const niceHash = `#${demoSlug(found)}`;
  if (!opts.fromHash && location.hash !== niceHash) history.replaceState(null, "", niceHash);
  renderList();
}

// ---- CONTROLS & KEYBOARD ----
document.getElementById("sl-1").addEventListener("input", e => { v1 = parseFloat(e.target.value); updateSliderLabels(); });
document.getElementById("sl-2").addEventListener("input", e => { v2 = parseFloat(e.target.value); updateSliderLabels(); });
document.getElementById("sl-3").addEventListener("input", e => { v3 = parseFloat(e.target.value); updateSliderLabels(); });
document.getElementById("sl-4").addEventListener("input", e => { v4 = parseFloat(e.target.value); updateSliderLabels(); });
document.getElementById("btn-act").addEventListener("click", () => { if (curDemo) { ENGINES[curDemo.e].action(curDemo, ES); updateSliderLabels(); } });
document.getElementById("btn-reset").addEventListener("click", () => { if (curDemo) launchDemo(curDemo.id); });
document.getElementById("btn-wild").addEventListener("click", () => {
  if (!curDemo) return;
  const extreme = () => (Math.random() < 0.5 ? 0.05 + Math.random() * 0.22 : 0.78 + Math.random() * 0.22);
  v1 = extreme(); v2 = extreme(); v3 = extreme(); v4 = 0.72 + Math.random() * 0.28;
  document.getElementById("sl-1").value = v1;
  document.getElementById("sl-2").value = v2;
  document.getElementById("sl-3").value = v3;
  document.getElementById("sl-4").value = v4;
  ENGINES[curDemo.e].action(curDemo, ES);
  updateSliderLabels();
});
function copyUrl(exact, btnId, origKey) {
  if (!curDemo) return;
  const url = buildStateUrl(exact);
  navigator.clipboard?.writeText(url);
  if (exact) history.replaceState(null, "", url.slice(url.indexOf("#")));
  const b = document.getElementById(btnId); b.textContent = T("copied");
  setTimeout(() => { b.textContent = T(origKey); }, 1400);
}
document.getElementById("btn-share").addEventListener("click", () => copyUrl(false, "btn-share", "shareBtn"));
document.getElementById("btn-share-exact").addEventListener("click", () => copyUrl(true, "btn-share-exact", "exactUrlBtn"));

document.getElementById("st-prev").addEventListener("click", () => {
  const arr = filtered.length ? filtered : DEMOS;
  curIdx = (curIdx - 1 + arr.length) % arr.length; launchDemo(arr[curIdx].id);
});
document.getElementById("st-next").addEventListener("click", () => {
  const arr = filtered.length ? filtered : DEMOS;
  curIdx = (curIdx + 1) % arr.length; launchDemo(arr[curIdx].id);
});
document.getElementById("global-rand").addEventListener("click", () => {
  const pool = filtered.length ? filtered : DEMOS;
  setView("studio", true); launchDemo(pool[(Math.random() * pool.length) | 0].id);
});
document.getElementById("bc-atlas").addEventListener("click", () => setView("atlas"));
document.getElementById("toggle-drawer").addEventListener("click", () => document.getElementById("studio-rail").classList.toggle("hidden"));

document.getElementById("tb-play").addEventListener("click", () => {
  paused = !paused; document.getElementById("tb-play").textContent = paused ? "▶" : "⏸";
});
document.getElementById("tb-spd").addEventListener("click", () => {
  speed = speed === 1 ? 2 : (speed === 2 ? 0.5 : 1);
  document.getElementById("tb-spd").textContent = `${speed}×`;
});
document.getElementById("tb-shot").addEventListener("click", () => {
  const a = document.createElement("a");
  a.download = `ai-math-atlas-${curDemo ? curDemo.id : 1}.png`;
  a.href = cv.toDataURL("image/png"); a.click();
});
document.getElementById("tb-full").addEventListener("click", () => {
  const box = document.getElementById("stage-box");
  if (!document.fullscreenElement) box.requestFullscreen?.(); else document.exitFullscreen?.();
});

// Filters
document.getElementById("f-search").addEventListener("input", e => { F.q = e.target.value; F.limit = 80; applyFilter(); });
document.querySelectorAll("#f-org-btns button").forEach(b => b.addEventListener("click", () => { F.org = b.dataset.org; F.limit = 80; applyFilter(); }));
document.getElementById("f-subj").addEventListener("change", e => { F.subj = e.target.value; F.limit = 80; applyFilter(); });
document.getElementById("f-eng").addEventListener("change", e => { F.eng = e.target.value; F.limit = 80; applyFilter(); });
document.getElementById("f-tier").addEventListener("change", e => { F.tier = e.target.value; F.limit = 80; applyFilter(); });
document.getElementById("f-more").addEventListener("click", () => { F.limit += 100; renderList(); });
document.getElementById("f-clear").addEventListener("click", () => openFiltered({}, curDemo ? curDemo.id : 734));

// Language switcher (30 languages!)
const langSel = document.getElementById("lang-select");
langSel.innerHTML = LANG_LIST.map(l => `<option value="${l.code}">${l.name}</option>`).join("");
langSel.value = CUR_LANG;
langSel.addEventListener("change", () => {
  setAppLang(langSel.value);
  applyStaticI18n();
  if (DATA) {
    renderAtlas();
    renderDuels();
    applyFilter();
    if (curDemo) launchDemo(curDemo.id, curSubmode, { v1, v2, v3, v4, fromHash: true });
  }
});

// ---- CMD+K COMMAND PALETTE ----
const cmdkModal = document.getElementById("cmdk-modal");
const cmdkInput = document.getElementById("cmdk-input");
const cmdkRes = document.getElementById("cmdk-results");
function openCmdK() { cmdkModal.classList.remove("hidden"); cmdkInput.value = ""; renderCmdK(""); setTimeout(() => cmdkInput.focus(), 20); }
function closeCmdK() { cmdkModal.classList.add("hidden"); }
function renderCmdK(q) {
  const s = q.trim().toLowerCase();
  const hits = s
    ? DEMOS.filter(d => (d.id + " " + d.f + " " + d.rt + " " + d.t + " " + d.tk + " " + (d.etk || "") + " " + d.org + " " + subjName(d.s)).toLowerCase().includes(s)).slice(0, 30)
    : DEMOS.filter(d => d.org === "anthropic" || d.r === "S").slice(0, 24);
  cmdkRes.innerHTML = hits.map(d => `
    <button data-cid="${d.id}" class="w-full text-left px-3 py-2 rounded-xl hover:bg-[var(--accent)] flex items-center justify-between gap-2 cursor-pointer">
      <div class="min-w-0">
        <div class="flex items-center gap-1.5">
          <span class="font-mono font-bold text-[11px] ${d.org === "anthropic" ? "" : "text-[var(--primary)]"}" style="${d.org === "anthropic" ? "color:var(--anthropic)" : ""}">${d.org === "anthropic" ? "Anthropic" : "OpenAI"} #${d.id}</span>
          <span class="px-1 rounded border text-[10px] font-mono b-${d.r}">${d.r}</span>
          <span class="text-[11px] text-[var(--muted-foreground)] truncate">${esc(subjName(d.s))}</span>
        </div>
        <div class="font-semibold text-[var(--foreground)] truncate">${esc(demoTitle(d))}</div>
      </div>
      <span class="font-mono text-[var(--primary)] shrink-0">→</span>
    </button>
  `).join("") || `<div class="p-6 text-center text-[var(--muted-foreground)]">${esc(T("noResults"))}</div>`;
  cmdkRes.querySelectorAll("[data-cid]").forEach(b => b.addEventListener("click", () => {
    closeCmdK(); setView("studio", true); launchDemo(parseInt(b.dataset.cid, 10));
  }));
}
document.getElementById("open-cmdk").addEventListener("click", openCmdK);
document.getElementById("cmdk-close").addEventListener("click", closeCmdK);
cmdkModal.addEventListener("click", e => { if (e.target === cmdkModal) closeCmdK(); });
cmdkInput.addEventListener("input", e => renderCmdK(e.target.value));

window.addEventListener("keydown", e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmdK(); return; }
  if (e.key === "Escape") { closeCmdK(); return; }
  if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
  if (e.key === "/") { e.preventDefault(); openCmdK(); }
  else if (curView === "studio") {
    if (e.key === "ArrowRight") document.getElementById("st-next").click();
    else if (e.key === "ArrowLeft") document.getElementById("st-prev").click();
    else if (e.key === " ") { e.preventDefault(); document.getElementById("tb-play").click(); }
  }
});

// ---- POINTER ON STAGE ----
cv.addEventListener("pointerdown", e => {
  const r = cv.getBoundingClientRect();
  PTR.x = (e.clientX - r.left) / r.width; PTR.y = (e.clientY - r.top) / r.height;
  PTR.down = true; PTR.clicked = true;
});
window.addEventListener("pointerup", () => { PTR.down = false; });
cv.addEventListener("pointermove", e => {
  const r = cv.getBoundingClientRect();
  const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
  PTR.dx = nx - PTR.x; PTR.dy = ny - PTR.y; PTR.x = nx; PTR.y = ny;
});

function resizeStage() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = cv.clientWidth || 960; H = cv.clientHeight || 510;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
}
window.addEventListener("resize", () => { if (curView === "studio") resizeStage(); });

function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden || curView !== "studio" || !curDemo) return;
  const rawDt = Math.min(2.2, (now - lastFrameT) / 16.67);
  lastFrameT = now;

  if (!paused || PTR.down || PTR.clicked) {
    const wNow = cv.clientWidth || 960, hNow = cv.clientHeight || 510;
    if (Math.abs(wNow - W) > 2 || Math.abs(hNow - H) > 2) resizeStage();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const metric = ENGINES[curDemo.e].draw(ctx, W, H, curDemo, ES, getPal(), now, v1, v2, PTR, rawDt * speed, v3, v4);
    document.getElementById("h-metric").textContent = metric || "";
  }
  PTR.dx = 0; PTR.dy = 0; PTR.clicked = false;
}

// ---- BOOT ----
async function boot() {
  setAppLang(CUR_LANG);
  document.getElementById("loading-screen").textContent = T("loading");
  applyStaticI18n();

  const resp = await fetch("data/demos.json?v=20261203b");
  DATA = await resp.json();
  DEMOS = DATA.demos;
  DATA.subjects.forEach(s => { SUBJ_MAP[s.en] = s; });

  applyStaticI18n();
  document.querySelectorAll("[data-launch]").forEach(b => b.addEventListener("click", () => {
    setView("studio", true); launchDemo(parseInt(b.dataset.launch, 10));
  }));

  renderAtlas();
  renderDuels();
  applyFilter();
  document.getElementById("loading-screen").classList.add("hidden");

  function syncFromHash() {
    const hs = parseHashState();
    if (!hs) { setView("atlas", true); return; }
    if (hs.view === "studio") {
      setView("studio", true);
      launchDemo(hs.id, hs.sub, { v1: hs.v1, v2: hs.v2, v3: hs.v3, v4: hs.v4, fromHash: true });
    } else {
      setView(hs.view, true);
    }
  }
  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();

  // Re-render KaTeX once deferred katex script loads if needed
  window.addEventListener("load", () => {
    if (curDemo) {
      renderFormulaInto(document.getElementById("h-formula"), curDemo.tex || curDemo.fm, curDemo.fm, false);
      renderFormulaInto(document.getElementById("b-formula-big"), curDemo.tex || curDemo.fm, curDemo.fm, false);
      renderInlineMath(document.getElementById("b-kid-what"), CUR_LANG === "ru" ? (curDemo.kw || demoSummary(curDemo)) : (curDemo.ekw || demoSummary(curDemo)));
      renderInlineMath(document.getElementById("b-kid-life"), CUR_LANG === "ru" ? (curDemo.ku || demoPrac(curDemo)) : (curDemo.eku || demoPrac(curDemo)));
      renderInlineMath(document.getElementById("lead-brief"), CUR_LANG === "ru" ? (curDemo.kw || demoSummary(curDemo)) : (curDemo.ekw || demoSummary(curDemo)));
      renderInlineMath(document.getElementById("b-plain"), demoSummary(curDemo));
      const absEl = document.getElementById("b-abs");
      if (absEl) renderInlineMath(absEl, curDemo.abs || curDemo.etk || "");
      renderInlineMath(document.getElementById("b-ex"), demoExample(curDemo));
      renderInlineMath(document.getElementById("b-try"), demoGuide(curDemo));
      renderInlineMath(document.getElementById("b-prac"), demoPrac(curDemo));
    }
    document.querySelectorAll(".ant-sum").forEach(el => renderInlineMath(el, el.dataset.raw));
  });

  requestAnimationFrame(loop);
}
boot().catch(err => {
  document.getElementById("loading-screen").textContent = "Failed to load data/demos.json: " + err.message;
});
