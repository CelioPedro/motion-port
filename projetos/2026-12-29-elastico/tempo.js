// Tempos do elástico, em segundos. A câmera gira logo depois da última fibra e a borracha deita; ela só rompe em ROMPE, na palavra "arrebenta".
export const PUXA = [[0, 1.1], [0.35, 1.1], [1.5, 1.8], [2, 1.83], [3.2, 2.45], [3.7, 2.48], [4.8, 3], [5.4, 3.03], [6.5, 3.4], [6.9, 3.42], [8, 3.66], [14.6, 3.66], [16.45, 3.95]]; // meia distância entre as hastes: quatro puxões com pausa
export const FIBRAS = [3.75, 4.95, 5.95, 6.75, 7.3, 7.68], GIRO = [7.72, 8.34];
export const T1 = [8.18, 8.85, 9.8], FIM1 = 11.1, MEIO = [11.15, 11.75], T2 = 11.55, FIM2 = 13.2, CANTO = [13.15, 13.6];
export const T3 = [13.65, 13.95], T4 = [14.98, 16.05], ROMPE = 16.45, FIM4 = 17.6;
export const TCLI = 17.95, CARTAS = [18.35, 20.28, 21.95], RISCA = 23.2, ENCHE = [23.55, 23.95];
export const TELA1 = 24, VENDER = 24.4, DESTINAR = 24.65, ENTENDE = 24.75, PASSA1 = [25.65, 26.3], ACHA = 26.35, HORA = 26.95, PASSA2 = [27.25, 27.9], CHAMA = 27.95, CHEGA = [27.75, 28.4], TOCA = 28.5;
export const FECHA = [29.5, 30.2], TQUER = 30.65, BOTAO = 30.4, VEM = [31.3, 32.2], CLICA = 32.35, FICOU = 33, DUR = 34.6;
// trechos da narração: início e fim no áudio, e entrada no vídeo
export const VOZ = [[0, 2.86, 8.16], [3.06, 4.24, 11.5], [4.5, 5.7, 13.55], [5.92, 8.4, 14.88], [8.48, 10.7, 17.88], [10.82, 12.16, 20.22], [12.26, 13.6, 21.9], [13.72, 15.2, 24.15], [15.32, 15.92, 26.3], [15.94, 16.76, 27.85], [16.88, 17.42, 30.62]];
