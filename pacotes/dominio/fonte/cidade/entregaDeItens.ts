/**
 * @file Entrega de saque e prêmios: primeiro a bolsa, depois o banco.
 * Quem recebe diz o que fazer com o que não coube em nenhum dos dois: deixar para trás ou guardar mesmo assim.
 */
import type { InstanciaDeEquipamento, RaridadeDoEquipamento } from '../personagem/equipamento'
import type { PartidaLocal, PilhaDoInventario } from '../personagem/personagem'
import {
  obterEspacoParaEquipamentoNoInventario, obterEspacoParaPilhaNoBanco, obterEspacoParaPilhaNoInventario,
  obterLimiteDeEspacosDoBanco, obterUsoDeEspacosDoBanco,
} from './armazenamento'

export interface ItemObtido { idDaDefinicao: string; quantidade: number; equipamento: boolean }
/** Peças vindas da masmorra trazem raridade e afixos; as dos caminhos, não. */
export interface ItemParaEntregar extends ItemObtido { raridade?: RaridadeDoEquipamento; idsDosAfixos?: readonly string[] }
export interface EntregaDeItens {
  partida: PartidaLocal
  /** Tudo o que o personagem passou a ter, na bolsa ou no banco. */
  recebidos: ItemObtido[]
  /** A parte dos recebidos que foi para o banco por falta de espaço na bolsa. */
  noBanco: ItemObtido[]
  /** O que não coube em lugar nenhum. Sempre vazio quando nada pode ficar para trás. */
  deixados: ItemObtido[]
}

function somarPilha(pilhas: readonly PilhaDoInventario[], idDaDefinicao: string, quantidade: number): PilhaDoInventario[] {
  return pilhas.some(pilha => pilha.idDaDefinicao === idDaDefinicao)
    ? pilhas.map(pilha => pilha.idDaDefinicao === idDaDefinicao ? { ...pilha, quantidade: pilha.quantidade + quantidade } : pilha)
    : [...pilhas, { idDaDefinicao, quantidade }]
}

type Lugar = 'bolsa' | 'banco'
function guardarPilha(partida: PartidaLocal, lugar: Lugar, idDaDefinicao: string, quantidade: number): PartidaLocal {
  const { personagem } = partida
  return { ...partida, personagem: lugar === 'bolsa'
    ? { ...personagem, inventario: somarPilha(personagem.inventario, idDaDefinicao, quantidade) }
    : { ...personagem, banco: { ...personagem.banco, inventario: somarPilha(personagem.banco.inventario, idDaDefinicao, quantidade) } } }
}
function guardarPeca(partida: PartidaLocal, lugar: Lugar, item: ItemParaEntregar): PartidaLocal {
  const { personagem } = partida
  const instancia: InstanciaDeEquipamento = {
    idDaInstancia: `eq-${personagem.proximaSequenciaDeEquipamento}`, idDaDefinicao: item.idDaDefinicao, nivelDeReforco: 0,
    ...(item.raridade ? { raridade: item.raridade } : {}), ...(item.idsDosAfixos ? { idsDosAfixos: [...item.idsDosAfixos] } : {}),
  }
  const proximaSequenciaDeEquipamento = personagem.proximaSequenciaDeEquipamento + 1
  return { ...partida, personagem: lugar === 'bolsa'
    ? { ...personagem, proximaSequenciaDeEquipamento, itensDeEquipamento: [...personagem.itensDeEquipamento, instancia] }
    : { ...personagem, proximaSequenciaDeEquipamento, banco: { ...personagem.banco, itensDeEquipamento: [...personagem.banco.itensDeEquipamento, instancia] } } }
}

/**
 * Entrega cada item em ordem. Com `guardarTudo`, o que não coube em lugar nenhum entra na bolsa acima do limite:
 * ela fica cheia e não aceita mais nada até a pessoa liberar espaço, mas o prêmio não se perde nem prende ninguém.
 */
export function entregarItens(partida: PartidaLocal, itens: readonly ItemParaEntregar[], { guardarTudo = false } = {}): EntregaDeItens {
  let atual = partida
  const recebidos: ItemObtido[] = []
  const noBanco: ItemObtido[] = []
  const deixados: ItemObtido[] = []
  for (const item of itens) {
    const { idDaDefinicao, quantidade, equipamento } = item
    if (equipamento) {
      const unidade = { idDaDefinicao, quantidade: 1, equipamento }
      const cabeNoBanco = obterUsoDeEspacosDoBanco(atual) < obterLimiteDeEspacosDoBanco(atual)
      const lugar: Lugar | null = obterEspacoParaEquipamentoNoInventario(atual) > 0 ? 'bolsa' : cabeNoBanco ? 'banco' : guardarTudo ? 'bolsa' : null
      if (!lugar) { deixados.push(unidade); continue }
      atual = guardarPeca(atual, lugar, item)
      recebidos.push(unidade)
      if (lugar === 'banco') noBanco.push(unidade)
      continue
    }
    const naBolsa = Math.min(quantidade, obterEspacoParaPilhaNoInventario(atual, idDaDefinicao))
    const paraOBanco = Math.min(quantidade - naBolsa, obterEspacoParaPilhaNoBanco(atual, idDaDefinicao))
    const sobra = quantidade - naBolsa - paraOBanco
    const ficaNaBolsa = naBolsa + (guardarTudo ? sobra : 0)
    if (ficaNaBolsa > 0) atual = guardarPilha(atual, 'bolsa', idDaDefinicao, ficaNaBolsa)
    if (paraOBanco > 0) {
      atual = guardarPilha(atual, 'banco', idDaDefinicao, paraOBanco)
      noBanco.push({ idDaDefinicao, quantidade: paraOBanco, equipamento })
    }
    if (ficaNaBolsa + paraOBanco > 0) recebidos.push({ idDaDefinicao, quantidade: ficaNaBolsa + paraOBanco, equipamento })
    if (sobra > 0 && !guardarTudo) deixados.push({ idDaDefinicao, quantidade: sobra, equipamento })
  }
  return { partida: atual, recebidos, noBanco, deixados }
}

/** Vestida, na bolsa ou no banco. */
export function possuiPeca({ personagem }: PartidaLocal, idDaDefinicao: string) {
  return [...personagem.itensDeEquipamento, ...personagem.banco.itensDeEquipamento].some(peca => peca.idDaDefinicao === idDaDefinicao)
}

/** Itens de história e chaves valem também guardados no banco. */
export function possuiNaBolsaOuNoBanco({ personagem }: PartidaLocal, idDaDefinicao: string) {
  return [...personagem.inventario, ...personagem.banco.inventario].some(item => item.idDaDefinicao === idDaDefinicao && item.quantidade > 0)
}
