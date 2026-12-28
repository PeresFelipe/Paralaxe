/**
 * @file O que a partida já descobriu e conquistou.
 * Descobertas vêm de fatos do save; cada conquista paga algumas moedas uma única vez.
 */
import { contarMemoriasOuvidas, contarVitorias, ID_DO_ARQUIVO_SELADO, MEMORIAS_DA_PEDRA, NOME_DA_PEDRA, type PartidaLocal } from '@paralaxe/dominio'
import { CLASSES_DE_PERSONAGEM } from './criacaoDePersonagem'
import { ATIVIDADES_OCIOSAS_INICIAIS } from '../oficios/atividadesOciosas'
import { RECEITAS_INICIAIS_DE_FABRICACAO } from '../oficios/receitasDeFabricacao'
import { DEFINICOES_DE_EQUIPAMENTO } from './equipamento'
import { HABILIDADES_DE_COMBATE, INIMIGOS } from '../combate/combate'
import { DUN_LIATH_FACIL } from '../masmorra/masmorra'
import { CILL_BHAITE_FACIL } from '../masmorra/mosteiro'
import { CONQUISTAS } from './conquistas'
import { NOMES_DOS_OFICIOS } from '../oficios/oficios'
import { NOMES_DOS_TIPOS_DE_SALA } from '../masmorra/tiposDeSala'

export type CategoriaDoCodice = 'classe' | 'oficio' | 'atividade' | 'receita' | 'material' | 'equipamento' | 'tecnica' | 'inimigo' | 'masmorra' | 'sala' | 'memoria'
export interface EntradaDoCodice { id: string; categoria: CategoriaDoCodice; nome: string; descricao: string }

/** O registro só existe no Arquivo, então tê-lo guardado também prova a visita em partidas antigas. */
export const ID_DA_DESCOBERTA_DO_ARQUIVO = `sala.${ID_DO_ARQUIVO_SELADO}`

