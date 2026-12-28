/**
 * @file Sorteio de peças, raridades e afixos e a bolsa provisória. Uso interno do domínio.
 */
import { CHANCE_DE_RARO_POR_ANIMO } from '../oficios/animo'
import type { RaridadeDoEquipamento } from '../personagem/equipamento'
import type { PartidaLocal } from '../personagem/personagem'
import type { SaqueDaMasmorra } from './lugaresDaMasmorra'
import {
  CHANCES_POR_DIFICULDADE,
  CHANCE_DO_SELO,
  type DesfechoDoCompartimento,
  type EquipamentoDaExpedicao,
  type ExpedicaoNaMasmorra,
  ID_DO_SELO_DE_DUN_LIATH,
  type PilhaDaExpedicao,
} from './tiposDaMasmorra'

const ALVOS_DOS_AFIXOS = ['vitalidade', 'mente', 'vigor', 'forca', 'destreza', 'inteligencia', 'fe', 'precisao', 'defesa'] as const

/** Quantos afixos a raridade traz (GDD §34) e o valor de cada um: atributo, precisão e defesa. */
const AFIXOS_DA_RARIDADE: Record<RaridadeDoEquipamento, { quantidade: number; atributo: number; precisao: number; defesa: number }> = {
  comum: { quantidade: 1, atributo: 1, precisao: 4, defesa: 2 },
  incomum: { quantidade: 2, atributo: 1, precisao: 4, defesa: 2 },
  raro: { quantidade: 3, atributo: 1, precisao: 4, defesa: 2 },
  epico: { quantidade: 4, atributo: 2, precisao: 8, defesa: 4 },
  lendario: { quantidade: 5, atributo: 3, precisao: 12, defesa: 6 },
  reliquia: { quantidade: 0, atributo: 0, precisao: 0, defesa: 0 },
}

/** Acumula um recurso na bolsa provisória sem concedê-lo ainda ao inventário seguro. */
export function adicionarPilha(pilhas: PilhaDaExpedicao[], idDaDefinicao: string, quantidade = 1) {
  const existente = pilhas.find((pilha) => pilha.idDaDefinicao === idDaDefinicao)
  if (!existente) return [...pilhas, { idDaDefinicao, quantidade }]

  return pilhas.map((pilha) =>
    pilha.idDaDefinicao === idDaDefinicao
      ? { ...pilha, quantidade: pilha.quantidade + quantidade }
      : pilha,
  )
}

/** O topo do sorteio pertence à dificuldade; o resto usa as faixas da sala, e o que sobrar delas é raro. */
function sortearRaridade(aleatorio: () => number, comum: number, incomum: number, { dificuldade, animoUsado = 0 }: Pick<ExpedicaoNaMasmorra, 'dificuldade' | 'animoUsado'>): RaridadeDoEquipamento {
  const { epico, lendario, raro: daDificuldade } = CHANCES_POR_DIFICULDADE[dificuldade]
  const raro = daDificuldade + animoUsado * CHANCE_DE_RARO_POR_ANIMO
  const valor = aleatorio()
  if (valor >= 1 - lendario) return 'lendario'
  if (valor >= 1 - lendario - epico) return 'epico'
  if (valor >= 1 - lendario - epico - raro) return 'raro'
  const naSala = valor / (1 - lendario - epico - raro)
  if (naSala < comum) return "comum"
  if (naSala < comum + incomum) return "incomum"
  return "raro"
}

/** Retira cada alvo do conjunto após o sorteio para não repeti-lo na mesma peça. */
function sortearAfixos(aleatorio: () => number, raridade: RaridadeDoEquipamento) {
  const { quantidade, ...valores } = AFIXOS_DA_RARIDADE[raridade]
  const conjuntoDeSorteio = [...ALVOS_DOS_AFIXOS]
  return Array.from({ length: quantidade }, () => {
    const alvo = conjuntoDeSorteio.splice(Math.floor(aleatorio() * conjuntoDeSorteio.length), 1)[0]!
    return `afixo.${alvo}-${alvo === 'precisao' || alvo === 'defesa' ? valores[alvo] : valores.atributo}`
  })
}

/** Escolhe uma definição do conjunto da sala e compõe raridade e afixos do saque provisório. */
export function sortearEquipamento(
  aleatorio: () => number,
  definicaoIds: readonly string[],
  raridadeLimiares: { comum: number; incomum: number },
  expedicao: Pick<ExpedicaoNaMasmorra, 'dificuldade' | 'animoUsado'>,
): EquipamentoDaExpedicao {
  const idDaDefinicao = definicaoIds[Math.floor(aleatorio() * definicaoIds.length)] ?? definicaoIds[0]
  if (!idDaDefinicao) throw new Error('Pool de equipamento vazio.')

  const raridade = sortearRaridade(aleatorio, raridadeLimiares.comum, raridadeLimiares.incomum, expedicao)
  return { idDaDefinicao, raridade, idsDosAfixos: sortearAfixos(aleatorio, raridade) }
}

/** Itens sempre entram; a peça depende do sorteio, feito só quando existe uma a sortear. */
export function guardarSaque(execucao: ExpedicaoNaMasmorra, { itens = [], peca }: SaqueDaMasmorra, aleatorio: () => number): ExpedicaoNaMasmorra {
  const bolsaDaExpedicao = itens.reduce((bolsa, item) => adicionarPilha(bolsa, item.idDaDefinicao, item.quantidade), execucao.bolsaDaExpedicao)
  const ganhou = peca !== undefined && aleatorio() < peca.chance
  return { ...execucao, bolsaDaExpedicao,
    equipamentosDaExpedicao: ganhou ? [...execucao.equipamentosDaExpedicao, sortearEquipamento(aleatorio, peca.ids, peca, execucao)] : execucao.equipamentosDaExpedicao }
}

/**
 * GDD §31: só na Impossível, com o Fragmento do Tratado achado na mesma expedição, o que obriga a
 * passar pela Ala Administrativa. O jogador tem no máximo um Selo.
 */
export function abrirCompartimento(partida: PartidaLocal, execucao: ExpedicaoNaMasmorra, aleatorio: () => number): DesfechoDoCompartimento {
  const pecas = [...partida.personagem.itensDeEquipamento, ...partida.personagem.banco.itensDeEquipamento]
  if (pecas.some(peca => peca.idDaDefinicao === ID_DO_SELO_DE_DUN_LIATH)) return 'ja-possui'
  if (execucao.dificuldade !== 'impossivel') return 'dificuldade'
  if (!execucao.fragmentoDoTratadoRecuperado) return 'sem-fragmento'
  return aleatorio() < CHANCE_DO_SELO ? 'selo' : 'vazio'
}
