/* Числено решаване на едномерното стационарно уравнение на Шрьодингер
 *     -½ ψ'' + U(x) ψ = E ψ        (ħ = m = 1)
 *
 * Крайни разлики -> тридиагонална матрица. Енергиите се намират чрез бисекция
 * (редица на Щурм: броят на отрицателните пивоти = броят нива под E), а ψ се
 * сглобява отляво и отдясно и се съшива там, където двете части съвпадат най-добре.
 *
 * Краища на областта:
 *   'wall' – безкрайна стена, ψ = 0
 *   'flat' – отвъд края U остава константа; ψ затихва точно като e^{-κ|x|},
 *            затова плитки състояния с дълги опашки не се изкривяват от областта.
 */
(function (root) {
  'use strict';

  const TINY = 1e-300;
  const guard = q => (Math.abs(q) < TINY ? -TINY : q);

  // ψ(съседна външна точка) / ψ(крайна точка) при константен потенциал Uinf > E
  function decayRatio(Uinf, E, h) {
    const t = Math.max(0, (Uinf - E) * h * h);
    return 1 + t - Math.sqrt(t * t + 2 * t);
  }

  function solve({ U, x0, x1, left = 'wall', right = 'wall', n = 2000, Emax, maxStates = 60 }) {
    const h = (x1 - x0) / (n + 1), c = 0.5 / (h * h);
    const x = new Float64Array(n), u = new Float64Array(n);
    let Umin = Infinity;
    const SUB = 8; // осредняване в клетката: скоковете на U не зависят от мрежата
    for (let i = 0; i < n; i++) {
      x[i] = x0 + (i + 1) * h;
      let s = 0;
      for (let j = 0; j < SUB; j++) s += U(x[i] + ((j + 0.5) / SUB - 0.5) * h);
      u[i] = s / SUB;
      if (u[i] < Umin) Umin = u[i];
    }
    const UL = left === 'flat' ? u[0] : Infinity;
    const UR = right === 'flat' ? u[n - 1] : Infinity;
    // Малък праг под ръба: състояние точно на E = U(∞) не е свързано (не се нормира)
    const Etop = Math.min(Emax, UL - 2e-4, UR - 2e-4);

    const diag = (i, E) => {
      let d = u[i] + 2 * c - E;
      if (i === 0 && left === 'flat') d -= c * decayRatio(UL, E, h);
      if (i === n - 1 && right === 'flat') d -= c * decayRatio(UR, E, h);
      return d;
    };
    const c2 = c * c;
    function count(E) {
      let q = guard(diag(0, E)), k = q < 0 ? 1 : 0;
      const base = 2 * c - E;
      for (let i = 1; i < n - 1; i++) {
        q = guard(u[i] + base - c2 / q);
        if (q < 0) k++;
      }
      q = diag(n - 1, E) - c2 / q;
      return q < 0 ? k + 1 : k;
    }

    let symmetric = left === right && Math.abs(x0 + x1) < 1e-12;
    for (let i = 0; symmetric && i < n >> 1; i++)
      if (Math.abs(u[i] - u[n - 1 - i]) > 1e-9 * (1 + Math.abs(u[i]))) symmetric = false;

    const states = [];
    const total = Etop > Umin ? count(Etop) : 0;
    const nb = Math.min(total, maxStates);
    const p = new Float64Array(n), q = new Float64Array(n);
    let floor = Umin;
    for (let k = 0; k < nb; k++) {
      let lo = floor, hi = Etop;
      for (let it = 0; it < 80; it++) {
        const mid = 0.5 * (lo + hi);
        if (mid <= lo || mid >= hi) break;
        if (count(mid) > k) hi = mid; else lo = mid;
      }
      floor = lo;
      states.push(makeState(0.5 * (lo + hi), k));
    }

    function makeState(E, k) {
      q[0] = guard(diag(0, E));
      for (let i = 1; i < n; i++) q[i] = guard(diag(i, E) - c2 / q[i - 1]);
      p[n - 1] = guard(diag(n - 1, E));
      for (let i = n - 2; i >= 0; i--) p[i] = guard(diag(i, E) - c2 / p[i + 1]);
      let m = 0, best = Infinity;
      for (let i = 0; i < n; i++) {
        const g = Math.abs(q[i] + p[i] - diag(i, E));
        if (g < best) { best = g; m = i; }
      }
      let psi = new Float64Array(n);
      psi[m] = 1;
      for (let i = m - 1; i >= 0; i--) psi[i] = c / q[i] * psi[i + 1];
      for (let i = m + 1; i < n; i++) psi[i] = c / p[i] * psi[i - 1];
      // В симетричен потенциал състоянията се редуват четно/нечетно. Налагаме го,
      // защото почти изродени двойки (двойна яма) иначе се смесват от закръгляне.
      if (symmetric) {
        const s = k % 2 ? -1 : 1, sym = new Float64Array(n);
        for (let i = 0; i < n; i++) sym[i] = psi[i] + s * psi[n - 1 - i];
        psi = sym;
      }
      return finish(E, k, psi);
    }

    function finish(E, k, psi) {
      let peak = 0;
      for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(psi[i]));
      let N = 0, X = 0, X2 = 0, V = 0, F = 0;
      for (let i = 0; i < n; i++) {
        psi[i] /= peak;
        const w = psi[i] * psi[i];
        N += w; X += w * x[i]; X2 += w * x[i] * x[i]; V += w * u[i];
        if (u[i] > E) F += w;
      }
      // Опашките извън областта са геометрична прогресия – сумираме ги точно.
      const tail = (Uinf, end, dir) => {
        const r = decayRatio(Uinf, E, h), g = r * r;
        if (g >= 1) return;
        const a = psi[end] * psi[end], xe = x[end], d = dir * h;
        const s0 = g / (1 - g), s1 = g / (1 - g) ** 2, s2 = g * (1 + g) / (1 - g) ** 3;
        N += a * s0; F += a * s0; V += a * s0 * Uinf;
        X += a * (xe * s0 + d * s1);
        X2 += a * (xe * xe * s0 + 2 * xe * d * s1 + d * d * s2);
      };
      if (left === 'flat') tail(UL, 0, -1);
      if (right === 'flat') tail(UR, n - 1, 1);
      // Знак: крайната дясна гърбица е положителна
      let sign = 1;
      for (let i = n - 1; i >= 0; i--) if (Math.abs(psi[i]) > 0.02) { sign = Math.sign(psi[i]); break; }
      const f = sign / Math.sqrt(N * h);
      for (let i = 0; i < n; i++) psi[i] *= f;
      const mean = X / N;
      return {
        k, E, psi, max: peak && Math.abs(f), mean,
        dx: Math.sqrt(Math.max(0, X2 / N - mean * mean)),
        dp: Math.sqrt(Math.max(0, 2 * (E - V / N))), // ⟨p⟩ = 0 за реална ψ
        forbidden: F / N
      };
    }

    return { x, u, h, states, total, Etop, x0, x1, left, right };
  }

  root.QSolver = { solve };
  if (typeof module !== 'undefined') module.exports = root.QSolver;
})(typeof window !== 'undefined' ? window : globalThis);
