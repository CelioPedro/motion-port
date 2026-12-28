// Alguém acessa o portfólio e explora: digita o endereço, vê a intro, passa o cursor, vai para o celular, abre dois projetos e chama.
// Fundo e tipografia: o palco do site (templates/palco). Aparelhos: templates/estudio.js. Telas: gravações de verdade (gravar.ts).
// Função do tempo: await window.quadro(t). Com o servidor no ar: ?t=8.2 mostra um instante; sem ?t, toca em laço.
import gsap from "gsap";
import { Stage } from "/templates/palco/stage.js";
import { view } from "/templates/palco/core.js";
import { noRoteiro } from "./tempo.js";
import { estudio, imagem } from "/templates/estudio.js";
const W = 1080, H = 1920, M = 76, DUR = 25, q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s);
Object.defineProperty(window, "innerWidth", { get: () => W }); Object.defineProperty(window, "innerHeight", { get: () => H });
const lim = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, k) => a + (b - a) * k, ES = gsap.parseEase("power3.inOut");
await Promise.all(["900 80px Satoshi", "500 40px Satoshi", '500 26px "JetBrains Mono"'].map((f) => document.fonts.load(f)));

// ── palco ──
const K = 2418 / 2402, silBox = (cx, top, w) => { const asp = W / H, a = w / .456, ph = a / K; return { x: ((cx - .5) * asp - .558 * a + .0496 * a) / asp + .5, top, h: ph * .8335 }; };
const S = { cx: .62, top: .24, w: .42, silA: 0, ringA: 0, ang: 0, ringY: .37, floorA: 0, gridA: .05, dolly: 0, pitch: 0, wipe: 0, invert: 0 };
const estado = () => ({ sil: silBox(S.cx, S.top, S.w), silA: S.silA, ringA: S.ringA, ringR: .47, ringSpeed: 0, ringY: S.ringY, floorA: S.floorA, gridA: S.gridA, dolly: S.dolly, pitch: S.pitch, yaw: 0, fade: 1, tile: 1 });
const st = new Stage($("#stage"), estado()); await st.init(); st.setActive(true);
for (let i = 0; i < 200 && !st.compMat.uniforms.uPhotoOn.value; i++) await new Promise((r) => setTimeout(r, 20));
st.bgMat.uniforms.uCol.value = 262; st.bgMat.uniforms.uMargin.value = 32;
const T = {}, itens = [];
const fala = (id, text, x, y, size, mode = "rise", o = {}) => { T[id] = { p: 0, out: 0, dim: 1 }; itens.push({ id, text, size: Math.min(size, st.type.fit(text, 880, { track: -.012 })), x, y, mode, exit: "rise", track: -.012, ...o }); };
fala("i", "ACESSA AÍ", M, 620, 230, "rise", { period: true });
fala("a1", "DESENVOLVEDOR", M, 440, 200); fala("a2", "WEB E MOBILE", M, 566, 200, "rise", { period: true });
fala("b1", "DESIGNER", M, 480, 200); fala("b2", "UI/UX", M, 650, 200, "rise", { period: true });
fala("p", "PROJETOS", M, 430, 230, "rise", { period: true });
fala("h", "HIPÓCRATES", M, 480, 230, "rise", { period: true }); fala("g", "GLOBAL REUSE", M, 480, 230, "rise", { period: true });
fala("v1", "VAMOS", M, 740, 220, "scramble"); fala("v2", "CRIAR", M, 925, 220, "scramble"); fala("v3", "ALGO", M, 1110, 220, "scramble", { period: true });
st.type.layout(itens);

// ── aparelhos ──
const est = await estudio($("#aparelhos"), +q.get("ss") || 1.5), anel = est.anel(st.tileMat.uniforms.uAtlas.value.image);
const mac = { on: 1, s: 1.95, rx: .1, ry: .24, rz: -.04, u: .5, v: .055, px: 560, py: 900 }, fone = { on: 0, s: 1.45, rx: 0, ry: 0, rz: 0, u: .5, v: .5, px: 540, py: 1090 };
const roda = { on: 0, px: 540, py: 1050, raio: .1, incl: .5, tam: 0, ang: 0 };
const dedo = { on: 0, u: .5, v: .7, ap: 0 }, sel = { on: 0, k: 0 }, cur = { on: 0, x: 1150, y: 1600 }, bot = { on: 0, k: 0, mola: 0 }, pe = { h: 0, g: 0, url: 0 };

