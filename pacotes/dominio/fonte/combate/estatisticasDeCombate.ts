/**
 * @file Números do herói em combate, derivados de atributos, equipamento, prestígio, obras e cartas.
 */
import { obterEfeitosDePrestigio } from '../personagem/efeitosDePrestigio'
import { escalonamentoContribuicao, limitar } from './calculosDeCombate'
import { type DefinicaoDeCarta, obterCartaEquipada } from '../cartas/cartas'
import { type GrauDeEscalonamento, type TipoDeDano, lerAfixo, obterValorPrincipalDoEquipamento } from '../personagem/equipamento'
import { obterBonusDaCidade } from '../cidade/legadoDaCidade'
import type { AtributosDoPersonagem, PartidaLocal } from '../personagem/personagem'
import type { CatalogoDeEquipamentosDeCombate, DefinicaoDeAplicacaoDeEfeito, RecursosDeCombate } from './tiposDeCombate'

interface EstatisticasDerivadasDeCombateDoJogador {
  atributos: AtributosDoPersonagem
  vidaMaxima: number
  manaMaxima: number
  folegoMaximo: number
  regeneracaoDeManaPorSegundo: number
  regeneracaoDeFolegoPorSegundo: number
  defesa: number
  evasao: number
  precisao: number
  chanceDeCritico: number
  poderDoAtaqueBasico: number
  tipoDeDanoBasico: TipoDeDano
  aplicacoesDaArma: readonly DefinicaoDeAplicacaoDeEfeito[]
  intervaloDeAcaoEmSegundos: number
  escalonamentoDaArma: Partial<Record<keyof AtributosDoPersonagem, GrauDeEscalonamento>>
  /** Da carta de luta; 1 quando não há nenhuma. */
  multiplicadorDeDano: number
  multiplicadorDeDanoRecebido: number
}

/** Resolve IDs das instâncias equipadas até suas definições, ignorando referências não encontradas. */
export function obterEquipadoDefinicoes(partida: PartidaLocal, catalogo: CatalogoDeEquipamentosDeCombate) {
  return Object.values(partida.personagem.equipamento).flatMap((idDaInstancia) => {
    const instancia = partida.personagem.itensDeEquipamento.find((item) => item.idDaInstancia === idDaInstancia)
    if (!instancia) return []
    const definicao = catalogo.obterDefinicaoDeEquipamento(instancia.idDaDefinicao)
    return definicao ? [{ instancia, definicao }] : []
  })
}

/**
 * Calcula recursos, precisão, defesa e cadência a partir de atributos, afixos e equipamento vestido.
 * Exige arma principal válida; itens apenas guardados não fornecem seus bônus.
 */
