/** @file Leitura do registro já simulado: o que a tela mostra em cada instante da luta. */
import { GUARDA_ATIVA, type AlvoDoInimigo, type EntradaDoRegistroDeCombate, type RecursosDeCombate, type ResultadoDeCombate } from '@paralaxe/dominio'
import { obterTomDoRegistro, type Tom } from '@/compartilhado/apresentacao/tons'

const ehGolpeDoInimigo = (e: EntradaDoRegistroDeCombate) => e.agente === 'inimigo' && (e.tipo === 'basico' || e.tipo === 'habilidade')
const ehGuardaErguida = (e: EntradaDoRegistroDeCombate) => e.tipo === 'guarda' && e.mensagem.startsWith('Você ergue')

export interface MomentoDaLuta {
  vida: number
  mana: number
  folego: number
  vidaDoInimigo: number | null
  /** Nulo quando o herói luta sem companhia. */
  vidaDaParceira: number | null
  /** Quem o inimigo vai atacar, em dupla. */
  foco: AlvoDoInimigo | null
  segundaFase: boolean
  /** Nome do ataque anunciado, enquanto o inimigo se prepara. */
  aviso: string | null
  segundosAteOGolpe: number | null
  progressoDoGolpe: number
  recargaDaGuarda: number
  podeGuardar: boolean
  ultimaMensagem: string | null
  tomDaMensagem: Tom | undefined
}

export function lerMomentoDaLuta(resultado: ResultadoDeCombate, instante: number, iniciais: RecursosDeCombate): MomentoDaLuta {
  // A duração é arredondada e pode ficar milésimos antes do último golpe: no fim, tudo já foi visto.
  const vistas = instante >= resultado.duracaoEmSegundos ? resultado.registro : resultado.registro.filter(e => e.instanteEmSegundos <= instante)
  const estado = vistas.findLast(e => e.estado)?.estado
  const transicao = resultado.registro.findIndex((e, i) => e.tipo === 'resultado' && i < resultado.registro.length - 1)
  const segundaFase = transicao >= 0 && transicao < vistas.length
  const proximo = resultado.registro.slice(vistas.length).find(ehGolpeDoInimigo)
  const anterior = vistas.findLast(ehGolpeDoInimigo)?.instanteEmSegundos ?? 0
  const ultimoAviso = vistas.findLastIndex(e => e.tipo === 'avisoDeAtaque')
  const avisoValido = ultimoAviso >= 0 && !vistas.slice(ultimoAviso + 1).some(e => ehGolpeDoInimigo(e) || e.tipo === 'interromper' || e.tipo === 'resultado')
  const guarda = vistas.findLast(ehGuardaErguida)?.instanteEmSegundos
  const recargaDaGuarda = guarda === undefined ? 0 : Math.max(0, guarda + GUARDA_ATIVA.recargaEmSegundos - instante)
  const ultima = vistas.findLast(e => !e.mensagem.includes('acúmulo'))
  const folego = estado?.folego ?? iniciais.folego
  return {
    vida: estado?.vida ?? iniciais.vida, mana: estado?.mana ?? iniciais.mana, folego,
    // Na transição, a fotografia ainda é a da primeira fase, já em zero.
    vidaDoInimigo: segundaFase && !vistas.slice(transicao + 1).length ? null : estado?.vidaDoInimigo ?? null,
    vidaDaParceira: estado?.vidaDaParceira ?? null,
    foco: estado?.vidaDaParceira ? estado.foco ?? null : null,
    segundaFase,
    aviso: avisoValido ? (/prepara (.+) por /.exec(vistas[ultimoAviso]!.mensagem)?.[1] ?? 'golpe forte') : null,
    segundosAteOGolpe: proximo ? proximo.instanteEmSegundos - instante : null,
    progressoDoGolpe: proximo ? Math.min(1, Math.max(0, (instante - anterior) / Math.max(0.01, proximo.instanteEmSegundos - anterior))) : 0,
    recargaDaGuarda,
    podeGuardar: recargaDaGuarda === 0 && instante >= 0 && instante < resultado.duracaoEmSegundos && folego >= iniciais.folegoMaximo * GUARDA_ATIVA.fracaoDeFolego,
    ultimaMensagem: ultima?.mensagem ?? null,
    tomDaMensagem: ultima && obterTomDoRegistro(ultima),
  }
}
