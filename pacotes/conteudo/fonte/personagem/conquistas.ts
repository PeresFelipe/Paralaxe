/**
 * @file Catálogo das conquistas. Cada uma é calculada do que a partida já guarda, então vale também para quem jogou antes.
 * Os IDs são gravados no save: nunca mudam nem são reaproveitados. Os `desafio.*` são os mais antigos, e alguns abrem obras da Cidade.
 */
import {
  AMPLIACOES_DE_ESPACO, ANIMO_MAXIMO, contarCapitulosConcluidos, contarMemoriasOuvidas, contarVitorias, ESPACOS_DAS_CARTAS, IDS_DAS_PROFISSOES,
  IDS_DOS_DISTRITOS, MEMORIAS_DA_PEDRA, NIVEL_MAXIMO_DA_CARTA, TOTAL_DE_OBRAS, obterDificuldadesVencidas, obterNivelMaximoDoDistrito, obterAnimo, obterNivelDaCarta, RARIDADES_DO_EQUIPAMENTO,
  totalDeMelhoriasDaCidade, type DificuldadeDaMasmorra, type IdDaProfissao, type PartidaLocal, type RaridadeDoEquipamento,
} from '@paralaxe/dominio'
import { CAMINHOS } from '../combate/caminhos'
import { CARTAS } from '../cartas/cartas'

export const CATEGORIAS_DAS_CONQUISTAS = [
  { id: 'oficios', nome: 'Ofícios' },
  { id: 'luta', nome: 'Lutas' },
  { id: 'dun-liath', nome: 'Dún Liath' },
  { id: 'cill-bhaite', nome: 'Cill Bháite' },
  { id: 'equipamento', nome: 'Equipamentos' },
  { id: 'cartas', nome: 'Cartas' },
  { id: 'cidade', nome: 'Cidade' },
  { id: 'heroi', nome: 'Herói' },
] as const
export type CategoriaDaConquista = (typeof CATEGORIAS_DAS_CONQUISTAS)[number]['id']

export interface Conquista {
  id: string
  categoria: CategoriaDaConquista
  nome: string
  descricao: string
  alvo: number
  moedas: number
  progresso(partida: PartidaLocal): number
}

type Medida = (partida: PartidaLocal) => number
const reunir = (categoria: CategoriaDaConquista, linhas: readonly (readonly [id: string, nome: string, descricao: string, alvo: number, moedas: number, progresso: Medida])[]): Conquista[] =>
  linhas.map(([id, nome, descricao, alvo, moedas, progresso]) => ({ id, categoria, nome, descricao, alvo, moedas, progresso }))

const receitas: Medida = partida => partida.jornada.idsDasReceitasFabricadas.length
const descobertas: Medida = partida => partida.codice.idsDescobertos.length
const descobertasDe = (categoria: string): Medida => partida => partida.codice.idsDescobertos.filter(id => id.startsWith(`${categoria}.`)).length
/** Um ofício com Prestígio já passou por todos os níveis. */
const oficiosNoNivel = (nivel: number): Medida => partida => IDS_DAS_PROFISSOES.filter(id => partida.profissoes[id].prestigio > 0 || partida.profissoes[id].nivel >= nivel).length
const nivelDoOficio = (id: IdDaProfissao, alvo: number): Medida => partida => partida.profissoes[id].prestigio > 0 ? alvo : Math.min(alvo, partida.profissoes[id].nivel)
const oficiosComPrestigio: Medida = partida => IDS_DAS_PROFISSOES.filter(id => partida.profissoes[id].prestigio > 0).length

const vitorias = (id: string): Medida => partida => contarVitorias(partida, `inimigo.${id}`)
const CRIATURAS = CAMINHOS.flatMap(({ idsDosInimigos }) => idsDosInimigos)
const todasAsVitorias: Medida = partida => CRIATURAS.reduce((soma, id) => soma + contarVitorias(partida, id), 0)
const criaturasDo = (idDoCaminho: string) => CAMINHOS.find(({ id }) => id === idDoCaminho)!.idsDosInimigos
const vencidas = (ids: readonly string[], vezes = 1): Medida => partida => ids.filter(id => contarVitorias(partida, id) >= vezes).length

