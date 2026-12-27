/** @file Percorre o jogo de verdade em celular, tablet e computador, tira fotos e falha se o navegador reclamar. */
/**
 * Gera evidências visuais das jornadas reais do Paralaxe em viewports responsivos.
 * Cada viewport usa um BrowserContext novo: IndexedDB, localStorage e cookies são isolados.
 * O personagem fictício criado durante a captura nunca toca nos saves do usuário.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { auditarAcessibilidade, exigirTelasAcessiveis } from './auditarAcessibilidade.mjs'
import { percorrerDemaisTelas } from './percorrerDemaisTelas.mjs'
import { exigirConsoleLimpo, observarConsole } from './observarConsole.mjs'

const raiz = fileURLToPath(new URL('../../', import.meta.url))
const base = process.env.PARALAXE_URL ?? 'http://127.0.0.1:4173'
const saida = resolve(process.env.PARALAXE_EVIDENCIAS ?? join(raiz, 'artefatos', 'validacao-visual', 'jornadas'))

const viewports = [
  { id: 'celular-320x568', nome: 'Celular · mínimo', largura: 320, altura: 568, isMobile: true, hasTouch: true },
  { id: 'celular-360x640', nome: 'Celular · compacto', largura: 360, altura: 640, isMobile: true, hasTouch: true },
  { id: 'celular-390x844', nome: 'Celular · padrão', largura: 390, altura: 844, isMobile: true, hasTouch: true },
  { id: 'celular-430x932', nome: 'Celular · amplo', largura: 430, altura: 932, isMobile: true, hasTouch: true },
  { id: 'tablet-768x1024', nome: 'Tablet · retrato', largura: 768, altura: 1024, isMobile: true, hasTouch: true },
  { id: 'tablet-1024x768', nome: 'Tablet · paisagem', largura: 1024, altura: 768, isMobile: true, hasTouch: true },
  { id: 'desktop-1440x900', nome: 'Desktop', largura: 1440, altura: 900, isMobile: false, hasTouch: false },
]

const estados = [
  { id: '00-acesso', nome: 'Acesso local' },
  { id: '01-personagem', nome: 'Personagem' },
  { id: '02-atividades', nome: 'Atividades' },
  { id: '03-aventura', nome: 'Aventura' },
  { id: '04-cidade', nome: 'Cidade' },
  { id: '05-jornada', nome: 'Jornada · painel rápido' },
  { id: '06-inventario', nome: 'Bolsa · acesso contextual' },
  { id: '07-cartas-pacotes', nome: 'Cartas · catálogo de pacotes' },
  { id: '08-cartas-abertura', nome: 'Cartas · pacote aberto e cartas seladas' },
  { id: '09-cartas-primeira-revelacao', nome: 'Cartas · primeira revelação' },
  { id: '10-cartas-segunda-revelacao', nome: 'Cartas · segunda revelação' },
  { id: '11-cartas-terceira-revelacao', nome: 'Cartas · terceira revelação' },
  { id: '12-cartas-resumo', nome: 'Cartas · resumo do pacote' },
  { id: '13-cartas-colecao', nome: 'Cartas · coleção e detalhes' },
]

function escaparHtml(valor) {
  return String(valor).replace(/[&<>"']/g, caractere => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[caractere])
}

async function carregarPlaywright() {
  if (process.env.PLAYWRIGHT_MODULE) {
    return import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href)
  }
  return import('playwright')
}

async function aguardarTela(page) {
  await page.locator('.jogo-conteudo h1').first().waitFor({ state: 'visible', timeout: 15000 })
  await page.waitForTimeout(300)
  await page.evaluate(async () => { await document.fonts.ready })
}

async function registrarCaptura(page, viewport, estado, resultados, diagnosticos) {
  await page.waitForTimeout(250)
  const nomeArquivo = viewport.id + '--' + estado.id + '.png'
  const caminho = join(saida, nomeArquivo)
  const permitirAnimacoes = estado.id.includes('cartas-')
  await page.screenshot({ path: caminho, fullPage: true, animations: permitirAnimacoes ? 'allow' : 'disabled' })

  const dimensoes = await page.evaluate(() => ({
    janela: { largura: window.innerWidth, altura: window.innerHeight },
    documento: {
      largura: document.documentElement.scrollWidth,
      altura: document.documentElement.scrollHeight,
    },
    rolagemHorizontal: document.documentElement.scrollWidth > window.innerWidth + 1,
    destino: document.querySelector('.game-shell')?.getAttribute('data-destination') ?? null,
    dialogoAberto: Boolean(document.querySelector('dialog[open], [role="dialog"]')),
  }))

  const auditoriaDeControles = await page.evaluate(() => {
    const seletores = 'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])'
    const controles = [...document.querySelectorAll(seletores)]
      .filter(elemento => {
        const estilo = getComputedStyle(elemento)
        return estilo.display !== 'none' && estilo.visibility !== 'hidden' && elemento.getClientRects().length > 0
      })
    const medir = elemento => {
      const caixa = elemento.getBoundingClientRect()
      const texto = elemento.textContent?.trim() ?? ''
      const rotulo = elemento.getAttribute('aria-label')?.trim()
        || elemento.getAttribute('aria-labelledby')
        || elemento.getAttribute('title')?.trim()
        || elemento.labels?.[0]?.textContent?.trim()
        || texto
      return {
        elemento: elemento.tagName.toLowerCase(),
        rotulo: Boolean(rotulo),
        largura: Math.round(caixa.width * 100) / 100,
        altura: Math.round(caixa.height * 100) / 100,
        menorQue44px: caixa.width < 44 || caixa.height < 44,
        focoVisivel: elemento.matches(':focus-visible'),
      }
    }
    const itens = controles.map(medir)
    return {
      total: itens.length,
      semRotulo: itens.filter(item => !item.rotulo).length,
      menoresQue44px: itens.filter(item => item.menorQue44px).length,
      controles: itens,
      preferenciaMovimentoReduzido: matchMedia('(prefers-reduced-motion: reduce)').matches,
    }
  })

  const acessibilidade = await auditarAcessibilidade(page)

  const item = {
    viewportId: viewport.id,
    dispositivo: viewport.nome,
    largura: viewport.largura,
    altura: viewport.altura,
    viewportRenderizado: dimensoes.janela,
    estado: estado.id,
    tela: estado.nome,
    arquivo: nomeArquivo,
    ...dimensoes,
    auditoriaDeControles,
    acessibilidade,
  }
  if (dimensoes.rolagemHorizontal) {
    throw new Error(`Rolagem horizontal no documento: ${viewport.nome} · ${estado.nome}.`)
  }

  resultados.push(item)
  page.__aoCapturar(estado)
  diagnosticos.push({
    viewport: viewport.id,
    estado: estado.id,
    auditoriaDeControles: {
      total: auditoriaDeControles.total,
      semRotulo: auditoriaDeControles.semRotulo,
      menoresQue44px: auditoriaDeControles.menoresQue44px,
      preferenciaMovimentoReduzido: auditoriaDeControles.preferenciaMovimentoReduzido,
    },
  })
  console.log('Capturado: ' + nomeArquivo)
}

async function criarPersonagemDeTeste(page) {
  await page.getByRole('button', { name: 'Entrar como convidado' }).waitFor({ state: 'visible', timeout: 15000 })
  await page.getByRole('button', { name: 'Entrar como convidado' }).click()

  await page.getByRole('heading', { name: /^Salvo n/ }).waitFor({ state: 'visible' })
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()

  await page.getByLabel('Nome do personagem').waitFor({ state: 'visible' })
  await page.getByLabel('Nome do personagem').fill('Explorador Visual')
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()

  await page.getByRole('button', { name: 'Já sei o que quero', exact: true }).click()
  await page.getByRole('heading', { name: 'Escolha como começar' }).waitFor({ state: 'visible' })
  await page.locator('.criacao-escolha-gradeVisual button').first().click()
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()

  await page.getByRole('heading', { name: 'Escolha o que levar' }).waitFor({ state: 'visible' })
  await page.locator('.criacao-escolha-gradeVisual button').first().click()
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()

  await page.getByRole('button', { name: 'Criar personagem', exact: true }).click()
  await page.locator('.game-shell').waitFor({ state: 'visible', timeout: 20000 })
  // A abertura cobre a tela na primeira partida.
  await page.getByRole('dialog', { name: 'Comece pela mineração' }).getByRole('button', { name: 'Começar a minerar' }).click()
  await page.locator('nav[aria-label="Navegação principal"]').waitFor({ state: 'visible' })
  await aguardarTela(page)
}

/** Quem começa vê duas abas; as outras chegam com o tutorial ou ao pulá-lo. */
async function pularTutorial(page) {
  const abas = page.locator('nav[aria-label="Navegação principal"]').getByRole('button')
  if (await abas.count() !== 2) throw new Error(`Quem começa deveria ver duas abas; encontradas: ${await abas.count()}.`)
  await page.locator('[data-guia-do-jogador]').getByRole('button', { name: 'Pular tutorial', exact: true }).click()
  await page.locator('[data-guia-do-jogador]').waitFor({ state: 'detached' })
}

