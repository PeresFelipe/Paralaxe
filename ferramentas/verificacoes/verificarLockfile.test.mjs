import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

test('mantém os documentos boot e projeto, ambos válidos', () => {
  const texto = readFileSync(new URL('../../pnpm-lock.yaml', import.meta.url), 'utf8')
  const documentos = texto.split(/^---\s*$/gm).map(documento => documento.trim()).filter(Boolean)
  assert.equal(documentos.length, 2)
  assert.ok(documentos[0].includes('packageManagerDependencies:'))
  assert.ok(documentos[1].includes('  aplicativos/jogo:'))
  assert.ok(documentos.every(documento => documento.includes("lockfileVersion: '9.0'")))
})

test('executa o verificador nativo independentemente do caminho Windows/Linux', () => {
  const script = fileURLToPath(new URL('./verificarLockfile.mjs', import.meta.url))
  assert.ok(execFileSync(process.execPath, [script], { encoding: 'utf8' }).includes('Lockfile pnpm:'))
})
