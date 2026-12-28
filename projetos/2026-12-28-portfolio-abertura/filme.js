// Abertura do portfólio: a silhueta do site mostra quem está ali. Função do tempo: await window.quadro(t).
// Com o servidor no ar: ?t=4 mostra um instante; sem ?t, toca em laço. A foto e a silhueta usam o encaixe do próprio site.
import gsap from "gsap";
import * as M from "./tempo.js";
const q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), W = 1080, A = 1920, lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
await Promise.all([document.fonts.load("900 100px Satoshi"), document.fonts.load('500 24px "JetBrains Mono"')]);
const el = (pai, cls, css = "", html = "") => { const e = document.createElement("div"); e.className = cls; e.style.cssText = css; e.innerHTML = html; pai.append(e); return e; };
// linha de texto com cada letra solta na posição que tem na palavra inteira (mantém o espaçamento da fonte); a linha é a máscara
function linha(pai, frase, x, y, px, cor) {
  const l = el(pai, "linha", `left:${x}px;top:${y}px;font-size:${px}px;color:${cor}`, frase), r = document.createRange(), n = l.firstChild, x0 = l.getBoundingClientRect().left;
  const xs = [...frase].map((_, i) => (r.setStart(n, i), r.setEnd(n, i + 1), r.getBoundingClientRect().left - x0)); l.style.width = l.getBoundingClientRect().width + "px"; l.textContent = "";
  return [...frase].map((c, i) => (c === " " ? null : el(l, "", `left:${xs[i]}px`, c))).filter(Boolean);
}
const bloco = (pai, linhas, x, y, px, cor) => linhas.map((f, i) => linha(pai, f, x, y + i * px * .92, px, cor)), cantos = "<i></i><i></i><i></i><i></i>", R = $("#filme");

// ── cena 1 ── caixa de texto e OLÁ
const CX = [340, 840, 345, 1000], guias = [["left:0;top:800px;width:1080px;height:1px", "scaleX"], ["left:0;top:1040px;width:1080px;height:1px", "scaleX"], ["left:300px;top:0;width:1px;height:1920px", "scaleY"], ["left:780px;top:0;width:1px;height:1920px", "scaleY"]].map(([c, e]) => [el(R, "", c + ";background:#3a3a3a"), e]);
const rotulo = el(R, "mono", "left:300px;top:756px;color:#a3a3a3", "Texto / Início"), caixa = el(R, "caixa", "left:300px;top:800px;width:480px;height:240px", cantos), cursor = el(caixa, "", "left:38px;top:38px;width:5px;height:160px;background:#ededed");
const claro = el(R, "cheio", "background:#ededed"), ola = linha(el(claro, "cheio", "letter-spacing:-.05em"), "OLÁ", 84, 690, 430, "#0b0b0b"), PT = [925, 1012, 989, 1076], ponto = el(claro, "", "left:925px;top:1012px;width:64px;height:64px;background:#0b0b0b");

// ── cena 2 ── o palco: silhueta, texto que inverte e foto, em uma câmera só
const F = { w: 1240, h: 1240 * 1152 / 928, x: -61, y: 300 }, Sil = { x: F.x - .06784 * F.w, y: F.y + .15772 * F.h, w: 1.00501 * F.w, h: .80512 * F.h };
const cena = el(R, "cheio"), cam = el(cena, "cheio", "transform-origin:540px 870px;isolation:isolate"); el(cam, "", "inset:-100px;background:#161616");
const claras = el(cam, "cheio"); el(cam, "sil", `left:${Sil.x}px;top:${Sil.y}px;width:${Sil.w}px;height:${Sil.h}px`); el(cam, "", `left:${Sil.x + Sil.w * .1397}px;right:${W - Sil.x - Sil.w * .9503}px;top:${Sil.y + Sil.h - 1}px;bottom:-100px;background:#ededed`);
const escuras = el(cam, "cheio", `-webkit-mask:url(telas/silhueta.png) ${Sil.x}px ${Sil.y}px/${Sil.w}px ${Sil.h}px no-repeat`);
// cada frase existe duas vezes, clara fora e escura dentro da silhueta; as duas andam juntas
const dupla = (linhas, x, y, px) => { const a = bloco(claras, linhas, x, y, px, "#ededed"), b = bloco(escuras, linhas, x, y, px, "#0b0b0b"); return a.map((l, i) => l.map((e, j) => [e, b[i][j]])); };
const eusou = dupla(["EU SOU"], 80, 752, 72), nome = dupla(["CÉLIO", "PEDRO"], 72, 822, 274), faz = dupla(["CRIO SITES,", "SISTEMAS", "E APPS."], 72, 790, 166), det = dupla(["COM DESIGN", "NOS DETALHES."], 72, 1010, 124);
const foto = el(cam, "cheio", "background:#0b1112"), im = (src, y, h, extra = "") => { const i = new Image(); i.src = `telas/${src}`; i.style.cssText = `left:${F.x}px;top:${y}px;width:${F.w}px;height:${h}px;${extra}`; foto.append(i); };
im("fundo-topo.png", 0, F.y + 220); im("fundo-base.png", F.y + F.h - 200, 2200 - F.y - F.h + 200); im("foto.webp", F.y, F.h, "-webkit-mask:linear-gradient(transparent,#000 12%,#000 90%,transparent)");
const mold = el(cam, "caixa", "", cantos); mold.id = "moldura"; const med = el(cam, "mono etq", "background:#0b0b0b;color:#ededed;transform:translateX(-50%)"), breu = el(cena, "cheio", "background:#0b0b0b");
const fim = el(R, "cheio"), assina = linha(fim, "CÉLIO PEDRO", 72, 336, 142, "#ededed"), cargo = el(fim, "mono", "left:78px;top:486px;font-size:28px", "DESENVOLVEDOR E DESIGNER UI/UX"), site = el(fim, "mono etq", "left:78px;top:536px;font-size:28px;background:#ededed;color:#0b0b0b", "celiopedro.is-a.dev");
await Promise.all([...document.images].map((i) => i.decode()));

