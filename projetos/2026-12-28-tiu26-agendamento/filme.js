// O filme inteiro é função do tempo: window.quadro(t) desenha o segundo t sempre igual.
// Abra com o servidor no ar (npm run dev). ?t=8.2 mostra um instante; sem ?t, toca em laço.
import gsap from "gsap";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(CustomEase);
CustomEase.create("casa", "0.16,1,0.3,1");
CustomEase.create("corte", "0.7,0,0.2,1");
const LANDING = new URLSearchParams(location.search).get("v") !== "campanha"; // ?v=campanha: versão só com o app
const EXTRA = LANDING ? 5.2 : 0;     // segundos que a cena da landing acrescenta
const DUR = 21 + EXTRA, W = 1080, H = 1920;
const $ = (s) => document.querySelector(s);
const q = new URLSearchParams(location.search);

// ── cena 3D ──
const r = new THREE.WebGLRenderer({ canvas: $("#c"), antialias: true, alpha: true, preserveDrawingBuffer: true });
r.setPixelRatio(+q.get("ss") || 1); r.setSize(W, H, false);
r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = 1.15;
const cena = new THREE.Scene();
cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture;
cena.environmentIntensity = 0.8;
const luz = new THREE.DirectionalLight("#fff", 2.4); luz.position.set(-4, 5, 6); cena.add(luz);
const contra = new THREE.DirectionalLight("#dfe4ff", 3); contra.position.set(5, 3, -4); cena.add(contra);
const cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 100); cam.position.z = 9.6;
const PPU = H / (2 * 9.6 * Math.tan((12 * Math.PI) / 180)); // pixels por unidade no plano z = 0

const img = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `./telas/${n}.png`; });
const nomes = ["1-servico", "2-horario", "3-horario-marcado", "4-revisao", "6-whatsapp", "7-equipe"];
const T = Object.fromEntries(await Promise.all(nomes.map(async (n) => [n, await img(n)])));
const alvos = await fetch("./telas/alvos.json").then((x) => x.json());

// landing gravada quadro a quadro (30 fps); números = quadros originais da gravação
const faixa = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const quadros = async (dev, ns) => Object.fromEntries(await Promise.all(ns.map(async (n) => [n, await img0(`landing/${dev}/${String(n).padStart(4, "0")}.jpg`)])));
const img0 = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `./telas/${n}`; });
const LP = LANDING ? { fone: await quadros("phone", [...faixa(150, 215), ...faixa(690, 785)]), mac: await quadros("desktop", [...faixa(165, 225), ...faixa(480, 600)]) } : null;

async function aparelho(url, material, eixo, tam, giro, cw, ch, tinta) {
  const m = (await new GLTFLoader().loadAsync(url)).scene;
  const cv = Object.assign(document.createElement("canvas"), { width: cw, height: ch });
  const tex = new THREE.CanvasTexture(cv);
  Object.assign(tex, { colorSpace: THREE.SRGBColorSpace, anisotropy: 16, flipY: true });
  let tela;
  m.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.name === material) { tela = o; o.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); }
    else if (tinta && o.material.metalness > 0.5 && o.material.color?.getHSL({}).l > 0.35) (o.material = o.material.clone()).color.set(tinta);
  });
  const dentro = new THREE.Group(); dentro.add(m); dentro.rotation.y = giro;
  const d = new THREE.Box3().setFromObject(dentro).getSize(new THREE.Vector3());
  dentro.scale.setScalar(tam / d[eixo]);
  const g = new THREE.Group(); g.add(dentro); g.updateMatrixWorld(true);
  const cx = new THREE.Box3().setFromObject(tela);
  cena.add(g);
  return { g, cv, x: cv.getContext("2d"), tex, cx };
}
const [fone, mac] = await Promise.all([
  aparelho("/templates/modelos/iphone15pro.glb", "ZVpJkazCvASOIpG", "y", 1.7, Math.PI, 1170, 2532),
  aparelho("/templates/modelos/macbookpro16.glb", "sfCQkHOWyrsLmor", "x", 3.4, 0, 2880, 1862, "#3a3b3f"),
]);

