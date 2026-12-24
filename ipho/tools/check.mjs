/* Проверка на съдържанието без зависимости:  node ipho/tools/check.mjs
   Търси липсващи глави, счупени връзки към раздели, фигури, симулации и блокове. */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), read = (f) => readFileSync(join(root, f), "utf8");
const w = {}; new Function("window", read("assets/chapters.js") + read("assets/syllabus.js"))(w);
const defined = new Set(), errors = [], used = new Set(), refs = [], ids = new Set(["", "syllabus"]);
for (const f of readdirSync(join(root, "assets/widgets"))) for (const m of read("assets/widgets/" + f).matchAll(/\bD(?:EFINE)?\("([^"]+)"|KIT\.define\("([^"]+)"/g)) defined.add(m[1] || m[2]);
for (const p of w.PARTS) for (const [n] of p.chapters) {
  const f = `chapters/${String(n).padStart(2, "0")}.md`;
  if (!existsSync(join(root, f))) { errors.push(`${f}: липсва`); continue; }
  ids.add(String(n)); let md = read(f), open = null, last = 0;
  if ((md.match(/\$\$/g) || []).length % 2) errors.push(`${f}: нечетен брой $$`);
  md.split("\n").forEach((l, i) => {
    const at = `${f}:${i + 1}`, h = l.match(/^## (\d+)\.(\d+) /), b = l.match(/^:::\s*(\S*)\s*(.*)$/);
    if (h) { if (+h[1] !== n || +h[2] !== ++last) errors.push(`${at}: номер на раздел ${h[1]}.${h[2]}`); ids.add(`${h[1]}.${h[2]}`); }
    else if (l.startsWith("## ")) errors.push(`${at}: раздел без номер`);
    if (b && b[1]) {
      if (open) errors.push(`${at}: вложен блок (отворен на ред ${open})`); open = i + 1;
      if (!["key", "warn", "note", "def", "ex", "method", "problem", "widget"].includes(b[1])) errors.push(`${at}: непознат блок ${b[1]}`);
      if (b[1] === "widget") { const [, name, json] = b[2].match(/^(\S+)\s*(.*)$/); used.add(name); if (!defined.has(name)) errors.push(`${at}: няма симулация ${name}`); try { JSON.parse(json || "{}"); } catch { errors.push(`${at}: лош JSON`); } }
    } else if (b) { if (!open) errors.push(`${at}: излишно :::`); open = null; }
    for (const m of l.matchAll(/\]\(#([^)]*)\)/g)) refs.push([at, m[1]]);
    if (/!\[[^\]]*\$/.test(l)) errors.push(`${at}: формула в надпис на фигура (alt е само текст)`);
    for (const m of l.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) if (!existsSync(join(root, m[1]))) errors.push(`${at}: няма фигура ${m[1]}`);
  });
  if (open) errors.push(`${f}:${open}: незатворен блок`);
}
for (const s of w.SYLLABUS) for (const [t, ...r] of s.items) { if (!r.length) errors.push(`програма ${s.id}: „${t}“ без раздел`); r.forEach((x) => refs.push([`програма ${s.id}`, x])); }
for (const [at, r] of refs) if (!ids.has(r)) errors.push(`${at}: няма раздел ${r}`);
for (const d of defined) if (!used.has(d)) errors.push(`симулация ${d} не се използва`);
console.log(errors.length ? errors.join("\n") : `Всичко е наред: ${ids.size - 2} адреса, ${used.size} симулации, ${refs.length} връзки.`);
process.exit(errors.length ? 1 : 0);
