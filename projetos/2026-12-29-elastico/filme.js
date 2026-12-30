// O elástico: uma tira de borracha em volta de duas hastes, esticada até quase romper. Depois, os três problemas, os projetos no verde e o convite.
import * as THREE from "three"; import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"; import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import * as M from "./tempo.js";
const q = new URLSearchParams(location.search), cl = (x) => Math.min(1, Math.max(0, x)), pr = (t, [a, b]) => cl((t - a) / (b - a)), sai = (x) => 1 - (1 - x) ** 4, vai = (x) => x * x * x * (x * (6 * x - 15) + 10), mix = (a, b, k) => a + (b - a) * k;
const manso = (x) => (1 - Math.cos(Math.PI * x)) / 2, mola = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(x * 9.5) * (1 - x)); // mola: passa do ponto e volta, como borracha
const chaves = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mix(K[i - 1][1], K[i][1], vai((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K.at(-1)[1]; };
// a cor do filme: borracha, riscos, fundo dos projetos e botão são a mesma peça
const PALETAS = { verde: ["#1f9d55", "#7fd6a6", 0.7, 2], claro: ["#ededed", "#f2f2ef", 0.7, 2] }, LATEX = { verde: "#1f9d55", claro: "#c3c3c0" }, [COR, REALCE, AMB, SOL] = PALETAS[q.get("cor") || "claro"]; document.documentElement.style.setProperty("--cor", COR);
const r = new THREE.WebGLRenderer({ canvas: document.querySelector("#c"), antialias: true, preserveDrawingBuffer: true });
r.setPixelRatio(+q.get("ss") || 1); r.setSize(1080, 1920, false); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const cena = new THREE.Scene(), preto = new THREE.Color("#050505"), fundoV = new THREE.Color(COR); cena.background = preto; cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture;
const cam = new THREE.PerspectiveCamera(24, 1080 / 1920, 0.05, 200);

// ── borracha ── tira que segue um caminho no plano, com espessura e cor por ponto
const NS = 22, SEC = Array.from({ length: NS + 1 }, (_, i) => { const a = (i / NS) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p = 0.55; return [Math.sign(c) * Math.abs(c) ** p, Math.sign(s) * Math.abs(s) ** p]; }); // retângulo de cantos macios
const cb = Object.assign(document.createElement("canvas"), { width: 512, height: 512 }), xb = cb.getContext("2d"); let sm = 11; const ac = () => ((sm = (sm * 16807) % 2147483647) / 2147483647); xb.fillStyle = "#808080"; xb.fillRect(0, 0, 512, 512);
for (let i = 0; i < 900; i++) { const v = 90 + ac() * 90; xb.fillStyle = `rgba(${v},${v},${v},.35)`; xb.fillRect(ac() * 512, ac() * 512, 20 + ac() * 160, 1 + ac() * 1.6); }
const relevo = new THREE.CanvasTexture(cb); relevo.wrapS = relevo.wrapT = THREE.RepeatWrapping; relevo.repeat.set(1, 2); relevo.anisotropy = 16;
const borracha = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, clearcoat: 0.08, clearcoatRoughness: 0.5, bumpMap: relevo, bumpScale: 2.6, envMapIntensity: 0.7, side: THREE.DoubleSide });
const cV = new THREE.Color(LATEX[q.get("cor") || "claro"]), cC = new THREE.Color(REALCE), tmp = new THREE.Color();
function tira(n) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(n * (NS + 1) * 3), U = new Float32Array(n * (NS + 1) * 2), C = new Float32Array(n * (NS + 1) * 3), I = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + NS + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setIndex(I); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g.setAttribute("color", new THREE.BufferAttribute(C, 3));
  const m = new THREE.Mesh(g, borracha); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; cena.add(m);
  // f(u) devolve { x, y, z, e: espessura no plano, p: profundidade, s: esforço 0..1, m: posição no material }
  m.traca = (f, fechada) => { const pts = Array.from({ length: n }, (_, i) => f(i / (n - 1)));
    pts.forEach((p, i) => { const a = pts[i ? i - 1 : fechada ? n - 2 : 0], b = pts[i < n - 1 ? i + 1 : fechada ? 1 : n - 1], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; tmp.copy(cV).lerp(cC, p.s || 0);
      for (let j = 0; j <= NS; j++) { const k = i * (NS + 1) + j, [c, s] = SEC[j]; P[k * 3] = p.x + nx * c * p.e / 2; P[k * 3 + 1] = p.y + ny * c * p.e / 2; P[k * 3 + 2] = (p.z || 0) + s * p.p / 2; U[k * 2] = p.m; U[k * 2 + 1] = j / NS; tmp.toArray(C, k * 3); } });
    for (const a of ["position", "uv", "color"]) g.attributes[a].needsUpdate = true; g.computeVertexNormals();
    { const N = g.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3(); for (let i = 0; i < n; i++) { const a = i * (NS + 1), b = a + NS; v.fromBufferAttribute(N, a).add(w.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } if (fechada) for (let j = 0; j <= NS; j++) { const a = j, b = (n - 1) * (NS + 1) + j; v.fromBufferAttribute(N, a).add(w.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } } };
  return m;
}
const RP = 0.34, L0 = 1.1, laco = tira(760), meiaE = tira(200), meiaD = tira(200), fios = M.FIBRAS.map(() => [tira(26), tira(26)]);
// hastes de aço
const aco = new THREE.MeshPhysicalMaterial({ color: "#8b8f94", metalness: 1, roughness: 0.3, envMapIntensity: 2 }), haste = () => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(RP - 0.012, RP - 0.012, 1.5, 64), aco), b = new THREE.Mesh(new THREE.CylinderGeometry(RP + 0.12, RP + 0.12, 0.09, 64), aco), c = b.clone(); b.position.y = 0.42; c.position.y = -0.42; g.add(a, b, c); g.rotation.x = Math.PI / 2; g.traverse((o) => { o.castShadow = o.receiveShadow = true; }); cena.add(g); return g; }, hC = haste(), hB = haste();
const chave = new THREE.DirectionalLight("#fff", 3.2); chave.castShadow = true; chave.shadow.mapSize.set(2048, 2048); chave.shadow.radius = 6; chave.shadow.bias = -0.0006; Object.assign(chave.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.1, far: 30 }); chave.position.set(-4, 5, 7); cena.add(chave);
const contra = new THREE.DirectionalLight("#e8eeff", 4); contra.position.set(5, 2, -3); cena.add(contra);

