/**
 * @file O que muda em cada morador conforme a amizade cresce: a fala no quadro e os presentes.
 * Pedidos valem 1 ponto e cada capítulo da história do morador vale 2.
 */
import {
  contarCapitulosConcluidos, MODOS_DOS_PEDIDOS, NIVEIS_DA_AMIZADE, NIVEL_MAXIMO_DA_AMIZADE, obterAmizade, subirAmizade,
  type EstadoDasAmizades, type ModoDoPedido, type NivelDaAmizade, type PartidaLocal, type TipoDoPacote,
} from '@paralaxe/dominio'
import { MISSOES, obterFalaDaHistoria } from './missoes'
import { MORADORES_DOS_PEDIDOS } from './quadroDePedidos'

const PONTOS_POR_CAPITULO = 2
const LUTA: readonly ModoDoPedido[] = ['luta', 'masmorra', 'carta']
/** Pacote que o morador dá: quem fala de luta dá cartas de luta. */
export const obterPacoteDoMorador = (modo: ModoDoPedido): TipoDoPacote => LUTA.includes(modo) ? 'luta' : 'oficio'

/** Uma fala por nível, do primeiro ao último. */
export const FALAS_DA_AMIZADE: Readonly<Record<ModoDoPedido, readonly string[]>> = {
  comida: ['Você de novo? Que bom, senta um pouco.', 'Guardei um lugar perto do fogo para você.', 'Só para você: o segredo do caldo é a paciência.', 'Quando a casa enche, eu penso: faltou você.', 'Esta mesa é sua. Sempre foi, eu acho.'],
  luta: ['Já ouvi seu nome no portão.', 'Quando você passa, a guarda relaxa.', 'Se eu tivesse que virar as costas, seria para você cuidar.', 'Contei aos novatos como você luta. Aumentei só um pouco.', 'Enquanto houver portão, você tem quem abra.'],
  masmorra: ['Você trouxe tudo inteiro. Ninguém faz isso.', 'Separei uns livros que podem interessar.', 'Só mostro estas notas a quem não ri delas.', 'Eu errei uma tradução. Você é a primeira pessoa a saber.', 'Se eu sumir um dia, os cadernos ficam com você.'],
  carta: ['Você joga melhor do que parece.', 'No começo eu perdia bem mais do que você.', 'Esta mesa já viu reis. Prefiro jogar com você.', 'Lembrei de uma jogada antiga. Conto na próxima.', 'Ensinei muita gente. De você, eu aprendi.'],
  obra: ['O muro que você ajudou segue de pé.', 'Pus sua marca numa pedra. Procure um dia.', 'Quando vou medir uma parede, já penso no que você diria.', 'A forja fica acesa até tarde. Pode entrar.', 'Metade desta rua tem a sua mão.'],
  coleta: ['Nunca vi alguém contar certo assim.', 'A terra gosta de quem volta.', 'Deixei a cerca aberta para você passar.', 'Tem fruta madura no fundo. É sua, não conte a ninguém.', 'Plantei uma árvore com o seu nome. Ela pegou.'],
  metalurgia: ['Seu metal não tem bolha. Eu olhei.', 'Pela batida, eu sei quando é você.', 'Este lampião foi do meu mestre. Hoje pode usar.', 'Achei um veio novo. Você sabe antes da mina.', 'Lá embaixo no escuro, é em você que eu confio.'],
}

export function contarPontosDaAmizade(partida: PartidaLocal, modo: ModoDoPedido): number {
  const capitulos = MISSOES.filter(({ morador }) => morador === modo).reduce((soma, { id }) => soma + contarCapitulosConcluidos(partida, id), 0)
  return obterAmizade(partida, modo).pedidos + capitulos * PONTOS_POR_CAPITULO
}

/** Quem já fechava quadros antes das amizades começa com a parte que cabe a cada morador. */
function contarPedidosAntigos({ pedidos }: PartidaLocal): EstadoDasAmizades {
  const porMorador = Math.floor((pedidos?.quadrosFechados ?? 0) * 3 / MODOS_DOS_PEDIDOS.length)
  return Object.fromEntries(MODOS_DOS_PEDIDOS.flatMap(modo => {
    const total = porMorador + (pedidos?.pedidos.some(pedido => pedido.modo === modo && pedido.concluido) ? 1 : 0)
    return total > 0 ? [[modo, { pedidos: total, nivel: 0 }]] : []
  }))
}

/** Confere pedidos e histórias, sobe os níveis e entrega os presentes. Sem novidade, devolve a mesma partida. */
export function atualizarAmizades(partida: PartidaLocal): PartidaLocal {
  if (!partida.pedidos) return partida
  const contada = partida.amizades ? partida : { ...partida, amizades: contarPedidosAntigos(partida) }
  return MODOS_DOS_PEDIDOS.reduce((atual, modo) => subirAmizade(atual, modo, contarPontosDaAmizade(atual, modo), obterPacoteDoMorador(modo)), contada)
}

export interface SituacaoDaAmizade { modo: ModoDoPedido; pontos: number; nivel: number; atual: NivelDaAmizade; proximo: NivelDaAmizade | null }

export function consultarAmizade(partida: PartidaLocal, modo: ModoDoPedido): SituacaoDaAmizade {
  const { nivel } = obterAmizade(partida, modo)
  return { modo, pontos: contarPontosDaAmizade(partida, modo), nivel, atual: NIVEIS_DA_AMIZADE[nivel]!, proximo: nivel < NIVEL_MAXIMO_DA_AMIZADE ? NIVEIS_DA_AMIZADE[nivel + 1]! : null }
}

/** O que o morador diz no quadro. Depois da história, ela e a amizade se revezam a cada quadro. */
export function obterFalaDoMorador(partida: PartidaLocal, modo: ModoDoPedido): string {
  const daHistoria = obterFalaDaHistoria(partida, modo)
  const daAmizade = FALAS_DA_AMIZADE[modo][obterAmizade(partida, modo).nivel - 1] ?? null
  const vezDaHistoria = (partida.pedidos?.quadrosFechados ?? 0) % 2 === 0
  return (vezDaHistoria ? daHistoria ?? daAmizade : daAmizade ?? daHistoria) ?? MORADORES_DOS_PEDIDOS[modo].fala
}
