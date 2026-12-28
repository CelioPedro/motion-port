// Som do Hipócrates: sem música e sem batida. Cada som nasce do que acontece na tela, nos tempos de filme.js.
// Uso: bun som.ts  → render/som-completa.wav. Gravações CC0 de templates/sons; os tons são gerados aqui.
import { mkdirSync, writeFileSync } from "node:fs"; import { join } from "node:path"; import { spawnSync } from "node:child_process";
const SR = 48000, DUR = 24, N = SR * DUR, BANCO = join(import.meta.dir, "../../templates/sons");
const faixa = () => ({ L: new Float32Array(N), R: new Float32Array(N), s: new Float32Array(N) });
const acoes = faixa(), musica = faixa(); let pista = acoes;
const TAU = Math.PI * 2;

const lidos = new Map<string, Float32Array>();
function abre(arq: string, corte: string[] = [], filtro = "anull") {
  const chave = arq + corte.join() + filtro; if (lidos.has(chave)) return lidos.get(chave)!;
  const r = spawnSync("ffmpeg", ["-loglevel", "error", ...corte, "-i", join(BANCO, arq), "-af", filtro, "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 28 });
  if (r.status || !r.stdout.length) throw new Error(arq + " " + r.stderr); const b = r.stdout, a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - (b.length % 8)));
  let p = 0; for (const v of a) p = Math.max(p, Math.abs(v)); for (let i = 0; i < a.length; i++) a[i] /= p; lidos.set(chave, a); return a;
}
type Op = { g?: number; tom?: number; pan?: number; sala?: number; dur?: number; inicio?: boolean; filtro?: string; corte?: string[] };
// toca a gravação com o ataque exatamente em t. tom < 1 deixa mais grave e pesado
function toca(arq: string, t: number, { g = 1, tom = 1, pan = 0, sala = 0.12, dur = 9, inicio = false, filtro, corte }: Op = {}) {
  const a = abre(arq, corte, filtro), q = a.length / 2; let i0 = 0; if (!inicio) { while (i0 < q && Math.abs(a[i0 * 2]) + Math.abs(a[i0 * 2 + 1]) < 0.3) i0++; i0 = Math.max(0, i0 - 96); }
  const n = Math.min(Math.floor((q - i0 - 1) / tom), Math.round(dur * SR)), j0 = Math.round(t * SR), pl = Math.min(1, 1 - pan), pr = Math.min(1, 1 + pan);
  for (let i = 0; i < n && j0 + i < N; i++) { const p = i0 + i * tom, k = Math.floor(p), f = p - k, fim = Math.min(1, (n - i) / 700) * Math.min(1, i / 24 + (inicio ? 0 : 0.2));
    const l = (a[k * 2] * (1 - f) + a[k * 2 + 2] * f) * g * fim * pl, r = (a[k * 2 + 1] * (1 - f) + a[k * 2 + 3] * f) * g * fim * pr; pista.L[j0 + i] += l; pista.R[j0 + i] += r; pista.s[j0 + i] += (l + r) * 0.5 * sala; }
}
function onda(t: number, d: number, f: (x: number) => number, sala = 0) { const j0 = Math.round(t * SR), n = Math.round(d * SR); for (let i = 0; i < n && j0 + i < N; i++) { const v = f(i / SR) * Math.min(1, (n - i) / 480); pista.L[j0 + i] += v; pista.R[j0 + i] += v; pista.s[j0 + i] += v * sala; } }
// o grave que o corpo sente e que microfone pequeno não capta; sempre embaixo de uma batida gravada
const peso = (t: number, g = 0.5, d = 0.7) => onda(t, d, (x) => Math.sin(TAU * (41 * x + 1.8 * (1 - Math.exp(-x * 22)))) * Math.exp(-x * 6.5) * Math.min(1, x * 500) * g);

