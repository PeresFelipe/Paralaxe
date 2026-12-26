import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { ATIVIDADES_OCIOSAS_INICIAIS, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, iniciarAtividadeOciosa, type PartidaLocal } from '@paralaxe/dominio'
import PaineisRapidos from './PaineisRapidos'
import { listarTrabalhosEmCurso, obterTrabalhoPrincipal } from './trabalhosEmCurso'

vi.mock('@/compartilhado/componentes/PainelRapido/PainelRapido', () => ({ default: ({ rotulo, children }: { rotulo: string; children: React.ReactNode }) => <div aria-label={rotulo}>{children}</div> }))

const agora = '2026-12-25T12:00:00.000Z'
const parada = criarPartidaLocal({ idDaPartida: 'paineis', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const trabalhando = iniciarAtividadeOciosa(parada, ATIVIDADES_OCIOSAS_INICIAIS[0]!, agora)
const nada = () => undefined
const mostrar = (painel: 'trabalhos' | 'inventario' | 'jornada', partida: PartidaLocal) => renderToStaticMarkup(<PaineisRapidos
  painel={painel} partida={partida} trabalhos={listarTrabalhosEmCurso(partida)} tituloDoTrabalho={obterTrabalhoPrincipal(partida)?.titulo}
  aoFechar={nada} aoVerOficio={nada} aoEquipar={async () => undefined} aoAbrirBolsa={nada} aoEscolherMeta={async () => undefined}
  aoAbrirProfissao={nada} aoAbrirEquipamento={nada} aoAbrirTaverna={nada} aoAbrirAventura={nada} />)

describe('consultas rápidas', () => {
  it('trabalhos: lista o que está em curso ou convida a começar', () => {
    expect(mostrar('trabalhos', parada)).toContain('Nenhum trabalho em andamento')
    const html = mostrar('trabalhos', trabalhando)
    expect(html).toContain('Primeiro trabalho')
    expect(html).toContain('Ver ofício')
  })
  it('bolsa: leva à bolsa completa', () => {
    expect(mostrar('inventario', parada)).toContain('Abrir bolsa completa')
  })
  it('meta: diz o trabalho de agora e só oferece Brann quando há assunto', () => {
    expect(mostrar('jornada', parada)).toContain('Sem atividade automática')
    expect(mostrar('jornada', trabalhando)).toContain(ATIVIDADES_OCIOSAS_INICIAIS[0]!.nomeDoResultado)
    expect(mostrar('jornada', parada)).not.toContain('Conversar com Brann')
    expect(mostrar('jornada', { ...parada, combate: { ...parada.combate, loboDerrotado: true } })).toContain('Conversar com Brann')
  })
})
