// Trilha e efeitos sintetizados em código (originais). 120 BPM, com o compasso começando em 0,1 s para cair nos cortes.
// Uso: bun som.ts [completa|campanha]  → render/som-<versão>.wav
// Os tempos são os da versão completa; na campanha, tudo depois da landing anda C segundos para trás.
import { mkdirSync, writeFileSync } from "node:fs"; import { join } from "node:path";
const VERSAO = process.argv[2] || "completa", CAMP = VERSAO === "campanha", C = CAMP ? 5.2 : 0;
const SR = 48000, DUR = 26.2 - C, N = Math.round(SR * DUR), L = new Float32Array(N), R = new Float32Array(N);
const eL = new Float32Array(N), eR = new Float32Array(N); // envio para o eco/reverberação
let semente = 7; const ruido = () => { semente = (semente * 1664525 + 1013904223) >>> 0; return semente / 2147483648 - 1; };
const TAU = Math.PI * 2, hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
type Op = { pan?: number; eco?: number };
function som(t0: number, d: number, f: (t: number) => number, { pan = 0, eco = 0 }: Op = {}) {
  const i0 = Math.round(t0 * SR), n = Math.round(d * SR), a = Math.cos((pan + 1) * Math.PI / 4), b = Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < n && i0 + i < N; i++) { const fim = Math.min(1, (n - i) / 240), v = f(i / SR) * fim, j = i0 + i; L[j] += v * a; R[j] += v * b; eL[j] += v * a * eco; eR[j] += v * b * eco; }
}
// instrumentos
const bumbo = (t: number, g = 0.75) => som(t, 0.34, (x) => Math.sin(TAU * (48 * x + 5.2 * (1 - Math.exp(-x * 30)))) * Math.exp(-x * 11) * g);
const palma = (t: number, g = 0.2) => { let b = 0, h = 0; som(t, 0.2, (x) => { const n = ruido(); b += 0.35 * (n - b); h += 0.08 * (b - h); return (b - h) * Math.exp(-x * 24) * g * 2; }, { eco: 0.25 }); };
const chimbal = (t: number, g = 0.05) => { let u = 0; som(t, 0.06, (x) => { const n = ruido(), v = n - u; u = n; return v * Math.exp(-x * 80) * g; }, { pan: 0.25 }); };
const baixo = (t: number, m: number, d: number, g = 0.26) => som(t, d, (x) => { const f = hz(m); return (Math.sin(TAU * f * x) + 0.35 * Math.sin(TAU * 2 * f * x) + 0.12 * Math.sin(TAU * 3 * f * x)) * Math.min(1, x * 200) * Math.exp(-x * 2.4) * g; });
const pluck = (t: number, m: number, g = 0.1, pan = 0) => som(t, 0.5, (x) => { const f = hz(m); return (Math.sin(TAU * f * x + 1.6 * Math.exp(-x * 16) * Math.sin(TAU * 2 * f * x))) * Math.min(1, x * 500) * Math.exp(-x * 9) * g; }, { pan, eco: 0.5 });
const cama = (t: number, ns: number[], d: number, g = 0.035) => ns.forEach((m, k) => som(t, d, (x) => { const f = hz(m); let s = 0; for (let h = 1; h <= 5; h++) s += Math.sin(TAU * f * h * (1 + (k - 1) * 0.0006) * x) / (h * h); return s * Math.min(1, x / 0.25) * Math.min(1, (d - x) / 0.35) * g; }, { pan: (k - 1) * 0.5, eco: 0.4 }));
// efeitos
const tique = (t: number, g = 0.22, f = 2300) => som(t, 0.05, (x) => (Math.sin(TAU * f * x) + 0.5 * Math.sin(TAU * f * 1.51 * x)) * Math.exp(-x * 150) * g, { eco: 0.35 });
const toque = (t: number) => { som(t, 0.09, (x) => Math.sin(TAU * (260 + 500 * Math.exp(-x * 90)) * x) * Math.exp(-x * 55) * 0.42); tique(t + 0.004, 0.1, 3400); };
const vento = (t: number, d: number, g = 0.2, sobe = false) => { let a = 0, b = 0; som(t, d, (x) => { const k = x / d, e = sobe ? k ** 2.4 : Math.sin(Math.PI * k) ** 2, c = 0.02 + 0.3 * (sobe ? k * k : e); a += c * (ruido() - a); b += c * 0.25 * (a - b); return (a - b) * e * g * 2.4; }, { eco: 0.2 }); };
const impacto = (t: number, g = 0.9) => { som(t, 1.3, (x) => Math.sin(TAU * (38 * x + 4 * (1 - Math.exp(-x * 14)))) * Math.exp(-x * 3.4) * g, { eco: 0.1 }); let a = 0; som(t, 0.4, (x) => { a += 0.3 * (ruido() - a); return a * Math.exp(-x * 14) * g * 0.5; }, { eco: 0.5 }); };
const aviso = (t: number) => [[0, 83], [0.11, 88]].forEach(([d, m]) => som(t + d, 0.55, (x) => (Math.sin(TAU * hz(m) * x) + 0.2 * Math.sin(TAU * 2 * hz(m) * x)) * Math.min(1, x * 400) * Math.exp(-x * 9) * 0.2, { eco: 0.45 }));

