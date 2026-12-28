/** @file Casos de uso dos ofícios. Cada comando opera sobre a partida corrente recebida pela fila. */
import {
  obterDefinicaoDeAtividadeOciosa, obterDefinicaoDeReceitaDeFabricacao, VERBOS_DOS_OFICIOS,
} from '@paralaxe/conteudo'
import {
  configurarPrioridadeDaColeta, configurarPrioridadeDaFabricacao, iniciarAtividadeOciosa,
  iniciarAtividadeSecundaria, iniciarAtividadeTerciaria, iniciarReceitaDeFabricacao,
  iniciarReceitaSecundaria, iniciarReceitaTerciaria, interromperAtividadeOciosa,
  interromperAtividadeSecundaria, interromperAtividadeTerciaria, interromperReceitaDeFabricacao,
  interromperReceitaSecundaria, interromperReceitaTerciaria, realizarPrestigioDaProfissao,
  responderMinigameDeOficio, type IdDaProfissao, type PartidaLocal, type PrioridadeDeOficio,
} from '@paralaxe/dominio'
import { obterGerundio, obterVerboDaReceita } from '@/compartilhado/apresentacao/rotulosDoJogo'
import type { PortasDasAcoes } from './portasDasAcoes'
import { processarTrabalhoAtual } from './partida'

export function criarAcoesDeOficios({ persistir, agora, estaEmRisco }: PortasDasAcoes) {
  function atividade(id: string) {
    const definicao = obterDefinicaoDeAtividadeOciosa(id)
    if (!definicao) throw new Error('Recurso não encontrado.')
    return definicao
  }
  function receita(id: string) {
    const definicao = obterDefinicaoDeReceitaDeFabricacao(id)
    if (!definicao) throw new Error('Receita não encontrada.')
    return definicao
  }
  const relatarAtividade = (id: string) => {
    const { idDaProfissao, nomeDoResultado } = atividade(id)
    return `${obterGerundio(VERBOS_DOS_OFICIOS[idDaProfissao])} ${nomeDoResultado}.`
  }
  const relatarReceita = (id: string) => `${obterGerundio(obterVerboDaReceita(receita(id)))} ${receita(id).nome}.`
  async function alterarTrabalho(alterar: (atual: PartidaLocal, instante: string) => PartidaLocal, mensagem: string | (() => string)) {
    await persistir(atual => {
      if (estaEmRisco()) throw new Error('Altere os ofícios após retornar a um lugar seguro.')
      const instante = agora()
      return alterar(processarTrabalhoAtual(atual, instante).partida, instante)
    }, mensagem)
  }
  return {
    tratarIniciarAtividade: (id: string) => alterarTrabalho((atual, instante) => {
      const limpa = interromperReceitaDeFabricacao(interromperAtividadeOciosa(atual, instante), instante)
      return iniciarAtividadeOciosa(limpa, atividade(id), instante)
    }, () => relatarAtividade(id)),
    tratarIniciarAtividadeSecundaria: (id: string) => alterarTrabalho((atual, instante) => iniciarAtividadeSecundaria(atual, atividade(id), instante), () => `Segundo trabalho: ${relatarAtividade(id)}`),
    tratarIniciarAtividadeTerciaria: (id: string) => alterarTrabalho((atual, instante) => iniciarAtividadeTerciaria(atual, atividade(id), instante), () => `Terceiro trabalho: ${relatarAtividade(id)}`),
    tratarPararAtividadeSecundaria: () => alterarTrabalho(interromperAtividadeSecundaria, 'Segundo trabalho parado.'),
    tratarPararAtividadeTerciaria: () => alterarTrabalho(interromperAtividadeTerciaria, 'Terceiro trabalho parado.'),
    tratarIniciarReceita: (id: string, alvo: string | null = null) => alterarTrabalho((atual, instante) => {
      const limpa = interromperReceitaDeFabricacao(interromperAtividadeOciosa(atual, instante), instante)
      return iniciarReceitaDeFabricacao(limpa, receita(id), instante, alvo)
    }, () => relatarReceita(id)),
    tratarIniciarReceitaSecundaria: (id: string) => alterarTrabalho((atual, instante) => {
      const principal = atual.fabricacao.receitaAtiva
      if (!principal) throw new Error('Comece o primeiro trabalho antes do segundo.')
      return iniciarReceitaSecundaria(atual, receita(principal.idDaDefinicaoDaReceita), receita(id), instante)
    }, () => `Segundo trabalho: ${relatarReceita(id)}`),
    tratarIniciarReceitaTerciaria: (id: string) => alterarTrabalho((atual, instante) => {
      const principal = atual.fabricacao.receitaAtiva
      const secundaria = atual.fabricacao.receitaSecundaria
      if (!principal || !secundaria) throw new Error('Comece dois trabalhos antes do terceiro.')
      return iniciarReceitaTerciaria(atual, receita(principal.idDaDefinicaoDaReceita), receita(secundaria.idDaDefinicaoDaReceita), receita(id), instante)
    }, () => `Terceiro trabalho: ${relatarReceita(id)}`),
    tratarPararReceitaSecundaria: () => alterarTrabalho(interromperReceitaSecundaria, 'Segundo trabalho parado.'),
    tratarPararReceitaTerciaria: () => alterarTrabalho(interromperReceitaTerciaria, 'Terceiro trabalho parado.'),
    tratarPararTrabalho: () => alterarTrabalho((atual, instante) => interromperReceitaDeFabricacao(interromperAtividadeOciosa(atual, instante), instante), 'Trabalho parado.'),
    tratarPrestigiarProfissao: async (id: IdDaProfissao) => { await persistir(atual => realizarPrestigioDaProfissao(atual, id, agora()), 'Prestígio do ofício realizado; ele voltou ao nível 1.') },
    tratarAlterarPrioridadeDeOficio: (prioridade: PrioridadeDeOficio) => alterarTrabalho((atual, instante) => {
      if (atual.ocioso.atividadeAtiva) return configurarPrioridadeDaColeta(atual, prioridade, instante)
      if (atual.fabricacao.receitaAtiva) return configurarPrioridadeDaFabricacao(atual, receita(atual.fabricacao.receitaAtiva.idDaDefinicaoDaReceita), prioridade, instante)
      throw new Error('Não há trabalho ativo para configurar.')
    }, 'Prioridade dos trabalhos atualizada.'),
    tratarResponderMinigame: async (id: IdDaProfissao, resposta: number) => {
      let acertou = false
      await alterarTrabalho((atual, instante) => {
        const resultado = responderMinigameDeOficio(atual, id, resposta, instante)
        acertou = resultado.acertou
        return resultado.partida
      }, () => acertou ? 'Desafio concluído: +4 XP por ciclo nos próximos minutos.' : 'Não foi dessa vez. O trabalho continua normalmente.')
    },
  }
}
