(function () {
  'use strict';
  const $ = id => document.getElementById(id), { fmt, el, slider, hue, onTheme } = QUtil;
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], AX = { x: X, y: Y, z: Z };
  const VALUES = [0.5, 1, 1.5, 2, 2.5, 3, 5], frac = v => { const a = Math.abs(v), t = Number.isInteger(a) ? String(a) : a === 0.5 ? '½' : (2 * a) + '/2'; return (v < 0 ? '−' : v > 0 ? '+' : '') + t; };
  let spin = new Spin(0.5), axis = Z, playing = true, counts = null, history = [], rows = [], speed = 1;

  const say = s => { $('message').textContent = s; };
  function axisName(a) {
    for (const k in AX) if (AX[k].every((v, i) => Math.abs(v - a[i]) < 1e-6)) return k;
    const [t, p] = Spin.angles(a).map(v => Math.round(v * 180 / Math.PI)); return `(${t}°, ${p}°)`;
  }
  const theta = slider('θ', 0, 180, 1, 0, () => fromSliders(), v => v + '°'), phi = slider('φ', -180, 180, 1, 0, () => fromSliders(), v => v + '°');
  $('angles').append(theta, phi);
  function fromSliders() {
    const t = theta.input.value * Math.PI / 180, p = phi.input.value * Math.PI / 180;
    setAxis([Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t)], true);
  }
  function setAxis(a, keep) {
    axis = a; counts = null;
    if (!keep) { const [t, p] = Spin.angles(a); theta.set(Math.round(t * 180 / Math.PI)); phi.set(Math.round(p * 180 / Math.PI)); }
    document.querySelectorAll('[data-axis]').forEach(b => b.setAttribute('aria-pressed', axisName(axis) === b.dataset.axis));
    render();
  }
  const view = new SphereView($('sphere'), { handle: () => axis, onHandle: v => setAxis(v), redraw: () => render() });

  function buildRows() {
    rows = Array.from({ length: spin.n }, (_, k) => {
      const fill = el('i'), mark = el('b', { hidden: true }), pct = el('span'), b = el('button', {}, el('span', { textContent: 'm = ' + frac(spin.m(k)) }), el('span', { className: 'bar' }, fill, mark), pct);
      b.onclick = () => outcome(k, true); return { b, fill, mark, pct };
    });
    $('outcomes').replaceChildren(...rows.map(r => r.b));
  }
  const cells = {};
  for (const [k, n] of [['n', 'Средно по оста ⟨Sₙ⟩'], ['d', 'Неопределеност ΔSₙ'], ['v', '⟨S⟩ = (x, y, z)'], ['l', '|⟨S⟩| / s']]) { cells[k] = el('dd'); $('stats').append(el('dt', { textContent: n }), cells[k]); }

  function render() {
    const amp = spin.along(axis), p = Array.from(amp.re, (x, k) => x * x + amp.im[k] ** 2), mean = spin.mean(), q = spin.husimi(), s = spin.s;
    view.begin([[X, 'x'], [Y, 'y'], [Z, 'z']]);
    view.heat(q, view.t.accent);
    p.forEach((w, k) => view.ring(axis, spin.m(k) / s, view.t.hot, 1.2 + 2 * w, 0.35 + 0.65 * w));
    view.arrow(mean.map(v => v / s), view.t.ink, 3.5);
    view.arrow(axis, view.t.hot, 2); view.dot(axis, view.t.hot, 8);
    rows.forEach((r, k) => {
      r.fill.style.width = 100 * p[k] + '%'; r.fill.style.background = hue(Math.atan2(amp.im[k], amp.re[k]));
      r.pct.textContent = fmt(100 * p[k], 1) + ' %'; r.mark.hidden = !counts; if (counts) r.mark.style.left = `calc(${counts[k] / 10}% - 1px)`;
    });
    let m1 = 0, m2 = 0; p.forEach((w, k) => { m1 += w * spin.m(k); m2 += w * spin.m(k) ** 2; });
    cells.n.textContent = fmt(m1, 2); cells.d.textContent = fmt(Math.sqrt(Math.max(0, m2 - m1 * m1)), 2);
    cells.v.textContent = '(' + mean.map(v => fmt(v, 2)).join('; ') + ')'; cells.l.textContent = fmt(Math.hypot(...mean) / s, 2);
  }
  function outcome(k, chosen) {
    const p = spin.collapse(axis, k); counts = null;
    history.push(axisName(axis) + ': ' + frac(spin.m(k))); history = history.slice(-10);
    $('history').replaceChildren(...history.map(h => el('span', { textContent: h })));
    say((chosen ? 'Избран резултат' : 'Измерено') + ` по ${axisName(axis)}: m = ${frac(spin.m(k))}` + (p < 1e-6 ? '. Вероятността беше нула, затова състоянието е подготвено направо.' : `, вероятността беше ${fmt(100 * p, 1)} %.`));
    render();
  }
  $('measure').onclick = () => outcome(Spin.pick(spin.probs(axis)), false);
  $('many').onclick = () => {
    const p = spin.probs(axis); counts = p.map(() => 0);
    for (let i = 0; i < 1000; i++) counts[Spin.pick(p)]++;
    say('Чертичките показват колко от 1000 еднакви копия са дали всеки резултат: ' + counts.map((c, k) => `${frac(spin.m(k))}: ${c}`).join(',  ')); render();
  };
  document.querySelectorAll('[data-axis]').forEach(b => { b.onclick = () => setAxis(AX[b.dataset.axis]); });
  $('s').append(...VALUES.map(v => el('option', { value: v, textContent: frac(v).slice(1) })));
  function setSpin(s) { spin = new Spin(s); $('s').value = s; counts = null; history = []; $('history').textContent = 'още няма'; buildRows(); }
  $('s').onchange = e => { setSpin(+e.target.value); say(''); render(); };

  // ---------- движение ----------
  $('speed').append(slider('Скорост', 0.1, 3, 0.1, 1, v => { speed = v; }, v => '×' + fmt(v, 1)));
  let last = 0, raf = 0;
  const moving = () => playing && $('motion').value !== 'off';
  function tick(now) {
    raf = 0; const dt = Math.min(0.05, (now - last) / 1000) * speed; last = now;
    const m = $('motion').value;
    if (m === 'twist') spin.twist(dt * 0.35); else if (m !== 'off') spin.rotate(m === 'axis' ? axis : AX[m], dt);
    counts = null; render(); wake();
  }
  function wake() { if (!raf && moving()) raf = requestAnimationFrame(tick); }
  const go = () => { last = performance.now(); $('play').disabled = $('motion').value === 'off'; $('play').textContent = playing ? 'Пауза' : 'Пусни'; wake(); };
  $('motion').onchange = () => { playing = true; go(); };
  $('play').onclick = () => { playing = !playing; go(); };

  // ---------- опити ----------
  const experiments = [
    ['Забравеният резултат', 0.5, Z, () => spin.collapse(Z, 0), 'off', 'Спинът е +½ по z. Измери по z: резултатът е сигурен. Избери x и измери. После пак z. Първият резултат е забравен.',
      'Sx и Sz не комутират: състояние с точно Sx е равна суперпозиция на двете стойности на Sz. Измерването по x не „разбърква“ скрита стойност, а подготвя ново състояние.'],
    ['Наклонена ос', 0.5, [Math.sin(1), 0, Math.cos(1)], () => spin.collapse(Z, 0), 'off', 'Върти оста с θ и гледай вероятностите. Резултатът винаги е +½ или −½, никога междинна стойност. Променя се само вероятността.',
      'За спин ½: P(+) = cos²(θ/2). Средната стойност ½cos θ е точно класическата проекция, макар че никое отделно измерване не я дава.'],
    ['Прецесия', 0.5, X, () => spin.collapse(X, 0), 'z', 'Поле по z завърта фазата между двете z-компоненти. По x това се вижда като трептяща вероятност.',
      'Избери ос z: вероятностите стоят на едно място, а само цветовете се движат. Относителната фаза е невидима по z, но определя всичко по x и y.'],
    ['Нула, но не нищо', 1, X, () => spin.collapse(Z, 1), 'off', 'Спин 1 с m = 0 по z. Средният спин е нула във всички посоки, но измери по x: никога няма да получиш 0.',
      'При спин ½ стрелката ⟨S⟩ описва цялото състояние. При по-голям спин това не е така: тук тя е нула, а състоянието е пръстен около екватора.'],
    ['Към класическия връх', 5, Z, () => spin.collapse([Math.sin(1), 0, Math.cos(1)], 0), 'z', 'При s = 5 петното е по-малко, а резултатите се трупат около класическата проекция.',
      'Това е кохерентно спиново състояние. Относителният му размер намалява като 1/√s и при голямо s остава обикновена стрелка, която прецесира.'],
    ['Котка от спинове', 5, X, () => spin.collapse(X, 0), 'twist', 'H = χSz² усуква петното. Първо то се свива в една посока (свито състояние), после се разпада и се събира като две срещуположни петна.',
      'Когато χt = π/2, при цяло s състоянието е суперпозиция на +x и −x. Натисни „Пауза“ около този момент и измери по x.']
  ];
  function runExperiment([, s, a, prep, motion, text, about]) { setSpin(s); prep(); axis = a; $('motion').value = motion; playing = true; setAxis(a); say(text); $('about').textContent = about; go(); }
  $('experiments').append(...experiments.map(x => el('button', { textContent: x[0], onclick: () => runExperiment(x) })));
  onTheme(render); runExperiment(experiments[0]);
  new ResizeObserver(render).observe($('sphere'));
  window.QPage = { get spin() { return spin; }, get axis() { return axis; }, view };
})();
