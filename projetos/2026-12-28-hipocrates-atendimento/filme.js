// 22:47. Primeira pessoa: o vídeo é a tela do paciente e o relógio conta a história.
// Função do tempo: await window.quadro(t). Com o servidor no ar: ?t=8.2 mostra um instante; sem ?t, toca em laço.
import gsap from "gsap"; import IC from "./icones.js";
const DUR = 32, q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
$$("[data-i]").forEach((e) => (e.innerHTML = `<svg viewBox="0 0 256 256">${IC[e.dataset.i]}</svg>`));

// ── montagem ──
const FALA = "Meu joelho dói quando desço escada. Faz duas semanas.".split(" ");
["#m2", "#fala"].forEach((s) => ($(s).innerHTML = FALA.map((p, i) => `<span>${p}${i < FALA.length - 1 ? " " : ""}</span>`).join("")));
const LINHAS = [["Onde dói", "Joelho"], ["Há quanto tempo", "2 semanas"], ["Sinais", "Inchaço"], ["Dor", "6 de 10"]], linhas = LINHAS.map(([a, b]) => `<div class="r"><span>${a}</span><b>${b}</b></div>`).join("");
$("#ficha").innerHTML = "<h3>O que você contou</h3>" + linhas; $("#ficha2").innerHTML = linhas;
$("#dias").innerHTML = [["Hoje", "já fechou"], ["Amanhã", "4 horários"], ["Quarta", "3 horários"], ["Quinta", "5 horários"], ["Sexta", "2 horários"]].map(([a, b]) => `<div class="d"><b>${a}</b><span>${b}</span></div>`).join("");
$("#horas").innerHTML = ["09:00", "11:30", "14:00", "16:30"].map((h) => `<div class="h">${h}</div>`).join("");
const texto = (s, ls, y, tam, centro) => { const e = $(s); e.style.top = y + "px"; e.style.fontSize = tam + "px"; if (centro) Object.assign(e.style, { left: 0, width: "390px", textAlign: "center" }); e.innerHTML = ls.map((l) => `<span class="l">${l.split(" ").map((p, i, a) => `<span class="p">${p}${i < a.length - 1 ? " " : ""}</span>`).join("")}</span>`).join(""); };
texto("#tA", ["A clínica já fechou."], 336, 37, 1); texto("#tB", ["O atendimento, não."], 336, 37, 1); texto("#tC", ["Marcado em", "dois minutos."], 362, 44, 1); texto("#tD", ["O médico já sabe", "o que ele sente."], 126, 38); texto("#tE", ["Sua clínica aberta", "depois das 18h."], 290, 40, 1);
$$("[data-rel]").forEach((e) => (e.innerHTML = '<span><i></i><i></i></span><span><i></i><i></i></span><em>:</em><span><i></i><i></i></span><span><i></i><i></i></span>'));
await Promise.all(["900 40px Satoshi", "500 16px Satoshi", '500 10px "JetBrains Mono"', "400 14px Inter", "600 14px Inter", "700 14px Inter"].map((f) => document.fonts.load(f))); await Promise.all($$("img").map((i) => i.decode().catch(() => {})));

// posição de um elemento no palco, sem contar transformações
const caixa = (e) => { const w = e.offsetWidth, h = e.offsetHeight; let x = 0, y = 0; for (let p = e; p && p.id !== "palco"; p = p.offsetParent) { x += p.offsetLeft; y += p.offsetTop; } return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 }; };
const JAN = caixa($("#janela")), B = Object.fromEntries(["#m1", "#m2", "#m3", "#ops", "#op1", "#m4", "#escala", "#mic", "#linha", "#dor", "#cartao"].map((s) => [s, caixa($(s))]));
const total = $("#trilho").offsetHeight, extra = Math.max(0, total - JAN.h), palavras = $$("#fala span").map((e) => ({ e, x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight }));
$("#fala").style.width = B["#m2"].w + "px";

