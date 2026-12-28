// A página do TIU 26 se construindo com as ilustrações do próprio site. O último quadro é a imagem aprovada (pagina.js).
// Função do tempo: await window.quadro(t). Com o servidor no ar: ?t=4 mostra um instante; sem ?t, toca em laço.
import gsap from "gsap";
import * as M from "./tempo.js";
const DUR = M.DUR, H = 4960, q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), P = $("#pagina"), lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const js = (f) => fetch(`./telas/${f}.json`).then((r) => r.json()), [topo, partes, lista, servicos, soltos, fim, letras, vias] = await Promise.all(["topo", "partes", "lista", "servicos", "soltos", "fim", "letras", "caminhos"].map(js)), pos = { ...topo, ...lista, ...servicos, ...fim, ...soltos, ...partes };
const bloco = (pai, x, y, w, h, fundo = "none") => { const e = document.createElement("div"); e.className = "bloco"; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${fundo}`; pai.append(e); return e; };
const img = (pai, src, x, y, w) => { const e = new Image(); e.src = `./telas/${src}`; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px`; pai.append(e); return e; };
const peca = (pai, nome, x, y, k = 1) => { const p = pos[nome], c = p.caixa; return img(pai, nome + ".png", x - (c.x - p.x) * k, y - (c.y - p.y) * k, p.w * k); };
const pedaco = (pai, nome, x, y, k, [l, t, w, h]) => { const d = document.createElement("div"), m = document.createElement("div"); d.className = "pedaco"; d.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`; d.append(m); pai.append(d); peca(m, nome, x - l, y - t, k); return m; };
const svg = (pai, x, y, w, vb, dentro) => { const h = document.createElement("div"); h.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" style="left:${x}px;top:${y}px;width:${w}px;height:${(w * vb.split(" ")[3]) / vb.split(" ")[2]}px">${dentro}</svg>`; const s = h.firstChild; pai.append(s); return s; };
// letras de um título em linhas de 85 px, cada uma recortada na própria coluna
const porLetra = (nome, lista, x, y, k) => lista.map((c) => { const l = Math.round((c.y + 8) / 85), cima = l ? 0 : 22; return pedaco(P, nome, x, y, k, [x + (c.x - 1) * k, y + (l * 85 - cima) * k, (c.w + 2) * k, (85 + cima) * k]); });
const m = 40;

