/** @file Ficha do herói: o equipamento em volta do personagem, o nível e os ofícios em uma tela só. */
import { useRef, useState } from 'react'
import { obterDefinicaoDeCarta, obterDefinicaoDeEquipamento } from '@paralaxe/conteudo'
import { derivarEstatisticasDeCombateDoJogador, obterDanoBaseDoGolpe, XP_GERAL_PARA_PROXIMO_NIVEL,
  type EspacoDeEquipamento, type IdDaProfissao, type PartidaLocal } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button, Card, ProgressBar, Recolhivel } from '@/compartilhado/componentes/interface'
import IndicadorDeProgressoOcioso from '@/funcionalidades/atividades/IndicadorDeProgressoOcioso'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
import { iconeDeProfissaoPorId, obterIconeDoEquipamento } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { rotulosDasProfissoes, rotulosDosEspacos } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { BotaoDoGlossario } from '@/funcionalidades/glossario/Glossario'
import CenaEmPixel from '@/compartilhado/animacao/CenaEmPixel'
import RetratoVivo from '@/compartilhado/animacao/RetratoVivo'
import ValorVivo from '@/compartilhado/animacao/ValorVivo'
import { celebrar } from '@/compartilhado/animacao/eventosDeVida'
import { formatarEstatistica } from '@/compartilhado/apresentacao/estatisticas'
import PainelDaPeca from './PainelDaPeca'
import { ESPACOS_DE_COMBATE_DA_FICHA, ESPACOS_DE_FERRAMENTA_DA_FICHA, obterModeloDoEspaco, obterPecaEmUso, obterPecasMelhores } from './pecas'
import estilos from './FichaDoHeroi.module.css'

const MEIO = Math.ceil(ESPACOS_DE_COMBATE_DA_FICHA.length / 2)

