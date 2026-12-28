// A página do Hipócrates se construindo, em uma câmera só. O último quadro é a imagem aprovada (pagina.js).
// Função do tempo: await window.quadro(t). Com o servidor no ar: ?t=4 mostra um instante; sem ?t, toca em laço.
import gsap from "gsap";
import * as M from "./tempo.js";
const DUR = M.DUR, q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), P = $("#pagina"), lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pos = Object.assign({}, ...(await Promise.all(["pecas", "busto", "janelas", "titulo"].map((f) => fetch(`./telas/${f}.json`).then((r) => r.json())))));
const img = (pai, src, x, y, w) => { const e = new Image(); e.src = `./telas/${src}`; Object.assign(e.style, { position: "absolute", left: x + "px", top: y + "px", width: w + "px" }); pai.append(e); return e; };
const peca = (nome, x, y, k = 1, pai = P) => { const p = pos[nome], c = p.caixa; return img(pai, nome + ".png", x - (c.x - p.x) * k, y - (c.y - p.y) * k, p.w * k); };
// recorta um retângulo da peça já posicionada (medidas da página): parado, os pedaços formam a peça inteira. janela = o pedaço sobe de dentro do próprio recorte
function pedaco(nome, x, y, k, [l, t, r, b], janela) { const d = document.createElement("div"), m = janela ? document.createElement("div") : d; d.className = "pedaco"; Object.assign(d.style, { left: l + "px", top: t + "px", width: r - l + "px", height: b - t + "px" }); if (janela) { m.style.cssText = "inset:0;overflow:hidden"; d.append(m); } P.append(d); peca(nome, x - l, y - t, k, m); return m; }

// ── montagem ── as mesmas posições de pagina.js
const brilho = peca("brilho", 704, 40), nome = peca("fundo-nome", 0, pos["fundo-nome"].caixa.y), fita = img(P, "fita.webp", 40, -132, 1400), fita2 = img(P, "fita2.png", 160, 2500, 1280);
const tela = document.createElement("canvas"), BW = 1152, BH = 3038; tela.width = BW; tela.height = BH; Object.assign(tela.style, { left: "590px", top: "190px", width: "864px" }); P.append(tela); const ctx = tela.getContext("2d");
const cab = peca("cabecalho", 80, 28), selo = peca("selo", 80, 560);
const T = (r, j = 1) => pedaco("titulo", 80, 150, 1, r, j);
const olho = T([60, 208, 420, 244]), l1 = T([60, 244, 800, 324]), desc = T([60, 326, 410, 386], 0), icones = T([410, 316, 620, 400], 0), l2 = T([622, 316, 1200, 397]), l3 = T([60, 387, 406, 480]), futuro = T([408, 404, 860, 460], 0);
const X = (r, j = 1) => pedaco("texto", 80, 1010, 1.2, r, j), x1 = X([40, 1000, 700, 1121]), x2 = X([40, 1121, 700, 1196]), x3 = X([40, 1198, 760, 1330], 0);
const esp = [[1370, 1571], [1571, 1733], [1733, 1930]].map(([a, b]) => pedaco("especialidades", 80, 1425, 1.2, [32, a, 760, b]));
const dir = [[32, 1932, 740, 2082], [32, 2082, 356, 2340], [356, 2082, 740, 2340]].map((r) => pedaco("diretoria", 80, 1980, 1.2, r, 0));
const eq = pedaco("equipe", 80, 2460, 1.12, [60, 2450, 660, 3345]);
const chat = document.createElement("div"); { const c = pos["jan-chat"].caixa, k = .98; Object.assign(chat.style, { position: "absolute", left: 0, top: 0, width: "1440px", height: "3490px", transformOrigin: `${870 + (c.w * k) / 2}px 2900px` }); chat.innerHTML = `<div class="vidro" style="left:870px;top:2490px;width:${c.w * k}px;height:${c.h * k}px;border-radius:${28 * k}px"></div>`; P.append(chat); peca("jan-chat", 870, 2490, k, chat); }
const rod = peca("rodape", 80, 3385);
await Promise.all([...document.images].map((i) => i.decode().catch(() => console.error("sem", i.src))));

