import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ATIVIDADES_OCIOSAS_INICIAIS, CAMINHOS, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS, obterDefinicaoDeInimigo } from '@paralaxe/conteudo'
import { criarPartidaLocal, iniciarAtividadeOciosa, type PartidaLocal } from '@paralaxe/dominio'
import TelaDoCaminho from './TelaDoCaminho'

const agora = '2026-12-25T12:00:00.000Z'
const partida = criarPartidaLocal({ idDaPartida: 'caminho', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const mostrar = (atual: PartidaLocal, caminho = CAMINHOS[0]!) => renderToStaticMarkup(
  <TelaDoCaminho partida={atual} caminho={caminho} prepararRisco={async () => atual} aoAlterarPartida={async alterar => alterar(atual)}
    aoAlterarEstadoDeRisco={() => undefined} aoAbrirCaminho={() => undefined} aoVerCartas={() => undefined} />)

describe('tela do caminho', () => {
  it('em todo lugar mostra as criaturas, o chefe, o saque e a ação de lutar', () => {
    for (const caminho of CAMINHOS) {
      const html = mostrar(partida, caminho)
      for (const id of caminho.idsDosInimigos) expect(html, id).toContain(obterDefinicaoDeInimigo(id)!.nome)
      expect(html).toContain('Chefe')
      expect(html).toContain('Saque e chance por vitória')
      expect(html).toContain('Como quer ver as lutas?')
      expect(html).toContain('Lutar sem parar, até perder ou eu mandar')
    }
  })
  it('promete o prêmio da primeira vitória só enquanto ele existe', () => {
    expect(mostrar(partida)).toContain('Na primeira vitória')
  })
  it('avisa quando a criatura está muito acima do nível e quando o trabalho vai esperar', () => {
    const ultimo = CAMINHOS.at(-1)!
    expect(mostrar(partida, ultimo)).toContain('Criatura bem acima do seu nível')
    expect(mostrar(partida)).not.toContain('Seu trabalho espera a luta')
    expect(mostrar(iniciarAtividadeOciosa(partida, ATIVIDADES_OCIOSAS_INICIAIS[0]!, agora))).toContain('Seu trabalho espera a luta')
  })
})
