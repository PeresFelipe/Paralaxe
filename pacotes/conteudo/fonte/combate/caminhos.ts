/**
 * @file Lugares da Aventura, suas criaturas e o saque de cada uma.
 * Cada lugar usa peças e materiais próximos do nível sugerido. Os valores foram medidos por simulação
 * (caminhos.test.ts): lutar rende mais por minuto que trabalhar, mas só com o jogo aberto e com risco,
 * e para um personagem forte cada lugar paga mais que o anterior.
 */
import { PREMIO_DA_PRIMEIRA_ESTRADA } from '@paralaxe/dominio'
import type { DefinicaoDeEquipamento, DefinicaoDeInimigo, DefinicaoDoCaminho, IdDoEfeitoDeCombate, ItemDoSaque, SaqueDaCriatura } from '@paralaxe/dominio'

/** Restos de criaturas. O Mercado compra todos; os preços ficam em mercado.ts. */
export const ESPOLIOS_DOS_CAMINHOS = [
  { id: 'item.espolio.pena', nome: 'Pena' },
  { id: 'item.espolio.couro', nome: 'Couro' },
  { id: 'item.espolio.goma', nome: 'Goma' },
  { id: 'item.espolio.osso', nome: 'Osso' },
  { id: 'item.espolio.trapo', nome: 'Trapo Antigo' },
  { id: 'item.espolio.rubi', nome: 'Rubi da Gruta' },
] as const

/** Peças de cada lugar: as dos chefes completam espaços sem receita, e as armas trazem um elemento que só existe aqui. */
export const EQUIPAMENTOS_DOS_CAMINHOS = [
  { id: 'caminho.colar-de-presas', nome: 'Colar de Presas', espaco: 'amuleto', bonusDeRecursos: { vidaMaxima: 12, folegoMaximo: 8 } },
  { id: 'caminho.coroa-viscosa', nome: 'Coroa Viscosa', espaco: 'cabeca', estatisticaPrincipal: { tipo: 'defesa', valor: 9 }, bonusDeRecursos: { manaMaxima: 12 } },
  { id: 'caminho.manto-do-rei', nome: 'Manto do Rei Esquecido', espaco: 'peitoral', estatisticaPrincipal: { tipo: 'defesa', valor: 24 }, bonusDeRecursos: { vidaMaxima: 15, manaMaxima: 15 } },
  { id: 'caminho.adaga-viscosa', nome: 'Adaga Viscosa', espaco: 'maoPrincipal', estatisticaPrincipal: { tipo: 'ataque', valor: 10 },
    combateDaArma: { tipoDeDano: 'perfuracao', intervaloDeAcaoEmSegundos: 1.5, escalonamento: { forca: 'D', destreza: 'B' }, aplicacoesDeEfeito: [{ situacao: 'veneno', acumulo: 14 }] } },
  { id: 'caminho.lamina-de-geada', nome: 'Lâmina de Geada', espaco: 'maoPrincipal', estatisticaPrincipal: { tipo: 'ataque', valor: 20 },
    combateDaArma: { tipoDeDano: 'gelo', intervaloDeAcaoEmSegundos: 2.1, escalonamento: { forca: 'B', destreza: 'C' }, aplicacoesDeEfeito: [{ situacao: 'congelamento', acumulo: 18 }] } },
  { id: 'caminho.cetro-do-rei', nome: 'Cetro do Rei Esquecido', espaco: 'maoPrincipal', estatisticaPrincipal: { tipo: 'ataque', valor: 22 },
    combateDaArma: { tipoDeDano: 'sagrado', intervaloDeAcaoEmSegundos: 2.4, escalonamento: { forca: 'D', fe: 'B' } } },
  { id: 'caminho.cajado-de-brasa', nome: 'Cajado de Brasa', espaco: 'maoPrincipal', estatisticaPrincipal: { tipo: 'ataque', valor: 28 },
    combateDaArma: { tipoDeDano: 'fogo', intervaloDeAcaoEmSegundos: 2.4, escalonamento: { inteligencia: 'B' }, aplicacoesDeEfeito: [{ situacao: 'queimadura', acumulo: 20 }] } },
  { id: 'caminho.espada-do-dragao', nome: 'Espada do Dragão', espaco: 'maoPrincipal', estatisticaPrincipal: { tipo: 'ataque', valor: 26 },
    combateDaArma: { tipoDeDano: 'fogo', intervaloDeAcaoEmSegundos: 2.1, escalonamento: { forca: 'B', destreza: 'C' }, aplicacoesDeEfeito: [{ situacao: 'queimadura', acumulo: 18 }] } },
  { id: 'caminho.punhal-do-duende', nome: 'Punhal do Duende', espaco: 'maoPrincipal', estatisticaPrincipal: { tipo: 'ataque', valor: 18 },
    combateDaArma: { tipoDeDano: 'perfuracao', intervaloDeAcaoEmSegundos: 1.5, escalonamento: { forca: 'D', destreza: 'B' }, aplicacoesDeEfeito: [{ situacao: 'sangramento', acumulo: 16 }] } },
  { id: 'caminho.anel-de-brasa', nome: 'Anel de Brasa', espaco: 'anel2', bonusDeRecursos: { vidaMaxima: 25, manaMaxima: 15, folegoMaximo: 15 } },
] as const satisfies readonly DefinicaoDeEquipamento[]

