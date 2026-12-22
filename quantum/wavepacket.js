/* Еволюция и измерване на едномерна вълнова функция (ħ = m = 1).
 *
 * Частицата е в кутия [x0, x1] с безкрайни стени и потенциал U(x) вътре. Тогава всички
 * нива са дискретни и ψ(x,t) = Σ cₙ e^{-iEₙt} φₙ(x) е точното решение: няма натрупване
 * на грешка при голяма скорост или дълго време.
 *
 * Измерванията на x и p са с крайна точност σ: ψ се умножава с прозорец
 * exp(-(q-q₀)²/4σ²) в съответното представяне и се нормира. Измерването на E е
 * проекция върху едно ниво.
 */
(function (root) {
  'use strict';
  const solve = (root.QSolver || require('./solver.js')).solve;
  const NF = 16384;

  // Бързо преобразуване на Фурие на място; dir = -1 право, +1 обратно (без 1/N)
  const COS = new Float64Array(NF / 2), SIN = new Float64Array(NF / 2);
  for (let i = 0; i < NF / 2; i++) { COS[i] = Math.cos(2 * Math.PI * i / NF); SIN[i] = Math.sin(2 * Math.PI * i / NF); }
  function fft(re, im, dir) {
    for (let i = 1, j = 0; i < NF; i++) {
      let bit = NF >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= NF; len <<= 1) {
      const half = len >> 1, step = NF / len;
      for (let i = 0; i < NF; i += len)
        for (let k = 0; k < half; k++) {
          const wr = COS[k * step], wi = dir * SIN[k * step], a = i + k, b = a + half;
          const tr = re[b] * wr - im[b] * wi, ti = re[b] * wi + im[b] * wr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        }
    }
  }
  function gaussRandom() {
    return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  }

  class WavePacket {
    constructor(cfg, n = 1200) { this.n = n; this.fr = new Float64Array(NF); this.fi = new Float64Array(NF); this.setPotential(cfg); }

    /* Смяна на потенциала. Ако вече има ψ, тя се запазва (внезапна промяна на U). */
    setPotential(cfg) {
      const old = this.sol && { x0: this.sol.x0, h: this.sol.h, re: this.re, im: this.im };
      const sol = this.sol = solve({ U: cfg.U, x0: cfg.x0, x1: cfg.x1, n: this.n, Emax: cfg.Ecut || 110, maxStates: 220 });
      const M = sol.states.length;
      this.h = sol.h; this.x = sol.x; this.E = sol.states.map(s => s.E);
      this.re = new Float64Array(this.n); this.im = new Float64Array(this.n);
      this.a = new Float64Array(M); this.b = new Float64Array(M); // cₙ в момента
      this.dp = 2 * Math.PI / (NF * this.h);
      if (!old) return;
      this.set(x => {
        const t = (x - old.x0) / old.h - 1, i = Math.floor(t), f = t - i;
        const at = arr => (1 - f) * (arr[i] || 0) + f * (arr[i + 1] || 0);
        return [at(old.re), at(old.im)];
      });
    }
    /* ψ от функция x -> [Re, Im]; връща каква част от нормата е извън използваните нива */
    set(f) {
      for (let i = 0; i < this.n; i++) { const v = f(this.x[i]); this.re[i] = v[0]; this.im[i] = v[1]; }
      return this.project();
    }
    project() {
      const { n, h, re, im, a, b, sol } = this;
      let norm = 0, kept = 0;
      for (let i = 0; i < n; i++) norm += re[i] * re[i] + im[i] * im[i];
      norm *= h;
      sol.states.forEach((s, k) => {
        let p = 0, q = 0; const f = s.psi;
        for (let i = 0; i < n; i++) { p += f[i] * re[i]; q += f[i] * im[i]; }
        a[k] = p * h; b[k] = q * h; kept += a[k] * a[k] + b[k] * b[k];
      });
      const g = kept > 0 ? 1 / Math.sqrt(kept) : 0;
      for (let k = 0; k < a.length; k++) { a[k] *= g; b[k] *= g; }
      this.synth();
      return norm > 0 ? 1 - kept / norm : 1;
    }
    synth() {
      const { n, re, im, a, b, sol } = this;
      re.fill(0); im.fill(0); this.pReady = false;
      for (let k = 0; k < a.length; k++) {
        const p = a[k], q = b[k];
        if (p * p + q * q < 1e-18) continue;
        const f = sol.states[k].psi;
        for (let i = 0; i < n; i++) { re[i] += p * f[i]; im[i] += q * f[i]; }
      }
    }
    evolve(dt) {
      const { a, b, E } = this;
      for (let k = 0; k < a.length; k++) {
        const c = Math.cos(E[k] * dt), s = Math.sin(E[k] * dt), p = a[k];
        a[k] = p * c + b[k] * s; b[k] = b[k] * c - p * s;
      }
      this.synth();
    }

    // ---------- подготовка ----------
    gauss(x0, p0, sigma) { this.packets([[x0, p0, 1]], sigma); }
    packets(list, sigma) {
      return this.set(x => {
        let r = 0, i = 0;
        for (const [x0, p0, w] of list) {
          const g = w * Math.exp(-((x - x0) ** 2) / (4 * sigma * sigma));
          r += g * Math.cos(p0 * (x - x0)); i += g * Math.sin(p0 * (x - x0));
        }
        return [r, i];
      });
    }
    levels(list) {
      this.a.fill(0); this.b.fill(0);
      const M = this.a.length, use = list.map(k => Math.min(M - 1, k));
      for (const k of use) this.a[k] = 1;
      const g = 1 / Math.sqrt(new Set(use).size);
      for (const k of use) this.a[k] = g;
      this.synth();
    }

    // ---------- импулс ----------
    transform() {
      if (this.pReady) return;
      this.fr.fill(0); this.fi.fill(0); this.fr.set(this.re); this.fi.set(this.im);
      fft(this.fr, this.fi, -1); this.pReady = true;
    }
    pAt(j) { return (j < NF / 2 ? j : j - NF) * this.dp; }
    /* |φ(p)|² (нормирана плътност), j – цяло число със знак, p = j·dp */
    pDensity(j) {
      this.transform();
      const i = (j + NF) % NF;
      return (this.fr[i] ** 2 + this.fi[i] ** 2) * this.h * this.h / (2 * Math.PI);
    }
    prob(k) { return this.a[k] ** 2 + this.b[k] ** 2; }

    // ---------- измервания; връщат false, ако резултатът е практически невъзможен ----------
    collapseX(x0, sigma) {
      const w = new Float64Array(this.n);
      let weight = 0;
      for (let i = 0; i < this.n; i++) {
        w[i] = Math.exp(-((this.x[i] - x0) ** 2) / (4 * sigma * sigma));
        weight += w[i] * w[i] * (this.re[i] ** 2 + this.im[i] ** 2) * this.h;
      }
      if (weight < 1e-6) { this.gauss(x0, 0, sigma); return false; }
      for (let i = 0; i < this.n; i++) { this.re[i] *= w[i]; this.im[i] *= w[i]; }
      this.project(); return true;
    }
    collapseP(p0, sigma) {
      this.transform();
      const { fr, fi } = this;
      let weight = 0, total = 0;
      for (let j = 0; j < NF; j++) {
        const w = Math.exp(-((this.pAt(j) - p0) ** 2) / (4 * sigma * sigma));
        total += fr[j] ** 2 + fi[j] ** 2;
        fr[j] *= w; fi[j] *= w; weight += fr[j] ** 2 + fi[j] ** 2;
      }
      this.pReady = false;
      if (weight < 1e-6 * total) { this.gauss((this.sol.x0 + this.sol.x1) / 2, p0, 0.5 / sigma); return false; }
      fft(fr, fi, 1);
      for (let i = 0; i < this.n; i++) { this.re[i] = fr[i] / NF; this.im[i] = fi[i] / NF; }
      this.project(); return true;
    }
    collapseE(k) { const possible = this.prob(k) > 1e-6; this.levels([k]); return possible; }

    // Случаен резултат по правилото на Борн, с шума на уреда за x и p
    sampleX(sigma) {
      let r = Math.random() / this.h;
      for (let i = 0; i < this.n; i++) if ((r -= this.re[i] ** 2 + this.im[i] ** 2) <= 0) return this.x[i] + sigma * gaussRandom();
      return this.x[this.n - 1];
    }
    sampleP(sigma) {
      this.transform();
      let total = 0;
      for (let j = 0; j < NF; j++) total += this.fr[j] ** 2 + this.fi[j] ** 2;
      let r = Math.random() * total;
      for (let j = 0; j < NF; j++) if ((r -= this.fr[j] ** 2 + this.fi[j] ** 2) <= 0) return this.pAt(j) + sigma * gaussRandom();
      return 0;
    }
    sampleE() {
      let r = Math.random();
      for (let k = 0; k < this.a.length; k++) if ((r -= this.prob(k)) <= 0) return k;
      return this.a.length - 1;
    }

    stats() {
      const { n, h, x, re, im, sol } = this;
      let N = 0, X = 0, X2 = 0, V = 0, P = 0, E = 0, E2 = 0;
      for (let i = 0; i < n; i++) {
        const d = re[i] ** 2 + im[i] ** 2;
        N += d; X += d * x[i]; X2 += d * x[i] * x[i]; V += d * sol.u[i];
        if (i < n - 1) P += re[i] * im[i + 1] - im[i] * re[i + 1];
      }
      for (let k = 0; k < this.a.length; k++) { const w = this.prob(k); E += w * this.E[k]; E2 += w * this.E[k] ** 2; }
      const mx = X / N, mp = P / (N * h), p2 = 2 * (E - V / N);
      return {
        norm: N * h, x: mx, dx: Math.sqrt(Math.max(0, X2 / N - mx * mx)),
        p: mp, dp: Math.sqrt(Math.max(0, p2 - mp * mp)), E, dE: Math.sqrt(Math.max(0, E2 - E * E))
      };
    }
  }
  root.WavePacket = WavePacket;
  if (typeof module !== 'undefined') module.exports = WavePacket;
})(typeof window !== 'undefined' ? window : globalThis);
