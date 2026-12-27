/** @file Confere que a auditoria junta repetidos e só reprova o que é grave. */
import assert from 'node:assert/strict'
import test from 'node:test'
import { exigirTelasAcessiveis, resumirProblemas } from './auditarAcessibilidade.mjs'

const captura = (estado, gravidade) => ({ viewportId: 'celular', estado, acessibilidade: [{ id: 'color-contrast', gravidade, problema: 'Contraste', elementos: [{ alvo: '.botao', motivo: 'baixo' }] }] })

test('o mesmo problema em duas telas vira um só', () => {
  const [problema, ...resto] = resumirProblemas([captura('cidade', 'serious'), captura('cartas', 'serious')])
  assert.equal(resto.length, 0)
  assert.deepEqual(problema.telas, ['celular/cidade', 'celular/cartas'])
})
test('problema grave reprova e diz onde está', () => {
  assert.throws(() => exigirTelasAcessiveis([captura('cidade', 'critical')]), /color-contrast[\s\S]*\.botao[\s\S]*celular\/cidade/)
})
test('detalhe menor e tela limpa passam', () => {
  exigirTelasAcessiveis([captura('cidade', 'minor'), { viewportId: 'celular', estado: 'cartas', acessibilidade: [] }])
})
