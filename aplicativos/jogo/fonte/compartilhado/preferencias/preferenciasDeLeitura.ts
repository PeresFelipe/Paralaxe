/** @file Preferências de leitura. São do navegador, nunca do save, e valem para todos os personagens. */

export const TAMANHOS_DO_TEXTO = ['normal', 'grande', 'muito-grande'] as const
export type TamanhoDoTexto = (typeof TAMANHOS_DO_TEXTO)[number]
export const CHAVE_DO_TAMANHO_DO_TEXTO = 'paralaxe.ui.texto'

export const TEMPOS_DO_AVISO = ['curto', 'longo', 'ate-fechar'] as const
export type TempoDoAviso = (typeof TEMPOS_DO_AVISO)[number]
export const CHAVE_DO_TEMPO_DO_AVISO = 'paralaxe.ui.avisos'
/** Sem duração, o aviso espera a pessoa fechar. */
const DURACAO_EM_MS: Record<TempoDoAviso, number | null> = { curto: 6_000, longo: 15_000, 'ate-fechar': null }

type Leitor = Pick<Storage, 'getItem'> | null

function obterArmazenamento() {
  try { return typeof window === 'undefined' ? null : window.localStorage } catch { return null }
}

export function lerOpcao<Valor extends string>(chave: string, opcoes: readonly [Valor, ...Valor[]], origem: Leitor = obterArmazenamento()): Valor {
  try {
    const salvo = origem?.getItem(chave)
    return opcoes.find((opcao) => opcao === salvo) ?? opcoes[0]
  } catch { return opcoes[0] }
}

export function guardarOpcao(chave: string, valor: string) {
  // Com o armazenamento bloqueado, a escolha vale só até fechar a página.
  try { obterArmazenamento()?.setItem(chave, valor) } catch { /* segue sem guardar */ }
}

export const lerTamanhoDoTexto = (origem: Leitor = obterArmazenamento()) => lerOpcao(CHAVE_DO_TAMANHO_DO_TEXTO, TAMANHOS_DO_TEXTO, origem)

/** Menos letras por linha que isto e a tela empilha o que ficava lado a lado. */
const LARGURA_CONFORTAVEL_EM_LETRAS = 22
/** Conta a largura em letras: celular estreito, texto grande do jogo e letra grande do navegador dão no mesmo. */
export function marcarTelaApertada() {
  const raiz = document.documentElement
  raiz.toggleAttribute('data-tela-apertada', window.innerWidth / parseFloat(getComputedStyle(raiz).fontSize) < LARGURA_CONFORTAVEL_EM_LETRAS)
}

/** Na abertura, `tema-inicial.js` faz o mesmo antes da primeira pintura. */
export function aplicarTamanhoDoTexto(tamanho: TamanhoDoTexto) {
  document.documentElement.dataset.tamanhoDoTexto = tamanho
  marcarTelaApertada()
  guardarOpcao(CHAVE_DO_TAMANHO_DO_TEXTO, tamanho)
}

let tempoNestaPagina: TempoDoAviso | null = null
export const lerTempoDoAviso = (origem: Leitor = obterArmazenamento()) => tempoNestaPagina ?? lerOpcao(CHAVE_DO_TEMPO_DO_AVISO, TEMPOS_DO_AVISO, origem)
export function guardarTempoDoAviso(tempo: TempoDoAviso) {
  tempoNestaPagina = tempo
  guardarOpcao(CHAVE_DO_TEMPO_DO_AVISO, tempo)
}
export const obterDuracaoDoAviso = (tempo: TempoDoAviso = lerTempoDoAviso()) => DURACAO_EM_MS[tempo]
