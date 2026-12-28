// Carrossel de abertura: seis telas de 1080×1440 em uma faixa só; exportar.ts corta nas emendas.
const $ = (s) => document.querySelector(s), chat = await fetch("./telas/chat.json").then((r) => r.json());
// ── fita ── a mesma do site, inteira; desce, encosta ponta com ponta, sobe e volta. O pico fica fora da tela
const K = 1.7, W = 1427 * K, FITAS = [[2250 - W, -350, 1], [2050, -350, 0], [6400 - W, -350, 1]];
for (const [alvo, x0] of [["#fitasE", 0], ["#fitasC", 2160]]) $(alvo).innerHTML = FITAS.map(([x, y, e]) => `<img src="./telas/fita.webp" style="left:${x - x0}px;top:${y}px;width:${W}px;${e ? "transform:scaleX(-1)" : ""}">`).join("");
// ── busto ── inteiro e rígido; busto e luz são recortados juntos, para não sobrar fio no contorno
const busto = (id, src, x, y, w, luz) => { const e = $(id); e.className = "busto"; Object.assign(e.style, { left: x + "px", top: y + "px", width: w + "px" }); e.innerHTML = `<img src="./telas/${src}">` + luz.map(([f, m]) => `<i style="background:${f};mix-blend-mode:${m}"></i>`).join(""); if (luz.length) { e.style.mask = `url(./telas/${src}) 0 0/100% auto no-repeat, linear-gradient(#000 62.5%,transparent 68%)`; e.style.maskComposite = "intersect"; } };
busto("#buCapa", "busto-capa.webp", 175, -440, 910, [["linear-gradient(100deg,#0d1420 22%,#5f7294 40%,#dbe5f6 56%,#fff 68%)", "multiply"], ["linear-gradient(#fff 44%,#5a5f6a 52%,#0a0b0e 62%,#050505 68%)", "multiply"], ["radial-gradient(38% 22% at 96% 36%,rgba(30,120,255,.55),transparent)", "screen"]]);
busto("#buFim", "busto-convite.webp", 300, 215, 790, []);
// ── balões ── recortados do site (capturar.ts); x,y é o canto do balão e k a ampliação
const balao = (id, n, x, y, k, sombra = "drop-shadow(0 18px 40px rgba(20,40,80,.16))") => { const c = chat[n], i = new Image(); i.src = `./telas/chat-${n}.png`; i.className = "peca"; Object.assign(i.style, { left: x - c.dx * k + "px", top: y - c.dy * k + "px", width: c.pw * k + "px", filter: sombra }); $(id).append(i); };
const dir = (n, k) => 994 - chat[n].w * k;
balao("#p2", 1, dir(1, 3.1), 830, 3.1, "drop-shadow(0 0 1.5px rgba(255,255,255,.7)) drop-shadow(0 24px 60px rgba(0,0,0,.6))");
balao("#p3", 1, dir(1, 3.1), 830, 3.1); balao("#p3", 2, 86, 1030, 2.37);
[3, 4, 5].forEach((n, i) => balao("#p4", n, 86 + i * 311, 120, 2.38, "drop-shadow(0 6px 10px rgba(20,40,80,.12))")); balao("#p4", 6, dir(6, 2.9), 350, 2.9); balao("#p4", 7, 86, 550, 2.37);
await Promise.all(["900 40px Satoshi", "500 16px Satoshi", '500 10px "JetBrains Mono"', "400 14px Inter", "600 14px Inter", "700 14px Inter"].map((f) => document.fonts.load(f)));
await Promise.all([...document.images].map((i) => i.decode().catch(() => console.error("sem", i.src)))); window.pronto = true;