async function validarNavegacaoDoViewport(page, viewport) {
  const navegacao = page.locator('nav[aria-label="Navegação principal"]')
  await navegacao.waitFor({ state: 'visible' })
  const totalDestinos = await navegacao.getByRole('button').count()
  if (totalDestinos !== 5) {
    throw new Error(`A navegação principal deveria mostrar cinco destinos, incluindo Cartas; encontrados: ${totalDestinos}.`)
  }
  await navegacao.getByRole('button', { name: /Cartas/i }).waitFor({ state: 'visible' })

  if (viewport.largura <= 720) {
    const posicaoDoDock = await navegacao.evaluate(elemento => {
      const contêiner = elemento.closest('.jogo-barraLateral')
      return contêiner ? getComputedStyle(contêiner).position : 'static'
    })
    if (posicaoDoDock !== 'fixed') {
      throw new Error('O contêiner do dock de destinos do celular precisa permanecer fixo.')
    }
    if (await page.locator('.continuidade-barra').count() > 0) {
      throw new Error('A barra fixa antiga de continuidade ainda está presente no celular.')
    }
  }
}

async function validarAcessoPorTeclado(page) {
  const navegacao = page.locator('nav[aria-label="Navegação principal"]')
  const botoes = await navegacao.getByRole('button').all()
  const nomesEsperados = await Promise.all(botoes.map(botao => botao.getAttribute('aria-label')))
  if (nomesEsperados.some(nome => !nome?.trim())) {
    throw new Error('A navegação principal contém botão sem nome acessível explícito.')
  }

  // Começa no documento, como um jogador que usa teclado sem apontador.
  await page.locator('body').click({ position: { x: 1, y: 1 }, force: true })
  const encontrados = new Set()
  for (let passo = 0; passo < 45; passo++) {
    await page.keyboard.press('Tab')
    const ativo = await page.evaluate(() => {
      const elemento = document.activeElement
      if (!(elemento instanceof HTMLButtonElement)) return null
      const navegacao = elemento.closest('nav[aria-label="Navegação principal"]')
      if (!navegacao) return null
      const estilo = getComputedStyle(elemento)
      return {
        nome: elemento.getAttribute('aria-label') || elemento.innerText.trim(),
        focoVisivel: estilo.outlineStyle !== 'none' && estilo.outlineWidth !== '0px',
      }
    })
    if (ativo) {
      encontrados.add(ativo.nome)
      if (!ativo.focoVisivel) {
        throw new Error('Botão da navegação sem indicador de foco visível: ' + ativo.nome)
      }
    }
    if (encontrados.size === botoes.length) break
  }

  if (encontrados.size !== botoes.length) {
    throw new Error(`Navegação por Tab alcançou ${encontrados.size}/${botoes.length} destinos principais.`)
  }
}

