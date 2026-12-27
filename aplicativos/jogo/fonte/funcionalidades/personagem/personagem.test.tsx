import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, HABILIDADES_DE_COMBATE, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { DUN_LIATH, criarPartidaLocal, type InstanciaDeEquipamento, type PartidaLocal } from '@paralaxe/dominio'
import FichaDoHeroi from './ficha/FichaDoHeroi'
import EstiloDeLuta from './tecnicas/EstiloDeLuta'
import PremiosDaDificuldade from '@/funcionalidades/aventura/masmorra/entrada/PremiosDaDificuldade'
import { ehGanho } from '@/compartilhado/apresentacao/estatisticas'
import PainelDeTecnicas from './tecnicas/PainelDeTecnicas'
import { ehMelhorQueAtual, ESPACOS_DE_COMBATE_DA_FICHA, ESPACOS_DE_FERRAMENTA_DA_FICHA, obterPecasMelhores } from './ficha/pecas'
import { sugerirDistribuicao } from './atributos/sugestaoDeAtributos'
import { descreverTecnica, obterIconeDaTecnica } from './tecnicas/tecnicas'

const guerreiro = CLASSES_DE_PERSONAGEM.find(classe => classe.id === 'guerreiro')!
const nova = () => criarPartidaLocal({ idDaPartida: 'ficha', criadoEm: '2026-12-23T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan',
  classeDoPersonagem: guerreiro, presente: PRESENTES_INICIAIS.find(presente => presente.id === 'nenhum')! })
const comPecas = (...pecas: InstanciaDeEquipamento[]): PartidaLocal => {
  const partida = nova()
  return { ...partida, personagem: { ...partida.personagem, itensDeEquipamento: [...partida.personagem.itensDeEquipamento, ...pecas] } }
}
const nada = async () => {}

describe('ficha do personagem', () => {
  it('sugere uma peça por espaço, a melhor delas, e nunca a que está em uso', () => {
    const base = nova().personagem
    const emUso = base.itensDeEquipamento.find(item => item.idDaInstancia === base.equipamento.peitoral)!
    const partida = comPecas({ ...emUso, idDaInstancia: 'mais-1', nivelDeReforco: 1 }, { ...emUso, idDaInstancia: 'mais-2', nivelDeReforco: 2 }, { ...emUso, idDaInstancia: 'igual' })
    expect(obterPecasMelhores(partida).map(peca => peca.idDaInstancia)).toEqual(['mais-2'])
    expect(ehMelhorQueAtual(partida, { ...emUso, idDaInstancia: 'igual' })).toBe(false)
    expect(obterPecasMelhores(nova())).toEqual([])
  })
  it('conta o tempo entre ataques ao contrário: menor é ganho', () => {
    expect(ehGanho({ chave: 'intervaloDeAcaoEmSegundos', diferenca: -0.2 })).toBe(true)
    expect(ehGanho({ chave: 'defesa', diferenca: -1 })).toBe(false)
  })
  it('mostra todos os espaços, vazios ou não, com nome acessível', () => {
    const html = renderToStaticMarkup(<FichaDoHeroi partida={nova()} aoAbrirProfissao={() => {}} aoAbrirAtributos={() => {}} aoEquipar={nada} aoIniciarReceita={nada} />)
    expect(html.match(/data-melhora=/g)).toHaveLength(ESPACOS_DE_COMBATE_DA_FICHA.length + ESPACOS_DE_FERRAMENTA_DA_FICHA.length)
    expect(html).toContain('Cabeça: vazio')
    expect(html).not.toContain('peça melhor')
  })
  it('sugere exatamente os pontos disponíveis, puxando para o perfil da classe', () => {
    for (const pontos of [1, 7, 98]) {
      const sugestao = sugerirDistribuicao(guerreiro.atributos, pontos)
      expect(Object.values(sugestao).reduce((soma, valor) => soma + valor, 0)).toBe(pontos)
    }
    const sugestao = sugerirDistribuicao(guerreiro.atributos, 98)
    expect(sugestao.forca).toBeGreaterThan(sugestao.inteligencia ?? 0)
  })
  it('oferece só as escolhas de estilo que mudam a luta', () => {
    const html = renderToStaticMarkup(<EstiloDeLuta partida={nova()} aoConfigurar={nada} />)
    expect(html.match(/primeiro</g)).toHaveLength(2)
    expect(html).toContain('60% ou menos')
  })
  it('mostra os prêmios que as regras de Dún Liath pagam', () => {
    const premios = (dificuldade: 'facil' | 'normal' | 'dificil' | 'impossivel', partida = nova()) =>
      renderToStaticMarkup(<PremiosDaDificuldade lugar={DUN_LIATH} partida={partida} dificuldade={dificuldade} />).replace(/<[^>]+>/g, '')
    expect(premios('facil')).toContain('técnica Guarda Instintiva')
    expect(premios('normal')).toContain('raro 8% · épico 2%')
    expect(premios('normal')).toContain('Reforço do Vigia')
    expect(premios('dificil')).toContain('Escudo do Último Vigia')
    expect(premios('impossivel')).toContain('Lacre do Comandante')
    expect(premios('impossivel')).not.toContain('undefined')
    const partida = nova()
    const vencida = premios('facil', { ...partida, masmorra: { ...partida.masmorra, dunLiathFacilConquistado: true, contratoConcluido: true } })
    expect(vencida).toContain('já recebido')
    expect(vencida).not.toContain('Contrato')
  })
  it('explica todas as técnicas e oferece usar a que está guardada', () => {
    for (const tecnica of HABILIDADES_DE_COMBATE) expect(descreverTecnica(tecnica).length).toBeGreaterThan(10)
    const partida = nova()
    partida.personagem.idsDasHabilidadesConhecidas = [...partida.personagem.idsDasHabilidadesConhecidas, 'habilidade.instintiva-guarda']
    const html = renderToStaticMarkup(<PainelDeTecnicas partida={partida} aoConfigurar={nada} aoConfigurarCondicao={nada} />)
    expect(html).toContain('Usar Guarda Instintiva')
    expect(html).toContain('Reduz 50% do dano do próximo golpe')
    expect(html).not.toContain('Aprender')
  })
  it('mostra o que falta para cada lição e deixa escolher quando cada defesa entra', () => {
    const partida = nova()
    const painel = (atual: PartidaLocal) => renderToStaticMarkup(<PainelDeTecnicas partida={atual} aoConfigurar={nada} aoConfigurarCondicao={nada} aoAprender={nada} />)
    expect(painel(partida)).toContain('As lições começam depois do contrato')
    const pronta: PartidaLocal = { ...partida, masmorra: { ...partida.masmorra, contratoAceito: true }, personagem: { ...partida.personagem, nivel: 8, ouro: 200,
      atributos: { ...partida.personagem.atributos, mente: 8 }, idsDasHabilidadesConhecidas: ['habilidade.recuo'], espacosDeHabilidadesAtivas: ['habilidade.recuo', null, null, null] } }
    const html = painel(pronta)
    expect(html).toMatch(/<button(?![^>]*disabled)[^>]*aria-label="Aprender Respiro da Mente"/)
    expect(html).toContain('data-tom="atencao"')
    expect(html).toContain('Recuo: quando usar')
  })
  it('dá um desenho próprio a cada técnica', () => {
    const desenhos = HABILIDADES_DE_COMBATE.map(tecnica => readFileSync(new URL(`../../../publico/arte/icones/${obterIconeDaTecnica(tecnica)}.png`, import.meta.url)).toString('base64'))
    expect(new Set(desenhos).size).toBe(HABILIDADES_DE_COMBATE.length)
  })
})
