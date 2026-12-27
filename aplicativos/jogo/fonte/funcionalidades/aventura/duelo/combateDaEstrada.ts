/** @file Casos de uso da luta nos caminhos; relógio e gravação são fornecidos pela aplicação. */
import {
  CARTAS, obterDefinicaoDeCarta, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate,
  obterDefinicaoDeInimigo, obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeParceiro, obterSaque,
} from '@paralaxe/conteudo'
import { concluirLutaNoCaminho, obterBonusNosCaminhos, retomarTrabalhoAposRisco, type FimDaLutaNoCaminho, type ResultadoDeCombate } from '@paralaxe/dominio'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'

export const catalogoDeCombate = {
  obterDefinicaoDeEquipamento,
  obterDefinicaoDeCarta,
  obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate,
  obterDefinicaoDeInimigo,
  obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate,
  obterDefinicaoDeParceiro,
}

/** Uma reprodução confirma uma única vez; falhas de transação podem ser tentadas novamente. */
export function criarConfirmacaoDoCombate(idDoInimigo: string, resultado: ResultadoDeCombate) {
  let pendente: Promise<FimDaLutaNoCaminho> | undefined
  return {
    confirmar(persistir: PersistirAlteracaoDaPartida, agora: string) {
      if (pendente) return pendente
      let fim: FimDaLutaNoCaminho | undefined
      // Sem aviso flutuante: a tela da luta já mostra o prêmio, e o aviso o cobriria.
      const tarefa = persistir(atual => {
        fim = concluirLutaNoCaminho(atual, idDoInimigo, obterSaque(idDoInimigo), resultado, agora, obterBonusNosCaminhos(atual, CARTAS))
        return retomarTrabalhoAposRisco(fim.partida, agora)
      }).then(partida => {
        if (!fim) throw new Error('A luta não foi registrada.')
        return { ...fim, partida }
      })
      pendente = tarefa
      void tarefa.catch(() => { if (pendente === tarefa) pendente = undefined })
      return tarefa
    },
  }
}
