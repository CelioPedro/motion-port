// Recorta as peças reais do Global Reuse em 1440 de largura, a 2×, com fundo transparente. Precisa do projeto servido em 5181 (em Global/globalreuse-proto: bun tools/serve.ts 5181).
// Uso: bun capturar.ts topo|materiais|fim → telas/*.png e telas/<parte>.json (posições em px da página)
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs";
const { chromium } = await import(pathToFileURL(join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const parte = process.argv[2], dir = join(import.meta.dir, "telas"), pos: Record<string, any> = {};
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); p.on("pageerror", (e: any) => console.log("ERRO", e.message));
await p.goto("http://localhost:5181/", { waitUntil: "load" }); await p.waitForTimeout(4500);
await p.addStyleTag({ content: `html.so,html.so body,html.so .pele,html.so .pele::before{background:none!important}html.so,html.so *{transition:none!important}html.so *{visibility:hidden!important}html.so .alvo,html.so .alvo *{visibility:visible!important}html.so .fora,html.so .fora *{visibility:hidden!important}` });
const vai = async (s: string, d = 0, ms = 1800) => { await p.evaluate(([s, d]: any) => scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY + d), [s, d]); await p.waitForTimeout(ms); };
const peca = async (nome: string, sel: string, { folga = 8, fora = "", n = 0 } = {}) => {
  const c = await p.evaluate(([sel, fora, n]: any) => { document.querySelectorAll(".alvo,.fora,.pele").forEach((x) => x.classList.remove("alvo", "fora", "pele")); const e = document.querySelectorAll(sel)[n]; if (!e) return null; e.classList.add("alvo"); for (let q = e.parentElement; q; q = q.parentElement) q.classList.add("pele"); if (fora) document.querySelectorAll(fora).forEach((x: any) => x.classList.add("fora")); document.documentElement.classList.add("so"); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, [sel, fora, n]);
  if (!c || !c.w || c.y > 895 || c.y + c.h < 5) return console.log("sem", nome); const X = Math.max(0, Math.floor(c.x - folga)), Y = Math.max(0, Math.floor(c.y - folga)), W = Math.min(1440, Math.ceil(c.x + c.w + folga)) - X, H = Math.min(900, Math.ceil(c.y + c.h + folga)) - Y;
  await p.screenshot({ path: join(dir, nome + ".png"), clip: { x: X, y: Y, width: W, height: H }, omitBackground: true }); pos[nome] = { x: X, y: Y, w: W, h: H, caixa: c }; await p.evaluate(() => document.documentElement.classList.remove("so")); };
const fundo = (s: string) => p.evaluate((s: string) => { const e = document.querySelector(s)!; return s + " " + getComputedStyle(e).backgroundColor; }, s);
if (parte === "topo") {
  await peca("menu", ".twostep-nav__wrap"); for (const n of [0, 1]) { await peca("heroi-" + n, ".hero-split__side", { n, folga: 0, fora: ".hero-split__content" }); await peca("heroi-t" + n, ".hero-split__title", { n, folga: 14 }); } for (let n = 0; n < 4; n++) await peca("pilula-" + n, ".hero-split__categories .pill", { n, folga: 3 });
  await vai(".text-section", 0); const vistos = new Map<string, number>(); // a palavra verde troca sozinha: guarda uma foto parada de cada
  for (let i = 0; i < 90 && vistos.size < 4; i++) { const w = await p.evaluate(() => { const e = document.querySelector("[data-rotating-words]")!; return (e as HTMLElement).innerText.trim(); }); const antes = await p.locator(".text-section__content").screenshot(); await p.waitForTimeout(450); const depois = await p.locator(".text-section__content").screenshot(); if (!vistos.has(w) && antes.equals(depois)) { await peca("frase-" + vistos.size, ".text-section__content", { folga: 60 }); vistos.set(w, i); } }
  console.log([...vistos.keys()]);
  await vai(".gr-cycle", 100, 4000); await peca("ciclo-texto", ".gr-cycle__panel.is--active", { folga: 4 }); await peca("ciclo-pontos", ".gr-cycle__nav", { folga: 4 }); await p.screenshot({ path: join(dir, "ref-ciclo.png") });
  await vai(".logo-marquee-section", -100, 2500); await peca("selos-titulo", ".logo-marquee-section__title"); await peca("selos-0", ".logo-marquee", { folga: 0 }); await peca("selos-1", ".logo-marquee", { n: 1, folga: 0 }); await p.screenshot({ path: join(dir, "ref-selos.png") });
} else if (parte === "materiais") {
  await p.setViewportSize({ width: 1440, height: 900 }); await vai(".product-categories__grid", -60, 2500); await p.addStyleTag({ content: ".twostep-nav,.gr-whatsapp{display:none!important}" });
  const abas = await p.$$(".product-categories__tab"); console.log("abas", abas.length); for (const n of [0, 7, 8, 5, 1]) { await abas[n].click(); await p.waitForTimeout(3000); await peca("mat-" + n, ".product-categories__grid", { folga: 6 }); }
  console.log(await fundo(".product-categories__wrap"));
} else {
  await p.addStyleTag({ content: ".twostep-nav,.gr-whatsapp{display:none!important}" });
  await vai(".gr-form", 0, 2500); await peca("form-rotulo", ".gr-form__intro > .h6"); await peca("form-titulo", ".gr-form__title", { folga: 14 }); for (let n = 0; n < 5; n++) await peca("form-b" + n, ".gr-form__bullets li", { n, folga: 4 }); await peca("form-painel", ".gr-form__panel", { folga: 0 });
  await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(3000); await peca("rodape-c", ".footer-menus.meta-information .h6"); for (const n of [2, 3]) await peca("rodape-m" + n, ".footer-menu-item", { n }); const nl = await p.evaluate(() => document.querySelectorAll(".gr-logo .logo-letter").length); for (let n = 0; n < nl; n++) await peca("letra-" + n, ".gr-logo .logo-letter", { n, folga: 6 }); await peca("logo", ".gr-logo", { folga: 6 }); await p.screenshot({ path: join(dir, "ref-rodape.png") }); console.log(nl, await fundo("footer"), await fundo(".gr-form"));
}
writeFileSync(join(dir, parte + ".json"), JSON.stringify(pos, null, 1)); await b.close(); console.log(parte, Object.entries(pos).map(([k, v]) => `${k}:${v.x},${v.y},${v.w}x${v.h}`).join(" "));
