/** @file Lembra no navegador a última escolha de uma tela, como a aba ou o filtro aberto. */
import { useEffect, useState } from 'react'

const AVISO = 'paralaxe:preferencia-de-tela'

/** Guarda a escolha para a tela que a lê, esteja ela aberta ou não. */
export function lembrarPreferenciaDeTela(chave: string, valor: string) {
  try { window.localStorage.setItem(`paralaxe.ui.${chave}`, valor) }
  catch { /* Sem armazenamento, a tela abre na escolha padrão. */ }
  window.dispatchEvent(new CustomEvent(AVISO, { detail: { chave, valor } }))
}

/** Preferência de apresentação isolada do save. Armazenamento indisponível não bloqueia o jogo. */
export function usePreferenciaDeTela<T extends string>(chave: string, inicial: T, opcoes: readonly T[], restaurar = true) {
  const [valor, definirValor] = useState<T>(() => {
    if (!restaurar || typeof window === 'undefined') return inicial
    try {
      const salvo = window.localStorage.getItem(`paralaxe.ui.${chave}`)
      return opcoes.find(opcao => opcao === salvo) ?? inicial
    } catch { return inicial }
  })
  useEffect(() => {
    if (!restaurar) return
    try { window.localStorage.setItem(`paralaxe.ui.${chave}`, valor) }
    catch { /* A navegação continua em memória quando o armazenamento é bloqueado. */ }
  }, [chave, valor, restaurar])
  useEffect(() => {
    const ouvir = (evento: Event) => {
      const { detail } = evento as CustomEvent<{ chave: string; valor: string }>
      const opcao = detail.chave === chave ? opcoes.find(candidata => candidata === detail.valor) : undefined
      if (opcao !== undefined) definirValor(opcao)
    }
    window.addEventListener(AVISO, ouvir)
    return () => window.removeEventListener(AVISO, ouvir)
  }, [chave, opcoes])
  return [valor, definirValor] as const
}
