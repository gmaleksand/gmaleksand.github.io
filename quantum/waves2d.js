(function () {
  'use strict';
  const $ = id => document.getElementById(id), { fmt, el, slider, fit, theme, onTheme } = QUtil, { G, theta } = Wave2D, { W, H } = G;
  const STRIP = 412, FULL = 520, UP = [224, 123, 0], DOWN = [31, 143, 214];
  const opt = { lambda: 12, slits: 2, sep: 46, width: 12, flux: 0, which: 0 };
  let wave = new Wave2D(opt), playing = true, hits = [], pending = 0, sample = null, previous = null, peaks = [1, 1], brush = null, last = null, raf = 0, colors, bg, perFrame = 14;

  const off = el('canvas', { width: W, height: H }), octx = off.getContext('2d'), image = octx.createImageData(W, H), px = image.data;
  const LUT = Array.from({ length: 360 }, (_, h) => { // hsl(h 75% 55%)
    const f = n => { const k = (n + h / 30) % 12; return 255 * (0.55 - 0.3375 * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)];
  });
  function readTheme() { colors = theme(); bg = colors.bg.match(/\w\w/g).map(h => parseInt(h, 16)); }

  function paintField() {
    const [a, b] = wave.comps, V = wave.overlap, D = b ? opt.which : 0, smooth = $('gauge').value === 'smooth' ? opt.flux * 360 : 0;
    // отделна яркост пред и зад преградата: преминалата вълна е много по-слаба
    const top = [0, 0];
    for (let j = 0; j < W * H; j += 3) { const v = a.r[j] ** 2 + a.i[j] ** 2, side = j % W > G.wall + 8 ? 1 : 0; if (v > top[side]) top[side] = v; }
    peaks = [Math.max(top[0], peaks[0] * 0.985), Math.max(top[1], peaks[1] * 0.985, top[0] * 0.02)];
    const kl = 1 / Math.sqrt(peaks[0]), kr = 1 / Math.sqrt(peaks[1]);
    for (let j = 0, q = 0; j < W * H; j++, q += 4) {
      const x = j % W; let re = a.r[j], im = a.i[j], m, mix = 0, wa = 0, wb = 0;
      if (b && x > G.wall + 1) {
        wa = re * re + im * im; wb = b.r[j] ** 2 + b.i[j] ** 2;
        m = Math.sqrt(Math.max(0, wa + wb + 2 * V * (re * b.r[j] + im * b.i[j]))); re += b.r[j]; im += b.i[j]; mix = D;
      } else m = Math.sqrt(re * re + im * im);
      let s = m * (x > G.wall + 1 ? kr : kl); s = s < 0.004 ? 0 : Math.min(1, Math.pow(s, 0.6) * 1.15);
      const c = LUT[Math.floor((((Math.atan2(im, re) * 57.29578 + smooth * theta[j]) % 360) + 360) % 360) % 360], u = wa / (wa + wb + 1e-30);
      for (let n = 0; n < 3; n++) { const col = mix ? c[n] * (1 - mix) + mix * (UP[n] * u + DOWN[n] * (1 - u)) : c[n]; px[q + n] = bg[n] + (col - bg[n]) * s; }
      px[q + 3] = 255;
    }
    octx.putImageData(image, 0, 0);
  }
  function curve(g, X, Y, p, color, width) {
    const m = Math.max(...p); if (!(m > 0)) return;
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    for (let y = 0; y < H; y++) { const v = X(STRIP + 4 + 98 * p[y] / m); y ? g.lineTo(v, Y(y + 0.5)) : g.moveTo(v, Y(0.5)); }
    g.stroke();
  }
  function render() {
    paintField();
    const f = fit($('field')), g = f.g, s = Math.min(f.W / FULL, f.H / H), ox = (f.W - FULL * s) / 2, X = x => ox + x * s, Y = y => y * s;
    g.imageSmoothingEnabled = true; g.drawImage(off, X(0), 0, W * s, H * s);
    g.fillStyle = colors.ink;
    let y0 = 0; const edges = wave.centers.flatMap(c => [c + 0.5 - opt.width / 2, c + 0.5 + opt.width / 2]).concat(H); // стената между процепите
    for (let i = 0; i < edges.length; i += 2) { if (edges[i] > y0) g.fillRect(X(G.wall), Y(y0), G.thick * s, (edges[i] - y0) * s); y0 = edges[i + 1]; }
    for (let j = 0; j < W * H; j++) if (wave.drawnWalls[j]) g.fillRect(X(j % W), Y(Math.floor(j / W)), s + 0.5, s + 0.5);
    if (wave.solenoid) {
      g.beginPath(); g.arc(X(G.solX + 0.5), Y(H / 2), G.solR * s, 0, 7); g.fill();
      g.fillStyle = colors.bg; g.font = `bold ${Math.max(9, 8 * s)}px Roboto, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Φ', X(G.solX + 0.5), Y(H / 2 + 0.3));
    }
    g.setLineDash([4, 4]); g.strokeStyle = colors.soft; g.lineWidth = 1; g.beginPath(); g.moveTo(X(G.screen), 0); g.lineTo(X(G.screen), Y(H)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = colors.line; g.beginPath(); g.moveTo(X(STRIP), 0); g.lineTo(X(STRIP), Y(H)); g.stroke();
    g.fillStyle = colors.ink; g.globalAlpha = hits.length > 300 ? 0.45 : 0.8; const r = Math.max(0.8, 0.75 * s);
    for (const [hx, hy] of hits) { g.beginPath(); g.arc(X(STRIP + 4 + hx * 100), Y(hy), r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    if (previous) curve(g, X, Y, previous, '#8a8a8a', 1.5);
    curve(g, X, Y, wave.pattern, colors.accent, 2.25);
    $('count').textContent = hits.length ? `${hits.length} на екрана` : wave.done ? '' : 'чакай вълната да стигне екрана';
  }

  function finish() { sample = wave.sampler(); electrons(); say(); }
  function frame() {
    raf = 0;
    const was = wave.done;
    if (playing) { const t = performance.now(); for (let i = 0; i < perFrame && performance.now() - t < 14; i += 2) wave.step(2); }
    if (!was && wave.done) finish();
    if (pending > 0 && sample) { const n = Math.max(1, Math.ceil(pending / 40)); for (let i = 0; i < n; i++) hits.push([Math.random(), sample()]); pending -= n; }
    render(); wake();
  }
  // след края вълната доизтича още малко и анимацията спира
  function wake() { if (!raf && ((playing && wave.t < wave.T * 1.15) || pending > 0)) raf = requestAnimationFrame(frame); }
  function setPlaying(v) { playing = v; $('play').textContent = v ? 'Пауза' : 'Пусни'; wake(); }
  function electrons() { ['e1', 'e100', 'e2000'].forEach(i => { $(i).disabled = !wave.done; }); }
  let note = '';
  function say() {
    let s = note;
    if (wave.done) s = 'Вълната стигна екрана. Пусни електрони един по един: всеки е една точка, ивиците се появяват чак от многото.' + (previous ? ' Сивата крива е предишният опит.' : '');
    $('message').textContent = s;
  }
  function restart(rebuild) {
    if (wave.done) previous = Array.from(wave.pattern);
    if (rebuild) wave.setup({ ...opt }); else wave.reset();
    hits = []; pending = 0; sample = null; peaks = [1, 0]; electrons(); say(); syncControls(); render(); wake();
  }
  let timer = 0;
  const changed = () => { clearTimeout(timer); timer = setTimeout(() => restart(true), 120); }; // не рестартира при всяко движение на плъзгача

  const S = {
    slits: slider('Процепи', 1, 6, 1, 2, v => { opt.slits = v; changed(); }, String),
    sep: slider('Разстояние', 16, 80, 2, 46, v => { opt.sep = v; changed(); }, String),
    width: slider('Ширина', 4, 40, 2, 12, v => { opt.width = v; changed(); }, String),
    lambda: slider('Дължина на вълната', 9, 26, 1, 12, v => { opt.lambda = v; changed(); }, String),
    flux: slider('Магнитен поток Φ/Φ₀', 0, 2, 0.05, 0, v => { opt.flux = v; changed(); }),
    which: slider('Детектор на пътя', 0, 100, 5, 0, v => { opt.which = v / 100; changed(); }, v => v + ' %')
  };
  $('params').append(...Object.values(S));
  $('more').append(slider('Скорост', 2, 40, 2, perFrame, v => { perFrame = v; }, v => '×' + fmt(v / 14, 1)));
  function syncControls() { S.which.input.disabled = opt.slits !== 2; $('gauge-box').hidden = !opt.flux; $('tags').hidden = !(opt.which && opt.slits === 2); }

  $('play').onclick = () => setPlaying(!playing);
  $('restart').onclick = () => { restart(false); setPlaying(true); };
  $('gauge').onchange = () => { $('message').textContent = 'Променят се само цветовете. |ψ|² и ивиците са същите: калибровката е избор на описание, а не физика.'; render(); };
  for (const [id, n] of [['e1', 1], ['e100', 100], ['e2000', 2000]]) $(id).onclick = () => { pending += n; wake(); };
  $('e0').onclick = () => { hits = []; pending = 0; render(); };

  // ---------- рисуване на стени ----------
  function setBrush(b) {
    brush = b; const on = b !== null;
    $('draw').setAttribute('aria-pressed', on); $('erase').hidden = !on; $('erase').setAttribute('aria-pressed', b === false);
    $('clear-walls').hidden = !on && !wave.drawnWalls.includes(1); $('field').classList.toggle('drawing', on);
  }
  $('draw').onclick = () => setBrush(brush === null ? true : null);
  $('erase').onclick = () => setBrush(brush === false);
  $('clear-walls').onclick = () => { wave.drawnWalls.fill(0); wave.masks(); setBrush(brush); restart(false); };
  const cell = e => { const c = $('field'), r = c.getBoundingClientRect(), w = c.clientWidth, h = c.clientHeight, s = Math.min(w / FULL, h / H); return [(e.clientX - r.left - 1 - (w - FULL * s) / 2) / s, (e.clientY - r.top - 1) / s]; };
  function stroke(e) {
    const p = cell(e), q = last || p, n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1])));
    for (let i = 0; i <= n; i++) wave.paintWall(Math.round(q[0] + (p[0] - q[0]) * i / n), Math.round(q[1] + (p[1] - q[1]) * i / n), brush ? 2 : 6, brush);
    last = p; if (!raf) render();
  }
  $('field').addEventListener('pointerdown', e => { if (brush === null || e.button) return; $('field').setPointerCapture(e.pointerId); last = null; stroke(e); });
  $('field').addEventListener('pointermove', e => { if (last) stroke(e); });
  for (const n of ['pointerup', 'pointercancel']) $('field').addEventListener(n, () => { last = null; });

  // ---------- опити ----------
  const experiments = [
    ['Два процепа', {}, 'Цветовете от двата процепа ту съвпадат, ту са противоположни. Гледай центъра: до него двата пътя са равни и цветовете винаги съвпадат.',
      'Разстоянието между ивиците е λL/d. Увеличи дължината на вълната или приближи процепите и ивиците се раздалечават. Обвивката им идва от ширината на един процеп.'],
    ['Един процеп', { slits: 1, width: 26 }, 'Един процеп не дава ивици, само широко петно. Колкото по-тесен е процепът, толкова по-широко е то.', 'По-точно известно y при процепа означава по-неопределен импулс по y: Δy·Δp ≥ ħ/2, направо видимо.'],
    ['Решетка', { slits: 6, sep: 24, width: 6 }, 'Повече процепи дават по-тесни и по-ясни максимуми: всички вълни трябва да са в една фаза едновременно.', 'Така работи дифракционната решетка, а в кристал ролята на процепите играят атомите.'],
    ['Кой път?', { which: 1 }, 'Детектор помни през кой процеп е минал електронът. Двете вълни вече не могат да се гасят и ивиците изчезват.',
      'Не е нужно детекторът да „бута“ електрона. Достатъчно е информацията за пътя да съществува някъде. Намали плъзгача до 50 %: ивиците се връщат частично, с видимост √(1 − D²).'],
    ['Ахаронов–Бом', { flux: 0.5 }, 'Зад преградата има соленоид. Полето навън е нула и електронът не влиза вътре, но светлата ивица в центъра става тъмна.',
      'Двата пътя обграждат потока и получават разлика във фазите 2πΦ/Φ₀. Обвивката не се мести, значи няма сила, местят се само ивиците. При Φ = Φ₀ всичко изглежда като без поток.']
  ];
  $('experiments').append(...experiments.map(x => el('button', { textContent: x[0], onclick: () => runExperiment(x) })));
  function runExperiment([, o, text, about]) {
    clearTimeout(timer);
    Object.assign(opt, { lambda: 12, slits: 2, sep: 46, width: 12, flux: 0, which: 0 }, o);
    for (const k in S) S[k].set(k === 'which' ? opt.which * 100 : opt[k]);
    note = text; $('about').textContent = about; restart(true); setPlaying(true);
  }
  readTheme(); onTheme(() => { readTheme(); render(); });
  runExperiment(experiments[0]);
  new ResizeObserver(render).observe($('field'));
  window.QPage = { get wave() { return wave; }, opt, get hits() { return hits.length; } };
})();