// ── estado ──
const C = { x: 195, y: 232, s: 115, m: 1366 }, cam = { x: 195, y: 300, s: 1 }, R = { rola: 0, alto: 0 }, V = { x: 0, y: 0, w: 44, h: 44, r: 22, onda: 0, fala: 0, on: 0 }, D = { v: 0 }, F = { x: 200, y: 600, a: 0, p: 0 }, Z = { luz: 0, vento: 0, borra: 0 };
const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut", duration: 1 } });
const poe = (s, t) => tl.set(s, { visibility: "visible" }, t), some = (s, t) => tl.set(s, { visibility: "hidden" }, t);
const entra = (s, t) => tl.fromTo(s + " .p", { yPercent: 125 }, { yPercent: 0, duration: .75, stagger: .07, ease: "power4.out" }, t), sai = (s, t) => tl.to(s + " .p", { yPercent: -130, duration: .4, stagger: .03, ease: "power3.in" }, t);
$$("h1 .p").forEach((e) => gsap.set(e, { yPercent: 125 }));
gsap.set(["#cartao", "#esp", "#giro"], { transformPerspective: 1300 }); // fixa: se variar junto com o giro, a virada salta
const surge = (s, t, o = {}) => tl.fromTo(s, { opacity: 0, y: 14, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: "power3.out", ...o }, t);
const olha = (t, x, y, s, d = .8) => tl.to(cam, { x, y, s, duration: d }, t);
const toca = (t, x, y, segura = 0) => tl.set(F, { x: x + 26, y: y + 60 }, t - .42).to(F, { x, y, a: 1, duration: .36, ease: "power3.out" }, t - .42).to(F, { p: 1, duration: .08, ease: "power2.out" }, t - .04).to(F, { p: 0, duration: .16 }, t + .06 + segura).to(F, { a: 0, duration: .22 }, t + .12 + segura);
const pensa = (t, y) => tl.set("#pensa", { y: y - JAN.y }, t).to("#pensa", { opacity: 1, duration: .15 }, t).to("#pensa", { opacity: 0, duration: .1 }, t + .5);
const naTela = (x, y) => [195 + (x - cam.x) * cam.s, 300 + (y - cam.y) * cam.s];

// 1 · a clínica fechou
tl.fromTo("#noite .fita", { opacity: .1, x: 30 }, { opacity: .2, x: -30, duration: 4.4, ease: "none" }, 0).to(C, { m: 1367, duration: .5 }, .45).to(C, { s: 121, duration: 3.3, ease: "none" }, 0);
entra("#tA", .55); sai("#tA", 2.35); entra("#tB", 2.6);
// 2 · o chat acende
tl.to(Z, { luz: 1, duration: 1.15, ease: "power2.inOut" }, 3.5).to(C, { x: 336, y: 97, s: 19, duration: 1.0 }, 3.55).fromTo("#modal", { y: 560 }, { y: 0, duration: 1.15, ease: "power4.out" }, 3.6).to("#mvp", { opacity: 1, duration: .4 }, 4.5);
surge("#m1", 4.4);
// 3 · ele fala; a voz vira a mensagem
const camMic = { x: 195, y: 296.4, s: 1.02 }, mic = { x: 195 + (B["#mic"].cx - camMic.x) * camMic.s, y: 300 + (B["#mic"].cy - camMic.y) * camMic.s }, k1 = 340 / B["#m2"].w, r44 = 22 * camMic.s;
olha(4.95, camMic.x, camMic.y, camMic.s, .75); toca(5.72, mic.x, mic.y, 2.0);
tl.to("#mic", { scale: 1.28, duration: .4, ease: "power3.out" }, 5.25).to("#mic", { scale: 1.08, backgroundColor: "#0a0a0c", color: "#fff", duration: .12 }, 5.7).set("#mic", { scale: 1, backgroundColor: "#f7f7fa", color: "#0a0a0c" }, 7.2);
tl.set(V, { on: 1, x: mic.x, y: mic.y, w: r44 * 2, h: r44 * 2, r: r44 }, 5.8).to(V, { x: 195, y: 292, w: 340, h: 170, r: 40, duration: .62, ease: "power3.inOut" }, 5.82).to(V, { onda: 1, duration: .4 }, 6.1);
tl.to("#mundo", { opacity: .28, duration: .5 }, 5.85); olha(6.0, 195, 300, 1, .9); tl.to(F, { x: B["#mic"].cx, y: B["#mic"].cy, duration: .9 }, 6.0);
tl.to(V, { fala: 1, duration: .85, ease: "none" }, 7.75).to(V, { h: B["#m2"].h * k1, r: 20 * k1, duration: .6 }, 7.8);
tl.to("#mundo", { opacity: 1, duration: .5 }, 8.5).to(V, { x: B["#m2"].cx, y: B["#m2"].cy, w: B["#m2"].w, h: B["#m2"].h, r: 20, duration: .6 }, 8.6).set(V, { on: 0 }, 9.2).set("#m2", { opacity: 1 }, 9.2);
// 4 · o sistema pergunta, ele só toca
const r1 = lim(B["#ops"].cy - 400, 0, extra), r2 = extra;
pensa(9.2, B["#m3"].y); surge("#m3", 9.75); tl.to(R, { rola: r1, duration: .7 }, 9.3); surge(".op", 10.0, { stagger: .07 }); olha(9.5, 195, 296.4, 1.02, .9);
{ const s = 1.02, o = B["#op1"]; toca(11.0, 195 + (o.cx - 195) * s + 6, 300 + (o.cy - r1 - 296.4) * s + 4); }
tl.to("#op1", { scale: .93, duration: .08 }, 10.98).to("#op1", { scale: 1, backgroundColor: "#1a8aff", color: "#fff", duration: .3, ease: "power3.out" }, 11.08).to(".op:not(#op1)", { opacity: .35, duration: .3 }, 11.1);
pensa(11.3, B["#m4"].y - 0); tl.to(R, { rola: r2, duration: .8 }, 11.3); surge("#m4", 11.8); surge("#escala", 11.95); 
{ const s = 1.02, y0 = 296.4, L = B["#linha"], y = 300 + (L.cy - r2 - y0) * s, x = (v) => 195 + (L.x + (L.w * v) / 10 - 195) * s;
  tl.set(F, { x: x(0) + 10, y: y + 60 }, 12.15).to(F, { x: x(0), y, a: 1, duration: .32, ease: "power3.out" }, 12.15).to(F, { p: 1, duration: .1 }, 12.45).to(D, { v: 6.7, duration: .85, ease: "power2.inOut" }, 12.55).to(F, { x: x(6.7), duration: .85, ease: "power2.inOut" }, 12.55).to(D, { v: 6, duration: .35, ease: "power2.inOut" }, 13.42).to(F, { x: x(6), duration: .35, ease: "power2.inOut" }, 13.42).to(F, { p: 0, a: 0, duration: .2 }, 13.85); }