type Golpe = DefinicaoDeInimigo['habilidades'][number]
const golpe = (id: string, nome: string, resto: Omit<Golpe, 'id' | 'nome'>): Golpe => ({ id: `inimigo.${id}`, nome, ...resto })
/** Golpe forte com aviso: dá tempo de erguer a guarda e pode ser interrompido. Com `situacao`, acertar já enche o medidor dela. */
const investida = (id: string, nome: string, multiplicadorDeDano: number, segundosDeRecarga = 8, segundosDeAvisoDeAtaque = 1.2, situacao?: IdDoEfeitoDeCombate): Golpe =>
  golpe(id, nome, { segundosDeRecarga, atrasoInicialEmSegundos: 3, multiplicadorDeDano, segundosDeAvisoDeAtaque, interrompivel: true, ...(situacao ? { aplicacoesDeEfeito: [{ situacao, acumulo: 100 }] } : {}) })

export const INIMIGOS_DOS_CAMINHOS: readonly DefinicaoDeInimigo[] = [
  // Estrada Baixa; o Lobo de Estrada, chefe do lugar, fica em combate.ts.
  { id: 'inimigo.galinha', nome: 'Galinha Brava', nivelDeCombate: 1, vidaMaxima: 28, defesa: 0, evasao: 102, precisao: 95, poder: 4, intervaloDeAcaoEmSegundos: 1.8, tipoDeDanoBasico: 'perfuracao', recompensaDeXp: 2, habilidades: [] },
  { id: 'inimigo.rato', nome: 'Rato de Estrada', nivelDeCombate: 1, vidaMaxima: 38, defesa: 2, evasao: 104, precisao: 98, poder: 5, intervaloDeAcaoEmSegundos: 1.7, tipoDeDanoBasico: 'perfuracao', recompensaDeXp: 3, habilidades: [] },
  { id: 'inimigo.porco', nome: 'Porco Bravo', nivelDeCombate: 2, vidaMaxima: 62, defesa: 6, evasao: 90, precisao: 98, poder: 7, intervaloDeAcaoEmSegundos: 2.5, tipoDeDanoBasico: 'impacto', recompensaDeXp: 4,
    habilidades: [investida('porco.cabecada', 'Cabeçada', 1.5, 9)] },
  // Bosque Antigo
  { id: 'inimigo.cogumelo', nome: 'Cogumelo Rabugento', nivelDeCombate: 5, vidaMaxima: 105, defesa: 8, evasao: 90, precisao: 104, poder: 10, intervaloDeAcaoEmSegundos: 2.3, tipoDeDanoBasico: 'impacto', resistenciasADano: { fogo: 'fraco' }, resistenciasAEfeitos: { veneno: 'imune' }, recompensaDeXp: 7,
    habilidades: [investida('cogumelo.esporos', 'Nuvem de Esporos', 0.6, 12, 1.4, 'veneno')] },
  { id: 'inimigo.gosma', nome: 'Gosma do Bosque', nivelDeCombate: 6, vidaMaxima: 130, defesa: 4, evasao: 88, precisao: 104, poder: 10, intervaloDeAcaoEmSegundos: 2.2, tipoDeDanoBasico: 'impacto', resistenciasADano: { impacto: 'resistente', corte: 'fraco' }, resistenciasAEfeitos: { sangramento: 'imune' }, recompensaDeXp: 8,
    habilidades: [golpe('gosma.encolher', 'Encolher', { segundosDeRecarga: 10, multiplicadorDoDanoRecebidoPeloProprio: 0.7, duracaoDoEfeitoProprioEmSegundos: 3 })] },
  { id: 'inimigo.aranha', nome: 'Aranha Negra', nivelDeCombate: 7, vidaMaxima: 115, defesa: 10, evasao: 106, precisao: 110, poder: 10, intervaloDeAcaoEmSegundos: 1.7, tipoDeDanoBasico: 'perfuracao', resistenciasADano: { impacto: 'fraco' }, recompensaDeXp: 9,
    habilidades: [investida('aranha.picada', 'Picada', 1.1, 10, 1.2, 'veneno')] },
  { id: 'inimigo.tronco', nome: 'Tronco Andante', nivelDeCombate: 8, vidaMaxima: 170, defesa: 24, evasao: 82, precisao: 104, poder: 15, intervaloDeAcaoEmSegundos: 2.8, tipoDeDanoBasico: 'impacto', resistenciasADano: { perfuracao: 'resistente', corte: 'fraco', fogo: 'fraco' }, resistenciasAEfeitos: { sangramento: 'imune' }, recompensaDeXp: 11,
    habilidades: [investida('tronco.galhada', 'Galhada', 1.6, 9, 1.4)] },
  { id: 'inimigo.rei-gosma', nome: 'Rei Gosma', nivelDeCombate: 9, vidaMaxima: 235, defesa: 14, evasao: 88, precisao: 108, poder: 13, intervaloDeAcaoEmSegundos: 2.3, tipoDeDanoBasico: 'impacto', resistenciasADano: { impacto: 'resistente', corte: 'fraco' }, resistenciasAEfeitos: { sangramento: 'resistente' }, ehChefe: true, recompensaDeXp: 18,
    habilidades: [investida('rei-gosma.queda', 'Queda Real', 1.9, 9, 1.4)] },
  // Castelo Vazio
  { id: 'inimigo.morcego', nome: 'Morcego da Torre', nivelDeCombate: 12, vidaMaxima: 165, defesa: 10, evasao: 112, precisao: 114, poder: 14, intervaloDeAcaoEmSegundos: 1.5, tipoDeDanoBasico: 'perfuracao', recompensaDeXp: 13, habilidades: [] },
  { id: 'inimigo.esqueleto', nome: 'Esqueleto Vigia', nivelDeCombate: 14, vidaMaxima: 215, defesa: 26, evasao: 96, precisao: 112, poder: 19, intervaloDeAcaoEmSegundos: 2.1, tipoDeDanoBasico: 'corte', resistenciasADano: { impacto: 'fraco', perfuracao: 'resistente', sagrado: 'fraco' }, resistenciasAEfeitos: { sangramento: 'imune', veneno: 'imune' }, recompensaDeXp: 16,
    habilidades: [investida('esqueleto.corte', 'Corte Alto', 1.6)] },
  { id: 'inimigo.fantasma', nome: 'Fantasma Perdido', nivelDeCombate: 15, vidaMaxima: 190, defesa: 12, evasao: 114, precisao: 116, poder: 20, intervaloDeAcaoEmSegundos: 2.2, tipoDeDanoBasico: 'arcano', resistenciasADano: { corte: 'resistente', arcano: 'fraco', sagrado: 'fraco' }, resistenciasAEfeitos: { sangramento: 'imune', veneno: 'imune' }, recompensaDeXp: 17,
    habilidades: [investida('fantasma.toque', 'Toque Gelado', 0.9, 10, 1.2, 'congelamento')] },
  { id: 'inimigo.bau', nome: 'Baú Faminto', nivelDeCombate: 16, vidaMaxima: 260, defesa: 45, evasao: 80, precisao: 110, poder: 23, intervaloDeAcaoEmSegundos: 2.6, tipoDeDanoBasico: 'perfuracao', resistenciasADano: { corte: 'resistente', fogo: 'fraco' }, resistenciasAEfeitos: { sangramento: 'imune', veneno: 'imune' }, recompensaDeXp: 19,
    habilidades: [investida('bau.mordida', 'Mordida', 1.8, 9)] },
  { id: 'inimigo.cavaleiro', nome: 'Cavaleiro Oco', nivelDeCombate: 18, vidaMaxima: 280, defesa: 55, evasao: 94, precisao: 116, poder: 21, intervaloDeAcaoEmSegundos: 2.3, tipoDeDanoBasico: 'corte', resistenciasADano: { corte: 'resistente', impacto: 'fraco' }, resistenciasAEfeitos: { sangramento: 'imune', veneno: 'imune' }, recompensaDeXp: 22,
    habilidades: [investida('cavaleiro.estocada', 'Estocada', 1.7), golpe('cavaleiro.defesa', 'Postura de Defesa', { segundosDeRecarga: 11, multiplicadorDoDanoRecebidoPeloProprio: 0.65, duracaoDoEfeitoProprioEmSegundos: 3 })] },
  { id: 'inimigo.rei-esquecido', nome: 'Rei Esquecido', nivelDeCombate: 20, vidaMaxima: 345, defesa: 32, evasao: 98, precisao: 118, poder: 19, intervaloDeAcaoEmSegundos: 2.4, tipoDeDanoBasico: 'arcano', resistenciasADano: { arcano: 'resistente', sagrado: 'fraco' }, resistenciasAEfeitos: { sangramento: 'imune', veneno: 'resistente' }, ehChefe: true, recompensaDeXp: 36,
    habilidades: [investida('rei-esquecido.chama', 'Chama Verde', 2, 9, 1.5)] },
  // Gruta Funda
  { id: 'inimigo.duende', nome: 'Duende da Gruta', nivelDeCombate: 26, vidaMaxima: 270, defesa: 40, evasao: 110, precisao: 122, poder: 23, intervaloDeAcaoEmSegundos: 1.7, tipoDeDanoBasico: 'corte', recompensaDeXp: 25, habilidades: [] },
  { id: 'inimigo.ogro', nome: 'Ogro da Gruta', nivelDeCombate: 29, vidaMaxima: 360, defesa: 45, evasao: 86, precisao: 116, poder: 31, intervaloDeAcaoEmSegundos: 2.7, tipoDeDanoBasico: 'corte', recompensaDeXp: 32,
    habilidades: [investida('ogro.machadada', 'Machadada', 1.7, 9, 1.4)] },
  { id: 'inimigo.chama', nome: 'Chama Viva', nivelDeCombate: 31, vidaMaxima: 300, defesa: 20, evasao: 112, precisao: 122, poder: 25, intervaloDeAcaoEmSegundos: 2, tipoDeDanoBasico: 'fogo', resistenciasADano: { fogo: 'muito-resistente', gelo: 'fraco', perfuracao: 'resistente' }, resistenciasAEfeitos: { queimadura: 'imune', veneno: 'imune', sangramento: 'imune' }, recompensaDeXp: 34,
    habilidades: [investida('chama.labareda', 'Labareda', 1.1, 10, 1.2, 'queimadura')] },
  { id: 'inimigo.golem', nome: 'Golem de Musgo', nivelDeCombate: 33, vidaMaxima: 350, defesa: 70, evasao: 78, precisao: 114, poder: 30, intervaloDeAcaoEmSegundos: 3, tipoDeDanoBasico: 'impacto', resistenciasADano: { corte: 'resistente', perfuracao: 'resistente', impacto: 'fraco' }, resistenciasAEfeitos: { sangramento: 'imune', veneno: 'imune' }, recompensaDeXp: 40,
    habilidades: [investida('golem.pancada', 'Pancada', 1.8, 10, 1.5)] },
  { id: 'inimigo.dragao-jovem', nome: 'Dragão Jovem', nivelDeCombate: 36, vidaMaxima: 400, defesa: 50, evasao: 100, precisao: 122, poder: 26, intervaloDeAcaoEmSegundos: 2.2, tipoDeDanoBasico: 'fogo', resistenciasADano: { fogo: 'resistente', gelo: 'fraco' }, resistenciasAEfeitos: { queimadura: 'imune' }, recompensaDeXp: 44,
    habilidades: [investida('dragao-jovem.sopro', 'Sopro', 1.3, 8, 1.2, 'queimadura')] },
  { id: 'inimigo.dragao', nome: 'Dragão da Gruta', nivelDeCombate: 40, vidaMaxima: 560, defesa: 60, evasao: 96, precisao: 126, poder: 28, intervaloDeAcaoEmSegundos: 2.4, tipoDeDanoBasico: 'fogo', resistenciasADano: { fogo: 'muito-resistente', gelo: 'fraco' }, resistenciasAEfeitos: { queimadura: 'imune' }, ehChefe: true, recompensaDeXp: 80,
    habilidades: [investida('dragao.sopro', 'Sopro de Fogo', 1.9, 10, 1.6, 'queimadura')] },
]

