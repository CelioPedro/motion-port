// Fotografa a montagem. Uso, com o servidor no ar: bun foto.ts "<parametros>" saida.png [escala]
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const [, , par, out, esc] = process.argv, pag = par.startsWith("pagina"), b = await chromium.launch(), p = await b.newPage({ viewport: pag ? { width: 1440, height: 3490 } : { width: 1080, height: 1440 }, deviceScaleFactor: +(esc || 1) });
p.on("pageerror", (e: any) => console.log("ERRO", e.message)); p.on("console", (m: any) => m.type() === "error" && console.log(m.text()));
await p.goto(`http://localhost:5190/projetos/2026-12-28-hipocrates-pagina/pagina.html?${par}`); await p.waitForFunction(() => (window as any).pronto, null, { timeout: 30000 }); await p.screenshot({ path: out }); await b.close();
