/**
 * @file Capacidade e transferências entre inventário e banco.
 * Pilhas ocupam um espaço por definição; equipamentos são instâncias individuais.
 * As operações validam o destino antes de retirar itens da origem e não cobram moedas.
 */
import type { PartidaLocal } from '../personagem/personagem'
import { obterBonusDaCidade } from './legadoDaCidade'

export const LIMITE_DE_ESPACOS_DO_INVENTARIO_V01 = 24
export const LIMITE_DE_ESPACOS_DO_BANCO_V01 = 80
export const LIMITE_DE_PILHA_DE_MATERIAIS_V01 = 9_999
export const LIMITE_DE_PILHA_DE_CONSUMIVEIS_V01 = 99

/** Cada compra custa mais que a anterior: preço da primeira vezes o número da compra. */
export const AMPLIACOES_DE_ESPACO = {
  bolsa: { espacos: 4, maximo: 5, precoInicial: 120 },
  banco: { espacos: 10, maximo: 5, precoInicial: 80 },
} as const
export type LugarAmpliavel = keyof typeof AMPLIACOES_DE_ESPACO

function obterAmpliacoesCompradas(partida: PartidaLocal, lugar: LugarAmpliavel) {
  return partida.personagem.ampliacoes?.[lugar] ?? 0
}

/** Próxima ampliação à venda, ou null quando o lugar já chegou ao tamanho máximo. */
export function obterProximaAmpliacao(partida: PartidaLocal, lugar: LugarAmpliavel) {
  const { espacos, maximo, precoInicial } = AMPLIACOES_DE_ESPACO[lugar]
  const compradas = obterAmpliacoesCompradas(partida, lugar)
  return compradas >= maximo ? null : { espacos, preco: precoInicial * (compradas + 1) }
}

/** Compra espaço permanente para a bolsa ou para o banco. */
export function comprarAmpliacaoDeEspaco(partida: PartidaLocal, lugar: LugarAmpliavel, agora: string): PartidaLocal {
  const proxima = obterProximaAmpliacao(partida, lugar)
  if (!proxima) throw new Error('Esse lugar já está no tamanho máximo.')
  if (partida.personagem.ouro < proxima.preco) throw new Error('Moedas insuficientes para ampliar.')
  const atuais = { bolsa: obterAmpliacoesCompradas(partida, 'bolsa'), banco: obterAmpliacoesCompradas(partida, 'banco') }
  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      ouro: partida.personagem.ouro - proxima.preco,
      ampliacoes: { ...atuais, [lugar]: atuais[lugar] + 1 },
    },
  }
}

/** Espaço ampliado somente na cópia de debug, para comportar o catálogo de testes. */
export function obterLimiteDeEspacosDoInventario(partida: PartidaLocal) {
  return partida.depuracao ? 1000
    : LIMITE_DE_ESPACOS_DO_INVENTARIO_V01 + obterAmpliacoesCompradas(partida, 'bolsa') * AMPLIACOES_DE_ESPACO.bolsa.espacos
}
export function obterLimiteDeEspacosDoBanco(partida: PartidaLocal) {
  return partida.depuracao ? 1000 : LIMITE_DE_ESPACOS_DO_BANCO_V01 + obterBonusDaCidade(partida).espacosNoBanco
    + obterAmpliacoesCompradas(partida, 'banco') * AMPLIACOES_DE_ESPACO.banco.espacos
}

function validarQuantidade(quantidade: number) {
  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    throw new Error('A quantidade transferida precisa ser um inteiro positivo.')
  }
}

function equipadoInstanciaIds(partida: PartidaLocal) {
  return new Set(Object.values(partida.personagem.equipamento))
}

/** Consumíveis e comidas usam pilhas de 99; os demais itens usam o limite de materiais de 9.999. */
export function obterPilhaLimite(idDaDefinicao: string, partida?: PartidaLocal) {
  // Estoques do preset usam os máximos normais; esta folga permite receber loot sem travar os testes.
  if (partida?.depuracao) return 1_000_000
  return idDaDefinicao.startsWith("item.consumivel.") || idDaDefinicao.startsWith("item.comida.")
    ? LIMITE_DE_PILHA_DE_CONSUMIVEIS_V01
    : LIMITE_DE_PILHA_DE_MATERIAIS_V01
}

