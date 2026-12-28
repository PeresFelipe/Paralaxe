import { describe, expect, it } from 'vitest'
import { DUN_LIATH_FACIL } from '@paralaxe/conteudo'
import { gerarDunLiathProcedural, type RecursosDeCombate, type ResultadoDeCombate } from '@paralaxe/dominio'
import { buscarCaminho } from '@/terceiros/rot-js/buscaDeCaminho'
import { casaAoLado, criarPassagem, disporSala, PONTOS_DE_BUSCA } from './palco/disposicaoDaSala'
import { lerMomentoDaLuta } from './luta/reproducaoDaLuta'
import { posicaoDoMarcador } from './sala/TravessiaDaArmadilha'

describe('busca de caminho', () => {
  it('contorna obstáculos em passos de uma casa e devolve vazio sem passagem', () => {
    const livre = (x: number, y: number) => x >= 0 && x < 5 && y >= 0 && y < 5 && !(x === 2 && y < 4)
    const caminho = buscarCaminho({ x: 0, y: 0 }, { x: 4, y: 0 }, livre)
    expect(caminho[0]).toEqual({ x: 0, y: 0 })
    expect(caminho.at(-1)).toEqual({ x: 4, y: 0 })
    expect(caminho).toHaveLength(13)
    expect(caminho.every((casa, i) => i === 0 || Math.abs(casa.x - caminho[i - 1]!.x) + Math.abs(casa.y - caminho[i - 1]!.y) === 1)).toBe(true)
    expect(buscarCaminho({ x: 0, y: 0 }, { x: 4, y: 0 }, (x, y) => livre(x, y) && x !== 2)).toEqual([])
  })
})

describe('disposição das salas', () => {
  const salas = [DUN_LIATH_FACIL, ...[1, 7, 42].map(semente => gerarDunLiathProcedural(DUN_LIATH_FACIL, semente))].flatMap(mapa => mapa.salas)

  it('dá uma porta distinta a cada saída, sempre alcançável depois de resolver', () => {
    for (const sala of salas) {
      const disposicao = disporSala(sala)
      expect(disposicao.portas.map(p => p.id)).toEqual(sala.idsDasProximasSalas)
      expect(new Set(disposicao.portas.map(p => p.x)).size).toBe(sala.idsDasProximasSalas.length)
      for (const porta of disposicao.portas) expect(buscarCaminho({ x: 7, y: 7 }, { x: porta.x, y: 2 }, criarPassagem(disposicao, true)).length).toBeGreaterThan(0)
    }
  })

  it('deixa todo ponto de busca acessível e bloqueia as estacas armadas', () => {
    const evento = disporSala(salas.find(sala => sala.id === 'sala.patio')!)
    const passavel = criarPassagem(evento, false)
    for (const { casa } of PONTOS_DE_BUSCA) {
      expect(passavel(casa.x, casa.y)).toBe(false)
      expect(buscarCaminho({ x: 7, y: 7 }, casaAoLado(casa, { x: 7, y: 7 }, passavel)!, passavel).length).toBeGreaterThan(0)
    }
    const armadilha = { ...evento, foco: 'armadilha' as const, temBusca: false }
    expect(buscarCaminho({ x: 7, y: 7 }, { x: 7, y: 2 }, criarPassagem(armadilha, false))).toEqual([])
    expect(buscarCaminho({ x: 7, y: 7 }, { x: 7, y: 2 }, criarPassagem(armadilha, true)).length).toBeGreaterThan(0)
  })
})

describe('leitura da luta', () => {
  const recursos = { vida: 100, vidaMaxima: 100, mana: 20, manaMaxima: 20, folego: 50, folegoMaximo: 50 } as RecursosDeCombate
  const estado = (vida: number, vidaDoInimigo: number, folego = 50) => ({ vida, mana: 20, folego, vidaDoInimigo })
  const luta = { desfecho: 'vitoria', duracaoEmSegundos: 10, registro: [
    { instanteEmSegundos: 1, agente: 'jogador', tipo: 'basico', mensagem: 'Golpe causa 10 de dano.', dano: 10, estado: estado(100, 40) },
    { instanteEmSegundos: 2, agente: 'inimigo', tipo: 'avisoDeAtaque', mensagem: 'Guardião prepara Martelo por 2s.', estado: estado(100, 40) },
    { instanteEmSegundos: 2.5, agente: 'jogador', tipo: 'guarda', mensagem: 'Você ergue a guarda.', estado: estado(100, 40, 46) },
    { instanteEmSegundos: 4, agente: 'inimigo', tipo: 'habilidade', mensagem: 'Martelo causa 30 de dano.', dano: 30, estado: estado(70, 40, 46) },
    { instanteEmSegundos: 10, agente: 'sistema', tipo: 'resultado', mensagem: 'Vitória.', estado: estado(70, 0, 46) },
  ] } as unknown as ResultadoDeCombate

  it('mostra apenas o que já aconteceu e quanto falta para o próximo golpe', () => {
    expect(lerMomentoDaLuta(luta, 0, recursos)).toMatchObject({ vida: 100, vidaDoInimigo: null, aviso: null, segundosAteOGolpe: 4, podeGuardar: true, segundaFase: false })
    expect(lerMomentoDaLuta(luta, 3, recursos)).toMatchObject({ vida: 100, vidaDoInimigo: 40, aviso: 'Martelo', segundosAteOGolpe: 1, recargaDaGuarda: 3.5, podeGuardar: false })
    expect(lerMomentoDaLuta(luta, 7, recursos)).toMatchObject({ vida: 70, folego: 46, aviso: null, segundosAteOGolpe: null, podeGuardar: true })
  })

  it('não oferece guarda antes do começo, depois do fim nem sem Fôlego', () => {
    expect(lerMomentoDaLuta(luta, -0.5, recursos).podeGuardar).toBe(false)
    expect(lerMomentoDaLuta(luta, 10, recursos).podeGuardar).toBe(false)
    expect(lerMomentoDaLuta(luta, 0, { ...recursos, folego: 3 }).podeGuardar).toBe(false)
  })
})

it('move o marcador da travessia de uma ponta à outra e de volta', () => {
  expect([0, 250, 500, 750, 1000].map(ms => posicaoDoMarcador(ms, 1000))).toEqual([0, 0.5, 1, 0.5, 0])
})
