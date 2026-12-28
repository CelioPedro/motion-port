// Fotografa a folha de quadros e cada quadro. Uso, com o servidor no ar: bun foto.ts <pasta> [escala da folha]
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const [, , out, esc] = process.argv, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 4440, height: 3880 }, deviceScaleFactor: +(esc || 0.5) });
p.on("pageerror", (e: any) => console.log("ERRO", e.message)); p.on("console", (m: any) => m.type() === "error" && console.log(m.text()));
await p.goto(`http://localhost:5190/projetos/2026-12-28-portfolio-abertura/quadros.html`); await p.waitForFunction(() => (window as any).pronto, null, { timeout: 40000 });
await p.screenshot({ path: join(out, "folha.png") }); const n = await p.locator(".q").count(); await p.locator(".q").nth(n - 1).screenshot({ path: join(out, "capa.png") });
await b.close();
