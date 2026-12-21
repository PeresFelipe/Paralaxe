import { useAcaoAssincrona } from '@/hooks/useAcaoAssincrona'
/**
 * @file Consulta de profissões e comandos de coleta, produção e acompanhamento de receitas.
 * Distingue a profissão aberta da profissão realmente ativa. Apenas os callbacks de
 * iniciar/parar alteram o trabalho; navegar ou consultar ingredientes mantém a atividade em andamento.
 */
import { useState } from 'react'
import { CARTAS_DA_PROFISSAO, RECEITAS_INICIAIS_DE_FABRICACAO, ATIVIDADES_OCIOSAS_INICIAIS, obterDefinicaoDeEquipamento } from '@paralaxe/conteudo'
import { aplicarCartaNaAtividade, aplicarCartaNaReceita, NIVEL_MAXIMO_DE_PROFISSAO, type PrioridadeDeOficio, obterBonusDaFerramentaDeColeta, obterOportunidadeDeMinigame, obterXpDeProfissaoParaProximoNivel, type PartidaLocal, type IdDaProfissao, type DefinicaoDeAtividadeOciosa, type DefinicaoDeReceitaDeFabricacao } from '@paralaxe/dominio'
import IndicadorDeProgressoOcioso from '../IndicadorDeProgressoOcioso'
import { IconeDoJogo, ComparacaoDeEquipamento } from '@/components/jogo'
import { obterIconeDoItem, obterIconeDoProduto, iconeDeProfissaoPorId } from '@/iconesDosRecursos'
import { rotulosDosItens, rotulosDasProfissoes } from '@/rotulosDoJogo'
import { Button, Card, Checkbox, ProgressBar, TextField } from '@/components/ui'
import { SeletorDeOficios } from '../SeletorDeOficios/SeletorDeOficios'
import { CenaDoOficio } from '../CenaDoOficio/CenaDoOficio'
import estilos from './TelaDeAtividades.module.css'
import PainelRapido from '@/features/navegacao/PainelRapido'
import { obterSugestaoDePrioridadeDaJornada } from '@/services/sugestaoDePrioridade'
import type { ResultadoDaAberturaDePacote } from '@paralaxe/dominio'
import { Modal } from '@/components/ui/Modal'

type PropriedadesDeTelaDeAtividades = {
  partida: PartidaLocal
  ultimoResultadoDoTrabalho: string | null
  profissaoSelecionada: IdDaProfissao
  aoSelecionarProfissao: (profissao: IdDaProfissao) => void
  aoIniciarAtividade: (id: string) => Promise<void>
  aoIniciarAtividadeSecundaria: (id: string) => Promise<void>
  aoPararAtividadeSecundaria: () => Promise<void>
  aoIniciarAtividadeTerciaria: (id: string) => Promise<void>
  aoPararAtividadeTerciaria: () => Promise<void>
  aoIniciarReceita: (id: string) => Promise<void>
  aoIniciarReceitaSecundaria: (id: string) => Promise<void>
  aoPararReceitaSecundaria: () => Promise<void>
  aoIniciarReceitaTerciaria: (id: string) => Promise<void>
  aoPararReceitaTerciaria: () => Promise<void>
  aoAlterarPrioridade: (prioridade: PrioridadeDeOficio) => Promise<void>
  aoResponderMinigame: (profissao: IdDaProfissao, resposta: number) => Promise<void>
  aoPararTrabalho: () => Promise<void>
  aoPrestigiarProfissao: (id: IdDaProfissao) => Promise<void>
  aoAbrirPacoteDeCartas: () => Promise<Pick<ResultadoDaAberturaDePacote, 'cartasReveladas' | 'cartasNovas' | 'fragmentosRecebidos'>>
  aoConverterFragmentosEmPacote: () => Promise<void>
  aoEquiparCarta: (profissao: IdDaProfissao, idDaCarta: string | null) => Promise<void>
  aoTrilhaReceita: (idDaReceita: string) => Promise<void>
}

