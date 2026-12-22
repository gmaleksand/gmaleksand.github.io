(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const canvas = $('plot'), ctx = canvas.getContext('2d'), tip = $('tip');
    const M = { l: 46, r: 14, t: 14, b: 34 };
    const SUBS = '₀₁₂₃₄₅₆₇₈₉';
    const sub = n => String(n).split('').map(d => SUBS[d]).join('');
    const fmt = (v, d = 3) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−');

    // Състояние
    const values = {};
    for (const p of QPresets) values[p.id] = Object.fromEntries(p.params.map(q => [q.key, q.value]));
    let preset = QPresets[0], cfg, sol, sel = 0, mode = 'psi', hover = null, last = null;

    // ---------- нарисуван потенциал ----------
    const ND = 2401;
    const drawn = { x0: -6, x1: 6, Emax: 10, v: new Float64Array(ND) };
    const drawX = i => drawn.x0 + (drawn.x1 - drawn.x0) * i / (ND - 1);
    for (let i = 0; i < ND; i++) { // начална форма: две неравни ями
        const x = drawX(i);
        drawn.v[i] = 8 - 7 * Math.exp(-(((x + 2) / 1.2) ** 4)) - 5 * Math.exp(-(((x - 2.2) / 0.9) ** 2));
    }
    function drawnU(x) {
        const t = Math.min(ND - 1, Math.max(0, (x - drawn.x0) / (drawn.x1 - drawn.x0) * (ND - 1)));
        const i = Math.min(ND - 2, Math.floor(t));
        return drawn.v[i] + (t - i) * (drawn.v[i + 1] - drawn.v[i]);
    }
    function drawnConfig() {
        const edge = $('walls').checked ? 'wall' : 'flat', pad = 0.03 * (drawn.x1 - drawn.x0);
        return { U: drawnU, x0: drawn.x0, x1: drawn.x1, left: edge, right: edge, view: [drawn.x0 - pad, drawn.x1 + pad], Emax: drawn.Emax, n: 1600 };
    }
    function copyToDrawn() {
        const [a, b] = cfg.view;
        const U = x => (x <= cfg.x0 && cfg.left !== 'flat') || (x >= cfg.x1 && cfg.right !== 'flat') ? Infinity : cfg.U(x);
        drawn.x0 = a; drawn.x1 = b; drawn.Emax = cfg.Emax;
        for (let i = 0; i < ND; i++) drawn.v[i] = Math.min(cfg.Emax, Math.max(0, U(drawX(i))));
        // При плосък край пазим и плитките състояния с дълги опашки
        $('walls').checked = !(cfg.left === 'flat' && cfg.right === 'flat');
    }

    // ---------- изчисление ----------
    function compute() {
        cfg = preset.id === 'draw' ? drawnConfig() : preset.make(values[preset.id]);
        sol = QSolver.solve(cfg);
        sel = Math.max(0, Math.min(sel, sol.states.length - 1));
        renderSide(); draw();
    }
    let queued = false;
    function schedule() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; compute(); });
    }

    // ---------- координати ----------
    let W = 0, H = 0;
    const yLo = () => -0.04 * cfg.Emax;
    const X = x => M.l + (x - cfg.view[0]) / (cfg.view[1] - cfg.view[0]) * (W - M.l - M.r);
    const Y = e => H - M.b - (e - yLo()) / (cfg.Emax - yLo()) * (H - M.t - M.b);
    const invX = px => cfg.view[0] + (px - M.l) / (W - M.l - M.r) * (cfg.view[1] - cfg.view[0]);
    const invY = py => yLo() + (H - M.b - py) / (H - M.t - M.b) * (cfg.Emax - yLo());

    function niceStep(range, target) {
        const raw = range / target, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
        return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
    }

    // ---------- чертане ----------
    function draw() {
        const dpr = window.devicePixelRatio || 1;
        W = canvas.clientWidth; H = canvas.clientHeight;
        if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
            canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        const css = getComputedStyle(document.documentElement), C = n => css.getPropertyValue(n).trim();
        const ink = C('--primary-text-color'), soft = C('--secondary-text-color'), grid = C('--line'),
            accent = C('--accent-color'), forb = C('--forbidden'), muted = C('--muted-wave');
        const top = M.t, bottom = H - M.b, right = W - M.r;

        // оси
        ctx.font = '12px Roboto, Arial, sans-serif'; ctx.fillStyle = soft; ctx.strokeStyle = grid; ctx.lineWidth = 1;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        const sx = niceStep(cfg.view[1] - cfg.view[0], W < 500 ? 6 : 10);
        for (let i = Math.ceil(cfg.view[0] / sx); i * sx <= cfg.view[1]; i++) {
            const v = i * sx, px = X(v);
            ctx.beginPath(); ctx.moveTo(px, bottom); ctx.lineTo(px, bottom + 4); ctx.stroke();
            if (px < right - 14) ctx.fillText(fmt(v, sx < 1 ? 1 : 0), px, bottom + 7);
        }
        ctx.textAlign = 'right'; ctx.fillText('x', right, bottom + 7);
        ctx.textBaseline = 'middle';
        const sy = niceStep(cfg.Emax, 7);
        for (let i = 0; i * sy <= cfg.Emax; i++) {
            const py = Y(i * sy);
            ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(M.l, py); ctx.lineTo(right, py); ctx.stroke(); ctx.globalAlpha = 1;
            if (py > top + 16) ctx.fillText(fmt(i * sy, sy < 0.1 ? 2 : sy < 1 ? 1 : 0), M.l - 7, py);
        }
        ctx.fillText('E, U', M.l - 7, top + 5);

        ctx.save();
        ctx.beginPath(); ctx.rect(M.l, top, right - M.l, bottom - top); ctx.clip();
        const xa = Math.max(cfg.x0, cfg.view[0]), xb = Math.min(cfg.x1, cfg.view[1]);

        // потенциал: запълнен „терен“ + линия
        const pts = [], steps = Math.max(400, Math.round(W * 2));
        for (let i = 0; i <= steps; i++) {
            const x = xa + (xb - xa) * i / steps;
            pts.push([X(x), Y(Math.min(cfg.U(x), 3 * cfg.Emax))]);
        }
        ctx.fillStyle = ink; ctx.globalAlpha = 0.07;
        ctx.beginPath(); ctx.moveTo(X(xa), bottom);
        for (const p of pts) ctx.lineTo(p[0], p[1]);
        ctx.lineTo(X(xb), bottom); ctx.fill();
        ctx.globalAlpha = 0.25;
        if (cfg.left !== 'flat' && cfg.x0 > cfg.view[0]) ctx.fillRect(M.l, top, X(cfg.x0) - M.l, bottom - top);
        if (cfg.right !== 'flat' && cfg.x1 < cfg.view[1]) ctx.fillRect(X(cfg.x1), top, right - X(cfg.x1), bottom - top);
        ctx.globalAlpha = 1;

        // вълнови функции
        const key = mode === 'psi' ? s => s.max : s => s.max * s.max;
        const peak = Math.max(1e-9, ...sol.states.map(key));
        const amp = 0.085 * (H - M.t - M.b) * $('scale').value / peak * (mode === 'psi' ? 1 : 1.3);
        const val = (s, i) => mode === 'psi' ? s.psi[i] : s.psi[i] * s.psi[i];
        const iA = Math.max(0, Math.floor((xa - sol.x0) / sol.h) - 1), iB = Math.min(sol.x.length - 1, Math.ceil((xb - sol.x0) / sol.h));
        const trace = s => {
            const y0 = Y(s.E);
            for (let i = iA; i <= iB; i++) {
                const px = X(sol.x[i]), py = y0 - amp * val(s, i);
                if (i === iA) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
        };
        const showAll = $('all').checked;
        sol.states.forEach((s, k) => {
            if (k === sel) return;
            ctx.strokeStyle = muted;
            ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(X(xa), Y(s.E)); ctx.lineTo(X(xb), Y(s.E)); ctx.stroke();
            if (showAll) { ctx.globalAlpha = 0.9; ctx.lineWidth = 1.25; ctx.beginPath(); trace(s); ctx.stroke(); }
            ctx.globalAlpha = 1;
        });
        const s = sol.states[sel];
        if (s) {
            const y0 = Y(s.E);
            // запълване по участъци: разрешено / забранено
            ctx.globalAlpha = 0.35;
            for (let i = iA; i < iB;) {
                const f = sol.u[i] > s.E; let j = i;
                while (j < iB && (sol.u[j] > s.E) === f) j++;
                ctx.fillStyle = f ? forb : accent;
                ctx.beginPath(); ctx.moveTo(X(sol.x[i]), y0);
                for (let m = i; m <= j; m++) ctx.lineTo(X(sol.x[m]), y0 - amp * val(s, m));
                ctx.lineTo(X(sol.x[j]), y0); ctx.fill();
                i = j;
            }
            ctx.globalAlpha = 1; ctx.strokeStyle = accent; ctx.lineWidth = 1.25;
            ctx.beginPath(); ctx.moveTo(X(xa), y0); ctx.lineTo(X(xb), y0); ctx.stroke();
            ctx.lineWidth = 2.25; ctx.lineJoin = 'round'; ctx.beginPath(); trace(s); ctx.stroke();
        }

        ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.lineJoin = 'round';
        ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        if (cfg.left !== 'flat' && cfg.x0 > cfg.view[0]) { ctx.beginPath(); ctx.moveTo(X(xa), top); ctx.lineTo(X(xa), bottom); ctx.stroke(); }
        if (cfg.right !== 'flat' && cfg.x1 < cfg.view[1]) { ctx.beginPath(); ctx.moveTo(X(xb), top); ctx.lineTo(X(xb), bottom); ctx.stroke(); }

        if (hover) {
            ctx.strokeStyle = soft; ctx.lineWidth = 1; ctx.globalAlpha = 0.6;
            ctx.beginPath(); ctx.moveTo(hover.px, top); ctx.lineTo(hover.px, bottom); ctx.stroke(); ctx.globalAlpha = 1;
        }
        ctx.restore();
        if (!s) {
            ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.font = '16px Roboto, Arial, sans-serif';
            ctx.fillText('Няма свързани състояния', (M.l + right) / 2, top + 40);
        }
        updateTip();
    }

    // ---------- странични панели ----------
    function renderSide() {
        const box = $('levels'), st = sol.states, focused = box.contains(document.activeElement);
        if (!st.length) {
            const p = document.createElement('p');
            p.textContent = 'Няма свързани състояния: без стени ямата трябва да е по-ниска от U в двата края.';
            box.replaceChildren(p);
        } else {
            box.replaceChildren(...st.map((s, k) => {
                const b = document.createElement('button'), a = document.createElement('span'), e = document.createElement('span');
                a.textContent = 'E' + sub(k + preset.n0); e.textContent = fmt(s.E);
                b.append(a, e); b.setAttribute('aria-pressed', k === sel);
                b.onclick = () => select(k);
                return b;
            }));
            const cur = box.children[sel];
            if (cur.offsetTop - box.offsetTop < box.scrollTop || cur.offsetTop - box.offsetTop + cur.offsetHeight > box.scrollTop + box.clientHeight)
                box.scrollTop = cur.offsetTop - box.offsetTop - box.clientHeight / 2;
            if (focused) cur.focus({ preventScroll: true });
        }
        const s = st[sel], rows = [];
        $('state-title').textContent = s ? 'Ниво n = ' + (sel + preset.n0) : 'Избрано ниво';
        if (s) {
            const gap = st[sel + 1] ? st[sel + 1].E - s.E : null;
            rows.push(['Енергия E', fmt(s.E, 4)]);
            if (gap !== null) rows.push(['До следващото ниво', gap < 1e-3 ? gap.toExponential(1).replace('.', ',').replace('-', '−') : fmt(gap, 4)]);
            rows.push(['Възли на ψ', s.k], ['Средно положение ⟨x⟩', fmt(s.mean)], ['Δx', fmt(s.dx)], ['Δp', fmt(s.dp)],
                ['Δx·Δp (≥ 0,5ħ)', fmt(s.dx * s.dp) + 'ħ'], ['В забранената област', fmt(100 * s.forbidden, 1) + ' %']);
        }
        $('readout').replaceChildren(...rows.flatMap(([k, v]) => {
            const dt = document.createElement('dt'), dd = document.createElement('dd');
            dt.textContent = k; dd.textContent = v; return [dt, dd];
        }));
    }
    function select(k) {
        if (!sol.states.length) return;
        sel = Math.max(0, Math.min(sol.states.length - 1, k));
        renderSide(); draw();
    }

    // ---------- избор на потенциал ----------
    function choose(p) {
        preset = p; sel = 0; hover = null;
        [...$('tabs').children].forEach((b, i) => b.setAttribute('aria-pressed', QPresets[i] === p));
        $('formula').innerHTML = p.formula; $('about').innerHTML = p.text;
        const isDraw = p.id === 'draw';
        $('draw-tools').hidden = !isDraw; $('edit').hidden = isDraw; $('params').hidden = isDraw;
        canvas.classList.toggle('drawing', isDraw);
        $('all').checked = !p.few;
        $('params').replaceChildren(...p.params.map(q => {
            const label = document.createElement('label'), input = document.createElement('input'), out = document.createElement('output');
            Object.assign(input, { type: 'range', min: q.min, max: q.max, step: q.step });
            input.value = values[p.id][q.key];
            const show = () => { out.textContent = fmt(+input.value, q.step >= 1 ? 0 : 2); };
            input.oninput = () => { values[p.id][q.key] = +input.value; show(); schedule(); };
            show(); label.append(q.label, input, out); return label;
        }));
        compute();
    }

    // ---------- мишка, пръст, клавиатура ----------
    const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left - canvas.clientLeft, e.clientY - r.top - canvas.clientTop]; };
    function paint(px, py) {
        const toI = x => Math.round((x - drawn.x0) / (drawn.x1 - drawn.x0) * (ND - 1));
        const cur = [toI(invX(px)), Math.min(drawn.Emax, Math.max(0, invY(py)))];
        const [i0, v0] = last || cur, [i1, v1] = cur, n = Math.max(1, Math.abs(i1 - i0));
        for (let j = 0; j <= n; j++) {
            const i = Math.round(i0 + (i1 - i0) * j / n);
            if (i >= 0 && i < ND) drawn.v[i] = v0 + (v1 - v0) * j / n;
        }
        last = cur; schedule();
    }
    canvas.addEventListener('pointerdown', e => {
        if (e.button) return;
        const [px, py] = pos(e);
        if (preset.id === 'draw') { canvas.setPointerCapture(e.pointerId); last = null; paint(px, py); return; }
        let best = -1, d = 40;
        sol.states.forEach((s, k) => { const q = Math.abs(Y(s.E) - py); if (q < d) { d = q; best = k; } });
        if (best >= 0) select(best);
    });
    canvas.addEventListener('pointermove', e => {
        const [px, py] = pos(e);
        if (last) for (const q of (e.getCoalescedEvents ? e.getCoalescedEvents() : [])) paint(...pos(q));
        if (last) paint(px, py);
        hover = px > M.l && px < W - M.r && py > M.t && py < H - M.b ? { px, py } : null;
        if (!last) draw();
    });
    const endStroke = () => { last = null; };
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);
    canvas.addEventListener('pointerleave', () => { hover = null; draw(); });
    canvas.addEventListener('keydown', e => {
        const d = { ArrowUp: 1, ArrowDown: -1 }[e.key];
        if (d) { e.preventDefault(); select(sel + d); }
    });
    function updateTip() {
        const s = sol.states[sel], x = hover && invX(hover.px);
        tip.hidden = !hover || x < cfg.x0 || x > cfg.x1;
        if (tip.hidden) return;
        const lines = ['x = ' + fmt(x, 2), 'U = ' + fmt(cfg.U(x), 2)];
        if (s) {
            const i = Math.max(0, Math.min(sol.x.length - 1, Math.round((x - sol.x0) / sol.h) - 1));
            lines.push('ψ = ' + fmt(s.psi[i]), '|ψ|² = ' + fmt(s.psi[i] ** 2));
        }
        tip.replaceChildren(...lines.map(t => { const d = document.createElement('div'); d.textContent = t; return d; }));
        const w = tip.offsetWidth, h = tip.offsetHeight;
        tip.style.left = (hover.px + 14 + w > W ? hover.px - 14 - w : hover.px + 14) + 'px';
        tip.style.top = Math.max(0, Math.min(H - h, hover.py - h - 10)) + 'px';
    }

    // ---------- бутони ----------
    $('tabs').append(...QPresets.map(p => {
        const b = document.createElement('button'); b.textContent = p.name; b.onclick = () => choose(p); return b;
    }));
    const setMode = m => {
        mode = m;
        $('mode-psi').setAttribute('aria-pressed', m === 'psi'); $('mode-prob').setAttribute('aria-pressed', m === 'prob');
        draw();
    };
    $('mode-psi').onclick = () => setMode('psi');
    $('mode-prob').onclick = () => setMode('prob');
    $('all').onchange = draw; $('scale').oninput = draw;
    $('walls').onchange = compute;
    $('clear').onclick = () => { drawn.v.fill($('walls').checked ? 0 : 0.8 * drawn.Emax); compute(); };
    $('smooth').onclick = () => {
        for (let pass = 0; pass < 250; pass++) {
            const v = drawn.v.slice();
            for (let i = 0; i < ND; i++) drawn.v[i] = (v[Math.max(0, i - 1)] + 2 * v[i] + v[Math.min(ND - 1, i + 1)]) / 4;
        }
        compute();
    };
    $('edit').onclick = () => { const all = $('all').checked; copyToDrawn(); choose(QPresets[QPresets.length - 1]); $('all').checked = all; draw(); };

    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    choose(preset);
    new ResizeObserver(draw).observe(canvas);
})();
