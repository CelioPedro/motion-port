// Grava a intro do site publicado em tela vertical, em relógio virtual (clock.js da skill reanimate). Uso: bun gravar.ts <pasta> [segundos] [quadros por segundo] [escala]
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { mkdirSync, readFileSync } from "node:fs";
const SK = join(homedir(), ".claude/skills/reanimate/scripts"), { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(SK, "node_modules/playwright/index.mjs")).href);
const clock = `${readFileSync(join(SK, "inpage/clock.js"), "utf8").trim().replace(/;$/, "")}(${JSON.stringify({ virtual: true, seed: 1, rafHz: 60, freezeAtStart: true })});`;
const [, , out, seg = "12", fps = "30", esc = "2"] = process.argv; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await (await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: +esc, isMobile: true, hasTouch: true })).newPage(); p.on("pageerror", (e: any) => console.log("ERRO", e.message));
let rede = 0; p.on("request", () => rede++); p.on("requestfinished", () => rede--); p.on("requestfailed", () => rede--);
await p.addInitScript(clock); await p.route(/googletagmanager|google-analytics/, (r: any) => r.abort()); await p.goto("https://celiopedro.is-a.dev/", { waitUntil: "load" }); await p.addStyleTag({ content: ".ck,.intro-film-skip,.intro-skip{display:none!important}" }); await new Promise((r) => setTimeout(r, 2500));
const anda = async (ms: number) => { await p.evaluate((m: number) => (window as any).__mcClock.advance(m), ms); for (let i = 0; i < 300 && (rede > 0 || (await p.evaluate(() => (window as any).__mcClock.busy()))); i++) await new Promise((r) => setTimeout(r, 10)); };
for (let k = 0; k < +seg * +fps; k++) { for (let r = 1000 / +fps; r > 0.01; r -= 34) await anda(Math.min(34, r)); await p.screenshot({ path: join(out, String(k).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 92 }); }
await b.close(); console.log("ok");
