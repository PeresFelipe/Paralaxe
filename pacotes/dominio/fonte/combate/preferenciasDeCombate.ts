/**
 * @file O que o jogador decide antes da luta: consumíveis, estilo e técnicas ativas.
 */
import type { PartidaLocal } from '../personagem/personagem'
import type { CondicaoDefensiva, EspacoDeConsumivelDeCombate, EstiloDeCombate, RecursoDoLimiarDeCombate } from './tiposDeCombate'

/** Cria os dois espaços vazios; o uso automático só passa a existir após configuração explícita. */
export function criarEspacosPadraoDeConsumiveis(): [EspacoDeConsumivelDeCombate, EspacoDeConsumivelDeCombate] {
  return [
    { idDaDefinicao: null, recursoDeUsoAutomatico: null, porcentagemDoLimiarDeUsoAutomatico: null },
    { idDaDefinicao: null, recursoDeUsoAutomatico: null, porcentagemDoLimiarDeUsoAutomatico: null },
  ]
}

/** Valida o limiar percentual e atualiza só o espaço escolhido; remover o item limpa sua automação. */
export function configurarEspacoDeConsumivelDeCombate(
  partida: PartidaLocal,
  espacoIndice: 0 | 1,
  idDaDefinicao: string | null,
  recursoDeUsoAutomatico: RecursoDoLimiarDeCombate | null,
  porcentagemDoLimiarDeUsoAutomatico: number | null,
  agora: string,
): PartidaLocal {
  if (porcentagemDoLimiarDeUsoAutomatico !== null) {
    if (porcentagemDoLimiarDeUsoAutomatico < 1 || porcentagemDoLimiarDeUsoAutomatico > 100) {
      throw new Error('Threshold automático precisa estar entre 1% e 100%.')
    }
    if (!recursoDeUsoAutomatico) throw new Error("Escolha o recurso do limiar automático.")
  }

  const espacos: [EspacoDeConsumivelDeCombate, EspacoDeConsumivelDeCombate] = [
    { ...partida.combate.preferencias.espacosDeConsumiveis[0] },
    { ...partida.combate.preferencias.espacosDeConsumiveis[1] },
  ]
  espacos[espacoIndice] = {
    idDaDefinicao,
    recursoDeUsoAutomatico: idDaDefinicao ? recursoDeUsoAutomatico : null,
    porcentagemDoLimiarDeUsoAutomatico: idDaDefinicao ? porcentagemDoLimiarDeUsoAutomatico : null,
  }

  return {
    ...partida,
    atualizadoEm: agora,
    combate: { ...partida.combate, preferencias: { ...partida.combate.preferencias, espacosDeConsumiveis: espacos } },
  }
}

/** Define o que o herói tenta primeiro e com quanta Vida ele passa a usar as técnicas defensivas. */
export function configurarEstiloDeCombate(
  partida: PartidaLocal,
  estilo: EstiloDeCombate,
  porcentagemDoLimiarDeVidaDefensiva: number,
  agora: string,
): PartidaLocal {
  if (!Number.isFinite(porcentagemDoLimiarDeVidaDefensiva) || porcentagemDoLimiarDeVidaDefensiva < 1 || porcentagemDoLimiarDeVidaDefensiva > 100) {
    throw new Error('O limite de Vida precisa estar entre 1% e 100%.')
  }
  return {
    ...partida,
    atualizadoEm: agora,
    combate: { ...partida.combate, preferencias: { ...partida.combate.preferencias, estilo, porcentagemDoLimiarDeVidaDefensiva } },
  }
}

/** Define quando uma técnica defensiva entra; nulo devolve a decisão ao padrão da técnica ou do estilo. */
export function configurarCondicaoDefensiva(partida: PartidaLocal, idDaTecnica: string, condicao: CondicaoDefensiva | null, agora: string): PartidaLocal {
  if (!partida.personagem.idsDasHabilidadesConhecidas.includes(idDaTecnica)) throw new Error('Essa técnica ainda não foi aprendida.')
  if (condicao && !(condicao.porcentagem >= 1 && condicao.porcentagem <= 100)) throw new Error('O limite precisa estar entre 1% e 100%.')
  const { [idDaTecnica]: _, ...outras } = partida.combate.preferencias.condicoesDefensivas ?? {}
  return {
    ...partida,
    atualizadoEm: agora,
    combate: { ...partida.combate, preferencias: { ...partida.combate.preferencias, condicoesDefensivas: condicao ? { ...outras, [idDaTecnica]: { ...condicao } } : outras } },
  }
}

/** Une o conhecimento sem duplicatas e usa os quatro primeiros IDs recebidos como ordem de habilidades ativas. */
export function ensinarEEquiparHabilidadesDeCombate(
  partida: PartidaLocal,
  habilidadeIds: readonly string[],
  agora: string,
): PartidaLocal {
  const unico = [...new Set([...partida.personagem.idsDasHabilidadesConhecidas, ...habilidadeIds])]
  const ativo: [string | null, string | null, string | null, string | null] = [
    habilidadeIds[0] ?? null,
    habilidadeIds[1] ?? null,
    habilidadeIds[2] ?? null,
    habilidadeIds[3] ?? null,
  ]

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      idsDasHabilidadesConhecidas: unico,
      espacosDeHabilidadesAtivas: ativo,
    },
  }
}

/** Troca ordem e uso das técnicas já aprendidas. A posição é a prioridade no combate; nenhum espaço repete técnica. */
export function configurarHabilidadesAtivas(
  partida: PartidaLocal,
  espacos: PartidaLocal['personagem']['espacosDeHabilidadesAtivas'],
  agora: string,
): PartidaLocal {
  const usadas = espacos.filter((id): id is string => id !== null)
  if (espacos.length !== 4) throw new Error('O personagem usa exatamente quatro espaços de técnica.')
  if (new Set(usadas).size !== usadas.length) throw new Error('A mesma técnica não pode ocupar dois espaços.')
  if (usadas.some(id => !partida.personagem.idsDasHabilidadesConhecidas.includes(id))) throw new Error('Essa técnica ainda não foi aprendida.')
  return { ...partida, atualizadoEm: agora, personagem: { ...partida.personagem, espacosDeHabilidadesAtivas: [...espacos] } }
}
