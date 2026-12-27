/** @file Casos de uso das masmorras: cada comando deriva a transição da partida recebida pela fila. */
import {
  DUN_LIATH_FACIL, obterDefinicaoDeEquipamento, obterDefinicaoDeMasmorra, obterConjuntoDeHabilidadesAntesDaMasmorra,
  obterDefinicaoDeAtividadeOciosa, obterDefinicaoDeReceitaDeFabricacao,
} from '@paralaxe/conteudo'
import {
  aguaPermiteEntrar, concluirCenaDeMira, miraAcompanhaEm, aceitarContratoDeDunLiath, ensinarEEquiparHabilidadesDeCombate,
  derivarEstatisticasDeCombateDoJogador, obterDificuldadesDesbloqueadasDaMasmorra,
  ehSalaDoChefe, gerarDunLiathProcedural, gerarMosteiro, obterDificuldadesVencidas, obterLugarDaMasmorra, possuiNaBolsaOuNoBanco, iniciarMasmorraComContinuidade, resolverSalaDaMasmorra,
  ID_DE_MIRA, retomarTrabalhoAposRisco, extrairExpedicaoDaMasmorra, escolherCaminhoNaMasmorra,
  contarMemoriasOuvidas, MEMORIAS_DA_PEDRA, NOME_DA_PEDRA, obterEventosQueAPedraProcura,
  decidirDestinoDoProtetor, iniciarIncursaoAutomatica, finalizarIncursaoAutomatica, cancelarIncursaoAutomatica,
  type AcoesDoJogadorNaSala, type PontoDeBusca, type DefinicaoDeMasmorra, type PartidaLocal, type ResultadoDeCombate, type DificuldadeDaMasmorra, type IdDoLugar, type PresetDeIncursao,
} from '@paralaxe/dominio'
import { obterVerboDaReceita } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { catalogoDeCombate } from '@/funcionalidades/aventura/duelo/combateDaEstrada'
import { escreverDiarioDaDerrota, type DiarioDaDerrota } from '@/funcionalidades/aventura/derrota/diarioDaDerrota'
import { prepararCuras } from '@/funcionalidades/aventura/suprimentos/suprimentos'
import { descreverIdaAoBanco, lerVolta, type VoltaDaExpedicao } from './voltaDaExpedicao'
import { descreverAchado, FRASES_DO_COMPARTIMENTO, nomearItem } from './sala/achados'
export const catalogoDaMasmorra = { ...catalogoDeCombate, obterDefinicaoDeMasmorra }
export interface ResultadoDaAcaoDaMasmorra { partida: PartidaLocal; mensagem: string; combate?: ResultadoDeCombate
  /** Só quando a luta encerrou a expedição. */
  diario?: DiarioDaDerrota | null
  /** Só ao sair da expedição. */
  volta?: VoltaDaExpedicao
  /** O que a cena mostra sobre o ponto tocado ao resolver a sala. */
  descoberta?: { ponto: PontoDeBusca | null; texto: string | null; bom: boolean }
}
export type AcaoDaMasmorra = (atual: PartidaLocal, agora: string) => ResultadoDaAcaoDaMasmorra

