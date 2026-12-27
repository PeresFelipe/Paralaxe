import { describe, expect, it } from 'vitest'
import {
  criarPartidaLocal,
  type DefinicaoDeClasseDoPersonagem,
  type DefinicaoDePresente,
} from '@paralaxe/dominio'
import { lerBackupDePartidas, serializarBackupDePartidas } from './backupDePartidas'

const classe: DefinicaoDeClasseDoPersonagem = {
  id: 'errante', nome: 'Errante', resumo: 'Equilibrado.',
  atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 },
  equipamentosIniciais: { maoPrincipal: 'arma.viagem-lanca' },
  idDaHabilidadeInicial: 'habilidade.abertura',
}
const presente: DefinicaoDePresente = {
  id: 'nenhum', nome: 'Nenhum', resumo: 'Sem presente.', concessoes: [],
}
function criarPartida() {
  return criarPartidaLocal({
    idDaPartida: 'backup-teste', criadoEm: '2026-12-20T12:00:00.000Z',
    versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith', classeDoPersonagem: classe, presente,
  })
}

describe('backup local de partidas', () => {
  it('exporta e reabre um envelope versionado preservando a partida completa', () => {
    const partida = criarPartida()
    const json = serializarBackupDePartidas([partida], '2026-12-20T12:00:00.000Z')
    expect(JSON.parse(json)).toMatchObject({ formato: 'paralaxe-backup', versao: 1, partidas: [{ idDaPartida: 'backup-teste' }] })
    expect(lerBackupDePartidas(json)).toEqual([partida])
  })

  it('permite um backup vazio para arquivamento', () => {
    const json = serializarBackupDePartidas([], '2026-12-20T12:00:00.000Z')
    expect(lerBackupDePartidas(json)).toEqual([])
  })

  it('recusa arquivos que não sejam um backup conhecido', () => {
    expect(() => lerBackupDePartidas('{')).toThrow(/JSON/)
    expect(() => lerBackupDePartidas(JSON.stringify({ formato: 'outro', versao: 1, geradoEm: '2026-12-20T00:00:00Z', partidas: [] }))).toThrow(/reconhecido/)
  })

  it('valida cada partida e recusa IDs repetidos antes de qualquer restauração', () => {
    const partida = criarPartida()
    expect(() => serializarBackupDePartidas([partida, partida], '2026-12-20T12:00:00.000Z')).toThrow(/repetido/)
    const json = JSON.stringify({
      formato: 'paralaxe-backup', versao: 1, geradoEm: '2026-12-20T12:00:00.000Z',
      partidas: [{ idDaPartida: 'partida-invalida', versaoDoEsquemaDaPartida: 19 }],
    })
    expect(() => lerBackupDePartidas(json)).toThrow(/Partida inválida/)
  })

  it('recusa datas de geração inválidas e arquivos grandes demais', () => {
    expect(() => serializarBackupDePartidas([], 'ontem')).toThrow(/data/)
    expect(() => lerBackupDePartidas('x'.repeat(25 * 1024 * 1024 + 1))).toThrow(/25 MB/)
  })

  it.each([
    ['null', /não reconhecido/],
    ['{"formato":"paralaxe-backup","versao":1,"geradoEm":"2026-12-20T12:00:00.000Z","partidas":{}}', /lista de partidas inválida/],
    ['{"formato":"paralaxe-backup","versao":1,"geradoEm":"2026-12-20T12:00:00.000Z","partidas":[null]}', /partida inválida/],
    ['{"formato":"paralaxe-backup","versao":1,"geradoEm":"2026-12-20T12:00:00.000Z","partidas":[{"idDaPartida":"a","versaoDoEsquemaDaPartida":99}]}', /Atualize o Paralaxe/],
  ])('recusa o arquivo %s dizendo o motivo', (conteudo, motivo) => {
    expect(() => lerBackupDePartidas(conteudo)).toThrow(motivo)
  })

  it.each<[string, (partida: ReturnType<typeof criarPartida>) => unknown, RegExp]>([
    ['Vigília ausente', partida => ({ ...partida, vigilia: null }), /Vigília/],
    ['Legado adulterado', partida => ({ ...partida, legado: { distritos: null } }), /Legado/],
    ['nome enorme', partida => ({ ...partida, personagem: { ...partida.personagem, nome: 'x'.repeat(501) } }), /nome/],
  ])('recusa backup adulterado: %s', (_, alterar, erro) => {
    const json = JSON.stringify({ formato: 'paralaxe-backup', versao: 1, geradoEm: '2026-12-20T12:00:00.000Z', partidas: [alterar(criarPartida())] })
    expect(() => lerBackupDePartidas(json)).toThrow(erro)
  })
})
