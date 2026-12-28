// Grava a abertura do site publicado com o anel girando, em relógio virtual (clock.js da skill reanimate). Uso: bun gravar.ts [quadros] → telas/landing/heroi/000.jpg
// Três navegadores: cada um anda até o seu trecho e fotografa só ele.
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { mkdirSync, readFileSync } from "node:fs";
const SK = join(homedir(), ".claude/skills/reanimate/scripts"), { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(SK, "node_modules/playwright/index.mjs")).href);
const clock = `${readFileSync(join(SK, "inpage/clock.js"), "utf8").trim().replace(/;$/, "")}(${JSON.stringify({ virtual: true, seed: 1, rafHz: 60, freezeAtStart: true })});`;
const N = +(process.argv[2] || 430), AB = 3, out = join(import.meta.dir, "telas/landing/heroi"); mkdirSync(out, { recursive: true }); const t0 = Date.now();
await Promise.all(Array.from({ length: AB }, async (_, k) => {
  const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); p.on("pageerror", (e: any) => console.log("ERRO", e.message));
  let rede = 0; p.on("request", () => rede++); p.on("requestfinished", () => rede--); p.on("requestfailed", () => rede--);
  await p.addInitScript(clock); await p.route(/googletagmanager|google-analytics/, (r: any) => r.abort()); await p.goto("https://celiopedro.is-a.dev/?nointro", { waitUntil: "load" }); await p.addStyleTag({ content: ".ck{display:none!important}" });
  const anda = async (ms: number) => { await p.evaluate((m: number) => (window as any).__mcClock.advance(m), ms); for (let i = 0; i < 300 && (rede > 0 || (await p.evaluate(() => (window as any).__mcClock.busy()))); i++) await new Promise((r) => setTimeout(r, 10)); };
  await new Promise((r) => setTimeout(r, 2500)); for (let t = 0; t < 3000; t += 100) await anda(100);
  const a = Math.floor((N * k) / AB), z = Math.floor((N * (k + 1)) / AB);
  for (let i = 0; i < z; i++) { await anda(1000 / 30); if (i >= a) await p.screenshot({ path: join(out, String(i).padStart(3, "0") + ".jpg"), type: "jpeg", quality: 88 }); }
  await b.close();
})); console.log("heroi", N, "quadros em", Math.round((Date.now() - t0) / 1000), "s");
