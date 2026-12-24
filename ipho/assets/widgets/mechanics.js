/* Симулации към „Механика“ (глави 4–10) */
(function () {
  const D = KIT.define, f = KIT.fmt, G = 9.81, RAD = Math.PI / 180;

  /* 4.2 — двата ъгъла и параболата на безопасност */
  D("projectile", (w) => {
    w.slider({ key: "v", label: "Скорост v₀", min: 10, max: 30, step: 0.1, value: 20, unit: "m/s", digits: 1 });
    let T = [25, 6], t = 0;
    const P = w.plot({ x: [-3, 62], y: [-2, 32], equal: true, h: 330, xlabel: "x, m", ylabel: "y, m", label: "Траектории към избрана цел" });
    P.drag({ get: () => T, set: (q) => { T = [Math.max(1, Math.min(60, q[0])), Math.max(0, Math.min(30, q[1]))]; } });
    const out = w.readout(["Ъгли", "Времена", "Най-малка скорост до целта"]);
    const sol = () => {
      const v2 = w.s.v * w.s.v, [x, y] = T, d = v2 * v2 - G * (G * x * x + 2 * y * v2);
      return d < 0 ? [] : [1, -1].map((s) => Math.atan((v2 + s * Math.sqrt(d)) / (G * x)));
    };
    w.animate((dt) => { t += dt; });
    w.draw(() => {
      const v = w.s.v, as = sol(), tt = as.map((a) => T[0] / (v * Math.cos(a))), M = Math.max(...tt, 1) + 0.8;
      if (t > M) t = 0;
      P.line([[-10, 0], [80, 0]], { c: "ink", w: 1.5 });
      P.fn((x) => v * v / (2 * G) - G * x * x / (2 * v * v), { c: "muted", dash: [6, 5], w: 1.5, from: 0 });
      as.forEach((a, i) => {
        const c = i ? "c3" : "c1", p = (q) => [v * Math.cos(a) * q, v * Math.sin(a) * q - G * q * q / 2], te = 2 * v * Math.sin(a) / G;
        P.line(Array.from({ length: 81 }, (_, k) => p(te * k / 80)), { c, w: 2.5 });
        P.dot(p(Math.min(t, tt[i])), { c, r: 6 });
      });
      P.dot(T, { c: "c2", r: 8 }); P.text(T, as.length ? "цел" : "извън обсега", { c: "c2", dx: 13, dy: -11, bold: true });
      out([as.length ? as.map((a) => f(a / RAD, 1) + "°").join(" и ") : "няма", as.length ? tt.map((q) => f(q, 2) + " s").join(" и ") : "–", f(Math.sqrt(G * (T[1] + Math.hypot(...T))), 1) + " m/s"]);
    });
  });

  /* 4.5 — търкаляне и мигновен център; R = 1, v = 1 */
  D("rolling", (w) => {
    w.slider({ key: "r", label: "Разстояние r / R", min: 0, max: 1.5, step: 0.01, value: 1 });
    let q = 0.9;
    const P = w.plot({ x: [-1.8, 11.2], y: [-0.9, 2.8], equal: true, axes: false, h: 250, label: "Колело, търкалящо се без хлъзгане" });
    const out = w.readout(["Скорост на P", "ω · разстояние до O"]);
    const pt = (a, r) => [a - r * Math.sin(a), 1 - r * Math.cos(a)];
    w.animate((dt) => { q += dt * 1.3; if (q > 9.6) q = 0; });
    w.draw(() => {
      const r = w.s.r, p = pt(q, r), v = [1 - r * Math.cos(q), r * Math.sin(q)], O = [q, 0];
      P.line([[-20, 0], [30, 0]], { c: "ink", w: 1.5 });
      P.line(Array.from({ length: 300 }, (_, i) => pt(-1 + i * 11.5 / 299, r)), { c: "muted", w: 1.5, dash: [5, 4] });
      P.circle([q, 1], 1, { c: "c1", w: 2.5, fill: "c1", fa: 0.08 });
      for (let k = 0; k < 6; k++) { const a = q + k * Math.PI / 3; P.line([[q, 1], [q - Math.sin(a), 1 - Math.cos(a)]], { c: "c1", w: 1, a: 0.4 }); }
      P.line([O, p], { c: "c3", w: 2 });
      P.arrow([q, 1], [q + 1, 1], { c: "c1", w: 2 });
      P.arrow(p, [p[0] + v[0], p[1] + v[1]], { c: "c2", w: 2.5 });
      P.dot([q, 1], { c: "c1", r: 4 }); P.dot(O, { c: "c3", r: 6 }); P.dot(p, { c: "c2", r: 6 });
      P.text(O, "O", { c: "c3", dy: 16, align: "center", bold: true }); P.text(p, "P", { c: "c2", dx: -18, dy: -6, bold: true });
      out([f(Math.hypot(...v)) + " v", f(Math.hypot(p[0] - O[0], p[1])) + " v"]);
    });
  });

  /* обща рисунка: блок върху наклонена равнина; връща преобразуването (по наклона, по нормалата) → (x, y) */
  const slope = (P, a, L) => {
    const c = Math.cos(a), s = Math.sin(a);
    P.line([[0, 0], [L * c, 0], [L * c, L * s]], { c: "ink", w: 1.5, fill: "muted", fa: 0.12, close: true });
    return (u, n) => [u * c - n * s, u * s + n * c];
  };

  /* 5.3 — интервал на равновесие; mg = 10 N */
  D("incline", (w) => {
    w.slider({ key: "a", label: "Наклон α", min: 0, max: 60, step: 1, value: 30, unit: "°", digits: 0 });
    w.slider({ key: "mu", label: "Триене μ", min: 0, max: 1, step: 0.01, value: 0.3 });
    w.slider({ key: "F", label: "Сила F", min: 0, max: 15, step: 0.1, value: 4, unit: "N", digits: 1 });
    const P = w.plot({ x: [-0.6, 7], y: [-0.7, 6], equal: true, axes: false, h: 300, label: "Блок върху наклонена равнина" });
    const B = w.plot({ x: [-1, 16], y: [-11.5, 11.5], h: 190, xlabel: "F, N", ylabel: "триене нагоре по равнината, N", label: "Триене като функция на силата" });
    const out = w.readout(["Триене", "Състояние", "Равновесие при F"]);
    w.draw(() => {
      const a = w.s.a * RAD, W = 10, par = W * Math.sin(a), N = W * Math.cos(a), m = w.s.mu * N, fr = (F) => Math.max(-m, Math.min(m, par - F)), F = w.s.F, q = fr(F);
      const r = F - par + q, T = slope(P, a, 6.4), k = 0.17;
      P.line([T(2.6, 0), T(4, 0), T(4, 1), T(2.6, 1)], { c: "c1", fill: "c1", close: true });
      const C = T(3.3, 0.5), go = (p, u, n, c, t, dx) => { const e = T(p[0] + u * k, p[1] + n * k); P.arrow(T(...p), e, { c, w: 2.5 }); if (Math.hypot(u, n) > 0.6) P.text(e, t, { c, dx: dx || 8, dy: -8, bold: true }); };
      P.arrow(C, [C[0], C[1] - W * k], { c: "ink", w: 2.5 }); P.text([C[0], C[1] - W * k], "mg", { dx: 8, bold: true });
      go([3.3, 0.5], 0, N, "c3", "N"); go([4, 0.5], F, 0, "c2", "F"); go([q > 0 ? 4 : 2.6, 0], q, 0, "c4", "f", 10);
      B.rect([Math.max(0, par - m), -12], [Math.max(0, par + m), 12], { fill: "c3", fa: 0.12 });
      B.fn(fr, { from: 0, c: "c4", w: 2.5 }); B.dot([F, q], { c: "c2", r: 6 });
      out([f(Math.abs(q), 1) + " N " + (Math.abs(q) < 0.05 ? "" : q > 0 ? "нагоре" : "надолу"), Math.abs(r) < 1e-9 ? "в покой" : r > 0 ? "ускорява нагоре" : "ускорява надолу", (par + m < 0 ? "–" : "от " + f(Math.max(0, par - m), 1) + " до " + f(par + m, 1) + " N")]);
    });
  });

  /* 5.8 — топче върху въртящ се обръч; k = ω²R/g */
  D("hoop", (w) => {
    let y, spin = 0;
    w.slider({ key: "k", label: "ω²R/g", min: 0, max: 4, step: 0.01, value: 1.8 });
    const P = w.plot({ x: [-1.6, 1.6], y: [-1.25, 1.25], equal: true, axes: false, h: 250, label: "Обръч с топче" });
    const U = w.plot({ x: [-180, 180], y: [-1.2, 2.3], h: 200, xlabel: "θ, °", ylabel: "U / mgR", label: "Ефективна потенциална енергия" });
    const out = w.readout(["Устойчиво равновесие", "Ъгъл на топчето"]);
    const u = (q, k) => 1 - Math.cos(q) - k * Math.sin(q) ** 2 / 2, init = () => { y = [0.15, 0]; };
    init();
    w.animate((dt) => {
      const k = w.s.k; spin += dt * Math.sqrt(k) * 2;
      for (let i = 0; i < 3; i++) y = KIT.rk4((_, s) => [s[1], -Math.sin(s[0]) * (1 - k * Math.cos(s[0])) - 0.35 * s[1]], 0, y, dt * 2.5 / 3);
      y[0] = Math.atan2(Math.sin(y[0]), Math.cos(y[0]));
    });
    w.button("Бутни топчето", () => { y[1] += 1.2; });
    w.draw(() => {
      const k = w.s.k, c = Math.cos(spin), q = y[0];
      P.line([[0, -1.25], [0, 1.25]], { c: "muted", dash: [6, 5], w: 1.2 });
      P.line(Array.from({ length: 91 }, (_, i) => [Math.sin(i * 4 * RAD) * c, -Math.cos(i * 4 * RAD)]), { c: "c1", w: 3 });
      const b = [Math.sin(q) * c, -Math.cos(q)]; P.dot(b, { c: "c2", r: 9 });
      U.fn((d) => u(d * RAD, k), { c: "c1", w: 2.5 }); U.dot([q / RAD, u(q, k)], { c: "c2", r: 7 });
      out([k <= 1 ? "дъното, θ = 0" : "θ = ±" + f(Math.acos(1 / k) / RAD, 0) + "°", f(q / RAD, 0) + "°"]);
    });
  });

  /* 6.4 — двойна яма U = x⁴/4 − x²/2·1,2 + наклон */
  D("potential", (w) => {
    let y = [-1.9, 0], tr = [];
    w.slider({ key: "g", label: "Наклон на релефа", min: -0.4, max: 0.4, step: 0.01, value: 0.1 });
    w.slider({ key: "b", label: "Затихване", min: 0, max: 0.5, step: 0.01, value: 0 });
    const U = (x) => x ** 4 / 4 - x * x + w.s.g * x, dU = (x) => x ** 3 - 2 * x + w.s.g;
    const P = w.plot({ x: [-2.5, 2.5], y: [-1.9, 2.4], h: 250, xlabel: "x", ylabel: "U, E", label: "Потенциална енергия" });
    const F = w.plot({ x: [-2.5, 2.5], y: [-2.8, 2.8], h: 190, xlabel: "x", ylabel: "v", label: "Фазова картина" });
    P.drag({ get: () => [y[0], U(y[0])], set: (q) => { y = [Math.max(-2.4, Math.min(2.4, q[0])), 0]; tr = []; } });
    const out = w.readout(["Кинетична", "Потенциална", "Пълна енергия"]);
    w.animate((dt) => {
      for (let i = 0; i < 4; i++) y = KIT.rk4((_, s) => [s[1], -dU(s[0]) - w.s.b * s[1]], 0, y, dt * 1.5 / 4);
      tr.push([y[0], y[1]]); if (tr.length > 900) tr.shift();
    });
    w.draw(() => {
      const [x, v] = y, E = v * v / 2 + U(x);
      P.fn(U, { c: "c1", w: 3 }); P.line([[-9, E], [9, E]], { c: "c3", w: 1.8, dash: [7, 5] });
      P.line([[x, U(x)], [x, E]], { c: "c2", w: 4 });
      P.dot([x, U(x)], { c: "c2", r: 9 }); P.text([-2.45, E], "E", { c: "c3", dy: -11, bold: true });
      if (E - U(x) > 0.3) P.text([x, (E + U(x)) / 2], "½mv²", { c: "c2", dx: 9 });
      F.line(tr, { c: "c1", w: 1.8 }); F.dot([x, v], { c: "c2", r: 6 });
      out([f(v * v / 2), f(U(x)), f(E)]);
    });
  });

  /* 6.6 — челен удар */
  D("collision", (w) => {
    let x1, x2, hit;
    w.slider({ key: "m", label: "m₁/m₂", min: 0.1, max: 10, value: 2, log: true, digits: 2 });
    w.slider({ key: "e", label: "Възстановяване e", min: 0, max: 1, step: 0.01, value: 1 });
    w.slider({ key: "v2", label: "v₂ (v₁ = 1)", min: -1, max: 0.8, step: 0.01, value: 0 });
    w.resetOnChange = true;
    const hw = (m) => 0.32 * Math.cbrt(m), init = () => { x1 = -3; x2 = 0.6; hit = false; };
    w.reset(init); init();
    const P = w.plot({ x: [-5, 6], y: [-0.55, 1.7], axes: false, h: 170, label: "Колички на релса" });
    const out = w.readout(["v₁", "v₂", "Център на масите", "Загубена енергия"]);
    const vel = () => {
      const { m, e, v2 } = w.s, vc = (m + v2) / (m + 1);
      return { vc, a: hit ? vc - e * (1 - vc) : 1, b: hit ? vc - e * (v2 - vc) : v2 };
    };
    w.animate((dt) => {
      const v = vel(), d = hw(w.s.m) + hw(1); x1 += v.a * dt * 1.6; x2 += v.b * dt * 1.6;
      if (!hit && x2 - x1 <= d) { hit = true; const o = d - (x2 - x1); x1 -= o / 2; x2 += o / 2; }
      if (x1 > 7 || x2 < -6 || x1 < -7 || x2 > 8) init();
    });
    w.draw(() => {
      const v = vel(), { m, e, v2 } = w.s, xc = (m * x1 + x2) / (m + 1);
      P.line([[-20, 0], [20, 0]], { c: "ink", w: 1.5 });
      [[x1, m, "c1", v.a, "m₁"], [x2, 1, "c2", v.b, "m₂"]].forEach(([x, mm, c, u, t]) => {
        const h = hw(mm); P.rect([x - h, 0], [x + h, 2 * h * 0.75], { fill: c, c, fa: 0.3 }); P.text([x, h * 0.75], t, { align: "center", bold: true });
        P.arrow([x, 1.25], [x + u * 1.2, 1.25], { c, w: 2.5 });
      });
      P.dot([xc, 0], { c: "c3", r: 6 }); P.text([xc, 0], "C", { c: "c3", dy: 14, align: "center", bold: true });
      const E0 = m / 2 + v2 * v2 / 2, Q = 0.5 * m / (m + 1) * (1 - v2) ** 2 * (1 - e * e);
      out([f(v.a), f(v.b), f(v.vc), f(hit ? Q / E0 * 100 : 0, 0) + " %"]);
    });
  });

  /* 7.3 — хлъзгане или преобръщане; височина h = 1 */
  D("tip", (w) => {
    w.slider({ key: "a", label: "Наклон α", min: 0, max: 60, step: 0.5, value: 15, unit: "°", digits: 1 });
    w.slider({ key: "b", label: "Ширина b / h", min: 0.2, max: 1.5, step: 0.01, value: 0.5 });
    w.slider({ key: "mu", label: "Триене μ", min: 0.05, max: 1.5, step: 0.01, value: 0.6 });
    const P = w.plot({ x: [-0.3, 4.4], y: [-0.5, 3.6], equal: true, axes: false, h: 320, label: "Блок върху наклонена равнина" });
    const out = w.readout(["Хлъзга се при", "Преобръща се при", "Състояние"]);
    w.draw(() => {
      const a = w.s.a * RAD, b = w.s.b, t = Math.tan(a), T = slope(P, a, 4), u0 = 2.2, s = t > w.s.mu, r = t > b, sh = Math.min(b / 2, t / 2);
      P.line([T(u0 - b / 2, 0), T(u0 + b / 2, 0), T(u0 + b / 2, 1), T(u0 - b / 2, 1)], { c: "c1", fill: "c1", close: true });
      const C = T(u0, 0.5), K = T(u0 - sh, 0);
      P.line([C, [C[0], C[1] - 2]], { c: "c2", dash: [5, 4], w: 1.3 });
      P.arrow(C, [C[0], C[1] - 0.95], { c: "c2", w: 2.5 }); P.text([C[0], C[1] - 0.95], "mg", { c: "c2", dx: 9, bold: true });
      P.arrow(K, T(u0 - sh, 0.8 * Math.cos(a)), { c: "c3", w: 2.5 }); P.text(T(u0 - sh, 0.8 * Math.cos(a)), "N", { c: "c3", dx: -18, dy: -6, bold: true });
      P.dot(C, { c: "c2", r: 5 }); P.dot(K, { c: "c3", r: 6 });
      out([f(Math.atan(w.s.mu) / RAD, 1) + "°", f(Math.atan(b) / RAD, 1) + "°", s && r ? (w.s.mu < b ? "хлъзна се първо" : "преобърна се първо") : s ? "хлъзга се" : r ? "преобръща се" : "в покой"]);
    });
  });

  /* 7.4 — дъска върху цилиндър, R = 1 */
  D("balance", (w) => {
    w.slider({ key: "h", label: "Дебелина h / R", min: 0.2, max: 3.5, step: 0.01, value: 0.8 });
    w.slider({ key: "q", label: "Наклон θ", min: -30, max: 30, step: 0.5, value: 12, unit: "°", digits: 1 });
    const P = w.plot({ x: [-3, 3], y: [-1.1, 4], equal: true, axes: false, h: 290, label: "Дъска върху цилиндър" });
    const Z = w.plot({ x: [-30, 30], y: [-0.12, 0.12], h: 180, xlabel: "θ, °", ylabel: "z(θ) − z(0), в R", label: "Височина на центъра на масите" });
    const out = w.readout(["Равновесието при θ = 0"]), z = (t, h) => (1 + h / 2) * Math.cos(t) + t * Math.sin(t) - 1 - h / 2;
    w.draw(() => {
      const h = w.s.h, t = w.s.q * RAD, n = [Math.sin(t), Math.cos(t)], u = [Math.cos(t), -Math.sin(t)], c = n;
      const at = (a, b) => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b], m = -t, L = 1.7;
      P.circle([0, 0], 1, { c: "ink", fill: "muted", fa: 0.15 });
      P.line([at(m - L, 0), at(m + L, 0), at(m + L, h), at(m - L, h)], { c: "c1", fill: "c1", close: true });
      const C = at(m, h / 2); P.line([[C[0], C[1]], [C[0], -2]], { c: "c2", w: 1.3, dash: [5, 4] });
      P.dot(C, { c: "c2", r: 7 }); P.dot(c, { c: "c3", r: 6 }); P.text(C, "C", { c: "c2", dx: 11, dy: -8, bold: true });
      Z.fn((d) => z(d * RAD, h), { c: "c1", w: 2.5 }); Z.dot([w.s.q, z(t, h)], { c: "c2", r: 6 });
      out([Math.abs(h - 2) < 0.005 ? "граничен случай" : h < 2 ? "устойчиво" : "неустойчиво"]);
    });
  });

  /* 8.4 — състезание; g = 9,81, L = 2 m */
  D("rollrace", (w) => {
    const B = [["кълбо", 2 / 5, "c1"], ["диск", 1 / 2, "c2"], ["сфера", 2 / 3, "c3"], ["пръстен", 1, "c4"]], L = 2, r = 0.075;
    let t = 0;
    w.slider({ key: "a", label: "Наклон α", min: 5, max: 50, step: 1, value: 20, unit: "°", digits: 0 });
    w.slider({ key: "mu", label: "Триене μ", min: 0, max: 0.8, step: 0.01, value: 0.4 });
    w.resetOnChange = true; w.reset(() => { t = 0; });
    const P = w.plot({ x: [0, 2.3], y: [-0.55, 0.62], axes: false, equal: true, h: 300, label: "Четири тела по наклонена равнина, поглед отгоре" });
    const out = w.readout(B.map((b) => b[0]));
    const mot = (b) => { const s = Math.sin(w.s.a * RAD), c = Math.cos(w.s.a * RAD), need = b / (1 + b) * s / c, sl = w.s.mu < need; return { sl, a: sl ? G * (s - w.s.mu * c) : G * s / (1 + b), e: sl ? w.s.mu * G * c / b : G * s / (1 + b) }; };
    w.animate((dt) => { t += dt * 0.6; if (t > Math.sqrt(2 * L / mot(1).a) + 0.8) t = 0; });
    w.draw(() => {
      P.line([[0.12, -0.5], [0.12, 0.6]], { c: "muted", w: 1.5 }); P.line([[0.12 + L, -0.5], [0.12 + L, 0.6]], { c: "ink", w: 2.5 });
      B.forEach(([n, b, c], i) => {
        const m = mot(b), T = Math.sqrt(2 * L / m.a), q = Math.min(t, T), x = 0.12 + m.a * q * q / 2, y = 0.42 - i * 0.28, ph = m.e * q * q / 2 / r;
        P.line([[0.12, y - r], [0.12 + L, y - r]], { c: "grid", w: 1 });
        P.circle([x, y], r, { c, w: b === 1 ? 5 : 2.5, fill: b === 1 || b > 0.6 ? undefined : c, fa: 0.3 });
        P.line([[x, y], [x + r * Math.sin(ph), y + r * Math.cos(ph)]], { c, w: 2 });
        P.text([0.0, y], n + (m.sl ? " (хлъзга се)" : ""), { c, dx: 26, dy: -26, size: 12 });
      });
      out(B.map(([, b]) => f(Math.sqrt(2 * L / mot(b).a), 2) + " s"));
    });
  });

  /* 8.5 — хлъзгане → търкаляне на кълбо, R = 0,1 m */
  D("slide", (w) => {
    const R = 0.1; let t = 0;
    w.slider({ key: "o", label: "ω₀R", min: -8, max: 4, step: 0.1, value: 0, unit: "m/s", digits: 1 });
    w.slider({ key: "mu", label: "Триене μ", min: 0.05, max: 0.6, step: 0.01, value: 0.2 });
    w.resetOnChange = true; w.reset(() => { t = 0; });
    const v0 = 2, st = (q) => {
      const { o, mu } = w.s, s = Math.sign(v0 - o), te = Math.abs(v0 - o) * 2 / (7 * mu * G), k = Math.min(q, te), v = v0 - s * mu * G * k, u = o + s * 2.5 * mu * G * k, d = q - k;
      return { v, u, te, x: v0 * k - s * mu * G * k * k / 2 + v * d, ph: (o * k + s * 1.25 * mu * G * k * k + u * d) / R };
    };
    const P = w.plot({ x: [-0.4, 3.6], y: [-0.08, 0.4], equal: true, axes: false, h: 110, label: "Топка върху под" });
    const V = w.plot({ x: [0, 3], y: [-6, 4], h: 230, xlabel: "t, s", ylabel: "m/s", label: "Скорости във времето" });
    const out = w.readout(["Край на хлъзгането", "Крайна скорост", "(5v₀ + 2ω₀R)/7"]);
    const lim = () => Math.max(1.6 * st(9).te, 1.5);
    w.animate((dt) => { t += dt; if (t > lim() + 0.6) t = 0; });
    w.draw(() => {
      const M = lim(), q = Math.min(t, M), s = st(q); let mx = 0;
      for (let i = 0; i <= 40; i++) mx = Math.max(mx, st(M * i / 40).x);
      const lo = Math.min(-0.4, st(M).x - 0.3); P.setX([lo, Math.max(mx + 0.4, lo + 3)]); P.clear();
      P.line([[-99, 0], [99, 0]], { c: "ink", w: 1.5 });
      P.circle([s.x, R], R, { c: "c1", w: 2.5, fill: "c1" }); P.line([[s.x, R], [s.x + R * Math.sin(s.ph), R + R * Math.cos(s.ph)]], { c: "c1", w: 2.5 });
      V.setX([0, M]); V.setY([Math.min(-0.5, w.s.o - 0.5), Math.max(2.5, w.s.o + 0.5)]); V.clear();
      V.fn((x) => st(x).v, { c: "c1", w: 2.5 }); V.fn((x) => st(x).u, { c: "c2", w: 2.5 });
      V.line([[q, -20], [q, 20]], { c: "muted", w: 1, dash: [4, 4] });
      V.text([0, v0], "v", { c: "c1", dx: 10, dy: -10, bold: true }); V.text([0, w.s.o], "ωR", { c: "c2", dx: 10, dy: w.s.o > v0 ? 14 : -12, bold: true });
      out([f(s.te) + " s", f(st(99).v) + " m/s", f((5 * v0 + 2 * w.s.o) / 7) + " m/s"]);
    });
  });

  /* 9.5 — орбита; GM = 1, начална точка r = 1 */
  D("orbit", (w) => {
    let y, t, tr, sec, done;
    w.slider({ key: "v", label: "Скорост v / v₁", min: 0.4, max: 1.6, step: 0.01, value: 1.2 });
    w.slider({ key: "q", label: "Посока спрямо хоризонта", min: -60, max: 60, step: 1, value: 0, unit: "°", digits: 0 });
    w.resetOnChange = true;
    const P = w.plot({ x: [-3, 2], y: [-2, 2], equal: true, axes: false, h: 380, label: "Орбита около притеглящ център" });
    const out = w.readout(["Енергия", "a", "e", "Скорост", "Период / T₀"]);
    const el = () => { const { v, q } = w.s, E = v * v / 2 - 1, L = v * Math.cos(q * RAD); return { E, L, a: -1 / (2 * E), e: Math.sqrt(Math.max(0, 1 + 2 * E * L * L)) }; };
    const init = () => {
      const { v, q } = w.s; y = [1, 0, v * Math.sin(q * RAD), v * Math.cos(q * RAD)]; t = 0; tr = [[1, 0]]; sec = []; done = false;
      const o = el();
      if (o.E < -0.02) { const R = o.a * (1 + o.e); P.setX([-Math.max(1.3, R * 1.08), Math.max(1.3, R * 1.08)]); P.setY([-Math.max(1.3, Math.min(R, 2.6) * 1.05), Math.max(1.3, Math.min(R, 2.6) * 1.05)]); }
      else { P.setX([-6, 3]); P.setY([-2, 6]); }
    };
    w.reset(init); init();
    const acc = (_, s) => { const r3 = Math.hypot(s[0], s[1]) ** 3; return [s[2], s[3], -s[0] / r3, -s[1] / r3]; };
    w.animate((dt) => {
      const o = el(), per = o.E < -0.02 ? 2 * Math.PI * o.a ** 1.5 : 30, total = per / (o.E < -0.02 ? Math.min(14, 5 + per / 6) : 12);
      let left = dt * total;
      while (left > 1e-9) {
        const r = Math.hypot(y[0], y[1]), h = Math.min(left, 0.02 * r ** 1.5); y = KIT.rk4(acc, 0, y, h); t += h; left -= h;
        if (t < per * 1.01 || o.E >= -0.02) tr.push([y[0], y[1]]);
        const k = Math.floor(t / per * 12), g = k % 2 === 0 && k < 12 && o.E < -0.02; if (g) { (sec[k / 2] = sec[k / 2] || []).push([y[0], y[1]]); }
      }
      if (o.E >= -0.02 && Math.hypot(y[0], y[1]) > 12) init();
    });
    w.draw(() => {
      const o = el(), r = Math.hypot(y[0], y[1]);
      sec.forEach((s, i) => s && P.line([[0, 0], ...s], { w: 0, fill: i % 2 ? "c3" : "c5", fa: 0.25, close: true }));
      P.circle([0, 0], 1, { c: "muted", w: 1, dash: [4, 5] });
      P.line(tr, { c: "c1", w: 2.5 }); P.dot([0, 0], { c: "c2", r: 10 });
      P.arrow([1, 0], [1 + 0.5 * w.s.v * Math.sin(w.s.q * RAD), 0.5 * w.s.v * Math.cos(w.s.q * RAD)], { c: "c4", w: 2.5 });
      P.dot([y[0], y[1]], { c: "c1", r: 7 });
      const b = o.E < -1e-6;
      out([f(o.E, 3) + " GMm/r₀", b ? f(o.a) + " r₀" : "–", f(o.e), f(Math.hypot(y[2], y[3])) + " v₁", b ? f(o.a ** 1.5) : "не се връща"]);
    });
  });

  /* 10.4 — струя от съд, H = 1 m */
  D("torricelli", (w) => {
    let y = 0.7;
    w.slider({ key: "H", label: "Ниво H", min: 0.4, max: 1.2, step: 0.01, value: 1, unit: "m" });
    const P = w.plot({ x: [-0.65, 1.35], y: [-0.12, 1.3], equal: true, axes: false, h: 330, label: "Струя от отвор в съд" });
    P.drag({ get: () => [0, Math.min(y, w.s.H)], set: (q) => { y = Math.max(0.02, Math.min(w.s.H - 0.01, q[1])); } });
    const out = w.readout(["Скорост", "Далечина", "Най-голяма възможна"]);
    const jet = (h, H, c, st) => { const X = 2 * Math.sqrt(h * (H - h)); P.line(Array.from({ length: 41 }, (_, i) => { const x = X * i / 40; return [x, h - x * x / (4 * (H - h))]; }), { c, ...st }); };
    w.draw(() => {
      const H = w.s.H, h = Math.min(y, H - 0.01);
      P.rect([-0.55, 0], [0, H], { fill: "c6", fa: 0.3 }); P.line([[-0.55, 1.28], [-0.55, 0], [0, 0], [0, 1.28]], { c: "ink", w: 2.5 }); P.line([[-3, 0], [3, 0]], { c: "ink", w: 1.5 });
      jet(H - h, H, "muted", { w: 1.5, dash: [5, 5] }); jet(H / 2, H, "c3", { w: 1.5, dash: [5, 5] }); jet(h, H, "c1", { w: 4 });
      P.dot([0, h], { c: "c2", r: 7 }); P.text([-0.03, h], "влачи отвора", { align: "right", dx: -8, size: 12 });
      out([f(Math.sqrt(2 * G * (H - h))) + " m/s", f(2 * Math.sqrt(h * (H - h))) + " m", f(H) + " m (отвор на H/2)"]);
    });
  });

  /* 10.7 — два свързани мехура: бавно преливане, p ∝ 1/R, общият обем е запазен */
  D("bubbles", (w) => {
    let V1, V2, tr;
    w.slider({ key: "r", label: "Начален радиус вляво", min: 0.5, max: 1.5, step: 0.01, value: 0.95, unit: "cm" });
    w.resetOnChange = true;
    const init = () => { V1 = w.s.r ** 3; V2 = 1; tr = 0; }; w.reset(init); init();
    const P = w.plot({ x: [-3.6, 3.6], y: [-1.75, 1.75], equal: true, axes: false, h: 300, label: "Два сапунени мехура на обща тръбичка" });
    const out = w.readout(["Радиуси", "Свръхналягане вляво", "вдясно"]);
    w.animate((dt) => {
      if ((tr += dt) < 0.8) return;
      for (let i = 0; i < 10; i++) { const q = 0.9 * (1 / Math.cbrt(V1) - 1 / Math.cbrt(V2)) * dt / 10 * 2, m = Math.max(-(V2 - 0.004), Math.min(V1 - 0.004, q)); V1 -= m; V2 += m; }
    });
    w.draw(() => {
      const a = Math.cbrt(V1), b = Math.cbrt(V2), d = 0.35;
      P.rect([-d, -0.07], [d, 0.07], { c: "ink", fill: "muted" });
      P.circle([-d - a, 0], a, { c: "c1", w: 2.5, fill: "c1", fa: 0.12 }); P.circle([d + b, 0], b, { c: "c2", w: 2.5, fill: "c2", fa: 0.12 });
      if (Math.abs(a - b) > 0.01 && Math.min(a, b) > 0.17) { const s = a < b ? 1 : -1; P.arrow([-0.3 * s, 0.3], [0.3 * s, 0.3], { c: "c3", w: 2.5 }); P.text([0, 0.3], "въздух", { c: "c3", align: "center", dy: -14, size: 12 }); }
      const p = (r) => f(4 * 0.03 / (r / 100), 0) + " Pa";
      out([f(a) + " и " + f(b) + " cm", a < 0.17 ? "–" : p(a), b < 0.17 ? "–" : p(b)]);
    });
  });
})();
