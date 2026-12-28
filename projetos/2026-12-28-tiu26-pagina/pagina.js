// A página completa do TIU 26 em uma folha de 1440 de largura, só com peças recortadas do site (capturar.ts). Medidas em px da página.
// ?fundo=escuro|rosa testa outro fundo; ?k=0.3 muda a escala da folha no quadro
const $ = (s) => document.querySelector(s), P = $("#pagina"), q = new URLSearchParams(location.search), H = 4960;
const pos = Object.assign({}, ...(await Promise.all(["topo", "lista", "servicos", "fim"].map((f) => fetch(`./telas/${f}.json`).then((r) => r.json())))));
const bloco = (cls, x, y, w, h) => { const e = document.createElement("div"); e.className = "bloco " + cls; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; P.append(e); return e; };
const img = (pai, src, x, y, w) => { const e = new Image(); e.src = `./telas/${src}`; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px`; pai.append(e); return e; };
// x,y é onde fica o canto da caixa da peça (sem a folga do recorte)
const peca = (nome, x, y, k = 1, pai = P) => { const p = pos[nome], c = p.caixa; return img(pai, nome + ".png", x - (c.x - p.x) * k, y - (c.y - p.y) * k, p.w * k); };
P.style.height = H + "px"; const M = 40;
img(P, "heroi.png", 0, 0, 1440);
peca("sobre", 1440 * .15, 1375, .7);
// produtos: título à esquerda, os seis à direita
const kP = .58, w = 453 * kP, x0 = 1440 - M - w * 3 - 36; peca("produtos-rotulo", M, 1990); peca("produtos-titulo", M, 2036, .92); peca("continua", M, 2640, .66);
for (let n = 0; n < 6; n++) peca("produto-" + n, x0 + (n % 3) * (w + 18), 1990 + Math.floor(n / 3) * (689 * kP + 26), kP);
// serviços: a guia sai da borda direita e termina no gato
const kS = .66, xS = 1440 - 1440 * kS, yS = 2860; peca("servicos-rotulo", M, 2910); peca("servicos-titulo", M, 2956, .92); img(P, "servicos.png", xS, yS, 1440 * kS);
peca("faq-titulo", M, 3590, .92); peca("gato", M - 10, 3868, .76);
// rodapé: o meio vazio foi encurtado
const r = bloco("rodape", 0, H - 770, 1440, 770); img(r, "footer-texture.svg", 0, 0, 1440); peca("rodape-topo", 20, 24, 1, r); img(r, "rodape-marca.png", 0, -130, 1440);
const f = q.get("fundo"); if (f) $("#quadro").classList.add(f);
const k = +q.get("k") || 1360 / H, L = 1440 * k; $("#folha").style.transform = `translate(${(1080 - L) / 2}px,40px) scale(${k})`;
await Promise.all([...document.images].map((i) => i.decode().catch(() => console.error("sem", i.src)))); window.pronto = true;
