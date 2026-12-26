/** @file Descobre se o site publicou outra versão e recupera abas que pedem arquivos já substituídos. */

const PADRAO_DA_ENTRADA = /\/assets\/index-[\w-]+\.js/
const CHAVE_DA_RECUPERACAO = 'paralaxe.ui.recuperacao'
const INTERVALO_ENTRE_RECUPERACOES = 30_000

export function extrairEntrada(html: string): string | null {
  return PADRAO_DA_ENTRADA.exec(html)?.[0] ?? null
}

/** Compara o arquivo principal em uso com o publicado. Sem conexão ou em dúvida, responde que não há novidade. */
export async function existeVersaoNova(
  emUso = extrairEntrada(document.documentElement.outerHTML),
  buscar: typeof fetch = fetch,
): Promise<boolean> {
  if (!emUso) return false
  try {
    // O parâmetro evita a cópia guardada e chega sempre à rede.
    const resposta = await buscar('/?verificar-versao', { cache: 'no-store' })
    if (!resposta.ok) return false
    const publicada = extrairEntrada(await resposta.text())
    return publicada !== null && publicada !== emUso
  } catch { return false }
}

/** Evita recarregar em ciclo quando o arquivo falta por outro motivo, como queda de conexão. */
export function podeRecuperar(ultima: string | null, agora: number): boolean {
  const instante = Number(ultima)
  return !Number.isFinite(instante) || agora - instante > INTERVALO_ENTRE_RECUPERACOES
}

/** Uma tela que ainda não foi aberta pode ter sido substituída no site; recarregar busca a versão atual. */
export function recuperarTelasSubstituidas() {
  window.addEventListener('vite:preloadError', (evento) => {
    try {
      if (!navigator.onLine || !podeRecuperar(sessionStorage.getItem(CHAVE_DA_RECUPERACAO), Date.now())) return
      sessionStorage.setItem(CHAVE_DA_RECUPERACAO, String(Date.now()))
    } catch { return }
    evento.preventDefault()
    window.location.reload()
  })
}
