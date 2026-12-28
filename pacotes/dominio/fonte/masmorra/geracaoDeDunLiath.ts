/**
 * @file Geração reproduzível da Fortaleza Cinzenta após a primeira conclusão.
 * Mantém a identidade narrativa, salas canônicas e caminho garantido até Fairtheoir.
 * Varia armadilhas, indícios e a passagem opcional; nenhuma condição bloqueia o chefe.
 */
import type { DefinicaoDeMasmorra, DefinicaoDeSalaDaMasmorra } from './tiposDaMasmorra'
import { contarDestinoNasSalas } from './destinoDoProtetor'
import { type DestinoDoProtetor, EVENTOS_DA_MASMORRA, type IdDoEventoDaMasmorra, obterEventoDaMasmorra } from './eventosDaMasmorra'
import { salaPermiteBusca } from './interacoesDaMasmorra'

/** PRNG inteiro fixo: não depende de Math.random, data ou ambiente. */
function geradorDeSemente(semente: number) {
  let estado = (semente >>> 0) || 0x6d2b79f5
  return () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0
    return estado / 0x1_0000_0000
  }
}

const ARMADILHAS = [
  {
    nome: 'Galeria de Pedras Soltas',
    descricao: 'Blocos antigos cedem sob a chuva. As marcas no chão mostram onde o teto já caiu.',
    pista: 'Poeira de pedra cai de uma fenda no teto e desaparece no corredor.',
  },
  {
    nome: 'Corredor do Piso Instável',
    descricao: 'Tábuas e lajotas estão desalinhadas. O corredor conserva sinais de reparo humano antigo.',
    pista: 'O piso escurece entre as vigas, com pequenas marcas de deslocamento.',
  },
  {
    nome: 'Dispositivo Militar Abandonado',
    descricao: 'Uma lança de guarnição ainda protege uma passagem antiga. O mecanismo denuncia a origem humana.',
    pista: 'Marcas de graxa, ferrugem e metal exposto surgem junto ao batente.',
  },
  {
    nome: 'Barricada Improvisada',
    descricao: 'Madeira mais recente foi erguida para deter invasores vindos da entrada, não para atacar quem mora aqui.',
    pista: 'Fitas de tecido fresco e madeiras reaproveitadas cruzam o acesso.',
  },
] as const

const SEGREDOS = [
  {
    nome: 'Vão Atrás da Muralha',
    descricao: 'Uma câmara pequena guarda restos de abastecimento e sinais de uso após o abandono.',
    pista: 'Uma corrente fria atravessa a fenda entre pedras mais recentes.',
  },
  {
    nome: 'Escada do Vigia Antigo',
    descricao: 'O acesso esquecido preserva uma peça de sucata e marcas de turnos da guarnição.',
    pista: 'Passos antigos desaparecem sob uma escada parcialmente soterrada.',
  },
  {
    nome: 'Nicho dos Reparos',
    descricao: 'A parede guarda sucata recuperável entre ferrugem, pó de sal e inscrições gastas.',
    pista: 'O eco vem de trás de uma parede cujo reboco não acompanha a pedra.',
  },
] as const

const ID_ARMADILHA = 'sala.procedural.armadilha'
const ID_SEGREDO = 'sala.procedural.segredo'
export const ID_DO_ARQUIVO_SELADO = 'sala.procedural.arquivo-selado'
export const ID_DO_LACRE_DO_COMANDANTE = 'item.dun-liath.lacre-comandante'

/** A Porta sem Insígnia aparece em cerca de uma visita a cada cinco. */
const CHANCE_DA_PORTA_SEM_INSIGNIA = 0.2

const colocarEvento = (sala: DefinicaoDeSalaDaMasmorra, id: IdDoEventoDaMasmorra): DefinicaoDeSalaDaMasmorra => {
  const evento = obterEventoDaMasmorra(id)
  return evento ? { ...sala, nome: evento.nome, descricao: evento.descricao, idDoEvento: id } : sala
}

/**
 * Troca a busca comum de uma ou duas salas por um evento. Não cria salas nem muda rotas, e
 * a sala sorteada pode ficar num ramo que o jogador não escolheu: eventos não aparecem sempre.
 * Os procurados pela Pedra Sem Nome saem antes, para as memórias não dependerem só de sorte.
 */
function distribuirEventos(salas: DefinicaoDeSalaDaMasmorra[], aleatorio: () => number, procurados: readonly IdDoEventoDaMasmorra[], destino: DestinoDoProtetor | null) {
  const sortear = <T>(itens: T[]) => itens.splice(Math.floor(aleatorio() * itens.length), 1)[0]
  const livres = salas.filter(salaPermiteBusca).map(sala => sala.id)
  const possiveis = EVENTOS_DA_MASMORRA.filter(evento => !evento.raro && (!evento.destinoDoProtetor || evento.destinoDoProtetor === destino))
  const eventos = possiveis.filter(evento => !procurados.includes(evento.id))
  const primeiros = possiveis.filter(evento => procurados.includes(evento.id))
  const quantidade = aleatorio() < 0.5 ? 1 : 2
  const escolhidos = new Map(Array.from({ length: quantidade }, () => [sortear(livres), sortear(primeiros.length ? primeiros : eventos)] as const))
  return salas.map(sala => {
    const evento = escolhidos.get(sala.id)
    return evento ? colocarEvento(sala, evento.id) : sala
  })
}

