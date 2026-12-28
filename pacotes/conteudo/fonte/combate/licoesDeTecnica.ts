/**
 * @file Técnicas ensinadas na cidade: oito que nenhuma classe recebe e as lições de todas (GDD §§3, 4, 18 e 19).
 * Qualquer classe aprende qualquer uma quando tem o nível, os atributos e as moedas. As exigências pedem
 * um pouco mais do que a classe dona da técnica tem no começo, para que misturar caminhos seja uma escolha.
 */
import type { DefinicaoDeHabilidadeDeCombate, LicaoDeTecnica } from '@paralaxe/dominio'

/** O acúmulo pede dois acertos seguidos: a situação vem de insistir na técnica, não de um golpe só. */
export const TECNICAS_DAS_LICOES = [
  {
    id: 'habilidade.corte-profundo', nome: 'Corte Profundo', perfil: 'agressivo', segundosDeRecarga: 6, recurso: 'folego', custoDeRecurso: 22,
    dano: { tipo: 'arma-multiplicador', multiplicador: 1.15, tipoDeDano: 'corte' },
    aplicacoesDeEfeito: [{ situacao: 'sangramento', acumulo: 72 }],
  },
  {
    id: 'habilidade.golpe-envenenado', nome: 'Golpe Envenenado', perfil: 'agressivo', segundosDeRecarga: 6, recurso: 'folego', custoDeRecurso: 20,
    dano: { tipo: 'arma-multiplicador', multiplicador: 1.05, tipoDeDano: 'perfuracao' },
    aplicacoesDeEfeito: [{ situacao: 'veneno', acumulo: 72 }],
  },
  {
    id: 'habilidade.pancada-surda', nome: 'Pancada Surda', perfil: 'agressivo', segundosDeRecarga: 7, recurso: 'folego', custoDeRecurso: 28, podeInterromper: true,
    dano: { tipo: 'arma-multiplicador', multiplicador: 1.2, tipoDeDano: 'impacto' },
    aplicacoesDeEfeito: [{ situacao: 'atordoamento', acumulo: 80 }],
  },
  {
    id: 'habilidade.lanca-de-fogo', nome: 'Lança de Fogo', perfil: 'agressivo', segundosDeRecarga: 6, recurso: 'mana', custoDeRecurso: 24,
    dano: { tipo: 'base-escalonamento', poderBase: 34, tipoDeDano: 'fogo', escalonamento: { inteligencia: 'A' } },
    aplicacoesDeEfeito: [{ situacao: 'queimadura', acumulo: 72 }],
  },
  {
    id: 'habilidade.sopro-de-geada', nome: 'Sopro de Geada', perfil: 'agressivo', segundosDeRecarga: 6, recurso: 'mana', custoDeRecurso: 22,
    dano: { tipo: 'base-escalonamento', poderBase: 28, tipoDeDano: 'gelo', escalonamento: { inteligencia: 'A' } },
    aplicacoesDeEfeito: [{ situacao: 'congelamento', acumulo: 72 }],
  },
  {
    id: 'habilidade.clarao-sagrado', nome: 'Clarão Sagrado', perfil: 'agressivo', segundosDeRecarga: 6, recurso: 'mana', custoDeRecurso: 26, podeInterromper: true,
    dano: { tipo: 'base-escalonamento', poderBase: 32, tipoDeDano: 'sagrado', escalonamento: { fe: 'S' } },
  },
  {
    id: 'habilidade.lamina-em-chamas', nome: 'Lâmina em Chamas', perfil: 'agressivo', segundosDeRecarga: 6, recurso: 'mana', custoDeRecurso: 18,
    dano: { tipo: 'arma-multiplicador', multiplicador: 1.4, tipoDeDano: 'fogo' },
    aplicacoesDeEfeito: [{ situacao: 'queimadura', acumulo: 60 }],
  },
  {
    id: 'habilidade.respiro-da-mente', nome: 'Respiro da Mente', perfil: 'defensivo', segundosDeRecarga: 12, restaurar: { mana: 40 },
    condicaoPadrao: { recurso: 'mana', porcentagem: 40 },
  },
] as const satisfies readonly DefinicaoDeHabilidadeDeCombate[]

/** Em ordem de nível. A Guarda Instintiva fica de fora: ela é a memória da primeira vitória em Dún Liath. */
export const LICOES_DE_TECNICA: readonly LicaoDeTecnica[] = [
  { idDaTecnica: 'habilidade.forca-golpe', nivel: 5, atributos: { forca: 9 }, preco: 60 },
  { idDaTecnica: 'habilidade.preciso-disparo', nivel: 5, atributos: { destreza: 11 }, preco: 60 },
  { idDaTecnica: 'habilidade.oportuno-golpe', nivel: 5, atributos: { destreza: 11 }, preco: 60 },
  { idDaTecnica: 'habilidade.arcano-faisca', nivel: 5, atributos: { inteligencia: 8 }, preco: 60 },
  { idDaTecnica: 'habilidade.fe-barreira', nivel: 5, atributos: { fe: 8 }, preco: 60 },
  { idDaTecnica: 'habilidade.respiro-da-mente', nivel: 8, atributos: { mente: 8 }, preco: 90 },
  { idDaTecnica: 'habilidade.corte-profundo', nivel: 10, atributos: { forca: 13 }, preco: 120 },
  { idDaTecnica: 'habilidade.golpe-envenenado', nivel: 10, atributos: { destreza: 14 }, preco: 120 },
  { idDaTecnica: 'habilidade.lanca-de-fogo', nivel: 10, atributos: { inteligencia: 14 }, preco: 120 },
  { idDaTecnica: 'habilidade.clarao-sagrado', nivel: 10, atributos: { fe: 14 }, preco: 120 },
  { idDaTecnica: 'habilidade.arcano-pulso', nivel: 12, atributos: { inteligencia: 14 }, preco: 160 },
  { idDaTecnica: 'habilidade.restauradora-prece', nivel: 12, atributos: { fe: 14 }, preco: 160 },
  { idDaTecnica: 'habilidade.abertura', nivel: 14, atributos: { forca: 10, destreza: 10 }, preco: 180 },
  { idDaTecnica: 'habilidade.sopro-de-geada', nivel: 16, atributos: { inteligencia: 18 }, preco: 200 },
  { idDaTecnica: 'habilidade.pancada-surda', nivel: 16, atributos: { forca: 18 }, preco: 200 },
  { idDaTecnica: 'habilidade.lamina-em-chamas', nivel: 18, atributos: { forca: 12, inteligencia: 12 }, preco: 240 },
]

export const obterLicaoDeTecnica = (idDaTecnica: string) => LICOES_DE_TECNICA.find(licao => licao.idDaTecnica === idDaTecnica) ?? null