interface Numero { rotulo: string; valor: number | string }
function Numeros({ lista }: { lista: readonly Numero[] }) {
  return (
    <dl className={estilos.numeros}>
      {lista.map(({ rotulo, valor }) => (
        <div key={rotulo}>
          <dt>{rotulo}</dt>
          <dd>{typeof valor === 'number' ? <ValorVivo valor={valor} /> : valor}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function FichaDoHeroi({ partida, profissaoDoTrabalho, aoAbrirProfissao, aoAbrirAtributos, aoEquipar, aoIniciarReceita }: {
  partida: PartidaLocal
  profissaoDoTrabalho?: IdDaProfissao | undefined
  aoAbrirProfissao: (profissao: IdDaProfissao) => void
  aoAbrirAtributos: () => void
  aoEquipar: (idDaInstancia: string) => Promise<void>
  aoIniciarReceita: (idDaDefinicaoDaReceita: string, idDaInstanciaDoEquipamentoAlvo?: string | null) => Promise<void>
}) {
  const { executar, pendente, mensagem } = useAcaoAssincrona()
  const [espaco, definirEspaco] = useState<EspacoDeEquipamento | null>(null)
  const palcoRef = useRef<HTMLDivElement>(null)
  const melhores = obterPecasMelhores(partida)
  const espacosComMelhora = new Set(melhores.map(peca => obterDefinicaoDeEquipamento(peca.idDaDefinicao)?.espaco))
  const { nivel, xp, pontosDeAtributoDisponiveis: pontos } = partida.personagem
  const xpNoNivel = Math.max(0, xp - XP_GERAL_PARA_PROXIMO_NIVEL.slice(0, nivel - 1).reduce((soma, custo) => soma + custo, 0))
  const xpParaSubir = XP_GERAL_PARA_PROXIMO_NIVEL[nivel - 1]
  const estatisticas = derivarEstatisticasDeCombateDoJogador(partida, { obterDefinicaoDeCarta, obterDefinicaoDeEquipamento })
  const principais: Numero[] = [
    { rotulo: 'Vida', valor: Math.round(estatisticas.vidaMaxima) },
    { rotulo: 'Dano por ataque', valor: Math.round(obterDanoBaseDoGolpe(estatisticas) * estatisticas.multiplicadorDeDano) },
    { rotulo: 'Defesa', valor: estatisticas.defesa },
  ]
  const demais: Numero[] = [
    { rotulo: 'Mana', valor: Math.round(estatisticas.manaMaxima) },
    { rotulo: 'Fôlego', valor: Math.round(estatisticas.folegoMaximo) },
    { rotulo: 'Chance crítica', valor: formatarEstatistica('chanceDeCritico', estatisticas.chanceDeCritico) },
    { rotulo: 'Tempo entre ataques', valor: `${formatarEstatistica('intervaloDeAcaoEmSegundos', estatisticas.intervaloDeAcaoEmSegundos)} s` },
  ]

  /** Uma gravação por vez, na ordem; o herói comemora só depois de tudo salvo. */
  function vestir(ids: readonly string[]) {
    void executar(async () => {
      for (const id of ids) await aoEquipar(id)
      celebrar(palcoRef.current, 'conquista')
    })
  }

  function espacoDaFicha(alvo: EspacoDeEquipamento) {
    const peca = obterPecaEmUso(partida, alvo)
    const nome = peca && obterDefinicaoDeEquipamento(peca.idDaDefinicao)?.nome
    const melhora = espacosComMelhora.has(alvo)
    return (
      <Button key={alvo} variant="inventory" className={estilos.espaco} data-vazio={!peca} data-melhora={melhora}
        aria-pressed={espaco === alvo} title={nome ?? rotulosDosEspacos[alvo]}
        aria-label={`${rotulosDosEspacos[alvo]}: ${nome ? `${nome} +${peca.nivelDeReforco}` : 'vazio'}${melhora ? ', há peça melhor na bolsa' : ''}`}
        onClick={() => definirEspaco(atual => atual === alvo ? null : alvo)}>
        <span key={peca?.idDaInstancia ?? 'vazio'} className={estilos.desenho}>
          <IconeDoJogo icone={obterIconeDoEquipamento(peca?.idDaDefinicao ?? obterModeloDoEspaco(alvo))} tamanho={40} />
        </span>
        {peca?.nivelDeReforco ? <small aria-hidden="true">+{peca.nivelDeReforco}</small> : null}
        {melhora ? <span className={estilos.seta} aria-hidden="true">▲</span> : null}
      </Button>
    )
  }

  return (
    <div className={estilos.ficha}>
      <div className={`personagem-efigie ${estilos.palco}`} ref={palcoRef}>
        <div className="mundo-vivo-cena" aria-hidden="true"><CenaEmPixel cena="ferreiro" /></div>
        <div className={estilos.corpo} role="group" aria-label="Equipamento de combate">
          <div className={estilos.coluna}>{ESPACOS_DE_COMBATE_DA_FICHA.slice(0, MEIO).map(espacoDaFicha)}</div>
          <div className={estilos.heroi}><RetratoVivo idDaClasse={partida.personagem.idDaClasse} /></div>
          <div className={estilos.coluna}>{ESPACOS_DE_COMBATE_DA_FICHA.slice(MEIO).map(espacoDaFicha)}</div>
        </div>
        <div className={estilos.ferramentas} role="group" aria-label="Ferramentas dos ofícios">{ESPACOS_DE_FERRAMENTA_DA_FICHA.map(espacoDaFicha)}</div>
      </div>

      <div className={estilos.pilha}>
        {mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
        {melhores.length ? (
          <Card className={estilos.convite} data-alvo="equipar">
            <p><strong data-tom="ganho">{melhores.length === 1 ? 'Há 1 peça melhor na bolsa' : `Há ${melhores.length} peças melhores na bolsa`}</strong></p>
            <Button variant="primary" size="sm" disabled={pendente} loading={pendente} onClick={() => vestir(melhores.map(peca => peca.idDaInstancia))}>{melhores.length === 1 ? 'Equipar' : 'Equipar todas'}</Button>
          </Card>
        ) : null}
        {espaco ? (
          <PainelDaPeca partida={partida} espaco={espaco} pendente={pendente} aoFechar={() => definirEspaco(null)}
            aoEquipar={id => vestir([id])} aoReforcar={(receita, id) => void executar(() => aoIniciarReceita(receita, id))}
            aoFabricar={() => aoAbrirProfissao('forja')} />
        ) : <p className={estilos.nota}>Escolha uma peça para ver, trocar ou reforçar.</p>}
        <Card as="section" className={estilos.painel} aria-labelledby="ficha-nivel">
          <div className={estilos.painelTitulo}>
            <h2 id="ficha-nivel">Nível {nivel}</h2>
            <span className={estilos.nota}>{xpParaSubir ? `${xpNoNivel.toLocaleString('pt-BR')} / ${xpParaSubir.toLocaleString('pt-BR')} XP` : 'Nível máximo'}</span>
          </div>
          {xpParaSubir ? <ProgressBar label="Experiência até o próximo nível" value={xpNoNivel} max={xpParaSubir} /> : null}
          {pontos > 0 ? <Button variant={melhores.length ? "secondary" : "primary"} onClick={aoAbrirAtributos}>Distribuir {pontos} {pontos === 1 ? 'ponto' : 'pontos'}</Button> : null}
          <Numeros lista={principais} />
          <Recolhivel titulo="Mais números">
            <Numeros lista={demais} />
          <BotaoDoGlossario ids={['vida', 'mana', 'folego', 'dano', 'defesa', 'critico', 'intervalo']} />
          </Recolhivel>
        </Card>
        {profissaoDoTrabalho ? (
          <Card as="section" className={estilos.painel}>
            <div className={estilos.painelTitulo}>
              <h2>Trabalhando agora</h2>
              <Button variant="ghost" size="sm" onClick={() => aoAbrirProfissao(profissaoDoTrabalho)}>Acompanhar</Button>
            </div>
            <IndicadorDeProgressoOcioso partida={partida} compacto />
          </Card>
        ) : null}
        <Card as="section" className={estilos.painel}>
          <Recolhivel titulo="Nível de cada ofício">
          <div className={estilos.oficios}>
            {(Object.entries(partida.profissoes) as [IdDaProfissao, PartidaLocal['profissoes'][IdDaProfissao]][]).map(([id, progresso]) => (
              <Button key={id} variant="secondary" className={estilos.oficio} data-ativo={profissaoDoTrabalho === id} icon={<IconeDoJogo icone={iconeDeProfissaoPorId[id]} tamanho={32} />}
                onClick={() => aoAbrirProfissao(id)}>
                <span>{rotulosDasProfissoes[id]}</span><small>Nível {progresso.nivel}</small>
              </Button>
            ))}
          </div>
          </Recolhivel>
        </Card>
      </div>
    </div>
  )
}