async function navegarPara(page, nome, destino) {
  await page.locator('nav[aria-label="Navegação principal"]')
    .getByRole('button', { name: new RegExp(nome, 'i') })
    .click()
  await page.waitForFunction(valor =>
    document.querySelector('.game-shell')?.getAttribute('data-destination') === valor,
  destino, { timeout: 10000 })
  await aguardarTela(page)
}

/** As demais telas mudam pouco entre aparelhos: um celular e o computador bastam, e a verificação segue rápida. */
const COM_TODAS_AS_TELAS = new Set(['celular-390x844', 'desktop-1440x900'])

async function executarViewport(browser, viewport, resultados, diagnosticos, doConsole, demaisTelas) {
  const contexto = await browser.newContext({
    viewport: { width: viewport.largura, height: viewport.altura },
    deviceScaleFactor: 1,
    isMobile: viewport.isMobile,
    hasTouch: viewport.hasTouch,
    colorScheme: 'dark',
    reducedMotion: 'no-preference',
  })
  const page = await contexto.newPage()
  page.setDefaultTimeout(12000)
  let telaAtual = estados[0].id
  observarConsole(page, item => doConsole.push({ viewport: viewport.id, depoisDe: telaAtual, ...item }))
  page.__aoCapturar = estado => { telaAtual = estado.id }

  try {
    await page.goto(base, { waitUntil: 'networkidle', timeout: 45000 })
    await page.getByRole('button', { name: 'Entrar como convidado' }).waitFor({ state: 'visible', timeout: 15000 })
    await registrarCaptura(page, viewport, estados[0], resultados, diagnosticos)

    await criarPersonagemDeTeste(page)
    await pularTutorial(page)
    await validarNavegacaoDoViewport(page, viewport)
    await navegarPara(page, 'Personagem', 'personagem')
    await validarAcessoPorTeclado(page)
    await registrarCaptura(page, viewport, estados[1], resultados, diagnosticos)

    await navegarPara(page, 'Atividades', 'atividades')
    await registrarCaptura(page, viewport, estados[2], resultados, diagnosticos)

    await navegarPara(page, 'Aventura', 'aventura')
    await registrarCaptura(page, viewport, estados[3], resultados, diagnosticos)

    await navegarPara(page, 'Cidade', 'cidade')
    await registrarCaptura(page, viewport, estados[4], resultados, diagnosticos)

    await navegarPara(page, 'Atividades', 'atividades')
    const atalhoJornada = page.locator('[data-meta-resumo]')
    await atalhoJornada.waitFor({ state: 'visible', timeout: 10000 })
    await atalhoJornada.click()
    const dialogoJornada = page.getByRole('dialog')
    await dialogoJornada.waitFor({ state: 'visible', timeout: 10000 })
    await dialogoJornada.getByRole('heading', { name: 'Sua meta' }).waitFor({ state: 'visible' })
    const fecharJornada = page.getByRole('button', { name: 'Fechar Sua meta', exact: true })
    await fecharJornada.waitFor({ state: 'visible' })
    if (await fecharJornada.isDisabled()) throw new Error('Diálogo Jornada aberto, mas controle acessível de fechar está desabilitado.')
    await registrarCaptura(page, viewport, estados[5], resultados, diagnosticos)
    await fecharJornada.click()
    await dialogoJornada.waitFor({ state: 'hidden', timeout: 10000 })
    if (!(await atalhoJornada.isVisible())) throw new Error('Diálogo Jornada fechou, mas o acionador original não retornou visível.')

    // Verifica o caminho de teclado: Escape fecha o diálogo e devolve o foco ao acionador.
    await atalhoJornada.click()
    await dialogoJornada.waitFor({ state: 'visible', timeout: 10000 })
    await page.keyboard.press('Escape')
    await dialogoJornada.waitFor({ state: 'hidden', timeout: 10000 })
    await atalhoJornada.waitFor({ state: 'visible' })
    const focoRestaurado = await atalhoJornada.evaluate(elemento => document.activeElement === elemento)
    if (!focoRestaurado) {
      throw new Error('Ao fechar Jornada com Escape, o foco não retornou ao acionador original.')
    }

    await navegarPara(page, 'Personagem', 'personagem')
    const abaBolsa = page.locator('.subnavegacao').getByRole('button', { name: 'Bolsa', exact: true })
    await abaBolsa.waitFor({ state: 'visible', timeout: 10000 })
    await abaBolsa.click()
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.subnavegacao button')]
        .some(botao => botao.textContent?.trim() === 'Bolsa' && botao.getAttribute('aria-pressed') === 'true'),
    null, { timeout: 10000 })
    await aguardarTela(page)
    await registrarCaptura(page, viewport, estados[6], resultados, diagnosticos)

    // Fluxo integral de Cartas, usando o pacote e as recompensas reais do save descartável.
    await navegarPara(page, 'Cartas', 'cartas')
    await page.getByRole('heading', { name: /para abrir$/ }).waitFor({ state: 'visible' })
    await registrarCaptura(page, viewport, estados[7], resultados, diagnosticos)

    // Semente fixa apenas no contexto descartável do Playwright; o domínio executa o sorteio real.
    await page.evaluate(() => {
      const geradorOriginal = window.crypto.getRandomValues.bind(window.crypto)
      Object.defineProperty(window.crypto, 'getRandomValues', {
        configurable: true,
        value: valores => {
          Object.defineProperty(window.crypto, 'getRandomValues', {
            configurable: true,
            value: geradorOriginal,
          })
          valores[0] = 1
          return valores
        },
      })
    })
    await page.getByRole('button', { name: 'Abrir pacote', exact: true }).click()
    await page.getByRole('heading', { name: 'Vire uma carta por vez' }).waitFor({ state: 'visible' })
    await page.getByRole('button', { name: 'Revelar carta 1', exact: true }).waitFor({ state: 'visible' })
    await registrarCaptura(page, viewport, estados[8], resultados, diagnosticos)

    const seletorAnimado = 'img[src^="/arte/cartas/ilustracoes/"][src$=".gif"]'
    let capturouIlustracaoAnimada = false
    for (let indice = 1; indice <= 3; indice += 1) {
      await page.getByRole('button', { name: 'Revelar carta ' + indice, exact: true }).click()
      await page.getByRole('article', { name: /revelada$/i }).nth(indice - 1).waitFor({ state: 'visible' })
      await registrarCaptura(page, viewport, estados[8 + indice], resultados, diagnosticos)

      if (!capturouIlustracaoAnimada && await page.locator(seletorAnimado).count() > 0) {
        const evidenciaAnimada = {
          id: '14-cartas-ilustracao-animada',
          nome: 'Cartas · ilustração animada em movimento',
        }
        await page.locator(seletorAnimado).first().scrollIntoViewIfNeeded()
        await registrarCaptura(page, viewport, evidenciaAnimada, resultados, diagnosticos)
        capturouIlustracaoAnimada = true
      }
    }

    await page.getByRole('heading', { name: 'Cartas guardadas', exact: true }).waitFor({ state: 'visible' })
    await registrarCaptura(page, viewport, estados[12], resultados, diagnosticos)
    await page.getByRole('button', { name: 'Ver coleção', exact: true }).click()
    await page.getByRole('region', { name: 'Coleção', exact: true }).waitFor({ state: 'visible' })

    const descobertas = page.locator('button[data-descoberta="true"]')
    if (await descobertas.count() === 0) throw new Error('O pacote não revelou nenhuma carta consultável na coleção.')
    await descobertas.first().click()
    await page.getByRole('dialog').getByRole('button', { name: /^(Equipar|Tirar carta|Usar no lugar da atual)$/ }).waitFor({ state: 'visible' })
    await registrarCaptura(page, viewport, estados[13], resultados, diagnosticos)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    if (!await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      throw new Error('O navegador não ativou prefers-reduced-motion para a validação.')
    }
    const ilustracoes = page.locator('img[src^="/arte/cartas/ilustracoes/"]')
    await page.waitForFunction(() => [...document.querySelectorAll('img[src^="/arte/cartas/ilustracoes/"]')]
      .every(imagem => imagem.complete && imagem.naturalWidth > 0 && imagem.currentSrc.endsWith('.png')))
    if (await ilustracoes.count() === 0) throw new Error('A coleção não mostrou nenhuma ilustração de carta.')
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    if (COM_TODAS_AS_TELAS.has(viewport.id)) {
      await page.keyboard.press('Escape')
      await page.getByRole('dialog').waitFor({ state: 'hidden' })
      demaisTelas.push(...await percorrerDemaisTelas(page, viewport.id))
    }
  } finally {
    await contexto.close()
  }
}

