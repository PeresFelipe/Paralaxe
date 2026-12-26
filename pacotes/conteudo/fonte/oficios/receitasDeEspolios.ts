/**
 * @file O que os ofícios fazem com o que as criaturas dos caminhos deixam.
 * Cada espólio entra em duas receitas ou mais, de níveis próximos ao lugar onde cai. As peças preenchem
 * espaços e níveis sem opção fabricada; as raras dos chefes continuam melhores no mesmo espaço.
 */
import type { DefinicaoDeConsumivelDeCombate, DefinicaoDeEquipamento, DefinicaoDeReceitaDeFabricacao, IdDaProfissao } from '@paralaxe/dominio'

export const EQUIPAMENTOS_DE_ESPOLIOS = [
  { id: 'espolio.gorro-de-pena', nome: 'Gorro de Pena', espaco: 'cabeca', estatisticaPrincipal: { tipo: 'defesa', valor: 4 } },
  { id: 'espolio.calca-de-couro', nome: 'Calça de Couro', espaco: 'pernas', estatisticaPrincipal: { tipo: 'defesa', valor: 6 } },
  { id: 'espolio.luvas-aderentes', nome: 'Luvas Aderentes', espaco: 'luvas', estatisticaPrincipal: { tipo: 'defesa', valor: 8 }, bonusDeRecursos: { folegoMaximo: 6 } },
  { id: 'espolio.arco-emplumado', nome: 'Arco Emplumado', espaco: 'maoPrincipal', estatisticaPrincipal: { tipo: 'ataque', valor: 18 },
    combateDaArma: { tipoDeDano: 'perfuracao', intervaloDeAcaoEmSegundos: 2.25, escalonamento: { forca: 'D', destreza: 'A' } } },
  { id: 'espolio.picareta-de-osso', nome: 'Picareta de Osso', espaco: 'ferramentaMineracao', bonusDeColeta: { idDaProfissao: 'mineracao', xpAdicionalPorAcao: 4, itensPercentual: 5 } },
  { id: 'espolio.machado-de-osso', nome: 'Machado de Osso', espaco: 'ferramentaLenhador', bonusDeColeta: { idDaProfissao: 'lenhador', xpAdicionalPorAcao: 4, itensPercentual: 5 } },
  { id: 'espolio.vara-emplumada', nome: 'Vara Emplumada', espaco: 'ferramentaPesca', bonusDeColeta: { idDaProfissao: 'pesca', xpAdicionalPorAcao: 5, itensPercentual: 5 } },
  { id: 'espolio.bolsa-de-ervas', nome: 'Bolsa de Ervas', espaco: 'ferramentaHerbologia', bonusDeColeta: { idDaProfissao: 'herbologia', xpAdicionalPorAcao: 4, itensPercentual: 5 } },
  { id: 'espolio.elmo-de-osso', nome: 'Elmo de Osso', espaco: 'cabeca', estatisticaPrincipal: { tipo: 'defesa', valor: 9 } },
  { id: 'espolio.amuleto-do-fantasma', nome: 'Amuleto do Fantasma', espaco: 'amuleto', bonusDeRecursos: { vidaMaxima: 6, manaMaxima: 20 } },
  { id: 'espolio.cajado-de-osso', nome: 'Cajado de Osso', espaco: 'maoPrincipal', estatisticaPrincipal: { tipo: 'ataque', valor: 22 },
    combateDaArma: { tipoDeDano: 'arcano', intervaloDeAcaoEmSegundos: 2.4, escalonamento: { inteligencia: 'B' } } },
  { id: 'espolio.botas-do-ogro', nome: 'Botas do Ogro', espaco: 'botas', estatisticaPrincipal: { tipo: 'defesa', valor: 11 } },
  { id: 'espolio.colar-de-rubi', nome: 'Colar de Rubi', espaco: 'amuleto', bonusDeRecursos: { vidaMaxima: 24, manaMaxima: 15, folegoMaximo: 12 } },
  { id: 'espolio.anel-de-rubi', nome: 'Anel de Rubi', espaco: 'anel2', bonusDeRecursos: { vidaMaxima: 18, manaMaxima: 10, folegoMaximo: 10 } },
] as const satisfies readonly DefinicaoDeEquipamento[]