// põe o ponto (u,v) da tela do aparelho no pixel (px,py) do quadro
const v = new THREE.Vector3();
function posicionar(a, s) {
  a.g.visible = s.on > 0; if (!a.g.visible) return;
  a.g.rotation.set(s.rx, s.ry, s.rz); const z = a === fone ? 1.8 : -1.8, k = (9.6 - z) / 9.6; // o celular fica à frente do MacBook, com o mesmo tamanho aparente
  a.g.scale.setScalar(s.s * k);
  const { min, max } = a.cx;
  v.set(min.x + (max.x - min.x) * s.u, max.y - (max.y - min.y) * s.v, max.z + (min.z - max.z) * s.v * (a === mac ? 1 : 0.5));
  v.multiplyScalar(s.s * k).applyEuler(a.g.rotation);
  a.g.position.set((s.px - W / 2) / PPU * k, (H / 2 - s.py) / PPU * k, z).sub(v);
}

// ── estado animado ──
const F = { on: 0, u: 0.5, v: 0.5, px: 540, py: 2900, s: 1.5, rx: 0.1, ry: -0.7, rz: 0.08 };
const C = { on: 0, u: 0.5, v: 0.5, px: 540, py: 960, s: 0.68, rx: 0.12, ry: 0.55, rz: 0 };
const S = { i: 0, brilho: 0 };          // tela atual do celular (fração = empurrando para a próxima)
const G = { fone: LANDING ? 150 : 0, mac: 0, k: 0 }; // quadro da landing em cada aparelho (0 = mostra o app); k: empurra para o app
const L = { zap: 0, card: 0 };          // foco: escurece o que está em volta do trecho importante
const D = { x: 195, y: 900, a: 0, p: 0 }; // dedo: posição na tela (px do app), opacidade, pressão
const telas = ["1-servico", "2-horario", "3-horario-marcado", "4-revisao", "6-whatsapp"];
const centro = (n) => ({ x: alvos[n].x + alvos[n].width / 2, y: alvos[n].y + alvos[n].height / 2 });

function foco(x, cv, a, l, t, w, h, k, raio) {
  x.beginPath(); x.rect(0, 0, cv.width, cv.height); x.roundRect(l * k, t * k, w * k, h * k, raio * k);
  x.fillStyle = `rgba(5,5,5,${0.62 * a})`; x.fill("evenodd");
}
function pintarFone() {
  const { x, cv, tex } = fone, a = Math.min(telas.length - 1, Math.floor(S.i)), k = S.i - a;
  x.clearRect(0, 0, cv.width, cv.height);
  if (G.fone && G.k < 1) {
    x.drawImage(LP.fone[Math.round(G.fone)], -G.k * cv.width * 0.3, 0, cv.width, cv.height);
    if (G.k > 0) x.drawImage(T[telas[0]], (1 - G.k) * cv.width, 0);
    tex.needsUpdate = true; return;
  }
  x.drawImage(T[telas[a]], -k * cv.width * 0.3, 0);
  if (k > 0) { x.fillStyle = `rgba(0,0,0,${0.25 * k})`; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(T[telas[a + 1]], (1 - k) * cv.width, 0); }
  if (L.zap > 0) foco(x, cv, L.zap, 12, 361, 311, 133, 3, 14);
  if (D.a > 0) {
    x.globalAlpha = D.a; x.beginPath(); x.arc(D.x * 3, D.y * 3, 78 - 18 * D.p, 0, 7);
    x.fillStyle = `rgba(11,11,11,${0.28 + 0.3 * D.p})`; x.fill(); x.lineWidth = 7; x.strokeStyle = "#fff"; x.stroke(); x.globalAlpha = 1;
  }
  tex.needsUpdate = true;
}
function pintarMac() { const { x, cv, tex } = mac; x.fillStyle = "#f8eee8"; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(G.mac ? LP.mac[Math.round(G.mac)] : T["7-equipe"], 0, 0, 2880, 1800); if (L.card > 0) foco(x, cv, L.card, 345, 461, 343, 98, 2, 12); tex.needsUpdate = true; }

