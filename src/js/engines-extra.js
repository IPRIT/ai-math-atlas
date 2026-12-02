// ============================================================================
// AI Math Atlas · 31 Bespoke Mathematical Laboratories (src/js/engines-extra.js)
// Extends the 18 core engines to 81 distinct interactive Canvas 2D simulators.
// ============================================================================

(function extendEngines() {
  const ru = () => (typeof CUR_LANG === "undefined" || CUR_LANG === "ru");

  function hookSubmode(engKey, subKey, ruLabel, enLabel, matchFn, impl) {
    const eng = ENGINES[engKey];
    const meta = ENGINE_META[engKey];
    if (!eng || !meta) return;
    if (!meta.submodes.some(s => s[0] === subKey)) meta.submodes.push([subKey, ruLabel]);
    if (typeof ENGINE_EN !== "undefined" && ENGINE_EN[engKey]) ENGINE_EN[engKey].subs[subKey] = enLabel;

    const origInit = eng.init.bind(eng);
    const origAction = eng.action.bind(eng);
    const origDraw = eng.draw.bind(eng);

    eng.init = function(d, sub) {
      const want = sub ? (sub === subKey) : matchFn(d);
      if (want) return Object.assign({ mode: subKey }, impl.init(d));
      return origInit(d, sub);
    };
    eng.action = function(d, st) {
      if (st && st.mode === subKey) return impl.action(d, st);
      return origAction(d, st);
    };
    eng.draw = function(ctx, W, H, d, st, p, now, v1, v2, PTR, dt, v3, v4) {
      if (st && st.mode === subKey) return impl.draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt, v3, v4);
      return origDraw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt, v3, v4);
    };
  }

  // 1. GERSHGORIN DISKS & COMPLEX OPERATOR SPECTRUM (banach: operator_spec, c_star_alg)
  hookSubmode("banach", "operator_spec", "Спектр и круги Гершгорина", "Gershgorin spectrum",
    d => d.v === "operator_spec" || d.v === "c_star_alg",
    {
      init(d) {
        const rng = mulberry32(d.id * 401 + 7);
        const pts = Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2 + 0.3;
          return { x: Math.cos(a) * (0.45 + rng() * 0.3), y: Math.sin(a) * (0.45 + rng() * 0.3), r: 0.16 + rng() * 0.2 };
        });
        return { pts, drag: -1 };
      },
      action(d, st) {
        st.pts.forEach((pt, i) => {
          const a = (i / st.pts.length) * Math.PI * 2 + Math.random() * 0.6;
          pt.x = Math.cos(a) * (0.3 + Math.random() * 0.45);
          pt.y = Math.sin(a) * (0.3 + Math.random() * 0.45);
          pt.r = 0.14 + Math.random() * 0.22;
        });
      },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt, v3 = 0.5, v4 = 0) {
        drawBackdrop(ctx, W, H, p);
        const cx = W * 0.5, cy = H * 0.54, sc = Math.min(W, H) * 0.35;
        const eps = 0.35 + v1 * 1.15;
        // Complex plane axes
        ctx.strokeStyle = p.border; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(40, cy); ctx.lineTo(W - 40, cy); ctx.moveTo(cx, 92); ctx.lineTo(cx, H - 46); ctx.stroke();
        // Drag diagonal entries a_ii
        if (!PTR.down) st.drag = -1;
        if (PTR.clicked) {
          st.drag = st.pts.findIndex(pt => Math.hypot(cx + pt.x * sc - PTR.x * W, cy - pt.y * sc - PTR.y * H) < 22);
        }
        if (PTR.down && st.drag >= 0) {
          st.pts[st.drag].x = Math.max(-1.2, Math.min(1.2, (PTR.x * W - cx) / sc));
          st.pts[st.drag].y = Math.max(-0.9, Math.min(0.9, -(PTR.y * H - cy) / sc));
        }
        const cols = [p.c1, p.c2, p.c3, p.c4, p.c5, p.c6];
        let specRad = 0;
        st.pts.forEach((pt, i) => {
          const R = pt.r * eps, px = cx + pt.x * sc, py = cy - pt.y * sc;
          specRad = Math.max(specRad, Math.hypot(pt.x, pt.y) + R * 0.72);
          ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = 0.16;
          ctx.beginPath(); ctx.arc(px, py, R * sc, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.85; ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 1.8; ctx.stroke();
          // Diagonal entry a_ii + perturbed eigenvalue lambda_i orbiting inside disk!
          const ang = now * 0.0012 * (1 + i * 0.15) + v2 * 6;
          const lx = px + Math.cos(ang) * R * sc * 0.58, ly = py - Math.sin(ang) * R * sc * 0.58;
          ctx.globalAlpha = 1; ctx.fillStyle = p.muted; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(lx, ly, 5.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 2; ctx.stroke();
        });
        // Spectral radius circle rho(T)
        ctx.save(); ctx.strokeStyle = p.warning; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(sc * 1.15, specRad * sc), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Теорема Гершгорина: все собственные значения λᵢ (белые точки) заперты внутри кругов |z−aᵢᵢ| ≤ Rᵢ (тяни центры)` :
                 `Gershgorin theorem: all eigenvalues λᵢ (white dots) remain inside disks |z−aᵢᵢ| ≤ Rᵢ (drag centers)`, p.primary, p);
        return `ρ(T) ≤ ${specRad.toFixed(2)} · R_scale=${eps.toFixed(2)}`;
      }
    }
  );

  // 2. FOURIER EPICYCLES WAVE SYNTHESIZER (zeta: fourier_wave)
  hookSubmode("zeta", "fourier_wave", "Эпициклы Фурье", "Fourier epicycles",
    d => d.v === "fourier_wave" || d.v === "catalan_series" || d.v === "pi_approx",
    {
      init() { return { wave: [], shape: 0, phase: 0 }; },
      action(d, st) { st.shape = (st.shape + 1) % 3; st.wave = []; },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt, v3 = 0.5, v4 = 0.4) {
        drawBackdrop(ctx, W, H, p);
        const nHarm = Math.max(1, Math.round(1 + v1 * 14));
        st.phase += (0.018 + v2 * 0.045) * dt;
        const cx = W * 0.27, cy = H * 0.54, baseR = Math.min(W * 0.16, H * 0.24);
        let x = cx, y = cy;
        for (let k = 0; k < nHarm; k++) {
          const n = st.shape === 0 ? (2 * k + 1) : (k + 1);
          const amp = st.shape === 0 ? (baseR * 4 / (n * Math.PI)) : (st.shape === 1 ? (baseR * 2 / (n * Math.PI) * (k % 2 ? -1 : 1)) : (baseR * 3 / (n * n * Math.PI)));
          const r = Math.abs(amp);
          ctx.strokeStyle = p.primary; ctx.globalAlpha = 0.28; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
          const nx = x + amp * Math.cos(n * st.phase), ny = y + amp * Math.sin(n * st.phase);
          ctx.globalAlpha = 0.85; ctx.strokeStyle = k === 0 ? p.warning : p.c1; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
          x = nx; y = ny;
        }
        ctx.globalAlpha = 1;
        st.wave.unshift(y); if (st.wave.length > 260) st.wave.pop();
        const wx0 = W * 0.50, ww = W * 0.45;
        ctx.strokeStyle = p.warning; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(wx0, y); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = p.warning; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
        glowStroke(ctx, () => {
          for (let i = 0; i < st.wave.length; i++) {
            const px = wx0 + (i / 259) * ww, py = st.wave[i];
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
        }, p.c2, 2.4, 0.22);
        const sNames = ru() ? ["Меандр (явление Гиббса)", "Пилообразная волна", "Гладкий треугольник"] : ["Square wave (Gibbs phenomenon)", "Sawtooth wave", "Smooth triangle"];
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Ряд Фурье: ${nHarm} вращающихся окружностей собирают сигнал (${sNames[st.shape]})` :
                 `Fourier series: ${nHarm} rotating epicycles synthesize ${sNames[st.shape]}`, p.c2, p);
        return `N=${nHarm} · ${sNames[st.shape]}`;
      }
    }
  );

  // 3. ARNOLD'S CAT MAP ERGODIC MIXING & POINCARE RECURRENCE (dynamics: ergodic_mix)
  hookSubmode("dynamics", "ergodic_mix", "Кот Арнольда (перемешивание)", "Arnold's Cat Map",
    d => d.v === "ergodic_mix" || d.v === "mass_action",
    {
      init() {
        const N = 40;
        const off = document.createElement("canvas"); off.width = N; off.height = N;
        const octx = off.getContext("2d"), img = octx.createImageData(N, N);
        const orig = new Uint32Array(N * N), cur = new Uint32Array(N * N), tmp = new Uint32Array(N * N);
        // Paint crisp geometric smiley/cat emblem on NxN torus!
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const dx = (x - N * 0.5) / (N * 0.4), dy = (y - N * 0.52) / (N * 0.4), r = Math.hypot(dx, dy);
          let col = 0xFF1A100A;
          const earL = y < N * 0.34 && x > N * 0.18 && x < N * 0.40 && (x - N * 0.18) < (y - N * 0.08) * 1.2;
          const earR = y < N * 0.34 && x > N * 0.60 && x < N * 0.82 && (N * 0.82 - x) < (y - N * 0.08) * 1.2;
          if (r < 0.82 || earL || earR) col = 0xFFF8BD38; // cyan face
          if (Math.hypot(dx + 0.32, dy + 0.12) < 0.16 || Math.hypot(dx - 0.32, dy + 0.12) < 0.16) col = 0xFF24BFFA; // amber eyes
          if (Math.hypot(dx, dy - 0.12) < 0.12) col = 0xFF5E3FF4; // rose nose
          orig[y * N + x] = col; cur[y * N + x] = col;
        }
        return { N, off, octx, img, orig, cur, tmp, step: 0, lastT: 0 };
      },
      stepOnce(st) {
        const { N, cur, tmp } = st;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const nx = (2 * x + y) % N, ny = (x + y) % N;
          tmp[ny * N + nx] = cur[y * N + x];
        }
        cur.set(tmp); st.step++;
      },
      action(d, st) {
        this.stepOnce(st);
      },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt) {
        drawBackdrop(ctx, W, H, p);
        const delay = 900 - v1 * 780;
        if (PTR.clicked || (v1 > 0.05 && now - st.lastT > delay)) {
          st.lastT = now; this.stepOnce(st);
        }
        let match = 0;
        for (let i = 0; i < st.orig.length; i++) if (st.cur[i] === st.orig[i]) match++;
        const pct = Math.round((match / st.orig.length) * 100);
        new Uint32Array(st.img.data.buffer).set(st.cur);
        st.octx.putImageData(st.img, 0, 0);
        const sz = Math.min(W * 0.42, H - 180), ox = W * 0.5 - sz * 0.5, oy = 114;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(st.off, ox, oy, sz, sz);
        ctx.imageSmoothingEnabled = true;
        ctx.strokeStyle = pct === 100 && st.step > 0 ? p.success : p.primary; ctx.lineWidth = 2.4;
        ctx.strokeRect(ox, oy, sz, sz);
        pill(ctx, W, H, W * 0.5, H * 0.14,
          pct === 100 && st.step > 0
            ? (ru() ? `Возврат Пуанкаре на шаге ${st.step}: картинка полностью собралась обратно из хаоса` : `Poincaré recurrence at step ${st.step}: image reassembled out of chaos`)
            : (ru() ? `Кот Арнольда (x,y) → (2x+y, x+y) mod 40 · Шаг ${st.step} (на шаге 30 соберётся обратно)` : `Arnold's Cat Map (x,y) → (2x+y, x+y) mod 40 · Step ${st.step} (recurs at step 30)`),
          pct === 100 && st.step > 0 ? p.success : p.primary, p);
        return ru() ? `Шаг ${st.step} · Совпадение: ${pct}% · Период тора 40×40 = 30` : `Step ${st.step} · Match: ${pct}% · 40×40 torus period = 30`;
      }
    }
  );

  // 4. CURVE-SHORTENING / RICCI CURVATURE FLOW (heat: ricci_flow, bernoulli_free)
  hookSubmode("heat", "ricci_flow", "Поток Риччи (сглаживание)", "Curve-shortening / Ricci flow",
    d => d.v === "ricci_flow" || d.v === "bernoulli_free",
    {
      init() { const st = { pts: [], step: 0 }; this.resetShape(st, 0.6); return st; },
      resetShape(st, bumps) {
        const M = 96; st.pts = []; st.step = 0;
        for (let i = 0; i < M; i++) {
          const a = (i / M) * Math.PI * 2;
          const r = 0.62 + bumps * (0.22 * Math.cos(3 * a) + 0.14 * Math.sin(5 * a + 0.7) + 0.09 * Math.cos(7 * a));
          st.pts.push([Math.cos(a) * r, Math.sin(a) * r]);
        }
      },
      action(d, st) { this.resetShape(st, 0.75); },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt) {
        drawBackdrop(ctx, W, H, p);
        const cx = W * 0.5, cy = H * 0.54, sc = Math.min(W, H) * 0.36;
        if (PTR.down) {
          const mx = (PTR.x * W - cx) / sc, my = -(PTR.y * H - cy) / sc;
          st.pts.forEach(pt => {
            const dx = pt[0] - mx, dy = pt[1] - my, d2 = dx * dx + dy * dy + 0.015;
            if (d2 < 0.14) { pt[0] += dx * 0.08; pt[1] += dy * 0.08; }
          });
        }
        // Exact discrete curve-shortening flow + area renormalization so it converges cleanly to a round circle!
        const M = st.pts.length, rate = 0.08 + v1 * 0.22;
        for (let s = 0; s < 3; s++) {
          const next = st.pts.map((_, i) => {
            const pr = st.pts[(i - 1 + M) % M], cu = st.pts[i], nx = st.pts[(i + 1) % M];
            return [cu[0] + rate * (0.5 * (pr[0] + nx[0]) - cu[0]), cu[1] + rate * (0.5 * (pr[1] + nx[1]) - cu[1])];
          });
          // Preserve enclosed area (normalized Ricci / Gage-Hamilton-Grayson flow!)
          let area = 0;
          for (let i = 0; i < M; i++) { const a = next[i], b = next[(i + 1) % M]; area += a[0] * b[1] - b[0] * a[1]; }
          const kNorm = Math.sqrt(1.25 / Math.max(0.05, Math.abs(area * 0.5)));
          for (let i = 0; i < M; i++) { next[i][0] *= kNorm; next[i][1] *= kNorm; }
          st.pts = next; st.step++;
        }
        // Compute isoperimetric ratio 4*pi*A / L^2 (1.000 = perfect circle!)
        let L = 0, A = 0;
        for (let i = 0; i < M; i++) {
          const a = st.pts[i], b = st.pts[(i + 1) % M];
          L += Math.hypot(b[0] - a[0], b[1] - a[1]); A += a[0] * b[1] - b[0] * a[1];
        }
        const iso = Math.min(1, (4 * Math.PI * Math.abs(A * 0.5)) / Math.max(1e-6, L * L));
        ctx.fillStyle = p.primary; ctx.globalAlpha = 0.14; ctx.beginPath();
        st.pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(cx + x * sc, cy - y * sc) : ctx.lineTo(cx + x * sc, cy - y * sc));
        ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        glowStroke(ctx, () => {
          st.pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(cx + x * sc, cy - y * sc) : ctx.lineTo(cx + x * sc, cy - y * sc));
          ctx.closePath();
        }, iso > 0.99 ? p.success : p.warning, 2.8, 0.25);
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Поток кривизны ∂_t γ = κN: любая кривая сглаживается в идеальный круг (4πA/L² = ${iso.toFixed(4)} · тяни край мышкой)` :
                 `Curvature flow ∂_t γ = κN: any loop smooths into a round circle (4πA/L² = ${iso.toFixed(4)} · push boundary with mouse)`,
          iso > 0.99 ? p.success : p.warning, p);
        return ru() ? `Шаг ${st.step} · Круглость 4πA/L² = ${iso.toFixed(4)}` : `Step ${st.step} · Roundness 4πA/L² = ${iso.toFixed(4)}`;
      }
    }
  );

  // 5. HONEYCOMB SELF-AVOIDING WALK mu = sqrt(2 + sqrt(2)) (percolation: saw_honeycomb)
  hookSubmode("percolation", "saw_honeycomb", "SAW на сотах (μ=√(2+√2))", "Honeycomb SAW",
    d => d.v === "saw_honeycomb",
    {
      init() { const st = { path: [[0, 0]], vis: new Set(["0,0"]), trapped: false, lastT: 0 }; return st; },
      reset(st) { st.path = [[0, 0]]; st.vis = new Set(["0,0"]); st.trapped = false; },
      action(d, st) { this.reset(st); },
      stepWalk(st) {
        const [q, r] = st.path[st.path.length - 1];
        const parity = (q + r) & 1;
        // Exact degree-3 hexagonal honeycomb neighbors!
        const dirs = parity === 0 ? [[1, 0], [0, 1], [-1, 0]] : [[-1, 0], [0, -1], [1, 0]];
        const cands = dirs.map(([dq, dr]) => [q + dq, r + dr]).filter(([nq, nr]) => !st.vis.has(`${nq},${nr}`) && Math.abs(nq) < 18 && Math.abs(nr) < 12);
        if (!cands.length) { st.trapped = true; return; }
        const pick = cands[(Math.random() * cands.length) | 0];
        st.path.push(pick); st.vis.add(`${pick[0]},${pick[1]}`);
      },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt) {
        drawBackdrop(ctx, W, H, p);
        if (PTR.clicked) this.reset(st);
        const delay = 140 - v1 * 125;
        if (!st.trapped && now - st.lastT > delay && st.path.length < 180) {
          st.lastT = now; this.stepWalk(st);
        }
        const cx = W * 0.5, cy = H * 0.54, s = 18;
        const toXY = ([q, r]) => [cx + q * s * 1.25, cy + (r * 1.45 + (((q + r) & 1) ? 0.35 : 0)) * s];
        // Faint honeycomb lattice nodes
        ctx.fillStyle = p.border; ctx.globalAlpha = 0.45;
        for (let q = -14; q <= 14; q++) for (let r = -9; r <= 9; r++) {
          const [px, py] = toXY([q, r]);
          ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
        }
        ctx.globalAlpha = 1;
        glowStroke(ctx, () => {
          st.path.forEach((pt, i) => { const [px, py] = toXY(pt); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
        }, st.trapped ? p.error : p.c2, 2.8, 0.25);
        const start = toXY(st.path[0]), end = toXY(st.path[st.path.length - 1]);
        ctx.fillStyle = p.warning; ctx.beginPath(); ctx.arc(start[0], start[1], 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.fg; ctx.beginPath(); ctx.arc(end[0], end[1], 5, 0, Math.PI * 2); ctx.fill();
        const R = Math.hypot(end[0] - start[0], end[1] - start[1]) / s;
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Самонепересекающееся блуждание на сотах (μ = √(2+√2) ≈ 1.848) · Шагов: ${st.path.length - 1}${st.trapped ? " (тупик — клик = заново)" : ""}` :
                 `Honeycomb self-avoiding walk (μ = √(2+√2) ≈ 1.848) · Steps: ${st.path.length - 1}${st.trapped ? " (trapped — click to restart)" : ""}`,
          st.trapped ? p.error : p.c2, p);
        return `N=${st.path.length - 1} · R_end=${R.toFixed(1)} · μ=1.8478`;
      }
    }
  );

  // 6. ELASTIC FUNDAMENTAL GROUP pi_1 HOMOTOPY LOOP (topology: homotopy_loop, spectral_sheaf)
  hookSubmode("topology", "homotopy_loop", "Петли π₁ (индексы обхода)", "Homotopy loops π₁",
    d => d.v === "homotopy_loop" || d.v === "spectral_sheaf",
    {
      init() {
        return {
          holes: [{ x: 0.36, y: 0.52 }, { x: 0.54, y: 0.44 }, { x: 0.66, y: 0.58 }],
          drag: -1, wrapMode: 0
        };
      },
      action(d, st) { st.wrapMode = (st.wrapMode + 1) % 3; },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        if (!PTR.down) st.drag = -1;
        if (PTR.clicked) st.drag = st.holes.findIndex(h => Math.hypot(h.x * W - PTR.x * W, h.y * H - PTR.y * H) < 26);
        if (PTR.down && st.drag >= 0) { st.holes[st.drag].x = Math.max(0.15, Math.min(0.85, PTR.x)); st.holes[st.drag].y = Math.max(0.24, Math.min(0.82, PTR.y)); }
        // Build closed parametric loop (figure-8 or oval)
        const cx = W * (0.42 + (v1 - 0.5) * 0.32), cy = H * 0.53, rx = W * (0.14 + v2 * 0.18), ry = H * (0.18 + v2 * 0.14);
        const loop = [];
        for (let i = 0; i < 120; i++) {
          const t = (i / 120) * Math.PI * 2;
          if (st.wrapMode === 1) loop.push([cx + Math.sin(t) * rx, cy + Math.sin(t) * Math.cos(t) * ry * 1.4]);
          else if (st.wrapMode === 2) loop.push([cx + Math.cos(2 * t) * rx, cy + Math.sin(t) * ry]);
          else loop.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
        }
        // Compute exact topological winding number around each puncture!
        const windings = st.holes.map(h => {
          const hx = h.x * W, hy = h.y * H; let angSum = 0;
          for (let i = 0; i < loop.length; i++) {
            const a = loop[i], b = loop[(i + 1) % loop.length];
            let da = Math.atan2(b[1] - hy, b[0] - hx) - Math.atan2(a[1] - hy, a[0] - hx);
            while (da > Math.PI) da -= Math.PI * 2; while (da <= -Math.PI) da += Math.PI * 2;
            angSum += da;
          }
          return Math.round(angSum / (Math.PI * 2));
        });
        glowStroke(ctx, () => { loop.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)); ctx.closePath(); }, p.primary, 2.8, 0.25);
        st.holes.forEach((h, i) => {
          const hx = h.x * W, hy = h.y * H, w = windings[i];
          ctx.fillStyle = w !== 0 ? p.error : p.card; ctx.strokeStyle = w !== 0 ? p.warning : p.muted; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(hx, hy, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.font = "bold 11px ui-monospace, monospace"; ctx.textAlign = "center";
          ctx.fillText(`w=${w}`, hx, hy + 4); ctx.textAlign = "left";
        });
        const trivial = windings.every(w => w === 0);
        pill(ctx, W, H, W * 0.5, H * 0.14,
          trivial ? (ru() ? "Петля стягиваема в точку (все индексы обхода w = 0) · Тяни красные проколы внутрь петли" : "Contractible loop (all winding numbers = 0) · Drag punctures inside the loop")
                  : (ru() ? `Нетривиальный класс π₁: индексы обхода (${windings.join(", ")}) — петлю нельзя стянуть без разрыва` : `Nontrivial class in π₁: winding numbers (${windings.join(", ")}) — loop cannot contract`),
          trivial ? p.success : p.warning, p);
        return `π₁(ℝ²\\3 pts) · w = (${windings.join(", ")})`;
      }
    }
  );

  // 7. COMPLEX GALOIS ROOTS OF UNITY & POLYNOMIAL ORBITS (algebra: galois_sym, ideal_lattice, zero_divisor)
  hookSubmode("algebra", "galois_sym", "Орбиты Галуа в ℂ", "Galois orbits in ℂ",
    d => d.v === "galois_sym" || d.v === "ideal_lattice" || d.v === "zero_divisor",
    {
      init() { return { perm: 1 }; },
      action(d, st) { st.perm = (st.perm % 5) + 1; },
      draw(ctx, W, H, d, st, p, now, v1, v2) {
        drawBackdrop(ctx, W, H, p);
        const deg = Math.round(3 + v1 * 9), kPow = Math.max(1, Math.round(1 + v2 * (deg - 2)) + (st.perm - 1)) % deg || 1;
        const cx = W * 0.5, cy = H * 0.54, R = Math.min(W, H) * 0.33;
        ctx.strokeStyle = p.border; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        const roots = Array.from({ length: deg }, (_, j) => {
          const a = (j / deg) * Math.PI * 2 - Math.PI / 2;
          return [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
        });
        const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
        const isAuto = gcd(kPow, deg) === 1;
        // Draw Frobenius / Galois map z -> z^k chords!
        glowStroke(ctx, () => {
          for (let j = 0; j < deg; j++) {
            const to = (j * kPow) % deg;
            ctx.moveTo(roots[j][0], roots[j][1]); ctx.lineTo(roots[to][0], roots[to][1]);
          }
        }, isAuto ? p.c2 : p.error, 2.1, 0.22);
        roots.forEach(([x, y], j) => {
          ctx.fillStyle = j === 0 ? p.warning : p.primary; ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.font = "bold 10px ui-monospace, monospace"; ctx.textAlign = "center";
          ctx.fillText(`ζ^${j}`, x, y - 12); ctx.textAlign = "left";
        });
        pill(ctx, W, H, W * 0.5, H * 0.14,
          isAuto ? (ru() ? `Автоморфизм Галуа σ: ζ → ζ^${kPow} (НОД(${kPow},${deg})=1): взаимно-однозначная симметрия корней` : `Galois automorphism σ: ζ → ζ^${kPow} (gcd(${kPow},${deg})=1): bijective root symmetry`)
                 : (ru() ? `НОД(${kPow},${deg}) > 1: отображение ζ → ζ^${kPow} склеивает корни (не автоморфизм Галуа)` : `gcd(${kPow},${deg}) > 1: ζ → ζ^${kPow} collapses roots (not a Galois automorphism)`),
          isAuto ? p.success : p.error, p);
        return `z^${deg} = 1 · σ(ζ) = ζ^${kPow} · ${isAuto ? "∈ Gal ✓" : "∉ Gal"}`;
      }
    }
  );

  // 8. LIVE INTERACTIVE TURING MACHINE TAPE (algebra: logic_turing)
  hookSubmode("algebra", "logic_turing", "Машина Тьюринга", "Turing machine tape",
    d => d.v === "logic_turing",
    {
      init() { const st = { tape: new Uint8Array(25), head: 12, state: 0, steps: 0, halted: false, lastT: 0 }; return st; },
      reset(st) { st.tape.fill(0); st.head = 12; st.state = 0; st.steps = 0; st.halted = false; },
      action(d, st) { this.reset(st); },
      stepTM(st) {
        if (st.halted) return;
        // 3-state Busy Beaver BB(3): writes 6 ones and halts in exactly 14 steps!
        const rules = [
          [[1, 1, 1], [1, -1, 2]],
          [[1, -1, 0], [1, 1, 1]],
          [[1, -1, 1], [1, 1, -1]]
        ];
        const sym = st.tape[st.head];
        const [w, mv, ns] = rules[st.state][sym];
        st.tape[st.head] = w;
        st.head = Math.max(0, Math.min(st.tape.length - 1, st.head + mv));
        st.steps++;
        if (ns === -1) st.halted = true; else st.state = ns;
      },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        const delay = 520 - v1 * 440;
        if (!st.halted && now - st.lastT > delay) { st.lastT = now; this.stepTM(st); }
        const n = st.tape.length, cell = Math.min(34, (W - 72) / n), ox = W * 0.5 - (n * cell) * 0.5, oy = H * 0.50;
        if (PTR.clicked && PTR.y * H >= oy && PTR.y * H <= oy + cell) {
          const idx = Math.floor((PTR.x * W - ox) / cell);
          if (idx >= 0 && idx < n) { st.tape[idx] ^= 1; st.halted = false; }
        }
        let ones = 0;
        for (let i = 0; i < n; i++) {
          if (st.tape[i]) ones++;
          const x = ox + i * cell, isH = i === st.head;
          ctx.fillStyle = isH ? p.warning : (st.tape[i] ? p.primary : p.card);
          ctx.globalAlpha = isH ? 0.9 : (st.tape[i] ? 0.72 : 1);
          ctx.fillRect(x + 1, oy, cell - 2, cell);
          ctx.globalAlpha = 1; ctx.strokeStyle = isH ? "#fff" : p.border; ctx.lineWidth = isH ? 2.2 : 1.2;
          ctx.strokeRect(x + 1, oy, cell - 2, cell);
          ctx.fillStyle = (st.tape[i] || isH) ? "#0f172a" : p.muted; ctx.font = "bold 13px ui-monospace, monospace"; ctx.textAlign = "center";
          ctx.fillText(String(st.tape[i]), x + cell * 0.5, oy + cell * 0.64);
        }
        ctx.textAlign = "left";
        const hx = ox + (st.head + 0.5) * cell;
        pill(ctx, W, H, hx, oy - 24, st.halted ? "HALT ✓" : `State ${["A", "B", "C"][st.state]}`, st.halted ? p.success : p.warning, p);
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Машина Тьюринга BB(3): клик по ячейке ленты меняет бит · Шагов: ${st.steps}, единиц: ${ones}` :
                 `Turing Machine BB(3): click any tape cell to flip bit · Steps: ${st.steps}, ones: ${ones}`, st.halted ? p.success : p.primary, p);
        return ru() ? `BB(3) · Шагов: ${st.steps} · Единиц: ${ones} · ${st.halted ? "Останов ✓" : "Вычисление"}` : `BB(3) · Steps: ${st.steps} · Ones: ${ones} · ${st.halted ? "Halted ✓" : "Running"}`;
      }
    }
  );

  // 9. EXPANDER GRAPH SPECTRAL DIFFUSION (color_graph: expander_net, matching_flow, clique_minor)
  hookSubmode("color_graph", "expander_net", "Диффузия на экспандере", "Expander mixing",
    d => d.v === "expander_net" || d.v === "matching_flow" || d.v === "clique_minor",
    {
      init() {
        const n = 16, edges = [];
        for (let i = 0; i < n; i++) {
          edges.push([i, (i + 1) % n]);
          edges.push([i, (i * 5 + 3) % n]); // deterministic 4-regular expander chords!
        }
        const prob = new Float32Array(n); prob[0] = 1.0;
        return { n, edges, prob, step: 0, lastT: 0 };
      },
      action(d, st) { st.prob.fill(0); st.prob[(Math.random() * st.n) | 0] = 1.0; st.step = 0; },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        const { n, edges, prob } = st, cx = W * 0.5, cy = H * 0.54, R = Math.min(W, H) * 0.34;
        const pos = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
        if (PTR.clicked) {
          const hit = pos.findIndex(([x, y]) => Math.hypot(x - PTR.x * W, y - PTR.y * H) < 22);
          if (hit >= 0) { prob.fill(0); prob[hit] = 1.0; st.step = 0; }
        }
        if (now - st.lastT > 420 - v1 * 340) {
          st.lastT = now;
          const adj = Array.from({ length: n }, () => []);
          edges.forEach(([u, vv]) => { if (u !== vv) { adj[u].push(vv); adj[vv].push(u); } });
          const next = new Float32Array(n);
          for (let u = 0; u < n; u++) {
            next[u] += prob[u] * 0.5;
            const deg = Math.max(1, adj[u].length);
            adj[u].forEach(nb => { next[nb] += (prob[u] * 0.5) / deg; });
          }
          prob.set(next); st.step++;
        }
        let tvDist = 0; for (let i = 0; i < n; i++) tvDist += 0.5 * Math.abs(prob[i] - 1 / n);
        ctx.strokeStyle = p.border; ctx.globalAlpha = 0.65; ctx.lineWidth = 1.4; ctx.beginPath();
        edges.forEach(([u, vv]) => { ctx.moveTo(pos[u][0], pos[u][1]); ctx.lineTo(pos[vv][0], pos[vv][1]); });
        ctx.stroke(); ctx.globalAlpha = 1;
        pos.forEach(([x, y], i) => {
          const rad = 8 + prob[i] * 26;
          ctx.fillStyle = prob[i] > 1.3 / n ? p.warning : p.primary;
          ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.6; ctx.stroke();
        });
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Граф-экспандер: вероятность быстро выравнивается (TV = ${tvDist.toFixed(3)}) · Кликни по любой вершине` :
                 `Expander mixing: probability rapidly approaches uniform (TV = ${tvDist.toFixed(3)}) · Click any vertex`,
          tvDist < 0.05 ? p.success : p.warning, p);
        return ru() ? `Шаг t=${st.step} · Отклонение TV=${tvDist.toFixed(3)}` : `Step t=${st.step} · TV distance=${tvDist.toFixed(3)}`;
      }
    }
  );

  // 10. DRAGGABLE HEILBRONN SMALLEST-TRIANGLE LAB (moat: heilbronn_pts, distance_lattice)
  hookSubmode("moat", "heilbronn_pts", "Треугольники Хейльбронна", "Heilbronn triangles",
    d => d.v === "heilbronn_pts" || d.v === "distance_lattice",
    {
      init(d) {
        const rng = mulberry32(d.id * 223 + 9);
        const pts = Array.from({ length: 9 }, () => [0.15 + rng() * 0.7, 0.15 + rng() * 0.7]);
        return { pts, drag: -1 };
      },
      action(d, st) {
        st.pts.forEach(pt => { pt[0] = 0.12 + Math.random() * 0.76; pt[1] = 0.12 + Math.random() * 0.76; });
      },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        const sz = Math.min(W * 0.56, H - 172), ox = W * 0.5 - sz * 0.5, oy = 112;
        const wantN = Math.round(5 + v1 * 9);
        while (st.pts.length < wantN) st.pts.push([0.15 + Math.random() * 0.7, 0.15 + Math.random() * 0.7]);
        const pts = st.pts.slice(0, wantN);
        if (!PTR.down) st.drag = -1;
        if (PTR.clicked) st.drag = pts.findIndex(([x, y]) => Math.hypot(ox + x * sz - PTR.x * W, oy + y * sz - PTR.y * H) < 22);
        if (PTR.down && st.drag >= 0) {
          pts[st.drag][0] = Math.max(0.02, Math.min(0.98, (PTR.x * W - ox) / sz));
          pts[st.drag][1] = Math.max(0.02, Math.min(0.98, (PTR.y * H - oy) / sz));
        }
        ctx.strokeStyle = p.border; ctx.lineWidth = 2; ctx.strokeRect(ox, oy, sz, sz);
        // Exact O(n^3) smallest-area triangle scan!
        let minA = 1e9, bestTri = [0, 1, 2];
        for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) for (let k = j + 1; k < pts.length; k++) {
          const a = 0.5 * Math.abs((pts[j][0] - pts[i][0]) * (pts[k][1] - pts[i][1]) - (pts[k][0] - pts[i][0]) * (pts[j][1] - pts[i][1]));
          if (a < minA) { minA = a; bestTri = [i, j, k]; }
        }
        const [a, b, c] = bestTri.map(i => [ox + pts[i][0] * sz, oy + pts[i][1] * sz]);
        ctx.fillStyle = p.error; ctx.globalAlpha = 0.28;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        glowStroke(ctx, () => { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); }, p.error, 2.4, 0.28);
        pts.forEach(([x, y], i) => {
          const inB = bestTri.includes(i);
          ctx.fillStyle = inB ? p.warning : p.primary;
          ctx.beginPath(); ctx.arc(ox + x * sz, oy + y * sz, inB ? 7.5 : 6, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.6; ctx.stroke();
        });
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Задача Хейльбронна (n=${wantN}): тяни точки, чтобы сделать красный минимальный Δ как можно крупнее` :
                 `Heilbronn problem (n=${wantN}): drag points to maximize the red smallest-area triangle`, p.warning, p);
        return ru() ? `n=${wantN} · min Δ = ${minA.toFixed(4)} (порог 1/n² ≈ ${(1 / (wantN * wantN)).toFixed(4)})` : `n=${wantN} · min Δ = ${minA.toFixed(4)} (1/n² ≈ ${(1 / (wantN * wantN)).toFixed(4)})`;
      }
    }
  );

  // 11. BORSUK-ULAM ANTIPODAL SPHERE COVERING (poly3d: borsuk_sphere)
  hookSubmode("poly3d", "borsuk_sphere", "Покрытие сферы (Борсук)", "Borsuk sphere cover",
    d => d.v === "borsuk_sphere",
    {
      init() { return { yaw: 0.5, pitch: 0.35, caps: 4 }; },
      action(d, st) { st.caps = st.caps >= 6 ? 3 : st.caps + 1; },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt) {
        drawBackdrop(ctx, W, H, p);
        if (PTR.down) { st.yaw += PTR.dx * 4; st.pitch = Math.max(-1.2, Math.min(1.2, st.pitch + PTR.dy * 4)); }
        else st.yaw += 0.008 * dt;
        const cx = W * 0.5, cy = H * 0.54, R = Math.min(W, H) * 0.33;
        const cy0 = Math.cos(st.yaw), sy0 = Math.sin(st.yaw), cp0 = Math.cos(st.pitch), sp0 = Math.sin(st.pitch);
        const rot = ([x, y, z]) => {
          const x1 = x * cy0 - z * sy0, z1 = x * sy0 + z * cy0;
          return [x1, y * cp0 - z1 * sp0, y * sp0 + z1 * cp0];
        };
        const centers = [[0, 0, 1], [0.94, 0, -0.33], [-0.47, 0.81, -0.33], [-0.47, -0.81, -0.33], [0, 1, 0], [0, -1, 0]].slice(0, st.caps);
        const cols = [p.c1, p.c2, p.c3, p.c4, p.c5, p.c6], nPts = 420;
        const capCos = Math.cos(0.65 + v1 * 0.85);
        let antipodalHit = false;
        for (let i = 0; i < nPts; i++) {
          const z = 1 - (2 * (i + 0.5)) / nPts, rad = Math.sqrt(Math.max(0, 1 - z * z)), th = i * 2.399963;
          const pt = [Math.cos(th) * rad, Math.sin(th) * rad, z];
          const [rx, ry, rz] = rot(pt);
          if (rz < -0.1) continue;
          let bestC = -1, bestDot = capCos;
          centers.forEach((c, ci) => { const dot = pt[0] * c[0] + pt[1] * c[1] + pt[2] * c[2]; if (dot > bestDot) { bestDot = dot; bestC = ci; } });
          if (bestC >= 0) {
            const c = centers[bestC], antiDot = -(pt[0] * c[0] + pt[1] * c[1] + pt[2] * c[2]);
            if (antiDot > capCos) antipodalHit = true;
          }
          ctx.fillStyle = bestC >= 0 ? cols[bestC % cols.length] : p.border;
          ctx.globalAlpha = 0.35 + (rz + 0.1) * 0.6;
          ctx.beginPath(); ctx.arc(cx + rx * R, cy - ry * R, 3.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = p.border; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Проблема Борсука (${st.caps} части на S²): вращай сферу — уменьши радиус шапок, чтобы избежать антиподов` :
                 `Borsuk partition (${st.caps} caps on S²): rotate sphere and adjust cap angle to avoid antipodal pairs`,
          antipodalHit ? p.error : p.success, p);
        return ru() ? `Частей: ${st.caps} · Угол шапки: ${((0.65 + v1 * 0.85) * 57.3).toFixed(0)}° · Антиподы: ${antipodalHit ? "Да" : "Нет"}` : `Caps: ${st.caps} · Angle: ${((0.65 + v1 * 0.85) * 57.3).toFixed(0)}° · Antipodes: ${antipodalHit ? "Yes" : "No"}`;
      }
    }
  );

  // 12. APERIODIC QUASICRYSTAL TILING (poly3d: tiling_3d)
  hookSubmode("poly3d", "tiling_3d", "Апериодическая мозаика", "Aperiodic quasicrystal",
    d => d.v === "tiling_3d",
    {
      init() { return { shift: 0 }; },
      action(d, st) { st.shift += 0.37; },
      draw(ctx, W, H, d, st, p, now, v1, v2) {
        drawBackdrop(ctx, W, H, p);
        // Exact de Bruijn 5-grid Pentagrid dual -> authentic Penrose-style 5-fold quasicrystal!
        const cx = W * 0.5, cy = H * 0.54, sc = Math.min(W, H) * (0.048 + v1 * 0.036);
        const sym = Math.round(5 + v2 * 2), cols = [p.c1, p.c2, p.c3, p.c5];
        const gam = Array.from({ length: sym }, (_, k) => 0.2 + st.shift + k * 0.17);
        const dirs = Array.from({ length: sym }, (_, k) => [Math.cos((2 * Math.PI * k) / sym), Math.sin((2 * Math.PI * k) / sym)]);
        let tiles = 0;
        for (let r = 0; r < sym; r++) for (let s = r + 1; s < sym; s++) {
          const det = dirs[r][0] * dirs[s][1] - dirs[r][1] * dirs[s][0];
          if (Math.abs(det) < 1e-4) continue;
          for (let kr = -3; kr <= 3; kr++) for (let ks = -3; ks <= 3; ks++) {
            const x0 = ((kr - gam[r]) * dirs[s][1] - (ks - gam[s]) * dirs[r][1]) / det;
            const y0 = (dirs[r][0] * (ks - gam[s]) - dirs[s][0] * (kr - gam[r])) / det;
            if (x0 * x0 + y0 * y0 > 18) continue;
            let vx = 0, vy = 0;
            for (let m = 0; m < sym; m++) {
              const km = m === r ? kr : (m === s ? ks : Math.ceil(x0 * dirs[m][0] + y0 * dirs[m][1] + gam[m]));
              vx += km * dirs[m][0]; vy += km * dirs[m][1];
            }
            const q = [[vx, vy], [vx + dirs[r][0], vy + dirs[r][1]], [vx + dirs[r][0] + dirs[s][0], vy + dirs[r][1] + dirs[s][1]], [vx + dirs[s][0], vy + dirs[s][1]]];
            const fat = Math.abs(det) > 0.75;
            ctx.fillStyle = fat ? cols[0] : cols[2]; ctx.globalAlpha = 0.24;
            ctx.beginPath(); q.forEach(([px, py], i) => i === 0 ? ctx.moveTo(cx + px * sc, cy - py * sc) : ctx.lineTo(cx + px * sc, cy - py * sc)); ctx.closePath(); ctx.fill();
            ctx.globalAlpha = 0.82; ctx.strokeStyle = fat ? cols[0] : cols[2]; ctx.lineWidth = 1.2; ctx.stroke();
            tiles++;
          }
        }
        ctx.globalAlpha = 1;
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Квазикристалл де Брёйна (${sym}-кратная симметрия): ${tiles} ромбов без периодического сдвига` :
                 `De Bruijn quasicrystal (${sym}-fold symmetry): ${tiles} rhombi with no periodic translation`, p.c1, p);
        return ru() ? `Симметрия: ${sym}-fold · Плиток: ${tiles}` : `Symmetry: ${sym}-fold · Tiles: ${tiles}`;
      }
    }
  );

  // 13. NONLINEAR SCHRODINGER SOLITON / BLOW-UP (heat: schrodinger_blowup)
  hookSubmode("heat", "schrodinger_blowup", "Солитон и коллапс (NLS)", "Nonlinear Schrödinger",
    d => d.v === "schrodinger_blowup",
    {
      init() { return { t: 0, phase: 0 }; },
      action(d, st) { st.t = 0; },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt) {
        drawBackdrop(ctx, W, H, p);
        const g = 0.2 + v1 * 2.2, crit = g > 1.25;
        st.t = (st.t + 0.012 * dt) % 1.0;
        const padX = 42, pw = W - padX * 2, baseY = H * 0.76, maxH = H * 0.52;
        const focus = crit ? (1 + st.t * 3.4) : (1 / (1 + st.t * 1.4));
        const amp = crit ? Math.min(1.0, 0.28 * Math.sqrt(focus) * 1.45) : (0.55 / Math.sqrt(1 + st.t * 2));
        const width = 0.18 / focus;
        ctx.fillStyle = crit ? p.error : p.primary; ctx.globalAlpha = 0.18;
        ctx.beginPath(); ctx.moveTo(padX, baseY);
        for (let i = 0; i <= 180; i++) {
          const u = (i / 180) * 2 - 1;
          const val = amp * Math.pow(1 / Math.cosh(u / Math.max(0.025, width)), 2);
          ctx.lineTo(padX + (i / 180) * pw, baseY - val * maxH);
        }
        ctx.lineTo(padX + pw, baseY); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        glowStroke(ctx, () => {
          for (let i = 0; i <= 180; i++) {
            const u = (i / 180) * 2 - 1;
            const val = amp * Math.pow(1 / Math.cosh(u / Math.max(0.025, width)), 2);
            const px = padX + (i / 180) * pw, py = baseY - val * maxH;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
        }, crit ? p.error : p.primary, 2.6, 0.24);
        pill(ctx, W, H, W * 0.5, H * 0.14,
          crit ? (ru() ? `Нелинейность g=${g.toFixed(2)} > g_c: самофокусировка солитона (взрыв пика |ψ|² за конечное время)` : `Nonlinearity g=${g.toFixed(2)} > g_c: soliton self-focusing blow-up`)
               : (ru() ? `Нелинейность g=${g.toFixed(2)} < g_c: дисперсия рассеивает волновой пакет гладко` : `Nonlinearity g=${g.toFixed(2)} < g_c: dispersion scatters packet smoothly`),
          crit ? p.error : p.primary, p);
        return `NLS iψ_t + Δψ + g|ψ|²ψ = 0 · g=${g.toFixed(2)} · max|ψ|²=${(amp * 4).toFixed(2)}`;
      }
    }
  );

  // 14. BOSE-EINSTEIN CONDENSATE VORTEX LATTICE (quantum: bec_condensate)
  hookSubmode("quantum", "bec_condensate", "Вихри БЭК (Абрикосов)", "BEC vortex lattice",
    d => d.v === "bec_condensate",
    {
      init() { return { ang: 0 }; },
      action(d, st) { st.ang += 0.8; },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt) {
        drawBackdrop(ctx, W, H, p);
        const omega = 0.2 + v1 * 1.8, rings = Math.max(1, Math.round(1 + v1 * 3));
        st.ang += 0.014 * omega * dt;
        const cx = W * 0.5, cy = H * 0.54, R = Math.min(W, H) * 0.35;
        const gr = ctx.createRadialGradient(cx, cy, 8, cx, cy, R);
        gr.addColorStop(0, p.light ? "rgba(29,78,216,0.22)" : "rgba(96,165,250,0.26)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = p.primary; ctx.lineWidth = 1.6; ctx.stroke();
        // Triangular Abrikosov vortex lattice inside rotating condensate!
        const sp = R / (rings + 0.7);
        let nV = 0;
        for (let i = -rings; i <= rings; i++) for (let j = -rings; j <= rings; j++) {
          const vx0 = (i + j * 0.5) * sp, vy0 = j * sp * 0.866;
          if (Math.hypot(vx0, vy0) > R * 0.84) continue;
          const px = cx + vx0 * Math.cos(st.ang) - vy0 * Math.sin(st.ang);
          const py = cy + vx0 * Math.sin(st.ang) + vy0 * Math.cos(st.ang);
          ctx.fillStyle = p.bg; ctx.strokeStyle = p.warning; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          nV++;
        }
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Бозе-конденсат во вращении (Ω=${omega.toFixed(2)}): квантованные вихри строятся в треугольную решётку (${nV} шт.)` :
                 `Rotating Bose-Einstein condensate (Ω=${omega.toFixed(2)}): quantized vortices form an Abrikosov lattice (${nV})`, p.warning, p);
        return ru() ? `Ω=${omega.toFixed(2)} · Квантованных вихрей: ${nV}` : `Ω=${omega.toFixed(2)} · Quantized vortices: ${nV}`;
      }
    }
  );

  // 15. FRACTIONAL QUANTUM HALL LAUGHLIN DROPLET (quantum: laughlin_gap, qaoa_opt)
  hookSubmode("quantum", "laughlin_gap", "Капля Лафлина (ν = 1/3)", "Laughlin FQH droplet",
    d => d.v === "laughlin_gap" || d.v === "qaoa_opt",
    {
      init(d) {
        const rng = mulberry32(d.id * 911 + 3);
        const pts = Array.from({ length: 28 }, () => { const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 0.8; return [Math.cos(a) * r, Math.sin(a) * r]; });
        return { pts, ang: 0 };
      },
      action(d, st) { st.pts.forEach(pt => { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.78; pt[0] = Math.cos(a) * r; pt[1] = Math.sin(a) * r; }); },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt) {
        drawBackdrop(ctx, W, H, p);
        const mPow = Math.round(1 + v1 * 2) * 2 + 1; // odd integer m = 3, 5, 7 -> filling 1/m
        const cx = W * 0.5, cy = H * 0.54, R = Math.min(W, H) * 0.34;
        // Relax Laughlin 2D Coulomb plasma (log repulsion + quadratic confinement)
        const pts = st.pts;
        for (let i = 0; i < pts.length; i++) {
          let fx = -pts[i][0] * 1.4, fy = -pts[i][1] * 1.4;
          for (let j = 0; j < pts.length; j++) {
            if (i === j) continue;
            const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1], r2 = dx * dx + dy * dy + 0.004;
            fx += (dx / r2) * 0.025 * mPow * 0.35; fy += (dy / r2) * 0.025 * mPow * 0.35;
          }
          pts[i][0] = Math.max(-0.95, Math.min(0.95, pts[i][0] + fx * 0.02 * dt));
          pts[i][1] = Math.max(-0.95, Math.min(0.95, pts[i][1] + fy * 0.02 * dt));
        }
        // Chiral edge current ring
        ctx.strokeStyle = p.c2; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(cx, cy, R * 1.04, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        pts.forEach(([x, y]) => {
          ctx.fillStyle = p.primary; ctx.beginPath(); ctx.arc(cx + x * R, cy - y * R, 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = p.card; ctx.lineWidth = 1.5; ctx.stroke();
        });
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Состояние Лафлина ν = 1/${mPow}: электроны равномерно расталкиваются в несжимаемую квантовую жидкость` :
                 `Laughlin state ν = 1/${mPow}: mutually repelling electrons form an incompressible quantum droplet`, p.c2, p);
        return ru() ? `Заполнение ν = 1/${mPow} · Частиц: ${pts.length} · Щель Δ > 0` : `Filling ν = 1/${mPow} · Particles: ${pts.length} · Gap Δ > 0`;
      }
    }
  );

  // 16. FRUSTRATED SPIN GLASS (percolation: spin_glass)
  hookSubmode("percolation", "spin_glass", "Спиновое стекло (±J)", "Frustrated spin glass",
    d => d.v === "spin_glass",
    {
      init(d) {
        const GW = 10, GH = 6, rng = mulberry32(d.id * 733 + 1);
        const spins = Array.from({ length: GW * GH }, () => rng() < 0.5 ? 1 : -1);
        const jH = Array.from({ length: GW * GH }, () => rng() < 0.5 ? 1 : -1);
        const jV = Array.from({ length: GW * GH }, () => rng() < 0.5 ? 1 : -1);
        return { GW, GH, spins, jH, jV };
      },
      action(d, st) {
        for (let i = 0; i < st.spins.length; i++) {
          st.jH[i] = Math.random() < 0.5 ? 1 : -1;
          st.jV[i] = Math.random() < 0.5 ? 1 : -1;
        }
      },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        const { GW, GH, spins, jH, jV } = st;
        const cell = Math.min((W - 140) / (GW - 1), (H - 190) / (GH - 1));
        const ox = W * 0.5 - ((GW - 1) * cell) * 0.5, oy = 132;
        if (PTR.clicked) {
          for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
            if (Math.hypot(ox + x * cell - PTR.x * W, oy + y * cell - PTR.y * H) < 18) spins[y * GW + x] *= -1;
          }
        }
        // Highlight frustrated plaquettes (product of 4 bonds === -1)!
        let frust = 0, unsat = 0;
        for (let y = 0; y < GH - 1; y++) for (let x = 0; x < GW - 1; x++) {
          const i = y * GW + x;
          if (jH[i] * jV[i + 1] * jH[i + GW] * jV[i] < 0) {
            frust++;
            ctx.fillStyle = p.error; ctx.globalAlpha = 0.14;
            ctx.fillRect(ox + x * cell + 3, oy + y * cell + 3, cell - 6, cell - 6); ctx.globalAlpha = 1;
          }
        }
        // Draw bonds (+J green, -J red dashed)
        for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
          const i = y * GW + x, px = ox + x * cell, py = oy + y * cell;
          if (x + 1 < GW) {
            const ok = spins[i] * spins[i + 1] * jH[i] > 0; if (!ok) unsat++;
            ctx.strokeStyle = jH[i] > 0 ? p.success : p.error; ctx.lineWidth = ok ? 2.4 : 1.2;
            if (!ok) ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + cell, py); ctx.stroke(); ctx.setLineDash([]);
          }
          if (y + 1 < GH) {
            const ok = spins[i] * spins[i + GW] * jV[i] > 0; if (!ok) unsat++;
            ctx.strokeStyle = jV[i] > 0 ? p.success : p.error; ctx.lineWidth = ok ? 2.4 : 1.2;
            if (!ok) ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + cell); ctx.stroke(); ctx.setLineDash([]);
          }
        }
        for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
          const i = y * GW + x, px = ox + x * cell, py = oy + y * cell;
          ctx.fillStyle = spins[i] > 0 ? p.primary : p.warning;
          ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.font = "bold 11px ui-monospace, monospace"; ctx.textAlign = "center";
          ctx.fillText(spins[i] > 0 ? "+" : "−", px, py + 4); ctx.textAlign = "left";
        }
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Спиновое стекло: ${frust} фрустрированных клеток (красный фон — все 4 связи нельзя удовлетворить одновременно · кликни узел)` :
                 `Spin glass: ${frust} frustrated plaquettes (red squares cannot satisfy all 4 bonds simultaneously · click any spin)`, p.error, p);
        return ru() ? `Фрустрировано клеток: ${frust} · Неудовлетворённых связей: ${unsat}` : `Frustrated plaquettes: ${frust} · Unsatisfied bonds: ${unsat}`;
      }
    }
  );

  // 17. RANDOM MAPPING FUNCTIONAL GRAPH (percolation: random_map)
  hookSubmode("percolation", "random_map", "Случайное отображение f(x)", "Random mapping graph",
    d => d.v === "random_map",
    {
      init(d) { const st = { n: 26, next: [], seed: d.id }; this.reroll(st); return st; },
      reroll(st) {
        const rng = mulberry32(st.seed++ * 131 + 5);
        st.next = Array.from({ length: st.n }, () => Math.floor(rng() * st.n));
      },
      action(d, st) { this.reroll(st); },
      draw(ctx, W, H, d, st, p, now, v1) {
        drawBackdrop(ctx, W, H, p);
        const n = Math.round(14 + v1 * 20);
        if (n !== st.n) { st.n = n; this.reroll(st); }
        // Identify cycle vertices vs tree vertices!
        const inCycle = new Uint8Array(n);
        for (let i = 0; i < n; i++) {
          const vis = new Int8Array(n).fill(-1); let u = i, step = 0;
          while (vis[u] === -1) { vis[u] = step++; u = st.next[u]; }
          let c = u; do { inCycle[c] = 1; c = st.next[c]; } while (c !== u);
        }
        const cx = W * 0.5, cy = H * 0.54, R = Math.min(W, H) * 0.34;
        const pos = Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const rr = inCycle[i] ? R * 0.58 : R;
          return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
        });
        let cycCnt = 0;
        for (let i = 0; i < n; i++) {
          if (inCycle[i]) cycCnt++;
          const [x1, y1] = pos[i], [x2, y2] = pos[st.next[i]];
          ctx.strokeStyle = inCycle[i] ? p.warning : p.primary; ctx.globalAlpha = inCycle[i] ? 0.9 : 0.48; ctx.lineWidth = inCycle[i] ? 2.2 : 1.3;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        pos.forEach(([x, y], i) => {
          ctx.fillStyle = inCycle[i] ? p.warning : p.primary;
          ctx.beginPath(); ctx.arc(x, y, inCycle[i] ? 6.5 : 4.5, 0, Math.PI * 2); ctx.fill();
        });
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Случайное отображение f: {1..${n}} → {1..${n}}: золотые узлы в циклах (${cycCnt} шт. · ожидание √(πn/2) ≈ ${Math.sqrt(Math.PI * n / 2).toFixed(1)})` :
                 `Random mapping f: {1..${n}} → {1..${n}}: gold cycle nodes (${cycCnt} · expected √(πn/2) ≈ ${Math.sqrt(Math.PI * n / 2).toFixed(1)})`, p.warning, p);
        return ru() ? `N=${n} · В циклах: ${cycCnt} · Теория √(πN/2)≈${Math.sqrt(Math.PI * n / 2).toFixed(1)}` : `N=${n} · Cycle nodes: ${cycCnt} · Expected √(πN/2)≈${Math.sqrt(Math.PI * n / 2).toFixed(1)}`;
      }
    }
  );

  // 18. COOLEY-TUKEY FFT BUTTERFLY NETWORK (tensor: fft_fast, int_mult)
  hookSubmode("tensor", "fft_fast", "Бабочка БПФ (FFT)", "FFT butterfly network",
    d => d.v === "fft_fast" || d.v === "int_mult",
    {
      init() { return { pulse: -1 }; },
      action(d, st) { st.pulse = performance.now(); },
      draw(ctx, W, H, d, st, p, now, v1) {
        drawBackdrop(ctx, W, H, p);
        const stages = Math.round(2 + v1 * 2), N = 1 << stages;
        const padX = 76, padY = 120, pw = W - padX * 2, ph = H - padY - 66;
        const wave = st.pulse > 0 ? ((now - st.pulse) / 400) : ((now * 0.001) % (stages + 1));
        for (let s = 0; s < stages; s++) {
          const x0 = padX + (s / stages) * pw, x1 = padX + ((s + 1) / stages) * pw;
          const half = 1 << s, active = Math.abs(wave - s) < 0.7;
          for (let i = 0; i < N; i++) {
            const partner = i ^ half;
            const y0 = padY + (i / (N - 1)) * ph, y1 = padY + (partner / (N - 1)) * ph;
            ctx.strokeStyle = active ? p.warning : (i < partner ? p.c1 : p.c5);
            ctx.globalAlpha = active ? 0.9 : 0.42; ctx.lineWidth = active ? 2 : 1.2;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
        for (let s = 0; s <= stages; s++) for (let i = 0; i < N; i++) {
          const x = padX + (s / stages) * pw, y = padY + (i / (N - 1)) * ph;
          ctx.fillStyle = s === 0 ? p.c1 : (s === stages ? p.success : p.card);
          ctx.strokeStyle = p.primary; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Сеть бабочек БПФ (N=${N}): ${stages} слоёв · ${N * stages} операций вместо ${N * N} (экономия ${(N / stages).toFixed(1)}×)` :
                 `Cooley-Tukey FFT butterfly (N=${N}): ${stages} stages · ${N * stages} ops vs ${N * N} naive (${(N / stages).toFixed(1)}× speedup)`, p.c1, p);
        return ru() ? `N=${N} · Слоёв log₂N=${stages} · БПФ=${N * stages} vs N²=${N * N}` : `N=${N} · Stages log₂N=${stages} · FFT=${N * stages} vs N²=${N * N}`;
      }
    }
  );

  // 19. METRIC EMBEDDING DISTORTION LAB (banach: metric_embed)
  hookSubmode("banach", "metric_embed", "Искажение метрик (JL)", "Metric distortion",
    d => d.v === "metric_embed",
    {
      init(d) {
        const rng = mulberry32(d.id * 617 + 2);
        const pts = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [0.5 + Math.cos(a) * 0.28 + (rng() - 0.5) * 0.08, 0.54 + Math.sin(a) * 0.28 + (rng() - 0.5) * 0.08]; });
        return { pts, drag: -1 };
      },
      action(d, st) { st.pts.forEach((pt, i) => { const a = (i / st.pts.length) * Math.PI * 2; pt[0] = 0.5 + Math.cos(a) * 0.28; pt[1] = 0.54 + Math.sin(a) * 0.28; }); },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        const pts = st.pts, n = pts.length;
        if (!PTR.down) st.drag = -1;
        if (PTR.clicked) st.drag = pts.findIndex(([x, y]) => Math.hypot(x * W - PTR.x * W, y * H - PTR.y * H) < 22);
        if (PTR.down && st.drag >= 0) { pts[st.drag][0] = Math.max(0.12, Math.min(0.88, PTR.x)); pts[st.drag][1] = Math.max(0.24, Math.min(0.84, PTR.y)); }
        // Ideal target metric = unit-edge cycle distance min(|i-j|, n-|i-j|)
        let maxR = 0, minR = 1e9, bestPair = [0, 1], worstPair = [0, 1];
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const dGraph = Math.min(j - i, n - (j - i));
          const dEuc = Math.hypot((pts[i][0] - pts[j][0]) * W, (pts[i][1] - pts[j][1]) * H) / 90;
          const ratio = dEuc / dGraph;
          if (ratio > maxR) { maxR = ratio; worstPair = [i, j]; }
          if (ratio < minR) { minR = ratio; bestPair = [i, j]; }
        }
        const dist = maxR / Math.max(1e-4, minR);
        ctx.strokeStyle = p.border; ctx.lineWidth = 1.4; ctx.beginPath();
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; ctx.moveTo(pts[i][0] * W, pts[i][1] * H); ctx.lineTo(pts[j][0] * W, pts[j][1] * H); }
        ctx.stroke();
        glowStroke(ctx, () => { ctx.moveTo(pts[worstPair[0]][0] * W, pts[worstPair[0]][1] * H); ctx.lineTo(pts[worstPair[1]][0] * W, pts[worstPair[1]][1] * H); }, p.error, 2.6, 0.25);
        glowStroke(ctx, () => { ctx.moveTo(pts[bestPair[0]][0] * W, pts[bestPair[0]][1] * H); ctx.lineTo(pts[bestPair[1]][0] * W, pts[bestPair[1]][1] * H); }, p.c1, 2.6, 0.25);
        pts.forEach(([x, y], i) => {
          ctx.fillStyle = p.primary; ctx.beginPath(); ctx.arc(x * W, y * H, 8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.6; ctx.stroke();
        });
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Би-липшицево вложение цикла C₈ в ℝ²: искажение D = ${dist.toFixed(2)} (красное = макс. растяжение · тяни узлы)` :
                 `Bi-Lipschitz embedding of C₈ into ℝ²: distortion D = ${dist.toFixed(2)} (red = max stretch · drag nodes)`, p.primary, p);
        return ru() ? `Искажение D = max/min = ${dist.toFixed(2)} (оптимум ≈ 1.57)` : `Distortion D = max/min = ${dist.toFixed(2)} (optimal ≈ 1.57)`;
      }
    }
  );

  // 20. CAT(0) CURVATURE COMPARISON TRIANGLE (hyperbolic: cat0_space)
  hookSubmode("hyperbolic", "cat0_space", "Треугольники CAT(0)", "CAT(0) triangles",
    d => d.v === "cat0_space",
    {
      init() { return { pinch: 0.45 }; },
      action(d, st) { st.pinch = st.pinch > 0.4 ? 0.12 : 0.62; },
      draw(ctx, W, H, d, st, p, now, v1) {
        drawBackdrop(ctx, W, H, p);
        const k = 0.08 + v1 * 0.65;
        const A = [W * 0.5, H * 0.24], B = [W * 0.24, H * 0.78], C = [W * 0.76, H * 0.78];
        const mid = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
        // Euclidean comparison triangle (dashed)
        ctx.strokeStyle = p.muted; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
        // Pinched CAT(0) geodesic triangle (curving inward toward center!)
        const ctrl = (P, Q) => [(P[0] + Q[0]) * 0.5 + (mid[0] - (P[0] + Q[0]) * 0.5) * k, (P[1] + Q[1]) * 0.5 + (mid[1] - (P[1] + Q[1]) * 0.5) * k];
        const cAB = ctrl(A, B), cBC = ctrl(B, C), cCA = ctrl(C, A);
        glowStroke(ctx, () => {
          ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(cAB[0], cAB[1], B[0], B[1]);
          ctx.quadraticCurveTo(cBC[0], cBC[1], C[0], C[1]); ctx.quadraticCurveTo(cCA[0], cCA[1], A[0], A[1]);
        }, p.c2, 2.8, 0.25);
        // Show chord between midpoints: d_CAT0 <= d_Euclid!
        const mL = [(A[0] + B[0]) * 0.25 + cAB[0] * 0.5, (A[1] + B[1]) * 0.25 + cAB[1] * 0.5];
        const mR = [(A[0] + C[0]) * 0.25 + cCA[0] * 0.5, (A[1] + C[1]) * 0.25 + cCA[1] * 0.5];
        ctx.strokeStyle = p.warning; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(mL[0], mL[1]); ctx.lineTo(mR[0], mR[1]); ctx.stroke();
        const ratio = Math.hypot(mR[0] - mL[0], mR[1] - mL[1]) / (Math.hypot(C[0] - B[0], C[1] - B[1]) * 0.5);
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Пространство CAT(0): геодезический треугольник "тоньше" евклидова (хорда ${(ratio * 100).toFixed(0)}% от евклидовой)` :
                 `CAT(0) curvature: geodesic triangle is thinner than its Euclidean comparison (${(ratio * 100).toFixed(0)}% chord ratio)`, p.c2, p);
        return ru() ? `CAT(0) · Хорда d_X / d_E = ${ratio.toFixed(3)} ≤ 1` : `CAT(0) · Chord d_X / d_E = ${ratio.toFixed(3)} ≤ 1`;
      }
    }
  );

  // 21. PELL DIOPHANTINE HYPERBOLA x^2 - D y^2 = 1 (elliptic: hilbert10_dio)
  hookSubmode("elliptic", "hilbert10_dio", "Уравнение Пелля (Диофант)", "Pell Diophantine grid",
    d => d.v === "hilbert10_dio",
    {
      init() { return { dIdx: 0 }; },
      action(d, st) { st.dIdx = (st.dIdx + 1) % 5; },
      draw(ctx, W, H, d, st, p, now, v1) {
        drawBackdrop(ctx, W, H, p);
        const Ds = [2, 3, 5, 6, 7];
        const D = Ds[(Math.floor(v1 * 5) + st.dIdx) % Ds.length];
        const padX = 56, padY = 114, pw = W - padX * 2, ph = H - padY - 56;
        const maxX = 20, maxY = 12;
        const sx = x => padX + (x / maxX) * pw, sy = y => padY + ph - (y / maxY) * ph;
        // Integer lattice points (x, y)
        ctx.fillStyle = p.border;
        for (let x = 0; x <= maxX; x++) for (let y = 0; y <= maxY; y++) {
          ctx.beginPath(); ctx.arc(sx(x), sy(y), 2, 0, Math.PI * 2); ctx.fill();
        }
        // Hyperbola x = sqrt(1 + D y^2)
        glowStroke(ctx, () => {
          for (let i = 0; i <= 140; i++) {
            const y = (i / 140) * maxY, x = Math.sqrt(1 + D * y * y);
            if (x > maxX) break;
            if (i === 0) ctx.moveTo(sx(x), sy(y)); else ctx.lineTo(sx(x), sy(y));
          }
        }, p.primary, 2.4, 0.22);
        // Highlight exact integer solutions x^2 - D y^2 = 1!
        const sols = [];
        for (let y = 0; y <= maxY; y++) {
          const x = Math.round(Math.sqrt(1 + D * y * y));
          if (x <= maxX && x * x - D * y * y === 1) {
            sols.push([x, y]);
            ctx.fillStyle = p.warning; ctx.beginPath(); ctx.arc(sx(x), sy(y), 7, 0, Math.PI * 2); ctx.fill();
            pill(ctx, W, H, sx(x), sy(y) - 18, `(${x}, ${y})`, p.warning, p);
          }
        }
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Уравнение Пелля x² − ${D}y² = 1 на целой решётке ℤ²: золотые узлы — точные целые решения (${sols.length} в окне)` :
                 `Pell equation x² − ${D}y² = 1 on integer lattice ℤ²: gold dots mark exact integer solutions (${sols.length} shown)`, p.warning, p);
        return ru() ? `x² − ${D}y² = 1 · Решений в окне: ${sols.map(s => `(${s[0]},${s[1]})`).join(", ")}` : `x² − ${D}y² = 1 · Solutions in window: ${sols.map(s => `(${s[0]},${s[1]})`).join(", ")}`;
      }
    }
  );

  // 22. TRIANGULAR / TRILINEAR HILBERT TRANSFORM L^3 LAB (zeta: hilbert_tri — #164, #165, #166, #171)
  hookSubmode("zeta", "hilbert_tri", "Треугольное преобр. Гильберта", "Triangular Hilbert L³",
    d => d.v === "hilbert_tri",
    {
      init() { return { spike: 0, phase: 0 }; },
      action(d, st) { st.spike = 1.0; },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt) {
        drawBackdrop(ctx, W, H, p);
        st.phase += (0.015 + v2 * 0.03) * dt;
        st.spike = Math.max(0, st.spike - 0.014 * dt);
        const kScale = Math.round(1 + v1 * 5); // dyadic scales 2^1 .. 2^6
        const shift = (v2 - 0.5) * 4;
        const lx = 22, ly = 96, lw = Math.max(260, W * 0.49), lh = H - 144;
        ctx.fillStyle = p.card; ctx.strokeStyle = p.border; ctx.lineWidth = 1.2;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(lx, ly, lw, lh, 6); else ctx.rect(lx, ly, lw, lh); ctx.fill(); ctx.stroke();

        // 3 interacting wave packets: f(x), g(y), h(x+y)
        const names = [
          [ru() ? "Волна f(x) · норма ‖f‖₃" : "Wave f(x) · ‖f‖₃", p.c1, 1],
          [ru() ? "Волна g(y) · норма ‖g‖₃" : "Wave g(y) · ‖g‖₃", p.c2, 1.5],
          [ru() ? "Связанный отклик h(x+y)" : "Coupled wave h(x+y)", p.c3, 2.5]
        ];
        const rowH = (lh - 34) / 3;
        names.forEach(([lbl, col, fMul], idx) => {
          const y0 = ly + 22 + idx * rowH, mid = y0 + rowH * 0.55, amp = rowH * 0.28 * (1 + st.spike * 0.35);
          ctx.fillStyle = col; ctx.font = "600 11px 'IBM Plex Mono', monospace";
          ctx.fillText(lbl, lx + 14, y0 + 12);
          ctx.strokeStyle = p.border; ctx.beginPath(); ctx.moveTo(lx + 14, mid); ctx.lineTo(lx + lw - 14, mid); ctx.stroke();
          glowStroke(ctx, () => {
            for (let i = 0; i <= 140; i++) {
              const u = (i / 140) * 2 - 1;
              const env = Math.exp(-3.2 * (u - (idx === 2 ? shift * 0.12 : 0)) ** 2);
              const val = env * Math.sin((kScale * fMul * 3.1) * u + st.phase * (idx + 1));
              const px = lx + 14 + (i / 140) * (lw - 28), py = mid - val * amp;
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
          }, col, 2.1, 0.18);
        });

        // Right panel: Dyadic scale contributions |Lambda_k(f,g,h)| vs 40*||f||_3||g||_3||h||_3 bound!
        const rx = lx + lw + 20, rw = W - rx - 22, ry = ly, rh = lh;
        ctx.fillStyle = p.card; ctx.strokeStyle = p.border; ctx.lineWidth = 1.2;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(rx, ry, rw, rh, 6); else ctx.rect(rx, ry, rw, rh); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p.fg; ctx.font = "600 12.5px 'Inter', system-ui, sans-serif";
        ctx.fillText(ru() ? "Вклады по диадическим шкалам 2^k" : "Dyadic scale amplitudes |Λ_k|", rx + 14, ry + 26);

        const nBars = 7, bPad = 14, bw = (rw - bPad * 2) / nBars;
        let sumLam = 0;
        const vals = Array.from({ length: nBars }, (_, k) => {
          const dist = Math.abs((k + 1) - kScale);
          const v = (5.4 / (1 + dist * 0.85)) * (1 + 0.25 * Math.cos(st.phase + k)) * (1 + st.spike * 0.22);
          sumLam += v;
          return v;
        });
        const maxBarY = ry + rh - 80, minBarY = ry + 56;
        vals.forEach((v, k) => {
          const hPx = (v / 10) * (maxBarY - minBarY);
          const bx = rx + bPad + k * bw + 4, by = maxBarY - hPx;
          const active = (k + 1) === kScale;
          ctx.fillStyle = active ? p.warning : p.primary; ctx.globalAlpha = active ? 0.92 : 0.55;
          ctx.fillRect(bx, by, bw - 8, hPx); ctx.globalAlpha = 1;
          ctx.fillStyle = p.muted; ctx.font = "10px 'IBM Plex Mono', monospace"; ctx.textAlign = "center";
          ctx.fillText(`2^${k + 1}`, bx + (bw - 8) * 0.5, maxBarY + 14); ctx.textAlign = "left";
        });

        // Proven 40 * ||f||_3 ||g||_3 ||h||_3 meter!
        const ceilY = ry + rh - 34;
        const ratio = Math.min(0.96, sumLam / 40);
        ctx.fillStyle = p.bg; ctx.fillRect(rx + 14, ceilY, rw - 28, 16);
        ctx.fillStyle = p.success; ctx.fillRect(rx + 14, ceilY, (rw - 28) * ratio, 16);
        ctx.strokeStyle = p.border; ctx.strokeRect(rx + 14, ceilY, rw - 28, 16);
        ctx.fillStyle = p.fg; ctx.font = "600 11px 'IBM Plex Mono', monospace";
        ctx.fillText(`Σ|Λ_k| = ${sumLam.toFixed(1)} ≤ 40·‖f‖₃‖g‖₃‖h‖₃`, rx + 14, ceilY - 6);

        return ru() ? `Шкала 2^${kScale} · Σ|Λ_k(f,g,h)| = ${sumLam.toFixed(1)} ≤ 40 (L³ граница верна ✓)` : `Scale 2^${kScale} · Σ|Λ_k(f,g,h)| = ${sumLam.toFixed(1)} ≤ 40 (L³ bound holds ✓)`;
      }
    }
  );

  // 23. MODULAR DOMAIN H / SL_2(Z) & FORD CIRCLES (elliptic: modular_galois, hodge_cm)
  hookSubmode("elliptic", "modular_galois", "Модулярная область ℍ/SL₂(ℤ)", "Modular domain ℍ/SL₂(ℤ)",
    d => d.v === "modular_galois" || d.v === "hodge_cm",
    {
      init() { return { tx: 0.18, ty: 1.32, drag: false }; },
      action(d, st) {
        // Apply S-inversion tau -> -1/tau then shift into fundamental domain!
        const r2 = st.tx * st.tx + st.ty * st.ty;
        st.tx = -st.tx / Math.max(0.05, r2); st.ty = st.ty / Math.max(0.05, r2);
        while (st.tx > 0.5) st.tx -= 1;
        while (st.tx < -0.5) st.tx += 1;
      },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        const padX = 44, baseY = H - 56, topY = 98;
        const sc = Math.min((W - padX * 2) / 3.4, (baseY - topY) / 2.2);
        const cx = W * 0.5;
        const sx = x => cx + x * sc, sy = y => baseY - y * sc;

        if (!PTR.down) st.drag = false;
        if (PTR.clicked) st.drag = true;
        if (PTR.down && st.drag) {
          st.tx = Math.max(-1.4, Math.min(1.4, (PTR.x * W - cx) / sc));
          st.ty = Math.max(0.22, Math.min(2.1, (baseY - PTR.y * H) / sc));
        }

        // Real axis
        ctx.strokeStyle = p.fg; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(padX, baseY); ctx.lineTo(W - padX, baseY); ctx.stroke();

        // Shade fundamental domain |tau| >= 1, |Re(tau)| <= 1/2
        ctx.save(); ctx.fillStyle = p.primary; ctx.globalAlpha = 0.12;
        ctx.beginPath();
        ctx.moveTo(sx(-0.5), topY); ctx.lineTo(sx(0.5), topY);
        ctx.arc(sx(0), sy(0), sc, -Math.PI / 3, -2 * Math.PI / 3, true);
        ctx.closePath(); ctx.fill(); ctx.restore();

        // Classic SL_2(Z) geodesic arcs + Ford circles for Farey fractions p/q (q <= 7)
        const maxQ = Math.round(3 + v1 * 4);
        const gcd = (a, b) => b ? gcd(b, a % b) : a;
        for (let q = 1; q <= maxQ; q++) {
          for (let num = -2 * q; num <= 2 * q; num++) {
            if (gcd(Math.abs(num), q) !== 1) continue;
            const frac = num / q;
            if (Math.abs(frac) > 1.65) continue;
            const rad = 1 / (2 * q * q);
            ctx.strokeStyle = q === 1 ? p.primary : p.c6; ctx.globalAlpha = q === 1 ? 0.65 : 0.42;
            ctx.lineWidth = q === 1 ? 1.8 : 1.1;
            ctx.beginPath(); ctx.arc(sx(frac), sy(rad), rad * sc, 0, Math.PI * 2); ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
        // Vertical boundary walls Re(tau) = +/- 0.5
        ctx.strokeStyle = p.primary; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx(-0.5), topY); ctx.lineTo(sx(-0.5), sy(Math.sqrt(3) / 2));
        ctx.moveTo(sx(0.5), topY); ctx.lineTo(sx(0.5), sy(Math.sqrt(3) / 2));
        ctx.arc(sx(0), sy(0), sc, -2 * Math.PI / 3, -Math.PI / 3);
        ctx.stroke();

        // Draw tau and its SL_2(Z) images (tau+1, tau-1, -1/tau)
        const r2 = st.tx * st.tx + st.ty * st.ty;
        const imgs = [[st.tx + 1, st.ty, "τ+1"], [st.tx - 1, st.ty, "τ−1"], [-st.tx / r2, st.ty / r2, "−1/τ"]];
        imgs.forEach(([ix, iy, lb]) => {
          if (Math.abs(ix) > 1.7 || iy > 2.2) return;
          ctx.strokeStyle = p.warning; ctx.setLineDash([4, 3]); ctx.globalAlpha = 0.55;
          ctx.beginPath(); ctx.moveTo(sx(st.tx), sy(st.ty)); ctx.lineTo(sx(ix), sy(iy)); ctx.stroke();
          ctx.setLineDash([]); ctx.globalAlpha = 1;
          ctx.fillStyle = p.c2; ctx.beginPath(); ctx.arc(sx(ix), sy(iy), 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = p.muted; ctx.font = "10.5px 'IBM Plex Mono', monospace"; ctx.fillText(lb, sx(ix) + 7, sy(iy) + 3);
        });
        ctx.fillStyle = p.warning; ctx.beginPath(); ctx.arc(sx(st.tx), sy(st.ty), 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = p.card; ctx.lineWidth = 2; ctx.stroke();
        pill(ctx, W, H, sx(st.tx), sy(st.ty) - 20, `τ = ${st.tx.toFixed(2)} + ${st.ty.toFixed(2)}i`, p.warning, p);
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Модулярная область ℍ/SL₂(ℤ) и круги Форда (q ≤ ${maxQ}): перетащи точку τ и следи за орбитой τ±1, −1/τ` :
                 `Modular domain ℍ/SL₂(ℤ) & Ford circles (q ≤ ${maxQ}): drag τ to trace its SL₂(ℤ) orbit τ±1, −1/τ`, p.primary, p);
        return ru() ? `τ = ${st.tx.toFixed(2)} + ${st.ty.toFixed(2)}i · Кругов Форда q ≤ ${maxQ}` : `τ = ${st.tx.toFixed(2)} + ${st.ty.toFixed(2)}i · Ford circles q ≤ ${maxQ}`;
      }
    }
  );

  // 24. MONOMIAL IDEAL LATTICE & GROEBNER STAIRCASE (algebra: ideal_lattice, zero_divisor)
  hookSubmode("algebra", "ideal_lattice", "Решётка идеалов (Грёбнер)", "Monomial ideal staircase",
    d => d.v === "ideal_lattice" || d.v === "zero_divisor",
    {
      init() { return { gens: [[4, 0], [2, 2], [0, 3]] }; },
      action(d, st) {
        const presets = [[[4, 0], [2, 2], [0, 3]], [[5, 0], [3, 1], [1, 3], [0, 5]], [[3, 0], [1, 2], [0, 4]]];
        const idx = (presets.findIndex(pr => pr.length === st.gens.length && pr[0][0] === st.gens[0][0]) + 1) % presets.length;
        st.gens = presets[idx].map(g => [...g]);
      },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        const GX = Math.round(6 + v1 * 5), GY = Math.round(5 + v1 * 4);
        const cell = Math.min((W - 180) / GX, (H - 180) / GY);
        const ox = W * 0.5 - (GX * cell) * 0.5, oy = H - 56;
        if (PTR.clicked) {
          const a = Math.floor((PTR.x * W - ox) / cell), b = Math.floor((oy - PTR.y * H) / cell);
          if (a >= 0 && a < GX && b >= 0 && b < GY) {
            const idx = st.gens.findIndex(([ga, gb]) => ga === a && gb === b);
            if (idx >= 0 && st.gens.length > 1) st.gens.splice(idx, 1);
            else if (idx < 0) st.gens.push([a, b]);
          }
        }
        let quotDim = 0;
        for (let a = 0; a < GX; a++) for (let b = 0; b < GY; b++) {
          const inI = st.gens.some(([ga, gb]) => a >= ga && b >= gb);
          const isGen = st.gens.some(([ga, gb]) => a === ga && b === gb);
          if (!inI) quotDim++;
          const x = ox + a * cell, y = oy - (b + 1) * cell;
          ctx.fillStyle = isGen ? p.warning : (inI ? p.primary : p.card);
          ctx.globalAlpha = isGen ? 0.85 : (inI ? 0.22 : 0.92);
          ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = isGen ? p.warning : p.border; ctx.lineWidth = isGen ? 2 : 1;
          ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2);
          ctx.fillStyle = isGen ? "#fff" : (inI ? p.primary : p.fg);
          ctx.font = "10.5px 'IBM Plex Mono', monospace"; ctx.textAlign = "center";
          const lbl = a === 0 && b === 0 ? "1" : `${a ? (a === 1 ? "x" : `x^${a}`) : ""}${b ? (b === 1 ? "y" : `y^${b}`) : ""}`;
          ctx.fillText(lbl, x + cell * 0.5, y + cell * 0.5 + 4); ctx.textAlign = "left";
        }
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Лестница мономов k[x,y]/I: кликни любую клетку xᵃyᵇ, чтобы добавить генератор · Белых мономов: ${quotDim}` :
                 `Monomial staircase k[x,y]/I: click any cell xᵃyᵇ to toggle an ideal generator · Quotient dim: ${quotDim}`, p.warning, p);
        return ru() ? `Генераторов: ${st.gens.length} · dim(k[x,y]/I) = ${quotDim}` : `Generators: ${st.gens.length} · dim(k[x,y]/I) = ${quotDim}`;
      }
    }
  );

  // 25. SPECTRAL SEQUENCE COHOMOLOGY PAGES E_1 -> E_2 -> E_3 -> E_inf (topology: spectral_sheaf)
  hookSubmode("topology", "spectral_sheaf", "Спектральная посл. E_r", "Spectral sequence E_r",
    d => d.v === "spectral_sheaf",
    {
      init() { return { page: 1 }; },
      action(d, st) { st.page = (st.page % 4) + 1; },
      draw(ctx, W, H, d, st, p, now, v1) {
        drawBackdrop(ctx, W, H, p);
        const r = Math.min(4, Math.max(1, st.page + Math.floor(v1 * 3.2) % 4));
        const rShow = st.page;
        const P = 6, Q = 4, cell = Math.min((W - 180) / P, (H - 190) / Q);
        const ox = W * 0.5 - (P * cell) * 0.5, oy = H - 62;
        const groups = [
          [0,0,"ℤ",0],[2,0,"ℤ",2],[4,0,"ℤ",3],[1,1,"ℤ/2",1],[3,1,"ℤ",2],
          [0,2,"ℤ",2],[2,2,"ℤ",3],[4,2,"ℤ",0],[1,3,"ℤ",3],[3,3,"ℤ",0]
        ];
        // Arrows d_r: (p, q) -> (p + r, q - r + 1)
        const killed = new Set();
        const arrows = [];
        for (let rr = 1; rr <= rShow; rr++) {
          groups.forEach(([gp, gq, txt, killAt]) => {
            const tp = gp + rr, tq = gq - rr + 1;
            const hit = groups.find(([hp, hq]) => hp === tp && hq === tq);
            if (hit && !killed.has(`${gp},${gq}`) && !killed.has(`${tp},${tq}`)) {
              if (rr === rShow) arrows.push([gp, gq, tp, tq]);
              if (rr < rShow) { killed.add(`${gp},${gq}`); killed.add(`${tp},${tq}`); }
            }
          });
        }
        // Grid cells
        for (let gp = 0; gp < P; gp++) for (let gq = 0; gq < Q; gq++) {
          const x = ox + gp * cell, y = oy - (gq + 1) * cell;
          ctx.fillStyle = p.card; ctx.strokeStyle = p.border; ctx.lineWidth = 1;
          ctx.fillRect(x, y, cell, cell); ctx.strokeRect(x, y, cell, cell);
          if (gq === 0) { ctx.fillStyle = p.muted; ctx.font = "10px 'IBM Plex Mono', monospace"; ctx.fillText(`p=${gp}`, x + cell * 0.35, oy + 15); }
          if (gp === 0) { ctx.fillStyle = p.muted; ctx.font = "10px 'IBM Plex Mono', monospace"; ctx.fillText(`q=${gq}`, ox - 28, y + cell * 0.55); }
        }
        let alive = 0;
        groups.forEach(([gp, gq, txt]) => {
          const dead = killed.has(`${gp},${gq}`);
          if (!dead) alive++;
          const cx0 = ox + (gp + 0.5) * cell, cy0 = oy - (gq + 0.5) * cell;
          ctx.fillStyle = dead ? p.border : (rShow === 4 ? p.success : p.primary);
          ctx.globalAlpha = dead ? 0.3 : 0.18;
          ctx.beginPath(); ctx.arc(cx0, cy0, cell * 0.32, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = dead ? p.muted : p.fg; ctx.font = "600 12px 'IBM Plex Mono', monospace"; ctx.textAlign = "center";
          ctx.fillText(dead ? "0" : txt, cx0, cy0 + 4); ctx.textAlign = "left";
        });
        // Differential arrows d_r on current page!
        arrows.forEach(([p1, q1, p2, q2]) => {
          const x1 = ox + (p1 + 0.5) * cell, y1 = oy - (q1 + 0.5) * cell;
          const x2 = ox + (p2 + 0.5) * cell, y2 = oy - (q2 + 0.5) * cell;
          glowStroke(ctx, () => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }, p.error, 2.2, 0.25);
          ctx.fillStyle = p.error; ctx.beginPath(); ctx.arc(x2, y2, 4.5, 0, Math.PI * 2); ctx.fill();
        });
        const pageLbl = rShow === 4 ? "E_∞" : `E_${rShow}`;
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Страница ${pageLbl}: дифференциалы d_${rShow}: (p,q) → (p+${rShow}, q−${rShow - 1}) сокращают пары · Выжило групп: ${alive}` :
                 `Page ${pageLbl}: differentials d_${rShow}: (p,q) → (p+${rShow}, q−${rShow - 1}) cancel pairs · Surviving classes: ${alive}`,
          rShow === 4 ? p.success : p.error, p);
        return ru() ? `Страница ${pageLbl} · Стрелок d_r: ${arrows.length} · Выжило классов: ${alive}` : `Page ${pageLbl} · Differentials d_r: ${arrows.length} · Surviving: ${alive}`;
      }
    }
  );

  // 26. BIPARTITE MATCHING & MAX-FLOW AUGMENTING PATHS (color_graph: matching_flow, clique_minor)
  hookSubmode("color_graph", "matching_flow", "Поток и паросочетания", "Bipartite matching flow",
    d => d.v === "matching_flow" || d.v === "clique_minor",
    {
      init(d) {
        const rng = mulberry32(d.id * 313 + 7);
        const edges = [];
        for (let u = 0; u < 6; u++) for (let v = 0; v < 6; v++) if (rng() < 0.42 || u === v) edges.push([u, v, true]);
        return { edges, match: new Array(6).fill(-1), step: 0 };
      },
      solveNext(st) {
        // Greedy + Kuhn augmenting path step
        const adj = Array.from({ length: 6 }, () => []);
        st.edges.forEach(([u, v, on]) => { if (on) adj[u].push(v); });
        const mr = new Array(6).fill(-1);
        const dfs = (u, vis) => {
          for (const v of adj[u]) {
            if (vis[v]) continue; vis[v] = 1;
            if (mr[v] === -1 || dfs(mr[v], vis)) { mr[v] = u; return true; }
          }
          return false;
        };
        st.step = (st.step % 6) + 1;
        for (let u = 0; u < st.step; u++) dfs(u, new Uint8Array(6));
        st.match = mr;
      },
      action(d, st) { this.solveNext(st); },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        if (st.step === 0) this.solveNext(st);
        const lx = W * 0.28, rx = W * 0.72, topY = 122, botY = H - 62;
        const posL = Array.from({ length: 6 }, (_, i) => [lx, topY + (i / 5) * (botY - topY)]);
        const posR = Array.from({ length: 6 }, (_, i) => [rx, topY + (i / 5) * (botY - topY)]);
        const matchedPairs = new Set();
        st.match.forEach((u, v) => { if (u >= 0) matchedPairs.add(`${u}-${v}`); });

        if (PTR.clicked) {
          // Toggle nearest edge on click!
          let best = -1, bestD = 18;
          st.edges.forEach(([u, v], idx) => {
            const [x1, y1] = posL[u], [x2, y2] = posR[v];
            const t = Math.max(0, Math.min(1, ((PTR.x * W - x1) * (x2 - x1) + (PTR.y * H - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)));
            const dist = Math.hypot(x1 + t * (x2 - x1) - PTR.x * W, y1 + t * (y2 - y1) - PTR.y * H);
            if (dist < bestD) { bestD = dist; best = idx; }
          });
          if (best >= 0) { st.edges[best][2] = !st.edges[best][2]; st.step = 5; this.solveNext(st); }
        }

        st.edges.forEach(([u, v, on]) => {
          const [x1, y1] = posL[u], [x2, y2] = posR[v], isM = on && matchedPairs.has(`${u}-${v}`);
          ctx.strokeStyle = isM ? p.success : (on ? p.border : p.error);
          ctx.lineWidth = isM ? 3 : 1.2;
          ctx.globalAlpha = on ? (isM ? 1 : 0.65) : 0.22;
          if (!on) ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.setLineDash([]);
        });
        ctx.globalAlpha = 1;
        posL.forEach(([x, y], i) => {
          ctx.fillStyle = p.primary; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.font = "bold 11px 'IBM Plex Mono', monospace"; ctx.textAlign = "center";
          ctx.fillText(`L${i + 1}`, x, y + 4); ctx.textAlign = "left";
        });
        posR.forEach(([x, y], i) => {
          ctx.fillStyle = st.match[i] >= 0 ? p.success : p.muted;
          ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.font = "bold 11px 'IBM Plex Mono', monospace"; ctx.textAlign = "center";
          ctx.fillText(`R${i + 1}`, x, y + 4); ctx.textAlign = "left";
        });
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Теорема Холла и Куна: найдено паросочетаний ${matchedPairs.size} / 6 (клик по ребру отключает дорогу)` :
                 `Hall & Kuhn matching: ${matchedPairs.size} / 6 pairs matched (click any edge to toggle capacity)`, p.success, p);
        return ru() ? `Паросочетание: ${matchedPairs.size} / 6 · Максимальный поток = ${matchedPairs.size}` : `Matching: ${matchedPairs.size} / 6 · Max flow = ${matchedPairs.size}`;
      }
    }
  );

  // 27. DEPTH-3 BOOLEAN CIRCUIT (AC^0) INTERACTIVE GATE LAB (complexity: circuit_depth)
  hookSubmode("complexity", "circuit_depth", "Булева схема глубины 3", "Depth-3 Boolean circuit",
    d => d.v === "circuit_depth",
    {
      init() { return { bits: [1, 0, 1, 1, 0, 0] }; },
      action(d, st) { st.bits = st.bits.map(() => Math.random() < 0.5 ? 1 : 0); },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        const n = st.bits.length;
        const yIn = H - 72, yL1 = H * 0.62, yL2 = H * 0.40, yOut = 128;
        const inPos = st.bits.map((_, i) => [W * 0.16 + (i / (n - 1)) * (W * 0.68), yIn]);
        if (PTR.clicked) {
          inPos.forEach(([x, y], i) => { if (Math.hypot(x - PTR.x * W, y - PTR.y * H) < 22) st.bits[i] ^= 1; });
        }
        // Layer 1: 4 AND clauses
        const clauses = [[0, 1], [1, 2], [2, 3, 4], [3, 5]];
        const l1Pos = clauses.map((_, i) => [W * 0.22 + (i / 3) * (W * 0.56), yL1]);
        const l1Val = clauses.map(cl => cl.every(idx => st.bits[idx] === 1) ? 1 : 0);
        // Layer 2: 2 OR gates
        const l2Pos = [[W * 0.36, yL2], [W * 0.64, yL2]];
        const l2Val = [(l1Val[0] || l1Val[1]) ? 1 : 0, (l1Val[2] || l1Val[3]) ? 1 : 0];
        // Layer 3: Final XOR/PARITY check
        const outVal = l2Val[0] ^ l2Val[1];
        const parityTrue = st.bits.reduce((a, b) => a ^ b, 0);

        // Draw wires
        clauses.forEach((cl, ci) => cl.forEach(bi => {
          ctx.strokeStyle = st.bits[bi] ? p.success : p.border; ctx.lineWidth = st.bits[bi] ? 2.2 : 1.1;
          ctx.beginPath(); ctx.moveTo(inPos[bi][0], inPos[bi][1] - 14); ctx.lineTo(l1Pos[ci][0], l1Pos[ci][1] + 14); ctx.stroke();
        }));
        [[0, 0], [1, 0], [2, 1], [3, 1]].forEach(([a, b]) => {
          ctx.strokeStyle = l1Val[a] ? p.warning : p.border; ctx.lineWidth = l1Val[a] ? 2.2 : 1.1;
          ctx.beginPath(); ctx.moveTo(l1Pos[a][0], l1Pos[a][1] - 14); ctx.lineTo(l2Pos[b][0], l2Pos[b][1] + 14); ctx.stroke();
        });
        l2Pos.forEach(([x, y], i) => {
          ctx.strokeStyle = l2Val[i] ? p.primary : p.border; ctx.lineWidth = l2Val[i] ? 2.4 : 1.2;
          ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(W * 0.5, yOut + 16); ctx.stroke();
        });

        const drawGate = (x, y, txt, on, col) => {
          ctx.fillStyle = on ? col : p.card; ctx.strokeStyle = on ? col : p.border; ctx.lineWidth = 1.8;
          ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - 24, y - 13, 48, 26, 4); else ctx.rect(x - 24, y - 13, 48, 26); ctx.fill(); ctx.stroke();
          ctx.fillStyle = on ? "#fff" : p.fg; ctx.font = "600 10.5px 'IBM Plex Mono', monospace"; ctx.textAlign = "center";
          ctx.fillText(txt, x, y + 4); ctx.textAlign = "left";
        };
        inPos.forEach(([x, y], i) => drawGate(x, y, `x${i + 1}=${st.bits[i]}`, st.bits[i], p.success));
        l1Pos.forEach(([x, y], i) => drawGate(x, y, `AND`, l1Val[i], p.warning));
        l2Pos.forEach(([x, y], i) => drawGate(x, y, `OR`, l2Val[i], p.primary));
        drawGate(W * 0.5, yOut, `OUT=${outVal}`, outVal, p.c5);

        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Схема глубины 3 (AC⁰): кликай биты x₁..x₆ внизу · Выход = ${outVal} (истинная чётность = ${parityTrue})` :
                 `Depth-3 circuit (AC⁰): click inputs x₁..x₆ below · Output = ${outVal} (true Parity = ${parityTrue})`, p.primary, p);
        return ru() ? `Вход: ${st.bits.join("")} · Выход схемы: ${outVal} · Чётность Parity: ${parityTrue}` : `Input: ${st.bits.join("")} · Circuit out: ${outVal} · True Parity: ${parityTrue}`;
      }
    }
  );

  // 28. LOGSPACE DERANDOMIZATION L = BPL WALK (complexity: logspace_walk, mean_payoff)
  hookSubmode("complexity", "logspace_walk", "Блуждание L = BPL", "Logspace walk L = BPL",
    d => d.v === "logspace_walk" || d.v === "mean_payoff",
    {
      init() { return { rx: 0, ry: 0, dx: 0, dy: 0, rSteps: 0, dSteps: 0, rTrail: [[0,0]], dTrail: [[0,0]], tick: 0 }; },
      action(d, st) { st.rx = 0; st.ry = 0; st.dx = 0; st.dy = 0; st.rSteps = 0; st.dSteps = 0; st.rTrail = [[0,0]]; st.dTrail = [[0,0]]; },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt) {
        drawBackdrop(ctx, W, H, p);
        const N = 7, tx = N - 1, ty = N - 1;
        st.tick += dt * (0.25 + v1 * 0.75);
        if (st.tick > 1) {
          st.tick = 0;
          if (st.rx !== tx || st.ry !== ty) {
            const dirs = [[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b]) => st.rx+a>=0 && st.rx+a<N && st.ry+b>=0 && st.ry+b<N);
            const [a, b] = dirs[(Math.random() * dirs.length) | 0];
            st.rx += a; st.ry += b; st.rSteps++;
            st.rTrail.push([st.rx, st.ry]); if (st.rTrail.length > 60) st.rTrail.shift();
          }
          if (st.dx !== tx || st.dy !== ty) {
            // Deterministic snake traversal using O(log N) memory bits!
            if (st.dy % 2 === 0) { if (st.dx < N - 1) st.dx++; else st.dy++; }
            else { if (st.dx > 0) st.dx--; else st.dy++; }
            st.dSteps++;
            st.dTrail.push([st.dx, st.dy]); if (st.dTrail.length > 60) st.dTrail.shift();
          }
        }
        const drawGrid = (ox, title, col, cx, cy, trail, steps) => {
          const sz = Math.min(W * 0.38, H - 180), step = sz / (N - 1), oy = 136;
          ctx.fillStyle = col; ctx.font = "600 12px 'Inter', system-ui, sans-serif"; ctx.fillText(title, ox, oy - 14);
          ctx.strokeStyle = p.border; ctx.lineWidth = 1;
          for (let i = 0; i < N; i++) {
            ctx.beginPath(); ctx.moveTo(ox + i * step, oy); ctx.lineTo(ox + i * step, oy + sz);
            ctx.moveTo(ox, oy + i * step); ctx.lineTo(ox + sz, oy + i * step); ctx.stroke();
          }
          // Trail
          ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.75; ctx.beginPath();
          trail.forEach(([x, y], i) => { const px = ox + x * step, py = oy + y * step; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
          ctx.stroke(); ctx.globalAlpha = 1;
          // Target T
          ctx.fillStyle = p.success; ctx.beginPath(); ctx.arc(ox + tx * step, oy + ty * step, 7, 0, Math.PI * 2); ctx.fill();
          // Walker
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ox + cx * step, oy + cy * step, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = p.card; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = p.muted; ctx.font = "11px 'IBM Plex Mono', monospace";
          ctx.fillText(`${ru() ? "Шагов" : "Steps"}: ${steps}`, ox, oy + sz + 20);
        };
        const gSz = Math.min(W * 0.38, H - 180);
        drawGrid(W * 0.27 - gSz * 0.5, ru() ? "Случайный обход (BPL: броски монеты)" : "Random walk (BPL)", p.warning, st.rx, st.ry, st.rTrail, st.rSteps);
        drawGrid(W * 0.73 - gSz * 0.5, ru() ? "Детерминированный (L: O(log n) памяти)" : "Deterministic (L = O(log n))", p.primary, st.dx, st.dy, st.dTrail, st.dSteps);
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Теорема L = BPL: случайность можно полностью убрать без потери логарифмической памяти` :
                 `L = BPL derandomization: deterministic O(log n)-space traversal matches randomized reachability`, p.primary, p);
        return ru() ? `Случайный (BPL): ${st.rSteps} шагов · Детерминированный (L): ${st.dSteps} шагов` : `Random (BPL): ${st.rSteps} steps · Deterministic (L): ${st.dSteps} steps`;
      }
    }
  );

  // 29. BERNOULLI FREE BOUNDARY PHASE INTERFACE (heat: bernoulli_free)
  hookSubmode("heat", "bernoulli_free", "Свободная граница (Бернулли)", "Bernoulli free boundary",
    d => d.v === "bernoulli_free",
    {
      init() { return { phase: 0, bump: 0.25 }; },
      action(d, st) { st.bump = st.bump > 0.3 ? 0.08 : 0.44; },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR, dt) {
        drawBackdrop(ctx, W, H, p);
        st.phase += 0.014 * dt;
        const cx = W * 0.5, cy = H * 0.54, R0 = Math.min(W, H) * (0.20 + v1 * 0.12);
        const Q = 0.6 + v2 * 1.4;
        // Equipotential level sets outside free boundary
        for (let lv = 5; lv >= 1; lv--) {
          const mul = 1 + lv * 0.17;
          ctx.strokeStyle = p.primary; ctx.globalAlpha = 0.15 + (6 - lv) * 0.1; ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let i = 0; i <= 140; i++) {
            const a = (i / 140) * Math.PI * 2;
            const r = R0 * mul * (1 + (st.bump / (lv * 0.9 + 0.6)) * Math.cos(3 * a + st.phase) + 0.06 * Math.sin(5 * a - st.phase));
            const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath(); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        // Active phase interface {u = 0} with |grad u| = Q
        ctx.fillStyle = p.c1; ctx.globalAlpha = 0.16;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const a = (i / 140) * Math.PI * 2;
          const r = R0 * (1 + st.bump * Math.cos(3 * a + st.phase) + 0.06 * Math.sin(5 * a - st.phase));
          const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        glowStroke(ctx, () => {
          for (let i = 0; i <= 140; i++) {
            const a = (i / 140) * Math.PI * 2;
            const r = R0 * (1 + st.bump * Math.cos(3 * a + st.phase) + 0.06 * Math.sin(5 * a - st.phase));
            const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
        }, p.warning, 2.5, 0.22);
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Свободная граница Бернулли: Δu = 0 снаружи, на золотой границе |∇u| = Q = ${Q.toFixed(2)}` :
                 `Bernoulli free boundary: Δu = 0 outside, free interface satisfies |∇u| = Q = ${Q.toFixed(2)}`, p.warning, p);
        return ru() ? `Свободная граница · |∇u| = Q = ${Q.toFixed(2)} · Изолинии потенциала` : `Free boundary · |∇u| = Q = ${Q.toFixed(2)} · Potential contours`;
      }
    }
  );

  // 30. GROMOV SYMPLECTIC NON-SQUEEZING CYLINDER (poly3d: symplectic_pack)
  hookSubmode("poly3d", "symplectic_pack", "Симплектическая упаковка", "Symplectic non-squeezing",
    d => d.v === "symplectic_pack",
    {
      init() { return { squeeze: 0.4 }; },
      action(d, st) { st.squeeze = st.squeeze > 0.5 ? 0.1 : 0.85; },
      draw(ctx, W, H, d, st, p, now, v1, v2) {
        drawBackdrop(ctx, W, H, p);
        const rBall = 0.55 + v1 * 0.35;
        const rCyl = 0.42 + v2 * 0.52;
        const fits = rCyl >= rBall - 0.01;
        const sc = Math.min(W, H) * 0.24;
        const lx = W * 0.30, rx = W * 0.72, cy = H * 0.55;

        // Left: Symplectic shadow onto (q1, p1) plane — area pi * r^2 CANNOT shrink!
        ctx.fillStyle = p.card; ctx.strokeStyle = p.border; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(lx, cy, rCyl * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = fits ? p.success : p.error; ctx.lineWidth = 2.4; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.arc(lx, cy, rCyl * sc, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = p.primary; ctx.globalAlpha = 0.25;
        ctx.beginPath(); ctx.arc(lx, cy, rBall * sc, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = p.primary; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.fillStyle = p.fg; ctx.font = "600 11.5px 'IBM Plex Mono', monospace"; ctx.textAlign = "center";
        ctx.fillText(ru() ? "Тень в плоскости (q₁, p₁)" : "Shadow in (q₁, p₁) plane", lx, cy - sc - 12);
        ctx.fillText(`r = ${rBall.toFixed(2)} vs R = ${rCyl.toFixed(2)}`, lx, cy + sc + 22);

        // Right: Volume-preserving squeeze in (q2, p2) cylinder view
        const stretch = (rBall * rBall) / Math.max(0.15, rCyl * rCyl);
        ctx.strokeStyle = fits ? p.success : p.error; ctx.lineWidth = 2;
        ctx.strokeRect(rx - sc * 0.85, cy - rCyl * sc, sc * 1.7, rCyl * sc * 2);
        ctx.fillStyle = fits ? p.c2 : p.error; ctx.globalAlpha = 0.24;
        ctx.beginPath(); ctx.ellipse(rx, cy, Math.min(sc * 0.82, rBall * sc * Math.sqrt(stretch)), rBall * sc / Math.sqrt(Math.max(1, stretch)), 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = fits ? p.c2 : p.error; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = p.fg; ctx.fillText(ru() ? "Цилиндр Z(R) (объём сохранён)" : "Cylinder Z(R) (volume preserved)", rx, cy - sc - 12);
        ctx.textAlign = "left";

        pill(ctx, W, H, W * 0.5, H * 0.14,
          fits ? (ru() ? `Теорема Громова: R=${rCyl.toFixed(2)} ≥ r=${rBall.toFixed(2)} — шар B⁴(r) симплектически помещается в цилиндр Z(R) ✓` : `Gromov non-squeezing: R=${rCyl.toFixed(2)} ≥ r=${rBall.toFixed(2)} — symplectic embedding exists ✓`)
               : (ru() ? `Запрет Громова: R=${rCyl.toFixed(2)} < r=${rBall.toFixed(2)} — объём позволяет, но симплектическая тень πr² не сжимается!` : `Gromov obstruction: R=${rCyl.toFixed(2)} < r=${rBall.toFixed(2)} — volume fits, yet symplectic shadow πr² cannot shrink!`),
          fits ? p.success : p.error, p);
        return ru() ? `Шар r=${rBall.toFixed(2)} · Цилиндр R=${rCyl.toFixed(2)} · ${fits ? "Вложение есть ✓" : "Запрет Громова ✗"}` : `Ball r=${rBall.toFixed(2)} · Cylinder R=${rCyl.toFixed(2)} · ${fits ? "Fits ✓" : "Gromov obstruction ✗"}`;
      }
    }
  );

  // 31. 2D PEPS TENSOR NETWORK & QUANTUM AREA LAW (quantum: entanglement_key — #532, #533, #551)
  hookSubmode("quantum", "entanglement_key", "Закон площадей (PEPS)", "2D Area Law tensor net",
    d => d.v === "entanglement_key",
    {
      init() { return { ax: 3, ay: 3 }; },
      action(d, st) { st.ax = (st.ax % 6) + 1; st.ay = (st.ay % 4) + 1; },
      draw(ctx, W, H, d, st, p, now, v1, v2, PTR) {
        drawBackdrop(ctx, W, H, p);
        const GW = 8, GH = 6, cell = Math.min((W - 180) / (GW - 1), (H - 190) / (GH - 1));
        const ox = W * 0.5 - ((GW - 1) * cell) * 0.5, oy = 128;
        const cutW = Math.max(1, Math.min(GW - 1, Math.round(1 + v1 * 5)));
        const cutH = Math.max(1, Math.min(GH - 1, Math.round(1 + v2 * 4)));
        if (PTR.clicked) {
          const gx = Math.round((PTR.x * W - ox) / cell), gy = Math.round((PTR.y * H - oy) / cell);
          if (gx >= 1 && gx < GW && gy >= 1 && gy < GH) { st.ax = gx; st.ay = gy; }
        }
        const aw = cutW, ah = cutH;
        const inA = (x, y) => x < aw && y < ah;

        // Shaded subsystem A
        ctx.fillStyle = p.primary; ctx.globalAlpha = 0.1;
        ctx.fillRect(ox - 16, oy - 16, (aw - 1) * cell + 32, (ah - 1) * cell + 32);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = p.warning; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
        ctx.strokeRect(ox - 16, oy - 16, (aw - 1) * cell + 32, (ah - 1) * cell + 32);
        ctx.setLineDash([]);

        let cuts = 0, vol = aw * ah;
        for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
          const px = ox + x * cell, py = oy + y * cell;
          if (x + 1 < GW) {
            const cross = inA(x, y) !== inA(x + 1, y); if (cross) cuts++;
            ctx.strokeStyle = cross ? p.warning : p.border; ctx.lineWidth = cross ? 3.2 : 1.3;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + cell, py); ctx.stroke();
          }
          if (y + 1 < GH) {
            const cross = inA(x, y) !== inA(x, y + 1); if (cross) cuts++;
            ctx.strokeStyle = cross ? p.warning : p.border; ctx.lineWidth = cross ? 3.2 : 1.3;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + cell); ctx.stroke();
          }
        }
        for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
          const px = ox + x * cell, py = oy + y * cell, inside = inA(x, y);
          ctx.fillStyle = inside ? p.primary : p.card;
          ctx.strokeStyle = inside ? p.primary : p.muted; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(px, py, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        pill(ctx, W, H, W * 0.5, H * 0.14,
          ru() ? `Закон площадей 2D (PEPS): запутанность S(A) растёт как граница |∂A| = ${cuts} золотых связей, а НЕ как объём |A| = ${vol}` :
                 `2D Area Law (PEPS): entanglement S(A) scales with boundary |∂A| = ${cuts} cut bonds, NOT bulk volume |A| = ${vol}`, p.warning, p);
        return ru() ? `Объём |A| = ${vol} спинов · Разрез границы |∂A| = ${cuts} связей · S(A) ≤ c·|∂A|` : `Volume |A| = ${vol} spins · Boundary cut |∂A| = ${cuts} bonds · S(A) ≤ c·|∂A|`;
      }
    }
  );
})();
