// A estátua escuta: o busto acompanha a mensagem do paciente, se perde entre as especialidades e o sistema encontra a certa.
// Capa: ?render&capa&t=4.2 (título já assentado). Função do tempo: await window.quadro(t). Com o servidor no ar: ?t=8.2 mostra um instante; sem ?t, toca em laço.
import gsap from "gsap";
import { estudio, imagem } from "/templates/estudio.js";
const W = 1080, H = 1920, M = 76, DUR = 24, q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s);
const lim = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, k) => a + (b - a) * k, E = (n) => gsap.parseEase(n), sai3 = E("power3.out"), sai4 = E("power4.out"), inout = E("power3.inOut");
await Promise.all(["900 80px Satoshi", "500 40px Satoshi", '500 26px "JetBrains Mono"'].map((f) => document.fonts.load(f)));
const CLARO = "#ececef", TINTA = "#0a0a0c", ESCURO = "#050505", BRANCO = "#ededed", AZUL = "#1a8aff";
const [fita, hora1, hora2, hora3, confirma] = await Promise.all(["fita.webp", "pecas/hora1.png", "pecas/hora2.png", "pecas/hora3.png", "pecas/confirmacao.png"].map((n) => imagem("./telas/" + n)));
const est = await estudio($("#estudio"), +q.get("ss") || 1.5), busto = await est.escultura("/templates/modelos/hipocrates.glb");

// ── estado ── px, py: centro da cabeça; h: altura da peça inteira; ry: giro da peça inteira
const b = { on: 1, px: 540, py: 880, h: 1560, z: .6, ry: -.1 };
const mac = { on: 1, s: .54, rx: .12, ry: .42, rz: 0, u: .5, v: .5, px: 540, py: 1330 }, fone = { on: 0, s: 1.5, rx: 0, ry: -.5, rz: 0, u: .5, v: .5, px: 470, py: 2700 };
const S = { wipe: 0, anel: 0, anelA: 0, lista: 0, listaA: 0, listaV: 0, cartao: 0, cartoesA: 0, toque: 0, toma: 0, dedo: 0, ap: 0, bolha: 0, fita: 0, sobe: 0, bot: 0, nota: 0, nasce: 0, sai: 0, luz: 0 };
const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut", duration: 1 } });
const de = (alvo, a, z, t, o = {}) => tl.fromTo(alvo, a, { ...z, immediateRender: false, ...o }, t);

// 1 · o produto: a intro do site roda no notebook e o busto nasce dentro da tela
tl.to(mac, { py: 1120, s: .62, ry: .12, rx: .08, duration: 1.5, ease: "power3.out" }, 0).to(mac, { s: .65, ry: .02, duration: 2.1, ease: "sine.inOut" }, 1.3).to(S, { nasce: 1, duration: 1.3, ease: "power3.out" }, .55);
// 2 · o mesmo busto cresce e sai da tela enquanto o notebook desce; as especialidades giram em volta dele
tl.to(S, { sai: 1, duration: 1.7, ease: "sine.inOut" }, 3.0).to(S, { luz: 1, duration: 1.3, ease: "sine.inOut" }, 3.3).to(mac, { py: 2750, rx: .3, duration: 1.55, ease: "power2.in" }, 3.15).set(mac, { on: 0 }, 4.72);
tl.to(S, { anelA: 1, duration: .6 }, 4.3).to(S, { anel: 4.6, duration: 3.0, ease: "power1.in" }, 4.05);
// 3 · tudo para; a fita atravessa e o escuro vira claro
tl.to(S, { wipe: 1, duration: .95, ease: "power2.inOut" }, 7.0).to(b, { py: 1030, h: 1600, duration: 1.7, ease: "sine.inOut" }, 7.0);
// 5 · no celular, a mesma mensagem; o busto lê por cima
tl.to(b, { px: 790, py: 440, h: 1250, duration: 1.05, ease: "sine.inOut" }, 9.2);
tl.set(fone, { on: 1 }, 9.35).to(fone, { py: 1190, s: 1.75, ry: -.08, duration: .8, ease: "power3.out" }, 9.35).to(fone, { ry: .06, duration: 2.2, ease: "sine.inOut" }, 10.15).to(S, { nota: 1, duration: .4 }, 9.9);
// 6 · as especialidades voltam em fila e param na certa
tl.to(fone, { px: 330, py: 1420, s: 1.32, ry: .22, duration: .6 }, 11.98).to(b, { px: 810, py: 1080, h: 1350, duration: .6 }, 11.95);
tl.to(S, { listaA: 1, duration: .35 }, 12.35).to(S, { lista: 6, duration: 1.25, ease: "power3.out" }, 12.4).to(S, { listaV: 1, duration: .3 }, 13.6).to(S, { listaA: 0, duration: .3 }, 14.6);
// 7 · os horários saltam da tela; o dedo escolhe
tl.to(S, { cartoesA: 1, duration: .1 }, 14.85).to(S, { cartao: 1, duration: 1, ease: "none" }, 14.85).to(fone, { py: 2650, ry: .5, duration: 1.05, ease: "power3.in" }, 14.9).set(fone, { on: 0 }, 15.96).to(b, { px: 850, py: 1040, duration: 1.4, ease: "sine.inOut" }, 14.9);
tl.to(S, { dedo: 1, duration: .3 }, 16.0).to(S, { ap: 1, duration: .1 }, 16.62).to(S, { ap: 0, dedo: 0, duration: .25 }, 16.76);
// 8 · o cartão tocado toma a tela
tl.to(S, { toque: 1, duration: .35, ease: "power2.in" }, 16.85).to(S, { toma: 1, duration: .55, ease: "power4.inOut" }, 17.15).set(b, { on: 0 }, 17.7).to(S, { nota: 0, duration: .2 }, 19.1).to(S, { bolha: 1, duration: .7, ease: "power3.out" }, 18.0).to(S, { sobe: 1, duration: .7, ease: "power3.inOut" }, 19.0);
// 9 · o busto olha para quem assiste
tl.set(S, { cartoesA: 0 }, 19.72).set(b, { on: 1, px: 540, py: 2300, h: 1560, z: 0 }, 19.2).to(b, { py: 800, duration: 1.1, ease: "power3.out" }, 19.25).to(S, { fita: 1, duration: 4.8, ease: "power2.out" }, 19.2);
tl.to(S, { bot: 1, duration: .7, ease: "power3.out" }, 20.7);

