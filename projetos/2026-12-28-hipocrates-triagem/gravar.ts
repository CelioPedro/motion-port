// Grava a triagem no site publicado do Hipócrates, em relógio virtual, sem alterar o site.
// Uso: bun gravar.ts  → telas/landing/chat/0000.jpg (30 fps) e telas/pecas/*.png (recortes nítidos dos cartões e balões)
import { join } from "node:path"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
import { mkdirSync, rmSync, readFileSync } from "node:fs";
const SK = join(homedir(), ".claude/skills/reanimate/scripts");
const { chromium } = await import(pathToFileURL(process.env.PW_MODULE || join(SK, "node_modules/playwright/index.mjs")).href);
const clock = `${readFileSync(join(SK, "inpage/clock.js"), "utf8").trim().replace(/;$/, "")}(${JSON.stringify({ virtual: true, seed: 1, rafHz: 60, freezeAtStart: true })});`;
const FPS = 30, FRASE = "Dor de cabeça forte há três dias";
// segundos da gravação: abre 0,3 · digita 0,9–2,1 · envia 2,3 · resposta 3,8 · escolhe 6,0 · confirma 7,2
const cena = `(() => { const F = ${JSON.stringify(FRASE)}, t0 = performance.now(), feito = {}, uma = (k, f) => { if (!feito[k]) { feito[k] = 1; f(); } };
  const poe = (v) => { const i = document.querySelector(".chat-input-area input"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, v); i.dispatchEvent(new Event("input", { bubbles: true })); i.scrollLeft = 1e4; };
  // a rolagem suave do chat, no relógio da gravação
  Element.prototype.scrollIntoView = function () { const c = this.closest(".chat-messages"); if (!c) return; const a = c.scrollTop, s = performance.now(); (function p() { const k = Math.min(1, (performance.now() - s) / 420), e = 1 - (1 - k) ** 3; c.scrollTop = a + (c.scrollHeight - c.clientHeight - a) * e; if (k < 1) requestAnimationFrame(p); })(); };
  (function passo() { const t = (performance.now() - t0) / 1000;
    if (t >= .3) uma("abre", () => [...document.querySelectorAll("button")].find((b) => b.textContent.includes("Iniciar Triagem") && b.offsetParent).click());
    if (t >= .9 && t < 2.3) { const n = Math.min(F.length, Math.floor(((t - .9) / 1.2) * F.length) + 1); if (feito.n !== n) { feito.n = n; poe(F.slice(0, n)); } }
    if (t >= 2.3) uma("envia", () => document.querySelector(".chat-send").click());
    if (t >= 6) uma("marca", () => document.querySelector(".slot-card").click());
    requestAnimationFrame(passo); })(); })()`;
const grava = async (dpr: number, quadros: boolean) => {
  const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-smooth-scrolling"] });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true })).newPage();
  p.on("pageerror", (e: any) => console.log("ERRO", e.message));
  let rede = 0; p.on("request", () => rede++); p.on("requestfinished", () => rede--); p.on("requestfailed", () => rede--);
  await p.addInitScript(clock); await p.goto("https://celiopedro.github.io/Hip-crates/", { waitUntil: "load" });
  const anda = async (ms: number) => { await p.evaluate((m: number) => (window as any).__mcClock.advance(m), ms); for (let i = 0; i < 400 && (rede > 0 || (await p.evaluate(() => (window as any).__mcClock.busy()))); i++) await new Promise((r) => setTimeout(r, 10)); };
  for (let i = 0; i < 300 && rede > 0; i++) await new Promise((r) => setTimeout(r, 50));
  for (let t = 0; t < 5000; t += 100) await anda(100);
  await p.evaluate(cena);
  const peca = async (sel: string, i: number, nome: string) => { await p.evaluate(([s, n]: any) => { const c = document.querySelector(".chat-messages") as any; const e = document.querySelectorAll(s)[n]; if (s === ".slot-card") e.parentElement.scrollLeft = e.offsetLeft - 60; const r = e.getBoundingClientRect(), q = c.getBoundingClientRect(); if (r.bottom > q.bottom) c.scrollTop += r.bottom - q.bottom + 10; if (r.top < q.top) c.scrollTop -= q.top - r.top + 10; }, [sel, i]);
    const r = await p.evaluate(([s, n]: any) => { const q = document.querySelectorAll(s)[n].getBoundingClientRect(); return { x: q.x, y: q.y, width: q.width, height: q.height }; }, [sel, i]); console.log(nome, JSON.stringify(r)); await p.screenshot({ path: join(import.meta.dir, "telas/pecas", nome + ".png"), clip: r }); };
  if (quadros) { const out = join(import.meta.dir, "telas/landing/chat"); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
    for (let k = 0; k < 8.4 * FPS; k++) { await anda(1000 / FPS); await p.screenshot({ path: join(out, String(k).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 92 }); }
    console.log("botao", await p.evaluate(`JSON.stringify([...document.querySelectorAll("button")].filter(b=>b.textContent.includes("Iniciar Triagem")).map(b=>b.getBoundingClientRect().toJSON()))`));
  } else { for (let t = 0; t < 5000; t += 100) await anda(100); await peca(".slot-card", 0, "hora1"); await peca(".slot-card", 1, "hora2"); await peca(".slot-card", 2, "hora3"); await peca(".msg.user", 0, "pedido"); for (let t = 0; t < 3000; t += 100) await anda(100); await peca(".msg.ai", 2, "confirmacao"); }
  await b.close();
};
await Promise.all([grava(3, true), grava(7, false)]); console.log("ok");