const pecas = ({ personagem }: PartidaLocal) => [...personagem.itensDeEquipamento, ...personagem.banco.itensDeEquipamento]
const pecaDaRaridade = (minima: RaridadeDoEquipamento): Medida => partida =>
  Number(pecas(partida).some(({ raridade }) => RARIDADES_DO_EQUIPAMENTO.indexOf(raridade ?? 'comum') >= RARIDADES_DO_EQUIPAMENTO.indexOf(minima)))
const pecaComReforco = (nivel: number): Medida => partida => Number(pecas(partida).some(({ nivelDeReforco }) => nivelDeReforco >= nivel))

const cartasObtidas: Medida = partida => partida.cartas.idsDasCartasObtidas.length
const cartasNoNivel = (nivel: number): Medida => partida => partida.cartas.idsDasCartasObtidas.filter(id => obterNivelDaCarta(partida, id) >= nivel).length
const cartasEquipadas: Medida = ({ cartas }) => ESPACOS_DAS_CARTAS.filter(espaco => cartas.cartasEquipadasPorProfissao[espaco]).length

const obras: Medida = partida => totalDeMelhoriasDaCidade(partida.legado)
const quadros: Medida = partida => partida.pedidos?.quadrosFechados ?? 0
const ampliacoes: Medida = ({ personagem: { ampliacoes: compradas } }) => (compradas?.bolsa ?? 0) + (compradas?.banco ?? 0)
const venceuDunLiath = (dificuldade: 'normal' | 'dificil' | 'impossivel'): Medida => partida => Number(partida.masmorra.dificuldadesConcluidas?.includes(dificuldade) ?? false)
const venceuMosteiro = (dificuldade: DificuldadeDaMasmorra): Medida => partida => Number(obterDificuldadesVencidas(partida.masmorra, 'cill-bhaite').includes(dificuldade))
const conhece = (id: string): Medida => partida => Number(partida.codice.idsDescobertos.includes(id))

const OFICIOS_EM_TEXTO: Readonly<Record<IdDaProfissao, { nome: string; no10: string; no50: string }>> = {
  mineracao: { nome: 'Mineração', no10: 'Primeiro veio', no50: 'Fundo da montanha' },
  lenhador: { nome: 'Lenhador', no10: 'Cheiro de serragem', no50: 'A voz da floresta' },
  pesca: { nome: 'Pesca', no10: 'Linha na água', no50: 'Quem conhece a maré' },
  herbologia: { nome: 'Herbologia', no10: 'Folha por folha', no50: 'Jardim sem cerca' },
  metalurgia: { nome: 'Metalurgia', no10: 'Metal derretido', no50: 'Fogo na medida' },
  forja: { nome: 'Forja', no10: 'Primeiras marteladas', no50: 'Bigorna marcada' },
  culinaria: { nome: 'Culinária', no10: 'Panela no fogo', no50: 'Mesa farta' },
}

