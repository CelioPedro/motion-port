// Tempos do filme, em segundos. O som lê daqui.
export const DUR = 27.4;
// as nove faixas de jargão: cada uma entra em t e é puxada para fora em SAI + i * 0.045
export const FAIXAS = [0.3, 0.8, 1.2, 1.53, 1.8, 2.02, 2.2, 2.36, 2.5], SAI = 2.95;
export const VISSE = 3.55, LUZ = [4.3, 5.1], DESCE = [4.35, 6.0], MERGULHO = [5.3, 6.45];
// oito estações: ESTACAO é o instante em que a câmera está bem de frente; TRECHOS, o tempo até a próxima
export const TRECHOS = [1.3, 1.25, 1.2, 1.15, 1.15, 1.25, 1.25];
export const ESTACAO = [...TRECHOS, 0].map((_, i) => MERGULHO[1] + 0.5 + TRECHOS.slice(0, i).reduce((a, b) => a + b, 0));
export const FIM_EST = ESTACAO[7] + 0.5;
export const RECUO = [FIM_EST, FIM_EST + 1.7], OITO = FIM_EST + 0.95;
export const FONE = [OITO + 1.6, OITO + 2.8], SITE = FONE[0] + 0.7;
export const ROLA = [SITE + 1, SITE + 1.7], PEDE = ROLA[0] + 0.35;
export const DIGITA = ROLA[1] + 0.1, TECLA = 0.052;           // 19 letras
export const CONT = DIGITA + 19 * TECLA + 0.45;                // toque em Continuar
export const CAMPOS = [CONT + 0.4, CONT + 0.62, CONT + 0.84];  // e-mail, material, cidade
export const ENVIA = CAMPOS[2] + 0.45, FECHO = ENVIA + 1.15;