tl.to(C, { m: 1368, duration: .4 }, 13.0);
// 5 · recua, vê a conversa inteira e as respostas montam a ficha
const recuo = .77, recY = 349; olha(13.95, 195, recY, recuo, .85); tl.to(R, { rola: 0, alto: extra, duration: .85 }, 13.95);
tl.fromTo("#cartao", { y: 420, scale: .9 }, { y: 0, scale: 1, duration: .8, ease: "power3.out" }, 14.35); poe("#cartao", 14.35); tl.to("#mundo", { opacity: 0, duration: .55, ease: "power1.in" }, 15.0);
{ const bs = $$("#ficha b"), de = [[palavras[1], "#m2"], [palavras[7], "#m2"], [null, "#op1"], [null, "#dor"]];
  bs.forEach((b, i) => { const [p, s] = de[i], a = B[s], cx = p ? a.x + p.x + p.w / 2 : a.cx, cy = p ? a.y + p.y + p.h / 2 : a.cy, z = caixa(b), x0 = 195 + (cx - 195) * recuo - z.cx, y0 = 300 + (cy - recY) * recuo - z.cy, t = 14.7 + i * .25;
    tl.set(b.previousSibling, { opacity: 0 }, 0).to(b.previousSibling, { opacity: 1, duration: .3 }, t + .55);
    tl.set(b, { x: x0, y: y0, scale: .62, opacity: 0, color: "#1a8aff" }, 0).to(b, { opacity: 1, duration: .1 }, t).to(b, { x: 0, duration: .7, ease: "power2.inOut" }, t).to(b, { y: 0, duration: .7, ease: "power3.inOut" }, t).to(b, { scale: 1.16, duration: .4, ease: "power2.out" }, t).to(b, { scale: 1, duration: .3 }, t + .42).to(b, { color: "#0a0a0c", duration: .4 }, t + .7); }); }
