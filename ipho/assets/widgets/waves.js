/* Симулации към „Трептения, вълни и оптика“ (глави 19–24) */
(function () {
  const D = KIT.define, f = KIT.fmt, PI = Math.PI, deg = 180 / PI;
  const sq = (x) => x * x;

  /* приблизителен цвят на монохроматична светлина, λ в nm → [r,g,b] 0…1 */
  function rgb(l) {
    let r = 0, g = 0, b = 0;
    if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; }
    else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; }
    else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
    return [r, g, b].map((v) => Math.max(0, Math.min(1, v)));
  }
  const css = (c, k = 1) => "rgb(" + c.map((v) => Math.round(255 * Math.min(1, v * k))).join(",") + ")";

  /* ---------- 19 ---------- */
  D("forced-osc", (w) => {
    w.slider({ key: "r", label: "Ω / ω₀", min: 0.1, max: 2.5, step: 0.01, value: 0.7 });
    w.slider({ key: "Q", label: "Качествен фактор Q", min: 1, max: 12, step: 0.5, value: 5, digits: 1 });
    const amp = (r, Q) => 1 / Math.sqrt(sq(1 - r * r) + sq(r / Q)), ph = (r, Q) => Math.atan2(r / Q, 1 - r * r);
    const S = w.plot({ x: [-1.7, 1.7], y: [-0.5, 0.75], axes: false, h: 110, label: "Осцилатор с външна сила" });
    const A = w.plot({ x: [0, 2.5], y: [0, 6], h: 190, xlabel: "Ω / ω₀", ylabel: "A k / F₀", label: "Амплитуда според честотата" });
    const F = w.plot({ x: [0, 2.5], y: [0, 180], h: 150, xlabel: "Ω / ω₀", ylabel: "изоставане φ, °", label: "Фаза според честотата" });
    const out = w.readout(["Амплитуда", "Изоставане", "Мощност спрямо резонанса"]);
    let th = 0;
    w.animate((dt) => { th += dt * 3 * w.s.r; });
    w.draw(() => {
      const { r, Q } = w.s, a = amp(r, Q), p = ph(r, Q), pk = Math.max(1, Q) * 1.05, x = 1.25 * a / pk * Math.cos(th - p);
      S.line([[-1.65, -0.35], [-1.65, 0.35]], { c: "ink", w: 4 });
      S.line([[0, -0.4], [0, 0.35]], { c: "muted", w: 1, dash: [4, 4] });
      S.spring([-1.65, 0], [x, 0], { n: 12 });
      S.dot([x, 0], { c: "c1", r: 13 });
      const F0 = 0.8 * Math.cos(th);
      S.arrow([0, 0.52], [F0, 0.52], { c: "c2", w: 3 }); S.text([-1.65, 0.6], "сила", { c: "c2", bold: true });
      A.setY([0, pk * 1.08]); A.clear();
      A.fn((q) => amp(q, Q), { c: "c1", w: 2.5 }); A.dot([r, a], { c: "c1", r: 6 });
      A.line([[1, 0], [1, 99]], { c: "muted", w: 1, dash: [4, 4] });
      F.fn((q) => ph(q, Q) * deg, { c: "c3", w: 2.5 }); F.dot([r, p * deg], { c: "c3", r: 6 });
      F.line([[0, 90], [2.5, 90]], { c: "muted", w: 1, dash: [4, 4] });
      out([f(a) + " F₀/k", f(p * deg, 0) + "°", f(100 * sq(r * a / Q), 0) + " %"]);
    });
  });

  D("feedback", (w) => {
    const G = 0.3; let y, t, tr;
    w.slider({ key: "g", label: "Обратна връзка g", min: 0, max: 10, step: 0.1, value: 1.8, digits: 1 });
    w.resetOnChange = true;
    const init = () => { y = [w.s.g < 1 ? 1.5 : 0.05, 0]; t = 0; tr = [[0, y[0]]]; };
    w.reset(init); init();
    const P = w.plot({ x: [0, 80], y: [-2.6, 2.6], h: 240, xlabel: "ω₀t", ylabel: "u, отн. ед.", label: "Напрежение на кондензатора" });
    const out = w.readout(["Режим", "Амплитуда сега", "Очаквана при слаба връзка"]);
    const rhs = (_, u) => [u[1], -u[0] - G * (1 - w.s.g * (1 - u[0] * u[0])) * u[1]];
    w.animate((dt) => {
      for (let i = 0; i < 10; i++) { y = KIT.rk4(rhs, 0, y, dt * 0.8); t += dt * 0.8; tr.push([t, y[0]]); }
      while (tr[0][0] < t - 82) tr.shift();
    });
    w.draw(() => {
      const s = Math.max(0, t - 78), g = w.s.g; P.setX([s, s + 80]); P.clear();
      const A = g > 1 ? 2 * Math.sqrt(1 - 1 / g) : 0;
      if (A) [A, -A].forEach((v) => P.line([[s, v], [s + 80, v]], { c: "c2", w: 1.5, dash: [6, 5] }));
      P.line(tr, { c: "c1", w: 2 });
      const last = tr.filter((p) => p[0] > t - 9).reduce((m, p) => Math.max(m, Math.abs(p[1])), 0);
      out([g < 1 ? "затихва" : g === 1 ? "на прага" : "самовъзбуждане", f(last), g > 1 ? f(A) : "0"]);
    });
  });

  /* ---------- 20 ---------- */
  const DISP = {
    water: ["дълбока вода, ω ∝ √k", (k) => 1.4 * Math.sqrt(k), (k) => 0.7 / Math.sqrt(k)],
    none: ["без дисперсия, ω ∝ k", (k) => k, () => 1],
    plasma: ["плазма, ω² = ωₚ² + c²k²", (k) => 0.8 * Math.sqrt(3 + k * k), (k) => 0.8 * k / Math.sqrt(3 + k * k)],
    cap: ["капилярни вълни, ω ∝ k³ᐟ²", (k) => 0.5 * Math.pow(k, 1.5), (k) => 0.75 * Math.sqrt(k)]
  };
  D("packet", (w) => {
    let t = 0, n = 0;
    w.select({ key: "d", label: "Закон", options: Object.keys(DISP).map((k) => [k, DISP[k][0]]), value: "water" });
    w.slider({ key: "k", label: "Вълново число k₀", min: 1.2, max: 3, step: 0.05, value: 2 });
    w.resetOnChange = true; w.reset(() => { t = 0; n = 0; });
    const X0 = 10, P = w.plot({ x: [0, 50], y: [-1.35, 1.35], h: 240, ticks: false, xlabel: "x", label: "Вълнов пакет" });
    const out = w.readout(["Фазова скорост", "Групова скорост", "Отношение"]);
    w.animate((dt) => { t += dt * 3; if (X0 + DISP[w.s.d][2](w.s.k) * t > 44) { t = 0; n = 0; } });
    w.draw(() => {
      const [, om, vg] = DISP[w.s.d], k0 = w.s.k, sg = 0.28, K = [], N = 41; let S = 0;
      for (let i = 0; i < N; i++) { const q = -3 + 6 * i / (N - 1), g = Math.exp(-q * q / 2); S += g; K.push([k0 + q * sg, g, om(k0 + q * sg) * t]); }
      const at = (x) => { let a = 0, b = 0; for (const [k, g, wt] of K) { const p = k * (x - X0) - wt; a += g * Math.cos(p); b += g * Math.sin(p); } return [a / S, Math.hypot(a, b) / S]; };
      const c = [], e = [], e2 = [];
      for (let i = 0; i <= 400; i++) { const x = i / 8, [a, b] = at(x); c.push([x, a]); e.push([x, b]); e2.push([x, -b]); }
      P.line(e, { c: "c3", w: 1.5, dash: [6, 4] }); P.line(e2, { c: "c3", w: 1.5, dash: [6, 4] }); P.line(c, { c: "c1", w: 2 });
      const up = om(k0) / k0, ug = vg(k0), xg = X0 + ug * t, L = 2 * PI / k0;
      let xc = X0 + up * t + n * L;                       // следеният гребен; ако излезе от групата, вземаме нов
      if (xc - xg > 8) { n -= Math.floor(15 / L); xc = X0 + up * t + n * L; } else if (xc - xg < -8) { n += Math.floor(15 / L); xc = X0 + up * t + n * L; }
      P.dot([xg, at(xg)[1]], { c: "c3", r: 7 }); P.dot([xc, at(xc)[0]], { c: "c2", r: 7 });
      out([f(up), f(ug), f(up / ug)]);
    });
  });

  D("doppler", (w) => {
    let t = 14;
    w.slider({ key: "M", label: "Скорост на източника v / u", min: 0, max: 2.5, step: 0.05, value: 0.6 });
    const P = w.plot({ x: [-8, 4], y: [-4, 4], equal: true, axes: false, h: 330, label: "Вълнови фронтове на движещ се източник" });
    const out = w.readout(["Отпред f / f₀", "Отзад f / f₀", "Ъгъл на Мах"]);
    w.animate((dt) => { t += dt * 1.5; });
    w.draw(() => {
      const M = w.s.M, v = P.view;
      for (let i = 0; i < 26; i++) {
        const age = (t % 1) + i;
        P.circle([-M * age, 0], age, { c: "c1", w: 1.8, a: Math.max(0.12, 1 - age / 18) });
      }
      if (M > 1.001) {
        const al = Math.asin(1 / M), L = 40;
        P.line([[-L * Math.cos(al), L * Math.sin(al)], [0, 0], [-L * Math.cos(al), -L * Math.sin(al)]], { c: "c2", w: 2.5 });
      }
      P.line([[v.x[0], 0], [0, 0]], { c: "muted", w: 1, dash: [4, 5] });
      if (M > 0) P.arrow([0, 0], [0.4 + M, 0], { c: "c2", w: 3 });
      P.dot([0, 0], { c: "c2", r: 7 });
      out([M < 0.999 ? f(1 / (1 - M)) : M > 1.001 ? "тишина до конуса" : "∞", f(1 / (1 + M)), M >= 1 ? f(Math.asin(1 / M) * deg, 0) + "°" : "няма"]);
    });
  });

  /* ---------- 21 ---------- */
  D("slits", (w) => {
    w.slider({ key: "N", label: "Процепи N", min: 1, max: 12, step: 1, value: 2, digits: 0 });
    w.slider({ key: "d", label: "Период d", min: 8, max: 40, step: 1, value: 20, unit: "µm", digits: 0 });
    w.slider({ key: "a", label: "Ширина a", min: 1, max: 20, step: 0.5, value: 5, unit: "µm", digits: 1 });
    w.slider({ key: "l", label: "λ", min: 400, max: 700, step: 5, value: 600, unit: "nm", digits: 0 });
    const P = w.plot({ x: [-0.13, 0.13], y: [0, 1.08], h: 250, xlabel: "sin θ", ylabel: "I / Iₘₐₓ", label: "Интензитет зад процепите" });
    const B = w.plot({ x: [-0.13, 0.13], y: [0, 1], h: 60, axes: false, label: "Изглед на екрана" });
    const out = w.readout(["Между главните максимуми λ/d", "Първи минимум на процепа λ/a", "Полуширина λ/Nd"]);
    w.draw(() => {
      const { N, d, l } = w.s, a = N > 1 ? Math.min(w.s.a, d) : w.s.a, L = l / 1000;
      const env = (s) => { const u = PI * a * s / L; return Math.abs(u) < 1e-6 ? 1 : sq(Math.sin(u) / u); };
      const I = (s) => { const q = PI * d * s / L, z = Math.sin(q); return env(s) * (N === 1 || Math.abs(z) < 1e-6 ? 1 : sq(Math.sin(N * q) / z / N)); };
      P.fn(I, { c: "c1", w: 2, n: 1600 }); if (N > 1) P.fn(env, { c: "c2", w: 1.5, dash: [6, 5] });
      const c = rgb(l), v = B.view, ctx = B.ctx, x0 = Math.round(P.X(-0.13)), x1 = Math.round(P.X(0.13));
      ctx.fillStyle = "#000"; ctx.fillRect(x0, 4, x1 - x0, v.h - 8);
      for (let x = x0; x < x1; x++) { ctx.fillStyle = css(c, Math.sqrt(I(-0.13 + 0.26 * (x + 0.5 - x0) / (x1 - x0)))); ctx.fillRect(x, 4, 1, v.h - 8); }
      out([N > 1 ? f(L / d, 4) : "–", f(L / a, 3), N > 1 ? f(L / d / N, 4) : "–"]);
    });
  });

  /* цвят от спектър: апроксимация на CIE 1931 (Wyman и др., 2013) */
  const lobe = (x, m, a, b) => Math.exp(-0.5 * sq((x - m) / (x < m ? a : b)));
  const cie = (l) => [1.056 * lobe(l, 599.8, 37.9, 31) + 0.362 * lobe(l, 442, 16, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2),
    0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1), 1.217 * lobe(l, 437, 11.8, 36) + 0.681 * lobe(l, 459, 26, 13.8)];
  function specColor(R, white) {
    let X = 0, Y = 0, Z = 0, wx = 0, wy = 0, wz = 0;
    for (let l = 390; l <= 710; l += 5) { const [x, y, z] = cie(l), r = R(l); X += x * r; Y += y * r; Z += z * r; wx += x; wy += y; wz += z; }
    X *= 0.9505 / (wx * white); Y /= wy * white; Z *= 1.089 / (wz * white);
    return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z]
      .map((v) => Math.max(0, Math.min(1, v))).map((v) => v < 0.0031 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  }
  D("film", (w) => {
    w.slider({ key: "h", label: "Дебелина h", min: 0, max: 1500, step: 5, value: 330, unit: "nm", digits: 0 });
    w.slider({ key: "n", label: "Показател n", min: 1.2, max: 2.2, step: 0.01, value: 1.33 });
    w.select({ key: "s", label: "Под слоя", options: [["1", "въздух"], ["1.52", "стъкло, n = 1,52"]] });
    const P = w.plot({ x: [390, 710], y: [0, 0.1], h: 230, xlabel: "λ, nm", ylabel: "отразена част, %", label: "Отражение според дължината на вълната" });
    const B = w.plot({ x: [0, 1], y: [0, 1], h: 50, axes: false, label: "Цвят в отразена светлина" });
    const out = w.readout(["Път в слоя 2nh", "Скокове на фазата", "При 550 nm"]);
    w.draw(() => {
      const { h, n } = w.s, s = +w.s.s, a = (1 - n) / (1 + n), b = (n - s) / (n + s);
      const R = (l) => { const c = Math.cos(4 * PI * n * h / l); return (a * a + b * b + 2 * a * b * c) / (1 + a * a * b * b + 2 * a * b * c); };
      const mx = Math.max(sq((Math.abs(a) + Math.abs(b)) / (1 + Math.abs(a * b))), 0.01);
      P.setY([0, mx * 112]); P.clear(); P.fn((l) => 100 * R(l), { c: "c1", w: 2.5 });
      for (let m = 0; m < 40 && h > 0; m++) [2 * n * h / m, 2 * n * h / (m + 0.5)].forEach((l, i) => {
        if (l > 392 && l < 708) P.dot([l, 100 * R(l)], { c: i === 0 === a * b < 0 ? "c4" : "c3", r: 5 });
      });
      const v = B.view, c = specColor(R, mx); B.ctx.fillStyle = css(c); B.ctx.fillRect(B.X(0), 4, B.X(1) - B.X(0), v.h - 8);
      out([f(2 * n * h, 0) + " nm", b < 0 ? "два (отпадат)" : b > 0 ? "един" : "–", f(100 * R(550), 1) + " %"]);
    });
  });

  /* ---------- 22 ---------- */
  D("lorentz", (w) => {
    w.select({ key: "m", label: "Електрони", options: [["b", "свързани, резонанс при ω₀"], ["f", "свободни, ω₀ = 0 (плазма)"]] });
    w.slider({ key: "S", label: "Плътност Ne²/ε₀mω₀²", min: 0.05, max: 1, step: 0.05, value: 0.3 });
    w.slider({ key: "g", label: "Затихване", min: 0.02, max: 0.4, step: 0.01, value: 0.1 });
    const P = w.plot({ x: [0, 2.5], y: [0, 3], h: 300, xlabel: "ω / ω₀", label: "Показател на пречупване и поглъщане" });
    const out = w.readout(["Синьо", "Оранжево", "n при ниска честота"]);
    w.draw(() => {
      const free = w.s.m === "f", S = free ? 1 : w.s.S, g = w.s.g, w0 = free ? 0 : 1;
      const N = (o) => {                                    // n − iκ за e^{iωt}
        const re = w0 - o * o, im = g * o, d = re * re + im * im, a = 1 + S * re / d, b = S * im / d, m = Math.hypot(a, b);
        return [Math.sqrt(Math.max(0, (m + a) / 2)), Math.sqrt(Math.max(0, (m - a) / 2))];
      };
      let top = 1.5; for (let o = 0.03; o < 2.5; o += 0.01) top = Math.max(top, ...(free && o < 0.3 ? [0] : N(o)));
      P.o.xlabel = free ? "ω / ωₚ" : "ω / ω₀"; P.setY([0, Math.min(4, top * 1.1)]); P.clear();
      P.line([[0, 1], [2.5, 1]], { c: "muted", w: 1, dash: [4, 4] }); P.line([[1, 0], [1, 9]], { c: "muted", w: 1, dash: [4, 4] });
      P.fn((o) => N(Math.max(o, 0.005))[0], { c: "c1", w: 2.5, n: 700 }); P.fn((o) => N(Math.max(o, 0.005))[1], { c: "c2", w: 2.5, n: 700 });
      if (free) { P.text([0.5, 0.35], "отразява", { align: "center" }); P.text([1.9, 0.35], "прозрачна", { align: "center" }); }
      out(["показател n", "поглъщане κ", free ? "имагинерен" : f(Math.sqrt(1 + S), 3)]);
    });
  });

  D("malus", (w) => {
    const ang = [0, 45, 90];
    ang.forEach((v, i) => w.slider({ key: "a" + i, label: "Ос " + (i + 1), min: 0, max: 180, step: 1, value: v, unit: "°", digits: 0 }));
    const P = w.plot({ x: [0, 12], y: [-1.9, 2.3], equal: true, axes: false, h: 220, label: "Поляризатори и поле след тях" });
    const B = w.plot({ x: [0, 12], y: [0, 1.12], axes: false, h: 120, label: "Интензитет" });
    const out = w.readout(["Преминава през трите", "Без средния"]);
    w.draw(() => {
      const t = [0, 1, 2].map((i) => w.s["a" + i] / deg), I = [1, 0.5];
      I.push(I[1] * sq(Math.cos(t[1] - t[0]))); I.push(I[2] * sq(Math.cos(t[2] - t[1])));
      const dir = (c, a, r) => [c + r * Math.sin(a), r * Math.cos(a)];
      let sg = 1; B.setX(P.view.x); B.clear();
      t.forEach((a, i) => {
        const c = 2 + 4 * i, q = Math.sqrt(2 * I[i + 1]) * 1.5;
        P.circle([c, 0], 1.65, { c: "muted", w: 1.5, fill: "muted", fa: 0.08 });
        P.line([dir(c, a, -1.65), dir(c, a, 1.65)], { c: "muted", w: 1.5, dash: [5, 4] });
        if (i) {
          const qi = Math.sqrt(2 * I[i]) * 1.5; P.arrow([c, 0], dir(c, t[i - 1], sg * qi), { c: "c2", w: 2, a: 0.55 });
          if (Math.cos(a - t[i - 1]) < 0) sg = -sg;
        }
        P.arrow([c, 0], dir(c, a, sg * q), { c: "c1", w: 3 });
        P.text([c, 2.05], (i + 1) + ".", { align: "center", bold: true });
      });
      I.forEach((v, i) => {
        if (!i) return;
        const x = 4 * i - 2, wd = 0.8;
        B.rect([x - wd, 0], [x + wd, v], { fill: "c1", fa: 0.75 }); B.text([x, v], f(v < 1e-9 ? 0 : v, 3) + " I₀", { align: "center", dy: -11 });
      });
      B.line([[-99, 0], [99, 0]], { c: "muted", w: 1 });
      const z = (v) => f(v < 1e-9 ? 0 : v, 3) + " I₀";
      out([z(I[3]), z(0.5 * sq(Math.cos(t[2] - t[0])))]);
    });
  });

  /* ---------- 23 ---------- */
  D("fermat", (w) => {
    const A = [-3, 2], B = [3, -2]; let x = -1.5;
    w.slider({ key: "n1", label: "n₁ (горе)", min: 1, max: 2.4, step: 0.01, value: 1 });
    w.slider({ key: "n2", label: "n₂ (долу)", min: 1, max: 2.4, step: 0.01, value: 1.5 });
    const P = w.plot({ x: [-4, 4], y: [-2.5, 2.5], equal: true, axes: false, h: 300, label: "Път през границата" });
    const T = w.plot({ x: [-4, 4], y: [8, 12], h: 190, xlabel: "x", ylabel: "оптичен път", label: "Оптичен път според точката" });
    P.drag({ get: () => [x, 0], set: (q) => { x = Math.max(-3.8, Math.min(3.8, q[0])); } });
    const out = w.readout(["n₁ sin θ₁", "n₂ sin θ₂", "Над минимума с"]);
    w.draw(() => {
      const { n1, n2 } = w.s, L1 = (q) => Math.hypot(q - A[0], 2), L2 = (q) => Math.hypot(B[0] - q, 2);
      const op = (q) => n1 * L1(q) + n2 * L2(q), dif = (q) => n1 * (q - A[0]) / L1(q) - n2 * (B[0] - q) / L2(q);
      let a = -3, b = 3; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; dif(m) > 0 ? b = m : a = m; }
      const v = P.view;
      if (n1 > 1) P.rect([v.x[0], 0], [v.x[1], v.y[1]], { fill: "c6", fa: 0.22 * (n1 - 1) });
      if (n2 > 1) P.rect([v.x[0], v.y[0]], [v.x[1], 0], { fill: "c6", fa: 0.22 * (n2 - 1) });
      P.line([[v.x[0], 0], [v.x[1], 0]], { c: "muted", w: 1.5 }); P.line([[x, -1.6], [x, 1.6]], { c: "muted", w: 1, dash: [4, 4] });
      P.line([A, [a, 0], B], { c: "c3", w: 2, dash: [7, 5] }); P.line([A, [x, 0], B], { c: "c1", w: 2.5 });
      P.dot(A, { c: "ink" }); P.dot(B, { c: "ink" }); P.dot([x, 0], { c: "c1", r: 8 });
      P.text(A, "A", { dx: -16, bold: true }); P.text(B, "B", { dx: 10, bold: true }); P.text([x, 0], "O", { dx: 10, dy: -14, bold: true });
      const lo = op(a), hi = Math.max(op(-4), op(4)); T.setY([lo - 0.06 * (hi - lo), hi]); T.clear();
      T.fn(op, { c: "c1", w: 2.5 }); T.dot([a, lo], { c: "c3", ring: true, r: 6 }); T.dot([x, op(x)], { c: "c1", r: 7 });
      out([f(n1 * (x - A[0]) / L1(x), 3), f(n2 * (B[0] - x) / L2(x), 3), f((op(x) / lo - 1) * 100, 2) + " %"]);
    });
  });

  D("lens", (w) => {
    let o = [-45, 9];
    w.slider({ key: "f", label: "Фокусно разстояние f", min: -30, max: 30, step: 1, value: 15, unit: "cm", digits: 0 });
    const P = w.plot({ x: [-62, 62], y: [-22, 22], h: 340, xlabel: "cm", label: "Построяване на образ от тънка леща" });
    P.drag({ get: () => o, set: (q) => { o = [Math.max(-60, Math.min(-3, q[0])), Math.max(-15, Math.min(15, q[1]))]; } });
    const out = w.readout(["a", "b", "Увеличение", "Образ"]);
    w.draw(() => {
      const F = w.s.f || 1e-3, a = -o[0], h = o[1], inf = Math.abs(a - F) < 0.05, b = a * F / (a - F), m = -b / a, H = m * h;
      P.line([[0, -20], [0, 20]], { c: "c6", w: 3 });
      const k = F > 0 ? 1 : -1; [1, -1].forEach((s) => P.line([[-2, s * (20 - 1.6 * k)], [0, s * 20], [2, s * (20 - 1.6 * k)]], { c: "c6", w: 3 }));
      [F, -F].forEach((q) => { P.dot([q, 0], { c: "ink", r: 4 }); P.text([q, 0], "F", { dy: 14, align: "center" }); });
      const rays = [[h, "c1"], [0, "c3"]]; if (!inf && Math.abs(a - F) > 0.5) rays.push([-h * F / (a - F), "c2"]);
      rays.forEach(([y, c]) => {
        if (Math.abs(y) > 19.5) return;                     // лъчът не минава през лещата
        const s = (y - h) / a - y / F;
        P.line([o, [0, y], [70, y + 70 * s]], { c, w: 1.8 });
        if (!inf && b < 0) P.line([[0, y], [b, H]], { c, w: 1.3, dash: [5, 5] });
      });
      P.arrow([-a, 0], o, { c: "ink", w: 3 }); P.dot(o, { c: "ink", r: 6 });
      if (!inf) P.arrow([b, 0], [b, H], { c: "c4", w: 3, a: b < 0 ? 0.6 : 1 });
      out([f(a, 1) + " cm", inf ? "∞" : f(b, 1) + " cm", inf ? "∞" : f(m), inf ? "в безкрайност" : (b > 0 ? "действителен" : "недействителен") + (m < 0 ? ", обърнат" : ", прав")]);
    });
  });

  /* ---------- 24 ---------- */
  /* картина на Ейри (2J₁(x)/x)²; J₁ от интегралното представяне, таблица през 0,05 */
  let AT = null;
  function airy(x) {
    if (!AT) {
      AT = [1];
      for (let i = 1; i <= 2400; i++) { const z = i * 0.05; let s = 0; const n = 100; for (let j = 0; j < n; j++) { const t = PI * (j + 0.5) / n; s += Math.cos(t - z * Math.sin(t)); } AT.push(sq(2 * s / n / z)); }
    }
    const q = Math.abs(x) / 0.05, i = Math.floor(q); return i >= 2400 ? 0 : AT[i] + (AT[i + 1] - AT[i]) * (q - i);
  }
  D("rayleigh", (w) => {
    w.slider({ key: "D", label: "Диаметър D", min: 30, max: 300, step: 5, value: 100, unit: "mm", digits: 0 });
    w.slider({ key: "l", label: "λ", min: 400, max: 700, step: 10, value: 550, unit: "nm", digits: 0 });
    w.slider({ key: "s", label: "Ъгъл между звездите", min: 0, max: 6, step: 0.05, value: 1.8, unit: "″" });
    const B = w.plot({ x: [-5, 5], y: [-2.2, 2.2], h: 200, equal: true, axes: false, label: "Образ на двете звезди" });
    const P = w.plot({ x: [-5, 5], y: [0, 1.5], h: 200, xlabel: "ъгъл, ″", ylabel: "I", label: "Интензитет по правата през звездите" });
    const out = w.readout(["Граница 1,22 λ/D", "Различават ли се"]);
    const cv = document.createElement("canvas"); cv.width = 240; const c2 = cv.getContext("2d");
    w.draw(() => {
      const { D: d, l, s } = w.s, k = PI * d * 1e-3 / (l * 1e-9) / 206265, v = B.view, lim = 1.22 * l * 1e-9 / (d * 1e-3) * 206265;
      cv.height = Math.max(20, Math.round(240 * (v.y[1] - v.y[0]) / (v.x[1] - v.x[0])));
      const im = c2.createImageData(cv.width, cv.height), c = rgb(l).map((q) => 0.25 + 0.75 * q);
      for (let j = 0; j < cv.height; j++) for (let i = 0; i < 240; i++) {
        const x = v.x[0] + (v.x[1] - v.x[0]) * (i + 0.5) / 240, y = v.y[0] + (v.y[1] - v.y[0]) * (j + 0.5) / cv.height;
        const I = Math.pow(airy(k * Math.hypot(x - s / 2, y)) + airy(k * Math.hypot(x + s / 2, y)), 0.6), q = 4 * (j * 240 + i);
        for (let z = 0; z < 3; z++) im.data[q + z] = Math.min(255, 215 * I * c[z]); im.data[q + 3] = 255;
      }
      c2.putImageData(im, 0, 0);
      B.ctx.drawImage(cv, B.X(v.x[0]), B.Y(v.y[1]), B.X(v.x[1]) - B.X(v.x[0]), B.Y(v.y[0]) - B.Y(v.y[1]));
      const g = (o) => (x) => airy(k * (x - o)), sum = (x) => g(s / 2)(x) + g(-s / 2)(x);
      P.setY([0, Math.max(1.15, sum(0), sum(s / 2)) * 1.08]); P.clear();
      P.fn(g(s / 2), { c: "c3", w: 1.5, dash: [5, 4] }); P.fn(g(-s / 2), { c: "c2", w: 1.5, dash: [5, 4] }); P.fn(sum, { c: "c1", w: 2.5 });
      out([f(lim) + "″", s >= lim * 1.02 ? "да" : s >= lim * 0.95 ? "на границата" : "не"]);
    });
  });
})();
