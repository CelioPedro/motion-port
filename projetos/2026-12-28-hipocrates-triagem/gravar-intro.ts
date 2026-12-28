// Grava a intro do site publicado no computador, sem o busto: no vídeo ele é o modelo 3D, que nasce na tela e sai dela sem troca.
// Uso: bun gravar-intro.ts  → telas/landing/intro/0000.jpg (30 fps)
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
import { mkdirSync, rmSync, readFileSync } from "node:fs";
const SK = join(homedir(), ".claude/skills/reanimate/scripts"), FPS = 30;
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(SK, "node_modules/playwright/index.mjs")).href);
const clock = `${readFileSync(join(SK, "inpage/clock.js"), "utf8").trim().replace(/;$/, "")}(${JSON.stringify({ virtual: true, seed: 1, rafHz: 60, freezeAtStart: true })});`;
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await (await b.newContext({ viewport: { width: 1440, height: 931 }, deviceScaleFactor: 2 })).newPage();
let rede = 0; p.on("request", () => rede++); p.on("requestfinished", () => rede--); p.on("requestfailed", () => rede--); p.on("pageerror", (e: any) => console.log("ERRO", e.message));
await p.addInitScript(clock); await p.goto("https://celiopedro.github.io/Hip-crates/", { waitUntil: "load" });
await p.addStyleTag({ content: ".bust-anim-wrapper{opacity:0!important}" });
for (let i = 0; i < 300 && rede > 0; i++) await new Promise((r) => setTimeout(r, 50));
const out = join(import.meta.dir, "telas/landing/intro"); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
for (let k = 0; k < 4.6 * FPS; k++) { await p.evaluate((m: number) => (window as any).__mcClock.advance(m), 1000 / FPS); for (let i = 0; i < 400 && (rede > 0 || (await p.evaluate(() => (window as any).__mcClock.busy()))); i++) await new Promise((r) => setTimeout(r, 10)); await p.screenshot({ path: join(out, String(k).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 90 }); }
await b.close(); console.log("ok");