// quanto a borracha treme depois de cada fibra
const tremor = (t) => M.FIBRAS.reduce((s, f) => s + (t > f ? Math.exp(-(t - f) * 7) * Math.sin((t - f) * 58) : 0), 0);
function abertura(t) {
  const { L, f, e0, p0, R, tr, nk, esf } = medidas(t), gi = giro(t), longe = cl(gi * 2.5) * 2.6, meia = 2 * L, arco = Math.PI * R, tot = 2 * meia + 2 * arco; // longe: o outro lado do laço sai de quadro no giro
  laco.traca((u) => { let d = u * tot; const m = u * 7;
    if (d < meia) return { x: R + longe + Math.sin((d / meia) * Math.PI) * tr * 0.6, y: -L + d, e: e0, p: p0, s: esf, m }; d -= meia;
    if (d < arco) { const a = (d / arco) * Math.PI; return { x: Math.cos(a) * R, y: L + Math.sin(a) * R, e: e0, p: p0, s: esf * 0.4, m }; } d -= arco;
    if (d < meia) { const y = L - d, g = Math.exp(-((y / 0.17) ** 2)), n = 1 - nk * g; return { x: -R + (e0 / 2) * (1 - n) + Math.sin((d / meia) * Math.PI) * tr, y, e: e0 * n, p: p0 * (1 - nk * 0.78 * g), s: esf + g * nk * 0.75, m }; } d -= meia;
    const a = Math.PI + (d / arco) * Math.PI; return { x: Math.cos(a) * R, y: -L + Math.sin(a) * R, e: e0, p: p0, s: esf * 0.4, m }; }, true);
  hC.position.set(0, L, 0); hB.position.set(0, -L, 0);
  fios.forEach((par, i) => par.forEach((m, k) => { m.visible = t > 2.8 + i * 0.1; if (m.visible) m.traca((u) => fibra(i, k, u, t, e0, p0, f, nk, tr)); }));
  const z = cl(t / 8), zs = z + (1 - z) * z * 0.06, D = mix(17.5 * (3.5 / 17.5) ** zs, recuo(t), gi), foco = vai(cl((t - 1.2) / 5.4)), gy = mix(mix(-0.34, -0.42, foco), -OLHO, gi), ax = -R * foco - desce(D) * gi, a = gi * Math.PI / 2;
  cam.position.set(ax + Math.sin(gy) * D, Math.sin(0.1) * D * (1 - foco * 0.6) * (1 - gi), Math.cos(gy) * D); cam.up.set(-Math.sin(a), Math.cos(a), 0); cam.lookAt(ax, 0, 0);
}
// depois do giro a câmera quase para, chegando perto bem devagar; a borracha fica 100 px abaixo do centro, sob o texto
const OLHO = 0.2, giro = (t) => vai(pr(t, M.GIRO)), recuo = (t) => mix(6.2, 5.6, pr(t, [M.GIRO[0], M.ROMPE])), desce = (D) => (100 / 1920) * 2 * Math.tan(Math.PI / 15) * D;
const g2 = (y) => Math.exp(-((y / 0.17) ** 2));
// medidas da borracha no instante t: comprimento, espessura, quanto o corte já afinou e quanto ela treme
function medidas(t) { const L = chaves(t, M.PUXA), est = L / L0, f = est ** -0.5, puxa = pr(t, [9, M.ROMPE]); return { L, f, e0: 0.2 * f, p0: 0.46 * f, R: RP + 0.1 * f, tr: tremor(t) * 0.006 + Math.sin(t * 74) * 0.0045 * puxa ** 2, nk: cl((t - 2.6) / 1.2) * 0.12 + M.FIBRAS.reduce((a, x) => a + cl((t - x) / 0.12), 0) * 0.112 + puxa * 0.11, esf: cl((est - 1) / 2.4) * 0.16 }; }
// fibra: esticada por cima do corte; quando rompe, cada ponta recolhe e enrola para fora
function fibra(i, k, u, t, e0, p0, f, nk, tr) {
  const z = ((i * 5) % 6 / 5 - 0.5) * p0 * 0.72, x0 = -RP - 0.1 * f - e0 / 2 + 0.012 + (i % 3) * 0.016, yb = 0.15 + (i % 2) * 0.05, d = t - M.FIBRAS[i], rota = d > 0, viv = cl((t - 2.8 - i * 0.1) / 0.5), sg = k ? -1 : 1, rr = (n) => { const v = Math.sin((i * 7 + k * 13 + n) * 12.9898) * 43758.5453; return v - Math.floor(v); }, enr = rota ? mola(d / 0.55) : 0, comp = yb * mix(1, 0.4 + rr(1) * 0.55, enr), volta = 0.5 + rr(2) * 1.9, larg = 0.03 + rr(3) * 0.075, gros = 1.2 + rr(4) * 1.5, a = enr * u * u * volta, s = comp * u, fina = (rota ? 1 - u * 0.65 : 1) * viv * f * gros;
  return { x: x0 + nk * e0 * 0.22 * g2(yb * (1 - u)) - (enr * (1 - Math.cos(a)) * larg + enr * u * (rr(5) * 0.05 - 0.008)) + tr, y: sg * (yb - (rota ? s * mix(1, Math.cos(a * 0.62), enr) : yb * u)), z, e: 0.021 * fina, p: 0.026 * fina, s: 0.35, m: u };
}
// a mesma borracha no instante em que rompe, já deitada: cada metade chicoteia, recolhe e cai, levando as fibras dela
function rompida(t) {
  const D = 12, esc = D / recuo(M.ROMPE), q = medidas(M.ROMPE), d = t - M.ROMPE, solta = mola(cl(d / 0.95)), balanco = Math.sin(d * 13) * Math.exp(-d * 2.6) * 0.5, X = 3.4;
  const anda = (u, sg) => { const w = 1 - u, on = Math.sin(u * 11 - d * 34) * 0.3 * w * Math.exp(-d * 4.5) * cl(d / 0.05), dist = u * X; return [sg * (mix(dist, 1.78 - 0.72 * w ** 1.3 + balanco * w * 0.35 + (1 - w) ** 6 * 0.8, solta) - dist), on - solta * 1.25 * w ** 2.1]; };
  [meiaE, meiaD].forEach((m, k) => { const sg = k ? 1 : -1; m.traca((u) => { const dist = u * X, g = g2(dist / esc), n = 1 - q.nk * g, [mx, my] = anda(u, sg); return { x: sg * dist + mx, y: -(q.e0 / 2) * (1 - n) * esc + my, e: q.e0 * esc * n * mix(1, cl(u * 9 + 0.12), cl(d / 0.06)), p: q.p0 * esc * (1 - q.nk * 0.78 * g), s: q.esf + g * q.nk * 0.75, m: u * 3 }; }); });
  fios.forEach((par, i) => par.forEach((m, k) => { m.visible = true; const [mx, my] = anda(((0.15 + (i % 2) * 0.05) * esc) / X, k ? -1 : 1); m.traca((u) => { const p = fibra(i, k, u, t, q.e0, q.p0, q.f, q.nk, 0); return { x: p.y * esc + mx, y: -(p.x + q.R) * esc + my, z: p.z * esc, e: p.e * esc, p: p.p * esc, s: p.s, m: u }; }); }));
  const c = desce(D); cam.position.set(0, c + Math.sin(OLHO) * D, Math.cos(OLHO) * D); cam.up.set(0, 1, 0); cam.lookAt(0, c, 0);
}

