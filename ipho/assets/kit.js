/* kit.js — малък комплект за симулации върху canvas, без зависимости.

   KIT.define("name", (w, p) => { ... })     p = JSON параметрите от Markdown
     w.slider({key,label,min,max,step,value,unit,digits,log})  стойността е в w.s[key]
     w.select({key,label,options:[[value,label],...],value})   w.check({key,label,value})
     w.button(label, fn)
     w.plot({x:[a,b], y:[c,d], h, equal, xlabel, ylabel, axes, grid, ticks}) → P
     w.readout([label, ...]) → set([text, ...])
     w.draw(fn)       рисува при всяка промяна (платната са вече изчистени)
     w.animate(fn)    fn(dt) преди всеки кадър; добавя бутон пауза; спира извън екрана
     w.reset(fn)      бутон „Отначало“; fn се вика и при промяна на плъзгач, ако w.resetOnChange = true

   P рисува в координати на данните:
     P.line(pts,{c,w,dash,a,close,fill})  P.fn(f,{c,w,from,to,n})   P.arrow(a,b,{c,w})
     P.dot(p,{c,r,ring})  P.text(p,s,{c,size,align,base,dx,dy,bold})  P.circle(p,R,{c,fill})
     P.rect(a,b,{fill,c,a})  P.drag({get,set})  P.spring(a,b,{c,n,amp})  P.setX/setY([a,b])
   Цветовете c са имена: ink, muted, grid, bg, c1…c6 (или CSS цвят).            */
