/**
 * @file Compras e vendas no mercado de personagens não jogáveis.
 * A oferta vem do catálogo; saldo e capacidade vêm da partida. A compra devolve
 * um estado completo com o débito e a entrega, sem depender da interface.
 */
import type { PartidaLocal } from '../personagem/personagem'
import { obterBonusDaCidade } from './legadoDaCidade'
import type { EspacoDeEquipamento } from '../personagem/equipamento'
import { estaEmReforco, verificarCapacidadeParaEquipamentoNoInventario, verificarCapacidadeParaPilhaNoInventario } from './armazenamento'

/** Separa produtos empilháveis de equipamentos que precisam de identidade própria. */
export type ProdutoDoMercadoDePnj =
  | {
      tipo: 'item'
      idDaDefinicao: string
      quantidade: number
    }
  | {
      tipo: "equipamento"
      idDaDefinicao: string
      espaco: EspacoDeEquipamento
    }

export interface OfertaDoMercadoDePnj {
  id: string
  nome: string
  preco: number
  produto: ProdutoDoMercadoDePnj
}

function adicionarInventarioItem(
  inventario: PartidaLocal["personagem"]["inventario"],
  idDaDefinicao: string,
  quantidade: number,
) {
  const existente = inventario.find((pilha) => pilha.idDaDefinicao === idDaDefinicao)
  if (!existente) return [...inventario, { idDaDefinicao, quantidade }]
  return inventario.map((pilha) =>
    pilha.idDaDefinicao === idDaDefinicao
      ? { ...pilha, quantidade: pilha.quantidade + quantidade }
      : pilha,
  )
}

/**
 * Confere preço, saldo e capacidade antes de descontar ouro.
 * Itens somam à pilha; equipamentos recebem um novo ID da sequência da partida.
 */
export function comprarOfertaDoMercadoDePnj(
  partida: PartidaLocal,
  oferta: OfertaDoMercadoDePnj,
  agora: string,
): PartidaLocal {
  if (!Number.isInteger(oferta.preco) || oferta.preco < 0) {
    throw new Error("Preço inválido no Mercado PNJ.")
  }
  if (partida.personagem.ouro < oferta.preco) {
    throw new Error('Moedas insuficientes para essa compra.')
  }

  if (oferta.produto.tipo === 'item') {
    verificarCapacidadeParaPilhaNoInventario(partida, oferta.produto.idDaDefinicao, oferta.produto.quantidade)
    return {
      ...partida,
      atualizadoEm: agora,
      personagem: {
        ...partida.personagem,
        ouro: partida.personagem.ouro - oferta.preco,
        inventario: adicionarInventarioItem(
          partida.personagem.inventario,
          oferta.produto.idDaDefinicao,
          oferta.produto.quantidade,
        ),
      },
    }
  }

  verificarCapacidadeParaEquipamentoNoInventario(partida)
  // A sequência compartilhada evita colisões com equipamentos recebidos da classe, de presentes ou de fabricação.
  const idDaInstancia = `eq-${partida.personagem.proximaSequenciaDeEquipamento}`
  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      ouro: partida.personagem.ouro - oferta.preco,
      itensDeEquipamento: [
        ...partida.personagem.itensDeEquipamento,
        {
          idDaInstancia,
          idDaDefinicao: oferta.produto.idDaDefinicao,
          nivelDeReforco: 0,
        },
      ],
      proximaSequenciaDeEquipamento: partida.personagem.proximaSequenciaDeEquipamento + 1,
    },
  }
}

/** Moedas recebidas: valor de tudo o que sai, com o prêmio das obras do mercado, arredondado para baixo. */
export function calcularValorDeVenda(partida: PartidaLocal, precoUnitario: number, quantidade: number) {
  // A folga evita que a divisão decimal (0,1 × 30) tire uma moeda do jogador.
  return Math.floor(precoUnitario * quantidade * (100 + obterBonusDaCidade(partida).vendaPercentual) / 100 + 1e-6)
}

function validarPreco(precoUnitario: number) {
  if (!Number.isFinite(precoUnitario) || precoUnitario <= 0) throw new Error('O Mercado não compra esse item.')
}

/** Trava de item (GDD §35): vale para a pilha inteira ou para uma única peça, e acompanha o item no banco. */
export function estaTravado(partida: PartidaLocal, id: string) {
  return partida.personagem.idsTravados?.includes(id) ?? false
}

export function alternarTrava(partida: PartidaLocal, id: string, agora: string): PartidaLocal {
  const { personagem } = partida
  const travados = personagem.idsTravados ?? []
  const possui = [personagem, personagem.banco].some(lugar =>
    lugar.inventario.some(item => item.idDaDefinicao === id) || lugar.itensDeEquipamento.some(item => item.idDaInstancia === id))
  if (!possui && !travados.includes(id)) throw new Error('Você não tem esse item.')
  return { ...partida, atualizadoEm: agora, personagem: { ...personagem,
    idsTravados: travados.includes(id) ? travados.filter(item => item !== id) : [...travados, id] } }
}

/** Vende parte de uma pilha da bolsa. O banco nunca é tocado. */
export function venderPilhaNoMercado(
  partida: PartidaLocal, idDaDefinicao: string, quantidade: number, precoUnitario: number, agora: string,
): PartidaLocal {
  validarPreco(precoUnitario)
  if (estaTravado(partida, idDaDefinicao)) throw new Error('Esse item está travado. Destrave antes de vender.')
  if (!Number.isSafeInteger(quantidade) || quantidade <= 0) throw new Error('Escolha uma quantidade válida para vender.')
  const pilha = partida.personagem.inventario.find(item => item.idDaDefinicao === idDaDefinicao)
  if (!pilha || pilha.quantidade < quantidade) throw new Error('Você não tem essa quantidade na bolsa.')
  const moedas = calcularValorDeVenda(partida, precoUnitario, quantidade)
  if (moedas < 1) throw new Error('Quantidade pequena demais: não vale nem uma moeda.')
  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      ouro: partida.personagem.ouro + moedas,
      inventario: partida.personagem.inventario
        .map(item => item === pilha ? { ...item, quantidade: item.quantidade - quantidade } : item)
        .filter(item => item.quantidade > 0),
    },
  }
}

/** Vende um equipamento guardado na bolsa. O que está em uso não pode ser vendido. */
export function venderEquipamentoNoMercado(
  partida: PartidaLocal, idDaInstancia: string, preco: number, agora: string,
): PartidaLocal {
  validarPreco(preco)
  if (estaTravado(partida, idDaInstancia)) throw new Error('Essa peça está travada. Destrave antes de vender.')
  if (!partida.personagem.itensDeEquipamento.some(item => item.idDaInstancia === idDaInstancia)) {
    throw new Error('Equipamento não encontrado na bolsa.')
  }
  if (Object.values(partida.personagem.equipamento).includes(idDaInstancia)) {
    throw new Error('Tire o equipamento antes de vender.')
  }
  if (estaEmReforco(partida, idDaInstancia)) throw new Error('Essa peça está sendo reforçada. Espere terminar ou pare o trabalho.')
  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      ouro: partida.personagem.ouro + calcularValorDeVenda(partida, preco, 1),
      itensDeEquipamento: partida.personagem.itensDeEquipamento.filter(item => item.idDaInstancia !== idDaInstancia),
    },
  }
}