/** Conta pilhas e equipamentos guardados; equipamentos já vestidos não ocupam espaço da mochila. */
export function obterUsoDeEspacosDoInventario(partida: PartidaLocal) {
  const equipado = equipadoInstanciaIds(partida)
  const desequipadoEquipamento = partida.personagem.itensDeEquipamento.filter(
    (item) => !equipado.has(item.idDaInstancia),
  ).length
  return partida.personagem.inventario.length + desequipadoEquipamento
}

/** Soma pilhas e equipamentos armazenados; o banco não possui espaços de equipamento ativo. */
export function obterUsoDeEspacosDoBanco(partida: PartidaLocal) {
  return partida.personagem.banco.inventario.length + partida.personagem.banco.itensDeEquipamento.length
}

/** Uma pilha existente ainda pode crescer com a mochila cheia, até seu limite de quantidade. */
export function obterEspacoParaPilhaNoInventario(partida: PartidaLocal, idDaDefinicao: string) {
  const existente = partida.personagem.inventario.find((pilha) => pilha.idDaDefinicao === idDaDefinicao)
  if (!existente && obterUsoDeEspacosDoInventario(partida) >= obterLimiteDeEspacosDoInventario(partida)) return 0
  return Math.max(0, obterPilhaLimite(idDaDefinicao, partida) - (existente?.quantidade ?? 0))
}

/** Calcula a quantidade admissível, levando em conta tanto uma pilha existente quanto os espaços livres. */
export function obterEspacoParaPilhaNoBanco(partida: PartidaLocal, idDaDefinicao: string) {
  const existente = partida.personagem.banco.inventario.find((pilha) => pilha.idDaDefinicao === idDaDefinicao)
  if (!existente && obterUsoDeEspacosDoBanco(partida) >= obterLimiteDeEspacosDoBanco(partida)) return 0
  return Math.max(0, obterPilhaLimite(idDaDefinicao, partida) - (existente?.quantidade ?? 0))
}

/** Cada nova instância precisa de um espaço livre, independentemente de sua definição ou raridade. */
export function obterEspacoParaEquipamentoNoInventario(partida: PartidaLocal) {
  return Math.max(0, obterLimiteDeEspacosDoInventario(partida) - obterUsoDeEspacosDoInventario(partida))
}

/** Lança erro se a quantidade for inválida ou não couber integralmente; não faz uma entrega parcial. */
export function verificarCapacidadeParaPilhaNoInventario(
  partida: PartidaLocal,
  idDaDefinicao: string,
  quantidade: number,
) {
  validarQuantidade(quantidade)
  if (obterEspacoParaPilhaNoInventario(partida, idDaDefinicao) < quantidade) {
    throw new Error('Não há espaço na bolsa para esse item.')
  }
}

/** Valida o número de instâncias antes de compras, fabricação, saques ou retiradas do banco. */
export function verificarCapacidadeParaEquipamentoNoInventario(partida: PartidaLocal, quantidade = 1) {
  validarQuantidade(quantidade)
  if (obterEspacoParaEquipamentoNoInventario(partida) < quantidade) {
    throw new Error("Não há espaço na bolsa para equipamento.")
  }
}

/** Transfere uma quantidade inteira da mochila para o banco, juntando pilhas da mesma definição. */
export function depositarPilhaDoInventarioNoBanco(
  partida: PartidaLocal,
  idDaDefinicao: string,
  quantidade: number,
  agora: string,
): PartidaLocal {
  validarQuantidade(quantidade)
  const origem = partida.personagem.inventario.find((pilha) => pilha.idDaDefinicao === idDaDefinicao)
  if (!origem || origem.quantidade < quantidade) {
    throw new Error('Você não tem essa quantidade na bolsa.')
  }
  if (obterEspacoParaPilhaNoBanco(partida, idDaDefinicao) < quantidade) {
    throw new Error('Não há espaço no Banco para esse item.')
  }

  const inventario = partida.personagem.inventario
    .map((pilha) =>
      pilha.idDaDefinicao === idDaDefinicao ? { ...pilha, quantidade: pilha.quantidade - quantidade } : pilha,
    )
    .filter((pilha) => pilha.quantidade > 0)
  const existenteBancoPilha = partida.personagem.banco.inventario.find(
    (pilha) => pilha.idDaDefinicao === idDaDefinicao,
  )
  const bancoInventario = existenteBancoPilha
    ? partida.personagem.banco.inventario.map((pilha) =>
        pilha.idDaDefinicao === idDaDefinicao ? { ...pilha, quantidade: pilha.quantidade + quantidade } : pilha,
      )
    : [...partida.personagem.banco.inventario, { idDaDefinicao, quantidade }]

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      inventario,
      banco: { ...partida.personagem.banco, inventario: bancoInventario },
    },
  }
}

