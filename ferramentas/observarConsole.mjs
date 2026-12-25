/**
 * Junta o que o navegador reclama durante um percurso: exceções, erros, avisos e respostas com falha.
 * As duas jornadas usam a mesma régua e falham no final, depois de guardar as evidências.
 */

/** Mensagens do próprio navegador de testes, sem placa de vídeo. Não aparecem para quem joga. */
const DO_NAVEGADOR_DE_TESTES = [
  /GL Driver Message/,
  /Automatic fallback to software WebGL/,
  /^WebGL: .*software/i,
]

export function ignorarMensagem(texto) {
  return DO_NAVEGADOR_DE_TESTES.some(padrao => padrao.test(texto))
}

export function observarConsole(page, anotar) {
  page.on('pageerror', erro => anotar({ tipo: 'excecao', mensagem: erro.message }))
  page.on('console', mensagem => {
    const tipo = { error: 'erro', warning: 'aviso' }[mensagem.type()]
    if (tipo && !ignorarMensagem(mensagem.text())) anotar({ tipo, mensagem: mensagem.text(), origem: mensagem.location().url })
  })
  page.on('response', resposta => {
    if (resposta.status() >= 400) anotar({ tipo: 'resposta', mensagem: resposta.status() + ' ' + resposta.url() })
  })
}

/** Mensagens repetidas aparecem uma vez, com a contagem. */
export function resumirConsole(itens) {
  const contagem = new Map()
  for (const { tipo, mensagem } of itens) contagem.set(tipo + ': ' + mensagem, (contagem.get(tipo + ': ' + mensagem) ?? 0) + 1)
  return [...contagem].map(([texto, vezes]) => vezes + 'x ' + texto)
}

export function exigirConsoleLimpo(itens) {
  if (itens.length) throw new Error('O console do navegador não ficou limpo:\n' + resumirConsole(itens).join('\n'))
}
