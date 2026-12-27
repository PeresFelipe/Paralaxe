/**
 * @file Testes da compra de equipamentos no mercado PNJ.
 * Verificam débito, sequência de instâncias e rejeição por falta de moedas;
 * os cenários de inventário cheio ficam em capacidadeDoInventario.test.ts.
 */
import { describe, expect, it } from 'vitest'
import { criarPartidaLocal } from '../personagem/personagem'
import { comprarOfertaDoMercadoDePnj, venderEquipamentoNoMercado, venderPilhaNoMercado } from './economia'

const classeDoPersonagem = {
  id: "errante" as const,
  nome: 'Errante',
  resumo: 'Teste',
  atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 },
  equipamentosIniciais: { maoPrincipal: "arma.viagem-lanca", peitoral: "armadura.viagem-protecao" },
  idDaHabilidadeInicial: "habilidade.abertura",
}

const presente = { id: "moeda-bolsaDeMoedas" as const, nome: 'Bolsa', resumo: 'Teste', concessoes: [{ tipo: "ouro" as const, quantidadeTotal: 60 }] }

/** Cria um estado novo com identidade e horário fixos, isolando as alterações de cada caso. */
function criarPartida() {
  return criarPartidaLocal({
    idDaPartida: 'economy-test',
    criadoEm: '2026-09-09T12:00:00.000Z',
    versaoDoConteudo: '0.1.0-dev',
    nomeDoPersonagem: 'Teste',
    classeDoPersonagem,
    presente,
  })
}

describe("mercado de PNJ", () => {
  it("compra equipamento como instância individual e desconta ouro", () => {
    const base = criarPartida()
    const partida = comprarOfertaDoMercadoDePnj(base, {
      id: "mercado.simples-luvas",
      nome: 'Luvas Simples',
      preco: 20,
      produto: { tipo: "equipamento", idDaDefinicao: "armadura.simples-luvas", espaco: "luvas" },
    }, '2026-09-09T12:01:00.000Z')

    expect(partida.personagem.ouro).toBe(40)
    expect(partida.personagem.itensDeEquipamento.at(-1)?.idDaDefinicao).toBe("armadura.simples-luvas")
    expect(partida.personagem.proximaSequenciaDeEquipamento).toBe(base.personagem.proximaSequenciaDeEquipamento + 1)
  })

  it("rejeita compra sem moedas suficientes", () => {
    const base = { ...criarPartida(), personagem: { ...criarPartida().personagem, ouro: 0 } }
    expect(() => comprarOfertaDoMercadoDePnj(base, {
      id: "mercado.simples-botas",
      nome: 'Botas Simples',
      preco: 20,
      produto: { tipo: "equipamento", idDaDefinicao: "armadura.simples-botas", espaco: "botas" },
    }, '2026-09-09T12:01:00.000Z')).toThrow('Moedas insuficientes')
  })
})

describe('venda no Mercado', () => {
  const agora = '2026-12-23T12:00:00.000Z'
  const comPedras = (quantidade: number) => {
    const base = criarPartida()
    return { ...base, personagem: { ...base.personagem, inventario: [{ idDaDefinicao: 'material.cloch', quantidade }] } }
  }

  it('paga o total arredondado para baixo e tira só o que foi vendido', () => {
    const partida = venderPilhaNoMercado(comPedras(50), 'material.cloch', 30, 0.1, agora)
    expect(partida.personagem.ouro).toBe(63)
    expect(partida.personagem.inventario).toEqual([{ idDaDefinicao: 'material.cloch', quantidade: 20 }])
    expect(venderPilhaNoMercado(partida, 'material.cloch', 20, 0.1, agora).personagem.inventario).toEqual([])
  })

  it('recusa quantidade inválida, falta de estoque, item sem preço e venda que não vale uma moeda', () => {
    const partida = comPedras(50)
    for (const quantidade of [0, -1, 1.5, 51]) expect(() => venderPilhaNoMercado(partida, 'material.cloch', quantidade, 0.1, agora)).toThrow()
    expect(() => venderPilhaNoMercado(partida, 'material.cloch', 10, 0, agora)).toThrow('não compra')
    expect(() => venderPilhaNoMercado(partida, 'material.cloch', 9, 0.1, agora)).toThrow('nem uma moeda')
  })

  it('vende a peça guardada e protege a que está em uso', () => {
    const base = criarPartida()
    const emUso = base.personagem.equipamento.maoPrincipal!
    expect(() => venderEquipamentoNoMercado(base, emUso, 5, agora)).toThrow('Tire o equipamento')
    const guardada = { ...base, personagem: { ...base.personagem, equipamento: {} } }
    const vendida = venderEquipamentoNoMercado(guardada, emUso, 5, agora)
    expect(vendida.personagem.ouro).toBe(65)
    expect(vendida.personagem.itensDeEquipamento.some(item => item.idDaInstancia === emUso)).toBe(false)
  })
})
