(function () {
  'use strict';
  const $ = id => document.getElementById(id), { fmt, el, slider, fit, theme, niceStep, onTheme } = QUtil, { r, N, EV } = Atom;
  const RY = EV / 2, LET = 'spdf', TEAL = '#2a9d8f', all = q => [...document.querySelectorAll(q)], press = (q, key, v) => all(q).forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(v)));
  const cap = t => t.replace(/^./, c => c.toUpperCase());
  let step = 0;

  /* Лента под плъзгач: помни накъде е бягала опашката при всяка пробвана стойност.
   * Там, където двата цвята се допират, има търсено решение. */
  class Trail {
    constructor(box, ticks) { this.ticks = ticks; this.c = el('canvas'); box.append(this.c); this.sets = {}; this.key = null; }
    use(key) { if (key !== this.key) this.last = null; this.key = key; this.sets[key] ||= { seen: [], hits: {} }; }
    mark(k, dir, region) { // region = брой възли; при еднакъв брой между две проби няма нищо пропуснато
      const s = this.sets[this.key].seen, p = this.last; s[k] = [dir, region];
      if (p !== null && s[p] && s[p][1] === region) for (let i = Math.min(p, k); i < Math.max(p, k); i++) s[i] = [dir, region];
      this.last = k;
    }
    hit(k, name) { this.sets[this.key].hits[name] = k; this.last = null; }
    /* съседни проби от двете страни на още ненамерено решение */
    gap() {
      const { seen, hits } = this.sets[this.key]; let p = -1;
      for (let i = 0; i <= this.ticks; i++) if (seen[i]) { if (p >= 0 && Math.abs(seen[p][1] - seen[i][1]) === 1 && !Object.values(hits).some(h => h >= p && h <= i)) return [p, i]; p = i; }
      return null;
    }
    draw() {
      const { g, W } = fit(this.c), t = theme(), { seen, hits } = this.sets[this.key] || { seen: [], hits: {} }, X = k => 8 + k / this.ticks * (W - 16), w = (W - 16) / this.ticks + 0.6;
      g.fillStyle = t.line; g.fillRect(8, 2, W - 16, 7);
      seen.forEach((s, k) => { g.fillStyle = s[0] > 0 ? t.accent : t.hot; g.fillRect(X(k) - w / 2, 2, w, 7); });
      g.fillStyle = t.ink; g.textAlign = 'center'; g.textBaseline = 'top'; g.font = '12px Roboto, Arial, sans-serif';
      for (const n in hits) { g.fillRect(X(hits[n]) - 1, 0, 2, 11); g.fillText(n, X(hits[n]), 13); }
    }
  }

  /* ================= стъпки 1 и 2: търсене на енергиите ================= */
  let l = 0, tick = 60, caught = null, hint = '';
  /* Равни разстояния по плъзгача са равни стъпки по √(13,6 eV/|E|), така всяко ниво е еднакво лесно за улучване.
   * Енергията никога не се закръгля към ниво: вълната се смята точно за избраната стойност. */
  const found = new Map(), TICKS = 3600, S0 = 0.95, S1 = 4.5, FLAT = 0.12;
  const sAt = k => S0 + (S1 - S0) * k / TICKS, energyAt = k => -RY / sAt(k) ** 2, edge = v => 2 * v * v + 3 * v;
  const energy = slider('Енергия', 0, TICKS, 1, tick, v => { tick = v; search(); }, v => fmt(energyAt(v), 3) + ' eV');
  $('energy').append(energy);
  const trail = new Trail(energy, TICKS), VeffEV = x => (-1 / x + l * (l + 1) / (2 * x * x)) * EV;

  function wave() { // решението при избраната енергия и стойността му в десния край на графиката
    const v = sAt(tick), o = Atom.outward(l, Atom.coulomb, energyAt(tick) / EV, true), u = Float64Array.from(o.y, (y, i) => i <= o.end ? y * Math.sqrt(r[i]) : NaN);
    let m = 0, last = 0; for (let i = 0; i < N && r[i] <= edge(v); i++) { last = u[i]; if (r[i] < 2 * v * v) m = Math.max(m, Math.abs(u[i])); }
    return { u, m, end: last / m, nodes: o.nodes };
  }
  let now = null;
  function search() {
    now = wave(); caught = null; hint = '';
    if (Math.abs(now.end) < FLAT) { // вълната остава при нулата до края на графиката
      caught = Math.round(sAt(tick)); const key = caught + LET[l], k = caught - l - 1, off = Math.abs(sAt(tick) - caught), old = found.get(key);
      if (!old || off < old.off) { found.set(key, { n: caught, l, E: energyAt(tick), off }); trail.hit(tick, key); } else trail.last = null;
      $('message').textContent = `Намери ${key}! Опашката затихва и вълната се побира. ${k === 0 ? 'Няма възли.' : 'Възли: ' + k + '.'}`;
      progress();
    } else {
      trail.mark(tick, now.nodes % 2 ? -1 : 1, now.nodes);
      const g = trail.gap(); if (g) hint = ` Но между ${fmt(energyAt(g[0]), 3)} и ${fmt(energyAt(g[1]), 3)} eV посоката се обръща: там има ниво.`;
    }
    trail.draw(); drawRadial(); listFound();
  }
  function listFound() {
    const rows = [...found.values()].filter(f => step > 0 || f.l === 0).sort((a, b) => a.E - b.E || a.l - b.l);
    $('found').replaceChildren(...rows.map(f => el('tr', {}, ...[f.n + LET[f.l], f.n - f.l - 1, fmt(f.E, 2), step ? f.n : fmt(f.E * f.n * f.n, 1)].map(t => el('td', { textContent: t })))));
    $('extra').textContent = step ? 'възли + l + 1' : 'E·n²';
    drawLadder(rows);
  }
  function drawLadder(rows) {
    const { g, W, H } = fit($('ladder')), t = theme(), cols = step ? 4 : 1, L = 46, B = H - 24, top = 14, Y = e => top + (-e / 14.5) ** 0.55 * (B - top), w = (W - L - 12) / cols;
    g.fillStyle = t.soft; g.textBaseline = 'middle';
    for (const e of [0, -1, -3, -6, -10, -14]) { g.strokeStyle = t.line; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(L, Y(e)); g.lineTo(W - 10, Y(e)); g.stroke(); g.globalAlpha = 1; g.textAlign = 'right'; g.fillText(fmt(e, 0), L - 8, Y(e)); }
    g.textAlign = 'center'; for (let i = 0; i < cols; i++) g.fillText(LET[i], L + w * (i + 0.5), H - 9);
    for (const f of rows) {
      const x = L + w * f.l; g.strokeStyle = f.l === l && f.n === caught ? t.hot : t.accent; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w * 0.18, Y(f.E)); g.lineTo(x + w * 0.82, Y(f.E)); g.stroke();
      g.fillStyle = t.ink; g.textAlign = 'left'; g.fillText(f.n + LET[f.l], x + w * 0.84, Y(f.E) + (f.n === 4 ? -4 : 2));
    }
  }
  function drawRadial() {
    const { g, W, H } = fit($('radial')), t = theme(), Eev = energyAt(tick), E = Eev / EV;
    const L = 46, R = W - 12, rmax = edge(sAt(tick)), mid = Math.round(H * 0.46), X = x => L + x / rmax * (R - L);
    // горе: потенциал и енергия
    const lo = -16.5, hi = 4, T = 12, B = mid - 10, Y = e => T + (hi - e) / (hi - lo) * (B - T);
    g.textBaseline = 'middle'; g.textAlign = 'right'; g.lineWidth = 1;
    for (let e = -15; e <= 0; e += 5) { g.strokeStyle = t.line; g.beginPath(); g.moveTo(L, Y(e)); g.lineTo(R, Y(e)); g.stroke(); g.fillStyle = t.soft; g.fillText(fmt(e, 0), L - 7, Y(e)); }
    g.fillText('eV', L - 7, T + 4);
    g.save(); g.beginPath(); g.rect(L, T, R - L, B - T); g.clip();
    const disc = 1 - 2 * l * (l + 1) * -E; // класически разрешена област: E > V
    if (disc > 0) { const a = (1 - Math.sqrt(disc)) / (-2 * E), b = (1 + Math.sqrt(disc)) / (-2 * E); g.fillStyle = t.hot; g.globalAlpha = 0.13; g.fillRect(X(a), T, X(b) - X(a), B - T); g.globalAlpha = 1; }
    const pot = f => { g.beginPath(); for (let i = 1; i <= 600; i++) { const x = rmax * (i / 600) ** 2, y = Y(Math.max(-40, Math.min(40, f(x)))); i > 1 ? g.lineTo(X(x), y) : g.moveTo(X(x), y); } g.stroke(); };
    if (l) { g.strokeStyle = t.soft; g.setLineDash([4, 4]); g.lineWidth = 1.2; pot(x => -EV / x); g.setLineDash([]); }
    g.strokeStyle = t.ink; g.lineWidth = 2; pot(VeffEV);
    g.strokeStyle = t.hot; g.beginPath(); g.moveTo(L, Y(Eev)); g.lineTo(R, Y(Eev)); g.stroke(); g.restore();
    if (l) { g.fillStyle = t.soft; g.textAlign = 'right'; g.fillText('пунктир: без центробежната част', R - 6, T + 10); }
    // долу: решението
    const T2 = mid + 8, B2 = H - 28, y0 = (T2 + B2) / 2, amp = (B2 - T2) * 0.36, { u, m } = now; let escape = 0;
    g.strokeStyle = t.line; g.lineWidth = 1; g.beginPath(); g.moveTo(L, y0); g.lineTo(R, y0); g.stroke();
    g.save(); g.beginPath(); g.rect(L, T2, R - L, B2 - T2); g.clip(); g.strokeStyle = t.accent; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(0), y0);
    for (let i = 0; i < N && r[i] <= rmax; i++) {
      const y = y0 - amp * u[i] / m; g.lineTo(X(r[i]), Math.max(-1e4, Math.min(1e4, y)));
      if (y < T2 || y > B2) { escape = y < T2 ? 1 : -1; break; }
    }
    if (caught) { g.stroke(); g.lineTo(R, y0); g.closePath(); g.fillStyle = t.accent; g.globalAlpha = 0.25; g.fill(); g.globalAlpha = 1; } else g.stroke();
    g.restore();
    g.fillStyle = t.soft; g.textAlign = 'center'; g.textBaseline = 'top'; const s = niceStep(rmax, W < 500 ? 5 : 9);
    for (let x = 0; x < rmax * 0.96; x += s) g.fillText(fmt(x, 0), X(x), B2 + 7);
    g.textAlign = 'right'; g.fillText('r / a₀', R, B2 + 7);
    if (!caught) $('message').textContent = escape ? `Опашката бяга ${escape > 0 ? 'нагоре' : 'надолу'}: вълната расте без край, това не е възможно състояние.` + hint : 'Почти. Помести съвсем малко.';
  }
  const nudge = d => /* под един пиксел */ { tick = Math.max(0, Math.min(TICKS, tick + d)); energy.set(tick); search(); };
  $('down').onclick = () => nudge(-3); $('up').onclick = () => nudge(3);
  function setL(v) { l = v; trail.use('l' + v); press('[data-l]', 'l', v); search(); }
  all('[data-l]').forEach(b => { b.onclick = () => setL(+b.dataset.l); });

  /* ================= стъпка 3: вълна върху сфера ================= */
  let m = 0.4, nu = 0.5, mix = 'plus', morph = 0, morphed = false, clock = 0;
  const shapes = new Set(), NU = 440, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mFit = () => Number.isInteger(m), lFit = () => { const q = Math.round(nu); return mFit() && q >= m && q <= 3 && Math.abs(nu - q) < 0.065 ? q : null; };
  const mSlider = slider('Вълни в един кръг', 0, 300, 1, 40, v => { const q = Math.round(v / 100); m = Math.abs(v - 100 * q) < 6 ? q : v / 100; angular(); }, v => { const q = Math.round(v / 100); return Math.abs(v - 100 * q) < 6 ? 'm = ' + q : fmt(v / 100, 2); });
  const nuSlider = slider('L² = λħ²', 0, NU, 1, 50, v => { nu = v / 100; angular(); }, v => { const q = Math.round(v / 100), f = Math.abs(v / 100 - q) < 0.065 ? q : v / 100; return 'λ = ' + fmt(f * (f + 1), 2); });
  $('m-slider').append(mSlider); $('nu-slider').append(nuSlider);
  const trailNu = new Trail(nuSlider, NU);
  $('morph').append(slider('Върху сферата', 0, 100, 1, 0, v => { morph = v / 100; if (v > 60 && lFit() !== null) { morphed = true; progress(); } drawShape(); }, v => v < 5 ? '' : v > 95 ? 'като в учебника' : ''));

  /* Θ(θ) от северния полюс надолу при дадени m и ν, λ = ν(ν+1) */
  const NTH = 720;
  function meridian(mm, v) {
    const lam = v * (v + 1), H = Math.PI / NTH, out = new Float64Array(NTH + 1), f = (t, a, b) => -b / Math.tan(t) - (lam - mm * mm / Math.sin(t) ** 2) * a;
    const c = -(lam - mm * (mm + 1)) / (4 * (mm + 1)), t0 = H; // ред около полюса: θ^m(1 + cθ²)
    let a = t0 ** mm * (1 + c * t0 * t0), b = mm * t0 ** (mm - 1) + (mm + 2) * c * t0 ** (mm + 1); if (mm === 0) b = 2 * c * t0;
    out[0] = mm === 0 ? 1 : 0; out[1] = a;
    for (let i = 1; i < NTH - 1; i++) {
      const t = i * H, k1 = b, q1 = f(t, a, b), k2 = b + H / 2 * q1, q2 = f(t + H / 2, a + H / 2 * k1, k2), k3 = b + H / 2 * q2, q3 = f(t + H / 2, a + H / 2 * k2, k3), k4 = b + H * q3, q4 = f(t + H, a + H * k3, k4);
      a += H / 6 * (k1 + 2 * k2 + 2 * k3 + k4); b += H / 6 * (q1 + 2 * q2 + 2 * q3 + q4); out[i + 1] = a;
    }
    out[NTH] = out[NTH - 1]; let top = 0; for (let i = 0; i <= NTH * 0.6; i++) top = Math.max(top, Math.abs(out[i])); for (let i = 0; i <= NTH; i++) out[i] /= top; return out;
  }
  function closedMeridian(mm, q) { // при точно решение южната половина е огледална на северната
    const o = meridian(mm, q), sg = (q - mm) % 2 ? -1 : 1; for (let i = 0; i < NTH / 2; i++) o[NTH - i] = sg * o[i];
    let top = 0; for (const v of o) top = Math.max(top, Math.abs(v)); return o.map(v => v / top);
  }
  let theta = null;
  function angular() {
    const q = lFit(); press('[data-mix]', 'mix', mix);
    $('ring-message').textContent = mFit() ? (m === 0 ? 'm = 0: еднаква навсякъде, няма обикаляне. Затваря се.' : `m = ${m}: след една обиколка вълната попада точно върху себе си.`) : 'След една обиколка вълната не съвпада със себе си. Виж прекъсването вдясно.';
    if (!mFit()) { theta = null; trailNu.key = null; $('meridian-message').textContent = 'Първо затвори вълната по екватора.'; }
    else {
      trailNu.use('m' + m);
      if (q !== null) {
        theta = closedMeridian(m, q); trailNu.hit(q * 100, 'l = ' + q); shapes.add(q + ',' + m);
        $('meridian-message').textContent = `Побира се! l = ${q}, λ = l(l + 1) = ${q * (q + 1)}. ${q === m ? 'Без възли между полюсите.' : 'Възли между полюсите: ' + (q - m) + '.'}`;
      } else {
        theta = meridian(m, nu); let n = 0; for (let i = 2; i < NTH; i++) if (theta[i] * theta[i - 1] < 0) n++;
        trailNu.mark(Math.round(nu * 100), n % 2 ? -1 : 1, n); const g = trailNu.gap();
        $('meridian-message').textContent = `При южния полюс вълната бяга ${n % 2 ? 'надолу' : 'нагоре'}.` + (g ? ' Посоката ѝ се обърна някъде между пробваните стойности: там има решение.' : ' Мести λ.');
      }
    }
    trailNu.draw(); drawMeridian(); drawRing(); drawShape(); catalog(); progress();
  }
  function drawRing() {
    const { g, W, H } = fit($('ring')), t = theme(), cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.31, A = R * 0.36, dir = mix === 'minus' ? -1 : 1;
    if (!W) return;
    g.strokeStyle = t.line; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    const wave = (f, color, w, colored) => {
      g.lineWidth = w; let px, py;
      for (let i = 0; i <= 360; i++) {
        const p = i * Math.PI / 180, q = R + A * f(p), x = cx + q * Math.cos(p), y = cy - q * Math.sin(p);
        if (i) { g.strokeStyle = colored ? colored(p) : color; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); } px = x; py = y;
      }
    };
    const run = s => p => Math.cos(s * m * p - clock);
    if (mix === 'both' && m) {
      wave(run(1), t.soft, 1); wave(run(-1), t.soft, 1);
      wave(p => Math.cos(m * p) * Math.cos(clock) * 1.5, '', 4, p => Math.cos(m * p) >= 0 ? 'hsl(0 75% 55%)' : 'hsl(180 75% 45%)');
    } else wave(run(dir), '', 4, p => QUtil.hue(dir * m * p));
    if (!mFit()) { // разликата между началото и края на обиколката
      const a = R + A * (mix === 'both' ? 1.5 * Math.cos(clock) : run(dir)(0)), b = R + A * (mix === 'both' ? 1.5 * Math.cos(2 * Math.PI * m) * Math.cos(clock) : run(dir)(2 * Math.PI));
      g.strokeStyle = t.hot; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + a, cy); g.lineTo(cx + b, cy); g.stroke();
      g.fillStyle = t.hot; for (const q of [a, b]) { g.beginPath(); g.arc(cx + q, cy, 5, 0, 7); g.fill(); }
    }
    g.fillStyle = t.soft; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('поглед отгоре', cx, cy - 8);
    g.fillText(mix === 'both' && m ? 'тънки: двете вълни' : '', cx, cy + 10);
  }
  function drawMeridian() {
    const { g, W, H } = fit($('meridian')), t = theme(), L = 14, R = W - 14, B = H - 26, T = 10, y0 = (T + B) / 2, X = i => L + i / NTH * (R - L), amp = (B - T) * 0.36;
    if (!W) return;
    g.strokeStyle = t.line; g.lineWidth = 1; g.beginPath(); g.moveTo(L, y0); g.lineTo(R, y0); g.stroke();
    g.fillStyle = t.soft; g.textBaseline = 'top'; g.textAlign = 'left'; g.fillText('северен полюс', L, B + 7); g.textAlign = 'center'; g.fillText('екватор', (L + R) / 2, B + 7); g.textAlign = 'right'; g.fillText('южен полюс', R, B + 7);
    if (!theta) return;
    g.save(); g.beginPath(); g.rect(0, T, W, B - T); g.clip(); g.strokeStyle = t.accent; g.lineWidth = 2.5; g.beginPath();
    for (let i = 0; i <= NTH; i++) { const y = y0 - amp * theta[i], c = Math.max(-1e4, Math.min(1e4, y)); i ? g.lineTo(X(i), c) : g.moveTo(X(i), c); if (c < T || c > B) break; }
    g.stroke(); if (lFit() !== null) { g.lineTo(R, y0); g.lineTo(L, y0); g.fillStyle = t.accent; g.globalAlpha = 0.25; g.fill(); } g.restore();
  }
  const view = new SphereView($('shape'), { redraw: () => drawShape() }), NT = 40, NP = 72;
  function drawShape() {
    if (!$('shape').clientWidth) return; // панелът още е скрит
    view.begin([[[1, 0, 0], ''], [[0, 0, 1], 'север'], [[0, 0, -1], 'юг']]);
    const g = view.g;
    if (lFit() === null) { g.fillStyle = view.t.soft; g.textAlign = 'center'; g.fillText('Още няма форма: вълната трябва да се побере и по екватора, и по меридиана.', view.cx, view.cy - view.R * 0.45, view.R * 2.6); return; }
    mesh(view, theta, m, mix, morph);
  }
  function mesh(view, theta, m, mix, morph) {
    const g = view.g;
    const amp = [], P = [];
    for (let i = 0; i <= NT; i++) for (let j = 0; j <= NP; j++) {
      const a = theta[Math.round(i * NTH / NT)], ph = 2 * Math.PI * j / NP, standing = mix === 'both', c = Math.cos(m * ph), s = standing ? 0 : Math.sin(m * ph) * (mix === 'minus' ? -1 : 1), x = a * c, y = a * s, w = Math.hypot(x, y), q = (1 - morph) + morph * w, th = Math.PI * i / NT;
      amp.push([x, y, w]); P.push(view.P([q * Math.sin(th) * Math.cos(ph), q * Math.sin(th) * Math.sin(ph), q * Math.cos(th)]));
    }
    const quads = [];
    for (let i = 0; i < NT; i++) for (let j = 0; j < NP; j++) {
      const k = [i * (NP + 1) + j, i * (NP + 1) + j + 1, (i + 1) * (NP + 1) + j + 1, (i + 1) * (NP + 1) + j], [a, b, c, d] = k.map(n => P[n]), sum = n => k.reduce((v, z) => v + amp[z][n], 0) / 4;
      const u = [c[0] - a[0], c[1] - a[1], (c[2] - a[2]) * view.R], v = [d[0] - b[0], d[1] - b[1], (d[2] - b[2]) * view.R], nz = u[0] * v[1] - u[1] * v[0], len = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], nz);
      if (len < 0.02) continue;
      quads.push([a[2] + b[2] + c[2] + d[2], a, b, c, d, Math.atan2(sum(1), sum(0)) * 180 / Math.PI, Math.abs(nz) / len, Math.min(1, sum(2) + morph)]);
    }
    quads.sort((p, q) => p[0] - q[0]); g.lineWidth = 0.8;
    for (const [, a, b, c, d, h, n, w] of quads) {
      g.fillStyle = g.strokeStyle = `hsl(${(h + 360) % 360} ${75 * w}% ${32 + 26 * n * (0.55 + 0.45 * w)}%)`;
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); g.stroke();
    }
  }
  function catalog() {
    const now = lFit(), kids = [el('span', { textContent: '' }), ...[-3, -2, -1, 0, 1, 2, 3].map(k => el('span', { textContent: fmt(k, 0), style: 'text-align:center' })), el('b', { textContent: 'общо' })];
    for (let q = 0; q <= 3; q++) {
      kids.push(el('span', { textContent: `l = ${q} (${LET[q]})` })); let n = 0;
      for (let k = -3; k <= 3; k++) {
        if (!shapes.has(q + ',' + Math.abs(k))) { kids.push(Math.abs(k) <= q ? el('span', { className: 'slot' }) : el('span')); continue; }
        n++; const b = el('button', { textContent: LET[q], title: `l = ${q}, m = ${k}`, onclick: () => { m = Math.abs(k); nu = q; mix = k < 0 ? 'minus' : 'plus'; mSlider.set(100 * m); nuSlider.set(100 * q); angular(); } });
        b.setAttribute('aria-pressed', q === now && Math.abs(k) === m && (mix === 'both' || (k < 0) === (mix === 'minus' && m > 0))); kids.push(b);
      }
      kids.push(el('b', { textContent: n || '' }));
    }
    $('catalog').replaceChildren(...kids);
  }
  all('[data-mix]').forEach(b => { b.onclick = () => { mix = b.dataset.mix; angular(); }; });
  let raf = 0;
  function animate() { raf = 0; if (step !== 2 || calm) return; clock = performance.now() / 700; drawRing(); raf = requestAnimationFrame(animate); }

  /* ================= стъпка 4: двете вълни заедно ================= */
  const ORBITALS = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2], [4, 0], [4, 1], [4, 2], [4, 3]], POINTS = 11000;
  let on = 1, ol = 0, om = 0, omix = 'both', cut = 0, orb = null; const seen = new Set();
  const small = new SphereView($('o-angular'), { redraw: () => drawAngular() }), big = new SphereView($('o-cloud'), { redraw: () => drawOrbital(), bare: true });
  const plural = (n, one, many) => n === 1 ? one : n + ' ' + many;
  function cdf(w) { let t = 0; const c = w.map(v => t += v); return () => { const q = Math.random() * t; let a = 0, b = c.length - 1; while (a < b) { const k = (a + b) >> 1; c[k] < q ? a = k + 1 : b = k; } return a; }; }
  function setOrbital() {
    om = Math.min(om, ol);
    const u = Atom.bound(ol, on - ol - 1, Atom.coulomb).u, th = closedMeridian(om, ol), H = Math.PI / NTH, standing = omix === 'both';
    let q = 0, R = r[N - 1]; for (let i = 0; i < N; i++) { q += u[i] * u[i] * r[i] * Atom.h; if (q > 0.985) { R = r[i]; break; } }
    /* точките са с гъстота |ψ|²: в обема, или върху равнината на разреза */
    const pr = cdf(Array.from(u, (v, i) => cut ? v * v : v * v * r[i])), pt = cdf(Array.from(th, (v, i) => v * v * (cut ? 1 : Math.sin(i * H)))), pts = [];
    while (pts.length < POINTS) {
      const i = pr(), k = pt(), x = r[i] * Math.exp((Math.random() - 0.5) * Atom.h) / R, t = (k + Math.random() - 0.5) * H, ph = cut ? (Math.random() < 0.5 ? 0 : Math.PI) : Math.random() * 2 * Math.PI, c = Math.cos(om * ph);
      if (x > 1.15 || (standing && !cut && Math.random() > c * c)) continue;
      const sign = u[i] * th[k] * (standing ? c : 1) < 0 ? 180 : 0, hue = (sign + (standing ? 0 : om * ph * 180 / Math.PI)) % 360;
      pts.push([x * Math.sin(t) * Math.cos(ph), x * Math.sin(t) * Math.sin(ph), x * Math.cos(t), Math.floor(hue / 15) % 24]);
    }
    orb = { u, th, R, pts, name: on + LET[ol] }; seen.add(orb.name + (cut ? '|' : ''));
    $('o-level').replaceChildren(el('span', { textContent: 'Ниво:' }), ...ORBITALS.map(([n, q]) => { const b = el('button', { textContent: n + LET[q], onclick: () => { on = n; ol = q; setOrbital(); } }); b.setAttribute('aria-pressed', n === on && q === ol); return b; }));
    const pick = (text, sel, f) => { const b = el('button', { textContent: text, onclick: () => { f(); setOrbital(); } }); b.setAttribute('aria-pressed', sel); return b; };
    $('o-m').replaceChildren(el('span', { textContent: 'По екватора:' }), ...Array.from({ length: ol + 1 }, (_, k) => pick('m = ' + k, k === om, () => { om = k; })), ...(om ? [pick('стояща вълна', standing, () => { omix = 'both'; }), pick('обикаляща', !standing, () => { omix = 'plus'; })] : []));
    press('[data-cut]', 'cut', cut);
    const rad = on - ol - 1, cone = ol - om, parts = [];
    if (rad) parts.push(plural(rad, 'една сфера', 'сфери') + ' около ядрото'); if (cone) parts.push(plural(cone, 'една повърхност', 'повърхности') + ' между полюсите'); if (om && standing) parts.push(plural(om, 'една равнина', 'равнини') + ' през оста');
    $('o-message').textContent = om && !standing ? `${orb.name}, обикаляща вълна: няма нулеви равнини през оста, вместо това фазата (цветът) се завърта ${om === 1 ? 'веднъж' : om + ' пъти'} за една обиколка.`
      : parts.length ? `${orb.name}: вълната е нула върху ${parts.join(', ')}. Общо ${on - 1}.` : `${orb.name}: вълната не става нула никъде.`;
    drawOrbitals(); progress();
  }
  function drawOrbitals() { drawPart(); drawAngular(); drawOrbital(); }
  function drawPart() {
    const { g, W, H } = fit($('o-radial')), t = theme(), L = 14, R = W - 14, B = H - 26, T = 10, y0 = (T + B) / 2, X = x => L + x / orb.R * (R - L); let top = 0; for (const v of orb.u) top = Math.max(top, Math.abs(v));
    g.strokeStyle = t.line; g.beginPath(); g.moveTo(L, y0); g.lineTo(R, y0); g.stroke(); g.lineWidth = 3; let p = null;
    for (let i = 0; i < N && r[i] <= orb.R; i++) { const q = [X(r[i]), y0 - orb.u[i] / top * (B - T) * 0.47]; if (p) { g.strokeStyle = orb.u[i] >= 0 ? 'hsl(0 75% 55%)' : 'hsl(180 75% 45%)'; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } p = q; }
    g.fillStyle = t.ink; for (let i = 1; i < N && r[i] <= orb.R; i++) if (orb.u[i] * orb.u[i - 1] < 0) { g.beginPath(); g.arc(X(r[i]), y0, 5, 0, 7); g.fill(); }
    g.fillStyle = t.soft; g.textBaseline = 'top'; g.textAlign = 'center'; const s = niceStep(orb.R, 6); for (let x = 0; x < orb.R * 0.88; x += s) g.fillText(fmt(x, 0), X(x), B + 7); g.textAlign = 'right'; g.fillText('r / a₀', R, B + 7);
  }
  function drawAngular() { if (!$('o-angular').clientWidth) return; small.begin([[[0, 0, 1], ''], [[0, 0, -1], '']]); mesh(small, orb.th, om, omix, 1); }
  function drawOrbital() {
    if (!$('o-cloud').clientWidth) return;
    big.begin([[[0, 0, 1], 'z'], [[1, 0, 0], 'x'], [[0, 1, 0], 'y']]); const g = big.g, bins = Array.from({ length: 48 }, () => []);
    for (const p of orb.pts) { const q = big.P(p); bins[p[3] + (q[2] > -1e-9 ? 24 : 0)].push(q); }
    bins.forEach((b, k) => { g.fillStyle = `hsl(${k % 24 * 15} 80% ${k < 24 ? 42 : 55}%)`; g.globalAlpha = k < 24 ? 0.5 : 0.8; for (const q of b) g.fillRect(q[0] - 0.9, q[1] - 0.9, 1.8, 1.8); }); g.globalAlpha = 1;
  }
  all('[data-cut]').forEach(b => { b.onclick = () => { cut = +b.dataset.cut; big.yaw = cut ? -Math.PI / 2 : 0.55; big.pitch = cut ? 0 : 0.32; /* разрезът се гледа отпред */ setOrbital(); }; });

  /* ================= стъпка 5: екранирана яма и таблицата ================= */
  const EL = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
  const NAMES = 'водород хелий литий берилий бор въглерод азот кислород флуор неон натрий магнезий алуминий силиций фосфор сяра хлор аргон калий калций скандий титан ванадий хром манган желязо кобалт никел мед цинк галий германий арсен селен бром криптон'.split(' ');

  const BLOCK = t => [t.accent, t.hot, TEAL], RW = 24, PX = 320, xs = Array.from({ length: PX + 1 }, (_, i) => RW * (Math.max(i, 0.5) / PX) ** 2);
  let Z = 1, reached = 1, wl = 0;
  const lastOf = z => { const a = Atom.config(z), b = Atom.config(z - 1); return Atom.ORB.find(o => (a[o.name] || 0) > (b[o.name] || 0)); };
  const place = z => { // [ред, колона]
    if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
    if (z <= 10) return [2, z <= 4 ? z - 2 : z + 8]; if (z <= 18) return [3, z <= 12 ? z - 10 : z]; return [4, z - 18];
  };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = n => String(n).split('').map(d => SUP[d]).join(''), atomsSeen = {};
  /* За всяко l: първото незапълнено ниво; плюс запълнените, които се виждат в прозореца */
  function atom(z) {
    if (atomsSeen[z]) return atomsSeen[z];
    const a = Atom.lastElectron(z), V = a.core.V, full = a.levels.filter(b => b.occ === b.cap), free = [0, 1, 2].map(q => {
      const n = q + 1 + full.filter(b => b.l === q).length, known = a.levels.find(b => b.l === q && b.n === n);
      return known || { name: n + LET[q], n, l: q, occ: 0, cap: 4 * q + 2, ...Atom.bound(q, n - q - 1, V) };
    });
    let q = 0, core = 0; for (let i = 0; i < N && z > 1; i++) { q += a.core.D[i] * r[i] * Atom.h; if (q > 0.95 * (z - 1)) { core = r[i]; break; } }
    for (const b of free) { let s = 0; for (let i = 0; i < N && r[i] < core; i++) s += b.u[i] ** 2 * r[i] * Atom.h; b.inside = s; }
    const next = free.map(b => ({ name: b.n + 1 + LET[b.l], n: b.n + 1, l: b.l, occ: 0, cap: b.cap, ...Atom.bound(b.l, b.n - b.l, V) })); // следващото празно ниво над всяко от тях
    const best = free.reduce((p, b) => b.E < p.E ? b : p);
    return atomsSeen[z] = { full, free, next, best, core, lo: 2.6 * best.E * EV, V: xs.map(x => { const k = Math.min(N - 2, Math.log(x / r[0]) / Atom.h), i = Math.floor(k); return (V[i] * r[i] + (k - i) * (V[i + 1] * r[i + 1] - V[i] * r[i])) / x; }) };
  }
  let shown = null, anim = 0;
  function drawWell(smooth) {
    const { g, W, H } = fit($('well')); if (!W) return;
    const t = theme(), C = BLOCK(t), a = atom(Z), side = Math.max(120, Math.min(300, W * 0.32)), L = 46, R = W - side - 14, T = 24, B = H - 30, hi = -a.lo * 0.25, Y = e => T + (hi - e) / (hi - a.lo) * (B - T), X = x => L + Math.sqrt(x / RW) * (R - L), clampY = y => Math.max(T - 60, Math.min(B + 60, y));
    const target = { solid: a.V.map((v, i) => clampY(Y((v + wl * (wl + 1) / (2 * xs[i] ** 2)) * EV))), dash: xs.map(x => clampY(Y((-1 / x + wl * (wl + 1) / (2 * x * x)) * EV))) };
    cancelAnimationFrame(anim); let from = smooth && shown && !calm ? shown : target; const t0 = performance.now();
    const frame = () => {
      const k = from === target ? 1 : Math.min(1, (performance.now() - t0) / 450), e = k * k * (3 - 2 * k), mix = n => target[n].map((y, i) => from[n][i] + (y - from[n][i]) * e);
      shown = { solid: mix('solid'), dash: mix('dash') }; paint(shown, k === 1); if (k < 1) anim = requestAnimationFrame(frame);
    };
    const paint = (s, still) => {
      g.clearRect(0, 0, W, H); g.textBaseline = 'middle'; g.lineWidth = 1; const st = niceStep(-a.lo, 6);
      for (let e = 0; e > a.lo; e -= st) { g.strokeStyle = t.line; g.beginPath(); g.moveTo(L, Y(e)); g.lineTo(W - 10, Y(e)); g.stroke(); g.fillStyle = t.soft; g.textAlign = 'right'; g.fillText(fmt(e, st < 1 ? 1 : 0), L - 7, Y(e)); }
      g.fillStyle = t.soft; g.fillText('eV', L - 7, 12);
      g.save(); g.beginPath(); g.rect(L, T, R - L, B - T); g.clip();
      if (a.core) { const q = g.createLinearGradient(L, 0, X(a.core * 1.3), 0); q.addColorStop(0, t.soft); q.addColorStop(0.75, t.soft); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.globalAlpha = 0.16; g.fillRect(L, T, X(a.core * 1.3) - L, B - T); }
      g.fillStyle = t.accent; g.globalAlpha = 0.25; g.beginPath(); xs.forEach((x, i) => i ? g.lineTo(X(x), s.dash[i]) : g.moveTo(X(x), s.dash[i])); for (let i = PX; i >= 0; i--) g.lineTo(X(xs[i]), Math.max(s.solid[i], s.dash[i])); g.fill(); g.globalAlpha = 1;
      const curve = (ys, dash, w, c) => { g.setLineDash(dash); g.lineWidth = w; g.strokeStyle = c; g.beginPath(); xs.forEach((x, i) => i ? g.lineTo(X(x), ys[i]) : g.moveTo(X(x), ys[i])); g.stroke(); g.setLineDash([]); };
      curve(s.dash, [5, 5], 1.4, t.ink); curve(s.solid, [], 2.2, t.ink);
      if (still) for (const b of [...a.full, a.next[wl], a.free[wl]].filter(b => b.l === wl && b.E * EV > a.lo)) {
        const y = Y(b.E * EV), main = b === a.free[wl]; let top = 0; for (const v of b.u) top = Math.max(top, Math.abs(v));
        g.globalAlpha = main ? 1 : 0.35; g.strokeStyle = C[wl]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke();
        g.lineWidth = main ? 3 : 2; g.beginPath(); g.moveTo(L, y); for (let i = 0; i < N && r[i] <= RW; i++) g.lineTo(X(r[i]), y - b.u[i] / top * (B - T) * 0.12); g.stroke(); g.globalAlpha = 1;
      }
      g.restore();
      g.fillStyle = t.soft; g.textAlign = 'center'; for (const x of W < 560 ? [0, 1, 4, 9] : [0, 0.5, 1, 2, 4, 8, 12, 16]) g.fillText(fmt(x, x % 1 ? 1 : 0), X(x), B + 14); g.textAlign = 'right'; g.fillText('r / a₀', R, B + 14);
      if (a.core) { g.textAlign = 'left'; g.fillText(W < 560 ? 'облак' : 'вътрешните електрони', L + 4, 12); }
      const cw = (W - 10 - R - 10) / 3; g.textAlign = 'center';
      for (let q = 0; q < 3; q++) {
        const x = R + 10 + q * cw; if (q === wl) { g.fillStyle = C[q]; g.globalAlpha = 0.1; g.fillRect(x + 1, T, cw - 2, B - T); g.globalAlpha = 1; }
        g.fillStyle = q === wl ? t.ink : t.soft; g.fillText(LET[q], x + cw / 2, B + 14);
        const f = a.free[q], y0 = Y(-RY / f.n ** 2); g.strokeStyle = t.soft; g.lineWidth = 1.5; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x + 6, y0); g.lineTo(x + cw - 6, y0); g.stroke(); g.setLineDash([]);
        for (const b of [...a.full, a.next[q], f].filter(b => b.l === q && b.E * EV > a.lo)) {
          const y = Y(b.E * EV); g.globalAlpha = b === f ? 1 : 0.4; g.strokeStyle = C[q]; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x + cw - 6, y); g.stroke(); g.globalAlpha = 1;
          g.fillStyle = b === f ? t.ink : t.soft; const text = b.name + (b.occ ? sup(b.occ) : '') + (cw > 80 ? ' ' + fmt(b.E * EV, 1) : ''), ty = y + (b === a.next[q] ? -11 : 12);
          g.strokeStyle = t.bg; g.lineWidth = 4; g.strokeText(text, x + cw / 2, ty); g.fillText(text, x + cw / 2, ty); // празното горно ниво е надписано отгоре
        }
      }
    };
    frame();
  }
  function note() {
    const a = atom(Z), b = a.free[wl], h = -RY / b.n ** 2, e = b.E * EV; let s;
    if (Z === 1) s = 'При водорода няма други електрони, затова двете криви съвпадат. Долу вдясно е ниво 1s.';
    else {
      s = `${b.name}: при водорода е на ${fmt(h, 1)} eV (пунктир вдясно), тук е на ${fmt(e, 1)} eV. `;
      if (wl === 0) s += 'Няма бариера: вълната има гърбици и вътре, до самото ядро, където привличането е много по-силно (там ямата продължава далеч под графиката).';
      else if (b.inside > 0.6) s += 'Вълната седи почти изцяло във вътрешната яма, затова нивото е паднало много.';
      else if (b.inside > 0.15) s += 'Вътре вече има дълбока яма, но тя е тясна: само част от вълната се побира там.';
      else if (e > h * 1.12) s += 'Бариерата държи вълната извън облака, а там всичко е почти като при водорода. Затова нивото почти не мърда.';
      else s += 'Бариерата избутва вълната навън. Само малка част от нея достига зацветената област, но и това я сваля.';
    }
    $('well-note').textContent = s;
  }
  const cells = EL.map((s, i) => { const z = i + 1, [row, col] = place(z), b = el('button', { textContent: s, title: `${z} ${NAMES[i]}`, onclick: () => goTo(z) }); b.style.gridRow = row; b.style.gridColumn = col; return b; });
  $('ptable').append(...cells);
  function goTo(z, text) { Z = z; reached = Math.max(reached, z); $('tmessage').textContent = text || ''; drawTable(true); progress(); }
  function drawTable(smooth) {
    const a = atom(Z);
    cells.forEach((b, i) => { b.className = i + 1 < reached ? lastOf(i + 1).name[1] : ''; b.setAttribute('aria-pressed', i + 1 === Z); b.style.opacity = i + 1 <= reached ? 1 : 0.45; });
    $('levels-title').textContent = `${cap(NAMES[Z - 1])}, Z = ${Z}: къде отива ${Z === 1 ? 'единственият' : 'последният'} електрон?`;
    $('full').textContent = a.full.length ? 'Вече пълни: ' + a.full.map(b => b.name + sup(b.cap)).join(' ') + '.' : 'Всички нива са свободни.';
    press('[data-well]', 'well', wl);
    $('levels').replaceChildren(...a.free.map(b => el('button', { onclick: () => put(b) }, el('span', { textContent: b.name }), el('span', { className: 'seats' }, ...Array.from({ length: b.cap }, (_, i) => el('i', { className: i < b.occ ? 'on' : '' }))), el('span', { textContent: `${b.cap - b.occ} ${b.cap - b.occ === 1 ? 'свободно' : 'свободни'}` }))));
    note(); drawWell(smooth);
  }
  function setWell(q) { wl = q; drawTable(true); }
  all('[data-well]').forEach(b => { b.onclick = () => setWell(+b.dataset.well); });
  function put(b) {
    const best = atom(Z).best;
    if (b !== best) { $('tmessage').textContent = `В ${b.name} електронът няма да остане: на графиката ${best.name} е по-ниско и той ще падне там.`; return; }
    let t = `${cap(NAMES[Z - 1])}: последният електрон е в ${best.name}.`;
    if (best.occ + 1 === best.cap) t += ` ${best.name} вече е пълна (${best.cap} места).`;
    if (Z === 19) t = 'Калий: 4s е под 3d, затова започва нов ред в таблицата.';
    if (Z === 21) t = 'Скандий: 3d вече е паднало във вътрешната яма. Започват преходните метали, 10 на брой.';
    if (Z === 24) t = 'Хром: по нашето правило 3d⁴4s². В природата още един електрон минава от 4s в 3d. Нивата са толкова близки, че решава взаимодействието между самите електрони.';
    if (Z === 29) t = 'Мед: по нашето правило 3d⁹4s², а в природата е 3d¹⁰4s¹, по същата причина като при хрома.';
    if (Z === 36) { reached = 37; $('tmessage').textContent = 'Криптон: готово! Всички 36 електрона са наредени с едно правило: най-ниското свободно място.'; drawTable(); progress(); return; }
    goTo(Z + 1, t);
  }

  /* ================= водене ================= */
  const has = (...k) => k.every(x => found.has(x));
  const steps = [
    { name: '1. Енергиите', lab: 'radial', q: 'Електрон е привлечен от протон. Кои отрицателни енергии са възможни?',
      options: [['Всяка', 'Така е при планетите. Да видим дали и вълната ще се съгласи.'], ['Само някои', 'Добре, но кои? Намери ги.'], ['Само една', 'Поне една наистина има. Провери дали е единствена.']],
      task: 'Мести енергията и гледай десния край на вълната. Лентата под плъзгача помни накъде е бягала опашката. Където двата цвята се допират, има ниво: приближи се бавно или с бутоните − и +. Намери поне три.',
      done: () => has('1s', '2s', '3s'),
      explain: ['Почти винаги вълната расте безкрайно далеч от ядрото. Това би означавало, че електронът почти сигурно е безкрайно далеч, тоест не е в атома. Само при отделни енергии опашката затихва. Квантуването не е добавено правило, а условие вълната да се побере.',
        'Виж последната колона: E·n² е винаги около −13,6 eV (малките разлики са от твоето нагласяване), а всяко следващо ниво има един възел повече.'] },
    { name: '2. Моментът', lab: 'radial', q: 'Сега електронът обикаля: l = 1. Спрямо 2s, най-ниското му ниво ще е…',
      options: [['По-високо', 'Логично: обикалянето добавя енергия. Провери.'], ['На същото място', 'Смело. Провери.'], ['По-ниско', 'Обикалянето може само да добавя енергия. Провери.']],
      task: 'Намери 2s при l = 0, после най-ниското ниво при l = 1 и най-ниското при l = 2.',
      done: () => has('2s', '2p', '3d'),
      explain: ['Обикалянето създава бариера, която държи вълната далеч от ядрото. Затова при l = 1 няма ниво на −13,6 eV. Най-ниското p-ниво е точно на височината на 2s.',
        'Един възел „струва“ точко колкото една единица момент: n = възли + l + 1. Това е съвпадение, което важи само когато зарядът се усеща еднакво на всяко разстояние. Запомни го: в стъпка 5 ще го развалим.'.replace('точко', 'точно')] },
    { name: '3. Формите', lab: 'angular', q: 'Дотук гледахме само разстоянието до ядрото. Но вълната е и около него, като върху сфера. Колко дължини на вълната могат да се наредят в един кръг по екватора?',
      options: [['Колкото и да е', 'Пробвай 1,4 и виж какво става след една обиколка.'], ['Само цял брой', 'Провери защо другите не стават.'], ['Само четен брой', 'Пробвай с 1 и с 2.']],
      task: 'А: нагласи вълната по екватора да се затвори. Б: мести λ, докато се побере и от полюс до полюс. Когато и двете станат, вдясно се появява вълната върху сферата. Намери всички за l = 0, 1 и 2, после изтегли плъзгача под сферата надясно.',
      done: () => morphed && ['0,0', '1,0', '1,1', '2,0', '2,1', '2,2'].every(k => shapes.has(k)),
      explain: ['Формите не са избрани от никого. Те са вълните, които се побират върху сфера: по екватора трябва да се затворят (m е цяло), а при полюсите не бива да избухват (λ = l(l + 1)). Това е същата идея като в стъпка 1.',
        '„Листата“ са само начин на рисуване: точките се отдалечават там, където вълната е силна. Между листата вълната е нула. Две вълни, които обикалят в противоположни посоки, дават стояща вълна и точно от нея идват листата встрани.',
        'Преброй реда „общо“: 1, 3, 5, 7. За всяко l има 2l + 1 различни вълни. Във всяка се побират по два електрона с противоположен спин, значи местата са 2 за s, 6 за p, 10 за d. Те ще ни трябват в стъпка 5.'] },
    { name: '4. Орбиталите', lab: 'orbital', q: 'Орбиталата е вълната по разстоянието, умножена по вълната върху сферата. Облакът на 2p има две отделни части. Колко ще има 3p?',
      options: [['Две', 'Сферата дава две. А какво прави възелът по разстоянието?'], ['Три', 'Провери в разреза.'], ['Четири', 'Провери в разреза.']],
      task: 'Разгледай 2s, 2p и 3p. После включи разреза и виж 3p отвътре.',
      done: () => ['2s', '2p', '3p|'].every(k => ['2s', '2p'].includes(k) ? seen.has(k) || seen.has(k + '|') : seen.has(k)),
      explain: ['Няма нищо ново: вземаме вълната от стъпка 2 и я умножаваме по вълната от стъпка 3. Където едната е нула, и произведението е нула. При 3p един възел по разстоянието и една нулева повърхност по сферата делят облака на 2 × 2 = 4 части.',
        'Преброй нулевите повърхности: 2s има една, 2p също има една. 3s, 3p и 3d имат по две. Общият им брой е n − 1. При водорода енергията зависи само от този брой, а не от това дали са сфери или равнини.'] },
    { name: '5. Таблицата', lab: 'table', q: 'При водорода 2s и 2p са на една височина. Литият има три електрона и два от тях вече са в 1s, близо до ядрото. Къде ще отиде третият?',
      options: [['В 2s', 'Стигни до лития и сравни ямите за s и p.'], ['В 2p', 'Стигни до лития и сравни ямите за s и p.'], ['Все едно', 'Така би било при водорода. Стигни до лития и виж какво се е променило.']],
      task: 'Вдясно на графиката са нивата за s, p и d. Слагай всеки нов електрон в най-ниското. Бутоните s, p и d показват защо нивото е там. Спри се на литий (Li), калий (K) и скандий (Sc). Може да прескачаш в таблицата. Стигни до галий (Ga).',
      done: () => reached >= 31,
      explain: ['Далеч от ядрото вътрешните електрони закриват всичко без един заряд и ямата е като при водорода. Вътре в облака закриването изчезва и ямата става много по-дълбока. Това е зацветената област.',
        'Бутоните s, p и d променят само центробежната част. При s няма бариера, вълната стига до дълбокото и нивото слиза най-много. При d бариерата оставя вътре само тясна яма. При калия тя още не може да задържи цялата вълна, затова 4s е под 3d. При скандия вече е достатъчно дълбока и 3d пада рязко.',
        'Блоковете в таблицата са широки 2, 6 и 10, защото толкова места има в s, p и d: 2l + 1 вълни върху сферата, по две за спина. Редът им идва от екранирането. Така формата на таблицата следва от едно изискване, вълната да се побере, и едно правило, най-ниското свободно място.'] }
  ];
  const doneSteps = new Set(), picked = {};
  const MODEL = 'Полето на вътрешните електрони е сметнато в браузъра с приближен модел (приближение на локалната плътност, без относителност и без отделен спин). Енергиите излизат твърде дълбоки: при калия −6,1 вместо −4,3 eV, а при хелия −38 вместо −24,6 eV. Редът на нивата обаче излиза от сметката, не е въведен на ръка.';
  const FINE = {
    radial: 'Енергиите са в електронволти, разстоянията в радиуси на Бор (a₀ ≈ 0,053 nm). Цветната ивица е областта, където класическият електрон би могъл да бъде. Нивото се брои за намерено, когато вълната остане близо до нулата чак до десния край на графиката. Търсят се нива до n = 4.',
    angular: 'Това е само ъгловата част на вълната. Повърхността вдясно не е граница на електрона. L² е квадратът на момента на импулса, в единици ħ².',
    orbital: 'Орбиталите са на водорода. Мащабът се променя така, че всяка да се вижда цялата: 4s всъщност е много по-голяма от 1s. Точките в разреза показват вероятността върху самата равнина.',
    table: 'Приближението: всеки електрон се движи в средното поле на останалите, а не усеща всеки поотделно. Затова изобщо можем да говорим за отделни нива. ' + MODEL + ' Разстоянието е в мащаб √r, за да се вижда областта до ядрото.'
  };
  function progress() {
    const s = steps[step]; if (!s.done() || doneSteps.has(step)) return;
    doneSteps.add(step); tabs(); explain(true);
  }
  function tabs() { $('steps').replaceChildren(...steps.map((s, i) => { const b = el('button', { textContent: s.name + (doneSteps.has(i) ? ' ✓' : ''), onclick: () => open(i) }); b.setAttribute('aria-pressed', i === step); return b; })); }
  function explain(show) {
    $('reveal').hidden = show; $('explain').hidden = !show;
    if (!show) return;
    const next = step < steps.length - 1 ? [el('button', { textContent: 'Към следващата стъпка →', onclick: () => { open(step + 1); $('steps').scrollIntoView({ block: 'start' }); } })] : [];
    $('explain').replaceChildren(el('h2', { className: 'sub', textContent: doneSteps.has(step) ? 'Готово. Какво открихме' : 'Обяснение' }), ...steps[step].explain.map(p => el('p', { textContent: p })), ...next);
  }
  function options() {
    const s = steps[step]; $('reply').textContent = picked[step] === undefined ? 'Избери отговор, преди да пробваш.' : s.options[picked[step]][1];
    $('options').replaceChildren(...s.options.map(([t], i) => { const b = el('button', { textContent: t, onclick: () => { picked[step] = i; options(); } }); b.setAttribute('aria-pressed', picked[step] === i); return b; }));
  }
  function open(i) {
    step = i; const s = steps[i]; tabs(); $('question').textContent = s.q; $('task').textContent = 'Опит: ' + s.task; options(); explain(doneSteps.has(i));
    for (const k of ['radial', 'angular', 'orbital', 'table']) $('lab-' + k).hidden = k !== s.lab;
    $('fine').textContent = FINE[s.lab]; $('l-box').hidden = i === 0;
    if (i === 0) setL(0); else if (i === 1) setL(l); else redraw();
    if (i === 2 && !raf) animate();
    progress();
  }
  $('reveal').onclick = () => explain(true);
  function redraw() {
    const lab = steps[step].lab;
    if (lab === 'radial') { trail.draw(); drawRadial(); listFound(); } else if (lab === 'angular') angular(); else if (lab === 'orbital') { if (orb) drawOrbitals(); else setOrbital(); } else drawTable();
  }
  open(0); onTheme(redraw);
  new ResizeObserver(redraw).observe($('steps'));
  window.QPage = { found, shapes, goTo, atom, get Z() { return Z; }, closedMeridian, energyAt, get orb() { return orb; } };
})();
