/**
 * @file Joga uma partida completa de Dún Liath e outra de Cill Bháite no Chromium, numa cópia de testes descartável.
 * Playthrough de Dún Liath no Chromium usando a cópia isolada do modo Debug.
 * Cada viewport usa IndexedDB descartável; nenhum save real é tocado.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { exigirConsoleLimpo, observarConsole } from './observarConsole.mjs'

const base = process.env.PARALAXE_URL || 'http://127.0.0.1:4173'
const out = resolve(process.env.PARALAXE_EVIDENCIAS || 'artefatos/validacao-visual/masmorra')
const viewports = [
  { id: 'desktop-1440x900', width: 1440, height: 900, isMobile: false, hasTouch: false },
  { id: 'celular-390x844', width: 390, height: 844, isMobile: true, hasTouch: true },
]
const captures = []
const diagnostics = []

function assert(condition, message) {
  if (!condition) throw new Error(message)
}
function slug(value) {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'tela'
}
async function label(locator) {
  return (await locator.innerText()).replace(/\s+/g, ' ').trim()
}
async function waitGame(page) {
  const shell = page.locator('.game-shell')
  await shell.waitFor({ state: 'visible', timeout: 20000 })
  // O nome do personagem pode ser recolhido pelo HUD compacto em celular.
  // Use a estrutura de navegação ou a faixa de risco como sinal de prontidão.
  const emRisco = await shell.evaluate(elemento => elemento.classList.contains('jogo-estrutura--risco'))
  if (emRisco) {
    await page.locator('.risco-estado-faixa').waitFor({ state: 'visible', timeout: 10000 })
  } else {
    await page.locator('nav[aria-label="Navegação principal"]').waitFor({ state: 'visible', timeout: 10000 })
  }
}
async function nav(page, name, destination) {
  await page.locator('nav[aria-label="Navegação principal"]')
    .getByRole('button', { name: new RegExp(name, 'i') }).click()
  await page.waitForFunction(value =>
    document.querySelector('.game-shell')?.getAttribute('data-destination') === value,
  destination, { timeout: 10000 })
}
async function capture(page, viewport, phase, description) {
  const mainTitle = page.locator('#masmorra-execucao-titulo')
  const room = await mainTitle.count() ? await label(mainTitle) : await label(page.locator('h1, h2').first())
  const filename = viewport.id + '--' + phase + '--' + String(captures.length + 1).padStart(3, '0') + '-' + slug(description || room) + '.png'
  const metrics = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    destination: document.querySelector('.game-shell')?.getAttribute('data-destination') || null,
    room: document.querySelector('#masmorra-execucao-titulo')?.textContent?.trim() || null,
    phaserCanvasCount: document.querySelectorAll('[class*="palcoOriginal"] canvas').length,
    openDialog: Boolean(document.querySelector('dialog[open], [role="dialog"]')),
  }))
  assert(!metrics.horizontalOverflow,
    'Overflow horizontal em ' + phase + '/' + description + ': ' + metrics.documentWidth + ' > ' + metrics.viewportWidth)
  await page.screenshot({ path: join(out, filename), fullPage: true, animations: 'disabled' })
  captures.push({ viewport: viewport.id, phase, description: description || room, filename, ...metrics })
}
// O modo de testes só abre para uma conta autorizada pelo servidor; aqui ele é simulado.
async function authorizeTests(page) {
  const saved = new Map()
  await page.route('**/api/**', route => {
    const request = route.request()
    const id = request.url().split('/api/partidas/')[1]
    if (id) {
      const { versaoBase, conteudo } = request.postDataJSON()
      saved.set(id, { id, versao: versaoBase + 1, conteudo })
      return route.fulfill({ json: { versao: versaoBase + 1 } })
    }
    return route.fulfill({ json: request.url().endsWith('/partidas') ? { partidas: [...saved.values()] } : { testes: true } })
  })
  await page.addInitScript(([key, account]) => localStorage.setItem(key, account), [
    'paralaxe.conta-google', JSON.stringify({ id: '1', nome: 'Conta de teste', email: '', foto: null })])
}
async function enterWithAccount(page) {
  const button = page.getByRole('button', { name: /^Continuar/ })
  await button.waitFor({ state: 'visible', timeout: 15000 })
  await button.click()
}
async function createPlayer(page) {
  await authorizeTests(page)
  await page.reload({ waitUntil: 'networkidle' })
  await enterWithAccount(page)
  await page.getByRole('heading', { name: /^Salvo n/ }).waitFor({ state: 'visible' })
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()
  await page.getByLabel('Nome do personagem').waitFor({ state: 'visible' })
  await page.getByLabel('Nome do personagem').fill('Explorador de Masmorra')
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()
  await page.getByRole('button', { name: 'Já sei o que quero', exact: true }).click()
  await page.getByRole('heading', { name: 'Escolha como começar' }).waitFor({ state: 'visible' })
  await page.locator('.criacao-escolha-gradeVisual button').first().click()
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()
  await page.getByRole('heading', { name: 'Escolha o que levar' }).waitFor({ state: 'visible' })
  await page.locator('.criacao-escolha-gradeVisual button').first().click()
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()
  await page.getByRole('button', { name: 'Criar personagem', exact: true }).click()
  // A abertura cobre a tela na primeira partida.
  await page.getByRole('dialog', { name: 'Comece pela mineração' }).getByRole('button', { name: 'Começar a minerar' }).click()
  await waitGame(page)
}
// Configurações é uma página: no desktop a entrada fica no trilho lateral; no celular, no cabeçalho.
// Só uma das duas fica visível em cada largura, então o nome exato basta.
async function openSettings(page) {
  await page.getByRole('button', { name: 'Configurações', exact: true }).click()
  await page.getByRole('heading', { name: 'Configurações', level: 1 }).waitFor({ state: 'visible' })
}
async function openDebug(page) {
  await openSettings(page)
  const item = page.getByRole('button', { name: /Debug: tudo no máximo/ })
  assert(await item.isEnabled(), 'Debug deveria estar habilitado em local seguro.')
  await item.click()
  await page.waitForFunction(() =>
    document.querySelector('.jogador-nome')?.textContent?.trim().startsWith('[DEBUG] Explorador de Masmorra'),
  null, { timeout: 15000 })
  await waitGame(page)
}
async function verifyDebugIsolation(page) {
  await openSettings(page)
  await page.getByRole('button', { name: 'Escolher personagem', exact: true }).click()
  await page.getByRole('heading', { name: 'Escolha um personagem' }).waitFor({ state: 'visible' })
  const original = page.getByRole('button', { name: /^Explorador de Masmorra,/ })
  const debug = page.getByRole('button', { name: /^\[DEBUG\] Explorador de Masmorra,/ })
  assert(await original.count() === 1, 'O save original sumiu após criar Debug.')
  assert(await debug.count() === 1, 'O save [DEBUG] não foi criado separadamente.')
  await debug.click()
  await waitGame(page)
  const nomeReaberto = await page.locator('.jogador-nome').evaluate(elemento => elemento.textContent?.trim() ?? '')
  assert(nomeReaberto.startsWith('[DEBUG]'),
    'A seleção não reabriu o personagem de debug.')
}
async function startWork(page, viewport) {
  await nav(page, 'Atividades', 'atividades')
  await page.getByRole('button', { name: 'Mineração', exact: true }).click()
  const collect = page.getByRole('button', { name: /^Minerar / }).first()
  await collect.waitFor({ state: 'visible' })
  const workLabel = await label(collect)
  await collect.click()
  await page.locator('.jogo-trabalho-acesso').waitFor({ state: 'visible', timeout: 10000 })
  await capture(page, viewport, 'preparacao', 'trabalho-ocioso-' + slug(workLabel))
  await nav(page, 'Aventura', 'aventura')
  await page.getByRole('button', { name: 'Ver Dún Liath', exact: true }).click()
  await page.getByRole('heading', { name: 'Dún Liath' }).waitFor({ state: 'visible' })
}
async function testIncursion(page, viewport) {
  for (const item of [['Cautelosa', '15'], ['Equilibrada', '30'], ['Ousada', '60']]) {
    const button = page.getByRole('button', { name: item[0], exact: true })
    await button.waitFor({ state: 'visible' })
    await button.click()
    await page.getByText(new RegExp(item[1] + '\\s*min')).waitFor({ state: 'visible' })
  }
  await capture(page, viewport, 'incursao', 'tres-presets')
  await page.getByRole('button', { name: 'Iniciar Incursão Automática', exact: true }).click()
  await page.getByRole('heading', { name: 'Incursão em andamento' }).waitFor({ state: 'visible' })
  await capture(page, viewport, 'incursao', 'iniciada')
  await page.getByRole('button', { name: 'Cancelar sem recompensas', exact: true }).click()
  await page.getByRole('heading', { name: 'Dún Liath' }).waitFor({ state: 'visible' })
  await capture(page, viewport, 'incursao', 'cancelada')
  assert(await page.locator('.jogo-trabalho-acesso').count() === 1,
    'O trabalho não foi retomado ao cancelar a Incursão.')
}
async function enterDungeon(page, viewport, testBack, testDifficulties, place = 'Dún Liath') {
  if (testDifficulties) {
    for (const difficulty of ['Fácil', 'Normal', 'Difícil', 'Impossível']) {
      const button = page.getByRole('button', { name: difficulty, exact: true })
      assert(await button.isEnabled(), 'Dificuldade debug bloqueada: ' + difficulty)
      await button.click()
    }
    await page.getByRole('button', { name: 'Normal', exact: true }).click()
  }
  await page.getByRole('button', { name: 'Preparar expedição', exact: true }).click()
  await page.getByRole('heading', { name: 'Antes da expedição' }).waitFor({ state: 'visible' })
  await capture(page, viewport, 'preparacao', 'antes-da-expedicao')
  if (testBack) {
    await page.getByRole('button', { name: 'Voltar', exact: true }).click()
    await page.getByRole('heading', { name: place }).waitFor({ state: 'visible' })
    await page.getByRole('button', { name: 'Preparar expedição', exact: true }).click()
  }
  await page.getByRole('button', { name: 'Entrar em ' + place, exact: true }).click()
  // A primeira expedição pergunta a forma de jogar e abre o treino; este roteiro usa os botões.
  const forma = page.getByRole('heading', { name: 'Como você quer jogar?' })
  await forma.or(page.locator('#masmorra-execucao-titulo')).first().waitFor({ state: 'visible', timeout: 15000 })
  if (await forma.isVisible()) {
    await capture(page, viewport, 'preparacao', 'forma-de-jogar')
    await page.getByRole('button', { name: 'Jogar pelos botões', exact: true }).click()
    await page.getByRole('region', { name: 'Treino', exact: true }).waitFor({ state: 'visible' })
    await capture(page, viewport, 'preparacao', 'treino')
    await page.getByRole('button', { name: 'Pular treino', exact: true }).click()
  }
  await page.locator('#masmorra-execucao-titulo').waitFor({ state: 'visible', timeout: 15000 })
  await page.locator('[class*="palcoOriginal"] canvas').first().waitFor({ state: 'visible', timeout: 15000 })
  await capture(page, viewport, 'expedicao', 'entrada')
}
async function verifyRiskControlsAndReload(page, viewport) {
  const navBar = page.locator('nav[aria-label="Navegação principal"]')
  if (await navBar.isVisible()) {
    assert(await navBar.locator('button').count() === 5, 'Navegação principal deveria ter cinco destinos; encontrados: ' + await navBar.locator('button').count())
    for (const button of await navBar.locator('button').all()) {
      assert(await button.isDisabled(), 'Um destino principal permaneceu habilitado durante a expedição.')
    }
  } else {
    // No shell focado de combate/expedição, a navegação fica recolhida.
    // A faixa de risco deve permanecer visível para explicar o bloqueio.
    await page.locator('.risco-estado-faixa').waitFor({ state: 'visible', timeout: 10000 })
  }
  // Debug e troca de personagem moram na página de Configurações, que segue o mesmo bloqueio da navegação.
  const settings = page.getByRole('button', { name: 'Configurações', exact: true })
  const visibleSettings = await settings.count()
  assert(visibleSettings <= 1, 'Mais de uma entrada de Configurações visível ao mesmo tempo: ' + visibleSettings)
  if (visibleSettings === 1) {
    assert(await settings.isDisabled(), 'Configurações deveria estar bloqueado durante o risco.')
  }
  await capture(page, viewport, 'expedicao', 'bloqueios-durante-risco')

  const roomBefore = await label(page.locator('#masmorra-execucao-titulo'))
  await page.locator('.trilha-navegacao').getByRole('button', { name: 'Aventura', exact: true }).click()
  await page.getByRole('heading', { name: 'Aventura', exact: true }).waitFor({ state: 'visible' })
  await page.getByRole('button', { name: 'Voltar à expedição', exact: true }).click()
  await page.locator('#masmorra-execucao-titulo').waitFor({ state: 'visible' })
  assert(await label(page.locator('#masmorra-execucao-titulo')) === roomBefore,
    'A trilha de retorno não abriu a mesma sala.')
  await capture(page, viewport, 'expedicao', 'retomar-pela-aventura')

  await page.reload({ waitUntil: 'networkidle' })
  // A entrada é estado da aplicação, não uma sessão persistida.
  // Refazê-lo é necessário antes de a tela de partidas consultar o IndexedDB.
  await enterWithAccount(page)

  // Diferencia falha no IndexedDB de uma simples demora da interface.
  await page.waitForFunction(() => {
    const texto = document.body.innerText
    return texto.includes('Escolha um personagem')
      || texto.includes('Não foi possível abrir o armazenamento local.')
  }, null, { timeout: 15000 })
  const storageError = page.getByRole('heading', { name: 'Não foi possível abrir o armazenamento local.' })
  assert(await storageError.count() === 0,
    'O IndexedDB falhou ao listar as partidas após o reload: ' + await page.locator('main').innerText())

  // Ao selecionar explicitamente o save, o hook deve retomar a expedição salva.
  const debugSave = page.getByRole('button', { name: /^\[DEBUG\] Explorador de Masmorra,/ })
  assert(await debugSave.count() === 1, 'O save Debug não apareceu após recarregar e entrar novamente.')
  await debugSave.click()
  await waitGame(page)
  await page.locator('#masmorra-execucao-titulo').waitFor({ state: 'visible', timeout: 15000 })
  assert(await page.locator('.game-shell').count() === 1,
    'A seleção do save não reabriu a partida persistida.')
  assert(await label(page.locator('#masmorra-execucao-titulo')) === roomBefore,
    'O reload não restaurou a mesma sala persistida.')
  await page.locator('[class*="palcoOriginal"] canvas').first().waitFor({ state: 'visible', timeout: 15000 })
  await capture(page, viewport, 'expedicao', 'retomar-apos-reload')
}
async function aguardarMasmorraLivre(page) {
  await page.waitForFunction(() => {
    const bancada = document.querySelector('section[aria-labelledby="masmorra-execucao-titulo"]')
    return bancada && bancada.getAttribute('aria-busy') !== 'true'
  }, null, { timeout: 15000 })
}
async function resolveRoom(page, run, viewport) {
  await aguardarMasmorraLivre(page)
  let title = await label(page.locator('#masmorra-execucao-titulo'))
  await capture(page, viewport, run.phase, title)

  if (title === 'Abrigo Improvisado') {
    const choices = page.locator('[class*="escolhaNarrativa"] button[aria-pressed]')
    if (await choices.count()) {
      const option = choices.filter({ hasText: new RegExp('^' + run.protector) })
      assert(await option.count() === 1, 'Decisão narrativa não exibida: ' + run.protector)
      await option.click()
      const confirm = run.protector === 'Poupar' ? 'Poupar o Protetor' : 'Atacar o Protetor'
      await page.getByRole('button', { name: confirm, exact: true }).click()
      await page.getByRole('button', { name: 'Seguir em frente', exact: true }).waitFor({ state: 'visible' })
      await capture(page, viewport, run.phase, 'protetor-' + run.protector.toLowerCase())
    }
  }

  if (title === 'Capela Silenciosa' && run.extractAtRecovery) {
    const use = page.getByRole('button', { name: 'Usar recuperação', exact: true })
    if (await use.count()) await use.click()
    const extract = page.getByRole('button', { name: 'Retirar em segurança', exact: true })
    await extract.waitFor({ state: 'visible', timeout: 10000 })
    await capture(page, viewport, run.phase, 'ponto-de-extracao-segura')
    const bag = await page.locator('.expedicao-bolsa').innerText()
    assert(bag.includes('Em risco'), 'O risco da Bolsa não foi exibido antes da extração.')
    await extract.click()
    await page.getByRole('heading', { name: 'Aventura', exact: true }).waitFor({ state: 'visible', timeout: 15000 })
    await capture(page, viewport, run.phase, 'retirada-segura')
    assert(await page.locator('.jogo-trabalho-acesso').count() === 1,
      'A atividade automática não foi retomada após a retirada segura.')
    run.ended = 'extracao-segura'
    return
  }

  // Botões do kit mantêm o texto visível, mas algumas variantes expõem um nome
  // acessível composto por textos auxiliares; selecione a ação pelo conteúdo visível.
  const actions = page.locator('button:visible:not(:disabled)').filter({
    hasText: /Entrar em combate|Vasculhar|Usar recuperação|Abrir o baú|Atravessar agora|Seguir em frente/i,
  })
  if (await actions.count()) {
    const actionName = (await label(actions.first())).split(/\n/)[0]?.trim() ?? ''
    await actions.first().click()
    await aguardarMasmorraLivre(page)
    if (actionName === 'Entrar em combate') {
      // Combates são reproduzidos em tempo real; registre o estado ativo e espere a simulação.
      await page.getByRole('group', { name: 'Estado da luta' }).waitFor({ state: 'visible' })
      const guarda = page.getByRole('button', { name: 'Erguer guarda', exact: true })
      const assistir = run.combats.length === 0 && !run.skipFights
      if (assistir) {
        // A primeira luta é assistida até o fim, com uma guarda; as demais exercitam o atalho.
        await page.locator('button:not([aria-disabled="true"])').filter({ hasText: 'Erguer guarda' }).click()
        await page.getByRole('button', { name: /^Guarda em \d+s$/ }).waitFor({ state: 'visible' })
        assert(await guarda.count() === 0, 'A guarda não entrou em recarga depois de usada.')
      }
      await capture(page, viewport, run.phase, 'combate-em-andamento-' + slug(title))
      if (!assistir) {
        const pular = page.getByRole('button', { name: 'Pular luta', exact: true })
        if (await pular.isVisible() && await pular.isEnabled()) await pular.click({ timeout: 1500 }).catch(() => {})
      }
      await page.getByRole('heading', { name: /^(Vitória|Derrota|Combate encerrado)$/ }).waitFor({ state: 'visible', timeout: 80000 })
      const outcome = await label(page.locator('[class*="resultadoEncontro"] h3').last())
      run.combats.push({ room: title, outcome })
      await capture(page, viewport, run.phase, 'resultado-' + slug(title) + '-' + slug(outcome))
      assert(outcome === 'Vitória', 'Combate não vencido no modo Debug em "' + title + '": ' + outcome)
    }
    assert(await page.locator('#masmorra-execucao-titulo').count() === 1,
      'A ação de resolver "' + title + '" saiu da expedição sem resultado.')
  }

  // Evento com escolha: decide e só depois procura a saída da sala.
  const evento = page.getByRole('region', { name: 'O que você faz?' })
  if (await evento.count()) {
    const escolha = evento.locator('button[aria-pressed]').nth(run.eventChoice ?? 0)
    const nome = (await escolha.locator('strong').first().textContent())?.trim() ?? ''
    if (viewport.isMobile) await escolha.tap()
    else await escolha.click()
    await capture(page, viewport, run.phase, 'evento-' + slug(title))
    await evento.getByRole('button', { name: nome, exact: true }).last().click()
    await evento.waitFor({ state: 'detached', timeout: 15000 })
    await aguardarMasmorraLivre(page)
  }

  title = await label(page.locator('#masmorra-execucao-titulo'))
  if (title === 'Salão do Último Vigia' || title === 'Campanário') {
    const returnButton = page.getByRole('button', { name: 'Retornar à Cidade Livre', exact: true })
    if (await returnButton.count()) {
      await returnButton.click()
      await page.getByRole('heading', { name: 'Aventura', exact: true }).waitFor({ state: 'visible', timeout: 15000 })
      await capture(page, viewport, run.phase, 'chefe-derrotado-e-retorno')
      run.ended = 'chefe-derrotado'
      return
    }
  }

  // Usa a região acessível da escolha, não nomes internos de CSS Modules.
  const routeSection = page.getByRole('region').filter({
    has: page.locator('button[aria-pressed]:visible:not(:disabled)'),
  }).first()
  const routeButtons = routeSection.locator('button[aria-pressed]:visible:not(:disabled)')
  if (!await routeSection.count() || !await routeButtons.count()) return
  const labels = await routeButtons.allTextContents()
  let index = 0
  if (title === 'Pátio Afundado') {
    index = Math.min(run.firstBranch, labels.length - 1)
  } else if (title === 'Muralha Interna') {
    const secret = labels.findIndex(value => /(fenda|parede|escada|corrente|nicho|passos antigos)/i.test(value))
    if (secret >= 0) index = secret
  } else if (/Vão Atrás|Escada do Vigia|Nicho dos Reparos/.test(title)) {
    const archive = labels.findIndex(value => /porta sem insígnia|lacre de comando/i.test(value))
    if (archive >= 0) index = archive
    else if (labels.length > 1) index = 1
  } else if (title === 'Porta do Último Vigia' || title === 'Escada da Torre') {
    const gate = labels.findIndex(value => /Abrir o portão|Subir ao campanário/i.test(value))
    assert(gate >= 0, 'A porta do chefe não ofereceu a opção de avançar.')
    index = gate
  }

  const selecionarRota = async () => {
    const opcao = routeButtons.nth(index)
    await opcao.scrollIntoViewIfNeeded()
    // Em viewports touch, exercita o gesto de toque do jogador em vez de
    // depender apenas do clique sintético usado nos testes desktop.
    if (viewport.isMobile) await opcao.tap()
    else await opcao.click()
    let pressionada = await opcao.getAttribute('aria-pressed')
    if (pressionada !== 'true' && viewport.isMobile) {
      await opcao.tap()
      pressionada = await opcao.getAttribute('aria-pressed')
    }
    assert(pressionada === 'true', 'A rota não ficou selecionada em ' + viewport.id +
      '. Botões da região: ' + (await routeSection.locator('button:visible').allTextContents()).join(' | '))
  }
  const confirmarRota = async (salaAnterior) => {
    const confirmar = routeSection.getByRole('button', {
      name: /^(Confirmar escolha|Seguir por esta rota|Abrir o portão|Subir ao campanário)$/,
    })
    assert(await confirmar.count() === 1, 'Confirmação de rota não encontrada na sala: ' + salaAnterior)
    assert(await confirmar.isEnabled(), 'Confirmação de rota permaneceu desabilitada após a seleção na sala: ' + salaAnterior)
    if (viewport.isMobile) await confirmar.tap()
    else await confirmar.click()
    // A confirmação dispara a gravação da expedição. Aguarde a transição real
    // da sala para não confundir os controles temporariamente desabilitados
    // durante a persistência com uma expedição sem ação.
    await page.waitForFunction((anterior) =>
      document.querySelector('#masmorra-execucao-titulo')?.textContent?.trim() !== anterior,
    salaAnterior, { timeout: 15000 })
    await aguardarMasmorraLivre(page)
  }
  await selecionarRota()
  if (!run.clearTested && title === 'Pátio Afundado') {
    const clear = routeSection.getByRole('button', { name: 'Limpar seleção', exact: true })
    assert(await clear.isEnabled(), 'Limpar seleção não habilitou após escolher uma rota.')
    if (viewport.isMobile) await clear.tap()
    else await clear.click()
    run.clearTested = true
    await selecionarRota()
  }
  await confirmarRota(title)
  await page.locator('#masmorra-execucao-titulo').waitFor({ state: 'visible', timeout: 10000 })
  run.roomsAdvanced += 1
}
async function playExpedition(page, run, viewport) {
  // Cada grafo procedural tem no máximo 20 salas. O roteiro usa até duas etapas
  // por sala (resolver e escolher rota), mais quatro etapas para decisões/retomadas.
  for (let etapa = 0; etapa < 44; etapa++) {
    if (run.ended) return
    await page.locator('#masmorra-execucao-titulo').waitFor({ state: 'visible', timeout: 10000 })
    const before = await label(page.locator('#masmorra-execucao-titulo'))
    await resolveRoom(page, run, viewport)
    if (run.ended) return
    const after = await label(page.locator('#masmorra-execucao-titulo'))
    const regioesDeRota = page.getByRole('region').filter({
      has: page.locator('button[aria-pressed]:visible:not(:disabled)'),
    })
    const rotasHabilitadas = regioesDeRota.locator('button[aria-pressed]:visible:not(:disabled)')
    const acoesDeSala = page.locator('button:visible:not(:disabled)').filter({
      hasText: /(?:Entrar em combate|Vasculhar|Usar recuperação|Abrir o baú|Atravessar agora|Seguir em frente|Seguir adiante|Confirmar escolha|Abrir o portão)/i,
    })
    if (before === after
      && !await rotasHabilitadas.count()
      && !await acoesDeSala.count()) {
      const botoesVisiveis = await page.locator('button:visible').evaluateAll(botoes =>
        botoes.map(botao => ({
          texto: (botao.innerText || '').replace(/\s+/g, ' ').trim(),
          desabilitado: botao.disabled,
          ariaDesabilitado: botao.getAttribute('aria-disabled'),
          classe: typeof botao.className === 'string' ? botao.className : '',
        })),
      )
      throw new Error('A expedição ficou sem ação ou rota na sala: ' + before +
        '. Estado dos botões visíveis: ' + JSON.stringify(botoesVisiveis))
    }
  }
  throw new Error('Limite de 44 etapas (20 salas × 2 etapas + 4 de margem) alcançado sem encerrar a expedição.')
}
async function runViewport(browser, viewport) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    isMobile: viewport.isMobile,
    hasTouch: viewport.hasTouch,
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  observarConsole(page, item => diagnostics.push({ viewport: viewport.id, ...item }))
  try {
    await page.goto(base, { waitUntil: 'networkidle', timeout: 45000 })
    await capture(page, viewport, 'acesso', 'entrada-local')
    await createPlayer(page)
    await capture(page, viewport, 'debug', 'personagem-normal')
    await openDebug(page)
    await capture(page, viewport, 'debug', 'personagem-debug')
    await verifyDebugIsolation(page)
    await capture(page, viewport, 'debug', 'save-normal-e-debug-separados')
    await startWork(page, viewport)
    await testIncursion(page, viewport)
    await enterDungeon(page, viewport, true, true)

    const first = {
      phase: 'expedicao-1', protector: 'Poupar', firstBranch: 0,
      extractAtRecovery: true, ended: null, roomsAdvanced: 0, combats: [], clearTested: false,
    }
    await verifyRiskControlsAndReload(page, viewport)
    await playExpedition(page, first, viewport)
    assert(first.ended === 'extracao-segura', 'A primeira expedição não validou a extração segura.')

    await nav(page, 'Atividades', 'atividades')
    assert(await page.locator('.jogo-trabalho-acesso').count() === 1,
      'O trabalho automático não persistiu após retornar da primeira expedição.')
    await nav(page, 'Aventura', 'aventura')
    await page.getByRole('button', { name: 'Ver Dún Liath', exact: true }).click()
    await page.getByRole('heading', { name: 'Dún Liath' }).waitFor({ state: 'visible' })
    await enterDungeon(page, viewport, false, false)

    const second = {
      phase: 'expedicao-2', protector: 'Matar', firstBranch: 1,
      extractAtRecovery: false, ended: null, roomsAdvanced: 0, combats: [], clearTested: false,
    }
    await playExpedition(page, second, viewport)
    assert(second.ended === 'chefe-derrotado', 'A segunda expedição não derrotou o chefe e retornou à Cidade.')
    assert(second.combats.length > 0, 'Nenhum combate foi efetivamente executado.')
    assert(second.combats.every(item => item.outcome === 'Vitória'), 'Um ou mais combates não foram vencidos.')

    // No mosteiro, cada tela segue um dos caminhos: com a água baixa no computador, alta no celular.
    await page.getByRole('button', { name: 'Ver Cill Bháite', exact: true }).click()
    await page.getByRole('heading', { name: 'Cill Bháite' }).waitFor({ state: 'visible' })
    await capture(page, viewport, 'mosteiro', 'entrada-do-mosteiro')
    await enterDungeon(page, viewport, true, true, 'Cill Bháite')
    const monastery = {
      phase: 'mosteiro', protector: 'Poupar', firstBranch: 0, eventChoice: viewport.isMobile ? 1 : 0, skipFights: true,
      extractAtRecovery: false, ended: null, roomsAdvanced: 0, combats: [], clearTested: true,
    }
    await playExpedition(page, monastery, viewport)
    assert(monastery.ended === 'chefe-derrotado', 'A expedição de Cill Bháite não derrotou o chefe.')
    return {
      viewport: viewport.id,
      monasteryRooms: monastery.roomsAdvanced,
      monasteryCombats: monastery.combats,
      safeExtraction: first.ended,
      roomsAdvancedBeforeExtraction: first.roomsAdvanced,
      firstRunCombats: first.combats,
      finalRun: second.ended,
      roomsAdvancedToBoss: second.roomsAdvanced,
      finalRunCombats: second.combats,
      clearRouteSelectionTested: first.clearTested,
    }
  } finally {
    await context.close()
  }
}
async function main() {
  mkdirSync(out, { recursive: true })
  if (!process.env.PLAYWRIGHT_MODULE) throw new Error('PLAYWRIGHT_MODULE não foi definido pelo workflow.')
  const playwright = await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href)
  const browser = await playwright.chromium.launch({ headless: true })
  const results = []
  let error = null
  try {
    const response = await fetch(base, { signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error('Preview indisponível: HTTP ' + response.status)
    // Cada tela tem o seu contexto e o seu armazenamento, então as duas partidas correm juntas.
    const partidas = await Promise.allSettled(viewports.map(async viewport => {
      console.log('Playthrough em ' + viewport.id)
      const resultado = await runViewport(browser, viewport)
      results.push(resultado)
      console.log('Playthrough concluído: ' + JSON.stringify(resultado))
    }))
    const falha = partidas.find(({ status }) => status === 'rejected')
    if (falha) throw falha.reason
    exigirConsoleLimpo(diagnostics)
  } catch (failure) {
    error = failure instanceof Error ? failure.message : String(failure)
    throw failure
  } finally {
    await browser.close()
    writeFileSync(join(out, 'manifesto.json'), JSON.stringify({
      generatedAt: new Date().toISOString(),
      base,
      viewports,
      captureCount: captures.length,
      captures,
      diagnostics,
      results,
      error,
    }, null, 2) + '\n')
  }
}
main().catch(error => {
  console.error(error.stack || error.message)
  process.exitCode = 1
})
