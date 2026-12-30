// Global Reuse: o ciclo rolando de verdade no celular (telas/ciclo-00..N.jpg). Hipócrates: a conversa no site publicado (telas/hip-0..3.png). Uso: bun capturar-projetos.ts gr|hip
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs";
const { chromium } = await import(pathToFileURL(join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const dir = join(import.meta.dir, "telas"), b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 390, height: 797 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); p.on("pageerror", (e: any) => console.log("ERRO", e.message));
if (process.argv[2] === "gr") {
  await p.goto("http://localhost:5181/", { waitUntil: "load" }); await p.waitForTimeout(3500); await p.addStyleTag({ content: ".gr-whatsapp{display:none!important}" });
  const vai = (k: number) => p.evaluate((k: number) => { const r = document.querySelector(".gr-cycle")!.getBoundingClientRect(); scrollTo(0, r.top + scrollY + k * (r.height - innerHeight)); }, k), N = 97, [A, Z] = [+(process.argv[3] || 0), +(process.argv[4] || 97)]; // em paralelo: gr 0 33, gr 33 65, gr 65 97
  const est = (i: number) => (0.35 + 0.8 + i * 1.15 + 0.275) / 11.05; await vai(est(3) + (est(7) - est(3)) * (A / (N - 1))); await p.waitForTimeout(7000);
  for (let i = A; i < Z; i++) { const x = i / (N - 1); await vai(est(3) + (est(7) - est(3)) * x); await p.waitForTimeout(450); await p.screenshot({ path: join(dir, `ciclo-${String(i).padStart(2, "0")}.jpg`), type: "jpeg", quality: 80 }); }
} else {
  await p.goto("https://celiopedro.github.io/Hip-crates/", { waitUntil: "networkidle" }); await p.waitForTimeout(3000);
  const pos: any[] = [], foto = async (n: number) => { await p.evaluate(() => (document.activeElement as any)?.blur()); await p.screenshot({ path: join(dir, `hip-${n}.png`) }); pos[n] = await p.evaluate(() => { const c = (e: Element) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }; return { area: c(document.querySelector(".chat-messages")!), msgs: [...document.querySelectorAll(".chat-messages .msg")].map(c), vagas: [...document.querySelectorAll(".slot-card")].map(c) }; }); };
  await p.evaluate(() => (document.querySelector(".header-cta") as any).click()); await p.waitForTimeout(1500); await foto(0);
  await p.fill(".chat-input-area input", "Dor de cabeça forte há três dias"); await p.evaluate(() => (document.querySelector(".chat-send") as any).click()); await p.waitForTimeout(350); await foto(1); await p.waitForTimeout(3000); await foto(2);
  await p.evaluate(() => (document.querySelector(".slot-card") as any)?.click()); await p.waitForTimeout(3000); await foto(3); writeFileSync(join(dir, "hip.json"), JSON.stringify(pos));
}
await b.close();
