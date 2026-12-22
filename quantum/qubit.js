(function () {
  'use strict';
  const $ = id => document.getElementById(id), { fmt, el, slider, fit, theme, hue, onTheme } = QUtil, { gates, applyGate, bloch, states, puzzles } = Qubit;
  const GOAL = '#2a9d57', deg = v => Math.round(v * 180 / Math.PI);
  let start = '0', steps = [], q = states[0], anim = null, queue = [], trail = [], axis = null, angle = Math.PI / 2, puzzle = null, solved = new Set();
  const axisText = { X: 'x', Y: 'y', Z: 'z', H: '(x + z)/√2', S: 'z', 'S†': 'z', T: 'z' };
  const say = s => { $('message').textContent = s; };

  const view = new SphereView($('sphere'), { redraw: () => render() });
  const LABELS = [[[0, 0, 1], '|0⟩'], [[0, 0, -1], '|1⟩'], [[1, 0, 0], '|+⟩'], [[-1, 0, 0], '|−⟩'], [[0, 1, 0], '|i⟩'], [[0, -1, 0], '|−i⟩']];
  function render() {
    view.begin(LABELS);
    if (axis) { view.seg(axis.map(v => -1.1 * v), axis.map(v => 1.1 * v), view.t.hot, 2); view.dot(axis.map(v => v * 1.1), view.t.hot, 4); }
    view.path(trail, view.t.accent, 2.5, 0.8);
    if (puzzle) { const b = bloch(states[puzzle.to]); view.ring(b, 0.985, GOAL, 3); view.ring(b, 0.955, GOAL, 1.5); }
    view.arrow(bloch(q), view.t.accent, 4); view.dot(bloch(q), view.t.accent, 7);
    drawAmps();
  }
  function drawAmps() {
    const { g, W, H } = fit($('amps')), t = theme(), R = Math.min(H / 2 - 26, W / 5);
    [['α (за |0⟩)', q[0], q[1]], ['β (за |1⟩)', q[2], q[3]]].forEach(([name, x, y], i) => {
      const cx = W * (i ? 0.73 : 0.27), cy = H / 2 - 8, m = Math.hypot(x, y), c = hue(Math.atan2(y, x));
      g.strokeStyle = t.line; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
      g.fillStyle = c; g.globalAlpha = 0.45; g.beginPath(); g.arc(cx, cy, R * m, 0, 7); g.fill(); g.globalAlpha = 1;
      if (m > 0.01) { g.strokeStyle = t.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * x, cy - R * y); g.stroke(); }
      g.fillStyle = t.ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(`${name}: ${fmt(100 * m * m, 0)} %`, cx, H - 8);
    });
  }
  function circuit() { $('circuit').replaceChildren(el('span', { textContent: `|${start}⟩` }), ...steps.map(s => el('span', { textContent: s.name }))); }

  // ---------- гейтове ----------
  function push(name, gate) { queue.push({ name, gate }); if (!anim) next(); }
  function next() {
    const s = queue.shift(); if (!s) return;
    steps.push({ ...s, before: q }); axis = s.gate.axis; trail = [bloch(q)]; circuit();
    say(`${s.name}: завъртане на ${fmt(deg(s.gate.angle), 0)}° около оста ${s.gate.text || axisText[s.name]}`);
    anim = { from: q, gate: s.gate, t0: performance.now(), ms: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 350 + 450 * Math.abs(s.gate.angle) / Math.PI };
    requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!anim) return;
    const u = Math.max(0, Math.min(1, (now - anim.t0) / anim.ms)), f = u * u * (3 - 2 * u);
    q = applyGate(anim.from, anim.gate, f); trail.push(bloch(q)); render();
    if (u < 1) requestAnimationFrame(tick); else { anim = null; check(); next(); }
  }
  function load(name) { start = name; steps = []; queue = []; anim = null; q = states[name]; trail = []; axis = null; circuit(); render(); }
  function undo() { if (anim || !steps.length) return; q = steps.pop().before; trail = []; axis = null; circuit(); say(''); render(); }

  const buttons = Object.keys(gates).map(n => el('button', { textContent: n, onclick: () => push(n, gates[n]) }));
  $('gates').append(el('span', { textContent: 'Гейтове:' }), ...buttons);
  $('angle').append(slider('Ъгъл', -180, 180, 5, 90, v => { angle = v * Math.PI / 180; }, v => v + '°'));
  const rot = [['Rx', [1, 0, 0], 'x'], ['Ry', [0, 1, 0], 'y'], ['Rz', [0, 0, 1], 'z']].map(([n, a, t]) =>
    el('button', { textContent: n, style: 'margin-right:.35rem', onclick: () => push(`${n}(${deg(angle)}°)`, { axis: a, angle, sym: true, text: t }) }));
  $('rgates').append(...rot);
  $('undo').onclick = undo;
  $('reset').onclick = () => { load(puzzle ? puzzle.from : '0'); say(''); };
  const measures = [...document.querySelectorAll('[data-m]')];
  measures.forEach(b => {
    b.onclick = () => {
      if (anim) return;
      const [i, yes, no] = { x: [0, '+', '−'], y: [1, 'i', '−i'], z: [2, '0', '1'] }[b.dataset.m], p = (1 + bloch(q)[i]) / 2, up = Math.random() < p, r = up ? yes : no;
      load(r); say(`Измерено по ${b.dataset.m}: |${r}⟩. Вероятността беше ${fmt(100 * (up ? p : 1 - p), 0)} %. Старото състояние е изгубено.`);
    };
  });

  // ---------- задачи ----------
  function listPuzzles() {
    $('puzzles').replaceChildren(el('button', { textContent: 'Свободно', onclick: () => choose(null) }), ...puzzles.map((p, i) => el('button', { textContent: (i + 1) + (solved.has(p) ? ' ✓' : ''), onclick: () => choose(p) })));
    [...$('puzzles').children].forEach((b, i) => b.setAttribute('aria-pressed', (i ? puzzles[i - 1] : null) === puzzle));
  }
  function choose(p) {
    puzzle = p; listPuzzles(); $('goal-key').hidden = !p;
    buttons.forEach(b => { b.disabled = !!p && !p.allowed.includes(b.textContent); }); [...rot, ...measures].forEach(b => { b.disabled = !!p; });
    $('puzzle').textContent = p ? `От |${p.from}⟩ стигни до |${p.to}⟩ само с ${p.allowed.join(', ')}. Възможно е с ${p.best} гейта.` : 'Избери задача или пробвай гейтовете свободно.';
    load(p ? p.from : '0'); say('');
  }
  function check() {
    if (!puzzle || queue.length) return;
    const a = bloch(q), b = bloch(states[puzzle.to]);
    if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < 1 - 1e-6) return;
    solved.add(puzzle); listPuzzles();
    say(`Готово с ${steps.length} ${steps.length === 1 ? 'гейт' : 'гейта'}` + (steps.length > puzzle.best ? `. Може и с ${puzzle.best}.` : ', по-кратко не може.') + (puzzle.note ? ' ' + puzzle.note : ''));
  }
  $('about').textContent = 'Противоположните точки на сферата са напълно различими състояния, затова |0⟩ и |1⟩ са на 180°, а не на 90°. Z не променя вероятностите за 0 и 1, но от |+⟩ прави |−⟩: разликата е само в относителната фаза, а H я превръща в разлика, която се измерва.';
  onTheme(render); choose(null);
  new ResizeObserver(render).observe($('sphere'));
  window.QPage = { get q() { return q; }, get busy() { return !!anim || queue.length > 0; } };
})();
