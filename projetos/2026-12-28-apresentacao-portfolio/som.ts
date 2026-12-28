// Som do filme: digitação gravada, sons de interface e música do SoundKit (templates/sons, tudo CC0). De sintético, só o subgrave.
// Uso: bun som.ts  → render/som-completa.wav. Sem música: o som é feito das transições, nos instantes de tempo.js.
import { mkdirSync, writeFileSync } from "node:fs"; import { join } from "node:path"; import { spawnSync } from "node:child_process";
import { P, bat, noVideo } from "./tempo.js";
const SR = 48000, DUR = 25, N = SR * DUR, BANCO = join(import.meta.dir, "../../templates/sons");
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

// ── ações ── cada som cai no instante da imagem (tempo.js)
// um trecho contínuo de dez teclas, sem montagem (as letras em filme.js seguem estes ataques), e uma tecla isolada para o Enter
// só ganho e um limitador rápido: compressor aqui levanta o ruído entre as teclas e elas viram uma massa
const TECLADO = "highpass=f=70,equalizer=f=230:t=q:w=1:g=4,volume=27dB,alimiter=limit=0.7:attack=0.1:release=12:level=0";
toca("teclado/teclado-mecanico-grave.mp3", 0.12, { corte: ["-ss", "4.840", "-t", "1.29"], filtro: TECLADO, inicio: true, g: 1, sala: 0.05 });
toca("teclado/teclado-mecanico-grave.mp3", 1.488, { corte: ["-ss", "63.930", "-t", "0.11"], filtro: TECLADO, inicio: true, g: 1.15, tom: 0.85, sala: 0.08 });
// OLÁ: uma tecla da mesma gravação para cada letra, no quadro em que ela aparece; o ponto é um toque mais leve
const tecla = (t: number, ss: number, g: number, tom = 1) => toca("teclado/teclado-mecanico-grave.mp3", t - 0.012, { corte: ["-ss", String(ss - 0.012), "-t", "0.16"], filtro: TECLADO, inicio: true, g, tom, sala: 0.08 });
tecla(2.533, 4.952, 1); tecla(2.6, 5.132, 1); tecla(2.733, 5.762, 1.1, 0.9); tecla(2.867, 5.392, 0.5);

const K = (n: string) => `soundkit/${n}.wav`, em = noVideo;
// ── o efeito do busto ── subida de sintetizador, golpe grave e glitch. Só em dois pontos: 3,3 s e 21,7 s
const sobe = (t: number, d: number, g: number, tom = 1) => toca(K("reverse-mallet-riser"), t - d, { inicio: true, tom, corte: ["-ss", String(2.9 - d * tom)], filtro: `afade=t=in:d=${d * tom * 0.6},highpass=f=90`, g, sala: 0.1 });
const batida = (t: number, g: number) => { toca(K("deep-bass-thump"), t, { g: g * 0.8, sala: 0.25 }); peso(t, g * 0.55, 0.9); };
const falha = (t: number, g: number) => toca(K("glitchy-impact"), t, { g, sala: 0.2, dur: 0.35 });
const clarao = (t: number, g: number) => { pista = musica; toca("soundkit/power-of-the-beat.mp3", t, { inicio: true, corte: ["-ss", String(288 * P), "-t", String(P * 0.96)], filtro: "lowshelf=f=75:g=-4.5,equalizer=f=1300:t=q:w=0.8:g=3.5,highshelf=f=2500:g=7,afade=t=out:st=0.16:d=0.3:curve=exp", g, sala: 0.5 }); pista = acoes; }; // um golpe só, sem ritmo
const dedo = (t: number, g: number) => { toca(K("soft-ui-tap"), t, { g, sala: 0.08 }); if (g > 0.4) toca(K("short-ui-click"), t, { g: g * 0.55, sala: 0.05 }); };

sobe(bat(0), 0.8, 0.45); batida(bat(0), 1.1); falha(bat(0), 0.28); clarao(bat(0), 0.62); // mais curta que a do final para o OLÁ ser ouvido
// ── aprovado: não mexer ── o "vamos criar algo"; cliques, moldura e toques
sobe(bat(38), 1.3, 0.45); batida(bat(38), 1.1); falha(bat(38), 0.28); clarao(bat(38), 0.62);
toca(K("reverse-mallet-riser"), bat(38) + 0.3, { inicio: true, filtro: "areverse,highpass=f=90,afade=t=in:d=0.25,afade=t=out:st=0.25:d=1.1", g: 0.45, tom: 0.75, sala: 0.25 }); // cauda: sustenta as três palavras no lugar da música
toca(K("digital-zap"), bat(13.5), { g: 0.22, sala: 0.1 });
toca(K("toggle-switch"), bat(15), { g: 0.5, sala: 0.06 }); toca(K("low-bubble-pop"), bat(17), { g: 0.5, sala: 0.12 }); toca(K("short-ui-click"), em(11.8), { g: 0.35, sala: 0.05 });
dedo(em(12.2), 0.16); dedo(em(13.15), 0.16); dedo(bat(22), 0.75); dedo(bat(28), 0.3); dedo(bat(37), 1);
toca(K("ui-submit-click"), bat(40.5), { g: 0.4, sala: 0.15 });

sobe(em(12.42), 0.2, 0.12, 1.5); sobe(em(13.37), 0.2, 0.12, 1.5); // a página desliza com o dedo
dedo(em(3.95), 0.12); dedo(em(4.04), 0.12); dedo(em(15), 0.14); dedo(em(17.75), 0.14); // títulos e legendas aparecem

