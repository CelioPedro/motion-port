// Telas reais do Global Reuse no celular (390×844 a 3×). Precisa do projeto servido em 5181 (em Global/globalreuse-proto: bun tools/serve.ts 5181). Uso: bun capturar.ts
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
const { chromium } = await import(pathToFileURL(join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const dir = join(import.meta.dir, "telas"), b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); p.on("pageerror", (e: any) => console.log("ERRO", e.message));
await p.goto("http://localhost:5181/", { waitUntil: "load" }); await p.waitForTimeout(4500);
await p.evaluate(() => { const r = document.querySelector(".gr-cycle")!.getBoundingClientRect(); scrollTo(0, r.top + scrollY + ((0.35 + 0.8 + 5 * 1.15 + 0.275) / 11.05) * (r.height - innerHeight)); }); await p.waitForTimeout(11000); await p.screenshot({ path: join(dir, "celular.png") });
await p.addStyleTag({ content: ".twostep-nav,.gr-whatsapp{display:none!important}input,select{caret-color:transparent!important}" });
await p.evaluate(() => scrollTo(0, document.querySelector(".gr-form__panel")!.getBoundingClientRect().top + scrollY - 110)); await p.waitForTimeout(1500);
for (const [c, v] of [["nome", "Ana Lima"], ["empresa", "Sua empresa"], ["telefone", "(11) 99999-9999"]]) await p.fill(`[name=${c}]`, v);
await p.click(".gr-form__submit"); await p.waitForTimeout(900); await p.fill("[name=email]", "ana@suaempresa.com"); await p.selectOption("[name=material]", { label: "Máquinas industriais" }); await p.fill("[name=cidade]", "São Paulo / SP");
await p.evaluate(() => (document.activeElement as any).blur()); await p.mouse.move(5, 5); await p.waitForTimeout(700); await p.locator(".gr-form__panel").screenshot({ path: join(dir, "formulario.png") }); await b.close();
