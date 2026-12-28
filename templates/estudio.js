// Estúdio 3D dos vídeos: luz, câmera, celular e MacBook, com qualquer imagem na tela deles.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
const W = 1080, H = 1920, Z = 9.6;
const PPU = H / (2 * Z * Math.tan((12 * Math.PI) / 180)); // pixels por unidade no plano z = 0

export const imagem = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("não abriu: " + src)); i.src = src; });

export async function estudio(canvas, ss = 1) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(ss); r.setSize(W, H, false);
  r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = 1.15;
  const cena = new THREE.Scene();
  cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture;
  cena.environmentIntensity = 0.8;
  const luz = new THREE.DirectionalLight("#fff", 2.4); luz.position.set(-4, 5, 6); cena.add(luz);
  const contra = new THREE.DirectionalLight("#dfe4ff", 3); contra.position.set(5, 3, -4); cena.add(contra);
  const cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 100); cam.position.z = Z;

  async function aparelho(url, material, eixo, tam, giro, cw, ch, z, tinta) {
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
    const cx = new THREE.Box3().setFromObject(tela), v = new THREE.Vector3(), k = (Z - z) / Z, x = cv.getContext("2d");
    cena.add(g);
    const local = (u, w) => v.set(cx.min.x + (cx.max.x - cx.min.x) * u, cx.max.y - (cx.max.y - cx.min.y) * w, cx.max.z + (cx.min.z - cx.max.z) * w * (eixo === "x" ? 1 : 0.5));
    return {
      // desenha livre na tela do aparelho
      tela(f) { x.save(); f(x, cw, ch); x.restore(); tex.needsUpdate = true; },
      // em que pixel do quadro está o ponto (u,v) da tela
      ponto(u, w) { local(u, w).multiplyScalar(g.scale.x).applyEuler(g.rotation).add(g.position).project(cam); return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H]; },
      // cobre a tela inteira com a imagem; dx empurra para o lado (1 = uma tela)
      pintar(im, dx = 0) { const e = Math.max(cw / im.width, ch / im.height); x.drawImage(im, dx * cw, 0, im.width * e, im.height * e); tex.needsUpdate = true; },
      cor(c) { x.fillStyle = c; x.fillRect(0, 0, cw, ch); tex.needsUpdate = true; },
      // põe o ponto (u,v) da tela no pixel (px,py) do quadro
      por(s) {
        g.visible = s.on > 0; if (!g.visible) return;
        g.rotation.set(s.rx, s.ry, s.rz); g.scale.setScalar(s.s * k);
        const { min, max } = cx;
        v.set(min.x + (max.x - min.x) * s.u, max.y - (max.y - min.y) * s.v, max.z + (min.z - max.z) * s.v * (eixo === "x" ? 1 : 0.5));
        v.multiplyScalar(s.s * k).applyEuler(g.rotation);
        g.position.set((s.px - W / 2) / PPU * k, (H / 2 - s.py) / PPU * k, z).sub(v);
      },
    };
  }
  // o celular fica à frente do MacBook, com o mesmo tamanho aparente
  const [fone, mac] = await Promise.all([
    aparelho("/templates/modelos/iphone15pro.glb", "ZVpJkazCvASOIpG", "y", 1.7, Math.PI, 1170, 2532, 1.8),
    aparelho("/templates/modelos/macbookpro16.glb", "sfCQkHOWyrsLmor", "x", 3.4, 0, 2880, 1862, -1.8, "#3a3b3f"),
  ]);
  // o anel de cartões do site, saindo da tela e girando em volta do aparelho. atlas: 6 × 2 células
  function anel(atlas, z = -1.8) {
    const cel = atlas.width / 6, k = (Z - z) / Z, ps = Array.from({ length: 12 }, (_, i) => {
      const c = Object.assign(document.createElement("canvas"), { width: cel, height: cel }); c.getContext("2d").drawImage(atlas, (i % 6) * cel, Math.floor(i / 6) * cel, cel, cel, 0, 0, cel, cel);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.DoubleSide })); cena.add(m); return m;
    });
    return (s) => ps.forEach((m, i) => { m.visible = s.on > 0; const a = s.ang + (i / 12) * Math.PI * 2, f = Math.cos(a);
      m.position.set((s.px - W / 2) / PPU * k + Math.sin(a) * s.raio, (H / 2 - s.py) / PPU * k - f * s.raio * s.incl, z + f * s.raio); m.rotation.y = Math.sin(a) * 0.5; m.scale.setScalar(Math.max(1e-4, s.tam)); });
  }
  return { fone, mac, anel, desenhar: () => r.render(cena, cam) };
}