// o busto é uma peça maciça: gira inteiro, devagar, com inércia (como no site). [início, duração, ângulo]
[[.6, 2.3, -.45], [2.9, 2.0, .4], [4.9, 1.3, -.4], [6.2, .85, 0], [7.05, 2.0, .08], [9.05, 1.2, -.4]].forEach(([t, d, a]) => tl.to(b, { ry: a, duration: d, ease: "sine.inOut" }, t));
tl.to(b, { ry: -.3, duration: 1.7, ease: "sine.inOut" }, 10.25).to(b, { ry: -.5, duration: 2.6, ease: "sine.inOut" }, 11.95).to(b, { ry: -.38, duration: 2.8, ease: "sine.inOut" }, 14.55);
tl.set(b, { ry: -.75 }, 19.2).to(b, { ry: 0, duration: 2.6, ease: "power2.out" }, 19.25).to(b, { h: 1610, duration: 2.6, ease: "sine.inOut" }, 21.4);

// ── desenho ──
const x = $("#tudo").getContext("2d"), folha = Object.assign(document.createElement("canvas"), { width: W, height: H }), fx = folha.getContext("2d");
const fonte = (c, n, p = 900, f = "Satoshi") => { c.font = `${p} ${n}px ${f}`; c.letterSpacing = f === "Satoshi" && p === 900 ? `${-.035 * n}px` : "0px"; };
const cabe = (l, n, w = 928) => { fonte(x, n); return Math.min(n, ...l.map((s) => (n * w) / x.measureText(s).width)); };
// linhas que sobem palavra por palavra, de dentro de uma fenda
function frase(c, t, l, y, n, t0, t1, cor, X = M) {
  if (t < t0 || t > t1 + .5) return; n = cabe(l, n); let i = 0;
  l.forEach((s, j) => { const by = y + j * n * 1.0; c.save(); c.beginPath(); c.rect(0, by - n * .98, W, n * 1.24); c.clip(); fonte(c, n); c.fillStyle = cor; let px = X;
    for (const w of s.split(" ")) { const a = sai4(lim((t - t0 - i * .07) / .75)), z = E("power3.in")(lim((t - t1 - i * .03) / .35)); c.fillText(w, px, by + (1 - a) * n * 1.15 - z * n * 1.25); px += c.measureText(w + " ").width; i++; } c.restore(); });
}
const nota = (c, s, y, a, cor, al = "left", X = M) => { if (a <= 0) return; c.globalAlpha = a; fonte(c, 28, 500, '"JetBrains Mono"'); c.fillStyle = cor; c.textAlign = al; c.fillText(s, X, y); c.textAlign = "left"; c.globalAlpha = 1; };
// o conteúdo é o da captura; a moldura (fundo, borda e cantos) é redesenhada com as medidas do site
const moldura = (c, im, cx, cy, w, { a = 1, h = (w * im.height) / im.width, r = .1 * w, linha = AZUL, lw = .0083 * w, fundo = "#fff", margem = [.11, .19], texto = 1 } = {}) => { if (a <= 0) return; c.save(); c.globalAlpha = a;
  c.shadowColor = "rgba(20,40,80,.18)"; c.shadowBlur = 60; c.shadowOffsetY = 26; c.fillStyle = linha; c.beginPath(); c.roundRect(cx - w / 2, cy - h / 2, w, h, r); c.fill(); c.shadowColor = "transparent";
  c.fillStyle = fundo; c.beginPath(); c.roundRect(cx - w / 2 + lw, cy - h / 2 + lw, w - 2 * lw, h - 2 * lw, [].concat(r).map((v) => Math.max(0, v - lw))); c.fill();
  if (texto > 0) { const [mx, my] = margem, e = Math.min(w, (h * im.width) / im.height) / im.width, iw = im.width * (1 - 2 * mx), ih = im.height * (1 - 2 * my); c.globalAlpha = a * texto; c.drawImage(im, im.width * mx, im.height * my, iw, ih, cx - iw * e / 2, cy - ih * e / 2, iw * e, ih * e); } c.restore(); };
