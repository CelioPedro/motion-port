// Capa: o relógio com as duas frases da abertura. Uso, com o servidor no ar: bun capa.ts <saida.jpg>
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto(`http://localhost:5190/projetos/${import.meta.dir.split(/[\\/]/).pop()}/?render&t=3.4`); await p.waitForFunction(() => (window as any).pronto);
await p.evaluate(() => { const a = document.querySelector<HTMLElement>("#tA")!, n = document.querySelector<HTMLElement>("#tB")!; a.querySelectorAll<HTMLElement>(".p").forEach((e) => (e.style.transform = "none"));
  a.style.top = "318px"; n.style.top = "362px"; n.style.color = "#4aa6ff"; document.querySelector<HTMLElement>("#noite .fita")!.style.opacity = "0.24"; document.querySelector<HTMLElement>("#noite .rel em")!.style.transform = "translate(-.035em,-.06em)";
  document.querySelector("#noite")!.insertAdjacentHTML("beforeend", '<p style="position:absolute;left:0;width:390px;top:424px;text-align:center;font:500 16px Satoshi;color:#b9bcc4">Hipócrates · triagem e agendamento</p>'); });
await p.screenshot({ path: process.argv[2], type: "jpeg", quality: 93 }); await b.close();
