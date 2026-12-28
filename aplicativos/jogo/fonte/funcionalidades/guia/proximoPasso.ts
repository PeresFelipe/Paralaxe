/**
 * @file Regra única do "próximo passo": o tutorial de quatro passos, a preparação para Dún Liath e as metas seguintes.
 * Tudo é deduzido da partida; nada aqui grava progresso, por isso partidas antigas pulam o que já fizeram.
 */
import { descreverPedido, MORADORES_DOS_PEDIDOS, obterDefinicaoDeReceitaDeFabricacao, obterOfertaDoMercadoDePnj, obterPedidoMaisProximo, pedidoEstaPronto } from '@paralaxe/conteudo'
import { IDS_DOS_LUGARES, LUGARES_DAS_MASMORRAS, lugarEstaAberto, NIVEL_MAXIMO_DE_PROFISSAO, obterDificuldadesVencidas, obterDificuldadesDesbloqueadasDaMasmorra, obterProgressoDaMetaDaJornada, obterProgressoDoPedido, obterReencontroComMira, quadroPodeFechar, type DificuldadeDaMasmorra, type IdDaProfissao, type IdDoLugar, type PartidaLocal } from '@paralaxe/dominio'
import type { DestinoPrincipal } from '@/compartilhado/navegacao/tiposDeNavegacao'
import { obterMissaoQueEspera, obterNomeDoMorador } from '@/funcionalidades/cidade/missoes/missoes'
import { obterDestinoDoPedido } from '@/funcionalidades/cidade/pedidos/pedidos'
import { obterPecasDeCombateMelhores } from '@/funcionalidades/personagem/ficha/pecas'
import { rotulosDasProfissoes } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { contarCurasProntas, CURAS_RECOMENDADAS, podePrepararCuras } from '@/funcionalidades/aventura/suprimentos/suprimentos'

const MINERAR_CLOCH = 'coletar.mineracao.cloch'
export const OFERTA_DE_CURA = 'mercado.campo-preparacao'
const PRIMEIRA_RECEITA = 'receita.metalurgia.tratada-cloch'

/** Para onde o botão do guia leva. */
export type DestinoDoPasso =
  | { tipo: 'oficio'; profissao: IdDaProfissao }
  | { tipo: 'cartas' }
  /** Sem caminho, abre o último visitado. */
  | { tipo: 'servico'; caminho?: string }
  /** Sem lugar, abre Dún Liath. */
  | { tipo: 'masmorra'; lugar?: IdDoLugar }
  | { tipo: 'taverna' }
  | { tipo: 'mercado' }
  | { tipo: 'reconstrucao' }
  | { tipo: 'pedidos' }
  | { tipo: 'equipamento' }

/** Marca `data-alvo` do elemento que pulsa na tela do passo. */
export type AlvoDoGuia = 'cloch' | 'tratada' | 'pacote' | 'equipar-carta' | 'luta' | 'equipar' | 'suprimentos' | 'cura'

export type ProximoPasso = {
  id: string
  /** Posição no tutorial; ausente nos passos da história. */
  numero: number | null
  titulo: string
  texto: string
  /** Instrução usada quando a pessoa já está no lugar certo; sem ela, o guia some ali. */
  textoNoLugar?: string
  /** Ausente quando basta esperar. */
  alvo?: AlvoDoGuia
  acao: string
  destino: DestinoDoPasso
  /** Meta que leva horas: aparece só nas telas de entrada de Aventura e Cidade, para não insistir. */
  longa?: true
}

function jaTrabalhou(partida: PartidaLocal) {
  return Boolean(partida.ocioso.atividadeAtiva || partida.fabricacao.receitaAtiva)
    || Object.values(partida.profissoes).some(({ xp, nivel, prestigio }) => xp > 0 || nivel > 1 || prestigio > 0)
}

