import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { somarDias, type DadosDoPainel, type DiaDaMedicao } from './contratoDaMedicao'
import { QuadrosDoPainel } from './PainelDeObservacao'
import { mostrarTempo, resumirPainel } from './resumoDoPainel'

const HOJE = '2026-12-28'
const dia = (ajustes: Partial<DiaDaMedicao>): DiaDaMedicao => ({ envios: 0, visitas: 0, pessoas: 0, novos: 0, comConta: 0, aparelhos: {}, versoes: {}, retornos: {}, tutorial: {}, telas: {}, erros: {}, ...ajustes })
const dados = (dias: Record<string, DiaDaMedicao>): DadosDoPainel => ({ hoje: HOJE, online: { total: 3, telas: { cartas: 1, atividades: 2 } }, dias, cheio: false })

describe('números do painel', () => {
  it('compara quem voltou com quem começou no dia certo', () => {
    const { retorno } = resumirPainel(dados({ [somarDias(HOJE, -8)]: dia({ novos: 4 }), [somarDias(HOJE, -1)]: dia({ novos: 10, retornos: { 7: 1 } }), [HOJE]: dia({ novos: 50, retornos: { 1: 5 } }) }), 7)
    expect(retorno).toEqual([{ depois: 1, novos: 10, voltaram: 5, parte: 0.5 }, { depois: 7, novos: 4, voltaram: 1, parte: 0.25 }, { depois: 30, novos: 0, voltaram: 0, parte: 0 }])
  })
  it('soma só o período escolhido, com os dias vazios no lugar', () => {
    const tudo = dados({ [somarDias(HOJE, -20)]: dia({ visitas: 9, telas: { cartas: [900, 1] } }), [HOJE]: dia({ visitas: 2, pessoas: 1, telas: { atividades: [100, 4], cartas: [20, 1] } }) })
    const semana = resumirPainel(tudo, 7)
    expect([semana.porDia.length, semana.visitas, semana.tempoPorVisita]).toEqual([7, 2, 60])
    expect(semana.telas[0]).toMatchObject({ nome: 'Atividades', segundos: 100, media: 25 })
    expect(resumirPainel(tudo, 30).visitas).toBe(11)
  })
  it('mostra o painel cheio e o vazio sem quebrar', () => {
    expect(renderToStaticMarkup(<QuadrosDoPainel dados={{ ...dados({ [HOJE]: dia({ visitas: 1, tutorial: { 0: 2, 1: 1 } }) }), cheio: true }} periodo={7} />)).toContain('volta amanhã')
    const vazio = renderToStaticMarkup(<QuadrosDoPainel dados={{ ...dados({}), online: { total: 0, telas: {} } }} periodo={30} />)
    expect(vazio).toContain('Ninguém online agora.')
    expect(vazio).not.toMatch(/NaN|Infinity|undefined/)
  })
  it('escreve o tempo de um jeito fácil de ler', () => {
    expect([59, 60, 3_600, 5_400, 7_199].map(mostrarTempo)).toEqual(['59 s', '1 min', '1 h', '1 h 30 min', '2 h'])
  })
})
