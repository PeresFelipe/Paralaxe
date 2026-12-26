import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import test from 'node:test'
import { exigirConsoleLimpo, observarConsole, resumirConsole } from './observarConsole.mjs'

function percorrer(acao) {
  const page = new EventEmitter()
  const itens = []
  observarConsole(page, item => itens.push(item))
  acao(page)
  return itens
}
const falar = (tipo, texto) => ({ type: () => tipo, text: () => texto, location: () => ({ url: '' }) })

test('junta exceções, erros, avisos e respostas com falha', () => {
  const itens = percorrer(page => {
    page.emit('pageerror', new Error('quebrou'))
    page.emit('console', falar('error', 'erro'))
    page.emit('console', falar('warning', 'aviso'))
    page.emit('response', { status: () => 404, url: () => '/arte/x.png' })
  })
  assert.deepEqual(itens.map(item => item.tipo), ['excecao', 'erro', 'aviso', 'resposta'])
  assert.throws(() => exigirConsoleLimpo(itens), /1x resposta: 404 \/arte\/x\.png/)
})

test('deixa passar conversa normal e mensagens da placa de vídeo simulada', () => {
  const itens = percorrer(page => {
    page.emit('console', falar('log', 'oi'))
    page.emit('console', falar('warning', '[.WebGL-0x1]GL Driver Message (OpenGL, Performance): GPU stall due to ReadPixels'))
    page.emit('response', { status: () => 200, url: () => '/' })
  })
  assert.deepEqual(itens, [])
  exigirConsoleLimpo(itens)
})

test('conta mensagens repetidas uma vez só', () => {
  assert.deepEqual(resumirConsole([{ tipo: 'erro', mensagem: 'a' }, { tipo: 'erro', mensagem: 'a' }]), ['2x erro: a'])
})