function passoDeFabricacao(partida: PartidaLocal): ProximoPasso {
  const receita = obterDefinicaoDeReceitaDeFabricacao(PRIMEIRA_RECEITA)
  const progresso = receita ? obterProgressoDaMetaDaJornada(partida, receita) : null
  const minerandoCloch = partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade === MINERAR_CLOCH
  const base = { id: 'fabricar', numero: 3, titulo: 'Faça seu primeiro item' }
  if (progresso && !progresso.pronto && !progresso.fabricacao) return {
    ...base,
    texto: `Junte ${progresso.exigido} Cloch na Mineração (${progresso.coletado} de ${progresso.exigido}).`,
    textoNoLugar: minerandoCloch
      ? `Minerando Cloch: ${progresso.coletado} de ${progresso.exigido}. Pode esperar aqui ou passear pelo jogo.`
      : `Toque em Minerar na linha da Cloch: ${progresso.coletado} de ${progresso.exigido}.`,
    ...(minerandoCloch ? {} : { alvo: 'cloch' as const }),
    acao: 'Ir para a Mineração', destino: { tipo: 'oficio', profissao: 'mineracao' },
  }
  return {
    ...base,
    texto: progresso?.fabricacao ? 'Sua Cloch Tratada está quase pronta.' : 'Você já tem o material. Faça Cloch Tratada na Metalurgia.',
    textoNoLugar: progresso?.fabricacao ? 'Lapidando… fica pronto em segundos.' : partida.ocioso.atividadeAtiva
      ? 'Toque em Lapidar na linha da Cloch Tratada e confirme a troca de trabalho.' : 'Toque em Lapidar na linha da Cloch Tratada.',
    ...(progresso?.fabricacao ? {} : { alvo: 'tratada' as const }),
    acao: 'Ir para a Metalurgia', destino: { tipo: 'oficio', profissao: 'metalurgia' },
  }
}

/** Quem já chegou ao contrato de Dún Liath conhece o jogo, mesmo sem ter feito cada passo na ordem. */
function jaConheceOJogo({ combate, masmorra }: PartidaLocal) {
  return combate.loboDerrotado && (masmorra.contratoAceito || masmorra.contratoConcluido)
}

/** O primeiro passo ainda não feito; null quando não há nada a sugerir. Na Aventura, a próxima dificuldade vem antes dos pedidos. */
export function obterProximoPasso(partida: PartidaLocal, naAventura = false): ProximoPasso | null {
  return (jaConheceOJogo(partida) ? null : obterPassoDoTutorial(partida)) ?? obterPassoDaHistoria(partida, naAventura)
}

function obterPassoDoTutorial(partida: PartidaLocal): ProximoPasso | null {
  if (!jaTrabalhou(partida)) return {
    id: 'coletar', numero: 1, titulo: 'Comece a minerar',
    texto: 'Escolha um trabalho e ele continua sozinho, mesmo com o jogo fechado.',
    textoNoLugar: 'Toque em Minerar na linha da Cloch. É só isso: o trabalho segue sozinho.', alvo: 'cloch',
    acao: 'Ir para a Mineração', destino: { tipo: 'oficio', profissao: 'mineracao' },
  }
  if (partida.cartas.idsDasCartasObtidas.length === 0 && partida.cartas.pacotesDisponiveis > 0) return {
    id: 'cartas', numero: 2, titulo: 'Abra seu pacote de cartas',
    texto: 'Você ganhou um pacote. Cada carta melhora um ofício ou a luta.',
    textoNoLugar: 'Toque em Abrir pacote e revele as três cartas.', alvo: 'pacote',
    acao: 'Ver meu pacote', destino: { tipo: 'cartas' },
  }
  if (partida.jornada.idsDasReceitasFabricadas.length === 0 && partida.cartas.idsDasCartasObtidas.length > 0
    && Object.keys(partida.cartas.cartasEquipadasPorProfissao).length === 0) return {
    id: 'equipar-carta', numero: 2, titulo: 'Equipe uma carta',
    texto: 'A carta só ajuda depois de equipada.',
    textoNoLugar: 'Escolha uma carta e toque em Equipar.', alvo: 'equipar-carta',
    acao: 'Ver minhas cartas', destino: { tipo: 'cartas' },
  }
  if (partida.jornada.idsDasReceitasFabricadas.length === 0) return passoDeFabricacao(partida)
  if (!partida.combate.loboDerrotado) return {
    id: 'lutar', numero: 4, titulo: 'Vença o Lobo de Estrada',
    texto: 'Ele ronda a Estrada Baixa. A luta é curta.',
    textoNoLugar: 'Escolha o Lobo e toque em Lutar. Seu trabalho espera e volta sozinho depois.', alvo: 'luta',
    acao: 'Ir para a Estrada Baixa', destino: { tipo: 'servico' },
  }
  return null
}

