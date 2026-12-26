/**
 * @file Personalidade de movimento de cada ícone do jogo.
 * O tipo exige uma entrada por símbolo da interface; o desenho de um item herda o gesto do ofício ou do tipo de peça.
 */
import { ATIVIDADES_OCIOSAS_INICIAIS, RECEITAS_INICIAIS_DE_FABRICACAO } from '@paralaxe/conteudo'
import type { IdDaProfissao } from '@paralaxe/dominio'
import { ehIconeDeItem, type NomeDoIconeDeItem, type NomeDoIconeDoJogo } from '@/iconesDosRecursos'

export type EfeitoDoIcone =
  | 'lamina' | 'escudo' | 'metal' | 'gema' | 'moeda' | 'fogo' | 'liquido' | 'folha'
  | 'pulsar' | 'respirar' | 'trabalhar' | 'nadar' | 'folhear' | 'girar' | 'balancar'

export const efeitoPorIcone: Record<Exclude<NomeDoIconeDoJogo, NomeDoIconeDeItem>, EfeitoDoIcone> = {
  'espada-longa': 'lamina', 'espada-gladio': 'lamina', adaga: 'lamina', lanca: 'lamina',
  'escudo-madeira': 'escudo', 'escudo-quadriculado': 'escudo', broquel: 'escudo',
  'armadura-ferro': 'metal', 'armadura-sobreposta': 'metal', 'elmo-barbuta': 'metal',
  'manopla-metal': 'metal', 'botas-aco': 'metal', chave: 'metal', minerio: 'metal', clava: 'metal',
  anel: 'gema', pedraRunica: 'gema', 'cristal-bruto': 'gema', 'orbe-azul': 'gema',
  'cajado-mago': 'gema', 'cajado-verde': 'gema',
  'ouro-lingote': 'moeda', 'coroa-moeda': 'moeda',
  'caldeirao-fogo': 'fogo', ferreiro: 'fogo',
  'pocao-verde': 'liquido', 'pocao-vermelho': 'liquido', 'frasco-vermelho': 'liquido', 'cozido-peixe': 'liquido',
  erva: 'folha', capa: 'folha', 'tunica-verde': 'folha', 'armadura-couro': 'folha', torre: 'balancar',
  caneca: 'liquido', barraca: 'balancar', sacrario: 'gema', reconstrucao: 'trabalhar', quadro: 'balancar', animo: 'gema',
  'vida-real': 'pulsar', 'vida-caminhada': 'balancar', 'vida-treino': 'trabalhar', 'vida-corrida': 'balancar', 'vida-cozinha': 'fogo', 'vida-estudo': 'folhear', 'vida-casa': 'trabalhar', 'vida-sono': 'respirar',
  'emblema-0': 'balancar', 'emblema-1': 'balancar', 'emblema-2': 'balancar', 'emblema-3': 'balancar', 'emblema-4': 'balancar',
  'clima-sol': 'girar', 'clima-chuva': 'balancar', 'clima-neblina': 'balancar', 'clima-vento': 'balancar',
  coracao: 'pulsar', pulmoes: 'respirar',
  picareta: 'trabalhar', machado: 'trabalhar', almofariz: 'trabalhar', 'pesca-vara': 'trabalhar', arco: 'trabalhar',
  peixe: 'nadar', truta: 'nadar', 'livro-abrir': 'folhear', opcoes: 'girar',
  pedra: 'balancar', madeira: 'balancar', 'viga-madeira': 'balancar', 'manopla-couro': 'balancar',
  'botas-couro': 'balancar', mochila: 'balancar', bau: 'balancar', equipe: 'balancar',
  aparencia: 'balancar', largura: 'balancar', depositar: 'balancar', retirar: 'balancar',
}

const efeitoPorProfissao: Record<IdDaProfissao, EfeitoDoIcone> = {
  mineracao: 'gema', lenhador: 'balancar', pesca: 'nadar', herbologia: 'folha', metalurgia: 'moeda', forja: 'metal', culinaria: 'liquido',
}
const profissaoPorItem = new Map<string, IdDaProfissao>([
  ...ATIVIDADES_OCIOSAS_INICIAIS.map(atividade => [atividade.idDaDefinicaoDoItemProduzido, atividade.idDaProfissao] as const),
  ...RECEITAS_INICIAIS_DE_FABRICACAO.flatMap(receita => receita.saida.tipo === 'item' ? [[receita.saida.idDaDefinicao, receita.idDaProfissao] as const] : []),
])
const efeitoPorInicioDoId: readonly (readonly [string, EfeitoDoIcone])[] = [
  ['arma.', 'lamina'], ['escudo.', 'escudo'], ['armadura.acolito', 'folha'], ['armadura.', 'metal'], ['ferramenta.', 'trabalhar'],
  ['item.equipamento.', 'gema'], ['catalisador.', 'gema'], ['item.consumivel.', 'liquido'],
]

export function obterEfeitoDoIcone(icone: NomeDoIconeDoJogo): EfeitoDoIcone {
  if (!ehIconeDeItem(icone)) return efeitoPorIcone[icone]
  const id = icone.slice(icone.indexOf('/') + 1)
  const profissao = profissaoPorItem.get(id)
  return profissao ? efeitoPorProfissao[profissao] : efeitoPorInicioDoId.find(([inicio]) => id.startsWith(inicio))?.[1] ?? 'balancar'
}

const efeitosComReflexo: ReadonlySet<EfeitoDoIcone> = new Set(['lamina', 'escudo', 'metal', 'gema', 'moeda'])

/** Metais e gemas recebem uma faixa de luz recortada na silhueta do próprio desenho. */
export function temReflexo(efeito: EfeitoDoIcone) {
  return efeitosComReflexo.has(efeito)
}

/** Defasagem estável por ícone e tamanho: os brilhos não acontecem todos no mesmo instante. */
export function obterAtrasoDoEfeito(semente: string) {
  let soma = 0
  for (const letra of semente) soma = (soma * 31 + letra.charCodeAt(0)) % 6100
  return `-${(soma / 1000).toFixed(2)}s`
}
