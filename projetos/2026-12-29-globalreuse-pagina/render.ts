// Renderiza o filme quadro a quadro e junta com render/som-<versão>.wav. Uso: bun render.ts [completa|previa] [saida.mp4]. "previa" desenha na metade da resolução interna
// Precisa do servidor no ar (npm run dev). Três navegadores dividem os quadros.
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
import { existsSync, mkdirSync, rmSync } from "node:fs"; import { spawnSync } from "node:child_process";
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(homedir(), ".claude/skills/reanimate/scripts/node_modules/playwright/index.mjs")).href);
const v = process.argv[2] || "completa", dir = import.meta.dir, tmp = join(dir, "quadros", v), out = join(dir, "render", process.argv[3] || `globalreuse-pagina-${v}.mp4`), FPS = 30, ABAS = 3;
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true }); mkdirSync(join(dir, "render"), { recursive: true });
const t0 = Date.now();
await Promise.all(Array.from({ length: ABAS }, async (_, k) => {
  const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: v === "previa" ? 1 : 2 });
  p.on("pageerror", (e: any) => { console.log("ERRO", e.message); process.exitCode = 1; });
  await p.goto(`http://localhost:5190/projetos/${dir.split(/[\\/]/).pop()}/?render&ss=${v === "previa" ? 1 : 2}&v=${v}`);
  await p.waitForFunction(() => (window as any).pronto, null, { timeout: 90000 });
  const n = Math.round((await p.evaluate(() => (window as any).duracao)) * FPS);
  for (let i = Math.floor(n * k / ABAS); i < Math.floor(n * (k + 1) / ABAS); i++) {
    await p.evaluate((t: number) => (window as any).quadro(t), i / FPS);
    await p.screenshot({ path: join(tmp, String(i).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 96 });
  }
  await b.close();
}));
console.log("quadros em", Math.round((Date.now() - t0) / 1000), "s");
const wav = join(dir, "render", "som-completa.wav"), som = existsSync(wav);
const f = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-framerate", String(FPS), "-i", join(tmp, "%04d.jpg"), ...(som ? ["-i", wav, "-af", "loudnorm=I=-14:TP=-2.5:LRA=11,volume=2dB,aresample=192000,alimiter=limit=0.7:attack=1:release=40:level=0", "-ar", "48000", "-c:a", "aac", "-b:a", "256k"] : []),
  "-vf", "scale=1080:1920:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", ...(som ? ["-shortest"] : []), out], { encoding: "utf8" });
if (f.status) throw new Error(f.stderr); console.log(out);
