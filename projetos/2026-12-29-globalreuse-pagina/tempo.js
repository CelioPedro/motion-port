// Instantes da construção, usados pela imagem (filme.js) e pelo som. A página nasce no ciclo 3D e cresce para cima e depois para baixo.
export const DUR = 13, LUZ = 0.75, ABRE = [0.8, 2.35], CTEXTO = 1.85, PONTOS = 2.0;
export const FRASE = [2.15, 2.7], LINHAS = [2.6, 2.75, 2.9], TROCA = [3.45, 4.0]; // a palavra verde troca duas vezes
export const HEROI = [3.25, 3.8], NOMES = [3.9, 4.05], PILULAS = [4.18, 4.3, 4.42, 4.54], MENU = [4.65, 4.95];
export const SELOS = [5.35, 5.8], FAIXAS = [[5.7, 6.3], [5.88, 6.48]];
export const MATERIAIS = [6.45, 6.95], ABAS = [7.25, 7.55, 7.85, 8.15];
export const FORM = [7.95, 8.4], TITULO = 8.4, ITENS = [8.62, 8.71, 8.8, 8.89, 8.98], PAINEL = [8.5, 9.05];
export const RODAPE = [8.95, 9.35], COLUNAS = [9.25, 9.35, 9.45], LETRAS = Array.from({ length: 11 }, (_, i) => +(9.4 + i * 0.055).toFixed(3));
export const RECUO = [10.15, 11.9];
const K = 1360 / 4860;
export const CAM = [[0, 864, 1780, 2.06], [0.7, 864, 1780, 2.06], [2.4, 720, 1780, 0.752], [3.3, 720, 1160, 0.752], [4.8, 720, 1020, 0.752], [6.2, 720, 2360, 0.752], [7.6, 720, 2960, 0.752], [9.1, 720, 3560, 0.752], [10.1, 720, 3640, 0.752], [11.9, 720, 2430, K]];