const LAm = [57, 60, 64], FA = [53, 57, 60], DO = [55, 60, 64], SOL = [55, 59, 62];
// 1 · 23:04
cama(0, [45, 52, 57], 2.6, 0.05); [0.02, 0.5, 1, 1.5, 2, 2.5].forEach((t, i) => tique(t, 0.26, i % 2 ? 1900 : 2300));
// 2 · quem responde?
impacto(2.6); vento(2.85, 0.75, 0.16); vento(3.3, CAMP ? 1.1 : 1.3, 0.24, true);
// groove de 4,6 a 16,1; volta de 18,1 a 23,1
const acordes: [number, number, number[]][] = [...(CAMP ? [[9.6, 48, DO]] : [[4.6, 45, LAm], [6.6, 41, FA], [8.6, 48, DO]]) as [number, number, number[]][], [10.6, 43, SOL], [12.6, 45, LAm], [14.6, 41, FA], [18.1, 48, DO], [20.1, 43, SOL], [21.6, 48, DO]];
for (const [tc, b, ns] of acordes) {
  const t = tc - C, fim = tc === 9.6 ? 1 : tc === 14.6 || tc === 20.1 ? 1.5 : 2; cama(t, ns, fim + 0.1);
  for (let k = 0; k < fim * 4; k++) { // colcheias
    const x = t + k * 0.25;
    if (k % 2 === 0) bumbo(x, t < 6 ? 0.55 : 0.68); else chimbal(x, 0.07);
    if (k % 4 === 2) palma(x);
    if ([0, 3, 6].includes(k)) baixo(x, b - (b > 44 ? 12 : 0), 0.45);
    pluck(x, ns[[0, 2, 1, 2, 0, 1, 2, 1][k % 8]] + 12 + (k % 8 === 6 ? 12 : 0), 0.085, k % 2 ? 0.4 : -0.4);
  }
}
impacto(CAMP ? 4.4 : 4.6, 0.45); vento(4.25, 0.6, 0.2);
if (!CAMP) { vento(5.75, 0.9, 0.12); vento(7.2, 0.6, 0.2); vento(9.3, 0.4, 0.14); }
// toques (mesmos tempos de dedo() em filme.js + 5,2)
[11.35, 13.35, 14.35, 16.35].forEach((t) => toque(t - C)); vento(11.5 - C, 0.4, 0.12); vento(14.42 - C, 0.4, 0.12);
// 9 · marcado
vento(16.1 - C, 0.75, 0.3, true); impacto(16.85 - C, 0.95); [60, 64, 67, 72].forEach((m, i) => pluck(16.85 - C + i * 0.03, m + 12, 0.13, i / 3 - 0.5)); cama(16.85 - C, [48, 55, 64], 1.4, 0.05);
// 10 · WhatsApp / 11 · a noite passa correndo
vento(17.95 - C, 0.6, 0.18); aviso(18.72 - C);
vento(20.2 - C, 0.8, 0.22); for (let i = 0; i < 14; i++) tique(20.42 - C + 0.95 * (0.5 - Math.cos(Math.PI * i / 13) / 2), 0.09, 2300);
som(22.35 - C, 0.5, (x) => Math.sin(TAU * hz(76) * x) * Math.exp(-x * 9) * 0.1, { eco: 0.5 });
// 12 · fecha
vento(23.1 - C, 0.5, 0.2, true); impacto(23.6 - C, 0.7); cama(23.6 - C, [48, 55, 64], 2.5, 0.07); [60, 64, 67, 72, 76].forEach((m, i) => pluck(23.6 - C + i * 0.125, m + 12, 0.12, i / 2 - 1)); tique(25.1 - C, 0.12); 

// ecos curtos cruzados fazem o papel da sala
const D = [[1557, 0.62], [1871, 0.58], [2333, 0.52], [2801, 0.48]].map(([n, g]) => ({ n, g, b: new Float32Array(n), i: 0 }));
for (let i = 0; i < N; i++) {
  let a = 0, b = 0;
  D.forEach((d, k) => { const s = d.b[d.i]; d.b[d.i] = (k % 2 ? eR[i] : eL[i]) + s * d.g; d.i = (d.i + 1) % d.n; k % 2 ? (b += s) : (a += s); });
  L[i] = Math.tanh((L[i] + a * 0.3 + b * 0.12) * 1.15); R[i] = Math.tanh((R[i] + b * 0.3 + a * 0.12) * 1.15);
  const f = Math.min(1, (N - i) / (SR * 0.35)); L[i] *= f; R[i] *= f;
}
const buf = Buffer.alloc(44 + N * 4); buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * 32000), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * 32000), 46 + i * 4); }
mkdirSync(join(import.meta.dir, "render"), { recursive: true }); writeFileSync(join(import.meta.dir, "render", `som-${VERSAO}.wav`), buf); console.log(VERSAO, DUR, "s");
