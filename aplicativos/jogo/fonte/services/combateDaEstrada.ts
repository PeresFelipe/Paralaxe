/** Casos de uso da luta na estrada; relógio e gravação são fornecidos pela aplicação. */
import {
  obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate,
  obterDefinicaoDeInimigo, obterDefinicaoDeConsumivelDeCombate,
} from '@paralaxe/conteudo'
import { aplicarResultadoDoCombateNaEstrada, retomarTrabalhoAposRisco, type PartidaLocal, type ResultadoDeCombate } from '@paralaxe/dominio'

export const catalogoDeCombate = {
  obterDefinicaoDeEquipamento,
  obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate,
  obterDefinicaoDeInimigo,
  obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate,
}

export function concluirCombateDaEstrada(atual: PartidaLocal, resultado: ResultadoDeCombate, agora: string) {
  const proxima = retomarTrabalhoAposRisco(aplicarResultadoDoCombateNaEstrada(atual, resultado, agora), agora)
  const xp = proxima.personagem.xp - atual.personagem.xp
  const ouro = proxima.personagem.ouro - atual.personagem.ouro
  const mensagem = resultado.desfecho === 'vitoria'
    ? `Vitória! +${xp} XP geral${ouro > 0 ? ` e +${ouro} moedas` : ''}. Seu trabalho voltou.`
    : `Você perdeu a luta${ouro < 0 ? ` e ${-ouro} moedas` : ''}. Seu trabalho voltou.`
  return { partida: proxima, mensagem, xp, ouro }
}

export interface ConfirmacaoDaLuta { partida: PartidaLocal; mensagem: string; xp: number; ouro: number }

/** Uma reprodução confirma uma única vez; falhas de transação podem ser tentadas novamente. */
export function criarConfirmacaoDoCombate(resultado: ResultadoDeCombate) {
  let pendente: Promise<ConfirmacaoDaLuta> | undefined
  return {
    confirmar(persistir: import('./alteracoesDaPartida').PersistirAlteracaoDaPartida, agora: string) {
      if (pendente) return pendente
      let ganhos = { mensagem: '', xp: 0, ouro: 0 }
      // Sem aviso flutuante: a tela da luta já mostra o prêmio, e o aviso o cobriria.
      const tarefa = persistir(atual => {
        const concluido = concluirCombateDaEstrada(atual, resultado, agora)
        ganhos = { mensagem: concluido.mensagem, xp: concluido.xp, ouro: concluido.ouro }
        return concluido.partida
      }).then(partida => ({ partida, ...ganhos }))
      pendente = tarefa
      void tarefa.catch(() => { if (pendente === tarefa) pendente = undefined })
      return tarefa
    },
  }
}
