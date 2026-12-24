import { describe, expect, it } from 'vitest'
import { atualizarCodiceEDesafios } from './codiceEDesafios'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from './criacaoDePersonagem'
import { obterPrecoDeVendaDoItem } from './mercado'
import { PROJETOS_DA_CIDADE, obterProjetoDaCidade } from './projetosDaCidade'
import { IDS_DOS_DISTRITOS, criarLegadoInicial, concluirProjeto, consultarProjeto, criarPartidaLocal, estagioDoLegado, venderPilhaNoMercado, type PartidaLocal } from '@paralaxe/dominio'

function partidaConquistadora(): PartidaLocal {
  const ids = ['material.cloch', 'material.giuis', 'material.scadan', 'material.neantog']
  const receitas = ['receita.metalurgia.tratada-cloch', 'receita.forja.giuis-bracadeiras', 'receita.culinaria.assado-scadan']
  return {
    legado: criarLegadoInicial(),
    personagem: { nivel: 20, ouro: 100000, inventario: ids.map(id => ({ idDaDefinicao: id, quantidade: 9999 })),
      banco: { inventario: [], itensDeEquipamento: [] } },
    combate: { loboDerrotado: true }, masmorra: { contratoConcluido: true },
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
    let partida: PartidaLocal = atualizarCodiceEDesafios({ ...inicial,
      personagem: { ...inicial.personagem, nivel: 4, ouro: 190, inventario: pronta.personagem.inventario },
      combate: { ...inicial.combate, loboDerrotado: true }, masmorra: { ...inicial.masmorra, contratoConcluido: true, dunLiathFacilConquistado: true },
      jornada: { ...inicial.jornada, idsDasReceitasFabricadas: pronta.jornada.idsDasReceitasFabricadas },
      profissoes: Object.fromEntries(Object.entries(inicial.profissoes).map(([id, oficio]) => [id, { ...oficio, nivel: 10 }])) as PartidaLocal['profissoes'] })
    let vendidas = 0
    for (const nivel of [1, 2, 3, 4]) for (const obra of PROJETOS_DA_CIDADE.filter(item => item.nivel === nivel)) {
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
    expect(Object.values(partida.legado.distritos)).toEqual(IDS_DOS_DISTRITOS.map(() => 4))
  })
  it('define 32 projetos únicos com quatro etapas por distrito', () => {
    expect(PROJETOS_DA_CIDADE).toHaveLength(32)
    expect(new Set(PROJETOS_DA_CIDADE.map(projeto => projeto.id)).size).toBe(32)
    for (const id of IDS_DOS_DISTRITOS) expect(PROJETOS_DA_CIDADE.filter(p => p.distrito === id).map(p => p.nivel)).toEqual([1,2,3,4])
  })
  it('usa apenas os materiais básicos disponíveis no conteúdo inicial', () => {
    const materiais = new Set(['material.cloch', 'material.giuis', 'material.scadan', 'material.neantog'])
    for (const projeto of PROJETOS_DA_CIDADE) {
      expect(projeto.materiais.every(m => materiais.has(m.idDaDefinicao) && m.quantidade > 0)).toBe(true)
      expect(obterProjetoDaCidade(projeto.id)).toBe(projeto)
      expect(projeto.ouro).toBeGreaterThanOrEqual(0)
    }
  })
  it('permite completar todos os 32 projetos sem dependências circulares', () => {
    let partida = partidaConquistadora()
    for (const projeto of PROJETOS_DA_CIDADE) {
      const status = consultarProjeto(partida, projeto)
      expect(status.situacao, projeto.id).toBe('pronto')
      partida = concluirProjeto(partida, projeto, '2026-11-03T12:00:00.000Z')
    }
    expect(estagioDoLegado(partida.legado)).toBe(4)
    expect(partida.legado.historico).toHaveLength(32)
  })
})
