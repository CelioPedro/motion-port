// Som do atendimento: sem música e sem batida. Cada som nasce do que acontece na tela, nos tempos de filme.js.
// Uso: bun som.ts  → render/som-completa.wav. Gravações CC0 de templates/sons; os tons são gerados aqui.
import { mkdirSync, writeFileSync } from "node:fs"; import { join } from "node:path"; import { spawnSync } from "node:child_process";
const SR = 48000, DUR = 32, N = SR * DUR, BANCO = join(import.meta.dir, "../../templates/sons");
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
// fundo parado, quase só presença. notas em Hz
const fundo = (t: number, d: number, g: number, ns: number[], sobe = 1.2, desce = 0.6) => onda(t, d, (x) => { let v = 0; ns.forEach((f, i) => (v += (Math.sin(TAU * f * x) + Math.sin(TAU * f * 1.0025 * x + i)) / (1 + i * 0.7))); return v * g * Math.min(1, x / sobe) * Math.min(1, (d - x) / desce) * (0.85 + 0.15 * Math.sin(x * 0.9)); }, 0.3);

// tom contínuo: f(x) em Hz e v(x) de volume, com x de 0 a 1; p(x) é o lado
function desliza(t: number, d: number, f: (x: number) => number, v: (x: number) => number, { p = (_: number) => 0, brilho = (_: number) => 0.3, sala = 0.3 } = {}) { const j0 = Math.round(t * SR), n = Math.round(d * SR); let a = 0, b = 0;
  for (let i = 0; i < n && j0 + i < N; i++) { const x = i / n, h = f(x), g = v(x), c = brilho(x), q = p(x); a += (TAU * h) / SR; b += (TAU * h * 1.003) / SR; const o = (w: number) => Math.sin(w) + c * Math.sin(2 * w) + c * c * Math.sin(3 * w) + c * c * c * Math.sin(4 * w), l = o(a) * g * Math.min(1, 1 - q), r = o(b) * g * Math.min(1, 1 + q); pista.L[j0 + i] += l; pista.R[j0 + i] += r; pista.s[j0 + i] += (l + r) * 0.5 * sala; } }
const cub = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - 4 * (1 - x) ** 3), inv = (y: number) => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt((1 - y) / 4)); // power2.inOut do GSAP e o inverso
const meio = (x: number, k = 1) => Math.sin(Math.PI * x) ** k;
const balao = (t: number, g: number, tom: number, pan = 0) => toca(K("low-bubble-pop"), t, { g, tom, pan, sala: 0.13 });

// ── fundo ── presença grave no escuro; quase nada depois que o chat acende
pista = musica;
fundo(0, 4.3, 0.026, [73.4, 110, 146.8], 0.4, 0.8); fundo(4.1, 19.6, 0.011, [98, 146.8, 246.9], 1, 0.6); fundo(26.9, 5.1, 0.016, [98, 146.8, 246.9, 370], 0.6, 1.4);
pista = acoes;

// 1 · 22:47. O minuto vira
nota(0.7, 220, 0.14, { d: 1.8, sala: 0.6, ataque: 0.012 }); nota(0.7, 440, 0.07, { d: 1.6, sala: 0.6, ataque: 0.012 }); nota(0.7, 110, 0.09, { d: 1.6, ataque: 0.02 });
nota(2.75, 440, 0.05, { d: 1.4, sala: 0.6, ataque: 0.05 }); nota(2.75, 293.7, 0.08, { d: 1.6, sala: 0.6, ataque: 0.05 }); // "O atendimento, não."
// 2 · DESTAQUE 1: a tela acende. Um tom só; cada harmônico entra quando a luz chega nele e abre para os lados
[196, 293.7, 392, 587.3, 784, 1174.7, 1568].forEach((f, i) => { const t = 3.5 + 1.15 * inv(0.03 + i * 0.115); desliza(t, 5.35 - t, () => f, (x) => (0.15 / (1 + i * 0.5)) * Math.min(1, x / 0.14) * (1 - x) ** 1.7, { p: () => (i % 2 ? 1 : -1) * i * 0.11, brilho: () => 0.12, sala: 0.6 }); });
vento(3.55, 1.2, 0.4, 160, 620, 0, 0, 0.55); peso(4.05, 0.28, 0.9);
balao(4.45, 0.34, 0.85, -0.25);
// 3 · segura o microfone; o botão abre; a voz vira notas e as notas voltam com as palavras
dedo(5.72, 0.3); desliza(5.8, 0.62, (x) => 147 * 2 ** cub(x), (x) => 0.1 * meio(x, 1.4), { p: (x) => -0.5 * (1 - x) }); vento(5.8, 0.6, 0.26, 200, 480, -0.5, 0, 0.55);
{ const falada = [196, 220, 246.9, 293.7, 246.9, 261.6, 246.9, 220, 246.9, 220, 196, 220, 246.9, 220, 196]; // quinze sílabas, com a queda no fim da frase
  falada.forEach((f, i) => { const t = 6.24 + i * 0.094 + (i > 9 ? 0.07 : 0); desliza(t, 0.135, (x) => f * (1.03 - 0.05 * x), (x) => 0.15 * (i % 3 ? 0.75 : 1) * meio(x, 0.8), { p: () => 0.12 * Math.sin(i * 2), brilho: (x) => 0.62 * meio(x), sala: 0.25 }); });
  [392, 493.9, 587.3, 493.9, 523.3, 440, 493.9, 440, 392].forEach((f, i) => nota(7.75 + 0.85 * (i * 0.075 + 0.27), f, 0.085, { d: 0.5, pan: [-0.4, -0.2, 0, 0.15, 0.35, -0.4, -0.2, 0, 0.2][i], sala: 0.4 })); }
