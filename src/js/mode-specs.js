// ============================================================================
// AI Math Atlas · Per-Simulator Control Specifications (all 93 laboratories)
// Guarantees every single demo shows ONLY controls, labels, presets, hints,
// sibling modes, and readouts that genuinely match its active simulation.
// ============================================================================

const MODE_SPECS = (() => {
  const ru = () => (typeof CUR_LANG === "undefined" || CUR_LANG === "ru");
  const P = (nRu, nEn, v1, v2, v3, v4, sub) => ({ ru: nRu, en: nEn, v1, v2, v3, v4, sub });
  const S = (lRu, lEn, fmt) => ({ ru: lRu, en: lEn, fmt });

  return {
    // ---- 1. FLUID, PLASMA & KINETIC GAS ----
    navier_gate: {
      siblings: null, pro: true,
      hint: { ru: "Зажмите и ведите курсор по потоку, чтобы внести вихрь · Кнопка переключает биты A / B", en: "Drag across the flow to inject a vortex · Action button flips input bits A / B" },
      s1: S("Сила вихря", "Vortex strength", v => `${(v * 100).toFixed(0)}%`),
      s2: S("Турбулентный шум", "Turbulence noise", v => `${(v * 100).toFixed(0)}%`),
      presets: [
        P("Ламинарный поток", "Laminar flow", 0.28, 0.08, 0.6, 0.5),
        P("Вихревой вентиль", "Vortex logic gate", 0.72, 0.22, 0.8, 0.7),
        P("Сильная турбулентность", "Strong turbulence", 0.95, 0.65, 1.0, 0.8)
      ]
    },
    plasma_vlasov: {
      siblings: null, pro: false,
      hint: { ru: "Зажмите курсор в камере плазмы для электромагнитного импульса · Справа виден компактный носитель импульсов P(t) < ∞", en: "Drag inside the plasma chamber to inject an EM pulse · Right panel tracks bounded momentum support P(t) < ∞" },
      s1: S("Релятивистский импульс |p₀|", "Relativistic momentum |p₀|", v => `|p₀| = ${(0.6 + v * 2.4).toFixed(2)}`),
      s2: S("Сила поля (E, B)", "Field strength (E, B)", v => `B₀ = ${(0.45 + v * 2.4).toFixed(2)}`),
      presets: [
        P("Мягкая плазма (|v̂| < 0.7c)", "Mild plasma (|v̂| < 0.7c)", 0.22, 0.28),
        P("Релятивистский режим", "Relativistic regime", 0.68, 0.55),
        P("Большие гладкие данные", "Large smooth data", 0.95, 0.88)
      ]
    },
    boltzmann_gas: {
      siblings: null, pro: false,
      hint: { ru: "Кликайте в ящик твёрдых сфер для ударного импульса · Справа гистограмма скоростей f(|v|) сходится к Максвеллу–Больцману", en: "Click inside the hard-sphere box for a shock impulse · Right histogram tracks f(|v|) relaxing to Maxwell–Boltzmann" },
      s1: S("Кинетическая температура T", "Kinetic temperature T", v => `${(0.55 + v * 1.45).toFixed(2)}×`),
      s2: S("Радиус твёрдых сфер ε", "Hard-sphere radius ε", v => `ε = ${((0.011 + v * 0.016) * 100).toFixed(1)}`),
      presets: [
        P("Разреженный газ (Больтцман–Град)", "Dilute gas (Boltzmann–Grad)", 0.45, 0.15),
        P("Быстрая релаксация f(v)", "Fast f(v) relaxation", 0.75, 0.55),
        P("Плотные твёрдые сферы", "Dense hard spheres", 0.9, 0.9)
      ]
    },

    // ---- 2. HEAT & PDE ----
    hotspots_pde: {
      siblings: ["hotspots_pde", "hotspots_star", "hotspots_hole"], pro: true,
      hint: { ru: "Кликайте внутри пластины, чтобы добавить тепло или холод и проследить движение самой горячей точки", en: "Click inside the domain to add heat or cold and track the hottest point" },
      s1: S("Теплопроводность", "Diffusivity", v => (0.08 + v * 0.16).toFixed(2)),
      s2: S("Кисть (холод / жар)", "Brush (cold / heat)", v => v > 0.5 ? (ru() ? "Жар (+)" : "Heat (+)") : (ru() ? "Холод (−)" : "Cold (−)")),
      presets: [
        P("Остывание подковы", "Horseshoe cooling", 0.45, 0.8, 0.2, 0.2),
        P("Быстрая диффузия", "Fast diffusion", 0.9, 0.85, 0.2, 0.2),
        P("Граница Дирихле (лёд)", "Dirichlet ice boundary", 0.6, 0.8, 0.85, 0.2)
      ]
    },
    hotspots_star: {
      siblings: ["hotspots_pde", "hotspots_star", "hotspots_hole"], pro: true,
      hint: { ru: "Кликайте по лучам звезды, чтобы проверить, убегает ли максимум температуры к краю", en: "Click on the star arms to see whether the hottest point moves to the boundary" },
      s1: S("Теплопроводность", "Diffusivity", v => (0.08 + v * 0.16).toFixed(2)),
      s2: S("Кисть (холод / жар)", "Brush (cold / heat)", v => v > 0.5 ? (ru() ? "Жар (+)" : "Heat (+)") : (ru() ? "Холод (−)" : "Cold (−)")),
      presets: [
        P("Нагрев центра звезды", "Warm star core", 0.45, 0.85, 0.2, 0.2),
        P("Охлаждение лучей", "Cool star tips", 0.6, 0.15, 0.2, 0.2),
        P("Резать перегородки", "Carve internal walls", 0.5, 0.8, 0.2, 0.8)
      ]
    },
    hotspots_hole: {
      siblings: ["hotspots_pde", "hotspots_star", "hotspots_hole"], pro: true,
      hint: { ru: "Кликайте вокруг внутренних отверстий — в областях с дырками тепло может застревать внутри", en: "Click around the holes — in multi-hole domains the hottest spot can stay trapped inside" },
      s1: S("Теплопроводность", "Diffusivity", v => (0.08 + v * 0.16).toFixed(2)),
      s2: S("Кисть (холод / жар)", "Brush (cold / heat)", v => v > 0.5 ? (ru() ? "Жар (+)" : "Heat (+)") : (ru() ? "Холод (−)" : "Cold (−)")),
      presets: [
        P("Ловушка между дырок", "Interior heat trap", 0.4, 0.85, 0.2, 0.2),
        P("Медленная диффузия", "Slow diffusion", 0.15, 0.85, 0.2, 0.2),
        P("Сверхбыстрое выравнивание", "Rapid equilibration", 0.92, 0.85, 0.2, 0.2)
      ]
    },
    wave_smooth: {
      siblings: null, pro: true,
      hint: { ru: "Кликайте по области, чтобы пустить круговые волны и наблюдать отражения и фокусировку", en: "Click inside the domain to launch circular waves and observe reflections" },
      s1: S("Скорость волны", "Wave speed", v => (0.08 + v * 0.16).toFixed(2)),
      s2: S("Полярность импульса", "Pulse polarity", v => v > 0.5 ? (ru() ? "Гребень (+)" : "Crest (+)") : (ru() ? "Впадина (−)" : "Trough (−)")),
      presets: [
        P("Плавная рябь", "Gentle ripples", 0.35, 0.85, 0.2, 0.2),
        P("Быстрые отражения", "Fast reflections", 0.85, 0.85, 0.8, 0.2),
        P("Рисовать стенки", "Draw wave barriers", 0.55, 0.85, 0.2, 0.85)
      ]
    },
    ricci_flow: {
      siblings: null, pro: false,
      hint: { ru: "Нажмите кнопку действия, чтобы сгенерировать новую неровную кривую и наблюдать сглаживание в круг", en: "Click the action button to generate a new bumpy curve and watch it shrink into a circle" },
      s1: S("Скорость сглаживания", "Smoothing speed", v => `${(0.4 + v * 1.6).toFixed(1)}×`),
      s2: null,
      presets: [
        P("Медленный поток", "Slow flow", 0.2, 0.5),
        P("Средняя кривизна", "Medium flow", 0.55, 0.5),
        P("Быстрый коллапс в круг", "Rapid rounding", 0.95, 0.5)
      ]
    },
    schrodinger_blowup: {
      siblings: null, pro: false,
      hint: { ru: "Двигайте нелинейность g через порог 1.25: слева пакет рассеивается, справа схлопывается в пик", en: "Sweep nonlinearity g past 1.25: dispersion below threshold, self-focusing blow-up above" },
      s1: S("Нелинейность g", "Nonlinearity g", v => `g = ${(0.2 + v * 2.2).toFixed(2)}`),
      s2: null,
      presets: [
        P("Рассеяние (g = 0.6)", "Dispersion (g = 0.6)", 0.18, 0.5),
        P("Критический порог (g ≈ 1.25)", "Critical threshold (g ≈ 1.25)", 0.48, 0.5),
        P("Самофокусировка (g = 2.1)", "Blow-up regime (g = 2.1)", 0.86, 0.5)
      ]
    },
    bernoulli_free: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте базовый радиус и градиент Q на границе фаз; кнопка усиливает или сглаживает волну", en: "Adjust interface radius and boundary gradient Q; click action to perturb the free boundary" },
      s1: S("Радиус области", "Domain radius", v => `${(0.20 + v * 0.12).toFixed(2)}`),
      s2: S("Условие |∇u| = Q", "Gradient Q", v => `Q = ${(0.6 + v * 1.4).toFixed(2)}`),
      presets: [
        P("Малая капля", "Compact bubble", 0.25, 0.35),
        P("Равновесный фронт", "Balanced interface", 0.55, 0.55),
        P("Сильный градиент Q", "High gradient Q", 0.85, 0.9)
      ]
    },

    // ---- 3. GRAPHS & COLORING ----
    hadwiger_nelson: {
      siblings: ["hadwiger_nelson", "golomb"], pro: true,
      hint: { ru: "Кликайте по вершинам, чтобы перекрасить их · Наведение показывает окружность единичного расстояния", en: "Click vertices to cycle colors · Hover shows the unit-distance circle" },
      s1: S("Угол поворота θ", "Rotation angle θ", v => `${(5.7 + v * 60.1).toFixed(1)}°`),
      s2: S("Число цветов", "Color palette", v => `${v > 0.68 ? 4 : 3}`),
      presets: [
        P("3 цвета (конфликт неизбежен)", "3 colors (conflict forced)", 0.5, 0.2, 0.3, 0.7),
        P("4 цвета (решается чисто)", "4 colors (valid coloring)", 0.5, 0.85, 0.3, 0.7),
        P("Граф Голомба (10 вершин)", "Golomb graph (10 nodes)", 0.4, 0.2, 0.3, 0.7, "golomb")
      ]
    },
    golomb: {
      siblings: ["hadwiger_nelson", "golomb"], pro: true,
      hint: { ru: "Кликайте по вершинам графа Голомба, чтобы убедиться: 3 цветов для рёбер длины 1 не хватает", en: "Click vertices of the Golomb graph to test why 3 colors always leave a unit-distance clash" },
      s1: S("Угол поворота θ", "Rotation angle θ", v => `${(5.7 + v * 60.1).toFixed(1)}°`),
      s2: S("Число цветов", "Color palette", v => `${v > 0.68 ? 4 : 3}`),
      presets: [
        P("3 цвета (столкновение)", "3 colors (clash)", 0.4, 0.2, 0.3, 0.7),
        P("4 цвета (валидная раскраска)", "4 colors (valid)", 0.4, 0.85, 0.3, 0.7),
        P("Веретено Мозера (7 вершин)", "Moser spindle (7 nodes)", 0.5, 0.2, 0.3, 0.7, "hadwiger_nelson")
      ]
    },
    ramsey_edge: {
      siblings: null, pro: false,
      hint: { ru: "Кликайте по любому ребру, чтобы сменить цвет — при n ≥ 6 одноцветный треугольник возникает всегда", en: "Click any edge to flip its color — at n ≥ 6 a monochromatic triangle is unavoidable" },
      s1: S("Вершин графа K_n", "Graph size K_n", v => `K_${Math.round(5 + v * 4)}`),
      s2: null,
      presets: [
        P("K₅ (можно без треугольника!)", "K₅ (triangle-free possible)", 0.0, 0.5),
        P("K₆ (порог Рамсея R(3,3)=6)", "K₆ (Ramsey threshold)", 0.25, 0.5),
        P("K₉ (много треугольников)", "K₉ (dense cliques)", 1.0, 0.5)
      ]
    },
    expander_net: {
      siblings: null, pro: false,
      hint: { ru: "Кликните по любому узлу, чтобы вбросить импульс вероятности и увидеть мгновенное перемешивание", en: "Click any vertex to drop a probability spike and watch rapid spectral mixing" },
      s1: S("Число случайных связей", "Expander bridges", v => `${Math.round(4 + v * 12)}`),
      s2: null,
      presets: [
        P("Слабая связность", "Sparse bridges", 0.1, 0.5),
        P("Классический экспандер", "Balanced expander", 0.55, 0.5),
        P("Сверхбыстрое перемешивание", "Fast mixing", 0.95, 0.5)
      ]
    },
    matching_flow: {
      siblings: null, pro: false,
      hint: { ru: "Кликайте по рёбрам, чтобы отключать/включать каналы · Кнопка запускает увеличивающий путь Куна", en: "Click any edge to toggle capacity · Action button advances Kuhn's augmenting path" },
      s1: null, s2: null, presets: null
    },

    // ---- 4. POLYTOPES & GEOMETRY ----
    smale_hirsch: {
      siblings: ["smale_hirsch", "smale_4d"], pro: true,
      hint: { ru: "Вращайте 3D-многогранник Клее–Минти мышкой · Наблюдайте путь симплекс-метода к вершине", en: "Drag to rotate the 3D Klee-Minty polytope · Watch the simplex pivot race" },
      s1: S("Масштаб фигуры", "Polytope scale", v => `${(0.7 + v * 0.7).toFixed(2)}×`),
      s2: S("Битовая точность L", "Bit precision L", v => `${Math.round(16 + v * 1008)} ${ru() ? "бит" : "bits"}`),
      presets: [
        P("Малая точность (32 бита)", "Low precision (32 bits)", 0.5, 0.02, 0.4, 0.35),
        P("Высокая точность (1024 бита)", "High precision (1024 bits)", 0.65, 1.0, 0.4, 0.65),
        P("4D-тессеракт (16 вершин)", "4D tesseract (16 vertices)", 0.55, 0.75, 0.6, 0.5, "smale_4d")
      ]
    },
    smale_4d: {
      siblings: ["smale_hirsch", "smale_4d"], pro: true,
      hint: { ru: "Перетаскивайте 4D-тессеракт мышкой · В расширенных параметрах доступно 4D-вращение XW", en: "Drag to rotate the 4D tesseract · Open advanced controls for XW hyperplane rotation" },
      s1: S("Масштаб тессеракта", "Tesseract scale", v => `${(0.7 + v * 0.7).toFixed(2)}×`),
      s2: S("Битовая точность L", "Bit precision L", v => `${Math.round(16 + v * 1008)} ${ru() ? "бит" : "bits"}`),
      presets: [
        P("Прямая проекция 4D", "Clean 4D projection", 0.55, 0.3, 0.25, 0.2),
        P("Глубокий поворот XW", "Deep XW rotation", 0.65, 0.85, 0.75, 0.55),
        P("3D Клее–Минти (8 вершин)", "3D Klee-Minty (8 vertices)", 0.55, 0.5, 0.4, 0.45, "smale_hirsch")
      ]
    },
    torus_iso: {
      siblings: null, pro: false,
      hint: { ru: "Перетаскивайте 3D-тор мышкой, чтобы осмотреть геометрию поверхности и сфер под разными углами", en: "Drag to rotate the 3D torus and inspect surface geometry from any angle" },
      s1: S("Масштаб тора", "Torus scale", v => `${(0.7 + v * 0.7).toFixed(2)}×`),
      s2: S("Толщина трубки", "Tube radius", v => `${(0.24 + v * 0.22).toFixed(2)}`),
      presets: [
        P("Тонкое кольцо", "Slim ring", 0.55, 0.15),
        P("Классический тор", "Standard torus", 0.6, 0.55),
        P("Плотный бублик", "Thick torus", 0.75, 0.92)
      ]
    },
    mahler_polar: {
      siblings: null, pro: false,
      hint: { ru: "Перетаскивайте фигуру мышкой — сравните выпуклое тело K с его двойственным полярным телом K°", en: "Drag to rotate — compare convex body K with its dual polar body K°" },
      s1: S("Масштаб пары (K, K°)", "Pair scale", v => `${(0.7 + v * 0.7).toFixed(2)}×`),
      s2: S("Параметр формы", "Shape ratio", v => `${(0.5 + v * 1.0).toFixed(2)}`),
      presets: [
        P("Куб и октаэдр (минимум)", "Cube & octahedron (min)", 0.55, 0.2),
        P("Сбалансированная форма", "Balanced body", 0.6, 0.55),
        P("Сферический предел (макс.)", "Spherical bound (max)", 0.65, 0.95)
      ]
    },
    borsuk_sphere: {
      siblings: null, pro: false,
      hint: { ru: "Вращайте сферу мышкой · Уменьшайте угол шапок, чтобы ни одна часть не содержала антиподов", en: "Drag to rotate S² · Shrink cap angle so no piece contains antipodal points" },
      s1: S("Угол шапки покрытия", "Cap half-angle", v => `${((0.65 + v * 0.85) * 57.3).toFixed(0)}°`),
      s2: null,
      presets: [
        P("Малые шапки (без антиподов)", "Small caps (antipode-free)", 0.15, 0.5),
        P("Порог покрытия S²", "Coverage threshold", 0.45, 0.5),
        P("Слишком широкие (антиподы!)", "Oversized (antipodes!)", 0.88, 0.5)
      ]
    },
    tiling_3d: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте масштаб и симметрию квазикристалла де Брёйна · Кнопка сдвигает апериодическую фазу", en: "Vary zoom and rotational symmetry of the de Bruijn quasicrystal · Action shifts phase" },
      s1: S("Масштаб плиток", "Tile zoom", v => `${(0.6 + v * 0.8).toFixed(2)}×`),
      s2: S("Симметрия (5–7 осей)", "Rotational fold", v => `${Math.round(5 + v * 2)}-fold`),
      presets: [
        P("Пенроуз (5-кратная)", "Penrose (5-fold)", 0.45, 0.0),
        P("6-кратная решётка", "6-fold lattice", 0.5, 0.5),
        P("7-кратный квазикристалл", "7-fold quasicrystal", 0.45, 1.0)
      ]
    },
    symplectic_pack: {
      siblings: null, pro: false,
      hint: { ru: "Сравнивайте радиус шара r и цилиндра R: при R < r объём влезает, но тень πr² сжать нельзя", en: "Compare ball radius r against cylinder R: when R < r volume fits yet shadow πr² cannot shrink" },
      s1: S("Радиус шара r", "Ball radius r", v => `r = ${(0.55 + v * 0.35).toFixed(2)}`),
      s2: S("Радиус цилиндра R", "Cylinder radius R", v => `R = ${(0.42 + v * 0.52).toFixed(2)}`),
      presets: [
        P("Вложение возможно (R > r)", "Embedding exists (R > r)", 0.3, 0.85),
        P("Грань Громова (R ≈ r)", "Gromov boundary (R ≈ r)", 0.55, 0.62),
        P("Запрет Громова (R < r!)", "Gromov obstruction (R < r!)", 0.85, 0.2)
      ]
    },

    // ---- 5. MOAT & DISCRETE GEOMETRY ----
    gaussian_moat: {
      siblings: ["gaussian_moat", "mosaic"], pro: true,
      hint: { ru: "Клик по полю запускает волну BFS · Окружность под курсором показывает максимальный прыжок D", en: "Click to run BFS wave · Cursor circle previews jump length D" },
      s1: S("Длина прыжка D", "Jump distance D", v => `D = ${(1.42 + v * 3.1).toFixed(2)}`),
      s2: S("Масштаб сетки", "Lattice zoom", v => `${(0.75 + v * 2.1).toFixed(1)}×`),
      presets: [
        P("Малый шаг (застревает в рве)", "Small step (trapped)", 0.15, 0.55, 1.0, 0.6),
        P("Порог D ≈ 3.2", "Threshold D ≈ 3.2", 0.58, 0.45, 1.0, 0.6),
        P("Дальний прыжок D = 4.2", "Wide jump D = 4.2", 0.9, 0.35, 1.0, 0.6)
      ]
    },
    mosaic: {
      siblings: ["gaussian_moat", "mosaic"], pro: true,
      hint: { ru: "Кликайте по сетке, чтобы раскрасить гауссовы простые по слоям минимального числа прыжков", en: "Click the grid to color Gaussian primes by hop-distance layers" },
      s1: S("Длина прыжка D", "Jump distance D", v => `D = ${(1.42 + v * 3.1).toFixed(2)}`),
      s2: S("Масштаб сетки", "Lattice zoom", v => `${(0.75 + v * 2.1).toFixed(1)}×`),
      presets: [
        P("Ближние слои", "Close shells", 0.35, 0.65, 0.8, 0.6),
        P("Широкий обзор", "Wide view", 0.6, 0.3, 1.0, 0.6),
        P("Слои при D = 4.0", "Shells at D = 4.0", 0.84, 0.4, 1.0, 0.6)
      ]
    },
    heilbronn_pts: {
      siblings: null, pro: false,
      hint: { ru: "Перетаскивайте точки мышкой внутри квадрата, стараясь увеличить красный минимальный треугольник", en: "Drag points inside the unit square to maximize the red smallest-area triangle" },
      s1: S("Число точек n", "Point count n", v => `n = ${Math.round(5 + v * 11)}`),
      s2: null,
      presets: [
        P("n = 6 точек", "n = 6 points", 0.1, 0.5),
        P("n = 10 точек", "n = 10 points", 0.45, 0.5),
        P("n = 16 точек", "n = 16 points", 1.0, 0.5)
      ]
    },

    // ---- 6. ZETA & HARMONIC ANALYSIS ----
    quasi_riemann: {
      siblings: ["quasi_riemann", "full_riemann_ant", "siegel_zero"], pro: true, audio: true,
      hint: { ru: "Перетащите красную точку в критической полосе вправо, чтобы увидеть рост ошибки фон Мангольдта", en: "Drag the red dot rightward off the critical line to watch the prime error explode" },
      s1: S("Гармоник (нулей) на 1/2", "Zeros on Re = 1/2", v => `${Math.max(1, Math.round(1 + v * 49))}/50`),
      s2: S("Положение ложного нуля", "Off-line test Re(s)", v => `Re = ${(0.5 + v * 0.48).toFixed(3)}`),
      presets: [
        P("Граница OpenAI (7/8)", "OpenAI bound (7/8)", 0.85, 0.78, 1.0, 0.75),
        P("Полная RH (1/2, 50 нулей)", "Full RH (1/2, 50 zeros)", 1.0, 0.0, 0.0, 0.35, "full_riemann_ant"),
        P("Ноль Зигеля (β = 0.96)", "Siegel zero (β = 0.96)", 0.8, 0.96, 0.0, 0.85, "siegel_zero")
      ]
    },
    full_riemann_ant: {
      siblings: ["quasi_riemann", "full_riemann_ant", "siegel_zero"], pro: true, audio: true,
      hint: { ru: "Все 50 нулей стоят на линии 1/2 · Перетащите точку вправо, чтобы проверить нарушение RH", en: "All 50 zeros sit on Re = 1/2 · Drag the test point rightward to see what breaks" },
      s1: S("Гармоник (нулей) на 1/2", "Zeros on Re = 1/2", v => `${Math.max(1, Math.round(1 + v * 49))}/50`),
      s2: S("Попытка сдвинуть ноль", "Test off-line Re(s)", v => `Re = ${(0.5 + v * 0.48).toFixed(3)}`),
      presets: [
        P("Полная RH (50 нулей, 1/2)", "Full RH (50 zeros, 1/2)", 1.0, 0.0, 0.0, 0.35),
        P("Нормированная ошибка ÷√x", "Normalized error ÷√x", 1.0, 0.0, 1.0, 0.6),
        P("Сбой при Re = 0.88", "Off-line shock Re = 0.88", 0.85, 0.79, 1.0, 0.75, "quasi_riemann")
      ]
    },
    siegel_zero: {
      siblings: ["quasi_riemann", "full_riemann_ant", "siegel_zero"], pro: true, audio: true,
      hint: { ru: "Вещественный ноль β → 1 создаёт плавный перекос в распределении простых чисел", en: "A real Siegel zero β → 1 introduces a smooth bias in prime counts" },
      s1: S("Гармоник на 1/2", "Zeros on 1/2", v => `${Math.max(1, Math.round(1 + v * 49))}/50`),
      s2: S("Веществ. ноль β", "Real zero β", v => `β = ${(0.5 + v * 0.48).toFixed(3)}`),
      presets: [
        P("Экстремум β = 0.96", "Extreme β = 0.96", 0.8, 0.96, 0.0, 0.85),
        P("Умеренный сдвиг β = 0.82", "Moderate β = 0.82", 0.8, 0.67, 1.0, 0.65),
        P("Полная RH (β = 0.5)", "Clean RH (β = 0.5)", 1.0, 0.0, 0.0, 0.35, "full_riemann_ant")
      ]
    },
    fourier_wave: {
      siblings: null, pro: false,
      hint: { ru: "Добавляйте эпициклы ползунком и меняйте форму волны кнопкой, чтобы увидеть явление Гиббса", en: "Add rotating epicycles with the slider and switch waveforms to inspect Gibbs ringing" },
      s1: S("Число гармоник N", "Harmonics N", v => `N = ${Math.max(1, Math.round(1 + v * 14))}`),
      s2: S("Скорость вращения", "Rotation speed", v => `${(0.5 + v * 1.5).toFixed(1)}×`),
      presets: [
        P("3 гармоники (грубо)", "3 harmonics (coarse)", 0.15, 0.45),
        P("9 гармоник", "9 harmonics", 0.58, 0.55),
        P("15 гармоник (пик Гиббса)", "15 harmonics (Gibbs peak)", 1.0, 0.45)
      ]
    },
    hilbert_tri: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте диадическую шкалу 2^k и сдвиг фаз φ · Кнопка вбрасывает резонансный импульс в оценку L³", en: "Adjust dyadic scale 2^k and phase shift φ · Action button injects a resonant wave spike" },
      s1: S("Диадическая шкала 2^k", "Dyadic scale 2^k", v => `2^${Math.round(1 + v * 5)}`),
      s2: S("Сдвиг фаз φ", "Phase shift φ", v => `φ = ${((v - 0.5) * 4).toFixed(2)}`),
      presets: [
        P("Низкая частота (2²)", "Low scale (2²)", 0.2, 0.5),
        P("Симметричная точка (2⁴)", "Symmetric point (2⁴)", 0.6, 0.4),
        P("Высокая частота (2⁶)", "High scale (2⁶)", 1.0, 0.72)
      ]
    },

    // ---- 7. ELLIPTIC CURVES & MODULAR ----
    bsd_rank: {
      siblings: ["bsd_rank", "ec_modp"], pro: true,
      hint: { ru: "Перетаскивайте кружки P и Q прямо вдоль ветвей кривой — прямая и отражение P + Q обновляются мгновенно", en: "Drag handles P and Q directly along either branch of the curve to construct P + Q live" },
      s1: S("Коэффициент a", "Parameter a", v => `a = ${(-3.0 + v * 4.2).toFixed(2)}`),
      s2: S("Коэффициент b", "Parameter b", v => `b = ${(-1.6 + v * 4.2).toFixed(2)}`),
      presets: [
        P("Две ветви с островком", "Oval + open branch", 0.24, 0.72, 0.2, 0.0),
        P("Гладкая открытая кривая", "Smooth single branch", 0.68, 0.7, 0.2, 0.0),
        P("Криптография E(𝔽_p)", "Cryptography E(𝔽_p)", 0.38, 0.32, 0.2, 0.0, "ec_modp")
      ]
    },
    ec_modp: {
      siblings: ["bsd_rank", "ec_modp"], pro: false,
      hint: { ru: "Кликните по любой точке сетки, чтобы выбрать новый генератор G · Ползунок k строит публичный ключ k·G", en: "Click any curve dot to pick a new generator G · Slider k traces public key k·G" },
      s1: S("Простое поле p", "Prime field p", v => `p = ${EC_PRIMES[Math.min(EC_PRIMES.length - 1, Math.floor(v * EC_PRIMES.length))]}`),
      s2: S("Множитель k (k·G)", "Scalar k (k·G)", (v, d, st) => `k = ${Math.max(1, Math.round(1 + v * 15)) + (st?.kExtra || 0)}`),
      presets: [
        P("Малое поле (p = 23)", "Small field (p = 23)", 0.15, 0.35),
        P("Среднее поле (p = 43)", "Medium field (p = 43)", 0.48, 0.7),
        P("Плотное поле (p = 97)", "Dense field (p = 97)", 0.96, 0.85)
      ]
    },
    fermat_frey: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте гипотетические корни aⁿ и bⁿ кривой Фрея — схема справа объясняет противоречие Уайлса", en: "Adjust hypothetical roots aⁿ and bⁿ of the Frey curve — panel outlines Wiles's contradiction" },
      s1: S("Корень aⁿ", "Root aⁿ", v => `aⁿ = ${(0.7 + v * 1.6).toFixed(2)}`),
      s2: S("Корень bⁿ", "Root bⁿ", v => `bⁿ = ${(0.7 + v * 1.6).toFixed(2)}`),
      presets: [
        P("Симметричные корни", "Balanced roots", 0.45, 0.45),
        P("Широкий разброс", "Wide separation", 0.9, 0.85)
      ]
    },
    hilbert10_dio: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте параметр D уравнения Пелля x² − Dy² = 1 и смотрите точные целые решения на решётке ℤ²", en: "Change Pell parameter D in x² − Dy² = 1 to highlight exact integer solutions on ℤ²" },
      s1: S("Параметр D (2, 3, 5, 6, 7)", "Pell parameter D", (v, d, st) => { const Ds = [2, 3, 5, 6, 7]; return `D = ${Ds[(Math.floor(v * 5) + (st?.dIdx || 0)) % 5]}`; }),
      s2: null,
      presets: [
        P("x² − 2y² = 1 (Пелль)", "x² − 2y² = 1", 0.05, 0.5),
        P("x² − 3y² = 1", "x² − 3y² = 1", 0.25, 0.5),
        P("x² − 5y² = 1", "x² − 5y² = 1", 0.45, 0.5)
      ]
    },
    modular_galois: {
      siblings: null, pro: false,
      hint: { ru: "Перетаскивайте точку τ в верхней полуплоскости ℍ · Кнопка применяет инверсию S(τ) = −1/τ", en: "Drag τ in the upper half-plane ℍ · Action button applies S-inversion τ → −1/τ" },
      s1: S("Глубина кругов Форда q", "Ford circle depth q", v => `q ≤ ${Math.round(3 + v * 4)}`),
      s2: null,
      presets: [
        P("Крупные круги (q ≤ 3)", "Major circles (q ≤ 3)", 0.0, 0.0),
        P("Средняя сеть (q ≤ 5)", "Medium net (q ≤ 5)", 0.5, 0.5),
        P("Плотные дроби Фарея (q ≤ 7)", "Dense Farey (q ≤ 7)", 1.0, 1.0)
      ]
    },

    // ---- 8. TENSORS, MATRICES & CIRCUITS ----
    matrix_94: {
      siblings: null, pro: true,
      hint: { ru: "Кликайте по клеткам матрицы C или кнопку ниже, чтобы сравнить наивный метод (8), Штрассена (7) и ω = 9/4", en: "Click matrix C or the action button to cycle Naive (8), Strassen (7), and ω = 9/4" },
      s1: S("Размер матрицы N × N", "Matrix size N × N", v => `N = ${Math.round(Math.pow(2, 6 + v * 11)).toLocaleString("en-US")}`),
      s2: null,
      presets: [
        P("Матрица 512 × 512", "Matrix 512 × 512", 0.27, 0.4, 0.3, 0.5),
        P("Слой ИИ (8 192)", "AI layer (8,192)", 0.64, 0.5, 0.3, 0.5),
        P("Гигант (131 072)", "Giant (131,072)", 1.0, 0.5, 0.3, 0.5)
      ]
    },
    vp_vnp: {
      siblings: null, pro: true,
      hint: { ru: "Увеличивайте размер матрицы m — сравнивайте компактную схему det(M) и взрывной рост perm(M)", en: "Increase matrix size m to watch compact det(M) separate superpolynomially from perm(M)" },
      s1: S("Размер матрицы m", "Matrix size m", v => `m = ${Math.round(Math.pow(2, 2 + v * 8))}`),
      s2: null,
      presets: [
        P("Малые матрицы (m = 16)", "Small (m = 16)", 0.25, 0.4, 0.45, 0.5),
        P("Разрыв VP vs VNP (m = 128)", "Separation (m = 128)", 0.62, 0.5, 0.55, 0.5),
        P("Большие схемы (m = 1 024)", "Large (m = 1,024)", 1.0, 0.5, 0.7, 0.5)
      ]
    },
    sunflower_sets: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте число лепестков r — все множества пересекаются ровно в одном общем золотом ядре", en: "Adjust petal count r — every pair of sets meets in the exact same gold core" },
      s1: S("Лепестков r", "Petals r", v => `r = ${Math.round(3 + v * 9)}`),
      s2: null,
      presets: [
        P("3-подсолнух", "3-sunflower", 0.0, 0.5),
        P("6-подсолнух", "6-sunflower", 0.35, 0.5),
        P("12-подсолнух", "12-sunflower", 1.0, 0.5)
      ]
    },
    fft_fast: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте размер сигнала N = 2^k и запускайте импульс через слои сети бабочек БПФ", en: "Vary signal length N = 2^k and pulse a signal across the Cooley-Tukey butterfly stages" },
      s1: S("Размер БПФ (N = 2^k)", "FFT size N = 2^k", v => `N = ${1 << Math.round(2 + v * 2)}`),
      s2: null,
      presets: [
        P("N = 4 (2 слоя)", "N = 4 (2 stages)", 0.0, 0.5),
        P("N = 8 (3 слоя)", "N = 8 (3 stages)", 0.5, 0.5),
        P("N = 16 (4 слоя · 4× быстрее)", "N = 16 (4 stages · 4× faster)", 1.0, 0.5)
      ]
    },

    // ---- 9. COMPLEXITY ----
    eth_3sat: {
      siblings: null, pro: true,
      hint: { ru: "Кликайте по переключателям x₁..x₅ слева, чтобы удовлетворить все клаузы 3-SAT · Справа порог обгона n*", en: "Click switches x₁..x₅ to satisfy all 3-SAT clauses · Right chart tracks crossover n*" },
      s1: S("Константа C", "Constant C", v => `C = ${(1.5 + v * 9.5).toFixed(1)}`),
      s2: S("Число переменных n", "Variables n", v => `n ≈ ${fmtK(Math.pow(10, 1.5 + v * 8.5))}`),
      presets: [
        P("Малый размер (n ≈ 256)", "Small (n ≈ 256)", 0.25, 0.11, 0.5, 0.5),
        P("Точка обгона n*", "Crossover point n*", 0.25, 0.45, 0.5, 0.5),
        P("Асимптотика (10⁹)", "Asymptotic (10⁹)", 0.25, 0.88, 0.5, 0.5)
      ]
    },
    ugc_games: {
      siblings: null, pro: false,
      hint: { ru: "Кликайте по вершинам графа ограничений и сравнивайте случайный и детерминированный обход", en: "Click constraint nodes to explore approximation gaps and derandomized traversal" },
      s1: S("Порог ограничений", "Constraint ratio", v => `${(50 + v * 48).toFixed(0)}%`),
      s2: S("Масштаб задачи", "Problem scale", v => `n ≈ ${fmtK(Math.pow(10, 1.5 + v * 5))}`),
      presets: [
        P("Плотный граф", "Dense instance", 0.35, 0.3),
        P("Порог Max-Cut (0.878)", "Max-Cut threshold", 0.78, 0.5),
        P("Предел UGC", "UGC regime", 0.92, 0.8)
      ]
    },
    circuit_depth: {
      siblings: null, pro: false,
      hint: { ru: "Кликайте по входным битам x₁..x₆ внизу, чтобы увидеть прохождение сигнала по схеме глубины 3", en: "Click input bits x₁..x₆ at the bottom to watch signals propagate through the depth-3 circuit" },
      s1: null, s2: null, presets: null
    },
    logspace_walk: {
      siblings: null, pro: false,
      hint: { ru: "Сравните слева случайный обход (BPL) и справа детерминированный обход в памяти O(log n)", en: "Compare randomized BPL walk on the left against deterministic O(log n)-space traversal on the right" },
      s1: S("Скорость шагов", "Step speed", v => `${(0.5 + v * 1.5).toFixed(1)}×`),
      s2: null,
      presets: [
        P("Медленный разбор", "Slow trace", 0.15, 0.5),
        P("Обычная скорость", "Normal speed", 0.55, 0.5),
        P("Ускоренный забег", "Fast run", 1.0, 0.5)
      ]
    },

    // ---- 10. STATMECH & PROBABILITY ----
    ising_spin: {
      siblings: null, pro: true,
      hint: { ru: "Ведите курсором по решётке, чтобы переворачивать спины · Проведите температуру через T_c ≈ 2.269", en: "Drag across the spin grid to flip domains · Sweep temperature across T_c ≈ 2.269" },
      s1: S("Температура T", "Temperature T", v => `T = ${(0.6 + v * 3.4).toFixed(2)}`),
      s2: S("Внешнее поле h", "External field h", v => `h = ${((v - 0.5) * 1.2).toFixed(2)}`),
      presets: [
        P("Холодный ферромагнетик", "Ordered ferromagnet", 0.25, 0.5, 0.6, 0.8),
        P("Критическая точка T_c", "Critical point T_c", 0.49, 0.5, 0.7, 0.8),
        P("Горячий хаос", "Disordered hot phase", 0.88, 0.5, 0.7, 0.8)
      ]
    },
    xy_vortex: {
      siblings: null, pro: false,
      hint: { ru: "Проведите температуру через точку БКТ: вихри и антивихри сначала держатся парами, затем разлетаются", en: "Sweep temperature past the BKT point to watch vortex-antivortex pairs unbind" },
      s1: S("Температура T (БКТ)", "Temperature T (BKT)", v => `T = ${(0.2 + v * 1.8).toFixed(2)}`),
      s2: S("Внешнее поле h", "External field h", v => `h = ${((v - 0.5) * 1.2).toFixed(2)}`),
      presets: [
        P("Связанные пары (холодно)", "Bound vortex pairs", 0.22, 0.5),
        P("Переход БКТ (T ≈ 0.89)", "BKT transition", 0.42, 0.5),
        P("Свободные вихри (горячо)", "Unbound vortices", 0.85, 0.5)
      ]
    },
    percolation_pc: {
      siblings: null, pro: false,
      hint: { ru: "Проведите вероятность p через порог 0.593 — голубой кластер скачком пробьёт решётку насквозь", en: "Sweep site probability p past 0.593 to trigger a spanning percolation cluster" },
      s1: S("Доля открытых клеток p", "Open site fraction p", v => `p = ${(0.35 + v * 0.45).toFixed(3)}`),
      s2: null,
      presets: [
        P("Ниже порога (p = 0.50)", "Subcritical (p = 0.50)", 0.33, 0.5),
        P("Критический порог p_c ≈ 0.593", "Critical p_c ≈ 0.593", 0.54, 0.5),
        P("Сверхкритично (p = 0.72)", "Supercritical (p = 0.72)", 0.82, 0.5)
      ]
    },
    thorp_shuffle: {
      siblings: null, pro: false,
      hint: { ru: "Нажимайте кнопку тасования, чтобы увидеть, за сколько раундов порядок колоды полностью стирается", en: "Run shuffle passes to watch deck order mix completely in O(log N) rounds" },
      s1: S("Скорость тасования", "Shuffle speed", v => `${(0.5 + v * 2).toFixed(1)}×`),
      s2: S("Размер колоды", "Deck size", v => `${Math.round(16 + v * 48)} ${ru() ? "карт" : "cards"}`),
      presets: [
        P("Малая колода (24)", "Small deck (24)", 0.4, 0.17),
        P("Стандарт (52 карты)", "Standard (52 cards)", 0.5, 0.75),
        P("Большая колода (64)", "Large deck (64)", 0.75, 1.0)
      ]
    },
    saw_honeycomb: {
      siblings: null, pro: false,
      hint: { ru: "Наблюдайте несамопересекающийся путь на сотах (μ = √(2+√2)) · Кнопка начинает новое блуждание", en: "Watch a self-avoiding walk grow on the honeycomb lattice · Action starts a new walk" },
      s1: S("Скорость роста цепи", "Growth speed", v => `${(0.5 + v * 2).toFixed(1)}×`),
      s2: null,
      presets: [
        P("Медленный рост", "Slow growth", 0.2, 0.5),
        P("Средняя скорость", "Normal speed", 0.55, 0.5),
        P("Быстрая цепь", "Rapid chain", 0.95, 0.5)
      ]
    },
    spin_glass: {
      siblings: null, pro: false,
      hint: { ru: "Кликайте по любым узлам (+ / −), чтобы попытаться уменьшить число красных фрустрированных клеток", en: "Click any spin (+ / −) to try lowering the number of frustrated red plaquettes" },
      s1: null, s2: null, presets: null
    },
    random_map: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте число элементов N — золотые узлы показывают циклы, куда неизбежно попадают траектории", en: "Adjust set size N — gold nodes highlight cycles matching expected size √(πN/2)" },
      s1: S("Число элементов N", "Set size N", v => `N = ${Math.round(14 + v * 20)}`),
      s2: null,
      presets: [
        P("Малое множество (N = 16)", "Small set (N = 16)", 0.1, 0.5),
        P("Среднее (N = 24)", "Medium (N = 24)", 0.5, 0.5),
        P("Крупное (N = 34)", "Large (N = 34)", 1.0, 0.5)
      ]
    },

    // ---- 11. QUANTUM ----
    anderson_loc: {
      siblings: null, pro: true,
      hint: { ru: "Увеличивайте беспорядок W: при W = 0 волна свободно бежит, при высоком W застревает на месте", en: "Increase disorder W: waves travel freely at W = 0 and freeze via localization at high W" },
      s1: S("Беспорядок кристалла W", "Crystal disorder W", v => `W = ${(v * 5).toFixed(2)}`),
      s2: S("Ширина пакета", "Packet width", v => `${(4 + v * 14).toFixed(1)}`),
      presets: [
        P("Чистый кристалл (W = 0)", "Clean crystal (W = 0)", 0.0, 0.5, 0.65, 0.6),
        P("Слабые примеси (W = 1.5)", "Mild disorder (W = 1.5)", 0.3, 0.5, 0.65, 0.6),
        P("Полная локализация (W = 4.5)", "Localized insulator (W = 4.5)", 0.9, 0.45, 0.65, 0.6)
      ]
    },
    mub_6d: {
      siblings: null, pro: false,
      hint: { ru: "Увеличивайте число базисов свыше 3 — в размерности d = 6 четвёртый взаимно несмещённый базис невозможен", en: "Push basis count past 3 — in dimension d = 6 a 4th mutually unbiased basis cannot exist" },
      s1: S("Число базисов (d = 6)", "Number of bases", v => `${Math.round(2 + v * 5)}`),
      s2: null,
      presets: [
        P("2 базиса (допустимо)", "2 bases (valid)", 0.0, 0.5),
        P("3 базиса (максимум в 6D)", "3 bases (6D max)", 0.2, 0.5),
        P("4+ базисов (конфликт!)", "4+ bases (clash!)", 0.6, 0.5)
      ]
    },
    shor_exact: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте период r и перекос решётки — квантовая интерференция выделяет пики скрытого периода", en: "Vary period r and lattice skew — quantum interference amplifies hidden period peaks" },
      s1: S("Скрытый период r", "Hidden period r", v => `r = ${Math.round(3 + v * 11)}`),
      s2: S("Перекос базиса решётки", "Lattice skew", v => `${(v * 100).toFixed(0)}%`),
      presets: [
        P("Короткий период (r = 5)", "Short period (r = 5)", 0.18, 0.2),
        P("Средний период (r = 9)", "Medium period (r = 9)", 0.55, 0.45),
        P("Сильный перекос (r = 13)", "Skewed lattice (r = 13)", 0.9, 0.85)
      ]
    },
    bec_condensate: {
      siblings: null, pro: false,
      hint: { ru: "Раскручивайте Бозе-конденсат ползунком Ω — внутри появляются новые кольца квантованных вихрей Абрикосова", en: "Spin up the condensate with Ω to nucleate triangular rings of quantized Abrikosov vortices" },
      s1: S("Скорость вращения Ω", "Rotation speed Ω", v => `Ω = ${(0.2 + v * 1.8).toFixed(2)}`),
      s2: null,
      presets: [
        P("Медленное вращение (мало вихрей)", "Slow spin (few vortices)", 0.15, 0.5),
        P("Треугольная решётка", "Triangular lattice", 0.55, 0.5),
        P("Быстрое вращение (плотная сеть)", "Fast spin (dense lattice)", 0.95, 0.5)
      ]
    },
    laughlin_gap: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте дробное заполнение ν = 1/m (m = 3, 5, 7) — электроны расталкиваются в несжимаемую каплю", en: "Switch fractional filling ν = 1/m (m = 3, 5, 7) — repelling electrons form an incompressible droplet" },
      s1: S("Заполнение ν = 1/m", "Filling ν = 1/m", v => `ν = 1/${Math.round(1 + v * 2) * 2 + 1}`),
      s2: null,
      presets: [
        P("ν = 1/3 (классика Лафлина)", "ν = 1/3 (classic Laughlin)", 0.1, 0.5),
        P("ν = 1/5", "ν = 1/5", 0.5, 0.5),
        P("ν = 1/7", "ν = 1/7", 0.95, 0.5)
      ]
    },
    entanglement_key: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте размеры области A — золотые связи на границе |∂A| показывают, почему энтропия растёт по периметру", en: "Resize subsystem A — gold cut bonds |∂A| show why entanglement scales with boundary perimeter" },
      s1: S("Ширина области A", "Region A width", v => `${Math.max(1, Math.min(7, Math.round(1 + v * 5)))}`),
      s2: S("Высота области A", "Region A height", v => `${Math.max(1, Math.min(5, Math.round(1 + v * 4)))}`),
      presets: [
        P("Малый угол (2 × 2)", "Small corner (2 × 2)", 0.2, 0.25),
        P("Половина решётки (4 × 4)", "Half grid (4 × 4)", 0.6, 0.75),
        P("Большая область (6 × 5)", "Large region (6 × 5)", 1.0, 1.0)
      ]
    },

    // ---- 12. BLACK HOLES & GRAVITY ----
    penrose_mass: {
      siblings: null, pro: true,
      hint: { ru: "Кликайте по пространству, чтобы выпустить фотоны · Попробуйте поднять спин Керра a к 0.98M", en: "Click anywhere to launch photons · Raise Kerr spin a toward 0.98M" },
      s1: S("Прицельный параметр b", "Impact parameter b", v => `b = ${(2.5 + v * 6.5).toFixed(2)}M`),
      s2: S("Спин Керра a", "Kerr spin a", v => `a = ${(v * 0.98).toFixed(2)}M`),
      presets: [
        P("Шварцшильд (a = 0)", "Schwarzschild (a = 0)", 0.45, 0.0, 0.0, 0.6),
        P("Быстрый Керр (a = 0.90M)", "Fast Kerr (a = 0.90M)", 0.4, 0.92, 0.1, 0.7),
        P("Голая сингулярность (a²+Q²>1)", "Censorship limit (a²+Q²>1)", 0.45, 0.95, 0.7, 0.7)
      ]
    },
    ads_gravity: {
      siblings: null, pro: false,
      hint: { ru: "Проведите температуру T через пунктир 1/(2π) ≈ 0.159 — тепловой газ скачком схлопнется в чёрную дыру BTZ", en: "Sweep temperature T past 1/(2π) ≈ 0.159 to trigger the discontinuous Hawking-Page collapse to BTZ" },
      s1: S("Температура T (порог 0.159)", "Temperature T (crit 0.159)", v => `T = ${(0.05 + v * 0.35).toFixed(3)}`),
      s2: S("Центральный заряд c", "Central charge c", v => `c = ${Math.round(12 + v * 108)}`),
      presets: [
        P("Тепловой газ AdS₃ (T < T_HP)", "Thermal AdS₃ gas (T < T_HP)", 0.18, 0.45),
        P("Точка перехода T_HP = 1/(2π)", "Hawking-Page point 1/(2π)", 0.31, 0.55),
        P("Чёрная дыра BTZ (T > T_HP)", "BTZ Black Hole (T > T_HP)", 0.78, 0.75)
      ]
    },

    // ---- 13. DYNAMICS & CHAOS ----
    limit_cycles: {
      siblings: null, pro: true,
      hint: { ru: "Кликайте по плоскости, чтобы запускать траектории — все они притягиваются к замкнутым предельным циклам", en: "Click anywhere on the plane to release trajectories and watch them lock onto limit cycles" },
      s1: S("Число циклов", "Limit cycles", v => `${Math.round(1 + v * 3)}`),
      s2: S("Асимметрия поля", "Field skew", v => `${(v * 100).toFixed(0)}%`),
      presets: [
        P("1 цикл (Ван дер Поль)", "1 cycle (Van der Pol)", 0.1, 0.2, 0.5, 0.5),
        P("3 вложенных цикла", "3 nested cycles", 0.68, 0.35, 0.6, 0.6),
        P("4 цикла (Гильберт-16)", "4 cycles (Hilbert-16)", 1.0, 0.55, 0.7, 0.7)
      ]
    },
    billiard_chaos: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте угол наклона стенки и число отскоков — кнопка пускает новый луч бильярда", en: "Change wall tilt and bounce count · Action fires a fresh billiard ray" },
      s1: S("Угол деформации Δ", "Wall angle Δ", v => `${(v * 45).toFixed(1)}°`),
      s2: S("Число отскоков", "Bounces", v => `${Math.round(8 + v * 42)}`),
      presets: [
        P("Регулярный треугольник", "Regular triangle", 0.05, 0.45),
        P("Квазипериодический луч", "Quasiperiodic ray", 0.42, 0.7),
        P("Хаотические отскоки", "Chaotic bounces", 0.88, 1.0)
      ]
    },
    chirikov_map: {
      siblings: null, pro: false,
      hint: { ru: "Кликайте по фазовому пространству, чтобы добавить орбиту · Поднимите K выше 0.972 для перехода к хаосу", en: "Click phase space to seed orbits · Push kick strength K past 0.972 to dissolve KAM tori" },
      s1: S("Сила толчка K (порог 0.972)", "Kick strength K (crit 0.972)", v => `K = ${(v * 4.0).toFixed(3)}`),
      s2: S("Число орбит", "Orbit count", v => `${Math.round(14 + v * 34)}`),
      presets: [
        P("Спокойные КАМ-торы (K = 0.5)", "Stable KAM tori (K = 0.5)", 0.125, 0.55),
        P("Разрушение последнего тора (K ≈ 0.97)", "Critical torus (K ≈ 0.97)", 0.243, 0.65),
        P("Море хаоса и островки (K = 2.4)", "Chaotic sea + islands (K = 2.4)", 0.6, 0.75)
      ]
    },
    ergodic_mix: {
      siblings: null, pro: false,
      hint: { ru: "Наблюдайте перемешивание Кота Арнольда и внезапный возврат Пуанкаре · Кнопка делает 1 шаг вручную", en: "Watch Arnold's Cat Map smear and return via Poincaré recurrence · Action steps once" },
      s1: S("Скорость шагов", "Step speed", v => `${(0.5 + v * 2).toFixed(1)}×`),
      s2: null,
      presets: [
        P("Пошаговый просмотр", "Slow stepping", 0.1, 0.5),
        P("Средний темп", "Normal tempo", 0.5, 0.5),
        P("Быстрый цикл возврата", "Fast recurrence cycle", 0.95, 0.5)
      ]
    },

    // ---- 14. HYPERBOLIC GEOMETRY & GROUPS ----
    poincare_disk: {
      siblings: null, pro: true,
      hint: { ru: "Перетаскивайте диск Пуанкаре мышкой — гиперболические прямые пересекают границу строго под 90°", en: "Drag inside the Poincaré disk — hyperbolic geodesics always hit the rim at 90°" },
      s1: S("Ветвление p", "Branching p", v => `p = ${Math.round(3 + v * 4)}`),
      s2: S("Глубина замощения", "Tiling depth", v => `${Math.round(2 + v * 2)}`),
      presets: [
        P("Простая сетка (p = 4)", "Simple grid (p = 4)", 0.25, 0.35, 0.5, 0.5),
        P("Плотное замощение (p = 6)", "Dense tiling (p = 6)", 0.75, 0.8, 0.6, 0.6)
      ]
    },
    free_group_factor: {
      siblings: null, pro: true,
      hint: { ru: "Перетаскивайте дерево Кэли по диску Пуанкаре — число листьев растёт экспоненциально к краю", en: "Drag the Cayley tree inside the disk — branches grow exponentially toward the boundary" },
      s1: S("Число ветвей p", "Branching p", v => `p = ${Math.round(3 + v * 4)}`),
      s2: S("Глубина дерева", "Tree depth", v => `${Math.round(2 + v * 2)}`),
      presets: [
        P("Свободная группа F₂ (p = 4)", "Free group F₂ (p = 4)", 0.25, 0.6, 0.5, 0.3),
        P("Свободная группа F₃ (p = 6)", "Free group F₃ (p = 6)", 0.75, 0.8, 0.6, 0.3)
      ]
    },
    cat0_space: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте отрицательную кривизну — геодезический треугольник CAT(0) всегда тоньше евклидова пунктира", en: "Adjust negative curvature — the CAT(0) geodesic triangle stays strictly thinner than Euclidean" },
      s1: S("Кривизна CAT(0)", "CAT(0) pinching", v => `${((0.08 + v * 0.65) * 100).toFixed(0)}%`),
      s2: null,
      presets: [
        P("Почти плоский (Евклид)", "Nearly flat", 0.08, 0.5),
        P("Умеренное седло", "Moderate saddle", 0.45, 0.5),
        P("Сильная гиперболичность", "Strongly hyperbolic", 0.95, 0.5)
      ]
    },

    // ---- 15. TOPOLOGY ----
    knot_surgery: {
      siblings: null, pro: true,
      hint: { ru: "Вращайте 3D-узел T(p, q) мышкой · Меняйте витки p и q, чтобы переходить между разными типами узлов", en: "Drag to rotate the 3D torus knot T(p, q) · Adjust windings p and q to change knot type" },
      s1: S("Витков p", "Windings p", v => `p = ${Math.round(2 + v * 5)}`),
      s2: S("Витков q", "Windings q", v => `q = ${Math.round(3 + v * 6)}`),
      presets: [
        P("Трилистник T(2, 3)", "Trefoil T(2, 3)", 0.0, 0.0, 0.5, 0.2),
        P("Узел T(3, 5)", "Knot T(3, 5)", 0.2, 0.35, 0.5, 0.4)
      ]
    },
    manifold_4d: {
      siblings: null, pro: true,
      hint: { ru: "Вращайте сцепленные 4D-ручки мышкой · Кнопка действия меняет режим топологической хирургии", en: "Drag to rotate linked 4D handles · Action button cycles surgery deformation" },
      s1: S("Параметр p", "Parameter p", v => `p = ${Math.round(2 + v * 5)}`),
      s2: S("Параметр q", "Parameter q", v => `q = ${Math.round(3 + v * 6)}`),
      presets: [
        P("Базовая сцепка", "Basic linkage", 0.2, 0.2, 0.5, 0.3),
        P("Сложное переплетение", "Complex twist", 0.65, 0.7, 0.5, 0.65)
      ]
    },
    homotopy_loop: {
      siblings: null, pro: false,
      hint: { ru: "Перетаскивайте столбики-препятствия мышкой, чтобы увидеть изменение индексов обхода π₁", en: "Drag obstacle pegs to watch π₁ winding numbers change live" },
      s1: S("Радиус петли", "Loop radius", v => `${(0.7 + v * 0.6).toFixed(2)}×`),
      s2: S("Сложность обмотки", "Winding twist", v => `${Math.round(1 + v * 3)}`),
      presets: [
        P("Простая петля", "Simple loop", 0.45, 0.15),
        P("Двойная восьмёрка", "Figure-eight loop", 0.6, 0.55),
        P("Плотная обмотка", "Tight winding", 0.85, 0.95)
      ]
    },
    spectral_sheaf: {
      siblings: null, pro: false,
      hint: { ru: "Нажимайте кнопку действия, чтобы листать страницы E₁ → E₂ → E₃ → E_∞ и наблюдать сокращение пар", en: "Click the action button to advance pages E₁ → E₂ → E₃ → E_∞ and watch differentials cancel pairs" },
      s1: null, s2: null, presets: null
    },

    // ---- 16. ALGEBRA & LOGIC ----
    young_diagram: {
      siblings: null, pro: true,
      hint: { ru: "Кликайте по клеткам диаграммы Юнга · В расширенных параметрах можно транспонировать λ' и включить карту крюков", en: "Click cells of the Young diagram · Open advanced controls for transpose λ' and hook lengths" },
      s1: S("Число строк", "Rows", v => `${Math.round(2 + v * 5)}`),
      s2: S("Ширина первой строки λ₁", "Top row width λ₁", v => `λ₁ = ${Math.round(3 + v * 6)}`),
      presets: [
        P("Лесенка (5,4,3,2,1)", "Staircase (5,4,3,2,1)", 0.6, 0.35, 0.2, 0.7),
        P("Транспонированная λ'", "Transposed λ'", 0.5, 0.75, 0.85, 0.7),
        P("Большая таблица (7 × 9)", "Large diagram (7 × 9)", 1.0, 1.0, 0.2, 0.8)
      ]
    },
    sign_error: {
      siblings: null, pro: false,
      hint: { ru: "Переключите знак (−1 / +1), чтобы увидеть, как одна инверсия знака обрушивает всю цепочку доказательства", en: "Flip sign (−1 / +1) to watch a single sign error cascade through the proof chain" },
      s1: S("Знак в ключевой лемме", "Key lemma sign", v => v < 0.5 ? (ru() ? "−1 (сбой!)" : "−1 (broken!)") : (ru() ? "+1 (верно)" : "+1 (valid)")),
      s2: S("Скорость анимации", "Cascade speed", v => `${(0.5 + v * 1.5).toFixed(1)}×`),
      presets: [
        P("Знак −1 (обвал цепочки)", "Sign −1 (proof collapses)", 0.15, 0.55),
        P("Знак +1 (цепочка держится)", "Sign +1 (chain holds)", 0.85, 0.55),
        P("Быстрая проверка", "Fast replay", 0.15, 0.95)
      ]
    },
    galois_sym: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте степень многочлена n и нажимайте кнопку действия, чтобы увидеть перестановку корней группой Галуа", en: "Change polynomial degree n and click action to permute roots via the Galois group" },
      s1: S("Степень уравнения n", "Polynomial degree n", v => `n = ${Math.round(3 + v * 6)}`),
      s2: S("Сдвиг радиуса корней", "Root spread", v => `${(0.6 + v * 0.7).toFixed(2)}`),
      presets: [
        P("Кубика (n = 3, разрешима)", "Cubic (n = 3, solvable)", 0.0, 0.5),
        P("Пятая степень (n = 5, A₅!)", "Quintic (n = 5, A₅!)", 0.34, 0.55),
        P("Степень n = 9", "Degree n = 9", 1.0, 0.65)
      ]
    },
    logic_turing: {
      siblings: null, pro: false,
      hint: { ru: "Наблюдайте живую работу машины Тьюринга по ленте (0/1) · Кнопка перезапускает ленту", en: "Watch the live Turing machine read and write symbols on tape · Action resets the tape" },
      s1: S("Скорость тактов", "Clock speed", v => `${(0.4 + v * 2.2).toFixed(1)}×`),
      s2: null,
      presets: [
        P("Пошаговый разбор", "Slow trace", 0.15, 0.5),
        P("Обычная скорость", "Normal speed", 0.5, 0.5),
        P("Ускоренный прогон", "Fast run", 0.95, 0.5)
      ]
    },
    ideal_lattice: {
      siblings: null, pro: false,
      hint: { ru: "Кликайте по любым клеткам решётки мономов xᵃyᵇ, чтобы добавить или убрать генераторы идеала I", en: "Click any monomial cell xᵃyᵇ to toggle ideal generators and recompute dim(k[x,y]/I)" },
      s1: S("Размер решётки мономов", "Monomial grid size", v => `${Math.round(6 + v * 5)} × ${Math.round(5 + v * 4)}`),
      s2: null,
      presets: [
        P("Компактная сетка (6×5)", "Compact grid (6×5)", 0.0, 0.5),
        P("Стандартная (9×7)", "Standard (9×7)", 0.6, 0.5),
        P("Широкая лестница (11×9)", "Wide staircase (11×9)", 1.0, 0.5)
      ]
    },

    // ---- 17. BANACH SPACES & OPTIMAL TRANSPORT ----
    lp_ball: {
      siblings: null, pro: true,
      hint: { ru: "Меняйте норму p от 0.45 до ∞: следите за превращением звезды в ромб ℓ₁, круг ℓ₂ и квадрат ℓ_∞", en: "Sweep norm p from 0.45 to ∞: watch the ball morph from star to ℓ₁ diamond, ℓ₂ circle, and ℓ_∞ square" },
      s1: S("Норма p", "Norm p", v => `p = ${v > 0.96 ? "∞" : Math.pow(10, -0.38 + v * 1.55).toFixed(2)}`),
      s2: S("Угол касательной", "Tangent angle", v => `${(v * 360).toFixed(0)}°`),
      presets: [
        P("Ромб ℓ₁ (Compressed Sensing)", "ℓ₁ diamond (LASSO)", 0.245, 0.25, 0.7, 0.0),
        P("Евклидов круг ℓ₂", "Euclidean ℓ₂ circle", 0.44, 0.25, 0.7, 0.0),
        P("Квадрат ℓ_∞", "ℓ_∞ square", 0.99, 0.25, 0.7, 0.0)
      ]
    },
    optimal_transport: {
      siblings: null, pro: false,
      hint: { ru: "Проведите время t от 0 до 1, чтобы увидеть оптимальную перевозку облака точек без лишних пересечений", en: "Sweep geodesic time t from 0 to 1 to watch optimal transport move mass without crossing paths" },
      s1: S("Время перевозки t", "Transport time t", v => `t = ${v.toFixed(2)}`),
      s2: S("Число точек N", "Point count N", v => `N = ${Math.round(8 + v * 20)}`),
      presets: [
        P("Старт (t = 0.0)", "Start (t = 0.0)", 0.0, 0.45),
        P("Середина пути (t = 0.5)", "Midpoint (t = 0.5)", 0.5, 0.55),
        P("Финиш (t = 1.0)", "Arrival (t = 1.0)", 1.0, 0.65)
      ]
    },
    operator_spec: {
      siblings: null, pro: false,
      hint: { ru: "Перетаскивайте центры кругов Гершгорина мышкой — все собственные значения остаются заперты внутри", en: "Drag Gershgorin disk centers directly — all eigenvalues remain trapped inside the disks" },
      s1: S("Радиус возмущения R", "Off-diagonal scale R", v => `${(0.35 + v * 1.15).toFixed(2)}×`),
      s2: S("Фаза собственных значений", "Eigenvalue phase", v => `${(v * 360).toFixed(0)}°`),
      presets: [
        P("Изолированные круги", "Isolated disks", 0.2, 0.3),
        P("Перекрытие спектров", "Overlapping disks", 0.6, 0.5),
        P("Сильное возмущение", "Large perturbation", 0.95, 0.7)
      ]
    },
    metric_embed: {
      siblings: null, pro: false,
      hint: { ru: "Перетаскивайте вершины цикла C₈ на плоскости, стараясь уменьшить би-липшицево искажение D = max/min", en: "Drag vertices of cycle C₈ on the plane to minimize bi-Lipschitz distortion D = max/min" },
      s1: null, s2: null, presets: null
    },

    // ---- 18. ARITHMETIC & PRIMES ----
    egypt_frac: {
      siblings: null, pro: true,
      hint: { ru: "Кликните по любому цветному блоку доли 1/n, чтобы разбить её по правилу 1/n = 1/(n+1) + 1/(n(n+1))", en: "Click any colored unit-fraction block 1/n to split it via 1/n = 1/(n+1) + 1/(n(n+1))" },
      s1: S("Знаменатель b", "Denominator b", v => `b = ${Math.round(5 + v * 42)}`),
      s2: S("Числитель a", "Numerator a", v => `a = ${Math.max(2, Math.round(2 + v * 16))}`),
      presets: [
        P("Классика 9/11 (4 vs 3 доли!)", "Classic 9/11 (4 vs 3 terms!)", 0.14, 0.44, 0.0, 0.0),
        P("Гипотеза 4/n (Эрдёш–Штраус)", "Erdős-Straus 4/n", 0.42, 0.12, 0.85, 0.0),
        P("Сложная дробь 13/37", "Tricky 13/37", 0.76, 0.69, 0.0, 0.0)
      ]
    },
    totient_p1: {
      siblings: null, pro: true,
      hint: { ru: "Увеличивайте предел простых p — гистограмма наибольшего делителя (p−1) сходится к кривой Дикмана PD(1)", en: "Raise prime limit p — the largest factor of (p−1) converges cleanly to Dickman's PD(1) curve" },
      s1: S("Предел простых p", "Prime cutoff p", v => `p ≤ ${Math.round(250 + v * 24750).toLocaleString("en-US")}`),
      s2: S("Число столбцов гистограммы", "Histogram bins", v => `${Math.round(10 + v * 18)}`),
      presets: [
        P("Малая выборка (p ≤ 1 500)", "Small sample (p ≤ 1,500)", 0.05, 0.35, 0.0, 0.8),
        P("Средняя (p ≤ 10 000)", "Medium (p ≤ 10,000)", 0.4, 0.5, 0.0, 0.8),
        P("Точный закон PD(1) (p ≤ 25 000)", "Exact PD(1) (p ≤ 25,000)", 1.0, 0.65, 0.0, 0.85)
      ]
    },
    erdos_ap: {
      siblings: null, pro: false,
      hint: { ru: "Кликайте по числам 1..N, чтобы добавлять их в набор — красные дуги мгновенно ловят прогрессии 3-AP", en: "Click numbers 1..N to toggle membership — red arcs immediately catch 3-term progressions" },
      s1: S("Размер базы N", "Range N", v => `N = ${Math.round(20 + v * 60)}`),
      s2: S("Плотность набора", "Set density", v => `${(20 + v * 65).toFixed(0)}%`),
      presets: [
        P("Разреженный набор (25%)", "Sparse set (25%)", 0.3, 0.1),
        P("Средняя плотность (45%)", "Medium density (45%)", 0.55, 0.4),
        P("Плотный набор (75%)", "Dense set (75%)", 0.85, 0.85)
      ]
    },

    // ---- 19. NEW BESPOKE LABORATORIES (82..93) ----
    invariant_subspace: {
      siblings: null, pro: false,
      hint: { ru: "Кликни любую комнату — запусти сигнал оттуда · Сдвинь ε к 0 для сравнения с запертой комнатой", en: "Click any room to launch the signal · Drag ε to 0 to compare with a locked room" },
      s1: S("Лазейки между комнатами (ε)", "Room-to-room leaks (ε)", v => v < 0.04 ? (ru() ? "ε = 0 (заперт)" : "ε = 0 (trapped)") : `ε = ${(v * 0.28).toFixed(3)}`),
      s2: S("Число комнат в башне", "Rooms in the tower", v => { const D = v < 0.34 ? 3 : (v < 0.68 ? 4 : 5); const d = v < 0.34 ? 3 : 4; return ru() ? `${D} комн. × ${d} (${D * d}D)` : `${D} rooms × ${d} (${D * d}D)`; }),
      presets: [
        P("Обычный оператор (заперт!)", "Ordinary operator (trapped!)", 0.0, 0.5),
        P("Оператор Claude (прорыв ε)", "Claude's operator (escape ε)", 0.35, 0.5),
        P("5 комнат · Цепная реакция", "5 rooms · Chain escape", 0.55, 0.9)
      ]
    },
    c_star_alg: {
      siblings: null, pro: false,
      hint: { ru: "Поднимайте возмущение Кадисона–Кастлера d(A,B) — следите за устойчивостью спектра проектора p²=p около {0, 1}", en: "Increase Kadison–Kastler perturbation d(A,B) to test projection p²=p spectral stability near {0, 1}" },
      s1: S("Возмущение d(A, B)", "Perturbation d(A, B)", v => `d = ${(v * 0.42).toFixed(2)}`),
      s2: S("След проектора τ(p)", "Projection trace τ(p)", v => `τ = ${(Math.sin((0.15 + v * 0.7) * Math.PI * 0.5) ** 2).toFixed(3)}`),
      presets: [
        P("Устойчивый проектор", "Stable projection", 0.18, 0.4),
        P("Порог щели λ = 1/2", "Gap threshold λ = 1/2", 0.58, 0.5),
        P("Сильное возмущение", "Strong perturbation", 0.92, 0.72)
      ]
    },
    hodge_cm: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте размерность абелева многообразия g и сдвиг решётки Λ — справа обновляется точный ромб Ходжа h^{p,q}", en: "Adjust abelian variety dimension g and lattice twist Λ — the Hodge diamond h^{p,q} updates live" },
      s1: S("Размерность g = dim A", "Dimension g = dim A", v => `g = ${v < 0.34 ? 2 : (v < 0.68 ? 3 : 4)}`),
      s2: S("Сдвиг решётки Λ", "Lattice twist Λ", v => `${((v - 0.5) * 0.5).toFixed(2)}`),
      presets: [
        P("Абелева поверхность (g = 2)", "Abelian surface (g = 2)", 0.15, 0.5),
        P("Трёхмерное CM (g = 3)", "CM threefold (g = 3)", 0.5, 0.5),
        P("Четырёхмерное (g = 4)", "Fourfold (g = 4)", 0.9, 0.5)
      ]
    },
    kahler_fibration: {
      siblings: null, pro: false,
      hint: { ru: "Ведите параметр сжатия u через 0.5, чтобы наблюдать сингулярное стягивание слоя и бирациональный флип X⁻ → X⁺", en: "Sweep contraction parameter u past 0.5 to watch the central fiber pinch through a birational flip X⁻ → X⁺" },
      s1: S("Параметр флипа u", "Flip parameter u", v => `u = ${v.toFixed(2)}`),
      s2: S("Размерность Кодаиры κ", "Kodaira dimension κ", v => v < 0.34 ? "κ = 0 (CY)" : (v < 0.68 ? "κ = 1" : "κ = dim X")),
      presets: [
        P("До флипа (X⁻)", "Pre-flip (X⁻)", 0.15, 0.5),
        P("Сингулярный слой (X₀)", "Singular fiber (X₀)", 0.5, 0.5),
        P("Минимальная модель (X⁺)", "Minimal model (X⁺)", 0.9, 0.85)
      ]
    },
    diophantine_approx: {
      siblings: null, pro: false,
      hint: { ru: "Добавляйте подходящие дроби pₖ/qₖ и сравнивайте наклон ошибки с точной границей Дирихле μ = 2", en: "Add continued-fraction convergents pₖ/qₖ and compare the error slope against sharp Dirichlet μ = 2" },
      s1: S("Глубина цепной дроби", "Continued-fraction depth", v => `k = ${Math.round(3 + v * 9)}`),
      s2: S("Тестовый показатель μ", "Test exponent μ", v => `μ = ${(2.0 + v * 2.5).toFixed(2)}`),
      presets: [
        P("Точная граница μ = 2", "Sharp bound μ = 2", 0.8, 0.0),
        P("Проверка μ = 3.0", "Test slope μ = 3.0", 0.85, 0.4),
        P("Высокая точность (k = 12)", "High depth (k = 12)", 1.0, 0.25)
      ]
    },
    prime_gaps: {
      siblings: null, pro: false,
      hint: { ru: "Сдвигайте окно по простым числам, сравнивая максимальный скачок gₙ = pₙ₊₁ − pₙ со средним ln(p)", en: "Slide the prime window to compare maximum prime gaps gₙ = pₙ₊₁ − pₙ against the mean scale ln(p)" },
      s1: S("Начало окна простых", "Window start index", v => `idx ${Math.round(v * 360)}`),
      s2: S("Ширина окна", "Window width", v => `${Math.round(40 + v * 90)} primes`),
      presets: [
        P("Малые простые", "Small primes", 0.05, 0.4),
        P("Средний диапазон", "Mid range", 0.45, 0.6),
        P("Крупные скачки", "Large gap window", 0.9, 0.85)
      ]
    },
    additive_primes: {
      siblings: null, pro: false,
      hint: { ru: "Кнопка переключает режим: матрица сумм A + B (неразложимость простых) и цикл первообразных корней mod p", en: "Action button toggles between additive prime sumset A + B and primitive root cycles mod p" },
      s1: S("Диапазон N / Модуль p", "Range N / Prime p", v => `${Math.round(18 + v * 22)}`),
      s2: S("Сдвиг / Основание g", "Shift / Base g", v => `${Math.round(2 + v * 12)}`),
      presets: [
        P("Малая сетка", "Small grid", 0.25, 0.3),
        P("Плотный тест A + B", "Dense A + B test", 0.8, 0.5)
      ]
    },
    distance_lattice: {
      siblings: null, pro: false,
      hint: { ru: "Кнопка переключает треугольную решётку A₂ и скошенную сетку · Справа — гистограмма кратностей всех расстояний", en: "Action toggles triangular lattice A₂ vs sheared grid · Right panel shows exact distinct-distance multiplicities" },
      s1: S("Размер решётки m × m", "Lattice side m × m", v => `${Math.round(4 + v * 5)}×${Math.round(4 + v * 5)}`),
      s2: S("Сдвиг решётки", "Lattice shear", v => `${(v * 0.5).toFixed(2)}`),
      presets: [
        P("Компактная решётка (5×5)", "Compact lattice (5×5)", 0.2, 0.5),
        P("Крупная решётка (8×8)", "Large lattice (8×8)", 0.85, 0.5)
      ]
    },
    clique_minor: {
      siblings: null, pro: false,
      hint: { ru: "Нажимайте кнопку, чтобы стягивать рёбра в минор K_t (гипотеза Хадвигера) · Счётчик показывает число пересечений cr(G)", en: "Click action to contract edges toward a K_t clique minor (Hadwiger) · Live counter tracks edge crossings cr(G)" },
      s1: S("Число вершин n", "Vertices n", v => `n = ${Math.round(6 + v * 7)}`),
      s2: S("Плотность рёбер", "Edge density", v => `${Math.round((0.35 + v * 0.55) * 100)}%`),
      presets: [
        P("Разреженный граф", "Sparse graph", 0.3, 0.25),
        P("Плотный минор K_t", "Dense K_t minor", 0.7, 0.85)
      ]
    },
    mean_payoff: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте перевес весов рёбер и число шагов итерации значений, чтобы найти цену бесконечной игры ν*", en: "Vary edge-weight bias and value-iteration horizon to compute the optimal infinite-horizon cycle payoff ν*" },
      s1: S("Сдвиг весов рёбер", "Edge weight bias", v => `${Math.round((v - 0.5) * 10) >= 0 ? "+" : ""}${Math.round((v - 0.5) * 10)}`),
      s2: S("Горизонт итераций", "Iteration horizon", v => `${Math.round(6 + v * 24)}`),
      presets: [
        P("Перевес Min (ν* < 0)", "Min advantage (ν* < 0)", 0.2, 0.6),
        P("Баланс (ν* ≈ 0)", "Balanced arena (ν* ≈ 0)", 0.5, 0.7),
        P("Перевес Max (ν* > 0)", "Max advantage (ν* > 0)", 0.85, 0.8)
      ]
    },
    zero_divisor: {
      siblings: null, pro: false,
      hint: { ru: "Поднимайте долю сокращения перекрёстных членов в 𝔽_p[G] до 100%, чтобы получить делитель нуля a·b = 0", en: "Raise cross-term cancellation in 𝔽_p[G] toward 100% to observe a non-trivial zero divisor a·b = 0" },
      s1: S("Размер носителя |supp|", "Support size |supp|", v => `|supp| = ${Math.round(4 + v * 10)}`),
      s2: S("Доля сокращений", "Cancellation ratio", v => `${Math.min(100, Math.round(v * 115))}%`),
      presets: [
        P("Частичное сокращение", "Partial cancellation", 0.45, 0.5),
        P("Делитель нуля a·b = 0", "Zero divisor a·b = 0", 0.6, 0.95)
      ]
    },
    mass_action: {
      siblings: null, pro: false,
      hint: { ru: "Меняйте константы скоростей реакций k₁, k₂ — все траектории слабо обратимой сети удерживаются внутри зоны перманентности", en: "Adjust reaction rates k₁, k₂ — every orbit of the weakly reversible network stays inside the permanence box" },
      s1: S("Скорость реакции k₁", "Reaction rate k₁", v => `k₁ = ${(0.6 + v * 1.8).toFixed(2)}`),
      s2: S("Обратная скорость k₂", "Reverse rate k₂", v => `k₂ = ${(0.4 + v * 1.6).toFixed(2)}`),
      presets: [
        P("Сбалансированная сеть", "Balanced kinetics", 0.5, 0.5),
        P("Сильная асимметрия", "Asymmetric rates", 0.9, 0.2)
      ]
    }
  };
})();