function criarIndice(resultados, doConsole, erro) {
  const cartoes = resultados.map(item =>
    '<article><h2>' + escaparHtml(item.dispositivo) + ' · ' + escaparHtml(item.tela) + '</h2>' +
    '<p>' + item.largura + ' × ' + item.altura +
    (item.rolagemHorizontal ? ' · <strong>rolagem horizontal detectada</strong>' : ' · sem rolagem horizontal') +
    '</p><a href="' + escaparHtml(item.arquivo) + '"><img src="' + escaparHtml(item.arquivo) +
    '" loading="lazy" alt="' + escaparHtml(item.tela + ' em ' + item.dispositivo) + '"></a></article>'
  ).join('\n')
  const aviso = erro ? '<p class="erro">Captura interrompida: ' + escaparHtml(erro) + '</p>' : ''
  const html = '<!doctype html><html lang="pt-BR"><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Paralaxe · Capturas das jornadas</title>' +
    '<style>body{font:15px system-ui;background:#151b1d;color:#eee8dc;margin:0;padding:24px}' +
    'h1{margin-top:0}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:20px}' +
    'article{min-width:0;background:#20282b;border:1px solid #485258;border-radius:12px;padding:14px}' +
    'img{display:block;width:100%;height:auto;border:1px solid #485258;border-radius:6px}' +
    'p{color:#b6bbb9}strong,.erro{color:#f0bf7a}</style>' +
    '<h1>Paralaxe · Evidências visuais</h1>' +
    '<p>Capturas geradas com Playwright em contextos descartáveis. Cada viewport começa sem saves locais.</p>' +
    aviso + '<main>' + cartoes + '</main>' +
    '<h2>Diagnóstico de execução</h2><pre>' + escaparHtml(doConsole.length ? JSON.stringify(doConsole, null, 2) : 'Console limpo.') + '</pre></html>'
  writeFileSync(join(saida, 'index.html'), html)
}

