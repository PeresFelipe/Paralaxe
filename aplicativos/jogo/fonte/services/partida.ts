import {
  CARTAS,
  obterDefinicaoDeAtividadeOciosa,
  obterDefinicaoDeReceitaDeFabricacao,
  obterDefinicaoDeEquipamento,
} from '@paralaxe/conteudo'
import {
  aplicarCartaNaAtividade,
  aplicarCartaNaReceita,
  contarSegundosDeTrabalho,
  juntarAnimo,
  processarProgressoDeFabricacao,
  processarProgressoDaReceitaSecundaria,
  ajustarReceitaPrincipalPorPrioridade,
  ajustarAtividadePrincipalPorPrioridade,
  processarProgressoOcioso,
  processarProgressoDaAtividadeSecundaria,
  processarProgressoDaAtividadeTerciaria,
  processarProgressoDaReceitaTerciaria,
  type DefinicaoDeAtividadeOciosa,
  type PartidaLocal,
} from '@paralaxe/dominio'

/** Substitui uma partida pelo mesmo ID na lista, sem criar duplicatas. */
export function atualizarPartidaNaLista(
  partidas: PartidaLocal[],
  partida: PartidaLocal,
): PartidaLocal[] {
  return partidas.map((atual) =>
    atual.idDaPartida === partida.idDaPartida ? partida : atual,
  )
}

