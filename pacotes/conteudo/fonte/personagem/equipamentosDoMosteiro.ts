/** @file Peças de Cill Bháite: o traje dos copistas, as armas da maré e as recompensas únicas. */
import type { DefinicaoDeEquipamento } from '@paralaxe/dominio'

const defesa = (valor: number) => ({ tipo: 'defesa' as const, valor })
const ataque = (valor: number) => ({ tipo: 'ataque' as const, valor })
const gelo = [{ situacao: 'congelamento', acumulo: 12 }] as const

export const EQUIPAMENTOS_DO_MOSTEIRO = [
  { id: 'armadura.copista-capuz', nome: 'Capuz do Copista', espaco: 'cabeca', estatisticaPrincipal: defesa(10), bonusDeRecursos: { manaMaxima: 6 } },
  { id: 'armadura.copista-luvas', nome: 'Luvas do Copista', espaco: 'luvas', estatisticaPrincipal: defesa(10), bonusDeRecursos: { folegoMaximo: 4 } },
  { id: 'armadura.copista-calcas', nome: 'Calças do Copista', espaco: 'pernas', estatisticaPrincipal: defesa(13), bonusDeRecursos: { vidaMaxima: 6 } },
  { id: 'armadura.copista-botas', nome: 'Botas do Copista', espaco: 'botas', estatisticaPrincipal: defesa(10), bonusDeRecursos: { folegoMaximo: 4 } },
  { id: 'armadura.copista-habito', nome: 'Hábito do Copista', espaco: 'peitoral', estatisticaPrincipal: defesa(24), bonusDeRecursos: { vidaMaxima: 10, manaMaxima: 10 } },
  { id: 'arma.mare-espada', nome: 'Espada da Maré', espaco: 'maoPrincipal', estatisticaPrincipal: ataque(21), combateDaArma: { tipoDeDano: 'corte', intervaloDeAcaoEmSegundos: 2.1, escalonamento: { forca: 'B', destreza: 'C' }, aplicacoesDeEfeito: gelo } },
  { id: 'arma.mare-arco', nome: 'Arco da Maré', espaco: 'maoPrincipal', estatisticaPrincipal: ataque(24), combateDaArma: { tipoDeDano: 'perfuracao', intervaloDeAcaoEmSegundos: 2.25, escalonamento: { forca: 'D', destreza: 'A' }, aplicacoesDeEfeito: gelo } },
  { id: 'arma.mare-cajado', nome: 'Cajado da Maré', espaco: 'maoPrincipal', estatisticaPrincipal: ataque(26), combateDaArma: { tipoDeDano: 'gelo', intervaloDeAcaoEmSegundos: 2.4, escalonamento: { inteligencia: 'B' }, aplicacoesDeEfeito: gelo } },
  { id: 'arma.mare-maca', nome: 'Maça do Sineiro', espaco: 'maoPrincipal', estatisticaPrincipal: ataque(26), combateDaArma: { tipoDeDano: 'impacto', intervaloDeAcaoEmSegundos: 2.4, escalonamento: { forca: 'D', fe: 'B' }, aplicacoesDeEfeito: [{ situacao: 'atordoamento', acumulo: 10 }] } },
  { id: 'arma.mare-adaga', nome: 'Adaga da Enguia', espaco: 'maoPrincipal', estatisticaPrincipal: ataque(14), combateDaArma: { tipoDeDano: 'perfuracao', intervaloDeAcaoEmSegundos: 1.45, escalonamento: { forca: 'D', destreza: 'B' }, aplicacoesDeEfeito: [{ situacao: 'veneno', acumulo: 12 }] } },
  { id: 'arma.mare-lanca', nome: 'Lança da Maré', espaco: 'maoPrincipal', estatisticaPrincipal: ataque(21), combateDaArma: { tipoDeDano: 'perfuracao', intervaloDeAcaoEmSegundos: 2.15, escalonamento: { forca: 'B', destreza: 'B' }, aplicacoesDeEfeito: gelo } },
  { id: 'mosteiro.anel-da-mare', nome: 'Anel da Maré', espaco: 'anel1', bonusDeRecursos: { vidaMaxima: 24, manaMaxima: 18, folegoMaximo: 18 } },
  { id: 'escudo.da-comporta', nome: 'Escudo da Comporta', espaco: 'maoSecundaria', estatisticaPrincipal: defesa(22), bonusDeRecursos: { vidaMaxima: 20 } },
  { id: 'reliquia.sino-mudo', nome: 'Sino Mudo', espaco: 'amuleto', efeitoUnico: 'eco-do-sino' },
] as const satisfies readonly DefinicaoDeEquipamento[]