// ── coreografia ── tempos do roteiro; tempo.js encaixa nas batidas da música
const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut", duration: 1 } });
const entra = (ids, t, d = .8, passo = .09) => ids.forEach((i, k) => tl.fromTo(T[i], { p: 0 }, { p: 1, duration: d, ease: "power2.out" }, t + k * passo));
const sai = (ids, t, d = .32) => ids.forEach((i, k) => tl.to(T[i], { out: 1, duration: d, ease: "none" }, t + k * .04));
const glitch = []; const falha = (t, d = .2, a = 1) => glitch.push([t, d, a]);
const ENTER = 1.6; // a gravação do site começa aqui
tl.set(T.i, { p: 1 }, 0); T.i.p = 1; sai(["i"], ENTER - .1, .3);
// 1 · digita o endereço, bem de perto; Enter, e a câmera recua enquanto a intro começa
tl.to(mac, { ry: .1, s: 2.05, px: 540, duration: 1.5, ease: "sine.inOut" }, 0);
tl.to(mac, { s: .6, rx: .1, ry: -.2, rz: 0, u: .5, v: .5, px: 540, py: 960, duration: 1.35, ease: "power3.inOut" }, ENTER - .1);
tl.fromTo(S, { floorA: 0 }, { floorA: 1, pitch: .16, dolly: .25, gridA: .03, duration: 1.2 }, ENTER);
// 2 · no glitch da intro, o anel salta da tela e gira em volta do computador
const g0 = ENTER + 1.72; falha(g0, .2, .8);
tl.set(roda, { on: 1 }, g0).to(roda, { raio: 1.5, tam: .4, duration: .9, ease: "back.out(1.5)" }, g0).fromTo(roda, { ang: -2.6 }, { ang: 2.5, duration: 5.2, ease: "power1.out" }, g0);
tl.to(mac, { s: .58, py: 1010, rx: .14, ry: .24, duration: 1.7 }, g0 - .1);
entra(["a1", "a2"], ENTER + 2.35); sai(["a1", "a2"], ENTER + 3.95);
// 3 · o círculo que vira o lado claro na tela continua para fora dela
const w0 = ENTER + 4.12; tl.to(S, { wipe: 1, duration: .8, ease: "power2.in" }, w0).set(S, { wipe: 0, invert: 1 }, w0 + .8);
tl.to(mac, { ry: -.26, s: .6, duration: 1.7 }, w0 - .1); entra(["b1", "b2"], w0 + .45); sai(["b1", "b2"], ENTER + 5.4, .22);
// 4 · o site abre; a câmera entra e a pessoa passa o cursor no nome
const h0 = ENTER + 5.6; falha(h0, .16, .7); tl.set(S, { invert: 0 }, h0).to(roda, { raio: 3.4, tam: .5, duration: .8, ease: "power2.in" }, h0).set(roda, { on: 0 }, h0 + .8);
tl.to(mac, { s: 1.12, ry: .16, rx: .05, u: .52, v: .5, py: 900, duration: 1.25 }, h0 + .25).to(mac, { ry: -.05, s: 1.2, duration: 1.4, ease: "sine.inOut" }, h0 + 1.5);
falha(h0 + 2.62, .14, .6);
// 5 · a moldura de seleção pega o computador; o cursor puxa o canto e ele vira celular
const c0 = 10.1; tl.to(mac, { s: .56, ry: 0, rx: .04, u: .5, v: .5, px: 540, py: 960, duration: .8 }, c0 - .3);
tl.fromTo(sel, { on: 0 }, { on: 1, duration: .25, immediateRender: false }, c0 + .45).set(cur, { on: 1 }, c0).to(cur, { x: 1, y: 1, duration: .01 }, 0);
tl.fromTo(sel, { k: 0 }, { k: 1, duration: .85, ease: "power4.inOut" }, c0 + .85);
tl.to(mac, { s: .16, ry: 1.2, duration: .5, ease: "power3.in" }, c0 + .85).set(mac, { on: 0 }, c0 + 1.33);
tl.set(fone, { on: 1 }, c0 + 1.2).fromTo(fone, { s: .5, ry: -1.5 }, { s: 1.4, ry: 0, duration: .8, ease: "power3.out", immediateRender: false }, c0 + 1.2);
tl.to(sel, { on: 0, duration: .15 }, c0 + 2).set(cur, { on: 0 }, c0 + 2);
// 6 · desce com o dedo até os projetos
const F0 = 12.1; const passa = (t) => tl.set(dedo, { u: .62, v: .74 }, t).to(dedo, { on: 1, ap: 1, duration: .1 }, t).to(dedo, { v: .34, duration: .5, ease: "power3.out" }, t + .08).to(dedo, { on: 0, ap: 0, duration: .15 }, t + .5);
passa(F0 + .1); passa(F0 + 1.05);
tl.to(fone, { ry: .22, rx: .05, duration: 1.1 }, F0).to(fone, { ry: -.14, duration: 1.2 }, F0 + 1.1);
entra(["p"], F0 + .55, .7); sai(["p"], 14.2, .25);
// 7 · toca em Hipócrates: abre no celular e o computador chega junto
const A = 14.2; tl.set(dedo, { u: .24, v: .79 }, A - .4).to(dedo, { on: 1, duration: .15 }, A - .35).to(dedo, { ap: 1, duration: .08 }, A - .1).to(dedo, { on: 0, ap: 0, duration: .2 }, A + .1);
tl.set(mac, { on: 1, s: .5, ry: .9, rx: .06, px: -700, py: 880, u: .5, v: .5 }, A).to(mac, { px: 500, s: .57, ry: .22, duration: 1, ease: "power3.out" }, A + .12);
tl.to(fone, { s: .98, px: 812, py: 1080, ry: -.28, rx: .03, duration: .95 }, A);
entra(["h"], A + .35, .8); tl.to(pe, { h: 1, duration: .3 }, A + .8);
tl.to(mac, { ry: .08, duration: 1.8, ease: "sine.inOut" }, A + 1.12).to(fone, { ry: -.12, duration: 1.8, ease: "sine.inOut" }, A + .95);
// 8 · passa para o lado: Global Reuse nas duas telas
const B = 17; sai(["h"], B - .15, .3); tl.to(pe, { h: 0, duration: .2 }, B - .15);
tl.set(dedo, { u: .85, v: .62 }, B - .1).to(dedo, { on: 1, ap: 1, duration: .1 }, B - .1).to(dedo, { u: .15, duration: .5, ease: "power3.inOut" }, B).to(dedo, { on: 0, ap: 0, duration: .15 }, B + .45);
tl.to(mac, { ry: -.2, px: 580, duration: 1 }, B).to(fone, { ry: .26, px: 250, duration: 1 }, B);
entra(["g"], B + .3, .8); tl.to(pe, { g: 1, duration: .3 }, B + .75);
tl.to(mac, { ry: -.06, duration: 1.7, ease: "sine.inOut" }, B + 1).to(fone, { ry: .1, duration: 1.7, ease: "sine.inOut" }, B + 1);
// 9 · contato no celular; o toque no botão faz ele sair da tela
const C = 19.6; sai(["g"], C - .1, .3); tl.to(pe, { g: 0, duration: .2 }, C - .1);
tl.to(mac, { px: 1900, ry: -.9, duration: .7, ease: "power3.in" }, C).set(mac, { on: 0 }, C + .72);
tl.to(fone, { s: 1.55, px: 540, py: 1000, ry: -.1, rx: 0, duration: .95 }, C);
tl.set(dedo, { u: .5, v: .8 }, C + .95).to(dedo, { on: 1, duration: .15 }, C + 1).to(dedo, { u: .34, v: .612, duration: .45 }, C + 1).to(dedo, { ap: 1, duration: .08 }, C + 1.5).to(dedo, { on: 0, ap: 0, duration: .2 }, C + 1.62);
const E = C + 1.6; tl.set(bot, { on: 1 }, E).to(bot, { k: 1, duration: .75, ease: "back.inOut(1.3)" }, E);
tl.to(fone, { py: 3000, rz: -.18, duration: .7, ease: "power3.in" }, E + .05).set(fone, { on: 0 }, E + .75);
falha(E + .5, .28); tl.set(S, { silA: 1, ringA: 1, floorA: 0, pitch: 0, dolly: 0, gridA: .05 }, E + .5);
tl.fromTo(S, { w: .52, top: .17 }, { w: .42, top: .24, duration: 1.6, ease: "power3.out", immediateRender: false }, E + .5).fromTo(S, { ang: 0 }, { ang: 1.9, duration: DUR - E - .5, ease: "power1.out", immediateRender: false }, E + .5);
entra(["v1", "v2", "v3"], E + .75, .7, .1); tl.to(bot, { mola: 1, duration: .5, ease: "expo.out" }, E + 1.7).to(pe, { url: 1, duration: .4 }, E + 1.9);

