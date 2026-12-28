// Recorta as peças reais do site publicado, com fundo transparente, para montar a página completa.
// Uso: bun capturar.ts [pecas|busto|janelas|titulo]  → telas/*.png e telas/<parte>.json (posição de cada peça no site)
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs";
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const parte = process.argv[2] || "pecas", dir = join(import.meta.dir, "telas"), pos: Record<string, any> = {};
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: parte === "titulo" ? 1920 : 1440, height: { busto: 1900, janelas: 1300 }[parte] || 900 }, deviceScaleFactor: parte === "busto" ? 2 : 2.5 }); p.on("pageerror", (e: any) => console.log("ERRO", e.message));
await p.goto("https://celiopedro.github.io/Hip-crates/", { waitUntil: "networkidle" }); await p.waitForTimeout(3500);
// some com tudo menos a peça; html e corpo ficam transparentes
await p.addStyleTag({ content: `html.so,html.so body,html.so #root,html.so .page{background:none!important}html.so body::before,html.so body::after,html.so .page::before,html.so .page::after{display:none!important}
html.so *{visibility:hidden!important}html.so .alvo,html.so .alvo *{visibility:visible!important}html.so .fora,html.so .fora *{visibility:hidden!important}
html.so .firme,html.so .firme *{animation:none!important;transition:none!important}html.so .solto,html.so .solto .treatment,html.so .solto .doctor-card,html.so .solto .info-card,html.so .solto .anim-char,html.so .solto .marquee-item,html.so .solto .marquee-list{opacity:1!important;filter:none!important}
html.so .solto .treatment,html.so .solto .doctor-card,html.so .solto .info-card,html.so .solto .anim-char,html.so .solto .marquee-item{transform:none!important}
html.so .immersive-absolute-layer{opacity:1!important;filter:none!important}
html.so .marquee-scroll-area{max-height:none!important;height:auto!important;-webkit-mask-image:none!important;mask-image:none!important}` });
async function peca(nome: string, sel: string, { folga = 40, solto = true, fora = "", firme = true, n = 0 } = {}) {
  const c = await p.evaluate(([sel, fora, solto, firme, n]: any) => { const e = document.querySelectorAll(sel)[n] as HTMLElement; if (!e) return null; document.querySelectorAll(".alvo,.fora").forEach((x) => x.classList.remove("alvo", "fora", "solto", "firme")); e.classList.add("alvo"); if (solto) e.classList.add("solto"); if (firme) e.classList.add("firme"); if (fora) document.querySelectorAll(fora).forEach((x: any) => x.classList.add("fora")); document.documentElement.classList.add("so"); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, [sel, fora, solto, firme, n]);
  if (!c || !c.w) { console.log("sem", nome, c); await p.evaluate(() => document.documentElement.classList.remove("so")); return; }
  await p.waitForTimeout(200); const x = Math.floor(c.x - folga), y = Math.floor(c.y - folga), w = Math.ceil(c.w + folga * 2), h = Math.ceil(c.h + folga * 2), v = p.viewportSize()!;
  const X = Math.max(0, x), Y = Math.max(0, y), W = Math.min(v.width, x + w) - X, HH = Math.min(v.height, y + h) - Y;
  await p.screenshot({ path: join(dir, nome + ".png"), clip: { x: X, y: Y, width: W, height: HH }, omitBackground: true }); pos[nome] = { x: X, y: Y, w: W, h: HH, caixa: c }; await p.evaluate(() => document.documentElement.classList.remove("so"));
}
const topo = await p.evaluate(() => document.querySelector(".immersive-section")!.getBoundingClientRect().top + scrollY);
// em 1920 px o título fica maior e o texto pequeno não encosta no acento de "SAÚDE"
if (parte === "titulo") await peca("titulo", ".hero", { fora: ".badge.desktop-only", folga: 30, solto: false });
else if (parte === "pecas") {
  for (const [n, s, o] of [["cabecalho", ".header"], ["chamada", ".hero", { fora: ".badge.desktop-only", folga: 30 }], ["selo", ".badge.desktop-only"], ["fita", ".wave-wrap", { folga: 0 }], ["brilho", ".wave-glow", { folga: 60 }], ["fundo-nome", ".bg-text", { folga: 0, solto: false }]] as any) await peca(n, s, { solto: false, ...o });
  await p.evaluate((y: number) => scrollTo(0, y), topo + 5); await p.waitForTimeout(11500); await peca("texto", ".immersive-left-container > .immersive-absolute-layer");
  await p.evaluate((y: number) => scrollTo(0, y), topo + 0.985 * 5400); await p.waitForTimeout(3500);
  await peca("rodape", ".immersive-section footer", { folga: 0 }); await peca("fita2", ".mobile-wave-wrapper", { folga: 0 });
  const camadas = ".mobile-mega-carousel .immersive-absolute-layer"; await peca("especialidades", camadas + " .treatments"); await peca("diretoria", camadas + " .doctor-cluster", {});
  await p.setViewportSize({ width: 1440, height: 1300 }); await p.waitForTimeout(1500); await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(3500); await peca("equipe", ".marquee-scroll-area", { folga: 10 });
} else if (parte === "busto") {
  await p.evaluate((y: number) => scrollTo(0, y), topo + 5); await p.waitForTimeout(11500);
  let i = 0; for (const [mx, my] of [[380, 700], [900, 900]]) { await p.mouse.move(mx, my); await p.waitForTimeout(6500); await peca("busto" + i++, ".bust-anim-wrapper canvas", { folga: 0, firme: false, solto: false }); }
} else {
  await p.locator(".header button", { hasText: "Especialidades" }).first().click(); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: ".glass-modal-content{max-height:none!important}.glass-modal-body{max-height:none!important;overflow:visible!important}" }); await p.waitForTimeout(400); await peca("jan-especialidades", ".glass-modal-overlay.open .glass-modal-content", { solto: false, firme: false });
  await p.locator(".glass-modal-overlay.open .glass-modal-close").click(); await p.waitForTimeout(1200);
  await p.locator(".header-cta").first().click(); await p.waitForTimeout(900); await p.fill(".chat-input-area input", "Dor de cabeça forte há três dias"); await p.click(".chat-send"); await p.waitForTimeout(2600); await p.locator(".slot-card").first().click(); await p.waitForTimeout(2600);
  await p.addStyleTag({ content: ".chat-modal{height:auto!important;max-height:none!important}.chat-messages{overflow:visible!important}.msg{opacity:1!important;transform:none!important}" }); await p.waitForTimeout(400); await peca("jan-chat", ".chat-modal", { solto: false });
}
writeFileSync(join(dir, parte + ".json"), JSON.stringify(pos, null, 1)); await b.close(); console.log(parte, Object.keys(pos).join(" "));
