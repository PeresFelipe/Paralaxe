/**
 * @file Variação reproduzível de Cill Bháite depois da primeira vitória.
 * Salas, comportas e rotas são sempre as mesmas; mudam os inimigos comuns, a armadilha e um dos encontros.
 */
import { criarGeradorAleatorio } from '../mundo/sorteio'
import { EVENTOS_DO_MOSTEIRO } from './eventosDoMosteiro'
import { salaPermiteBusca } from './interacoesDaMasmorra'
import type { DefinicaoDeMasmorra } from './tiposDaMasmorra'

const COMUNS = ['inimigo.baite', 'inimigo.siocan', 'inimigo.eascann'] as const
const ARMADILHAS = [
  { nome: 'Passarela Podre', descricao: 'As tábuas da galeria incharam com a água. Algumas cedem, outras só parecem firmes.' },
  { nome: 'Galeria dos Vitrais', descricao: 'Cacos de vitral cobrem o piso inclinado. A água pinga e o chão escorrega.' },
  { nome: 'Corda do Sino Menor', descricao: 'Uma corda atravessa a passagem. Quem encosta nela solta o peso que segura.' },
] as const

export function gerarMosteiro(base: DefinicaoDeMasmorra, semente: number): DefinicaoDeMasmorra {
  if (!Number.isSafeInteger(semente)) throw new Error('A semente da Masmorra deve ser um inteiro seguro.')
  const aleatorio = criarGeradorAleatorio(semente >>> 0)
  const sortear = <T>(itens: readonly T[]) => itens[Math.floor(aleatorio() * itens.length)]!
  const comEvento = sortear(base.salas.filter(salaPermiteBusca)).id
  const evento = sortear(EVENTOS_DO_MOSTEIRO)
  const armadilha = sortear(ARMADILHAS)
  return { ...base, procedural: true, salas: base.salas.map(sala => {
    if (sala.id === comEvento) return { ...sala, nome: evento.nome, descricao: evento.descricao, idDoEvento: evento.id }
    if (sala.tipo === 'combate') return { ...sala, idDaDefinicaoDoInimigo: sortear(COMUNS) }
    if (sala.tipo === 'armadilha') return { ...sala, ...armadilha }
    return { ...sala }
  }) }
}