// ── aparelhos ── três celulares lado a lado, com as telas reais
const BASE = "/projetos/2026-12-29-clique/telas/", med = await fetch(BASE + "medidas.json").then((a) => a.json()), hp = await fetch(BASE + "hip.json").then((a) => a.json()), img = async (n) => { const i = new Image(); i.src = n[0] === "/" ? n : BASE + n; await i.decode(); return i; }, PC = "/projetos/2026-12-29-elastico/telas/";
const [pag, bot, abreImg, abreTxt, hip, gltf] = await Promise.all([img("sem-botao.png"), img("botao.png"), img(PC + "abre-img.png"), img(PC + "abre-txt.png"), Promise.all([0, 1, 2, 3].map((i) => img(`hip-${i}.png`))), new GLTFLoader().loadAsync("/templates/modelos/iphone15pro.glb")]);
const ALT = 3188, TOPO = 188, PASSO = 7.4, fones = [0, 1, 2].map((i) => {
  const cv = Object.assign(document.createElement("canvas"), { width: 1560, height: 3376 }), x = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  const f = gltf.scene.clone(true), g = new THREE.Group(); let tela; f.rotation.y = Math.PI; g.add(f); g.updateMatrixWorld(true); f.traverse((o) => { if (o.isMesh && o.material.name === "ZVpJkazCvASOIpG") tela = o; }); const c = new THREE.Box3().setFromObject(tela), m = c.getCenter(new THREE.Vector3()); f.position.sub(new THREE.Vector3(m.x, m.y, c.max.z)); g.scale.setScalar(3.9 / (c.max.x - c.min.x)); tela.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const fora = new THREE.Group(); fora.add(g); fora.position.x = i * PASSO; cena.add(fora); return { fora, x, tex, visto: "" }; });
