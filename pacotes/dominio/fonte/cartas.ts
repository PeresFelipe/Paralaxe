/**
 * @file Coleção de cartas complementares às sete profissões.
 * A abertura é determinística e os efeitos alteram somente velocidade e XP do trabalho da profissão.
 */
import { obterBonusDaCidade } from './legadoDaCidade'
import { IDS_DAS_PROFISSOES, type DefinicaoDeAtividadeOciosa, type IdDaProfissao } from './ocioso'
import type { DefinicaoDeReceitaDeFabricacao } from './fabricacao'
import type { PartidaLocal } from './personagem'

export type RaridadeDaCarta = 'comum' | 'incomum'

export interface EfeitoDaCarta {
  bonusXpPercentual: number
  reducaoDeTempoPercentual: number
}

export interface DefinicaoDeCartaDaProfissao {
  id: string
  idDaProfissao: IdDaProfissao
  nome: string
  raridade: RaridadeDaCarta
  descricao: string
  efeito: EfeitoDaCarta
}

export interface EstadoDeCartas {
  pacotesDisponiveis: number
  fragmentos: number
  idsDasCartasObtidas: string[]
  cartasEquipadasPorProfissao: Partial<Record<IdDaProfissao, string>>
  marcosDePacoteConcedidos: string[]
}

export interface ResultadoDaAberturaDePacote {
  partida: PartidaLocal
  cartasReveladas: DefinicaoDeCartaDaProfissao[]
  cartasNovas: DefinicaoDeCartaDaProfissao[]
  fragmentosRecebidos: number
}

