/** @file O que um item faz, onde se consegue e para que serve. Tudo sai do catálogo e das regras; nada é estimado aqui. */
import {
  ATIVIDADES_OCIOSAS_INICIAIS, CAMINHOS, SAQUES, obterDefinicaoDeInimigo, CONSUMIVEIS_DE_COMBATE, OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ, PRESENTES_INICIAIS, PROJETOS_DA_CIDADE, RECEITAS_INICIAIS_DE_FABRICACAO,
} from '@paralaxe/conteudo'
import { contarMemoriasOuvidas, ID_DA_PEDRA_SEM_NOME, MEMORIAS_DA_PEDRA, NOME_DA_PEDRA, type DefinicaoDeConsumivelDeCombate, type PartidaLocal } from '@paralaxe/dominio'
import { rotulosDasProfissoes, rotulosDosRecursos } from '@/compartilhado/apresentacao/rotulosDoJogo'

const CONSUMIVEIS = new Map<string, DefinicaoDeConsumivelDeCombate>(CONSUMIVEIS_DE_COMBATE.map(item => [item.id, item]))

const EM_CILL_BHAITE: Readonly<Record<string, string>> = {
  'item.mosteiro.bronze': 'Cill Bháite, em baús, buscas e eventos',
  'item.clogaire-badalo': 'Cill Bháite, ao vencer o Sineiro',
  'item.mosteiro.pagina-tratado': 'Cill Bháite, no Scriptorium',
}

/** Entregues pelas salas, eventos e incursões: as regras da fortaleza guardam isso em código, não em catálogo. */
const EM_DUN_LIATH: Readonly<Record<string, string>> = {
  'item.dun-liath.viga': 'Dún Liath, ao vencer o Cosantóir, ou na Incursão automática',
  'item.dun-liath.sucata': 'Dún Liath, em salas secretas, buscas e eventos',
  'item.fairtheoir-fragmento': 'Dún Liath, ao vencer o chefe Fairtheoir',
  'item.consumivel.campo-preparacao': 'Dún Liath, na Capela Silenciosa e em eventos',
  'item.tratado-fragmento': 'Dún Liath, no Arquivo Partido',
  'item.guarnicao-suprimento-registroDeDados': 'Dún Liath, na Intendência',
  'item.dun-liath.registro-arquivo': 'Dún Liath, no Arquivo Selado',
  'item.dun-liath.lacre-comandante': 'Dún Liath, na primeira vitória no Impossível',
  'item.chave.enferrujada': 'Presente do começo da jornada, ou Dún Liath, no Posto do Sinaleiro',
  [ID_DA_PEDRA_SEM_NOME]: 'Presente do começo da jornada, ou Dún Liath, na Estante Oculta',
}
const USOS_NA_HISTORIA: Readonly<Record<string, string>> = {
  'item.chave.enferrujada': 'Abre os Aposentos do Oficial, em Dún Liath',
  'item.dun-liath.lacre-comandante': 'Abre as portas trancadas de Dún Liath',
  'item.guarnicao-suprimento-registroDeDados': 'Conclui o contrato de Dún Liath',
}

/** "+45 Vida · +20 Fôlego", ou nulo quando o item não é usado na luta. */
export function descreverEfeito(id: string): string | null {
  const restaurar = CONSUMIVEIS.get(id)?.restaurar
  if (!restaurar) return null
  return (['vida', 'mana', 'folego'] as const).flatMap(recurso => restaurar[recurso] ? [`+${restaurar[recurso]} ${rotulosDosRecursos[recurso]}`] : []).join(' · ')
}

/** Um material de fim de ofício reaparece no Prestígio seguinte; basta citar cada ofício uma vez, no nível mais baixo. */
export function obterOrigens(id: string): string[] {
  const niveis = new Map<string, number>()
  const anotar = (oficio: string, nivel: number) => niveis.set(oficio, Math.min(nivel, niveis.get(oficio) ?? Infinity))
  for (const atividade of ATIVIDADES_OCIOSAS_INICIAIS) {
    if (atividade.idDaDefinicaoDoItemProduzido === id) anotar(rotulosDasProfissoes[atividade.idDaProfissao], atividade.nivelExigidoDaProfissao)
  }
  for (const { saida, idDaProfissao, nivelExigidoDaProfissao } of RECEITAS_INICIAIS_DE_FABRICACAO) {
    if (saida.tipo === 'item' && saida.idDaDefinicao === id) anotar(rotulosDasProfissoes[idDaProfissao], nivelExigidoDaProfissao)
  }
  const oferta = OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ.find(({ produto }) => produto.idDaDefinicao === id)
  const origens = [
    ...Array.from(niveis, ([oficio, nivel]) => `${oficio}, nível ${nivel}`),
    ...(oferta ? [`Mercado, por ${oferta.preco} moedas`] : []),
    ...(EM_DUN_LIATH[id] ? [EM_DUN_LIATH[id]] : []),
    ...(EM_CILL_BHAITE[id] ? [EM_CILL_BHAITE[id]] : []),
    ...obterOrigensNosCaminhos(id),
  ]
  const presente = PRESENTES_INICIAIS.some(({ concessoes }) => concessoes.some(concessao => 'idDaDefinicao' in concessao && concessao.idDaDefinicao === id))
  return origens.length ? origens : presente ? ['Presente do começo da jornada'] : []
}

