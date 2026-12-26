import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SeletorDeOficios } from '@/features/atividades/SeletorDeOficios/SeletorDeOficios'

const render = (aberto: 'pesca' | null) => renderToStaticMarkup(
  <SeletorDeOficios aberto={aberto} emCurso="lenhador" idDoPainel="painel" aoAlternar={() => {}} />,
)

describe('quadrados dos ofícios', () => {
  it('mostra os sete recolhidos, só com ícone e nome', () => {
    const html = render(null)
    expect(html.match(/aria-expanded="false"/g)).toHaveLength(7)
    expect(html).not.toContain('aria-controls')
    expect(html).not.toMatch(/Nível|XP/)
  })
  it('expande apenas o ofício aberto e anuncia o trabalho em curso', () => {
    const html = render('pesca')
    expect(html.match(/aria-expanded="true"/g)).toHaveLength(1)
    expect(html).toContain('aria-controls="painel"')
    expect(html).toContain('Lenhador, trabalho em andamento')
  })
})
