/** @file Passa pelas telas que o roteiro de fotos não visita, nos dois temas, e entrega cada uma à auditoria de acessibilidade. */
import { auditarAcessibilidade } from './auditarAcessibilidade.mjs'

/** Lugar da luta em tela cheia. Vencer o Lobo é o que traz Dún Liath para Aventura. */
const LUTA = ['Estrada Baixa', 'Lutar']
const TENTATIVAS = 5
/** Destino do menu e, dentro dele, os toques que levam a cada tela. */
const CAMINHOS = [
  ['Personagem', [['Herói'], ['Atributos'], ['Técnicas'], ['Bolsa'], ['Prestígio'], ['Conquistas']]],
  ['Atividades', [['Mineração'], ['Lenhador'], ['Pesca'], ['Herbologia'], ['Metalurgia'], ['Forja'], ['Culinária'], ['Recolher', 'Abrir']]],
  ['Cartas', [['Coleção']]],
  ['Aventura', [['Estrada Baixa'], LUTA, ['Ver Dún Liath']]],
  ['Cidade', [['Praça', 'Ver obras'], ['Taverna', 'Entrar na Taverna'], ['Mercado', 'Visitar o Mercado'], ['Banco', 'Abrir o Banco'], ['Relicário', 'Abrir o Códice']]],
]
/** Janelas abertas em Configurações, sempre fechadas com Esc. */
const JANELAS = ['Ver como jogar', 'Abrir glossário', 'Ver avisos', 'Ver o que mudou', 'Créditos e licenças']
const comecaCom = texto => new RegExp('^' + texto)

async function assentar(page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    // Um aviso no meio do caminho mudaria as cores medidas; espera só as animações que terminam.
    await Promise.all(document.getAnimations().filter(({ effect }) => effect?.getComputedTiming().endTime !== Infinity).map(animacao => animacao.finished.catch(() => undefined)))
  })
  await page.waitForTimeout(150)
}

/** Devolve um registro por tela, no mesmo formato das capturas. */
export async function percorrerDemaisTelas(page, viewportId) {
  const telas = []
  const auditar = async estado => {
    await assentar(page)
    telas.push({ viewportId, estado, acessibilidade: await auditarAcessibilidade(page) })
  }
  const conteudo = page.locator('.jogo-conteudo')
  const configuracoes = page.locator('button[aria-label="Configurações"]:visible').first()
  const irPara = async destino => {
    await page.locator('nav[aria-label="Navegação principal"]').getByRole('button', { name: comecaCom(destino) }).click()
    await assentar(page)
    // O jogo lembra a última tela de cada destino: volta à primeira.
    const voltar = conteudo.getByRole('button', { name: `Voltar para ${destino}`, exact: true })
    if (await voltar.isVisible()) await voltar.click()
  }

  /** Audita a luta e o resultado, repetindo até vencer. */
  const lutar = async tema => {
    const botao = nome => conteudo.getByRole('button', { name: nome, exact: true })
    await conteudo.getByRole('button', { name: comecaCom(LUTA[0]) }).first().click()
    const escolherNaPagina = botao('Na página')
    if (await escolherNaPagina.isVisible()) await escolherNaPagina.click()
    for (let vez = 1; vez <= TENTATIVAS; vez += 1) {
      // Entre duas lutas há um descanso de alguns segundos.
      await botao(vez === 1 ? 'Lutar' : 'Lutar de novo').click({ timeout: 45000 })
      await botao('Pular luta').waitFor({ state: 'visible' })
      if (vez === 1) await auditar(`${tema}: Aventura, luta`)
      await botao('Pular luta').click()
      const titulo = page.locator('#fim-da-luta')
      await titulo.waitFor({ state: 'visible' })
      if (vez === 1) await auditar(`${tema}: Aventura, resultado da luta`)
      if ((await titulo.innerText()).startsWith('Vitória')) { await botao('Ver criaturas').click(); return }
    }
    throw new Error(`O roteiro perdeu ${TENTATIVAS} lutas seguidas na Estrada Baixa.`)
  }

  for (const tema of ['Escuro', 'Claro']) {
    await configuracoes.click()
    await conteudo.getByRole('button', { name: tema, exact: true }).click()
    await auditar(`${tema}: Configurações`)
    for (const janela of JANELAS) {
      await conteudo.getByRole('button', { name: janela, exact: true }).click()
      await page.getByRole('dialog').waitFor({ state: 'visible' })
      await auditar(`${tema}: Configurações, ${janela}`)
      await page.keyboard.press('Escape')
      await page.getByRole('dialog').waitFor({ state: 'hidden' })
    }
    for (const [destino, telasDoDestino] of CAMINHOS) {
      await irPara(destino)
      await auditar(`${tema}: ${destino}`)
      for (const toques of telasDoDestino) {
        await irPara(destino)
        if (toques === LUTA) { await lutar(tema); continue }
        for (const toque of toques) await conteudo.getByRole('button', { name: comecaCom(toque) }).first().click()
        await auditar(`${tema}: ${destino}, ${toques.at(-1)}`)
      }
    }
  }
  return telas
}