// ── fundo ── poucas trocas, só onde contam a história: a pergunta e o amanhecer
const PRETO = "#050505", CLARO = "#ededed";
const trocas = [
  { t: 2.6, d: 0, para: CLARO },             // "Quem responde?"
  { t: 4.2, d: 0.6, para: PRETO },           // volta a noite
  { t: 15.2 + EXTRA, d: 0.95, para: CLARO }, // amanhece com o relógio e fica claro até o fim
];
const corte = gsap.parseEase("corte");
function fundo(t) {
  // em "Quem responde?" o celular passa inteiro na frente do texto; depois a faixa das legendas se fecha
  $("#c").style.setProperty("--faixa", `${-140 + 780 * corte(Math.min(1, Math.max(0, (t - 4.2) / 0.45)))}px`);
  let base = PRETO, n = null;
  for (const c of trocas) { if (t >= c.t + c.d) base = c.para; else if (t >= c.t) n = c; }
  $("#base").style.background = base;
  const e = $("#novo").style; e.display = n ? "block" : "none"; if (!n) return;
  e.background = n.para;
  e.clipPath = `inset(${(1 - corte((t - n.t) / n.d)) * 100}% 0 0 0)`; // sobe do rodapé
}

// ── linha do tempo ──
const tl = gsap.timeline({ paused: true, defaults: { ease: "casa", duration: 0.9 } });
const entra = (s, t, d = 0.8) => tl.fromTo(`${s} .l i`, { yPercent: 118 }, { yPercent: 0, duration: d, stagger: 0.07 }, t);
const sai = (s, t) => tl.to(`${s} .l i`, { yPercent: -118, duration: 0.35, ease: "power3.in", stagger: 0.03 }, t);
const dedo = (n, t) => { // chega, aperta, solta
  const c = centro(n);
  tl.fromTo(D, { x: c.x + 90, y: c.y + 170 }, { x: c.x, y: c.y, duration: 0.6, immediateRender: false }, t - 0.6)
    .to(D, { a: 1, duration: 0.2 }, t - 0.6).to(D, { p: 1, duration: 0.1, ease: "power2.out" }, t).to(D, { p: 0, duration: 0.2 }, t + 0.1).to(D, { a: 0, duration: 0.18 }, t + 0.16);
};
const mostra = (s, t) => tl.set(s, { autoAlpha: 1 }, t), some = (s, t) => tl.set(s, { autoAlpha: 0 }, t);
gsap.set("#quem,#relogio2,#marcado,#nota,#fim,#t2a,#t2b,#t3,#t4,#t5,#t7,#t8,#laranja", { autoAlpha: 0 });

