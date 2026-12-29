// Desenrola o ciclo 3D do projeto numa faixa de 6480×1440: quatro estações e a esteira contínua. Uso, com o servidor no ar: bun desenrolar.ts [escala] [largura da coluna] [parâmetros]
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs";
const { chromium } = await import(pathToFileURL(join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const [, , e = "2", n = "1", par = ""] = process.argv, b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage(); p.on("pageerror", (x: any) => console.log("ERRO", x.message));
await p.goto(`http://localhost:5190/projetos/${import.meta.dir.split(/[\\/]/).pop()}/faixa.html?e=${e}&n=${n}&${par}`); await p.waitForFunction(() => (window as any).pronto, null, { timeout: 100000 });
writeFileSync(join(import.meta.dir, "telas/faixa.jpg"), Buffer.from((await p.evaluate(() => (window as any).foto())).split(",")[1], "base64")); await b.close();
