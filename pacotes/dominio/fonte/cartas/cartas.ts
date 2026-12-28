/**
 * @file Cartas dos ofícios e da luta: pacotes, coleção, níveis e efeitos.
 * Cartas repetidas sobem de nível. O sorteio só existe ao abrir o pacote; os efeitos são exatos, sem acaso:
 * a parte que não fecha um inteiro fica guardada e entra nas ações seguintes.
 */
import { obterBonusDaCidade } from '../cidade/legadoDaCidade'
import { IDS_DAS_PROFISSOES, type DefinicaoDeAtividadeOciosa, type IdDaProfissao } from '../oficios/ocioso'
import type { DefinicaoDeReceitaDeFabricacao } from '../oficios/fabricacao'
import type { PartidaLocal } from '../personagem/personagem'
import type { SobrasDaCarta } from './sobrasDasCartas'

export type RaridadeDaCarta = 'comum' | 'incomum'
/** Cada espaço aceita uma carta: um por ofício e um para a luta. */
export type EspacoDaCarta = IdDaProfissao | 'combate'
export const ESPACOS_DAS_CARTAS: readonly EspacoDaCarta[] = [...IDS_DAS_PROFISSOES, 'combate']

/**
 * Ofício: `xp`, `tempo`, `itens` (coleta em dobro) e `material` (produção que não gasta).
 * Luta: `dano`, `vida`, `protecao` (dano recebido) e `critico` valem sempre; `saque` e `licao` (XP), só nos caminhos.
 */
export type TipoDoEfeitoDaCarta = 'xp' | 'tempo' | 'itens' | 'material' | 'dano' | 'vida' | 'protecao' | 'critico' | 'saque' | 'licao'

/** Cópias somadas para chegar a cada nível. No último, a carta sai dos pacotes. */
export const COPIAS_POR_NIVEL = [1, 2, 4, 7] as const
export const NIVEL_MAXIMO_DA_CARTA = COPIAS_POR_NIVEL.length
const COPIAS_MAXIMAS = COPIAS_POR_NIVEL[COPIAS_POR_NIVEL.length - 1]!
export const CARTAS_POR_PACOTE = 3

export interface EfeitoDaCarta {
  tipo: TipoDoEfeitoDaCarta
  /** Percentual em cada nível da carta. */
  valores: readonly [number, number, number, number]
}

export interface DefinicaoDeCarta {
  id: string
  espaco: EspacoDaCarta
  nome: string
  raridade: RaridadeDaCarta
  descricao: string
  efeito: EfeitoDaCarta
}

/** Pacote escolhido no Quadro de Pedidos: só cartas de ofício ou só cartas de luta. */
export type TipoDoPacote = 'oficio' | 'luta'

export interface EstadoDeCartas {
  /** Todos os pacotes fechados, incluindo os de `pacotesEscolhidos`. */
  pacotesDisponiveis: number
  pacotesEscolhidos?: Record<TipoDoPacote, number>
  /** Sem uso desde que as repetidas sobem de nível; fica em zero para partidas antigas continuarem legíveis. */
  fragmentos: number
  idsDasCartasObtidas: string[]
  /** Ausente só em partidas anteriores aos níveis; `atualizarColecaoDeCartas` preenche. */
  copiasPorCarta?: Record<string, number>
  cartasEquipadasPorProfissao: Partial<Record<EspacoDaCarta, string>>
  sobrasPorEspaco?: Partial<Record<EspacoDaCarta, SobrasDaCarta>>
  marcosDePacoteConcedidos: string[]
}

export interface CartaRevelada {
  carta: DefinicaoDeCarta
  copias: number
  nivelAnterior: number
  nivel: number
}
export interface ResultadoDaAberturaDePacote {
  partida: PartidaLocal
  reveladas: CartaRevelada[]
}

export function criarEstadoInicialDeCartas(): EstadoDeCartas {
  return {
    pacotesDisponiveis: 1,
    fragmentos: 0,
    idsDasCartasObtidas: [],
    copiasPorCarta: {},
    cartasEquipadasPorProfissao: {},
    marcosDePacoteConcedidos: [],
  }
}

function validarHorario(agora: string) {
  if (!Number.isFinite(Date.parse(agora))) throw new Error('Horário inválido para alterar as cartas.')
}

function criarGeradorDeCartas(semente: number) {
  if (!Number.isSafeInteger(semente) || semente < 0 || semente > 0xffffffff) {
    throw new Error('A semente do pacote precisa ser um inteiro sem sinal de 32 bits.')
  }
  let estado = semente || 0x9e3779b9
  return () => {
    estado ^= estado << 13
    estado ^= estado >>> 17
    estado ^= estado << 5
    return (estado >>> 0) / 0x100000000
  }
}

