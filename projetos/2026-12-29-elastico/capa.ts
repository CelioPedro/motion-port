// Capa: o elástico quase rompendo e a frase "por um fio". Uso, com npm run dev na raiz: bun capa.ts saida.jpg
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
const { chromium } = await import(pathToFileURL(join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto(`http://localhost:5190/projetos/${import.meta.dir.split(/[\\/]/).pop()}/?render&ss=3`); await p.waitForFunction(() => (window as any).pronto, null, { timeout: 60000 });
await p.evaluate(() => { (window as any).quadro(16.3); const e = document.createElement("div"); e.id = "capa"; e.innerHTML = "<span>No seu site,<br>o cliente está</span><b>por um <i>f</i>io.</b>"; document.querySelector("#filme")!.append(e); });
await p.addStyleTag({ content: "#textos{display:none}#c{transform-origin:540px 1060px;transform:translateY(170px) scale(1.4)}#capa{position:absolute;left:84px;top:450px;color:#ededed;letter-spacing:-.035em;white-space:nowrap}#capa span{display:block;font:500 92px/1.08 Satoshi}#capa b{display:block;font:900 194px/1.02 Satoshi;letter-spacing:-.055em;margin:14px 0 0 -8px}#capa i{font-style:normal;letter-spacing:.012em}" });
await p.screenshot({ path: process.argv[2], type: "jpeg", quality: 95 }); await b.close();
