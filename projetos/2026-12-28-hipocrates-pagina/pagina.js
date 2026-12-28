// A página do Hipócrates aberta de cima a baixo. Medidas em px do site (1440 de largura); as peças são recortes reais de telas/.
// ?pagina: só a página · ?quadro=a|b: composição 1080×1440
const q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s);
const pos = Object.assign({}, ...(await Promise.all(["pecas", "busto", "janelas", "titulo"].map((f) => fetch(`./telas/${f}.json`).then((r) => r.json())))));
const img = (pai, src, x, y, w, extra = {}) => { const e = new Image(); e.src = `./telas/${src}`; Object.assign(e.style, { left: x + "px", top: y + "px", width: w + "px" }, extra); pai.append(e); return e; };
// posiciona pela caixa útil da peça (sem a folga da sombra); k é a escala
const peca = (pai, nome, x, y, k = 1, extra) => { const p = pos[nome], c = p.caixa; return img(pai, nome + ".png", x - (c.x - p.x) * k, y - (c.y - p.y) * k, p.w * k, extra); };
const vidro = (pai, nome, x, y, k, raio) => { const c = pos[nome].caixa, d = document.createElement("div"); d.className = "vidro"; Object.assign(d.style, { left: x + "px", top: y + "px", width: c.w * k + "px", height: c.h * k + "px", borderRadius: raio * k + "px" }); pai.append(d); return peca(pai, nome, x, y, k); };
const P = $("#pagina");
// abertura
peca(P, "brilho", 704, 40, 1); peca(P, "fundo-nome", 0, pos["fundo-nome"].caixa.y, 1); img(P, "fita.webp", 40, -132, 1400);
// história: um busto só, ao lado das três cenas que no site trocam no mesmo lugar
img(P, "busto0.png", 590, 190, 720 * 1.2); peca(P, "cabecalho", 80, 28); peca(P, "titulo", 80, 150); peca(P, "selo", 80, 560);
const K = 1.2; peca(P, "texto", 80, 1010, K); peca(P, "especialidades", 80, 1425, K); peca(P, "diretoria", 80, 1980, K);
// equipe, conversa e rodapé
img(P, "fita2.png", 160, 2500, 1280, { maskImage: "linear-gradient(#000 78%, transparent 98%)" }); peca(P, "equipe", 80, 2460, 1.12);
if (!q.has("semchat")) vidro(P, "jan-chat", 870, 2490, 0.98, 28);
peca(P, "rodape", 80, 3385);
if (q.has("pagina")) { document.body.style.overflow = "visible"; $("#quadro").replaceWith(P); P.style.borderRadius = 0; }
else { const v = q.get("quadro") || "a", h = 1360, k = h / 3490, w = 1440 * k, x = v === "a" ? (1080 - w) / 2 : 44; Object.assign($("#folha").style, { left: x + "px", top: "40px", transform: `scale(${k})`, boxShadow: "0 60px 200px rgba(0,0,0,.6)", borderRadius: "44px" });
  if (v === "b") { vidro($("#soltas"), "jan-especialidades", 590, 90, 0.5, 32); vidro($("#soltas"), "jan-chat", 690, 640, 0.64, 28); } }
await Promise.all([...document.images].map((i) => i.decode().catch(() => console.error("sem", i.src)))); window.pronto = true;
