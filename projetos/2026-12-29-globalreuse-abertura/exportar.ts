// Fotografa a faixa em 2x e corta nas emendas. Uso, com o servidor no ar: bun exportar.ts → render/tela-1..6.png e render/lado-a-lado.jpg
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url"; import { mkdirSync } from "node:fs"; import { spawnSync } from "node:child_process";
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const out = join(import.meta.dir, "render"); mkdirSync(out, { recursive: true }); const ff = (...a: string[]) => { const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...a]); if (r.status) throw new Error(String(r.stderr)); };
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 6480, height: 1440 }, deviceScaleFactor: 2 }); p.on("pageerror", (e: any) => console.log("ERRO", e.message)); p.on("console", (m: any) => m.type() === "error" && console.log(m.text()));
await p.goto("http://localhost:5190/projetos/2026-12-29-globalreuse-abertura/"); await p.waitForFunction(() => (window as any).pronto, null, { timeout: 30000 });
for (let i = 0; i < 6; i++) { const f = join(out, `tela-${i + 1}.png`); await p.screenshot({ path: join(out, "t.png"), clip: { x: i * 1080, y: 0, width: 1080, height: 1440 } }); ff("-i", join(out, "t.png"), "-vf", "scale=1080:1440:flags=lanczos", f); }
await b.close(); const ent = Array.from({ length: 6 }, (_, i) => ["-i", join(out, `tela-${i + 1}.png`)]).flat();
ff(...ent, "-filter_complex", "hstack=6,scale=3240:-1:flags=lanczos", "-q:v", "2", join(out, "lado-a-lado.jpg")); console.log("ok");
