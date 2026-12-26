/**
 * @file Caminhos da Aventura: lugares com criaturas, saque próprio e um chefe que abre o lugar seguinte.
 * O domínio sorteia e entrega; nomes, chances e valores vêm do conteúdo. Os lugares são destinos diretos, sem viagem.
 */
import { gastarAnimo, obterAnimo } from '../oficios/animo'
import { obterEspacoParaEquipamentoNoInventario, obterEspacoParaPilhaNoInventario } from '../cidade/armazenamento'
import { aplicarResultadoDeCombate } from './combate'
import type { ResultadoDeCombate } from './tiposDeCombate'
import type { BonusNosCaminhos } from '../cartas/cartas'
import { ajustarRecompensaDaEstrada, aplicarResultadoDoCombateNaEstrada } from '../personagem/introducao'
import type { PartidaLocal } from '../personagem/personagem'
import { concederXpGeral } from '../personagem/progressao'
import { acumularPercentual, guardarSobrasDaCarta, obterSobrasDaCarta } from '../cartas/sobrasDasCartas'

const ID_DO_LOBO = 'inimigo.estrada-lobo'

export interface ItemDoSaque {
  idDaDefinicao: string
  /** De 0 a 1, por vitória. */
  chance: number
  minimo: number
  maximo: number
  /** Peça de equipamento: sempre uma, como instância nova. */
  equipamento?: boolean
}
export interface SaqueDaCriatura {
  moedas: { chance: number; minimo: number; maximo: number } | null
  itens: readonly ItemDoSaque[]
  /** Pago uma vez por personagem, além do saque comum. O do lobo é entregue pela regra da introdução. */
  primeiraVitoria: { moedas: number; xp: number }
}
export interface DefinicaoDoCaminho {
  id: string
  nome: string
  descricao: string
  nivelSugerido: number
  /** Chefe do lugar anterior; nulo quando o caminho já começa aberto. */
  idDoInimigoQueAbre: string | null
  idsDosInimigos: readonly string[]
  idDoChefe: string
}
export interface ItemObtido { idDaDefinicao: string; quantidade: number; equipamento: boolean }
export interface FimDaLutaNoCaminho {
  partida: PartidaLocal
  xp: number
  moedas: number
  itens: ItemObtido[]
  /** Itens sorteados que não couberam na bolsa. */
  deixados: ItemObtido[]
  primeiraVitoria: boolean
  /** O saque veio em dobro. */
  usouAnimo: boolean
}

/** Partidas antigas só lembram que venceram o lobo, não quantas vezes. */
export function contarVitorias({ combate }: Pick<PartidaLocal, 'combate'>, idDoInimigo: string): number {
  const vitorias = combate.vitoriasPorInimigo
  const contadas = vitorias && Object.hasOwn(vitorias, idDoInimigo) ? vitorias[idDoInimigo]! : 0
  return Math.max(contadas, idDoInimigo === ID_DO_LOBO && combate.loboDerrotado ? 1 : 0)
}

export function caminhoEstaAberto(partida: Pick<PartidaLocal, 'combate'>, { idDoInimigoQueAbre }: DefinicaoDoCaminho) {
  return idDoInimigoQueAbre === null || contarVitorias(partida, idDoInimigoQueAbre) > 0
}

/** Sequência própria: conhecer a luta não revela o saque, e a mesma luta sempre dá o mesmo prêmio. */
function criarSorteio(semente: number) {
  let estado = (semente ^ 0x5bd1e995) >>> 0
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let valor = estado
    valor = Math.imul(valor ^ (valor >>> 15), valor | 1)
    valor ^= valor + Math.imul(valor ^ (valor >>> 7), valor | 61)
    return ((valor ^ (valor >>> 14)) >>> 0) / 4_294_967_296
  }
}

/** Chance de cada item com a carta de saque; nunca passa de certa. */
export function aumentarChance(chance: number, saquePercentual: number) {
  return Math.min(1, chance * (100 + saquePercentual) / 100)
}

/** O bônus aumenta a chance dos itens, não a das moedas. */
export function sortearSaque(saque: SaqueDaCriatura, semente: number, saquePercentual = 0): { moedas: number; itens: ItemObtido[] } {
  const sorteio = criarSorteio(semente)
  /** Consome sempre dois números, para um prêmio não mudar a sorte do seguinte. */
  const sortear = ({ chance, minimo, maximo }: { chance: number; minimo: number; maximo: number }) => {
    const [acaso, quantia] = [sorteio(), sorteio()]
    return acaso < chance ? minimo + Math.floor(quantia * (maximo - minimo + 1)) : 0
  }
  return {
    moedas: saque.moedas ? sortear(saque.moedas) : 0,
    itens: saque.itens.flatMap(item => {
      const quantidade = sortear({ ...item, chance: aumentarChance(item.chance, saquePercentual) })
      return quantidade > 0 ? [{ idDaDefinicao: item.idDaDefinicao, quantidade: item.equipamento ? 1 : quantidade, equipamento: Boolean(item.equipamento) }] : []
    }),
  }
}

/** Peças entram uma a uma, porque cada equipamento é uma instância própria. */
function dobrarSaque({ moedas, itens }: { moedas: number; itens: ItemObtido[] }) {
  return { moedas: moedas * 2, itens: itens.flatMap(item => item.equipamento ? [item, item] : [{ ...item, quantidade: item.quantidade * 2 }]) }
}

