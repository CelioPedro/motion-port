// Som do Global Reuse: sem música e sem batida. Cada som nasce do que acontece na tela, nos tempos de tempo.js.
// Uso: bun som.ts  → render/som-completa.wav. Só construção: teclas e cliques gravados (CC0, templates/sons) e o arraste gerado aqui. Nenhuma nota.
import { mkdirSync, writeFileSync } from "node:fs"; import { join } from "node:path"; import { spawnSync } from "node:child_process";
import * as M from "./tempo.js";
const SR = 48000, DUR = M.DUR, N = Math.round(SR * DUR), BANCO = join(import.meta.dir, "../../templates/sons");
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

let semente = 7; const acaso = () => ((semente = (semente * 16807) % 2147483647) / 1073741823.5) - 1;
const K = (n: string) => `soundkit/${n}.wav`;
const cub = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - 4 * (1 - x) ** 3); // power2.inOut do GSAP

// ── ferramentas da construção ── nada aqui tem nota: só teclas, cliques e coisas sendo arrastadas
// tecla: gravação de teclado mecânico, uma tecla isolada diferente a cada letra
const TECLADO = "highpass=f=70,equalizer=f=230:t=q:w=1:g=4,volume=27dB,alimiter=limit=0.7:attack=0.1:release=12:level=0,afade=t=out:st=0.028:d=0.085:curve=exp";
const TECLAS = [32.646, 50.91, 59.47, 18.08, 15.544, 43.868, 5.768, 16.568, 8.824, 33.308, 35.992, 58.74, 55.324, 51.962];
let vez = 0; const tecla = (t: number, g: number, tom = 1, pan = 0) => { const s = TECLAS[(vez = (vez + 5) % TECLAS.length)]; toca("teclado/teclado-mecanico-grave.mp3", t - 0.012, { corte: ["-ss", (s - 0.012).toFixed(3), "-t", "0.125"], filtro: TECLADO, inicio: true, g: g * (0.88 + 0.12 * Math.sin(vez * 1.7)), tom, pan, sala: 0.05 }); };
const digita = (ts: number[], frase: string, g: number, p0: number, p1: number) => ts.forEach((t, i) => tecla(t, frase[i] === " " ? g * 1.1 : g, frase[i] === " " ? 0.82 : 1, p0 + ((p1 - p0) * i) / ts.length));
// arrasta: superfície deslizando sobre superfície. A força segue a velocidade do painel; o atrito treme de leve e fica abaixo de 1 kHz (sem chiado)
const ARRASTE = 0.2;
function arrasta([t0, t1]: number[], g: number, f0: number, p0: number, p1: number) {
  const n = Math.round((t1 - t0) * SR), j0 = Math.round(t0 * SR); let a = 0, b = 0, c = 0, e = 0, l1 = 0, tr = 0;
  for (let i = 0; i < n && j0 + i < N; i++) { const x = i / n, v = Math.min(x, 1 - x) * 2, vel = v * v, k = 2 * Math.sin((Math.PI * f0 * (0.7 + 0.8 * vel)) / SR), r = acaso(); // velocidade de power2.inOut
    b += k * a; a += k * (r - b - 0.75 * a); e += k * c; c += k * (a - e - 0.9 * c); l1 += 0.03 * (r - l1); tr += 0.0035 * (acaso() - tr);
    const o = (c * 3 + l1 * 0.3) * g * ARRASTE * vel ** 0.6 * Math.max(0.35, 1 + tr * 14) * Math.min(1, i / 300), q = p0 + (p1 - p0) * cub(x); pista.L[j0 + i] += o * Math.min(1, 1 - q); pista.R[j0 + i] += o * Math.min(1, 1 + q); pista.s[j0 + i] += o * 0.08; }
}
// encaixa: o clique de quando a peça entra no lugar. pega: o clique menor de quando ela é agarrada
const encaixa = (t: number, g: number, tom = 0.8, pan = 0) => { toca(K("toggle-switch"), t, { g, tom, pan, sala: 0.07 }); toca(K("low-bubble-pop"), t, { g: g * 0.7, tom: tom * 0.75, pan, sala: 0.07 }); };
const pega = (t: number, g: number, tom = 0.9, pan = 0) => toca(K("short-ui-click"), t, { g, tom, pan, sala: 0.05 });

