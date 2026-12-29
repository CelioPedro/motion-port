// O filme inteiro é função do tempo: window.quadro(t) desenha o segundo t sempre igual.
// Abra com o servidor no ar (npm run dev). ?t=8.2 mostra um instante; sem ?t, toca em laço.
import gsap from "gsap"; import { CustomEase } from "gsap/CustomEase";
import { criarMundo } from "./mundo.js"; import { estudio, imagem } from "/templates/estudio.js";
import * as M from "./tempo.js";
gsap.registerPlugin(CustomEase); CustomEase.create("casa", "0.16,1,0.3,1"); CustomEase.create("corte", "0.7,0,0.2,1");
const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search), ss = +q.get("ss") || 1, W = 1080, H = 1920;
const lim = (x) => Math.min(1, Math.max(0, x)), fase = (t, [a, b]) => lim((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const corte = gsap.parseEase("corte"), casa = gsap.parseEase("casa"), io = gsap.parseEase("sine.inOut"), io2 = gsap.parseEase("power2.inOut");

// ── peças ──
const D = await fetch("./telas/telas.json").then((r) => r.json());
const [mundo, est, cicloFim, formTopo, form0, formFim, ...estados] = await Promise.all([criarMundo($("#mundo"), "./telas/ciclo", { ss }), estudio($("#c"), ss),
  ...["ciclo-fim", "form-topo", "form-0", "form-fim", ...D.estados.map((_, i) => "form-" + String(i + 1).padStart(2, "0"))].map((n) => imagem(`./telas/${n}.png`))]);
mundo.resize(W, H, true);

// ── 1 · o jargão: palavras tiradas do próprio site, em faixas que cobrem a pergunta de baixo para cima ──
const JARGAO = ["ITAD  MTR  CDF  R2v3  PNRS", "metais ferrosos e não ferrosos", "descaracterização segura", "SIGOR  CETESB  CONAMA  IBAMA", "matéria-prima secundária", "conforme a PNRS e o R2v3", "logística reversa  ITAD", "destinação documentada e rastreável", "MTR  CDF  LGPD  ITAD"];
const COR = ["clara", "escura", "verde", "clara", "escura", "clara", "verde", "escura", "clara"];
const faixas = JARGAO.map((txt, i) => { const e = document.createElement("div"); e.className = "faixa " + COR[i]; const s = document.createElement("span"); s.textContent = txt.replace(/ {2}/g, "\u2003"); e.append(s); $("#faixas").append(e); return { e, s, ang: i % 2 ? 2.6 : -2.6, lado: i % 2 ? 1 : -1, y: 1700 - i * 222 }; });

// ── 2 · as oito etapas, uma palavra cada ──
const PALAVRAS = ["Busca.", "Separa.", "Testa.", "Revende.", "Desmonta.", "Derrete.", "Vira matéria-prima.", "Vira produto novo."];
const palavras = PALAVRAS.map((p) => { const h = document.createElement("h1"); h.innerHTML = p.replace(/^Vira /, "Vira<br>"); if (p.length > 12) h.className = "longa"; $("#palavras").append(h); return h; });
const ticks = PALAVRAS.map((_, i) => { const d = document.createElement("div"); d.innerHTML = `<u><s></s></u>0${i + 1}`; $("#passos").append(d); return d; });

// quadro do caminho da câmera (0 a 321) em função do tempo; anda devagar na estação e depressa entre elas
const PASSO = 36, CENTRO = (i) => 35 + i * PASSO;
function caminho(t) {
  const a = M.ESTACAO[0]; if (t < a - 0.5) return 30 * fase(t, M.MERGULHO); if (t < a) return CENTRO(0) - 10 * (a - t);
  for (let i = 0; i < 7; i++) { const x = (t - M.ESTACAO[i]) / M.TRECHOS[i]; if (x < 1) return CENTRO(i) + PASSO * (x - (0.62 * Math.sin(2 * Math.PI * x)) / (2 * Math.PI)); }
  return t < M.RECUO[0] ? CENTRO(7) + 10 * (t - M.ESTACAO[7]) : mix(292, 321, fase(t, M.RECUO));
}

// ── textos ──
const tl = gsap.timeline({ paused: true, defaults: { ease: "casa", duration: 0.8 } });
const entra = (s, t) => tl.set(s, { autoAlpha: 1 }, t).fromTo(`${s} .l i`, { yPercent: 118 }, { yPercent: 0, stagger: 0.07 }, t);
const sai = (s, t) => tl.to(`${s} .l i`, { yPercent: -118, duration: 0.35, ease: "power3.in", stagger: 0.03 }, t).set(s, { autoAlpha: 0 }, t + 0.45);
for (const s of ["#visse", "#oito", "#site", "#pede", "#fim"]) tl.set(s, { autoAlpha: 0 }, 0);
entra("#visse", M.VISSE); sai("#visse", M.MERGULHO[0] - 0.05);
entra("#oito", M.OITO); sai("#oito", M.FONE[0] - 0.05); entra("#site", M.SITE); sai("#site", M.PEDE - 0.4); entra("#pede", M.PEDE); sai("#pede", M.FECHO - 0.3);
entra("#fim", M.FECHO + 0.1); tl.fromTo("#ass", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7 }, M.FECHO + 0.9);
tl.fromTo("#nota", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "none" }, M.PEDE).to("#nota", { opacity: 0, duration: 0.2, ease: "none" }, M.FECHO - 0.3);
tl.to({}, { duration: 0.01 }, M.DUR);