// deslocamento de ar: ruído só na faixa grave e média (sem chiado), que anda de um lado para o outro junto com o objeto
let semente = 7; const acaso = () => ((semente = (semente * 16807) % 2147483647) / 1073741823.5) - 1;
function vento(t: number, d: number, g: number, f0: number, f1: number, p0 = 0, p1 = 0, pico = 0.5) {
  const j0 = Math.round(t * SR), n = Math.round(d * SR); let a = 0, b = 0, c = 0, e = 0;
  for (let i = 0; i < n && j0 + i < N; i++) { const x = i / n, k = 2 * Math.sin((Math.PI * (f0 * (f1 / f0) ** x)) / SR), y = x < pico ? x / pico : (1 - x) / (1 - pico), v = acaso();
    b += k * a; a += k * (v - b - 0.9 * a); e += k * c; c += k * (a - e - 0.9 * c); const o = c * g * 3 * Math.sin((y * Math.PI) / 2) ** 2, q = p0 + (p1 - p0) * x;
    pista.L[j0 + i] += o * Math.min(1, 1 - q); pista.R[j0 + i] += o * Math.min(1, 1 + q); pista.s[j0 + i] += o * 0.15; }
}
const pousa = (t: number, g: number, tom = 0.6) => { toca(K("soft-ui-tap"), t, { g, tom, sala: 0.15 }); toca(K("low-bubble-pop"), t, { g: g * 0.6, tom: 0.8, sala: 0.1 }); };
const K = (n: string) => `soundkit/${n}.wav`;
const dedo = (t: number, g: number) => { toca(K("soft-ui-tap"), t, { g, sala: 0.08 }); toca(K("short-ui-click"), t, { g: g * 0.6, sala: 0.05 }); };
// nota redonda, de vidro grosso: ataque macio, sem estalo
const nota = (t: number, f: number, g: number, { d = 1.2, pan = 0, sala = 0.4, ataque = 0.006 } = {}) => { const j0 = Math.round(t * SR), n = Math.round(d * SR); for (let i = 0; i < n && j0 + i < N; i++) { const x = i / SR, v = (Math.sin(TAU * f * x) + 0.28 * Math.sin(TAU * 2 * f * x) * Math.exp(-x * 9) + 0.1 * Math.sin(TAU * 3.01 * f * x) * Math.exp(-x * 16)) * g * Math.exp((-x * 5) / d) * Math.min(1, x / ataque) * Math.min(1, (n - i) / 900);
  pista.L[j0 + i] += v * Math.min(1, 1 - pan); pista.R[j0 + i] += v * Math.min(1, 1 + pan); pista.s[j0 + i] += v * sala; } };
// corpo grave do busto: o tom desce quando ele cresce e a força acompanha a velocidade do movimento
function corpo(t: number, d: number, f0: number, f1: number, g: number, p0 = 0, p1 = 0) { const j0 = Math.round(t * SR), n = Math.round(d * SR); let a = 0, b = 0;
  for (let i = 0; i < n && j0 + i < N; i++) { const x = i / n, k = 0.5 - 0.5 * Math.cos(Math.PI * x), f = f0 * (f1 / f0) ** k, v = Math.sin(Math.PI * x) ** 1.5 * g, p = p0 + (p1 - p0) * k; a += (TAU * f) / SR; b += (TAU * f * 1.004) / SR;
    const o = (q: number) => Math.sin(q) + 0.5 * Math.sin(2 * q) + 0.22 * Math.sin(3 * q) + 0.08 * Math.sin(4 * q), l = o(a) * v * Math.min(1, 1 - p), r = o(b) * v * Math.min(1, 1 + p); pista.L[j0 + i] += l; pista.R[j0 + i] += r; pista.s[j0 + i] += (l + r) * 0.15; } }
// fundo parado, quase só presença. notas em Hz
const fundo = (t: number, d: number, g: number, ns: number[], sobe = 1.2, desce = 0.6) => onda(t, d, (x) => { let v = 0; ns.forEach((f, i) => (v += (Math.sin(TAU * f * x) + Math.sin(TAU * f * 1.0025 * x + i)) / (1 + i * 0.7))); return v * g * Math.min(1, x / sobe) * Math.min(1, (d - x) / desce) * (0.85 + 0.15 * Math.sin(x * 0.9)); }, 0.3);