/** Catálogo ordenado por categoria; IDs são persistidos, nomes/descrições permanecem atualizáveis. */
export const ENTRADAS_DO_CODICE: readonly EntradaDoCodice[] = [
  ...CLASSES_DE_PERSONAGEM.map((item) => ({ id: `classe.${item.id}`, categoria: 'classe' as const, nome: item.nome, descricao: item.resumo })),
  ...(['mineracao', 'lenhador', 'pesca', 'herbologia', 'metalurgia', 'forja', 'culinaria'] as const).map((id) => ({ id: `oficio.${id}`, categoria: 'oficio' as const, nome: NOMES_DOS_OFICIOS[id], descricao: 'Um dos ofícios da Cidade Livre.' })),
  ...ATIVIDADES_OCIOSAS_INICIAIS.map((item) => ({ id: `atividade.${item.id}`, categoria: 'atividade' as const, nome: item.nome, descricao: `${item.segundosPorAcao}s por ciclo · ${item.xpDeProfissaoPorAcao} XP de ofício.` })),
  ...RECEITAS_INICIAIS_DE_FABRICACAO.map((item) => ({ id: `receita.${item.id}`, categoria: 'receita' as const, nome: item.nome, descricao: `Receita de ${NOMES_DOS_OFICIOS[item.idDaProfissao]}.` })),
  ...[...new Set([
    ...ATIVIDADES_OCIOSAS_INICIAIS.map((item) => item.idDaDefinicaoDoItemProduzido),
    ...RECEITAS_INICIAIS_DE_FABRICACAO.flatMap((item) => [...item.ingredientes.map((ingrediente) => ingrediente.idDaDefinicao), ...(item.saida.tipo === 'item' ? [item.saida.idDaDefinicao] : item.saida.tipo === 'equipamento' ? [item.saida.idDaDefinicao] : [])]),
  ])].map((id) => ({ id: `material.${id}`, categoria: 'material' as const, nome: id.replace(/^(material|item)\./, '').replaceAll('.', ' '), descricao: 'Recurso usado nos ofícios.' })),
  ...DEFINICOES_DE_EQUIPAMENTO.map((item) => ({ id: `equipamento.${item.id}`, categoria: 'equipamento' as const, nome: item.nome, descricao: `Equipamento para o espaço ${item.espaco}.` })),
  ...HABILIDADES_DE_COMBATE.map((item) => ({ id: `tecnica.${item.id}`, categoria: 'tecnica' as const, nome: item.nome, descricao: item.perfil === 'defensivo' ? 'Técnica de defesa.' : 'Técnica de ataque.' })),
  ...INIMIGOS.map((item) => ({ id: `inimigo.${item.id}`, categoria: 'inimigo' as const, nome: item.nome, descricao: `Ameaça de nível ${item.nivelDeCombate}.` })),
  { id: `masmorra.${DUN_LIATH_FACIL.id}`, categoria: 'masmorra' as const, nome: DUN_LIATH_FACIL.nome, descricao: `${DUN_LIATH_FACIL.salas.length} salas conhecidas na Fortaleza Cinzenta.` },
  ...DUN_LIATH_FACIL.salas.map((item) => ({ id: `sala.${item.id}`, categoria: 'sala' as const, nome: item.nome, descricao: `${NOMES_DOS_TIPOS_DE_SALA[item.tipo]}.` })),
  { id: `masmorra.${CILL_BHAITE_FACIL.id}`, categoria: 'masmorra' as const, nome: CILL_BHAITE_FACIL.nome, descricao: `${CILL_BHAITE_FACIL.salas.length} salas conhecidas no Mosteiro Alagado.` },
  ...CILL_BHAITE_FACIL.salas.map((item) => ({ id: `sala.${item.id}`, categoria: 'sala' as const, nome: item.nome, descricao: `${NOMES_DOS_TIPOS_DE_SALA[item.tipo]}.` })),
  { id: ID_DA_DESCOBERTA_DO_ARQUIVO, categoria: 'sala' as const, nome: 'Arquivo Selado', descricao: `${NOMES_DOS_TIPOS_DE_SALA.secreta}.` },
  ...[...MEMORIAS_DA_PEDRA, NOME_DA_PEDRA].map(({ id, nome, texto }) => ({ id, categoria: 'memoria' as const, nome, descricao: texto })),
]