const barraNav = (x) => { x.save(); x.beginPath(); x.roundRect(100, TOPO + 82, 1360, 178, 32); x.clip(); x.drawImage(pag, 96, 82, 1368, 180, 96, TOPO + 82, 1368, 180); x.restore(); };
// abertura real do Global Reuse: cada metade se aproxima devagar e o título dela sobe na sua vez
function telaAbre(o, t) { const z = 1 + 0.12 * (1 - sai(cl((t - M.TELA1) / 2.2))), tt = [M.VENDER, M.DESTINAR].map((h) => sai(cl((t - h) / 0.45))), k = "a" + z.toFixed(4) + tt.map((v) => v.toFixed(3)); if (o.visto === k) return; o.visto = k; const { x } = o; x.fillStyle = "#000"; x.fillRect(0, 0, 1560, 3376); x.fillStyle = "#f5f5f5"; x.fillRect(0, TOPO + 1560, 1560, 1700);
  [0, 1].forEach((i) => { const y = TOPO + i * 1560, w = 1560 / z, d = (1560 - w) / 2; x.save(); x.beginPath(); x.rect(0, y, 1560, 1560); x.clip(); x.drawImage(abreImg, d, i * 1560 + d, w, w, 0, y, 1560, 1560); x.globalAlpha = cl(tt[i] * 1.6); x.drawImage(abreTxt, 0, i * 1560 + 1240, 1560, 320, 0, y + 1240 + (1 - tt[i]) * 90, 1560, 320); x.restore(); }); barraNav(x); o.tex.needsUpdate = true; }