const E = { x: 40, y: 186, w: 310, h: 330, r: 26, ix: 28, iy: 34, is: 1, tx: 26, ty: 236, ts: 1, sa: 1 };
tl.fromTo("#cartao", { rotationY: 0 }, { rotationY: -90, duration: .34, ease: "power2.in", immediateRender: false }, 16.45); some("#cartao", 16.79); poe("#esp", 16.79); tl.fromTo("#esp", { rotationY: 90 }, { rotationY: 0, duration: .55, ease: "power3.out", immediateRender: false }, 16.79);
tl.from("#osso", { opacity: 0, duration: .4 }, 16.9).fromTo("#esp img", { x: 40 }, { x: -40, duration: 3.2, ease: "none" }, 16.5);
// 6 · o dia e a hora
tl.to(E, { x: 28, y: 146, w: 334, h: 78, r: 24, ix: 20, iy: 18, is: .5, tx: 78, ty: 26, ts: .5, sa: 0, duration: .85 }, 17.75); poe("#dias", 18.0);
const passo = 146, noDia = (i) => 128 - i * passo; tl.fromTo("#dias", { x: noDia(-2.6) }, { x: noDia(3), duration: .75, ease: "power2.out" }, 18.0).to("#dias", { x: noDia(1), duration: .75, ease: "power3.inOut" }, 18.75);
tl.set(F, { x: 120, y: 313 }, 18.6).to(F, { a: 1, p: 1, duration: .15 }, 18.65).to(F, { x: 300, duration: .6, ease: "power2.inOut" }, 18.78).to(F, { a: 0, p: 0, duration: .2 }, 19.3);
tl.to(".d:nth-child(2)", { "--on": 1, color: "#fff", scale: 1.06, duration: .35, ease: "power3.out" }, 19.4); poe("#horas", 19.45); surge(".h", 19.45, { stagger: .06 });
const hs = $$(".h"), alvo = caixa(hs[2]); toca(20.4, alvo.cx + 34, alvo.cy + 10);
const M = { x: alvo.x, y: alvo.y, w: alvo.w, h: alvo.h, r: 18, ts: .4, ta: 0, cs: 1 };
tl.to(hs[2], { scale: .95, duration: .08 }, 20.38).to(hs[2], { backgroundColor: "#1a8aff", color: "#fff", duration: .13, ease: "none" }, 20.36).set(hs[2], { visibility: "hidden" }, 20.5).set("#marca", { visibility: "visible" }, 20.5).to(M, { x: 35, y: 206, w: 320, h: 190, r: 34, ts: 1, duration: .6 }, 20.5).to(M, { ta: 1, duration: .1, ease: "none" }, 20.5);
tl.to([hs[0], hs[1], hs[3]], { opacity: 0, scale: .9, duration: .3 }, 20.5).to("#dias", { opacity: 0, y: -20, duration: .35 }, 20.5).to("#esp", { opacity: 0, y: -30, duration: .35 }, 20.5);
// 7 · marcado
tl.to(M, { x: 131, y: 206, w: 128, h: 128, r: 64, duration: .5 }, 21.55).to(M, { ta: 0, ts: .4, duration: .3 }, 21.55).to("#certo path", { strokeDashoffset: 0, duration: .4, ease: "power2.out" }, 21.95).fromTo("#onda", { scale: 1, opacity: .7 }, { scale: 2.1, opacity: 0, duration: .9, ease: "power2.out", immediateRender: false }, 22.0);
entra("#tC", 22.0); tl.fromTo("#sC", { opacity: 0 }, { opacity: 1, duration: .4 }, 22.4).set("#sC", { top: 474 }, 0).to(C, { m: 1369, duration: .4 }, 21.75).to(C, { s: 25, x: 326, duration: .35, ease: "power3.out" }, 21.7).to(C, { s: 19, x: 336, duration: .5 }, 22.4);
// 8 · a noite passa e o lembrete chega
sai("#tC", 23.55); tl.to("#sC", { opacity: 0, duration: .25 }, 23.55).to(M, { cs: 0, duration: .45, ease: "power3.in" }, 23.55).to(C, { x: 195, y: 292, s: 121, duration: .85 }, 23.6).to("#mvp", { opacity: 0, duration: .3 }, 23.6);
tl.set("#semana", { top: 372 }, 0).to("#semana", { opacity: 1, duration: .3 }, 24.2).to(C, { m: 2220, duration: 1.25, ease: "power2.inOut" }, 24.2).to(Z, { vento: 1, duration: 1.6, ease: "power2.inOut" }, 24.05).to("#madruga", { opacity: .5, duration: .5, ease: "sine.inOut" }, 24.2).to("#madruga", { opacity: 0, duration: .6, ease: "sine.inOut" }, 24.85);
poe("#aviso", 25.5); tl.fromTo("#aviso", { y: -210, scale: .94 }, { y: 0, scale: 1, duration: .6, ease: "back.out(1.2)" }, 25.5);
// 9 · agora é a tela de quem atende
tl.to("#giro", { rotationY: -90, duration: .38, ease: "power2.in" }, 26.75).set("#giro", { rotationY: 90 }, 27.13).set(["#aviso", "#semana"], { visibility: "hidden" }, 27.13); poe("#medico", 27.13); tl.to("#giro", { rotationY: 0, duration: .6, ease: "power3.out" }, 27.13);
tl.to(C, { x: 336, y: 97, s: 19, duration: .75 }, 26.7).to(C, { m: 2280, duration: .5 }, 27.1).to("#mvp", { opacity: 1, duration: .3 }, 27.3); entra("#tD", 27.25);
tl.from("#ficha2 .r b", { x: 30, opacity: 0, color: "#1a8aff", duration: .5, stagger: .1, ease: "power3.out" }, 27.45);
// 10 · o convite; o relógio volta para 22:47
sai("#tD", 29.15); tl.to(".painel", { y: 520, duration: .6, ease: "power3.in" }, 29.35).to("#mvp", { opacity: 0, duration: .3 }, 29.3).to(C, { x: 195, y: 206, s: 119, duration: .85 }, 29.45).to(C, { m: 2807, duration: .9, ease: "power2.inOut" }, 29.5);
entra("#tE", 30.0); poe("#bot", 30.45); tl.fromTo("#bot", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "power3.out" }, 30.45).to("#url", { opacity: 1, duration: .5 }, 30.8);
tl.to({}, { duration: .01 }, DUR - .01);