vento(8.6, 0.55, 0.24, 300, 560, 0, 0.35, 0.5); balao(9.1, 0.38, 1.3, 0.25); // a mensagem pousa na conversa
// 4 · o sistema pergunta, ele toca
balao(9.8, 0.36, 0.85, -0.25); [10.03, 10.1, 10.17].forEach((t, i) => balao(t, 0.2, 1.25 + i * 0.15, -0.3 + i * 0.25));
dedo(11.0, 0.32); nota(11.04, 392, 0.07, { d: 0.6, pan: -0.25 });
balao(11.85, 0.34, 0.85, -0.25); balao(12.0, 0.2, 0.65);
toca(K("soft-ui-tap"), 12.45, { g: 0.22, tom: 0.9, pan: -0.4 });
const dor = (t: number) => (t < 13.42 ? 6.7 * cub(Math.min(1, Math.max(0, (t - 12.55) / 0.85))) : 6.7 - 0.7 * cub(Math.min(1, (t - 13.42) / 0.35)));
desliza(12.5, 1.4, (x) => 196 * 2 ** (dor(12.5 + 1.4 * x) / 7), (x) => 0.075 * Math.min(1, x / 0.12) * Math.min(1, (1 - x) / 0.14), { p: (x) => -0.4 + dor(12.5 + 1.4 * x) * 0.09, brilho: (x) => 0.12 + dor(12.5 + 1.4 * x) * 0.05 });
[196, 220, 246.9, 293.7, 329.6, 370, 392].forEach((f, i) => nota(12.55 + 0.85 * inv((i + 0.5) / 6.7), f * 2, 0.045 + i * 0.006, { d: 0.35, pan: -0.35 + i * 0.09, sala: 0.3 })); // uma por número
nota(13.565, 740, 0.085, { d: 0.9, pan: 0.15 });
// 5 · recua; quatro respostas, quatro notas; juntas formam o acorde da ficha
vento(13.95, 0.85, 0.3, 480, 200, 0, 0, 0.45); pousa(14.85, 0.13, 0.65);
const FICHA = [196, 293.7, 370, 493.9];
FICHA.forEach((f, i) => { const t = 14.7 + i * 0.25; vento(t + 0.05, 0.5, 0.13, 320, 520, -0.4, 0.35, 0.6); nota(t + 0.6, f, 0.13, { d: 2.4 - i * 0.2, pan: 0.3, sala: 0.45 }); nota(t + 0.6, f * 2, 0.035, { d: 0.6, pan: 0.3 }); });
desliza(16.45, 0.6, (x) => 220 - 73 * cub(x), (x) => 0.09 * meio(x, 1.5), { p: (x) => 0.4 - 0.8 * x }); vento(16.5, 0.55, 0.42, 240, 640, 0.6, -0.6, 0.6);
[196, 293.7, 392, 493.9].forEach((f, i) => nota(16.88, f, 0.1 - i * 0.012, { d: 2, pan: -0.3 + i * 0.2, sala: 0.6, ataque: 0.03 })); peso(16.88, 0.22, 0.7); // Ortopedia
// 6 · os dias passam: uma nota cada vez que um dia cruza o centro
vento(17.95, 0.7, 0.32, 300, 520, 0.7, -0.7, 0.35); vento(18.78, 0.62, 0.26, 260, 460, -0.6, 0.6, 0.5);
[0, 1, 2].forEach((k) => nota(18.0 + 0.75 * (1 - Math.cbrt(1 - (k + 2.6) / 5.6)), [329.6, 293.7, 246.9][k], 0.065, { d: 0.45, pan: -0.15, sala: 0.35 })); nota(19.12, 293.7, 0.065, { d: 0.45, pan: 0.15, sala: 0.35 });
pousa(19.42, 0.2, 0.8); nota(19.42, 392, 0.1, { d: 1.1 }); // para em amanhã
[0, 1, 2, 3].forEach((i) => balao(19.52 + i * 0.06, 0.18, 1 + i * 0.12, i % 2 ? 0.25 : -0.25));
dedo(20.4, 0.36); desliza(20.5, 0.6, (x) => 147 + 49 * cub(x), (x) => 0.13 * meio(x, 1.3), { p: (x) => -0.35 * (1 - x), brilho: (x) => 0.2 + 0.3 * x }); vento(20.5, 0.6, 0.3, 220, 500, -0.35, 0, 0.6); nota(20.86, 293.7, 0.08, { d: 1.2, sala: 0.5, ataque: 0.04 });
// 7 · fecha no círculo e confirma
vento(21.52, 0.45, 0.26, 520, 230, 0, 0, 0.6); toca(K("soft-ui-tap"), 21.93, { g: 0.2, tom: 0.8 });
nota(22.02, 392, 0.17, { d: 1.6, pan: -0.15, sala: 0.55 }); nota(22.18, 587.3, 0.16, { d: 2, pan: 0.15, sala: 0.6 });
// 8 · DESTAQUE 2: a noite passa. O tom afunda na madrugada e volta claro; a força é a velocidade do relógio e cada hora é uma pulsação
vento(23.55, 0.85, 0.24, 200, 420, 0.3, 0, 0.6);
{ const v = (x: number) => { const y = (x * 1.6 - 0.15) / 1.25; return y <= 0 || y >= 1 ? 0 : (y < 0.5 ? 2 * y : 2 - 2 * y) ** 1.2; }, hora = (x: number) => 0.72 + 0.28 * Math.cos(TAU * 14.2 * cub(Math.min(1, Math.max(0, (x * 1.6 - 0.15) / 1.25)))), lado = (x: number) => 0.6 - 1.2 * x;
  [[1, 0.17], [1.498, 0.12], [2.52, 0.07]].forEach(([m, g], i) => desliza(24.05, 1.6, (x) => m * (x < 0.5 ? 196 - 76 * cub(x * 2) : 120 + 76 * cub(x * 2 - 1)), (x) => g * v(x) * hora(x), { p: (x) => lado(x) * (i ? 1 : 0.4), brilho: (x) => 0.15 + 0.55 * x, sala: 0.6 }));
  vento(24.15, 1.35, 0.6, 180, 700, 0.8, -0.8, 0.5); }