export function obterCopiasDaCarta({ cartas }: Pick<PartidaLocal, 'cartas'>, idDaCarta: string): number {
  if (!cartas.idsDasCartasObtidas.includes(idDaCarta)) return 0
  return cartas.copiasPorCarta && Object.hasOwn(cartas.copiasPorCarta, idDaCarta) ? cartas.copiasPorCarta[idDaCarta]! : 1
}

function converterCopiasEmNivel(copias: number) {
  return COPIAS_POR_NIVEL.filter(exigidas => copias >= exigidas).length
}

/** Zero enquanto a carta não foi descoberta. */
export function obterNivelDaCarta(partida: Pick<PartidaLocal, 'cartas'>, idDaCarta: string): number {
  return converterCopiasEmNivel(obterCopiasDaCarta(partida, idDaCarta))
}

/** Cópias que faltam para o próximo nível; nulo no nível máximo. */
export function obterCopiasParaProximoNivel(copias: number): number | null {
  const proximo = COPIAS_POR_NIVEL.find(exigidas => copias < exigidas)
  return proximo === undefined ? null : proximo - copias
}

/**
 * Leva a coleção das partidas antigas aos níveis: cada carta descoberta vale uma cópia, os fragmentos viram pacotes
 * (arredondando a favor de quem joga) e voltam os pacotes trocados por moedas quando repetir carta não servia para nada.
 */
export function atualizarColecaoDeCartas(cartas: EstadoDeCartas): EstadoDeCartas {
  if (cartas.copiasPorCarta) return cartas
  const recebidos = 1 + cartas.marcosDePacoteConcedidos.length
  const cartasSemDestino = CARTAS_POR_PACOTE * (recebidos - cartas.pacotesDisponiveis) - cartas.fragmentos - cartas.idsDasCartasObtidas.length
  const trocados = Math.max(0, Math.floor(cartasSemDestino / CARTAS_POR_PACOTE))
  return {
    ...cartas,
    pacotesDisponiveis: cartas.pacotesDisponiveis + Math.ceil(cartas.fragmentos / CARTAS_POR_PACOTE) + trocados,
    fragmentos: 0,
    copiasPorCarta: Object.fromEntries(cartas.idsDasCartasObtidas.map(id => [id, 1])),
  }
}

/** Sorteio ponderado: comum pesa 4, incomum pesa 1. */
function sortearCarta(candidatas: readonly DefinicaoDeCarta[], sorteio: () => number) {
  const peso = ({ raridade }: DefinicaoDeCarta) => raridade === 'incomum' ? 1 : 4
  let ponto = sorteio() * candidatas.reduce((total, carta) => total + peso(carta), 0)
  return candidatas.find(carta => (ponto -= peso(carta)) < 0) ?? candidatas.at(-1)!
}

/** Os pacotes escolhidos saem primeiro; null é o pacote comum, com cartas de todos os tipos. */
export function obterTipoDoProximoPacote({ cartas }: Pick<PartidaLocal, 'cartas'>): TipoDoPacote | null {
  return (['luta', 'oficio'] as const).find(tipo => (cartas.pacotesEscolhidos?.[tipo] ?? 0) > 0) ?? null
}

/**
 * Revela três cartas que ainda podem subir de nível, diferentes entre si enquanto houver escolha.
 * No primeiro pacote, a primeira carta é do espaço indicado, para já servir ao trabalho de quem começa.
 */
