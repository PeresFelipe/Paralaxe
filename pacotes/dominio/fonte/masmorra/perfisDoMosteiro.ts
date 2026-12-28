/**
 * @file Técnicas que os inimigos de Cill Bháite ganham a cada dificuldade.
 * Seguem a mesma regra de Dún Liath: cada dificuldade soma as técnicas das anteriores.
 */
import type { DefinicaoDeHabilidadeDoInimigo } from '../combate/tiposDeCombate'

type Reforcos = Readonly<Record<string, readonly DefinicaoDeHabilidadeDoInimigo[]>>

export const REFORCOS_NORMAL_DO_MOSTEIRO: Reforcos = {
  'inimigo.baite': [{ id: 'inimigo.baite.ressaca', nome: 'Ressaca', segundosDeRecarga: 11, multiplicadorDeDano: 1.1, tipoDeDano: 'gelo',
    aplicacoesDeEfeito: [{ situacao: 'congelamento', acumulo: 40 }] }],
  'inimigo.siocan': [{ id: 'inimigo.siocan.casca-de-gelo', nome: 'Casca de Gelo', segundosDeRecarga: 12,
    multiplicadorDoDanoRecebidoPeloProprio: 0.6, duracaoDoEfeitoProprioEmSegundos: 4 }],
  'inimigo.eascann': [{ id: 'inimigo.eascann.agua-turva', nome: 'Água Turva', segundosDeRecarga: 10, multiplicadorDeDano: 0.8,
    multiplicadorDoProximoIntervalo: 0.6, aplicacoesDeEfeito: [{ situacao: 'veneno', acumulo: 40 }] }],
  'inimigo.maor': [{ id: 'inimigo.maor.comporta-fechada', nome: 'Comporta Fechada', segundosDeRecarga: 13,
    multiplicadorDoDanoRecebidoPeloProprio: 0.55, duracaoDoEfeitoProprioEmSegundos: 4 }],
  'inimigo.clogaire-fase1': [{ id: 'inimigo.clogaire.contratempo', nome: 'Contratempo', segundosDeRecarga: 12, multiplicadorDeDano: 1.3,
    segundosDeAvisoDeAtaque: 0.9, interrompivel: true, aplicacoesDeEfeito: [{ situacao: 'atordoamento', acumulo: 30 }] }],
  'inimigo.clogaire-fase2': [{ id: 'inimigo.clogaire.agua-do-sino', nome: 'Água do Sino', segundosDeRecarga: 11, multiplicadorDeDano: 1,
    tipoDeDano: 'gelo', aplicacoesDeEfeito: [{ situacao: 'congelamento', acumulo: 55 }] }],
}

export const REFORCOS_DIFICIL_DO_MOSTEIRO: Reforcos = {
  'inimigo.baite': [{ id: 'inimigo.baite.ancora', nome: 'Peso da Âncora', segundosDeRecarga: 12, multiplicadorDeDano: 1.8, tipoDeDano: 'impacto',
    segundosDeAvisoDeAtaque: 1.6, interrompivel: true, aplicacoesDeEfeito: [{ situacao: 'atordoamento', acumulo: 60 }] }],
  'inimigo.siocan': [{ id: 'inimigo.siocan.geada-longa', nome: 'Geada Longa', segundosDeRecarga: 11, multiplicadorDeDano: 1.2, tipoDeDano: 'gelo',
    aplicacoesDeEfeito: [{ situacao: 'congelamento', acumulo: 70 }] }],
  'inimigo.eascann': [{ id: 'inimigo.eascann.dentes-fundos', nome: 'Dentes Fundos', segundosDeRecarga: 9, multiplicadorDeDano: 1.3,
    aplicacoesDeEfeito: [{ situacao: 'sangramento', acumulo: 55 }] }],
  'inimigo.maor': [{ id: 'inimigo.maor.tranco', nome: 'Tranco da Corrente', segundosDeRecarga: 12, multiplicadorDeDano: 1.8, tipoDeDano: 'impacto',
    segundosDeAvisoDeAtaque: 1.5, interrompivel: true, aplicacoesDeEfeito: [{ situacao: 'atordoamento', acumulo: 60 }] }],
  'inimigo.clogaire-fase1': [{ id: 'inimigo.clogaire.silencio', nome: 'Silêncio', segundosDeRecarga: 14,
    multiplicadorDoDanoRecebidoPeloProprio: 0.5, duracaoDoEfeitoProprioEmSegundos: 4 }],
  'inimigo.clogaire-fase2': [{ id: 'inimigo.clogaire.dobre-duplo', nome: 'Dobre Duplo', segundosDeRecarga: 10, multiplicadorDeDano: 1.3,
    segundosDeAvisoDeAtaque: 1, interrompivel: true, multiplicadorDoProximoIntervalo: 0.4 }],
}

export const REFORCOS_IMPOSSIVEL_DO_MOSTEIRO: Reforcos = {
  'inimigo.baite': [{ id: 'inimigo.baite.puxar', nome: 'Puxar para o Fundo', segundosDeRecarga: 9, multiplicadorDeDano: 1.4,
    multiplicadorDoProximoIntervalo: 0.6, aplicacoesDeEfeito: [{ situacao: 'congelamento', acumulo: 50 }] }],
  'inimigo.siocan': [{ id: 'inimigo.siocan.estilhacar', nome: 'Estilhaçar', segundosDeRecarga: 13, multiplicadorDeDano: 2, tipoDeDano: 'gelo',
    segundosDeAvisoDeAtaque: 1.8, interrompivel: true, aplicacoesDeEfeito: [{ situacao: 'sangramento', acumulo: 80 }] }],
  'inimigo.eascann': [{ id: 'inimigo.eascann.nevoa-verde', nome: 'Névoa Verde', segundosDeRecarga: 12, multiplicadorDeDano: 1,
    aplicacoesDeEfeito: [{ situacao: 'veneno', acumulo: 100 }] }],
  'inimigo.maor': [{ id: 'inimigo.maor.nada-passa', nome: 'Nada Passa', segundosDeRecarga: 14,
    multiplicadorDoDanoRecebidoPeloProprio: 0.4, duracaoDoEfeitoProprioEmSegundos: 5 }],
  'inimigo.clogaire-fase1': [{ id: 'inimigo.clogaire.dobre-de-finados', nome: 'Dobre de Finados', segundosDeRecarga: 12, multiplicadorDeDano: 2.1,
    segundosDeAvisoDeAtaque: 2.2, interrompivel: true, vulnerabilidadeApos: { multiplicadorDoDanoRecebido: 1.35, duracaoEmSegundos: 3 } }],
  'inimigo.clogaire-fase2': [{ id: 'inimigo.clogaire.ultima-badalada', nome: 'Última Badalada', segundosDeRecarga: 7, multiplicadorDeDano: 1.8,
    ativarQuandoVidaAte: 0.2, multiplicadorDoProximoIntervalo: 0.55, aplicacoesDeEfeito: [{ situacao: 'atordoamento', acumulo: 40 }] }],
}
