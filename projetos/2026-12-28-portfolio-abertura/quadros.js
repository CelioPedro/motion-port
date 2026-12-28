// Folha de quadros da abertura. A foto e a silhueta usam o encaixe do próprio site (mapa de tools/build_bust.py em shaders.js).
const F = { w: 1240, h: 1240 * 1152 / 928, x: -61, y: 300 }; // foto no quadro; a silhueta sai dela
const Sil = { x: F.x - .06784 * F.w, y: F.y + .15772 * F.h, w: 1.00501 * F.w, h: .80512 * F.h };
const el = (pai, cls, css = "", html = "") => { const e = document.createElement("div"); e.className = cls; e.style.cssText = css; e.innerHTML = html; pai.append(e); return e; };
const q = (cls = "") => el(document.body, "q " + cls), cantos = "<i></i><i></i><i></i><i></i>";
const texto = (pai, linhas, x, y, px, cor) => linhas.forEach((l, i) => el(pai, "t", `left:${x}px;top:${y + i * px * .92}px;font-size:${px}px;color:${cor}`, l));
// silhueta clara com o texto que inverte por cima dela, como no palco do site
function palco(pai, linhas, x, y, px) { texto(pai, linhas, x, y, px, "#ededed"); el(pai, "sil", `left:${Sil.x}px;top:${Sil.y}px;width:${Sil.w}px;height:${Sil.h}px`); el(pai, "", `left:0;right:0;top:${Sil.y + Sil.h - 1}px;bottom:0;background:#ededed;left:${Sil.x + Sil.w * .1397}px;right:${1080 - Sil.x - Sil.w * .9503}px`);
  const m = el(pai, "cheio", `-webkit-mask:url(telas/silhueta.png) ${Sil.x}px ${Sil.y}px/${Sil.w}px ${Sil.h}px no-repeat`); texto(m, linhas, x, y, px, "#0b0b0b"); }
// a foto dentro de um retângulo do quadro; o fundo dela continua acima e abaixo
function foto(pai, x, y, w, h) { const d = el(pai, "foto", `left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#0b1112`);
  const im = (src, t, h, extra = "") => `<img src="telas/${src}.${src === "foto" ? "webp" : "png"}" style="left:${F.x - x}px;top:${t - y}px;width:${F.w}px;height:${h}px;${extra}">`;
  d.innerHTML = im("fundo-topo", 0, F.y + 220) + im("fundo-base", F.y + F.h - 200, 2200 - F.y - F.h + 200) + im("foto", F.y, F.h, "-webkit-mask:linear-gradient(transparent,#000 12%,#000 90%,transparent)"); return d; }
const moldura = (pai, x, y, w, h, rot, ab = true) => { el(pai, "caixa", `left:${x}px;top:${y}px;width:${w}px;height:${h}px`, cantos); if (rot) el(pai, "mono etq med", `left:${x + w / 2}px;top:${ab ? y + h + 22 : y - 70}px;transform:translateX(-50%)`, rot); };

let a = q(); el(a, "", "left:0;right:0;top:800px;height:1px;background:#333"); el(a, "", "left:0;right:0;top:1040px;height:1px;background:#333"); el(a, "", "left:300px;top:0;bottom:0;width:1px;background:#333"); el(a, "", "left:780px;top:0;bottom:0;width:1px;background:#333"); moldura(a, 300, 800, 480, 240); el(a, "", "left:340px;top:840px;width:5px;height:160px;background:#ededed"); el(a, "mono", "left:300px;top:756px;color:#a3a3a3", "Texto / Início");
a = q("claro"); const ola = (p) => { el(p, "t", "left:84px;top:690px;font-size:430px;letter-spacing:-.05em", "OLÁ"); el(p, "", "left:925px;top:1012px;width:64px;height:64px;background:#0b0b0b"); }; ola(a);
a = q("claro"); ola(a); { const j = el(a, "cheio", "background:#161616;color:#ededed;clip-path:inset(590px 40px 760px 330px)"); palco(j, ["CÉLIO", "PEDRO"], 72, 822, 274); }
a = q(); palco(a, ["CÉLIO", "PEDRO"], 72, 822, 274); el(a, "t", "left:80px;top:752px;font-size:72px", "EU SOU");
a = q(); palco(a, ["CRIO SITES,", "SISTEMAS", "E APPS."], 72, 790, 166);
a = q(); palco(a, ["COM DESIGN", "NOS DETALHES."], 72, 1010, 124); foto(a, 420, 790, 330, 170); moldura(a, 420, 790, 330, 170, "330 × 170", false);
a = q(); palco(a, ["COM DESIGN", "NOS DETALHES."], 72, 1010, 124); foto(a, 210, 500, 690, 960); moldura(a, 210, 500, 690, 960, "690 × 960");
a = q(); foto(a, 0, 0, 1080, 1920); texto(a, ["CÉLIO PEDRO"], 72, 336, 142, "#ededed"); el(a, "mono", "left:78px;top:486px;font-size:28px", "DESENVOLVEDOR E DESIGNER UI/UX"); el(a, "mono etq", "left:78px;top:536px;font-size:28px", "celiopedro.is-a.dev");
await document.fonts.load("900 100px Satoshi"); await document.fonts.load('500 24px "JetBrains Mono"'); await Promise.all([...document.images].map((i) => i.decode())); window.pronto = true;