/** Entrega o que cabe na bolsa; uma bolsa cheia nunca impede de registrar a vitória. */
function receberItens(partida: PartidaLocal, itens: readonly ItemObtido[]) {
  let atual = partida
  const recebidos: ItemObtido[] = []
  const deixados: ItemObtido[] = []
  for (const item of itens) {
    const { personagem } = atual
    if (item.equipamento) {
      if (obterEspacoParaEquipamentoNoInventario(atual) < 1) { deixados.push(item); continue }
      atual = { ...atual, personagem: {
        ...personagem,
        itensDeEquipamento: [...personagem.itensDeEquipamento, { idDaInstancia: `eq-${personagem.proximaSequenciaDeEquipamento}`, idDaDefinicao: item.idDaDefinicao, nivelDeReforco: 0 }],
        proximaSequenciaDeEquipamento: personagem.proximaSequenciaDeEquipamento + 1,
      } }
      recebidos.push(item)
      continue
    }
    const cabe = Math.min(item.quantidade, obterEspacoParaPilhaNoInventario(atual, item.idDaDefinicao))
    if (cabe < item.quantidade) deixados.push({ ...item, quantidade: item.quantidade - cabe })
    if (cabe === 0) continue
    const existe = personagem.inventario.some(pilha => pilha.idDaDefinicao === item.idDaDefinicao)
    atual = { ...atual, personagem: { ...personagem, inventario: existe
      ? personagem.inventario.map(pilha => pilha.idDaDefinicao === item.idDaDefinicao ? { ...pilha, quantidade: pilha.quantidade + cabe } : pilha)
      : [...personagem.inventario, { idDaDefinicao: item.idDaDefinicao, quantidade: cabe }] } }
    recebidos.push({ ...item, quantidade: cabe })
  }
  return { partida: atual, recebidos, deixados }
}

/** Aplica o resultado, soma a vitória e entrega o saque. Derrota segue a regra comum: perde parte das moedas. */
export function concluirLutaNoCaminho(
  partida: PartidaLocal, idDoInimigo: string, saque: SaqueDaCriatura, resultado: ResultadoDeCombate, agora: string,
  bonus: BonusNosCaminhos = { saquePercentual: 0, xpPercentual: 0 },
): FimDaLutaNoCaminho {
  const venceu = resultado.desfecho === 'vitoria'
  const primeiraVitoria = venceu && contarVitorias(partida, idDoInimigo) === 0
  let proxima = idDoInimigo === ID_DO_LOBO
    ? aplicarResultadoDoCombateNaEstrada(partida, resultado, agora)
    : aplicarResultadoDeCombate(partida, idDoInimigo, resultado, agora)
  let itens: ItemObtido[] = []
  let deixados: ItemObtido[] = []
  let usouAnimo = false
  if (venceu) {
    // O motor só soma a XP; a progressão recalcula níveis e pontos a partir do valor anterior. A regra do lobo já faz isso.
    if (idDoInimigo !== ID_DO_LOBO) proxima = concederXpGeral(
      { ...proxima, personagem: { ...proxima.personagem, xp: partida.personagem.xp } },
      resultado.xpConcedido + (primeiraVitoria ? saque.primeiraVitoria.xp : 0), agora,
    )
    const xpDaLuta = idDoInimigo === ID_DO_LOBO ? ajustarRecompensaDaEstrada(partida, resultado).xpConcedido : resultado.xpConcedido
    const xpDaCarta = acumularPercentual(xpDaLuta, bonus.xpPercentual, obterSobrasDaCarta(partida, 'combate').xp)
    if (xpDaCarta.ganho > 0) proxima = concederXpGeral(proxima, xpDaCarta.ganho, agora)
    proxima = { ...proxima, cartas: guardarSobrasDaCarta(proxima.cartas, 'combate', { xp: xpDaCarta.sobra }) }
    const comum = sortearSaque(saque, resultado.semente, bonus.saquePercentual)
    // Vitória sem saque não gasta Ânimo: não haveria o que dobrar.
    usouAnimo = obterAnimo(partida).pontos > 0 && (comum.moedas > 0 || comum.itens.length > 0)
    if (usouAnimo) proxima = gastarAnimo(proxima, 1)
    const sorteado = usouAnimo ? dobrarSaque(comum) : comum
    const entrega = receberItens({
      ...proxima,
      personagem: { ...proxima.personagem, ouro: proxima.personagem.ouro + sorteado.moedas + (primeiraVitoria && idDoInimigo !== ID_DO_LOBO ? saque.primeiraVitoria.moedas : 0) },
      combate: { ...proxima.combate, vitoriasPorInimigo: { ...proxima.combate.vitoriasPorInimigo, [idDoInimigo]: contarVitorias(partida, idDoInimigo) + 1 } },
    }, sorteado.itens)
    proxima = entrega.partida
    itens = entrega.recebidos
    deixados = entrega.deixados
  }
  return {
    partida: proxima, itens, deixados, primeiraVitoria, usouAnimo,
    xp: proxima.personagem.xp - partida.personagem.xp, moedas: proxima.personagem.ouro - partida.personagem.ouro,
  }
}