const poeFita = (c, cx, cy, e, rot, a = 1) => { c.save(); c.globalAlpha = a; c.translate(cx, cy); c.rotate(rot); c.drawImage(fita, -fita.width * e / 2, -fita.height * e / 2, fita.width * e, fita.height * e); c.restore(); };

const A1 = ["Cardiologia", "Ortopedia", "Neurologia", "Oftalmologia"], A2 = ["Dermatologia", "Psiquiatria", "Pediatria", "Urologia"];
function anel(c, frente) {
  if (S.anelA <= 0) return;
  [[A1, 1, 800, 640], [A2, -1, 1160, 700]].forEach(([ns, d, y, r]) => ns.forEach((s, i) => { const a = d * S.anel + (i / ns.length) * Math.PI * 2 + (d < 0 ? .5 : 0), f = Math.cos(a); if (f > 0 !== frente) return;
    const n = mix(46, 104, (f + 1) / 2); c.save(); c.globalAlpha = S.anelA * mix(.16, 1, lim((f + .6) / 1.4)); c.translate(W / 2 + Math.sin(a) * r, y + f * 70); c.scale(.3 + .7 * Math.abs(f), 1); fonte(c, n); c.fillStyle = BRANCO; c.textAlign = "center"; c.fillText(s, 0, n * .3); c.restore(); }));
}
const LISTA = ["Cardiologista.", "Ortopedista.", "Oftalmologista.", "Dermatologista.", "Psiquiatra.", "Pediatra.", "Neurologista.", "Urologista."];
function lista(c) {
  if (S.listaA <= 0) return; const n = cabe(LISTA, 150), y0 = 590, v = n * 1.12;
  LISTA.forEach((s, i) => { const d = i - S.lista, k = Math.abs(d); if (k > 1.6) return; c.save(); c.globalAlpha = S.listaA * (k < .5 ? 1 - k * 1.5 : .2 * lim((1.6 - k) / .6)) * (i === 6 ? 1 : 1 - S.listaV); fonte(c, n * (1 - .06 * Math.min(1, k))); c.fillStyle = TINTA; c.fillText(s, M, y0 + d * v); c.restore(); });
}

// telas gravadas
const ILHA = 50 / 390;
const cache = new Map(), rec = (p, k) => { const u = `./telas/landing/${p}/${String(k).padStart(4, "0")}.jpg`; if (!cache.has(u)) { cache.set(u, imagem(u)); if (cache.size > 14) cache.delete(cache.keys().next().value); } return cache.get(u); };
const faixa = (ks, t) => { let a = ks[0]; for (const p of ks) { if (t < p[0]) return mix(a[1], p[1], lim((t - a[0]) / (p[0] - a[0] || 1))); a = p; } return a[1]; };
export const CHAT = [[9.35, 0], [10.1, 0], [10.101, .3], [10.4, .9], [11.6, 2.1], [11.85, 2.3], [12.2, 3.6], [12.45, 3.8], [13, 4.6], [16.6, 5.9]]; // [vídeo, gravação]
const dedoFone = (t) => { const k = [[9.75, 10.1, .49, .065], [11.6, 11.85, .832, .845]].find(([a, z]) => t > a && t < z + .3); return k && { a: lim((t - k[0]) / .15) * lim((k[1] + .25 - t) / .15), ap: lim((t - k[1] + .1) / .1), p: est.fone.ponto(k[2], (k[3] * 844 + 50) / 844) }; };
const toque = (c, X, Y, a, ap) => { if (a <= 0) return; const r = 50 - 16 * ap; c.globalAlpha = a; c.fillStyle = "rgba(26,138,255,.28)"; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 8; c.stroke(); c.strokeStyle = AZUL; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1; };