// ── fundo ── escuro e aberto enquanto há dúvida; vira dó maior quando a fita passa
pista = musica;
fundo(0, 7.0, 0.024, [65.4, 98, 130.8, 233.1], 0.5, 0.12); fundo(7.4, 9.9, 0.022, [65.4, 98, 164.8, 196, 293.7], 0.5, 0.4); fundo(17.5, 6.5, 0.024, [65.4, 98, 164.8, 246.9, 392], 0.4, 1.6);
pista = acoes;

// 1 · o notebook chega e a intro do site monta
vento(0, 1.25, 0.4, 420, 170, 0.35, 0, 0.3); toca(K("soft-ui-tap"), 1.12, { g: 0.2, tom: 0.5, sala: 0.2 });
nota(0.12, 392, 0.05, { d: 1.8 }); nota(0.3, 587.3, 0.04, { d: 1.8, pan: 0.3 }); // a tela acende e a fita entra
corpo(0.55, 1.2, 98, 147, 0.05, 0.4, 0.4); // o busto sobe no canto
[[1.0, 0.1, -0.4], [1.12, 0.1, 0.1], [1.24, 0.1, -0.4]].forEach(([t, g, p]) => toca(K("soft-ui-tap"), t, { g, tom: 1.15, pan: p })); // título
toca(K("low-bubble-pop"), 1.68, { g: 0.17, tom: 1.2, pan: -0.2 }); toca(K("low-bubble-pop"), 1.94, { g: 0.17, tom: 1.35, pan: -0.1 }); toca(K("low-bubble-pop"), 2.2, { g: 0.15, tom: 1.05, pan: -0.4 });
// 2 · o busto cresce e sai da tela: vem da direita para o centro, cada vez mais grave
corpo(3.0, 1.85, 330, 110, 0.15, 0.45, 0); vento(3.2, 1.5, 0.42, 200, 460, 0.4, 0, 0.62); onda(4.3, 1.5, (x) => Math.sin(TAU * 49 * x) * Math.min(1, x / 0.25) * Math.exp(-x * 2.6) * 0.3, 0.1);
nota(4.45, 311.1, 0.075, { d: 1.6, pan: -0.2, sala: 0.6, ataque: 0.12 }); nota(4.55, 466.2, 0.06, { d: 1.7, pan: 0.2, sala: 0.6, ataque: 0.12 }); // chegou ao centro, sem golpe
// os nomes que passam na frente dele: uma nota por passagem, no instante em que o nome cruza o centro (anel = 4,6·x²)
[0.5, 1.571, 2.071, 3.142, 3.642].forEach((s, i) => { const t = 4.05 + 3 * Math.sqrt(s / 4.6); nota(t, [233.1, 277.2, 261.6, 311.1, 349.2][i], 0.085 + i * 0.012, { d: 0.55, pan: i % 2 ? 0.35 : -0.35, sala: 0.5 }); vento(t - 0.16, 0.34, 0.2, 300, 520, i % 2 ? -0.7 : 0.7, i % 2 ? 0.7 : -0.7); });
onda(5.2, 1.82, (x) => Math.sin(TAU * (110 * x + 5 * x * x)) * (x / 1.82) ** 2 * 0.075 * (0.7 + 0.3 * Math.sin(TAU * (2 * x + 1.4 * x * x))), 0.3); // a dúvida aperta e para de uma vez

