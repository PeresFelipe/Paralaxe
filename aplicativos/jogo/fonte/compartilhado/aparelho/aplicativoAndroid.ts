/** @file Diz se o jogo roda dentro do aplicativo Android ou em um navegador. */
type JanelaDoAplicativo = { Capacitor?: { isNativePlatform?: () => boolean } }

/**
 * O aplicativo anuncia esta ponte antes de abrir o jogo. No navegador ela também aparece, depois da primeira vibração:
 * por isso a pergunta é se ela é do aparelho, e não se ela existe.
 */
export const estaNoAplicativo = (janela: object = globalThis) => (janela as JanelaDoAplicativo).Capacitor?.isNativePlatform?.() === true