function telaForm(o, ap) { const k = "f" + ap.toFixed(2); if (o.visto === k) return; o.visto = k; const { x } = o, b = med.botao, fim = (med.painel.y + med.painel.h + 77) * 4; x.fillStyle = "#000"; x.fillRect(0, 0, 1560, 3376); x.drawImage(pag, 0, TOPO); x.fillRect(0, 0, 1560, 276); x.fillRect(0, fim, 1560, 3376 - fim); const e = 1 - ap * 0.05, w = b.w * 4 * e, h = b.h * 4 * e; x.drawImage(bot, b.x * 4 + b.w * 2 - w / 2, TOPO + b.y * 4 + b.h * 2 - h / 2, w, h); if (ap) { x.fillStyle = `rgba(255,255,255,${ap * 0.28})`; x.fillRect(b.x * 4 + b.w * 2 - w / 2, TOPO + b.y * 4 + b.h * 2 - h / 2, w, h); } barraNav(x); o.tex.needsUpdate = true; }
const area = hp[2].area, d12 = hp[1].msgs[1][1] - hp[2].msgs[1][1];
function telaHip(o, t) { const b = sai(cl((t - M.PASSA1[0] - 0.25) / 0.5)), h = cl((t - M.HORA) / 0.12), k = "h" + b.toFixed(3) + h.toFixed(2); if (o.visto === k) return; o.visto = k; const { x } = o, [ax, ay, aw, ah] = area; x.fillStyle = "#eceef0"; x.fillRect(0, 0, 1560, 3376); x.drawImage(hip[0], 0, 0, 1170, 2391, 0, TOPO, 1560, ALT);
  const dentro = (im, dy, al) => { if (al <= 0) return; x.globalAlpha = al; x.drawImage(im, ax * 3, ay * 3, aw * 3, ah * 3, ax * 4, TOPO + (ay + dy) * 4, aw * 4, ah * 4); x.globalAlpha = 1; }; x.save(); x.beginPath(); x.rect(ax * 4, TOPO + ay * 4, aw * 4, ah * 4); x.clip(); if (b < 1) dentro(hip[1], -d12 * b, 1); dentro(hip[2], d12 * (1 - b), b);
  if (h) { const [vx, vy, w, z] = hp[2].vagas[0]; x.globalAlpha = h; x.strokeStyle = "#2b8ce6"; x.lineWidth = 14; x.beginPath(); x.roundRect(vx * 4, TOPO + vy * 4, w * 4, z * 4, 48); x.stroke(); x.globalAlpha = 1; } x.restore(); o.tex.needsUpdate = true; }
