// Fotografa a montagem. Uso, com o servidor no ar: bun foto.ts quadro|pagina saida.png [escala] [parametros]
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const [, , modo, out, esc, par] = process.argv, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 1440 }, deviceScaleFactor: +(esc || 1) });
p.on("pageerror", (e: any) => console.log("ERRO", e.message)); p.on("console", (m: any) => m.type() === "error" && console.log(m.text()));
await p.goto(`http://localhost:5190/projetos/2026-12-28-portfolio-pagina/pagina.html?${par || ""}`); await p.waitForFunction(() => (window as any).pronto, null, { timeout: 40000 });
if (modo === "pagina") { await p.addStyleTag({ content: "#quadro{width:auto;height:auto;overflow:visible}#moldura{display:none}#folha{position:static;transform:none!important}" }); await p.locator("#pagina").screenshot({ path: out }); } else await p.locator("#quadro").screenshot({ path: out });
await b.close();