// ── movimento ──
const Z = { claro: 0, escuro: 0, nasce: 0, sobe: 0, abre: 0, breu: 1, cam: 1.05 }, tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
const entra = (ls, ts, d = .75) => ls.flat().forEach((e, i) => tl.fromTo(e, { yPercent: 165 }, { yPercent: 0, duration: d }, ts[i])), sai = (ls, t) => ls.forEach((l, i) => tl.to(l.flat(), { yPercent: -135, duration: .42, ease: "power3.in" }, t + i * .06));
guias.forEach(([e, k], i) => tl.fromTo(e, { [k]: .55 }, { [k]: 1, duration: .7 }, i * .04)); tl.fromTo(caixa, { scale: .8 }, { scale: 1, duration: .6 }, 0).fromTo(rotulo, { opacity: 0 }, { opacity: 1, duration: .3, ease: "none" }, .2);
tl.to(Z, { claro: 1, duration: M.CLARO[1] - M.CLARO[0], ease: "expo.inOut" }, M.CLARO[0]); entra([ola], M.OLA, .7); tl.fromTo(ponto, { scale: 0 }, { scale: 1, duration: .4 }, M.PONTO);
tl.to(Z, { escuro: 1, duration: M.ESCURO[1] - M.ESCURO[0], ease: "expo.inOut" }, M.ESCURO[0]).to(Z, { breu: 0, duration: .4, ease: "none" }, M.ESCURO[0] + .22).to(Z, { cam: 1, duration: M.DUR - M.ESCURO[0], ease: "sine.out" }, M.ESCURO[0]);
eusou[0].forEach((p) => tl.fromTo(p, { yPercent: 165 }, { yPercent: 0, duration: .7 }, M.EUSOU)); entra(nome, M.NOME); sai([eusou[0], ...nome], M.SAI1);
entra(faz, M.FAZ); sai(faz, M.SAI2); entra(det, M.DETALHES);
tl.to(Z, { nasce: 1, duration: .45, ease: "back.out(1.7)" }, M.NASCE).to(Z, { sobe: 1, duration: M.SOBE[1] - M.SOBE[0], ease: "power3.inOut" }, M.SOBE[0]).to(Z, { abre: 1, duration: M.ABRE[1] - M.ABRE[0], ease: "expo.inOut" }, M.ABRE[0]);
entra([assina], M.ASSINA); tl.fromTo(cargo, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .6, ease: "power3.out" }, M.CARGO).fromTo(site, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .6, ease: "power3.out" }, M.SITE); tl.to({}, { duration: .01 }, M.DUR - .01);

const MAOS = [410, 1300, 740, 1470], OLHAR = [420, 790, 750, 960], TUDO = [-90, -160, 1170, 2080], ret = (r) => `inset(${r[1]}px ${W - r[2]}px ${A - r[3]}px ${r[0]}px)`;
window.quadro = async (t) => {
  tl.seek(t, false);
  const c = mix(CX, [0, 0, W, A], Z.claro), e = mix(PT, [0, 0, W, A], Z.escuro);
  cursor.style.opacity = t % .5 < .3 ? 1 : 0; claro.style.visibility = Z.claro > 0 && Z.escuro < 1 ? "visible" : "hidden"; claro.style.clipPath = ret(c);
  cena.style.visibility = Z.escuro > 0 ? "visible" : "hidden"; cena.style.clipPath = ret(e); breu.style.opacity = Z.breu; cam.style.transform = `scale(${Z.cam})`;
  let r = mix(mix(MAOS, OLHAR, Z.sobe), TUDO, Z.abre); const n = Math.max(0, Z.nasce), mx = (r[0] + r[2]) / 2, my = (r[1] + r[3]) / 2; r = [mx + (r[0] - mx) * n, my + (r[1] - my) * n, mx + (r[2] - mx) * n, my + (r[3] - my) * n];
  const on = Z.nasce > .01 ? "visible" : "hidden"; for (const k of [foto, mold, med]) k.style.visibility = on;
  foto.style.clipPath = Z.abre >= 1 ? "none" : ret(r); foto.style.inset = "0"; Object.assign(mold.style, { left: r[0] + "px", top: r[1] + "px", width: r[2] - r[0] + "px", height: r[3] - r[1] + "px" });
  med.textContent = `${Math.round(lim(r[2] - r[0], 0, W))} × ${Math.round(lim(r[3] - r[1], 0, A))}`; med.style.left = mx + "px"; med.style.top = r[1] - 70 + "px"; med.style.opacity = lim((Z.nasce - .5) * 3);
};
window.duracao = M.DUR;
if (!q.has("render")) { const e = () => { R.style.transform = `scale(${Math.min(innerWidth / W, innerHeight / A)})`; }; e(); addEventListener("resize", e); }
if (q.has("t") || q.has("render")) await quadro(+q.get("t") || 0); else { const t0 = performance.now(); (async function anda() { await quadro(((performance.now() - t0) / 1000) % M.DUR); requestAnimationFrame(anda); })(); }
window.pronto = true;
