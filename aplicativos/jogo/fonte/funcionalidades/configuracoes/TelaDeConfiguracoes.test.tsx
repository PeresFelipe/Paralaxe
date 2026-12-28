import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { AcessoDoJogador } from '@/funcionalidades/conta/CartaoDaConta'
import TelaDeConfiguracoes, { type PropriedadesDaTelaDeConfiguracoes } from './TelaDeConfiguracoes'

const nada = () => {}
const convidado: AcessoDoJogador = { conta: null, disponibilidade: 'pronto', conectando: false, aoConectar: nada, aoDesconectar: nada, testes: false, saveNaConta: null }
const conectado: AcessoDoJogador = { ...convidado, conta: { id: '1', nome: 'João <b>', email: 'joao@exemplo.com', foto: null } }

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
      avisosRecentes={[]}
      guiaVisivel
      aoAlternarGuia={nada}
      debugPendente={false}
      aoEscolherPersonagem={nada}
      aoAbrirDebug={nada}
      aoSairDoAcesso={nada}
      acesso={convidado}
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
    for (const grupo of ['Ajuda', 'Aparência', 'Acessibilidade', 'Partida', 'Conta', 'Sobre']) expect(html).toContain(`>${grupo}</h2>`)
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
    expect(botao(renderizar(), 'Ligadas')).toContain('aria-pressed="true"')
    const html = renderizar({ guiaVisivel: false })
    expect(botao(html, 'Desligadas')).toContain('aria-pressed="false"')
    expect(botao(html, 'Ver como jogar')).toContain('aria-haspopup="dialog"')
  })

  it('expõe uma preferência acessível de movimento sem modificar a partida', () => {
    const html = renderizar()
    expect(html).toContain('Reduzir movimento')
    expect(botao(html, 'Desligado')).toContain('aria-pressed="false"')
  })

  it('bloqueia troca de personagem, saída e debug durante combate ou expedição', () => {
    const html = renderizar({ bloqueado: true, acesso: { ...convidado, testes: true } })
    for (const rotulo of ['Escolher personagem', 'Voltar à tela de entrada', 'Continuar com o Google', 'Debug: tudo no máximo']) {
      expect(botao(html, rotulo)).toMatch(/\sdisabled=""/)
    }
    expect(html).toContain('Indisponível durante combate ou expedição.')
    expect(html).toContain('Disponível ao retornar a um lugar seguro.')
    // Aparência continua disponível: não altera a partida.
    expect(botao(html, 'Claro')).not.toMatch(/\sdisabled=""/)
  })

  it('omite a conta quando não há sessão', () => {
    const html = renderizar({ aoSairDoAcesso: undefined })
    expect(html).not.toContain('Voltar à tela de entrada')
    expect(html).not.toContain('>Conta</h2>')
  })

  it('oferece o Google a quem é convidado', () => {
    const html = renderizar()
    expect(html).toContain('Você está jogando sem conta.')
    expect(botao(html, 'Continuar com o Google')).not.toMatch(/\sdisabled=""/)
    expect(botao(html, 'Desconectar')).toBe('')
  })

  it('mostra a conta conectada, com o nome tratado como texto, e permite desconectar', () => {
    const html = renderizar({ acesso: conectado })
    expect(html).toContain('João &lt;b&gt;')
    expect(html).toContain('joao@exemplo.com')
    expect(html).toContain('Conectado com o Google')
    expect(botao(html, 'Desconectar')).not.toMatch(/\sdisabled=""/)
    expect(botao(html, 'Continuar com o Google')).toBe('')
    expect(botao(renderizar({ acesso: conectado, bloqueado: true }), 'Desconectar')).toMatch(/\sdisabled=""/)
  })

  it('só mostra os testes para a conta autorizada pelo servidor', () => {
    for (const acesso of [undefined, convidado, conectado]) expect(renderizar({ acesso, partidaDeTeste: true })).not.toContain('Testes</h2>')
    const html = renderizar({ acesso: { ...conectado, testes: true }, partidaDeTeste: true })
    expect(botao(html, 'Repor tudo no máximo')).not.toBe('')
  })

  it('conta onde o progresso está e o que falta levar', () => {
    const saveNaConta = { situacao: 'em-dia', soDoNavegador: 2, aoLevar: nada, aoSalvar: async () => {}, aoMudarPersonagens: nada, aoApagar: async () => {} } as const
    const html = renderizar({ acesso: { ...conectado, saveNaConta } })
    expect(html).toContain('Seu progresso está guardado na conta.')
    expect(botao(html, 'Salvar agora')).not.toMatch(/\sdisabled=""/)
    expect(html).toContain('2 personagens estão só neste navegador.')
    const vencida = renderizar({ acesso: { ...conectado, saveNaConta: { ...saveNaConta, situacao: 'sem-sessao' } } })
    expect(botao(vencida, 'Continuar com o Google')).not.toBe('')
    expect(botao(vencida, 'Salvar agora')).toBe('')
    expect(botao(vencida, 'Apagar dados da conta')).toBe('')
  })

  it('oferece o painel de observação só para a conta autorizada, e a contagem de uso para todos', () => {
    expect(renderizar()).toContain('Contagem de uso')
    expect(renderizar({ acesso: conectado })).not.toContain('Abrir painel')
    expect(renderizar({ acesso: { ...conectado, testes: true } })).toContain('Abrir painel')
  })
})