export const CAMINHOS: readonly DefinicaoDoCaminho[] = [
  { id: 'estrada', nome: 'Estrada Baixa', descricao: 'Bichos soltos perto do portão.', nivelSugerido: 1, idDoInimigoQueAbre: null,
    idsDosInimigos: ['inimigo.galinha', 'inimigo.rato', 'inimigo.porco', 'inimigo.estrada-lobo'], idDoChefe: 'inimigo.estrada-lobo' },
  { id: 'bosque', nome: 'Bosque Antigo', descricao: 'As árvores aqui se mexem.', nivelSugerido: 5, idDoInimigoQueAbre: 'inimigo.estrada-lobo',
    idsDosInimigos: ['inimigo.cogumelo', 'inimigo.gosma', 'inimigo.aranha', 'inimigo.tronco', 'inimigo.rei-gosma'], idDoChefe: 'inimigo.rei-gosma' },
  { id: 'castelo', nome: 'Castelo Vazio', descricao: 'Vazio de gente, não de moradores.', nivelSugerido: 15, idDoInimigoQueAbre: 'inimigo.rei-gosma',
    idsDosInimigos: ['inimigo.morcego', 'inimigo.esqueleto', 'inimigo.fantasma', 'inimigo.bau', 'inimigo.cavaleiro', 'inimigo.rei-esquecido'], idDoChefe: 'inimigo.rei-esquecido' },
  { id: 'gruta', nome: 'Gruta Funda', descricao: 'O calor vem de quem dorme no fundo.', nivelSugerido: 30, idDoInimigoQueAbre: 'inimigo.rei-esquecido',
    idsDosInimigos: ['inimigo.duende', 'inimigo.ogro', 'inimigo.chama', 'inimigo.golem', 'inimigo.dragao-jovem', 'inimigo.dragao'], idDoChefe: 'inimigo.dragao' },
]