/** Quantos dos quatro passos do tutorial já foram feitos. */
export function contarPassosConcluidos(partida: PartidaLocal) {
  return ((jaConheceOJogo(partida) ? null : obterPassoDoTutorial(partida)?.numero) ?? 5) - 1
}

/** Nível de ofício em que o menu se abre inteiro, mesmo para quem deixou o tutorial de lado. */
const NIVEL_DO_MENU_COMPLETO = 10
const MENU_POR_PASSO: Readonly<Record<number, readonly DestinoPrincipal[]>> = {
  1: ['personagem', 'atividades'],
  2: ['personagem', 'atividades', 'cartas'],
  3: ['personagem', 'atividades', 'cartas'],
  4: ['personagem', 'atividades', 'cartas', 'aventura'],
}
const MENU_COMPLETO: readonly DestinoPrincipal[] = ['personagem', 'atividades', 'cartas', 'aventura', 'cidade']

/** Abas que já fazem sentido para quem está começando: cada passo do tutorial traz a sua. */
export function obterAbasDoIniciante(partida: PartidaLocal): readonly DestinoPrincipal[] {
  if (Object.values(partida.profissoes).some(({ nivel, prestigio }) => nivel >= NIVEL_DO_MENU_COMPLETO || prestigio > 0)) return MENU_COMPLETO
  const numero = jaConheceOJogo(partida) ? null : obterPassoDoTutorial(partida)?.numero
  return (numero && MENU_POR_PASSO[numero]) || MENU_COMPLETO
}

function obterPassoDaHistoria(partida: PartidaLocal, naAventura: boolean): ProximoPasso | null {
  if (partida.masmorra.contratoConcluido) return obterMetaSeguinte(partida, naAventura)
  if (partida.masmorra.contratoAceito) return obterPreparacao(partida) ?? {
    id: 'dun-liath', numero: null, titulo: 'Explore Dún Liath',
    texto: 'Recupere o Registro de Suprimentos para cumprir o contrato.',
    acao: 'Preparar expedição', destino: { tipo: 'masmorra' },
  }
  return {
    id: 'brann', numero: null, titulo: 'Fale com Brann',
    texto: 'Ele tem um contrato para você na Taverna.',
    acao: 'Ir para a Taverna', destino: { tipo: 'taverna' },
  }
}

/** O que falta para a primeira expedição não ser uma derrota certa. */
function obterPreparacao(partida: PartidaLocal): ProximoPasso | null {
  if (obterPecasDeCombateMelhores(partida).length > 0) return {
    id: 'equipar', numero: null, titulo: 'Equipe suas peças',
    texto: 'Há equipamento melhor na sua bolsa. Vista antes da masmorra.',
    textoNoLugar: 'Toque no botão de equipar ao lado do aviso.', alvo: 'equipar',
    acao: 'Ver meu personagem', destino: { tipo: 'equipamento' },
  }
  const prontas = contarCurasProntas(partida)
  if (prontas >= CURAS_RECOMENDADAS) return null
  if (podePrepararCuras(partida)) return {
    id: 'preparar-curas', numero: null, titulo: 'Prepare suas poções',
    texto: 'Poção solta na bolsa não é usada na luta. Prepare antes de entrar.',
    textoNoLugar: 'Toque em Preparar expedição e depois em Preparar para mim.', alvo: 'suprimentos',
    acao: 'Preparar poções', destino: { tipo: 'masmorra' },
  }
  const oferta = obterOfertaDoMercadoDePnj(OFERTA_DE_CURA)
  if (oferta && partida.personagem.ouro >= oferta.preco) return {
    id: 'comprar-curas', numero: null, titulo: 'Leve mais poções',
    texto: `Você tem ${prontas} de ${CURAS_RECOMENDADAS} curas prontas. Compre mais no Mercado.`,
    textoNoLugar: `Compre Preparado de Campo: ${prontas} de ${CURAS_RECOMENDADAS} curas prontas.`, alvo: 'cura',
    acao: 'Ir para o Mercado', destino: { tipo: 'mercado' },
  }
  return prontas > 0 ? null : {
    id: 'cozinhar-curas', numero: null, titulo: 'Faça poções',
    texto: 'Suas curas acabaram. Faça mais na Culinária ou venda materiais para comprar.',
    acao: 'Ir para a Culinária', destino: { tipo: 'oficio', profissao: 'culinaria' },
  }
}

