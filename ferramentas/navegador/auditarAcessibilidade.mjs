/** @file Passa o axe-core na tela aberta e reprova o que impede alguém de jogar: contraste, nome de controle, leitor de tela. */
import axe from 'axe-core'

/** Normas WCAG 2.2 nos níveis A e AA. */
const REGRAS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
/** O axe também aponta detalhes menores; esses ficam no manifesto sem reprovar. */
const REPROVAM = new Set(['serious', 'critical'])

/** Devolve um registro por problema, com os elementos em que apareceu. */
export async function auditarAcessibilidade(page) {
  // Um "+1" sumindo tem contraste zero por um instante: mede só depois que as animações com fim terminam.
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter(({ effect, playState }) => playState === 'running' && effect?.getComputedTiming().endTime !== Infinity)
    .map(animacao => animacao.finished.catch(() => undefined))))
  // O roteiro do Playwright entra por fora da página, então a política de segurança do jogo continua valendo.
  if (!await page.evaluate(() => 'axe' in window)) await page.evaluate(axe.source)
  return page.evaluate(async regras => {
    const { violations } = await window.axe.run(document, { runOnly: regras, resultTypes: ['violations'] })
    return violations.map(({ id, impact, help, nodes }) => ({
      id, gravidade: impact, problema: help,
      elementos: nodes.map(({ target, html, failureSummary }) => ({ alvo: target.join(' '), html: html.slice(0, 200), motivo: failureSummary })),
    }))
  }, REGRAS)
}

/** Junta o mesmo problema visto em várias telas: a lista fica do tamanho do conserto. */
export function resumirProblemas(capturas) {
  const juntos = new Map()
  for (const { viewportId, estado, acessibilidade } of capturas) for (const { id, gravidade, problema, elementos } of acessibilidade) {
    if (!REPROVAM.has(gravidade)) continue
    for (const { alvo, motivo } of elementos) {
      const chave = `${id} ${alvo}`
      const achado = juntos.get(chave) ?? { id, problema, alvo, motivo, telas: new Set() }
      achado.telas.add(`${viewportId}/${estado}`)
      juntos.set(chave, achado)
    }
  }
  return [...juntos.values()].map(achado => ({ ...achado, telas: [...achado.telas] }))
}

export function exigirTelasAcessiveis(capturas) {
  const problemas = resumirProblemas(capturas)
  if (!problemas.length) return
  throw new Error(`O axe encontrou ${problemas.length} problema(s) de acessibilidade:\n` + problemas.map(({ id, problema, alvo, motivo, telas }) =>
    `- ${id}: ${problema}\n  ${alvo}\n  ${motivo?.replaceAll('\n', '\n  ')}\n  visto em ${telas[0]}${telas.length > 1 ? ` e mais ${telas.length - 1}` : ''}`).join('\n'))
}