/** Quem ainda não tem o Lacre a vê sem poder abrir; depois, a mesma porta é reconhecida (GDD §30). */
function talvezPorPortaSemInsignia(salas: DefinicaoDeSalaDaMasmorra[], aleatorio: () => number, possuiLacre: boolean) {
  if (aleatorio() >= CHANCE_DA_PORTA_SEM_INSIGNIA) return salas
  const livres = salas.filter(salaPermiteBusca)
  const escolhida = livres[Math.floor(aleatorio() * livres.length)]
  return salas.map(sala => sala === escolhida ? colocarEvento(sala, possuiLacre ? 'porta-reconhecida' : 'porta-sem-insignia') : sala)
}

/**
 * Preserva todas as salas do catálogo-base e acrescenta duas salas procedurais;
 * com o Lacre, acrescenta uma terceira sala opcional. Cada caminho até o chefe
 * permanece entre 15 e 23 salas, incluindo uma decisão irreversível.
 *
 * Nunca muta o catálogo-base: o chamador persiste o resultado em ExpedicaoNaMasmorra.
 */
export function gerarDunLiathProcedural(
  base: DefinicaoDeMasmorra,
  semente: number,
  opcoes: { possuiLacreDoComandante?: boolean; eventosProcurados?: readonly IdDoEventoDaMasmorra[]; destinoDoProtetor?: DestinoDoProtetor | null } = {},
): DefinicaoDeMasmorra {
  if (!Number.isSafeInteger(semente)) throw new Error('A semente da Masmorra deve ser um inteiro seguro.')
  if (!base.id.startsWith('masmorra.dun-liath.')) throw new Error('A geração requer uma definição de Dún Liath.')
  const aleatorio = geradorDeSemente(semente)
  const destino = opcoes.destinoDoProtetor ?? null
  const armadilhaSorteada = Math.floor(aleatorio() * ARMADILHAS.length)
  // Depois da morte do Protetor, quem ficou fecha mais corredores: a barricada toma o lugar das pedras soltas.
  const armadilha = ARMADILHAS[destino === 'morto' && armadilhaSorteada === 0 ? 3 : armadilhaSorteada] ?? ARMADILHAS[0]
  const segredo = SEGREDOS[Math.floor(aleatorio() * SEGREDOS.length)] ?? SEGREDOS[0]
  const posicao: readonly [string, string] = aleatorio() < 0.5
    ? ['sala.depositos', 'sala.crubach']
    : ['sala.inferior-salao', 'sala.muralha']
  const ordemRamos = aleatorio() < 0.5
    ? ['sala.passagem', ID_SEGREDO]
    : [ID_SEGREDO, 'sala.passagem']

  const grafo = base.salas.map((sala): DefinicaoDeSalaDaMasmorra => {
    if (sala.id === posicao[0]) return {
      ...sala, idsDasProximasSalas: sala.idsDasProximasSalas.map(id => id === posicao[1] ? ID_ARMADILHA : id),
      pistasDasSaidas: { ...sala.pistasDasSaidas, [ID_ARMADILHA]: armadilha.pista },
    }
    if (sala.id === 'sala.muralha') return {
      ...sala, idsDasProximasSalas: ordemRamos,
      pistasDasSaidas: {
        'sala.passagem': 'O eco de passos militares atravessa a passagem central.',
        [ID_SEGREDO]: segredo.pista,
      },
    }
    return { ...sala, idsDasProximasSalas: [...sala.idsDasProximasSalas] }
  })
  const adicionais: DefinicaoDeSalaDaMasmorra[] = [
    {
      id: ID_ARMADILHA, nome: armadilha.nome, tipo: 'armadilha',
      descricao: armadilha.descricao, fracaoDeDanoDaArmadilha: 0.06 + aleatorio() * 0.04,
      idsDasProximasSalas: [posicao[1]],
    },
    {
      id: ID_SEGREDO, nome: segredo.nome, tipo: 'secreta',
      descricao: segredo.descricao, idsDasProximasSalas: ['sala.passagem'],
    },
  ]
  // O Arquivo é uma ramificação opcional posterior ao segredo: nunca impede a rota
  // direta para Fairtheoir, e o Lacre não é consumido na entrada.
  if (opcoes.possuiLacreDoComandante) {
    const salaSecreta = adicionais.find(sala => sala.id === ID_SEGREDO)
    if (!salaSecreta) throw new Error('Estrutura sem passagem para o Arquivo Selado.')
    salaSecreta.idsDasProximasSalas = ['sala.passagem', ID_DO_ARQUIVO_SELADO]
    salaSecreta.pistasDasSaidas = {
      'sala.passagem': 'Uma abertura estreita retorna ao eixo militar principal.',
      [ID_DO_ARQUIVO_SELADO]: 'Uma porta sem insígnia guarda o entalhe de um lacre de comando.',
    }
    adicionais.push({
      id: ID_DO_ARQUIVO_SELADO,
      nome: 'Arquivo Selado',
      tipo: 'secreta',
      descricao: 'Registros militares anteriores à ocupação recente contradizem a história oficial do bastião. Numa das paredes, um compartimento tem o encaixe de um documento rasgado.',
      requisitoDeItemParaEntrar: ID_DO_LACRE_DO_COMANDANTE,
      idsDasProximasSalas: ['sala.passagem'],
    })
  }
  // Preserva o grafo tutorial vigente; só acrescenta as salas procedurais desta execução.
  const comEventos = distribuirEventos(contarDestinoNasSalas(grafo, destino), aleatorio, opcoes.eventosProcurados ?? [], destino)
  return { ...base, procedural: true, salas: [...talvezPorPortaSemInsignia(comEventos, aleatorio, Boolean(opcoes.possuiLacreDoComandante)), ...adicionais] }
}
