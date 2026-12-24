import { BotaoDoGlossario } from '@/glossario/Glossario'
import { obterTomDaVida, obterTomDoDesfecho, obterTomDoRegistro } from '@/tons/tons'
import { rotulosDosRecursos } from "@/rotulosDoJogo";
import { useCombateDaEstrada, type PropriedadesDoCombateDaEstrada } from "@/hooks/useCombateDaEstrada";
/**
 * @file Preparação, apresentação e confirmação do serviço contra o lobo da estrada.
 * O domínio calcula a luta inteira antes da exibição; o temporizador desta tela revela
 * o registro aos poucos. Ao fim da apresentação, aplica o resultado e solicita sua gravação.
 */
import { Button, Card } from '@/components/ui';
import { obterDefinicaoDeHabilidadeDeCombate } from "@paralaxe/conteudo";
import { useEffect, useRef } from 'react';
import PreparoDeSuprimentos from '@/suprimentos/PreparoDeSuprimentos';
import CenaEmPixel from '@/vida/CenaEmPixel';
import RetratoVivo from '@/vida/RetratoVivo';
import { celebrar } from '@/vida/eventosDeVida';
import estilos from './BancadaDeCombate.module.css';

function formatoRecurso(valor: number) {
  return Math.max(0, Math.round(valor));
}

/** Resolve o ID da técnica para exibir nome, custo e recarga junto de sua prioridade. */
function habilidadeDetalhesAdicionais(habilidadeId: string | null) {
  if (!habilidadeId) return null;
  const habilidade = obterDefinicaoDeHabilidadeDeCombate(habilidadeId);
  if (!habilidade) return null;
  const recurso =
    habilidade.recurso && habilidade.custoDeRecurso !== undefined
      ? `${rotulosDosRecursos[habilidade.recurso] ?? habilidade.recurso} ${habilidade.custoDeRecurso} · `
      : "";
  return { habilidade, textoExibido: `${recurso}espera ${habilidade.segundosDeRecarga}s` };
}

