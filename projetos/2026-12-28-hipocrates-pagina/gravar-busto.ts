// Grava o busto 3D do site girando inteiro, quadro a quadro, com fundo transparente.
// Uso: bun gravar-busto.ts  → telas/landing/busto/000.webp (fora do git)
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { mkdirSync, rmSync, readFileSync } from "node:fs"; import { spawnSync } from "node:child_process";
const SK = join(homedir(), ".claude/skills/reanimate/scripts"), N = 170, out = join(import.meta.dir, "telas/landing/busto");
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(SK, "node_modules/playwright/index.mjs")).href);
const clock = `${readFileSync(join(SK, "inpage/clock.js"), "utf8").trim().replace(/;$/, "")}(${JSON.stringify({ virtual: true, seed: 1, rafHz: 60, freezeAtStart: true })});`;
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1440, height: 1900 }, deviceScaleFactor: 1.6 });
let rede = 0; p.on("request", () => rede++); p.on("requestfinished", () => rede--); p.on("requestfailed", () => rede--); p.on("pageerror", (e: any) => console.log("ERRO", e.message));
await p.addInitScript(clock); await p.goto("https://celiopedro.github.io/Hip-crates/", { waitUntil: "load" });
const anda = async (s: number, passo = 100) => { for (let k = 0; k < s * 1000; k += passo) { await p.evaluate((m: number) => (window as any).__mcClock.advance(m), passo); for (let i = 0; i < 300 && (rede > 0 || (await p.evaluate(() => (window as any).__mcClock.busy()))); i++) await new Promise((r) => setTimeout(r, 5)); } };
await anda(4); const topo = await p.evaluate(() => document.querySelector(".immersive-section")!.getBoundingClientRect().top + scrollY);
await p.evaluate((y: number) => scrollTo(0, y), topo + 5); await anda(12.5); await p.mouse.move(30, 60); await anda(6);
await p.addStyleTag({ content: "html,body,#root,.page{background:none!important}body::before,body::after,.page::before,.page::after{display:none!important}*{visibility:hidden!important}.bust-anim-wrapper canvas{visibility:visible!important}" });
await p.mouse.move(400, 760);
for (let k = 0; k < N; k++) { await p.evaluate((m: number) => (window as any).__mcClock.advance(m), 1000 / 30); await p.screenshot({ path: join(out, String(k).padStart(3, "0") + ".png"), clip: { x: 720, y: 0, width: 720, height: 1899 }, omitBackground: true }); }
await b.close();
const f = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", join(out, "%03d.png"), "-c:v", "libwebp", "-quality", "90", "-start_number", "0", "-f", "image2", join(out, "%03d.webp")], { encoding: "utf8" }); if (f.status) throw new Error(f.stderr);
for (let k = 0; k < N; k++) rmSync(join(out, String(k).padStart(3, "0") + ".png")); console.log("ok", N);
