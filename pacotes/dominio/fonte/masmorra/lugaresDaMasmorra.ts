/**
 * @file O que muda de uma masmorra para outra: chefe, espólios, peças de cada inimigo e prêmio da primeira vitória.
 * As regras da expedição são as mesmas; quem precisa saber o lugar pergunta aqui.
 */
import type { RaridadeDoEquipamento } from '../personagem/equipamento'
import type { DificuldadeDaMasmorra, EstadoDeProgressoDaMasmorra, PilhaDaExpedicao } from './tiposDaMasmorra'

export const IDS_DOS_LUGARES = ['dun-liath', 'cill-bhaite'] as const
export type IdDoLugar = (typeof IDS_DOS_LUGARES)[number]

/** Peças que podem sair de um inimigo e as faixas de raridade da sala. */
export interface SaqueDaMasmorra {
  itens?: readonly PilhaDaExpedicao[]
  peca?: { chance: number; ids: readonly string[]; comum: number; incomum: number }
}
export interface PremioUnico { idDaDefinicao: string; equipamento?: { raridade: RaridadeDoEquipamento; idsDosAfixos: string[] } }

export interface LugarDaMasmorra {
  id: IdDoLugar
  nome: string
  /** Espólio comum de buscas, eventos e salas secretas. */
  idDaSucata: string
  idDoPortaoDoChefe: string
  chefe: {
    idDaSala: string
    nome: string
    fases: readonly [string, string]
    transicao: string
    /** Experiência fixa da luta; sem ela, vale a da segunda fase na dificuldade. */
    xp?: number
  }
  /** Escalas de Vida, Defesa, Poder, nível e experiência dos inimigos. */
  escalas: Readonly<Record<DificuldadeDaMasmorra, number>>
  pecasDosEventos: readonly string[]
  saques: Readonly<Record<string, SaqueDaMasmorra>>
  premios: Partial<Record<DificuldadeDaMasmorra, PremioUnico>>
}

export const DUN_LIATH: LugarDaMasmorra = {
  id: 'dun-liath', nome: 'Dún Liath', idDaSucata: 'item.dun-liath.sucata', idDoPortaoDoChefe: 'sala.chefe-portao',
  chefe: { idDaSala: 'sala.fairtheoir', nome: 'Fairtheoir', fases: ['inimigo.fairtheoir-fase1', 'inimigo.fairtheoir-fase2'],
    transicao: 'Fairtheoir chega a 45% da Vida total. Fase 2 — Desespero.', xp: 120 },
  escalas: { facil: 1, normal: 1.22, dificil: 1.7, impossivel: 3 },
  pecasDosEventos: ['armadura.guarnicao-luvas', 'armadura.guarnicao-botas', 'armadura.guarnicao-perneiras', 'arma.guarnicao-espada', 'arma.campanha-cajado', 'arma.patrulha-arco'],
  saques: {
    'inimigo.crubach': { peca: { chance: 0.35, ids: ['armadura.guarnicao-luvas', 'armadura.guarnicao-botas', 'arma.guarnicao-espada'], comum: 0.85, incomum: 0.14 } },
    'inimigo.tromghiallach': { peca: { chance: 0.45, ids: ['armadura.guarnicao-elmo', 'armadura.guarnicao-perneiras', 'arma.bastiao-maca', 'arma.campanha-cajado', 'arma.patrulha-arco'], comum: 0.8, incomum: 0.18 } },
    'inimigo.cosantoir': { itens: [{ idDaDefinicao: 'item.dun-liath.viga', quantidade: 1 }],
      peca: { chance: 0.25, ids: ['arma.vigia-lanca', 'escudo.da-passagem', 'escudo.vigia-escudo', 'armadura.guarnicao-perneiras'], comum: 0.55, incomum: 0.4 } },
    'inimigo.fairtheoir-fase1': { itens: [{ idDaDefinicao: 'item.fairtheoir-fragmento', quantidade: 1 }] },
  },
  premios: {
    dificil: { idDaDefinicao: 'escudo.ultimo-vigia', equipamento: { raridade: 'comum', idsDosAfixos: ['afixo.defesa-2'] } },
    impossivel: { idDaDefinicao: 'item.dun-liath.lacre-comandante' },
  },
}

const ARMAS_DA_MARE = ['arma.mare-espada', 'arma.mare-arco', 'arma.mare-cajado', 'arma.mare-maca', 'arma.mare-adaga', 'arma.mare-lanca'] as const
const TRAJE_DO_COPISTA = ['armadura.copista-capuz', 'armadura.copista-luvas', 'armadura.copista-calcas', 'armadura.copista-botas'] as const

