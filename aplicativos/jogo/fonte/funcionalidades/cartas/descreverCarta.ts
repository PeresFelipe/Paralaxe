/** @file Textos das cartas. O efeito é sempre lido do catálogo e do nível; nenhum número é repetido aqui. */
import { obterCopiasParaProximoNivel, obterValorDaCarta, type DefinicaoDeCarta, type EspacoDaCarta, type RaridadeDaCarta, type TipoDoEfeitoDaCarta } from "@paralaxe/dominio";
import { iconeDeProfissaoPorId, type NomeDoIconeDoJogo } from "@/compartilhado/apresentacao/iconesDosRecursos";
import { rotulosDasProfissoes } from "@/compartilhado/apresentacao/rotulosDoJogo";

export const rotulosDosEspacos: Record<EspacoDaCarta, string> = { ...rotulosDasProfissoes, combate: "Luta" };
export const iconesDosEspacos: Record<EspacoDaCarta, NomeDoIconeDoJogo> = { ...iconeDeProfissaoPorId, combate: "espada-longa" };

export function rotularRaridade(raridade: RaridadeDaCarta) {
  return raridade === "incomum" ? "Incomum" : "Comum";
}

const efeitos: Record<TipoDoEfeitoDaCarta, (valor: number) => string> = {
  xp: valor => `+${valor}% de XP`,
  tempo: valor => `−${valor}% no tempo`,
  itens: valor => `+${valor}% de itens`,
  material: valor => `${valor}% sem gastar material`,
  dano: valor => `+${valor}% de dano`,
  vida: valor => `+${valor}% de vida`,
  protecao: valor => `−${valor}% de dano recebido`,
  critico: valor => `+${valor}% de chance crítica`,
  saque: valor => `+${valor}% na chance de itens`,
  licao: valor => `+${valor}% de XP geral`,
};

export function descreverEfeito(carta: DefinicaoDeCarta, nivel: number) {
  return efeitos[carta.efeito.tipo](obterValorDaCarta(carta, nivel));
}

export function descreverCopias(copias: number) {
  const faltam = obterCopiasParaProximoNivel(copias);
  if (faltam === null) return "Nível máximo";
  return faltam === 1 ? "Falta 1 cópia" : `Faltam ${faltam} cópias`;
}
