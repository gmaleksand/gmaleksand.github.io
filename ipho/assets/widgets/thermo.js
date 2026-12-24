/* Симулации към „Термодинамика“ и „Експеримент“ (глави 30–36) */
(function () {
  const D = KIT.define, f = KIT.fmt, R = 8.314462;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  /* ---------- глава 30 ---------- */
  D("gas-maxwell", (w) => {
    const N = 160, r = 0.018, X = 3, Y = 1.8, nb = 24, vmax = 2.6;
    let q, hist, t;
    const init = () => {
      q = []; hist = new Array(nb).fill(0); t = 0;
      for (let i = 0; i < N; i++) {
        const a = Math.random() * 2 * Math.PI;
        q.push([(i % 20 + 0.5) * X / 20, (Math.floor(i / 20) + 0.5) * Y / 8, Math.cos(a), Math.sin(a)]);
      }
      sample(1);
    };
    const sample = (k) => {
      const h = new Array(nb).fill(0);
      for (const m of q) { const b = Math.floor(Math.hypot(m[2], m[3]) / vmax * nb); if (b < nb) h[b] += nb / vmax / N; }
      hist = hist.map((v, i) => v + (h[i] - v) * k);
    };
    const step = (dt) => {
      for (const m of q) {
        m[0] += m[2] * dt; m[1] += m[3] * dt;
        if (m[0] < r) m[2] = Math.abs(m[2]); if (m[0] > X - r) m[2] = -Math.abs(m[2]);
        if (m[1] < r) m[3] = Math.abs(m[3]); if (m[1] > Y - r) m[3] = -Math.abs(m[3]);
      }
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const a = q[i], b = q[j], dx = b[0] - a[0], dy = b[1] - a[1], d2 = dx * dx + dy * dy;
        if (d2 > 4 * r * r || d2 === 0) continue;
        const s = ((b[2] - a[2]) * dx + (b[3] - a[3]) * dy) / d2;      // равни маси: разменят нормалните проекции
        if (s < 0) { a[2] += s * dx; a[3] += s * dy; b[2] -= s * dx; b[3] -= s * dy; }
      }
    };
    w.reset(init); init();
    const B = w.plot({ x: [0, X], y: [0, Y], equal: true, axes: false, h: 260, label: "Газ от дискове" });
    const G = w.plot({ x: [0, vmax], y: [0, 1.6], h: 210, xlabel: "v / v₀", ylabel: "разпределение", label: "Хистограма на скоростите" });
    const out = w.readout(["⟨v²⟩ / v₀²", "⟨v⟩ / v₀", "По Максуел ⟨v⟩ / v₀"]);
    w.animate((dt) => { for (let i = 0; i < 3; i++) step(dt / 3); t += dt; sample(Math.min(1, dt / Math.min(1.5, 0.1 + t / 3))); });
    w.draw(() => {
      B.rect([0, 0], [X, Y], { c: "muted" });
      for (const m of q) B.dot(m, { c: Math.hypot(m[2], m[3]) > 1 ? "c2" : "c1", r: Math.max(2.5, r * B.view.k) });
      hist.forEach((h, i) => G.rect([i * vmax / nb, 0], [(i + 1) * vmax / nb, h], { fill: "c1", fa: 0.45 }));
      G.fn((v) => 2 * v * Math.exp(-v * v), { c: "c2", w: 2.5 });
      G.text([vmax, 1.5], "крива на Максуел", { c: "c2", align: "right", dx: -8 });
      let s1 = 0, s2 = 0; for (const m of q) { const v2 = m[2] ** 2 + m[3] ** 2; s2 += v2; s1 += Math.sqrt(v2); }
      out([f(s2 / N, 3), f(s1 / N, 3), f(Math.sqrt(Math.PI) / 2, 3)]);
    });
  });

  D("maxwell", (w) => {
    const G = { H2: ["водород H₂", 0.002], He: ["хелий He", 0.004], N2: ["азот N₂", 0.028], Xe: ["ксенон Xe", 0.131] };
    w.select({ key: "g", label: "Газ", options: Object.keys(G).map((k) => [k, G[k][0]]), value: "N2" });
    w.slider({ key: "T", label: "Температура", min: 100, max: 1500, step: 10, value: 600, unit: "K", digits: 0 });
    let v0 = 1000;
    const P = w.plot({ x: [0, 3100], y: [0, 3], h: 310, xlabel: "v, m/s", ylabel: "F(v), 10⁻³ s/m", label: "Разпределение на Максуел" });
    const F = (v, mu, T) => { const a = mu / (2 * R * T); return 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v); };
    P.drag({ get: () => [v0, 0], set: (q) => { v0 = clamp(q[0], 0, 2950); } });
    const out = w.readout(["Най-вероятна", "Средна", "Средноквадратична", "По-бързи от избраната"]);
    w.draw(() => {
      const mu = G[w.s.g][1], T = w.s.T, vp = Math.sqrt(2 * R * T / mu), pk = F(vp, mu, T) * 1e3, ref = F(Math.sqrt(2 * R * 300 / 0.028), 0.028, 300) * 1e3;
      P.setY([0, 1.15 * Math.max(pk, ref)]); P.clear();
      const g = (v) => F(v, mu, T) * 1e3, tail = [[v0, 0]];
      for (let i = 0; i <= 200; i++) { const v = v0 + (3000 - v0) * i / 200; tail.push([v, g(v)]); }
      tail.push([3000, 0]);
      P.line(tail, { w: 0, fill: "c2", fa: 0.35, close: true });
      P.fn((v) => F(v, 0.028, 300) * 1e3, { c: "muted", w: 1.5, dash: [6, 5] });
      P.fn(g, { c: "c1", w: 3 });
      P.dot([v0, 0], { c: "c2", r: 8 });
      P.text([3000, 1.08 * Math.max(pk, ref)], "- - азот при 300 K", { c: "muted", align: "right", dx: -6 });
      const n = 4000, hi = 8 * vp; let S = 0;
      if (v0 < hi) { const h = (hi - v0) / n; for (let i = 0; i < n; i++) S += F(v0 + (i + 0.5) * h, mu, T) * h; }
      out([f(vp, 0) + " m/s", f(Math.sqrt(8 * R * T / Math.PI / mu), 0) + " m/s", f(Math.sqrt(3 * R * T / mu), 0) + " m/s", f(S * 100, 2) + " %"]);
    });
  });

  /* ---------- глава 31 ---------- */
  const GAMMA = [["1.6667", "едноатомен, γ = 5/3"], ["1.4", "двуатомен, γ = 7/5"], ["1.3333", "многоатомен, γ = 4/3"]];
  D("pv-process", (w) => {
    w.slider({ key: "n", label: "Показател n", min: -1, max: 4, step: 0.05, value: 1.2 });
    w.slider({ key: "r", label: "V₂ / V₁", min: 0.4, max: 3, step: 0.05, value: 2.5 });
    w.select({ key: "g", label: "Газ", options: GAMMA, value: "1.4" });
    const P = w.plot({ x: [0, 3.2], y: [0, 3.2], h: 300, xlabel: "V / V₁", ylabel: "p / p₁", label: "Процес в pV-диаграма" });
    const B = w.plot({ x: [-3, 3], y: [0, 3], axes: false, h: 110, label: "Стълбчета за Q, A и ΔU" });
    const out = w.readout(["T₂ / T₁", "Моларен капацитет C / R"]);
    w.draw(() => {
      const { n, r } = w.s, g = +w.s.g;
      const p = (v) => Math.pow(v, -n), tau = Math.pow(r, 1 - n), pts = [[1, 0]];
      for (let i = 0; i <= 80; i++) { const v = 1 + (r - 1) * i / 80; pts.push([v, p(v)]); }
      const top = clamp(1.15 * Math.max(p(r), 1.4), 1.6, 8); P.setY([0, top]); P.clear();
      P.line(pts.concat([[r, 0]]), { w: 0, fill: "c2", close: true });
      P.fn((v) => 1 / v, { c: "muted", w: 1.5, dash: [6, 5], from: 0.12 });
      P.fn((v) => Math.pow(v, -g), { c: "c3", w: 1.5, dash: [2, 5], from: 0.12 });
      P.line(pts.slice(1), { c: "c1", w: 3 });
      P.dot([1, 1], { c: "ink" }); P.dot([r, p(r)], { c: "c1", r: 7 });
      P.text([3.2, top * 0.96], "- - изотерма", { c: "muted", align: "right", dx: -6 });
      P.text([3.2, top * 0.88], "··· адиабата", { c: "c3", align: "right", dx: -6 });
      const A = Math.abs(n - 1) < 1e-9 ? Math.log(r) : (1 - tau) / (n - 1), dU = (tau - 1) / (g - 1), Q = A + dU;
      const lim = Math.max(1, Math.abs(Q), Math.abs(A), Math.abs(dU)), k = 1.7 / lim;
      B.line([[0, 0], [0, 3]], { c: "muted", w: 1 });
      [["Q", Q, "c4"], ["A", A, "c2"], ["ΔU", dU, "c1"]].forEach(([s, v, c], i) => {
        const y = 2.5 - i; B.rect([0, y - 0.32], [v * k, y + 0.32], { fill: c, fa: 0.7 });
        B.text([-2.95, y], s + " = " + f(v), { c, bold: true });
      });
      const C = Math.abs(n - 1) < 1e-9 ? Infinity : 1 / (g - 1) - 1 / (n - 1);
      out([f(tau), f(C)]);
    });
  });

  D("linear-heat", (w) => {
    w.select({ key: "g", label: "Газ", options: GAMMA, value: "1.6667" });
    let V = 0.3;
    const P = w.plot({ x: [0, 1], y: [0, 1], h: 330, xlabel: "V / V₀", ylabel: "p / p₀", label: "Разширение по права" });
    P.drag({ get: () => [V, 1 - V], set: (q) => { V = clamp(q[0], 0.02, 0.98); } });
    const out = w.readout(["При разширение", "T / T макс", "Допирна точка с адиабата"]);
    w.draw(() => {
      const g = +w.s.g, q = g / (g + 1), pq = 1 - q;
      P.fn((v) => 0.25 / v, { c: "muted", w: 1.5, dash: [6, 5], from: 0.2 });
      P.fn((v) => pq * Math.pow(q / v, g), { c: "c3", w: 1.5, dash: [2, 5], from: 0.2 });
      [[0, 0.5, "c2"], [0.5, q, "c5"], [q, 1, "c1"]].forEach(([a, b, c]) => P.line([[a, 1 - a], [b, 1 - b]], { c, w: 4 }));
      P.dot([0.5, 0.5], { c: "muted", ring: true }); P.dot([q, pq], { c: "c3", ring: true });
      P.dot([V, 1 - V], { c: "ink", r: 8 });
      P.text([0.98, 0.95], "- - изотерма", { c: "muted", align: "right" }); P.text([0.98, 0.88], "··· адиабата", { c: "c3", align: "right" });
      out([V < 0.5 ? "Q > 0, температурата расте" : V < q ? "Q > 0, но температурата пада" : "Q < 0, температурата пада", f(4 * V * (1 - V)), "V = " + f(q, 3) + " V₀"]);
    });
  });

  /* ---------- глава 32 ---------- */
  D("carnot", (w) => {
    w.slider({ key: "tau", label: "T₂ / T₁", min: 0.5, max: 0.9, step: 0.01, value: 0.65 });
    w.slider({ key: "r", label: "V₂ / V₁", min: 1.5, max: 3, step: 0.05, value: 2 });
    w.check({ key: "rev", label: "Хладилник (обратна посока)" });
    let u = 0;
    const A = w.plot({ x: [0.5, 5], y: [0, 1.1], h: 270, xlabel: "V / V₁", ylabel: "p / p₁", label: "Цикъл на Карно, pV" });
    const S = w.plot({ x: [-0.15, 1.3], y: [0, 1.15], h: 210, xlabel: "S / νR", ylabel: "T / T₁", label: "Цикъл на Карно, TS" });
    const out = w.readout(["Участък", "Q₁ / νRT₁", "Q₂ / νRT₁", "A / νRT₁", "Показател"]);
    /* едноатомен газ: TV^(2/3) = const; положение u∈[0,4) → (V, T, S) */
    const at = (x) => {
      const { tau, r } = w.s, k = Math.pow(1 / tau, 1.5), i = Math.floor(x) % 4, z = x - Math.floor(x), s = Math.log(r);
      if (i === 0) return [Math.pow(r, z), 1, s * z];
      if (i === 1) { const V = r * Math.pow(k, z); return [V, Math.pow(r / V, 2 / 3), s]; }
      if (i === 2) return [r * k * Math.pow(r, -z), tau, s * (1 - z)];
      const V = k * Math.pow(k, -z); return [V, tau * Math.pow(k / V, 2 / 3), 0];
    };
    w.animate((dt) => { u = (u + (w.s.rev ? -1 : 1) * dt * 0.5 + 4) % 4; });
    w.draw(() => {
      const { tau, r, rev } = w.s, cs = ["c2", "c3", "c1", "c5"], s = Math.log(r);
      A.setX([0.5, 1.08 * r * Math.pow(1 / tau, 1.5)]); A.clear();
      const all = [], ts = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j <= 40; j++) { const p = at(i + Math.min(j / 40, 0.99999)); all.push([p[0], p[1] / p[0]]); ts.push([p[2], p[1]]); }
      A.line(all, { w: 0, fill: "c4", fa: 0.14, close: true }); S.line(ts, { w: 0, fill: "c4", fa: 0.14, close: true });
      for (let i = 0; i < 4; i++) { A.line(all.slice(i * 41, i * 41 + 41), { c: cs[i], w: 3 }); S.line(ts.slice(i * 41, i * 41 + 41), { c: cs[i], w: 3 }); }
      const p = at(u); A.dot([p[0], p[1] / p[0]], { c: "ink", r: 7 }); S.dot([p[2], p[1]], { c: "ink", r: 7 });
      S.text([s / 2, 1], rev ? "Q₁ се отдава" : "Q₁ се получава", { c: "c2", align: "center", dy: -14 });
      S.text([s / 2, tau], rev ? "Q₂ се отнема" : "Q₂ се отдава", { c: "c1", align: "center", dy: 16 });
      S.text([s / 2, (1 + tau) / 2], "A", { c: "c4", align: "center", bold: true, size: 15 });
      const i = Math.floor(u) % 4, name = [["изотермно разширение", "адиабатно разширение", "изотермно свиване", "адиабатно свиване"], ["изотермно свиване", "адиабатно свиване", "изотермно разширение", "адиабатно разширение"]][+rev][i];
      out([name, f(s), f(s * tau), f(s * (1 - tau)), rev ? "ε = " + f(tau / (1 - tau)) : "η = " + f((1 - tau) * 100, 0) + " %"]);
    });
  });

  D("ehrenfest", (w) => {
    let side, pos, tr, t, acc;
    w.select({ key: "N", label: "Брой молекули", options: [["10", "10"], ["50", "50"], ["400", "400"]], value: "50" });
    w.resetOnChange = true;
    const place = (s) => [(s ? 1 : 0) + 0.04 + 0.92 * Math.random(), 0.04 + 0.92 * Math.random()];
    const init = () => { const N = +w.s.N; side = new Array(N).fill(0); pos = side.map(place); tr = [[0, 1]]; t = 0; acc = 0; };
    w.reset(init); init();
    const B = w.plot({ x: [-0.02, 2.02], y: [-0.03, 1.03], equal: true, axes: false, h: 210, label: "Съд с две половини" });
    const G = w.plot({ x: [0, 20], y: [0, 1.02], h: 210, xlabel: "стъпки на молекула", ylabel: "част в лявата половина", label: "Част от молекулите вляво" });
    const out = w.readout(["Отляво", "S / k = ln W", "Най-голяма стойност", "Вероятност всички да са отляво"]);
    const lnC = (n, k) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.log((n - k + i) / i); return s; };
    w.animate((dt) => {
      const N = side.length; acc += dt * N * 1.0;
      while (acc >= 1) {
        acc--; t += 1 / N;
        const i = Math.floor(Math.random() * N); side[i] ^= 1; pos[i] = place(side[i]);
        tr.push([t, 1 - side.reduce((a, b) => a + b, 0) / N]);
      }
      if (tr.length > 40 * N) tr.splice(0, tr.length - 25 * N);
    });
    w.draw(() => {
      const N = side.length, L = N - side.reduce((a, b) => a + b, 0);
      B.rect([0, 0], [1, 1], { c: "muted" }); B.rect([1, 0], [2, 1], { c: "muted" });
      pos.forEach((p, i) => B.dot(p, { c: side[i] ? "c2" : "c1", r: N > 100 ? 3 : 5 }));
      const a = Math.max(0, t - 18); G.setX([a, a + 20]); G.clear();
      const s = 0.5 / Math.sqrt(N); G.rect([a, 0.5 - s], [a + 20, 0.5 + s], { fill: "c3", fa: 0.22 });
      G.line(tr, { c: "c1", w: 1.8 });
      G.text([a + 20, 0.98], "ивица: ½ ± 1/(2√N)", { c: "c3", align: "right", dx: -6 });
      out([L + " от " + N, f(lnC(N, L), 1), f(lnC(N, N / 2), 1), "2⁻ᴺ = " + f(Math.pow(2, -N), 2)]);
    });
  });

  /* ---------- глава 33 ---------- */
  /* налягане на наситените водни пари, kPa (уравнение на Антоан) */
  const psat = (t) => 0.133322 * Math.pow(10, 8.07131 - 1730.63 / (233.426 + t));
  const tsat = (p) => 1730.63 / (8.07131 - Math.log10(p / 0.133322)) - 233.426;

  D("vapor-piston", (w) => {
    w.slider({ key: "t", label: "Температура", min: 60, max: 100, step: 1, value: 80, unit: "°C", digits: 0 });
    w.slider({ key: "V", label: "Обем", min: 0.2, max: 10, step: 0.05, value: 7, unit: "L" });
    const P = w.plot({ x: [0, 10], y: [0, 115], h: 280, xlabel: "V, L", ylabel: "p, kPa", label: "Изотерма на 1 g вода" });
    const C = w.plot({ x: [0, 10], y: [0, 1.6], axes: false, h: 100, label: "Цилиндър с бутало" });
    const out = w.readout(["Налягане", "Ако нямаше кондензация", "Пара", "Течност"]);
    const pts = Array.from({ length: 140 }, (_, i) => [((i * 0.6180340) % 1), ((i * 0.7548777) % 1)]);
    w.draw(() => {
      const { t, V } = w.s, k = R * (t + 273.15) / 18, ps = psat(t), Vs = k / ps, p = V > Vs ? k / V : ps, mv = Math.min(1, V / Vs);
      P.fn((v) => k / v, { c: "muted", w: 1.5, dash: [6, 5], from: 0.5 });
      P.line([[0.02, ps], [Math.min(Vs, 10), ps]], { c: "c1", w: 3 });
      if (Vs < 10) { P.fn((v) => k / v, { c: "c2", w: 3, from: Vs }); P.dot([Vs, ps], { c: "ink", ring: true }); }
      P.dot([V, p], { c: V > Vs ? "c2" : "c1", r: 8 });
      P.text([10, 109], "- - без кондензация", { c: "muted", align: "right", dx: -6 });
      C.rect([0, 0.2], [V, 1.4], { fill: "c2", fa: 0.08 });
      if (mv < 1) C.rect([0, 0.2], [V, 0.2 + Math.min(1.1, 0.5 * (1 - mv) / Math.max(0.35, V) * 1.6)], { fill: "c1", fa: 0.6 });
      pts.slice(0, Math.round(140 * mv)).forEach((q) => C.dot([0.05 + q[0] * (V - 0.1), 0.25 + 1.1 * q[1]], { c: "c2", r: 2.5 }));
      C.line([[10, 0.2], [0, 0.2], [0, 1.4], [10, 1.4]], { c: "ink", w: 2 }); C.line([[V, 0.2], [V, 1.4]], { c: "ink", w: 6 });
      out([f(p, 1) + " kPa", f(k / V, 1) + " kPa", f(mv) + " g", f(1 - mv) + " g"]);
    });
  });

  D("humidity", (w) => {
    let q = [24, 1.6];
    const P = w.plot({ x: [0, 40], y: [0, 8], h: 320, xlabel: "t, °C", ylabel: "налягане на парата, kPa", label: "Наситени пари и точка на оросяване" });
    P.drag({ get: () => q, set: (z) => { const t = clamp(z[0], 1, 39.5); q = [t, clamp(z[1], 0.63, psat(t))]; } });
    const out = w.readout(["Температура", "Влажност", "Точка на оросяване", "Водна пара"]);
    w.draw(() => {
      const area = [[0, 8]]; for (let i = 0; i <= 80; i++) area.push([i / 2, psat(i / 2)]); area.push([40, 8]);
      P.line(area, { w: 0, fill: "c1", fa: 0.1, close: true });
      P.fn(psat, { c: "c1", w: 3 });
      const td = tsat(q[1]);
      P.line([q, [td, q[1]]], { c: "c2", w: 2, dash: [6, 5] }); P.line([[td, q[1]], [td, 0]], { c: "c2", w: 1.5, dash: [3, 4] });
      P.line([q, [q[0], psat(q[0])]], { c: "muted", w: 1.5, dash: [3, 4] });
      P.dot([td, q[1]], { c: "c2", ring: true }); P.dot(q, { c: "c2", r: 8 });
      P.text([12, 5.5], "роса и мъгла", { c: "c1", align: "center" }); P.text([37, 0.45], "сух въздух", { c: "muted", align: "center" });
      out([f(q[0], 1) + " °C", f(100 * q[1] / psat(q[0]), 0) + " %", f(td, 1) + " °C", f(q[1] * 18 / R / (q[0] + 273.15) * 1000, 1) + " g/m³"]);
    });
  });

  /* ---------- глава 34 ---------- */
  D("heat-rod", (w) => {
    const N = 60; let T, t;
    w.slider({ key: "k", label: "λ₂ / λ₁", min: 0.1, max: 10, value: 0.3, log: true });
    w.resetOnChange = true;
    const init = () => { T = new Array(N).fill(0); t = 0; };
    w.reset(init); init();
    /* T е в средите на клетките; k между клетки – последователно съединени половинки */
    const lam = (i) => i < N / 2 ? 1 : w.s.k;
    const flux = () => {
      const j = new Array(N + 1), h = 1 / N; j[0] = (100 - T[0]) / (h / 2 / lam(0)); j[N] = T[N - 1] / (h / 2 / lam(N - 1));
      for (let i = 1; i < N; i++) j[i] = (T[i - 1] - T[i]) / (h / 2 / lam(i - 1) + h / 2 / lam(i));
      return j;
    };
    const P = w.plot({ x: [0, 1], y: [0, 108], h: 290, xlabel: "x / L", ylabel: "t, °C", label: "Температура по пръта" });
    const out = w.readout(["Поток в левия край", "Поток в десния край", "Стационарен поток"]);
    w.animate((dt) => {
      let left = dt * 0.12; const hmax = 0.2 / (N * N) / Math.max(1, w.s.k); t += left;
      while (left > 0) { const h = Math.min(left, hmax), j = flux(); for (let i = 0; i < N; i++) T[i] += h * N * (j[i] - j[i + 1]); left -= h; }
    });
    w.draw(() => {
      const k = w.s.k, J = 100 / (0.5 + 0.5 / k), Tm = 100 - J * 0.5;
      P.rect([0, 0], [0.5, 108], { fill: "c2", fa: 0.06 }); P.rect([0.5, 0], [1, 108], { fill: "c1", fa: 0.06 });
      P.line([[0, 100], [0.5, Tm], [1, 0]], { c: "muted", dash: [6, 5], w: 1.5 });
      P.line([[0, 100], ...T.map((v, i) => [(i + 0.5) / N, v]), [1, 0]], { c: "c2", w: 3 });
      P.text([0.25, 104], "λ₁", { align: "center", bold: true }); P.text([0.75, 104], "λ₂", { align: "center", bold: true });
      const j = flux(); out([f(j[0], 0), f(j[N], 0), f(J, 0) + " (единици λ₁·1 °C / L)"]);
    });
  });

  D("planck", (w) => {
    w.slider({ key: "T", label: "Температура", min: 2000, max: 9000, step: 50, value: 4500, unit: "K", digits: 0 });
    w.check({ key: "auto", label: "Мащабът следва кривата", value: true });
    const c1 = 2 * Math.PI * 6.62607e-34 * 2.99792e8 ** 2, c2 = 6.62607e-34 * 2.99792e8 / 1.380649e-23, sb = 5.670374e-8;
    const I = (l, T) => l > 0.03 ? c1 / Math.pow(l * 1e-6, 5) / Math.expm1(c2 / (l * 1e-6 * T)) * 1e-12 : 0;      // kW/(m²·nm)
    const P = w.plot({ x: [0, 3], y: [0, 100], h: 320, xlabel: "λ, μm", ylabel: "kW/(m²·nm)", label: "Спектър на черно тяло" });
    const out = w.readout(["Максимум", "σT⁴", "Във видимата област"]);
    const RAIN = ["#7a3fd0", "#4a5cf0", "#2f9fe0", "#2fae5a", "#b8b020", "#e88a20", "#d8402a"];
    w.draw(() => {
      const T = w.s.T, lm = 2897.77 / T, top = I(lm, T), sun = I(2897.77 / 5772, 5772);
      const Y = w.s.auto ? 1.2 * top : 1.1 * I(2897.77 / 9000, 9000); P.setY([0, Y]); P.clear();
      let vis = 0; const n = 300; for (let i = 0; i < n; i++) vis += I(0.4 + 0.3 * (i + 0.5) / n, T) * 0.3 / n;
      RAIN.forEach((c, i) => { const a = 0.4 + 0.3 * i / 7, pts = [[a, 0]]; for (let j = 0; j <= 8; j++) { const l = a + 0.3 / 7 * j / 8; pts.push([l, I(l, T)]); } pts.push([a + 0.3 / 7, 0]); P.line(pts, { w: 0, fill: c, fa: 0.55, close: true }); });
      const k = w.s.auto ? top / sun : 1;                  // при плаващ мащаб сравняваме само формата
      P.fn((l) => k * I(l, 5772), { c: "muted", w: 1.5, dash: [6, 5] });
      P.fn((l) => I(l, T), { c: "c1", w: 3 });
      P.line([[lm, 0], [lm, top]], { c: "c2", w: 1.5, dash: [4, 4] }); P.dot([lm, top], { c: "c2" });
      P.text([3, 0.95 * Y], w.s.auto ? "- - 5772 K (Слънце), със същия максимум" : "- - 5772 K (Слънце)", { c: "muted", align: "right", dx: -6 });
      out([f(lm * 1000, 0) + " nm", f(sb * T ** 4 / 1e6, 2) + " MW/m²", f(vis * 1e6 / (sb * T ** 4) * 100, 1) + " %"]);
    });
  });

  /* ---------- глава 35 ---------- */
  D("stat-mean", (w) => {
    const nb = 60, a = 6.5, b = 13.5; let h1, h2, m1, m2;
    w.slider({ key: "N", label: "Измервания в група N", min: 1, max: 50, step: 1, value: 9, digits: 0 });
    w.resetOnChange = true;
    const init = () => { h1 = new Array(nb).fill(0); h2 = new Array(nb).fill(0); m1 = [0, 0, 0]; m2 = [0, 0, 0]; };
    const add = (h, m, x) => { m[0]++; m[1] += x - 10; m[2] += (x - 10) ** 2; const i = Math.floor((x - a) / (b - a) * nb); if (i >= 0 && i < nb) h[i]++; };
    const sd = (m) => m[0] > 1 ? Math.sqrt((m[2] - m[1] * m[1] / m[0]) / (m[0] - 1)) : NaN;
    const group = () => { let s = 0; for (let i = 0; i < w.s.N; i++) { const x = 10 + gauss(); s += x; add(h1, m1, x); } add(h2, m2, s / w.s.N); };
    w.reset(init); init(); for (let i = 0; i < 60; i++) group();
    const A = w.plot({ x: [a, b], y: [0, 1], ticks: true, h: 170, xlabel: "отделно измерване x", ylabel: "честота", label: "Разпределение на отделните измервания" });
    const B = w.plot({ x: [a, b], y: [0, 1], h: 170, xlabel: "средно на група", ylabel: "честота", label: "Разпределение на средните" });
    const out = w.readout(["Групи", "s на измерване", "s на средното", "Очаквано 1/√N"]);
    let acc = 0;
    w.animate((dt) => { acc += dt * 60; while (acc >= 1) { acc--; if (m2[0] < 4000) group(); } });
    w.draw(() => {
      const bw = (b - a) / nb, sN = 1 / Math.sqrt(w.s.N);
      [[A, h1, m1, 1, "c1"], [B, h2, m2, sN, "c2"]].forEach(([P, h, m, s, c]) => {
        const pk = 0.399 / s, dens = (v) => m[0] ? v / m[0] / bw : 0;
        P.setY([0, pk * 1.45]); P.clear();
        h.forEach((v, i) => { if (v) P.rect([a + i * bw, 0], [a + (i + 1) * bw, dens(v)], { fill: c, fa: 0.55 }); });
        P.fn((x) => pk * Math.exp(-((x - 10) ** 2) / 2 / s / s), { c: "muted", w: 1.8 });
      });
      out([m2[0], f(sd(m1), 3), f(sd(m2), 3), f(sN, 3)]);
    });
  });

  /* ---------- глава 36 ---------- */
  D("linfit", (w) => {
    const start = () => [[1, 2.6], [2, 3.3], [3, 4.9], [4, 5.4], [5, 6.9], [6, 7.6]]; let q = start(); const dy = 0.35;
    w.button("Отначало", () => { q.splice(0, 6, ...start()); });
    w.check({ key: "res", label: "Покажи отклоненията", value: true });
    const P = w.plot({ x: [0, 7], y: [0, 10], h: 330, xlabel: "x", ylabel: "y", label: "Линейна регресия" });
    for (let i = 0; i < 6; i++) P.drag({ get: () => q[i], set: (z) => { q[i] = [clamp(z[0], 0.1, 6.9), clamp(z[1], 0.1, 9.8)]; } });
    const out = w.readout(["Наклон a", "Отрез b", "s по y", "Корелация r"]);
    w.draw(() => {
      const n = 6, xm = q.reduce((s, p) => s + p[0], 0) / n, ym = q.reduce((s, p) => s + p[1], 0) / n;
      let xx = 0, xy = 0, yy = 0; q.forEach(([x, y]) => { xx += (x - xm) ** 2; xy += (x - xm) * (y - ym); yy += (y - ym) ** 2; });
      const a = xy / xx, b = ym - a * xm, s = Math.sqrt(Math.max(0, yy - a * xy) / (n - 2)), da = s / Math.sqrt(xx), db = s * Math.sqrt(1 / n + xm * xm / xx);
      const band = []; for (let i = 0; i <= 40; i++) { const x = 7 * i / 40; band.push([x, a * x + b + s * Math.sqrt(1 / n + (x - xm) ** 2 / xx)]); }
      for (let i = 40; i >= 0; i--) { const x = 7 * i / 40; band.push([x, a * x + b - s * Math.sqrt(1 / n + (x - xm) ** 2 / xx)]); }
      P.line(band, { w: 0, fill: "c1", fa: 0.14, close: true });
      P.fn((x) => a * x + b, { c: "c1", w: 2.5 });
      q.forEach(([x, y]) => {
        if (w.s.res) P.line([[x, y], [x, a * x + b]], { c: "c4", w: 3, a: 0.7 });
        P.line([[x, y - dy], [x, y + dy]], { c: "c2", w: 1.5 });
        [-dy, dy].forEach((d) => P.line([[x - 0.06, y + d], [x + 0.06, y + d]], { c: "c2", w: 1.5 }));
        P.dot([x, y], { c: "c2", r: 6 });
      });
      out([f(a) + " ± " + f(da), f(b) + " ± " + f(db), f(s), f(xy / Math.sqrt(xx * yy), 4)]);
    });
  });

  D("vernier", (w) => {
    w.select({ key: "n", label: "Нониус", options: [["10", "10 деления, 0,1 mm"], ["20", "20 деления, 0,05 mm"]], value: "10" });
    let k = 237;                                        // положение в стотни от милиметъра ÷ 5
    const snap = () => +w.s.n === 10 ? Math.round(k / 2) * 2 : k;
    const hide = () => { if (box) box.checked = w.s.show = false; };
    w.button("−", () => { k = Math.max(0, snap() - (w.s.n === "10" ? 2 : 1)); });
    w.button("+", () => { k = Math.min(900, snap() + (w.s.n === "10" ? 2 : 1)); });
    w.button("Ново положение", () => { k = 40 + Math.floor(Math.random() * 760); hide(); });
    w.check({ key: "show", label: "Покажи отчитането" });
    const box = w.host.querySelector("input[type=checkbox]");
    const P = w.plot({ x: [0, 14], y: [-1.5, 1.5], axes: false, h: 190, label: "Скала с нониус" });
    const out = w.readout(["Цели милиметри", "Съвпадащо деление", "Отчитане"]);
    w.draw(() => {
      const n = +w.s.n, pos = snap() * 0.05, len = n === 10 ? 9 : 19, st = len / n, a = pos - 2.5;
      P.setX([a, pos + len + 1.8]); P.clear();
      P.rect([a, 0], [pos + len + 2, 1.4], { fill: "muted", fa: 0.12 }); P.rect([pos - 0.4, -1.3], [pos + len + 0.6, 0], { fill: "c1", fa: 0.14 });
      P.line([[a, 0], [pos + len + 2, 0]], { c: "ink", w: 1 });
      for (let m = Math.max(0, Math.ceil(a)); m <= pos + len + 1.8; m++) {
        P.line([[m, 0], [m, m % 10 === 0 ? 0.85 : m % 5 === 0 ? 0.65 : 0.45]], { c: "ink", w: 1.6 });
        if (m % 5 === 0) P.text([m, 1.1], String(m), { align: "center" });
      }
      const frac = pos - Math.floor(pos + 1e-9), hit = Math.round(frac * n) % n;
      for (let i = 0; i <= n; i++) {
        const on = w.s.show && i === hit, big = i % (n / 10 * 5) === 0;
        P.line([[pos + i * st, 0], [pos + i * st, big ? -0.75 : -0.45]], { c: on ? "c2" : "c1", w: on ? 4 : 1.8 });
        if (big || on) P.text([pos + i * st, -1.02], String(i), { c: on ? "c2" : "c1", align: "center", bold: on });
      }
      out(w.s.show ? [Math.floor(pos + 1e-9) + " mm", hit + " × " + f(1 / n, n === 10 ? 1 : 2) + " mm", f(pos, n === 10 ? 1 : 2) + " mm"] : ["?", "?", "?"]);
    });
  });

  D("scope", (w) => {
    let T = 3.2, A = 2.6, ph = 0.8, box;
    w.select({ key: "x", label: "time/div", options: [["0.1", "0,1 ms"], ["0.2", "0,2 ms"], ["0.5", "0,5 ms"], ["1", "1 ms"], ["2", "2 ms"], ["5", "5 ms"]], value: "2" });
    w.select({ key: "y", label: "volts/div", options: [["0.1", "0,1 V"], ["0.2", "0,2 V"], ["0.5", "0,5 V"], ["1", "1 V"], ["2", "2 V"], ["5", "5 V"]], value: "2" });
    w.button("Нов сигнал", () => { T = +(0.4 * Math.pow(30, Math.random())).toPrecision(2); A = +(0.3 * Math.pow(30, Math.random())).toPrecision(2); ph = 6.28 * Math.random(); box.checked = w.s.show = false; });
    w.check({ key: "show", label: "Покажи отговора" }); box = w.host.querySelector("input[type=checkbox]");
    const P = w.plot({ x: [0, 10], y: [-4, 4], equal: true, axes: false, h: 330, label: "Екран на осцилоскоп" });
    const out = w.readout(["Период", "Честота", "Амплитуда", "Ефективна стойност"]);
    w.draw(() => {
      const tx = +w.s.x, vy = +w.s.y;
      P.rect([0, -4], [10, 4], { fill: "c3", fa: 0.07 });
      for (let i = 0; i <= 10; i++) P.line([[i, -4], [i, 4]], { c: i === 5 ? "muted" : "grid", w: i === 5 ? 1.5 : 1 });
      for (let i = -4; i <= 4; i++) P.line([[0, i], [10, i]], { c: i ? "grid" : "muted", w: i ? 1 : 1.5 });
      for (let i = 0; i <= 50; i++) P.line([[i / 5, -0.09], [i / 5, 0.09]], { c: "muted", w: 1 });
      for (let i = -20; i <= 20; i++) P.line([[4.91, i / 5], [5.09, i / 5]], { c: "muted", w: 1 });
      const pts = []; for (let i = 0; i <= 1500; i++) { const x = i / 150, y = A * Math.sin(2 * Math.PI * x * tx / T + ph) / vy; pts.push(Math.abs(y) <= 4 ? [x, y] : null); }
      P.line(pts, { c: "c3", w: 2.5 });
      out(w.s.show ? [f(T) + " ms", f(1000 / T, 0) + " Hz", f(A) + " V", f(A / Math.SQRT2) + " V"] : ["?", "?", "?", "?"]);
    });
  });
})();
