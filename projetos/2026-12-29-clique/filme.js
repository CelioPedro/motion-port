// O clique: cursor e botão em 3D sobre a tela de um celular deitado. 1 unidade = 100 px do site. A tela fica em z = 0 e o toque vem de cima (+z).
import * as THREE from "three"; import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"; import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"; import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import * as M from "./tempo.js";
const q = new URLSearchParams(location.search), cl = (x) => Math.min(1, Math.max(0, x)), pr = (t, [a, b]) => cl((t - a) / (b - a)), sai = (x) => 1 - (1 - x) ** 4, vai = (x) => x * x * x * (x * (6 * x - 15) + 10), mix = (a, b, k) => a + (b - a) * k;
const med = await fetch("./telas/medidas.json").then((r) => r.json()), r = new THREE.WebGLRenderer({ canvas: document.querySelector("#c"), antialias: true, preserveDrawingBuffer: true });
r.setPixelRatio(+q.get("ss") || 1); r.setSize(1080, 1920, false); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const cena = new THREE.Scene(); cena.background = new THREE.Color("#050505"); cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture;
const cam = new THREE.PerspectiveCamera(24, 1080 / 1920, 0.1, 200), tl = new THREE.TextureLoader(), tex = async (n) => { const t = await tl.loadAsync("./telas/" + n); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
// a tela do aparelho: 47 px de barra de status e a página embaixo
const [tPag, tBot] = await Promise.all([tex("sem-botao.png"), tex("botao.png")]);
const cs = Object.assign(document.createElement("canvas"), { width: 1560, height: 3376 }), xs = cs.getContext("2d"); xs.fillRect(0, 0, 1560, 3376); xs.drawImage(tPag.image, 0, 188); xs.fillRect(0, 0, 1560, 276); { const fim = (med.painel.y + med.painel.h + 77) * 4; xs.fillRect(0, fim, 1560, 3376 - fim); } // a foto provisória do site, abaixo do formulário, fica de fora
 const gr = document.createElement("canvas"); gr.width = 1560; gr.height = 3376; gr.getContext("2d").drawImage(cs, 0, 0); const barra = document.createElement("canvas"); barra.width = 1560; barra.height = 3376; barra.getContext("2d").drawImage(cs, 0, 0); gr.getContext("2d").fillRect(0, 0, 1560, 188 + 67 * 4); // gr rola sem a barra; barra fica parada por cima
 const tSem = new THREE.CanvasTexture(cs); tSem.colorSpace = THREE.SRGBColorSpace; tSem.anisotropy = 16;
const X = (px) => px / 100 - 1.95, Y = (py) => 3.75 - py / 100, bx = X(med.botao.x + med.botao.w / 2), by = Y(med.botao.y + med.botao.h / 2), bw = med.botao.w / 100, bh = med.botao.h / 100, BZ = 0.2;
// o aparelho, com a tela no plano z = 0
const fone = (await new GLTFLoader().loadAsync("/templates/modelos/iphone15pro.glb")).scene, gf = new THREE.Group(); let tela; fone.rotation.y = Math.PI; gf.add(fone); gf.updateMatrixWorld(true);
fone.traverse((o) => { if (o.isMesh && o.material.name === "ZVpJkazCvASOIpG") tela = o; }); const cx = new THREE.Box3().setFromObject(tela), c0 = cx.getCenter(new THREE.Vector3()), k = 3.9 / (cx.max.x - cx.min.x);
fone.position.sub(new THREE.Vector3(c0.x, c0.y, cx.max.z)); gf.scale.setScalar(k);  const apar = new THREE.Group(), mTela = new THREE.MeshBasicMaterial({ map: tSem, toneMapped: false }); tela.material = mTela; const casco = []; fone.traverse((o) => { if (o.isMesh && o !== tela) { o.material.envMapIntensity = 0; o.material.userData.cor = o.material.color.clone(); casco.push(o.material); } });
// o chão de luz: recebe a sombra do cursor e do botão por cima da tela
const sombra = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.96), new THREE.ShadowMaterial({ opacity: 0 })); sombra.position.set(X(195), Y(med.painel.y + med.painel.h / 2), 0.012); sombra.receiveShadow = true; apar.add(gf, sombra); cena.add(apar);
// o botão
const verde = new THREE.MeshPhysicalMaterial({ color: "#1f9d55", roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 }), botao = new THREE.Group(), corpo = new THREE.Mesh(new RoundedBoxGeometry(bw, bh, BZ, 5, 0.022), verde), face = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.05, bh - 0.05), new THREE.MeshBasicMaterial({ map: tBot, transparent: true, toneMapped: false }));
tBot.repeat.set((bw - 0.05) / bw, (bh - 0.05) / bh); tBot.offset.set(0.025 / bw, 0.025 / bh); corpo.position.z = BZ / 2; face.position.z = BZ + 0.002; corpo.castShadow = corpo.receiveShadow = true;
// só as letras ficam na face; o verde é do próprio corpo, para a luz passar por ele
face.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n float br = smoothstep(0.2, 0.75, diffuseColor.r); diffuseColor = vec4(vec3(1.0), br);"); }; botao.add(corpo, face); botao.position.set(bx, by, 0); apar.add(botao);
// o cursor: a seta de sempre, com a ponta para baixo
const s = new THREE.Shape([[0, 0], [0, 17], [4.1, 13.4], [6.9, 19.6], [9.6, 18.4], [6.9, 12.4], [12.2, 12.1]].map(([a, b]) => new THREE.Vector2(a, -b))), gc = new THREE.ExtrudeGeometry(s, { depth: 2.6, bevelEnabled: true, bevelThickness: 0.9, bevelSize: 1.05, bevelSegments: 8, curveSegments: 8 }); gc.translate(0, 0, -1.3); gc.scale(0.064, 0.064, 0.064);
const branco = new THREE.MeshPhysicalMaterial({ color: "#f2f2f2", roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2 }), preto = new THREE.MeshPhysicalMaterial({ color: "#141414", roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 }), seta = new THREE.Mesh(gc, [branco, preto]), cursor = new THREE.Group(); seta.castShadow = true; seta.rotation.z = 2.749; cursor.add(seta); cursor.rotation.order = "ZXY"; cena.add(cursor);
seta.updateMatrixWorld(true); { const p = gc.attributes.position, v = new THREE.Vector3(); let m = [0, 1e9]; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyEuler(seta.rotation); if (v.y < m[1]) m = [v.x, v.y]; } seta.position.set(-m[0], -m[1], 0); } // a ponta vira a origem do grupo
const chave = new THREE.DirectionalLight("#fff", 3); chave.castShadow = true; chave.shadow.mapSize.set(2048, 2048); chave.shadow.radius = 7; chave.shadow.bias = -0.0004; Object.assign(chave.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.1, far: 30 }); chave.position.set(bx - 3, by - 4, 8); chave.target.position.set(bx, by, 0); cena.add(chave, chave.target);
const contra = new THREE.DirectionalLight("#e8eeff", 3); contra.position.set(bx + 4, by + 5, 2.5); contra.target = chave.target; cena.add(contra);
const frente = new THREE.DirectionalLight("#fff", 0); frente.target = chave.target; cena.add(frente);
// luz verde no chão: só no clique do fim. É uma mancha somada ao preto, para o fundo continuar igual ao do começo
const cg = Object.assign(document.createElement("canvas"), { width: 512, height: 512 }), xg = cg.getContext("2d"), gd = xg.createRadialGradient(256, 256, 0, 256, 256, 256); for (let i = 0; i <= 16; i++) gd.addColorStop(i / 16, `rgba(31,157,85,${((1 - i / 16) ** 2.2).toFixed(3)})`); xg.fillStyle = gd; xg.fillRect(0, 0, 512, 512);
const tg = new THREE.CanvasTexture(cg); tg.colorSpace = THREE.SRGBColorSpace; const chao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tg, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); chao.position.set(bx, by, -0.004); // degradê calculado, com grão de menos de dois tons, para não formar faixas
chao.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "float rr = clamp(1.0 - length(vMapUv - 0.5) * 2.0, 0.0, 1.0); diffuseColor.a *= pow(rr, 2.2); diffuseColor.rgb = vec3(0.0137, 0.3372, 0.0908);").replace("#include <dithering_fragment>", "float gr = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; gl_FragColor = vec4(max(vec3(0.0), gl_FragColor.rgb * gl_FragColor.a + gr * 0.013 * smoothstep(0.0, 0.05, gl_FragColor.a)), 1.0);"); }; cena.add(chao);
// ── telas dos projetos
const img = async (n) => { const i = new Image(); i.src = "./telas/" + n; await i.decode(); return i; }, NC = 97, hp = await fetch("./telas/hip.json").then((r) => r.json());
const [ciclo, hip] = await Promise.all([Promise.all(Array.from({ length: NC }, (_, i) => img(`ciclo-${String(i).padStart(2, "0")}.jpg`))), Promise.all([0, 1, 2, 3].map((i) => img(`hip-${i}.png`)))]);
const ALT = 3188, TOPO = 188, NAV = [96, 82, 1368, 180]; // NAV: a barra do site, que fica parada enquanto a página rola
let pintado = "";
function telaGR(q, s) { // q: 0 = ciclo, 1 = formulário; s: quadro do ciclo
  const chave = "g" + q.toFixed(4) + s; if (chave === pintado) return; pintado = chave; const y = Math.round(q * ALT); xs.fillStyle = "#000"; xs.fillRect(0, 0, 1560, 3376); xs.save(); xs.beginPath(); xs.rect(0, TOPO, 1560, ALT); xs.clip();
  if (q < 1) { xs.drawImage(ciclo[s], 0, 0, 1170, 2380, 0, TOPO - y, 1560, 3173); } if (q > 0) xs.drawImage(gr, 0, TOPO, 1560, ALT, 0, TOPO + ALT - y, 1560, ALT);
  xs.restore(); xs.save(); xs.beginPath(); xs.roundRect(100, TOPO + 82, 1360, 178, 32); xs.clip(); xs.drawImage(barra, NAV[0], TOPO + NAV[1], NAV[2], NAV[3], NAV[0], TOPO + NAV[1], NAV[2], NAV[3]); xs.restore(); tSem.needsUpdate = true;
}
// a conversa: cada estado é uma captura; entre dois, a lista sobe e o que é igual nos dois fica alinhado
const areaH = hp[2].area, d12 = hp[1].msgs[1][1] - hp[2].msgs[1][1], d23 = hp[2].vagas[0][1] - hp[3].vagas[0][1];
function telaHip(t) {
  const a = sai(cl((t - M.FALA) / 0.35)), b = sai(cl((t - M.RESPOSTA) / 0.5)), c = sai(cl((t - M.MARCA) / 0.5)), h = cl((t - M.HORA) / 0.12), chave = "h" + [a, b, c, h].map((v) => v.toFixed(3)); if (chave === pintado) return; pintado = chave;
  const base = hip[0]; xs.fillStyle = "#eceef0"; xs.fillRect(0, 0, 1560, 3376); xs.drawImage(base, 0, 0, 1170, 2391, 0, TOPO, 1560, ALT);
  const [ax, ay, aw, ah] = areaH, dentro = (im, dy, al) => { if (al <= 0) return; xs.globalAlpha = al; xs.drawImage(im, ax * 3, ay * 3, aw * 3, ah * 3, ax * 4, TOPO + (ay + dy) * 4, aw * 4, ah * 4); xs.globalAlpha = 1; };
  xs.save(); xs.beginPath(); xs.rect(ax * 4, TOPO + ay * 4, aw * 4, ah * 4); xs.clip();
  if (c > 0) { if (c < 1) dentro(hip[2], -d23 * c, 1); dentro(hip[3], d23 * (1 - c), c); } else if (b > 0) { if (b < 1) dentro(hip[1], -d12 * b, 1); dentro(hip[2], d12 * (1 - b), b); } else if (a > 0) dentro(hip[1], 40 * (1 - a), a);
  if (h > 0 && c < 1) { const [x, y, w, z] = hp[2].vagas[0]; xs.globalAlpha = h * (1 - c); xs.strokeStyle = "#2b8ce6"; xs.lineWidth = 14; xs.beginPath(); xs.roundRect(x * 4, TOPO + (y - d23 * c) * 4, w * 4, z * 4, 48); xs.stroke(); xs.globalAlpha = 1; }
  xs.restore(); tSem.needsUpdate = true;
}
// a face do botão no convite: o endereço, na mesma letra do site
const fonte = "500 64px 'JetBrains Mono'"; await Promise.all([document.fonts.load(fonte), document.fonts.load("900 40px Satoshi"), document.fonts.load("500 40px Satoshi")]);
const ce = Object.assign(document.createElement("canvas"), { width: med.botao.w * 6, height: med.botao.h * 6 }), xe = ce.getContext("2d"); xe.font = fonte; xe.textAlign = "center"; xe.textBaseline = "middle"; xe.fillStyle = "#fff"; xe.fillText("celiopedro.is-a.dev →", ce.width / 2, ce.height / 2 + 2);
const te = new THREE.CanvasTexture(ce); te.colorSpace = THREE.SRGBColorSpace; te.anisotropy = 16; te.repeat.copy(tBot.repeat); te.offset.copy(tBot.offset);
// na abertura o nome do botão é digitado: mesma face do site, revelada letra a letra (21 casas na letra de largura fixa)
const ci = Object.assign(document.createElement("canvas"), { width: tBot.image.width, height: tBot.image.height }), xi = ci.getContext("2d"), ti = new THREE.CanvasTexture(ci); ti.colorSpace = THREE.SRGBColorSpace; ti.anisotropy = 16; ti.repeat.copy(tBot.repeat); ti.offset.copy(tBot.offset); let nl = -1;
const digita = (n) => { if (n === nl) return; nl = n; const e = ci.width / med.botao.w; xi.fillStyle = "#1f9d55"; xi.fillRect(0, 0, ci.width, ci.height); const w = Math.round((16 + ((med.botao.w - 32) * n) / 21) * e); if (n) xi.drawImage(tBot.image, 0, 0, w, ci.height, 0, 0, w, ci.height); if (n < 21) { xi.fillStyle = "#fff"; xi.fillRect(w + 1.5 * e, ci.height * 0.33, 1.4 * e, ci.height * 0.34); } ti.needsUpdate = true; };
// ── textos
const $T = document.querySelector("#textos"), linha = (h, cls = "") => { const e = document.createElement("div"); e.className = "t " + cls; e.innerHTML = h; $T.append(e); return e; };
const t7 = linha("<span>Você ficou</span><b>7 segundos</b><span>esperando um clique.</span>", "baixo"), tDia = linha("<span>Quem tem um site espera</span><b>o dia inteiro.</b>"), tGR = linha("<span>A máquina parada vira</span><b class='m'>pedido de avaliação.</b>"), tHip = linha("<span>A dúvida vira</span><b class='m'>consulta marcada.</b>"), tQuem = linha("<span>E no seu site,</span><b>quem clica?</b>"), tCh = linha("<span>Me chama no WhatsApp</span><span>pelo meu site.</span>", "chama");
const nota = linha("Protótipo, com dados de demonstração", "nota"), aviso = linha("<div class='ic'><svg viewBox='0 0 24 24'><path d='M4 5h16v11H9l-5 4z'/></svg></div><div><small>Nova mensagem <i>agora</i></small><p>Oi! Vi o seu site e quero um orçamento.</p></div>", "aviso");
// cada linha tem a sua hora: a primeira frase pode entrar antes da conclusão
const mostra = (e, t, hs, b) => { e.style.opacity = t < hs[0] ? 0 : t < b ? 1 : 1 - cl((t - b) / 0.22); [...e.children].forEach((c, i) => { const h = hs[Math.min(i, hs.length - 1)] + (i >= hs.length ? (i - hs.length + 1) * 0.12 : 0), x = sai(cl((t - h) / 0.5)); c.style.opacity = cl(x * 1.6); c.style.transform = `translateY(${(1 - x) * 36}px)`; }); };
// distância da ponta ao botão: três avanços com hesitação, e para a um fio
const PASSOS = [[1.5, 2.1], [2.9, 0.62], [3.3, 0.66], [4.4, 0.24], [5, 0.29], [6.6, 0.045]], fio = (t) => { for (let i = 1; i < PASSOS.length; i++) if (t < PASSOS[0][0]) return PASSOS[0][1]; else if (t < PASSOS[i][0]) { const [a, x] = PASSOS[i - 1], [b, y] = PASSOS[i]; return mix(x, y, vai((t - a) / (b - a))); } return 0.045 + Math.sin((t - 6.6) * 2.2) * 0.006; };
// rolagem de dedo, sem arrancada: a página nunca passa de 1,6 vez a velocidade média
const manso = (x) => (1 - Math.cos(Math.PI * x)) / 2;
// o ciclo do site anda e para em cada estação
const passo = (t) => { const n = M.PARA.length, e = [0, 0.25, 0.5, 0.75, 1]; let v = 0, a = M.ESTACOES[0]; for (let i = 0; i < n; i++) { v = mix(e[i], e[i + 1], manso(cl((t - a) / (M.PARA[i] + 0.12 - a)))); if (t < M.PARA[i] + 0.12) return v; a = M.PARA[i] + 0.12; } return 1; };
window.quadro = (t) => {
  const luz = vai(pr(t, M.LUZ)) * (1 - vai(pr(t, M.APAGA))), ab = vai(pr(t, M.ABRE)) * (1 - vai(pr(t, M.MERGULHA))), cv = vai(pr(t, M.CONVITE)), fecho = t >= M.CLIQUE, d = t - M.CLIQUE;
  // tela do aparelho
  const g1 = vai(pr(t, M.GIRA)), g2 = vai(pr(t, M.VOLTA)), naHip = g1 >= 0.5 && g2 < 0.5, ry = (g1 + g2) * Math.PI * 2; apar.rotation.y = ry;
  if (naHip) telaHip(t); else { const sobe = manso(pr(t, M.SOBE)), desce = manso(pr(t, M.ROLA)), q = t >= M.GIRA[0] ? 1 : 1 - sobe + desce; telaGR(Math.min(1, q), Math.round(passo(t) * (NC - 1))); }
  const qf = naHip ? 0 : t >= M.GIRA[0] ? 1 : 1 - manso(pr(t, M.SOBE)) + manso(pr(t, M.ROLA)), byy = by - (1 - qf) * ALT / 400; botao.position.y = fecho || luz === 0 ? by : byy; botao.visible = !naHip && qf > 0.62; sombra.visible = luz > 0 && qf === 1 && !naHip; sombra.material.opacity = 0.17 * luz;
  mTela.color.setScalar(luz); for (const m of casco) { m.envMapIntensity = luz * 2.4; m.color.copy(m.userData.cor).multiplyScalar(luz); } gf.visible = luz > 0;
  cena.environmentIntensity = mix(0.22, 0.42, luz); chave.intensity = mix(2.6, 1.5, luz) * (1 - Math.max(cv, 1 - vai(pr(t, M.BAIXA))) * 0.5); contra.intensity = mix(5.5, 0.7, luz); const fosco = Math.max(ab, cv, (1 - vai(pr(t, M.BAIXA))) * 0.75); verde.clearcoat = 0.6 * (1 - fosco); verde.roughness = mix(0.38, 1, fosco); verde.envMapIntensity = 1 - fosco * 0.8; verde.specularIntensity = 1 - fosco;
  // clique
  const toque = cl(d / 0.07), solta = sai(cl((d - 0.22) / 0.35)), afunda = fecho ? toque * (1 - solta) : 0, onda = fecho ? cl(d / 0.06) * mix(1, 0.34, sai(cl((d - 0.4) / 2.4))) * mix(1, 0.75, cv) * (1 - cl((t - M.DUR + 0.5) / 0.45)) : 0; const dt = t - M.TOQUE, leve = dt < 0 ? 0 : cl(dt / 0.06) * (1 - sai(cl((dt - 0.14) / 0.28))); botao.scale.set(1 - leve * 0.05, 1 - leve * 0.05, 1 - (afunda + leve * 0.6) * 0.62); verde.emissive.set("#1f9d55"); verde.emissiveIntensity = leve * 0.45;
  chao.visible = onda > 0; chao.material.opacity = onda; { const g = sai(cl(d / 0.9)); chao.scale.set(1.5 + g * 7, 1.5 + g * 13, 1); } digita(Math.floor(pr(t, M.LETRAS) * 21)); face.material.map = t >= M.CONVITE[0] ? te : t < M.LETRAS[1] ? ti : tBot; face.visible = true;
  const troca = t < M.CONVITE[0] - 0.3 ? 1 : t < M.CONVITE[0] ? (M.CONVITE[0] - t) / 0.3 : cl((t - M.CONVITE[0]) / 0.5); face.material.opacity = troca;
  // cursor: ab = 1 é a posição de sempre, deitado sobre a tela; no convite ele volta assim
  const fora = Math.max(vai(cl((t - M.SOBE[0]) / 0.8)) * (1 - vai(cl((t - (M.ROLA[1] - 0.7)) / 1.05))), vai(cl((t - M.GIRA[0] + 0.12) / 0.6)) * (1 - vai(cl((t - M.VOLTA[1] + 0.2) / 0.6)))), pousa = vai(pr(t, M.POUSA)), sobe = vai(pr(t, M.SAI)), deita = t >= M.POUSA[0] - 0.4 ? 1 : ab;
  const paira = 0.03 * Math.sin((t - M.CONVITE[1]) * 2.1); cursor.visible = t > M.DESCE[0] && !(t >= M.SAI[1] && t < M.POUSA[0]) && fora < 0.999;
  cursor.scale.setScalar(t >= M.POUSA[0] - 0.4 ? 0.52 : 1 - leve * 0.13); cursor.rotation.x = mix(Math.PI / 2, 0.22, deita); cursor.rotation.z = mix(0, -2.749, deita);
  if (deita === 1 && t > M.CLIQUE) cursor.position.set(bx + 0.44 + (1 - pousa) * 1.6 + paira * 0.4, by - 0.3 - (1 - pousa) * 2.6 - paira, BZ + 0.16);
  else cursor.position.set(bx + fora * 2.4, by - fora * 5.2, BZ * botao.scale.z + (fecho ? mix(fio(M.CLIQUE), 0, toque) : fio(t)) + ab * 0.12 + sobe * 3.4);
  // câmera
  const ini = 1 - vai(pr(t, M.BAIXA)), ce0 = ini * (1 - 0.12 * sai(cl(t / 1.2))), el = mix(mix(mix(0.3, 1.5, ab), 1.12, cv), 0.98, ini), zz = pr(t, M.ZOOM), zs = zz + (1 - zz) * zz * zz * 0.35, base = t < M.SAI[0] ? M.LONGE * (M.PERTO / M.LONGE) ** zs * (1 - 0.06 * cl((t - M.ZOOM[1]) / 3)) : mix(M.PERTO * 0.94, 9.8, vai(cl((t - M.SAI[0]) / 0.9))),
    D = mix(mix(mix(base, 29, ab), 9.4, cv), 8.6, ini), giro = -0.62 * ce0, ax = mix(bx, 0, ab), ay = mix(mix(by, 1.55, ab), by - 0.02, cv), az = mix(mix(mix(-0.12, 0, ab), -0.05, cv), 0.02, ini);
  cam.position.set(ax + Math.sin(giro) * Math.cos(el) * D, ay - Math.cos(giro) * Math.cos(el) * D, az + Math.sin(el) * D); cam.up.set(-Math.sin(giro) * Math.sin(el), Math.cos(giro) * Math.sin(el), Math.cos(el)); cam.lookAt(ax, ay, az); frente.position.copy(cam.position); frente.intensity = 2.1 * (1 - Math.max(ab, cv * 0.55, ini * 0.8) * 0.85); r.render(cena, cam);
  mostra(t7, t, M.T7, 10.3); mostra(tDia, t, [M.TSITE, M.DIA], M.SOBE[0] + 0.3); mostra(tGR, t, [M.TMAQ, M.TPED], M.GIRA[0]); mostra(tHip, t, [M.TDUV, M.TCONS], M.VOLTA[0]); mostra(tQuem, t, [M.TQUEM, M.TCLICA], 99); mostra(tCh, t, [M.TCHAMA], 99);
  nota.style.opacity = 0.75 * cl((t - M.SOBE[1]) / 0.4) * (1 - cl((t - M.VOLTA[0]) / 0.3)); { const x = sai(cl((t - M.MSG) / 0.55)), y = vai(cl((t - M.MSGFIM + 0.4) / 0.4)); aviso.style.opacity = cl(x * 2) * (1 - y); aviso.style.transform = `translateY(${(1 - x) * -130 - y * 60}px) scale(${mix(0.94, 1, x)})`; }
};
window.duracao = M.DUR; window.quadro(+q.get("t") || 0); window.pronto = true;
if (!q.has("render")) { const z = performance.now(), l = () => { window.quadro(((performance.now() - z) / 1000) % M.DUR); requestAnimationFrame(l); }; l(); }
