// Folha de quadros para aprovar antes do render. Uso: bun folha.ts [segundos separados por vírgula] [arquivo] [completa|campanha]
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
import { mkdirSync, rmSync } from "node:fs"; import { spawnSync } from "node:child_process";
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const ts = (process.argv[2] || "0.9,2.8,4.2,6.8,9.0,9.85,11.4,13.0,14.1,15.4,18.8,21.0,22.6,24.5").split(",").map(Number);
const tmp = join(import.meta.dir, "quadros", process.argv[3] || "folha"), out = join(import.meta.dir, process.argv[3] || "folha.jpg");
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on("pageerror", (e: any) => console.log("ERRO", e.message));
p.on("console", (m: any) => m.type() === "error" && console.log("console:", m.text()));
await p.goto(`http://localhost:5190/projetos/${import.meta.dir.split(/[\\/]/).pop()}/?render&ss=1.5&v=${process.argv[4] || "completa"}`);
await p.waitForFunction(() => (window as any).pronto, null, { timeout: 90000 });
for (let i = 0; i < ts.length; i++) { await p.evaluate((t: number) => (window as any).quadro(t), ts[i]); await p.screenshot({ path: join(tmp, String(i).padStart(3, "0") + ".png") }); }
await b.close();
const col = Math.min(7, ts.length), lin = Math.ceil(ts.length / col);
const f = spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-i", join(tmp, "%03d.png"), "-vf", `scale=320:-1,tile=${col}x${lin}:padding=10:margin=10:color=0x555555`, "-frames:v", "1", "-q:v", "2", out]);
if (f.status) throw new Error(String(f.stderr)); console.log(out);
