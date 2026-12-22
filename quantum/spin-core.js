/* Спин s = ½, 1, 3/2 … (ħ = 1). Състоянието е вектор c[k] в базиса |m⟩ по z, m = s − k. */
(function (root) {
  'use strict';
  const F = [1]; for (let i = 1; i < 40; i++) F[i] = F[i - 1] * i;

  // d-матрица на Вигнер: d[a][b] = ⟨s−a| e^{−iβS_y} |s−b⟩
  function wignerD(s, beta) {
    const n = Math.round(2 * s) + 1, c = Math.cos(beta / 2), q = Math.sin(beta / 2), J = n - 1;
    return Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => {
      const pre = Math.sqrt(F[J - a] * F[a] * F[J - b] * F[b]); let sum = 0;
      for (let k = 0; k <= J; k++) {
        const e1 = J - b - k, e3 = b - a + k, e4 = a - k; // m = s−b, m' = s−a
        if (e1 < 0 || e3 < 0 || e4 < 0) continue;
        sum += ((e3 % 2) ? -1 : 1) / (F[e1] * F[k] * F[e3] * F[e4]) * c ** (J - k - e3) * q ** (k + e3);
      }
      return pre * sum;
    }));
  }

  class Spin {
    constructor(s) { this.s = s; this.n = Math.round(2 * s) + 1; this.re = new Float64Array(this.n); this.im = new Float64Array(this.n); this.re[0] = 1; }
    m(k) { return this.s - k; }
    static angles(v) { return [Math.acos(Math.max(-1, Math.min(1, v[2]))), Math.atan2(v[1], v[0])]; }

    // амплитуди ⟨m; n|ψ⟩ по ос n
    along(axis) {
      const [th, ph] = Spin.angles(axis), d = this.dFor(th), re = new Float64Array(this.n), im = new Float64Array(this.n);
      for (let b = 0; b < this.n; b++) for (let a = 0; a < this.n; a++) {
        const w = this.m(a) * ph, c = Math.cos(w), s = Math.sin(w); // ⟨a|e^{−iφSz}⟩* = e^{+iφm}
        re[b] += d[a][b] * (this.re[a] * c - this.im[a] * s);
        im[b] += d[a][b] * (this.re[a] * s + this.im[a] * c);
      }
      return { re, im };
    }
    fromAxis(axis, amp) {
      const [th, ph] = Spin.angles(axis), d = this.dFor(th);
      for (let a = 0; a < this.n; a++) {
        let x = 0, y = 0;
        for (let b = 0; b < this.n; b++) { x += d[a][b] * amp.re[b]; y += d[a][b] * amp.im[b]; }
        const w = -this.m(a) * ph, c = Math.cos(w), s = Math.sin(w);
        this.re[a] = x * c - y * s; this.im[a] = x * s + y * c;
      }
      this.normalize();
    }
    dFor(th) { if (this.dTh !== th) { this.dTh = th; this.d = wignerD(this.s, th); } return this.d; }
    normalize() { let q = 0; for (let k = 0; k < this.n; k++) q += this.re[k] ** 2 + this.im[k] ** 2; q = 1 / Math.sqrt(q); for (let k = 0; k < this.n; k++) { this.re[k] *= q; this.im[k] *= q; } }
    probs(axis) { const a = this.along(axis); return Array.from(a.re, (x, k) => x * x + a.im[k] ** 2); }
    collapse(axis, k) { // проекция; пази фазата, ако е възможно
      const a = this.along(axis), p = a.re[k] ** 2 + a.im[k] ** 2, re = new Float64Array(this.n), im = new Float64Array(this.n);
      if (p < 1e-9) re[k] = 1; else { re[k] = a.re[k]; im[k] = a.im[k]; }
      this.fromAxis(axis, { re, im }); return p;
    }
    static pick(p) { let r = Math.random(); for (let k = 0; k < p.length; k++) if ((r -= p[k]) <= 0) return k; return p.length - 1; }
    // e^{−i·angle·(n·S)}
    rotate(axis, angle) {
      const a = this.along(axis);
      for (let k = 0; k < this.n; k++) { const w = -this.m(k) * angle, c = Math.cos(w), s = Math.sin(w), x = a.re[k], y = a.im[k]; a.re[k] = x * c - y * s; a.im[k] = x * s + y * c; }
      this.fromAxis(axis, a);
    }
    // e^{−i·angle·S_z²}
    twist(angle) {
      for (let k = 0; k < this.n; k++) { const w = -(this.m(k) ** 2) * angle, c = Math.cos(w), s = Math.sin(w), x = this.re[k], y = this.im[k]; this.re[k] = x * c - y * s; this.im[k] = x * s + y * c; }
    }
    mean() {
      const { s, n, re, im } = this; let x = 0, y = 0, z = 0;
      for (let k = 0; k < n; k++) {
        z += this.m(k) * (re[k] ** 2 + im[k] ** 2);
        if (k + 1 < n) { // ⟨S+⟩ = Σ √(s(s+1)−m(m+1)) c*_{m+1} c_m
          const m = this.m(k + 1), g = Math.sqrt(s * (s + 1) - m * (m + 1));
          x += g * (re[k] * re[k + 1] + im[k] * im[k + 1]); y += g * (re[k] * im[k + 1] - im[k] * re[k + 1]);
        }
      }
      return [x, y, z];
    }
    /* Q(n) = |⟨s; n|ψ⟩|²: вероятността да се измери най-голямата проекция по n */
    husimi() {
      const J = this.n - 1, w = Array.from({ length: this.n }, (_, k) => Math.sqrt(F[J] / (F[k] * F[J - k]))), { re, im } = this;
      return (x, y, z) => { // хорнер по ζ = tan(θ/2)e^{−iφ}, стабилно в двете полукълба
        const up = z >= 0, c = Math.sqrt((1 + Math.abs(z)) / 2), zr = x / (2 * c * c), zi = (up ? -y : y) / (2 * c * c);
        let a = 0, b = 0;
        for (let t = J; t >= 0; t--) { const k = up ? t : J - t, na = a * zr - b * zi + w[k] * re[k]; b = a * zi + b * zr + w[k] * im[k]; a = na; }
        return (a * a + b * b) * c ** (2 * J);
      };
    }
  }
  root.Spin = Spin; root.wignerD = wignerD;

  /* ---------- кюбит: гейтовете като завъртания ---------- */
  const R = Math.SQRT1_2;
  const gates = {
    X: { axis: [1, 0, 0], angle: Math.PI }, Y: { axis: [0, 1, 0], angle: Math.PI }, Z: { axis: [0, 0, 1], angle: Math.PI },
    H: { axis: [R, 0, R], angle: Math.PI }, S: { axis: [0, 0, 1], angle: Math.PI / 2 }, 'S†': { axis: [0, 0, 1], angle: -Math.PI / 2 },
    T: { axis: [0, 0, 1], angle: Math.PI / 4 }
  };
  /* Частта f ∈ [0,1] от гейта, приложена към q = [αr, αi, βr, βi]. За стандартните гейтове
   * U = P₊ + e^{iθ}P₋; за Rx, Ry, Rz (sym) U = e^{−iθ/2}P₊ + e^{iθ/2}P₋. */
  function applyGate(q, g, f = 1) {
    const [x, y, z] = g.axis, t = g.angle * f, d = g.sym ? 0 : t / 2, c = Math.cos(t / 2), s = Math.sin(t / 2);
    // e^{id}(cos − i sin n·σ)
    const [ar, ai, br, bi] = q;
    const nr = z * ar + x * br + y * bi, ni = z * ai + x * bi - y * br;   // (n·σ ψ)₀
    const mr = x * ar - y * ai - z * br, mi = x * ai + y * ar - z * bi;   // (n·σ ψ)₁
    const o = [c * ar + s * ni, c * ai - s * nr, c * br + s * mi, c * bi - s * mr], C = Math.cos(d), S = Math.sin(d);
    return [o[0] * C - o[1] * S, o[0] * S + o[1] * C, o[2] * C - o[3] * S, o[2] * S + o[3] * C];
  }
  const bloch = ([a, b, c, d]) => [2 * (a * c + b * d), 2 * (a * d - b * c), a * a + b * b - c * c - d * d];
  const states = { '0': [1, 0, 0, 0], '1': [0, 0, 1, 0], '+': [R, 0, R, 0], '−': [R, 0, -R, 0], 'i': [R, 0, 0, R], '−i': [R, 0, 0, -R] };
  const run = (q, names) => names.reduce((v, n) => applyGate(v, gates[n]), q);
  const puzzles = [
    { from: '−i', to: '0', allowed: ['H', 'S'], best: 2 },
    { from: '0', to: '−', allowed: ['X', 'H'], best: 2 },
    { from: '0', to: '1', allowed: ['H', 'Z'], best: 3, note: 'HZH = X: завъртането около z, видяно „през“ H, е завъртане около x.' },
    { from: '0', to: '1', allowed: ['H', 'S'], best: 4, note: 'S два пъти е Z, а HZH = X.' },
    { from: '+', to: 'i', allowed: ['H', 'T'], best: 2, note: 'T два пъти е S: четвърт оборот около z.' },
    { from: '0', to: 'i', allowed: ['X', 'H', 'S†'], best: 3, note: 'Вместо да въртиш назад три пъти, тръгни от другия полюс.' }
  ];
  root.Qubit = { gates, applyGate, bloch, states, run, puzzles };
  if (typeof module !== 'undefined') module.exports = { Spin, Qubit: root.Qubit, wignerD };
})(typeof window !== 'undefined' ? window : globalThis);