export function mapaDaMasmorra(partida: PartidaLocal): DefinicaoDeMasmorra {
  const execucao = partida.masmorra.expedicaoAtiva
  return execucao?.grafoGerado ?? (execucao ? obterDefinicaoDeMasmorra(execucao.idDaDefinicaoDaMasmorra) : null) ?? DUN_LIATH_FACIL
}
export function ativoTrabalhoRotulo(partida: PartidaLocal) {
  if (partida.ocioso.atividadeAtiva) return obterDefinicaoDeAtividadeOciosa(partida.ocioso.atividadeAtiva.idDaDefinicaoDaAtividade)?.nome ?? 'Trabalho'
  if (partida.fabricacao.receitaAtiva) {
    const receita = obterDefinicaoDeReceitaDeFabricacao(partida.fabricacao.receitaAtiva.idDaDefinicaoDaReceita)
    return receita ? `${obterVerboDaReceita(receita)} ${receita.nome}` : 'Trabalho'
  }
  return 'Nenhum trabalho em andamento'
}
export const aceitarContrato: AcaoDaMasmorra = (atual, agora) => {
  if (!atual.combate.loboDerrotado) throw new Error('Conclua primeiro o Serviço — Estrada Baixa.')
  const equipada = ensinarEEquiparHabilidadesDeCombate(atual, obterConjuntoDeHabilidadesAntesDaMasmorra(atual.personagem.idDaClasse), agora)
  return { partida: prepararCuras(aceitarContratoDeDunLiath(equipada, agora), agora), mensagem: 'Contrato aceito. Você ganhou 2 Preparados de Campo, já prontos para a luta, e as técnicas da sua classe.' }
}
export function iniciarExpedicao(dificuldade: DificuldadeDaMasmorra, semente: number, lugar: IdDoLugar = 'dun-liath'): AcaoDaMasmorra {
  return (atual, agora) => {
    if (!atual.combate.loboDerrotado) throw new Error('Derrote primeiro o Lobo de Estrada.')
    const base = obterDefinicaoDeMasmorra(`masmorra.${lugar}.${dificuldade}`)
    if (!base || !obterDificuldadesDesbloqueadasDaMasmorra(atual.masmorra, lugar).includes(dificuldade)) throw new Error('Conclua a dificuldade anterior antes de entrar.')
    const estatisticas = derivarEstatisticasDeCombateDoJogador(atual, catalogoDaMasmorra)
    const primeiraVisita = obterDificuldadesVencidas(atual.masmorra, lugar).length === 0
    const definicao = lugar === 'cill-bhaite' ? (primeiraVisita ? base : gerarMosteiro(base, semente)) : dificuldade === 'facil' && !atual.masmorra.dunLiathFacilConquistado ? DUN_LIATH_FACIL : gerarDunLiathProcedural(base, semente, {
      possuiLacreDoComandante: possuiNaBolsaOuNoBanco(atual, 'item.dun-liath.lacre-comandante'),
      eventosProcurados: obterEventosQueAPedraProcura(atual),
      destinoDoProtetor: atual.masmorra.dunLiathProtetor,
    })
    const recursos = { vida: estatisticas.vidaMaxima, vidaMaxima: estatisticas.vidaMaxima,
      mana: estatisticas.manaMaxima, manaMaxima: estatisticas.manaMaxima,
      folego: estatisticas.folegoMaximo, folegoMaximo: estatisticas.folegoMaximo }
    return { partida: iniciarMasmorraComContinuidade(atual, definicao, semente, agora, recursos),
      // A faixa de risco já diz onde a pessoa está e que o trabalho parou; um aviso cobriria os primeiros comandos.
      mensagem: miraAcompanhaEm(atual, lugar) && !atual.grupo.parceiros[ID_DE_MIRA]?.recrutado ? 'Mira esperava na portaria. “Demorou.”' : '' }
  }
}
/** Nomes do que entrou na Bolsa nesta sala, na ordem em que foi guardado. */
function listarSaqueNovo(antes: PartidaLocal, depois: PartidaLocal) {
  const [a, d] = [antes.masmorra.expedicaoAtiva, depois.masmorra.expedicaoAtiva]
  if (!a || !d) return []
  const pilhas = d.bolsaDaExpedicao.flatMap(pilha => {
    const ganho = pilha.quantidade - (a.bolsaDaExpedicao.find(item => item.idDaDefinicao === pilha.idDaDefinicao)?.quantidade ?? 0)
    return ganho > 0 ? [`${ganho > 1 ? `${ganho}× ` : ''}${nomearItem(pilha.idDaDefinicao)}`] : []
  })
  return [...pilhas, ...d.equipamentosDaExpedicao.slice(a.equipamentosDaExpedicao.length)
    .map(item => obterDefinicaoDeEquipamento(item.idDaDefinicao)?.nome ?? item.idDaDefinicao)]
}
export const resolverSala = (acoes: AcoesDoJogadorNaSala = {}): AcaoDaMasmorra => (atual, agora) => {
  const mapa = mapaDaMasmorra(atual)
  const sala = mapa.salas.find(s => s.id === atual.masmorra.expedicaoAtiva?.idDaSalaAtual)
  if (!sala) throw new Error('Não existe sala ativa para resolver.')
  const resolvida = resolverSalaDaMasmorra(atual, mapa, catalogoDaMasmorra, agora, acoes)
  const proxima = resolvida.partida.masmorra.expedicaoAtiva ? resolvida.partida : retomarTrabalhoAposRisco(resolvida.partida, agora)
  const saque = listarSaqueNovo(atual, resolvida.partida)
  const achado = resolvida.achado ? descreverAchado(resolvida.achado, obterLugarDaMasmorra(mapa.id)) : null
  const vidaPerdida = Math.round((atual.masmorra.expedicaoAtiva?.recursos.vida ?? 0) - (resolvida.partida.masmorra.expedicaoAtiva?.recursos.vida ?? 0))
  const naBolsa = saque.length ? ` Na bolsa: ${saque.join(', ')}.` : ''
  const ouvidas = contarMemoriasOuvidas(resolvida.partida.codice.idsDescobertos)
  const daPedra = !resolvida.memoria ? ''
    : ouvidas === MEMORIAS_DA_PEDRA.length ? ` A pedra lembrou o próprio nome: ${NOME_DA_PEDRA.nome}. ${NOME_DA_PEDRA.texto}`
      : ` Memória ${ouvidas} de ${MEMORIAS_DA_PEDRA.length}, guardada no Códice.`
  const mensagem = !resolvida.partida.masmorra.expedicaoAtiva
    ? 'Você perdeu a luta e o que achou na expedição. Seu trabalho voltou.'
    : ehSalaDoChefe(sala.id) && resolvida.resultadoDeCombate?.desfecho === 'vitoria'
      ? `${obterLugarDaMasmorra(mapa.id).chefe.nome} caiu. Retorne em segurança para assegurar a conclusão e os saques.`
      : resolvida.resultadoDeCombate ? `${sala.nome} resolvida · ${resolvida.resultadoDeCombate.xpConcedido} XP.${naBolsa || ' Saques encontrados permanecem em risco.'}`
        : resolvida.escolha ? `${resolvida.escolha.relato}${daPedra}${naBolsa}`
        : resolvida.memoria ? `A Pedra Sem Nome esquenta. ${resolvida.memoria.texto}${daPedra}${naBolsa}`
        : resolvida.compartimento ? `${FRASES_DO_COMPARTIMENTO[resolvida.compartimento]}${naBolsa}`
        : achado ? `${sala.nome}: ${achado.frase}`
          : sala.tipo === 'armadilha' ? (vidaPerdida > 0 ? `${sala.nome}: a travessia custou ${vidaPerdida} de Vida.` : `${sala.nome}: você passou ileso.`)
            : `${sala.nome} resolvida.${naBolsa}`
  const combate = resolvida.resultadoDeCombate
  const diario = combate && !resolvida.partida.masmorra.expedicaoAtiva
    ? escreverDiarioDaDerrota(resolvida.partida, combate, (sala.idDaDefinicaoDoInimigo && catalogoDaMasmorra.obterDefinicaoDeInimigo(sala.idDaDefinicaoDoInimigo)?.nome) || 'O inimigo') : null
  return { partida: proxima, mensagem, diario, ...(combate ? { combate } : {}),
    descoberta: { ponto: achado ? acoes.pontoVasculhado ?? null : null, texto: achado?.curto ?? saque[0] ?? null, bom: achado?.bom ?? saque.length > 0 } }
}
export const seguirCaminho = (id: string): AcaoDaMasmorra => (atual, agora) => {
  const mapa = mapaDaMasmorra(atual)
  const execucao = atual.masmorra.expedicaoAtiva
  const saidas = mapa.salas.find(sala => sala.id === execucao?.idDaSalaAtual)?.idsDasProximasSalas ?? []
  // O que a água fecha não era uma escolha daqui; só avisa quando ficou mesmo um caminho para trás.
  const haviaEscolha = mapa.salas.filter(sala => saidas.includes(sala.id) && aguaPermiteEntrar(execucao, sala)).length > 1
  return { partida: escolherCaminhoNaMasmorra(atual, mapa, id, agora), mensagem: haviaEscolha ? 'Caminho escolhido. O outro se fechou nesta expedição.' : '' }
}
export const terminarConversaComMira: AcaoDaMasmorra = (atual, agora) => ({ partida: concluirCenaDeMira(atual, agora), mensagem: '' })
export const decidirProtetor = (decisao: 'morto' | 'poupado'): AcaoDaMasmorra => (atual, agora) => ({
  partida: decidirDestinoDoProtetor(atual, decisao, agora), mensagem: decisao === 'poupado' ? 'Você poupa o protetor.' : 'Você mata o protetor. O indivíduo protegido foge.',
})
export const extrairExpedicao: AcaoDaMasmorra = (atual, agora) => {
  const partida = retomarTrabalhoAposRisco(extrairExpedicaoDaMasmorra(atual, agora), agora)
  const volta = lerVolta(atual, partida)
  return { partida, volta, mensagem: `${volta.concluiu ? `${volta.lugar} concluída!` : 'Você voltou em segurança.'} Seu trabalho voltou.` }
}
export const iniciarIncursao = (preset: PresetDeIncursao, semente: number): AcaoDaMasmorra => (atual, agora) => {
  if (!atual.masmorra.dunLiathFacilConquistado) throw new Error('Conclua Dún Liath Fácil antes de iniciar Incursão Automática.')
  return { partida: iniciarIncursaoAutomatica(atual, preset, atual.personagem.nivel, semente, agora), mensagem: 'Incursão Automática iniciada. Seu trabalho volta quando ela terminar ou for cancelada.' }
}
export const finalizarIncursao: AcaoDaMasmorra = (atual, agora) => {
  const encerrada = finalizarIncursaoAutomatica(atual, agora)
  const banco = descreverIdaAoBanco(lerVolta(atual, encerrada))
  return { partida: encerrada, mensagem: encerrada.masmorra.ultimaIncursaoAutomatica?.sucesso
    ? `Incursão concluída! A recompensa é sua.${banco ? ` ${banco}` : ''} Seu trabalho voltou.` : 'A incursão falhou, mas você não perdeu nada. Seu trabalho voltou.' }
}
export const cancelarIncursao: AcaoDaMasmorra = (atual, agora) => ({ partida: cancelarIncursaoAutomatica(atual, agora), mensagem: 'Incursão cancelada sem recompensas. Seu trabalho voltou.' })