/** O prêmio cresce com o tempo que a conquista exige. */
export const CONQUISTAS: readonly Conquista[] = [
  ...reunir('oficios', [
    ['desafio.primeira-receita', 'Mãos à obra', 'Conclua sua primeira receita.', 1, 10, receitas],
    ['conquista.receitas-10', 'Caderno manchado', 'Conclua 10 receitas diferentes.', 10, 25, receitas],
    ['conquista.receitas-30', 'Livro de receitas', 'Conclua 30 receitas diferentes.', 30, 50, receitas],
    ['conquista.receitas-60', 'Oficina sempre acesa', 'Conclua 60 receitas diferentes.', 60, 100, receitas],
    ['conquista.receitas-100', 'Quase tudo feito à mão', 'Conclua 100 receitas diferentes.', 100, 200, receitas],
    ...IDS_DAS_PROFISSOES.flatMap(id => ([[10, 15, OFICIOS_EM_TEXTO[id].no10], [50, 60, OFICIOS_EM_TEXTO[id].no50]] as const).map(([nivel, moedas, nome]) =>
      [`conquista.${id}-${nivel}`, nome, `Chegue ao nível ${nivel} em ${OFICIOS_EM_TEXTO[id].nome}.`, nivel, moedas, nivelDoOficio(id, nivel)] as const)),
    ['conquista.oficios-10', 'Sete ferramentas', 'Leve os 7 ofícios ao nível 10.', 7, 60, oficiosNoNivel(10)],
    ['conquista.oficios-50', 'Pau para toda obra', 'Leve os 7 ofícios ao nível 50.', 7, 200, oficiosNoNivel(50)],
    ['desafio.primeiro-oficio-prestigio', 'Mestre de ofício', 'Alcance Prestígio I em um ofício.', 1, 100, partida => Math.min(1, oficiosComPrestigio(partida))],
    ['conquista.oficios-prestigio', 'Sete mestrias', 'Alcance Prestígio I nos 7 ofícios.', 7, 250, oficiosComPrestigio],
    ['conquista.oficio-prestigio-3', 'Do começo, outra vez', 'Alcance Prestígio III em um ofício.', 3, 250, partida => Math.max(...IDS_DAS_PROFISSOES.map(id => partida.profissoes[id].prestigio))],
  ]),
  ...reunir('luta', [
    ['desafio.primeira-vitoria', 'A estrada não perdoa', 'Vença o Lobo de Estrada, na Estrada Baixa.', 1, 15, partida => Number(partida.combate.loboDerrotado)],
    ['desafio.rei-gosma', 'Coroa de gosma', 'Vença o Rei Gosma, no Bosque Antigo.', 1, 30, vitorias('rei-gosma')],
    ['desafio.rei-esquecido', 'O trono vazio', 'Vença o Rei Esquecido, no Castelo Vazio.', 1, 60, vitorias('rei-esquecido')],
    ['desafio.dragao', 'Fim da gruta', 'Vença o Dragão da Gruta.', 1, 150, vitorias('dragao')],
    ['conquista.vitorias-10', 'Pegando o jeito', 'Vença 10 lutas nos caminhos.', 10, 10, todasAsVitorias],
    ['conquista.vitorias-100', 'Braço firme', 'Vença 100 lutas nos caminhos.', 100, 30, todasAsVitorias],
    ['conquista.vitorias-500', 'Caminho aberto', 'Vença 500 lutas nos caminhos.', 500, 80, todasAsVitorias],
    ['conquista.vitorias-2000', 'Lenda das estradas', 'Vença 2.000 lutas nos caminhos.', 2000, 200, todasAsVitorias],
    ['conquista.caminho-estrada', 'Conheço esta estrada', 'Vença cada criatura da Estrada Baixa.', criaturasDo('estrada').length, 15, vencidas(criaturasDo('estrada'))],
    ['conquista.caminho-bosque', 'Entre as raízes', 'Vença cada criatura do Bosque Antigo.', criaturasDo('bosque').length, 30, vencidas(criaturasDo('bosque'))],
    ['conquista.caminho-castelo', 'Hóspede do castelo', 'Vença cada criatura do Castelo Vazio.', criaturasDo('castelo').length, 60, vencidas(criaturasDo('castelo'))],
    ['conquista.caminho-gruta', 'Até o último túnel', 'Vença cada criatura da Gruta Funda.', criaturasDo('gruta').length, 120, vencidas(criaturasDo('gruta'))],
    ['conquista.caminhos-10', 'Caçada completa', 'Vença 10 vezes cada criatura dos caminhos.', CRIATURAS.length, 200, vencidas(CRIATURAS, 10)],
    ['conquista.galinha-50', 'Revolta no galinheiro', 'Vença 50 Galinhas Bravas.', 50, 15, vitorias('galinha')],
    ['conquista.rato-100', 'Praga controlada', 'Vença 100 Ratos de Estrada.', 100, 25, vitorias('rato')],
    ['conquista.lobo-25', 'Líder da matilha', 'Vença 25 vezes o Lobo de Estrada.', 25, 30, vitorias('estrada-lobo')],
    ['conquista.bau-25', 'Olho no baú', 'Vença 25 Baús Famintos.', 25, 40, vitorias('bau')],
    ['conquista.cavaleiro-25', 'Armadura sem dono', 'Vença 25 Cavaleiros Ocos.', 25, 50, vitorias('cavaleiro')],
    ['conquista.golem-25', 'Quebra-pedra', 'Vença 25 Golens de Musgo.', 25, 60, vitorias('golem')],
    ['conquista.rei-gosma-10', 'Rei de novo, não', 'Vença 10 vezes o Rei Gosma.', 10, 40, vitorias('rei-gosma')],
    ['conquista.rei-esquecido-10', 'Impossível esquecer', 'Vença 10 vezes o Rei Esquecido.', 10, 80, vitorias('rei-esquecido')],
    ['conquista.dragao-10', 'Quem tem medo de dragão?', 'Vença 10 vezes o Dragão da Gruta.', 10, 150, vitorias('dragao')],
  ]),
  ...reunir('dun-liath', [
    ['desafio.contrato-dun-liath', 'A Fortaleza Cinzenta', 'Conclua o contrato de Dún Liath.', 1, 40, partida => Number(partida.masmorra.contratoConcluido)],
    ['conquista.dun-liath-normal', 'De volta à fortaleza', 'Conclua Dún Liath na dificuldade Normal.', 1, 60, venceuDunLiath('normal')],
    ['conquista.dun-liath-dificil', 'Muralha contra muralha', 'Conclua Dún Liath na dificuldade Difícil.', 1, 120, venceuDunLiath('dificil')],
    ['conquista.dun-liath-impossivel', 'Impossível, até ontem', 'Conclua Dún Liath na dificuldade Impossível.', 1, 250, venceuDunLiath('impossivel')],
    ['conquista.salas-10', 'Mapa rabiscado', 'Conheça 10 salas de Dún Liath.', 10, 20, partida => partida.codice.idsDescobertos.filter(id => id.startsWith('sala.') && !id.startsWith('sala.sala.mosteiro.')).length],
    ['conquista.protetor', 'A palavra final', 'Decida o destino do Protetor, em Dún Liath.', 1, 20, partida => Number(partida.masmorra.dunLiathProtetor !== null)],
    ['conquista.incursao', 'Sem encostar na espada', 'Tenha sucesso em uma Incursão Automática.', 1, 30, partida => Number(partida.masmorra.ultimaIncursaoAutomatica?.sucesso ?? false)],
    ['conquista.primeira-memoria', 'A pedra fala', 'Ouça uma memória da Pedra Sem Nome.', 1, 10, partida => Math.min(1, contarMemoriasOuvidas(partida.codice.idsDescobertos))],
    ['desafio.nome-da-pedra', 'O nome da pedra', `Ouça as ${MEMORIAS_DA_PEDRA.length} memórias da Pedra Sem Nome, em Dún Liath.`, MEMORIAS_DA_PEDRA.length, 60, partida => contarMemoriasOuvidas(partida.codice.idsDescobertos)],
    ['conquista.selo', 'Selo reencontrado', 'Encontre o Selo de Dún Liath.', 1, 150, partida => Number(partida.codice.idsDescobertos.includes('equipamento.reliquia.selo-de-dun-liath'))],
  ]),
  ...reunir('cill-bhaite', [
    ['conquista.mosteiro-facil', 'O último dobre', 'Vença o Sineiro, em Cill Bháite.', 1, 60, partida => Math.min(1, obterDificuldadesVencidas(partida.masmorra, 'cill-bhaite').length)],
    ['conquista.mosteiro-normal', 'Pés molhados', 'Conclua Cill Bháite na dificuldade Normal.', 1, 90, venceuMosteiro('normal')],
    ['conquista.mosteiro-dificil', 'Contra a corrente', 'Conclua Cill Bháite na dificuldade Difícil.', 1, 160, venceuMosteiro('dificil')],
    ['conquista.mosteiro-impossivel', 'Fôlego de peixe', 'Conclua Cill Bháite na dificuldade Impossível.', 1, 300, venceuMosteiro('impossivel')],
    ['conquista.mosteiro-duas-aguas', 'Maré baixa, maré alta', 'Conheça a Cripta e o Coro Alto, em Cill Bháite.', 2, 40, partida => conhece('sala.sala.mosteiro.cripta')(partida) + conhece('sala.sala.mosteiro.coro')(partida)],
  ]),
  ...reunir('equipamento', [
    ['conquista.peca-incomum', 'Um pouco melhor', 'Tenha uma peça Incomum ou melhor.', 1, 15, pecaDaRaridade('incomum')],
    ['conquista.peca-rara', 'Brilho azul', 'Tenha uma peça Rara ou melhor.', 1, 30, pecaDaRaridade('raro')],
    ['conquista.peca-epica', 'Digna de canção', 'Tenha uma peça Épica ou melhor.', 1, 80, pecaDaRaridade('epico')],
    ['conquista.peca-lendaria', 'Coisa de lenda', 'Tenha uma peça Lendária ou melhor.', 1, 200, pecaDaRaridade('lendario')],
    ['conquista.reforco-1', 'Mais uma camada', 'Reforce uma peça de equipamento.', 1, 20, pecaComReforco(1)],
    ['conquista.reforco-2', 'Sem ponto fraco', 'Leve uma peça ao reforço +2.', 1, 50, pecaComReforco(2)],
    ['conquista.vestido-8', 'Dos pés à cabeça', 'Use 8 peças de equipamento ao mesmo tempo.', 8, 25, partida => Object.values(partida.personagem.equipamento).filter(Boolean).length],
    ['conquista.pecas-15', 'Arsenal modesto', 'Conheça 15 equipamentos diferentes.', 15, 25, descobertasDe('equipamento')],
    ['conquista.pecas-35', 'Parede de armas', 'Conheça 35 equipamentos diferentes.', 35, 60, descobertasDe('equipamento')],
    ['conquista.pecas-60', 'Museu particular', 'Conheça 60 equipamentos diferentes.', 60, 150, descobertasDe('equipamento')],
  ]),
  ...reunir('cartas', [
    ['conquista.primeira-carta', 'Primeira mão', 'Abra um pacote de cartas.', 1, 10, partida => Math.min(1, cartasObtidas(partida))],
    ['conquista.cartas-10', 'Coleção começada', 'Tenha 10 cartas diferentes.', 10, 30, cartasObtidas],
    ['conquista.cartas-20', 'Faltam poucas', 'Tenha 20 cartas diferentes.', 20, 60, cartasObtidas],
    ['conquista.cartas-todas', 'Álbum completo', `Tenha as ${CARTAS.length} cartas.`, CARTAS.length, 150, cartasObtidas],
    ['conquista.carta-equipada', 'Carta na manga', 'Equipe uma carta.', 1, 10, partida => Math.min(1, cartasEquipadas(partida))],
    ['conquista.cartas-equipadas', 'Uma para cada hora', `Equipe cartas nos ${ESPACOS_DAS_CARTAS.length} espaços: os 7 ofícios e a luta.`, ESPACOS_DAS_CARTAS.length, 50, cartasEquipadas],
    ['conquista.carta-nivel-2', 'Repetida que ajuda', 'Leve uma carta ao nível 2.', 1, 15, partida => Math.min(1, cartasNoNivel(2)(partida))],
    ['conquista.carta-maxima', 'Carta marcada', 'Leve uma carta ao nível máximo.', 1, 60, partida => Math.min(1, cartasNoNivel(NIVEL_MAXIMO_DA_CARTA)(partida))],
    ['conquista.cartas-maximas', 'Mão imbatível', 'Leve 10 cartas ao nível máximo.', 10, 150, cartasNoNivel(NIVEL_MAXIMO_DA_CARTA)],
  ]),
  ...reunir('cidade', [
    ['conquista.obras-1', 'Primeira pedra', 'Conclua uma obra na Cidade.', 1, 10, obras],
    ['conquista.obras-bairros', 'Luz em cada janela', `Conclua uma obra em cada um dos ${IDS_DOS_DISTRITOS.length} lugares da Cidade.`, IDS_DOS_DISTRITOS.length, 40, ({ legado }) => IDS_DOS_DISTRITOS.filter(id => legado.distritos[id] > 0).length],
    ['conquista.obras-16', 'Metade do caminho', 'Conclua 16 obras na Cidade.', 16, 80, obras],
    ['conquista.bairro-completo', 'Do telhado ao chão', 'Conclua todas as obras de um lugar da Cidade.', 1, 50, ({ legado }) => Number(IDS_DOS_DISTRITOS.some(id => legado.distritos[id] >= obterNivelMaximoDoDistrito(id)))],
    ['conquista.obras-todas', 'Cidade Livre', 'Conclua todas as obras da Cidade.', TOTAL_DE_OBRAS, 250, obras],
    ['conquista.quadros-1', 'Favor feito', 'Feche um Quadro de Pedidos.', 1, 10, quadros],
    ['conquista.quadros-10', 'Rosto conhecido', 'Feche 10 Quadros de Pedidos.', 10, 40, quadros],
    ['conquista.quadros-50', 'Pode contar comigo', 'Feche 50 Quadros de Pedidos.', 50, 120, quadros],
    ['conquista.historia-maeve', 'Lugar à mesa', 'Termine a história de Maeve.', 3, 30, partida => contarCapitulosConcluidos(partida, 'missao.maeve')],
    ['conquista.historia-orla', 'Tinta e verdade', 'Termine a história de Orla.', 3, 40, partida => contarCapitulosConcluidos(partida, 'missao.orla')],
    ['conquista.ampliacao-1', 'Cabe mais um', 'Amplie a bolsa ou o banco.', 1, 10, ampliacoes],
    ['conquista.ampliacoes-todas', 'Cabe tudo', 'Compre todas as ampliações da bolsa e do banco.', AMPLIACOES_DE_ESPACO.bolsa.maximo + AMPLIACOES_DE_ESPACO.banco.maximo, 80, ampliacoes],
  ]),
  ...reunir('heroi', [
    ['conquista.nivel-10', 'Já sei me virar', 'Chegue ao nível 10 de personagem.', 10, 20, ({ personagem }) => personagem.nivel],
    ['conquista.nivel-25', 'Nome nas conversas', 'Chegue ao nível 25 de personagem.', 25, 50, ({ personagem }) => personagem.nivel],
    ['conquista.nivel-50', 'Lenda local', 'Chegue ao nível 50 de personagem.', 50, 100, ({ personagem }) => personagem.nivel],
    ['desafio.primeiro-prestigio', 'Um novo legado', 'Alcance o Prestígio I do personagem.', 1, 200, ({ personagem }) => Math.min(1, personagem.prestigio.nivel)],
    ['conquista.prestigio-3', 'Três vidas de histórias', 'Alcance o Prestígio III do personagem.', 3, 300, ({ personagem }) => personagem.prestigio.nivel],
    ['conquista.oficios-provados', 'Um pouco de tudo', 'Ganhe experiência nos 7 ofícios.', 7, 15, descobertasDe('oficio')],
    ['conquista.animo-cheio', 'Descanso merecido', `Junte ${ANIMO_MAXIMO} pontos de Ânimo.`, ANIMO_MAXIMO, 15, partida => obterAnimo(partida).pontos],
    ['conquista.moedas-500', 'Bolso pesado', 'Tenha 500 moedas ao mesmo tempo.', 500, 15, ({ personagem }) => personagem.ouro],
    ['conquista.moedas-5000', 'Cofre particular', 'Tenha 5.000 moedas ao mesmo tempo.', 5000, 60, ({ personagem }) => personagem.ouro],
    ['desafio.codice-10', 'Olhos atentos', 'Tenha 10 descobertas no Códice.', 10, 15, descobertas],
    ['conquista.codice-50', 'Curiosidade sem fim', 'Tenha 50 descobertas no Códice.', 50, 30, descobertas],
    ['conquista.codice-150', 'Memória da Cidade', 'Tenha 150 descobertas no Códice.', 150, 80, descobertas],
    ['conquista.codice-300', 'Biblioteca viva', 'Tenha 300 descobertas no Códice.', 300, 200, descobertas],
  ]),
]