// ── câmera ── um caminho só (hermite), sem paradas: [tempo, x, y, escala]; o centro da tela olha para x,y da página
const K = 1360 / 3490, CAM = [[0, 1085, 1060, 1.6], [1.1, 915, 960, 1.2], [2.0, 640, 1116, .87], [2.9, 638, 1132, .86], [4.3, 645, 1195, .85], [5.7, 690, 1420, .8], [7.2, 720, 1960, .75], [8.45, 720, 2170, .75], [9.55, 720, 2080, .62], [11.1, 720, 1745, K]];
const camera = (t) => { const n = CAM.length - 1; if (t >= CAM[n][0]) return CAM[n].slice(1); let i = 0; while (t > CAM[i + 1][0]) i++; const a = CAM[i], b = CAM[i + 1], h = b[0] - a[0], x = (t - a[0]) / h, g = (v, w) => (w === 3 ? Math.log(v) : v);
  return [1, 2, 3].map((w) => { const v = (j) => g(CAM[j][w], w), inc = (j) => (j <= 0 || j >= n ? 0 : ((p, s) => (p * s <= 0 ? 0 : (2 * p * s) / (p + s)))((v(j) - v(j - 1)) / (CAM[j][0] - CAM[j - 1][0]), (v(j + 1) - v(j)) / (CAM[j + 1][0] - CAM[j][0]))), r = v(i) * (2 * x ** 3 - 3 * x * x + 1) + inc(i) * h * (x ** 3 - 2 * x * x + x) + v(i + 1) * (3 * x * x - 2 * x ** 3) + inc(i + 1) * h * (x ** 3 - x * x); return w === 3 ? Math.exp(r) : r; }); };

// ── construção ──
const Z = { fita: 0, fita2: 0, equipe: 0 }, tl = gsap.timeline({ paused: true });
const surge = (e, t, de, d = .5, ease = "power3.out") => tl.fromTo(e, { opacity: 0, ...de }, { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: d, ease }, t);
// arrasta: o painel vem de fora, ganha velocidade e encaixa no instante do clique
const arrasta = (e, [a, b], de) => tl.fromTo(e, de, { x: 0, y: 0, duration: b - a, ease: "power2.inOut" }, a);
tl.fromTo(brilho, { opacity: .25 }, { opacity: 1, duration: 1.8, ease: "sine.inOut" }, 0).fromTo(nome, { opacity: 0, x: 90 }, { opacity: 1, x: 0, duration: 2.4, ease: "power2.out" }, .3).to(Z, { fita: 1, duration: M.FITA[1] - M.FITA[0], ease: "power2.inOut" }, M.FITA[0]).fromTo(fita, { x: 110 }, { x: 0, duration: 2.6, ease: "power3.out" }, .45);
arrasta(cab, M.MENU, { y: -190 }); surge(olho, 1.8, { x: -16 }); surge(icones, M.ICONES, { scale: .5 }, .35, "back.out(1.6)"); surge(desc, M.DESC, { x: -16 }); surge(futuro, M.FUTURO, { x: -16 }); surge(selo, M.SELO, { scale: 0, rotation: -120 }, .7, "back.out(1.4)");
surge(x3, M.APOIO - .3, { y: 18 }); esp.forEach((e, i) => arrasta(e, M.CARTOES[i], { x: -780 })); arrasta(dir[0], M.DIRETORIA[0], { x: -780 }); arrasta(dir[1], M.DIRETORIA[1], { x: -420 }); arrasta(dir[2], M.DIRETORIA[2], { x: -780 });
tl.to(Z, { equipe: 1, duration: M.EQUIPE[1] - M.EQUIPE[0], ease: "power2.inOut" }, M.EQUIPE[0]); tl.to(Z, { fita2: 1, duration: 1.3, ease: "power2.inOut" }, M.EQUIPE[0] + .2); arrasta(chat, M.CHAT, { x: 640 }); surge(rod, M.RODAPE, { y: 24 }); tl.to({}, { duration: .01 }, DUR - .01);

