/** @file Onde ficam portas, objetos e obstáculos de cada sala. É só apresentação: rotas e efeitos são do domínio. */
import { obterLugarDoInimigo, salaPermiteBusca, type DefinicaoDeSalaDaMasmorra, type IdDoEventoDaMasmorra, type NivelDaAgua } from '@paralaxe/dominio'
import type { Casa } from '@/terceiros/rot-js/buscaDeCaminho'

/** Medidas iguais às de ferramentas/arte/montarSpritesDaMasmorra.py. */
export const CASA = 16
export const COLUNAS = 15
export const LINHAS = 9
export const quadrosDosObjetos = {
  bauFechado: 0, bauAberto: 1, altar: 2, altarUsado: 3, estacas: [4, 5, 6, 7], barril: 8, estante: 9, bauDeCouro: 10, ossos: 11,
  vasculhado: 12, portaFechada: 13, portaAberta: 14, portaTrancada: 15, tocha: [16, 17, 18, 19], flecha: 20, magia: 21, guarda: 22, mira: 23,
} as const
export const LINHAS_DE_INIMIGOS: Record<string, number> = {
  'inimigo.crubach': 0, 'inimigo.tromghiallach': 1, 'inimigo.cosantoir': 2, 'inimigo.fairtheoir-fase1': 3, 'inimigo.fairtheoir-fase2': 4,
  'inimigo.baite': 0, 'inimigo.siocan': 1, 'inimigo.eascann': 2, 'inimigo.maor': 3, 'inimigo.clogaire-fase1': 4, 'inimigo.clogaire-fase2': 5,
}
/** Cada masmorra tem a sua folha; as linhas acima valem dentro dela. */
export type FolhaDeInimigos = 'inimigos' | 'inimigos-mosteiro'
export const obterFolhaDoInimigo = (id: string | null): FolhaDeInimigos => id && obterLugarDoInimigo(id).id === 'cill-bhaite' ? 'inimigos-mosteiro' : 'inimigos'
export const LINHA_DO_PROTETOR = 5

export type TemaDaSala = 'patio' | 'alojamento' | 'arquivo' | 'galeria' | 'arsenal' | 'capela' | 'bastiao'
  | 'claustro' | 'scriptorium' | 'cripta' | 'nave' | 'campanario'
const TEMAS: Record<string, TemaDaSala> = {
  'sala.entrada': 'patio', 'sala.patio': 'patio', 'sala.muralha': 'patio',
  'sala.alojamentos': 'alojamento', 'sala.sinaleiro': 'alojamento', 'sala.protetor': 'alojamento',
  'sala.administracao': 'arquivo', 'sala.tratado': 'arquivo', 'sala.estante-oculta': 'arquivo', 'sala.registroDeDados': 'arquivo',
  'sala.secreta.lacre': 'arquivo', 'sala.aposentos-oficial': 'alojamento', 'sala.procedural.arquivo-selado': 'arquivo',
  'sala.arsenal': 'arsenal', 'sala.recuperacao': 'capela',
  'sala.cosantoir': 'bastiao', 'sala.chefe-portao': 'bastiao', 'sala.fairtheoir': 'bastiao',
  'sala.mosteiro.portaria': 'claustro', 'sala.mosteiro.claustro': 'claustro', 'sala.mosteiro.passarela': 'claustro', 'sala.mosteiro.passadico': 'claustro', 'sala.mosteiro.lavatorio': 'claustro',
  'sala.mosteiro.refeitorio': 'scriptorium', 'sala.mosteiro.despensa': 'scriptorium', 'sala.mosteiro.copistas': 'scriptorium', 'sala.mosteiro.scriptorium': 'scriptorium', 'sala.mosteiro.enfermaria': 'nave',
  'sala.mosteiro.comportas': 'nave', 'sala.mosteiro.cripta': 'cripta', 'sala.mosteiro.ossario': 'cripta', 'sala.mosteiro.coro': 'nave', 'sala.mosteiro.barco': 'nave', 'sala.mosteiro.guardiao': 'nave',
  'sala.mosteiro.escada': 'campanario', 'sala.mosteiro.campanario': 'campanario',
}
export const TEMAS_DAS_SALAS: readonly TemaDaSala[] = ['patio', 'alojamento', 'arquivo', 'galeria', 'arsenal', 'capela', 'bastiao', 'claustro', 'scriptorium', 'cripta', 'nave', 'campanario']
export const obterTemaDaSala = (id: string): TemaDaSala => TEMAS[id] ?? 'galeria'

export type FocoDaSala = 'inimigo' | 'protetor' | 'bau' | 'altar' | 'armadilha' | 'evento' | null
/** Objeto no centro da sala que representa cada evento. */
const QUADRO_DO_EVENTO: Record<IdDoEventoDaMasmorra, number> = {
  barricada: quadrosDosObjetos.barril, deposito: quadrosDosObjetos.bauFechado, ferido: quadrosDosObjetos.altar,
  vozes: quadrosDosObjetos.estante, soldado: quadrosDosObjetos.ossos, suprimentos: quadrosDosObjetos.bauDeCouro,
  'partida-calma': quadrosDosObjetos.bauDeCouro, 'saida-as-pressas': quadrosDosObjetos.vasculhado,
  'porta-sem-insignia': quadrosDosObjetos.portaFechada, 'porta-reconhecida': quadrosDosObjetos.portaTrancada,
  // As comportas têm desenho próprio, fora da folha de objetos.
  'comporta-do-claustro': 0, 'comporta-da-nave': 0,
  'livros-ao-varal': quadrosDosObjetos.estante, 'mesa-de-dois': quadrosDosObjetos.bauDeCouro, 'marca-da-cheia': quadrosDosObjetos.ossos,
}