/** Reúne as descobertas que o estado atual prova, sem inferir ações só pela posse de itens iniciais. */
export function obterDescobertasComprovadas(partida: PartidaLocal): string[] {
  const ids = new Set<string>([`classe.${partida.personagem.idDaClasse}`])
  const profissoesComProgresso = Object.entries(partida.profissoes).filter(([, p]) => p.xp > 0 || p.nivel > 1 || p.prestigio > 0).map(([id]) => `oficio.${id}`)
  profissoesComProgresso.forEach((id) => ids.add(id))
  for (const atividade of ATIVIDADES_OCIOSAS_INICIAIS) {
    if (partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade === atividade.id) ids.add(`atividade.${atividade.id}`)
  }
  partida.jornada.idsDasReceitasFabricadas.forEach((id) => ids.add(`receita.${id}`))
  partida.personagem.idsDasHabilidadesConhecidas.forEach((id) => ids.add(`tecnica.${id}`))
  const itens = new Set([
    ...partida.personagem.inventario.map((item) => item.idDaDefinicao),
    ...partida.personagem.banco.inventario.map((item) => item.idDaDefinicao),
    ...partida.personagem.itensDeEquipamento.map((item) => item.idDaDefinicao),
    ...partida.personagem.banco.itensDeEquipamento.map((item) => item.idDaDefinicao),
    ...(partida.masmorra.expedicaoAtiva?.bolsaDaExpedicao.map((item) => item.idDaDefinicao) ?? []),
    ...Object.values(partida.personagem.equipamento).flatMap((id) => {
      const instancia = partida.personagem.itensDeEquipamento.find((item) => item.idDaInstancia === id)
      return instancia ? [instancia.idDaDefinicao] : []
    }),
  ])
  if (itens.has('item.dun-liath.registro-arquivo')) ids.add(ID_DA_DESCOBERTA_DO_ARQUIVO)
  for (const id of itens) {
    if (DEFINICOES_DE_EQUIPAMENTO.some((equipamento) => equipamento.id === id)) ids.add(`equipamento.${id}`)
    else ids.add(`material.${id}`)
  }
  if (partida.combate.ultimaExpedicao?.desfecho === 'vitoria') ids.add(`inimigo.${partida.combate.ultimaExpedicao.idDaDefinicaoDoInimigo}`)
  for (const { id } of INIMIGOS) if (contarVitorias(partida, id) > 0) ids.add(`inimigo.${id}`)
  if (contarMemoriasOuvidas(partida.codice.idsDescobertos) === MEMORIAS_DA_PEDRA.length) ids.add(NOME_DA_PEDRA.id)
  const salasVisitadas = partida.masmorra.expedicaoAtiva?.idsDasSalasVisitadas ?? []
  salasVisitadas.forEach((id) => ids.add(`sala.${id}`))
  if (partida.masmorra.expedicaoAtiva?.idDaDefinicaoDaMasmorra.startsWith('masmorra.cill-bhaite.') || partida.masmorra.dificuldadesDoMosteiro?.length) ids.add(`masmorra.${CILL_BHAITE_FACIL.id}`)
  if (partida.masmorra.expedicaoAtiva || partida.masmorra.dunLiathFacilConquistado) ids.add(`masmorra.${DUN_LIATH_FACIL.id}`)
  if (partida.masmorra.dunLiathFacilConquistado) DUN_LIATH_FACIL.salas.forEach((sala) => ids.add(`sala.${sala.id}`))
  return [...ids].filter((id) => ENTRADAS_DO_CODICE.some((entrada) => entrada.id === id))
}

/**
 * Descobertas e conquistas são monotônicas: uma vez registradas, permanecem na partida.
 * idsPremiados separa concluir de pagar: quem terminou uma conquista antes de existir prêmio
 * recebe as moedas na primeira atualização, e nunca duas vezes.
 */
export function atualizarCodiceEConquistas(partida: PartidaLocal): PartidaLocal {
  const idsDescobertos = [...new Set([...partida.codice.idsDescobertos, ...obterDescobertasComprovadas(partida)])]
  const idsConcluidos = new Set(partida.desafios.idsConcluidos)
  for (const conquista of CONQUISTAS) if (conquista.progresso({ ...partida, codice: { idsDescobertos } }) >= conquista.alvo) idsConcluidos.add(conquista.id)
  const premiados = partida.desafios.idsPremiados ?? []
  const aPagar = CONQUISTAS.filter(conquista => idsConcluidos.has(conquista.id) && !premiados.includes(conquista.id))
  if (idsDescobertos.length === partida.codice.idsDescobertos.length && idsConcluidos.size === partida.desafios.idsConcluidos.length && aPagar.length === 0) return partida
  const atualizada = {
    ...partida,
    personagem: aPagar.length === 0 ? partida.personagem
      : { ...partida.personagem, ouro: partida.personagem.ouro + aPagar.reduce((soma, conquista) => soma + conquista.moedas, 0) },
    codice: { idsDescobertos },
    desafios: { ...partida.desafios, idsConcluidos: [...idsConcluidos],
      ...(aPagar.length ? { idsPremiados: [...premiados, ...aPagar.map(conquista => conquista.id)] } : {}) },
  }
  // As moedas pagas podem completar outra conquista: repete até nada mais mudar.
  return aPagar.length ? atualizarCodiceEConquistas(atualizada) : atualizada
}
