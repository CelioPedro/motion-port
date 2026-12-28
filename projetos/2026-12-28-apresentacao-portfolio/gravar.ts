// Grava uma visita ao site de verdade, quadro a quadro, em relógio virtual (o clock.js da skill reanimate). O site não é alterado.
// Precisa do site no ar (npm run dev em projeto-site). Uso: bun gravar.ts [mac|fone|contato]  → telas/landing/<trecho>/0000.jpg
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
import { mkdirSync, rmSync, readFileSync } from "node:fs";
const SK = join(homedir(), ".claude/skills/reanimate/scripts");
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(SK, "node_modules/playwright/index.mjs")).href);
const clock = `${readFileSync(join(SK, "inpage/clock.js"), "utf8").trim().replace(/;$/, "")}(${JSON.stringify({ virtual: true, seed: 1, rafHz: 60, freezeAtStart: true })});`;
const FPS = 30;
// dentro da página: rolagem [segundo, y] e cursor [segundo, x, y] em função do tempo
const direcao = `
  const ease = (k) => (k < 0.5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3) / 2);
  const em = (ks, t, n) => { let a = ks[0]; for (const b of ks) { if (t < b[0]) { const k = ease((t - a[0]) / (b[0] - a[0])); return Array.from({length:n}, (_, i) => a[i+1] + (b[i+1] - a[i+1]) * k); } a = b; } return a.slice(1, n + 1); };
  const topo = (s) => document.querySelector(s).getBoundingClientRect().top + scrollY;
  const dirige = (y, c) => { const t0 = performance.now(); (function passo() { const t = (performance.now() - t0) / 1000;
    if (y) scrollTo(0, Math.round(em(y, t, 1)[0]));
    if (c && t >= c[0][0]) { const [px, py] = em(c, t, 2); (document.elementFromPoint(px, py) || document.body).dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: px, clientY: py, pointerType: "mouse" })); }
    requestAnimationFrame(passo); })(); };`;
const FONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const TRECHOS: Record<string, any> = {
  // a pessoa abre o site no computador, vê a intro e passa o cursor no nome
  mac: { url: "/", antes: 0, dur: 11, tela: { viewport: { width: 1440, height: 875 }, deviceScaleFactor: 2 }, js: `dirige(null, [[7.6, 1250, 760], [8.3, 720, 470], [8.9, 520, 330], [9.6, 700, 520], [11, 760, 500]])` },
  // no celular: abre, desce até os projetos e para em Hipócrates e em Global Reuse
  fone: { url: "/?nointro", antes: 2500, dur: 8, tela: FONE, js: `
    const pilha = topo(".wk-stack"), it = [...document.querySelectorAll(".wk-item")], h = it[0].offsetHeight, vao = parseFloat(getComputedStyle(it[1]).marginTop) || 0, em_ = (i) => pilha + i * (h + vao), w = topo("#work");
    dirige([[0, 0], [0.6, 0], [1.5, w], [2.1, w], [3.0, em_(1)], [5.0, em_(1)], [6.0, em_(5)], [8, em_(5)]])` },
  contato: { url: "/?nointro", antes: 2500, dur: 3.5, tela: FONE, js: `const f = document.documentElement.scrollHeight - innerHeight; dirige([[0, f - 900], [0.1, f - 900], [0.9, f], [3.5, f]])` },
};
const quais = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TRECHOS);
await Promise.all(quais.map(async (nome) => {
  const c = TRECHOS[nome], out = join(import.meta.dir, "telas/landing", nome);
  rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-smooth-scrolling"] });
  const p = await (await b.newContext(c.tela)).newPage();
  p.on("pageerror", (e: any) => console.log(nome, "ERRO", e.message));
  let rede = 0; p.on("request", () => rede++); p.on("requestfinished", () => rede--); p.on("requestfailed", () => rede--);
  await p.addInitScript(clock);
  await p.route(/googletagmanager|google-analytics/, (r: any) => r.abort());
  await p.goto("http://localhost:5173" + c.url, { waitUntil: "load" });
  await p.addStyleTag({ content: ".ck,.intro-film-skip,.intro-skip{display:none!important}" });
  const anda = async (ms: number) => {
    await p.evaluate((m: number) => (window as any).__mcClock.advance(m), ms);
    for (let i = 0; i < 300 && (rede > 0 || (await p.evaluate(() => (window as any).__mcClock.busy()))); i++) await new Promise((r) => setTimeout(r, 10));
  };
  if (c.url === "/") await new Promise((r) => setTimeout(r, 1500)); // deixa o palco 3D carregar com o relógio parado
  for (let t = 0; t < c.antes; t += 100) await anda(100);
  await p.evaluate(`(() => { ${direcao} ${c.js} })()`);
  const botao = nome === "contato" ? 'JSON.stringify([...document.querySelectorAll("#contact a")].map(a=>[a.textContent.trim(),a.getBoundingClientRect().toJSON()]))' : "";
  for (let k = 0; k < c.dur * FPS; k++) { await anda(1000 / FPS); await p.screenshot({ path: join(out, String(k).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 92 }); }
  if (botao) console.log(await p.evaluate(botao));
  console.log(nome, Math.round(c.dur * FPS), "quadros"); await b.close();
}));
