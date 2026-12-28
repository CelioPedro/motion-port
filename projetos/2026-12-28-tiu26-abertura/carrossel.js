// Carrossel de abertura do TIU 26: seis telas de 1080×1440 em uma faixa só; exportar.ts corta nas emendas.
// A fita laranja do site é o chão. Casal e gatos vêm do vídeo de abertura do site (personagens.py), um estilo de desenho por tela.
const $ = (s) => document.querySelector(s), med = await fetch("./telas/personagens.json").then((r) => r.json()), PAG = "../2026-12-28-tiu26-pagina/telas/";
const meio = (x) => 1358 + 26 * Math.sin((x / 2160) * Math.PI * 2 + 0.6), G = 150;
const pts = Array.from({ length: 141 }, (_, i) => -260 + i * 50), d = "M" + pts.map((x) => `${x} ${meio(x).toFixed(1)}`).join("L"), un = "BANHO, TOSA E CAFUNÉ \u00a0•\u00a0 VETERINÁRIO DE CONFIANÇA \u00a0•\u00a0 ";
$("#chao").innerHTML = `<svg class="fita" width="6480" height="1440" viewBox="0 0 6480 1440" fill="none"><path id="c" d="${d}" stroke="#ff5400" stroke-width="${G}"/><text fill="#fff" font-size="80" font-weight="800" dominant-baseline="central" style="font-family:Nichrome,Arial;letter-spacing:.04em"><textPath href="#c" startOffset="300" dominant-baseline="central">${un.repeat(5)}</textPath></text></svg>`;
const img = (pai, src, x, y, w, cls = "") => { const i = new Image(); i.src = src; i.className = cls; Object.assign(i.style, { left: x + "px", top: y + "px", width: w + "px" }); $(pai).append(i); return i; };
// anda: põe o personagem de pé na fita; x é o meio dele na faixa
const anda = (nome, x, k = .72) => { const m = med[nome]; img("#frente", `./telas/${nome}.png`, x - (m.w * k) / 2, meio(x) - G / 2 + 5 - m.pe * k, m.w * k); };
const caixa = (cls, x, y, w, h, src) => { const e = document.createElement("div"); e.className = cls; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; const i = new Image(); i.src = src; e.append(i); $("#atras").append(e); };
anda("homem-cor", 260, .8); anda("mulher-cor", 745, .8); anda("preto-cor", 1150, .8);
anda("homem-lapis", 1560, .72); anda("mulher-lapis", 1960, .72);
[0, 1, 3].forEach((n, i) => img("#atras", `${PAG}produto-${n}.png`, 2240 + i * 312, 460, 296)); anda("laranja-traco", 2520, .8); anda("preto-traco", 2960, .8);
caixa("cel", 3752, 440, 490, 900, "./telas/celular.png"); anda("mulher-papel", 3492, .74);
caixa("painel", 4400, 464, 920, 673, "./telas/agenda.png"); anda("laranja-papel2", 4640, .72); anda("homem-papel2", 5130, .76);
anda("mulher-chama", 6190, .8); anda("preto-chama", 5735, .8);
await Promise.all(["900 40px Satoshi", "500 16px Satoshi", '500 10px "JetBrains Mono"', "800 80px Nichrome"].map((f) => document.fonts.load(f)));
await Promise.all([...document.images].map((i) => i.decode().catch(() => console.error("sem", i.src)))); window.pronto = true;
