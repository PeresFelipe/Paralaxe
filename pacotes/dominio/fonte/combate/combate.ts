/**
 * @file Simulação determinística de combate automático e aplicação de seus resultados.
 * O catálogo fornece definições; a partida fornece equipamento, preferências e estoque.
 * A simulação usa um relógio próprio e uma semente, sem esperar tempo real nem salvar dados.
 * O chamador decide quando aplicar e persistir o resultado retornado.
 */
import { EPSILON, RESISTENCIA_A_DANO, acertoChance, escalonamentoContribuicao, limitar, mitigacao, sortearDano } from './calculosDeCombate'
import { consumirEntreSeguroEExpedicao, totalInventarioParaCombate } from './consumoNoCombate'
import type { TipoDeDano } from '../personagem/equipamento'
import { GUARDA_SAGRADA, obterEfeitosDePrestigio, RESSONANCIA, RITMO, VIDA_PARA_EXECUCAO, type EfeitosDePrestigio } from '../personagem/efeitosDePrestigio'
import { escolherHabilidade, recursoPorcentagem } from './escolhaDeTecnica'
import {
  criarRecursosIniciais,
  derivarEstatisticasDeCombateDoJogador,
  obterDanoBaseDoGolpe,
  obterEquipadoDefinicoes,
} from './estatisticasDeCombate'
import type { PartidaLocal } from '../personagem/personagem'
import { criarGeradorAleatorio } from '../mundo/sorteio'
import { criarEstadoDeAmeaca, escolherAlvoDaAmeaca, provocarInimigo, reduzirAmeaca, registrarAmeaca, type OrigemDeAmeaca } from './ameaca'
import {
  type CatalogoDeConteudoDeCombate,
  type AlvoDoInimigo,
  type DefinicaoDeAplicacaoDeEfeito,
  type DefinicaoDeHabilidadeDeCombate,
  type DefinicaoDeHabilidadeDoInimigo,
  type DefinicaoDeInimigo,
  type EntradaDoRegistroDeCombate,
  GUARDA_ATIVA,
  type IdDoEfeitoDeCombate,
  type IntervencaoDeCombate,
  type ParceiroNaLuta,
  type PerfilDeHabilidade,
  type RecursosDeCombate,
  type ResultadoDeCombate,
} from './tiposDeCombate'

const LIMIAR_DE_EFEITO = 100
/** Frações do golpe comum do herói que cada situação causa no inimigo. */
const DANO_POR_SEGUNDO = { veneno: 0.16, queimadura: 0.14 } as const
const DANO_DO_SANGRAMENTO = 1.3

interface EstadoDoAvisoDeAtaque {
  habilidade: DefinicaoDeHabilidadeDoInimigo
  resolveEm: number
}

interface EstadoDeAcumulo {
  valor: number
  aplicadoPorUltimoEm: number
  avaliadoPorUltimoEm: number
  resistenciaAte: number
}

interface MultiplicadorTemporizado {
  multiplicador: number
  expiraEm: number
}

interface EstadoDeReducaoDeDanoDoJogador {
  multiplicador: number
  expiraEm: number
  consumirAoAcertarDiretamente: boolean
}

/** Eco do Sino (Sino Mudo): a cada tantos golpes certeiros, um sai mais forte. */
export const ECO_DO_SINO = { golpes: 4, multiplicadorDeDano: 1.5 } as const

/** Trégua Instável (Selo de Dún Liath): alternar técnica agressiva e defensiva fortalece a segunda (GDD §31). */
export const TREGUA_INSTAVEL = {
  janelaEmSegundos: 12,
  multiplicadorDeDano: 1.25,
  fracaoDeVidaRecuperada: 0.03,
} as const

/** Quem acabou de ser atingido chama menos atenção; assim o inimigo reveza os golpes. */
const AMEACA_PERDIDA_AO_SOFRER = 0.5

/** A árvore pode baratear e apressar as técnicas; sem esses nós, o catálogo segue intacto. */
function adaptarTecnicas(catalogo: CatalogoDeConteudoDeCombate, efeitos: EfeitosDePrestigio): CatalogoDeConteudoDeCombate {
  if (efeitos.multiplicadorDeCustoDeMana === 1 && efeitos.multiplicadorDeRecarga === 1) return catalogo
  return {
    ...catalogo,
    obterDefinicaoDeHabilidade: id => {
      const tecnica = catalogo.obterDefinicaoDeHabilidade(id)
      return tecnica && {
        ...tecnica,
        segundosDeRecarga: tecnica.segundosDeRecarga * efeitos.multiplicadorDeRecarga,
        ...(tecnica.recurso === 'mana' && tecnica.custoDeRecurso
          ? { custoDeRecurso: Math.ceil(tecnica.custoDeRecurso * efeitos.multiplicadorDeCustoDeMana) } : {}),
      }
    },
  }
}

/**
 * Executa a luta até vitória, derrota ou limite de duração, sem alterar a partida recebida.
 * Os instantes avançam diretamente para a próxima ação; o registro resultante pode ser apresentado depois.
 */
