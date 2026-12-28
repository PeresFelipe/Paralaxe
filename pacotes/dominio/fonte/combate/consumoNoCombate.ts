/**
 * @file Estoque disponível na luta e débito do que foi consumido. Uso interno do domínio.
 */
import type { PartidaLocal, PilhaDoInventario } from '../personagem/personagem'

/** Debita quantidades consolidadas em uma nova lista e remove pilhas esgotadas. */
function removerConsumidoItens(inventario: PilhaDoInventario[], itensConsumidos: PilhaDoInventario[]) {
  const consumido = new Map(itensConsumidos.map((pilha) => [pilha.idDaDefinicao, pilha.quantidade]))
  return inventario
    .map((pilha) => ({
      ...pilha,
      quantidade: pilha.quantidade - (consumido.get(pilha.idDaDefinicao) ?? 0),
    }))
    .filter((pilha) => pilha.quantidade > 0)
}

/** Oferece à simulação o estoque total da mochila e da bolsa ainda arriscada da expedição. */
export function totalInventarioParaCombate(partida: PartidaLocal) {
  const totais = new Map<string, number>()
  for (const pilha of partida.personagem.inventario) {
    totais.set(pilha.idDaDefinicao, (totais.get(pilha.idDaDefinicao) ?? 0) + pilha.quantidade)
  }
  for (const pilha of partida.masmorra.expedicaoAtiva?.bolsaDaExpedicao ?? []) {
    totais.set(pilha.idDaDefinicao, (totais.get(pilha.idDaDefinicao) ?? 0) + pilha.quantidade)
  }
  return totais
}

/** Debita primeiro a bolsa da expedição e só depois o inventário seguro, preservando essa prioridade. */
export function consumirEntreSeguroEExpedicao(
  partida: PartidaLocal,
  itensConsumidos: PilhaDoInventario[],
): Pick<PartidaLocal, "personagem" | "masmorra"> {
  let seguroInventario = partida.personagem.inventario.map((pilha) => ({ ...pilha }))
  let bolsaDaExpedicao = partida.masmorra.expedicaoAtiva?.bolsaDaExpedicao.map((pilha) => ({ ...pilha })) ?? []

  for (const consumido of itensConsumidos) {
    let faltam = consumido.quantidade

    bolsaDaExpedicao = bolsaDaExpedicao
      .map((pilha) => {
        if (pilha.idDaDefinicao !== consumido.idDaDefinicao || faltam <= 0) return pilha
        const usado = Math.min(pilha.quantidade, faltam)
        faltam -= usado
        return { ...pilha, quantidade: pilha.quantidade - usado }
      })
      .filter((pilha) => pilha.quantidade > 0)

    if (faltam > 0) {
      seguroInventario = removerConsumidoItens(seguroInventario, [
        { idDaDefinicao: consumido.idDaDefinicao, quantidade: faltam },
      ])
    }
  }

  return {
    personagem: { ...partida.personagem, inventario: seguroInventario },
    masmorra: {
      ...partida.masmorra,
      expedicaoAtiva: partida.masmorra.expedicaoAtiva
        ? { ...partida.masmorra.expedicaoAtiva, bolsaDaExpedicao }
        : null,
    },
  }
}