/** Prefere UUID e mantém um identificador utilizável em navegadores sem essa API. */
export function criarIdDaPartida(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `partida-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

/** Converte o tempo ausente em um resumo legível. */
export function formatarAusencia(milissegundos: number): string {
  const segundos = Math.max(0, Math.floor(milissegundos / 1000))
  const horas = Math.floor(segundos / 3600)
  const minutos = Math.floor((segundos % 3600) / 60)
  if (horas > 0) return minutos > 0 ? `${horas}h ${minutos}min` : `${horas}h`
  if (minutos > 0) return `${minutos}min`
  return `${segundos}s`
}

/** O trabalho com tudo o que muda o seu rendimento: carta, obras da cidade e clima. */
const prepararColeta = (partida: PartidaLocal, atividade: DefinicaoDeAtividadeOciosa): DefinicaoDeAtividadeOciosa =>
  ({ ...aplicarCartaNaAtividade(partida, atividade, CARTAS), seguirClima: true })

/** Aplica o progresso pendente do trabalho e prepara a mensagem apresentada pela aplicação. */
export function processarTrabalhoAtual(
  partida: PartidaLocal,
  agora: string,
): { partida: PartidaLocal; textoExibido: string | null } {
  // A expedição ativa pausa o acúmulo sem apagar a referência do trabalho ocioso.
  if (partida.masmorra.expedicaoAtiva || partida.masmorra.incursaoAutomaticaAtiva) return { partida, textoExibido: null }

  const ativoOciosoId = partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade
  if (ativoOciosoId) {
    const definicaoAtividade = obterDefinicaoDeAtividadeOciosa(ativoOciosoId)
    if (definicaoAtividade) {
      const atividade = prepararColeta(partida, definicaoAtividade)
      const secundariaId = partida.ocioso.atividadeSecundaria?.idDaDefinicaoDaAtividade
      const secundariaBase = secundariaId ? obterDefinicaoDeAtividadeOciosa(secundariaId) : null
      const secundaria = secundariaBase ? prepararColeta(partida, secundariaBase) : null
      const primeira = partida.ocioso.prioridade === 'secundaria' && secundaria
        ? processarProgressoDaAtividadeSecundaria(partida, secundaria, agora, obterDefinicaoDeEquipamento)
        : null
      // Trabalhos ao mesmo tempo contam o mesmo relógio: só o principal junta Ânimo.
      const principal = ajustarAtividadePrincipalPorPrioridade(atividade, partida.ocioso.prioridade)
      const resultado = processarProgressoOcioso(
        primeira?.partida ?? partida,
        principal, agora, obterDefinicaoDeEquipamento,
      )
      const animado = (final: PartidaLocal) => juntarAnimo(final, contarSegundosDeTrabalho(resultado, principal.segundosPorAcao, Boolean(final.ocioso.atividadeAtiva)))
      const adicional = primeira ?? (secundaria
        ? processarProgressoDaAtividadeSecundaria(resultado.partida, secundaria, agora, obterDefinicaoDeEquipamento)
        : null)
      const processada = primeira ? resultado.partida : adicional?.partida ?? resultado.partida
      const terceiraId = processada.ocioso.atividadeTerciaria?.idDaDefinicaoDaAtividade
      const terceiraDefinicao = terceiraId ? obterDefinicaoDeAtividadeOciosa(terceiraId) : null
      const terceira = terceiraDefinicao
        ? processarProgressoDaAtividadeTerciaria(processada, prepararColeta(processada, terceiraDefinicao), agora, obterDefinicaoDeEquipamento)
        : null
      const consolidada = terceira?.partida ?? processada
      const relatoTerceiro = terceira && terceira.acoesConcluidas > 0
        ? ` · 3º trabalho: +${terceira.itensConcedidos} ${terceiraDefinicao?.nomeDoResultado} (+${terceira.xpDeProfissaoConcedido} XP)`
        : terceira?.interrompidoPorCapacidade ? ' · 3º trabalho parou: bolsa cheia' : ''
      // Quando a principal para por capacidade, credita primeiro o tempo secundário;
      // em seguida encerra o segundo espaço para não deixar atividade órfã.
      const proxima = !consolidada.ocioso.atividadeAtiva
        ? { ...consolidada, ocioso: { ...consolidada.ocioso, atividadeSecundaria: null, atividadeTerciaria: null } }
        : consolidada
      const relatoSecundario = adicional && adicional.acoesConcluidas > 0
        ? ` · 2º trabalho: +${adicional.itensConcedidos} ${secundaria?.nomeDoResultado} (+${adicional.xpDeProfissaoConcedido} XP)`
        : adicional?.interrompidoPorCapacidade
          ? ' · 2º trabalho parou: bolsa cheia'
          : ''
      const nivelTextoExibido =
        resultado.niveisDeProfissaoGanhos > 0
          ? ` · ${resultado.niveisDeProfissaoGanhos === 1 ? 'subiu 1 nível' : `subiu ${resultado.niveisDeProfissaoGanhos} níveis`}`
          : ''
      const limitadoTextoExibido =
        resultado.segundosLimitados > 0 ? ' · limite sem conexão atingido' : ''
      const capacidadeTextoExibido = resultado.interrompidoPorCapacidade
        ? ' · o trabalho parou: bolsa cheia'
        : ''
      return {
        partida: animado(proxima),
        textoExibido:
          resultado.acoesConcluidas > 0
            ? `+${resultado.itensConcedidos} ${atividade.nomeDoResultado} · +${resultado.xpDeProfissaoConcedido} XP${nivelTextoExibido}${limitadoTextoExibido}${capacidadeTextoExibido}${relatoSecundario}${relatoTerceiro}`
            : resultado.interrompidoPorCapacidade
              ? `${atividade.nome}: o trabalho parou, bolsa cheia.`
              : relatoSecundario || relatoTerceiro || null,
      }
    }
  }

  const ativoReceitaId = partida.fabricacao.receitaAtiva?.idDaDefinicaoDaReceita
  if (ativoReceitaId) {
    const definicaoReceita = obterDefinicaoDeReceitaDeFabricacao(ativoReceitaId)
    if (definicaoReceita) {
      const receita = aplicarCartaNaReceita(partida, definicaoReceita, CARTAS)
      const secundariaId = partida.fabricacao.receitaSecundaria?.idDaDefinicaoDaReceita
      const secundariaBase = secundariaId ? obterDefinicaoDeReceitaDeFabricacao(secundariaId) : null
      const secundaria = secundariaBase ? aplicarCartaNaReceita(partida, secundariaBase, CARTAS) : null
      const primeira = partida.fabricacao.prioridade === 'secundaria' && secundaria
        ? processarProgressoDaReceitaSecundaria(partida, secundaria, agora)
        : null
      const principal = ajustarReceitaPrincipalPorPrioridade(receita, partida.fabricacao.prioridade)
      const resultado = processarProgressoDeFabricacao(
        primeira?.partida ?? partida,
        principal, agora,
      )
      const animado = (final: PartidaLocal) => juntarAnimo(final, contarSegundosDeTrabalho(resultado, principal.segundosPorAcao, Boolean(final.fabricacao.receitaAtiva)))
      const adicional = primeira ?? (secundaria
        ? processarProgressoDaReceitaSecundaria(resultado.partida, secundaria, agora)
        : null)
      const processada = primeira ? resultado.partida : adicional?.partida ?? resultado.partida
      const terceiraId = processada.fabricacao.receitaTerciaria?.idDaDefinicaoDaReceita
      const terceiraDefinicao = terceiraId ? obterDefinicaoDeReceitaDeFabricacao(terceiraId) : null
      const terceira = terceiraDefinicao ? processarProgressoDaReceitaTerciaria(processada, aplicarCartaNaReceita(processada, terceiraDefinicao, CARTAS), agora) : null
      const consolidada = terceira?.partida ?? processada
      const proxima = !consolidada.fabricacao.receitaAtiva
        ? { ...consolidada, fabricacao: { ...consolidada.fabricacao, receitaSecundaria: null, receitaTerciaria: null } }
        : consolidada
      const relatoTerceiro = terceira && terceira.acoesConcluidas > 0
        ? ` · 3º trabalho: ${terceiraDefinicao?.nome} ×${terceira.acoesConcluidas} (+${terceira.xpDeProfissaoConcedido} XP)`
        : terceira?.interrompidoPorMateriais ? ' · 3º trabalho parou: faltam materiais'
          : terceira?.interrompidoPorCapacidade ? ' · 3º trabalho parou: bolsa cheia' : ''
      const relatoSecundario = adicional && adicional.acoesConcluidas > 0
        ? ` · 2º trabalho: ${secundaria?.nome} ×${adicional.acoesConcluidas} (+${adicional.xpDeProfissaoConcedido} XP)`
        : adicional?.interrompidoPorMateriais
          ? ' · 2º trabalho parou: faltam materiais'
          : adicional?.interrompidoPorCapacidade
            ? ' · 2º trabalho parou: bolsa cheia'
            : ''
      const totalSaida =
        resultado.itensProduzidos +
        resultado.equipamentosProduzidos +
        resultado.equipamentosReforcados
      const interrompidoTextoExibido = resultado.interrompidoPorMateriais
        ? ' · o trabalho parou: faltam materiais'
        : ''
      const capacidadeTextoExibido = resultado.interrompidoPorCapacidade
        ? ' · o trabalho parou: bolsa cheia'
        : ''
      return {
        partida: animado(proxima),
        textoExibido:
          resultado.acoesConcluidas > 0
            ? `${receita.nome}: +${totalSaida || resultado.acoesConcluidas} · +${resultado.xpDeProfissaoConcedido} XP${interrompidoTextoExibido}${capacidadeTextoExibido}${relatoSecundario}${relatoTerceiro}`
            : resultado.interrompidoPorMateriais
              ? `${receita.nome}: o trabalho parou, faltam materiais.`
              : resultado.interrompidoPorCapacidade
                ? `${receita.nome}: o trabalho parou, bolsa cheia.`
                : relatoSecundario || relatoTerceiro || null,
      }
    }
  }

  return { partida, textoExibido: null }
}