/** Mantém resultado e tempo visível como estado transitório e usa callbacks para pausar trabalho e persistir a luta. */
export default function BancadaDeCombate(props: PropriedadesDoCombateDaEstrada) {
  const { partida, aoRetorno } = props;
  const { resultado, executando, visivelSegundos, mensagem, registroAbrir, definirRegistroAbrir,
    estatisticas, visivelRegistro, progresso, maisRecenteAvisoDeAtaque, iniciarLuta,
    repetirSemente, confirmarResultado, retomarTrabalho, falhaAoRetomar, falhaAoSalvar, salvando, reproduzindo, velocidade, mudarVelocidade, pular } = useCombateDaEstrada(props);
  // Cada novo registro já calculado pelo domínio vira um golpe na cena; o resultado não depende disso.
  const cenaRef = useRef<HTMLDivElement>(null);
  const golpesVisiveis = executando ? visivelRegistro.length : 0;
  useEffect(() => {
    if (golpesVisiveis > 0) celebrar(cenaRef.current, 'corte');
  }, [golpesVisiveis]);
  const habilidadeEspacos = partida.personagem.espacosDeHabilidadesAtivas;

  return (
    <section
      className={`funcionalidade-telaDoJogo combate-telaDoJogo ${estilos.screen} ${executando ? "combate-telaDoJogo--executando" : ""}`}
      aria-labelledby="combate-titulo"
    >
      <div className="telaDoJogo-tituloDaSecao">
        <h2 id="combate-titulo" className="destaque-titulo">Estrada Baixa</h2>
      </div>

      {falhaAoRetomar ? <div role="alert" className="informacao-alerta">
        <p>{mensagem}</p>
        <Button variant="primary" onClick={() => void retomarTrabalho()}>Voltar ao trabalho</Button>
      </div> : null}
      {falhaAoSalvar ? <div role="alert" className="informacao-alerta">
        <p>{mensagem} O resultado ainda não foi salvo.</p>
        <Button variant="primary" onClick={() => void confirmarResultado()}>Tentar salvar novamente</Button>
      </div> : null}
      {salvando ? <p role="status">Salvando…</p> : null}
      {!executando && !resultado ? (
        <div className="preparacao-disposicao">
          <div className={`contexto-arte contexto-arte--risco ${estilos.preparacaoCena}`} aria-hidden="true">
            <CenaEmPixel cena="estrada" />
            <RetratoVivo idDaClasse={partida.personagem.idDaClasse} compacto />
          </div>
          <Card as="aside" className="preparacao-resumo" data-alvo="luta">
            <h3>Lobo de Estrada</h3>
            <p className="atenuado">Uma luta curta. Seu trabalho para enquanto você luta e volta sozinho depois.</p>
            <Button
              variant="primary"
              fullWidth
              onClick={() => void iniciarLuta()}
            >
              Lutar
            </Button>
            {mensagem ? <p role="status" className="informacao-alerta">{mensagem}</p> : null}
          </Card>
        </div>
      ) : null}

      {/* Os recursos exibidos vêm do resultado calculado; a progressão temporal nesta versão se aplica à barra e ao registro. */}
      {executando || resultado ? (
        <>
          <div ref={cenaRef} className={`contexto-arte contexto-arte--combate ${estilos.combateCena}`} aria-hidden="true">
            <CenaEmPixel cena="estrada" />
            <RetratoVivo idDaClasse={partida.personagem.idDaClasse} compacto />
          </div>

          {reproduzindo ? (
            <div className={estilos.velocidades} role="group" aria-label="Velocidade da luta">
              {([1, 2, 4] as const).map((valor) => (
                <Button key={valor} size="sm" variant="filter" aria-pressed={velocidade === valor}
                  aria-label={`Velocidade ${valor} vezes`} onClick={() => mudarVelocidade(valor)}>{valor}×</Button>
              ))}
              <Button size="sm" variant="secondary" onClick={pular}>Pular luta</Button>
            </div>
          ) : null}

          <div className={estilos.combatGrid}>
            <Card className={estilos.combatant}>
              <p className="secao-chamada">Você</p>
              <h3>{partida.personagem.nome}</h3>
              <div className={estilos.resourcePile}>
                <div>
                  <span>Vida</span>
                  <strong data-tom={resultado ? obterTomDaVida(resultado.jogador.vida, resultado.jogador.vidaMaxima) : undefined}>
                    {resultado
                      ? `${formatoRecurso(resultado.jogador.vida)} / ${resultado.jogador.vidaMaxima}`
                      : estatisticas.vidaMaxima}
                  </strong>
                </div>
                <div>
                  <span>Mana</span>
                  <strong>
                    {resultado
                      ? `${formatoRecurso(resultado.jogador.mana)} / ${resultado.jogador.manaMaxima}`
                      : estatisticas.manaMaxima}
                  </strong>
                </div>
                <div>
                  <span>Fôlego</span>
                  <strong>
                    {resultado
                      ? `${formatoRecurso(resultado.jogador.folego)} / ${resultado.jogador.folegoMaximo}`
                      : estatisticas.folegoMaximo}
                  </strong>
                </div>
              </div>

              <div className="secao-divisor" />
              <p className="secao-chamada">Ordem das técnicas</p>
              <div className="tecnica-listar">
                {habilidadeEspacos.map((habilidadeId, indice) => {
                  const detalhesAdicionais = habilidadeDetalhesAdicionais(habilidadeId);
                  return (
                    <div
                      className="tecnica-linhaDeDados"
                      key={`${habilidadeId ?? "vazio"}-${indice}`}
                    >
                      <span className="prioridade-indice">{indice + 1}</span>
                      <div>
                        <strong>{detalhesAdicionais?.habilidade.nome ?? "Espaço vazio"}</strong>
                        <small>
                          {detalhesAdicionais?.textoExibido ?? "Nenhuma técnica"}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <div
                className={estilos.progressTrack}
                aria-label="Tempo do combate"
              >
                <span style={{ width: `${progresso}%` }} />
              </div>
              <div className={estilos.timingResources}>
                <span>Tempo {visivelSegundos.toFixed(1)}s</span>
                {resultado ? (
                  <span>Fim {resultado.duracaoEmSegundos.toFixed(1)}s</span>
                ) : null}
              </div>

              {maisRecenteAvisoDeAtaque ? (
                <div className={estilos.attackWarning} role="status">
                  <span className="secao-chamada">Cuidado</span>
                  <strong>{maisRecenteAvisoDeAtaque.mensagem}</strong>
                </div>
              ) : null}

              {mensagem ? (
                <p className="emLinha-mensagem" role="status">
                  {mensagem}
                </p>
              ) : null}

              {resultado && !executando ? (
                <div className={`${estilos.combatResult} ${resultado.desfecho === 'derrota' ? estilos.defeat : ''}`}>
                  <h3 data-tom={obterTomDoDesfecho(resultado.desfecho)}>
                    {resultado.desfecho === "vitoria"
                      ? "Vitória"
                      : resultado.desfecho === "derrota"
                        ? "Derrota"
                        : "Combate encerrado"}
                  </h3>
                  <p className="atenuado">
                    {resultado.duracaoEmSegundos.toFixed(1)}s ·{" "}
                    <span data-tom={resultado.xpConcedido > 0 ? 'ganho' : undefined}>{resultado.xpConcedido} XP</span>
                  </p>
                  <div className="botao-linhaDeDados">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={aoRetorno}
                    >
                      Voltar à Aventura
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={repetirSemente}
                    >
                      Ver de novo
                    </Button>
                  </div>
                </div>
              ) : null}

              <div className={estilos.combatLogSection}>
                <Button
                  variant="secondary"
                  onClick={() => definirRegistroAbrir((atual) => !atual)}
                  aria-expanded={registroAbrir}
                >
                  {registroAbrir ? "Esconder golpes" : "Ver golpes"}
                </Button>
                {registroAbrir ? (
                  <div className={estilos.combatLog} aria-live="polite">
                    {visivelRegistro.length === 0 ? (
                      <p className="atenuado">
                        Nenhum golpe ainda.
                      </p>
                    ) : null}
                    {visivelRegistro.map((entrada, indice) => (
                      <div
                        className={estilos.logEntry}
                        data-type={entrada.tipo}
                        key={`${entrada.instanteEmSegundos}-${indice}`}
                      >
                        <time>{entrada.instanteEmSegundos.toFixed(1)}s</time>
                        <span data-tom={obterTomDoRegistro(entrada)}>{entrada.mensagem}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </Card>

            <Card className={`${estilos.combatant} ${estilos.enemy}`}>
              <p className="secao-chamada">Inimigo</p>
              <h3>Lobo de Estrada</h3>
              <div className="informacao-linhaDeDados">
                <span>Vida</span>
                <strong>60</strong>
              </div>
              <div className="informacao-linhaDeDados">
                <span>Defesa</span>
                <strong>4</strong>
              </div>
              <div className="informacao-linhaDeDados">
                <span>Poder</span>
                <strong>8</strong>
              </div>
              <div className="informacao-linhaDeDados">
                <span>Intervalo</span>
                <strong>2,25 s</strong>
              </div>
              <div className="risco-nota">
                O Bote avisa 1,2 s antes e pode ser interrompido.
              </div>
              <BotaoDoGlossario ids={['poder', 'defesa', 'intervalo', 'aviso', 'interromper', 'guarda']} />
            </Card>
          </div>
        </>
      ) : null}

      {!executando ? <PreparoDeSuprimentos partida={partida} aoAlterarPartida={props.aoAlterarPartida} /> : null}
    </section>
  );
}