// ── montagem ── mesmas medidas de pagina.js
const teto = bloco($("#folha"), 0, -700, 1440, 701, "#fae3e2"); teto.style.position = "absolute";
const heroi = bloco(P, 0, 0, 1440, 1343); heroi.id = "heroi"; heroi.style.background = "";
const alcas = [["alcaE", "alca-e"], ["alcaD", "alca-d"]].map(([v, n]) => { const c = v === "alcaE" ? { x: -60, y: 208, w: 200 } : { x: 1245, y: 129, w: 300 }, [, , a, b] = vias[v].viewBox.split(" "), w = Math.min(c.w, ((v === "alcaE" ? 523 : 413) * a) / b), s = svg(heroi, c.x + (c.w - w) / 2, c.y, w, vias[v].viewBox, `<path d="${vias[v].d}" stroke="#FF5400" stroke-linecap="round" stroke-linejoin="round"/>`); return s.firstChild; });
const casal = document.createElement("canvas"); casal.width = 1920; casal.height = 853; casal.style.cssText = "left:0;top:333px;width:1440px;height:640px"; heroi.append(casal); const cc = casal.getContext("2d");
const cH = pos.h1.caixa, h1 = [0, 1].map((i) => pedaco(heroi, "h1", cH.x, cH.y, 1, [cH.x - 20, cH.y + i * cH.h / 2 - (i ? 0 : 8), cH.w + 40, cH.h / 2 + (i ? 12 : 8)]));
const pils = ["two", "one", "three"].map((n) => peca(heroi, "pil-" + n, pos["pil-" + n].caixa.x, pos["pil-" + n].caixa.y)), menu = peca(heroi, "menu", 0, 0);
const un = "BANHO, TOSA E CAFUNÉ \u00a0•\u00a0 VETERINÁRIO DE CONFIANÇA \u00a0•\u00a0 ", fita = svg(heroi, 0, 973, 1440, "0 0 1440 370", `<defs><path id="curva" d="${vias.faixa} L 5000 507"/><mask id="mfita" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1900" height="800"><path d="${vias.faixa}" stroke="#fff" stroke-width="152" stroke-linecap="round"/></mask></defs><path d="${vias.faixa}" stroke="#FF5400" stroke-width="154" stroke-linecap="round"/><g mask="url(#mfita)"><text fill="#fff" font-size="80" font-weight="800" dominant-baseline="central" style="font-family:Nichrome,Arial;letter-spacing:.04em"><textPath href="#curva" dominant-baseline="central"><tspan dominant-baseline="central">${un}</tspan><tspan dominant-baseline="central">${un}</tspan><tspan dominant-baseline="central">${un}</tspan></textPath></text></g>`);
const kA = .7, xA = 1440 * .15, yA = 1375, cA = pos["sobre-escuro"].caixa, fatia = (nome, [x, y, w, h]) => pedaco(P, nome, xA, yA, kA, [xA + x * kA, yA + y * kA, w * kA, h * kA]);
const sobreRot = fatia("sobre-escuro", [600, 0, 240, 30]), clara = peca(P, "sobre-claro", xA, yA, kA), claras = letras.palavras.map((c) => fatia("sobre-claro", [c.x - 6, c.y, c.w + 12, c.h])), escuras = letras.palavras.map((c) => fatia("sobre-escuro", [c.x - 6, c.y, c.w + 12, c.h])); clara.remove();
const spils = ["second", "first", "third"].map((n) => { const c = pos["spil-" + n].caixa; return peca(P, "spil-" + n, xA + c.x * kA, yA + (c.y - cA.y) * kA, kA); });
const kP = .58, w = 453 * kP, x0 = 1440 - m - w * 3 - 36, pRot = peca(P, "produtos-rotulo", m, 1990), pTit = porLetra("produtos-titulo", letras.produtos, m, 2036, .92), frase = peca(P, "continua", m, 2640, .66), cartoes = [0, 1, 2, 3, 4, 5].map((n) => peca(P, "produto-" + n, x0 + (n % 3) * (w + 18), 1990 + Math.floor(n / 3) * (689 * kP + 26), kP));
const kS = .66, xS = 1440 - 1440 * kS, yS = 2860 + 66 * kS, sRot = peca(P, "servicos-rotulo", m, 2910), sTit = porLetra("servicos-titulo", letras.servicos, m, 2956, .92);
const guia = svg(P, xS + 3 * kS, yS + 3 * kS, 1434 * kS, vias.guia.viewBox, `<path d="${vias.guia.d}" stroke="#FF5400" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`).firstChild, DENTRO = { "nome-0": 16, "icone-0": 12, "balao-0": 82 }, solta = (n) => { const c = pos[n].caixa; return peca(P, n, xS + (c.x - (DENTRO[n] || 0)) * kS, yS + c.y * kS, kS); }, tomadas = [solta("tomada-a"), solta("tomada-b")];
const nomes = [0, 1, 2, 3, 4, 5, 6].map((n) => solta("nome-" + n)), icones = nomes.map((_, n) => solta("icone-" + n)), baloes = nomes.map((_, n) => solta("balao-" + n));
const cF = pos["faq-titulo"].caixa, faq = [0, 1, 2].map((i) => pedaco(P, "faq-titulo", m, 3590, .92, [m - 8, 3590 + (i * 85 - (i ? 0 : 8)) * .92, 520 * .92, (85 + (i ? 0 : 8) + (i === 2 ? 10 : 0)) * .92])), gato = peca(P, "gato", m - 10, 3868, .76);
const rod = bloco(P, 0, H - 770, 1440, 770, "#ff5400"); rod.style.overflow = "hidden"; img(rod, "footer-texture.svg", 0, 0, 1440); const rt = peca(rod, "rodape-topo", 20, 24), rm = img(rod, "rodape-marca.png", 0, -130, 1440);
img($("#fundo"), "textura-solta.svg", 0, 0, 2732);
await document.fonts.load("800 80px Nichrome"); await Promise.all([...document.images].map((i) => i.decode().catch(() => console.error("sem", i.src))));

