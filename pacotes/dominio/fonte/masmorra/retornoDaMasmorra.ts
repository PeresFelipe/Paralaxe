/**
 * @file Fim da expedição: extrair o saque em segurança ou perdê-lo na derrota.
 * Uma derrota descarta a expedição, mas pode preservar a decisão narrativa sobre o Protetor.
 */
import { verificarCapacidadeParaEquipamentoNoInventario, verificarCapacidadeParaPilhaNoInventario } from '../cidade/armazenamento'
import type { InstanciaDeEquipamento } from '../personagem/equipamento'
import type { PartidaLocal } from '../personagem/personagem'
import { type DificuldadeDaMasmorra, type EquipamentoDaExpedicao, RECOMPENSA_DO_CONTRATO } from './tiposDaMasmorra'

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

/** Transforma os saques em instâncias eq-N, mantendo raridade e afixos e avançando a sequência da partida. */
function materializarExpedicaoEquipamento(
  partida: PartidaLocal,
  saque: EquipamentoDaExpedicao[],
) {
  let proximaSequencia = partida.personagem.proximaSequenciaDeEquipamento
  const criado: InstanciaDeEquipamento[] = saque.map((item) => ({
    idDaInstancia: `eq-${proximaSequencia++}`,
    idDaDefinicao: item.idDaDefinicao,
    nivelDeReforco: 0,
    raridade: item.raridade,
    idsDosAfixos: [...item.idsDosAfixos],
  }))

  return { criado, proximaSequencia }
}

/**
 * Confere espaço para todo o saque antes de concluir a transferência.
 * Concede recompensas de contrato e primeira conclusão apenas quando suas condições ainda não foram registradas.
 */
export function extrairExpedicaoDaMasmorra(partida: PartidaLocal, agora: string): PartidaLocal {
  const execucao = partida.masmorra.expedicaoAtiva
  if (!execucao) throw new Error("Nenhuma Expedição na Masmorra ativa.")
  if (!execucao.extracaoSeguraDisponivel && !execucao.concluido) {
    throw new Error('A retirada segura ainda não está disponível.')
  }
  // Atravessar o portão é a decisão final: sem isto, recarregar durante a luta permitiria fugir com a Bolsa.
  if (!execucao.concluido && execucao.idDaSalaAtual === 'sala.fairtheoir') {
    throw new Error('O portão se fechou. Só há saída depois de enfrentar Fairtheoir.')
  }

  let inventario = partida.personagem.inventario
  for (const pilha of execucao.bolsaDaExpedicao) {
    const previa: PartidaLocal = {
      ...partida,
      personagem: { ...partida.personagem, inventario },
    }
    verificarCapacidadeParaPilhaNoInventario(previa, pilha.idDaDefinicao, pilha.quantidade)
    inventario = adicionarInventarioPilha(inventario, pilha.idDaDefinicao, pilha.quantidade)
  }

  const anteriores = new Set<DificuldadeDaMasmorra>(partida.masmorra.dificuldadesConcluidas ??
    (partida.masmorra.dunLiathFacilConquistado ? ['facil'] : []))
  const primeiraNestaDificuldade = execucao.concluido && !anteriores.has(execucao.dificuldade)
  const receberLacre = primeiraNestaDificuldade && execucao.dificuldade === 'impossivel'
  const receberEscudo = primeiraNestaDificuldade && execucao.dificuldade === 'dificil'
  if (receberLacre) {
    const previa: PartidaLocal = { ...partida, personagem: { ...partida.personagem, inventario } }
    verificarCapacidadeParaPilhaNoInventario(previa, 'item.dun-liath.lacre-comandante', 1)
    inventario = adicionarInventarioPilha(inventario, 'item.dun-liath.lacre-comandante', 1)
  }
  const equipamentosDaExtracao: EquipamentoDaExpedicao[] = receberEscudo
    ? [...execucao.equipamentosDaExpedicao, {
      idDaDefinicao: 'escudo.ultimo-vigia', raridade: 'comum', idsDosAfixos: ['afixo.defesa-2'],
    }]
    : execucao.equipamentosDaExpedicao
  // A prévia já contém as pilhas extraídas, pois elas também consomem espaços que os equipamentos disputam.
  const equipamentoPrevia: PartidaLocal = {
    ...partida,
    personagem: { ...partida.personagem, inventario },
  }
  if (equipamentosDaExtracao.length > 0) {
    verificarCapacidadeParaEquipamentoNoInventario(equipamentoPrevia, equipamentosDaExtracao.length)
  }
  const equipamento = materializarExpedicaoEquipamento(partida, equipamentosDaExtracao)
  // Flags permanentes separam a conclusão desta viagem das recompensas que só podem ser concedidas uma vez.
  const primeiroConcluir = execucao.concluido && execucao.dificuldade === 'facil' && !partida.masmorra.dunLiathFacilConquistado
  const jaPossuiRegistroDeDados = inventario.some(
    (pilha) =>
      pilha.idDaDefinicao === "item.guarnicao-suprimento-registroDeDados" && pilha.quantidade > 0,
  )
  const contratoPodeConclusao =
    execucao.concluido && (execucao.registroDeSuprimentosRecuperado || jaPossuiRegistroDeDados)
  const contratoRecompensa = contratoPodeConclusao && !partida.masmorra.contratoConcluido

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      idDaLocalizacaoAtual: "cidade-livre.taverna",
      inventario,
      itensDeEquipamento: [...partida.personagem.itensDeEquipamento, ...equipamento.criado],
      proximaSequenciaDeEquipamento: equipamento.proximaSequencia,
      ouro: partida.personagem.ouro + (contratoRecompensa ? RECOMPENSA_DO_CONTRATO.moedas : 0),
      xp: partida.personagem.xp + (contratoRecompensa ? RECOMPENSA_DO_CONTRATO.xp : 0),
      idsDasHabilidadesConhecidas:
        primeiroConcluir && !partida.personagem.idsDasHabilidadesConhecidas.includes("habilidade.instintiva-guarda")
          ? [...partida.personagem.idsDasHabilidadesConhecidas, "habilidade.instintiva-guarda"]
          : partida.personagem.idsDasHabilidadesConhecidas,
    },
    masmorra: {
      expedicaoAtiva: null,
      dunLiathFacilConquistado: partida.masmorra.dunLiathFacilConquistado ||
        (execucao.concluido && execucao.dificuldade === 'facil'),
      dificuldadesConcluidas: primeiraNestaDificuldade
        ? [...anteriores, execucao.dificuldade]
        : [...anteriores],
      dunLiathProtetor: partida.masmorra.dunLiathProtetor ?? execucao.decisaoSobreOProtetor,
      contratoAceito: partida.masmorra.contratoAceito,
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
