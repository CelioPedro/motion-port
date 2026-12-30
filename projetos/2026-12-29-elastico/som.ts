// Som do elástico: gravações reais de borracha (templates/sons/borracha) nos puxões, nas fibras e no rompimento na palavra "arrebenta". Sem música e sem nota. Uso: bun som.ts → render/som-completa.wav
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
// 2 · textos
tecla(M.T1[1] + 0.02, 0.8, 0.82); arrasta(M.MEIO, 0.6, 320, 0, 0); encaixa(M.MEIO[1] - 0.12, 0.4, 0.8); tecla(12, 0.4, 1.05); tecla(13, 0.4, 1.05); arrasta(M.CANTO, 0.5, 380, 0, 0);
// 4 · os três problemas, riscados de uma vez
M.CARTAS.forEach((c, i) => { arrasta([c - 0.02, c + 0.3], 0.7, 480, i % 2 ? -0.4 : 0.4, 0); encaixa(c + 0.2, 0.42, [0.9, 0.84, 0.78][i], i % 2 ? -0.1 : 0.1); }); [0, 1, 2].forEach((i) => tecla(M.RISCA + i * 0.07 + 0.12, 0.85, 1 - i * 0.08, -0.2 + i * 0.2));
arrasta([M.ENCHE[0], M.ENCHE[1] + 0.12], 1.1, 260, 0, 0); peso(M.ENCHE[1], 0.2, 0.5);
// 5 · os projetos
arrasta([M.TELA1, M.TELA1 + 0.6], 0.8, 420, 0, 0); encaixa(M.TELA1 + 0.38, 0.42, 0.8); pega(M.DESTINAR + 0.06, 0.26, 0.9); [M.PASSA1, M.PASSA2].forEach((p) => { arrasta(p as number[], 0.95, 400, 0.5, -0.4); encaixa(p[1] - 0.14, 0.44, 0.8); }); pega(M.HORA + 0.02, 0.4, 1.05, -0.1);
// 6 · o verde vira botão
arrasta(M.FECHA, 1, 340, 0, 0); encaixa(M.FECHA[1] - 0.04, 0.5, 0.74); tecla(M.TQUER + 0.14, 0.7, 0.85); arrasta(M.VEM, 0.4, 360, 0.4, 0.2); tecla(M.FICOU + 0.05, 0.5);
for (const c of [acoes.L, acoes.R]) for (let i = 0; i < N; i++) c[i] = 0.24 * Math.tanh(c[i] / 0.24);
// passam do teto: o toque no projeto (leve) e o clique do convite
toca(K("ui-submit-click"), M.TOCA, { g: 0.42, tom: 1, sala: 0.1 }); toca(K("ui-submit-click"), M.CLICA, { g: 1.1, tom: 0.8, sala: 0.2 }); tecla(M.CLICA, 0.9, 0.8); peso(M.CLICA + 0.005, 0.35, 0.5);