/** "Rato de Estrada e Lobo de Estrada, na Estrada Baixa": quem deixa o item e onde vive. */
export function obterOrigensNosCaminhos(id: string): string[] {
  return CAMINHOS.flatMap(({ nome, idsDosInimigos }) => {
    const donos = idsDosInimigos.filter(inimigo => SAQUES[inimigo]?.itens.some(item => item.idDaDefinicao === id)).map(inimigo => obterDefinicaoDeInimigo(inimigo)?.nome)
    return donos.length ? [`${nome}, ao vencer ${donos.join(' ou ')}`] : []
  })
}

/** Uma origem em poucas palavras, para listas: "Mineração 20", "Castelo Vazio" ou "Dún Liath". */
export function obterOrigemCurta(id: string): string | null {
  const coleta = ATIVIDADES_OCIOSAS_INICIAIS.filter(atividade => atividade.idDaDefinicaoDoItemProduzido === id).toSorted((a, b) => a.nivelExigidoDaProfissao - b.nivelExigidoDaProfissao)[0]
  if (coleta) return `${rotulosDasProfissoes[coleta.idDaProfissao]} ${coleta.nivelExigidoDaProfissao}`
  if (EM_DUN_LIATH[id]) return 'Dún Liath'
  if (EM_CILL_BHAITE[id]) return 'Cill Bháite'
  return CAMINHOS.find(({ idsDosInimigos }) => idsDosInimigos.some(inimigo => SAQUES[inimigo]?.itens.some(item => item.idDaDefinicao === id)))?.nome ?? null
}

function descreverMemorias({ codice }: PartidaLocal) {
  const ouvidas = contarMemoriasOuvidas(codice.idsDescobertos)
  return ouvidas === MEMORIAS_DA_PEDRA.length ? `Lembrou o próprio nome, ${NOME_DA_PEDRA.nome}, a Pedra da Paz`
    : `Leve na bolsa a Dún Liath para ouvir memórias: ${ouvidas} de ${MEMORIAS_DA_PEDRA.length}`
}

const MAXIMO_DE_USOS = 3
/** Receitas da mais próxima do começo para a mais avançada, e as obras que o jogador ainda não fez. */
export function obterUsos(id: string, partida: PartidaLocal): string[] {
  const receitas = RECEITAS_INICIAIS_DE_FABRICACAO.filter(({ ingredientes }) => ingredientes.some(item => item.idDaDefinicao === id))
    .toSorted((a, b) => a.nivelExigidoDaProfissao - b.nivelExigidoDaProfissao)
  const obras = PROJETOS_DA_CIDADE.filter(({ distrito, nivel, materiais }) => nivel > partida.legado.distritos[distrito] && materiais.some(item => item.idDaDefinicao === id)).length
  const restantes = receitas.length - MAXIMO_DE_USOS
  return [
    ...(id === ID_DA_PEDRA_SEM_NOME ? [descreverMemorias(partida)] : []),
    ...(USOS_NA_HISTORIA[id] ? [USOS_NA_HISTORIA[id]] : []),
    ...receitas.slice(0, MAXIMO_DE_USOS).map(({ nome, idDaProfissao, nivelExigidoDaProfissao }) => `${nome} (${rotulosDasProfissoes[idDaProfissao]} ${nivelExigidoDaProfissao})`),
    ...(restantes > 0 ? [`mais ${restantes} ${restantes === 1 ? 'receita' : 'receitas'}`] : []),
    ...(obras ? [`${obras} ${obras === 1 ? 'obra' : 'obras'} da cidade`] : []),
  ]
}
