/* Радиално уравнение на Шрьодингер и прост модел на многоелектронен атом (атомни единици).
 *
 * u(r) = r·R(r),  −½u'' + [V(r) + l(l+1)/2r²]u = Eu.  Мрежата е логаритмична, r = e^x, и y = u/√r
 * удовлетворява y'' = [(l+½)² + 2r²(V − E)]y, което се решава по метода на Нумеров.
 *
 * Атомите: самосъгласувано поле в приближението на локалната плътност (обмен на Слейтър–Дирак
 * и корелация на Воско–Уилк–Нусеър), без спин и релативистични поправки.
 */
(function (root) {
  'use strict';
  const EV = 27.211386, N = 1500, X0 = Math.log(1e-6), X1 = Math.log(90), h = (X1 - X0) / (N - 1), h12 = h * h / 12;
  const r = Float64Array.from({ length: N }, (_, i) => Math.exp(X0 + i * h));

  /* Навън от ядрото при произволна E: възли и u(r). Спира, щом решението избухне. */
  function outward(l, V, E, keep) {
    const L = (l + 0.5) ** 2, y = keep ? new Float64Array(N) : null; let nodes = 0;
    const g = i => L + 2 * r[i] * r[i] * (V[i] - E);
    let a = 1e-12, b = a * Math.exp((l + 0.5) * h), ga = g(0), gb = g(1), end = N - 1;
    if (keep) { y[0] = a; y[1] = b; }
    for (let i = 2; i < N; i++) {
      const gc = g(i), c = (2 * b * (1 + 5 * h12 * gb) - a * (1 - h12 * ga)) / (1 - h12 * gc);
      if (c * b < 0) nodes++;
      if (keep) y[i] = c;
      if (Math.abs(c) > 1e60 && gc > 0) { end = i; break; }
      a = b; b = c; ga = gb; gb = gc;
    }
    return { nodes, y, end };
  }
  /* Свързано състояние с даден брой възли; null, ако няма */
  function bound(l, nodes, V, guess) {
    let lo = guess ? guess * 1.6 - 0.1 : -0.6 * (V[0] * r[0]) ** 2 - 1, hi = guess ? guess * 0.6 : -1e-4;
    if (guess && outward(l, V, lo).nodes > nodes) lo = -0.6 * (V[0] * r[0]) ** 2 - 1;
    if (outward(l, V, hi).nodes <= nodes) { hi = -1e-4; if (outward(l, V, hi).nodes <= nodes) return null; }
    for (let k = 0; k < 60 && hi - lo > 1e-10 * -lo; k++) { const m = (lo + hi) / 2; if (outward(l, V, m).nodes > nodes) hi = m; else lo = m; }
    const E = (lo + hi) / 2, L = (l + 0.5) ** 2, g = i => L + 2 * r[i] * r[i] * (V[i] - E);
    let t = N - 2; while (t > 10 && g(t) > 0) t--; // външна точка на обръщане
    const y = outward(l, V, E, true).y;
    let e = t; for (let s = 0; e < N - 2 && s < 32; e++) s += Math.sqrt(Math.max(0, g(e))) * h; // дотук опашката е ~e^{−32}
    const z = new Float64Array(N); z[e] = 1e-14; z[e - 1] = z[e] * Math.exp(Math.sqrt(Math.max(0, g(e))) * h);
    for (let i = e - 2; i >= t; i--) z[i] = (2 * z[i + 1] * (1 + 5 * h12 * g(i + 1)) - z[i + 2] * (1 - h12 * g(i + 2))) / (1 - h12 * g(i));
    const k = y[t] / z[t], u = new Float64Array(N); let norm = 0;
    for (let i = 0; i < N; i++) { u[i] = (i <= t ? y[i] : i <= e ? z[i] * k : 0) * Math.sqrt(r[i]); norm += u[i] * u[i] * r[i] * h; }
    const f = 1 / Math.sqrt(norm); for (let i = 0; i < N; i++) u[i] *= f;
    return { E, u, l, nodes };
  }

  const ORB = [['1s', 1, 0], ['2s', 2, 0], ['2p', 2, 1], ['3s', 3, 0], ['3p', 3, 1], ['4s', 4, 0], ['3d', 3, 2], ['4p', 4, 1]]
    .map(([name, n, l]) => ({ name, n, l, cap: 2 * (2 * l + 1) }));
  /* Запълване по реда 1s 2s 2p 3s 3p 4s 3d 4p */
  function config(electrons) { const o = {}; for (const b of ORB) { const k = Math.min(b.cap, electrons); if (k > 0) o[b.name] = k; electrons -= k; } return o; }

  function vxc(n) { // потенциал на обмена и корелацията, VWN
    if (n < 1e-25) return 0;
    const rs = (3 / (4 * Math.PI * n)) ** (1 / 3), A = 0.0310907, x0 = -0.10498, b = 3.72744, c = 12.9352, Q = Math.sqrt(4 * c - b * b);
    const x = Math.sqrt(rs), X = v => v * v + b * v + c, at = Math.atan(Q / (2 * x + b));
    const ec = A * (Math.log(x * x / X(x)) + 2 * b / Q * at - b * x0 / X(x0) * (Math.log((x - x0) ** 2 / X(x)) + 2 * (b + 2 * x0) / Q * at));
    const dec = A * (2 / x - (2 * x + b) / X(x) - 4 * b / (Q * Q + (2 * x + b) ** 2)
      - b * x0 / X(x0) * (2 / (x - x0) - (2 * x + b) / X(x) - 4 * (b + 2 * x0) / (Q * Q + (2 * x + b) ** 2)));
    return -((3 * n / Math.PI) ** (1 / 3)) + ec - x / 6 * dec;
  }
  function potential(Z, D) { // D = 4πr²n
    const V = new Float64Array(N), q = new Float64Array(N), w = new Float64Array(N);
    let s = D[0] * r[0] / 2; q[0] = s; for (let i = 1; i < N; i++) q[i] = s += (D[i] * r[i] + D[i - 1] * r[i - 1]) * h / 2;
    s = 0; for (let i = N - 2; i >= 0; i--) w[i] = s += (D[i] + D[i + 1]) * h / 2; // ∫D/r dr
    for (let i = 0; i < N; i++) V[i] = -Z / r[i] + q[i] / r[i] + w[i] + vxc(D[i] / (4 * Math.PI * r[i] * r[i]));
    return V;
  }
  /* Самосъгласувано поле за ядро Z и дадени заети орбитали */
  function scf(Z, occ) {
    const bare = Float64Array.from(r, x => -Z / x), used = ORB.filter(b => occ[b.name]);
    if (!used.length) return { V: bare, D: new Float64Array(N), E: {}, iterations: 0 };
    const total = used.reduce((s, b) => s + occ[b.name], 0);
    // начално приближение: екранирано ядро
    let V = Float64Array.from(r, x => -((Z - total) + total / (1 + x * Z ** 0.4 * 1.1) ** 2) / x), E = {}, D, it = 0;
    for (; it < 80; it++) {
      D = new Float64Array(N); let change = 0;
      for (const b of used) {
        const s = bound(b.l, b.n - b.l - 1, V, E[b.name]); if (!s) continue;
        change = Math.max(change, Math.abs(s.E - (E[b.name] || 0)) / (0.1 - s.E)); E[b.name] = s.E;
        for (let i = 0; i < N; i++) D[i] += occ[b.name] * s.u[i] * s.u[i];
      }
      const next = potential(Z, D);
      if (change < 1e-6) { V = next; break; }
      for (let i = 0; i < N; i++) V[i] += 0.45 * (next[i] - V[i]);
    }
    return { V, D, E, iterations: it };
  }
  const cache = {};
  /* Къде може да отиде последният електрон на елемента Z: нива в полето на ядрото и останалите Z−1 */
  function lastElectron(Z) {
    if (cache[Z]) return cache[Z];
    const occ = config(Z - 1), core = scf(Z, occ);
    const levels = ORB.map(b => { const s = bound(b.l, b.n - b.l - 1, core.V, core.E[b.name]); return { ...b, occ: occ[b.name] || 0, E: s && s.E, u: s && s.u }; });
    return cache[Z] = { Z, occ, core, levels };
  }
  root.Atom = { EV, N, h, r, ORB, outward, bound, config, scf, lastElectron, coulomb: Float64Array.from(r, x => -1 / x) };
  if (typeof module !== 'undefined') module.exports = root.Atom;
})(typeof window !== 'undefined' ? window : globalThis);
