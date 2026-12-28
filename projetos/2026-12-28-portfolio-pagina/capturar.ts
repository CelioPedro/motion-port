// Recorta as peças reais do portfólio publicado, com fundo transparente. Uso: bun capturar.ts [palco|pecas|detalhes]  → telas/*.png|jpg e telas/<parte>.json
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs";
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const parte = process.argv[2] || "pecas", dir = join(import.meta.dir, "telas"), pos: Record<string, any> = {};
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2.5 }); p.on("pageerror", (e: any) => console.log("ERRO", e.message));
await p.route(/googletagmanager|google-analytics/, (r: any) => r.abort()); await p.goto("https://celiopedro.is-a.dev/?nointro", { waitUntil: "load" });
await p.addStyleTag({ content: `.ck{display:none!important}html.so,html.so body,html.so main,html.so section,html.so .wk-card,html.so .wk-card-in{background:none!important}html.so body::before,html.so body::after{display:none!important}
html.so *{visibility:hidden!important}html.so .alvo,html.so .alvo *{visibility:visible!important}html.so .fora,html.so .fora *{visibility:hidden!important}` }); await p.waitForTimeout(4000);
const vai = async (y: number, ms = 1800) => { await p.evaluate((y: number) => scrollTo({ top: y, behavior: "instant" as any }), y); await p.waitForTimeout(ms); };
if (parte === "palco") {
  const n = +(process.argv[3] || 24); for (let i = 0; i < n; i++) { await p.screenshot({ path: join(dir, `heroi-${i}.png`) }); await p.waitForTimeout(60); }
  if (n < 20) process.exit(0);
  for (const y of [1900, 2200, 2500, 2700]) { await vai(y, 1500); await p.screenshot({ path: join(dir, `designer-${y}.png`) }); }
} else {
  const peca = async (nome: string, sel: string, { folga = 12, fora = "", n = 0 } = {}) => {
    const c = await p.evaluate(([sel, fora, n]: any) => { const e = document.querySelectorAll(sel)[n]; if (!e) return null; document.querySelectorAll(".alvo,.fora").forEach((x) => x.classList.remove("alvo", "fora")); e.classList.add("alvo"); if (fora) document.querySelectorAll(fora).forEach((x: any) => x.classList.add("fora")); document.documentElement.classList.add("so"); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, [sel, fora, n]);
    if (!c || !c.w) { console.log("sem", nome); await p.evaluate(() => document.documentElement.classList.remove("so")); return; }
    const X = Math.max(0, Math.floor(c.x - folga)), Y = Math.max(0, Math.floor(c.y - folga)), W = Math.min(1440, Math.ceil(c.x + c.w + folga)) - X, H = Math.min(p.viewportSize()!.height, Math.ceil(c.y + c.h + folga)) - Y;
    await p.screenshot({ path: join(dir, nome + ".png"), clip: { x: X, y: Y, width: W, height: H }, omitBackground: true }); pos[nome] = { x: X, y: Y, w: W, h: H, caixa: c }; await p.evaluate(() => document.documentElement.classList.remove("so")); };
  const topo = (s: string) => p.evaluate((s: string) => document.querySelector(s)!.getBoundingClientRect().top + scrollY, s);
  if (parte === "pecas") await vai((await topo(".work-head")) - 100, 2600); if (parte === "pecas") for (const [n, s] of [["projetos-titulo", ".work-head .sec-title"], ["projetos-rotulo", ".work-head .eyebrow"], ["projetos-intro", ".work-intro"], ["projetos-indice", ".work-index"]]) await peca(n, s);
  if (parte === "detalhes") {
    await vai((await topo("#manifesto")) + 1080, 2600); await peca("mf-rotulo", "#manifesto .eyebrow"); await peca("mf-texto", ".mf-text"); await peca("mf-pe", ".mf-foot");
    await vai((await topo("#services")) + 330, 2600); for (let n = 0; n < 4; n++) await peca("sv-" + n, ".sv-row", { n });
    await vai((await topo("#about")) + 330, 3000); await peca("retrato", ".ab-frame"); await peca("ab-lede", ".ab-lede"); await peca("ab-texto", ".ab-p");
    await vai(1e6, 3000); await peca("ct-titulo", ".ct-title"); await peca("ct-rotulo", "#contact .eyebrow"); await peca("ct-nota", ".ct-note"); await peca("ct-botoes", ".ct-ctas");
    writeFileSync(join(dir, parte + ".json"), JSON.stringify(pos, null, 1)); await b.close(); console.log(Object.entries(pos).map(([k, v]) => `${k}:${v.x},${v.y},${v.w}x${v.h}`).join(" ")); process.exit(0);
  }
  const ids = await p.evaluate(() => [...document.querySelectorAll(".wk-item")].map((e) => e.id)); const y0 = await topo(".wk-stack"), passo = await p.evaluate(() => { const a = [...document.querySelectorAll<HTMLElement>(".wk-item")]; return a[0].offsetHeight + (parseFloat(getComputedStyle(a[1]).marginTop) || 0); });
  for (let i = 0; i < ids.length; i++) { await vai(y0 + i * passo + 5, 2600); await peca("nome-" + ids[i], `#${ids[i]} .wk-title`); await peca("num-" + ids[i], `#${ids[i]} .wk-n`); await peca("info-" + ids[i], `#${ids[i]} .wk-info`); }
  await vai((await topo("#manifesto")) + 1080, 2600); await peca("manifesto", "#manifesto .pin, #manifesto > div"); 
  await vai((await topo("#services")) - 60, 2600); await peca("servicos-titulo", "#services .sec-head"); await vai((await topo("#services")) + 330, 2600); await peca("servicos", "#services > :not(.sec-head)");
  await vai((await topo("#about")) - 60, 2600); await peca("sobre-titulo", "#about .sec-head"); await vai((await topo("#about")) + 300, 3000); await peca("sobre", "#about > :not(.sec-head)");
  await vai(1e6, 3000); await peca("contato-titulo", "#contact .sec-title, #contact h2"); await peca("contato", "#contact"); await peca("rodape", ".ft");
  console.log(await p.evaluate(() => JSON.stringify(["body", "#work", "#manifesto", "#services", "#about", "#contact"].map((s) => [s, getComputedStyle(document.querySelector(s)!).backgroundColor, getComputedStyle(document.querySelector(s)!).color]))));
  console.log(await p.evaluate(() => ["#manifesto", "#services", "#about", "#contact"].map((s) => { const f = (e: Element, d: number): string => "  ".repeat(d) + e.tagName + "." + String((e as any).className) + (d < 4 ? "\n" + [...e.children].map((c) => f(c, d + 1)).join("") : "\n"); return f(document.querySelector(s)!, 0); }).join("")));
}
writeFileSync(join(dir, parte + ".json"), JSON.stringify(pos, null, 1)); await b.close(); console.log(parte, Object.entries(pos).map(([k, v]) => `${k}:${v.w}x${v.h}`).join(" "));
