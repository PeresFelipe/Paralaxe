/**
 * @file Inimigos de Cill Bháite na dificuldade Fácil: afogados, geada e enguia, o guarda das comportas e o Sineiro.
 * O sino do chefe avisa os golpes; na segunda fase as badaladas vêm mais juntas.
 */
import type { DefinicaoDeInimigo } from '@paralaxe/dominio'

export const INIMIGOS_DO_MOSTEIRO = [
  {
    id: 'inimigo.baite', nome: 'Báite', nivelDeCombate: 8, vidaMaxima: 185, defesa: 16, evasao: 96, precisao: 112, poder: 17,
    intervaloDeAcaoEmSegundos: 2.3, tipoDeDanoBasico: 'impacto', resistenciasADano: { perfuracao: 'resistente', fogo: 'fraco' },
    habilidades: [
      { id: 'inimigo.baite.abraco', nome: 'Abraço Afogado', segundosDeRecarga: 7, multiplicadorDeDano: 1.45, segundosDeAvisoDeAtaque: 1.2, interrompivel: true, aplicacoesDeEfeito: [{ situacao: 'congelamento', acumulo: 40 }] },
      { id: 'inimigo.baite.lodo', nome: 'Punhado de Lodo', segundosDeRecarga: 9, atrasoInicialEmSegundos: 3, multiplicadorDeDano: 0.7, multiplicadorDoProximoIntervalo: 0.6 },
    ],
    recompensaDeXp: 32,
  },
  {
    id: 'inimigo.siocan', nome: 'Siocán', nivelDeCombate: 8, vidaMaxima: 146, defesa: 13, evasao: 108, precisao: 114, poder: 16,
    intervaloDeAcaoEmSegundos: 1.9, tipoDeDanoBasico: 'gelo', resistenciasADano: { gelo: 'muito-resistente', fogo: 'fraco', impacto: 'fraco' },
    habilidades: [
      { id: 'inimigo.siocan.sopro', nome: 'Sopro de Geada', segundosDeRecarga: 6, multiplicadorDeDano: 1.15, tipoDeDano: 'gelo', aplicacoesDeEfeito: [{ situacao: 'congelamento', acumulo: 60 }] },
      { id: 'inimigo.siocan.lasca', nome: 'Lasca de Gelo', segundosDeRecarga: 8, atrasoInicialEmSegundos: 2, multiplicadorDeDano: 1.35, tipoDeDano: 'gelo' },
    ],
    recompensaDeXp: 32,
  },
  {
    id: 'inimigo.eascann', nome: 'Eascann', nivelDeCombate: 8, vidaMaxima: 155, defesa: 11, evasao: 112, precisao: 116, poder: 16,
    intervaloDeAcaoEmSegundos: 1.75, tipoDeDanoBasico: 'perfuracao', resistenciasADano: { corte: 'fraco' }, resistenciasAEfeitos: { veneno: 'imune' },
    habilidades: [
      { id: 'inimigo.eascann.mordida', nome: 'Mordida Turva', segundosDeRecarga: 6, multiplicadorDeDano: 1.1, aplicacoesDeEfeito: [{ situacao: 'veneno', acumulo: 55 }] },
      { id: 'inimigo.eascann.bote', nome: 'Bote', segundosDeRecarga: 9, atrasoInicialEmSegundos: 4, multiplicadorDeDano: 1.55, segundosDeAvisoDeAtaque: 0.9, interrompivel: true },
    ],
    recompensaDeXp: 32,
  },
  {
    id: 'inimigo.maor', nome: 'Maor das Comportas', nivelDeCombate: 10, vidaMaxima: 375, defesa: 34, evasao: 94, precisao: 114, poder: 20,
    intervaloDeAcaoEmSegundos: 2.6, tipoDeDanoBasico: 'impacto', resistenciasADano: { corte: 'resistente' }, resistenciasAEfeitos: { atordoamento: 'resistente' },
    habilidades: [
      { id: 'inimigo.maor.corrente', nome: 'Volta da Corrente', segundosDeRecarga: 6, multiplicadorDeDano: 1.25 },
      { id: 'inimigo.maor.firmar', nome: 'Firmar a Comporta', segundosDeRecarga: 10, multiplicadorDoDanoRecebidoPeloProprio: 0.6, duracaoDoEfeitoProprioEmSegundos: 3.5 },
      { id: 'inimigo.maor.enxurrada', nome: 'Abrir a Enxurrada', segundosDeRecarga: 13, atrasoInicialEmSegundos: 5, multiplicadorDeDano: 1.9, tipoDeDano: 'gelo', segundosDeAvisoDeAtaque: 2, interrompivel: true,
        aplicacoesDeEfeito: [{ situacao: 'congelamento', acumulo: 70 }], vulnerabilidadeApos: { multiplicadorDoDanoRecebido: 1.25, duracaoEmSegundos: 2.5 } },
    ],
    recompensaDeXp: 100,
  },
  {
    id: 'inimigo.clogaire-fase1', nome: 'An Clogaire — O Sineiro', nivelDeCombate: 12, vidaMaxima: 370, defesa: 38, evasao: 94, precisao: 116, poder: 21,
    intervaloDeAcaoEmSegundos: 2.8, tipoDeDanoBasico: 'impacto', resistenciasAEfeitos: { atordoamento: 'muito-resistente', veneno: 'resistente' }, ehChefe: true,
    habilidades: [
      { id: 'inimigo.clogaire.badalada', nome: 'Badalada', segundosDeRecarga: 8, atrasoInicialEmSegundos: 3, multiplicadorDeDano: 1.8, tipoDeDano: 'impacto', segundosDeAvisoDeAtaque: 1.8, interrompivel: true,
        aplicacoesDeEfeito: [{ situacao: 'atordoamento', acumulo: 35 }], vulnerabilidadeApos: { multiplicadorDoDanoRecebido: 1.2, duracaoEmSegundos: 2 } },
      { id: 'inimigo.clogaire.corda', nome: 'Puxão da Corda', segundosDeRecarga: 6, multiplicadorDeDano: 1.05 },
      { id: 'inimigo.clogaire.dentro-do-sino', nome: 'Dentro do Sino', segundosDeRecarga: 11, multiplicadorDoDanoRecebidoPeloProprio: 0.55, duracaoDoEfeitoProprioEmSegundos: 3 },
    ],
    recompensaDeXp: 0,
  },
  {
    id: 'inimigo.clogaire-fase2', nome: 'An Clogaire — Dobre sem Fim', nivelDeCombate: 12, vidaMaxima: 310, defesa: 28, evasao: 94, precisao: 118, poder: 21,
    intervaloDeAcaoEmSegundos: 2.1, tipoDeDanoBasico: 'impacto', resistenciasAEfeitos: { atordoamento: 'muito-resistente', veneno: 'resistente' }, ehChefe: true,
    habilidades: [
      { id: 'inimigo.clogaire.badalada-rapida', nome: 'Badalada Curta', segundosDeRecarga: 5, multiplicadorDeDano: 1.25, segundosDeAvisoDeAtaque: 0.8, interrompivel: true },
      { id: 'inimigo.clogaire.dobre', nome: 'Dobre sem Fim', segundosDeRecarga: 13, atrasoInicialEmSegundos: 6, multiplicadorDeDano: 2.2, tipoDeDano: 'impacto', segundosDeAvisoDeAtaque: 2.4, interrompivel: false,
        aplicacoesDeEfeito: [{ situacao: 'atordoamento', acumulo: 60 }], vulnerabilidadeApos: { multiplicadorDoDanoRecebido: 1.3, duracaoEmSegundos: 3 } },
    ],
    recompensaDeXp: 200,
  },
] as const satisfies readonly DefinicaoDeInimigo[]
