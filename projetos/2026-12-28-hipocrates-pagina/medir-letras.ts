// Mede onde cada letra termina nos títulos do site, para a digitação revelar letra por letra. → telas/letras.json (px a partir da caixa da peça)
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs";
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const b = await chromium.launch();
const mede = async (w: number, f: () => any) => { const p = await b.newPage({ viewport: { width: w, height: 900 } }); await p.goto("https://celiopedro.github.io/Hip-crates/", { waitUntil: "networkidle" }); await p.waitForTimeout(4000); return p.evaluate(f); };
const [titulo, texto] = await Promise.all([
  mede(1920, () => { const c = document.querySelector(".hero")!.getBoundingClientRect(); return [...document.querySelectorAll(".title.desktop-only .word")].map((e) => { const n = e.firstChild as Text; return { t: n.data, fim: [...n.data].map((_, i) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return +(r.getBoundingClientRect().right - c.left).toFixed(1); }) }; }); }),
  mede(1440, () => { const h = document.querySelector(".immersive-left-container h2")!, c = h.parentElement!.getBoundingClientRect(), k = c.width / (h.parentElement as HTMLElement).offsetWidth; return [...h.children].map((w) => ({ t: w.textContent, y: Math.round(w.getBoundingClientRect().top - c.top), fim: [...w.children].map((e) => +((e.getBoundingClientRect().right - c.left) / k).toFixed(1)) })); }),
]);
writeFileSync(join(import.meta.dir, "telas/letras.json"), JSON.stringify({ titulo, texto }, null, 1)); await b.close(); console.log(JSON.stringify({ titulo, texto }));