// ── telas ──
const cache = new Map();
const rec = (n, k) => { const u = `./telas/landing/${n}/${String(k).padStart(4, "0")}.jpg`; if (!cache.has(u)) { cache.set(u, imagem(u)); if (cache.size > 16) cache.delete(cache.keys().next().value); } return cache.get(u); };
const faixa = (ks, t) => { let a = ks[0]; for (const b of ks) { if (t < b[0]) return mix(a[1], b[1], lim((t - a[0]) / (b[0] - a[0] || 1))); a = b; } return a[1]; };
const SITE = [[ENTER, 0], [h0 + 1.2, 6.8], [h0 + 2.62, 9.2], [h0 + 3.4, 10.1]], TOQUE = [[c0, 0], [F0, .5], [F0 + .85, 1.7], [F0 + 1.05, 2.05], [F0 + 1.75, 3.1], [16, 5]];
const cobre = (x, im, dx, dy, w, h) => { const e = Math.max(w / im.width, h / im.height); x.drawImage(im, dx, dy, im.width * e, im.height * e); };
const URL_ = "celiopedro.is-a.dev", TECLAS = [0, .082, .268, .448, .52, .632, .758, .892, 1.08, 1.196].map((v) => v + .15), letras = (t) => TECLAS.filter((v) => t >= v).length; // ataques das teclas gravadas em som.ts
const f30 = (v) => Math.round(v * 30);
async function telaMac(t) {
  if (t < 13) {
    const im = t >= ENTER ? await rec("mac", Math.min(329, f30(faixa(SITE, t)))) : null;
    est.mac.tela((x, w, h) => {
      x.fillStyle = "#0a0a0a"; x.fillRect(0, 0, w, h); if (im) x.drawImage(im, 0, 150);
      x.fillStyle = "#191919"; x.fillRect(0, 0, w, 150); x.fillStyle = "#4a4a4a"; for (const i of [0, 1, 2]) { x.beginPath(); x.arc(70 + i * 46, 100, 13, 0, 7); x.fill(); }
      const bx = w / 2 - 420, by = 64, bw = 840, bh = 72; x.fillStyle = "#0a0a0a"; x.fillRect(bx, by, bw, bh);
      if (t < ENTER) { x.strokeStyle = "#ededed"; x.lineWidth = 3; x.strokeRect(bx, by, bw, bh); for (const [a, b] of [[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]]) { x.fillStyle = "#0b0b0b"; x.fillRect(a - 8, b - 8, 16, 16); x.strokeRect(a - 8, b - 8, 16, 16); } }
      x.font = '500 46px "JetBrains Mono"'; x.fillStyle = "#ededed"; const s = URL_.slice(0, letras(t)), l = x.measureText(URL_).width; x.fillText(s, w / 2 - l / 2, by + 52);
      if (letras(t) >= 3) { const q0 = x.measureText(s).width, resto = URL_.slice(s.length); // o navegador completa o endereço
        if (t < 1.5) { x.fillStyle = "#3d3d3d"; x.fillRect(w / 2 - l / 2 + q0, by + 10, x.measureText(resto).width, 52); x.fillStyle = "#ededed"; } x.fillText(resto, w / 2 - l / 2 + q0, by + 52); }
      if (t < ENTER && t < 1.5) x.fillRect(w / 2 - l / 2 + x.measureText(s).width + 5, by + 12, 5, 48);
    });
  } else {
    const k = ES(lim((t - B) / .6)), a = k < 1 ? await rec("hip-mac", Math.min(215, 116 + f30((t - A) * .6))) : null, b = k > 0 ? await rec("gr-mac", Math.min(605, 505 + f30(t - B))) : null;
    est.mac.tela((x, w, h) => { if (a) cobre(x, a, -k * w, 0, w, h); if (b) cobre(x, b, (1 - k) * w, 0, w, h); });
  }
}
async function telaFone(t) {
  const ab = lim((t - A) / .5), k = ES(lim((t - B) / .6)), d = ES(lim((t - C) / .6));
  const s = ab < 1 ? await rec("fone", Math.min(239, f30(faixa(TOQUE, t)))) : null, a = ab > 0 && k < 1 ? await rec("hip-fone", Math.min(215, 112 + f30((t - A) * .25))) : null, b = k > 0 && d < 1 ? await rec("gr-fone", Math.min(605, 505 + f30(t - B))) : null, c = d > 0 ? await rec("contato", Math.min(104, f30(t - C + .45))) : null;
  est.fone.tela((x, w, h) => {
    if (s) cobre(x, s, 0, 0, w, h);
    if (a) { x.save(); if (ab < 1) { x.beginPath(); x.arc(.24 * w, .79 * h, Math.pow(ab, 1.6) * h * 1.1, 0, 7); x.clip(); } cobre(x, a, -k * w, 0, w, h); x.restore(); }
    if (b) cobre(x, b, (1 - k) * w, -d * h, w, h); if (c) cobre(x, c, 0, (1 - d) * h, w, h);
  });
}