const SALAS_QUE_ALAGAM = new Set(['portaria', 'claustro', 'enfermaria', 'comportas', 'barco', 'passadico'].map(nome => `sala.mosteiro.${nome}`))
const SALAS_DE_COMPORTA = new Set(['sala.mosteiro.claustro', 'sala.mosteiro.comportas'])
/** A água cobre o piso? Diante de uma comporta ela está sempre alta, até alguém escolher. */
export const salaEstaAlagada = (idDaSala: string, agua: NivelDaAgua | undefined, resolvida: boolean) =>
  SALAS_QUE_ALAGAM.has(idDaSala) && (agua !== 'baixa' || SALAS_DE_COMPORTA.has(idDaSala) && !resolvida)
/** Nomes na mesma ordem dos pontos sorteados pelo domínio. */
export const PONTOS_DE_BUSCA = [
  { nome: 'Barril', quadro: quadrosDosObjetos.barril, casa: { x: 3, y: 4 } },
  { nome: 'Ossada', quadro: quadrosDosObjetos.ossos, casa: { x: 11, y: 3 } },
  { nome: 'Baú de couro', quadro: quadrosDosObjetos.bauDeCouro, casa: { x: 10, y: 6 } },
] as const

export interface DisposicaoDaSala {
  tema: TemaDaSala
  foco: FocoDaSala
  quadroDoEvento?: number
  /** O centro da sala é a roda que move a água. */
  comporta?: true
  portas: Array<{ id: string; x: number }>
  temBusca: boolean
}

export function disporSala(sala: DefinicaoDeSalaDaMasmorra): DisposicaoDaSala {
  const colunas = [[], [7], [4, 10], [4, 7, 10], [2, 5, 9, 12]][Math.min(4, sala.idsDasProximasSalas.length)]!
  return {
    tema: obterTemaDaSala(sala.id),
    ...(SALAS_DE_COMPORTA.has(sala.id) ? { comporta: true as const } : {}),
    ...(sala.idDoEvento ? { quadroDoEvento: QUADRO_DO_EVENTO[sala.idDoEvento] } : {}),
    foco: sala.idDoEvento ? 'evento' : sala.idDaDefinicaoDoInimigo ? 'inimigo' : sala.id === 'sala.protetor' && !sala.desocupada ? 'protetor'
      : sala.tipo === 'tesouro' || sala.tipo === 'secreta' ? 'bau'
        : sala.tipo === 'recuperacao' ? 'altar' : sala.tipo === 'armadilha' ? 'armadilha' : null,
    portas: sala.idsDasProximasSalas.map((id, indice) => ({ id, x: colunas[indice] ?? 7 })),
    temBusca: salaPermiteBusca(sala),
  }
}

/** Ponto da cena, em porcentagem, onde se toca para agir; os mesmos centros usados pelo palco. */
export function obterPontoDeToque({ portas }: DisposicaoDaSala, alvo: 'busca' | 'foco' | 'porta', idDaPorta?: string | null) {
  const { casa } = PONTOS_DE_BUSCA[0]
  const porta = portas.find(({ id }) => id === idDaPorta) ?? portas[0]
  const [x, y] = alvo === 'busca' ? [casa.x + 0.5, casa.y + 0.5] : alvo === 'foco' ? [7.5, 4.25] : [(porta?.x ?? 7) + 0.5, 1.25]
  return { x: x / COLUNAS * 100, y: y / LINHAS * 100 }
}

/** Casas onde o herói pisa: piso livre, sem cantos decorados, objetos nem estacas armadas. */
export function criarPassagem({ foco, temBusca }: DisposicaoDaSala, resolvida: boolean) {
  const bloqueadas = new Set(['1,2', '13,2', '1,7', '13,7'])
  if (temBusca) for (const { casa } of PONTOS_DE_BUSCA) bloqueadas.add(`${casa.x},${casa.y}`)
  if (foco && foco !== 'armadilha' && !(foco === 'inimigo' && resolvida)) bloqueadas.add('7,4')
  return (x: number, y: number) => x >= 1 && x <= COLUNAS - 2 && y >= 2 && y <= LINHAS - 2 && !bloqueadas.has(`${x},${y}`)
    && !(foco === 'armadilha' && !resolvida && (y === 4 || y === 5))
}

/** Casa livre mais próxima ao redor de um objeto, para o herói parar ao lado e não em cima dele. */
export function casaAoLado(alvo: Casa, de: Casa, passavel: (x: number, y: number) => boolean): Casa | null {
  return [[0, 1], [-1, 0], [1, 0], [0, -1]].map(([dx, dy]) => ({ x: alvo.x + dx!, y: alvo.y + dy! }))
    .filter(casa => passavel(casa.x, casa.y))
    .sort((a, b) => Math.abs(a.x - de.x) + Math.abs(a.y - de.y) - Math.abs(b.x - de.x) - Math.abs(b.y - de.y))[0] ?? null
}
