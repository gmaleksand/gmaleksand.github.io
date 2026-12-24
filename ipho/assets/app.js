/* app.js — зарежда глава (Markdown), превръща я в HTML и пуска симулациите.
   Адреси:  #         начало
            #8        глава 8
            #8.3      раздел 8.3 в глава 8
            #syllabus програмата на IPhO с връзки към разделите            */
(function () {
  const main = document.getElementById("main"), toc = document.getElementById("toc");
  const CH = PARTS.flatMap((p) => p.chapters.map(([n, title]) => ({ n, title, part: p.title })));
  const byN = (n) => CH.find((c) => c.n === n);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ---------- Markdown + формули + блокове ---------- */
  function tex(src, display) {
    return katex.renderToString(src, { displayMode: display, throwOnError: false, strict: false });
  }

  /* Формулите се изваждат преди Markdown, за да не се тълкуват _ и * в тях. */
  function render(md) {
    const math = [];
    const hold = (src, d) => { math.push(tex(src.trim(), d)); return "\u0001" + (math.length - 1) + "\u0002"; };
    md = md.replace(/\r/g, "").replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\$\$([\s\S]+?)\$\$/g, (_, s) => hold(s, true))
      .replace(/\$([^$\n]+?)\$/g, (_, s) => hold(s, false));
    /* пунктуацията до формула не бива да остава сама на друг ред */
    return blocks(md)
      .replace(/([(„]*)\u0001(\d+)\u0002([.,;:!?)“]*)/g, (_, a, i, b) => a || b ? `<span class="nb">${a}\u0001${i}\u0002${b}</span>` : `\u0001${i}\u0002`)
      .replace(/\u0001(\d+)\u0002/g, (_, i) => math[+i]);
  }

  const TITLES = { key: "Основна идея", warn: "Внимание", note: "Бележка", def: "Определение", ex: "Пример", method: "Метод", problem: "Задача" };

  /* ::: вид Заглавие … :::   (без влагане) */
  function blocks(md) {
    const out = [], lines = md.split("\n");
    let buf = [], open = null;
    const flush = () => { if (buf.length) out.push(marked.parse(buf.join("\n"))); buf = []; };
    for (const line of lines) {
      const m = !open && line.match(/^:::\s*([a-z]+)\s*(.*)$/);
      if (m) { flush(); open = { kind: m[1], arg: m[2].trim() }; }
      else if (open && /^:::\s*$/.test(line)) { out.push(block(open, buf.join("\n"))); buf = []; open = null; }
      else buf.push(line);
    }
    if (open) out.push(block(open, buf.join("\n"))); else flush();
    return out.join("\n");
  }

  function block({ kind, arg }, body) {
    if (kind === "widget") {
      const m = arg.match(/^(\S+)\s*(.*)$/);
      return `<figure><div class="widget" data-w="${esc(m[1])}" data-p="${esc(m[2] || "{}")}"></div>` +
        `<figcaption>${marked.parse(body)}</figcaption></figure>`;
    }
    const label = TITLES[kind] || kind;
    const title = `<div class="title"><span>${label}</span>${arg ? " " + marked.parseInline(arg) : ""}</div>`;
    if (kind === "problem" || kind === "ex") {
      const [q, a] = body.split(/^\+\+\+\s*$/m);
      return `<section class="box ${kind}">${title}${marked.parse(q)}` +
        (a ? `<details><summary>Решение</summary><div>${marked.parse(a)}</div></details>` : "") + `</section>`;
    }
    return `<section class="box ${kind}">${title}${marked.parse(body)}</section>`;
  }

  function decorate(root) {
    root.querySelectorAll("h2").forEach((h) => {
      const m = h.textContent.match(/^(\d+\.\d+)\s/);
      if (!m) return;
      h.id = m[1];
      h.innerHTML = h.innerHTML.replace(m[1], `<a class="sec" href="#${m[1]}">${m[1]}</a>`);
    });
    root.querySelectorAll("img").forEach((img) => {
      img.loading = "lazy";
      const p = img.closest("p");
      if (!p || p.children.length !== 1 || p.textContent.trim()) return;
      const f = document.createElement("figure"), c = document.createElement("figcaption");
      c.textContent = img.alt; f.className = "scan";
      p.replaceWith(f); f.append(img, c);
    });
    root.querySelectorAll("table").forEach((t) => {
      const d = document.createElement("div"); d.className = "tablewrap";
      t.replaceWith(d); d.append(t);
    });
    root.querySelectorAll('a[href^="http"]').forEach((a) => { a.rel = "noopener"; });
  }

  /* ---------- съдържание ---------- */
  function renderToc(cur) {
    toc.innerHTML = `<a class="top${cur === "syllabus" ? " cur" : ""}" href="#syllabus">Програма на IPhO</a>` +
      PARTS.map((p) => `<h2>${p.title}</h2><ol>` + p.chapters.map(([n, t]) =>
        `<li><a href="#${n}"${n === cur ? ' class="cur" aria-current="page"' : ""}><span>${n}</span>${t}</a></li>`).join("") + "</ol>").join("");
    const c = toc.querySelector(".cur");
    if (c) toc.scrollTop = c.offsetTop - toc.clientHeight / 2;
  }

  /* ---------- страници ---------- */
  function home() {
    main.innerHTML = `<h1>Теория за международната олимпиада по физика</h1>
<p>Важно: Тези записки са съчинени от Claude Opus 5.6 и все още не са прегледани от човек. Въпреки че вероятно нямат грешки, цялостният им стил е slop, съответно българският им е развален и може да са трудно четими или неизчерпателни.</p>
<p><a href="#syllabus">Програмата на IPhO</a> показва в кой раздел е всяка точка от официалния списък.</p>
<div class="parts">` + PARTS.map((p) => `<section><h2>${p.title}</h2><ol>` +
      p.chapters.map(([n, t]) => `<li><a href="#${n}"><span>${n}</span>${t}</a></li>`).join("") + `</ol></section>`).join("") + `</div>
<p class="muted">По-подробни изводи и още примери има в <a href="../notebook/#Основи на физиката/index">„Основи на физиката“</a>, откъдето са и част от фигурите. Задачи за упражнение: <a href="../notebook/#Савченко/index">Савченко</a> и <a href="../notebook/#Състезания/index">архивът от състезания</a>. За квантова механика отвъд програмата виж <a href="../quantum/">квантовите визуализации</a>.</p>`;
  }

  function syllabus() {
    main.innerHTML = `<h1>Програма на IPhO</h1>
<p>Точките следват номерацията на <a href="https://www.ipho-new.org/statutes-syllabus/">официалната програма</a>, преразказани накратко на български. Меродавен е английският оригинал.</p>` +
      SYLLABUS.map((s) => `<h2>${s.id} ${s.title}</h2><ul class="syl">` + s.items.map(([t, ...refs]) =>
        `<li><span>${render(t).replace(/^<p>|<\/p>\s*$/g, "")}</span><span class="refs">${refs.map((r) => `<a href="#${r}">${r}</a>`).join(" ")}</span></li>`).join("") + "</ul>").join("");
  }

  async function chapter(c) {
    const res = await fetch(`chapters/${String(c.n).padStart(2, "0")}.md`);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const html = render(await res.text());
    const i = CH.indexOf(c), prev = CH[i - 1], next = CH[i + 1];
    return () => {
      main.innerHTML = `<article><p class="kicker">${c.part} · глава ${c.n}</p><h1>${c.title}</h1><div class="insec"></div>${html}</article>
<nav class="pager" aria-label="Съседни глави">${prev ? `<a href="#${prev.n}">← ${prev.n}. ${prev.title}</a>` : "<span></span>"}${next ? `<a href="#${next.n}">${next.n}. ${next.title} →</a>` : ""}</nav>`;
      const art = main.querySelector("article");
      decorate(art);
      art.querySelector(".insec").innerHTML = [...art.querySelectorAll("h2[id]")].map((h) =>
        `<a href="#${h.id}">${h.innerHTML.replace(/<a[^>]*>([\d.]+)<\/a>/, "<b>$1</b>")}</a>`).join("");
      KIT.mountAll(art);
    };
  }

  let shown = null, ticket = 0;
  async function route() {
    const h = decodeURIComponent(location.hash.slice(1)), my = ++ticket;
    const n = parseInt(h, 10), c = byN(n), page = h === "syllabus" ? h : c ? n : "home";
    menu(false);
    if (page !== shown) {
      let show = page === "home" ? home : syllabus;
      if (c && page === n) {
        try { show = await chapter(c); }
        catch (e) {
          show = () => { main.innerHTML = `<h1>${c.title}</h1><p>Главата не се зареди (${esc(e.message)}). ` +
            (location.protocol === "file:" ? "Страницата трябва да се отвори през уеб сървър, например <code>python3 -m http.server</code> в папката на сайта." : "Провери връзката и опресни страницата.") + "</p>"; };
        }
        if (my !== ticket) return;          // междувременно е избрана друга глава
      }
      KIT.unmountAll();
      show();
      shown = page;
      document.title = (c ? `${c.n}. ${c.title}` : page === "syllabus" ? "Програма на IPhO" : "Начало") + " · Теория за IPhO";
      renderToc(page);
      scrollTo(0, 0);
    }
    const target = /^\d+\.\d+$/.test(h) && document.getElementById(h);
    if (target) target.scrollIntoView();
  }

  /* ---------- меню, тема, клавиши ---------- */
  const mb = document.getElementById("menu");
  function menu(open) { document.body.classList.toggle("menu", open); mb.setAttribute("aria-expanded", open); }
  mb.onclick = () => menu(!document.body.classList.contains("menu"));
  document.getElementById("theme").onclick = () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch (e) {}
    KIT.redrawAll();
  };
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") return menu(false);
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target.closest("input, select, button, textarea, canvas")) return;
    const i = CH.findIndex((c) => c.n === shown), to = e.key === "ArrowRight" ? CH[i + 1] : e.key === "ArrowLeft" ? CH[i - 1] : null;
    if (i >= 0 && to) location.hash = to.n;
  });
  addEventListener("hashchange", route);
  route();
})();