// ── barras da voz ── cada palavra nasce de quatro barras
const N = palavras.length * 4, barras = Array.from({ length: N }, () => $("#voz").appendChild(document.createElement("i")));
const voz = (t) => { const v = $("#voz"); v.style.visibility = V.on ? "visible" : "hidden"; if (!V.on) return; Object.assign(v.style, { left: V.x - V.w / 2 + "px", top: V.y - V.h / 2 + "px", width: V.w + "px", height: V.h + "px", borderRadius: `${V.r}px ${V.r}px ${mix(V.r, 4, lim((t - 7.8) / .4))}px ${V.r}px` });
  const k = V.w / B["#m2"].w; $("#fala").style.transform = `scale(${k})`;
  barras.forEach((b, i) => { const p = palavras[i >> 2], j = i % 4, s = lim((V.fala - (i >> 2) * .075) / .32), e = s * s * (3 - 2 * s), env = .35 + .65 * Math.abs(Math.sin(t * 3.1 + 1) * Math.cos(t * 1.7)), alt = (6 + 150 * env * Math.abs(Math.sin(i * 1.9 + t * 9) * Math.cos(i * .63 - t * 5.2)) * Math.sin((Math.PI * (i + 1.5)) / (N + 2))) * V.onda;
    const x0 = V.w / 2 + (i - (N - 1) / 2) * 7.6, x1 = (p.x + (p.w * (j + .5)) / 4) * k, y1 = (p.y + p.h / 2) * k, h = mix(alt, 15 * k * .8, e); b.style.cssText = `left:${mix(x0, x1, e) - 2}px;top:${mix(V.h / 2, y1, e) - h / 2}px;height:${h}px;opacity:${V.onda * (1 - lim((s - .72) / .28))}`; });
  palavras.forEach((p, i) => { const s = lim((V.fala - i * .075 - .2) / .14); p.e.style.opacity = s; }); };
