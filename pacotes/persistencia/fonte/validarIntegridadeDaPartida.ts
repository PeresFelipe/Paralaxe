/** @file Validação de integridade depois da migração, sem consultar catálogos nem alterar o formato salvo. */
import { NIVEL_MAXIMO_DA_AMIZADE, MINUTOS_DE_VIDA_REAL_POR_DIA, ANIMO_MAXIMO, ANIMO_MAXIMO_POR_EXPEDICAO, SEGUNDOS_DE_TRABALHO_POR_ANIMO, ESPACOS_DAS_CARTAS, RARIDADES_DO_EQUIPAMENTO, AMPLIACOES_DE_ESPACO, CHAVES_DOS_ATRIBUTOS, ESPACOS_DE_EQUIPAMENTO, VINCULOS, MARCOS_DE_MIRA, DIFICULDADES_DE_DUN_LIATH, MODOS_DOS_PEDIDOS, PEDIDOS_POR_QUADRO } from '@paralaxe/dominio'

function falhar(caminho: string): never { throw new Error(`Partida inválida: ${caminho}.`) }
function registro(valor: unknown, caminho: string): Record<string, unknown> {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) falhar(caminho)
  return valor as Record<string, unknown>
}
function lista(valor: unknown, caminho: string): unknown[] {
  if (!Array.isArray(valor)) falhar(caminho)
  return valor
}
function texto(valor: unknown, caminho: string) {
  if (typeof valor !== 'string' || !valor.trim()) falhar(caminho)
}
/** Os catálogos são consultados por ID; nomes herdados de Object ("toString") devolveriam funções em vez de "não existe". */
function identificador(valor: unknown, caminho: string) {
  texto(valor, caminho)
  if ((valor as string) in Object.prototype) falhar(`${caminho}: identificador reservado`)
}
function natural(valor: unknown, caminho: string, minimo = 0) {
  if (typeof valor !== 'number' || !Number.isSafeInteger(valor) || valor < minimo) falhar(caminho)
}
function data(valor: unknown, caminho: string) {
  if (typeof valor !== 'string' || !Number.isFinite(Date.parse(valor))) falhar(caminho)
}
function opcao(valor: unknown, opcoes: readonly string[], caminho: string) {
  if (typeof valor !== 'string' || !opcoes.includes(valor)) falhar(caminho)
}
function booleano(valor: unknown, caminho: string) {
  if (typeof valor !== 'boolean') falhar(caminho)
}
function semente(valor: unknown, caminho: string) {
  natural(valor, caminho)
  if ((valor as number) > 0xffffffff) falhar(caminho)
}
function ids(valor: unknown, caminho: string) {
  const valores = lista(valor, caminho)
  valores.forEach(id => identificador(id, caminho))
  if (new Set(valores).size !== valores.length) falhar(`${caminho}: IDs repetidos`)
}
function pilhas(valor: unknown, caminho: string) {
  const vistos = new Set<unknown>()
  for (const item of lista(valor, caminho)) {
    const pilha = registro(item, caminho)
    identificador(pilha.idDaDefinicao, caminho)
    natural(pilha.quantidade, caminho, 1)
    if (vistos.has(pilha.idDaDefinicao)) falhar(`${caminho}: pilha repetida`)
    vistos.add(pilha.idDaDefinicao)
  }
}
function equipamentos(valor: unknown, caminho: string, vistos: Set<unknown>) {
  for (const item of lista(valor, caminho)) {
    const equipamento = registro(item, caminho)
    identificador(equipamento.idDaInstancia, caminho)
    identificador(equipamento.idDaDefinicao, caminho)
    natural(equipamento.nivelDeReforco, caminho)
    if ((equipamento.nivelDeReforco as number) > 2) falhar(`${caminho}.nivelDeReforco`)
    if (equipamento.raridade !== undefined) opcao(equipamento.raridade, RARIDADES_DO_EQUIPAMENTO, `${caminho}.raridade`)
    if (vistos.has(equipamento.idDaInstancia)) falhar(`${caminho}: instância repetida`)
    vistos.add(equipamento.idDaInstancia)
    if (equipamento.idsDosAfixos !== undefined) ids(equipamento.idsDosAfixos, caminho)
  }
}
/** Recusa números não persistíveis e referências cíclicas, inclusive em campos opcionais. */
const PROFUNDIDADE_MAXIMA_DA_PARTIDA = 256
/** Impede saves/JSON hostis ou acidentalmente aninhados de esgotar a pilha durante a validação. */
function numerosFinitos(valor: unknown, caminho: string, ancestrais = new Set<object>(), profundidade = 0) {
  if (profundidade > PROFUNDIDADE_MAXIMA_DA_PARTIDA) falhar(`${caminho}: profundidade máxima excedida`)
  if (typeof valor === 'number' && !Number.isFinite(valor)) falhar(caminho)
  if (!valor || typeof valor !== 'object') return
  if (ancestrais.has(valor)) falhar(`${caminho}: referência circular`)
  ancestrais.add(valor)
  for (const [chave, filho] of Object.entries(valor)) numerosFinitos(filho, `${caminho}.${chave}`, ancestrais, profundidade + 1)
  ancestrais.delete(valor)
}
export function validarIntegridadeDaPartida(valor: unknown): void {
  const partida = registro(valor, 'raiz')
  numerosFinitos(partida, 'raiz')
  identificador(partida.idDaPartida, 'idDaPartida')
  if (partida.depuracao !== undefined) {
    const depuracao = registro(partida.depuracao, 'depuracao')
    identificador(depuracao.idDaPartidaOriginal, 'depuracao.idDaPartidaOriginal')
    if (depuracao.idDaPartidaOriginal === partida.idDaPartida) falhar('depuracao: cópia deve ter ID próprio')
  }
  texto(partida.versaoDoConteudo, 'versaoDoConteudo')
  if (partida.modoDaPartida !== 'LOCAL') falhar('modoDaPartida')
  data(partida.criadoEm, 'criadoEm'); data(partida.atualizadoEm, 'atualizadoEm')
  if (typeof partida.segundosDeJogo !== 'number' || partida.segundosDeJogo < 0) falhar('segundosDeJogo')
  const personagem = registro(partida.personagem, 'personagem')
  texto(personagem.nome, 'personagem.nome')
  if (!['guerreiro', 'mago', 'cacador', 'acolito', 'ladino', 'errante'].includes(String(personagem.idDaClasse))) falhar('personagem.idDaClasse')
  if (!['enferrujada-chave', 'moeda-bolsaDeMoedas', 'carmesim-frasco', 'viajante-anel', 'semNome-pedra', 'sobrevivencia-estojo', 'nenhum'].includes(String(personagem.idDoPresente))) falhar('personagem.idDoPresente')
  for (const campo of ['xp', 'ouro', 'pontosDeAtributoDisponiveis']) natural(personagem[campo], `personagem.${campo}`)
  natural(personagem.nivel, 'personagem.nivel', 1)
  natural(personagem.proximaSequenciaDeEquipamento, 'personagem.proximaSequenciaDeEquipamento', 1)
  identificador(personagem.idDaLocalizacaoAtual, 'personagem.idDaLocalizacaoAtual')
  const atributos = registro(personagem.atributos, 'personagem.atributos')
  for (const chave of CHAVES_DOS_ATRIBUTOS) natural(atributos[chave], `atributos.${chave}`)
  pilhas(personagem.inventario, 'inventario')
  const instancias = new Set<unknown>()
  equipamentos(personagem.itensDeEquipamento, 'itensDeEquipamento', instancias)
  const equipado = registro(personagem.equipamento, 'equipamento')
  const espacosValidos = new Set<string>(ESPACOS_DE_EQUIPAMENTO)
  for (const chave of Object.keys(equipado)) if (!espacosValidos.has(chave)) falhar(`equipamento.${chave}`)
  for (const id of Object.values(equipado)) if (id !== null && !instancias.has(id)) falhar('equipamento: instância ausente da mochila')
  const banco = registro(personagem.banco, 'banco')
  pilhas(banco.inventario, 'banco.inventario')
  equipamentos(banco.itensDeEquipamento, 'banco.itensDeEquipamento', instancias)
  ids(personagem.idsDasHabilidadesConhecidas, 'habilidades')
  const espacos = lista(personagem.espacosDeHabilidadesAtivas, 'espacosDeHabilidadesAtivas')
  if (espacos.length !== 4 || espacos.some(id => id !== null && !lista(personagem.idsDasHabilidadesConhecidas, 'habilidades').includes(id))) falhar('espacosDeHabilidadesAtivas')
  if (personagem.idsTravados !== undefined) ids(personagem.idsTravados, 'personagem.idsTravados')
  if (personagem.ampliacoes !== undefined) {
    const ampliacoes = registro(personagem.ampliacoes, 'personagem.ampliacoes')
    for (const lugar of ['bolsa', 'banco'] as const) {
      natural(ampliacoes[lugar], `personagem.ampliacoes.${lugar}`)
      if (Number(ampliacoes[lugar]) > AMPLIACOES_DE_ESPACO[lugar].maximo) falhar(`personagem.ampliacoes.${lugar}: acima do máximo`)
    }
  }
  const prestigio = registro(personagem.prestigio, 'prestigio')
  natural(prestigio.nivel, 'prestigio.nivel'); natural(prestigio.pontos, 'prestigio.pontos')
  ids(prestigio.idsDosNosDesbloqueados, 'prestigio.idsDosNosDesbloqueados')
  const cartas = registro(partida.cartas, 'cartas')
  natural(cartas.pacotesDisponiveis, 'cartas.pacotesDisponiveis')
  natural(cartas.fragmentos, 'cartas.fragmentos')
  if (cartas.pacotesEscolhidos !== undefined) {
    const escolhidos = registro(cartas.pacotesEscolhidos, 'cartas.pacotesEscolhidos')
    natural(escolhidos.oficio, 'cartas.pacotesEscolhidos.oficio'); natural(escolhidos.luta, 'cartas.pacotesEscolhidos.luta')
    if (Number(escolhidos.oficio) + Number(escolhidos.luta) > Number(cartas.pacotesDisponiveis)) falhar('cartas.pacotesEscolhidos: acima dos disponíveis')
  }
  if (partida.animo !== undefined) {
    const animo = registro(partida.animo, 'animo')
    natural(animo.pontos, 'animo.pontos'); natural(animo.segundos, 'animo.segundos')
    if ((animo.pontos as number) > ANIMO_MAXIMO || (animo.segundos as number) >= SEGUNDOS_DE_TRABALHO_POR_ANIMO) falhar('animo')
  }
  if (partida.vidaReal !== undefined) {
    const vidaReal = registro(partida.vidaReal, 'vidaReal')
    natural(vidaReal.minutos, 'vidaReal.minutos')
    if (typeof vidaReal.dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(vidaReal.dia) || typeof vidaReal.animoRecebido !== 'boolean' || (vidaReal.minutos as number) > MINUTOS_DE_VIDA_REAL_POR_DIA) falhar('vidaReal')
  }
  if (partida.pedidos !== undefined) {
    const quadro = registro(partida.pedidos, 'pedidos')
    natural(quadro.quadrosFechados, 'pedidos.quadrosFechados')
    booleano(quadro.trocaUsada, 'pedidos.trocaUsada')
    const pedidos = lista(quadro.pedidos, 'pedidos.pedidos').map(pedido => registro(pedido, 'pedidos.pedido'))
    if (pedidos.length > PEDIDOS_POR_QUADRO || new Set(pedidos.map(({ modo }) => modo)).size !== pedidos.length) falhar('pedidos.pedidos')
    for (const pedido of pedidos) {
      opcao(pedido.modo, MODOS_DOS_PEDIDOS, 'pedidos.pedido.modo')
      identificador(pedido.alvo, 'pedidos.pedido.alvo')
      natural(pedido.quantidade, 'pedidos.pedido.quantidade', 1)
      natural(pedido.base, 'pedidos.pedido.base')
      natural(pedido.moedas, 'pedidos.pedido.moedas')
      booleano(pedido.concluido, 'pedidos.pedido.concluido')
    }
  }
  if (partida.amizades !== undefined) {
    for (const [modo, valor] of Object.entries(registro(partida.amizades, 'amizades'))) {
      opcao(modo, MODOS_DOS_PEDIDOS, 'amizades.modo')
      const amizade = registro(valor, 'amizades.amizade')
      natural(amizade.pedidos, 'amizades.amizade.pedidos'); natural(amizade.nivel, 'amizades.amizade.nivel')
      if ((amizade.nivel as number) > NIVEL_MAXIMO_DA_AMIZADE) falhar('amizades.amizade.nivel')
    }
  }
  if (partida.missoes !== undefined) {
    for (const [id, valor] of Object.entries(registro(partida.missoes, 'missoes'))) {
      identificador(id, 'missoes.id')
      const missao = registro(valor, 'missoes.missao')
      natural(missao.concluidos, 'missoes.missao.concluidos'); natural(missao.base, 'missoes.missao.base')
      const respostas = lista(missao.respostas, 'missoes.missao.respostas')
      respostas.forEach(resposta => identificador(resposta, 'missoes.missao.respostas'))
      if (respostas.length - (missao.concluidos as number) !== 0 && respostas.length - (missao.concluidos as number) !== 1) falhar('missoes.missao.respostas')
    }
  }
  ids(cartas.idsDasCartasObtidas, 'cartas.idsDasCartasObtidas')
  ids(cartas.marcosDePacoteConcedidos, 'cartas.marcosDePacoteConcedidos')
  const profissoes = registro(partida.profissoes, 'profissoes')
  for (const id of ['mineracao', 'lenhador', 'pesca', 'herbologia', 'metalurgia', 'forja', 'culinaria']) {
    const oficio = registro(profissoes[id], `profissoes.${id}`)
    natural(oficio.nivel, `profissoes.${id}.nivel`, 1); natural(oficio.xp, `profissoes.${id}.xp`); natural(oficio.prestigio, `profissoes.${id}.prestigio`)
  }
  const equipadas = registro(cartas.cartasEquipadasPorProfissao, 'cartas.cartasEquipadasPorProfissao')
  const idsDeCartasObtidas = lista(cartas.idsDasCartasObtidas, 'cartas.idsDasCartasObtidas')
  for (const [profissao, idDaCarta] of Object.entries(equipadas)) {
    if (!(ESPACOS_DAS_CARTAS as readonly string[]).includes(profissao)) falhar(`cartas.${profissao}`)
    identificador(idDaCarta, `cartas.${profissao}`)
    if (!idsDeCartasObtidas.includes(idDaCarta)) falhar(`cartas.${profissao}: carta não descoberta`)
  }
  if (cartas.copiasPorCarta !== undefined) for (const [id, copias] of Object.entries(registro(cartas.copiasPorCarta, 'cartas.copiasPorCarta'))) {
    natural(copias, `cartas.copiasPorCarta.${id}`, 1)
    if (!idsDeCartasObtidas.includes(id)) falhar(`cartas.copiasPorCarta.${id}: carta não descoberta`)
  }
  if (cartas.sobrasPorEspaco !== undefined) for (const [espaco, valor] of Object.entries(registro(cartas.sobrasPorEspaco, 'cartas.sobrasPorEspaco'))) {
    if (!(ESPACOS_DAS_CARTAS as readonly string[]).includes(espaco)) falhar(`cartas.sobrasPorEspaco.${espaco}`)
    const sobras = registro(valor, `cartas.sobrasPorEspaco.${espaco}`)
    for (const campo of ['xp', 'itens', 'material']) {
      natural(sobras[campo], `cartas.sobrasPorEspaco.${espaco}.${campo}`)
      if (Number(sobras[campo]) > 99) falhar(`cartas.sobrasPorEspaco.${espaco}.${campo}`)
    }
  }
  for (const [campo, slots, definicao] of [
    ['ocioso', ['atividadeAtiva', 'atividadeSecundaria', 'atividadeTerciaria'], 'idDaDefinicaoDaAtividade'],
    ['fabricacao', ['receitaAtiva', 'receitaSecundaria', 'receitaTerciaria'], 'idDaDefinicaoDaReceita'],
  ] as const) {
    const trabalho = registro(partida[campo], campo)
    if (!['equilibrado', 'principal', 'secundaria', 'terciaria'].includes(String(trabalho.prioridade))) falhar(`${campo}.prioridade`)
    if (!(slots[0] in trabalho)) falhar(`${campo}.${slots[0]}`)
    for (const slot of slots) if (trabalho[slot] != null) {
      const ativo = registro(trabalho[slot], `${campo}.${slot}`)
      identificador(ativo[definicao], `${campo}.${slot}.${definicao}`)
      data(ativo.iniciadoEm, `${campo}.${slot}.iniciadoEm`)
      data(ativo.processadoPorUltimoEm, `${campo}.${slot}.processadoPorUltimoEm`)
      if (typeof ativo.segundosRestantes !== 'number' || ativo.segundosRestantes < 0) falhar(`${campo}.${slot}.segundosRestantes`)
    }
  }
  const combate = registro(partida.combate, 'combate')
  const preferencias = registro(combate.preferencias, 'combate.preferencias')
  const consumiveis = lista(preferencias.espacosDeConsumiveis, 'consumiveis')
  for (const slot of consumiveis) {
    const espaco = registro(slot, 'consumivel')
    if (espaco.idDaDefinicao !== null) identificador(espaco.idDaDefinicao, 'consumivel.idDaDefinicao')
    if (espaco.recursoDeUsoAutomatico !== null && !['vida', 'mana', 'folego'].includes(String(espaco.recursoDeUsoAutomatico))) falhar('consumivel.recurso')
    const limiar = espaco.porcentagemDoLimiarDeUsoAutomatico
    if (limiar !== null && (typeof limiar !== 'number' || limiar < 0 || limiar > 100)) falhar('consumivel.limiar')
  }
  if (consumiveis.length !== 2) falhar('consumiveis')
  if (preferencias.condicoesDefensivas !== undefined) for (const [id, valor] of Object.entries(registro(preferencias.condicoesDefensivas, 'combate.condicoesDefensivas'))) {
    identificador(id, 'combate.condicoesDefensivas.id')
    const condicao = registro(valor, `combate.condicoesDefensivas.${id}`)
    opcao(condicao.recurso, ['vida', 'mana', 'folego'], `combate.condicoesDefensivas.${id}.recurso`)
    if (typeof condicao.porcentagem !== 'number' || !(condicao.porcentagem >= 1 && condicao.porcentagem <= 100)) falhar(`combate.condicoesDefensivas.${id}.porcentagem`)
  }
  if (typeof combate.loboDerrotado !== 'boolean') falhar('combate.loboDerrotado')
  if (combate.vitoriasPorInimigo !== undefined) for (const [id, vitorias] of Object.entries(registro(combate.vitoriasPorInimigo, 'combate.vitoriasPorInimigo'))) {
    identificador(id, 'combate.vitoriasPorInimigo.id'); natural(vitorias, `combate.vitoriasPorInimigo.${id}`)
  }
  const masmorra = registro(partida.masmorra, 'masmorra')
  for (const chave of ['dunLiathFacilConquistado', 'contratoAceito', 'contratoConcluido', 'guardaInstintivaDesbloqueada']) if (typeof masmorra[chave] !== 'boolean') falhar(`masmorra.${chave}`)
  if (masmorra.dificuldadesDoMosteiro !== undefined) for (const dificuldade of lista(masmorra.dificuldadesDoMosteiro, 'masmorra.dificuldadesDoMosteiro')) opcao(dificuldade, DIFICULDADES_DE_DUN_LIATH, 'masmorra.dificuldadesDoMosteiro')
  if (masmorra.expedicaoAtiva !== null) {
    const expedicao = registro(masmorra.expedicaoAtiva, 'expedicao')
    if (expedicao.animoUsado !== undefined) { natural(expedicao.animoUsado, 'expedicao.animoUsado'); if ((expedicao.animoUsado as number) > ANIMO_MAXIMO_POR_EXPEDICAO) falhar('expedicao.animoUsado') }
    identificador(expedicao.idDaDefinicaoDaMasmorra, 'expedicao.idDaDefinicaoDaMasmorra')
    identificador(expedicao.idDaSalaAtual, 'expedicao.idDaSalaAtual')
    opcao(expedicao.dificuldade, DIFICULDADES_DE_DUN_LIATH, 'expedicao.dificuldade')
    if (expedicao.agua !== undefined) opcao(expedicao.agua, ['baixa', 'alta'], 'expedicao.agua')
    if (expedicao.vidaDaParceira !== undefined && (typeof expedicao.vidaDaParceira !== 'number' || !(expedicao.vidaDaParceira > 0 && expedicao.vidaDaParceira <= 1))) falhar('expedicao.vidaDaParceira')
    semente(expedicao.semente, 'expedicao.semente')
    for (const campo of ['registroDeSuprimentosRecuperado', 'fragmentoDoTratadoRecuperado', 'extracaoSeguraDisponivel', 'concluido']) booleano(expedicao[campo], `expedicao.${campo}`)
    if (expedicao.decisaoSobreOProtetor !== null) opcao(expedicao.decisaoSobreOProtetor, ['morto', 'poupado'], 'expedicao.decisaoSobreOProtetor')
    ids(expedicao.idsDasSalasVisitadas, 'expedicao.idsDasSalasVisitadas')
    ids(expedicao.idsDasSalasResolvidas, 'expedicao.idsDasSalasResolvidas')
    pilhas(expedicao.bolsaDaExpedicao, 'expedicao.bolsaDaExpedicao')
    for (const item of lista(expedicao.equipamentosDaExpedicao, 'expedicao.equipamentosDaExpedicao')) {
      const equipamento = registro(item, 'expedicao.equipamento')
      identificador(equipamento.idDaDefinicao, 'expedicao.equipamento.idDaDefinicao')
      opcao(equipamento.raridade, RARIDADES_DO_EQUIPAMENTO, 'expedicao.equipamento.raridade')
      ids(equipamento.idsDosAfixos, 'expedicao.equipamento.idsDosAfixos')
    }
    for (const destino of Object.values(registro(expedicao.ramificacoesEscolhidas, 'expedicao.ramificacoesEscolhidas'))) identificador(destino, 'expedicao.ramificacoesEscolhidas')
    const recursos = registro(expedicao.recursos, 'expedicao.recursos')
    for (const chave of ['vida', 'vidaMaxima', 'mana', 'manaMaxima', 'folego', 'folegoMaximo']) if (typeof recursos[chave] !== 'number' || recursos[chave] < 0) falhar(`expedicao.recursos.${chave}`)
    data(expedicao.iniciadoEm, 'expedicao.iniciadoEm'); data(expedicao.atualizadoEm, 'expedicao.atualizadoEm')
  }
  if (masmorra.incursaoAutomaticaAtiva != null) {
    const incursao = registro(masmorra.incursaoAutomaticaAtiva, 'incursao')
    data(incursao.iniciadaEm, 'incursao.iniciadaEm'); data(incursao.terminaEm, 'incursao.terminaEm')
    if (Date.parse(incursao.terminaEm as string) <= Date.parse(incursao.iniciadaEm as string)) falhar('incursao.terminaEm')
    opcao(incursao.preset, ['cautelosa', 'equilibrada', 'ousada'], 'incursao.preset')
    semente(incursao.semente, 'incursao.semente')
    if (typeof incursao.chanceDeSucesso !== 'number' || incursao.chanceDeSucesso < 0 || incursao.chanceDeSucesso > 1) falhar('incursao.chanceDeSucesso')
    pilhas(incursao.recompensaPossivel, 'incursao.recompensaPossivel')
  }
  const grupo = registro(partida.grupo, 'grupo')
  ids(grupo.idsDosParceirosAtivos, 'grupo.idsDosParceirosAtivos')
  opcao(grupo.marcoDeMira, MARCOS_DE_MIRA, 'grupo.marcoDeMira')
  const parceiros = registro(grupo.parceiros, 'grupo.parceiros')
  for (const [id, valor] of Object.entries(parceiros)) {
    identificador(id, 'grupo.parceiro.id')
    const parceiro = registro(valor, `grupo.parceiros.${id}`)
    opcao(parceiro.vinculo, VINCULOS, `grupo.parceiros.${id}.vinculo`)
    booleano(parceiro.recrutado, `grupo.parceiros.${id}.recrutado`)
  }
  for (const id of grupo.idsDosParceirosAtivos as string[]) if (!Object.hasOwn(parceiros, id)) falhar('grupo: parceiro ativo ausente')
  const jornada = registro(partida.jornada, 'jornada')
  ids(jornada.idsDasReceitasFabricadas, 'jornada.idsDasReceitasFabricadas')
  if (jornada.meta !== null) {
    const meta = registro(jornada.meta, 'jornada.meta')
    identificador(meta.idDaDefinicaoDaReceita, 'jornada.meta.idDaDefinicaoDaReceita')
    data(meta.selecionadoEm, 'jornada.meta.selecionadoEm')
    if (meta.concluidoEm !== null) data(meta.concluidoEm, 'jornada.meta.concluidoEm')
  }
  ids(registro(partida.codice, 'codice').idsDescobertos, 'codice.idsDescobertos')
  const desafios = registro(partida.desafios, 'desafios')
  ids(desafios.idsConcluidos, 'desafios.idsConcluidos')
  if (desafios.idsPremiados !== undefined) ids(desafios.idsPremiados, 'desafios.idsPremiados')
}