// 1 · 23:04. O primeiro quadro já se lê
tl.fromTo("#relogio", { scale: 1.06 }, { scale: 1, duration: 2.6, ease: "power1.out" }, 0);
tl.set("#dp", { opacity: 0.15 }, 0.5).set("#dp", { opacity: 1 }, 1).set("#dp", { opacity: 0.15 }, 1.5).set("#dp", { opacity: 1 }, 2);
tl.fromTo("#t1", { y: 44 }, { y: 0, duration: 1.1 }, 0);
some("#t1", 2.6);
// 2 · quem responde? corte para o claro; o celular sobe na frente da pergunta
mostra("#quem", 2.6); entra("#quem", 2.6, 0.55);
tl.set("#relogio", { scale: 0.19, x: 14, y: -204 }, 2.6);
tl.set(F, { on: 1 }, 2.9).to(F, { py: 1330, ry: -0.38, rx: 0.04, rz: 0.05, s: 1.55, duration: 1.3 }, 2.9);
// 3 · serviço
tl.to("#quem", { clipPath: "inset(0 0 100% 0)", duration: 0.6, ease: "corte" }, 4.2);
mostra("#t3", 4.4); entra("#t3", 4.55);
tl.to(F, { v: centro("1-servico").y / 844, py: 1080, s: 2.0, ry: 0.2, rx: 0, rz: -0.02, duration: 1.2 }, 4.4);
dedo("1-servico", 6.15); tl.to(S, { i: 1, duration: 0.55, ease: "corte" }, 6.35); sai("#t3", 6.35);
// 4 · horário
mostra("#t4", 6.6); entra("#t4", 6.75);
tl.to(F, { v: 0.45, py: 1070, s: 2.15, ry: -0.18, rz: 0.015, duration: 1.3 }, 6.5);
dedo("2-horario", 8.15); tl.set(S, { i: 2 }, 8.23);
tl.to(F, { v: 0.8, py: 1090, duration: 0.9 }, 8.35);
dedo("3-horario-marcado", 9.15); tl.to(S, { i: 3, duration: 0.5, ease: "corte" }, 9.22); sai("#t4", 9.2);
// 5 · confirma
mostra("#t5", 9.5); entra("#t5", 9.6);
tl.to(F, { v: 0.31, py: 1010, s: 2.1, ry: 0.12, rz: -0.01, duration: 0.8 }, 9.3).to(F, { v: centro("4-revisao").y / 844, py: 1100, ry: 0, rz: 0, duration: 0.7 }, 10.3);
dedo("4-revisao", 11.15); sai("#t5", 11.1);
// 6 · o laranja do botão toma a tela
tl.set("#laranja", { autoAlpha: 1, x: 540, y: 1100, scale: 0 }, 11.3).to("#laranja", { scale: 34, duration: 0.5, ease: "power3.in" }, 11.3);
mostra("#relogio2", 11.62); tl.set(F, { on: 0 }, 11.82);
mostra("#marcado", 11.7); entra("#marcado", 11.7, 0.6); sai("#marcado", 12.7);
// 7 · WhatsApp
tl.set(S, { i: 4 }, 12).set(F, { on: 1, v: 0.5, py: 2700, s: 2.2, ry: 0.5, rx: 0.1, rz: -0.06 }, 12.5);
tl.fromTo("#laranja", { clipPath: "circle(50% at 50% 50%)" }, { y: -1900, duration: 0.7, ease: "corte" }, 12.85); some("#relogio2", 13.12);
tl.to(F, { py: 1020, ry: -0.14, rx: 0, rz: 0.015, duration: 1.3 }, 12.95);
mostra("#t7", 13); entra("#t7", 13.15); mostra("#nota", 13.35); tl.fromTo("#nota", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 13.4);
tl.to(F, { ry: 0.06, s: 2.28, duration: 1.4, ease: "none" }, 14.1); tl.to(L, { zap: 1, duration: 0.5 }, 13.9); sai("#t7", 15.15); tl.to("#nota", { opacity: 0, duration: 0.2 }, 15.15);
// 8 · a manhã: o relógio corre até 07:58
tl.to(F, { px: -900, ry: -1.1, duration: 0.6, ease: "power3.in" }, 15.1).set(F, { on: 0 }, 15.7);
const rel = { m: 23 * 60 + 4 };
tl.to(rel, { m: 31 * 60 + 58, duration: 0.95, ease: "corte" }, 15.2);
tl.set(C, { on: 1, px: 1900, u: 0.5, v: 0.5, py: 960, s: 0.68, rx: 0.12, ry: 0.55 }, 15.3).to(C, { px: 540, py: 1060, ry: 0.3, duration: 1.0 }, 15.3);
mostra("#t8", 15.6); entra("#t8", 15.75);
tl.to(C, { u: 0.36, v: 0.55, s: 1.75, ry: 0.1, rx: 0.04, py: 1040, duration: 1.5, ease: "corte" }, 16.2);
tl.to(L, { card: 1, duration: 0.5 }, 17.1); sai("#t8", 18.1); tl.to(C, { py: 2900, duration: 0.55, ease: "power3.in" }, 18);
// 9 · fechamento
tl.set(C, { on: 0 }, 18.56).to("#relogio", { opacity: 0, duration: 0.25 }, 18.2);
mostra("#fim", 18.4); entra("#fim", 18.45);
tl.fromTo("#ass", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7 }, 19.3);
tl.to({}, { duration: 0.01 }, 20.99);