/** Faz a transferência inversa após validar a capacidade da mochila e a quantidade disponível. */
export function retirarPilhaDoBancoParaInventario(
  partida: PartidaLocal,
  idDaDefinicao: string,
  quantidade: number,
  agora: string,
): PartidaLocal {
  validarQuantidade(quantidade)
  const origem = partida.personagem.banco.inventario.find((pilha) => pilha.idDaDefinicao === idDaDefinicao)
  if (!origem || origem.quantidade < quantidade) {
    throw new Error('Quantidade insuficiente no Banco.')
  }
  verificarCapacidadeParaPilhaNoInventario(partida, idDaDefinicao, quantidade)

  const bancoInventario = partida.personagem.banco.inventario
    .map((pilha) =>
      pilha.idDaDefinicao === idDaDefinicao ? { ...pilha, quantidade: pilha.quantidade - quantidade } : pilha,
    )
    .filter((pilha) => pilha.quantidade > 0)
  const existenteInventarioPilha = partida.personagem.inventario.find(
    (pilha) => pilha.idDaDefinicao === idDaDefinicao,
  )
  const inventario = existenteInventarioPilha
    ? partida.personagem.inventario.map((pilha) =>
        pilha.idDaDefinicao === idDaDefinicao ? { ...pilha, quantidade: pilha.quantidade + quantidade } : pilha,
      )
    : [...partida.personagem.inventario, { idDaDefinicao, quantidade }]

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      inventario,
      banco: { ...partida.personagem.banco, inventario: bancoInventario },
    },
  }
}

/** Peça sendo reforçada agora: ela não pode ser vendida nem guardada, senão o material seria gasto à toa. */
export function estaEmReforco(partida: Pick<PartidaLocal, 'fabricacao'>, idDaInstancia: string) {
  return partida.fabricacao.receitaAtiva?.idDaInstanciaDoEquipamentoAlvo === idDaInstancia
}

/** Move a mesma instância, preservando reforço e afixos; itens equipados precisam ser desequipados antes. */
export function depositarEquipamentoNoBanco(
  partida: PartidaLocal,
  idDaInstancia: string,
  agora: string,
): PartidaLocal {
  const instancia = partida.personagem.itensDeEquipamento.find((item) => item.idDaInstancia === idDaInstancia)
  if (!instancia) throw new Error('Equipamento não encontrado na bolsa.')
  if (equipadoInstanciaIds(partida).has(idDaInstancia)) {
    throw new Error('Desequipe o item antes de depositá-lo no Banco.')
  }
  if (estaEmReforco(partida, idDaInstancia)) throw new Error('Essa peça está sendo reforçada. Espere terminar ou pare o trabalho.')
  if (obterUsoDeEspacosDoBanco(partida) >= obterLimiteDeEspacosDoBanco(partida)) {
    throw new Error("O Banco está sem espaços livres.")
  }

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      itensDeEquipamento: partida.personagem.itensDeEquipamento.filter((item) => item.idDaInstancia !== idDaInstancia),
      banco: {
        ...partida.personagem.banco,
        itensDeEquipamento: [...partida.personagem.banco.itensDeEquipamento, instancia],
      },
    },
  }
}

/** Retira a instância sem recriá-la e recusa colisões de ID no inventário. */
export function retirarEquipamentoDoBanco(
  partida: PartidaLocal,
  idDaInstancia: string,
  agora: string,
): PartidaLocal {
  const instancia = partida.personagem.banco.itensDeEquipamento.find((item) => item.idDaInstancia === idDaInstancia)
  if (!instancia) throw new Error('Equipamento não encontrado no Banco.')
  verificarCapacidadeParaEquipamentoNoInventario(partida)
  if (partida.personagem.itensDeEquipamento.some((item) => item.idDaInstancia === idDaInstancia)) {
    throw new Error('Esse equipamento já está na bolsa.')
  }

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      itensDeEquipamento: [...partida.personagem.itensDeEquipamento, instancia],
      banco: {
        ...partida.personagem.banco,
        itensDeEquipamento: partida.personagem.banco.itensDeEquipamento.filter((item) => item.idDaInstancia !== idDaInstancia),
      },
    },
  }
}
