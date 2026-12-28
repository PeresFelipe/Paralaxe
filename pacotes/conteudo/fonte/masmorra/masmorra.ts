/**
 * @file Mapa declarativo de Dún Liath na dificuldade fácil.
 * As saídas por ID formam o grafo de avanço; os efeitos dos eventos, saques e decisões
 * são executados em dominio/masmorra.ts quando a sala é resolvida.
 */
import type { DefinicaoDeMasmorra } from '@paralaxe/dominio'
import { CILL_BHAITE_DIFICIL, CILL_BHAITE_FACIL, CILL_BHAITE_IMPOSSIVEL, CILL_BHAITE_NORMAL } from './mosteiro'

/** Define entrada, ramificação inicial, convergência, recuperação e chefe. A sala final não possui próximas saídas. */
export const DUN_LIATH_FACIL = {
  id: "masmorra.dun-liath.facil",
  nome: 'Dún Liath — A Fortaleza Cinzenta',
  dificuldade: "facil",
  idDaSalaInicial: "sala.entrada",
  salas: [
    { id: "sala.entrada", nome: 'Portão Quebrado', tipo: "entrada", idsDasProximasSalas: ["sala.patio"] },
    { id: "sala.patio", nome: 'Pátio Afundado', tipo: "evento", idsDasProximasSalas: ["sala.alojamentos", "sala.administracao"] },
    { id: "sala.alojamentos", nome: 'Alojamentos em Ruínas', tipo: "combate", idDaDefinicaoDoInimigo: "inimigo.crubach", idsDasProximasSalas: ["sala.depositos"] },
    { id: "sala.administracao", nome: 'Ala Administrativa', tipo: "evento", idsDasProximasSalas: ["sala.tratado", "sala.aposentos-oficial"], pistasDasSaidas: { "sala.tratado": "Papéis úmidos cobrem o chão até o arquivo.", "sala.aposentos-oficial": "Uma porta fechada à chave, com a fechadura tomada pela ferrugem." } },
    { id: "sala.aposentos-oficial", nome: 'Aposentos do Oficial', tipo: "secreta", requisitoDeItemParaEntrar: "item.chave.enferrujada", descricao: "Um quarto que ninguém abriu desde a guerra. No diário, o oficial anota que os registros verdadeiros ficaram atrás de uma porta sem insígnia, que só o lacre do comandante abre.", idsDasProximasSalas: ["sala.tratado"] },
    { id: "sala.tratado", nome: 'Arquivo Partido', tipo: "tesouro", idsDasProximasSalas: ["sala.depositos", "sala.secreta.lacre"] },
    { id: "sala.secreta.lacre", nome: "Câmara do Comandante", tipo: "secreta", requisitoDeItemParaEntrar: "item.dun-liath.lacre-comandante", idsDasProximasSalas: ["sala.depositos"], pistasDasSaidas: { "sala.depositos": "O corredor de serviço segue para os depósitos.", "sala.secreta.lacre": "Uma porta reforçada ostenta o selo de um antigo comandante." } },
    { id: "sala.depositos", nome: 'Depósito Vazio', tipo: "evento", idsDasProximasSalas: ["sala.crubach", "sala.sinaleiro"] },
    { id: "sala.sinaleiro", nome: 'Posto do Sinaleiro', tipo: "combate", idDaDefinicaoDoInimigo: "inimigo.crubach", descricao: "Um vigia atrasado protege os sinais da guarnição. Enfrentá-lo custa recursos, mas pode render experiência e equipamento antes do avanço.", idsDasProximasSalas: ["sala.crubach"] },
    { id: "sala.crubach", nome: 'Galeria de Pedra', tipo: "combate", idDaDefinicaoDoInimigo: "inimigo.crubach", idsDasProximasSalas: ["sala.protetor"] },
    { id: "sala.protetor", nome: 'Abrigo Improvisado', tipo: "evento", idsDasProximasSalas: ["sala.tromghiallach"] },
    { id: "sala.tromghiallach", nome: 'Salão Partido', tipo: 'elite', idDaDefinicaoDoInimigo: "inimigo.tromghiallach", idsDasProximasSalas: ["sala.arsenal"] },
    { id: "sala.arsenal", nome: 'Arsenal Abandonado', tipo: "tesouro", idsDasProximasSalas: ["sala.registroDeDados", "sala.corredor-dardos", "sala.estante-oculta"] },
    { id: "sala.estante-oculta", nome: 'Estante Oculta', tipo: "secreta", descricao: "Um compartimento de arquivo atrás das armas quebradas. O papel foi protegido da umidade, mas o caminho de volta está exposto.", idsDasProximasSalas: ["sala.registroDeDados"] },
    { id: "sala.corredor-dardos", nome: "Corredor de Dardos", tipo: "armadilha", fracaoDeDanoDaArmadilha: 0.08, descricao: "Mecanismo antigo dispara dardos ao cruzar o corredor. O caminho direto evita o risco.", pistasDasSaidas: { "sala.registroDeDados": "O corredor estreito converge para a Intendência." }, idsDasProximasSalas: ["sala.registroDeDados"] },
    { id: "sala.registroDeDados", nome: 'Intendência', tipo: "tesouro", idsDasProximasSalas: ["sala.inferior-salao"] },
    { id: "sala.inferior-salao", nome: 'Salão Inferior', tipo: "evento", idsDasProximasSalas: ["sala.muralha"] },
    { id: "sala.muralha", nome: 'Muralha Interna', tipo: "evento", idsDasProximasSalas: ["sala.passagem"] },
    { id: "sala.passagem", nome: 'Passagem do Bastião', tipo: "evento", idsDasProximasSalas: ["sala.cosantoir"] },
    { id: "sala.cosantoir", nome: 'Porta do Guardião', tipo: 'elite', idDaDefinicaoDoInimigo: "inimigo.cosantoir", idsDasProximasSalas: ["sala.recuperacao"] },
    { id: "sala.recuperacao", nome: 'Capela Silenciosa', tipo: "recuperacao", idsDasProximasSalas: ["sala.chefe-portao"] },
    { id: "sala.chefe-portao", nome: 'Porta do Último Vigia', tipo: "evento", idsDasProximasSalas: ["sala.fairtheoir"] },
    { id: "sala.fairtheoir", nome: 'Salão do Último Vigia', tipo: "chefe", idDaDefinicaoDoInimigo: "inimigo.fairtheoir-fase1", idsDasProximasSalas: [] },
  ],
} as const satisfies DefinicaoDeMasmorra

