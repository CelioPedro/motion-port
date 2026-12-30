// Som do clique: sem música e sem batida. Cada som nasce do que acontece na tela, nos tempos de tempo.js.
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

// 1 · o nome do botão é digitado; depois a espera, quase em silêncio. Só o cursor se movendo, e uma trava pequena, cada vez mais perto, a cada hesitação
for (let i = 0; i < 21; i++) tecla(M.LETRAS[0] + ((i + 1) / 21) * (M.LETRAS[1] - M.LETRAS[0]), i === 20 ? 0.62 : 0.4, i === 9 ? 0.85 : 1.02, -0.2 + i * 0.02);
arrasta(M.BAIXA, 0.6, 320, -0.3, 0); arrasta([1.7, 2.9], 0.45, 280, 0, 0); pega(2.88, 0.09, 0.72); arrasta([3.3, 4.4], 0.42, 300, 0, 0); pega(4.38, 0.11, 0.8); arrasta([5, 6.6], 0.3, 340, 0, 0); pega(6.56, 0.13, 0.9);
arrasta([M.ZOOM[0], M.ZOOM[1] + 0.3], 0.55, 170, 0, 0); // a câmera fechando: um atrito grave, contínuo
// 2 · a frase: uma tecla por linha, o número mais pesado
tecla(M.T7[0] + 0.02, 0.5, 1); tecla(M.T7[1] + 0.02, 1, 0.8); peso(M.T7[1] + 0.02, 0.16, 0.35); tecla(M.T7[2] + 0.02, 0.5, 1.05);
// 3 · a luz acende e a câmera sobe até o celular inteiro
toca(K("toggle-switch"), M.LUZ[0] + 0.03, { g: 0.7, tom: 0.62, sala: 0.25, dur: 0.22 }); peso(M.LUZ[0] + 0.04, 0.24, 0.6); arrasta(M.ABRE, 0.95, 300, 0, 0); encaixa(M.ABRE[1] - 0.35, 0.42, 0.78); tecla(M.TSITE + 0.02, 0.5); tecla(M.DIA + 0.02, 0.95, 0.82);
// 4 · Global Reuse: a página sobe, o ciclo para em cada etapa, a página desce até o formulário
arrasta(M.SOBE, 0.8, 600, 0, 0); pega(M.SOBE[1] - 0.12, 0.34, 0.9); tecla(M.TMAQ + 0.02, 0.5); { let a = M.ESTACOES[0]; M.PARA.forEach((p, i) => { arrasta([a, p + 0.1], 0.75, 440 + i * 30, 0.4, -0.2); encaixa(p, 0.36 + i * 0.03, [0.9, 0.82, 0.96, 0.74][i], i % 2 ? -0.15 : 0.15); a = p + 0.12; }); }
arrasta(M.ROLA, 0.8, 640, 0, 0); tecla(M.TPED + 0.02, 0.95, 0.82);
// 5 · o celular gira e volta com o Hipócrates; mensagem, resposta e horário
arrasta(M.GIRA, 1.05, 380, -0.5, 0.5); encaixa(M.GIRA[1] - 0.12, 0.5, 0.78); tecla(M.TDUV + 0.02, 0.5); toca(K("soft-ui-tap"), M.FALA + 0.02, { g: 0.5, tom: 0.95, sala: 0.06 }); pega(M.RESPOSTA + 0.04, 0.4, 0.85, -0.15); pega(M.HORA + 0.02, 0.34, 1.05, -0.2); encaixa(M.MARCA + 0.04, 0.44, 0.92); tecla(M.TCONS + 0.16, 0.95, 0.82);
// 6 · gira de volta e a câmera desce até o botão; a luz apaga e tudo para
arrasta(M.VOLTA, 1, 380, 0.5, -0.5); arrasta(M.MERGULHA, 1, 280, 0, 0); // a luz apaga sem som: o interruptor tem dois estalos, e o segundo soava como um clique antes do clique
// 8 · a mensagem chega; o convite
toca(K("low-bubble-pop"), M.MSG + 0.05, { g: 0.7, tom: 0.95, sala: 0.12 }); toca(K("low-bubble-pop"), M.MSG + 0.2, { g: 0.55, tom: 1.2, sala: 0.12 }); arrasta(M.CONVITE, 0.75, 320, 0, 0); encaixa(M.CONVITE[1] - 0.25, 0.42, 0.8); tecla(M.TQUEM + 0.04, 0.5); tecla(M.TCLICA + 0.02, 1, 0.8); tecla(M.TCHAMA + 0.04, 0.55); tecla(M.TCHAMA + 0.16, 0.55, 1.05); arrasta(M.POUSA, 0.45, 340, 0.5, 0.2); pega(M.POUSA[1] - 0.2, 0.3, 0.9, 0.15);
// tudo até aqui tem teto baixo, para o clique ser o único som forte
for (const c of [acoes.L, acoes.R]) for (let i = 0; i < N; i++) c[i] = 0.24 * Math.tanh(c[i] / 0.24);
// o clique leve no Global Reuse: um estalo só, bem abaixo do clique do fim
toca(K("ui-submit-click"), M.TOQUE, { g: 0.42, tom: 1, sala: 0.1 });
// 7 · o clique: o único som forte do filme, depois de quase um segundo de silêncio
toca(K("ui-submit-click"), M.CLIQUE, { g: 1.5, tom: 0.72, sala: 0.3 }); toca(K("toggle-switch"), M.CLIQUE, { g: 1.3, tom: 0.5, sala: 0.3, dur: 0.24 }); tecla(M.CLIQUE, 1.7, 0.7); peso(M.CLIQUE + 0.005, 0.72, 0.9);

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
