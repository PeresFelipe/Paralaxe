/** @file Conteúdo da Cidade Viva: 35 projetos que juntam ofícios, caminhos e as masmorras. */
import type { DefinicaoDeProjetoDaCidade, IdDoDistrito, MarcoDaCidade, MaterialDoProjeto } from '@paralaxe/dominio'
import { CONQUISTAS } from '../personagem/conquistas'
import { RECEITAS_INICIAIS_DE_FABRICACAO } from '../oficios/receitasDeFabricacao'

type Oficio = 'mineracao' | 'lenhador' | 'pesca' | 'herbologia' | 'metalurgia' | 'forja' | 'culinaria'
const NOMES_DOS_OFICIOS: Record<Oficio, string> = {
  mineracao: 'Mineração', lenhador: 'Lenhador', pesca: 'Pesca', herbologia: 'Herbologia', metalurgia: 'Metalurgia', forja: 'Forja', culinaria: 'Culinária',
}
/** Nome mostrado ao jogador; um ID errado no catálogo falha na carga em vez de virar uma obra impossível. */
function nomeDe(lista: readonly { id: string; nome: string }[], id: string): string {
  const item = lista.find(candidato => candidato.id === id)
  if (!item) throw new Error(`Obra pede algo que não existe: ${id}`)
  return item.nome
}

const ITENS = {
  cloch: ['material.cloch', 'Cloch'], giuis: ['material.giuis', 'Giúis'], scadan: ['material.scadan', 'Scadán'], neantog: ['material.neantog', 'Neantóg'],
  stan: ['material.stan', 'Stán'], beith: ['material.beith', 'Beith'], breac: ['material.breac', 'Breac'], seamair: ['material.seamair', 'Seamair'],
  copar: ['material.copar', 'Copar'], fearn: ['material.fearn', 'Fearn'], sairdin: ['material.sairdin', 'Sairdín'], caisearbhan: ['material.caisearbhan', 'Caisearbhán'],
  iarann: ['material.iarann', 'Iarann'], saileach: ['material.saileach', 'Saileach'], ronnach: ['material.ronnach', 'Ronnach'], fraoch: ['material.fraoch', 'Fraoch'],
  pena: ['item.espolio.pena', 'Pena'], couro: ['item.espolio.couro', 'Couro'], goma: ['item.espolio.goma', 'Goma'],
  osso: ['item.espolio.osso', 'Osso'], trapo: ['item.espolio.trapo', 'Trapo Antigo'], rubi: ['item.espolio.rubi', 'Rubi da Gruta'],
  viga: ['item.dun-liath.viga', 'Viga de Dún Liath'], sucata: ['item.dun-liath.sucata', 'Sucata de Dún Liath'],
  bronze: ['item.mosteiro.bronze', 'Bronze de Sino'],
} as const

const MARCOS = {
  nivel: (nivel: number): MarcoDaCidade => ({ tipo: 'nivel-personagem', nivel }),
  oficio: (id: Oficio, nivel: number): MarcoDaCidade => ({ tipo: 'profissao', id, nome: NOMES_DOS_OFICIOS[id], nivel }),
  oficioPrestigio: (id: Oficio, nivel: number): MarcoDaCidade => ({ tipo: 'prestigio-profissao', id, nome: NOMES_DOS_OFICIOS[id], nivel }),
  codice: (quantidade: number): MarcoDaCidade => ({ tipo: 'codice', quantidade }),
  desafio: (id: string): MarcoDaCidade => ({ tipo: 'desafio', id, nome: nomeDe(CONQUISTAS, id) }),
  receita: (id: string): MarcoDaCidade => ({ tipo: 'receita', id, nome: nomeDe(RECEITAS_INICIAIS_DE_FABRICACAO, id) }),
  material: (id: keyof typeof ITENS): MarcoDaCidade => ({ tipo: 'material-descoberto', id: ITENS[id][0], nome: ITENS[id][1] }),
  vitoria: { tipo: 'combate-vitoria' } as const,
  dunLiath: { tipo: 'dun-liath' } as const,
  mosteiro: { tipo: 'mosteiro' } as const,
}
function material(id: keyof typeof ITENS, quantidade: number): MaterialDoProjeto {
  return { idDaDefinicao: ITENS[id][0], nome: ITENS[id][1], quantidade }
}
interface Etapa { nome: string; descricao: string; conclusao: string; requisitos: readonly MarcoDaCidade[]; materiais: readonly MaterialDoProjeto[]; ouro: number; dependencias?: DefinicaoDeProjetoDaCidade['dependencias'] }
/**
 * A 1ª obra de cada lugar usa só o começo do jogo. A 2ª e a 3ª pedem ofícios 10 e 20 e um espólio dos caminhos;
 * a 4ª, ofícios 30, um espólio e algo de Dún Liath. Praça, Códice
 * e muralhas têm uma 5ª, com o bronze de Cill Bháite. O tempo total é medido em projetosDaCidade.test.ts.
 */
