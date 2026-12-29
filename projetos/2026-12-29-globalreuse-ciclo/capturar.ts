// Telas reais do Global Reuse no celular (390×844 a 3×). Precisa do projeto servido em 5181 (pasta Global). Uso: bun capturar.ts → telas/*.png
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs";
const { chromium } = await import(pathToFileURL(join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const dir = join(import.meta.dir, "telas"), b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
p.on("pageerror", (e: any) => console.log("ERRO", e.message));
await p.goto("http://localhost:5181/globalreuse-proto/", { waitUntil: "load" }); await p.waitForTimeout(4500);
const foto = (n: string, o = {}) => p.screenshot({ path: join(dir, n + ".png"), ...o });
const vai = async (s: string, d = 0, fim = false) => { await p.evaluate(([s, d, fim]: any) => { const r = document.querySelector(s).getBoundingClientRect(); scrollTo(0, (fim ? r.bottom + scrollY - innerHeight : r.top + scrollY) + d); }, [s, d, fim]); await p.waitForTimeout(2200); };
await vai(".gr-cycle", -10, true); await p.waitForTimeout(9000); await foto("ciclo-fim"); const m = await p.evaluate(() => { const r = document.querySelector(".gr-cycle__media")!.getBoundingClientRect(); return { y: r.y, w: r.width, h: r.height }; });
await vai(".gr-form", 0); await foto("form-topo"); const topo = await p.evaluate(() => scrollY); await vai(".gr-form__panel", -110); await foto("form-0"); const rola = (await p.evaluate(() => scrollY)) - topo;
// o formulário é preenchido de verdade, com dados de exemplo; cada estado vira um recorte do painel
const c = await p.evaluate(() => { const r = document.querySelector(".gr-form__panel")!.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
let n = 0; const est: string[] = [], passo = async (nome: string) => { est.push(nome); await foto(`form-${String(++n).padStart(2, "0")}`, { clip: c }); };
await p.addStyleTag({ content: "input,select{caret-color:transparent!important}" });
for (const [campo, texto] of [["nome", "Ana Lima"], ["empresa", "Sua empresa"]]) { await p.focus(`[name=${campo}]`); for (const l of texto) { await p.keyboard.type(l); await passo(campo); } }
await p.fill("[name=telefone]", "(11) 99999-9999"); await passo("telefone"); await p.evaluate(() => (document.activeElement as any).blur()); await passo("cheio");
await p.click(".gr-form__submit"); await p.waitForTimeout(900); await passo("passo2"); await p.fill("[name=email]", "ana@suaempresa.com"); await passo("email"); await p.selectOption("[name=material]", { label: "Máquinas industriais" }); await passo("material"); await p.fill("[name=cidade]", "São Paulo / SP"); await p.evaluate(() => (document.activeElement as any).blur()); await p.waitForTimeout(400); await passo("cidade");
const bt = await p.evaluate(() => { const r = document.querySelector(".gr-form__submit")!.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
await p.click(".gr-form__submit"); await p.waitForTimeout(900); await passo("feito"); await foto("form-fim");
writeFileSync(join(dir, "telas.json"), JSON.stringify({ media: m, painel: c, rola, botao: bt, estados: est })); console.log(m, c, rola, bt, est.join(" "));
await b.close();
