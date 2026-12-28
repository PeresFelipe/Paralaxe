import { describe, expect, it } from 'vitest'
import { ATIVIDADES_OCIOSAS_INICIAIS } from '../oficios/atividadesOciosas'
import { atualizarCodiceEConquistas } from '../personagem/codiceEConquistas'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '../personagem/criacaoDePersonagem'
import { obterPrecoDeVendaDoItem } from './mercado'
import { PROJETOS_DA_CIDADE, obterProjetoDaCidade } from './projetosDaCidade'
import { IDS_DOS_DISTRITOS, obterNivelMaximoDoDistrito, TOTAL_DE_OBRAS, criarLegadoInicial, concluirProjeto, consultarProjeto, criarPartidaLocal, estagioDoLegado, venderPilhaNoMercado, type PartidaLocal } from '@paralaxe/dominio'

function partidaConquistadora(): PartidaLocal {
  const ids = [...new Set(PROJETOS_DA_CIDADE.flatMap(({ materiais }) => materiais.map(({ idDaDefinicao }) => idDaDefinicao)))]
  const receitas = ['receita.metalurgia.tratada-cloch', 'receita.forja.giuis-bracadeiras', 'receita.culinaria.assado-scadan']
  return {
    legado: criarLegadoInicial(),
    personagem: { nivel: 20, ouro: 100000, inventario: ids.map(id => ({ idDaDefinicao: id, quantidade: 9999 })),
      banco: { inventario: [], itensDeEquipamento: [] } },
    combate: { loboDerrotado: true }, masmorra: { contratoConcluido: true, dificuldadesDoMosteiro: ['facil'] },
    jornada: { idsDasReceitasFabricadas: receitas },
    desafios: { idsConcluidos: ['desafio.primeira-receita', 'desafio.primeira-vitoria', 'desafio.contrato-dun-liath', 'desafio.codice-10'] },
    codice: { idsDescobertos: [...ids.map(id => `material.${id}`), ...Array.from({ length: 25 }, (_, i) => `descoberta-${i}`)] },
    profissoes: Object.fromEntries(['mineracao','lenhador','pesca','herbologia','metalurgia','forja','culinaria'].map(id => [id, { nivel: 10, prestigio: 1 }])) ,
  } as unknown as PartidaLocal
}
describe('Catálogo da Cidade Viva', () => {
  it('todas as obras podem ser concluídas com o Códice e as moedas que o próprio jogo dá', () => {
    const inicial = criarPartidaLocal({ idDaPartida: 'obras', criadoEm: '2026-12-23T00:00:00.000Z', versaoDoConteudo: 'teste',
      nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
    const pronta = partidaConquistadora()
    let partida: PartidaLocal = atualizarCodiceEConquistas({ ...inicial,
      personagem: { ...inicial.personagem, nivel: 4, ouro: 190, inventario: pronta.personagem.inventario },
      combate: { ...inicial.combate, loboDerrotado: true }, masmorra: { ...inicial.masmorra, contratoConcluido: true, dunLiathFacilConquistado: true, dificuldadesDoMosteiro: ['facil'] },
      jornada: { ...inicial.jornada, idsDasReceitasFabricadas: pronta.jornada.idsDasReceitasFabricadas },
      profissoes: Object.fromEntries(Object.entries(inicial.profissoes).map(([id, oficio]) => [id, { ...oficio, nivel: 10 }])) as PartidaLocal['profissoes'] })
    let vendidas = 0
    for (const nivel of [1, 2, 3, 4, 5]) for (const obra of PROJETOS_DA_CIDADE.filter(item => item.nivel === nivel)) {
      const falta = consultarProjeto(partida, obra).ouroNecessario - partida.personagem.ouro
      if (falta > 0) {
        const unidades = Math.ceil(falta / obterPrecoDeVendaDoItem('material.cloch')!)
        vendidas += unidades
        partida = venderPilhaNoMercado(partida, 'material.cloch', unidades, obterPrecoDeVendaDoItem('material.cloch')!, '2026-12-23T01:00:00.000Z')
      }
      partida = concluirProjeto(partida, obra, '2026-12-23T01:00:00.000Z')
    }
    // 4 s por unidade: menos de oito horas de mineração inicial pagam o que falta.
    expect(vendidas * 4 / 3600).toBeLessThan(8)
    expect(Object.values(partida.legado.distritos)).toEqual(IDS_DOS_DISTRITOS.map(obterNivelMaximoDoDistrito))
  })
  it('define 35 projetos únicos: quatro por lugar e uma quinta onde chega o bronze', () => {
    expect(PROJETOS_DA_CIDADE).toHaveLength(TOTAL_DE_OBRAS)
    expect(new Set(PROJETOS_DA_CIDADE.map(projeto => projeto.id)).size).toBe(TOTAL_DE_OBRAS)
    for (const id of IDS_DOS_DISTRITOS) expect(PROJETOS_DA_CIDADE.filter(p => p.distrito === id).map(p => p.nivel)).toEqual(Array.from({ length: obterNivelMaximoDoDistrito(id) }, (_, i) => i + 1))
  })
  it('a 1ª obra usa só o começo do jogo; as seguintes juntam ofício e caminhos, e a 4ª também Dún Liath', () => {
    const inicio = new Set(['material.cloch', 'material.giuis', 'material.scadan', 'material.neantog'])
    for (const projeto of PROJETOS_DA_CIDADE) {
      const ids = projeto.materiais.map(({ idDaDefinicao }) => idDaDefinicao)
      expect(projeto.materiais.every(({ quantidade }) => quantidade > 0) && new Set(ids).size === ids.length, projeto.id).toBe(true)
      expect(obterProjetoDaCidade(projeto.id)).toBe(projeto)
      expect(projeto.ouro).toBeGreaterThanOrEqual(0)
      if (projeto.nivel === 1) expect(ids.every(id => inicio.has(id)), projeto.id).toBe(true)
      else expect(ids.some(id => id.startsWith('material.')) && ids.some(id => id.startsWith('item.espolio.')), projeto.id).toBe(true)
      expect(ids.some(id => id.startsWith('item.dun-liath.')), projeto.id).toBe(projeto.nivel === 4)
      expect(ids.includes('item.mosteiro.bronze'), projeto.id).toBe(projeto.nivel === 5)
      for (const id of ids) {
        const nivel = Math.min(...ATIVIDADES_OCIOSAS_INICIAIS.filter(item => item.idDaDefinicaoDoItemProduzido === id).map(item => item.nivelExigidoDaProfissao))
        if (Number.isFinite(nivel)) expect(nivel, `${projeto.id} ${id}`).toBeLessThanOrEqual([1, 10, 20, 30, 30][projeto.nivel - 1]!)
      }
    }
  })
  it('os materiais das 35 obras somam de 30 a 55 horas, sem uma fonte tomar tudo', () => {
    // Segundos por unidade. Lutas medidas em 2026-12-25 com um herói cinco níveis acima do lugar, contando assistir e a pausa.
    const lutas: Record<string, number> = { pena: 12, couro: 20, goma: 35, osso: 70, trapo: 45, rubi: 320 }
    // Bronze: três ou mais por expedição de dez minutos. Viga: Incursão equilibrada. Sucata: estimativa de duas por expedição de dez minutos, buscando nas salas.
    const fortaleza: Record<string, number> = { viga: 900, sucata: 300, bronze: 180 }
    const horas = { oficios: 0, caminhos: 0, dunLiath: 0 }
    for (const { materiais } of PROJETOS_DA_CIDADE) for (const { idDaDefinicao: id, quantidade } of materiais) {
      const nome = id.split('.').at(-1)!
      if (id.startsWith('item.espolio.')) horas.caminhos += quantidade * lutas[nome]! / 3600
      else if (/^item\.(dun-liath|mosteiro)\./.test(id)) horas.dunLiath += quantidade * fortaleza[nome]! / 3600
      else horas.oficios += quantidade * Math.min(...ATIVIDADES_OCIOSAS_INICIAIS.filter(item => item.idDaDefinicaoDoItemProduzido === id).map(item => item.segundosPorAcao)) / 3600
    }
    const total = horas.oficios + horas.caminhos + horas.dunLiath
    expect(total, JSON.stringify(horas)).toBeGreaterThan(30)
    expect(total, JSON.stringify(horas)).toBeLessThan(55)
    expect(horas.caminhos / total, JSON.stringify(horas)).toBeGreaterThan(0.12)
    expect(horas.dunLiath / total, JSON.stringify(horas)).toBeGreaterThan(0.12)
  })
  it('permite completar todos os 35 projetos sem dependências circulares', () => {
    let partida = partidaConquistadora()
    for (const projeto of PROJETOS_DA_CIDADE) {
      const status = consultarProjeto(partida, projeto)
      expect(status.situacao, projeto.id).toBe('pronto')
      partida = concluirProjeto(partida, projeto, '2026-11-03T12:00:00.000Z')
    }
    expect(estagioDoLegado(partida.legado)).toBe(4)
    expect(partida.legado.historico).toHaveLength(TOTAL_DE_OBRAS)
  })
})