// ── digitação ── cada letra do título real aparece no instante da sua tecla, com o cursor de texto na frente
const letras = await fetch("./telas/letras.json").then((r) => r.json()), cursor = document.createElement("i"); cursor.style.cssText = "position:absolute;width:5px;background:#111"; P.append(cursor);
const junta = (ps) => ps.flatMap((p, i) => (i ? [ps[i - 1].fim.at(-1), ...p.fim] : p.fim)), LINHAS = [
  [l1, M.L1, letras.titulo[0].fim, 1, 80, 60, 256, 60], [l2, M.L2, letras.titulo[1].fim, 1, 636, 622, 329, 60], [l3, M.L3, letras.titulo[2].fim, 1, 80, 60, 404, 60],
  [x1, M.X1, junta(letras.texto.slice(0, 3)), 1.2, 80, 40, 1064, 50], [x2, M.X2, junta(letras.texto.slice(3)), 1.2, 80, 40, 1126, 50]];
LINHAS.forEach(([, t, f], i) => { if (t.length !== f.length) console.error("linha", i, t.length, f.length); });
function digitacao(t) { let c = null; LINHAS.forEach(([e, ts, fim, k, x0, esq, y, h], i) => { const n = ts.filter((v) => v <= t).length, x = n ? 80 + fim[n - 1] * k : x0; e.style.clipPath = n >= ts.length ? "none" : n ? `inset(0 ${e.parentNode.offsetWidth - (x - esq) - 1}px 0 0)` : "inset(0 100% 0 0)"; if (t >= ts[0] - .12 && t < (LINHAS[i + 1] && i !== 2 ? LINHAS[i + 1][1][0] - .12 : ts.at(-1) + .4)) c = [x + 5, y, h]; }); cursor.style.display = c ? "" : "none"; if (c) Object.assign(cursor.style, { left: c[0] + "px", top: c[1] + "px", height: c[2] + "px" }); }

let ultimo = -1;
window.quadro = async (t) => {
  tl.seek(t, false); digitacao(t); eq.style.clipPath = `inset(0 0 ${100 - 100 * Z.equipe}% 0)`; const [x, y, s] = camera(t);
  const f = $("#folha"); f.style.transform = `translate(${540 - x * s}px,${960 - y * s}px) scale(${s})`;
  const m = Z.fita * 122 - 20; fita.style.maskImage = Z.fita >= 1 ? "none" : `linear-gradient(238deg,#000 ${m}%,transparent ${m + 18}%)`;
  const b = 98 * Z.fita2; fita2.style.maskImage = `linear-gradient(#000 ${b - 20}%,transparent ${b}%)`;
  // o giro do busto desacelera até parar na pose final
  const n = Math.round(169 * (1 - (1 - lim(t / 8.6)) ** 1.7)); if (n !== ultimo) { const i = new Image(); i.src = `./telas/landing/busto/${String(n).padStart(3, "0")}.webp`; await i.decode(); ctx.clearRect(0, 0, BW, BH); ctx.drawImage(i, 0, 0, BW, BH); ultimo = n; }
};
window.duracao = DUR;
if (!q.has("render")) { const e = () => { $("#filme").style.transform = `scale(${Math.min(innerWidth / 1080, innerHeight / 1920)})`; }; e(); addEventListener("resize", e); }
if (q.has("t") || q.has("render")) await quadro(+q.get("t") || 0); else { const t0 = performance.now(); (async function anda() { await quadro(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(anda); })(); }
window.pronto = true;