window.KIT = (function () {
  const defs = {}, live = new Set();
  const FONT = '"Segoe UI", Roboto, "Noto Sans", system-ui, sans-serif';
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let pal = {};
  function palette() {
    const st = getComputedStyle(document.documentElement);
    pal = {};
    for (const k of ["ink", "muted", "grid", "bg", "c1", "c2", "c3", "c4", "c5", "c6"]) pal[k] = st.getPropertyValue("--" + k).trim();
  }
  const col = (c, d) => pal[c || d] || c || pal[d];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* число с десетична запетая; много големи и малки – като a·10ⁿ */
  function fmt(x, d = 2) {
    if (!isFinite(x)) return x !== x ? "–" : x > 0 ? "∞" : "−∞";
    const a = Math.abs(x);
    let s;
    if (a !== 0 && (a >= 1e5 || a < 0.5 * Math.pow(10, -d))) {
      const [m, e] = x.toExponential(Math.min(2, d)).split("e");
      s = m + "·10" + String(+e).replace(/./g, (ch) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[ch] || "⁻");
    } else s = x.toFixed(d);
    if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
    return s.replace("-", "−").replace(".", ",");
  }

  function niceStep(span, n) {
    const r = span / n, p = Math.pow(10, Math.floor(Math.log10(r))), f = r / p;
    return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
  }

  function Plot(w, host, o) {
    o = Object.assign({ x: [0, 1], y: [0, 1], h: 300, axes: true, grid: true, ticks: true }, o);
    const cv = el("canvas"), ctx = cv.getContext("2d");
    if (o.label) { cv.setAttribute("role", "img"); cv.setAttribute("aria-label", o.label); }
    host.append(cv);
    const pad = o.axes ? { l: 46, r: 12, t: 16, b: 34 } : { l: 6, r: 6, t: 6, b: 6 };
    let W = 600, H = o.h, x0, y0, kx, ky, vx, vy;
    function layout() {
      W = Math.max(180, cv.clientWidth || host.clientWidth || 600); H = o.h;
      if (W < 480) H = Math.round(Math.min(o.h, Math.max(200, W * 0.85)));
      const dpr = Math.min(devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + "px";
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
      vx = o.x.slice(); vy = o.y.slice();
      kx = iw / (vx[1] - vx[0]); ky = ih / (vy[1] - vy[0]);
      if (o.equal) {                       // еднакъв мащаб: разширяваме по-хлабавата ос
        const k = Math.min(kx, ky), ex = iw / k - (vx[1] - vx[0]), ey = ih / k - (vy[1] - vy[0]);
        vx = [vx[0] - ex / 2, vx[1] + ex / 2]; vy = [vy[0] - ey / 2, vy[1] + ey / 2]; kx = ky = k;
      }
      x0 = pad.l; y0 = H - pad.b;
    }
    const X = (x) => x0 + (x - vx[0]) * kx, Y = (y) => y0 - (y - vy[0]) * ky;
    const pen = (st, d) => { ctx.strokeStyle = col(st.c, d); ctx.lineWidth = st.w || 2; ctx.globalAlpha = st.a ?? 1; ctx.setLineDash(st.dash || []); ctx.lineJoin = ctx.lineCap = "round"; };
    const clip = () => { ctx.beginPath(); ctx.rect(x0, pad.t, W - pad.l - pad.r, H - pad.t - pad.b); ctx.clip(); };
    const wrap = (f, noclip) => { ctx.save(); if (!noclip) clip(); f(); ctx.restore(); };
    const P = {
      o, ctx, X, Y, col,
      get view() { return { x: vx, y: vy, w: W, h: H, k: kx }; },
      inv: (px, py) => [(px - x0) / kx + vx[0], (y0 - py) / ky + vy[0]],
      setX(r) { o.x = r; layout(); }, setY(r) { o.y = r; layout(); },
      clear() {
        layout(); ctx.clearRect(0, 0, W, H);
        if (!o.axes) return;
        ctx.save(); ctx.font = "12px " + FONT; ctx.lineWidth = 1;
        const sx = niceStep(vx[1] - vx[0], Math.max(3, W / 90)), sy = niceStep(vy[1] - vy[0], Math.max(3, H / 55));
        const dg = (s) => Math.max(0, -Math.floor(Math.log10(s) + 1e-9));
        ctx.strokeStyle = pal.grid; ctx.fillStyle = pal.muted;
        for (let i = Math.ceil(vx[0] / sx - 1e-9); i * sx <= vx[1] + sx * 1e-6; i++) {
          if (o.grid) { ctx.beginPath(); ctx.moveTo(X(i * sx), pad.t); ctx.lineTo(X(i * sx), y0); ctx.stroke(); }
          if (o.ticks) { ctx.textAlign = "center"; ctx.textBaseline = "top"; const t = fmt(i * sx, dg(sx)), hw = ctx.measureText(t).width / 2; ctx.fillText(t, Math.min(X(i * sx), W - hw - 1), y0 + 5); }
        }
        for (let i = Math.ceil(vy[0] / sy - 1e-9); i * sy <= vy[1] + sy * 1e-6; i++) {
          if (o.grid) { ctx.beginPath(); ctx.moveTo(x0, Y(i * sy)); ctx.lineTo(W - pad.r, Y(i * sy)); ctx.stroke(); }
          if (o.ticks) { ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(fmt(i * sy, dg(sy)), x0 - 6, Y(i * sy)); }
        }
        ctx.strokeStyle = pal.muted; ctx.beginPath();
        const ax = vy[0] < 0 && vy[1] > 0 ? Y(0) : y0, ay = vx[0] < 0 && vx[1] > 0 ? X(0) : x0;
        ctx.moveTo(x0, ax); ctx.lineTo(W - pad.r, ax); ctx.moveTo(ay, pad.t); ctx.lineTo(ay, y0); ctx.stroke();
        ctx.fillStyle = pal.ink; ctx.font = "13px " + FONT;
        if (o.xlabel) { ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText(o.xlabel, W - 2, H - 1); }
        if (o.ylabel) { ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(o.ylabel, 2, 0); }
        ctx.restore();
      },
      line(pts, st = {}) {
        if (pts.length < 2) return;
        wrap(() => {
          pen(st, "c1"); ctx.beginPath();
          let up = true;
          for (const p of pts) {
            if (!p || !isFinite(p[0]) || !isFinite(p[1])) { up = true; continue; }
            const x = X(p[0]), y = Math.max(-1e4, Math.min(1e4, Y(p[1])));
            up ? ctx.moveTo(x, y) : ctx.lineTo(x, y); up = false;
          }
          if (st.close) ctx.closePath();
          if (st.fill) { ctx.save(); ctx.globalAlpha = st.fa ?? 0.18; ctx.fillStyle = col(st.fill); ctx.fill(); ctx.restore(); }
          if (st.w !== 0) ctx.stroke();
        });
      },
      fn(f, st = {}) {
        const a = st.from ?? vx[0], b = st.to ?? vx[1], n = st.n || 400, pts = [];
        for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; pts.push([x, f(x)]); }
        P.line(pts, st);
      },
      arrow(a, b, st = {}) {
        const ax = X(a[0]), ay = Y(a[1]), bx = X(b[0]), by = Y(b[1]), L = Math.hypot(bx - ax, by - ay);
        if (!(L > 1.5)) return;
        const h = Math.min(st.head || 10, L), t = Math.atan2(by - ay, bx - ax);
        wrap(() => {
          pen(st, "ink"); ctx.fillStyle = ctx.strokeStyle;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx - 0.7 * h * Math.cos(t), by - 0.7 * h * Math.sin(t)); ctx.stroke();
          ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(bx, by);
          ctx.lineTo(bx - h * Math.cos(t - 0.4), by - h * Math.sin(t - 0.4)); ctx.lineTo(bx - h * Math.cos(t + 0.4), by - h * Math.sin(t + 0.4)); ctx.fill();
        });
      },
      dot(p, st = {}) {
        wrap(() => {
          ctx.globalAlpha = st.a ?? 1; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), st.r || 5, 0, 7);
          ctx.fillStyle = st.ring ? pal.bg : col(st.c, "c1"); ctx.fill();
          if (st.ring) { ctx.strokeStyle = col(st.c, "c1"); ctx.lineWidth = 2; ctx.stroke(); }
        });
      },
      circle(p, R, st = {}) {
        wrap(() => {
          pen(st, "ink"); ctx.beginPath(); ctx.ellipse(X(p[0]), Y(p[1]), Math.abs(R * kx), Math.abs(R * ky), 0, 0, 7);
          if (st.fill) { ctx.save(); ctx.globalAlpha = st.fa ?? 0.18; ctx.fillStyle = col(st.fill); ctx.fill(); ctx.restore(); }
          if (st.w !== 0) ctx.stroke();
        });
      },
      rect(a, b, st = {}) {
        wrap(() => {
          const x = X(Math.min(a[0], b[0])), y = Y(Math.max(a[1], b[1])), ww = Math.abs(b[0] - a[0]) * kx, hh = Math.abs(b[1] - a[1]) * ky;
          if (st.fill) { ctx.globalAlpha = st.fa ?? 0.18; ctx.fillStyle = col(st.fill); ctx.fillRect(x, y, ww, hh); }
          if (st.c) { pen(st); ctx.strokeRect(x, y, ww, hh); }
        });
      },
      /* текст с ореол, за да се чете върху линии; държи се в рамките на платното */
      text(p, s, st = {}) {
        ctx.save();
        ctx.font = (st.bold ? "600 " : "") + (st.size || 13) + "px " + FONT;
        ctx.textAlign = "left"; ctx.textBaseline = st.base || "middle";
        const tw = ctx.measureText(s).width, al = st.align || "left";
        let x = X(p[0]) + (st.dx || 0) - (al === "center" ? tw / 2 : al === "right" ? tw : 0);
        x = Math.max(3, Math.min(W - tw - 3, x));
        const y = Math.max(8, Math.min(H - 8, Y(p[1]) + (st.dy || 0)));
        ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.strokeStyle = pal.bg; ctx.strokeText(s, x, y);
        ctx.fillStyle = col(st.c, "ink"); ctx.fillText(s, x, y);
        ctx.restore();
      },
      spring(a, b, st = {}) {
        const n = st.n || 10, amp = st.amp || 7, ax = X(a[0]), ay = Y(a[1]), dx = X(b[0]) - ax, dy = Y(b[1]) - ay, L = Math.hypot(dx, dy) || 1;
        wrap(() => {
          pen(st, "muted"); ctx.beginPath(); ctx.moveTo(ax, ay);
          for (let i = 0; i <= 2 * n; i++) {
            const t = 0.1 + 0.8 * i / (2 * n), s = i === 0 || i === 2 * n ? 0 : (i % 2 ? amp : -amp);
            ctx.lineTo(ax + dx * t - dy / L * s, ay + dy * t + dx / L * s);
          }
          ctx.lineTo(ax + dx, ay + dy); ctx.stroke();
        });
      },
      drags: [],
      drag(d) { P.drags.push(d); cv.classList.add("draggable"); return P; }
    };
    let held = null;
    const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const near = (q) => {
      let best = null, bd = 28;
      for (const d of P.drags) { const p = d.get(), l = Math.hypot(X(p[0]) - q[0], Y(p[1]) - q[1]); if (l < bd) { bd = l; best = d; } }
      return best;
    };
    cv.addEventListener("pointerdown", (e) => { held = near(at(e)); if (held) { cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; e.preventDefault(); } });
    cv.addEventListener("pointermove", (e) => {
      const q = at(e);
      if (!held) { if (P.drags.length) cv.style.cursor = near(q) ? "grab" : ""; return; }
      held.set(P.inv(q[0], q[1])); w.changed();
    });
    /* на допир спираме превъртането само когато е хваната точка */
    cv.addEventListener("touchstart", (e) => { if (near(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
    const drop = () => { held = null; cv.style.cursor = ""; };
    cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop);
    return P;
  }

  function Widget(host) {
    const ctl = el("div", "controls"), stage = el("div", "stage"), out = el("div", "readout");
    host.append(ctl, stage, out);
    const w = { s: {}, host, resetOnChange: false }, plots = [];
    let drawFn = null, stepFn = null, resetFn = null, playing = false, visible = false, raf = 0, last = 0, queued = false, playBtn = null;
    w.redraw = () => { plots.forEach((P) => P.clear()); if (drawFn) drawFn(); };
    w.changed = (fromControl) => {
      if (fromControl && w.resetOnChange && resetFn) resetFn();
      if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; if (live.has(w)) w.redraw(); }); }
    };
    const ctlRow = (label) => { const l = el("label", "", `<span>${label}</span>`); ctl.append(l); return l; };
    w.slider = (o) => {
      const l = ctlRow(o.label), i = el("input"), v = el("output"), log = o.log;
      i.type = "range"; i.min = log ? 0 : o.min; i.max = log ? 1000 : o.max; i.step = log ? 1 : o.step ?? (o.max - o.min) / 100;
      const toI = (x) => log ? 1000 * Math.log(x / o.min) / Math.log(o.max / o.min) : x;
      const show = () => { v.textContent = fmt(w.s[o.key], o.digits ?? 2) + (o.unit ? " " + o.unit : ""); };
      w.s[o.key] = o.value; i.value = toI(o.value); show();
      i.addEventListener("input", () => { w.s[o.key] = log ? o.min * Math.pow(o.max / o.min, i.value / 1000) : +i.value; show(); w.changed(true); });
      l.append(i, v);
      return { set(x) { w.s[o.key] = x; i.value = toI(x); show(); } };
    };
    w.select = (o) => {
      const l = ctlRow(o.label), s = el("select");
      o.options.forEach(([val, t]) => { const op = el("option"); op.value = val; op.textContent = t; s.append(op); });
      w.s[o.key] = s.value = String(o.value ?? o.options[0][0]);
      s.addEventListener("change", () => { w.s[o.key] = s.value; if (o.onchange) o.onchange(s.value); w.changed(true); });
      l.append(s);
    };
    w.check = (o) => {
      const l = ctlRow(""), i = el("input"); i.type = "checkbox"; l.prepend(i); l.querySelector("span").innerHTML = o.label;
      w.s[o.key] = i.checked = !!o.value;
      i.addEventListener("change", () => { w.s[o.key] = i.checked; w.changed(true); });
    };
    w.button = (label, fn) => { const b = el("button"); b.type = "button"; b.textContent = label; b.onclick = () => { fn(); w.changed(); }; ctl.append(b); return b; };
    w.plot = (o) => { const P = Plot(w, stage, o); plots.push(P); return P; };
    w.readout = (labels) => {
      const bs = labels.map((t) => { const d = el("div", "", `<span>${t}</span>`), b = el("b"); d.append(b); out.append(d); return b; });
      return (vals) => vals.forEach((v, i) => { if (bs[i].textContent !== String(v)) bs[i].textContent = v; });
    };
    w.draw = (fn) => { drawFn = fn; };
    function frame(t) {
      raf = 0;
      if (!playing || !visible || !live.has(w)) return;
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      stepFn(dt); w.redraw(); raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (stepFn && playing && visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    w.play = (on) => { playing = on; if (playBtn) playBtn.textContent = on ? "Пауза" : "Пусни"; kick(); };
    w.animate = (fn, opt = {}) => { stepFn = fn; playBtn = w.button("", () => w.play(!playing)); w.play(opt.paused ? false : !calm.matches); };
    w.reset = (fn) => { resetFn = fn; w.button("Отначало", fn); };
    w.isPlaying = () => playing;
    const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; kick(); }, { rootMargin: "80px" });
    const ro = new ResizeObserver(() => w.changed());
    w.start = () => { live.add(w); io.observe(host); ro.observe(stage); w.redraw(); };
    w.destroy = () => { live.delete(w); io.disconnect(); ro.disconnect(); };
    return w;
  }

  function mountAll(root) {
    palette();
    root.querySelectorAll(".widget[data-w]").forEach((host) => {
      const name = host.dataset.w;
      try {
        if (!defs[name]) throw new Error("няма такава симулация");
        const w = Widget(host);
        defs[name](w, JSON.parse(host.dataset.p || "{}"));
        w.start();
      } catch (e) {
        console.error("widget " + name, e);
        host.innerHTML = `<p class="muted">Симулацията „${name}“ не се зареди.</p>`;
      }
    });
  }
  return {
    define(name, fn) { if (defs[name]) console.error("widget " + name + " е дефиниран два пъти"); defs[name] = fn; },
    names: () => Object.keys(defs), mountAll, fmt,
    unmountAll() { [...live].forEach((w) => w.destroy()); },
    redrawAll() { palette(); live.forEach((w) => w.redraw()); },
    /* една стъпка на Рунге–Кута 4 за y' = f(t, y) */
    rk4(f, t, y, h) {
      const add = (a, b, k) => a.map((v, i) => v + b[i] * k);
      const k1 = f(t, y), k2 = f(t + h / 2, add(y, k1, h / 2)), k3 = f(t + h / 2, add(y, k2, h / 2)), k4 = f(t + h, add(y, k3, h));
      return y.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    }
  };
})();
