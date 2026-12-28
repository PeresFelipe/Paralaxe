/**
 * @file O que a fortaleza mostra nas visitas seguintes a Matar ou Poupar o Protetor (GDD §26).
 * Só muda o que se vê. Salas, riscos e saques são os mesmos, e nenhum texto diz qual escolha era a certa.
 */
import type { DestinoDoProtetor } from './eventosDaMasmorra'
import type { DefinicaoDeSalaDaMasmorra } from './tiposDaMasmorra'

const DESCRICOES: Readonly<Record<string, Readonly<Record<DestinoDoProtetor, string>>>> = {
  'sala.alojamentos': {
    poupado: 'As camas foram empilhadas num canto. Quem dormia aqui saiu com calma e deixou um só vigia.',
    morto: 'Camas viradas tapam as janelas. Alguém ainda dorme aqui, mas já não confia no portão.',
  },
  'sala.depositos': {
    poupado: 'As prateleiras estão vazias e limpas. O que servia foi levado, e uma seta riscada mostra a saída.',
    morto: 'Sacos rasgados e grão pelo chão. O depósito foi esvaziado às pressas, em mais de uma noite.',
  },
  'sala.protetor': {
    poupado: 'O abrigo está vazio. O cobertor foi dobrado sobre a pedra, e dois pares de pegadas seguem juntos para fora.',
    morto: 'O abrigo está vazio. O cobertor ficou onde caiu, e só pegadas pequenas seguem para o escuro.',
  },
  'sala.inferior-salao': {
    poupado: 'Trouxas amarradas esperam junto à parede. A mudança de quem mora aqui está quase no fim.',
    morto: 'Mesas e portas arrancadas formam uma barreira nova. Ela aponta para o portão por onde você entrou.',
  },
  'sala.passagem': {
    poupado: 'Marcas de giz numeram as pedras do corredor, para ninguém se perder na saída.',
    morto: 'Riscos recentes cobrem a pedra. Contam os dias, ou quem falta.',
  },
}

export function contarDestinoNasSalas(salas: readonly DefinicaoDeSalaDaMasmorra[], destino: DestinoDoProtetor | null): DefinicaoDeSalaDaMasmorra[] {
  return salas.map(sala => {
    const descricao = destino && DESCRICOES[sala.id]?.[destino]
    return descricao ? { ...sala, descricao, ...(sala.id === 'sala.protetor' ? { desocupada: true as const } : {}) } : sala
  })
}
