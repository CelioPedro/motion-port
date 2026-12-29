// A página do Global Reuse se construindo em volta do ciclo 3D do próprio site. O último quadro é a página inteira.
// Função do tempo: await window.quadro(t). Com o servidor no ar: ?t=4 mostra um instante; sem ?t, toca em laço.
import gsap from "gsap"; import * as M from "./tempo.js"; import { criarMundo } from "../2026-12-29-globalreuse-ciclo/mundo.js";
const DUR = M.DUR, H = 4860, q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), P = $("#pagina"), lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), io = gsap.parseEase("power2.inOut");
const pos = Object.assign({}, ...(await Promise.all(["topo", "materiais", "fim"].map((f) => fetch(`./telas/${f}.json`).then((r) => r.json())))));
const cria = (pai, cls, css) => { const e = document.createElement("div"); e.className = cls; e.style.cssText = css; pai.append(e); return e; };
const secao = (y, h, cor, z) => { const v = cria(P, "secao", `top:${y}px;height:${h}px;z-index:${z}`); return cria(v, "", `inset:0;background:${cor}`); }; // o vão fica parado; a folha de dentro desliza
const img = (pai, nome, x, y, k = 1) => { const p = pos[nome], c = p.caixa, e = new Image(); e.src = `./telas/${nome}.png`; e.style.cssText = `left:${x - (c.x - p.x) * k}px;top:${y - (c.y - p.y) * k}px;width:${p.w * k}px`; pai.append(e); return e; };
const janela = (pai, nome, x, y, [l, t, w, h], k = 1) => { const v = cria(pai, "vao", `left:${l}px;top:${t}px;width:${w}px;height:${h}px`), d = cria(v, "", "inset:0;overflow:hidden"); img(d, nome, x - l, y - t, k); return d; }; // peça que surge de dentro de um recorte

// ── montagem ── y de cada seção na página
const Y = { heroi: 0, frase: 900, ciclo: 1300, selos: 2260, mat: 2770, form: 3640, rodape: 4270 };
const heroi = secao(Y.heroi, 900, "none", 3), lados = [0, 1].map((n) => { const d = cria(heroi, "", `left:${n * 720}px;top:0;width:720px;height:900px;background:${n ? "#f5f5f5" : "#000"};overflow:hidden`); img(d, "heroi-" + n, 0, 0); return d; });
const nomes = [0, 1].map((n) => { const c = pos["heroi-t" + n].caixa; return janela(heroi, "heroi-t" + n, c.x, c.y, [c.x - 14, c.y - 8, c.w + 28, c.h + 22]); }), pilulas = [0, 1, 2, 3].map((n) => { const c = pos["pilula-" + n].caixa; return img(heroi, "pilula-" + n, c.x, c.y); }), menu = img(heroi, "menu", 0, 0);
const frase = secao(Y.frase, 401, "#fff", 2), cF = pos["frase-2"].caixa, fy = 110, PAL = ["frase-3", "frase-1", "frase-2"], hl = cF.h / 3;
const linhas = [0, 1, 2].map((i) => { const v = cria(frase, "vao", `left:200px;top:${fy + i * hl}px;width:1040px;height:${hl + (i === 2 ? 14 : 0)}px`), d = cria(v, "", "inset:0;overflow:hidden"); return i ? (img(d, "frase-2", cF.x - 200, -i * hl), d) : ((d.fotos = PAL.map((n) => { const f = cria(d, "", "inset:0"); img(f, n, cF.x - 200, 0); return f; })), d); });
const ciclo = secao(Y.ciclo, 960, "#050505", 4), cv = document.createElement("canvas"); cv.style.cssText = "left:0;top:0;width:1440px;height:960px"; ciclo.append(cv); const sombraC = cria(ciclo, "degrade", ""), cT = pos["ciclo-texto"].caixa, cTexto = janela(ciclo, "ciclo-texto", 60, 940 - cT.h - 70, [56, 940 - cT.h - 74, cT.w + 8, cT.h + 8]), pontos = img(ciclo, "ciclo-pontos", 60, 70);
const selos = secao(Y.selos, 511, "#fff", 2), sTit = janela(selos, "selos-titulo", 60, 60, [52, 52, 700, 54]), faixas = [["selos-1", 144 + 171], ["selos-0", 144]].map(([n, y]) => { const e = new Image(); e.src = `./telas/${n}.png`; e.style.cssText = `left:0;top:${y - 20}px;width:1440px`; selos.append(e); return e; }).reverse();
const mat = secao(Y.mat, 870, "#f5f5f5", 2), MATS = ["mat-1", "mat-5", "mat-7", "mat-8", "mat-0"], abas = MATS.map((n) => { const f = cria(mat, "", "inset:0"); img(f, n, 60, 50); return f; });
const form = secao(Y.form, 631, "#000", 2), dy = 75 - 120, fT = pos["form-titulo"].caixa, fRot = img(form, "form-rotulo", 60, pos["form-rotulo"].caixa.y + dy), fTit = [0, 1].map((i) => janela(form, "form-titulo", 60, fT.y + dy, [46, fT.y + dy + (i * fT.h) / 2 - (i ? 0 : 6), 640, fT.h / 2 + (i ? 16 : 6)])), itens = [0, 1, 2, 3, 4].map((n) => img(form, "form-b" + n, 60, pos["form-b" + n].caixa.y + dy)), painel = img(form, "form-painel", 750, 75);
const rod = secao(Y.rodape, 590, "#000", 2), cols = [img(rod, "rodape-c", 60, 60), ...[2, 3].map((n) => img(rod, "rodape-m" + n, pos["rodape-m" + n].caixa.x, 60))], cL = pos.logo.caixa, letras = Array.from({ length: 11 }, (_, n) => { const c = pos["letra-" + n].caixa, y = 390 + (c.y - cL.y); return n === 2 ? img(rod, "letra-2", c.x, y) : janela(rod, "letra-" + n, c.x, y, [c.x - 5, y - 5, c.w + 10, c.h + 10]); });
const sombra = cria(P, "", "z-index:-1"); sombra.id = "sombra";
$("#fundo").innerHTML = await fetch("./telas/simbolo.svg").then((r) => r.text());
await Promise.all([...document.images].map((i) => i.decode().catch(() => console.error("sem", i.src))));
const mundo = await criarMundo(cv, "../2026-12-29-globalreuse-ciclo/telas/ciclo", { ss: +q.get("ss") || 1 }); mundo.resize(1440, 960, false);