// ── 3 · o mundo encolhe e está dentro do site, no celular ──
const TW = 1170, TH = 2532, E = 3; // tela do aparelho em pixels; o site tem 390 × 844 a 3×
est.mac.por({ on: 0 }); const BARRA = 150, S = 120; // faixa do relógio do aparelho, onde o site não entra; quanto o anel desce no quadro aberto
const meio = (BARRA + (D.media.y + D.media.h / 2) * E) / TH; // altura do centro do 3D na tela do site
est.fone.por({ on: 1, u: 0.5, v: 0.5, px: 540, py: 960, s: 1, rx: 0, ry: 0, rz: 0 }); const larg = est.fone.ponto(1, 0.5)[0] - est.fone.ponto(0, 0.5)[0], CHEIO = W / larg;
function telaFone(t) {
  est.fone.tela((x) => {
    x.fillStyle = "#000"; x.fillRect(0, 0, TW, TH);
    const r = corte(fase(t, M.ROLA));
    if (r < 1) { const y = -r * TH, h = (TW / W) * H; x.save(); x.translate(0, y); x.drawImage($("#mundo"), 0, meio * TH - h / 2 - (S * TW) / W, TW, h); x.globalAlpha = lim((t - M.FONE[0] - 0.1) / 0.55); x.drawImage(cicloFim, 0, BARRA, TW, TH); x.restore(); }
    if (r > 0) { x.save(); x.translate(0, (1 - r) * TH + BARRA);
      const d = D.rola * E * io2(fase(t, [M.ROLA[1] - 0.12, M.DIGITA + 0.25]));
      if (d < D.rola * E - 1) { x.drawImage(formTopo, 0, -d, TW, TH); if (d > 0) x.drawImage(form0, 0, TH - d, TW, d, 0, TH - d, TW, d); x.drawImage(formTopo, 0, 0, TW, 205, 0, 0, TW, 205); }
      else { x.drawImage(form0, 0, 0, TW, TH); const n = estado(t); if (n >= 0) D.estados[n] === "feito" ? x.drawImage(formFim, 0, 0, TW, TH) : x.drawImage(estados[n], D.painel.x * E, D.painel.y * E); }
      x.restore(); }
    x.globalAlpha = lim((t - M.FONE[0] - 0.1) / 0.55); x.fillStyle = "#050505"; x.fillRect(0, 0, TW, BARRA + (t > M.ROLA[1] ? 58 : 0)); x.globalAlpha = 1; x.translate(0, BARRA);
    dedo(x, t, M.CONT, 285, 425); dedo(x, t, M.ENVIA, D.botao.x, D.botao.y);
  });
}
function estado(t) { // qual recorte do formulário está na tela
  const N = 19; if (t < M.DIGITA) return -1; if (t < M.CONT) { const k = Math.floor((t - M.DIGITA) / M.TECLA); return k < N ? k : Math.min(N + 1, N + (t > M.DIGITA + N * M.TECLA + 0.12 ? 1 : 0)); }
  const i = D.estados.indexOf("passo2"); if (t < M.ENVIA) return i + M.CAMPOS.filter((c) => t >= c).length; return D.estados.indexOf("feito");
}
function dedo(x, t, t0, px, py) { const a = lim((t - t0 + 0.35) / 0.15) * lim((t0 + 0.3 - t) / 0.12); if (a <= 0) return; const c = casa(lim((t - t0 + 0.4) / 0.38)), p = lim(1 - Math.abs(t - t0) / 0.1);
  x.globalAlpha = a; x.beginPath(); x.arc((px + 60 * (1 - c)) * E, (py + 120 * (1 - c)) * E, 74 - 18 * p, 0, 7); x.fillStyle = `rgba(11,11,11,${0.28 + 0.3 * p})`; x.fill(); x.lineWidth = 7; x.strokeStyle = "#fff"; x.stroke(); x.globalAlpha = 1; }

