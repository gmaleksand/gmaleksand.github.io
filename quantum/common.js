/* Общи помощни функции за визуализациите */
(function (root) {
  'use strict';
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const sub = n => String(n).split('').map(d => SUBS[d]).join('');
  const fmt = (v, d = 3) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−');
  function niceStep(range, target) {
    const raw = range / target, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
    return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
  }

  /* Потенциал, нарисуван на ръка: стойности върху гъста мрежа + линейна интерполация */
  class DrawnPotential {
    constructor(x0, x1, Emax, f, n = 2401) {
      this.n = n; this.v = new Float64Array(n); this.last = null;
      this.load(x0, x1, Emax, f);
    }
    load(x0, x1, Emax, f) {
      this.x0 = x0; this.x1 = x1; this.Emax = Emax;
      for (let i = 0; i < this.n; i++) this.v[i] = this.clamp(f(x0 + (x1 - x0) * i / (this.n - 1)));
    }
    clamp(e) { return Math.min(this.Emax, Math.max(0, e)); }
    U(x) {
      const t = Math.min(this.n - 1, Math.max(0, (x - this.x0) / (this.x1 - this.x0) * (this.n - 1)));
      const i = Math.min(this.n - 2, Math.floor(t));
      return this.v[i] + (t - i) * (this.v[i + 1] - this.v[i]);
    }
    paint(x, e) { // свързва с предишната точка от същия щрих
      const cur = [Math.round((x - this.x0) / (this.x1 - this.x0) * (this.n - 1)), this.clamp(e)];
      const [i0, v0] = this.last || cur, [i1, v1] = cur, m = Math.max(1, Math.abs(i1 - i0));
      for (let j = 0; j <= m; j++) {
        const i = Math.round(i0 + (i1 - i0) * j / m);
        if (i >= 0 && i < this.n) this.v[i] = v0 + (v1 - v0) * j / m;
      }
      this.last = cur;
    }
    endStroke() { this.last = null; }
    smooth() {
      const n = this.n;
      for (let pass = 0; pass < 250; pass++) {
        const v = this.v.slice();
        for (let i = 0; i < n; i++) this.v[i] = (v[Math.max(0, i - 1)] + 2 * v[i] + v[Math.min(n - 1, i + 1)]) / 4;
      }
    }
  }
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  /* Плъзгач с надпис; e.set(v) го мести без да вика on() */
  function slider(text, min, max, step, value, on, show = v => fmt(v, 2)) {
    const input = el('input', { type: 'range', min, max, step }), out = el('output'), box = el('label', {}, text, input, out);
    const put = () => { out.textContent = show(+input.value); };
    input.value = value; put();
    input.oninput = () => { put(); on(+input.value); };
    box.set = v => { input.value = v; put(); }; box.input = input;
    return box;
  }
  /* Подготвя canvas за текущия размер и плътност на екрана */
  function fit(canvas) {
    const d = window.devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight, w = Math.round(W * d), h = Math.round(H * d);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round'; g.font = '13px Roboto, Arial, sans-serif';
    return { g, W, H };
  }
  function theme() {
    const s = getComputedStyle(document.documentElement), C = n => s.getPropertyValue(n).trim();
    return { ink: C('--primary-text-color'), soft: C('--secondary-text-color'), line: C('--line'), accent: C('--accent-color'), hot: C('--forbidden'), bg: C('--plot-bg') };
  }
  const onTheme = f => new MutationObserver(f).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const hue = phase => `hsl(${((phase / (2 * Math.PI)) % 1 + 1) % 1 * 360} 75% 55%)`;
  root.QUtil = { sub, fmt, niceStep, DrawnPotential, el, slider, fit, theme, onTheme, hue };
})(typeof window !== 'undefined' ? window : globalThis);