/** Após o Fácil, as outras dificuldades reutilizam a identidade da fortaleza e recebem um grafo próprio por viagem. */
export const DUN_LIATH_NORMAL = { ...DUN_LIATH_FACIL,
  id: 'masmorra.dun-liath.normal', nome: 'Dún Liath — Normal',
  dificuldade: 'normal',
} as const satisfies DefinicaoDeMasmorra
export const DUN_LIATH_DIFICIL = { ...DUN_LIATH_FACIL,
  id: 'masmorra.dun-liath.dificil', nome: 'Dún Liath — Difícil',
  dificuldade: 'dificil',
} as const satisfies DefinicaoDeMasmorra
export const DUN_LIATH_IMPOSSIVEL = { ...DUN_LIATH_FACIL,
  id: 'masmorra.dun-liath.impossivel', nome: 'Dún Liath — Impossível',
  dificuldade: 'impossivel',
} as const satisfies DefinicaoDeMasmorra

export const MASMORRAS = [DUN_LIATH_FACIL, DUN_LIATH_NORMAL, DUN_LIATH_DIFICIL, DUN_LIATH_IMPOSSIVEL,
  CILL_BHAITE_FACIL, CILL_BHAITE_NORMAL, CILL_BHAITE_DIFICIL, CILL_BHAITE_IMPOSSIVEL] as const

/** Localiza o mapa usado pela expedição persistida; IDs desconhecidos retornam null. */
export function obterDefinicaoDeMasmorra(masmorraId: string) {
  return MASMORRAS.find((masmorra) => masmorra.id === masmorraId) ?? null
}
