/**
 * @file Distritos e estágios da reconstrução da cidade e o prêmio de cada obra.
 * Catálogo de reconstrução. Custos e textos pertencem ao conteúdo, não ao React.
 */
import { BONUS_POR_OBRA, type DefinicaoDoDistrito, type IdDoDistrito } from '@paralaxe/dominio'

export const ESTAGIOS_DA_CIDADE = [
  { id: 0, nome: 'Cinzas da Fundação', descricao: 'A cidade resiste entre ruínas, névoa e silêncio.' },
  { id: 1, nome: 'Primeiras Chamas', descricao: 'As primeiras lanternas anunciam que a reconstrução começou.' },
  { id: 2, nome: 'Vila Desperta', descricao: 'Oficinas e comércio devolvem movimento às ruas.' },
  { id: 3, nome: 'Bastião da Esperança', descricao: 'Muralhas e praças recebem novos guardiões.' },
  { id: 4, nome: 'Cidade Reerguida', descricao: 'O povoado se ergueu como um novo refúgio.' },
] as const

export const DISTRITOS_DA_CIDADE: readonly DefinicaoDoDistrito[] = [
  { id: 'praca', nome: 'Praça Central', descricao: 'Reacenda o ponto de encontro da comunidade.' },
  { id: 'taverna', nome: 'Taverna', descricao: 'Mais luzes, abrigo e histórias ao redor do fogo.' },
  { id: 'ferreiro', nome: 'Ferreiro', descricao: 'A oficina volta a ecoar metal e esperança.' },
  { id: 'mercado', nome: 'Mercado', descricao: 'Os mercadores ocupam novamente os caminhos.' },
  { id: 'banco', nome: 'Banco', descricao: 'O depósito volta a proteger os bens da cidade.' },
  { id: 'relicario', nome: 'Relicário', descricao: 'Os símbolos esquecidos retornam às paredes.' },
  { id: 'codice', nome: 'Códice', descricao: 'Livros e manuscritos reocupam as estantes.' },
  { id: 'muralhas', nome: 'Muralhas e Portão', descricao: 'Pedra a pedra, a proteção é restaurada.' },
]

/** Texto do prêmio de uma obra. Os números vêm da regra, para tela e cálculo nunca discordarem. */
export const PREMIO_DA_OBRA: Readonly<Record<IdDoDistrito, (obras: number) => string>> = {
  praca: obras => `ofícios ${obras * BONUS_POR_OBRA.praca.reducaoDeTempoPercentual}% mais rápidos`,
  taverna: obras => `+${(obras * BONUS_POR_OBRA.taverna.segundosDeAusencia) / 60} min de trabalho com o jogo fechado`,
  ferreiro: obras => `Metalurgia e Forja ${obras * BONUS_POR_OBRA.ferreiro.reducaoDeTempoPercentual}% mais rápidas`,
  mercado: obras => `+${obras * BONUS_POR_OBRA.mercado.vendaPercentual}% de moedas nas vendas`,
  banco: obras => `+${obras * BONUS_POR_OBRA.banco.espacosNoBanco} espaços no banco`,
  relicario: obras => `+${obras * BONUS_POR_OBRA.relicario.vidaMaxima} de vida máxima`,
  codice: obras => `+${obras * BONUS_POR_OBRA.codice.precisao} de precisão`,
  muralhas: obras => `+${obras * BONUS_POR_OBRA.muralhas.defesa} de defesa`,
}