export const CILL_BHAITE: LugarDaMasmorra = {
  id: 'cill-bhaite', nome: 'Cill Bháite', idDaSucata: 'item.mosteiro.bronze', idDoPortaoDoChefe: 'sala.mosteiro.escada',
  chefe: { idDaSala: 'sala.mosteiro.campanario', nome: 'O Sineiro', fases: ['inimigo.clogaire-fase1', 'inimigo.clogaire-fase2'],
    transicao: 'O sino racha. Fase 2 — Dobre sem Fim.' },
  escalas: { facil: 1, normal: 1.18, dificil: 1.4, impossivel: 1.75 },
  pecasDosEventos: TRAJE_DO_COPISTA,
  saques: {
    'inimigo.baite': { peca: { chance: 0.35, ids: ['armadura.copista-luvas', 'armadura.copista-botas', 'arma.mare-lanca', 'arma.mare-espada'], comum: 0.75, incomum: 0.23 } },
    'inimigo.siocan': { peca: { chance: 0.35, ids: ['armadura.copista-capuz', 'armadura.copista-luvas', 'arma.mare-cajado', 'arma.mare-arco'], comum: 0.75, incomum: 0.23 } },
    'inimigo.eascann': { peca: { chance: 0.35, ids: ['armadura.copista-calcas', 'armadura.copista-botas', 'arma.mare-adaga', 'arma.mare-maca'], comum: 0.75, incomum: 0.23 } },
    'inimigo.maor': { itens: [{ idDaDefinicao: 'item.mosteiro.bronze', quantidade: 3 }],
      peca: { chance: 0.5, ids: ['armadura.copista-habito', ...ARMAS_DA_MARE], comum: 0.5, incomum: 0.42 } },
    'inimigo.clogaire-fase1': { itens: [{ idDaDefinicao: 'item.clogaire-badalo', quantidade: 1 }],
      peca: { chance: 1, ids: ARMAS_DA_MARE, comum: 0.35, incomum: 0.5 } },
  },
  premios: {
    facil: { idDaDefinicao: 'armadura.copista-habito', equipamento: { raridade: 'raro', idsDosAfixos: ['afixo.vitalidade-1', 'afixo.vigor-1', 'afixo.defesa-2'] } },
    dificil: { idDaDefinicao: 'escudo.da-comporta', equipamento: { raridade: 'raro', idsDosAfixos: ['afixo.vitalidade-1', 'afixo.vigor-1', 'afixo.defesa-2'] } },
    impossivel: { idDaDefinicao: 'reliquia.sino-mudo', equipamento: { raridade: 'reliquia', idsDosAfixos: [] } },
  },
}

export const LUGARES_DAS_MASMORRAS: Readonly<Record<IdDoLugar, LugarDaMasmorra>> = { 'dun-liath': DUN_LIATH, 'cill-bhaite': CILL_BHAITE }

/** Mapas de teste e partidas antigas sem lugar conhecido contam como Dún Liath, a única masmorra que existia. */
export function obterLugarDaMasmorra(idDaDefinicaoDaMasmorra: string): LugarDaMasmorra {
  return idDaDefinicaoDaMasmorra.startsWith('masmorra.cill-bhaite.') ? CILL_BHAITE : DUN_LIATH
}
/** O lugar da expedição em curso; sem expedição, Dún Liath, de onde também sai a incursão automática. */
export const obterLugarDaExpedicao = ({ expedicaoAtiva }: Pick<EstadoDeProgressoDaMasmorra, 'expedicaoAtiva'>) => obterLugarDaMasmorra(expedicaoAtiva?.idDaDefinicaoDaMasmorra ?? '')
export function obterLugarDoInimigo(idDoInimigo: string): LugarDaMasmorra {
  return idDoInimigo in CILL_BHAITE.saques || CILL_BHAITE.chefe.fases.includes(idDoInimigo) ? CILL_BHAITE : DUN_LIATH
}
export const ehPortaoDoChefe = (idDaSala: string) => Object.values(LUGARES_DAS_MASMORRAS).some(lugar => lugar.idDoPortaoDoChefe === idDaSala)
export const ehSalaDoChefe = (idDaSala: string) => Object.values(LUGARES_DAS_MASMORRAS).some(lugar => lugar.chefe.idDaSala === idDaSala)

/** Dificuldades vencidas em um lugar. Em partidas antigas, o Fácil de Dún Liath vem do registro anterior. */
export function obterDificuldadesVencidas(estado: EstadoDeProgressoDaMasmorra, lugar: IdDoLugar = 'dun-liath'): DificuldadeDaMasmorra[] {
  if (lugar === 'cill-bhaite') return estado.dificuldadesDoMosteiro ?? []
  return [...new Set<DificuldadeDaMasmorra>([...(estado.dunLiathFacilConquistado ? ['facil' as const] : []), ...(estado.dificuldadesConcluidas ?? [])])]
}
/** O mosteiro abre depois da primeira vitória em Dún Liath. */
export const lugarEstaAberto = (estado: EstadoDeProgressoDaMasmorra, lugar: IdDoLugar) => lugar === 'dun-liath' || estado.dunLiathFacilConquistado
