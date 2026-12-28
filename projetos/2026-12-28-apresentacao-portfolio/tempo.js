// O vídeo anda na batida da música (124 BPM; a batida 0 é o salto do anel). Cada par: [instante no roteiro de filme.js, instante no vídeo].
// Usado pela imagem (filme.js) e pelo som (som.ts). Até o Enter nada muda: a digitação segue a gravação.
export const P = 60 / 124, bat = (n) => 3.32 + n * P;
const MAPA = [[0, 0], [3.32, 3.32], [6.52, bat(6)], [7.2, bat(8)], [9.82, bat(13.5)], [10.55, bat(15)], [11.45, bat(17)], [14.2, bat(22)], [17, bat(28)], [19.6, bat(34)], [21.2, bat(37)], [21.7, bat(38)], [22.9, bat(40.5)], [25, 25]];
const conv = (a, b) => (t) => { let i = 1; while (i < MAPA.length - 1 && t > MAPA[i][a]) i++; const p = MAPA[i - 1], q = MAPA[i]; return p[b] + ((t - p[a]) / (q[a] - p[a])) * (q[b] - p[b]); };
export const noVideo = conv(0, 1), noRoteiro = conv(1, 0);