export function criarEstadoInicialDeCartas(): EstadoDeCartas {
  return {
    pacotesDisponiveis: 1,
    fragmentos: 0,
    idsDasCartasObtidas: [],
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

/** Abre três cartas sem repetição no mesmo pacote; duplicatas viram fragmentos de criação. */
export function abrirPacoteDeCartas(
  partida: PartidaLocal,
  catalogo: readonly DefinicaoDeCartaDaProfissao[],
  semente: number,
  agora: string,
): ResultadoDaAberturaDePacote {
  validarHorario(agora)
  if (partida.cartas.pacotesDisponiveis < 1) throw new Error('Você não possui pacotes de cartas.')
  if (catalogo.length < 3) throw new Error('O catálogo precisa oferecer ao menos três cartas.')

  const sorteio = criarGeradorDeCartas(semente)
  const restantes = [...catalogo].sort((a, b) => a.id.localeCompare(b.id))
  if (new Set(restantes.map(carta => carta.id)).size !== restantes.length) {
    throw new Error('O catálogo não pode repetir IDs de carta.')
  }
  if (restantes.some(carta => !carta.id || !['comum', 'incomum'].includes(carta.raridade))) {
    throw new Error('O catálogo contém carta sem identidade ou raridade válida.')
  }
  const reveladas: DefinicaoDeCartaDaProfissao[] = []
  // Pesos de raridade: comum 4, incomum 1. Sorteio ponderado sem reposição evita
  // duplicatas na mesma abertura e mantém as três cartas como escolha/revelação.
  const pesoDaRaridade = (carta: DefinicaoDeCartaDaProfissao) => carta.raridade === 'incomum' ? 1 : 4
  for (let indice = 0; indice < 3; indice += 1) {
    const pesoTotal = restantes.reduce((total, carta) => total + pesoDaRaridade(carta), 0)
    let sorteioPonderado = sorteio() * pesoTotal
    let posicao = restantes.length - 1
    for (let candidato = 0; candidato < restantes.length; candidato += 1) {
      sorteioPonderado -= pesoDaRaridade(restantes[candidato]!)
      if (sorteioPonderado < 0) { posicao = candidato; break }
    }
    const carta = restantes.splice(posicao, 1)[0]
    if (carta) reveladas.push(carta)
  }

  const obtidas = new Set(partida.cartas.idsDasCartasObtidas)
  const novas: DefinicaoDeCartaDaProfissao[] = []
  let duplicadas = 0
  for (const carta of reveladas) {
    if (obtidas.has(carta.id)) duplicadas += 1
    else {
      obtidas.add(carta.id)
      novas.push(carta)
    }
  }

  return {
    partida: {
      ...partida,
      atualizadoEm: agora,
      cartas: {
        ...partida.cartas,
        pacotesDisponiveis: partida.cartas.pacotesDisponiveis - 1,
        fragmentos: partida.cartas.fragmentos + duplicadas,
        idsDasCartasObtidas: [...obtidas].sort(),
      },
    },
    cartasReveladas: reveladas,
    cartasNovas: novas,
    fragmentosRecebidos: duplicadas,
  }
}

/** Três duplicatas podem ser recicladas em um pacote, sem gastar ouro nem itens do jogo. */
export function converterFragmentosEmPacote(partida: PartidaLocal, agora: string): PartidaLocal {
  validarHorario(agora)
  if (partida.cartas.fragmentos < 3) throw new Error('São necessários três fragmentos para montar um pacote.')
  return {
    ...partida,
    atualizadoEm: agora,
    cartas: {
      ...partida.cartas,
      fragmentos: partida.cartas.fragmentos - 3,
      pacotesDisponiveis: partida.cartas.pacotesDisponiveis + 1,
    },
  }
}

/** Moedas por pacote que sobra quando a coleção já está completa. */
export const MOEDAS_POR_PACOTE_EXCEDENTE = 25

/**
 * Pacotes que ainda podem virar moedas: só existem com a coleção completa, porque antes disso
 * abrir vale mais. Cada três fragmentos contam como um pacote; a sobra continua guardada.
 */
export function obterPacotesExcedentes(partida: PartidaLocal, catalogo: readonly DefinicaoDeCartaDaProfissao[]) {
  const obtidas = new Set(partida.cartas.idsDasCartasObtidas)
  if (catalogo.length === 0 || catalogo.some(carta => !obtidas.has(carta.id))) return 0
  return partida.cartas.pacotesDisponiveis + Math.floor(partida.cartas.fragmentos / 3)
}

/** Troca todos os pacotes excedentes por moedas em uma única alteração. */
export function trocarPacotesExcedentesPorMoedas(
  partida: PartidaLocal, catalogo: readonly DefinicaoDeCartaDaProfissao[], agora: string,
): PartidaLocal {
  validarHorario(agora)
  const pacotes = obterPacotesExcedentes(partida, catalogo)
  if (pacotes < 1) throw new Error('Complete a coleção antes de trocar pacotes por moedas.')
  return {
    ...partida,
    atualizadoEm: agora,
    personagem: { ...partida.personagem, ouro: partida.personagem.ouro + pacotes * MOEDAS_POR_PACOTE_EXCEDENTE },
    cartas: { ...partida.cartas, pacotesDisponiveis: 0, fragmentos: partida.cartas.fragmentos % 3 },
  }
}

/** Equipa no máximo uma carta por profissão; null remove a carta atualmente equipada. */
export function equiparCartaDaProfissao(
  partida: PartidaLocal,
  profissao: IdDaProfissao,
  idDaCarta: string | null,
  catalogo: readonly DefinicaoDeCartaDaProfissao[],
  agora: string,
): PartidaLocal {
  validarHorario(agora)
  const equipadas = { ...partida.cartas.cartasEquipadasPorProfissao }
  if (idDaCarta === null) {
    delete equipadas[profissao]
  } else {
    const carta = catalogo.find(item => item.id === idDaCarta)
    if (!carta || carta.idDaProfissao !== profissao) throw new Error('Essa carta não pertence à profissão selecionada.')
    if (!partida.cartas.idsDasCartasObtidas.includes(idDaCarta)) throw new Error('Você ainda não descobriu essa carta.')
    equipadas[profissao] = idDaCarta
  }
  return {
    ...partida,
    atualizadoEm: agora,
    cartas: { ...partida.cartas, cartasEquipadasPorProfissao: equipadas },
  }
}

function obterCartaEquipada(
  partida: PartidaLocal,
  profissao: IdDaProfissao,
  catalogo: readonly DefinicaoDeCartaDaProfissao[],
) {
  const id = partida.cartas.cartasEquipadasPorProfissao[profissao]
  if (!id || !partida.cartas.idsDasCartasObtidas.includes(id)) return null
  return catalogo.find(carta => carta.id === id && carta.idDaProfissao === profissao) ?? null
}

/** Obras da praça aceleram todo ofício; as do ferreiro, só Metalurgia e Forja. */
function obterReducaoDeTempoDaCidade(partida: PartidaLocal, profissao: IdDaProfissao) {
  const bonus = obterBonusDaCidade(partida)
  return bonus.reducaoDeTempoPercentual +
    (profissao === 'metalurgia' || profissao === 'forja' ? bonus.reducaoDeTempoDoFerreiroPercentual : 0)
}

/** Aplica a carta e as obras da cidade sem alterar os catálogos originais. */
export function aplicarCartaNaAtividade(
  partida: PartidaLocal,
  atividade: DefinicaoDeAtividadeOciosa,
  catalogo: readonly DefinicaoDeCartaDaProfissao[],
): DefinicaoDeAtividadeOciosa {
  const efeito = obterCartaEquipada(partida, atividade.idDaProfissao, catalogo)?.efeito
  const reducaoDaCidade = obterReducaoDeTempoDaCidade(partida, atividade.idDaProfissao)
  if (!efeito && !reducaoDaCidade) return atividade
  return {
    ...atividade,
    xpDeProfissaoPorAcao: Math.max(1, Math.ceil(atividade.xpDeProfissaoPorAcao * (100 + (efeito?.bonusXpPercentual ?? 0)) / 100)),
    segundosPorAcao: Math.max(1, atividade.segundosPorAcao * (100 - (efeito?.reducaoDeTempoPercentual ?? 0) - reducaoDaCidade) / 100),
  }
}

export function aplicarCartaNaReceita(
  partida: PartidaLocal,
  receita: DefinicaoDeReceitaDeFabricacao,
  catalogo: readonly DefinicaoDeCartaDaProfissao[],
): DefinicaoDeReceitaDeFabricacao {
  const efeito = obterCartaEquipada(partida, receita.idDaProfissao, catalogo)?.efeito
  const reducaoDaCidade = obterReducaoDeTempoDaCidade(partida, receita.idDaProfissao)
  if (!efeito && !reducaoDaCidade) return receita
  return {
    ...receita,
    xpDeProfissaoPorAcao: Math.max(1, Math.ceil(receita.xpDeProfissaoPorAcao * (100 + (efeito?.bonusXpPercentual ?? 0)) / 100)),
    segundosPorAcao: Math.max(1, receita.segundosPorAcao * (100 - (efeito?.reducaoDeTempoPercentual ?? 0) - reducaoDaCidade) / 100),
  }
}

/** Concede um pacote uma única vez a cada dez níveis permanentes alcançados em cada profissão. */
export function concederPacotesPorMarcosDeProfissao(_antes: PartidaLocal, depois: PartidaLocal): PartidaLocal {
  const marcos = new Set(depois.cartas.marcosDePacoteConcedidos)
  const novosMarcos: string[] = []
  // Recompensa marcos ainda não registrados também em saves antigos que já carregam nível alto.
  // O conjunto persistido impede que a verificação retroativa duplique pacotes.
  for (const profissao of IDS_DAS_PROFISSOES) {
    const nivelAtual = depois.profissoes[profissao]?.nivel ?? 1
    for (let nivel = 10; nivel <= 90; nivel += 10) {
      const idMarco = profissao + ':' + nivel
      if (nivelAtual >= nivel && !marcos.has(idMarco)) {
        marcos.add(idMarco)
        novosMarcos.push(idMarco)
      }
    }
  }
  if (novosMarcos.length === 0) return depois
  return {
    ...depois,
    cartas: {
      ...depois.cartas,
      pacotesDisponiveis: depois.cartas.pacotesDisponiveis + novosMarcos.length,
      marcosDePacoteConcedidos: [...marcos].sort(),
    },
  }
}