export function derivarEstatisticasDeCombateDoJogador(
  partida: PartidaLocal,
  catalogo: CatalogoDeEquipamentosDeCombate,
): EstatisticasDerivadasDeCombateDoJogador {
  const equipado = obterEquipadoDefinicoes(partida, catalogo)
  const atributos: AtributosDoPersonagem = { ...partida.personagem.atributos }
  const cidade = obterBonusDaCidade(partida)
  let simplesDefesaBonus = cidade.defesa
  let simplesPrecisaoBonus = cidade.precisao
  let maximoVidaBonus = cidade.vidaMaxima
  let maximoManaBonus = 0
  let maximoFolegoBonus = 0
  const prestigios = new Set(partida.personagem.prestigio.idsDosNosDesbloqueados)
  const efeitos = obterEfeitosDePrestigio(partida.personagem.prestigio.idsDosNosDesbloqueados)
  if (prestigios.has('prestigio.corpo.constituicao')) atributos.vitalidade += 2
  if (prestigios.has('prestigio.corpo.impeto')) atributos.forca += 1
  if (prestigios.has('prestigio.corpo.segundo-folego')) atributos.vitalidade += 1
  if (prestigios.has('prestigio.corpo.ultimo-resistenciaFinal')) atributos.vitalidade += 1
  if (prestigios.has('prestigio.arcano.mental-reserva')) atributos.mente += 2
  if (prestigios.has('prestigio.arcano.canalizacao')) atributos.inteligencia += 1
  if (prestigios.has('prestigio.arcano.ressonancia')) atributos.inteligencia += 1
  if (prestigios.has('prestigio.arcano.sobrecarga')) atributos.inteligencia += 2
  if (prestigios.has('prestigio.espirito.conviccao')) atributos.fe += 2
  if (prestigios.has('prestigio.espirito.restauradora-graca')) atributos.fe += 1
  if (prestigios.has('prestigio.espirito.espiritual-resistencia')) atributos.fe += 1
  if (prestigios.has('prestigio.espirito.companhia-laco')) atributos.fe += 1
  if (prestigios.has('prestigio.espirito.comunhao')) atributos.fe += 2
  if (prestigios.has('prestigio.espirito.intercessao')) atributos.vitalidade += 1
  if (prestigios.has('prestigio.tecnica.firme-mao')) atributos.destreza += 1
  if (prestigios.has('prestigio.tecnica.preciso-golpe')) atributos.destreza += 1
  if (prestigios.has('prestigio.tecnica.combate-ritmo')) atributos.destreza += 1
  if (prestigios.has('prestigio.tecnica.oportunismo')) atributos.destreza += 1
  if (prestigios.has('prestigio.tecnica.execucao')) atributos.destreza += 1
  if (prestigios.has('prestigio.tecnica.ritmo-mestre')) atributos.destreza += 2
  for (const id of prestigios) {
    if (!id.startsWith('prestigio.hibrido.')) continue
    if (id.includes('corpo-arcano')) { atributos.forca += 1; atributos.inteligencia += 1 }
    if (id.includes('corpo-espirito')) { atributos.vitalidade += 1; atributos.fe += 1 }
    if (id.includes('tecnica-arcano')) { atributos.destreza += 1; atributos.inteligencia += 1 }
    if (id.includes('tecnica-espirito')) { atributos.destreza += 1; atributos.fe += 1 }
  }
  for (const entrada of equipado) {
    for (const afixoId of entrada.instancia.idsDosAfixos ?? []) {
      const afixo = lerAfixo(afixoId)
      if (!afixo) continue
      if (afixo.alvo === 'precisao') simplesPrecisaoBonus += afixo.valor
      else if (afixo.alvo === 'defesa') simplesDefesaBonus += afixo.valor
      else atributos[afixo.alvo] += afixo.valor
    }
    maximoVidaBonus += entrada.definicao.bonusDeRecursos?.vidaMaxima ?? 0
    maximoManaBonus += entrada.definicao.bonusDeRecursos?.manaMaxima ?? 0
    maximoFolegoBonus += entrada.definicao.bonusDeRecursos?.folegoMaximo ?? 0
  }

  if (prestigios.has('prestigio.corpo.constituicao')) maximoVidaBonus += 24
  if (prestigios.has('prestigio.corpo.folego-de-guerra')) maximoFolegoBonus += 16
  if (prestigios.has('prestigio.arcano.arcano-reserva')) maximoManaBonus += 12
  if (prestigios.has('prestigio.corpo.inabalavel')) simplesDefesaBonus += 8
  if (prestigios.has('prestigio.corpo.ultimo-resistenciaFinal')) simplesDefesaBonus += 12
  if (prestigios.has('prestigio.espirito.intercessao')) simplesDefesaBonus += 6
  if (prestigios.has('prestigio.espirito.comunhao')) simplesDefesaBonus += 4

  const principalMaoId = partida.personagem.equipamento.maoPrincipal
  const maoPrincipal = equipado.find((entrada) => entrada.instancia.idDaInstancia === principalMaoId)
  if (!maoPrincipal?.definicao.combateDaArma) {
    throw new Error('O personagem precisa de uma arma válida equipada para combater.')
  }

  const defesa = equipado.reduce((total, entrada) => {
    if (entrada.definicao.estatisticaPrincipal?.tipo !== "defesa") return total
    return total + (obterValorPrincipalDoEquipamento(entrada.definicao, entrada.instancia.nivelDeReforco) ?? 0)
  }, simplesDefesaBonus)
  const armaPoder =
    maoPrincipal.definicao.estatisticaPrincipal?.tipo === "ataque"
      ? obterValorPrincipalDoEquipamento(maoPrincipal.definicao, maoPrincipal.instancia.nivelDeReforco) ?? 0
      : 0
  const velocidadeBonus = Math.min(0.25, atributos.destreza * 0.004)
  const carta = obterCartaEquipada(partida, 'combate', id => catalogo.obterDefinicaoDeCarta?.(id))
  const fracaoDaCarta = (tipo: DefinicaoDeCarta['efeito']['tipo']) => carta?.carta.efeito.tipo === tipo ? carta.valor / 100 : 0

  return {
    atributos,
    vidaMaxima: Math.round((100 + atributos.vitalidade * 12 + maximoVidaBonus) * (1 + fracaoDaCarta('vida'))),
    manaMaxima: 30 + atributos.mente * 10 + maximoManaBonus,
    folegoMaximo: 60 + atributos.vigor * 8 + maximoFolegoBonus,
    regeneracaoDeManaPorSegundo: 1.5 + atributos.mente * 0.35 + (prestigios.has('prestigio.arcano.fluxo-arcano') ? 1.5 : 0) + (prestigios.has('prestigio.arcano.arcano-reserva') ? 1 : 0),
    regeneracaoDeFolegoPorSegundo: 5 + atributos.vigor * 0.6 + (prestigios.has('prestigio.corpo.folego-de-guerra') ? 2 : 0) + (prestigios.has('prestigio.corpo.ultimo-resistenciaFinal') ? 1 : 0),
    defesa,
    evasao: 100,
    precisao: 100 + atributos.destreza * 2 + simplesPrecisaoBonus + (prestigios.has('prestigio.tecnica.firme-mao') ? 8 : 0),
    chanceDeCritico: 0.05 + atributos.destreza * 0.0025 + (prestigios.has('prestigio.tecnica.preciso-golpe') ? 0.03 : 0) + (prestigios.has('prestigio.tecnica.oportunismo') ? 0.02 : 0) + (prestigios.has('prestigio.hibrido.tecnica-espirito.inquisidor') ? 0.03 : 0) + fracaoDaCarta('critico'),
    poderDoAtaqueBasico: armaPoder,
    tipoDeDanoBasico: maoPrincipal.definicao.combateDaArma.tipoDeDano,
    aplicacoesDaArma: maoPrincipal.definicao.combateDaArma.aplicacoesDeEfeito ?? [],
    intervaloDeAcaoEmSegundos: maoPrincipal.definicao.combateDaArma.intervaloDeAcaoEmSegundos / (1 + velocidadeBonus),
    escalonamentoDaArma: maoPrincipal.definicao.combateDaArma.escalonamento,
    multiplicadorDeDano: (1 + fracaoDaCarta('dano')) * efeitos.multiplicadorDeDano,
    multiplicadorDeDanoRecebido: (1 - fracaoDaCarta('protecao')),
  }
}

/** Dano de um ataque básico antes de defesa e crítico: poder da arma somado ao que ela aproveita dos atributos. */
export function obterDanoBaseDoGolpe(estatisticas: EstatisticasDerivadasDeCombateDoJogador) {
  return estatisticas.poderDoAtaqueBasico + escalonamentoContribuicao(estatisticas.atributos, estatisticas.escalonamentoDaArma)
}

/** Preserva valores recebidos da expedição, limitando-os aos máximos derivados; sem valores, começa cheio. */
export function criarRecursosIniciais(estatisticas: EstatisticasDerivadasDeCombateDoJogador, persistido?: RecursosDeCombate): RecursosDeCombate {
  return {
    vida: limitar(persistido?.vida ?? estatisticas.vidaMaxima, 0, estatisticas.vidaMaxima),
    vidaMaxima: estatisticas.vidaMaxima,
    mana: limitar(persistido?.mana ?? estatisticas.manaMaxima, 0, estatisticas.manaMaxima),
    manaMaxima: estatisticas.manaMaxima,
    folego: limitar(persistido?.folego ?? estatisticas.folegoMaximo, 0, estatisticas.folegoMaximo),
    folegoMaximo: estatisticas.folegoMaximo,
  }
}
