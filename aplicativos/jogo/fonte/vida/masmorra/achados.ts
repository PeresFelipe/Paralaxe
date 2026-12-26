/** @file Nomes e frases dos itens e achados da expedição. */
import type { AchadoDaBusca, DesfechoDoCompartimento } from '@paralaxe/dominio'

const NOMES: Record<string, string> = {
  'item.tratado-fragmento': 'Fragmento do Tratado',
  'item.guarnicao-suprimento-registroDeDados': 'Registro de Suprimentos',
  'item.dun-liath.viga': 'Viga de Dún Liath',
  'item.dun-liath.sucata': 'Sucata de Dún Liath',
  'item.dun-liath.lacre-comandante': 'Lacre do Comandante',
  'item.dun-liath.registro-arquivo': 'Registro do Arquivo Selado',
  'item.chave.enferrujada': 'Chave Enferrujada',
  'item.missao.semNome-pedra': 'Pedra Sem Nome',
  'item.fairtheoir-fragmento': 'Fragmento de Fairtheoir',
  'item.consumivel.campo-preparacao': 'Preparado de Campo',
}

/** Mantém o ID visível quando faltar rótulo, em vez de esconder o saque. */
export const nomearItem = (id: string) => NOMES[id] ?? id

export const FRASES_DO_COMPARTIMENTO: Record<DesfechoDoCompartimento, string> = {
  selo: 'O Fragmento do Tratado se encaixa e o compartimento se abre. Dentro está o Selo de Dún Liath. Saia daqui com vida.',
  vazio: 'O Fragmento do Tratado se encaixa, mas a caixa do selo está vazia. Alguém o esconde de novo a cada visita.',
  'sem-fragmento': 'O encaixe pede o Fragmento do Tratado, e ele precisa ser achado na mesma expedição. A Ala Administrativa leva até ele.',
  dificuldade: 'O compartimento não se move. Só na dificuldade Impossível a fortaleza põe em jogo o que ele guarda.',
  'ja-possui': 'O compartimento está aberto e vazio. O Selo de Dún Liath já é seu.',
}

export function descreverAchado(achado: AchadoDaBusca): { curto: string; frase: string; bom: boolean } {
  if (achado.tipo === 'nada') return { curto: 'Nada', frase: 'Só poeira e ferrugem.', bom: false }
  if (achado.tipo === 'farpa') return { curto: 'Farpas!', frase: `Farpas enferrujadas causam ${achado.quantidade} de dano.`, bom: false }
  if (achado.tipo === 'vida') return achado.quantidade > 0
    ? { curto: `+${achado.quantidade} Vida`, frase: `Ataduras limpas recuperam ${achado.quantidade} de Vida.`, bom: true }
    : { curto: 'Ataduras', frase: 'Havia ataduras limpas, mas sua Vida já está cheia.', bom: true }
  if (achado.tipo === 'folego') return achado.quantidade > 0
    ? { curto: `+${achado.quantidade} Fôlego`, frase: `Água fresca recupera ${achado.quantidade} de Fôlego.`, bom: true }
    : { curto: 'Água fresca', frase: 'Havia água fresca, mas seu Fôlego já está cheio.', bom: true }
  return { curto: 'Sucata', frase: 'Uma peça de Sucata de Dún Liath entrou na bolsa.', bom: true }
}
