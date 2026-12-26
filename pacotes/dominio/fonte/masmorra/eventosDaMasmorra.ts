/**
 * @file Seis encontros sem luta de Dún Liath (GDD §32), cada um com duas escolhas.
 * O detalhe da escolha informa risco e contexto, nunca o resultado exato. Nenhuma é a correta.
 */
import type { RecursosDeCombate } from '../combate/tiposDeCombate'

export const IDS_DOS_EVENTOS = ['barricada', 'deposito', 'ferido', 'vozes', 'soldado', 'suprimentos'] as const
export type IdDoEventoDaMasmorra = (typeof IDS_DOS_EVENTOS)[number]

export interface EscolhaDoEvento {
  id: string
  titulo: string
  detalhe: string
  /** O que aconteceu, contado depois da escolha. */
  relato: string
  /** Frações do máximo de cada recurso; negativas custam. A Vida nunca é gasta. */
  recursos?: Partial<Record<'vida' | 'mana' | 'folego', number>>
  itens?: ReadonlyArray<{ idDaDefinicao: string; quantidade: number }>
  /** Sorteia uma peça da antiga guarnição. */
  peca?: true
}
export interface EventoDaMasmorra {
  id: IdDoEventoDaMasmorra
  nome: string
  descricao: string
  escolhas: readonly [EscolhaDoEvento, EscolhaDoEvento]
}

const sucata = (quantidade: number) => ({ idDaDefinicao: 'item.dun-liath.sucata', quantidade })
const preparado = (quantidade: number) => ({ idDaDefinicao: 'item.consumivel.campo-preparacao', quantidade })

export const EVENTOS_DA_MASMORRA: readonly EventoDaMasmorra[] = [
  {
    id: 'barricada', nome: 'Barricada Abandonada',
    descricao: 'Vigas e móveis velhos fecham a passagem. Ninguém cuida disto há muito tempo.',
    escolhas: [
      { id: 'forcar', titulo: 'Forçar passagem', detalhe: 'Cansativo. Há ferragens boas no meio da madeira.',
        relato: 'Você derruba a barricada e aproveita as ferragens.', recursos: { folego: -0.4 }, itens: [sucata(3)] },
      { id: 'contornar', titulo: 'Procurar outro acesso', detalhe: 'Mais longo, porém tranquilo.',
        relato: 'O desvio é calmo e você recupera as forças.', recursos: { vida: 0.1, folego: 0.2 } },
    ],
  },
  {
    id: 'deposito', nome: 'Depósito Esquecido',
    descricao: 'Um antigo depósito humano. O teto range: só dá tempo de abrir uma pilha de caixas.',
    escolhas: [
      { id: 'armas', titulo: 'Abrir as caixas compridas', detalhe: 'Do tamanho certo para guardar equipamento.',
        relato: 'Entre a palha havia uma peça da guarnição.', peca: true },
      { id: 'mantimentos', titulo: 'Abrir as caixas lacradas', detalhe: 'O lacre de cera manteve a umidade fora.',
        relato: 'Os preparados ainda estão bons.', itens: [preparado(3)] },
    ],
  },
  {
    id: 'ferido', nome: 'Ferido Ausente',
    descricao: 'Curativos usados, uma bacia de água e um cobertor ainda morno. Alguém estava sendo tratado aqui.',
    escolhas: [
      { id: 'tratar', titulo: 'Usar os curativos', detalhe: 'Quem estava aqui pode precisar deles.',
        relato: 'Você limpa as feridas e sai sem fazer barulho.', recursos: { vida: 0.25 } },
      { id: 'rastros', titulo: 'Seguir os rastros', detalhe: 'As marcas arrastadas seguem para o escuro.',
        relato: 'Os rastros somem num vão. Um embrulho ficou para trás.', itens: [preparado(1), sucata(1)] },
    ],
  },
  {
    id: 'vozes', nome: 'Vozes Atrás da Parede',
    descricao: 'Vozes baixas passam pelas pedras. Alguém mora do outro lado, onde não há porta.',
    escolhas: [
      { id: 'escutar', titulo: 'Escutar em silêncio', detalhe: 'Parar um pouco e ouvir.',
        relato: 'Falam de comida, de frio e de uma criança que não dorme. A pausa acalma você.', recursos: { mana: 0.35, folego: 0.35 } },
      { id: 'bater', titulo: 'Bater na parede', detalhe: 'Eles vão saber que você está aqui.',
        relato: 'As vozes param. Depois de um tempo, um frasco aparece por uma fresta.', itens: [preparado(2)] },
    ],
  },
  {
    id: 'soldado', nome: 'Soldado Antigo',
    descricao: 'Um soldado humano descansa contra a parede. A armadura é muito anterior a quem vive aqui hoje.',
    escolhas: [
      { id: 'recolher', titulo: 'Recolher o equipamento', detalhe: 'A ferrugem comeu quase tudo.',
        relato: 'Pouca coisa resiste ao toque, mas o metal ainda serve.', itens: [sucata(2)] },
      { id: 'respeitar', titulo: 'Deixá-lo descansar', detalhe: 'Fechar o visor e seguir.',
        relato: 'Você fecha o visor. O silêncio pesa menos do que antes.', recursos: { vida: 0.1, mana: 0.3 } },
    ],
  },
  {
    id: 'suprimentos', nome: 'Suprimentos da Comunidade',
    descricao: 'Potes, ervas e ataduras contados com cuidado. São de quem mora na fortaleza.',
    escolhas: [
      { id: 'levar', titulo: 'Levar', detalhe: 'Você ainda tem um longo caminho.',
        relato: 'Você guarda o que cabe na bolsa.', itens: [preparado(4)] },
      { id: 'deixar', titulo: 'Deixar', detalhe: 'Eles contam com isto.',
        relato: 'Ao sair, você nota uma cuia de água limpa deixada no caminho.', recursos: { vida: 0.15, folego: 0.3 } },
    ],
  },
]

export function obterEventoDaMasmorra(id: string | undefined): EventoDaMasmorra | null {
  return EVENTOS_DA_MASMORRA.find(evento => evento.id === id) ?? null
}

const somar = (atual: number, maximo: number, fracao = 0) => Math.max(0, Math.min(maximo, atual + Math.round(maximo * fracao)))

export function aplicarRecursosDaEscolha(recursos: RecursosDeCombate, escolha: EscolhaDoEvento): RecursosDeCombate {
  return {
    ...recursos,
    vida: somar(recursos.vida, recursos.vidaMaxima, escolha.recursos?.vida),
    mana: somar(recursos.mana, recursos.manaMaxima, escolha.recursos?.mana),
    folego: somar(recursos.folego, recursos.folegoMaximo, escolha.recursos?.folego),
  }
}