export function abrirPacoteDeCartas(
  partida: PartidaLocal,
  catalogo: readonly DefinicaoDeCarta[],
  semente: number,
  agora: string,
  espacoDoPrimeiroPacote?: EspacoDaCarta,
): ResultadoDaAberturaDePacote {
  validarHorario(agora)
  const cartas = atualizarColecaoDeCartas(partida.cartas)
  if (cartas.pacotesDisponiveis < 1) throw new Error('Você não possui pacotes de cartas.')
  const ordenadas = [...catalogo].sort((a, b) => a.id.localeCompare(b.id))
  if (new Set(ordenadas.map(carta => carta.id)).size !== ordenadas.length) throw new Error('O catálogo não pode repetir IDs de carta.')
  if (ordenadas.some(carta => !carta.id || !['comum', 'incomum'].includes(carta.raridade))) {
    throw new Error('O catálogo contém carta sem identidade ou raridade válida.')
  }

  const sorteio = criarGeradorDeCartas(semente)
  const tipo = obterTipoDoProximoPacote({ cartas })
  const copias = new Map(ordenadas.map(({ id }) => [id, obterCopiasDaCarta({ cartas }, id)]))
  const reveladas: CartaRevelada[] = []
  for (let indice = 0; indice < CARTAS_POR_PACOTE; indice += 1) {
    const abertas = ordenadas.filter(({ id }) => copias.get(id)! < COPIAS_MAXIMAS)
    if (abertas.length === 0) break
    // Se as cartas do tipo escolhido acabarem, o pacote completa com as outras.
    const doTipo = tipo ? abertas.filter(({ espaco }) => (espaco === 'combate') === (tipo === 'luta')) : abertas
    const diferentes = (doTipo.length > 0 ? doTipo : abertas).filter(({ id }) => !reveladas.some(({ carta }) => carta.id === id))
    const garantidas = !tipo && indice === 0 && cartas.idsDasCartasObtidas.length === 0
      ? abertas.filter(({ espaco }) => espaco === espacoDoPrimeiroPacote) : []
    const carta = sortearCarta([garantidas, diferentes, doTipo].find(lista => lista.length > 0) ?? abertas, sorteio)
    const anteriores = copias.get(carta.id)!
    copias.set(carta.id, anteriores + 1)
    reveladas.push({
      carta, copias: anteriores + 1,
      nivelAnterior: converterCopiasEmNivel(anteriores), nivel: converterCopiasEmNivel(anteriores + 1),
    })
  }
  if (reveladas.length === 0) throw new Error('Todas as suas cartas já estão no nível máximo.')

  return {
    partida: {
      ...partida,
      atualizadoEm: agora,
      cartas: {
        ...cartas,
        pacotesDisponiveis: cartas.pacotesDisponiveis - 1,
        ...(tipo ? { pacotesEscolhidos: { ...cartas.pacotesEscolhidos!, [tipo]: cartas.pacotesEscolhidos![tipo] - 1 } } : {}),
        idsDasCartasObtidas: [...new Set([...cartas.idsDasCartasObtidas, ...reveladas.map(({ carta }) => carta.id)])].sort(),
        copiasPorCarta: { ...cartas.copiasPorCarta, ...Object.fromEntries(reveladas.map(({ carta }) => [carta.id, copias.get(carta.id)!])) },
      },
    },
    reveladas,
  }
}

/** Moedas por pacote que sobra quando todas as cartas chegaram ao nível máximo. */
export const MOEDAS_POR_PACOTE_EXCEDENTE = 25

export function colecaoEstaNoMaximo(partida: Pick<PartidaLocal, 'cartas'>, catalogo: readonly DefinicaoDeCarta[]) {
  return catalogo.length > 0 && catalogo.every(({ id }) => obterNivelDaCarta(partida, id) >= NIVEL_MAXIMO_DA_CARTA)
}

/** Troca todos os pacotes por moedas em uma única alteração. Antes do nível máximo, abrir vale mais. */
export function trocarPacotesExcedentesPorMoedas(
  partida: PartidaLocal, catalogo: readonly DefinicaoDeCarta[], agora: string,
): PartidaLocal {
  validarHorario(agora)
  if (!colecaoEstaNoMaximo(partida, catalogo)) throw new Error('Leve todas as cartas ao nível máximo antes de trocar pacotes por moedas.')
  const pacotes = partida.cartas.pacotesDisponiveis
  if (pacotes < 1) throw new Error('Você não possui pacotes para trocar.')
  return {
    ...partida,
    atualizadoEm: agora,
    personagem: { ...partida.personagem, ouro: partida.personagem.ouro + pacotes * MOEDAS_POR_PACOTE_EXCEDENTE },
    cartas: { ...partida.cartas, pacotesDisponiveis: 0, ...(partida.cartas.pacotesEscolhidos ? { pacotesEscolhidos: { oficio: 0, luta: 0 } } : {}) },
  }
}

/** Equipa no máximo uma carta por espaço; null remove a carta atual. */
export function equiparCarta(
  partida: PartidaLocal,
  espaco: EspacoDaCarta,
  idDaCarta: string | null,
  catalogo: readonly DefinicaoDeCarta[],
  agora: string,
): PartidaLocal {
  validarHorario(agora)
  const equipadas = { ...partida.cartas.cartasEquipadasPorProfissao }
  if (idDaCarta === null) {
    delete equipadas[espaco]
  } else {
    if (catalogo.find(({ id }) => id === idDaCarta)?.espaco !== espaco) throw new Error('Essa carta não serve nesse espaço.')
    if (!partida.cartas.idsDasCartasObtidas.includes(idDaCarta)) throw new Error('Você ainda não descobriu essa carta.')
    equipadas[espaco] = idDaCarta
  }
  return {
    ...partida,
    atualizadoEm: agora,
    cartas: { ...partida.cartas, cartasEquipadasPorProfissao: equipadas },
  }
}

