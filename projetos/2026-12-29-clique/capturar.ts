// Formulário real do Global Reuse no celular (390×797 a 4×, mais 47 px da barra de status), com e sem o botão, que vira peça 3D. Projeto servido em 5181. Uso: bun capturar.ts
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs";
const { chromium } = await import(pathToFileURL(join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const dir = join(import.meta.dir, "telas"), b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 390, height: 797 }, deviceScaleFactor: +(process.argv[2] || 4), // "bun capturar.ts 10" refaz só o botão, para o close
  isMobile: true, hasTouch: true }); p.on("pageerror", (e: any) => console.log("ERRO", e.message));
await p.goto("http://localhost:5181/", { waitUntil: "load" }); await p.waitForTimeout(4000);
await p.addStyleTag({ content: "input,select{caret-color:transparent!important}.gr-whatsapp{display:none!important}" });
await p.evaluate(() => scrollTo(0, document.querySelector(".gr-form__panel")!.getBoundingClientRect().top + scrollY - 194)); await p.waitForTimeout(1500);
for (const [c, v] of [["nome", "Ana Lima"], ["empresa", "Sua empresa"], ["telefone", "(11) 99999-9999"]]) await p.fill(`[name=${c}]`, v);
await p.click(".gr-form__submit"); await p.waitForTimeout(900); await p.fill("[name=email]", "ana@suaempresa.com"); await p.selectOption("[name=material]", { label: "Máquinas industriais" }); await p.fill("[name=cidade]", "São Paulo / SP");
await p.evaluate(() => (document.activeElement as any).blur()); await p.evaluate(() => scrollTo(0, document.querySelector(".gr-form__panel")!.getBoundingClientRect().top + scrollY - 194)); await p.mouse.move(4, 4); await p.waitForTimeout(1200);
const q = await p.evaluate(() => { const c = (s: string) => { const r = document.querySelector(s)!.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }; return { botao: c(".gr-form__submit"), painel: c(".gr-form__panel") }; });
if (!process.argv[2]) await p.screenshot({ path: join(dir, "inteira.png") }); await p.screenshot({ path: join(dir, "botao.png"), clip: { x: q.botao.x, y: q.botao.y, width: q.botao.w, height: q.botao.h } });
if (process.argv[2]) { await b.close(); process.exit(0); }
await p.addStyleTag({ content: ".gr-form__submit{visibility:hidden!important}" }); await p.screenshot({ path: join(dir, "sem-botao.png") });
writeFileSync(join(dir, "medidas.json"), JSON.stringify(q)); console.log(q); await b.close();