const item = (idDaDefinicao: string, chance: number, minimo = 1, maximo = minimo): ItemDoSaque => ({ idDaDefinicao, chance, minimo, maximo })
const peca = (idDaDefinicao: string, chance: number): ItemDoSaque => ({ idDaDefinicao, chance, minimo: 1, maximo: 1, equipamento: true })
const moedas = (chance: number, minimo: number, maximo = minimo) => ({ chance, minimo, maximo })

/** Por criatura: moedas, itens e o prêmio único da primeira vitória. */
export const SAQUES: Readonly<Record<string, SaqueDaCriatura>> = {
  'inimigo.galinha': { moedas: null, itens: [item('item.espolio.pena', 0.3)], primeiraVitoria: { moedas: 3, xp: 10 } },
  'inimigo.rato': { moedas: moedas(0.1, 1), itens: [item('item.espolio.couro', 0.15), item('material.neantog', 0.25)], primeiraVitoria: { moedas: 4, xp: 15 } },
  'inimigo.porco': { moedas: null, itens: [item('item.espolio.couro', 0.3), item('material.giuis', 0.3)], primeiraVitoria: { moedas: 6, xp: 20 } },
  'inimigo.estrada-lobo': { moedas: null, itens: [item('item.espolio.couro', 0.25), peca('caminho.colar-de-presas', 0.03)], primeiraVitoria: PREMIO_DA_PRIMEIRA_ESTRADA },
  'inimigo.cogumelo': { moedas: null, itens: [item('material.seamair', 0.8, 2, 5), item('material.neantog', 0.6, 2, 4)], primeiraVitoria: { moedas: 8, xp: 40 } },
  'inimigo.gosma': { moedas: null, itens: [item('item.espolio.goma', 0.55)], primeiraVitoria: { moedas: 8, xp: 45 } },
  'inimigo.aranha': { moedas: null, itens: [item('item.espolio.goma', 0.3), item('item.espolio.trapo', 0.15)], primeiraVitoria: { moedas: 10, xp: 50 } },
  'inimigo.tronco': { moedas: null, itens: [item('material.giuis', 0.8, 3, 6), item('material.beith', 0.9, 3, 6)], primeiraVitoria: { moedas: 12, xp: 60 } },
  'inimigo.rei-gosma': { moedas: moedas(0.5, 1, 2), itens: [item('item.espolio.goma', 0.5), peca('caminho.coroa-viscosa', 0.06), peca('caminho.adaga-viscosa', 0.04)], primeiraVitoria: { moedas: 40, xp: 150 } },
  'inimigo.morcego': { moedas: null, itens: [item('item.espolio.couro', 0.6)], primeiraVitoria: { moedas: 14, xp: 80 } },
  'inimigo.esqueleto': { moedas: null, itens: [item('item.espolio.osso', 0.5), item('material.stan', 0.5, 1, 3)], primeiraVitoria: { moedas: 16, xp: 95 } },
  'inimigo.fantasma': { moedas: null, itens: [item('item.espolio.trapo', 0.45), item('item.consumivel.carmesim-frasco', 0.03)], primeiraVitoria: { moedas: 18, xp: 105 } },
  'inimigo.bau': { moedas: moedas(0.7, 1, 5), itens: [item('material.copar', 0.4, 1, 3)], primeiraVitoria: { moedas: 25, xp: 115 } },
  'inimigo.cavaleiro': { moedas: moedas(0.3, 1, 3), itens: [item('item.espolio.osso', 0.4), item('material.iarann', 0.6, 1, 3), peca('caminho.lamina-de-geada', 0.02)], primeiraVitoria: { moedas: 25, xp: 130 } },
  'inimigo.rei-esquecido': { moedas: moedas(0.6, 1, 4), itens: [item('item.espolio.osso', 0.4), peca('caminho.manto-do-rei', 0.05), peca('caminho.cetro-do-rei', 0.04), item('item.consumivel.carmesim-frasco', 0.05)], primeiraVitoria: { moedas: 80, xp: 400 } },
  'inimigo.duende': { moedas: moedas(0.7, 1, 4), itens: [item('material.copar', 0.4, 1, 3), peca('caminho.punhal-do-duende', 0.03)], primeiraVitoria: { moedas: 30, xp: 180 } },
  'inimigo.ogro': { moedas: null, itens: [item('item.espolio.couro', 0.6, 1, 3), item('material.iarann', 0.6, 1, 3)], primeiraVitoria: { moedas: 35, xp: 220 } },
  'inimigo.chama': { moedas: null, itens: [item('item.espolio.rubi', 0.09), item('material.luaidhe', 0.7), peca('caminho.cajado-de-brasa', 0.02)], primeiraVitoria: { moedas: 35, xp: 230 } },
  'inimigo.golem': { moedas: null, itens: [item('material.luaidhe', 0.8, 2, 4), item('material.airgead', 0.6, 1, 3), item('item.espolio.rubi', 0.08)], primeiraVitoria: { moedas: 40, xp: 260 } },
  'inimigo.dragao-jovem': { moedas: moedas(0.5, 1, 4), itens: [item('item.espolio.rubi', 0.1)], primeiraVitoria: { moedas: 45, xp: 300 } },
  'inimigo.dragao': { moedas: moedas(1, 2, 6), itens: [item('item.espolio.rubi', 0.18), peca('caminho.anel-de-brasa', 0.04), peca('caminho.espada-do-dragao', 0.03), item('item.consumivel.carmesim-frasco', 0.05)], primeiraVitoria: { moedas: 200, xp: 1000 } },
}

export function obterSaque(idDoInimigo: string): SaqueDaCriatura {
  const saque = Object.hasOwn(SAQUES, idDoInimigo) ? SAQUES[idDoInimigo] : undefined
  if (!saque) throw new Error('Esta criatura não vive em nenhum caminho.')
  return saque
}
