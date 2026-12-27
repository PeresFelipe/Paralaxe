/** @file Sorteios reproduzíveis de combate, salas e saques. */

/** Gerador congruente de 32 bits. A mesma semente e a mesma ordem de sorteios reproduzem o resultado. */
export function criarGeradorAleatorio(semente: number) {
  let estado = semente >>> 0
  return () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0
    return estado / 0x1_0000_0000
  }
}
