import type { ComponentProps } from 'react'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import TelaDeAcesso from './TelaDeAcesso'

const nada = () => {}
const renderizar = (ajustes: Partial<ComponentProps<typeof TelaDeAcesso>> = {}) => renderToStaticMarkup(
  <TelaDeAcesso conta={null} disponibilidade="pronto" conectando={false} conexao="online" temPersonagens={false} erro={null} aoContinuar={nada} aoConectar={nada} aoEntrarComoConvidado={nada} {...ajustes} />)
const botao = (html: string, rotulo: string) => Array.from(html.matchAll(/<button\b[^>]*>(?:(?!<\/button>).)*<\/button>/g), m => m[0])
  .find(trecho => trecho.replace(/<[^>]+>/g, '').includes(rotulo)) ?? ''

describe('tela de entrada', () => {
  it('oferece Google e convidado, sem pedir nome nem senha', () => {
    const html = renderizar()
    for (const texto of ['PARALAXE', 'Um refúgio entre as sombras', 'Cada escolha<br/>deixa um legado.', 'Comece sua jornada']) expect(html).toContain(texto)
    expect(botao(html, 'Continuar com o Google')).not.toMatch(/\sdisabled=""/)
    expect(botao(html, 'Entrar como convidado')).not.toMatch(/\sdisabled=""/)
    expect(html).not.toContain('<input')
  })

  it('mantém o convidado disponível e explica quando o Google não está', () => {
    for (const [disponibilidade, aviso] of [['sem-configuracao', 'ainda vai ser ativado'], ['aplicativo', 'No aplicativo'], ['sem-suporte', 'Este navegador']] as const) {
      const html = renderizar({ disponibilidade })
      expect(botao(html, 'Continuar com o Google')).toMatch(/\sdisabled=""/)
      expect(html).toContain(aviso)
      expect(botao(html, 'Entrar como convidado')).not.toMatch(/\sdisabled=""/)
    }
  })

  it('diz se a pessoa está online ou offline e o que muda', () => {
    expect(renderizar()).toMatch(/role="status".*Online/)
    const offline = renderizar({ conexao: 'sem-internet' })
    expect(offline).toContain('Offline')
    expect(botao(offline, 'Continuar com o Google')).toMatch(/\sdisabled=""/)
    expect(botao(offline, 'Entrar como convidado')).not.toMatch(/\sdisabled=""/)
    const foraDoAr = renderizar({ conexao: 'sem-servidor' })
    expect(foraDoAr).toContain('Conta fora do ar')
    expect(botao(foraDoAr, 'Continuar com o Google')).not.toMatch(/\sdisabled=""/)
  })

  it('reconhece quem já conectou, com o nome tratado como texto', () => {
    const html = renderizar({ conta: { id: '1', nome: '<script>x</script>', email: 'joao@exemplo.com', foto: null } })
    expect(html).toContain('Que bom ver você!')
    expect(html).toContain('&lt;script&gt;x&lt;/script&gt;')
    for (const rotulo of ['Continuar', 'Usar outra conta', 'Entrar como convidado']) expect(botao(html, rotulo)).not.toBe('')
  })

  it('avisa o erro e trava os botões enquanto conecta', () => {
    expect(renderizar({ erro: 'Você cancelou.' })).toMatch(/role="alert"[^>]*>Você cancelou\./)
    const html = renderizar({ conectando: true })
    expect(botao(html, 'Conectando')).toMatch(/\sdisabled=""/)
    expect(botao(html, 'Entrar como convidado')).toMatch(/\sdisabled=""/)
  })
})
