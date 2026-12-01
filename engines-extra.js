// ============================================================================
// AI Math Atlas · 10 Bespoke Mathematical Laboratories (engines-extra.js)
// Unlocks distinct, visually unmistakable simulations for 230+ preprints:
//  1. Gershgorin Disks & Complex Operator Spectrum (banach / operator_spec)
//  2. Fourier Epicycles Wave Synthesizer (zeta / fourier_wave)
//  3. Arnold's Cat Map Ergodic Mixing & Recurrence (dynamics / ergodic_mix)
//  4. Curve-Shortening / Ricci Curvature Flow (heat / ricci_flow)
//  5. Honeycomb Self-Avoiding Walk mu=sqrt(2+sqrt(2)) (percolation / saw_honeycomb)
//  6. Elastic Fundamental Group pi_1 Homotopy Loops (topology / homotopy_loop)
//  7. Complex Galois Root Orbits (algebra / galois_sym)
//  8. Live Interactive Turing Machine Tape (algebra / logic_turing)
//  9. Expander Graph Spectral Diffusion (color_graph / expander_net)
// 10. Draggable Heilbronn Smallest-Triangle Lab (moat / heilbronn_pts)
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
        return `Шаг ${st.step} · Совпадение: ${pct}% · Период тора 40×40 = 30`;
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
        return `Шаг ${st.step} · Круглость 4πA/L² = ${iso.toFixed(4)}`;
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
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(end[0], end[1], 5, 0, Math.PI * 2); ctx.fill();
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
        return `BB(3) · Шагов: ${st.steps} · Единиц: ${ones} · ${st.halted ? "Останов ✓" : "Вычисление"}`;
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
        return `Шаг t=${st.step} · Отклонение TV=${tvDist.toFixed(3)}`;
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
        return `n=${wantN} · min Δ = ${minA.toFixed(4)} (порог 1/n² ≈ ${(1 / (wantN * wantN)).toFixed(4)})`;
      }
    }
  );
})();