const LUZ = { tela: { amb: .34, chave: 2.7, contraluz: 3, x: -5, y: 5, z: 3.4 }, escuro: { amb: .025, chave: 3, contraluz: 4, x: 6, y: 3.2, z: .4 }, claro: { amb: .3, chave: 2.9, contraluz: 1.2, x: -5, y: 5, z: 2.6 } };
function lado(c, t, claro) { // uma metade da história: tudo no escuro ou tudo no claro
  const cor = claro ? TINTA : BRANCO; c.fillStyle = claro ? CLARO : ESCURO; c.fillRect(0, 0, W, H);
  if (S.fita > 0) poeFita(c, mix(1500, 640, sai3(lim(S.fita * 1.5))), mix(1500, 800, sai3(lim(S.fita * 1.5))) - S.fita * 40, 1.6, -.42 + S.fita * .05);
  if (!claro) anel(c, false); if (claro) lista(c);
  est.iluminar(claro ? LUZ.claro : Object.fromEntries(Object.keys(LUZ.tela).map((k) => [k, mix(LUZ.tela[k], LUZ.escuro[k], S.luz)]))); est.desenhar(); c.drawImage($("#estudio"), 0, 0, W, H);
  if (!claro) { anel(c, true); frase(c, t, ["Hipócrates."], 420, 200, .1, 2.95, cor); const e = sai3(lim((t - .55) / .7)) * (1 - lim((t - 2.9) / .3)); if (e > 0) { c.globalAlpha = e; fonte(c, 50, 500); c.fillStyle = "#a3a3a3"; c.fillText("Triagem e agendamento para clínicas.", M + 6, 528 + (1 - e) * 24); c.globalAlpha = 1; } nota(c, "MVP · demonstração", 232, e, "#a3a3a3"); frase(c, t, ["Qual médico", "procurar?"], 380, 150, q.has("capa") ? 0 : 3.8, 6.95, cor); return; }
  frase(c, t, ["O paciente", "só conta", "o que sente."], 370, 150, 7.5, 9.1, cor); frase(c, t, ["E já mostra", "os horários."], 410, 150, 14.85, 16.9, cor);
}
function cartoes(c, t) {
  if (S.cartoesA <= 0) return; const w = 560;
  [[hora1, 800, 0, 215], [hora2, 1146, .1, 385], [hora3, 1492, .2, 590]].forEach(([im, y, d, x0], i) => { const k = sai4(lim((t - 14.85 - d) / .8)); if (t < 14.85 + d || (i === 0 && S.toma > 0)) return;
    moldura(c, im, mix(x0, 356, k) - (i > 0 ? S.toque * 900 : 0), mix(1690, y, k), mix(150, w, k) * (i === 0 ? 1 - .04 * S.ap : 1)); });
  toque(c, 545, mix(1130, 868, sai3(S.dedo)), S.dedo, S.ap);
  c.save(); c.translate(0, -2300 * S.sobe);
  if (S.toma > 0) { const k = S.toma; moldura(c, hora1, mix(356, 540, k), mix(800, 960, k), mix(w, 1240, k), { h: mix(322, 2500, k), r: mix(56, 90, k), lw: mix(4.6, 9, k), texto: 1 - lim(k * 3.5) });
    frase(c, t, ["Consulta", "marcada."], 560, 210, 17.5, 30, TINTA);
    if (S.bolha > 0) { const e = lim(S.bolha); moldura(c, confirma, 490, 1090 + (1 - e) * 200, 828, { a: e, r: [56, 56, 56, 10], linha: "#e0e0e4", lw: 2, fundo: "#f7f7fa", margem: [.03, .05] }); } }
  c.restore();
}
let vez = Promise.resolve();
window.quadro = (t) => (vez = vez.then(async () => {
  tl.seek(t, false);
  if (mac.on) { const im = await rec("intro", Math.round(Math.min(137, 24 + t * 34))); est.mac.tela((c, w, h) => c.drawImage(im, 0, 0, w, h)); }
  if (fone.on) { const casa = await rec("chat", 0), im = await rec("chat", Math.min(251, Math.round(faixa(CHAT, t) * 30))); est.fone.tela((c, w, h) => { const e = w / im.width, topo = ILHA * w; c.drawImage(im, 0, 0, im.width, 6, 0, 0, w, topo + 2); c.drawImage(im, 0, topo, w, im.height * e);
    const ab = lim((t - 10.1) / .42); if (t >= 10.1 && ab < 1) { // a gravação abre o chat num quadro só: aqui a janela dela sobe até o lugar
      const k = sai3(ab), h1 = im.height * e; c.drawImage(casa, 0, topo, w, h1); c.fillStyle = `rgba(255,255,255,${.4 * k})`; c.fillRect(0, topo, w, h1);
      c.save(); c.globalAlpha = lim(ab * 4); c.translate(0, (1 - k) * h1 * .8); c.beginPath(); c.roundRect(w * .052, topo + h1 * .1, w * .896, h1 * .8, w * .07); c.clip(); c.drawImage(im, 0, topo, w, h1); c.restore(); } /* a página começa abaixo da ilha, como no aparelho */ }); }
  est.mac.por(mac); est.fone.por(fone);
  if (mac.on) { // dentro da tela o busto é cortado na borda de baixo dela, como no site; a borda desce com o notebook e ele aparece inteiro
    const a = est.mac.ponto(0, 1.075), z = est.mac.ponto(1, 1.075), c = est.mac.ponto(.785, .72), h0 = .4 * (z[0] - a[0]), k = S.sai;
    busto({ ...b, px: mix(c[0], b.px, k), py: mix(c[1] + (1 - S.nasce) * h0 * .55, b.py, k), h: h0 * (b.h / h0) ** k, corte: [a, z] });
  } else busto(b);
  if (S.wipe < 1) lado(x, t, false);
  if (S.wipe > 0) { // a fita é a borda: de um lado escuro, do outro claro
    if (S.wipe < 1) { const an = -.98, d = mix(1650, -1650, S.wipe), nx = -Math.sin(an), ny = Math.cos(an), cx = W / 2 + nx * d, cy = H / 2 + ny * d; lado(fx, t, true); x.save(); x.translate(cx, cy); x.rotate(an); x.beginPath(); x.rect(-3000, 0, 6000, 5000); x.rotate(-an); x.translate(-cx, -cy); x.clip(); x.drawImage(folha, 0, 0); x.restore(); poeFita(x, cx - nx * 340 - 85, cy - ny * 340 + 125, 2.3, an + .7); }
    else lado(x, t, true);
  }
  cartoes(x, t);
  if (fone.on && S.toma < .3) { const d = dedoFone(t); if (d) toque(x, d.p[0], d.p[1], d.a, d.ap); }
  nota(x, "MVP · conversa demonstrativa", 262, S.nota, "#74747c");
  if (t >= 19.2) { frase(x, t, ["Sua clínica pode", "atender assim."], 340, 150, 19.75, 30, TINTA);
    if (S.bot > 0) { const k = S.bot, y = 1170 + (1 - k) * 120; x.globalAlpha = lim(k * 2); x.fillStyle = TINTA; x.beginPath(); x.roundRect(110, y, 860, 142, 71); x.fill(); x.fillStyle = "#fff"; fonte(x, 48, 500); x.fillText("Chamar no WhatsApp", 172, y + 88); x.beginPath(); x.arc(899, y + 71, 50, 0, 7); x.fill(); x.strokeStyle = TINTA; x.lineWidth = 5; x.beginPath(); x.moveTo(878, y + 71); x.lineTo(920, y + 71); x.moveTo(902, y + 53); x.lineTo(920, y + 71); x.lineTo(902, y + 89); x.stroke(); x.globalAlpha = 1;
      x.fillStyle = "#fff"; x.globalAlpha = k; x.beginPath(); x.roundRect(300, y + 170, 480, 62, 31); x.fill(); x.globalAlpha = 1; nota(x, "celiopedro.is-a.dev", y + 211, k, TINTA, "center", W / 2); nota(x, "Projeto Hipócrates · MVP", y + 282, k, TINTA, "center", W / 2); } }
}));
window.duracao = DUR;
if (!q.has("render")) { const w = document.documentElement, e = () => { $("#filme").style.transform = `scale(${Math.min(w.clientWidth / W, w.clientHeight / H)})`; }; e(); addEventListener("resize", e); }
if (q.has("t") || q.has("render")) await quadro(+q.get("t") || 0);
else { const t0 = performance.now(); (async function anda() { await quadro(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(anda); })(); }
window.pronto = true;