async function principal() {
  mkdirSync(saida, { recursive: true })
  const { chromium } = await carregarPlaywright()
  const browser = await chromium.launch({ headless: true })
  const resultados = []
  const diagnosticos = []
  const doConsole = []
  const demaisTelas = []
  let erroCaptura = null

  try {
    const resposta = await fetch(base, { signal: AbortSignal.timeout(8000) })
    if (!resposta.ok) throw new Error('Preview indisponível em ' + base + ' (HTTP ' + resposta.status + ').')
    for (const viewport of viewports) {
      console.log('Iniciando viewport: ' + viewport.nome)
      await executarViewport(browser, viewport, resultados, diagnosticos, doConsole, demaisTelas)
    }
  } catch (erro) {
    erroCaptura = erro instanceof Error ? erro.message : String(erro)
  } finally {
    await browser.close()
    const manifesto = {
      geradoEm: new Date().toISOString(),
      urlBase: base,
      totalEsperado: viewports.length * estados.length,
      totalCapturado: resultados.length,
      viewports,
      estados,
      capturas: resultados,
      demaisTelas,
      diagnosticos,
      console: doConsole,
      erro: erroCaptura,
    }
    writeFileSync(join(saida, 'manifesto.json'), JSON.stringify(manifesto, null, 2) + '\n')
    criarIndice(resultados, doConsole, erroCaptura)
  }

  if (erroCaptura) throw new Error('As capturas visuais não foram concluídas: ' + erroCaptura)
  exigirConsoleLimpo(doConsole)
  exigirTelasAcessiveis([...resultados, ...demaisTelas])
  console.log('Concluído: ' + resultados.length + ' capturas em ' + viewports.length + ' viewports, mais ' + demaisTelas.length + ' telas só auditadas.')
  console.log('Índice visual: ' + join(saida, 'index.html'))
}

principal().catch(erro => {
  console.error(erro.stack ?? erro.message)
  process.exitCode = 1
})