// ── traço por cima ──
const c = $("#traco").getContext("2d");
function moldura(x, y, w, h, nota, a = 1, esc = 0) {
  c.globalAlpha = a; for (const [cor, l] of [["#0b0b0b", 7], ["#ededed", 3]]) { c.strokeStyle = cor; c.lineWidth = l; c.strokeRect(x, y, w, h); }
  for (const [p, r] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { c.fillStyle = "#0b0b0b"; c.fillRect(p - 12, r - 12, 24, 24); c.strokeRect(p - 10, r - 10, 20, 20); }
  if (nota) { c.font = '500 30px "JetBrains Mono"'; const l = c.measureText(nota).width + 32; c.fillStyle = esc ? "#0b0b0b" : "#ededed"; c.fillRect(x + w / 2 - l / 2, y + h + 24, l, 50); c.fillStyle = esc ? "#ededed" : "#0b0b0b"; c.textAlign = "center"; c.fillText(nota, x + w / 2, y + h + 60); c.textAlign = "left"; }
  c.globalAlpha = 1;
}
function mais(x, y, r) { for (const [cor, l] of [["#0b0b0b", 10], ["#ededed", 4]]) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke(); } }
const nota = (s, a, y) => { if (a <= 0) return; c.globalAlpha = a; c.font = '500 32px "JetBrains Mono"'; c.fillStyle = "#a3a3a3"; c.fillText(s, M + 6, y); c.globalAlpha = 1; };
function traco(t) {
  c.clearRect(0, 0, W, H);
  if (sel.on > 0) { // de 1440 de largura para 390, puxando o canto
    const a = [120, 660, 840, 610], b = [262, 505, 556, 1170], r = a.map((v, i) => mix(v, b[i], sel.k)), e = (1 - sel.on) * 50;
    moldura(r[0] - e, r[1] - e, r[2] + e * 2, r[3] + e * 2, `${Math.round(mix(1440, 390, sel.k))} × ${Math.round(mix(900, 844, sel.k))}`, sel.on);
    const ch = ES(lim((t - c0 - .3) / .5)); mais(mix(1100, r[0] + r[2] + e, ch), mix(1700, r[1] + r[3] + e, ch), 26);
  }
  if (t > h0 + 1.45 && t < c0 - .1) { // o cursor da visita, por cima do que o site desenha na mesma posição
    const g = faixa(SITE, t), CS = [[7.6, 1250, 760], [8.3, 720, 470], [8.9, 520, 330], [9.6, 700, 520], [11, 760, 500]]; let a = CS[0], p = a;
    for (const b of CS) { if (g < b[0]) { const k = gsap.parseEase("power2.inOut")(lim((g - a[0]) / (b[0] - a[0] || 1))); p = [0, mix(a[1], b[1], k), mix(a[2], b[2], k)]; break; } a = p = b; }
    c.globalAlpha = lim((t - h0 - 1.45) / .15) * lim((c0 - .1 - t) / .15); mais(...est.mac.ponto(p[1] / 1440, (75 + p[2]) / 931), 26); c.globalAlpha = 1;
  }
  if (dedo.on > 0) { const [x, y] = est.fone.ponto(dedo.u, dedo.v), r = 46 - 14 * dedo.ap; c.globalAlpha = dedo.on; c.fillStyle = "rgba(237,237,237,.35)"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); for (const [cor, l] of [["#0b0b0b", 8], ["#ededed", 4]]) { c.strokeStyle = cor; c.lineWidth = l; c.stroke(); } c.globalAlpha = 1; }
  nota("Triagem de saúde com IA · MVP", pe.h, 545); nota("Compra e reciclagem · Protótipo", pe.g, 545);
  if (bot.on) { // o botão do site sai do celular e vira a chamada
    if (fone.on) { const p = est.fone.ponto(16 / 390, 494 / 844), r = est.fone.ponto(236 / 390, 536 / 844); bot.de = [p[0], p[1], r[0] - p[0], r[1] - p[1]]; }
    bot.origem ??= bot.de; const a = bot.origem, b = [M, 1170, 850, 136], k = bot.k, [x, y, w, h] = a.map((v, i) => mix(v, b[i], k)), u = w / 850;
    c.fillStyle = "#0b0b0b"; c.fillRect(x, y, w, h); c.strokeStyle = "#ededed"; c.lineWidth = 3; c.strokeRect(x, y, w, h);
    c.fillStyle = "#ededed"; c.font = `500 ${47 * u}px "JetBrains Mono"`; c.fillText("CHAMAR NO WHATSAPP", x + 56 * u, y + h / 2 + 17 * u);
    c.lineWidth = 5 * u; c.beginPath(); const X = x + 748 * u, Y = y + h / 2 + 17 * u; c.moveTo(X, Y); c.lineTo(X + 34 * u, Y - 34 * u); c.moveTo(X + 6 * u, Y - 34 * u); c.lineTo(X + 34 * u, Y - 34 * u); c.lineTo(X + 34 * u, Y - 6 * u); c.stroke();
    if (bot.mola > 0) { const e = mix(60, 20, bot.mola); moldura(x - e, y - e, w + e * 2, h + e * 2, URL_, bot.mola, 1); }
  }
}
let vez = Promise.resolve();
window.quadro = (video) => (vez = vez.then(async () => {
  const t = noRoteiro(video);
  tl.seek(Math.max(0, t - 1 / 60), false); const antes = S.ang; tl.seek(t, false);
  st.cur = estado(); st.tgt = estado(); st.time = t; st.angle = S.ang; st.angVel = (S.ang - antes) * 60; st.depth.v = 0; view.y = 0;
  st.glitchUntil = -1; for (const [g, d, a] of glitch) if (t >= g && t < g + d) (st.glitchUntil = t + 1), (st.glitchAmp = a);
  st.setInvert(S.invert); if (S.wipe > 0) st.setWipe(mac.px, mac.py, S.wipe * 1250); else st.setWipe(0, 0, 0);
  for (const id in T) Object.assign(st.type.get(id), T[id]); st.type.dirty = true; st.frame(0);
  if (mac.on) await telaMac(t); if (fone.on) await telaFone(t);
  // origem do botão: calculada no instante do toque, para valer em qualquer ordem de quadros
  if (bot.on && !bot.origem) { tl.seek(E, false); est.fone.por(fone); traco(E); tl.seek(t, false); }
  est.mac.por(mac); est.fone.por(fone); anel(roda); est.desenhar(); traco(t);
}));
window.duracao = DUR;
if (!q.has("render")) { const w = document.documentElement, e = () => { $("#filme").style.transform = `scale(${Math.min(w.clientWidth / W, w.clientHeight / H)})`; }; e(); addEventListener("resize", e); }
if (q.has("t") || q.has("render")) await quadro(+q.get("t") || 0);
else { const t0 = performance.now(); (async function anda() { await quadro(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(anda); })(); }
window.pronto = true;