// 2b · a landing: abre espaço na linha do tempo e entra antes do agendamento
if (LANDING) {
  for (const c of tl.getChildren(false)) if (c.startTime() >= 4.39 && c.vars.data !== "fica") c.startTime(c.startTime() + EXTRA);
  tl.to(G, { fone: 200, duration: 1.6, ease: "none" }, 2.75);
  // o site no computador
  tl.to(F, { px: -700, ry: -1.1, duration: 0.55, ease: "power3.in" }, 4.25).set(F, { on: 0 }, 4.82);
  tl.set(G, { mac: 165 }, 4.3).set(C, { on: 1, px: 1900 }, 4.35).to(C, { px: 540, py: 1080, ry: 0.28, s: 0.74, duration: 1.1 }, 4.35);
  mostra("#t2a", 4.6); entra("#t2a", 4.7);
  tl.to(G, { mac: 215, duration: 1.7, ease: "none" }, 4.4);
  // produtos: aproxima enquanto a página rola
  tl.set(G, { mac: 505 }, 6.1).to(G, { mac: 598, duration: 1.7, ease: "none" }, 6.1);
  tl.to(C, { ry: -0.16, s: 1.02, py: 1090, duration: 1.5, ease: "corte" }, 5.75);
  // no celular, o caminho dos serviços leva ao agendamento
  sai("#t2a", 7.35); mostra("#t2b", 7.6); entra("#t2b", 7.7);
  tl.to(C, { px: -1300, ry: -0.7, duration: 0.6, ease: "power3.in" }, 7.2).set(C, { on: 0 }, 7.82).set(G, { mac: 0 }, 7.82);
  tl.set(G, { fone: 700 }, 7.3).set(F, { on: 1, px: 1700, py: 1130, v: 0.5, s: 1.85, ry: 0.9, rx: 0.03, rz: 0.03 }, 7.4);
  tl.to(F, { px: 540, ry: 0.16, duration: 1.0 }, 7.4).to(G, { fone: 785, duration: 1.8, ease: "power1.out" }, 7.4);
  sai("#t2b", 9.25); tl.to(G, { k: 1, duration: 0.5, ease: "corte" }, 9.3);
}

await document.fonts.ready; await Promise.all(["900 80px Satoshi", "500 40px Satoshi", "500 28px JB"].map((f) => document.fonts.load(f)));
window.quadro = (t) => {
  tl.seek(t, false); fundo(t);
  const m = Math.round(rel.m) % 1440;
  $("#hh").textContent = String(Math.floor(m / 60)).padStart(2, "0"); $("#mm").textContent = String(m % 60).padStart(2, "0");
  pintarFone(); if (C.on) pintarMac(); posicionar(fone, F); posicionar(mac, C); r.render(cena, cam);
};
window.duracao = DUR;
if (!q.has("render")) { const e = () => { $("#filme").style.transform = `scale(${Math.min(innerWidth / W, innerHeight / H)})`; }; e(); addEventListener("resize", e); }
if (q.has("t") || q.has("render")) quadro(+q.get("t") || 0);
else { const t0 = performance.now(); (function anda() { quadro(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(anda); })(); }
window.pronto = true;
