import { createElement, type ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS, ATIVIDADES_OCIOSAS_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, iniciarAtividadeOciosa } from '@paralaxe/dominio'
import EstruturaDoJogo from '@/aplicativo/EstruturaDoJogo'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const fonte = (caminho: string) => readFileSync(new URL(caminho, import.meta.url), 'utf8')

/** Renderização real do shell, sem depender da grafia ou da organização do JSX. */
function renderizarEstrutura(riscoAtivo = false) {
  const base = criarPartidaLocal({ idDaPartida: 'layout', criadoEm: '2026-11-07T00:00:00.000Z',
    versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
  const partida = iniciarAtividadeOciosa(base, ATIVIDADES_OCIOSAS_INICIAIS[0]!, base.criadoEm)
  const semEfeito = async () => {}
  const abrirPacoteDeTeste: ComponentProps<typeof EstruturaDoJogo>['aoAbrirPacoteDeCartas'] = async () => {
    throw new Error('A abertura não é executada no teste de renderização do shell.')
  }
  const props: ComponentProps<typeof EstruturaDoJogo> = {
    partida,
    acesso: { conta: null, disponibilidade: 'pronto', conectando: false, testes: false, saveNaConta: null, aoConectar: semEfeito, aoDesconectar: semEfeito },
    aoAbrirDebug: async () => {},
    aoAbrirPacoteDeCartas: abrirPacoteDeTeste,
    aoTrocarPacotesPorMoedas: semEfeito,
    aoEquiparCarta: semEfeito,
    debugPendente: false, mensagem: null, tipoDaMensagem: 'informacao', ultimoResultadoDoTrabalho: null, riscoAtivo,
    aoDispensarMensagem: semEfeito, aoAlterarEstadoDeRisco: semEfeito, aoAlternarPartida: semEfeito,
    temaDaInterface: 'escuro', aoAlternarTema: semEfeito, prepararRisco: async () => partida,
    aoPersistir: async alterar => alterar(partida),
    aoConcluirProjeto: semEfeito,
    aoComprarOfertaDoMercado: semEfeito,
    aoVenderPilha: semEfeito,
    aoAmpliar: semEfeito,
    aoAlternarTrava: semEfeito,
    aoVenderEquipamento: semEfeito,
    aoIniciarAtividade: semEfeito,
    aoIniciarAtividadeSecundaria: semEfeito,
    aoPararAtividadeSecundaria: semEfeito,
    aoIniciarAtividadeTerciaria: semEfeito,
    aoPararAtividadeTerciaria: semEfeito,
    aoAlterarPrioridade: semEfeito,
    aoResponderMinigame: semEfeito,
    aoIniciarReceitaSecundaria: semEfeito,
    aoPararReceitaSecundaria: semEfeito,
    aoIniciarReceitaTerciaria: semEfeito,
    aoPararReceitaTerciaria: semEfeito,
    aoIniciarReceita: semEfeito,
    aoEscolherMetaDaJornada: semEfeito,
    aoPararTrabalho: semEfeito,
    aoPrestigiarProfissao: semEfeito,
    aoEquipar: semEfeito,
    aoDistribuirAtributos: semEfeito,
    aoRefazerAtributos: semEfeito,
    avisosRecentes: [],
    conquistas: { noAviso: [], semVer: [], dispensar: semEfeito, marcarComoVistas: semEfeito },
    aoRealizarPrestigioDoPersonagem: semEfeito,
    aoDesbloquearNoDePrestigio: semEfeito,
    aoDepositarPilhaNoBanco: semEfeito,
    aoRetirarPilhaDoBanco: semEfeito,
    aoDepositarEquipamentoNoBanco: semEfeito,
    aoRetirarEquipamentoDoBanco: semEfeito,
  }
  return renderToStaticMarkup(createElement(EstruturaDoJogo, props))
}

describe('contratos de layout do Paralaxe', () => {
  it('mantém larguras responsivas e contador de trabalhos acessível', () => {
    const css = fonte('../../compartilhado/estilos/mundo-vivo.css')
    const estrutura = renderizarEstrutura()
    expect(css).toContain('@media(max-width:760px)')
    expect(css).toContain('@media(max-width:390px)')
    expect(css).toMatch(/\.game-shell\{[^}]*grid-template-columns:/)
    expect(css).toContain('.jogo-disposicao{')
    expect(css).toContain('max-width:var(--mundo-')
    expect(estrutura).toMatch(/data-largura="(?:compacta|normal|ampla)"/)
    expect(estrutura).toContain('href="#jogo-conteudo"')
    expect(estrutura).toContain('1 trabalho em andamento')
  })

  it('permite reproduzir cenários visuais de temas, menu e notificações', () => {
    const kit = fonte('./KitDeInterface.tsx')
    const menu = fonte('../../compartilhado/componentes/interface/MenuDeOpcoes/MenuDeOpcoes.tsx')
    expect(kit).toContain("parametrosVisuais?.get('menu')")
    expect(kit).toContain("parametrosVisuais?.get('aviso')")
    expect(kit).toContain('alinhamento="inicio"')
    expect(menu).toContain("data-posicao={abrirAcima ? 'acima' : 'abaixo'}")
  })

  it('define o grid realmente utilizado pela tela de Atividades', () => {
    const tela = fonte('../../funcionalidades/atividades/TelaDeAtividades.tsx')
    const estilos = fonte('../../funcionalidades/atividades/TelaDeAtividades.module.css')
    expect(tela).toContain('className={estilos.layout}')
    expect(estilos).toMatch(/\.layout\s*\{\s*display:\s*grid;/)
    expect(estilos).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\)/)
  })

  it('não mantém seletores legados sem componentes consumidores', () => {
    const css = fonte('../../compartilhado/estilos/mundo-vivo.css')
    expect(css).not.toMatch(/\.(?:atividades-disposicao|atividades-profissao-trilho|movel-profissao-seletor)\b/)
  })

  it('usa tokens nomeados e definidos em todas as cores do seletor de ofícios', () => {
    const css = fonte('../../funcionalidades/atividades/SeletorDeOficios.module.css')
    const tokens = fonte('../../compartilhado/estilos/tokens.css')
    const cores = Array.from(css.matchAll(/var\((--ui-(?:oficio-seletor|color)-[a-z-]+)/g), match => match[1])
    // A paleta pode evoluir; o contrato é que cada token utilizado exista.
    expect(cores.length).toBeGreaterThan(0)
    expect(css).not.toMatch(/--ui-oficios-cor-(?:[1-9]|[12][0-9]|30)\b/)
    for (const cor of cores) {
      expect(tokens).toContain(cor + ':')
    }
  })

  it('não deixa o aviso lateral com três colunas estreitas no desktop', () => {
    const css = fonte('../../compartilhado/estilos/mundo-vivo.css')
    expect(css).toMatch(/\.jogo-aviso\{[^}]*display:grid;[^}]*grid-template-columns:var\(--mundo-/)
    expect(css).toMatch(/@media\(max-width:760px\)[\s\S]*?\.jogo-aviso\{/)
  })

  it('define os tokens de redução de movimento com duração válida', () => {
    const tokens = fonte('../../compartilhado/estilos/tokens.css')
    expect(tokens).toMatch(/--ui-motion-reduced-duration:\s*0\.01ms;/)
  })

  it('oculta os ícones decorativos do HUD em telas pequenas sem perder para a cascata', () => {
    const css = fonte('../../compartilhado/estilos/mundo-vivo.css')
    expect(css).toMatch(/\.global-recursos dt\.recurso-simbolo\{[^}]*display:grid;/)
    expect(css).toContain('.global-recursos dt.recurso-simbolo svg{width:var(')
    expect(css).toContain('@media(max-width:760px)')
  })

  it('preserva a estrutura semântica do HUD e o acesso às Configurações fora da lista de descrições', () => {
    const html = renderizarEstrutura()
    const secao = html.match(/<dl class="global-recursos"[\s\S]*?<\/dl>/)?.[0] ?? ''
    expect(secao).toContain('aria-label="Suas moedas"')
    expect((secao.match(/<dt>/g) ?? []).length).toBe(1)
    expect((secao.match(/<dt class="recurso-simbolo/g) ?? []).length).toBe(1)
    expect((secao.match(/<dd>/g) ?? []).length).toBe(1)
    expect(secao).not.toContain('<button')
    // O atalho do cabeçalho (celular) vem depois da lista; Configurações fica fora do dock de cinco destinos.
    const atalho = html.search(/<button(?=[^>]*jogo-configuracoes-acesso)(?=[^>]*aria-label="Configurações")/)
    expect(atalho).toBeGreaterThan(html.indexOf('</dl>'))
    const principal = html.match(/<nav class="principal-navegacao" aria-label="Navegação principal">[\s\S]*?<\/nav>/)?.[0] ?? ''
    expect((principal.match(/<button\b/g) ?? []).length).toBe(5)
    expect(principal).toContain('Cartas')
    expect(html).toMatch(/<nav class="principal-navegacao barraLateral-sistema" aria-label="Sistema">[\s\S]*?aria-label="Configurações"/)
  })

  it('bloqueia as duas entradas de Configurações durante o risco, como os demais destinos', () => {
    const html = renderizarEstrutura(true)
    const entradas = html.match(/<button[^>]*aria-label="Configurações"[^>]*>/g) ?? []
    expect(entradas).toHaveLength(2)
    for (const entrada of entradas) expect(entrada).toMatch(/\sdisabled=""/)
  })

  it('pré-aplica o tema salvo e atualiza a cor da barra do navegador', () => {
    const entrada = fonte('../../../index.html')
    const hook = fonte('../../compartilhado/ganchos/useTemaDaInterface.ts')
    const temaInicial = fonte('../../../publico/tema-inicial.js')
    expect(entrada).toContain('<script src="/tema-inicial.js"></script>')
    expect(temaInicial).toContain("localStorage.getItem('paralaxe.ui.tema')")
    expect(hook).toContain('meta[name="theme-color"]')
  })

  it('publica uma CSP que proíbe scripts embutidos e de terceiros', () => {
    const cabecalhos = fonte('../../../publico/_headers')
    expect(cabecalhos).toContain("default-src 'none'; script-src 'self';")
    expect(cabecalhos).toContain("frame-ancestors 'none'")
    // Um <script> sem src seria bloqueado em produção e quebraria a página sem aviso.
    expect(fonte('../../../index.html')).not.toMatch(/<script(?![^>]*\bsrc=)/)
  })
})
