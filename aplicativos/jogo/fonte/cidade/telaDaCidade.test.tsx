import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import type { TelaDaCidade } from '@/features/navegacao/tiposDeNavegacao'
import ComponenteDaTelaDaCidade from '@/features/cidade/TelaDaCidade'

const partida = criarPartidaLocal({ idDaPartida: 'cidade', criadoEm: '2026-12-25T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const nada = async () => undefined
const mostrar = (telaDoJogo: TelaDaCidade, atual: PartidaLocal = partida) => renderToStaticMarkup(<ComponenteDaTelaDaCidade
  partida={atual} telaDoJogo={telaDoJogo} aoTelaDoJogo={() => undefined} aoAbrirAventura={() => undefined} aoAbrirProfissao={() => undefined} aoIr={() => undefined}
  aoPersistir={async alterar => alterar(atual)} aoConcluirProjeto={nada} aoComprarOfertaDoMercado={nada} aoVenderPilha={nada} aoAmpliar={nada} aoAlternarTrava={nada}
  aoVenderEquipamento={nada} aoDepositarPilhaNoBanco={nada} aoRetirarPilhaDoBanco={nada} aoDepositarEquipamentoNoBanco={nada} aoRetirarEquipamentoDoBanco={nada} />)

describe('tela da cidade', () => {
  it('a chegada mostra o mapa e leva ao arquivo', () => {
    const html = mostrar('visaoGeral')
    for (const texto of ['Cidade Livre', 'Mapa vivo da Cidade Livre', 'Arquivo de descobertas']) expect(html).toContain(texto)
  })
  it.each([['taverna', 'Taverna'], ['mercado', 'Mercado'], ['banco', 'Banco'], ['codice', 'descobertas'], ['reconstrucao', 'obra'], ['pedidos', 'Pedidos']] as const)('%s abre o próprio serviço', (tela, texto) => {
    const html = mostrar(tela)
    expect(html).toContain(texto)
    expect(html).not.toContain('Arquivo de descobertas</strong>')
  })
  it('Brann só fala do contrato concluído depois dele', () => {
    expect(mostrar('taverna')).not.toContain('Contrato concluído')
    expect(mostrar('taverna', { ...partida, masmorra: { ...partida.masmorra, contratoConcluido: true } })).toContain('Contrato concluído')
  })
})