// ── relógio ── cada algarismo rola só quando muda
const rel = $$("[data-rel]"), vel = { m: 0 };
const relogio = (t) => { const f = Math.floor(C.m + 1e-6), k = lim(C.m - f), d = (m) => { m = ((m % 1440) + 1440) % 1440; const h = String(Math.floor(m / 60)).padStart(2, "0"), n = String(m % 60).padStart(2, "0"); return h + n; }, a = d(f), b = d(f + 1), rapido = Z.borra;
  rel.forEach((e) => { e.style.transform = `translate(${C.x - 1.465 * C.s}px,${C.y - C.s / 2}px) scale(${C.s / 100})`; e.style.filter = rapido > .02 ? `url(#rapido)` : ""; [...e.querySelectorAll("span")].forEach((s, i) => { const [p, n] = s.children, m = a[i] !== b[i] ? k : 0; p.textContent = a[i]; n.textContent = b[i]; p.style.transform = `translateY(${-m * 100}%)`; n.style.transform = `translateY(${(1 - m) * 100}%)`; }); }); };
document.body.insertAdjacentHTML("beforeend", '<svg width="0" height="0" style="position:absolute"><filter id="rapido" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur id="gb" stdDeviation="0 0"/></filter></svg>');
const px = (e, o) => { for (const k in o) e.style[k] = o[k]; };
window.quadro = async (t) => {
  tl.seek(Math.max(0, t - 1 / 30), false); const antes = C.m; tl.seek(t, false); const v = Math.abs(C.m - antes); Z.borra = v > 3 ? Math.min(1, v / 40) : 0; $("#gb").setAttribute("stdDeviation", `0 ${(Z.borra * 5).toFixed(2)}`);
  $("#dia").style.clipPath = Z.luz >= 1 ? "none" : `circle(${Z.luz * 760}px at 195px 660px)`;
  $("#mundo").style.transform = `translate(${195 - cam.x * cam.s}px,${300 - cam.y * cam.s}px) scale(${cam.s})`; $("#trilho").style.transform = `translateY(${-R.rola}px)`; $("#pensa").style.marginTop = -R.rola + "px"; $("#modal").style.height = 561 + R.alto + "px";
  $("#dor").textContent = Math.round(D.v); { const s = .62 + D.v * .063; $("#dor").style.transform = `scale(${s})`; $("#dor").style.marginRight = $("#dor").offsetWidth * (s - 1) + "px"; } $("#cheio").style.width = D.v * 10 + "%"; $("#bola").style.left = D.v * 10 + "%";
  $$("#pensa i").forEach((e, i) => (e.style.transform = `translateY(${-3 * Math.max(0, Math.sin(t * 11 - i * .9))}px)`));
  px($("#esp"), { left: E.x + "px", top: E.y + "px", width: E.w + "px", height: E.h + "px", borderRadius: E.r + "px" }); $("#osso").style.transform = `translate(${E.ix}px,${E.iy}px) scale(${E.is})`; $("#espT").style.transform = `translate(${E.tx}px,${E.ty}px) scale(${E.ts})`; px($("#espS"), { transform: `translate(28px,${E.ty - 26}px)`, opacity: E.sa });
  px($("#marca"), { left: M.x + "px", top: M.y + "px", width: M.w + "px", height: M.h + "px", borderRadius: M.r + "px", transform: `scale(${M.cs})` }); px($("#marT"), { transform: `translate(-50%,-50%) scale(${M.ts})`, opacity: M.ta });
  const w = Z.vento * 1240 + t * 1.2; $("#fita").style.transform = `translateX(${-(w % 1240)}px)`; $("#fita2").style.transform = `translateX(${1240 - (w % 1240)}px)`;
  $("#semana").textContent = C.m < 1440 ? "segunda-feira" : "terça-feira";
  px($("#dedo"), { opacity: F.a, transform: `translate(${F.x}px,${F.y}px) scale(${1.12 - .28 * F.p})` }); voz(t); relogio(t);
};
window.duracao = DUR;
if (!q.has("render")) { const e = () => { $("#filme").style.transform = `scale(${Math.min(innerWidth / 1080, innerHeight / 1920)})`; }; e(); addEventListener("resize", e); }
if (q.has("t") || q.has("render")) await quadro(+q.get("t") || 0); else { const t0 = performance.now(); (async function anda() { await quadro(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(anda); })(); }
window.pronto = true;
