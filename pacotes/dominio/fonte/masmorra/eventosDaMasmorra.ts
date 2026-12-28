/**
 * @file Encontros sem luta de Dún Liath (GDD §32), cada um com duas escolhas.
 * Além dos seis de base, há um para cada destino do Protetor (§26) e a Porta sem Insígnia (§30).
 * O detalhe da escolha informa risco e contexto, nunca o resultado exato. Nenhuma é a correta.
 */
import type { RecursosDeCombate } from '../combate/tiposDeCombate'
import { COMPORTAS, EVENTOS_DO_MOSTEIRO } from './eventosDoMosteiro'

export const IDS_DOS_EVENTOS = ['barricada', 'deposito', 'ferido', 'vozes', 'soldado', 'suprimentos',
  'partida-calma', 'saida-as-pressas', 'porta-sem-insignia', 'porta-reconhecida',
  'comporta-do-claustro', 'comporta-da-nave', 'livros-ao-varal', 'mesa-de-dois', 'marca-da-cheia'] as const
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
  /** Sorteia uma peça do lugar. */
  peca?: true
  /** Como a comporta deixa a água; decide quais salas dá para alcançar. */
  agua?: NivelDaAgua
}
export interface EventoDaMasmorra {
  id: IdDoEventoDaMasmorra
  nome: string
  descricao: string
  escolhas: readonly [EscolhaDoEvento, EscolhaDoEvento]
  /** Só acontece depois dessa decisão. Os dois lados entregam o mesmo: a escolha muda a história, não o saque. */
  destinoDoProtetor?: DestinoDoProtetor
  /** Fora do sorteio comum; a geração decide quando aparece. */
  raro?: true
}
export type NivelDaAgua = 'baixa' | 'alta'
export type DestinoDoProtetor = 'morto' | 'poupado'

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
  {
    id: 'partida-calma', nome: 'Quarto Desocupado', destinoDoProtetor: 'poupado',
    descricao: 'As camas foram dobradas e o chão, varrido. Quem morava aqui teve tempo de levar o que precisava.',
    escolhas: [
      { id: 'recolher', titulo: 'Ver o que ficou', detalhe: 'Alguns potes foram deixados junto à porta.',
        relato: 'Os potes ainda servem. Alguém marcou a parede com setas que apontam para fora.', itens: [preparado(2)] },
      { id: 'descansar', titulo: 'Descansar um pouco', detalhe: 'O lugar está seco e quieto.',
        relato: 'Você se senta. Ao longe, passos leves se afastam sem pressa.', recursos: { vida: 0.15, folego: 0.3 } },
    ],
  },
  {
    id: 'saida-as-pressas', nome: 'Quarto Revirado', destinoDoProtetor: 'morto',
    descricao: 'Panelas viradas, uma cama atravessada na porta. Quem morava aqui saiu correndo.',
    escolhas: [
      { id: 'recolher', titulo: 'Ver o que ficou', detalhe: 'Há potes caídos entre as cobertas.',
        relato: 'Os potes ainda servem. Na parede, alguém riscou às pressas a figura de um humano armado.', itens: [preparado(2)] },
      { id: 'descansar', titulo: 'Descansar um pouco', detalhe: 'A cama atravessada segura a porta.',
        relato: 'Você se senta. Ao longe, alguém arrasta madeira para fechar outro corredor.', recursos: { vida: 0.15, folego: 0.3 } },
    ],
  },
  {
    id: 'porta-sem-insignia', nome: 'Porta sem Insígnia', raro: true,
    descricao: 'Todas as portas daqui trazem o selo da guarnição, menos esta. No lugar da fechadura há um entalhe redondo e vazio.',
    escolhas: [
      { id: 'examinar', titulo: 'Examinar o entalhe', detalhe: 'Do tamanho de uma moeda grande, com ranhuras.',
        relato: 'As ranhuras formam um desenho que você não conhece. A porta não cede. Sobrou metal solto na moldura.', itens: [sucata(1)] },
      { id: 'escutar', titulo: 'Encostar o ouvido', detalhe: 'Pode haver algo do outro lado.',
        relato: 'Nenhum som, só ar seco, como o de um arquivo fechado há muito tempo.', recursos: { mana: 0.15, folego: 0.15 } },
    ],
  },
  {
    id: 'porta-reconhecida', nome: 'Porta sem Insígnia', raro: true,
    descricao: 'Uma porta sem selo, com um entalhe redondo no lugar da fechadura. Agora você sabe o que encaixa ali.',
    escolhas: [
      { id: 'abrir', titulo: 'Encaixar o Lacre', detalhe: 'O Lacre do Comandante tem as mesmas ranhuras.',
        relato: 'A porta abre para os fundos do Arquivo Selado. Alguém passava por aqui sem deixar registro.', itens: [sucata(1)] },
      { id: 'escutar', titulo: 'Encostar o ouvido', detalhe: 'Ainda dá para ouvir antes de abrir.',
        relato: 'Ar seco e um virar de página. Depois, mais nada.', recursos: { mana: 0.15, folego: 0.15 } },
    ],
  },
]

export function obterEventoDaMasmorra(id: string | undefined): EventoDaMasmorra | null {
  return [...EVENTOS_DA_MASMORRA, ...COMPORTAS, ...EVENTOS_DO_MOSTEIRO].find(evento => evento.id === id) ?? null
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
