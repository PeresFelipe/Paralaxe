/**
 * @file Faz o celular vibrar, no aplicativo e no navegador, com a escolha de ligar ou desligar.
 * Vibração é complemento: qualquer falha fica em silêncio e nunca interrompe o jogo.
 */
import { guardarOpcao, lerOpcao } from '@/compartilhado/preferencias/preferenciasDeLeitura'
import type { Efeito } from '@/compartilhado/som/sons'
import { obterToque, type Toque } from './toques'

const CHAVE = 'paralaxe.ui.vibracao'
/** O primeiro é o valor de quem nunca escolheu. */
const ESCOLHAS = ['ligada', 'desligada'] as const
/** Subir de nível e ganhar conquista chegam juntos: a mão sente um só. */
const INTERVALO_MINIMO_EM_MS = 150

let ligada: boolean | null = null
let ultimaVez = -INTERVALO_MINIMO_EM_MS

/** O aplicativo Android anuncia esta ponte antes de abrir o jogo. */
type JanelaDoAplicativo = { Capacitor?: { isNativePlatform?: () => boolean } }
const estaNoAplicativo = () => typeof window !== 'undefined' && (window as JanelaDoAplicativo).Capacitor?.isNativePlatform?.() === true

/** Computadores também dizem saber vibrar; a tela de toque separa os celulares. */
export const podeVibrar = () => estaNoAplicativo() || (typeof window !== 'undefined' && 'vibrate' in navigator && window.matchMedia('(pointer: coarse)').matches)

export const vibracaoLigada = () => ligada ??= lerOpcao(CHAVE, ESCOLHAS) === 'ligada'
export function definirVibracao(valor: boolean) {
  ligada = valor
  guardarOpcao(CHAVE, valor ? 'ligada' : 'desligada')
}

async function sentir(toque: Toque) {
  // Só é baixado no aparelho que vibra, na primeira vez.
  const { Haptics, ImpactStyle, NotificationType } = await import('@capacitor/haptics')
  if (toque === 'bom' || toque === 'ruim') await Haptics.notification({ type: toque === 'bom' ? NotificationType.Success : NotificationType.Error })
  else await Haptics.impact({ style: toque === 'leve' ? ImpactStyle.Light : ImpactStyle.Medium })
}

export function vibrar(efeito: Efeito) {
  const toque = obterToque(efeito)
  if (!toque || document.hidden || !vibracaoLigada() || !podeVibrar()) return
  // O navegador recusa vibrar antes do primeiro toque da pessoa.
  if (!estaNoAplicativo() && navigator.userActivation?.hasBeenActive === false) return
  const agora = performance.now()
  if (agora - ultimaVez < INTERVALO_MINIMO_EM_MS) return
  ultimaVez = agora
  void sentir(toque).catch(() => undefined)
}
