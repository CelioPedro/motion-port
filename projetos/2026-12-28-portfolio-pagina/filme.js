// O portfólio se construindo com os efeitos do próprio site, em uma câmera só. O último quadro é a imagem aprovada (pagina.js).
// Função do tempo: await window.quadro(t). Com o servidor no ar: ?t=4 mostra um instante; sem ?t, toca em laço.
import gsap from "gsap";
import * as M from "./tempo.js";
const DUR = M.DUR, H = 4215, q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), P = $("#pagina"), lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), K = 1330 / H;
const [pecas, detalhes, letras] = await Promise.all(["pecas", "detalhes", "letras"].map((f) => fetch(`./telas/${f}.json`).then((r) => r.json()))), pos = { ...pecas, ...detalhes };
const bloco = (pai, x, y, w, h, fundo = "none") => { const e = document.createElement("div"); e.className = "bloco"; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${fundo}`; pai.append(e); return e; };
const img = (pai, src, x, y, w) => { const e = new Image(); e.src = `./telas/${src}`; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px`; pai.append(e); return e; };
const peca = (pai, nome, x, y, k = 1) => { const p = pos[nome], c = p.caixa; return img(pai, nome + ".png", x - (c.x - p.x) * k, y - (c.y - p.y) * k, p.w * k); };
// recorta um retângulo da peça já posicionada; o que está dentro sobe por trás do próprio recorte
const pedaco = (pai, nome, x, y, k, [l, t, w, h]) => { const d = document.createElement("div"), m = document.createElement("div"); d.className = "pedaco"; d.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`; d.append(m); pai.append(d); peca(m, nome, x - l, y - t, k); return m; };
const porLetra = (pai, nome, lista, x, y, k, sobra) => lista.map((c) => pedaco(pai, nome, x, y, k, [x + c.x * k, y + (c.y - sobra) * k, c.w * k, (c.h + sobra * 2) * k]));
const tela = (pai, x, y, w, h, W, A) => { const c = document.createElement("canvas"); c.width = W; c.height = A; c.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; pai.append(c); return c.getContext("2d"); };
const m = 72;

// ── montagem ── mesmas medidas de pagina.js
// continuação escura acima da abertura, enquanto a câmera está perto; some fora de quadro, antes do recuo
const teto = bloco($("#folha"), 0, -500, 1440, 501, "#141414"); teto.style.position = "absolute";
const heroi = tela(P, 0, 0, 1440, 900, 2880, 1800);
const claro = bloco(P, 0, 900, 1440, H - 900, "#ededed"), designer = img(claro, "designer-1900.png", 0, 0, 1440);
const folha = bloco(P, 0, 0, 1440, H), F = (e) => e; { const s = bloco(folha, 0, 1560, 1440, H - 1560, "#0d0d0d"); s.classList.add("sobe"); }
const rot = peca(folha, "projetos-rotulo", m, 1630), tit = porLetra(folha, "projetos-titulo", letras.projetos, m, 1672, 1, 6), intro = peca(folha, "projetos-intro", 1056, 1690);
const IDS = ["ambar", "hipocrates", "tiutiu", "pirate", "stickmind", "globalreuse"], mocks = IDS.map((id, i) => { const w = 416, h = Math.round((w * 1334) / 1800), x = m + (i % 3) * 440, y = 1852 + Math.floor(i / 3) * 420, b = bloco(folha, x, y, w, h, "#17171b"); b.classList.add("mock"); const c = pos["nome-" + id].caixa, k = id === "hipocrates" ? .66 : .5; return { id, b, ctx: tela(b, 0, 0, w, h, 832, 616), nome: pedaco(folha, "nome-" + id, x, y + h + 16, k, [x, y + h + 8, c.w * k + 6, c.h * k + 14]) }; });
bloco(folha, 0, 2740, 1440, 510, "#ededed"); const mr = peca(folha, "mf-rotulo", m, 2796), kM = .72;
const palavras = letras.manifesto.map((c) => pedaco(folha, "mf-texto", m, 2846, kM, [m + (c.x - 3) * kM, 2846 + (c.y + 9.2) * kM, (c.w + 6) * kM, 73.6 * kM])), mp = peca(folha, "mf-pe", m, 3190);
const ret = peca(folha, "retrato", m, 3322, .8), kS = 828 / pos["sv-0"].caixa.w, lede = [0, 1, 2].map((i) => { const h = (pos["ab-lede"].caixa.h * .86) / 3; return pedaco(folha, "ab-lede", 540, 3316, .86, [530, 3316 + i * h - (i ? 0 : 6), 640, h + (i ? 0 : 6) + (i === 2 ? 8 : 0)]); }), sv = [0, 106, 196, 279].map((y, n) => peca(folha, "sv-" + n, 540, 3464 + y, kS));
const ct = porLetra(folha, "ct-titulo", letras.contato, m, 3902, .78, 6), bt = peca(folha, "ct-botoes", 1368 - pos["ct-botoes"].caixa.w, 4102);
await document.fonts.load('500 17px "JetBrains Mono"'); await Promise.all([...document.images].map((i) => i.decode().catch(() => console.error("sem", i.src))));

// ── câmera ── um caminho só, sem paradas: [tempo, x, y, escala]
const CAM = M.CAM, camera = (t) => { const n = CAM.length - 1; if (t >= CAM[n][0]) return CAM[n].slice(1); let i = 0; while (t > CAM[i + 1][0]) i++; const a = CAM[i], b = CAM[i + 1], h = b[0] - a[0], x = (t - a[0]) / h, g = (v, w) => (w === 3 ? Math.log(v) : v);
  return [1, 2, 3].map((w) => { const v = (j) => g(CAM[j][w], w), inc = (j) => (j <= 0 || j >= n ? 0 : ((p, s) => (p * s <= 0 ? 0 : (2 * p * s) / (p + s)))((v(j) - v(j - 1)) / (CAM[j][0] - CAM[j - 1][0]), (v(j + 1) - v(j)) / (CAM[j + 1][0] - CAM[j][0]))), r = v(i) * (2 * x ** 3 - 3 * x * x + 1) + inc(i) * h * (x ** 3 - 2 * x * x + x) + v(i + 1) * (3 * x * x - 2 * x ** 3) + inc(i + 1) * h * (x ** 3 - x * x); return w === 3 ? Math.exp(r) : r; }); };

// ── construção ──
const Z = { r: 0, sombra: 0, mold: 0 }, tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
const sobe = (es, t, passo = .028, d = .9) => tl.fromTo(es, { yPercent: 112 }, { yPercent: 0, duration: d, stagger: passo }, t), surge = (e, t, de = { y: 18 }, d = .7) => tl.fromTo(e, { opacity: 0, ...de }, { opacity: 1, x: 0, y: 0, duration: d }, t);
tl.to(Z, { r: 3000, duration: M.CIRCULO[1] - M.CIRCULO[0], ease: "power1.in" }, M.CIRCULO[0]).fromTo(designer, { y: 70 }, { y: 0, duration: 1.7, ease: "power3.out" }, M.CIRCULO[0]);
tl.fromTo(folha, { y: 420 }, { y: 0, duration: M.FOLHA[1] - M.FOLHA[0], ease: "power2.inOut" }, M.FOLHA[0]);
surge(rot, M.PROJETOS - .1); tit.forEach((e, i) => sobe(e, M.L1[i], 0, .7)); surge(intro, M.PROJETOS + .3);
mocks.forEach((k, i) => { const t = M.MOCKS + i * M.PASSO; tl.fromTo(k.b, { clipPath: "inset(50% 50% 50% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .8 }, t); sobe(k.nome, t + .2, 0, .7); });
tl.fromTo(palavras, { opacity: .14 }, { opacity: 1, duration: .25, ease: "none", stagger: (M.PALAVRAS[1] - M.PALAVRAS[0] - .25) / (palavras.length - 1) }, M.PALAVRAS[0]); surge(mp, M.PALAVRAS[1] - .1, { y: 10 });
tl.fromTo(ret, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.inOut" }, M.RETRATO); sobe(lede, M.RETRATO + .25, .09); sv.forEach((e, i) => surge(e, M.SERVICOS + i * .11, { y: 34 }, .7));
ct.forEach((e, i) => sobe(e, M.L2[i], 0, .7)); surge(bt, M.BOTOES, { y: 16 }, .6);
tl.to(Z, { sombra: 1, duration: 1.2, ease: "none" }, M.CONTATO + .4).to(Z, { mold: 1, duration: M.MOLDURA[1] - M.MOLDURA[0], ease: "power3.inOut" }, M.MOLDURA[0]); tl.to({}, { duration: .01 }, DUR - .01);

const n3 = (v) => String(v).padStart(3, "0"), ler = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; }; let uh = -1; const ul = {};
window.quadro = async (t) => {
  tl.seek(t, false); const [x, y, s] = camera(t), X = (v) => 540 + (v - x) * s, Y = (v) => 960 + (v - y) * s;
  $("#folha").style.transform = `translate(${X(0)}px,${Y(0)}px) scale(${s})`; $("#folha").style.boxShadow = `0 110px 240px rgba(11,11,11,${.28 * Z.sombra})`;
  $("#luz").style.clipPath = Z.r >= 2999 ? "none" : `circle(${Z.r * s}px at ${X(556)}px ${Y(1250)}px)`; claro.style.clipPath = Z.r >= 2999 ? "none" : `circle(${Z.r}px at 556px 350px)`;
  const g = 9 + 90 * (1 - Z.mold), o = $("#moldura"); Object.assign(o.style, { opacity: lim(Z.mold * 4), left: X(0) - g + "px", top: Y(0) - g + "px", width: 1440 * s + g * 2 + "px", height: H * s + g * 2 + "px" }); o.lastElementChild.textContent = `1440 × ${Math.round(16652 * Z.mold)}`;
  teto.style.visibility = t < 5 ? "visible" : "hidden";
  // as telas dos projetos rolam e voltam: terminam no começo de cada site
  const f = Math.round(t * 30), h = (f + M.ANEL) % 400; if (Y(900) > 0 && h !== uh) { heroi.drawImage(await ler(`./telas/landing/heroi/${n3(h)}.jpg`), 0, 0, 2880, 1800); uh = h; }
  const j = Math.round(65 * (1 - Math.cos(Math.PI * 2 * lim((t - M.MOCKS) / (M.MOLDURA[1] - M.MOCKS))))); await Promise.all(mocks.map(async (k) => { if (ul[k.id] !== j) { k.ctx.drawImage(await ler(`./telas/landing/${k.id}/${n3(j)}.jpg`), 0, 0, 832, 616); ul[k.id] = j; } }));
};
window.duracao = DUR;
if (!q.has("render")) { const e = () => { $("#filme").style.transform = `scale(${Math.min(innerWidth / 1080, innerHeight / 1920)})`; }; e(); addEventListener("resize", e); }
if (q.has("t") || q.has("render")) await quadro(+q.get("t") || 0); else { const t0 = performance.now(); (async function anda() { await quadro(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(anda); })(); }
window.pronto = true;