await document.fonts.ready; await Promise.all(["900 80px Satoshi", "500 40px Satoshi", "500 28px JB"].map((f) => document.fonts.load(f)));
window.quadro = (t) => {
  tl.seek(t, false);
  // faixas
  const cobre = t < M.SAI + 1; $("#faixas").style.display = cobre ? "block" : "none"; $("#pergunta").style.visibility = t < M.SAI ? "visible" : "hidden";
  if (cobre) faixas.forEach((b, i) => { const k = casa(fase(t, [M.FAIXAS[i], M.FAIXAS[i] + 0.55])), s = io2(fase(t, [M.SAI + i * 0.045, M.SAI + i * 0.045 + 0.5]));
    b.e.style.visibility = t >= M.FAIXAS[i] && s < 1 ? "visible" : "hidden"; b.e.style.transform = `translate(${b.lado * 1640 * (1 - k) - b.lado * 1640 * s}px,${b.y}px) rotate(${b.ang}deg)`; b.s.style.transform = `translateX(${120 - b.lado * -40 * (t - M.FAIXAS[i])}px)`; });
  // mundo
  const fim = t >= M.FECHO - 0.25, noFone = t >= M.FONE[0] && !fim, temMundo = t >= M.SAI && t < M.ROLA[1] || fim;
  const f = fim ? 0 : caminho(t), topo = fim ? 1 : 1 - io2(fase(t, M.DESCE)), acesa = fim ? 0 : io(fase(t, M.LUZ));
  $("#mundo").style.visibility = temMundo && !noFone ? "visible" : "hidden";
  if (temMundo) mundo.render(f, t, { topo, acesa, dist: fim ? 14 : mix(14, 12.5, fase(t, [M.SAI, M.DESCE[0]])), perto: 1.12, baixa: fim ? 640 + 90 * (1 - casa(fase(t, [M.FECHO - 0.25, M.FECHO + 0.9]))) : t < M.ESTACAO[0] ? mix(mix(S, 250, topo), 230, io2(fase(t, M.MERGULHO))) : mix(230, S, io2(fase(t, M.RECUO))) });
  $("#mundo").style.transform = "none"; $("#mundo").style.opacity = fim ? casa(fase(t, [M.FECHO - 0.25, M.FECHO + 0.6])) : 1; $("#c").style.opacity = 1;
  $("#sombra").style.opacity = lim((t - M.LUZ[0]) / 0.6) * lim((M.FONE[0] + 0.2 - t) / 0.2);
  // etapas: a palavra anda junto com a esteira
  const ativo = t > M.MERGULHO[0] && t < M.RECUO[1];
  palavras.forEach((h, i) => { const d = (f - CENTRO(i)) / PASSO, a = Math.abs(d), s = Math.sign(d), x = -s * 1500 * io2(lim((a - 0.27) / 0.42)) - 70 * d; const v = ativo && a < 0.72; h.style.visibility = v ? "visible" : "hidden"; if (v) h.style.transform = `translateX(${x}px)`; });
  const ps = $("#passos").style; ps.opacity = lim((t - M.MERGULHO[0] - 0.5) / 0.4) * lim((M.RECUO[0] + 0.5 - t) / 0.3);
  ticks.forEach((d, i) => { const k = lim((f - CENTRO(i) + 6) / 30); d.querySelector("s").style.transform = `scaleX(${k})`; d.style.color = k > 0 && (i === 7 || f < CENTRO(i + 1) - 6) ? "#ededed" : "#6b6b6b"; });
  // celular
  $("#c").style.visibility = noFone || (t >= M.FONE[0] && t < M.FECHO + 0.4) ? "visible" : "hidden";
  if (t >= M.FONE[0] && t < M.FECHO + 0.4) {
    const k = corte(fase(t, M.FONE)), g = io2(fase(t, [M.FONE[0] + 0.4, M.FONE[1] + 0.2])), z = io2(fase(t, [M.ROLA[1] - 0.2, M.DIGITA + 0.6])), e = gsap.parseEase("power3.in")(fase(t, [M.FECHO - 0.35, M.FECHO + 0.25]));
    telaFone(t);
    const esc = mix(mix(CHEIO, 0.66 * CHEIO, k), 0.76 * CHEIO, z), v = mix(mix(meio, 0.5, k), 0.5, z), py = mix(mix(960 + S, 1335, k), 1430, z) + 1700 * e;
    est.fone.por({ on: 1, u: 0.5, v, px: 540, py, s: esc, rx: 0.05 * g * (1 - z), ry: -0.36 * g * (1 - z) - 0.1 * z + 0.05 * Math.sin(t * 1.3) * z, rz: 0.02 * g * (1 - z) });
    // passagem: o quadro aberto ainda está embaixo, no mesmo lugar e tamanho da tela do aparelho
    const dt = t - M.FONE[0]; if (dt < 0.45) { const q = esc / CHEIO, alt = (TH / TW) * W * q, my = py + (meio - v) * alt; $("#mundo").style.visibility = "visible"; $("#mundo").style.transformOrigin = `540px ${960 + S}px`; $("#mundo").style.transform = `translateY(${my - 960 - S}px) scale(${q})`; $("#mundo").style.opacity = 1 - lim((dt - 0.2) / 0.22); $("#c").style.opacity = lim(dt / 0.2); }
    est.desenhar();
  }
};
window.duracao = M.DUR;
if (!q.has("render")) { const e = () => { $("#filme").style.transform = `scale(${Math.min(innerWidth / W, innerHeight / H)})`; }; e(); addEventListener("resize", e); }
if (q.has("t") || q.has("render")) quadro(+q.get("t") || 0);
else { const t0 = performance.now(); (function anda() { quadro(((performance.now() - t0) / 1000) % M.DUR); requestAnimationFrame(anda); })(); }
window.pronto = true;