const CAM = M.CAM, camera = (t) => { const n = CAM.length - 1; if (t >= CAM[n][0]) return CAM[n].slice(1); let i = 0; while (t > CAM[i + 1][0]) i++; const a = CAM[i], b = CAM[i + 1], h = b[0] - a[0], x = (t - a[0]) / h, g = (v, w) => (w === 3 ? Math.log(v) : v);
  return [1, 2, 3].map((w) => { const v = (j) => g(CAM[j][w], w), inc = (j) => (j <= 0 || j >= n ? 0 : ((p, s) => (p * s <= 0 ? 0 : (2 * p * s) / (p + s)))((v(j) - v(j - 1)) / (CAM[j][0] - CAM[j - 1][0]), (v(j + 1) - v(j)) / (CAM[j + 1][0] - CAM[j][0]))), r = v(i) * (2 * x ** 3 - 3 * x * x + 1) + inc(i) * h * (x ** 3 - 2 * x * x + x) + v(i + 1) * (3 * x * x - 2 * x ** 3) + inc(i + 1) * h * (x ** 3 - x * x); return w === 3 ? Math.exp(r) : r; }); };

// ── construção ── mesmos efeitos do site: linha com salto, pílula que estala, fita e guia que se desenham
const Z = { fita: 0, guia: 0, sombra: 0 }, tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
const sobe = (es, t, passo = .028, d = .9, ease = "expo.out") => tl.fromTo(es, { yPercent: 112 }, { yPercent: 0, duration: d, stagger: passo, ease }, t), surge = (e, t, de = { y: 18 }, d = .6) => tl.fromTo(e, { opacity: 0, ...de }, { opacity: 1, x: 0, y: 0, duration: d }, t);
const estala = (e, t, giro = 0, d = .45) => { tl.fromTo(e, { scale: .3, rotation: giro }, { scale: 1, rotation: 0, duration: d, ease: "back.out(2.4)" }, t).fromTo(e, { opacity: 0 }, { opacity: 1, duration: .08, ease: "none" }, t); };
const risca = (p, t, d, ease = "power2.out") => { const L = p.getTotalLength(); p.style.strokeDasharray = `${L} ${L + 60}`; tl.fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: d, ease }, t); return L; };
sobe(h1, M.TITULO, .13, .8, "back.out(1.3)"); pils.forEach((e, i) => estala(e, M.PILULAS[i])); alcas.forEach((p, i) => { risca(p, M.LACOS[i], 1.1); tl.fromTo(p, { attr: { "stroke-width": 0 } }, { attr: { "stroke-width": 30 }, duration: .7, ease: "power2.out" }, M.LACOS[i]); }); surge(menu, M.MENU, { y: -14 });
tl.to(Z, { fita: 1, duration: M.FAIXA[1] - M.FAIXA[0], ease: "power2.inOut" }, M.FAIXA[0]);
const nP = escuras.length, passoP = (M.PALAVRAS[1] - M.PALAVRAS[0] - .22) / (nP - 1); surge(sobreRot, M.PALAVRAS[0] - .5, { y: 10 }); tl.fromTo(claras, { opacity: 0 }, { opacity: 1, duration: .4, ease: "none", stagger: .012 }, M.PALAVRAS[0] - .55);
tl.fromTo(escuras, { opacity: 0 }, { opacity: 1, duration: .22, ease: "none", stagger: passoP }, M.PALAVRAS[0]).to(claras, { opacity: 0, duration: .22, ease: "none", stagger: passoP }, M.PALAVRAS[0] + .14); spils.forEach((e, i) => estala(e, M.SPILS[i]));
surge(pRot, M.PRODUTOS - .1, { y: 12 }); pTit.forEach((e, i) => sobe(e, M.L1[i], 0, .45)); cartoes.forEach((e, i) => { const t = M.CARTAO + i * M.PASSO; tl.fromTo(e, { x: 1000 - (i % 3) * 120, rotation: 7 }, { x: 0, rotation: 0, duration: .8, ease: "power4.out" }, t); }); surge(frase, M.FRASE, { y: 26 });
surge(sRot, M.SERVICOS - .1, { y: 12 }); sTit.forEach((e, i) => sobe(e, M.L2[i], 0, .45)); nomes.forEach((e, i) => surge(e, M.NOMES + i * .13, { x: 40 }, .6));
estala(tomadas[0], M.GUIA[0] - .2); const Lg = risca(guia, M.GUIA[0], M.GUIA[1] - M.GUIA[0], "sine.inOut"), esc = 1434 / 1616; estala(tomadas[1], M.GUIA[1] - .06);
// cada serviço acende quando a ponta da guia passa por ele
window.acende = icones.map((_, n) => { const c = pos["icone-" + n].caixa, X = (c.x + c.w / 2 - 3) / esc, Y = (c.y + c.h / 2 - 3) / esc; let b = [1e9, 0]; for (let i = 0; i <= 1500; i++) { const p = guia.getPointAtLength((Lg * i) / 1500), d = Math.hypot(p.x - X, p.y - Y); if (d < b[0]) b = [d, i / 1500]; } return +(M.GUIA[0] + (Math.acos(1 - 2 * b[1]) / Math.PI) * (M.GUIA[1] - M.GUIA[0])).toFixed(3); });
icones.forEach((e, i) => { estala(e, window.acende[i], -20); estala(baloes[i], window.acende[i] + .12, 5); });
sobe(faq, M.FAQ, .1, .8); tl.fromTo(gato, { opacity: 0, y: 60, scale: .9 }, { opacity: 1, y: 0, scale: 1, duration: .6, ease: "back.out(1.6)" }, M.GATO).fromTo(gato, { opacity: 0 }, { opacity: 1, duration: .1 }, M.GATO);
tl.fromTo(rod, { y: 790 }, { y: 0, duration: M.RODAPE[1] - M.RODAPE[0], ease: "power3.out" }, M.RODAPE[0]); tl.fromTo(rm, { y: 520 }, { y: 0, duration: .95, ease: "power4.out" }, M.MARCA); surge(rt, M.MARCA + .1, { y: 24 });
tl.to(Z, { sombra: 1, duration: 1, ease: "none" }, M.RECUO[0]); tl.to({}, { duration: .01 }, DUR - .01);