/** Filtra o catálogo pela profissão selecionada e combina requisitos com o inventário para explicar as ações disponíveis. */
export default function TelaDeAtividades({ partida, ultimoResultadoDoTrabalho, profissaoSelecionada, aoSelecionarProfissao, aoIniciarAtividade, aoIniciarAtividadeSecundaria, aoPararAtividadeSecundaria, aoIniciarAtividadeTerciaria, aoPararAtividadeTerciaria, aoIniciarReceita, aoIniciarReceitaSecundaria, aoPararReceitaSecundaria, aoIniciarReceitaTerciaria, aoPararReceitaTerciaria, aoAlterarPrioridade, aoResponderMinigame, aoPararTrabalho, aoPrestigiarProfissao, aoAbrirPacoteDeCartas, aoConverterFragmentosEmPacote, aoEquiparCarta, aoTrilhaReceita }: PropriedadesDeTelaDeAtividades) {
  const { executar: agir, pendente, mensagem: acaoErro, limparMensagem } = useAcaoAssincrona()
  const [busca, definirBusca] = useState('')
  const [mostrarBloqueados, definirMostrarBloqueados] = useState(false)
  const [revelacaoDoPacote, definirRevelacaoDoPacote] = useState<Pick<ResultadoDaAberturaDePacote, 'cartasReveladas' | 'cartasNovas' | 'fragmentosRecebidos'> | null>(null)
  const [abrindoPacote, definirAbrindoPacote] = useState(false)
  const [confirmacao, definirConfirmacao] = useState<{ nome: string; acao: () => Promise<void> } | null>(null)
  const progresso = partida.profissoes[profissaoSelecionada]
  const cartasDaProfissao = CARTAS_DA_PROFISSAO.filter(carta => carta.idDaProfissao === profissaoSelecionada)
  const cartasObtidas = cartasDaProfissao.filter(carta => partida.cartas.idsDasCartasObtidas.includes(carta.id))
  const cartaEquipada = partida.cartas.cartasEquipadasPorProfissao[profissaoSelecionada] ?? null
  const proximoNivelXp = obterXpDeProfissaoParaProximoNivel(progresso.nivel)
  const atividades: readonly DefinicaoDeAtividadeOciosa[] = ATIVIDADES_OCIOSAS_INICIAIS.filter((atividade) => atividade.idDaProfissao === profissaoSelecionada)
  // Reforço precisa de uma instância escolhida; sua entrada permanece em Personagem → Equipamento.
  const receitas: readonly DefinicaoDeReceitaDeFabricacao[] = RECEITAS_INICIAIS_DE_FABRICACAO.filter((receita) => receita.idDaProfissao === profissaoSelecionada && receita.saida.tipo !== "equipamento-reforco")
  const ocioso = ATIVIDADES_OCIOSAS_INICIAIS.find((atividade) => atividade.id === partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade)
  const secundaria = ATIVIDADES_OCIOSAS_INICIAIS.find(a => a.id === partida.ocioso.atividadeSecundaria?.idDaDefinicaoDaAtividade)
  const terciaria = ATIVIDADES_OCIOSAS_INICIAIS.find(a => a.id === partida.ocioso.atividadeTerciaria?.idDaDefinicaoDaAtividade)
  const fabricar = RECEITAS_INICIAIS_DE_FABRICACAO.find((receita) => receita.id === partida.fabricacao.receitaAtiva?.idDaDefinicaoDaReceita)
  const receitaSecundaria = RECEITAS_INICIAIS_DE_FABRICACAO.find(r => r.id === partida.fabricacao.receitaSecundaria?.idDaDefinicaoDaReceita)
  const receitaTerciaria = RECEITAS_INICIAIS_DE_FABRICACAO.find(r => r.id === partida.fabricacao.receitaTerciaria?.idDaDefinicaoDaReceita)
  const trabalho = ocioso?.nomeDoResultado ?? fabricar?.nome
  const sugestao = obterSugestaoDePrioridadeDaJornada(partida)
  const minigame = obterOportunidadeDeMinigame(partida, profissaoSelecionada, new Date().toISOString())
  const ativoProfissao = ocioso?.idDaProfissao ?? fabricar?.idDaProfissao
  const possuido = (id: string) => partida.personagem.inventario.find((pilha) => pilha.idDaDefinicao === id)?.quantidade ?? 0

  /** Troca a consulta e limpa o erro anterior, sem chamar início, parada ou persistência de atividade. */
  function escolherProfissao(profissao: IdDaProfissao) {
    limparMensagem()
    definirBusca('')
    aoSelecionarProfissao(profissao)
  }

  function iniciarPrincipal(nome: string, acao: () => Promise<void>) {
    if (trabalho) definirConfirmacao({ nome, acao })
    else void agir(acao)
  }
  const normalizar = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR')
  const corresponde = (nome: string) => normalizar(nome).includes(normalizar(busca.trim()))
  const nivelLiberado = (opcao: DefinicaoDeAtividadeOciosa | DefinicaoDeReceitaDeFabricacao) => progresso.nivel >= opcao.nivelExigidoDaProfissao && progresso.prestigio >= (opcao.prestigioExigido ?? 0)
  const atividadesVisiveis = atividades.filter(a => corresponde(a.nomeDoResultado) && (mostrarBloqueados || nivelLiberado(a) || [ocioso?.id, secundaria?.id, terciaria?.id].includes(a.id)))
  const receitasVisiveis = receitas.filter(r => corresponde(r.nome) && (mostrarBloqueados || nivelLiberado(r) || [fabricar?.id, receitaSecundaria?.id, receitaTerciaria?.id].includes(r.id)))

  return (
    <section className="funcionalidade-telaDoJogo atividades-telaDoJogo" aria-label="Atividades">
      <div className="telaDoJogo-tituloDaSecao">
        <div><p className="secao-chamada">Ofícios da Cidade Livre</p><h1 className={`destaque-titulo ${estilos.pageTitle}`}><IconeDoJogo icone={iconeDeProfissaoPorId[profissaoSelecionada]} tamanho={24} />{rotulosDasProfissoes[profissaoSelecionada]}</h1></div>
        <span className={`atividade-estado ${ativoProfissao === profissaoSelecionada ? "atividade-estado--executando" : ''}`}>{ativoProfissao === profissaoSelecionada ? 'EM ATIVIDADE' : 'EM CONSULTA'}</span>
      </div>
      <div className={estilos.layout}>
        <SeletorDeOficios selecionado={profissaoSelecionada} profissoes={partida.profissoes} emCurso={ativoProfissao} aoSelecionar={escolherProfissao} />
        <div className="atividades-areaDeTrabalho" aria-busy={pendente}>
          <div className={estilos.workbench}>
            <div className={`atividade-etapa ${estilos.stage}`}>
              <CenaDoOficio profissao={profissaoSelecionada} legenda={atividades[0]?.nome ?? rotulosDasProfissoes[profissaoSelecionada]} emAtividade={ativoProfissao === profissaoSelecionada} />
              <div className={`atividade-atualizado ${estilos.currentActivity}`}>
                {ativoProfissao === profissaoSelecionada ? <>
                  <IndicadorDeProgressoOcioso partida={partida} />
                  {secundaria ? <div aria-label="Coleta secundária em andamento">
                    <p className="secao-chamada">Trabalho secundário · Coleta</p>
                    <IndicadorDeProgressoOcioso partida={partida} espaco="secundaria" compacto />
                    <Button variant="secondary" size="sm" disabled={pendente} onClick={() => void agir(aoPararAtividadeSecundaria)}>Parar coleta secundária</Button>
                  </div> : null}
                  {terciaria ? <div aria-label="Coleta terciária em andamento">
                    <p className="secao-chamada">Terceiro trabalho · Coleta</p>
                    <IndicadorDeProgressoOcioso partida={partida} espaco="terciaria" compacto />
                    <Button variant="secondary" size="sm" disabled={pendente} onClick={() => void agir(aoPararAtividadeTerciaria)}>Parar terceira coleta</Button>
                  </div> : null}
                  {receitaSecundaria ? <div aria-label="Produção secundária em andamento">
                    <p className="secao-chamada">Trabalho secundário · Produção</p>
                    <IndicadorDeProgressoOcioso partida={partida} espaco="secundaria" compacto />
                    <Button variant="secondary" size="sm" disabled={pendente} onClick={() => void agir(aoPararReceitaSecundaria)}>Parar produção secundária</Button>
                  </div> : null}
                  {receitaTerciaria ? <div aria-label="Produção terciária em andamento">
                    <p className="secao-chamada">Terceiro trabalho · Produção</p>
                    <IndicadorDeProgressoOcioso partida={partida} espaco="terciaria" compacto />
                    <Button variant="secondary" size="sm" disabled={pendente} onClick={() => void agir(aoPararReceitaTerciaria)}>Parar terceira produção</Button>
                  </div> : null}
                </> : <div className="atividade-pronto">
                  <h2>{receitas.length ? 'Escolha uma receita' : 'Escolha um recurso'}</h2>
                  <p>{trabalho ? `${trabalho} continua em curso. Iniciar uma nova tarefa substitui a atual.` : receitas.length ? 'Confira os materiais e inicie a produção.' : 'Escolha um recurso abaixo e inicie a coleta.'}</p>
                  {ativoProfissao ? <div className="atividade-pronto-atalho"><Button variant="secondary" size="sm" onClick={() => escolherProfissao(ativoProfissao)}>Ver atividade em curso →</Button></div> : null}
                </div>}
                <div className="atividade-atualizado-acoes">
                  {ativoProfissao === profissaoSelecionada ? <Button variant="secondary" disabled={pendente} onClick={() => void agir(aoPararTrabalho)}>Parar atividade</Button> : null}
                </div>
              </div>
            </div>
            <div className={`profissao-nivel-faixa ${estilos.levelStrip}`}>
              <strong>Nível {progresso.nivel}</strong>
              {proximoNivelXp ? <><ProgressBar max={proximoNivelXp} value={progresso.xp} label={`XP de ${rotulosDasProfissoes[profissaoSelecionada]} até o próximo nível`} /><span>{progresso.xp} / {proximoNivelXp} XP</span></> : <span>Nível máximo da versão · {progresso.xp} XP</span>}
              {progresso.prestigio >= 2 && ativoProfissao === profissaoSelecionada ? (
                <div aria-label="Prioridade dos trabalhos">
                  <p className="secao-chamada">Prestígio II · Prioridade dos trabalhos</p>
                  {(['equilibrado', 'principal', 'secundaria'] as const).map(opcao => {
                    const atual = ocioso ? partida.ocioso.prioridade ?? 'equilibrado' : partida.fabricacao.prioridade ?? 'equilibrado'
                    const nome = opcao === 'equilibrado' ? 'Equilibrado' : opcao === 'principal' ? 'Prioridade Principal' : 'Prioridade Secundária'
                    return <Button key={opcao} variant={atual === opcao ? 'primary' : 'secondary'} size="sm"
                      disabled={pendente || atual === opcao} onClick={() => void agir(() => aoAlterarPrioridade(opcao))}>{nome}</Button>
                  })}
                  {sugestao ? <div className={estilos.sugestao} role="note">
                    <strong>Recomendação da Jornada: {sugestao.prioridade === 'equilibrado' ? 'Equilibrado' : sugestao.prioridade === 'principal' ? 'Prioridade principal' : 'Prioridade secundária'}</strong>
                    <p>{sugestao.motivo} A decisão final é sua.</p>
                    <details className={estilos.comparacao}>
                      <summary>Comparar as 3 prioridades</summary>
                      <ol>
                        {sugestao.opcoes.map(opcao => (
                          <li key={opcao.id}>
                            <strong>{opcao.id === 'equilibrado' ? 'Equilibrado' : opcao.id === 'principal' ? 'Principal' : 'Secundária'} · {(opcao.pontuacao * 100).toFixed(0)}/100</strong>
                            <span>{opcao.motivo}</span>
                          </li>
                        ))}
                      </ol>
                    </details>
                    {(ocioso ? partida.ocioso.prioridade ?? 'equilibrado' : partida.fabricacao.prioridade ?? 'equilibrado') !== sugestao.prioridade
                      ? <Button variant="secondary" size="sm" disabled={pendente} onClick={() => void agir(() => aoAlterarPrioridade(sugestao.prioridade))}>Aplicar sugestão</Button>
                      : <span>A prioridade recomendada já está ativa.</span>}
                  </div> : null}
                </div>
              ) : null}
              <details><summary>Detalhes</summary><p>Prestígio: {progresso.prestigio}. Prestígio I permite dois trabalhos do mesmo Ofício; II permite ajustar a prioridade; III permite três. O prazo de cada trabalho considera a prioridade selecionada.</p></details>
              {progresso.nivel >= NIVEL_MAXIMO_DE_PROFISSAO && progresso.prestigio < 3 ? <Button variant="primary" disabled={pendente || Boolean(partida.ocioso.atividadeAtiva || partida.ocioso.atividadeSecundaria || partida.ocioso.atividadeTerciaria || partida.fabricacao.receitaAtiva || partida.fabricacao.receitaSecundaria || partida.fabricacao.receitaTerciaria)} onClick={() => void agir(() => aoPrestigiarProfissao(profissaoSelecionada))}>Realizar Prestígio {progresso.prestigio + 1} · reiniciar ofício</Button> : null}
            </div>
          </div>
          <section className={estilos.collection} aria-label="Coleção de cartas da profissão">
            <header className={estilos.collectionHeader}>
              <div><p className={estilos.collectionEyebrow}>Arquivo dos ofícios · Coleção</p><h2>Cartas de {rotulosDasProfissoes[profissaoSelecionada]}</h2><p>Uma carta equipada especializa o ritmo ou a maestria deste ofício.</p></div>
              <div className={estilos.collectionSeal} aria-label={`${cartasObtidas.length} de ${cartasDaProfissao.length} cartas deste ofício`}><strong>{cartasObtidas.length}<span>/{cartasDaProfissao.length}</span></strong><small>descobertas</small></div>
            </header>
            <div className={estilos.collectionLedger}>
              <div className={estilos.collectionProgress}><div><span>Coleção completa</span><strong>{partida.cartas.idsDasCartasObtidas.length}/14</strong></div><ProgressBar value={partida.cartas.idsDasCartasObtidas.length} max={14} label="Progresso da coleção de cartas" /></div>
              <div className={estilos.packResources}><div><IconeDoJogo icone="livro-abrir" tamanho={20} /><strong>{partida.cartas.pacotesDisponiveis}</strong><span>pacotes</span></div><div><IconeDoJogo icone="cristal-bruto" tamanho={20} /><strong>{partida.cartas.fragmentos}</strong><span>fragmentos</span></div></div>
              <div className={estilos.packActions}>
                <Button variant="primary" disabled={pendente || abrindoPacote || partida.cartas.pacotesDisponiveis < 1} aria-busy={abrindoPacote}
                  onClick={() => { if (abrindoPacote || pendente) return; definirAbrindoPacote(true); void agir(async () => { const resultado = await aoAbrirPacoteDeCartas(); definirRevelacaoDoPacote(resultado) }).finally(() => definirAbrindoPacote(false)) }}>
                  {abrindoPacote ? 'Abrindo arquivo…' : 'Abrir pacote'}
                </Button>
                <Button variant="secondary" disabled={pendente || abrindoPacote || partida.cartas.fragmentos < 3} onClick={() => void agir(aoConverterFragmentosEmPacote)}>Reunir 3 fragmentos</Button>
              </div>
            </div>
            {cartasObtidas.length ? <div className={estilos.cardsGrid}>
              {cartasObtidas.map(carta => {
                const equipada = cartaEquipada === carta.id
                const efeito = carta.efeito.bonusXpPercentual > 0 ? `+${carta.efeito.bonusXpPercentual}% XP por ciclo` : `${carta.efeito.reducaoDeTempoPercentual}% menos tempo por ciclo`
                return <article className={estilos.professionCard} key={carta.id} data-rarity={carta.raridade} data-equipped={equipada || undefined}>
                  <div className={estilos.professionCardHead}><span className={estilos.cardRarity}>{carta.raridade === 'incomum' ? 'Incomum' : 'Comum'}</span>{equipada ? <span className={estilos.equippedSeal}>Em uso</span> : null}</div>
                  <div className={estilos.professionCardEmblem}><IconeDoJogo icone={iconeDeProfissaoPorId[profissaoSelecionada]} tamanho={34} /></div>
                  <h3>{carta.nome}</h3><p>{carta.descricao}</p><strong className={estilos.cardEffect}>{efeito}</strong>
                  <Button variant={equipada ? 'secondary' : 'primary'} size="sm" disabled={pendente || abrindoPacote} onClick={() => void agir(() => aoEquiparCarta(profissaoSelecionada, equipada ? null : carta.id))}>{equipada ? 'Remover especialização' : cartaEquipada ? 'Substituir equipada' : 'Equipar carta'}</Button>
                </article>
              })}
            </div> : <div className={estilos.collectionEmpty}><IconeDoJogo icone="livro-abrir" tamanho={30} /><div><strong>Este fólio ainda está em branco.</strong><p>Abra um pacote para procurar as cartas de {rotulosDasProfissoes[profissaoSelecionada]}.</p></div></div>}
            <p className={estilos.collectionNote}>Novos pacotes também chegam ao alcançar os níveis 10, 20, …, 90 de cada profissão. Repetidas se tornam fragmentos; três fragmentos formam outro pacote.</p>
          </section>
          {minigame ? <Card appearance="soft" aria-label="Minigame opcional do Ofício">
            <p className="secao-chamada">Oportunidade opcional · {minigame.nome}</p>
            <h2>Desafio de {rotulosDasProfissoes[profissaoSelecionada]}</h2>
            <p>{minigame.instrucao}</p>
            <div className="botao-linhaDeDados">
              {minigame.opcoes.map((opcao, indice) => (
                <Button key={opcao} size="sm" variant="secondary" disabled={pendente}
                  onClick={() => void agir(() => aoResponderMinigame(profissaoSelecionada, indice))}>{opcao}</Button>
              ))}
            </div>
            <p className="atenuado">Acerto: +4 XP por ciclo durante 3 minutos. Errar não afeta a produção automática.</p>
          </Card> : null}
          {acaoErro ? <p className="informacao-alerta" role="alert">{acaoErro}</p> : null}
          <div className={estilos.options}>
            <div className={estilos.optionsHeading}><h2>{receitas.length ? 'Receitas conhecidas' : 'Recursos disponíveis'}</h2><span>Rendimento por ciclo</span></div>
            <div className={estilos.catalogControls}>
              <TextField label="Buscar recurso ou receita" value={busca} onChange={event => definirBusca(event.target.value)} placeholder="Buscar recurso ou receita" />
              <Checkbox className={estilos.futureFilter} label="Mostrar bloqueados" checked={mostrarBloqueados} onChange={event => definirMostrarBloqueados(event.target.checked)} />
              <p className="atenuado" role="status">{atividadesVisiveis.length + receitasVisiveis.length} de {atividades.length + receitas.length} opções</p>
            </div>
            {trabalho ? <p className={estilos.replacement}>Iniciar outro trabalho principal pede confirmação e encerra as atividades em curso.</p> : null}
            {atividadesVisiveis.map((atividade) => {
              const ativo = ocioso?.id === atividade.id
              const ativaSecundaria = secundaria?.id === atividade.id
              const ativaTerciaria = terciaria?.id === atividade.id
              const podeIniciarTerciaria = progresso.prestigio >= 3 && !!secundaria && ocioso?.idDaProfissao === profissaoSelecionada && !ativo && !ativaSecundaria && !ativaTerciaria
              const podeIniciarSecundaria = progresso.prestigio >= 1 && ocioso?.idDaProfissao === profissaoSelecionada && !ativo && !ativaSecundaria && !terciaria
              const desbloqueado = progresso.nivel >= atividade.nivelExigidoDaProfissao && progresso.prestigio >= (atividade.prestigioExigido ?? 0)
              const bonusFerramenta = obterBonusDaFerramentaDeColeta(partida, atividade, obterDefinicaoDeEquipamento)
              const atividadeComCarta = aplicarCartaNaAtividade(partida, atividade, CARTAS_DA_PROFISSAO)
              return <Card appearance="soft" className={estilos.option} data-active={ativo || ativaSecundaria || ativaTerciaria || undefined} key={atividade.id}>
                <div className="item-miniatura" aria-hidden="true"><IconeDoJogo icone={obterIconeDoItem(atividade.idDaDefinicaoDoItemProduzido)} tamanho={40} /></div>
                <div className={estilos.optionBody}>
                  <div className={estilos.optionTitle}><h2>{atividade.nomeDoResultado}</h2><span>Possuído: <strong>{possuido(atividade.idDaDefinicaoDoItemProduzido)}</strong></span></div>
                  <p className={estilos.yield}>+1 por ciclo · {atividadeComCarta.segundosPorAcao}s · +{atividadeComCarta.xpDeProfissaoPorAcao + bonusFerramenta} XP{bonusFerramenta ? ` (ferramenta +${bonusFerramenta})` : ''}</p>
                  {!desbloqueado ? <p className="informacao-alerta">Requer {rotulosDasProfissoes[profissaoSelecionada]} no nível {atividade.nivelExigidoDaProfissao}{atividade.prestigioExigido ? ` e Prestígio ${atividade.prestigioExigido}` : ''}.</p> : null}
                  <Button variant={ativo ? 'secondary' : 'primary'} size="sm" disabled={pendente || !desbloqueado} aria-label={ativo ? `Parar coleta de ${atividade.nomeDoResultado}` : `Coletar ${atividade.nomeDoResultado}`} onClick={() => ativo ? void agir(aoPararTrabalho) : iniciarPrincipal(atividade.nomeDoResultado, () => aoIniciarAtividade(atividade.id))}>{ativo ? 'Em curso · Parar' : `Coletar ${atividade.nomeDoResultado}`}</Button>
                  {ativaTerciaria ? <Button variant="secondary" size="sm" disabled={pendente} aria-label={`Parar terceira coleta de ${atividade.nomeDoResultado}`} onClick={() => void agir(aoPararAtividadeTerciaria)}>Terciária · Parar</Button>
                    : podeIniciarTerciaria ? <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado} aria-label={`Adicionar terceira coleta de ${atividade.nomeDoResultado}`} onClick={() => void agir(() => aoIniciarAtividadeTerciaria(atividade.id))}>Adicionar terceira coleta</Button> : null}
                  {ativaSecundaria ? <Button variant="secondary" size="sm" disabled={pendente} aria-label={`Parar coleta secundária de ${atividade.nomeDoResultado}`} onClick={() => void agir(aoPararAtividadeSecundaria)}>Secundária · Parar</Button>
                    : podeIniciarSecundaria ? <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado} aria-label={`Adicionar coleta secundária de ${atividade.nomeDoResultado}`} onClick={() => void agir(() => aoIniciarAtividadeSecundaria(atividade.id))}>Adicionar coleta secundária</Button> : null}
                </div>
              </Card>
            })}
            {receitasVisiveis.map((receita) => {
              const receitaComCarta = aplicarCartaNaReceita(partida, receita, CARTAS_DA_PROFISSAO)
              const ativo = fabricar?.id === receita.id
              const ativaSecundaria = receitaSecundaria?.id === receita.id
              const ativaTerciaria = receitaTerciaria?.id === receita.id
              const podeIniciarTerciaria = progresso.prestigio >= 3 && !!receitaSecundaria && fabricar?.idDaProfissao === profissaoSelecionada && receita.saida.tipo !== 'equipamento-reforco' && !ativo && !ativaSecundaria && !ativaTerciaria
              const podeIniciarSecundaria = progresso.prestigio >= 1 && fabricar?.idDaProfissao === profissaoSelecionada
                && fabricar.saida.tipo !== 'equipamento-reforco' && receita.saida.tipo !== 'equipamento-reforco'
                && !ativo && !ativaSecundaria && !receitaTerciaria
              // Esta verificação orienta os botões. O domínio revalida os ingredientes ao executar a operação sobre o estado atual.
              const suficiente = receita.ingredientes.every((ingrediente) => possuido(ingrediente.idDaDefinicao) >= ingrediente.quantidade)
              const dificuldadeRequerida = 'dificuldadeRequerida' in receita ? receita.dificuldadeRequerida : null
              const dificuldadeLiberada = !dificuldadeRequerida ||
                Boolean(partida.masmorra.dificuldadesConcluidas?.includes(dificuldadeRequerida))
              const desbloqueado = progresso.nivel >= receita.nivelExigidoDaProfissao &&
                progresso.prestigio >= (receita.prestigioExigido ?? 0) && dificuldadeLiberada
              return <Card appearance="soft" className={estilos.option} data-active={ativo || ativaSecundaria || ativaTerciaria || undefined} key={receita.id}>
                <div className="item-miniatura" aria-hidden="true">
                  <IconeDoJogo icone={receita.saida.tipo === 'equipamento-reforco' ? 'ferreiro' : obterIconeDoProduto(receita.saida)} tamanho={40} alternativa={receita.saida.nome.slice(0, 1)} />
                </div>
                <div className={estilos.optionBody}>
                  <h2>{receita.nome}</h2>
                  <p className={estilos.yield}>{receita.saida.tipo === 'item' ? `${receita.saida.quantidade} ${receita.saida.nome}` : `1 ${receita.saida.nome}`} · {receitaComCarta.segundosPorAcao}s por ciclo · +{receitaComCarta.xpDeProfissaoPorAcao} XP</p>
                  <div className={estilos.ingredients}>
                    {receita.ingredientes.map((ingrediente) => {
                      const quantidade = possuido(ingrediente.idDaDefinicao)
                      const faltante = Math.max(0, ingrediente.quantidade - quantidade)
                      // Os atalhos de materiais procuram tanto coleta direta quanto uma receita intermediária que produza o ingrediente.
                      const origem = ATIVIDADES_OCIOSAS_INICIAIS.find((atividade) => atividade.idDaDefinicaoDoItemProduzido === ingrediente.idDaDefinicao)
                      const producaoOrigem = RECEITAS_INICIAIS_DE_FABRICACAO.find((candidato) => candidato.saida.tipo === 'item' && candidato.saida.idDaDefinicao === ingrediente.idDaDefinicao)
                      const origemProfissao = origem?.idDaProfissao ?? producaoOrigem?.idDaProfissao
                      return (
                        <div className={estilos.ingredientRow} key={ingrediente.idDaDefinicao}>
                          <IconeDoJogo icone={obterIconeDoItem(ingrediente.idDaDefinicao)} tamanho={24} />
                          <span>
                            {rotulosDosItens[ingrediente.idDaDefinicao] ?? ingrediente.idDaDefinicao}
                            <strong>{quantidade} / {ingrediente.quantidade}</strong>
                            {faltante ? <small>Faltam {faltante}</small> : null}
                          </span>
                          {faltante && origemProfissao ? <Button variant="secondary" size="sm" onClick={() => escolherProfissao(origemProfissao)}>Ver {rotulosDasProfissoes[origemProfissao]} →</Button> : null}
                        </div>
                      )
                    })}
                  </div>
                  {receita.saida.tipo === 'equipamento' ? <details className={estilos.recipeDetails}>
                    <summary>Comparar com o equipamento atual</summary>
                    <ComparacaoDeEquipamento partida={partida} idDaReceita={receita.id} />
                  </details> : null}

                  {!dificuldadeLiberada && dificuldadeRequerida
                    ? <p className="informacao-alerta">Requer concluir Dún Liath na dificuldade {dificuldadeRequerida}.</p>
                    : null}                  {!nivelLiberado(receita) ? <p className="informacao-alerta">Requer {rotulosDasProfissoes[profissaoSelecionada]} no nível {receita.nivelExigidoDaProfissao}{receita.prestigioExigido ? ` e Prestígio ${receita.prestigioExigido}` : ''}.</p> : null}
                  <div className="botao-linhaDeDados"><Button variant={ativo ? 'secondary' : 'primary'} size="sm" disabled={pendente || (!ativo && (!suficiente || !desbloqueado))} aria-label={ativo ? `Parar produção de ${receita.nome}` : suficiente ? `Iniciar produção de ${receita.nome}` : `Faltam materiais para ${receita.nome}`} onClick={() => ativo ? void agir(aoPararTrabalho) : iniciarPrincipal(receita.nome, () => aoIniciarReceita(receita.id))}>{ativo ? 'Em curso · Parar' : suficiente ? 'Iniciar produção' : 'Faltam materiais'}</Button>
                    {ativaTerciaria ? <Button variant="secondary" size="sm" disabled={pendente} aria-label={`Parar terceira produção de ${receita.nome}`} onClick={() => void agir(aoPararReceitaTerciaria)}>Terciária · Parar</Button>
                      : podeIniciarTerciaria ? <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado || !suficiente} aria-label={`Adicionar terceira produção de ${receita.nome}`} onClick={() => void agir(() => aoIniciarReceitaTerciaria(receita.id))}>Adicionar terceira produção</Button> : null}
                    {ativaSecundaria ? <Button variant="secondary" size="sm" disabled={pendente} aria-label={`Parar produção secundária de ${receita.nome}`} onClick={() => void agir(aoPararReceitaSecundaria)}>Secundária · Parar</Button>
                      : podeIniciarSecundaria ? <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado || !suficiente} aria-label={`Adicionar produção secundária de ${receita.nome}`} onClick={() => void agir(() => aoIniciarReceitaSecundaria(receita.id))}>Adicionar produção secundária</Button> : null}
                    <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado} aria-label={`Acompanhar ${receita.nome} na Jornada`} onClick={() => void agir(() => aoTrilhaReceita(receita.id))}>{partida.jornada.meta?.idDaDefinicaoDaReceita === receita.id ? 'Ver meta na Jornada' : 'Acompanhar na Jornada'}</Button></div>
                </div>
              </Card>
            })}
            {!atividadesVisiveis.length && !receitasVisiveis.length && (atividades.length > 0 || receitas.length > 0) ? <p className="atenuado">Nenhuma opção corresponde à consulta. Limpe a busca ou mostre os níveis futuros.</p> : null}
            {!atividades.length && !receitas.length ? <Card><h2>Sem receitas disponíveis</h2><p className="atenuado">As melhorias de equipamentos desta configuração ficam em Personagem → Equipamento.</p></Card> : null}
          </div>
          <p className={estilos.result}><span>Última conclusão</span><strong>{ultimoResultadoDoTrabalho ?? 'Os resultados da atividade aparecerão aqui.'}</strong></p>
        </div>
      </div>
      {revelacaoDoPacote ? <Modal className={estilos.revealModal} labelledBy="titulo-revelacao-pacote" describedBy="descricao-revelacao-pacote" onClose={() => definirRevelacaoDoPacote(null)}>
        <header className={estilos.revealHeader}><div><p className={estilos.collectionEyebrow}>Arquivo dos ofícios · Pacote aberto</p><h2 id="titulo-revelacao-pacote">Três cartas vieram à luz</h2><p id="descricao-revelacao-pacote">A abertura foi salva. Confira as descobertas e os efeitos de cada ofício.</p></div><Button variant="secondary" onClick={() => definirRevelacaoDoPacote(null)}>Fechar</Button></header>
        <ol className={estilos.revealCards}>{revelacaoDoPacote.cartasReveladas.map((carta,indice)=>{const nova=revelacaoDoPacote.cartasNovas.some(item=>item.id===carta.id);const efeito=carta.efeito.bonusXpPercentual>0?`+${carta.efeito.bonusXpPercentual}% de XP por ciclo`:`${carta.efeito.reducaoDeTempoPercentual}% menos tempo por ciclo`;return <li className={estilos.revealCard} data-rarity={carta.raridade} data-new={nova||undefined} key={carta.id}><div className={estilos.professionCardHead}><span className={estilos.cardRarity}>{carta.raridade==='incomum'?'Incomum':'Comum'}</span><strong>{nova?'Nova descoberta':'Duplicata'}</strong></div><div className={estilos.professionCardEmblem}><IconeDoJogo icone={iconeDeProfissaoPorId[carta.idDaProfissao]} tamanho={42}/></div><p className={estilos.cardProfession}>{rotulosDasProfissoes[carta.idDaProfissao]}</p><h3>{carta.nome}</h3><p>{carta.descricao}</p><strong className={estilos.cardEffect}>{efeito}</strong><span className={estilos.cardIndex}>0{indice+1}/03</span></li>})}</ol>
        <footer className={estilos.revealFooter}><div><strong>{revelacaoDoPacote.cartasNovas.length} novas cartas</strong><span>{revelacaoDoPacote.fragmentosRecebidos} fragmentos recuperados de duplicatas</span></div><Button variant="primary" onClick={() => definirRevelacaoDoPacote(null)}>Guardar descobertas</Button></footer>
      </Modal> : null}
      {confirmacao ? <PainelRapido rotulo="Trocar trabalho principal" aoFechar={() => { if (!pendente) definirConfirmacao(null) }}>
        <h3>Iniciar {confirmacao.nome}?</h3>
        <p>Esta ação encerra os trabalhos abaixo. Os itens já obtidos permanecem no inventário.</p>
        <ul>{[trabalho, secundaria?.nomeDoResultado ?? receitaSecundaria?.nome, terciaria?.nomeDoResultado ?? receitaTerciaria?.nome].filter(Boolean).map((nome, indice) => <li key={indice}>{nome}</li>)}</ul>
        <p>A nova atividade começa após sua confirmação.</p>
        {acaoErro ? <p role="alert">{acaoErro}</p> : null}
        <div className="botao-linhaDeDados">
          <Button variant="secondary" disabled={pendente} onClick={() => definirConfirmacao(null)}>Manter trabalho atual</Button>
          <Button variant="primary" disabled={pendente} loading={pendente} onClick={() => { void agir(confirmacao.acao).then(ok => { if (ok) definirConfirmacao(null) }) }}>Confirmar troca</Button>
        </div>
      </PainelRapido> : null}
    </section>
  )
}


