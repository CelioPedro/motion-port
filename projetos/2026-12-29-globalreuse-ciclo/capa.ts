// Capa do post: a pergunta sobre a primeira estação. Uso, com o servidor no ar: bun capa.ts saida.jpg
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
const { chromium } = await import(pathToFileURL(join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto(`http://localhost:5190/projetos/${import.meta.dir.split(/[\\/]/).pop()}/?render&ss=2`); await p.waitForFunction(() => (window as any).pronto, null, { timeout: 60000 });
await p.evaluate(() => (window as any).quadro(7.05)); await p.addStyleTag({ content: "#palavras,#passos{display:none}#pergunta{visibility:visible!important;z-index:5;top:276px!important;font-size:114px!important;width:900px!important}" });
await p.screenshot({ path: process.argv[2], type: "jpeg", quality: 95 }); await b.close();