// passo cheio e chegada suave, na velocidade do pé apoiado, para o casal não patinar
const [V, T0, T1] = M.PASSOS, D = T1 - T0, andou = (t) => (t < T0 ? V * t : V * T0 + V * D * ((x) => x - x ** 3 + x ** 4 / 2)(lim((t - T0) / D))), TOTAL = andou(9);
const quadros = await Promise.all(Array.from({ length: 143 }, async (_, i) => { const e = new Image(); e.src = `./telas/landing/casal/${String(i).padStart(3, "0")}.jpg`; await e.decode(); return e; }));
const [pf, pm] = [fita.querySelector("svg>path"), fita.querySelector("mask path")], Lf = pf.getTotalLength(), tp = fita.querySelector("textPath"), Lu = fita.querySelector("tspan").getComputedTextLength(), FITA_FIM = +(q.get("fita") || 567);
window.quadro = async (t) => {
  tl.seek(t, false); const [x, y, s] = camera(t), X = (v) => 540 + (v - x) * s, Y = (v) => 960 + (v - y) * s;
  $("#folha").style.transform = `translate(${X(0)}px,${Y(0)}px) scale(${s})`; $("#folha").style.boxShadow = `0 110px 240px rgba(70,15,0,${.42 * Z.sombra})`; teto.style.visibility = t < 6 ? "visible" : "hidden";
  const f = Math.round(t * 30), i = (((M.CASAL_FIM - Math.round(DUR * 30) + 1 + f) % 143) + 143) % 143; cc.drawImage(quadros[i], 0, 0); casal.style.transform = `translateX(${andou(t) - TOTAL}px)`;
  for (const p of [pf, pm]) { p.style.strokeDasharray = `0 ${(1 - Z.fita) * (Lf + 200)} ${Lf + 200} 0`; p.style.visibility = Z.fita > 0 ? "visible" : "hidden"; }
  tp.setAttribute("startOffset", -((((FITA_FIM - (DUR - t) * 75) % Lu) + Lu) % Lu));
};
window.duracao = DUR;
if (!q.has("render")) { const e = () => { $("#filme").style.transform = `scale(${Math.min(innerWidth / 1080, innerHeight / 1920)})`; }; e(); addEventListener("resize", e); }
if (q.has("t") || q.has("render")) await quadro(+q.get("t") || 0); else { const t0 = performance.now(); (async function anda() { await quadro(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(anda); })(); }
window.pronto = true;
