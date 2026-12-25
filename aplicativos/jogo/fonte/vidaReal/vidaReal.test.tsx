import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { criarPartidaLocal, obterDiaLocal, type PartidaLocal } from '@paralaxe/dominio'
import { ATIVIDADES_DA_VIDA_REAL, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import TelaDaVidaReal from './TelaDaVidaReal'

const partida = criarPartidaLocal({ idDaPartida: 'vida', criadoEm: '2026-12-25T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const mostrar = (atual: PartidaLocal) => renderToStaticMarkup(<TelaDaVidaReal partida={atual} aoPersistir={async () => atual} aoVoltar={() => undefined} />)

describe('tela da Vida Real', () => {
  it('oferece todas as atividades e o sono', () => {
    const html = mostrar(partida)
    for (const { nome } of ATIVIDADES_DA_VIDA_REAL) expect(html).toContain(nome)
    expect(html).toContain('Dormi bem')
    expect(html).toContain('0 de 40 min hoje')
  })
  it('com o dia completo, não oferece o que não pode pagar', () => {
    const html = mostrar({ ...partida, vidaReal: { dia: obterDiaLocal(new Date()), minutos: 40, animoRecebido: true } })
    expect(html).toContain('Amanhã tem mais')
    expect(html).not.toContain('Caminhada')
    expect(html).not.toContain('>Dormi bem<')
  })
})