const DF = 33, CY = 1.72, px = (x, y) => { const v = new THREE.Vector3(x, y, 0).project(cam); return [(v.x * 0.5 + 0.5) * 1080, (0.5 - v.y * 0.5) * 1920]; };
function aparelhos(t) {
  const s = mola(pr(t, [M.PASSA1[0], M.PASSA1[1] + 0.35])) + mola(pr(t, [M.PASSA2[0], M.PASSA2[1] + 0.35])), sob = 1 - sai(cl((t - M.TELA1 + 0.05) / 0.7)) + cl((t - M.FECHA[0] + 0.12) / 0.3) ** 2 * 1.4;
  fones.forEach((o, i) => { o.fora.position.set((i - s) * PASSO, -sob * 9, 0); o.fora.rotation.y = (i - s) * -0.34; });
  telaAbre(fones[0], t); telaHip(fones[1], t); telaForm(fones[2], cl((t - M.TOCA) / 0.06) * (1 - sai(cl((t - M.TOCA - 0.16) / 0.3))));
  cam.position.set(0, CY, DF); cam.up.set(0, 1, 0); cam.lookAt(0, CY, 0); cam.updateMatrixWorld();
}

// ── textos ──
await Promise.all(["900 40px Satoshi", "500 40px Satoshi", "500 40px 'JetBrains Mono'"].map((f) => document.fonts.load(f)));
const $T = document.querySelector("#textos"), el = (h, cls = "t", id = "") => { const e = document.createElement("div"); e.className = cls; e.id = id; e.innerHTML = h; $T.append(e); return e; };
const t1 = el("<span>Você ficou</span><b>8 segundos</b><span>esperando arrebentar.</span>"), t2 = el("<span>E ainda está aqui.</span>"), t3 = el("<span>Isso é</span><b>atenção.</b>"), t4 = el("<span>E no seu site, ela</span><b class='m'>arrebenta rápido.</b>"), tC = el("<span>O cliente</span>"), tA = el("<span>Aqui ele</span><b><i>entende.</i><i>acha.</i><i>chama.</i></b>", "t v"), tQ = el("<span>Quer um</span><b>assim?</b>"); t1.style.top = "500px"; t2.style.top = "500px"; t3.style.top = t4.style.top = "560px"; tC.style.top = "470px"; tQ.style.top = "600px";
const nota = el("Protótipos, com dados de demonstração", "nota"), rel = el("<i></i><span></span>", "", "rel"), bt = el("Me chama no WhatsApp", "", "bt"), site = el("celiopedro.is-a.dev", "", "site"), ate = el("Você ficou até aqui.", "", "ate"), palavras = [...tA.querySelectorAll("i")];
const icones = ["<path d='M9 9a3 3 0 1 1 4.2 2.7c-.8.4-1.2 1-1.2 1.9M12 17v.01'/><circle cx='12' cy='12' r='10'/>", "<circle cx='11' cy='11' r='7'/><path d='M21 21l-4.5-4.5'/>", "<path d='M4 5h16v11H9l-5 4z'/>"], YC = [600, 790, 980], cartas = ["entende o que você faz", "acha o que procura", "sabe onde chamar"].map((s, i) => { const e = el(`<svg viewBox='0 0 24 24'>${icones[i]}</svg><span><em>não</em>${s}</span>`, "carta"); e.style.top = YC[i] + "px"; return e; });
$T.insertAdjacentHTML("beforeend", "<svg id='risco' viewBox='0 0 1080 1920'><path/><path/><path/></svg><svg id='seta' viewBox='0 0 150 190'><path d='M8 6 L8 142 L42 111 L64 163 L88 153 L66 102 L112 99 Z' fill='#f4f4f4' stroke='#050505' stroke-width='9' stroke-linejoin='round'/></svg>");
const riscos = [...document.querySelectorAll("#risco path")], seta = document.querySelector("#seta"), $B = document.querySelector("#barras"), barras = YC.map(() => $B.appendChild(document.createElement("div"))), $c = document.querySelector("#c");
const mostra = (e, t, hs, b) => { e.style.opacity = t < hs[0] ? 0 : t < b ? 1 : 1 - cl((t - b) / 0.18); [...e.children].forEach((c, i) => { const h = hs[Math.min(i, hs.length - 1)] + Math.max(0, i - hs.length + 1) * 0.12, x = sai(cl((t - h) / 0.45)); c.style.opacity = cl(x * 1.6); c.style.transform = `translateY(${(1 - x) * 40}px)`; }); };
const RET = { x: 110, y: 960, w: 860, h: 164 }; // onde o verde termina: é o botão
window.quadro = (t) => {
  const A = t < M.ROMPE, F = !A && t < M.FIM4 + 0.2, P = t >= M.ENCHE[1] - 0.001;
  laco.visible = hC.visible = hB.visible = A; fios.flat().forEach((m) => { m.visible = false; }); chave.position.set(...(F ? [5, 4, 7] : [-4, 5, 7])); contra.position.set(...(F ? [2, -5, -3] : [5, 2, -3])); meiaE.visible = meiaD.visible = F; fones.forEach((o) => { o.fora.visible = P && t < M.FECHA[1]; }); cena.background = P ? fundoV : preto; cena.environmentIntensity = P ? AMB : 0.4; chave.intensity = P ? SOL : 3.2; chave.castShadow = !P;
  if (A) abertura(t); else if (F) rompida(t); if (P && t < M.FECHA[1]) aparelhos(t); if (F) $c.style.opacity = 1 - cl((t - M.FIM4) / 0.18); else $c.style.opacity = A || P ? 1 : 0; if (A || F || P) r.render(cena, cam);
  // o verde se recolhe e vira o botão
  const f = vai(pr(t, M.FECHA)), pulo = t > M.FECHA[1] ? Math.sin((t - M.FECHA[1]) * 22) * Math.exp(-(t - M.FECHA[1]) * 7) * 0.05 : 0, ap = cl((t - M.CLICA) / 0.07) * (1 - sai(cl((t - M.CLICA - 0.16) / 0.4))), k = 1 - ap * 0.05 - pulo, by = RET.y + RET.h / 2, l = 540 - (RET.w / 2) * k, tp = by - (RET.h / 2) * k;
  $c.style.clipPath = t < M.FECHA[0] ? "none" : `inset(${Math.max(0, tp * f)}px ${Math.max(0, l * f)}px ${Math.max(0, (1920 - by - (RET.h / 2) * k) * f)}px round ${82 * k * cl(f * 1.5)}px)`; $c.style.filter = ap ? `brightness(${1 + ap * 0.25})` : "none";
  fones.forEach((o) => { o.fora.scale.setScalar(1); });
  mostra(t1, t, M.T1, M.FIM1); mostra(t2, t, [M.T2], M.FIM2); mostra(t3, t, M.T3, M.T4[0] - 0.14); mostra(t4, t, M.T4, M.FIM4); mostra(tC, t, [M.TCLI], M.ENCHE[0] - 0.1);
  tA.style.opacity = t < M.TELA1 ? 0 : 1 - cl((t - M.FECHA[0]) / 0.15); { const x = sai(cl((t - M.TELA1 - 0.15) / 0.45)); tA.children[0].style.transform = `translateY(${(1 - x) * 40}px)`; tA.children[0].style.opacity = x; } palavras.forEach((e, i) => { const h = [M.ENTENDE, M.ACHA, M.CHAMA], x = sai(cl((t - h[i]) / 0.4)), s = i < 2 ? cl((t - h[i + 1] + 0.12) / 0.12) : 0; e.style.opacity = cl(x * 1.6) * (1 - s); e.style.transform = `translateY(${(1 - x) * 50 - s * 30}px)`; });
  nota.style.opacity = 0.8 * cl((t - M.TELA1 - 0.4) / 0.3) * (1 - cl((t - M.FECHA[0]) / 0.15)); mostra(tQ, t, [M.TQUER, M.TQUER + 0.12], 99); bt.style.opacity = cl((t - M.BOTAO) / 0.3); bt.style.top = by - 31 + "px"; bt.style.transform = `scale(${k})`; site.style.opacity = cl((t - M.BOTAO - 0.5) / 0.4); { const x = sai(cl((t - M.FICOU) / 0.45)); ate.style.opacity = x; }
  // cartas e riscos de borracha
  const sm2 = 1 - cl((t - M.ENCHE[1]) / 0.01); cartas.forEach((e, i) => { const x = mola(cl((t - M.CARTAS[i]) / 0.6)), rk = cl((t - M.RISCA - i * 0.07) / 0.16); e.style.opacity = t < M.CARTAS[i] ? 0 : sm2 * mix(1, 0.45, rk) * (1 - cl((t - M.ENCHE[0]) / 0.14)); e.style.transform = `translateX(${(1 - x) * (i % 2 ? -420 : 420)}px)`; });
  riscos.forEach((e, i) => { const d = t - M.RISCA - i * 0.07, x = cl(d / 0.16), y = YC[i] + 79, on = x > 0 && t < M.ENCHE[0] + i * 0.02, w = Math.sin(d * 60) * Math.exp(-d * 9) * 46; e.style.display = on ? "" : "none"; if (on) e.setAttribute("d", `M40 ${y} Q${40 + 500 * x} ${y + w} ${40 + 1000 * x} ${y}`); e.setAttribute("stroke-width", 18); });
  barras.forEach((e, i) => { const x = pr(t, M.ENCHE), g = x ** 2.2, on = t >= M.ENCHE[0] + i * 0.02 && !P, y = YC[i] + 79, c = mix(y, [320, 960, 1600][i], g), h = mix(18, 660, g); e.style.display = on ? "" : "none"; e.style.left = mix(31, 0, cl(x * 4)) + "px"; e.style.width = mix(1018, 1080, cl(x * 4)) + "px"; e.style.top = c - h / 2 + "px"; e.style.height = h + "px"; e.style.borderRadius = 9 * (1 - x) + "px"; });
  // relógio de verdade: mostra o tempo do próprio vídeo
  const ce = vai(pr(t, M.MEIO)) * (1 - vai(pr(t, M.CANTO))), fim = sai(cl((t - M.FICOU) / 0.6)), noV = P && t < M.FECHA[0] + 0.12; rel.children[1].textContent = "00:" + String(Math.floor(t + 1e-6)).padStart(2, "0"); rel.style.left = mix(mix(540, 540, ce), 540, fim) + "px"; rel.style.top = mix(mix(230 + 60 * (P ? 0 : 1), 730, ce), 1370, fim) + "px"; rel.style.fontSize = mix(mix(40, 236, ce), 84, fim) + "px"; rel.style.color = noV ? "#050505" : "#ededed"; rel.children[0].style.background = noV ? "#050505" : COR; rel.style.background = A ? `rgba(5,5,5,${0.82 * (1 - giro(t))})` : "none"; rel.style.opacity = P && t < M.FECHA[0] + 0.5 ? 0 : 1; rel.children[0].style.opacity = t % 1 < 0.6 ? 1 : 0.25;
  // cursor
  let sx = 0, sy = 0, sv = 0, se = 1; if (t >= M.CHEGA[0] && t < M.FECHA[0] + 0.2) { const b = med.botao, [bx, byy] = px((b.x + b.w * 0.62) / 100 - 1.95 + 0, 3.75 - (b.y + b.h * 0.6) / 100), c = sai(pr(t, M.CHEGA)), a = cl((t - M.TOCA) / 0.06) * (1 - sai(cl((t - M.TOCA - 0.14) / 0.25))); sx = bx + (1 - c) * 420; sy = byy + (1 - c) * 620; sv = 1 - cl((t - M.FECHA[0]) / 0.15); se = 1 - a * 0.14; }
  else if (t >= M.VEM[0]) { const c = sai(pr(t, M.VEM)); sx = 905 + (1 - c) * 300; sy = by + 34 + (1 - c) * 700; sv = 1; se = 1 - ap * 0.14; }
  seta.style.opacity = sv; seta.style.transformOrigin = "8px 6px"; seta.style.transform = `translate(${sx - 8}px,${sy - 6}px) scale(${se})`;
};
window.duracao = M.DUR; window.quadro(+q.get("t") || 0); window.pronto = true;
if (!q.has("render")) { const z = performance.now(), l = () => { window.quadro(((performance.now() - z) / 1000) % M.DUR); requestAnimationFrame(l); }; l(); }
