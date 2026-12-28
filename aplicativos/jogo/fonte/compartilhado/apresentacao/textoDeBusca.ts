/** @file Compara nomes sem exigir acentos nem maiúsculas: "scadan" encontra "Scadán". */
export const normalizarParaBusca = (texto: string) =>
  texto.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').trim()
