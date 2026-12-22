/* Двумерно уравнение на Шрьодингер върху решетка (ħ = m = 1, стъпка на мрежата = 1).
 *
 * Схема „leapfrog“: ψ(t+dt) = ψ(t−dt) − 2i·dt·Hψ(t), устойчива при dt < 1/4.
 * Стените са ψ = 0; по краищата има поглъщащ слой.
 *
 * Магнитен поток Φ в непроницаем соленоид зад преградата: полето извън него е нула. Избираме
 * калибровка, в която целият вектор-потенциал е събран на една линия от соленоида надясно:
 * преминаването през нея умножава ψ с e^{±iα}, α = 2πΦ/Φ₀. Другите калибровки се
 * получават само чрез смяна на показваната фаза (виж theta).
 */
(function (root) {
  'use strict';
  const W = 400, H = 300, DT = 0.22;
  const G = { W, H, wall: 130, thick: 4, screen: 368, x0: 78, sx: 24, sy: 62, solX: 143, solR: 6, mid: (H - 1) / 2 };
  const CUT = H / 2 - 1; // линията минава между редове CUT и CUT+1

  const absorb = new Float32Array(W * H), theta = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.min(x, y, W - 1 - x, H - 1 - y), q = Math.max(0, 1 - d / 24);
    absorb[y * W + x] = d === 0 ? 0 : 1 - 0.05 * q * q;
    theta[y * W + x] = (Math.atan2(G.mid - y, x - G.solX) / (2 * Math.PI) + 1) % 1; // 0..1, скок на линията
  }

  /* out = (out + 2·dt·H src)·mask; една реална част наведнъж и съседите се пренасят
   * в локални променливи, което е чувствително по-бързо */
  function sweep(out, src, mask, dt) {
    const A = 4 * dt;
    for (let y = 1; y < H - 1; y++) {
      let j = y * W + 1, left = src[j - 1], mid = src[j];
      for (const e = j + W - 2; j < e; j++) {
        const right = src[j + 1];
        out[j] = (out[j] + A * mid - dt * (left + right + src[j - W] + src[j + W])) * mask[j];
        left = mid; mid = right;
      }
    }
  }

  class Wave2D {
    constructor(opt) { this.drawnWalls = new Uint8Array(W * H); this.setup(opt); }

    /* opt: lambda, slits, sep, width, flux (в единици Φ₀), which (0..1 различимост на пътя) */
    setup(opt) {
      this.opt = opt; this.k = 2 * Math.PI / opt.lambda; this.alpha = 2 * Math.PI * opt.flux;
      this.split = opt.which > 0 && opt.slits === 2;
      const centers = Array.from({ length: opt.slits }, (_, i) => G.mid + (i - (opt.slits - 1) / 2) * opt.sep);
      this.centers = centers;
      this.comps = (this.split ? centers.map(c => [c]) : [centers]).map(open => ({
        open, mask: new Float32Array(W * H),
        r: new Float32Array(W * H), i: new Float32Array(W * H), pr: new Float32Array(W * H), pi: new Float32Array(W * H)
      }));
      this.solenoid = opt.flux !== 0 || !!opt.solenoid;
      this.masks(); this.reset();
    }
    isWall(x, y, open) {
      if (this.drawnWalls[y * W + x]) return true;
      if (x >= G.wall && x < G.wall + G.thick && !open.some(c => Math.abs(y - c) < this.opt.width / 2)) return true;
      return this.solenoid && (x - G.solX) ** 2 + (y - G.mid) ** 2 < G.solR ** 2;
    }
    masks() {
      for (const c of this.comps)
        for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j++) c.mask[j] = this.isWall(x, y, c.open) ? 0 : absorb[j];
    }
    reset() {
      this.t = 0; this.pattern = new Float64Array(H);
      this.T = (G.screen - G.x0 + 3.2 * G.sx + 40) / Math.sin(this.k);
      for (const c of this.comps) {
        for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j++) {
          const g = c.mask[j] === 0 ? 0 : Math.exp(-((x - G.x0) ** 2) / (4 * G.sx ** 2) - (y - G.mid) ** 2 / (4 * G.sy ** 2));
          c.pr[j] = g * Math.cos(this.k * x); c.pi[j] = g * Math.sin(this.k * x);
        }
        // първа стъпка: ред на Тейлър до втори порядък
        const h1 = this.applyH(c.pr, c.pi), h2 = this.applyH(h1[0], h1[1]);
        for (let j = 0; j < W * H; j++) {
          c.r[j] = (c.pr[j] + DT * h1[1][j] - DT * DT / 2 * h2[0][j]) * c.mask[j];
          c.i[j] = (c.pi[j] - DT * h1[0][j] - DT * DT / 2 * h2[1][j]) * c.mask[j];
        }
      }
    }
    applyH(r, i) {
      const a = new Float32Array(W * H), b = new Float32Array(W * H);
      for (let y = 1; y < H - 1; y++) for (let j = y * W + 1, e = j + W - 2; j < e; j++) {
        a[j] = 2 * r[j] - 0.5 * (r[j - 1] + r[j + 1] + r[j - W] + r[j + W]);
        b[j] = 2 * i[j] - 0.5 * (i[j - 1] + i[j + 1] + i[j - W] + i[j + W]);
      }
      return [a, b]; // в началото вълната е далеч от линията на соленоида
    }
    get done() { return this.t >= this.T; }
    step(n) {
      for (let s = 0; s < n; s++) {
        for (const c of this.comps) this.stepOne(c);
        this.t += DT;
        if (!this.done) this.expose();
      }
    }
    stepOne(c) {
      const { r, i, pr, pi, mask } = c;
      sweep(pr, i, mask, DT); sweep(pi, r, mask, -DT);
      if (this.alpha) {
        const a = Math.cos(this.alpha) - 1, b = Math.sin(this.alpha);
        for (let x = Math.ceil(G.solX); x < W - 1; x++) {
          const u = CUT * W + x, d = u + W, mu = mask[u], md = mask[d];
          pr[u] -= DT * (a * i[d] + b * r[d]) * mu; pi[u] += DT * (a * r[d] - b * i[d]) * mu;
          pr[d] -= DT * (a * i[u] - b * r[u]) * md; pi[d] += DT * (a * r[u] + b * i[u]) * md;
        }
      }
      c.r = pr; c.i = pi; c.pr = r; c.pi = i;
    }
    /* Припокриване на състоянията на детектора: 1 = пътят не се вижда, 0 = сигурно се знае */
    get overlap() { return Math.sqrt(1 - this.opt.which ** 2); }
    density(j) {
      const [a, b] = this.comps;
      if (!b) return a.r[j] ** 2 + a.i[j] ** 2;
      return a.r[j] ** 2 + a.i[j] ** 2 + b.r[j] ** 2 + b.i[j] ** 2 + 2 * this.overlap * (a.r[j] * b.r[j] + a.i[j] * b.i[j]);
    }
    expose() { for (let y = 1; y < H - 1; y++) this.pattern[y] += this.density(y * W + G.screen); }
    paintWall(x, y, radius, on) {
      for (let v = Math.max(1, y - radius); v <= Math.min(H - 2, y + radius); v++)
        for (let u = Math.max(1, x - radius); u <= Math.min(W - 2, x + radius); u++)
          if ((u - x) ** 2 + (v - y) ** 2 <= radius * radius) {
            const j = v * W + u; this.drawnWalls[j] = on ? 1 : 0;
            for (const c of this.comps) {
              c.mask[j] = this.isWall(u, v, c.open) ? 0 : absorb[j];
              if (!c.mask[j]) c.r[j] = c.i[j] = c.pr[j] = c.pi[j] = 0;
            }
          }
    }
    sampler() { // случайни попадения по натрупаната картина
      const cum = new Float64Array(H); let s = 0;
      for (let y = 0; y < H; y++) cum[y] = s += this.pattern[y];
      return () => {
        const r = Math.random() * s; let lo = 0, hi = H - 1;
        while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; }
        return lo + Math.random();
      };
    }
  }
  Object.assign(Wave2D, { G, theta, DT });
  root.Wave2D = Wave2D;
  if (typeof module !== 'undefined') module.exports = Wave2D;
})(typeof window !== 'undefined' ? window : globalThis);
