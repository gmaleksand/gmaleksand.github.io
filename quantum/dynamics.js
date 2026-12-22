(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const { sub, fmt, niceStep, DrawnPotential } = QUtil;
    const { potentials, states, experiments } = QDynamics;
    const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

    // ---------- състояние на страницата ----------
    const potValues = {};
    for (const p of potentials) potValues[p.id] = Object.fromEntries(p.params.map(q => [q.key, q.value]));
    const init = { x0: 3, p0: 0, s: 0.7, r: 0.7, n1: 0, n2: 1 };
    let pot = potentials[0], state = states[1], cfg, wave = null;
    let t = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, hold = 0, drawing = false, pMax = 8, note = '';
    let flash = null; // {panel, value, age} – къде е паднал последният резултат
    const peaks = { x: 0, p: 0, e: 0 };
    const drawn = new DrawnPotential(-8, 8, 16,
        x => 11 - 10 * Math.exp(-(((x + 2) / 1.5) ** 4)) - 8 * Math.exp(-(((x - 2.5) / 1.3) ** 2)));

    const speed = () => 10 ** +$('speed').value;
    const sigmaX = () => +$('sx').value, sigmaP = () => +$('sp').value;

    // ---------- физика ----------
    function buildPotential() {
        cfg = pot.id === 'draw' ? { U: x => drawn.U(x), box: [drawn.x0, drawn.x1], Emax: drawn.Emax } : pot.make(potValues[pot.id]);
        const c = { U: cfg.U, x0: cfg.box[0], x1: cfg.box[1], Ecut: Math.max(110, 5 * cfg.Emax) };
        if (wave) wave.setPotential(c); else wave = new WavePacket(c);
        const pad = 0.025 * (cfg.box[1] - cfg.box[0]);
        cfg.view = [cfg.box[0] - pad, cfg.box[1] + pad];
    }
    function prepare() {
        const w = potValues.harmonic.w, s0 = 1 / Math.sqrt(2 * w), mid = (cfg.box[0] + cfg.box[1]) / 2;
        if (state.id === 'gauss') wave.gauss(init.x0, init.p0, init.s);
        else if (state.id === 'coherent') wave.gauss(init.x0, init.p0, s0);
        else if (state.id === 'squeezed') wave.gauss(init.x0, init.p0, s0 * Math.exp(-init.r));
        else if (state.id === 'cat') wave.packets([[init.x0, 0, 1], [2 * mid - init.x0, 0, 1]], init.s);
        else wave.levels([init.n1, init.n2]);
        t = 0; hold = 0; flash = null; peaks.x = peaks.p = peaks.e = 0;
        $('log').replaceChildren(); say('');
        fitMomentum();
    }
    // Обхватът по p се избира веднъж за състояние, за да не „диша“ оста
    function fitMomentum() {
        const s = wave.stats(), kin = Math.sqrt(2 * Math.max(0.5, s.E + 2 * s.dE - Math.min(...sampleU())));
        pMax = Math.min(14, Math.max(4, Math.ceil(Math.max(kin * 1.15, Math.abs(s.p) + 3.5 * s.dp))));
    }
    function sampleU() { const u = []; for (let i = 0; i < wave.n; i += 8) u.push(wave.sol.u[i]); return u; }

    function measure(kind, chosen) {
        let text, ok = true, value;
        const random = chosen === undefined;
        if (kind === 'x') {
            value = random ? wave.sampleX(sigmaX()) : chosen; ok = wave.collapseX(value, sigmaX());
            text = 'x = ' + fmt(value, 2) + ' ± ' + fmt(sigmaX(), 2);
        } else if (kind === 'p') {
            value = random ? wave.sampleP(sigmaP()) : chosen; ok = wave.collapseP(value, sigmaP());
            text = 'p = ' + fmt(value, 2) + ' ± ' + fmt(sigmaP(), 2);
        } else {
            const k = random ? wave.sampleE() : chosen; ok = wave.collapseE(k); value = wave.E[k];
            text = 'E' + sub(k + pot.n0) + ' = ' + fmt(value, 3);
        }
        say((random ? 'Измерено: ' : 'Избран резултат: ') + text + (ok ? '' : '. Вероятността за него беше почти нула, затова състоянието е подготвено направо.'));
        $('log').prepend(el('li', { textContent: 't = ' + fmt(t, 2) + ':  ' + text }));
        while ($('log').children.length > 6) $('log').lastChild.remove();
        flash = { panel: kind, value, age: 0 };
        hold = 0.7; peaks.x = peaks.p = peaks.e = 0;
        fitMomentum(); render();
    }
    function say(s) { $('message').textContent = s || note; }

    // ---------- панели ----------
    let css = {};
    function readTheme() {
        const s = getComputedStyle(document.documentElement), C = n => s.getPropertyValue(n).trim();
        css = { ink: C('--primary-text-color'), soft: C('--secondary-text-color'), grid: C('--line'), accent: C('--accent-color'), hot: C('--forbidden') };
    }
    class Panel {
        constructor(id) {
            this.c = $(id); this.g = this.c.getContext('2d'); this.tip = this.c.nextElementSibling; this.hover = null;
            this.m = { l: 40, r: 12, t: 12, b: 30 };
        }
        begin(x0, x1, y0, y1) {
            const { c, g, m } = this, d = devicePixelRatio || 1;
            this.W = c.clientWidth; this.H = c.clientHeight;
            const w = Math.round(this.W * d), h = Math.round(this.H * d);
            if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
            g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, this.W, this.H);
            this.L = m.l; this.R = this.W - m.r; this.T = m.t; this.B = this.H - m.b;
            Object.assign(this, { x0, x1, y0, y1 });
            g.font = '12px Roboto, Arial, sans-serif'; g.lineJoin = 'round';
        }
        X(v) { return this.L + (v - this.x0) / (this.x1 - this.x0) * (this.R - this.L); }
        Y(v) { return this.B - (v - this.y0) / (this.y1 - this.y0) * (this.B - this.T); }
        invX(p) { return this.x0 + (p - this.L) / (this.R - this.L) * (this.x1 - this.x0); }
        invY(p) { return this.y0 + (this.B - p) / (this.B - this.T) * (this.y1 - this.y0); }
        line(x0, y0, x1, y1, color, width = 1, alpha = 1, dash = []) {
            const g = this.g; g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash);
            g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        }
        text(s, x, y, align = 'center', base = 'middle', color = css.soft) {
            const g = this.g; g.fillStyle = color; g.textAlign = align; g.textBaseline = base; g.fillText(s, x, y);
        }
        axisX(name) {
            const s = niceStep(this.x1 - this.x0, this.W < 500 ? 6 : 10);
            for (let i = Math.ceil(this.x0 / s); i * s <= this.x1; i++) {
                const p = this.X(i * s); this.line(p, this.B, p, this.B + 4, css.grid);
                if (p < this.R - 14) this.text(fmt(i * s, s < 1 ? 1 : 0), p, this.B + 7, 'center', 'top');
            }
            this.text(name, this.R, this.B + 7, 'right', 'top');
        }
        axisY(name) {
            const s = niceStep(this.y1, 7);
            for (let i = 0; i * s <= this.y1; i++) {
                const p = this.Y(i * s); this.line(this.L, p, this.R, p, css.grid, 1, 0.5);
                if (p > this.T + 16) this.text(fmt(i * s, s < 1 ? 1 : 0), this.L - 6, p, 'right');
            }
            this.text(name, this.L - 6, this.T + 5, 'right');
        }
        clip() { const g = this.g; g.save(); g.beginPath(); g.rect(this.L, this.T, this.R - this.L, this.B - this.T); g.clip(); }
        inside() { const h = this.hover; return h && h[0] >= this.L && h[0] <= this.R && h[1] >= this.T && h[1] <= this.B; }
        showTip(lines) {
            const tip = this.tip; tip.hidden = !lines; if (!lines) return;
            tip.replaceChildren(...lines.map(s => el('div', { textContent: s })));
            const [px, py] = this.hover, w = tip.offsetWidth, h = tip.offsetHeight;
            tip.style.left = Math.max(0, px + 14 + w > this.W ? px - 14 - w : px + 14) + 'px';
            tip.style.top = Math.max(0, Math.min(this.H - h, py - h - 10)) + 'px';
        }
    }
    const PX = new Panel('px'), PP = new Panel('pp'), PE = new Panel('pe');
    PE.m = { l: 40, r: 46, t: 12, b: 30 };

    // Върхът се следва веднага нагоре и бавно надолу: разплуването остава видимо
    let frameDt = 0;
    function follow(key, now) { peaks[key] = Math.max(now, peaks[key] + (now - peaks[key]) * Math.min(1, frameDt / 2)) || 1; return peaks[key]; }

    const HUES = Array.from({ length: 72 }, (_, i) => `hsl(${i * 5} 75% 55%)`);

    function drawPosition(st) {
        const p = PX, g = p.g, { re, im, x, n } = wave, mode = $('view').value;
        p.begin(cfg.view[0], cfg.view[1], -0.04 * cfg.Emax, cfg.Emax);
        p.axisY('E, U'); p.axisX('x'); p.clip();
        const [a, b] = cfg.box, xa = p.X(a), xb = p.X(b);

        const steps = Math.max(400, Math.round(p.W * 1.5)), pts = [];
        for (let i = 0; i <= steps; i++) { const v = a + (b - a) * i / steps; pts.push([p.X(v), p.Y(Math.min(cfg.U(v), 3 * cfg.Emax))]); }
        g.fillStyle = css.ink; g.globalAlpha = 0.07; g.beginPath(); g.moveTo(xa, p.B); for (const q of pts) g.lineTo(q[0], q[1]); g.lineTo(xb, p.B); g.fill();
        g.globalAlpha = 0.25; g.fillRect(p.L, p.T, xa - p.L, p.B - p.T); g.fillRect(xb, p.T, p.R - xb, p.B - p.T); g.globalAlpha = 1;

        let peak = 0;
        for (let i = 0; i < n; i++) peak = Math.max(peak, re[i] ** 2 + im[i] ** 2);
        const top = follow('x', peak), room = p.B - p.T;
        if (mode === 'reim') {
            const y0 = p.B - 0.45 * room, k = 0.38 * room / Math.sqrt(top);
            p.line(xa, y0, xb, y0, css.soft, 1, 0.5);
            for (const [arr, color] of [[im, css.hot], [re, css.accent]]) {
                g.strokeStyle = color; g.lineWidth = 2; g.beginPath();
                for (let i = 0; i < n; i++) i ? g.lineTo(p.X(x[i]), y0 - k * arr[i]) : g.moveTo(p.X(x[i]), y0);
                g.stroke();
            }
        } else {
            const y0 = p.Y(0), k = 0.72 * room / top, Yv = i => y0 - k * (re[i] ** 2 + im[i] ** 2);
            const trace = () => { for (let i = 0; i < n; i++) g.lineTo(p.X(x[i]), Yv(i)); };
            if (mode === 'phase') {
                const w = (xb - xa) / n + 0.6;
                for (let i = 0; i < n; i++) {
                    const y = Yv(i); if (y0 - y < 0.4) continue;
                    g.fillStyle = HUES[Math.floor((Math.atan2(im[i], re[i]) / (2 * Math.PI) + 1) * 72) % 72];
                    g.fillRect(p.X(x[i]) - w / 2, y, w, y0 - y);
                }
            } else { g.fillStyle = css.accent; g.globalAlpha = 0.35; g.beginPath(); g.moveTo(xa, y0); trace(); g.lineTo(xb, y0); g.fill(); g.globalAlpha = 1; }
            g.strokeStyle = mode === 'phase' ? css.ink : css.accent; g.lineWidth = mode === 'phase' ? 1 : 2; g.beginPath(); g.moveTo(xa, y0); trace(); g.stroke();
        }
        g.strokeStyle = css.ink; g.lineWidth = 2; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke();
        p.line(xa, p.T, xa, p.B, css.ink, 2); p.line(xb, p.T, xb, p.B, css.ink, 2);
        if (st.E < cfg.Emax) p.line(xa, p.Y(st.E), xb, p.Y(st.E), css.soft, 1.5, 0.9, [6, 5]);
        marker(p, st.x); result(p, 'x');
        if (p.inside()) p.line(p.hover[0], p.T, p.hover[0], p.B, css.soft, 1, 0.6);
        g.restore();
        if (p.inside()) {
            const v = p.invX(p.hover[0]), i = Math.round((v - wave.sol.x0) / wave.h) - 1;
            p.showTip(v < a || v > b ? null : ['x = ' + fmt(v, 2), 'U = ' + fmt(cfg.U(v), 2), '|ψ|² = ' + fmt(i >= 0 && i < n ? re[i] ** 2 + im[i] ** 2 : 0)]);
        } else p.showTip(null);
    }
    function marker(p, v) { // триъгълник на средната стойност
        const g = p.g, x = p.X(v); g.fillStyle = css.ink; g.beginPath(); g.moveTo(x, p.B - 9); g.lineTo(x - 6, p.B); g.lineTo(x + 6, p.B); g.fill();
    }
    function result(p, kind) {
        if (!flash || flash.panel !== kind || flash.age > 1.5) return;
        const a = 1 - flash.age / 1.5;
        if (kind === 'e') p.line(p.L, p.Y(flash.value), p.R, p.Y(flash.value), css.hot, 3, a);
        else p.line(p.X(flash.value), p.T, p.X(flash.value), p.B, css.hot, 3, a);
    }

    function drawMomentum(st) {
        const p = PP, g = p.g, dp = wave.dp, J = Math.ceil(pMax / dp);
        p.begin(-pMax, pMax, 0, 1); p.axisX('p'); p.clip();
        p.line(p.X(0), p.T, p.X(0), p.B, css.grid);
        const d = []; let peak = 0;
        for (let j = -J; j <= J; j++) { const v = wave.pDensity(j); d.push(v); peak = Math.max(peak, v); }
        const k = 0.88 * (p.B - p.T) / follow('p', peak);
        const trace = () => d.forEach((v, i) => g.lineTo(p.X((i - J) * dp), p.B - k * v));
        g.fillStyle = css.accent; g.globalAlpha = 0.35; g.beginPath(); g.moveTo(p.X(-J * dp), p.B); trace(); g.lineTo(p.X(J * dp), p.B); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = css.accent; g.lineWidth = 2; g.beginPath(); trace(); g.stroke();
        marker(p, st.p); result(p, 'p');
        if (p.inside()) p.line(p.hover[0], p.T, p.hover[0], p.B, css.soft, 1, 0.6);
        g.restore();
        p.line(p.L, p.B, p.R, p.B, css.grid);
        if (p.inside()) { const v = p.invX(p.hover[0]); p.showTip(['p = ' + fmt(v, 2), '|φ|² = ' + fmt(wave.pDensity(Math.round(v / dp)))]); } else p.showTip(null);
    }

    function nearestLevel(py) {
        let best = -1, d = Infinity;
        wave.E.forEach((E, k) => { if (E > cfg.Emax) return; const q = Math.abs(PE.Y(E) - py); if (q < d) { d = q; best = k; } });
        return best;
    }
    function drawEnergy(st) {
        const p = PE, g = p.g;
        p.begin(0, 1, -0.04 * cfg.Emax, cfg.Emax); p.axisY('E'); p.clip();
        const probs = wave.E.map((_, k) => wave.prob(k)), top = follow('e', Math.max(...probs)), hov = p.inside() ? nearestLevel(p.hover[1]) : -1;
        let above = 0; const labels = [];
        wave.E.forEach((E, k) => {
            if (E > cfg.Emax) { above += probs[k]; return; }
            const y = p.Y(E), w = probs[k] / top * (p.R - p.L);
            const gap = Math.min(k ? p.Y(wave.E[k - 1]) - y : 99, k + 1 < probs.length ? y - p.Y(wave.E[k + 1]) : 99);
            const h = Math.max(1.5, Math.min(7, gap * 0.6)); // близките нива остават отделни линии
            p.line(p.L, y, p.R, y, css.soft, 1, k === hov ? 1 : 0.3);
            g.fillStyle = css.accent; g.fillRect(p.L, y - h / 2, w, h);
            if (probs[k] > 0.02) labels.push([probs[k], y]);
        });
        if (st.E < cfg.Emax) p.line(p.L, p.Y(st.E), p.R, p.Y(st.E), css.soft, 1.5, 0.9, [6, 5]);
        result(p, 'e'); g.restore();
        const used = []; // надписи само там, където се побират; най-вероятните първи
        for (const [w, y] of labels.sort((q, r) => r[0] - q[0])) {
            if (used.some(u => Math.abs(u - y) < 13)) continue;
            used.push(y); p.text(fmt(100 * w, 0) + ' %', p.R + 5, y, 'left');
        }
        p.text('вероятност', (p.L + p.R) / 2, p.B + 7, 'center', 'top');
        $('above').textContent = above > 0.005 ? 'Още ' + fmt(100 * above, 0) + ' % са в нива над графиката.' : '';
        if (hov >= 0) p.showTip(['E' + sub(hov + pot.n0) + ' = ' + fmt(wave.E[hov]), 'вероятност ' + fmt(100 * probs[hov], 1) + ' %']); else p.showTip(null);
    }

    const cells = {};
    [['x', '⟨x⟩'], ['dx', 'Δx'], ['p', '⟨p⟩'], ['dp', 'Δp'], ['xp', 'Δx·Δp (≥ 0,5ħ)'], ['E', '⟨E⟩'], ['dE', 'ΔE']].forEach(([k, name]) => {
        cells[k] = el('dd'); $('stats').append(el('dt', { textContent: name }), cells[k]);
    });
    function render() {
        const st = wave.stats();
        drawPosition(st); drawEnergy(st); drawMomentum(st);
        for (const k of ['x', 'dx', 'p', 'dp', 'E', 'dE']) cells[k].textContent = fmt(st[k], 2);
        cells.xp.textContent = fmt(st.dx * st.dp, 2) + 'ħ';
        $('time').textContent = fmt(t, 1);
    }

    // ---------- анимация ----------
    let prev = 0, raf = 0;
    function frame(now) {
        raf = 0;
        const dt = Math.min(0.05, (now - prev) / 1000 || 0); prev = now; frameDt = dt;
        if (hold > 0) hold -= dt;
        else if (playing) { wave.evolve(dt * speed()); t += dt * speed(); }
        if (flash) flash.age += dt;
        render(); frameDt = 0;
        wake();
    }
    function wake() {
        if (raf || !(playing || (flash && flash.age < 1.6))) return;
        raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf) { prev = performance.now(); wake(); } }
    function setPlaying(v) { playing = v; $('play').textContent = v ? 'Пауза' : 'Пусни'; start(); }

    // ---------- контроли ----------
    function slider(q, get, set, shown) {
        const input = el('input', { type: 'range', min: q.min, max: q.max, step: q.step }), out = el('output');
        input.value = get();
        const show = () => { out.textContent = shown ? shown(+input.value) : fmt(+input.value, 2); };
        input.oninput = () => { set(+input.value); show(); };
        show(); return el('label', {}, q.label, input, out);
    }
    let pending = false;
    function potentialChanged() { // запазва ψ: внезапна смяна на потенциала
        if (pending) return; pending = true;
        requestAnimationFrame(() => { pending = false; buildPotential(); fitMomentum(); render(); });
    }
    function renderControls() {
        $('potential').value = pot.id;
        $('pot-params').replaceChildren(...pot.params.map(q => slider(q, () => potValues[pot.id][q.key], v => {
            potValues[pot.id][q.key] = v; potentialChanged();
        })));
        $('state').replaceChildren(...states.filter(s => !s.only || s.only === pot.id).map(s => el('option', { value: s.id, textContent: s.name })));
        $('state').value = state.id;
        $('state-params').replaceChildren(...state.params.map(q => {
            const isX = q.key === 'x0', isN = q.key[0] === 'n', r = isX ? { ...q, min: Math.ceil(cfg.box[0]), max: Math.floor(cfg.box[1]) } : q;
            return slider(r, () => init[q.key], v => { init[q.key] = v; prepare(); render(); }, isN ? v => String(v + pot.n0) : null);
        }));
        $('smooth').hidden = pot.id !== 'draw';
        $('about').textContent = pot.text;
    }
    function setPotential(p) {
        pot = p; wave = null; note = '';
        if (state.only && state.only !== p.id) state = states[0];
        Object.assign(init, p.start);
        buildPotential(); renderControls(); prepare(); render();
    }
    function setDrawing(v) {
        drawing = v; $('draw').setAttribute('aria-pressed', v); PX.c.classList.toggle('drawing', v);
        if (v && pot.id !== 'draw') { // започваме от текущия потенциал, без да пипаме ψ
            drawn.load(cfg.box[0], cfg.box[1], cfg.Emax, cfg.U);
            pot = { ...potentials.find(p => p.id === 'draw'), n0: pot.n0 };
            if (state.only) { init.s = 1 / Math.sqrt(2 * potValues.harmonic.w) * (state.id === 'squeezed' ? Math.exp(-init.r) : 1); state = states[0]; }
            buildPotential(); renderControls(); render();
        }
        if (v) say('Влачи по графиката, за да промениш U(x). Изключи рисуването, за да измерваш с щракване.'); else say('');
    }

    $('potential').append(...potentials.map(p => el('option', { value: p.id, textContent: p.name })));
    $('potential').onchange = e => { setDrawing(false); setPotential(potentials.find(p => p.id === e.target.value)); };
    $('state').onchange = e => { note = ''; state = states.find(s => s.id === e.target.value); renderControls(); prepare(); render(); };
    $('experiments').append(...experiments.map(x => el('button', {
        textContent: x.name,
        onclick() {
            setDrawing(false);
            const p = potentials.find(q => q.id === x.pot);
            potValues[p.id] = { ...Object.fromEntries(p.params.map(q => [q.key, q.value])), ...x.values };
            state = states.find(s => s.id === x.state);
            setPotential(p); Object.assign(init, x.init);
            note = x.text || p.text;
            $('speed').value = Math.log10(x.speed); showSpeed();
            renderControls(); prepare(); render(); setPlaying(true);
        }
    })));
    $('play').onclick = () => setPlaying(!playing);
    $('restart').onclick = () => { prepare(); render(); };
    const showSpeed = () => { $('speed-out').textContent = '×' + fmt(speed(), speed() < 1 ? 2 : 1); };
    $('speed').oninput = showSpeed;
    for (const k of ['sx', 'sp']) { const f = () => { $(k + '-out').textContent = '±' + fmt(+$(k).value, 2); }; $(k).oninput = f; f(); }
    $('mx').onclick = () => { measure('x'); start(); };
    $('mp').onclick = () => { measure('p'); start(); };
    $('me').onclick = () => { measure('e'); start(); };
    $('draw').onclick = () => setDrawing(!drawing);
    $('smooth').onclick = () => { drawn.smooth(); potentialChanged(); };
    function legend() {
        const m = $('view').value, item = (color, text) => { const i = el('i'); i.style.borderColor = color; return el('span', {}, i, text); };
        const wavePart = m === 'reim' ? [item('var(--accent-color)', 'Re ψ'), item('var(--forbidden)', 'Im ψ')]
            : m === 'phase' ? [el('span', {}, 'фаза на ψ: 0', el('i', { className: 'phase-key' }), '2π')] : [item('var(--accent-color)', '|ψ|²')];
        const dash = item('var(--secondary-text-color)', 'средна енергия ⟨E⟩'); dash.firstChild.style.borderTopStyle = 'dashed';
        $('legend').replaceChildren(...wavePart, item('var(--primary-text-color)', 'потенциал U(x)'), dash, el('span', { textContent: '▲ средна стойност' }));
    }
    $('view').onchange = () => { legend(); render(); };

    // ---------- мишка и пръст ----------
    const pos = (c, e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left - c.clientLeft, e.clientY - r.top - c.clientTop]; };
    const paint = q => { drawn.paint(PX.invX(q[0]), PX.invY(q[1])); potentialChanged(); };
    for (const p of [PX, PP, PE]) {
        p.c.addEventListener('pointermove', e => {
            p.hover = pos(p.c, e);
            if (p === PX && drawn.last) { for (const q of (e.getCoalescedEvents ? e.getCoalescedEvents() : [])) paint(pos(p.c, q)); paint(p.hover); }
            else if (!playing) render();
        });
        p.c.addEventListener('pointerleave', () => { p.hover = null; if (!playing) render(); });
        // click, а не pointerdown: превъртане с пръст не бива да измерва
        p.c.addEventListener('click', e => {
            if (p === PX && drawing) return;
            p.hover = pos(p.c, e);
            if (!p.inside()) return;
            if (p === PE) { const k = nearestLevel(p.hover[1]); if (k < 0) return; measure('e', k); }
            else {
                const v = p.invX(p.hover[0]);
                if (p === PX) { if (v <= cfg.box[0] || v >= cfg.box[1]) return; measure('x', v); } else measure('p', v);
            }
            start();
        });
    }
    PX.c.addEventListener('pointerdown', e => { if (drawing && !e.button) { PX.c.setPointerCapture(e.pointerId); drawn.endStroke(); paint(pos(PX.c, e)); } });
    for (const n of ['pointerup', 'pointercancel']) PX.c.addEventListener(n, () => drawn.endStroke());

    new MutationObserver(() => { readTheme(); render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    readTheme(); legend(); showSpeed();
    $('experiments').firstChild.click();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    new ResizeObserver(() => render()).observe(PX.c);
    window.QPage = { get wave() { return wave; }, get t() { return t; } }; // удобно за проба в конзолата
})();
