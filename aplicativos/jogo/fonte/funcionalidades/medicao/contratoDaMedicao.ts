/** @file O que o jogo conta e o que o painel recebe. O jogo e o servidor leem daqui, para nunca discordarem. */

/** Só estas telas são contadas; qualquer outro nome é recusado pelo servidor. */
export const NOMES_DAS_TELAS = {
  personagens: 'Lista de personagens', criacao: 'Criação de personagem', retorno: 'Resumo da ausência',
  'personagem/visaoGeral': 'Ficha', 'personagem/atributos': 'Atributos', 'personagem/tecnicas': 'Técnicas', 'personagem/inventario': 'Bolsa',
  'personagem/prestigio': 'Prestígio', 'personagem/conquistas': 'Conquistas',
  atividades: 'Atividades', cartas: 'Cartas',
  'aventura/visaoGeral': 'Aventura', 'aventura/servico': 'Caminhos', 'aventura/masmorra': 'Masmorras', 'aventura/grupo': 'Grupo',
  'cidade/visaoGeral': 'Cidade', 'cidade/taverna': 'Taverna', 'cidade/mercado': 'Mercado', 'cidade/banco': 'Banco', 'cidade/codice': 'Códice',
  'cidade/reconstrucao': 'Reconstrução', 'cidade/pedidos': 'Pedidos',
  configuracoes: 'Configurações',
} as const
export type TelaMedida = keyof typeof NOMES_DAS_TELAS
export const ehTelaMedida = (tela: unknown): tela is TelaMedida => typeof tela === 'string' && Object.hasOwn(NOMES_DAS_TELAS, tela)

export const APARELHOS = ['celular', 'computador', 'aplicativo'] as const
export type Aparelho = (typeof APARELHOS)[number]
export const DIAS_DE_RETORNO = [1, 7, 30] as const
export type DiaDeRetorno = (typeof DIAS_DE_RETORNO)[number]
/** Passo 0: começou o tutorial. De 1 a 4: concluiu aquele passo. */
export const PASSOS_DO_TUTORIAL = [0, 1, 2, 3, 4] as const

export const INTERVALO_DO_ENVIO_EM_MS = 5 * 60 * 1000
/** Um minuto de folga: quem está jogando não some entre um envio e o próximo. */
export const VALIDADE_DO_SINAL_EM_MS = INTERVALO_DO_ENVIO_EM_MS + 60 * 1000

/** Um envio. Não leva nome, e-mail, personagem nem identificação da conta. */
export interface EnvioDaMedicao {
  /** Sorteado a cada abertura do jogo e nunca guardado no aparelho; serve só para contar quem está online. */
  visita: string
  /** Vazia quando a pessoa saiu ou escondeu o jogo. */
  tela: TelaMedida | null
  aparelho: Aparelho
  conta: boolean
  versao: string
  /** Primeiro envio desta visita. */
  chegou: boolean
  /** Primeira visita do dia neste aparelho. */
  primeiraDoDia: boolean
  /** Primeira visita de todas neste aparelho. */
  novo: boolean
  retornos: number[]
  tutorial: number[]
  /** Segundos e aberturas de cada tela desde o último envio. */
  telas: Partial<Record<TelaMedida, [segundos: number, aberturas: number]>>
  erros: Partial<Record<TelaMedida, number>>
}

/** Soma de um dia inteiro. Não existe registro por pessoa. */
export interface DiaDaMedicao {
  envios: number
  visitas: number
  pessoas: number
  novos: number
  comConta: number
  aparelhos: Record<string, number>
  versoes: Record<string, number>
  retornos: Record<string, number>
  tutorial: Record<string, number>
  telas: Record<string, [segundos: number, aberturas: number]>
  erros: Record<string, number>
}
export interface DadosDoPainel {
  /** Dia de hoje, como AAAA-MM-DD, no horário de Brasília. */
  hoje: string
  online: { total: number; telas: Record<string, number> }
  dias: Record<string, DiaDaMedicao>
  /** O limite de envios de hoje foi atingido e a contagem parou. */
  cheio: boolean
}

const DIA_EM_MS = 24 * 60 * 60 * 1000
const DIFERENCA_DE_BRASILIA_EM_MS = 3 * 60 * 60 * 1000
export const obterDia = (agora: number) => new Date(agora - DIFERENCA_DE_BRASILIA_EM_MS).toISOString().slice(0, 10)
export const somarDias = (dia: string, quantidade: number) => new Date(Date.parse(dia) + quantidade * DIA_EM_MS).toISOString().slice(0, 10)
export const contarDiasEntre = (inicio: string, fim: string) => Math.round((Date.parse(fim) - Date.parse(inicio)) / DIA_EM_MS)