export function simularCombate(
  partida: PartidaLocal,
  catalogo: CatalogoDeConteudoDeCombate,
  idDaDefinicaoDoInimigo: string,
  semente: number,
  maximoDuracaoSegundos = 180,
  recursosIniciais?: RecursosDeCombate,
  manualConsumivelEspacoIndice?: 0 | 1,
  intervencoes: readonly IntervencaoDeCombate[] = [],
  parceiro?: ParceiroNaLuta,
): ResultadoDeCombate {
  // Na expedição, a continuidade já congelou os relógios do trabalho; o combate
  // não pode transformar essa atividade preservada em produção paralela.
  const trabalhoAtivoForaDaExpedicao = !partida.masmorra.expedicaoAtiva &&
    (partida.ocioso.atividadeAtiva || partida.fabricacao.receitaAtiva)
  if (trabalhoAtivoForaDaExpedicao) {
    throw new Error("Pare o trabalho atual antes de lutar.")
  }

  const encontradoInimigo = catalogo.obterDefinicaoDeInimigo(idDaDefinicaoDoInimigo)
  if (!encontradoInimigo) throw new Error("Inimigo não encontrado no Catálogo de Conteúdo.")
  const inimigo: DefinicaoDeInimigo = encontradoInimigo
  const basicas = derivarEstatisticasDeCombateDoJogador(partida, catalogo)
  const estatisticas = parceiro && parceiro.fracaoDeVida > 0 ? { ...basicas, chanceDeCritico: basicas.chanceDeCritico + parceiro.definicao.bonusDeCriticoParaGrupo } : basicas
  const prestigios = new Set(partida.personagem.prestigio.idsDosNosDesbloqueados)
  const efeitos = obterEfeitosDePrestigio(partida.personagem.prestigio.idsDosNosDesbloqueados)
  const tecnicas = adaptarTecnicas(catalogo, efeitos)
  const recursos = criarRecursosIniciais(estatisticas, recursosIniciais)
  const aleatorio = criarGeradorAleatorio(semente)
  const registro: EntradaDoRegistroDeCombate[] = []
  const jogadorRecargas = new Map<string, number>()
  const inimigoRecargas = new Map<string, number>()
  const disponivelInventario = totalInventarioParaCombate(partida)
  const consumido = new Map<string, number>()
  const acumulo = new Map<IdDoEfeitoDeCombate, EstadoDeAcumulo>()
  const acumuloDoInimigo = new Map<IdDoEfeitoDeCombate, EstadoDeAcumulo>()
  const situacaoDoInimigoAte = { veneno: 0, queimadura: 0, congelamento: 0 }
  const golpeBase = obterDanoBaseDoGolpe(estatisticas)
  let temporizadoInimigoMultiplicadores: MultiplicadorTemporizado[] = []
  let venenoAte = 0
  let queimaduraAte = 0
  const danoAosPoucos = { veneno: 0, queimadura: 0 }
  let congelamentoAte = 0
  let evasaoBonus = 0
  let evasaoAte = 0
  let danoReducao: EstadoDeReducaoDeDanoDoJogador | null = null
  let manualPendente: 0 | 1 | null = manualConsumivelEspacoIndice ?? null
  let vidaDoInimigo = inimigo.vidaMaxima
  let agora = 0
  let ultimoTempo = 0
  let jogadorProntoEm = estatisticas.intervaloDeAcaoEmSegundos
  let inimigoProntoEm = inimigo.intervaloDeAcaoEmSegundos
  let avisoDeAtaque: EstadoDoAvisoDeAtaque | null = null
  const temTregua = obterEquipadoDefinicoes(partida, catalogo).some(({ definicao }) => definicao.efeitoUnico === 'tregua-instavel')
  const temEco = obterEquipadoDefinicoes(partida, catalogo).some(({ definicao }) => definicao.efeitoUnico === 'eco-do-sino')
  let golpesCertos = 0
  /** Conta um golpe certeiro e diz se ele ecoa. */
  const ecoar = () => temEco && ++golpesCertos % ECO_DO_SINO.golpes === 0
  let ultimaTecnica: { perfil: PerfilDeHabilidade; instante: number } | null = null
  // Ritmo, Ressonância e Guarda valem só nesta luta.
  let idDaUltimaTecnica: string | null = null
  let idDaUltimaMagia: string | null = null
  let ritmo = 0
  let ressonancia = 0
  let guardaSagrada = 0
  let segundoFolegoUsado = false
  let inabalavelUsado = false
  // Intervenções em ordem: acrescentar uma no instante T preserva tudo o que aconteceu antes de T.
  const filaDeIntervencoes = [...intervencoes].sort((a, b) => a.instanteEmSegundos - b.instanteEmSegundos)
  let guardaDesde = Number.NEGATIVE_INFINITY
  let guardaAte = Number.NEGATIVE_INFINITY
  let guardaProntaEm = 0
  let atordoadoAte = 0
  const parceira = parceiro ? criarParceira(parceiro) : null
  let ameaca = criarEstadoDeAmeaca(['jogador', 'parceira'])

  function criarParceira({ definicao, fracaoDeVida }: ParceiroNaLuta) {
    const vidaMaxima = Math.round(estatisticas.vidaMaxima * definicao.fracaoDeVida)
    return { definicao, vidaMaxima, vida: Math.ceil(vidaMaxima * limitar(fracaoDeVida, 0, 1)),
      poder: golpeBase / estatisticas.intervaloDeAcaoEmSegundos * definicao.intervaloDeAcaoEmSegundos * definicao.fracaoDeDano,
      prontaEm: definicao.intervaloDeAcaoEmSegundos / 2, tecnicaEm: definicao.tecnica.segundosDeRecarga / 2 }
  }
  const ameacar = (quem: AlvoDoInimigo, origem: OrigemDeAmeaca, quantidade: number) => { if (parceira) ameaca = registrarAmeaca(ameaca, quem, origem, quantidade) }
  /** Sem parceira de pé, o alvo é sempre o herói. */
  function obterFoco(): AlvoDoInimigo {
    if (!parceira || parceira.vida <= 0) return 'jogador'
    return escolherAlvoDaAmeaca(ameaca, ['jogador', 'parceira'], agora).alvo.id === 'parceira' ? 'parceira' : 'jogador'
  }

  /** Guarda cada entrada com os recursos já atualizados. */
  function registrar(entrada: EntradaDoRegistroDeCombate) {
    registro.push({ ...entrada, estado: { vida: recursos.vida, mana: recursos.mana, folego: recursos.folego, vidaDoInimigo: Math.ceil(vidaDoInimigo),
      ...(parceira ? { vidaDaParceira: parceira.vida, foco: obterFoco() } : {}) } })
  }

  /** Executa as decisões que vencem no instante atual; pedidos inválidos são ignorados sem custo. */
  function aplicarIntervencoes() {
    while (filaDeIntervencoes[0] && filaDeIntervencoes[0].instanteEmSegundos <= agora + EPSILON) {
      const intervencao = filaDeIntervencoes.shift()!
      if (intervencao.tipo === 'consumivel') {
        manualPendente = intervencao.espaco ?? null
        continue
      }
      const custo = recursos.folegoMaximo * GUARDA_ATIVA.fracaoDeFolego
      if (guardaProntaEm > agora + EPSILON || atordoadoAte > agora + EPSILON || recursos.folego < custo) continue
      recursos.folego -= custo
      guardaDesde = agora
      guardaAte = agora + GUARDA_ATIVA.duracaoEmSegundos
      guardaProntaEm = agora + GUARDA_ATIVA.recargaEmSegundos
      jogadorProntoEm = Math.max(jogadorProntoEm, agora) + GUARDA_ATIVA.atrasoDaAcaoEmSegundos
      // Em dupla, erguer a guarda também provoca: o golpe vem para quem está preparado.
      const chamou = obterFoco() === 'parceira'
      if (parceira) ameaca = provocarInimigo(ameaca, 'jogador', agora, Boolean(inimigo.ehChefe)).estado
      registrar({ instanteEmSegundos: agora, agente: 'jogador', tipo: 'guarda', mensagem: chamou && obterFoco() === 'jogador'
        ? `Você ergue a guarda e chama ${inimigo.nome}.` : 'Você ergue a guarda.' })
    }
  }

  /** Aplica mitigação única de Inabalável e o Segundo Fôlego sem permitir que ele reverta uma derrota. */
  function receberDano(dano: number) {
    const relevante = dano >= recursos.vidaMaxima * 0.1
    const danoFinal = relevante && !inabalavelUsado && prestigios.has('prestigio.corpo.inabalavel')
      ? (inabalavelUsado = true, Math.round(dano * 0.8))
      : dano
    recursos.vida = Math.max(0, recursos.vida - danoFinal)
    if (!segundoFolegoUsado && recursos.vida > 0 && recursos.vida <= recursos.vidaMaxima * 0.25 && prestigios.has('prestigio.corpo.segundo-folego')) {
      segundoFolegoUsado = true
      recursos.vida = Math.min(recursos.vidaMaxima, recursos.vida + Math.round(recursos.vidaMaxima * 0.2))
      recursos.folego = Math.min(recursos.folegoMaximo, recursos.folego + Math.round(recursos.folegoMaximo * 0.2))
      registrar({ instanteEmSegundos: agora, agente: 'jogador', tipo: 'habilidade', mensagem: 'Segundo Fôlego restaura Vida e Fôlego.' })
    }
  }

  for (const habilidade of inimigo.habilidades) {
    inimigoRecargas.set(habilidade.id, habilidade.atrasoInicialEmSegundos ?? 0)
  }

  /** A queimadura ativa reduz temporariamente a defesa usada no cálculo do próximo golpe. */
  function jogadorDefesa() {
    const bastiao = prestigios.has('prestigio.corpo.ultimo-resistenciaFinal') && recursos.vida <= recursos.vidaMaxima * 0.35 ? 1.25 : 1
    return estatisticas.defesa * (queimaduraAte > agora + EPSILON ? 0.85 : 1) * bastiao
  }

  /** Acrescenta a melhoria de evasão somente durante sua janela de duração. */
  function jogadorEvasao() {
    return estatisticas.evasao + (evasaoAte > agora + EPSILON ? evasaoBonus : 0)
  }

  /** O congelamento alonga o intervalo das ações enquanto seu efeito estiver ativo. */
  function jogadorIntervalo() {
    return estatisticas.intervaloDeAcaoEmSegundos * (congelamentoAte > agora + EPSILON ? 1.3 : 1) / (1 + ritmo * efeitos.velocidadePorRitmo)
  }

  /** Aplica proteção temporária ao dano direto e, se configurado, consome-a no primeiro acerto. */
  function recebidoAgoraDiretoDano(brutoDano: number) {
    let finalDano = brutoDano * estatisticas.multiplicadorDeDanoRecebido
    if (danoReducao && danoReducao.expiraEm > agora + EPSILON) {
      finalDano *= danoReducao.multiplicador
      if (danoReducao.consumirAoAcertarDiretamente) danoReducao = null
    }
    if (guardaAte > agora + EPSILON) {
      const perfeita = agora - guardaDesde <= GUARDA_ATIVA.janelaPerfeitaEmSegundos + EPSILON
      finalDano *= perfeita ? GUARDA_ATIVA.multiplicadorPerfeito : GUARDA_ATIVA.multiplicadorDeDano
      guardaAte = Number.NEGATIVE_INFINITY
      if (perfeita) {
        const { multiplicador, duracaoEmSegundos } = GUARDA_ATIVA.vulnerabilidadeDoInimigo
        temporizadoInimigoMultiplicadores.push({ multiplicador, expiraEm: agora + duracaoEmSegundos })
      }
      registrar({ instanteEmSegundos: agora, agente: 'jogador', tipo: 'guarda', mensagem: perfeita
        ? `Guarda perfeita! ${inimigo.nome} fica exposto.` : 'A guarda absorve parte do golpe.' })
    }
    return Math.max(1, Math.round(finalDano))
  }

  /** Combina resistência do tipo de dano com posturas e vulnerabilidades temporárias do inimigo. */
  function inimigoDanoMultiplicador(tipoDoDado: TipoDeDano) {
    const base = RESISTENCIA_A_DANO[inimigo.resistenciasADano?.[tipoDoDado] ?? 'normal']
    const temporizado = temporizadoInimigoMultiplicadores.reduce(
      (total, efeito) => (efeito.expiraEm > agora + EPSILON ? total * efeito.multiplicador : total),
      1,
    )
    const execucao = vidaDoInimigo <= inimigo.vidaMaxima * VIDA_PARA_EXECUCAO ? efeitos.multiplicadorDeExecucao : 1
    return base * temporizado * estatisticas.multiplicadorDeDano * execucao
  }

  /** Integra dano contínuo no intervalo decorrido, decai acúmulos e elimina multiplicadores expirados. */
  function avancarEfeitos(para: number) {
    const de = ultimoTempo
    if (para <= de) return
    const venenoSegundos = Math.max(0, Math.min(para, venenoAte) - de)
    const queimaduraSegundos = Math.max(0, Math.min(para, queimaduraAte) - de)
    const doVeneno = venenoSegundos * recursos.vidaMaxima * 0.02
    const daQueimadura = queimaduraSegundos * 3
    danoAosPoucos.veneno += doVeneno
    danoAosPoucos.queimadura += daQueimadura
    recursos.vida = Math.max(0, recursos.vida - doVeneno - daQueimadura)

    // Dano contínuo no inimigo parte da arma do herói, então acompanha o equipamento sem favorecer uma classe.
    const segundosNoInimigo = (ate: number) => Math.max(0, Math.min(para, ate) - de)
    const danoNoInimigo = golpeBase * (segundosNoInimigo(situacaoDoInimigoAte.veneno) * DANO_POR_SEGUNDO.veneno
      + segundosNoInimigo(situacaoDoInimigoAte.queimadura) * DANO_POR_SEGUNDO.queimadura * RESISTENCIA_A_DANO[inimigo.resistenciasADano?.fogo ?? 'normal'])
    vidaDoInimigo = Math.max(0, vidaDoInimigo - danoNoInimigo)

    for (const estado of [...acumulo.values(), ...acumuloDoInimigo.values()]) {
      const decaimentoIniciar = estado.aplicadoPorUltimoEm + 3
      const decaimentoDe = Math.max(estado.avaliadoPorUltimoEm, decaimentoIniciar)
      if (para > decaimentoDe) estado.valor = Math.max(0, estado.valor - (para - decaimentoDe) * 12)
      estado.avaliadoPorUltimoEm = para
    }
    temporizadoInimigoMultiplicadores = temporizadoInimigoMultiplicadores.filter((efeito) => efeito.expiraEm > para + EPSILON)
    if (danoReducao && danoReducao.expiraEm <= para + EPSILON) danoReducao = null
  }

  /**
   * Acumula um efeito até 100 e então dispara sua consequência.
   * Após a ativação, zera o medidor e reduz novos acúmulos durante uma janela de resistência de seis segundos.
   */
  function aplicarAcumulo(aplicacao: DefinicaoDeAplicacaoDeEfeito) {
    const estado = acumulo.get(aplicacao.situacao) ?? {
      valor: 0,
      aplicadoPorUltimoEm: agora,
      avaliadoPorUltimoEm: agora,
      resistenciaAte: 0,
    }
    const resistenciaDePrestigio = prestigios.has('prestigio.espirito.espiritual-resistencia') ? 0.8 : 1
    const recebido = aplicacao.acumulo * resistenciaDePrestigio * (estado.resistenciaAte > agora + EPSILON ? 0.5 : 1)
    estado.valor += recebido
    estado.aplicadoPorUltimoEm = agora
    estado.avaliadoPorUltimoEm = agora
    registrar({
      instanteEmSegundos: agora,
      agente: 'system',
      tipo: "situacao",
      mensagem: `${aplicacao.situacao}: ${Math.round(estado.valor)}/${LIMIAR_DE_EFEITO} acúmulo.`,
    })

    if (estado.valor >= LIMIAR_DE_EFEITO) {
      estado.valor = 0
      estado.resistenciaAte = agora + 6
      if (aplicacao.situacao === "sangramento") {
        const dano = Math.max(1, Math.round(recursos.vida * 0.08))
        receberDano(dano)
        registrar({ instanteEmSegundos: agora, agente: 'system', tipo: "situacao", mensagem: `Sangramento causa ${dano} de dano.`, dano })
      } else if (aplicacao.situacao === "atordoamento") {
        jogadorProntoEm = Math.max(jogadorProntoEm, agora) + 1.5
        atordoadoAte = agora + 1.5
        registrar({ instanteEmSegundos: agora, agente: 'system', tipo: "situacao", mensagem: 'Atordoamento pausa a ação por 1,5 s.' })
      } else if (aplicacao.situacao === "veneno") {
        venenoAte = agora + 10
      } else if (aplicacao.situacao === "queimadura") {
        queimaduraAte = agora + 6
      } else if (aplicacao.situacao === "congelamento") {
        congelamentoAte = agora + 5
        jogadorProntoEm = agora + Math.max(0, jogadorProntoEm - agora) * 1.3
        if (avisoDeAtaque) {
          avisoDeAtaque = {
            ...avisoDeAtaque,
            resolveEm: agora + Math.max(0, avisoDeAtaque.resolveEm - agora) * 1.2,
          }
        }
      }
    }
    acumulo.set(aplicacao.situacao, estado)
  }

  /** Mesmas regras de `aplicarAcumulo`, com o inimigo como alvo e as resistências dele (GDD §19). */
  function acumularNoInimigo(aplicacoes: readonly DefinicaoDeAplicacaoDeEfeito[] = []) {
    if (vidaDoInimigo <= 0) return
    for (const { situacao, acumulo: valor } of aplicacoes) {
      const estado = acumuloDoInimigo.get(situacao) ?? { valor: 0, aplicadoPorUltimoEm: agora, avaliadoPorUltimoEm: agora, resistenciaAte: 0 }
      acumuloDoInimigo.set(situacao, estado)
      estado.valor += valor * RESISTENCIA_A_DANO[inimigo.resistenciasAEfeitos?.[situacao] ?? 'normal'] * (estado.resistenciaAte > agora + EPSILON ? 0.5 : 1)
      estado.aplicadoPorUltimoEm = agora
      estado.avaliadoPorUltimoEm = agora
      if (estado.valor < LIMIAR_DE_EFEITO) continue
      estado.valor = 0
      estado.resistenciaAte = agora + 6
      const anotar = (mensagem: string, dano?: number) => registrar({ instanteEmSegundos: agora, agente: 'system', tipo: 'situacao', alvo: 'inimigo', mensagem, ...(dano ? { dano } : {}) })
      if (situacao === 'sangramento') {
        const dano = Math.max(1, Math.round(golpeBase * DANO_DO_SANGRAMENTO))
        vidaDoInimigo = Math.max(0, vidaDoInimigo - dano)
        anotar(`Sangramento causa ${dano} de dano em ${inimigo.nome}.`, dano)
      } else if (situacao === 'atordoamento') {
        if (avisoDeAtaque?.habilidade.interrompivel) {
          registrar({ instanteEmSegundos: agora, agente: 'jogador', tipo: 'interromper', mensagem: `Atordoamento interrompe ${avisoDeAtaque.habilidade.nome}.` })
          avisoDeAtaque = null
          inimigoProntoEm = agora + inimigo.intervaloDeAcaoEmSegundos
        }
        // Um golpe que não pode ser interrompido segue preparado; nos outros casos, a próxima ação atrasa.
        if (!avisoDeAtaque) inimigoProntoEm = Math.max(inimigoProntoEm, agora) + 1.5
        anotar(`Atordoamento: ${inimigo.nome} fica 1,5 s sem agir.`)
      } else if (situacao === 'veneno') {
        situacaoDoInimigoAte.veneno = agora + 10
        anotar(`Veneno: ${inimigo.nome} perde Vida por 10 s.`)
      } else if (situacao === 'queimadura') {
        situacaoDoInimigoAte.queimadura = agora + 6
        anotar(`Queimadura: ${inimigo.nome} perde Vida e Defesa por 6 s.`)
      } else {
        situacaoDoInimigoAte.congelamento = agora + 5
        if (avisoDeAtaque) avisoDeAtaque = { ...avisoDeAtaque, resolveEm: agora + Math.max(0, avisoDeAtaque.resolveEm - agora) * 1.2 }
        else inimigoProntoEm = agora + Math.max(0, inimigoProntoEm - agora) * 1.3
        anotar(`Congelamento: ${inimigo.nome} age mais devagar por 5 s.`)
      }
    }
  }

  /** Mestre do Ritmo, Sobrecarga e Bastião Sagrado: contador cheio fortalece esta técnica e recomeça. */
  function gastarReforco({ dano, perfil, recurso }: DefinicaoDeHabilidadeDeCombate) {
    let multiplicador = 1
    const motivos: string[] = []
    if (dano && efeitos.temMestreDoRitmo && ritmo >= RITMO.maximo) { multiplicador *= RITMO.multiplicadorDoMestre; ritmo = 0; motivos.push('no Ritmo') }
    if (dano && recurso === 'mana' && efeitos.temSobrecarga && ressonancia >= RESSONANCIA.maximo) { multiplicador *= RESSONANCIA.multiplicadorDaSobrecarga; ressonancia = 0; motivos.push('com Sobrecarga') }
    if (perfil === 'defensivo' && guardaSagrada > 0) {
      const vida = Math.min(Math.round(recursos.vidaMaxima * GUARDA_SAGRADA.fracaoDeVidaPorPonto * guardaSagrada), Math.ceil(recursos.vidaMaxima - recursos.vida))
      guardaSagrada = 0
      recursos.vida = Math.min(recursos.vidaMaxima, recursos.vida + vida)
      if (vida > 0) registrar({ instanteEmSegundos: agora, agente: 'jogador', tipo: 'habilidade', mensagem: `Bastião Sagrado recupera ${vida} de Vida.` })
    }
    return { multiplicador, motivo: motivos.map(motivo => ` ${motivo}`).join('') }
  }
  function somarGuarda(tipo: TipoDeDano) {
    if (efeitos.temGuardaSagrada && (tipo === 'corte' || tipo === 'perfuracao' || tipo === 'impacto')) guardaSagrada = Math.min(GUARDA_SAGRADA.maximo, guardaSagrada + 1)
  }

  const inimigoIntervalo = () => inimigo.intervaloDeAcaoEmSegundos * (situacaoDoInimigoAte.congelamento > agora + EPSILON ? 1.3 : 1)
  const inimigoDefesa = () => inimigo.defesa * (situacaoDoInimigoAte.queimadura > agora + EPSILON ? 0.85 : 1)

  /** Aplica os efeitos do ataque acertado e abre a vulnerabilidade prevista pela habilidade do inimigo. */
  function aposInimigoAcerto(habilidade: DefinicaoDeHabilidadeDoInimigo, naParceira: boolean) {
    if (!naParceira) for (const aplicacao of habilidade.aplicacoesDeEfeito ?? []) aplicarAcumulo(aplicacao)
    if (habilidade.vulnerabilidadeApos) {
      temporizadoInimigoMultiplicadores.push({
        multiplicador: habilidade.vulnerabilidadeApos.multiplicadorDoDanoRecebido,
        expiraEm: agora + habilidade.vulnerabilidadeApos.duracaoEmSegundos,
      })
      registrar({
        instanteEmSegundos: agora,
        agente: "inimigo",
        tipo: "postura",
        mensagem: `${inimigo.nome} fica vulnerável por ${habilidade.vulnerabilidadeApos.duracaoEmSegundos}s.`,
      })
    }
  }

  /**
   * Prioriza a solicitação manual, depois avalia os espaços automáticos.
   * Confere estoque e restauração útil, registra o consumo e informa se a ação do jogador já foi usada.
   */
  function tentarConsumivel() {
    const ordem: Array<{ indice: 0 | 1; manual: boolean }> = []
    if (manualPendente !== null) ordem.push({ indice: manualPendente, manual: true })
    for (const indice of [0, 1] as const) {
      if (indice !== manualPendente) ordem.push({ indice, manual: false })
    }

    for (const candidato of ordem) {
      const espaco = partida.combate.preferencias.espacosDeConsumiveis[candidato.indice]
      if (!espaco.idDaDefinicao) continue
      if ((disponivelInventario.get(espaco.idDaDefinicao) ?? 0) <= 0) continue
      const definicao = catalogo.obterDefinicaoDeConsumivel?.(espaco.idDaDefinicao)
      if (!definicao) continue
      const podeRestaurar =
        ((definicao.restaurar.vida ?? 0) > 0 && recursos.vida < recursos.vidaMaxima) ||
        ((definicao.restaurar.mana ?? 0) > 0 && recursos.mana < recursos.manaMaxima) ||
        ((definicao.restaurar.folego ?? 0) > 0 && recursos.folego < recursos.folegoMaximo)
      if (!podeRestaurar) continue

      if (!candidato.manual) {
        if (!espaco.recursoDeUsoAutomatico || espaco.porcentagemDoLimiarDeUsoAutomatico === null) continue
        if (recursoPorcentagem(recursos, espaco.recursoDeUsoAutomatico) > espaco.porcentagemDoLimiarDeUsoAutomatico) continue
      }

      const antes = { ...recursos }
      recursos.vida = Math.min(recursos.vidaMaxima, recursos.vida + (definicao.restaurar.vida ?? 0))
      recursos.mana = Math.min(recursos.manaMaxima, recursos.mana + (definicao.restaurar.mana ?? 0))
      recursos.folego = Math.min(recursos.folegoMaximo, recursos.folego + (definicao.restaurar.folego ?? 0))
      disponivelInventario.set(espaco.idDaDefinicao, (disponivelInventario.get(espaco.idDaDefinicao) ?? 0) - 1)
      consumido.set(espaco.idDaDefinicao, (consumido.get(espaco.idDaDefinicao) ?? 0) + 1)
      if (candidato.manual) manualPendente = null
      registrar({
        instanteEmSegundos: agora,
        agente: "jogador",
        tipo: "consumivel",
        mensagem: `${definicao.nome}: +${Math.round(recursos.vida - antes.vida)} Vida, +${Math.round(recursos.mana - antes.mana)} Mana, +${Math.round(recursos.folego - antes.folego)} Fôlego.`,
      })
      return true
    }
    return false
  }

  /** Aplica restauração e melhorias temporárias; dano e cura escalonada são resolvidos no fluxo da ação. */
  function aplicarJogadorHabilidadeEfeitos(habilidade: DefinicaoDeHabilidadeDeCombate) {
    if (habilidade.restaurar) {
      const antes = { ...recursos }
      recursos.vida = Math.min(recursos.vidaMaxima, recursos.vida + (habilidade.restaurar.vida ?? 0))
      recursos.mana = Math.min(recursos.manaMaxima, recursos.mana + (habilidade.restaurar.mana ?? 0))
      recursos.folego = Math.min(recursos.folegoMaximo, recursos.folego + (habilidade.restaurar.folego ?? 0))
      registrar({
        instanteEmSegundos: agora,
        agente: "jogador",
        tipo: "habilidade",
        mensagem: `${habilidade.nome} restaura ${Math.round(recursos.vida - antes.vida)} Vida, ${Math.round(recursos.mana - antes.mana)} Mana e ${Math.round(recursos.folego - antes.folego)} Fôlego.`,
      })
    }

    if (habilidade.melhoriaDeEvasao) {
      evasaoBonus = habilidade.melhoriaDeEvasao.bonus
      evasaoAte = agora + habilidade.melhoriaDeEvasao.duracaoEmSegundos
      registrar({
        instanteEmSegundos: agora,
        agente: "jogador",
        tipo: "habilidade",
        mensagem: `${habilidade.nome} concede +${habilidade.melhoriaDeEvasao.bonus} Evasão por ${habilidade.melhoriaDeEvasao.duracaoEmSegundos}s.`,
      })
    }

    // Um escudo mais fraco não apaga outro mais forte que ainda está de pé.
    const escudoAtual = danoReducao && danoReducao.expiraEm > agora + EPSILON ? danoReducao.multiplicador : 1
    if (habilidade.melhoriaDeReducaoDeDano && habilidade.melhoriaDeReducaoDeDano.multiplicador <= escudoAtual) {
      danoReducao = {
        multiplicador: habilidade.melhoriaDeReducaoDeDano.multiplicador,
        expiraEm: agora + habilidade.melhoriaDeReducaoDeDano.duracaoEmSegundos,
        consumirAoAcertarDiretamente: habilidade.melhoriaDeReducaoDeDano.consumirAoAcertarDiretamente ?? false,
      }
      registrar({
        instanteEmSegundos: agora,
        agente: "jogador",
        tipo: "habilidade",
        mensagem: `${habilidade.nome} reduz dano direto recebido em ${Math.round((1 - habilidade.melhoriaDeReducaoDeDano.multiplicador) * 100)}%.`,
      })
    }
  }

  /** Golpe direto do inimigo, comum ou de técnica. Quem o recebe depende da Ameaça. */
  function golpeDoInimigo(habilidade: DefinicaoDeHabilidadeDoInimigo | null) {
    const naParceira = !habilidade?.ignorarAmeaca && obterFoco() === 'parceira' ? parceira : null
    const tipo = habilidade ? 'habilidade' : 'basico'
    const em = naParceira ? ` em ${naParceira.definicao.nome}` : ''
    if (aleatorio() < acertoChance(inimigo.precisao, naParceira ? estatisticas.evasao : jogadorEvasao())) {
      const bruto = inimigo.poder * (habilidade ? habilidade.multiplicadorDeDano ?? 0 : 1)
      const dano = naParceira ? Math.max(1, Math.round(bruto * (1 - mitigacao(estatisticas.defesa, inimigo.nivelDeCombate))))
        : recebidoAgoraDiretoDano(bruto * (1 - mitigacao(jogadorDefesa(), inimigo.nivelDeCombate)))
      if (naParceira) naParceira.vida = Math.max(0, naParceira.vida - dano)
      else receberDano(dano)
      if (parceira) ameaca = reduzirAmeaca(ameaca, naParceira ? 'parceira' : 'jogador', AMEACA_PERDIDA_AO_SOFRER)
      registrar({ instanteEmSegundos: agora, agente: 'inimigo', tipo, mensagem: habilidade
        ? `${inimigo.nome} usa ${habilidade.nome}${em} e causa ${dano} de dano.` : `${inimigo.nome} causa ${dano} de dano${em}.`, dano, ...(naParceira ? { alvo: 'parceira' as const } : {}) })
      if (naParceira?.vida === 0) registrar({ instanteEmSegundos: agora, agente: 'parceira', tipo: 'postura', mensagem: `${naParceira.definicao.nome} recua para se recuperar.` })
      if (habilidade) aposInimigoAcerto(habilidade, Boolean(naParceira))
    } else {
      registrar({ instanteEmSegundos: agora, agente: 'inimigo', tipo, mensagem: habilidade
        ? `${inimigo.nome} usa ${habilidade.nome}${em}, mas erra.` : naParceira ? `${inimigo.nome} ataca ${naParceira.definicao.nome}, mas erra.` : `${inimigo.nome} erra.`, ...(naParceira ? { alvo: 'parceira' as const } : {}) })
    }
  }

  /** A parceira não gasta recursos: alterna o golpe comum e a técnica quando ela está pronta. */
  function agirComoParceira(quem: NonNullable<typeof parceira>) {
    const { definicao } = quem
    const comTecnica = quem.tecnicaEm <= agora + EPSILON
    if (comTecnica) quem.tecnicaEm = agora + definicao.tecnica.segundosDeRecarga
    quem.prontaEm = agora + definicao.intervaloDeAcaoEmSegundos
    const tipo = comTecnica ? 'habilidade' : 'basico'
    if (aleatorio() < acertoChance(estatisticas.precisao, inimigo.evasao)) {
      const { dano, critico } = sortearDano(quem.poder * (comTecnica ? definicao.tecnica.multiplicadorDeDano : 1), inimigoDefesa(), partida.personagem.nivel,
        limitar(estatisticas.chanceDeCritico, 0, 1), aleatorio, inimigoDanoMultiplicador(definicao.tipoDeDano) / estatisticas.multiplicadorDeDano)
      vidaDoInimigo = Math.max(0, vidaDoInimigo - dano)
      ameacar('parceira', comTecnica ? 'habilidade' : 'dano', dano * definicao.fatorDeAmeaca)
      registrar({ instanteEmSegundos: agora, agente: 'parceira', tipo, mensagem: `${definicao.nome}${comTecnica ? ` usa ${definicao.tecnica.nome} e` : ''} causa ${dano} de dano${critico ? ' crítico' : ''}.`, dano, critico, alvo: 'inimigo' })
    } else registrar({ instanteEmSegundos: agora, agente: 'parceira', tipo, mensagem: `${definicao.nome} erra.`, alvo: 'inimigo' })
  }

  // Laço por eventos: escolhe o menor instante entre ação do jogador, ação inimiga e ataque anunciado.
  // Isso permite resolver a luta inteira sem temporizadores do navegador.
  while (agora <= maximoDuracaoSegundos + EPSILON && recursos.vida > 0 && vidaDoInimigo > 0) {
    const avisoDeAtaqueEm = avisoDeAtaque?.resolveEm ?? Number.POSITIVE_INFINITY
    const intervencaoEm = Math.max(agora, filaDeIntervencoes[0]?.instanteEmSegundos ?? Number.POSITIVE_INFINITY)
    const proximoTempo = Math.min(jogadorProntoEm, parceira && parceira.vida > 0 ? parceira.prontaEm : Number.POSITIVE_INFINITY, inimigoProntoEm, avisoDeAtaqueEm, intervencaoEm, maximoDuracaoSegundos)
    if (!Number.isFinite(proximoTempo)) break

    agora = proximoTempo
    const diferenca = Math.max(0, agora - ultimoTempo)
    avancarEfeitos(agora)
    recursos.mana = Math.min(recursos.manaMaxima, recursos.mana + estatisticas.regeneracaoDeManaPorSegundo * diferenca)
    recursos.folego = Math.min(recursos.folegoMaximo, recursos.folego + estatisticas.regeneracaoDeFolegoPorSegundo * diferenca)
    ultimoTempo = agora
    if (recursos.vida <= 0 || vidaDoInimigo <= 0) break

    aplicarIntervencoes()

    // Um ataque anunciado que vence neste instante é resolvido antes das demais ações simultâneas.
    if (avisoDeAtaque && Math.abs(avisoDeAtaque.resolveEm - agora) <= EPSILON) {
      const habilidade = avisoDeAtaque.habilidade
      golpeDoInimigo(habilidade)
      avisoDeAtaque = null
      inimigoProntoEm = agora + inimigoIntervalo() * (habilidade.multiplicadorDoProximoIntervalo ?? 1)
      continue
    }

    if (Math.abs(jogadorProntoEm - agora) <= EPSILON && recursos.vida > 0 && vidaDoInimigo > 0) {
      // Um consumível útil ocupa a ação inteira. Sem consumo, tenta habilidade e por fim ataque básico.
      if (!tentarConsumivel()) {
        const habilidade = escolherHabilidade(
          partida,
          tecnicas,
          recursos,
          jogadorRecargas,
          agora,
          avisoDeAtaque !== null,
        )
        if (habilidade) {
          const custo = habilidade.custoDeRecurso ?? 0
          if (habilidade.recurso === 'mana') recursos.mana -= custo
          if (habilidade.recurso === "folego") recursos.folego -= custo
          jogadorRecargas.set(habilidade.id, agora + habilidade.segundosDeRecarga)

          if (avisoDeAtaque && habilidade.podeInterromper && avisoDeAtaque.habilidade.interrompivel) {
            registrar({ instanteEmSegundos: agora, agente: "jogador", tipo: "interromper", mensagem: `${habilidade.nome} interrompe ${avisoDeAtaque.habilidade.nome}.` })
            avisoDeAtaque = null
            inimigoProntoEm = agora + inimigoIntervalo()
          }

          aplicarJogadorHabilidadeEfeitos(habilidade)
          const reforco = gastarReforco(habilidade)
          if (idDaUltimaTecnica !== habilidade.id) ritmo = Math.min(RITMO.maximo, ritmo + 1)
          idDaUltimaTecnica = habilidade.id
          if (habilidade.recurso === 'mana') {
            if (idDaUltimaMagia !== habilidade.id) ressonancia = Math.min(RESSONANCIA.maximo, ressonancia + 1)
            idDaUltimaMagia = habilidade.id
          }

          const emTregua = temTregua && ultimaTecnica !== null && ultimaTecnica.perfil !== habilidade.perfil
            && agora - ultimaTecnica.instante <= TREGUA_INSTAVEL.janelaEmSegundos + EPSILON
          ultimaTecnica = { perfil: habilidade.perfil, instante: agora }
          if (emTregua && habilidade.perfil === 'defensivo') {
            const vida = Math.min(Math.round(recursos.vidaMaxima * TREGUA_INSTAVEL.fracaoDeVidaRecuperada), Math.ceil(recursos.vidaMaxima - recursos.vida))
            recursos.vida = Math.min(recursos.vidaMaxima, recursos.vida + vida)
            registrar({ instanteEmSegundos: agora, agente: 'jogador', tipo: 'habilidade', mensagem: `Trégua Instável recupera ${vida} de Vida.` })
          }

          if (habilidade.curar) {
            const curar = Math.round((habilidade.curar.poderBase + escalonamentoContribuicao(estatisticas.atributos, habilidade.curar.escalonamento)) * efeitos.multiplicadorDeCura)
            const recuperado = Math.min(curar, recursos.vidaMaxima - recursos.vida)
            recursos.vida += recuperado
            ameacar('jogador', 'cura', Math.max(0, recuperado))
            registrar({ instanteEmSegundos: agora, agente: "jogador", tipo: "habilidade", mensagem: `${habilidade.nome} recupera ${recuperado} de Vida.` })
          } else if (habilidade.dano) {
            if (aleatorio() < acertoChance(estatisticas.precisao, inimigo.evasao, habilidade.dano.bonusDePrecisaoEmPontosPercentuais ?? 0)) {
              const ecoou = ecoar()
              const bruto = (ecoou ? ECO_DO_SINO.multiplicadorDeDano : 1) * reforco.multiplicador * (emTregua ? TREGUA_INSTAVEL.multiplicadorDeDano : 1) * (habilidade.recurso === 'mana' ? efeitos.multiplicadorDeDanoComMana : 1) * (
                habilidade.dano.tipo === "arma-multiplicador"
                  ? obterDanoBaseDoGolpe(estatisticas) * (habilidade.dano.multiplicador ?? 1)
                  : (habilidade.dano.poderBase ?? 0) + escalonamentoContribuicao(estatisticas.atributos, habilidade.dano.escalonamento ?? {}))
              const sorteado = sortearDano(
                bruto,
                inimigoDefesa(),
                partida.personagem.nivel,
                limitar(estatisticas.chanceDeCritico + (habilidade.dano.bonusDeCriticoEmPontosPercentuais ?? 0) / 100, 0, 1),
                aleatorio,
                inimigoDanoMultiplicador(habilidade.dano.tipoDeDano),
              )
              vidaDoInimigo = Math.max(0, vidaDoInimigo - sorteado.dano)
              ameacar('jogador', 'dano', sorteado.dano)
              registrar({ instanteEmSegundos: agora, agente: "jogador", tipo: "habilidade", mensagem: `${habilidade.nome} causa ${sorteado.dano} de dano${sorteado.critico ? ' crítico' : ''}${emTregua ? ' com a Trégua Instável' : ''}${ecoou ? ' com o Eco do Sino' : ''}${reforco.motivo}.`, dano: sorteado.dano, critico: sorteado.critico })
              somarGuarda(habilidade.dano.tipoDeDano)
              acumularNoInimigo(habilidade.aplicacoesDeEfeito)
            } else {
              registrar({ instanteEmSegundos: agora, agente: "jogador", tipo: "habilidade", mensagem: `${habilidade.nome} erra.` })
            }
          }
        } else {
          if (aleatorio() < acertoChance(estatisticas.precisao, inimigo.evasao)) {
            const ecoou = ecoar()
            const bruto = obterDanoBaseDoGolpe(estatisticas) * (ecoou ? ECO_DO_SINO.multiplicadorDeDano : 1)
            const sorteado = sortearDano(bruto, inimigoDefesa(), partida.personagem.nivel, estatisticas.chanceDeCritico, aleatorio, inimigoDanoMultiplicador(estatisticas.tipoDeDanoBasico))
            vidaDoInimigo = Math.max(0, vidaDoInimigo - sorteado.dano)
            ameacar('jogador', 'dano', sorteado.dano)
            registrar({ instanteEmSegundos: agora, agente: "jogador", tipo: "basico", mensagem: `Ataque básico causa ${sorteado.dano} de dano${sorteado.critico ? ' crítico' : ''}${ecoou ? ' com o Eco do Sino' : ''}.`, dano: sorteado.dano, critico: sorteado.critico })
            somarGuarda(estatisticas.tipoDeDanoBasico)
            acumularNoInimigo(estatisticas.aplicacoesDaArma)
          } else {
            registrar({ instanteEmSegundos: agora, agente: "jogador", tipo: "basico", mensagem: 'Ataque básico erra.' })
          }
        }
      }
      jogadorProntoEm = agora + jogadorIntervalo()
      if (vidaDoInimigo <= 0) break
    }

    if (parceira && parceira.vida > 0 && Math.abs(parceira.prontaEm - agora) <= EPSILON) {
      agirComoParceira(parceira)
      if (vidaDoInimigo <= 0) break
    }

    if (Math.abs(inimigoProntoEm - agora) <= EPSILON && recursos.vida > 0 && vidaDoInimigo > 0 && !avisoDeAtaque) {
      const pronto = inimigo.habilidades.find((habilidade) =>
        (inimigoRecargas.get(habilidade.id) ?? 0) <= agora + EPSILON &&
        (habilidade.ativarQuandoVidaAte === undefined ||
          vidaDoInimigo / inimigo.vidaMaxima <= habilidade.ativarQuandoVidaAte)
      )
      if (pronto) {
        inimigoRecargas.set(pronto.id, agora + pronto.segundosDeRecarga)
        if (pronto.multiplicadorDoDanoRecebidoPeloProprio !== undefined) {
          const duracao = pronto.duracaoDoEfeitoProprioEmSegundos ?? 0
          temporizadoInimigoMultiplicadores.push({ multiplicador: pronto.multiplicadorDoDanoRecebidoPeloProprio, expiraEm: agora + duracao })
          registrar({ instanteEmSegundos: agora, agente: "inimigo", tipo: "postura", mensagem: `${inimigo.nome} usa ${pronto.nome} por ${duracao}s.` })
          inimigoProntoEm = agora + inimigoIntervalo()
        } else if ((pronto.segundosDeAvisoDeAtaque ?? 0) > 0) {
          avisoDeAtaque = { habilidade: pronto, resolveEm: agora + (pronto.segundosDeAvisoDeAtaque ?? 0) }
          // Enquanto prepara o golpe, o inimigo aguarda resolveEm em vez de ganhar outra ação comum.
          inimigoProntoEm = Number.POSITIVE_INFINITY
          registrar({ instanteEmSegundos: agora, agente: "inimigo", tipo: "avisoDeAtaque", mensagem: `${inimigo.nome} prepara ${pronto.nome} por ${pronto.segundosDeAvisoDeAtaque}s.` })
        } else {
          golpeDoInimigo(pronto)
          inimigoProntoEm = agora + inimigoIntervalo() * (pronto.multiplicadorDoProximoIntervalo ?? 1)
        }
      } else {
        golpeDoInimigo(null)
        inimigoProntoEm = agora + inimigoIntervalo()
      }
    }

    if (Math.abs(agora - maximoDuracaoSegundos) <= EPSILON) break
  }

  // O resultado encerra a simulação; somente a etapa de aplicação posterior altera o progresso salvo.
  const desfecho: ResultadoDeCombate["desfecho"] = vidaDoInimigo <= 0 ? "vitoria" : recursos.vida <= 0 ? "derrota" : "tempoEsgotado"
  const xpConcedido = desfecho === "vitoria" ? inimigo.recompensaDeXp : 0
  registrar({
    instanteEmSegundos: agora,
    agente: 'system',
    tipo: "resultado",
    mensagem: desfecho === "vitoria" ? `Vitória. +${xpConcedido} XP geral.` : desfecho === "derrota" ? 'Derrota. O personagem retorna à Cidade Livre.' : 'Combate encerrado por limite de simulação.',
  })

  return {
    desfecho,
    duracaoEmSegundos: Number(agora.toFixed(3)),
    jogador: {
      ...recursos,
      vida: Number(recursos.vida.toFixed(3)),
      mana: Number(recursos.mana.toFixed(3)),
      folego: Number(recursos.folego.toFixed(3)),
    },
    vidaDoInimigo: Math.ceil(vidaDoInimigo),
    xpConcedido,
    itensConsumidos: [...consumido.entries()].map(([idDaDefinicao, quantidade]) => ({ idDaDefinicao, quantidade })),
    registro,
    danoAosPoucos,
    ...(parceira ? { parceira: { vida: parceira.vida, vidaMaxima: parceira.vidaMaxima } } : {}),
    semente,
  }
}

