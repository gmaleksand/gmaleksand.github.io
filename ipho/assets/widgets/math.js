/* Симулации към „Инструменти“ (глави 1–3) */
(function () {
  const D = KIT.define, f = KIT.fmt;

  D("conic", (w) => {
    w.slider({ key: "e", label: "Ексцентрицитет e", min: 0, max: 2, step: 0.01, value: 0.6 });
    w.slider({ key: "p", label: "Параметър p", min: 0.4, max: 2, step: 0.01, value: 1 });
    const P = w.plot({ x: [-6, 4], y: [-3, 3], equal: true, h: 340, xlabel: "x", ylabel: "y", label: "Конично сечение с фокус в началото" });
    const out = w.readout(["Крива", "a", "b", "Най-близо до фокуса"]);
    w.draw(() => {
      const { e, p } = w.s, pts = [];
      for (let i = 0; i <= 720; i++) {
        const t = i * Math.PI / 360, d = 1 + e * Math.cos(t);
        pts.push(d > 0.02 ? [p * Math.cos(t) / d, p * Math.sin(t) / d] : null);
      }
      P.line(pts, { c: "c1", w: 2.5 });
      if (e > 0.02) P.line([[p / e, -10], [p / e, 10]], { c: "muted", dash: [5, 5], w: 1 });
      P.dot([0, 0], { c: "c2", r: 7 }); P.text([0, 0], "F", { dx: 10, dy: 14 });
      if (e < 0.98 && e > 0.02) { const F2 = -2 * e * p / (1 - e * e); P.dot([F2, 0], { c: "c2", ring: true }); }
      const par = Math.abs(e - 1) < 0.005, a = p / Math.abs(1 - e * e), b = p / Math.sqrt(Math.abs(1 - e * e));
      out([e < 0.005 ? "окръжност" : par ? "парабола" : e < 1 ? "елипса" : "хипербола", par ? "–" : f(a), par ? "–" : f(b), f(p / (1 + e))]);
    });
  });

  D("cmul", (w) => {
    let a = [1.4, 0.6], b = [0.6, 1.1];
    const P = w.plot({ x: [-3, 3], y: [-2, 3], equal: true, h: 340, xlabel: "Re z", ylabel: "Im z", label: "Умножение на комплексни числа" });
    P.drag({ get: () => a, set: (q) => { a = q; } }).drag({ get: () => b, set: (q) => { b = q; } });
    const out = w.readout(["z₁", "z₂", "z₁z₂"]);
    const pol = (z) => f(Math.hypot(z[0], z[1])) + " ∠ " + f(Math.atan2(z[1], z[0]) * 180 / Math.PI, 0) + "°";
    w.draw(() => {
      const c = [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
      P.circle([0, 0], 1, { c: "muted", w: 1, dash: [4, 4] });
      [[a, "c1", "z₁"], [b, "c2", "z₂"], [c, "c3", "z₁z₂"]].forEach(([z, k, t], i) => {
        P.arrow([0, 0], z, { c: k, w: 2.5 });
        if (i < 2) P.dot(z, { c: k, r: 7 });
        P.text(z, t, { c: k, dx: 12, dy: -12, bold: true });
      });
      out([pol(a), pol(b), pol(c)]);
    });
  });

  const fact = (n) => n < 2 ? 1 : n * fact(n - 1);
  const TF = {
    sin: ["sin x", Math.sin, (n) => n % 2 ? (n % 4 === 1 ? 1 : -1) / fact(n) : 0],
    cos: ["cos x", Math.cos, (n) => n % 2 ? 0 : (n % 4 === 0 ? 1 : -1) / fact(n)],
    exp: ["eˣ", Math.exp, (n) => 1 / fact(n)],
    ln: ["ln(1 + x)", (x) => x > -1 ? Math.log(1 + x) : NaN, (n) => n ? (n % 2 ? 1 : -1) / n : 0],
    sqrt: ["√(1 + x)", (x) => x >= -1 ? Math.sqrt(1 + x) : NaN, (n) => { let c = 1; for (let i = 0; i < n; i++) c *= (0.5 - i) / (i + 1); return c; }]
  };
  D("taylor", (w, p) => {
    w.select({ key: "f", label: "Функция", options: Object.keys(TF).map((k) => [k, TF[k][0]]), value: p.f });
    w.slider({ key: "n", label: "Степен", min: 0, max: 9, step: 1, value: 1, digits: 0 });
    let x = 1;
    const P = w.plot({ x: [-4, 4], y: [-2.5, 3], h: 320, xlabel: "x", label: "Функция и полином на Тейлър" });
    const poly = (t) => { let s = 0; for (let i = 0; i <= w.s.n; i++) s += TF[w.s.f][2](i) * Math.pow(t, i); return s; };
    P.drag({ get: () => [x, poly(x)], set: (q) => { x = Math.max(-3.9, Math.min(3.9, q[0])); } });
    const out = w.readout(["x", "Точно", "Полином", "Относителна грешка"]);
    w.draw(() => {
      const g = TF[w.s.f][1];
      P.fn(g, { c: "c1", w: 3 }); P.fn(poly, { c: "c2", w: 2, dash: [7, 5] });
      P.line([[x, g(x)], [x, poly(x)]], { c: "c4", w: 2 });
      P.dot([x, g(x)], { c: "c1" }); P.dot([x, poly(x)], { c: "c2", r: 7 });
      P.text([-3.9, 2.75], "── точно", { c: "c1" }); P.text([-3.9, 2.3], "- - полином", { c: "c2" });
      const e = g(x), q = poly(x);
      out([f(x), f(e, 4), f(q, 4), Math.abs(e) > 1e-9 ? f(Math.abs(q / e - 1) * 100, 2) + " %" : "–"]);
    });
  });

  D("trapz", (w) => {
    w.slider({ key: "n", label: "Брой трапеци", min: 1, max: 20, step: 1, value: 3, digits: 0 });
    const P = w.plot({ x: [0, 4.5], y: [0, 2.6], h: 300, xlabel: "V, L", ylabel: "p, 10⁵ Pa", label: "Лице под изотерма" });
    const out = w.readout(["Трапеци", "Точно", "Грешка"]), g = (v) => 2 / v;
    w.draw(() => {
      const n = w.s.n, h = 3 / n; let S = 0;
      for (let i = 0; i < n; i++) {
        const a = 1 + i * h, b = a + h; S += h * (g(a) + g(b)) / 2;
        P.line([[a, 0], [a, g(a)], [b, g(b)], [b, 0]], { c: "c2", w: 1.5, fill: "c2", close: true });
      }
      P.fn(g, { c: "c1", w: 3, from: 0.77 });
      const ex = 2 * Math.log(4);
      out([f(S * 100, 1) + " J", f(ex * 100, 1) + " J", f((S / ex - 1) * 100, 2) + " %"]);
    });
  });

  D("pendulum-amp", (w) => {
    let y, th0, t, trace;
    w.slider({ key: "a", label: "Начален ъгъл", min: 5, max: 170, step: 1, value: 60, unit: "°", digits: 0 });
    w.resetOnChange = true;
    const init = () => { th0 = w.s.a * Math.PI / 180; y = [th0, 0]; t = 0; trace = []; };
    w.reset(init); init();
    const A = w.plot({ x: [-1.3, 1.3], y: [-1.25, 1.1], equal: true, axes: false, h: 240, label: "Две махала" });
    const G = w.plot({ x: [0, 12], y: [-60, 60], h: 200, xlabel: "t √(g/l)", ylabel: "ъгъл, °", label: "Ъгъл във времето" });
    const out = w.readout(["Точен период", "2π√(l/g)", "Разлика"]);
    const agm = (a, b) => { for (let i = 0; i < 20; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return a; };
    w.animate((dt) => {
      const n = 4; for (let i = 0; i < n; i++) y = KIT.rk4((_, u) => [u[1], -Math.sin(u[0])], 0, y, dt * 1.6 / n);
      t += dt * 1.6; trace.push([t, y[0] * 180 / Math.PI]); if (t > 40) init();
    });
    w.draw(() => {
      const lin = th0 * Math.cos(t);
      [[lin, "c2"], [y[0], "c1"]].forEach(([q, c]) => { const b = [Math.sin(q), -Math.cos(q)]; A.line([[0, 0], b], { c, w: 2 }); A.dot(b, { c, r: 10 }); });
      A.dot([0, 0], { c: "ink", r: 4 });
      A.text([-1.25, 0.95], "точно", { c: "c1", bold: true }); A.text([-1.25, 0.78], "малки ъгли", { c: "c2", bold: true });
      const s = Math.max(0, t - 11); G.setX([s, s + 12]); G.setY([-w.s.a * 1.1, w.s.a * 1.1]); G.clear();
      G.fn((q) => q >= 0 && q <= t ? w.s.a * Math.cos(q) : NaN, { c: "c2", w: 1.5 }); G.line(trace, { c: "c1", w: 2.5 });
      const r = 1 / agm(1, Math.cos(th0 / 2));
      out([f(2 * Math.PI * r, 3) + " √(l/g)", f(2 * Math.PI, 3) + " √(l/g)", f((r - 1) * 100, 1) + " %"]);
    });
  });
})();