// ── borracha ── só gravações reais: faixa de exercício e elástico sendo esticados, borracha rasgando, talos quebrando, luva estalando
const B = (n: string) => `borracha/${n}.mp3`, MACIO = "highpass=f=110,lowpass=f=6500";
// quando uma fibra rompe, a tensão alivia por um instante e o rangido some, deixando o estalo limpo
const alivio = (t: number) => { let m = 1; for (const f of [...M.FIBRAS, M.ROMPE]) { const d = t - f; if (d > -0.12 && d < 0.3) m = Math.min(m, d < -0.05 ? 1 - (d + 0.12) / 0.07 * 0.96 : d < 0.1 ? 0.04 : 0.04 + (d - 0.1) / 0.2 * 0.96); } return m; };
// estica: um trecho do rangido real. O volume e a velocidade de leitura seguem a mão (forca, 0 a 1), então o som começa e para junto com a borracha
function estica([t0, t1]: number[], arq: string, de: number, g: number, tom: number, forca: (x: number) => number, sobe = 0.12, pan = 0) {
  const a = abre(B(arq), ["-ss", String(de), "-t", String((t1 - t0) * tom * (1 + sobe) + 0.1)], MACIO), q = a.length / 2 - 2, n = Math.round((t1 - t0) * SR), j0 = Math.round(t0 * SR); let e = 0, p = 0, v = 0; for (const x of a) e += x * x; const k = 0.1 / Math.sqrt(e / a.length);
  for (let i = 0; i < n && j0 + i < N && p < q; i++) { const x = i / n; v += (forca(x) - v) * 0.0012; p += tom * (1 + sobe * (x - 0.5) * 2); const c = Math.floor(p), f = p - c, w = alivio(t0 + i / SR) * g * k * v * Math.min(1, (n - i) / 900), m = (d: number) => 0.27 * Math.tanh(((a[c * 2 + d] * (1 - f) + a[c * 2 + 2 + d] * f) * w) / 0.27), l = m(0) * (1 - pan), r = m(1) * (1 + pan); acoes.L[j0 + i] += l; acoes.R[j0 + i] += r; acoes.s[j0 + i] += (l + r) * 0.05; }
}
const bate = (arq: string, de: number, dur: number, t: number, g: number, tom: number, pan = 0, sala = 0.08, filtro = MACIO) => toca(B(arq), t, { corte: ["-ss", String(de), "-t", String(dur)], filtro: `${filtro},afade=t=out:st=${(dur * 0.55).toFixed(3)}:d=${(dur * 0.45).toFixed(3)}`, g, tom, pan, sala });
const mao = (x: number) => (16 * x * x * (1 - x) ** 2) ** 0.45; // velocidade do puxão na imagem
// puxões: rangido fino da faixa por cima, corpo grave do elástico por baixo; mais tensos a cada vez
[[0.35, 1.5, 1.05, 7.5], [2, 3.2, 5.5, 8.3], [3.7, 4.8, 2.05, 9.1], [5.4, 6.5, 6.05, 9.5], [6.9, 8, 1.8, 8.8]].forEach(([a, b, x, y], k) => { estica([a, b], "faixa-estica", x, 0.85 + k * 0.2, 0.78 + k * 0.05, mao, 0.1 + k * 0.02, -0.1); estica([a, b], "elastico-estica", y, 0.95 + k * 0.16, 0.62 + k * 0.04, mao, 0.1, 0.1); });
// fibras: um rasgo curto de borracha com um estalo orgânico por cima, cada uma de um trecho diferente; da mais fina à mais encorpada
([[71.7, 5.5], [57.33, 31.27], [71.33, 24.14], [61.64, 7.95], [53.02, 27.94], [84.87, 16.55]] as number[][]).forEach(([r, e], i) => { const t = M.FIBRAS[i], pan = i % 2 ? 0.18 : -0.18; bate("borracha-rasga", r, 0.17 + i * 0.012, t, [0.34, 0.38, 0.52, 0.48, 0.46, 0.5][i], 1.22 - i * 0.06, pan); bate("talos-quebram", e, 0.2, t, 0.26 + i * 0.02, 1.12 - i * 0.05, pan); });
// giro da câmera: a borracha tensa range baixo enquanto deita
estica([M.GIRO[0] + 0.05, M.GIRO[1] + 0.15], "elastico-estica", 9.7, 0.6, 0.55, mao, 0.05);
// antes de romper: a tensão só cresce e o corte começa a ceder
estica([14.6, M.ROMPE], "faixa-estica", 5.5, 1, 0.8, (x) => 0.1 + 0.9 * x ** 1.8, 0.16); estica([14.6, M.ROMPE], "elastico-estica", 8.3, 0.95, 0.62, (x) => 0.1 + 0.9 * x ** 1.8, 0.14); bate("talos-quebram", 24.14, 0.16, 15.75, 0.1, 0.95, 0.1); bate("talos-quebram", 31.27, 0.16, 16.12, 0.16, 0.9, -0.1);
// rompimento: rasgo, estalo e a chicotada das pontas saindo de quadro
bate("borracha-rasga", 84.87, 0.24, M.ROMPE, 0.75, 0.82, 0, 0.2, "highpass=f=70,lowpass=f=9000"); bate("luva-estala", 1.22, 0.3, M.ROMPE, 0.6, 0.85, 0, 0.2, "highpass=f=70,lowpass=f=9000"); bate("talos-quebram", 16.55, 0.26, M.ROMPE, 0.5, 0.75, 0, 0.15); peso(M.ROMPE + 0.004, 0.22, 0.4);
bate("borracha-rasga", 53.02, 0.2, M.ROMPE + 0.17, 0.26, 0.72, -0.35); bate("borracha-rasga", 53.02, 0.2, M.ROMPE + 0.185, 0.24, 0.68, 0.35);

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
