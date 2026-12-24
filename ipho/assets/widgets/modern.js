/* Симулации към „Теория на относителността“ и „Квантова физика“ (глави 25–29) */
(function () {
  const D = KIT.define, f = KIT.fmt, PI = Math.PI, HC = 1239.84;
  const gam = (b) => 1 / Math.sqrt(1 - b * b);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- 25 ---------- */
  D("light-clock", (w) => {
    let t = 0;
    w.slider({ key: "b", label: "v/c", min: 0, max: 0.9, step: 0.01, value: 0.6 });
    w.resetOnChange = true;
    w.reset(() => { t = 0; });
    const P = w.plot({ x: [-1.3, 5.6], y: [-0.25, 1.45], equal: true, axes: false, h: 210, label: "Светлинен часовник в покой и в движение" });
    const out = w.readout(["γ", "Тактове в покой", "Тактове в движение", "Отношение"]);
    const tri = (s) => { const u = s % 2; return u < 1 ? u : 2 - u; };
    w.animate((dt) => { t += dt * 1.1; if (w.s.b * t > 5 || t > 24) t = 0; });
    w.draw(() => {
      const b = w.s.b, g = gam(b), x = b * t;
      const box = (cx, c) => [0, 1].forEach((y) => P.line([[cx - 0.28, y], [cx + 0.28, y]], { c, w: 5 }));
      box(-0.8, "ink"); box(x, "c1");
      const pts = []; for (let i = 0; i <= 300; i++) { const s = t * i / 300; pts.push([b * s, tri(s / g)]); }
      P.line(pts, { c: "c2", w: 1.5, a: 0.7 });
      P.dot([-0.8, tri(t)], { c: "c2", r: 6 }); P.dot([x, tri(t / g)], { c: "c2", r: 6 });
      P.text([-0.8, 1.25], "в покой", { align: "center" }); P.text([x, 1.25], "в движение", { align: "center", c: "c1" });
      out([f(g, 3), f(t / 2, 1), f(t / 2 / g, 1), f(1 / g, 3)]);
    });
  });

  D("minkowski", (w) => {
    let E = [1.6, 2.2];
    w.slider({ key: "b", label: "v/c", min: -0.9, max: 0.9, step: 0.01, value: 0.4 });
    w.check({ key: "h", label: "Точки със същия интервал", value: true });
    const P = w.plot({ x: [-3, 3], y: [-1, 3.6], equal: true, h: 400, xlabel: "x", ylabel: "ct", label: "Диаграма на Минковски" });
    P.drag({ get: () => E, set: (q) => { E = [clamp(q[0], -2.9, 2.9), clamp(q[1], -0.9, 3.5)]; } });
    const out = w.readout(["В K (x; ct)", "В K′ (x′; ct′)", "s²", "Интервал"]);
    w.draw(() => {
      const b = w.s.b, g = gam(b), at = (x, t) => [g * (x + b * t), g * (t + b * x)], R = 14;
      for (let i = -8; i <= 8; i++) if (i) {
        P.line([at(-R, i), at(R, i)], { c: "c1", w: 1, a: 0.28 }); P.line([at(i, -R), at(i, R)], { c: "c1", w: 1, a: 0.28 });
      }
      P.line([[-9, -9], [9, 9]], { c: "c5", w: 1.5, dash: [6, 5] }); P.line([[9, -9], [-9, 9]], { c: "c5", w: 1.5, dash: [6, 5] });
      P.line([at(-R, 0), at(R, 0)], { c: "c1", w: 2.5 }); P.line([at(0, -R), at(0, R)], { c: "c1", w: 2.5 });
      const v = P.view, xe = Math.min(v.x[1], v.y[1] / Math.max(0.01, Math.abs(b))) * 0.92;
      P.text([xe, b * xe], "x′", { c: "c1", bold: true, dy: b >= 0 ? -13 : 13 });
      P.text([b * 3.3, 3.3], "ct′", { c: "c1", bold: true, dx: b >= 0 ? 10 : -28 });
      const x1 = g * (E[0] - b * E[1]), t1 = g * (E[1] - b * E[0]), s2 = E[1] * E[1] - E[0] * E[0];
      if (w.s.h && Math.abs(s2) > 0.01) {
        const r = Math.sqrt(Math.abs(s2)), pts = [];
        for (let u = -4; u <= 4.001; u += 0.05) pts.push(s2 > 0 ? [r * Math.sinh(u), Math.sign(E[1]) * r * Math.cosh(u)] : [Math.sign(E[0]) * r * Math.cosh(u), r * Math.sinh(u)]);
        P.line(pts, { c: "c3", w: 1.8 });
      }
      P.line([E, at(x1, 0)], { c: "c2", w: 1.5, dash: [4, 4] }); P.line([E, at(0, t1)], { c: "c2", w: 1.5, dash: [4, 4] });
      P.dot(E, { c: "c2", r: 8 }); P.text(E, "E", { c: "c2", bold: true, dx: 12, dy: -12 });
      out([`${f(E[0])}; ${f(E[1])}`, `${f(x1)}; ${f(t1)}`, f(s2), Math.abs(s2) < 0.05 ? "светлинен" : s2 > 0 ? "времеподобен" : "пространствоподобен"]);
    });
  });

  /* ---------- 26 ---------- */
  D("pion-boost", (w) => {
    const m = 135;
    w.slider({ key: "b", label: "Скорост на пиона v/c", min: 0, max: 0.95, step: 0.01, value: 0.8 });
    w.slider({ key: "a", label: "Ъгъл на излитане θ′", min: 0, max: 180, step: 1, value: 70, unit: "°", digits: 0 });
    const A = w.plot({ x: [-1.7, 1.7], y: [-1.15, 1.15], equal: true, axes: false, h: 190, label: "Разпад в системата на пиона" });
    const B = w.plot({ x: [-1.7, 1.7], y: [-1.15, 1.15], equal: true, axes: false, h: 220, label: "Разпад в лабораторията" });
    const out = w.readout(["E₁", "E₂", "Ъгъл между фотоните", "Най-малък ъгъл", "Инвариантна маса"]);
    w.draw(() => {
      const b = w.s.b, g = gam(b), th = w.s.a * PI / 180, ph = [];
      [[Math.cos(th), Math.sin(th), "c1"], [-Math.cos(th), -Math.sin(th), "c2"]].forEach(([x, y, c]) => {
        A.arrow([0, 0], [x, y], { c, w: 3 }); ph.push([g * (x + b), y, g * (1 + b * x), c]);
      });
      A.dot([0, 0], { c: "ink", r: 6 }); A.text([-9, 1], "система на пиона", { c: "muted" });
      const lo = Math.min(-0.4, ph[0][0], ph[1][0]), hi = Math.max(1.2, ph[0][0], ph[1][0]);
      B.setX([lo - 0.15, hi * 1.08]); B.clear();
      B.line([[lo - 0.1, 0], [hi * 1.06, 0]], { c: "grid", w: 1 });
      ph.forEach((q) => B.arrow([0, 0], [q[0], q[1]], { c: q[3], w: 3 }));
      B.dot([0, 0], { c: "ink", r: 6 }); B.text([-99, 99], "лаборатория (пионът лети надясно)", { c: "muted", dy: 4 });
      const [p, q] = ph, cs = clamp((p[0] * q[0] + p[1] * q[1]) / (p[2] * q[2]), -1, 1);
      const M = m / 2 * Math.sqrt(2 * p[2] * q[2] * (1 - cs));
      out([f(p[2] * m / 2, 0) + " MeV", f(q[2] * m / 2, 0) + " MeV", f(Math.acos(cs) * 180 / PI, 1) + "°", f(2 * Math.asin(1 / g) * 180 / PI, 1) + "°", f(M, 0) + " MeV/c²"]);
    });
  });

  D("const-force", (w) => {
    let T = 2;
    const P = w.plot({ x: [0, 5], y: [0, 3], h: 320, xlabel: "at/c", label: "Скорост и енергия при постоянна сила" });
    const V = (t) => t / Math.hypot(1, t), K = (t) => Math.hypot(1, t) - 1;
    P.drag({ get: () => [T, V(T)], set: (q) => { T = clamp(q[0], 0, 4.95); } });
    const out = w.readout(["at/c", "v/c", "K/mc²", "p/mc", "Път, c²/a"]);
    w.draw(() => {
      P.line([[0, 1], [5, 1]], { c: "muted", w: 1.5, dash: [6, 5] });
      P.fn((t) => t, { c: "c2", w: 2, dash: [7, 5], to: 3 }); P.fn(K, { c: "c3", w: 2.5 }); P.fn(V, { c: "c1", w: 3 });
      P.text([2.05, 2.55], "v/c по Нютон", { c: "c2", align: "right" }); P.text([3.2, K(3.2)], "K/mc²", { c: "c3", bold: true, dx: 12, dy: 12 });
      P.text([4.4, V(4.4)], "v/c", { c: "c1", bold: true, dy: 16 });
      P.line([[T, 0], [T, Math.max(V(T), K(T))]], { c: "muted", w: 1 });
      P.dot([T, K(T)], { c: "c3" }); P.dot([T, V(T)], { c: "c1", r: 8 });
      out([f(T), f(V(T), 3), f(K(T)), f(T), f(K(T))]);
    });
  });

  /* ---------- 27 ---------- */
  const METAL = { Cs: ["цезий, 1,95 eV", 1.95], Na: ["натрий, 2,28 eV", 2.28], Zn: ["цинк, 4,30 eV", 4.3] };
  D("photoeffect", (w) => {
    w.select({ key: "m", label: "Катод", options: Object.keys(METAL).map((k) => [k, METAL[k][0]]), value: "Na" });
    w.slider({ key: "l", label: "λ", min: 200, max: 700, step: 5, value: 400, unit: "nm", digits: 0 });
    w.slider({ key: "p", label: "Интензитет", min: 0.1, max: 1, step: 0.01, value: 0.7 });
    const P = w.plot({ x: [-5, 5], y: [0, 1.15], h: 290, xlabel: "U, V", ylabel: "I (условни единици)", label: "Волт-амперна характеристика на фотоклетка" });
    const out = w.readout(["Енергия на фотона", "K max", "Спирачно напрежение", "Най-бързи електрони"]);
    w.draw(() => {
      const hf = HC / w.s.l, K = hf - METAL[w.s.m][1], sat = w.s.p * w.s.l / 700;
      /* качествен модел: токът расте плавно от −Uсп до насищане при слабо ускоряващо поле */
      const I = (u) => K <= 0 || u < -K ? 0 : u > 1 ? 1 : Math.sin(PI / 2 * (u + K) / (1 + K)) ** 2;
      P.fn((u) => sat / 2 * I(u), { c: "c1", w: 1.5, dash: [6, 5], n: 800 }); P.fn((u) => sat * I(u), { c: "c1", w: 3, n: 800 });
      if (K > 0) {
        P.text([4.9, sat], "насищане", { c: "c1", align: "right", dy: -12 }); P.text([4.9, sat / 2], "половин интензитет", { c: "muted", align: "right", dy: -11 });
        P.dot([-K, 0], { c: "c2", r: 6 }); P.text([-K, 0], "−Uсп", { c: "c2", bold: true, align: "center", dy: -18 });
      } else P.text([0, 0.6], "hf < A: няма фотоефект при никакъв интензитет", { align: "center", bold: true, c: "c2" });
      out([f(hf) + " eV", K > 0 ? f(K) + " eV" : "–", K > 0 ? f(K) + " V" : "–", K > 0 ? f(Math.sqrt(2 * K / 510999) * 299792.458, 0) + " km/s" : "–"]);
    });
  });

  D("compton", (w) => {
    let th = 1.1;
    w.slider({ key: "E", label: "Енергия на фотона", min: 5, max: 5000, value: 511, unit: "keV", digits: 0, log: true });
    const P = w.plot({ x: [-1.25, 1.25], y: [-0.95, 0.95], equal: true, axes: false, h: 320, label: "Комптоново разсейване" });
    const mc = 510.999, E1 = () => w.s.E / (1 + w.s.E / mc * (1 - Math.cos(th)));
    P.drag({ get: () => { const r = Math.max(0.25, E1() / w.s.E); return [r * Math.cos(th), r * Math.sin(th)]; }, set: (q) => { th = clamp(Math.atan2(q[1], q[0]), 0, PI); if (Math.atan2(q[1], q[0]) < -PI / 2) th = PI; } });
    const out = w.readout(["θ", "E′", "Енергия на електрона", "Посока на електрона", "λ′ − λ"]);
    w.draw(() => {
      const r = E1() / w.s.E, p = [r * Math.cos(th), r * Math.sin(th)], e = [1 - p[0], -p[1]], h = Math.max(0.25, r);
      const wave = []; for (let i = 0; i <= 160; i++) { const s = i / 160; wave.push([-1.05 + 0.92 * s, 0.05 * Math.sin(s * 2 * PI * 8)]); }
      P.line(wave, { c: "c1", w: 2 }); P.arrow([-0.13, 0], [-0.04, 0], { c: "c1" });
      P.line([[0, 0], [1.2, 0]], { c: "grid", w: 1.5, dash: [5, 5] });
      P.text([-0.6, 0.15], "фотон, p", { c: "c1", align: "center" });
      const arc = []; for (let i = 0; i <= 40; i++) arc.push([0.16 * Math.cos(th * i / 40), 0.16 * Math.sin(th * i / 40)]);
      P.line(arc, { c: "muted", w: 1.2 });
      P.line([p, [1, 0], e], { c: "muted", w: 1, dash: [3, 4] });
      P.arrow([0, 0], p, { c: "c2", w: 3 }); P.arrow([0, 0], e, { c: "c3", w: 3 });
      P.dot([h * Math.cos(th), h * Math.sin(th)], { c: "c2", r: 8, ring: r < 0.25 });
      P.text([h * Math.cos(th), h * Math.sin(th)], "фотон, p′", { c: "c2", dy: -18, align: "center", bold: true });
      if (Math.hypot(e[0], e[1]) > 0.08) P.text(e, "електрон", { c: "c3", dy: 16, align: "center", bold: true });
      P.dot([0, 0], { c: "ink", r: 5 });
      out([f(th * 180 / PI, 0) + "°", f(E1(), 1) + " keV", f(w.s.E - E1(), 1) + " keV", th < 0.01 ? "–" : f(Math.atan2(-e[1], e[0]) * 180 / PI, 0) + "°", f(2.4263 * (1 - Math.cos(th))) + " pm"]);
    });
  });

  D("uncertainty", (w) => {
    w.select({ key: "f", label: "Форма", options: [["g", "гаусова"], ["t", "триъгълна"]] });
    w.slider({ key: "s", label: "Δx", min: 0.2, max: 2, step: 0.01, value: 0.6, unit: "nm" });
    w.slider({ key: "k", label: "Средно k", min: 0, max: 12, step: 0.1, value: 8, unit: "nm⁻¹", digits: 1 });
    const A = w.plot({ x: [-5, 5], y: [-1.1, 1.1], h: 200, xlabel: "x, nm", ylabel: "ψ", label: "Вълнов пакет" });
    const B = w.plot({ x: [-4, 20], y: [0, 1.1], h: 180, xlabel: "k = p/ħ, nm⁻¹", ylabel: "вероятност за k", label: "Разпределение по импулси" });
    const out = w.readout(["Δx", "Δp/ħ", "Δx·Δp"]);
    w.draw(() => {
      const { s, k } = w.s, g = w.s.f === "g", a = s * Math.sqrt(10);
      const env = (x) => g ? Math.exp(-x * x / 4 / s / s) : Math.max(0, 1 - Math.abs(x) / a);
      const phi = (q) => { const u = (q - k) * a / 2; return g ? Math.exp(-2 * s * s * (q - k) ** 2) : Math.abs(u) < 1e-4 ? 1 : (Math.sin(u) / u) ** 4; };
      const dk = g ? 1 / (2 * s) : Math.sqrt(3) / a;
      A.fn(env, { c: "c2", w: 1.5, dash: [5, 4] }); A.fn((x) => -env(x), { c: "c2", w: 1.5, dash: [5, 4] });
      A.fn((x) => env(x) * Math.cos(k * x), { c: "c1", w: 2, n: 900 });
      B.rect([k - dk, 0], [k + dk, 1.1], { fill: "c3" }); B.fn(phi, { c: "c3", w: 2.5, n: 700 });
      B.text([k, 1.03], "±Δk", { c: "c3", align: "center" });
      out([f(s) + " nm", f(dk) + " nm⁻¹", f(s * dk, 3) + " ħ"]);
    });
  });

  /* ---------- 28 ---------- */
  D("bohr-wave", (w) => {
    w.slider({ key: "n", label: "Брой вълни n", min: 1, max: 8, step: 0.05, value: 4.3 });
    const P = w.plot({ x: [-1.5, 1.5], y: [-1.35, 1.35], equal: true, axes: false, h: 320, label: "Вълна по орбита" });
    const out = w.readout(["2πr/λ", "Остава след 10 обиколки", ""]);
    w.draw(() => {
      const n = w.s.n, whole = Math.abs(n - Math.round(n)) < 0.01, N = 10;
      P.circle([0, 0], 1, { c: "muted", w: 1, dash: [4, 4] });
      for (let j = whole ? 0 : 5; j >= 0; j--) {
        const pts = [];
        for (let i = 0; i <= 360; i++) { const a = i * PI / 180, r = 1 + 0.2 * Math.cos(n * (a + 2 * PI * j)); pts.push([r * Math.cos(a), r * Math.sin(a)]); }
        P.line(pts, { c: j ? "c2" : "c1", w: j ? 1.3 : 3, a: j ? 0.45 : 1 });
      }
      P.dot([0, 0], { c: "c4", r: 7 }); P.text([0, 0], "ядро", { dy: 18, align: "center", c: "muted" });
      const amp = whole ? 1 : Math.abs(Math.sin(PI * n * N) / Math.sin(PI * n)) / N;
      out([f(n), Math.round(amp * 100) + " % от амплитудата", whole ? "затворена вълна: разрешена орбита" : "вълната се разминава със себе си"]);
    });
  });

  const spectral = (l) => {                       // приблизителен цвят на видимата светлина
    if (l < 380 || l > 780) return null;
    let r = 0, g = 0, b = 0;
    if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; }
    else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
    const q = [r, g, b].map((x) => Math.round(40 + 215 * x)); return `rgb(${q})`;
  };
  const ION = { 1: ["H", 1.007825], 2: ["He⁺", 4.0026], 3: ["Li²⁺", 7.016] };
  D("hydrogen", (w) => {
    w.select({ key: "z", label: "Ядро", options: [1, 2, 3].map((z) => [z, ION[z][0]]) });
    w.slider({ key: "a", label: "Долно ниво", min: 1, max: 5, step: 1, value: 2, digits: 0 });
    w.slider({ key: "d", label: "Нива нагоре", min: 1, max: 6, step: 1, value: 1, digits: 0 });
    const A = w.plot({ x: [0, 1], y: [-15, 1.6], axes: false, h: 300, label: "Енергетични нива" });
    const S = w.plot({ x: [0, 1], y: [0, 1], axes: false, h: 110, label: "Спектрална серия" });
    const out = w.readout(["Преход", "Енергия на фотона", "λ", "Област"]);
    w.draw(() => {
      const z = +w.s.z, a = w.s.a, b = a + w.s.d, Ry = 13.605693 / (1 + 1 / (1822.89 * ION[z][1])), lam = (n) => HC / (Ry * z * z * (1 / a / a - 1 / n / n));
      A.rect([0.16, 0], [0.8, 1.6], { fill: "muted" }); A.text([0.48, 0.8], "йонизация", { align: "center", c: "muted", size: 12 });
      for (let n = 1; n <= 11; n++) {
        const E = -13.6 / n / n, on = n === a || n === b;
        A.line([[0.16, E], [0.8, E]], { c: on ? "c1" : "ink", w: on ? 3 : 1.3, a: on ? 1 : 0.6 });
        if (n < 4) { A.text([0.14, E], "n = " + n, { align: "right" }); A.text([0.82, E], f(E * z * z, n > 1 && z === 1 ? 2 : 1) + " eV"); }
      }
      A.arrow([0.48, -13.6 / b / b], [0.48, -13.6 / a / a], { c: "c2", w: 3 });
      const lo = lam(1e6), hi = lam(a + 1), sp = hi - lo, st = Math.pow(10, Math.floor(Math.log10(sp / 2))), step = st * (sp / st > 5 ? 2 : 1) * (sp / st > 12 ? 2.5 : 1);
      S.setX([lo - 0.1 * sp, hi + 0.08 * sp]);
      const v = S.view;
      S.rect([v.x[0], 0.36], [lo, 0.95], { fill: "muted" });
      for (let n = a + 1; n < 40; n++) {
        const l = lam(n), on = n === b; S.line([[l, 0.36], [l, 0.95]], { c: spectral(l) || "muted", w: on ? 5 : 2 });
        if (on) S.line([[l, 0.27], [l, 0.34]], { c: "c2", w: 5 });
      }
      for (let i = Math.ceil(v.x[0] / step); i * step <= v.x[1]; i++) S.text([i * step, 0.13], f(i * step, step < 1 ? 1 : 0) + " nm", { align: "center", size: 12, c: "muted" });
      const L = lam(b);
      out([b + " → " + a, f(HC / L) + " eV", f(L, 1) + " nm", L < 10 ? "рентгенова" : L < 380 ? "ултравиолетова" : L < 780 ? "видима" : "инфрачервена"]);
    });
  });

  /* ---------- 29 ---------- */
  const terms = (A, Z) => [15.8, -17.8 / Math.cbrt(A), -0.711 * Z * (Z - 1) / Math.pow(A, 4 / 3), -23.7 * (A - 2 * Z) ** 2 / A / A];
  const sum = (t) => t.reduce((x, y) => x + y, 0);
  const bestZ = (A) => { let b = 1, m = -1e9; for (let Z = 1; Z < A; Z++) { const e = sum(terms(A, Z)); if (e > m) { m = e; b = Z; } } return b; };
  const REAL = [[2, 1.112, "²H"], [3, 2.573], [4, 7.074, "⁴He"], [6, 5.332], [9, 6.463], [12, 7.680], [16, 7.976], [20, 8.032], [40, 8.551], [56, 8.790, "⁵⁶Fe"], [62, 8.795], [84, 8.717], [120, 8.504], [184, 8.005], [208, 7.867, "²⁰⁸Pb"], [235, 7.591], [238, 7.570, "²³⁸U"]];
  D("binding", (w) => {
    w.slider({ key: "A", label: "Масово число A", min: 6, max: 250, step: 1, value: 56, digits: 0 });
    w.check({ key: "t", label: "Приноси един след друг", value: false });
    const P = w.plot({ x: [0, 250], y: [0, 10], h: 330, xlabel: "A", ylabel: "Eсв/A, MeV", label: "Енергия на връзката на нуклон" });
    const cz = []; for (let A = 2; A <= 250; A++) cz[A] = bestZ(A);
    const out = w.readout(["Z", "N", "Модел", "Обем", "Повърхност", "Кулон", "Асиметрия"]);
    w.draw(() => {
      const cur = (k) => { const p = []; for (let A = 6; A <= 250; A++) p.push([A, sum(terms(A, cz[A]).slice(0, k))]); return p; };
      if (w.s.t) {
        P.setY([0, 17.5]); P.clear();
        [["обем", "c5", 15.8, 1], ["− повърхност", "c4", 12.7, 2], ["− Кулон", "c6", 9.5, 3]].forEach(([s, c, , k]) => { const p = cur(k); P.line(p, { c, w: 1.8, dash: [6, 4] }); P.text(p[k === 3 ? 150 : 200], s, { c, dy: -11, align: "center" }); });
      } else { P.setY([0, 10]); P.clear(); }
      P.line(cur(4), { c: "c1", w: 2.5 });
      REAL.forEach(([A, B, s]) => { P.dot([A, B], { c: "c2", r: 4 }); if (s && !w.s.t) P.text([A, B], s, { c: "c2", size: 12, dx: A === 2 ? 8 : A === 4 ? -3 : 0, dy: A === 2 ? 6 : -16, align: A < 5 ? "left" : "center" }); });
      const A = w.s.A, t = terms(A, cz[A]), y = sum(t);
      P.line([[A, 0], [A, y]], { c: "muted", w: 1, dash: [4, 4] }); P.dot([A, y], { c: "c1", r: 7, ring: true });
      out([cz[A], A - cz[A], f(y) + " MeV", ...t.map((x) => (x > 0 ? "+" : "") + f(x, 1))]);
    });
  });

  D("decay", (w) => {
    let alive, t, tr;
    w.slider({ key: "n", label: "Брой ядра", min: 20, max: 1000, step: 20, value: 200, digits: 0 });
    w.resetOnChange = true;
    const init = () => { alive = new Array(w.s.n).fill(true); t = 0; tr = [[0, w.s.n]]; };
    w.reset(init); init();
    const G = w.plot({ x: [0, 1], y: [0, 1], axes: false, h: 170, label: "Ядра" });
    const P = w.plot({ x: [0, 5], y: [0, 200], h: 240, xlabel: "t / T½", ylabel: "неразпаднати ядра", label: "Крива на разпадане" });
    const out = w.readout(["t / T½", "Останали", "По закона", "√N"]);
    w.animate((dt) => {
      if (t >= 5) { w.play(false); return; }
      const h = dt * 0.5, p = 1 - Math.pow(2, -h); t += h;
      for (let i = 0; i < alive.length; i++) if (alive[i] && Math.random() < p) alive[i] = false;
      tr.push([t, alive.filter(Boolean).length]);
    });
    w.draw(() => {
      const N = w.s.n, cols = Math.ceil(Math.sqrt(N * G.view.w / G.view.h)), rows = Math.ceil(N / cols);
      G.setX([-0.6, cols - 0.4]); G.setY([-0.6, rows - 0.4]);
      const r = Math.min(9, 0.4 * Math.min(G.view.w / (cols + 0.2), G.view.h / (rows + 0.2)));
      alive.forEach((a, i) => G.dot([i % cols, rows - 1 - Math.floor(i / cols)], { c: a ? "c1" : "muted", r, a: a ? 1 : 0.25 }));
      P.setY([0, N * 1.05]); P.clear();
      const th = (q) => N * Math.pow(2, -q);
      P.fn(th, { c: "c2", w: 1.8, dash: [6, 5] }); P.line(tr, { c: "c1", w: 2.5 });
      P.text([4.9, N * 0.95], "- - закон", { c: "c2", align: "right" }); P.text([4.9, N * 0.84], "── опит", { c: "c1", align: "right" });
      out([f(t), tr[tr.length - 1][1], f(th(t), 0), f(Math.sqrt(th(t)), 0)]);
    });
  });
})();
