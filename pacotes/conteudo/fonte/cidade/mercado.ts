/**
 * @file Ofertas fixas do mercado PNJ da versão inicial.
 * Cada preço é por compra da oferta inteira. O domínio verifica moedas e espaço
 * antes de materializar o produto no inventário.
 */
import type { DefinicaoDeEquipamento, OfertaDoMercadoDePnj } from '@paralaxe/dominio'
import { ATIVIDADES_OCIOSAS_INICIAIS } from '../oficios/atividadesOciosas'
import { obterDefinicaoDeEquipamento } from '../personagem/equipamento'
import { RECEITAS_INICIAIS_DE_FABRICACAO } from '../oficios/receitasDeFabricacao'

/** As ofertas apontam para definições existentes; equipamentos comprados recebem uma nova instância por compra. */
export const OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ = [
  {
    id: "mercado.campo-preparacao",
    nome: 'Preparado de Campo',
    preco: 15,
    produto: {
      tipo: 'item',
      idDaDefinicao: "item.consumivel.campo-preparacao",
      quantidade: 1,
    },
  },
  {
    id: "mercado.simples-luvas",
    nome: 'Luvas Simples',
    preco: 20,
    produto: {
      tipo: "equipamento",
      idDaDefinicao: "armadura.simples-luvas",
      espaco: "luvas",
    },
  },
  {
    id: "mercado.simples-botas",
    nome: 'Botas Simples',
    preco: 20,
    produto: {
      tipo: "equipamento",
      idDaDefinicao: "armadura.simples-botas",
      espaco: "botas",
    },
  },
] as const satisfies readonly OfertaDoMercadoDePnj[]

/** Resolve o ID escolhido na tela sem confiar em preço ou produto enviados pelo componente. */
export function obterOfertaDoMercadoDePnj(ofertaId: string): OfertaDoMercadoDePnj | null {
  return OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ.find((oferta) => oferta.id === ofertaId) ?? null
}

/**
 * Preço de venda pelo tempo de trabalho: 40 segundos valem 1 moeda, cerca de 90 moedas por hora
 * em qualquer nível. Assim o Mercado paga as obras sem que um item isolado vire atalho.
 */
export const SEGUNDOS_POR_MOEDA = 40

/** Espólios das masmorras e dos caminhos. Documentos, chaves, relíquias e o fragmento do chefe não são vendidos. */
const PRECO_DOS_ESPOLIOS: Readonly<Record<string, number>> = {
  'item.dun-liath.viga': 30,
  'item.dun-liath.sucata': 10,
  'item.mosteiro.bronze': 12,
  'item.espolio.pena': 1,
  'item.espolio.couro': 2,
  'item.espolio.goma': 2,
  'item.espolio.osso': 3,
  'item.espolio.trapo': 3,
  'item.espolio.rubi': 25,
  'item.consumivel.carmesim-frasco': 8,
}
const EQUIPAMENTOS_SEM_VENDA: ReadonlySet<string> = new Set(['escudo.ultimo-vigia', 'reliquia.selo-de-dun-liath', 'escudo.da-comporta', 'reliquia.sino-mudo'])

function calcularSegundosDeTrabalho() {
  // O espólio usado numa peça vale nela o mesmo que vale sozinho.
  const segundos = new Map(Object.entries(PRECO_DOS_ESPOLIOS).map(([id, preco]) => [id, preco * SEGUNDOS_POR_MOEDA]))
  // O último recurso de um prestígio é o primeiro do seguinte; vale o tempo mais curto.
  for (const { idDaDefinicaoDoItemProduzido: id, segundosPorAcao } of ATIVIDADES_OCIOSAS_INICIAIS) {
    segundos.set(id, Math.min(segundos.get(id) ?? Infinity, segundosPorAcao))
  }
  // Uma receita pode usar o produto de outra: repete enquanto novos valores aparecerem.
  let mudou = true
  while (mudou) {
    mudou = false
    for (const receita of RECEITAS_INICIAIS_DE_FABRICACAO) {
      if (receita.saida.tipo === 'equipamento-reforco' || segundos.has(receita.saida.idDaDefinicao)) continue
      if (receita.ingredientes.some(item => !segundos.has(item.idDaDefinicao))) continue
      const materiais = receita.ingredientes.reduce((soma, item) => soma + segundos.get(item.idDaDefinicao)! * item.quantidade, 0)
      const quantidade = receita.saida.tipo === 'item' ? receita.saida.quantidade : 1
      segundos.set(receita.saida.idDaDefinicao, (materiais + receita.segundosPorAcao) / quantidade)
      mudou = true
    }
  }
  return segundos
}
const SEGUNDOS_DE_TRABALHO = calcularSegundosDeTrabalho()

/** Moedas por unidade, com fração; o domínio arredonda o total da venda. Nulo quando o Mercado não compra. */
export function obterPrecoDeVendaDoItem(idDaDefinicao: string): number | null {
  const segundos = SEGUNDOS_DE_TRABALHO.get(idDaDefinicao)
  return PRECO_DOS_ESPOLIOS[idDaDefinicao] ?? (segundos === undefined ? null : segundos / SEGUNDOS_POR_MOEDA)
}

/** Ataque ou defesa; em anéis e amuletos, a soma de vida, mana e fôlego, que vale menos por ponto. */
const obterForcaDaPeca = ({ estatisticaPrincipal, bonusDeRecursos }: DefinicaoDeEquipamento) =>
  estatisticaPrincipal?.valor ?? (Object.values(bonusDeRecursos ?? {}).reduce((soma, valor) => soma + valor, 0) / 1.5 || 10)

/** Peças fabricadas valem o trabalho; as encontradas ou compradas, metade da sua força. */
export function obterPrecoDeVendaDoEquipamento(idDaDefinicao: string): number | null {
  const definicao = obterDefinicaoDeEquipamento(idDaDefinicao)
  if (!definicao || EQUIPAMENTOS_SEM_VENDA.has(idDaDefinicao)) return null
  const segundos = SEGUNDOS_DE_TRABALHO.get(idDaDefinicao)
  return Math.max(1, Math.floor(segundos === undefined ? obterForcaDaPeca(definicao) / 2 : segundos / SEGUNDOS_POR_MOEDA))
}