export const CONSUMIVEIS_DE_ESPOLIOS = [
  { id: 'item.consumivel.tonico-goma', nome: 'Tônico de Goma', restaurar: { vida: 45, folego: 40 } },
  { id: 'item.comida.caldo-osso', nome: 'Caldo de Osso', restaurar: { vida: 70, folego: 15 } },
] as const satisfies readonly DefinicaoDeConsumivelDeCombate[]

type Ingrediente = readonly [idDaDefinicao: string, quantidade: number]
type SaidaDeEspolio = (typeof EQUIPAMENTOS_DE_ESPOLIOS)[number]['id'] | (typeof CONSUMIVEIS_DE_ESPOLIOS)[number]['id']
const NOMES = new Map<string, string>([...EQUIPAMENTOS_DE_ESPOLIOS, ...CONSUMIVEIS_DE_ESPOLIOS].map(({ id, nome }) => [id, nome]))

function receita(idDaProfissao: IdDaProfissao, nivel: number, segundos: number, id: SaidaDeEspolio, ...ingredientes: readonly Ingrediente[]): DefinicaoDeReceitaDeFabricacao {
  const nome = NOMES.get(id)!
  return {
    id: `receita.${idDaProfissao}.${id.split('.').at(-1)}`, idDaProfissao, nome,
    nivelExigidoDaProfissao: nivel, segundosPorAcao: segundos, xpDeProfissaoPorAcao: segundos * 2,
    ingredientes: ingredientes.map(([idDaDefinicao, quantidade]) => ({ idDaDefinicao, quantidade })),
    saida: id.startsWith('item.') ? { tipo: 'item', idDaDefinicao: id, nome, quantidade: 1 } : { tipo: 'equipamento', idDaDefinicao: id, nome },
  }
}
const [PENA, COURO, GOMA, OSSO, TRAPO, RUBI] = ['pena', 'couro', 'goma', 'osso', 'trapo', 'rubi'].map(nome => `item.espolio.${nome}`) as [string, string, string, string, string, string]

export const RECEITAS_DE_ESPOLIOS: readonly DefinicaoDeReceitaDeFabricacao[] = [
  receita('forja', 5, 14, 'espolio.gorro-de-pena', [PENA, 12], [COURO, 4]),
  receita('forja', 8, 16, 'espolio.calca-de-couro', [COURO, 12], ['material.giuis', 10]),
  receita('forja', 12, 20, 'espolio.luvas-aderentes', [GOMA, 8], [COURO, 6]),
  receita('forja', 15, 24, 'espolio.vara-emplumada', [PENA, 15], [GOMA, 8], ['material.beith', 6]),
  receita('forja', 16, 24, 'espolio.arco-emplumado', [PENA, 20], [GOMA, 6], ['material.beith', 8]),
  receita('forja', 18, 26, 'espolio.picareta-de-osso', [OSSO, 8], [COURO, 6], ['material.stan', 6]),
  receita('forja', 18, 26, 'espolio.machado-de-osso', [OSSO, 8], [COURO, 6], ['material.beith', 6]),
  receita('forja', 18, 26, 'espolio.bolsa-de-ervas', [TRAPO, 8], [COURO, 8], ['material.seamair', 6]),
  receita('forja', 20, 30, 'espolio.elmo-de-osso', [OSSO, 12], ['material.copar', 6]),
  receita('forja', 22, 30, 'espolio.amuleto-do-fantasma', [TRAPO, 14], ['material.copar', 4]),
  receita('forja', 25, 34, 'espolio.cajado-de-osso', [OSSO, 12], [TRAPO, 8], ['material.fearn', 8]),
  receita('forja', 35, 36, 'espolio.botas-do-ogro', [COURO, 30], ['material.iarann', 10]),
  receita('forja', 45, 40, 'espolio.anel-de-rubi', [RUBI, 2], [OSSO, 12], ['material.lingote-luaidhe', 1]),
  receita('forja', 50, 44, 'espolio.colar-de-rubi', [RUBI, 3], [TRAPO, 16], ['material.lingote-luaidhe', 2]),
  receita('culinaria', 15, 14, 'item.consumivel.tonico-goma', [GOMA, 2], ['material.seamair', 2]),
  receita('culinaria', 25, 18, 'item.comida.caldo-osso', [OSSO, 1], ['material.sairdin', 1], ['material.caisearbhan', 1]),
]