const CAM = M.CAM, camera = (t) => { const n = CAM.length - 1; if (t >= CAM[n][0]) return CAM[n].slice(1); let i = 0; while (t > CAM[i + 1][0]) i++; const a = CAM[i], b = CAM[i + 1], h = b[0] - a[0], x = (t - a[0]) / h, g = (v, w) => (w === 3 ? Math.log(v) : v);
  return [1, 2, 3].map((w) => { const v = (j) => g(CAM[j][w], w), inc = (j) => (j <= 0 || j >= n ? 0 : ((p, s) => (p * s <= 0 ? 0 : (2 * p * s) / (p + s)))((v(j) - v(j - 1)) / (CAM[j][0] - CAM[j - 1][0]), (v(j + 1) - v(j)) / (CAM[j + 1][0] - CAM[j][0]))), r = v(i) * (2 * x ** 3 - 3 * x * x + 1) + inc(i) * h * (x ** 3 - 2 * x * x + x) + v(i + 1) * (3 * x * x - 2 * x ** 3) + inc(i + 1) * h * (x ** 3 - x * x); return w === 3 ? Math.exp(r) : r; }); };

// ── construção ── painel arrastado que encaixa, linha que sobe do recorte, etiqueta que estala, setas que se perseguem (como na entrada do site)
const Z = { sombra: 0, luz: 0, topo: 1 }, tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } }), dur = ([a, b]) => b - a;
const arrasta = (e, tt, de) => tl.fromTo(e, de, { x: 0, y: 0, duration: dur(tt), ease: "power2.inOut" }, tt[0]), sobe = (e, t, d = 0.7) => tl.fromTo(e, { yPercent: 112 }, { yPercent: 0, duration: d }, t), surge = (e, t, de = { y: 16 }, d = 0.5) => tl.fromTo(e, { opacity: 0, ...de }, { opacity: 1, x: 0, y: 0, duration: d }, t);
const estala = (e, t) => tl.fromTo(e, { scale: 0.4 }, { scale: 1, duration: 0.42, ease: "back.out(2.2)" }, t).fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.07, ease: "none" }, t);
tl.to(Z, { luz: 1, duration: 0.7, ease: "sine.inOut" }, M.LUZ).to(Z, { topo: 0, duration: dur(M.ABRE), ease: "power2.inOut" }, M.ABRE[0]); tl.fromTo(sombraC, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "none" }, 1.5); sobe(cTexto, M.CTEXTO, 0.9); surge(pontos, M.PONTOS, { x: -30 });
arrasta(frase, M.FRASE, { y: 402 }); linhas.forEach((e, i) => sobe(e, M.LINHAS[i])); linhas[0].fotos.forEach((f, i) => { tl.set(f, { autoAlpha: i ? 0 : 1 }, 0); if (i) tl.set(f, { autoAlpha: 1 }, M.TROCA[i - 1]); if (i < 2) tl.set(f, { autoAlpha: 0 }, M.TROCA[i]); });
arrasta(lados[0], M.HEROI, { x: -730 }); arrasta(lados[1], M.HEROI, { x: 730 }); nomes.forEach((e, i) => sobe(e, M.NOMES[i])); pilulas.forEach((e, i) => estala(e, M.PILULAS[i])); tl.fromTo(menu, { y: -100 }, { y: 0, duration: dur(M.MENU), ease: "power3.out" }, M.MENU[0]);
arrasta(selos, M.SELOS, { y: -512 }); sobe(sTit, M.SELOS[1] - 0.05); arrasta(faixas[0], M.FAIXAS[0], { x: -1500, y: 0 }); arrasta(faixas[1], M.FAIXAS[1], { x: 1500, y: 0 });
arrasta(mat, M.MATERIAIS, { y: -872 }); abas.forEach((e, i) => { tl.set(e, { autoAlpha: i ? 0 : 1 }, 0); if (i) tl.set(e, { autoAlpha: 1 }, M.ABAS[i - 1]); if (i < 4) tl.set(e, { autoAlpha: 0 }, M.ABAS[i]); });
arrasta(form, M.FORM, { y: -632 }); surge(fRot, M.TITULO - 0.08, { y: 10 }); fTit.forEach((e, i) => sobe(e, M.TITULO + i * 0.1)); itens.forEach((e, i) => surge(e, M.ITENS[i], { x: -26 }, 0.35)); arrasta(painel, M.PAINEL, { x: 720 });
arrasta(rod, M.RODAPE, { y: -592 }); cols.forEach((e, i) => surge(e, M.COLUNAS[i], { y: 22 })); letras.forEach((e, i) => (i === 2 ? tl.fromTo(e, { rotation: -210, scale: 0.4 }, { rotation: 0, scale: 1, duration: 0.8 }, M.LETRAS[2]).fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.08, ease: "none" }, M.LETRAS[2]) : sobe(e, M.LETRAS[i], 0.6)));
tl.to(Z, { sombra: 1, duration: 0.8, ease: "none" }, M.RECUO[0]); tl.to({}, { duration: 0.01 }, DUR - 0.01);

window.quadro = async (t) => {
  tl.seek(t, false); const [x, y, s] = camera(t); $("#folha").style.transform = `translate(${540 - x * s}px,${960 - y * s}px) scale(${s})`; sombra.style.opacity = Z.sombra;
  for (const [e, a] of [[heroi, M.HEROI[0]], [frase, M.FRASE[0]], [selos, M.SELOS[0]], [mat, M.MATERIAIS[0]], [form, M.FORM[0]], [rod, M.RODAPE[0]]]) e.parentElement.style.visibility = t >= a ? "visible" : "hidden";
  $("#fundo").style.transform = `rotate(${-t * 4}deg)`; mundo.render(0, t, { topo: Z.topo, acesa: Z.luz, dist: 24 });
};
window.duracao = DUR;
if (!q.has("render")) { const e = () => { $("#filme").style.transform = `scale(${Math.min(innerWidth / 1080, innerHeight / 1920)})`; }; e(); addEventListener("resize", e); }
if (q.has("t") || q.has("render")) await quadro(+q.get("t") || 0); else { const t0 = performance.now(); (async function anda() { await quadro(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(anda); })(); }
window.pronto = true;
