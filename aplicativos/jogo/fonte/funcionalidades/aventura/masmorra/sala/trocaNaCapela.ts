/** @file Trocas permitidas na Capela Silenciosa: o ponto seguro da expedição (GDD §22). */
import { obterDefinicaoDeEquipamento } from '@paralaxe/conteudo'
import { derivarEstatisticasDeCombateDoJogador, equiparItem, type PartidaLocal } from '@paralaxe/dominio'
import { catalogoDaMasmorra } from '@/funcionalidades/aventura/masmorra/acoesDaMasmorra'

/** O descanso já encheu as barras: outra peça muda o tamanho delas, e elas continuam cheias. */
export function equiparNaCapela(partida: PartidaLocal, idDaInstancia: string, agora: string): PartidaLocal {
  const peca = partida.personagem.itensDeEquipamento.find(item => item.idDaInstancia === idDaInstancia)
  const definicao = peca && obterDefinicaoDeEquipamento(peca.idDaDefinicao)
  if (!definicao) throw new Error('Equipamento não encontrado.')
  const expedicao = partida.masmorra.expedicaoAtiva
  if (expedicao?.idDaSalaAtual !== 'sala.recuperacao' || !expedicao.idsDasSalasResolvidas.includes('sala.recuperacao')) throw new Error('Só dá para trocar de equipamento na Capela.')
  const vestida = equiparItem(partida, idDaInstancia, definicao, agora)
  const { vidaMaxima, manaMaxima, folegoMaximo } = derivarEstatisticasDeCombateDoJogador(vestida, catalogoDaMasmorra)
  return { ...vestida, masmorra: { ...vestida.masmorra, expedicaoAtiva: { ...expedicao, atualizadoEm: agora,
    recursos: { vida: vidaMaxima, vidaMaxima, mana: manaMaxima, manaMaxima, folego: folegoMaximo, folegoMaximo } } } }
}
