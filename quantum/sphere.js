/* Сфера, която може да се върти: проекция, стрелки, пръстени, следи и оцветяване */
(function () {
  'use strict';
  const { fit, theme } = QUtil;
  class SphereView {
    constructor(canvas, opt = {}) {
      this.c = canvas; this.opt = opt; this.yaw = opt.yaw ?? 0.55; this.pitch = opt.pitch ?? 0.32; this.drag = null;
      canvas.addEventListener('pointerdown', e => {
        if (e.button) return;
        const p = this.pos(e), h = opt.handle && this.P(opt.handle());
        const near = h && Math.hypot(p[0] - h[0], p[1] - h[1]) < 24;
        this.drag = near ? { back: h[2] < 0 } : { p, yaw: this.yaw, pitch: this.pitch };
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointermove', e => {
        const d = this.drag; if (!d) return;
        const p = this.pos(e);
        if (d.p) { this.yaw = d.yaw - (p[0] - d.p[0]) / 130; this.pitch = Math.max(-1.5, Math.min(1.5, d.pitch + (p[1] - d.p[1]) / 130)); opt.redraw(); }
        else opt.onHandle(this.unproject(p, d.back));
      });
      for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { this.drag = null; });
      // хоризонталното влачене с пръст върти, вертикалното превърта страницата, освен върху оста
      canvas.addEventListener('touchstart', e => {
        const r = canvas.getBoundingClientRect(), t = e.touches[0], h = opt.handle && this.P(opt.handle());
        if (h && Math.hypot(t.clientX - r.left - h[0], t.clientY - r.top - h[1]) < 24) e.preventDefault();
      }, { passive: false });
    }
    pos(e) { const r = this.c.getBoundingClientRect(); return [e.clientX - r.left - 1, e.clientY - r.top - 1]; }
    frame() {
      const a = Math.cos(this.yaw), b = Math.sin(this.yaw), c = Math.cos(this.pitch), d = Math.sin(this.pitch);
      this.f = [c * a, c * b, d]; this.r = [-b, a, 0]; this.u = [-d * a, -d * b, c];
    }
    P(v) { const dot = w => v[0] * w[0] + v[1] * w[1] + v[2] * w[2]; return [this.cx + this.R * dot(this.r), this.cy - this.R * dot(this.u), dot(this.f)]; }
    unproject([px, py], back) {
      let x = (px - this.cx) / this.R, y = (this.cy - py) / this.R; const q = Math.hypot(x, y); if (q > 1) { x /= q; y /= q; }
      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)) * (back ? -1 : 1);
      return [0, 1, 2].map(i => x * this.r[i] + y * this.u[i] + z * this.f[i]);
    }
    begin(labels) {
      const { g, W, H } = fit(this.c); this.g = g; this.t = theme(); this.cx = W / 2; this.cy = H / 2; this.R = Math.min(W, H) / 2 - 34; this.frame();
      if (!this.opt.bare) {
        g.strokeStyle = this.t.line; g.lineWidth = 1.5; g.beginPath(); g.arc(this.cx, this.cy, this.R, 0, 7); g.stroke();
        this.ring([0, 0, 1], 0, this.t.soft, 1, 0.45);
      }
      for (const [v, s] of labels) {
        this.seg([0, 0, 0], v, this.t.soft, 1, 0.5);
        const p = this.P([v[0] * 1.13, v[1] * 1.13, v[2] * 1.13]);
        g.globalAlpha = p[2] < -0.2 ? 0.55 : 1; g.fillStyle = this.t.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, p[0], p[1]); g.globalAlpha = 1;
      }
    }
    seg(a, b, color, width, alpha = 1) {
      const g = this.g, p = this.P(a), q = this.P(b); g.strokeStyle = color; g.lineWidth = width; g.globalAlpha = alpha;
      g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.globalAlpha = 1;
    }
    path(points, color, width, alpha = 1) { // задната половина е по-бледа
      const g = this.g; g.strokeStyle = color; g.lineWidth = width;
      for (let i = 1; i < points.length; i++) {
        const p = this.P(points[i - 1]), q = this.P(points[i]);
        g.globalAlpha = alpha * (p[2] + q[2] < 0 ? 0.35 : 1); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
      }
      g.globalAlpha = 1;
    }
    ring(n, h, color, width, alpha = 1) { // окръжност ⊥ n на височина h
      const a = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let e = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; const L = Math.hypot(...e); e = e.map(v => v / L);
      const f = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]], q = Math.sqrt(Math.max(0, 1 - h * h));
      if (q < 0.02) { const p = this.P(n.map(v => v * h)), g = this.g; g.globalAlpha = alpha; g.fillStyle = color; g.beginPath(); g.arc(p[0], p[1], width + 2, 0, 7); g.fill(); g.globalAlpha = 1; return; }
      this.path(Array.from({ length: 73 }, (_, i) => { const w = i * Math.PI / 36, c = Math.cos(w) * q, s = Math.sin(w) * q; return [0, 1, 2].map(k => n[k] * h + e[k] * c + f[k] * s); }), color, width, alpha);
    }
    arrow(v, color, width = 3) {
      const g = this.g, o = this.P([0, 0, 0]), p = this.P(v), dx = p[0] - o[0], dy = p[1] - o[1], L = Math.hypot(dx, dy);
      this.seg([0, 0, 0], v, color, width, p[2] < 0 ? 0.65 : 1);
      g.fillStyle = color;
      if (L < 9) { g.beginPath(); g.arc(p[0], p[1], 5, 0, 7); g.fill(); return; }
      const ux = dx / L, uy = dy / L; g.beginPath(); g.moveTo(p[0] + ux * 4, p[1] + uy * 4); g.lineTo(p[0] - ux * 10 - uy * 6, p[1] - uy * 10 + ux * 6); g.lineTo(p[0] - ux * 10 + uy * 6, p[1] - uy * 10 - ux * 6); g.fill();
    }
    dot(v, color, r = 7) { const g = this.g, p = this.P(v); g.globalAlpha = p[2] < 0 ? 0.6 : 1; g.fillStyle = color; g.strokeStyle = this.t.bg; g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; }
    heat(fn, color) { // fn(x,y,z) ∈ [0,1] върху видимото полукълбо
      const N = 220, cv = this.hc || (this.hc = document.createElement('canvas')); cv.width = cv.height = N;
      const x = cv.getContext('2d'), im = x.createImageData(N, N), c = color.match(/\w\w/g).map(h => parseInt(h, 16)), { f, r, u } = this;
      for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) {
        const a = (i + 0.5) / N * 2 - 1, b = 1 - (j + 0.5) / N * 2, q = a * a + b * b; if (q > 1.05) continue;
        const z = Math.sqrt(Math.max(0, 1 - q)), v = fn(a * r[0] + b * u[0] + z * f[0], a * r[1] + b * u[1] + z * f[1], a * r[2] + b * u[2] + z * f[2]);
        im.data[k] = c[0]; im.data[k + 1] = c[1]; im.data[k + 2] = c[2]; im.data[k + 3] = 190 * Math.sqrt(v);
      }
      x.putImageData(im, 0, 0); const g = this.g; g.save(); g.beginPath(); g.arc(this.cx, this.cy, this.R, 0, 7); g.clip(); g.drawImage(cv, this.cx - this.R, this.cy - this.R, 2 * this.R, 2 * this.R); g.restore();
    }
  }
  window.SphereView = SphereView;
})();
