import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import TelaDeConfiguracoes, { type PropriedadesDaTelaDeConfiguracoes } from './TelaDeConfiguracoes'

const nada = () => {}

function renderizar(ajustes: Partial<PropriedadesDaTelaDeConfiguracoes> = {}) {
  return renderToStaticMarkup(
    <TelaDeConfiguracoes
      tema="escuro"
      aoEscolherTema={nada}
      largura="normal"
      aoEscolherLargura={nada}
      nomeDoPersonagem="Aldren"
      resumoDoPersonagem="Guerreiro · Nível 3"
      partidaDeTeste={false}
      bloqueado={false}
      guiaVisivel
      aoAlternarGuia={nada}
      debugPendente={false}
      aoEscolherPersonagem={nada}
      aoAbrirDebug={nada}
      aoSairDoAcesso={nada}
      {...ajustes}
    />,
  )
}

/** Extrai o botão cujo texto visível é exatamente o rótulo informado. */
function botao(html: string, rotulo: string) {
  return Array.from(html.matchAll(/<button\b[^>]*>(?:(?!<\/button>).)*<\/button>/g), m => m[0])
    .find(trecho => trecho.replace(/<[^>]+>/g, '') === rotulo) ?? ''
}

describe('página de configurações', () => {
  it('é uma página com título próprio e todos os grupos de ajustes', () => {
    const html = renderizar()
    expect(html).toContain('<h1 class="destaque-titulo" id="configuracoes-titulo">Configurações</h1>')
    for (const grupo of ['Ajuda', 'Aparência', 'Acessibilidade', 'Partida', 'Acesso', 'Testes', 'Sobre']) expect(html).toContain(`>${grupo}</h2>`)
  })

  it('mostra a versão do jogo no Sobre, logo depois da Ajuda', () => {
    const html = renderizar()
    expect(html).toMatch(/Versão 0\.\d+(\.[1-9]\d*)?</)
    expect(html.indexOf('>Sobre</h2>')).toBeGreaterThan(html.indexOf('>Ajuda</h2>'))
    expect(html.indexOf('>Sobre</h2>')).toBeLessThan(html.indexOf('>Aparência</h2>'))
  })

  it('dá acesso aos créditos mesmo durante combate ou expedição', () => {
    const html = renderizar({ bloqueado: true })
    expect(html).toContain('Créditos e licenças')
    expect(html).toMatch(/<button[^>]*aria-haspopup="dialog"/)
  })

  it('mostra a escolha atual de tema e largura em vez de um alternador', () => {
    const html = renderizar({ tema: 'claro', largura: 'ampla' })
    expect(botao(html, 'Claro')).toContain('aria-pressed="true"')
    expect(botao(html, 'Escuro')).toContain('aria-pressed="false"')
    expect(botao(html, 'Ampla')).toContain('aria-pressed="true"')
    expect(botao(html, 'Foco')).toContain('aria-pressed="false"')
    expect(botao(html, 'Confortável')).toContain('aria-pressed="false"')
  })

  it('oferece ajuda e deixa religar as dicas', () => {
    expect(botao(renderizar(), 'Dicas: ativas')).toContain('aria-pressed="true"')
    const html = renderizar({ guiaVisivel: false })
    expect(botao(html, 'Dicas: inativas')).toContain('aria-pressed="false"')
    expect(botao(html, 'Ver como jogar')).toContain('aria-haspopup="dialog"')
  })

  it('expõe uma preferência acessível de movimento sem modificar a partida', () => {
    const html = renderizar()
    expect(html).toContain('Reduzir movimento')
    expect(botao(html, 'Movimento reduzido: inativo')).toContain('aria-pressed="false"')
    expect(html).toContain('Não altera a partida')
  })

  it('bloqueia troca de personagem, saída e debug durante combate ou expedição', () => {
    const html = renderizar({ bloqueado: true })
    for (const rotulo of ['Escolher personagem', 'Sair do acesso local', 'Debug: tudo no máximo']) {
      expect(botao(html, rotulo)).toMatch(/\sdisabled=""/)
    }
    expect(html).toContain('Indisponível durante combate ou expedição.')
    expect(html).toContain('Disponível ao retornar a um lugar seguro.')
    // Aparência continua disponível: não altera a partida.
    expect(botao(html, 'Claro')).not.toMatch(/\sdisabled=""/)
  })

  it('oferece repor a partida de teste e omite o acesso local quando não há sessão', () => {
    const html = renderizar({ partidaDeTeste: true, aoSairDoAcesso: undefined })
    expect(botao(html, 'Repor tudo no máximo')).not.toBe('')
    expect(html).not.toContain('Sair do acesso local')
    expect(html).not.toContain('>Acesso</h2>')
  })
})
