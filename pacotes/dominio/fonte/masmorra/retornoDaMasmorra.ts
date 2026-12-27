/**
 * @file Fim da expedição: extrair o saque em segurança ou perdê-lo na derrota.
 * Uma derrota descarta a expedição, mas pode preservar a decisão narrativa sobre o Protetor.
 */
import { entregarItens, possuiNaBolsaOuNoBanco } from '../cidade/entregaDeItens'
import type { PartidaLocal } from '../personagem/personagem'
import { obterDificuldadesVencidas, obterLugarDaMasmorra } from './lugaresDaMasmorra'
import { RECOMPENSA_DO_CONTRATO } from './tiposDaMasmorra'

/** Soma uma recompensa ao inventário; a verificação de capacidade é feita pelo fluxo que chama a função. */
export function adicionarInventarioPilha(
  inventario: PartidaLocal["personagem"]["inventario"],
  idDaDefinicao: string,
  quantidade: number,
) {
  const existente = inventario.find((pilha) => pilha.idDaDefinicao === idDaDefinicao)
  if (!existente) return [...inventario, { idDaDefinicao, quantidade }]

  return inventario.map((pilha) =>
    pilha.idDaDefinicao === idDaDefinicao
      ? { ...pilha, quantidade: pilha.quantidade + quantidade }
      : pilha,
  )
}

/**
 * Entrega todo o saque: na bolsa, no banco se ela encher e, em último caso, na bolsa acima do limite.
 * Concede recompensas de contrato e primeira conclusão apenas quando suas condições ainda não foram registradas.
 */
export function extrairExpedicaoDaMasmorra(partida: PartidaLocal, agora: string): PartidaLocal {
  const execucao = partida.masmorra.expedicaoAtiva
  if (!execucao) throw new Error("Nenhuma Expedição na Masmorra ativa.")
  const lugar = obterLugarDaMasmorra(execucao.idDaDefinicaoDaMasmorra)
  const emDunLiath = lugar.id === 'dun-liath'
  if (!execucao.extracaoSeguraDisponivel && !execucao.concluido) {
    throw new Error('A retirada segura ainda não está disponível.')
  }
  // Atravessar o portão é a decisão final: sem isto, recarregar durante a luta permitiria fugir com a Bolsa.
  if (!execucao.concluido && execucao.idDaSalaAtual === lugar.chefe.idDaSala) {
    throw new Error(`O portão se fechou. Só há saída depois de enfrentar ${lugar.chefe.nome}.`)
  }

  const anteriores = obterDificuldadesVencidas(partida.masmorra, lugar.id)
  const primeiraNestaDificuldade = execucao.concluido && !anteriores.includes(execucao.dificuldade)
  const vencidas = primeiraNestaDificuldade ? [...anteriores, execucao.dificuldade] : anteriores
  const premio = primeiraNestaDificuldade ? lugar.premios[execucao.dificuldade] : undefined
  // O menu fica fechado durante a viagem, então voltar nunca pode depender de espaço: o que não cabe na bolsa vai para o banco.
  const { partida: comSaque } = entregarItens(partida, [
    ...execucao.bolsaDaExpedicao.map(pilha => ({ ...pilha, equipamento: false })),
    ...(premio && !premio.equipamento ? [{ idDaDefinicao: premio.idDaDefinicao, quantidade: 1, equipamento: false }] : []),
    ...execucao.equipamentosDaExpedicao.map(peca => ({ ...peca, quantidade: 1, equipamento: true })),
    ...(premio?.equipamento ? [{ idDaDefinicao: premio.idDaDefinicao, ...premio.equipamento, quantidade: 1, equipamento: true }] : []),
  ], { guardarTudo: true })
  // Flags permanentes separam a conclusão desta viagem das recompensas que só podem ser concedidas uma vez.
  const primeiroConcluir = emDunLiath && execucao.concluido && execucao.dificuldade === 'facil' && !partida.masmorra.dunLiathFacilConquistado
  const jaPossuiRegistroDeDados = possuiNaBolsaOuNoBanco(comSaque, 'item.guarnicao-suprimento-registroDeDados')
  const contratoPodeConclusao =
    emDunLiath && execucao.concluido && (execucao.registroDeSuprimentosRecuperado || jaPossuiRegistroDeDados)
  const contratoRecompensa = contratoPodeConclusao && !partida.masmorra.contratoConcluido

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...comSaque.personagem,
      idDaLocalizacaoAtual: "cidade-livre.taverna",
      ouro: partida.personagem.ouro + (contratoRecompensa ? RECOMPENSA_DO_CONTRATO.moedas : 0),
      xp: partida.personagem.xp + (contratoRecompensa ? RECOMPENSA_DO_CONTRATO.xp : 0),
      idsDasHabilidadesConhecidas:
        primeiroConcluir && !partida.personagem.idsDasHabilidadesConhecidas.includes("habilidade.instintiva-guarda")
          ? [...partida.personagem.idsDasHabilidadesConhecidas, "habilidade.instintiva-guarda"]
          : partida.personagem.idsDasHabilidadesConhecidas,
    },
    masmorra: {
      ...partida.masmorra,
      expedicaoAtiva: null,
      dunLiathFacilConquistado: partida.masmorra.dunLiathFacilConquistado || primeiroConcluir,
      ...(emDunLiath ? { dificuldadesConcluidas: vencidas } : { dificuldadesDoMosteiro: vencidas }),
      dunLiathProtetor: partida.masmorra.dunLiathProtetor ?? execucao.decisaoSobreOProtetor,
      contratoConcluido: partida.masmorra.contratoConcluido || contratoPodeConclusao,
      guardaInstintivaDesbloqueada: partida.masmorra.guardaInstintivaDesbloqueada || primeiroConcluir,
    },
  }
}

/** Apaga a viagem e seus saques provisórios, retorna à cidade e conserva a decisão narrativa já tomada. */
export function encerrarExpedicaoComDerrota(partida: PartidaLocal, agora: string): PartidaLocal {
  const execucao = partida.masmorra.expedicaoAtiva

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: { ...partida.personagem, idDaLocalizacaoAtual: "cidade-livre.taverna" },
    masmorra: {
      ...partida.masmorra,
      expedicaoAtiva: null,
      dunLiathProtetor:
        partida.masmorra.dunLiathProtetor ?? execucao?.decisaoSobreOProtetor ?? null,
    },
  }
}