const ETAPAS: Record<IdDoDistrito, readonly [Etapa, Etapa, Etapa, Etapa, Etapa?]> = {
  praca: [
    { nome: 'Reabrir a Praça', descricao: 'Remova os destroços e reacenda o centro da vila.', conclusao: 'O povo voltou a encontrar um lugar para se reunir.', requisitos: [MARCOS.nivel(1)], materiais: [material('giuis', 3), material('cloch', 2)], ouro: 0 },
    { nome: 'Restaurar os Caminhos', descricao: 'Ligue as antigas ruas da Cidade Livre.', conclusao: 'Passos e carroças retornaram aos caminhos recuperados.', requisitos: [MARCOS.oficio('lenhador', 3)], materiais: [material('beith', 75), material('cloch', 60), material('couro', 12)], ouro: 10 },
    { nome: 'Monumento dos Viajantes', descricao: 'Erga um marco à memória de quem resistiu.', conclusao: 'O monumento conta histórias sem uma palavra.', requisitos: [MARCOS.desafio('desafio.primeira-vitoria')], materiais: [material('stan', 130), material('copar', 200), material('goma', 20)], ouro: 25 },
    { nome: 'Coração da Cidade', descricao: 'Reúna todos os bairros em uma praça renovada.', conclusao: 'A Cidade Livre recuperou seu coração.', requisitos: [MARCOS.codice(10)], materiais: [material('iarann', 300), material('saileach', 300), material('trapo', 35), material('viga', 3)], ouro: 40 },
    { nome: 'Sino da Cidade', descricao: 'Funda um sino novo com o bronze do mosteiro.', conclusao: 'O sino toca ao fim do dia. Ninguém precisa mais contar as horas sozinho.', requisitos: [MARCOS.mosteiro], materiais: [material('iarann', 260), material('trapo', 25), material('bronze', 14)], ouro: 80 },
  ],
  taverna: [
    { nome: 'Reformar o Salão', descricao: 'Devolva calor e abrigo aos viajantes.', conclusao: 'O fogo da Taverna voltou a aquecer os caminhos.', requisitos: [MARCOS.vitoria], materiais: [material('giuis', 5), material('scadan', 2)], ouro: 0 },
    { nome: 'Reforçar as Estruturas', descricao: 'Restabeleça o telhado e os alojamentos.', conclusao: 'Agora há lugar para quem precisa descansar.', requisitos: [MARCOS.oficio('lenhador', 4)], materiais: [material('beith', 70), material('breac', 60), material('couro', 12)], ouro: 10 },
    { nome: 'Ampliar a Hospedaria', descricao: 'Prepare refeições e reabra quartos antigos.', conclusao: 'O cheiro de comida atravessa a praça.', requisitos: [MARCOS.receita('receita.culinaria.assado-scadan')], materiais: [material('fearn', 180), material('breac', 140), material('goma', 25)], ouro: 22 },
    { nome: 'Taverna dos Heróis', descricao: 'Faça do salão um ponto de encontro lendário.', conclusao: 'Um novo capítulo das histórias da Cidade Livre foi escrito.', requisitos: [MARCOS.desafio('desafio.contrato-dun-liath')], materiais: [material('saileach', 280), material('ronnach', 260), material('couro', 60), material('viga', 3)], ouro: 55 },
  ],
  ferreiro: [
    { nome: 'Reacender a Forja', descricao: 'O metal volta a receber forma pelas mãos do artesão.', conclusao: 'O som do metal voltou a ecoar pela Cidade Livre.', requisitos: [MARCOS.receita('receita.metalurgia.tratada-cloch')], materiais: [material('cloch', 5), material('giuis', 3)], ouro: 0 },
    { nome: 'Recuperar as Ferramentas', descricao: 'Reponha tenazes, martelos e madeira de apoio.', conclusao: 'O Ferreiro recuperou suas ferramentas.', requisitos: [MARCOS.oficio('metalurgia', 4)], materiais: [material('stan', 90), material('cloch', 60), material('couro', 15)], ouro: 12 },
    { nome: 'Oficina Avançada', descricao: 'Prepare a oficina para trabalhos de maior precisão.', conclusao: 'Uma nova geração de ferramentas tomou forma.', requisitos: [MARCOS.receita('receita.forja.giuis-bracadeiras')], materiais: [material('copar', 220), material('stan', 120), material('osso', 12)], ouro: 30 },
    { nome: 'Forja-Mestra', descricao: 'Consolide a tradição metalúrgica da cidade.', conclusao: 'A Forja-Mestra iluminou a noite de Paralaxe.', requisitos: [MARCOS.oficio('forja', 8)], materiais: [material('iarann', 420), material('copar', 180), material('osso', 25), material('sucata', 6)], ouro: 70 },
  ],
  mercado: [
    { nome: 'Reformar as Barracas', descricao: 'Troque lonas e tábuas das bancas da praça.', conclusao: 'As bancas ganharam vida nova.', requisitos: [MARCOS.material('giuis')], materiais: [material('giuis', 4), material('cloch', 2)], ouro: 0 },
    { nome: 'Organizar a Feira', descricao: 'Crie espaços seguros para as trocas.', conclusao: 'A feira tornou-se parte da vida da cidade.', requisitos: [MARCOS.oficio('mineracao', 3)], materiais: [material('beith', 70), material('breac', 60), material('pena', 25)], ouro: 15 },
    { nome: 'Rotas Comerciais', descricao: 'Recupere as antigas rotas de abastecimento.', conclusao: 'Novas caravanas cortam os caminhos novamente.', requisitos: [MARCOS.oficio('pesca', 6)], materiais: [material('fearn', 150), material('sairdin', 150), material('goma', 25)], ouro: 35 },
    { nome: 'Grande Mercado', descricao: 'Consolide a Cidade Livre como ponto de troca.', conclusao: 'Os pavilhões mercantis voltaram a prosperar.', requisitos: [MARCOS.codice(15)], materiais: [material('saileach', 260), material('ronnach', 260), material('rubi', 3), material('viga', 3)], ouro: 70 },
  ],
  banco: [
    { nome: 'Arrumar o Depósito', descricao: 'Crie espaço para os suprimentos do povoado.', conclusao: 'O depósito voltou a guardar provisões.', requisitos: [MARCOS.material('cloch')], materiais: [material('giuis', 4), material('cloch', 3)], ouro: 0 },
    { nome: 'Organizar os Estoques', descricao: 'Organize ferramentas e mercadorias.', conclusao: 'Nada mais fica perdido entre os escombros.', requisitos: [MARCOS.oficio('lenhador', 3)], materiais: [material('beith', 100), material('giuis', 60), material('couro', 15)], ouro: 10 },
    { nome: 'Reforçar o Banco', descricao: 'Reforce as portas e os depósitos.', conclusao: 'As reservas estão mais protegidas.', requisitos: [MARCOS.oficio('mineracao', 5)], materiais: [material('fearn', 200), material('copar', 130), material('osso', 12)], ouro: 30 },
    { nome: 'Grande Celeiro', descricao: 'Estabeleça um símbolo de segurança e fartura.', conclusao: 'O banco tornou-se uma promessa de futuro.', requisitos: [MARCOS.oficio('lenhador', 8)], materiais: [material('saileach', 340), material('iarann', 260), material('osso', 25), material('viga', 4)], ouro: 60 },
  ],
  relicario: [
    { nome: 'Recuperar o Altar', descricao: 'Reúna as peças esquecidas do santuário.', conclusao: 'A pedra antiga tornou a receber visitantes.', requisitos: [MARCOS.codice(3)], materiais: [material('cloch', 4), material('neantog', 3)], ouro: 0 },
    { nome: 'Restaurar os Símbolos', descricao: 'Recupere inscrições e relicários antigos.', conclusao: 'As inscrições sobreviventes voltaram à luz.', requisitos: [MARCOS.codice(6)], materiais: [material('stan', 75), material('seamair', 75), material('pena', 20)], ouro: 12 },
    { nome: 'Câmara das Relíquias', descricao: 'Proteja os fragmentos do passado.', conclusao: 'Uma nova câmara foi preparada para as descobertas.', requisitos: [MARCOS.desafio('desafio.codice-10')], materiais: [material('copar', 160), material('caisearbhan', 160), material('trapo', 18)], ouro: 35 },
    { nome: 'Grande Relicário', descricao: 'Consagre a memória da Cidade Livre.', conclusao: 'O relicário se tornou um farol de memória.', requisitos: [MARCOS.dunLiath], materiais: [material('iarann', 260), material('fraoch', 320), material('rubi', 4), material('viga', 2)], ouro: 75 },
  ],
  codice: [
    { nome: 'Salvar os Primeiros Livros', descricao: 'Salve os registros que restaram da cidade.', conclusao: 'As primeiras páginas voltaram às estantes.', requisitos: [MARCOS.codice(2)], materiais: [material('giuis', 5), material('neantog', 2)], ouro: 0 },
    { nome: 'Recuperar os Manuscritos', descricao: 'Reconstrua as estantes danificadas.', conclusao: 'Manuscritos antes esquecidos puderam ser consultados.', requisitos: [MARCOS.codice(5)], materiais: [material('beith', 75), material('seamair', 75), material('pena', 30)], ouro: 12 },
    { nome: 'Restaurar a Biblioteca', descricao: 'Reabra a sala principal de leitura.', conclusao: 'O conhecimento voltou a encontrar abrigo.', requisitos: [MARCOS.codice(10)], materiais: [material('fearn', 160), material('caisearbhan', 160), material('trapo', 18)], ouro: 25 },
    { nome: 'Grande Acervo', descricao: 'Reúna os registros das eras esquecidas.', conclusao: 'A biblioteca voltou a guardar a memória do mundo.', requisitos: [MARCOS.codice(18)], materiais: [material('saileach', 280), material('fraoch', 320), material('trapo', 40), material('viga', 3)], ouro: 70 },
    { nome: 'Ala de Cill Bháite', descricao: 'Seque e guarde os livros que a água não levou.', conclusao: 'Os livros copiados a duas mãos voltaram a ter leitores.', requisitos: [MARCOS.mosteiro], materiais: [material('saileach', 260), material('pena', 80), material('bronze', 10)], ouro: 80 },
  ],
  muralhas: [
    { nome: 'Primeira Paliçada', descricao: 'Proteja o povoado de ameaças próximas.', conclusao: 'O primeiro limite seguro voltou a ser erguido.', requisitos: [MARCOS.vitoria], materiais: [material('giuis', 6), material('cloch', 4)], ouro: 0 },
    { nome: 'Recuperar os Portões', descricao: 'Reforce os caminhos de entrada.', conclusao: 'Os portões estão novamente sob guarda.', requisitos: [MARCOS.nivel(4)], materiais: [material('stan', 90), material('beith', 70), material('couro', 18)], ouro: 15 },
    { nome: 'Reforçar as Torres', descricao: 'Recupere os antigos pontos de observação.', conclusao: 'As torres voltaram a vigiar os arredores.', requisitos: [MARCOS.desafio('desafio.primeira-vitoria')], materiais: [material('copar', 230), material('stan', 140), material('osso', 15)], ouro: 40 },
    { nome: 'Grandes Muralhas', descricao: 'Complete a defesa permanente do refúgio.', conclusao: 'As muralhas da Cidade Livre voltaram a proteger seu povo.', requisitos: [MARCOS.dunLiath], materiais: [material('iarann', 420), material('saileach', 260), material('osso', 30), material('viga', 5)], ouro: 85 },
    { nome: 'Comportas do Rio', descricao: 'Instale comportas que qualquer pessoa consiga abrir.', conclusao: 'O rio tem comportas novas, e a chave fica pendurada à vista de todos.', requisitos: [MARCOS.mosteiro], materiais: [material('iarann', 300), material('couro', 60), material('bronze', 14)], ouro: 90 },
  ],
}

/** IDs não dependem de textos traduzidos nem de posições na interface. */
export const PROJETOS_DA_CIDADE: readonly DefinicaoDeProjetoDaCidade[] = Object.entries(ETAPAS).flatMap(([id, etapas]) => etapas.filter(etapa => etapa !== undefined).map((etapa, indice) => ({
  id: `cidade.${id}.nivel-${indice + 1}`,
  distrito: id as IdDoDistrito,
  nivel: (indice + 1) as 1 | 2 | 3 | 4 | 5,
  ...etapa,
})))

export function obterProjetoDaCidade(id: string): DefinicaoDeProjetoDaCidade | null {
  return PROJETOS_DA_CIDADE.find(projeto => projeto.id === id) ?? null
}