// 1 · a luz do galpão acende e a câmera recua: o ciclo encaixa no lugar dele na página
toca(K("toggle-switch"), M.LUZ + 0.03, { g: 0.8, tom: 0.62, sala: 0.25 }); peso(M.LUZ + 0.04, 0.3, 0.6); arrasta([M.ABRE[0] + 0.05, M.ABRE[1]], 1, 300, 0, 0); encaixa(M.ABRE[1] - 0.12, 0.55, 0.74); pega(M.CTEXTO + 0.05, 0.36, 0.95, -0.3); pega(M.PONTOS + 0.12, 0.26, 1.15, -0.3);
// 2 · a frase sobe de trás do ciclo; a palavra verde troca duas vezes, uma catraca leve cada
arrasta(M.FRASE, 0.85, 480, 0, 0); encaixa(M.FRASE[1] - 0.05, 0.5, 0.86); M.LINHAS.forEach((t, i) => pega(t + 0.05, 0.26, 1 + i * 0.05, -0.1 + i * 0.1)); M.TROCA.forEach((t, i) => tecla(t, 0.85, 0.9 + i * 0.1, 0.1));
// 3 · as duas metades vêm dos lados e batem no meio
arrasta(M.HEROI, 0.75, 400, -0.8, -0.1); arrasta(M.HEROI, 0.75, 460, 0.8, 0.1); encaixa(M.HEROI[1] - 0.03, 0.74, 0.66); peso(M.HEROI[1] - 0.03, 0.2, 0.4);
M.NOMES.forEach((t, i) => pega(t + 0.05, 0.42, 0.85 + i * 0.08, i ? 0.35 : -0.35)); M.PILULAS.forEach((t, i) => toca(K("soft-ui-tap"), t + 0.03, { g: 0.42, tom: 0.9 + i * 0.06, pan: -0.4 + i * 0.25, sala: 0.06 })); arrasta(M.MENU, 0.55, 620, 0, 0); encaixa(M.MENU[1] - 0.05, 0.42, 0.95);
// 4 · para baixo: o painel dos selos e as duas faixas cruzando
arrasta(M.SELOS, 0.7, 440, 0, 0); encaixa(M.SELOS[1] - 0.04, 0.42, 0.88); arrasta(M.FAIXAS[0], 0.8, 560, -0.8, 0); arrasta(M.FAIXAS[1], 0.8, 500, 0.8, 0); encaixa(M.FAIXAS[0][1] - 0.04, 0.5, 0.92, -0.2); encaixa(M.FAIXAS[1][1] - 0.04, 0.55, 0.78, 0.2);
// 5 · os materiais: um clique por troca
arrasta(M.MATERIAIS, 0.8, 400, 0, 0); encaixa(M.MATERIAIS[1] - 0.04, 0.55, 0.76); M.ABAS.forEach((t, i) => { toca(K("soft-ui-tap"), t, { g: 0.55, tom: 0.92 + (i % 2) * 0.1, pan: 0.2, sala: 0.06 }); pega(t + 0.05, 0.24, 0.8 + i * 0.05, 0.25); });
// 6 · o formulário
arrasta(M.FORM, 0.7, 420, 0, 0); encaixa(M.FORM[1] - 0.04, 0.45, 0.82); M.ITENS.forEach((t, i) => tecla(t, 0.55, 1 + i * 0.03, -0.3)); arrasta(M.PAINEL, 0.8, 480, 0.9, 0.3); encaixa(M.PAINEL[1] - 0.04, 0.6, 0.8, 0.25);
// 7 · o rodapé: uma tecla por letra do nome, as setas entram com um estalo
arrasta(M.RODAPE, 0.6, 380, 0, 0); encaixa(M.RODAPE[1] - 0.04, 0.4, 0.72); M.LETRAS.forEach((t, i) => tecla(t + 0.04, 0.85, 0.95, -0.4 + i * 0.08)); toca(K("low-bubble-pop"), M.LETRAS[2] + 0.12, { g: 0.4, tom: 0.7, pan: -0.2, sala: 0.1 });
// 8 · a página inteira é afastada e trava
arrasta([M.RECUO[0], M.RECUO[1] + 0.05], 1.3, 300, 0, 0); encaixa(M.RECUO[1] - 0.06, 0.62, 0.64); pega(M.RECUO[1] + 0.07, 0.4, 0.8); peso(M.RECUO[1] - 0.06, 0.16, 0.4);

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