// 3 · DESTAQUE 1: a fita. Uma onda de notas de vidro corre da direita para a esquerda e o acorde abre no meio da passagem
[261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7].forEach((f, i) => { const x = i / 11, t = 7.1 + 0.68 * (x < 0.5 ? Math.sqrt(x / 2) : 1 - Math.sqrt((1 - x) / 2)); nota(t, f, 0.12 - 0.05 * x, { d: 1.7 - 0.5 * x, pan: 0.75 - 1.5 * x, sala: 0.75, ataque: 0.012 }); });
vento(7.02, 0.95, 0.6, 240, 820, 0.8, -0.8, 0.5); peso(7.47, 0.5, 1.1);
[[130.8, 1], [196, 0.8], [329.6, 0.6], [493.9, 0.35], [587.3, 0.3]].forEach(([f, a], q) => onda(7.36, 2.6, (x) => (Math.sin(TAU * f * x) + Math.sin(TAU * f * 1.003 * x + q)) * a * 0.075 * Math.min(1, x / 0.12) * Math.exp(-x * 1.7), 0.6));

// 5 · o celular sobe; o paciente escreve
vento(9.35, 0.75, 0.32, 200, 420, 0, 0, 0.4); toca(K("soft-ui-tap"), 10.0, { g: 0.13, tom: 0.55, sala: 0.15 });
dedo(10.1, 0.32); toca(K("low-bubble-pop"), 10.26, { g: 0.22, sala: 0.12 });
// teclado de celular: toques curtos e abafados, um a cada duas ou três letras (32 letras em 1,2 s)
[0, 2, 4, 6, 9, 11, 13, 16, 18, 21, 23, 25, 27, 30].forEach((k, i) => { const t = 10.4 + (k * 1.2) / 32, v = [1, 0.8, 0.92, 0.72, 1.05][i % 5]; const pan = [-0.15, 0.1, 0.18, -0.08, 0][i % 5]; toca(`cliques/click${[30, 32, 31, 79][(i * 3) % 4]}.wav`, t, { g: 0.2 * v, tom: [1, 0.94, 1.05, 0.97, 1.02][i % 5], pan, sala: 0.04, dur: 0.05, filtro: "lowpass=f=4200" }); toca(K("soft-ui-tap"), t, { g: 0.1 * v, tom: 1.5, pan, sala: 0.03, dur: 0.05 }); });
dedo(11.85, 0.32); toca(K("low-bubble-pop"), 11.93, { g: 0.26, tom: 1.35, pan: 0.2 });
// 6 · a resposta chega; as especialidades rolam e param na certa. lista = 6·(1 − (1 − x)⁴)
toca(K("low-bubble-pop"), 12.45, { g: 0.26, tom: 0.85, pan: -0.25, sala: 0.15 }); vento(11.98, 0.6, 0.22, 380, 200, 0.2, -0.2);
[0.5, 1.5, 2.5, 3.5, 4.5, 5.5].forEach((v, i) => nota(12.4 + 1.25 * (1 - (1 - v / 6) ** 0.25), [523.3, 493.9, 440, 392, 349.2, 329.6][i], 0.05 + i * 0.006, { d: 0.35, sala: 0.35 }));
nota(13.5, 392, 0.13, { d: 1.3 }); nota(13.62, 587.3, 0.11, { d: 1.6 }); // Neurologista
// 7 · os três horários saem da tela; o dedo escolhe
[[14.88, 0.9], [14.98, 1.05], [15.08, 1.22]].forEach(([t, tom], i) => { toca(K("low-bubble-pop"), t, { g: 0.34, tom, pan: -0.3 + i * 0.1, sala: 0.15 }); vento(t, 0.4, 0.17, 280, 500, 0, -0.3, 0.3); });
vento(15.1, 0.9, 0.3, 360, 140, -0.2, -0.3, 0.6); dedo(16.62, 0.5); vento(16.85, 0.42, 0.25, 260, 520, -0.2, -0.9, 0.7);
// 8 · DESTAQUE 2: o cartão cresce e toma a tela. Um acorde grave sai do centro e abre para os lados, com o peso no instante em que ele cobre tudo
{ const t0 = 17.12, d = 2.2, j0 = Math.round(t0 * SR), n = Math.round(d * SR), ns = [98, 130.8, 196, 261.6, 329.6, 392, 523.3]; const e = [0, 0], c = [0, 0];
  for (let i = 0; i < n; i++) { const x = i / SR, k = Math.min(1, x / 0.42) ** 3, v = (x < 0.42 ? k : Math.exp(-(x - 0.42) * 2.3)) * Math.min(1, (n - i) / 4800), lp = 1 - Math.exp((-TAU * (160 + 2600 * k * Math.exp(-Math.max(0, x - 0.42) * 2))) / SR);
    [0, 1].forEach((q) => { let s = 0; ns.forEach((f, h) => { const w = f * (1 + (q ? 1 : -1) * 0.0022 * k) * x + h * 0.37; s += (2 * (w - Math.floor(w)) - 1) / (1 + h * 0.55); }); e[q] += lp * (s - e[q]); c[q] += lp * (e[q] - c[q]); }); const m = (c[0] + c[1]) / 2, l = (m + (c[0] - m) * (0.2 + k)) * v * 0.62, r = (m + (c[1] - m) * (0.2 + k)) * v * 0.62;
    if (j0 + i < N) { pista.L[j0 + i] += l; pista.R[j0 + i] += r; pista.s[j0 + i] += (l + r) * 0.2; } } }