const nomesDasDificuldades: Record<DificuldadeDaMasmorra, string> = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil', impossivel: 'Impossível' }
/** Nível em que a dificuldade fica razoável com equipamento da mesma fase, medido por simulação. */
export const NIVEL_SUGERIDO: Record<IdDoLugar, Record<DificuldadeDaMasmorra, number>> = {
  'dun-liath': { facil: 1, normal: 10, dificil: 25, impossivel: 45 },
  'cill-bhaite': { facil: 18, normal: 28, dificil: 40, impossivel: 55 },
}

/** O pedido mais perto de terminar. Aparece só nas telas de entrada; no resto do jogo basta o número no menu. */
function obterPassoDoQuadro(partida: PartidaLocal): ProximoPasso | null {
  if (quadroPodeFechar(partida)) return {
    id: 'fechar-quadro', numero: null, titulo: 'Escolha seu pacote de cartas',
    texto: 'Você fez três pedidos. Feche o quadro e escolha o prêmio.',
    acao: 'Ver o quadro', destino: { tipo: 'pedidos' }, longa: true,
  }
  const historia = obterMissaoQueEspera(partida)
  if (historia) {
    const morador = obterNomeDoMorador(historia.missao)
    const pronta = historia.situacao === 'pronta'
    return {
      id: `${pronta ? 'concluir' : 'conversar'}-${historia.missao.id}`, numero: null, titulo: pronta ? `Volte a ${morador}` : `${morador} quer conversar`,
      texto: pronta ? 'A tarefa terminou. Veja como a história continua.' : 'Uma nova parte da história espera no Quadro de Pedidos.',
      acao: 'Ver o quadro', destino: { tipo: 'pedidos' }, longa: true,
    }
  }
  const pedido = obterPedidoMaisProximo(partida)
  if (!pedido) return null
  const { nome } = MORADORES_DOS_PEDIDOS[pedido.modo]
  if (pedidoEstaPronto(partida, pedido)) return {
    id: `entregar-${pedido.modo}`, numero: null, titulo: `Entregue o pedido de ${nome}`,
    texto: 'Você já tem tudo o que foi pedido.',
    acao: 'Ver o quadro', destino: { tipo: 'pedidos' }, longa: true,
  }
  const contagem = pedido.quantidade > 1 ? `: ${obterProgressoDoPedido(partida, pedido)} de ${pedido.quantidade}` : ''
  return {
    id: `pedido-${pedido.modo}`, numero: null, titulo: `Pedido de ${nome}`,
    texto: `${descreverPedido(pedido)}${contagem}.`, ...obterDestinoDoPedido(partida, pedido), longa: true,
  }
}

