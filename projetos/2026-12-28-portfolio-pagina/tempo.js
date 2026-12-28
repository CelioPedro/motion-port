// Instantes da construção, usados pela imagem (filme.js) e pelo som.
export const DUR = 12.1, ANEL = 0; // ANEL: quadro da gravação em que o filme começa
// uma tecla por letra, com o intervalo variando como em uma mão de verdade
const digita = (t0, passo, n) => { let t = t0; return Array.from({ length: n }, (_, i) => { const v = +t.toFixed(3); t += passo * (1 + 0.28 * Math.sin(i * 2.4 + n)); return v; }); };
export const CIRCULO = [0.1, 1.45], FOLHA = [1.0, 2.38], PROJETOS = 2.55, MOCKS = 3.0, PASSO = .12, PALAVRAS = [4.9, 6.4], RETRATO = 5.4, SERVICOS = 5.9, CONTATO = 6.95, RECUO = [8.2, 10.1], MOLDURA = [9.7, 10.45];
const K = 1330 / 4215; // o fim é a imagem aprovada, no corte 3:4 do meio
// O nome inteiro cabe desde o primeiro quadro; a folha dos projetos cobre a base da silhueta antes de a câmera chegar nela
export const CAM = [[0, 708, 678, .865], [1.6, 711, 700, .86], [2.6, 716, 1300, .85], [3.6, 720, 2000, .78], [4.9, 720, 2270, .77], [6.1, 720, 2930, .78], [7.2, 720, 3230, .78], [8.2, 720, 3330, .75], [10.1, 720, 2107.5 + 19 / K, K]];
export const L1 = digita(PROJETOS, .054, 9), L2 = digita(CONTATO, .054, 15), BOTOES = 7.85; // "PROJETOS." e "VAMOS CRIAR ALGO."