// ── as outras transições ── cada uma com o som do que acontece na tela
// deslocamento de ar: ruído só na faixa grave e média (sem chiado), que anda de um lado para o outro junto com o objeto
let semente = 7; const acaso = () => ((semente = (semente * 16807) % 2147483647) / 1073741823.5) - 1;
function vento(t: number, d: number, g: number, f0: number, f1: number, p0 = 0, p1 = 0, pico = 0.5) {
  const j0 = Math.round(t * SR), n = Math.round(d * SR); let a = 0, b = 0, c = 0, e = 0;
  for (let i = 0; i < n && j0 + i < N; i++) { const x = i / n, k = 2 * Math.sin((Math.PI * (f0 * (f1 / f0) ** x)) / SR), y = x < pico ? x / pico : (1 - x) / (1 - pico), v = acaso();
    b += k * a; a += k * (v - b - 0.9 * a); e += k * c; c += k * (a - e - 0.9 * c); const o = c * g * 3 * Math.sin((y * Math.PI) / 2) ** 2, q = p0 + (p1 - p0) * x;
    pista.L[j0 + i] += o * Math.min(1, 1 - q); pista.R[j0 + i] += o * Math.min(1, 1 + q); pista.s[j0 + i] += o * 0.15; }
}
const pousa = (t: number, g: number, tom = 0.6) => { toca(K("soft-ui-tap"), t, { g, tom, sala: 0.15 }); toca(K("low-bubble-pop"), t, { g: g * 0.6, tom: 0.8, sala: 0.1 }); };

// computador vira celular: o tom segue a largura da moldura (1440 → 390), a força segue a velocidade do arraste
{ const t0 = em(10.95), t1 = em(11.8), n = Math.round((t1 - t0) * SR), j0 = Math.round(t0 * SR), k = (x: number) => (x < 0.5 ? 0.5 * (2 * x) ** 5 : 1 - 0.5 * (2 * (1 - x)) ** 5); let f1 = 0, f2 = 0;
  for (let i = 0; i < n; i++) { const x = i / n, w = 1440 - 1050 * k(x), f = 110 * Math.sqrt(1440 / w), v = Math.min(1, ((k(x + 0.002) - k(x - 0.002)) / 0.004 / 5) ** 0.45) * Math.min(1, (n - i) / 2400) * Math.min(1, i / 2400);
    f1 += (TAU * f) / SR; f2 += (TAU * f * 1.006) / SR; const o = (p: number) => Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.22 * Math.sin(3 * p) + 0.1 * Math.sin(4 * p), l = o(f1) * v * 0.17, r = o(f2) * v * 0.17; pista.L[j0 + i] += l; pista.R[j0 + i] += r; pista.s[j0 + i] += (l + r) * 0.1; }
  vento(t0 + 0.12, 0.62, 0.5, 260, 900); pousa(em(11.55), 0.26, 0.5); }

const SUAVE = 0.58; // tudo daqui até o fundo fica atrás dos destaques e do desktop para mobile
// fica claro: a luz acende num clique e um acorde aberto dura enquanto a tela está clara; apaga quando o site abre
const claro = (t: number, d: number, g: number) => [[130.8, 1], [196, 0.7], [329.6, 0.45], [392, 0.4], [587.3, 0.22], [784, 0.12]].forEach(([f, a], q) => onda(t, d, (x) => (Math.sin(TAU * f * x) + Math.sin(TAU * f * 1.003 * x + q)) * a * g * Math.min(1, x / 0.45) ** 2 * Math.min(1, (d - x) / 0.1), 0.35));
claro(em(6.0), bat(8) - em(6.0) + 0.05, 0.05 * SUAVE); toca(K("toggle-switch"), bat(6), { g: 0.6 * SUAVE, tom: 0.8, sala: 0.12 });
toca(K("toggle-switch"), bat(8), { g: 0.5 * SUAVE, tom: 0.6, sala: 0.12 }); toca(K("digital-zap"), bat(8) + 0.03, { g: 0.14 * SUAVE, tom: 0.8, sala: 0.1 });
toca(K("digital-zap"), bat(13.5) + 0.075, { g: 0.12 * SUAVE, tom: 1.3, pan: 0.4, sala: 0.1 }); // a foto quebra duas vezes

// a câmera recua e depois entra na tela; o computador chega pela esquerda; o projeto passa; o computador sai pela direita
vento(1.55, 1.2, 0.3 * SUAVE, 500, 180, 0, 0, 0.45); vento(em(7.5), 1.15, 0.3 * SUAVE, 180, 480, 0, 0, 0.55);
vento(em(14.3), 0.75, 0.5 * SUAVE, 700, 260, -0.8, 0, 0.35); pousa(em(14.85), 0.3 * SUAVE);
sobe(em(17.3), 0.26, 0.2 * SUAVE, 1.5); vento(em(16.98), 0.65, 0.45 * SUAVE, 300, 750, 0.7, -0.7);
vento(em(19.65), 0.75, 0.45 * SUAVE, 260, 700, 0, 0.9, 0.7); pousa(em(20.4), 0.28 * SUAVE);

// ── ar ── um fundo contínuo e parado, em dó, só para o silêncio não ficar oco; some no toque do botão
const ar = (t: number, d: number, g: number) => onda(t, d, (x) => { let v = 0; for (const [f, a] of [[65.4, 1], [98.1, 0.5], [130.8, 0.55], [196.2, 0.22], [261.6, 0.3], [392.4, 0.24], [523.2, 0.14], [784.8, 0.06]]) v += a * (Math.sin(TAU * f * x) + Math.sin(TAU * f * 1.0025 * x + f)); return v * g * Math.min(1, x / 1.2) * Math.min(1, (d - x) / 0.5) * (0.8 + 0.2 * Math.sin(x * 0.9)); }, 0.3);
pista = musica; ar(1.6, bat(37) + 0.3 - 1.6, 0.022); ar(bat(38), 25 - bat(38), 0.022);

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
