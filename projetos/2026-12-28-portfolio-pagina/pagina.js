// A página completa do portfólio em uma folha de 1440 de largura, só com peças recortadas do site (capturar.ts). Medidas em px da página.
// ?k=0.3 muda a escala da folha no quadro
const $ = (s) => document.querySelector(s), P = $("#pagina"), q = new URLSearchParams(location.search), H = 4215;
const pos = Object.assign({}, ...(await Promise.all(["pecas", "detalhes"].map((f) => fetch(`./telas/${f}.json`).then((r) => r.json())))));
const bloco = (cls, x, y, w, h) => { const e = document.createElement("div"); e.className = "bloco " + cls; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; P.append(e); return e; };
const img = (pai, src, x, y, w) => { const e = new Image(); e.src = `./telas/${src}`; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px`; pai.append(e); return e; };
// x,y é onde fica o canto da caixa da peça (sem a folga do recorte)
const peca = (nome, x, y, k = 1) => { const p = pos[nome], c = p.caixa; return img(P, nome + ".png", x - (c.x - p.x) * k, y - (c.y - p.y) * k, p.w * k); };
P.style.height = H + "px"; const M = 72;
// abertura e virada para o claro: a folha dos projetos sobe por cima, como no site
img(P, "designer-1900.png", 0, 900, 1440); img(P, "heroi.png", 0, 0, 1440);
bloco("sobe", 0, 1560, 1440, 1200).style.background = "#0d0d0d";
peca("projetos-rotulo", M, 1630); peca("projetos-titulo", M, 1672); peca("projetos-intro", 1056, 1690);
["ambar", "hipocrates", "tiutiu", "pirate", "stickmind", "globalreuse"].forEach((id, i) => { const w = 416, x = M + (i % 3) * 440, y = 1852 + Math.floor(i / 3) * 420, h = Math.round((w * 1334) / 1800); img(bloco("mock", x, y, w, h), id + ".webp", 0, 0, w); peca("nome-" + id, x, y + h + 16, id === "hipocrates" ? .66 : .5); });
// manifesto, claro de novo
bloco("claro", 0, 2740, 1440, 510); peca("mf-rotulo", M, 2796); peca("mf-texto", M, 2846, .72); peca("mf-pe", M, 3190); 
// quem faz e o que faz
peca("retrato", M, 3322, .8); peca("ab-lede", 540, 3316, .86); [0, 1, 2, 3].forEach((n) => peca("sv-" + n, 540, 3464 + [0, 106, 196, 279][n], 828 / pos["sv-0"].caixa.w));
peca("ct-titulo", M, 3902, .78); peca("ct-botoes", 1368 - pos["ct-botoes"].caixa.w, 4102);
const k = +q.get("k") || 1330 / H, w = 1440 * k, x = (1080 - w) / 2, y = 36; $("#folha").style.transform = `translate(${x}px,${y}px) scale(${k})`;
Object.assign($("#moldura").style, { left: x - 9 + "px", top: y - 9 + "px", width: w + 18 + "px", height: H * k + 18 + "px" });
await document.fonts.load('500 17px "JetBrains Mono"'); await Promise.all([...document.images].map((i) => i.decode().catch(() => console.error("sem", i.src)))); window.pronto = true;
