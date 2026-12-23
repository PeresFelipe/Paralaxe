import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import TelaDeAcesso from './TelaDeAcesso'
import { Checkbox } from '@/components/ui'

describe('entrada local', () => {
  it('identifica o acesso local e deixa credenciais e integrações indisponíveis', () => {
    const html = renderToStaticMarkup(<TelaDeAcesso preferencias={{ identificador: '', lembrar: false }} aoEntrarLocalmente={() => {}} aoEsquecerUsuario={() => {}} />)
    expect(html).toContain('PARALAXE')
    expect(html).toContain('Um refúgio entre as sombras')
    expect(html).toContain('Fantasia sombria · RPG idle')
    expect(html).toContain('Cada escolha<br/>deixa um legado.')
    expect(html).toContain('Domine seus ofícios. Desbrave ruínas.')
    expect(html).toContain('Reerga a Cidade Livre, no seu ritmo.')
    expect(html).toContain('Comece sua jornada')
    expect(html).toContain('Não precisa de senha.')
    expect(html).toContain('Usuário ou e-mail')
    expect(html).toContain('Entrar no jogo')
    expect(html).toContain('<summary>Opções de conta</summary>')
    expect(html).toContain('Criar usuário')
    expect(html).toContain('Esqueci a senha')
    expect(html).not.toContain('type="password"')
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>(?:(?!<\/button>).)*Continuar com Google/)
    expect(html).toContain('contas online ainda não estão disponíveis')
  })
  it('renderiza o identificador lembrado como texto escapado e checkbox com rótulo', () => {
    const html = renderToStaticMarkup(<TelaDeAcesso preferencias={{ identificador: '<script>teste</script>', lembrar: true }} aoEntrarLocalmente={() => {}} aoEsquecerUsuario={() => {}} />)
    expect(html).not.toContain('<script>teste</script>')
    expect(html).toContain('&lt;script&gt;teste&lt;/script&gt;')
    expect(html).toContain('Lembrar usuário')
    expect(html).toContain('Que bom ver você!')
    const checkbox = renderToStaticMarkup(<Checkbox label="Lembrar usuário" checked onChange={() => {}} />)
    expect(checkbox).toContain('type="checkbox"')
    expect(checkbox).toContain('checked=""')
  })
})
