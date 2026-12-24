/* Симулации към „Електромагнетизъм“ (глави 11–18) */
(function () {
  const D = KIT.define, f = KIT.fmt, PI = Math.PI;

  /* силова линия на полето F от точка p; dir = ±1; спира при stop(p) */
  function fieldLine(F, p, dir, stop, h = 0.04, n = 1500) {
    const pts = [p.slice()];
    const u = (q) => { const e = F(q), m = Math.hypot(e[0], e[1]) || 1; return [dir * e[0] / m, dir * e[1] / m]; };
    for (let i = 0; i < n; i++) {
      const a = u(p), b = u([p[0] + a[0] * h / 2, p[1] + a[1] * h / 2]);
      p = [p[0] + b[0] * h, p[1] + b[1] * h]; pts.push(p);
      if (stop(p)) break;
    }
    return pts;
  }
  const point = (q, c) => (p) => { const x = p[0] - c[0], y = p[1] - c[1], r3 = Math.pow(x * x + y * y, 1.5) || 1e-9; return [q * x / r3, q * y / r3]; };
  const sum = (fs) => (p) => fs.reduce((s, g) => { const e = g(p); return [s[0] + e[0], s[1] + e[1]]; }, [0, 0]);
  /* линия със стрелка по средата */
  function drawLine(P, pts, c, back) {
    P.line(pts, { c, w: 1.4, a: 0.75 });
    const i = Math.min(Math.floor(pts.length / 2), 45);
    if (pts.length > 12) { let j = i + 1; const a = pts[i], px = (q) => Math.hypot(P.X(q[0]) - P.X(a[0]), P.Y(q[1]) - P.Y(a[1])); while (j < pts.length - 1 && px(pts[j]) < 9) j++; const b = pts[j]; back ? P.arrow(b, a, { c, w: 1.4, head: 8 }) : P.arrow(a, b, { c, w: 1.4, head: 8 }); }
  }

  /* ---------- 11 ---------- */
  D("efield", (w) => {
    const A = [-1.5, 0], B = [1.5, 0]; let t = [0.3, 1.6];
    const c = [A, B];
    w.slider({ key: "q", label: "Втори заряд q₂/q₁", min: -3, max: 3, step: 0.5, value: -1, digits: 1 });
    const P = w.plot({ x: [-4, 4], y: [-2.8, 2.8], equal: true, axes: false, h: 380, label: "Силови линии на два точкови заряда" });
    c.forEach((z) => P.drag({ get: () => z, set: (q) => { z[0] = q[0]; z[1] = q[1]; } }));
    P.drag({ get: () => t, set: (q) => { t = q; } });
    const out = w.readout(["Поле в P", "Потенциал в P", "Точка с E = 0"]);
    w.draw(() => {
      const q2 = w.s.q, qs = [1, q2], F = sum([point(1, A), point(q2, B)]), v = P.view;
      const far = (p) => p[0] < v.x[0] - 3 || p[0] > v.x[1] + 3 || p[1] < v.y[0] - 3 || p[1] > v.y[1] + 3;
      const big = Math.abs(q2) > 1 ? 1 : 0;
      c.forEach((z, k) => {
        const q = qs[k]; if (!q || (q2 < 0 && k !== big)) return;
        const n = Math.round(12 * Math.sqrt(Math.abs(q)));
        const stop = (p) => far(p) || c.some((o, j) => j !== k && qs[j] && Math.hypot(p[0] - o[0], p[1] - o[1]) < 0.1);
        for (let i = 0; i < n; i++) {
          const a = (i + 0.5) * 2 * PI / n;
          drawLine(P, fieldLine(F, [z[0] + 0.12 * Math.cos(a), z[1] + 0.12 * Math.sin(a)], q > 0 ? 1 : -1, stop), "muted", q < 0);
        }
      });
      let zero = "няма";
      if (q2 && q2 !== -1) {
        const s = Math.sqrt(Math.abs(q2)), k = q2 > 0 ? 1 / (1 + s) : 1 / (1 - s), z = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
        P.line([[z[0] - 0.09, z[1] - 0.09], [z[0] + 0.09, z[1] + 0.09]], { c: "c3", w: 2.5 }); P.line([[z[0] - 0.09, z[1] + 0.09], [z[0] + 0.09, z[1] - 0.09]], { c: "c3", w: 2.5 });
        zero = "кръстчето";
      }
      c.forEach((z, k) => { const q = qs[k]; P.dot(z, { c: q > 0 ? "c2" : q < 0 ? "c1" : "muted", r: 12 }); P.text(z, q > 0 ? "+" : q < 0 ? "−" : "0", { align: "center", size: 16, bold: true, dy: -22, c: q > 0 ? "c2" : q < 0 ? "c1" : "muted" }); });
      const e = F(t), m = Math.hypot(e[0], e[1]), L = 0.5 + 0.9 * m / (m + 0.5);
      P.arrow(t, [t[0] + e[0] / m * L, t[1] + e[1] / m * L], { c: "c4", w: 3 }); P.dot(t, { c: "c4", r: 6 }); P.text(t, "P", { c: "c4", bold: true, dx: -16, dy: 12 });
      const r = (z) => Math.hypot(t[0] - z[0], t[1] - z[1]);
      out([f(m) + " kq₁/a²", f(1 / r(A) + q2 / r(B)) + " kq₁/a", zero]);
    });
  });

  D("gauss-radial", (w) => {
    let r = 0.6;
    w.select({ key: "k", label: "Заряд", options: [["vol", "по целия обем"], ["surf", "само по повърхността"]] });
    const E = w.plot({ x: [0, 3], y: [0, 1.25], h: 210, xlabel: "r/R", ylabel: "E, kQ/R²", label: "Поле на заредена сфера" });
    const V = w.plot({ x: [0, 3], y: [0, 1.75], h: 210, xlabel: "r/R", ylabel: "φ, kQ/R", label: "Потенциал на заредена сфера" });
    const vol = () => w.s.k === "vol";
    const e = (x) => x > 1 ? 1 / (x * x) : vol() ? x : 0, u = (x) => x > 1 ? 1 / x : vol() ? (3 - x * x) / 2 : 1;
    const set = (q) => { r = Math.max(0.02, Math.min(2.98, q[0])); };
    E.drag({ get: () => [r, e(r)], set }); V.drag({ get: () => [r, u(r)], set });
    const out = w.readout(["r/R", "Заряд вътре", "E", "φ"]);
    w.draw(() => {
      [E, V].forEach((P) => P.line([[1, 0], [1, 2]], { c: "muted", w: 1, dash: [4, 4] }));
      E.fn(e, { c: "c2", w: 2.5, to: 0.9999 }); E.fn(e, { c: "c2", w: 2.5, from: 1.0001 });
      if (!vol()) E.line([[1, 0], [1, 1]], { c: "c2", w: 1.5, dash: [3, 4] });
      V.fn(u, { c: "c1", w: 2.5 });
      E.dot([r, e(r)], { c: "c2", r: 7 }); V.dot([r, u(r)], { c: "c1", r: 7 });
      out([f(r), f(100 * (r >= 1 ? 1 : vol() ? r * r * r : 0), 0) + " %", f(e(r)) + " kQ/R²", f(u(r)) + " kQ/R"]);
    });
  });

  /* ---------- 12: k = 1, q = 1, σ = E/4π ---------- */
  D("image-charge", (w) => {
    let z = [1.5, 0];
    w.select({ key: "m", label: "Проводник", options: [["plane", "заземена равнина"], ["gnd", "заземена сфера"], ["iso", "изолирана незаредена сфера"]], onchange: (m) => { z = m === "plane" ? [1.5, 0] : [2, 0]; } });
    const P = w.plot({ x: [-2, 4], y: [-2.3, 2.3], equal: true, axes: false, h: 340, label: "Заряд до проводник и силовите линии" });
    const G = w.plot({ x: [-3, 3], y: [-0.2, 0.05], h: 180, xlabel: "", ylabel: "σ", label: "Плътност на индуцирания заряд" });
    P.drag({ get: () => z, set: (q) => {
      if (w.s.m === "plane") { z = [Math.max(0.4, Math.min(3.5, q[0])), Math.max(-1.8, Math.min(1.8, q[1]))]; return; }
      const d = Math.hypot(q[0], q[1]), k = Math.max(1.35, Math.min(3.3, d)) / d; z = [q[0] * k, q[1] * k];
    } });
    const out = w.readout(["Образ q′", "Място на образа", "Сила", "Индуциран заряд"]);
    w.draw(() => {
      const plane = w.s.m === "plane", iso = w.s.m === "iso", d = Math.hypot(z[0], z[1]), v = P.view;
      const qi = plane ? -1 : -1 / d, zi = plane ? [-z[0], z[1]] : [z[0] / d / d, z[1] / d / d];
      const src = [point(1, z), point(qi, zi)]; if (iso) src.push(point(-qi, [0, 0]));
      const F = sum(src), inside = (p) => plane ? p[0] <= 0 : p[0] * p[0] + p[1] * p[1] <= 1;
      if (plane) P.rect([v.x[0], v.y[0]], [0, v.y[1]], { fill: "muted", fa: 0.22 }); else P.circle([0, 0], 1, { c: "muted", fill: "muted", fa: 0.22 });
      if (plane) P.line([[0, v.y[0]], [0, v.y[1]]], { c: "ink", w: 2 });
      const stop = (p) => inside(p) || p[0] > v.x[1] + 1 || p[0] < v.x[0] - 1 || Math.abs(p[1]) > v.y[1] + 1;
      for (let i = 0; i < 20; i++) { const a = (i + 0.5) * PI / 10; drawLine(P, fieldLine(F, [z[0] + 0.1 * Math.cos(a), z[1] + 0.1 * Math.sin(a)], 1, stop, 0.03), "muted"); }
      const th0 = Math.atan2(z[1], z[0]);
      const sg = (s) => { let n, p; if (plane) { n = [1, 0]; p = [1e-6, s]; } else { const a = th0 + s * PI / 180; n = [Math.cos(a), Math.sin(a)]; p = [n[0] * 1.000001, n[1] * 1.000001]; } const e = F(p); return (e[0] * n[0] + e[1] * n[1]) / (4 * PI); };
      if (iso) for (let i = -3; i <= 3; i++) { const a = th0 + PI + i * 0.32, s = (a - th0) * 180 / PI; if (sg(s) > 0) drawLine(P, fieldLine(F, [1.01 * Math.cos(a), 1.01 * Math.sin(a)], 1, stop, 0.03), "muted"); }
      P.dot(zi, { c: "c1", ring: true, r: 7 }); P.text(zi, "образ", { c: "c1", dy: 18, align: "center" });
      if (iso) P.dot([0, 0], { c: "c2", ring: true, r: 6 });
      P.dot(z, { c: "c2", r: 9 }); P.text(z, "q", { c: "c2", bold: true, dy: -20, align: "center" });
      const X = plane ? 3 : 180, m = Math.abs(sg(plane ? z[1] : 0)), top = iso ? Math.max(0.15 * m, 1.5 * sg(180)) : 0.12 * m;
      G.o.xlabel = plane ? "y по равнината" : "ъгъл от посоката към q, °"; G.setX([-X, X]); G.setY([-1.15 * m, top]); G.clear();
      G.fn(sg, { c: "c1", w: 2.5 });
      const F0 = plane ? 1 / (4 * z[0] * z[0]) : -qi / Math.pow(d - 1 / d, 2) - (iso ? -qi / (d * d) : 0);
      out([f(qi) + " q", plane ? "огледален" : f(1 / d) + " R от центъра", f(F0, 3) + (plane ? " kq²/a²" : " kq²/R²"), iso ? "общо 0" : f(plane ? -1 : qi) + " q"]);
    });
  });

  /* ---------- 13 ---------- */
  const EL = {
    tunnel: { t: "тунелен диод", x: 0.6, y: 6, a: 0.5, b: 5, xu: "U, V", yu: "I, mA", k: 1000, I: (u) => 5 * u / 0.07 * Math.exp(1 - u / 0.07) + 5e-5 * (Math.exp(u / 0.04) - 1) },
    lamp: { t: "лампа с нажежаема жичка", x: 14, y: 3, a: 12, b: 2.5, xu: "U, V", yu: "I, A", k: 1, I: (u) => 1.8 * Math.pow(u / 12, 0.6) },
    diode: { t: "диод", x: 2, y: 20, a: 1.6, b: 16, xu: "U, V", yu: "I, mA", k: 1000, I: (u) => 1e-9 * (Math.exp(u / 0.03) - 1) }
  };
  D("load-line", (w) => {
    let e = EL.tunnel, a = e.a, b = e.b;
    w.select({ key: "k", label: "Елемент", options: Object.keys(EL).map((k) => [k, EL[k].t]), onchange: (k) => { e = EL[k]; a = e.a; b = e.b; } });
    const P = w.plot({ x: [0, 0.6], y: [0, 6], h: 320, xlabel: "U", ylabel: "I", label: "Характеристика и товарна права" });
    P.drag({ get: () => [a, 0], set: (q) => { a = Math.max(0.1 * e.x, Math.min(e.x, q[0])); } }).drag({ get: () => [0, b], set: (q) => { b = Math.max(0.05 * e.y, Math.min(e.y, q[1])); } });
    const out = w.readout(["ℰ", "R", "Работни точки", "U/I", "dU/dI"]);
    w.draw(() => {
      P.o.xlabel = e.xu; P.o.ylabel = e.yu; P.setX([0, e.x]); P.setY([0, e.y * 1.06]); P.clear();
      const L = (u) => b * (1 - u / a), g = (u) => e.I(u) - L(u), pts = [], N = 3000;
      for (let i = 0; i < N; i++) {
        let l = a * i / N, h = a * (i + 1) / N; if (g(l) * g(h) > 0 || g(l) === 0) continue;
        for (let j = 0; j < 40; j++) { const m = (l + h) / 2; g(l) * g(m) <= 0 ? h = m : l = m; }
        pts.push((l + h) / 2);
      }
      P.fn(e.I, { c: "c1", w: 2.5, n: 900 }); P.line([[0, b], [a, 0]], { c: "c2", w: 2 });
      P.dot([a, 0], { c: "c2", r: 7 }); P.dot([0, b], { c: "c2", r: 7 });
      P.text([a, 0], "ℰ", { c: "c2", dy: -16, dx: -4, bold: true }); P.text([0, b], "ℰ/R", { c: "c2", dx: 12, dy: -8, bold: true });
      pts.forEach((u, i) => { const un = pts.length === 3 && i === 1; P.dot([u, e.I(u)], { c: un ? "c4" : "c3", r: 7, ring: un }); if (un) P.text([u, e.I(u)], "неустойчива", { c: "c4", dx: 12, dy: -10 }); });
      const u = pts[0], h = e.x * 1e-5, rs = u / e.I(u) * e.k, rd = 2 * h / (e.I(u + h) - e.I(u - h)) * e.k;
      out([f(a) + " V", f(a / b * e.k, 1) + " Ω", String(pts.length), f(rs, 1) + " Ω", f(rd, 1) + " Ω"]);
    });
  });

  /* ---------- 14 ---------- */
  D("helmholtz", (w) => {
    w.slider({ key: "d", label: "Разстояние d/R", min: 0, max: 3, step: 0.05, value: 1 });
    w.check({ key: "inv", label: "Обратен ток във втория", value: false });
    const P = w.plot({ x: [-2.5, 2.5], y: [0, 2.1], h: 300, xlabel: "z/R", ylabel: "B, μ₀I/2R", label: "Поле по оста на два витка" });
    const out = w.readout(["B в средата", "B при z = R/4", "Наклон в средата"]);
    const one = (z) => Math.pow(1 + z * z, -1.5);
    w.draw(() => {
      const h = w.s.d / 2, s = w.s.inv ? -1 : 1, B = (z) => one(z + h) + s * one(z - h);
      P.setY(w.s.inv ? [-1.2, 1.2] : [0, 2.1]); P.clear();
      const y = P.view.y;
      [[-h, "c2", 1], [h, "c3", s]].forEach(([z, c, k]) => { P.line([[z, y[0]], [z, y[1]]], { c, w: 1, dash: [4, 4] }); P.fn((x) => k * one(x - z), { c, w: 1.5 }); });
      P.fn(B, { c: "c1", w: 3 }); P.dot([0, B(0)], { c: "c1" });
      P.text([-h, y[1]], "виток 1", { c: "c2", align: "right", dx: -6, dy: 10 }); P.text([h, y[1]], "виток 2", { c: "c3", dx: 6, dy: 10 });
      const e = 1e-4; out([f(B(0), 3), f(B(0.25), 3), f((B(e) - B(-e)) / 2 / e, 3) + " на R"]);
    });
  });

  /* ---------- 15: m = |q| = 1; B към нас, E нагоре ---------- */
  D("exb", (w) => {
    let t = 0;
    w.slider({ key: "E", label: "E", min: 0, max: 1.5, step: 0.05, value: 0.5 });
    w.slider({ key: "B", label: "B", min: 0.5, max: 2, step: 0.05, value: 1 });
    w.slider({ key: "v", label: "Начална vₓ", min: -2, max: 2, step: 0.05, value: 0 });
    w.select({ key: "q", label: "Заряд", options: [["1", "+"], ["-1", "−"]] });
    w.resetOnChange = true; w.reset(() => { t = 0; });
    const P = w.plot({ x: [-1, 11], y: [-3, 3], equal: true, h: 300, xlabel: "x", ylabel: "y", label: "Траектория в кръстосани полета" });
    const out = w.readout(["Дрейф E/B", "ω = |q|B/m", "Радиус", "Скорост"]);
    const at = (t) => { const { E, B, v } = w.s, q = +w.s.q, vd = E / B, u = v - vd, o = q * B; return [vd * t + u / o * Math.sin(o * t), u / o * (Math.cos(o * t) - 1), vd + u * Math.cos(o * t), -u * Math.sin(o * t)]; };
    w.animate((dt) => { t += 1.6 * dt; if (t > 60) t = 0; });
    w.draw(() => {
      const { E, B, v } = w.s, vd = E / B, x0 = Math.max(0, vd * t - 8); P.setX([x0 - 1, x0 + 11]); P.clear();
      const vw = P.view, pts = [];
      for (let i = Math.ceil(vw.x[0]); i < vw.x[1]; i += 2) for (let j = Math.ceil(vw.y[0]); j < vw.y[1]; j += 2) P.dot([i, j], { c: "muted", r: 1.8, a: 0.6 });
      P.text([vw.x[0], vw.y[1]], "· B към теб", { c: "muted", dx: 6, dy: 12 });
      const n = Math.max(2, Math.round(t * 25)); for (let i = 0; i <= n; i++) { const p = at(t * i / n); pts.push([p[0], p[1]]); }
      P.line(pts, { c: "c1", w: 2.5 });
      P.line([[0, 0], [vd * t, 0]], { c: "c3", w: 1.5, dash: [6, 5] });
      if (E > 0) { const xa = vw.x[1] - 0.6; P.arrow([xa, 1.2], [xa, 1.2 + E], { c: "c2", w: 3 }); P.text([xa, 1.2], "E", { c: "c2", bold: true, dy: 12, align: "center" }); }
      const p = at(t); P.arrow([p[0], p[1]], [p[0] + p[2], p[1] + p[3]], { c: "c4", w: 2 }); P.dot([p[0], p[1]], { c: w.s.q === "1" ? "c2" : "c1", r: 8 });
      out([f(vd), f(B), f(Math.abs(v - vd) / B), f(Math.hypot(p[2], p[3]))]);
    });
  });

  /* ---------- 16 ---------- */
  D("rail-rod", (w) => {
    let t, x, v, tr;                                  // m = l = R = C = 1, ℰ = 1,5
    w.select({ key: "m", label: "Релсите са свързани с", options: [["R", "резистор"], ["E", "батерия и резистор"], ["C", "кондензатор"]] });
    w.slider({ key: "F", label: "Външна сила F", min: 0, max: 1, step: 0.05, value: 0.5 });
    w.slider({ key: "B", label: "Поле B", min: 0.2, max: 2, step: 0.05, value: 1 });
    w.resetOnChange = true;
    const init = () => { t = x = v = 0; tr = [[0, 0]]; }; w.reset(init); init();
    const S = w.plot({ x: [0, 10], y: [-0.9, 1.9], equal: true, axes: false, h: 170, label: "Прът върху релси" });
    const G = w.plot({ x: [0, 12], y: [0, 2], h: 210, xlabel: "време", ylabel: "скорост", label: "Скорост на пръта" });
    const out = w.readout(["Скорост", "Ток", "Магнитна сила", "Гранична скорост"]);
    const acc = (v) => { const { m, F, B } = w.s; return m === "R" ? F - B * B * v : m === "E" ? (1.5 - B * v) * B - F : F / (1 + B * B); };
    w.animate((dt) => { const n = 4, h = dt * 1.2 / n; for (let i = 0; i < n; i++) { [x, v] = KIT.rk4((_, y) => [y[1], acc(y[1])], 0, [x, v], h); } t += dt * 1.2; tr.push([t, v]); if (t > 12) init(); });
    w.draw(() => {
      const { m, F, B } = w.s, X = 2 + ((x % 7) + 7) % 7;
      for (let i = 1; i < 10; i++) P0(i, 0.5);
      function P0(i, j) { S.dot([i, j], { c: "muted", r: 1.8, a: 0.7 }); }
      S.line([[0.7, 0], [10, 0]], { c: "ink", w: 3 }); S.line([[0.7, 1], [10, 1]], { c: "ink", w: 3 });
      S.line([[0.7, 0], [0.7, 0.3]], { c: "ink" }); S.line([[0.7, 0.7], [0.7, 1]], { c: "ink" });
      if (m === "C") { S.line([[0.4, 0.44], [1, 0.44]], { c: "c2", w: 3 }); S.line([[0.4, 0.56], [1, 0.56]], { c: "c2", w: 3 }); S.line([[0.7, 0.3], [0.7, 0.44]], { c: "ink" }); S.line([[0.7, 0.56], [0.7, 0.7]], { c: "ink" }); }
      else { S.rect([0.55, 0.3], [0.85, 0.7], { c: "c2", fill: "c2" }); if (m === "E") { S.rect([1.1, -0.13], [1.7, 0.13], { fill: "bg", fa: 1 }); S.line([[1.3, -0.12], [1.3, 0.12]], { c: "c2", w: 4 }); S.line([[1.5, -0.25], [1.5, 0.25]], { c: "c2", w: 2 }); S.line([[1.1, 0], [1.3, 0]], { c: "ink" }); S.line([[1.5, 0], [1.7, 0]], { c: "ink" }); } }
      S.line([[X, -0.1], [X, 1.1]], { c: "c1", w: 6 });
      const I = m === "R" ? B * v : m === "E" ? 1.5 - B * v : B * F / (1 + B * B), Fm = m === "E" ? I * B : -I * B, Fe = m === "E" ? -F : F;
      const ar = (y, q, c, s) => { if (Math.abs(q) > 0.03) { S.arrow([X, y], [X + 1.6 * q, y], { c, w: 3 }); S.text([X + 1.6 * q, y], s, { c, bold: true, dx: q > 0 ? 6 : -6, align: q > 0 ? "left" : "right" }); } };
      ar(0.7, Fe, "c3", "F"); ar(0.3, Fm, "c4", "магн."); S.text([5, 1.45], "· B към теб", { c: "muted", align: "center" });
      const vi = m === "R" ? F / B / B : m === "E" ? 1.5 / B - F / B / B : Infinity;
      const all = tr.map((p) => p[1]), hi = isFinite(vi) ? Math.min(Math.max(vi, 0.2), Math.max(1.5, 1.4 * Math.max(...all))) : Math.max(2, 1.1 * v), lo = Math.min(0, 1.2 * Math.min(...all));
      G.setY([lo, 1.15 * hi]); G.clear();
      if (isFinite(vi)) G.line([[0, vi], [12, vi]], { c: "muted", dash: [6, 5], w: 1.5 });
      G.line(tr, { c: "c1", w: 2.5 }); G.dot([t, v], { c: "c1" });
      out([f(v), f(I), f(Math.abs(Fm)), isFinite(vi) ? f(vi) : "няма"]);
    });
  });

  D("magnet-ring", (w) => {
    let z = -3;
    w.slider({ key: "v", label: "Скорост v", min: 0.3, max: 2, step: 0.05, value: 0.8 });
    w.reset(() => { z = -3; });
    const S = w.plot({ x: [-3, 3], y: [-1.3, 1.3], equal: true, axes: false, h: 190, label: "Магнит минава през пръстен" });
    const G = w.plot({ x: [-3, 3], y: [-1.8, 1.8], h: 260, xlabel: "място на магнита z/a", label: "Поток, ЕДН и сила" });
    const Ph = (z) => Math.pow(1 + z * z, -1.5), dP = (z) => -3 * z * Math.pow(1 + z * z, -2.5);
    const out = w.readout(["Поток", "ЕДН", "Сила върху магнита"]);
    w.animate((dt) => { z += w.s.v * dt; if (z > 3) z = -3; });
    w.draw(() => {
      const v = w.s.v, em = (q) => -v * dP(q), F = (q) => -v * dP(q) * dP(q), s = S.view, k = em(z);
      S.line([[s.x[0], 0], [s.x[1], 0]], { c: "muted", w: 1, dash: [4, 4] });
      const el = (a, b, c, wd) => { const q = []; for (let i = 0; i <= 30; i++) { const t = a + (b - a) * i / 30; q.push([0.28 * Math.cos(t), Math.sin(t)]); } S.line(q, { c, w: wd }); };
      const cur = Math.abs(k) > 0.03 ? "c2" : "muted";
      el(PI / 2, 1.5 * PI, cur, 2 + 2 * Math.min(1, Math.abs(k)));
      S.rect([z - 0.45, -0.2], [z, 0.2], { fill: "c1", fa: 0.9 }); S.rect([z, -0.2], [z + 0.45, 0.2], { fill: "c4", fa: 0.9 });
      S.text([z - 0.22, 0.38], "S", { align: "center", c: "c1", bold: true }); S.text([z + 0.22, 0.38], "N", { align: "center", c: "c4", bold: true });
      el(-PI / 2, PI / 2, cur, 2 + 2 * Math.min(1, Math.abs(k)));
      /* близката дъга е x > 0; ток нагоре по нея дава поле по −x */
      if (Math.abs(k) > 0.03) { const d = k < 0 ? 1 : -1; S.arrow([0.28, -0.16 * d], [0.28, 0.16 * d], { c: "c2", w: 3, head: 13 }); }
      const fr = F(z); if (Math.abs(fr) > 0.02) { S.arrow([z, -0.5], [z + 1.2 * fr, -0.5], { c: "c3", w: 3 }); S.text([z + 1.2 * fr, -0.5], "сила", { c: "c3", align: "right", dx: -6 }); }
      G.fn(Ph, { c: "c1", w: 2.5 }); G.fn(em, { c: "c2", w: 2.5 }); G.fn(F, { c: "c3", w: 2.5 });
      [[Ph(z), "c1"], [k, "c2"], [fr, "c3"]].forEach(([y, c]) => G.dot([z, y], { c, r: 6 }));
      [["поток", "c1"], ["ЕДН", "c2"], ["сила", "c3"]].forEach(([s, c], i) => G.text([-3, 1.8], s, { c, bold: true, dx: 8, dy: 10 + 17 * i }));
      out([f(Ph(z)) + " Φₘ", f(k) + " Φₘ·v₀/a", f(fr)]);
    });
  });

  /* ---------- 17: сбор от „оператори с луфт“ (модел на Прандтл–Ишлински) ---------- */
  D("hysteresis", (w) => {
    const N = 12; let st, ph, tr;
    const init = () => { st = Array(N).fill(0); ph = 0; tr = []; };
    w.slider({ key: "H", label: "Амплитуда H₀", min: 0.2, max: 4, step: 0.05, value: 2.5 });
    w.slider({ key: "k", label: "Твърдост на материала", min: 0.1, max: 1.5, step: 0.05, value: 0.8 });
    w.reset(init); init();
    const step = (s, H, k) => { let M = 0; for (let i = 0; i < N; i++) { const r = k * 2 * (i + 0.5) / N; s[i] = Math.max(H - r, Math.min(H + r, s[i])); M += Math.tanh(s[i] / 0.7) / N; } return M + 0.02 * H; };
    const P = w.plot({ x: [-4, 4], y: [-1.25, 1.25], h: 340, xlabel: "H (отн. ед.)", ylabel: "B/Bₛ", label: "Хистерезисна примка" });
    const out = w.readout(["Bᵣ/Bₛ", "Коерцитивно H", "Топлина за цикъл (лице)"]);
    w.animate((dt) => { const n = 6; for (let i = 0; i < n; i++) { ph += dt * 2 / n; const H = w.s.H * Math.sin(ph); tr.push([H, step(st, H, w.s.k)]); } while (tr.length > 1500) tr.shift(); });
    w.draw(() => {
      const s = Array(N).fill(0), L = []; let A = 0, Br = 0, Hc = 0, M0 = 0, H0 = 0;
      for (let i = 0; i <= 1600; i++) {
        const H = w.s.H * Math.sin(i * PI / 400), M = step(s, H, w.s.k);
        if (i > 800) { L.push([H, M]); A += (H + H0) / 2 * (M - M0); if (H0 > 0 && H <= 0) Br = M; if (M0 > 0 && M <= 0) Hc = -H; }
        M0 = M; H0 = H;
      }
      P.line(L, { c: "c2", w: 1, fill: "c2", fa: 0.14, close: true, a: 0.5 });
      P.line(tr, { c: "c1", w: 2.5 }); if (tr.length) P.dot(tr[tr.length - 1], { c: "c1", r: 7 });
      P.dot([0, Br], { c: "c3", r: 5 }); P.text([0, Br], "Bᵣ", { c: "c3", dx: 9, dy: -10, bold: true });
      P.dot([-Hc, 0], { c: "c4", r: 5 }); P.text([-Hc, 0], "−H꜀", { c: "c4", dx: -10, dy: -12, align: "right", bold: true });
      out([f(Br), f(Hc), f(A)]);
    });
  });

  /* ---------- 18 ---------- */
  D("transient", (w) => {
    const E = 5; let t, y, on, t0, y0, tr;          // y = U_C или I_L
    w.select({ key: "m", label: "Верига", options: [["C", "RC"], ["L", "RL"]] });
    w.slider({ key: "R", label: "R (kΩ при RC, Ω при RL)", min: 0.5, max: 5, step: 0.1, value: 2, digits: 1 });
    w.slider({ key: "X", label: "C (mF) или L (H)", min: 0.2, max: 4, step: 0.1, value: 1, digits: 1 });
    const init = () => { t = t0 = y = y0 = 0; on = true; tr = []; };
    w.resetOnChange = true; w.reset(init); init();
    w.button("Превключи ключа", () => { on = !on; t0 = t; y0 = y; });
    const A = w.plot({ x: [0, 10], y: [0, 6], h: 200, xlabel: "t, s", ylabel: "U, V", label: "Напрежение на елемента" });
    const B = w.plot({ x: [0, 10], y: [-6, 6], h: 200, xlabel: "t, s", ylabel: "I", label: "Ток" });
    const out = w.readout(["Ключ", "τ", "Напрежение на елемента", "Ток"]);
    const C = () => w.s.m === "C", tau = () => C() ? w.s.R * w.s.X : w.s.X / w.s.R;
    const both = () => { const e = on ? E : 0; return C() ? [y, (e - y) / w.s.R] : [e - y * w.s.R, y]; };
    w.animate((dt) => { const inf = on ? (C() ? E : E / w.s.R) : 0; t += dt; y = inf + (y0 - inf) * Math.exp(-(t - t0) / tau()); tr.push([t, ...both()]); if (tr.length > 1300) tr.shift(); });
    w.draw(() => {
      const im = E / w.s.R, a = Math.max(0, t - 9); A.o.ylabel = C() ? "U на C, V" : "U на L, V"; B.o.ylabel = C() ? "I, mA" : "I, A";
      A.setX([a, a + 10]); B.setX([a, a + 10]); A.setY(C() ? [0, 6] : [-6, 6]); B.setY(C() ? [-1.2 * im, 1.2 * im] : [0, 1.2 * im]); A.clear(); B.clear();
      const T = tau(), M = C() ? A : B, inf = on ? (C() ? E : im) : 0;
      M.line([[a, inf], [a + 10, inf]], { c: "muted", w: 1, dash: [5, 5] });
      M.line([[t0, y0], [t0 + T, inf]], { c: "c3", w: 1.8, dash: [7, 5] }); M.line([[t0 + T, 0], [t0 + T, inf || y0]], { c: "c3", w: 1, dash: [2, 4] }); M.text([t0 + T, 0], "τ", { c: "c3", dy: -10, dx: 6, bold: true });
      A.line(tr.map((p) => [p[0], p[1]]), { c: "c1", w: 2.5 }); B.line(tr.map((p) => [p[0], p[2]]), { c: "c2", w: 2.5 });
      const [u, i] = both(); out([on ? "към батерията (5 V)" : "батерията е изключена, веригата е затворена", f(T) + " s", f(u) + " V", f(i) + (C() ? " mA" : " A")]);
    });
  });

  D("rlc", (w) => {
    w.slider({ key: "x", label: "Честота ω/ω₀", min: 0.3, max: 2.5, step: 0.01, value: 0.8 });
    w.slider({ key: "Q", label: "Качествен фактор Q", min: 0.5, max: 10, step: 0.1, value: 2, digits: 1 });
    const V = w.plot({ x: [-1, 2], y: [-2, 2], equal: true, axes: false, h: 280, label: "Векторна диаграма" });
    const G = w.plot({ x: [0, 2.5], y: [0, 1.1], h: 220, xlabel: "ω/ω₀", ylabel: "I/Iₘ", label: "Резонансна крива" });
    const out = w.readout(["Фаза на U спрямо I", "U на R", "U на L", "U на C", "Ток"]);
    w.draw(() => {
      const { x, Q } = w.s, X = Q * (x - 1 / x), I = 1 / Math.hypot(1, X), uL = I * Q * x, uC = I * Q / x, m = Math.max(1, uL, uC) * 1.15;
      V.setX([-0.3 * m, 1.4 * m]); V.setY([-m, m]); V.clear();
      V.line([[-0.2 * m, 0], [1.3 * m, 0]], { c: "muted", w: 1, dash: [4, 4] }); V.text([1.3 * m, 0], "посока на тока", { c: "muted", align: "right", dy: 14 });
      V.arrow([0, 0], [0, uL], { c: "c1", w: 3 }); V.arrow([0, 0], [0, -uC], { c: "c2", w: 3 }); V.arrow([0, 0], [I, 0], { c: "c3", w: 3 });
      V.line([[I, 0], [I, I * X]], { c: "muted", w: 1.5, dash: [3, 4] }); V.arrow([0, 0], [I, I * X], { c: "c4", w: 3.5 });
      V.text([0, uL], "U на L", { c: "c1", align: "right", dx: -10, dy: 6 }); V.text([0, -uC], "U на C", { c: "c2", align: "right", dx: -10, dy: -6 });
      V.text([I, I * X], "източник", { c: "c4", dx: 10, dy: X >= 0 ? -10 : 10, bold: true }); V.text([I / 2, 0], "U на R", { c: "c3", dy: X >= 0 ? 14 : -14, align: "center" });
      const J = (s) => s < 0.01 ? 0 : 1 / Math.hypot(1, Q * (s - 1 / s)), d = 1 / (2 * Q), c = Math.sqrt(1 + d * d);
      G.fn(J, { c: "c4", w: 2.5 }); G.arrow([c, Math.SQRT1_2], [c - d, Math.SQRT1_2], { c: "muted", w: 1.2 }); G.arrow([c, Math.SQRT1_2], [c + d, Math.SQRT1_2], { c: "muted", w: 1.2 });
      G.text([c + d, Math.SQRT1_2], "Δω = ω₀/Q", { c: "muted", dx: 8 }); G.dot([x, J(x)], { c: "c4", r: 7 });
      out([f(Math.atan(X) * 180 / PI, 0) + "°", f(I) + " ℰ", f(uL) + " ℰ", f(uC) + " ℰ", f(100 * I, 0) + " % от Iₘ"]);
    });
  });
})();