/**
 * Debita consumíveis, soma XP, registra a luta e calcula a perda de moedas fora da masmorra.
 * Não avança níveis gerais aqui; a progressão é uma operação separada, aplicada antes de salvar (atualizarNivelGeral).
 */
export function aplicarResultadoDeCombate(
  partida: PartidaLocal,
  idDaDefinicaoDoInimigo: string,
  resultado: ResultadoDeCombate,
  agora: string,
): PartidaLocal {
  const consumidoEstado = consumirEntreSeguroEExpedicao(partida, resultado.itensConsumidos)
  const ouroPerda =
    resultado.desfecho === "derrota" && !partida.masmorra.expedicaoAtiva
      ? Math.ceil(Math.min(partida.personagem.ouro * 0.1, 10 * partida.personagem.nivel))
      : 0

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...consumidoEstado.personagem,
      xp: partida.personagem.xp + resultado.xpConcedido,
      ouro: Math.max(0, consumidoEstado.personagem.ouro - ouroPerda),
      idDaLocalizacaoAtual: "cidade-livre.taverna",
    },
    masmorra: consumidoEstado.masmorra,
    combate: {
      ...partida.combate,
      loboDerrotado:
        partida.combate.loboDerrotado ||
        (idDaDefinicaoDoInimigo === "inimigo.estrada-lobo" && resultado.desfecho === "vitoria"),
      ultimaExpedicao: {
        idDaDefinicaoDoInimigo,
        desfecho: resultado.desfecho,
        duracaoEmSegundos: resultado.duracaoEmSegundos,
        semente: resultado.semente,
        concluidoEm: agora,
      },
    },
  }
}
