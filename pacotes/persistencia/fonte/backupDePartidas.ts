/**
 * @file Envelope versionado de backup local de partidas.
 * A validação completa ocorre antes de qualquer gravação no repositório.
 */
import { VERSAO_DO_ESQUEMA_DA_PARTIDA, validarEstadoDaVigilia, validarLegado, type PartidaLocal } from '@paralaxe/dominio'
import { validarIntegridadeDaPartida } from './validarIntegridadeDaPartida'

const FORMATO_DO_BACKUP = 'paralaxe-backup'
const VERSAO_DO_BACKUP = 1
const LIMITE_DE_CARACTERES = 25 * 1024 * 1024
const LIMITE_DE_PARTIDAS = 200
/** Folga ampla sobre o campo de criação; impede um arquivo adulterado de travar a lista com um nome enorme. */
const LIMITE_DO_NOME = 500

function excedeLimiteDeBytes(conteudo: string) {
  return new TextEncoder().encode(conteudo).byteLength > LIMITE_DE_CARACTERES
}

interface EnvelopeDoBackup {
  formato: typeof FORMATO_DO_BACKUP
  versao: typeof VERSAO_DO_BACKUP
  geradoEm: string
  partidas: PartidaLocal[]
}

function validarData(valor: unknown): asserts valor is string {
  if (typeof valor !== 'string' || !Number.isFinite(Date.parse(valor))) {
    throw new Error('O backup não contém uma data de geração válida.')
  }
}

function validarPartidas(partidas: unknown): asserts partidas is PartidaLocal[] {
  if (!Array.isArray(partidas) || partidas.length > LIMITE_DE_PARTIDAS) {
    throw new Error('O backup contém uma lista de partidas inválida ou grande demais.')
  }
  const ids = new Set<string>()
  for (const valor of partidas) {
    if (!valor || typeof valor !== 'object') throw new Error('O backup contém uma partida inválida.')
    const partida = valor as Partial<PartidaLocal>
    if (partida.versaoDoEsquemaDaPartida !== VERSAO_DO_ESQUEMA_DA_PARTIDA) {
      throw new Error('O backup contém um esquema de partida incompatível. Atualize o Paralaxe antes de importar.')
    }
    if (typeof partida.idDaPartida !== 'string' || !partida.idDaPartida.trim() || ids.has(partida.idDaPartida)) {
      throw new Error('O backup contém um identificador vazio ou repetido.')
    }
    ids.add(partida.idDaPartida)
    validarIntegridadeDaPartida(valor)
    validarEstadoDaVigilia(partida.vigilia)
    validarLegado(partida.legado)
    if ((valor as PartidaLocal).personagem.nome.length > LIMITE_DO_NOME) throw new Error('O backup contém um nome de personagem grande demais.')
  }
}

/** Serializa um conjunto validado num JSON independente do banco IndexedDB local. */
export function serializarBackupDePartidas(partidas: readonly PartidaLocal[], geradoEm: string): string {
  validarData(geradoEm)
  validarPartidas([...partidas])
  const envelope: EnvelopeDoBackup = {
    formato: FORMATO_DO_BACKUP,
    versao: VERSAO_DO_BACKUP,
    geradoEm,
    partidas: [...partidas],
  }
  const conteudo = JSON.stringify(envelope, null, 2)
  if (excedeLimiteDeBytes(conteudo)) throw new Error('O backup excede o limite de 25 MB.')
  return conteudo
}

/** Lê e valida o arquivo inteiro antes de devolver qualquer save ao chamador. */
export function lerBackupDePartidas(conteudo: string): PartidaLocal[] {
  if (conteudo.length === 0 || excedeLimiteDeBytes(conteudo)) {
    throw new Error('O arquivo de backup está vazio ou excede o limite de 25 MB.')
  }
  let valor: unknown
  try {
    valor = JSON.parse(conteudo)
  } catch {
    throw new Error('O arquivo não é um JSON de backup válido.')
  }
  if (!valor || typeof valor !== 'object') throw new Error('Formato de backup não reconhecido.')
  const envelope = valor as Partial<EnvelopeDoBackup>
  if (envelope.formato !== FORMATO_DO_BACKUP || envelope.versao !== VERSAO_DO_BACKUP) {
    throw new Error('Formato ou versão de backup não reconhecido.')
  }
  validarData(envelope.geradoEm)
  validarPartidas(envelope.partidas)
  return envelope.partidas
}
