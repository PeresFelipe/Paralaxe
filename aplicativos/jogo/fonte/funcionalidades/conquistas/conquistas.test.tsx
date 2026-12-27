/// <reference types="node" />
import { CATEGORIAS_DAS_CONQUISTAS } from '@paralaxe/conteudo'
import { existsSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { atualizarCodiceEConquistas, CLASSES_DE_PERSONAGEM, CONQUISTAS, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import { obterDesenhoDaCriatura } from '@/funcionalidades/aventura/caminhos/criaturas'
import { obterCaminhoDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'
import AvisoDeConquista from './AvisoDeConquista'
import { descreverLiberadas, obterConquistasLiberadas, obterMaisProximas } from './conquistasLiberadas'
import { desenhoPorConquista } from './iconesDasConquistas'
import PainelDeConquistas from './PainelDeConquistas'

const criar = (idDaPartida = 'conquistas'): PartidaLocal => criarPartidaLocal({
  idDaPartida, criadoEm: '2026-12-26T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste',
  classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]!,
})
const nada = () => undefined

describe('desenhos das conquistas', () => {
  it('cada conquista tem um desenho só seu, e o arquivo existe', () => {
    expect(Object.keys(desenhoPorConquista).sort()).toEqual(CONQUISTAS.map(({ id }) => id).sort())
    const arquivos = Object.entries(desenhoPorConquista).map(([id, desenho]) => {
      const arquivo = (typeof desenho === 'object' ? obterDesenhoDaCriatura(desenho.criatura).arquivo : obterCaminhoDoIconeDoJogo(desenho)).split('?')[0]!
      expect(existsSync(new URL(`../../../publico${arquivo}`, import.meta.url)), `${id}: ${arquivo}`).toBe(true)
      return arquivo
    })
    expect(new Set(arquivos).size).toBe(CONQUISTAS.length)
  })
})

describe('conquistas liberadas', () => {
  it('compara dois momentos da mesma partida e nunca anuncia duas vezes', () => {
    const antes = criar()
    const depois = atualizarCodiceEConquistas({ ...antes, combate: { ...antes.combate, loboDerrotado: true } })
    expect(obterConquistasLiberadas(antes, depois)).toEqual(['desafio.primeira-vitoria'])
    expect(obterConquistasLiberadas(depois, depois)).toEqual([])
    expect(obterConquistasLiberadas(antes, { ...depois, idDaPartida: 'outra' })).toEqual([])
    expect(descreverLiberadas(['desafio.primeira-vitoria'])).toBe('Conquista liberada: A estrada não perdoa. Você recebeu 15 moedas.')
    expect(descreverLiberadas(['desafio.primeira-vitoria', 'desafio.rei-gosma'])).toBe('2 conquistas liberadas. Você recebeu 45 moedas.')
    expect(descreverLiberadas([])).toBeNull()
  })

  it('sugere as que mais avançaram, sem as prontas nem as paradas', () => {
    const partida = criar()
    partida.combate.vitoriasPorInimigo = { 'inimigo.rato': 9 }
    const [primeira, ...outras] = obterMaisProximas(partida)
    expect(primeira?.id).toBe('conquista.vitorias-10')
    expect(outras.length).toBeLessThanOrEqual(2)
  })
})

describe('telas das conquistas', () => {
  it('o aviso mostra uma por inteiro e junta várias', () => {
    const uma = renderToStaticMarkup(<AvisoDeConquista ids={['desafio.dragao']} aoVer={nada} aoDispensar={nada} />)
    for (const texto of ['Fim da gruta', '+150 moedas', 'Ver conquistas', 'role="status"']) expect(uma).toContain(texto)
    const varias = renderToStaticMarkup(<AvisoDeConquista ids={CONQUISTAS.slice(0, 8).map(({ id }) => id)} aoVer={nada} aoDispensar={nada} />)
    expect(varias).toContain('8 de uma vez')
    expect(varias).toContain('+3')
  })

  it('o painel lista todas, com o total, o progresso e a marca das novas', () => {
    const antes = criar()
    antes.combate.vitoriasPorInimigo = { 'inimigo.rato': 12 }
    const partida = atualizarCodiceEConquistas(antes)
    const tela = renderToStaticMarkup(<PainelDeConquistas partida={partida} semVer={['conquista.vitorias-10']} aoVer={nada} />)
    expect(tela).toContain(`1 de ${CONQUISTAS.length} conquistas`)
    // Todas mostra uma amostra de cada assunto; o assunto aberto mostra a lista inteira.
    expect(tela.match(/<li /g)!.length).toBeLessThan(CONQUISTAS.length / 3)
    for (const { id, nome } of CATEGORIAS_DAS_CONQUISTAS) {
      expect(tela).toContain(`aria-label="Ver todas: ${nome}"`)
      const doAssunto = renderToStaticMarkup(<PainelDeConquistas partida={partida} semVer={[]} aoVer={nada} assuntoInicial={id} />)
      for (const conquista of CONQUISTAS.filter(({ categoria }) => categoria === id)) expect(doAssunto, conquista.nome).toContain(conquista.nome.replaceAll('"', '&quot;'))
    }
    expect(renderToStaticMarkup(<PainelDeConquistas partida={partida} semVer={[]} aoVer={nada} assuntoInicial="luta" />)).toContain('12 / 100')
    expect(tela).toContain('Nova')
    expect(tela).toContain('Feita: +10 moedas')
  })
})