peso(17.5, 0.4, 1); nota(17.66, 523.3, 0.15, { d: 1.6, pan: -0.2, sala: 0.6 }); nota(17.82, 784, 0.14, { d: 2, pan: 0.2, sala: 0.6 }); // marcada
toca(K("low-bubble-pop"), 18.16, { g: 0.24, tom: 0.9, sala: 0.12 }); vento(19.02, 0.7, 0.42, 220, 640, 0, 0, 0.5);
// 9 · o busto sobe e olha para a frente; o botão chega
corpo(19.25, 1.5, 98, 196, 0.12); [261.6, 392, 493.9, 659.3].forEach((f, i) => nota(19.8 + i * 0.13, f, 0.07, { d: 2.6, pan: -0.4 + i * 0.27, sala: 0.7, ataque: 0.03 }));
toca(K("ui-submit-click"), 20.95, { g: 0.36, sala: 0.15 }); nota(20.97, 523.3, 0.08, { d: 2.4, sala: 0.6 }); nota(20.97, 784, 0.05, { d: 2.4, sala: 0.6 });

// ── mesa ── o fundo abre espaço para cada ação; as duas pistas passam pela mesma sala
const L = new Float32Array(N), R = new Float32Array(N), D = [[1483, 0.82], [1801, 0.8], [2311, 0.77], [2903, 0.74]].map(([n, r]) => ({ b: new Float32Array(n), r, i: 0, y: 0 })); let env = 0;
for (let i = 0; i < N; i++) {
  const p = Math.max(Math.abs(acoes.L[i]), Math.abs(acoes.R[i])); env = p > env ? env + (p - env) * 0.02 : env * 0.9998; const m = 0.8 * (1 - 0.3 * Math.min(1, env * 1.3));
  const e = acoes.s[i] + musica.s[i] * m * 0.6; let a = 0, b = 0; const o = D.map((d) => (d.y += 0.4 * (d.b[d.i] - d.y))), soma = (o[0] + o[1] + o[2] + o[3]) / 2;
  D.forEach((d, k) => { d.b[d.i] = e + (o[k] - soma) * d.r; d.i = (d.i + 1) % d.b.length; k % 2 ? (b += o[k]) : (a += o[k]); });
  const f = Math.min(1, (N - i) / (SR * 0.4)); L[i] = Math.tanh(acoes.L[i] * 0.9 + musica.L[i] * m + a * 0.35) * f; R[i] = Math.tanh(acoes.R[i] * 0.9 + musica.R[i] * m + b * 0.35) * f;
}
const buf = Buffer.alloc(44 + N * 4); buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * 32000), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * 32000), 46 + i * 4); }
mkdirSync(join(import.meta.dir, "render"), { recursive: true }); writeFileSync(join(import.meta.dir, "render/som-completa.wav"), buf); console.log("som", DUR, "s");