/** Percentual do efeito no nível atual; antes de descobrir, mostra o do primeiro nível. */
export function obterValorDaCarta({ efeito }: DefinicaoDeCarta, nivel: number): number {
  return efeito.valores[Math.min(NIVEL_MAXIMO_DA_CARTA, Math.max(1, nivel)) - 1]!
}

export interface CartaEquipada { carta: DefinicaoDeCarta; nivel: number; valor: number }

/** Recebe a busca por ID, para o motor de luta não conhecer o catálogo inteiro. */
export function obterCartaEquipada(
  partida: Pick<PartidaLocal, 'cartas'>, espaco: EspacoDaCarta, buscar: (id: string) => DefinicaoDeCarta | null | undefined,
): CartaEquipada | null {
  const id = partida.cartas.cartasEquipadasPorProfissao[espaco]
  const nivel = id ? obterNivelDaCarta(partida, id) : 0
  const carta = id && nivel > 0 ? buscar(id) : null
  return carta && carta.espaco === espaco ? { carta, nivel, valor: obterValorDaCarta(carta, nivel) } : null
}

/** Valor do efeito equipado quando ele é do tipo pedido; senão, zero. */
function obterEfeitoEquipado(partida: PartidaLocal, espaco: EspacoDaCarta, catalogo: readonly DefinicaoDeCarta[]) {
  const equipada = obterCartaEquipada(partida, espaco, id => catalogo.find(carta => carta.id === id))
  return (tipo: TipoDoEfeitoDaCarta) => equipada?.carta.efeito.tipo === tipo ? equipada.valor : 0
}

export interface BonusNosCaminhos { saquePercentual: number; xpPercentual: number }
export function obterBonusNosCaminhos(partida: PartidaLocal, catalogo: readonly DefinicaoDeCarta[]): BonusNosCaminhos {
  const efeito = obterEfeitoEquipado(partida, 'combate', catalogo)
  return { saquePercentual: efeito('saque'), xpPercentual: efeito('licao') }
}

/** Obras da praça aceleram todo ofício; as do ferreiro, só Metalurgia e Forja. */
function obterReducaoDeTempoDaCidade(partida: PartidaLocal, profissao: IdDaProfissao) {
  const bonus = obterBonusDaCidade(partida)
  return bonus.reducaoDeTempoPercentual +
    (profissao === 'metalurgia' || profissao === 'forja' ? bonus.reducaoDeTempoDoFerreiroPercentual : 0)
}

/** Aplica a carta e as obras da cidade sem alterar os catálogos originais. XP, itens e material são somados pelo motor. */
export function aplicarCartaNaAtividade(
  partida: PartidaLocal,
  atividade: DefinicaoDeAtividadeOciosa,
  catalogo: readonly DefinicaoDeCarta[],
): DefinicaoDeAtividadeOciosa {
  const efeito = obterEfeitoEquipado(partida, atividade.idDaProfissao, catalogo)
  const reducao = efeito('tempo') + obterReducaoDeTempoDaCidade(partida, atividade.idDaProfissao)
  const [xpPercentual, itensPercentual] = [efeito('xp'), efeito('itens')]
  if (!reducao && !xpPercentual && !itensPercentual) return atividade
  return {
    ...atividade,
    segundosPorAcao: Math.max(1, atividade.segundosPorAcao * (100 - reducao) / 100),
    bonusDaCarta: { xpPercentual, itensPercentual },
  }
}

export function aplicarCartaNaReceita(
  partida: PartidaLocal,
  receita: DefinicaoDeReceitaDeFabricacao,
  catalogo: readonly DefinicaoDeCarta[],
): DefinicaoDeReceitaDeFabricacao {
  const efeito = obterEfeitoEquipado(partida, receita.idDaProfissao, catalogo)
  const reducao = efeito('tempo') + obterReducaoDeTempoDaCidade(partida, receita.idDaProfissao)
  const [xpPercentual, materialPercentual] = [efeito('xp'), efeito('material')]
  if (!reducao && !xpPercentual && !materialPercentual) return receita
  return {
    ...receita,
    segundosPorAcao: Math.max(1, receita.segundosPorAcao * (100 - reducao) / 100),
    bonusDaCarta: { xpPercentual, materialPercentual },
  }
}