nota(25.43, 392, 0.09, { d: 1.6, sala: 0.6, ataque: 0.05 }); // 13:00
nota(25.78, 784, 0.12, { d: 0.8, pan: -0.1, sala: 0.35 }); nota(25.9, 987.8, 0.11, { d: 1.2, pan: 0.1, sala: 0.35 }); balao(25.76, 0.2, 0.9); // lembrete
// 9 · a tela vira para o médico; as quatro notas da ficha voltam
vento(26.78, 0.72, 0.46, 220, 560, -0.6, 0.6, 0.5); desliza(26.75, 0.75, (x) => 147 + 49 * cub(x), (x) => 0.09 * meio(x, 1.5), { p: (x) => 0.4 - 0.8 * x }); pousa(27.42, 0.14, 0.6);
FICHA.forEach((f, i) => nota(27.55 + i * 0.1, f * (i ? 1 : 2), 0.11, { d: 2.2, pan: 0.25, sala: 0.5 }));
// 10 · o relógio volta para 22:47 e fica o convite
vento(29.35, 0.6, 0.24, 420, 180, 0, 0, 0.5); desliza(29.45, 1.0, (x) => 294 - 98 * cub(x), (x) => 0.09 * meio(x, 1.4), { p: (x) => 0.5 - 0.5 * x, sala: 0.5 });
[196, 293.7, 493.9, 587.3].forEach((f, i) => nota(30.1 + i * 0.09, f, 0.08, { d: 3, pan: -0.35 + i * 0.23, sala: 0.7, ataque: 0.03 }));
toca(K("ui-submit-click"), 30.72, { g: 0.32, sala: 0.15 }); nota(30.74, 392, 0.09, { d: 2.2, sala: 0.6 }); nota(30.74, 784, 0.045, { d: 2.2, sala: 0.6 });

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