/** Depois do contrato: Mira na Taverna, cidade, pedidos, próxima dificuldade e Prestígio de ofício. */
function obterMetaSeguinte(partida: PartidaLocal, naAventura: boolean): ProximoPasso | null {
  if (obterReencontroComMira(partida) === 'primeira') return {
    id: 'mira', numero: null, titulo: 'Reencontre Mira',
    texto: 'Ela disse que estaria na Taverna, de costas para a parede.',
    acao: 'Ir para a Taverna', destino: { tipo: 'taverna' },
  }
  if (Object.values(partida.legado.distritos).every(nivel => nivel === 0)) return {
    id: 'reconstruir', numero: null, titulo: 'Reconstrua a cidade',
    texto: 'Cada obra dá um prêmio que vale para sempre. Escolha a primeira.',
    acao: 'Ver obras', destino: { tipo: 'reconstrucao' },
  }
  const oficios = Object.entries(partida.profissoes) as [IdDaProfissao, PartidaLocal['profissoes'][IdDaProfissao]][]
  const semPrestigio = oficios.every(([, { prestigio }]) => prestigio === 0)
  const [adiantado, progresso] = oficios.reduce((melhor, atual) => atual[1].nivel > melhor[1].nivel ? atual : melhor)
  const nome = rotulosDasProfissoes[adiantado]
  const irAoOficio = { acao: `Ir para ${nome}`, destino: { tipo: 'oficio', profissao: adiantado }, longa: true } as const
  if (semPrestigio && progresso.nivel >= NIVEL_MAXIMO_DE_PROFISSAO) return {
    id: 'prestigio', numero: null, titulo: 'Faça seu primeiro Prestígio',
    texto: `${nome} chegou ao nível máximo. O ofício recomeça, e você passa a fazer dois trabalhos dele ao mesmo tempo.`, ...irAoOficio,
  }
  const { masmorra, personagem: { nivel } } = partida
  const passoDoQuadro = obterPassoDoQuadro(partida)
  // Entre as duas masmorras, a próxima vitória é a que pede o menor nível.
  const proxima = IDS_DOS_LUGARES.filter(lugar => lugarEstaAberto(masmorra, lugar)).flatMap(lugar => {
    const vencidas = obterDificuldadesVencidas(masmorra, lugar)
    const dificuldade = obterDificuldadesDesbloqueadasDaMasmorra(masmorra, lugar).find(candidata => !vencidas.includes(candidata))
    return dificuldade ? [{ lugar, dificuldade, sugerido: NIVEL_SUGERIDO[lugar][dificuldade] }] : []
  }).toSorted((a, b) => a.sugerido - b.sugerido)[0]
  const podeVencer = proxima !== undefined && nivel >= proxima.sugerido
  if (passoDoQuadro && !(naAventura && podeVencer)) return passoDoQuadro
  if (proxima) {
    const { lugar, dificuldade, sugerido } = proxima
    const { nome: nomeDoLugar } = LUGARES_DAS_MASMORRAS[lugar]
    const chave = lugar === 'dun-liath' ? dificuldade : `${lugar}-${dificuldade}`
    const primeiraVisita = lugar !== 'dun-liath' && dificuldade === 'facil'
    if (nivel < sugerido) return {
      id: `nivel-${chave}`, numero: null, titulo: primeiraVisita ? `Prepare-se para ${nomeDoLugar}` : `Prepare-se para o ${nomesDasDificuldades[dificuldade]}`,
      texto: `Chegue perto do nível ${sugerido} (você está no ${nivel}) e melhore seu equipamento antes de ${primeiraVisita ? 'entrar em' : 'voltar a'} ${nomeDoLugar}.`, ...irAoOficio,
    }
    return {
      id: `vencer-${chave}`, numero: null, titulo: primeiraVisita ? `Explore ${nomeDoLugar}` : `Vença ${nomeDoLugar} no ${nomesDasDificuldades[dificuldade]}`,
      texto: primeiraVisita ? 'Outra parte do tratado ficou num mosteiro alagado.' : 'Inimigos mais fortes, peças mais raras.',
      acao: 'Preparar expedição', destino: { tipo: 'masmorra', lugar }, longa: true,
    }
  }
  return semPrestigio ? {
    id: 'oficio-maximo', numero: null, titulo: 'Leve um ofício ao nível 99',
    texto: `Lá você pode fazer dois trabalhos dele ao mesmo tempo. O mais perto é ${nome}, no nível ${progresso.nivel}.`, ...irAoOficio,
  } : null
}

/** Botão da navegação que o passo pede; serve para destacá-lo. */
export function obterDestinoPrincipalDoPasso({ destino }: ProximoPasso): DestinoPrincipal {
  switch (destino.tipo) {
    case 'oficio': return 'atividades'
    case 'cartas': return 'cartas'
    case 'equipamento': return 'personagem'
    case 'taverna': case 'mercado': case 'reconstrucao': case 'pedidos': return 'cidade'
    default: return 'aventura'
  }
}
