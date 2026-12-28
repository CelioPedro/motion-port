// Instantes da construção, usados pela imagem (filme.js) e pelo som.
export const DUR = 12.4, CASAL_FIM = 68; // CASAL_FIM: quadro do vídeo do site em que o filme termina (o da imagem aprovada)
const digita = (t0, passo, n) => { let t = t0; return Array.from({ length: n }, (_, i) => { const v = +t.toFixed(3); t += passo * (1 + 0.28 * Math.sin(i * 2.4 + n)); return v; }); };
export const PASSOS = [430, .7, 1.4]; // velocidade do passo (px/s, medida no pé apoiado), até quando anda cheio e quando chega
export const TITULO = .12, PILULAS = [.62, .84, 1.06], LACOS = [1.2, 1.35], MENU = 2.2, FAIXA = [1.5, 2.65];
export const PALAVRAS = [2.75, 4.05], SPILS = [3.2, 3.52, 3.84];
export const PRODUTOS = 4.0, L1 = digita(4.05, .053, 17), CARTAO = 4.6, PASSO = .15, FRASE = 5.6;
export const SERVICOS = 5.9, L2 = digita(5.95, .054, 12), NOMES = 5.95, GUIA = [6.35, 8.4];
export const FAQ = 7.5, GATO = 8.55, RODAPE = [8.7, 9.5], MARCA = 8.9, RECUO = [9.6, 11.4];
const K = 1360 / 4960; // o fim é a imagem aprovada, no corte 3:4 do meio
export const CAM = [[0, 720, 545, 1.55], [1.1, 720, 552, 1.5], [2.5, 720, 850, .8], [3.7, 720, 1090, .76], [4.7, 720, 1540, .752], [5.8, 720, 2060, .752], [7, 720, 2790, .752], [8.3, 720, 3230, .752], [9.6, 720, 3690, .752], [11.4, 720, 2480, K]];
export const ACENDE = [6.686, 7.029, 7.146, 7.312, 7.509, 7.657, 8.057]; // quando a ponta da guia passa por cada serviço; vem de window.acende (filme.js), refazer se GUIA mudar
