import { obterTomDaVida, obterTomDoDesfecho, obterTomDoRegistro } from '@/tons/tons'
import { rotulosDosRecursos } from "@/rotulosDoJogo";
import { useCombateDaEstrada, type PropriedadesDoCombateDaEstrada } from "@/hooks/useCombateDaEstrada";
/**
 * @file Preparação, apresentação e confirmação do serviço contra o lobo da estrada.
 * O domínio calcula a luta inteira antes da exibição; o temporizador desta tela revela
 * o registro aos poucos. Ao fim da apresentação, aplica o resultado e solicita sua gravação.
 */
import { Button, Card, SelectField, TextField } from '@/components/ui';
import {
  CONSUMIVEIS_DE_COMBATE,
  obterDefinicaoDeHabilidadeDeCombate
} from "@paralaxe/conteudo";
import {
  type PartidaLocal,
  type RecursoDoLimiarDeCombate
} from "@paralaxe/dominio";
import { useEffect, useRef } from 'react';
import AtmosferaDaCena from '@/vida/AtmosferaDaCena';
import RetratoVivo from '@/vida/RetratoVivo';
import { celebrar } from '@/vida/eventosDeVida';
import estilos from './BancadaDeCombate.module.css';

function formatoRecurso(valor: number) {
  return Math.max(0, Math.round(valor));
}

function inventarioQuantidade(partida: PartidaLocal, idDaDefinicao: string) {
  return (
    partida.personagem.inventario.find(
      (pilha) => pilha.idDaDefinicao === idDaDefinicao,
    )?.quantidade ?? 0
  );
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
    repetirSemente, atualizarConsumivelEspaco, confirmarResultado, retomarTrabalho, falhaAoRetomar, falhaAoSalvar, salvando } = useCombateDaEstrada(props);
  // Cada novo registro já calculado pelo domínio vira um golpe na cena; o resultado não depende disso.
  const cenaRef = useRef<HTMLDivElement>(null);
  const golpesVisiveis = executando ? visivelRegistro.length : 0;
  useEffect(() => {
    if (golpesVisiveis > 0) celebrar(cenaRef.current, 'corte');
  }, [golpesVisiveis]);
  const habilidadeEspacos = partida.personagem.espacosDeHabilidadesAtivas;
  const { espacosDeConsumiveis } = partida.combate.preferencias;
  const temConsumiveis = espacosDeConsumiveis.some(({ idDaDefinicao }) => idDaDefinicao)
    || CONSUMIVEIS_DE_COMBATE.some(({ id }) => inventarioQuantidade(partida, id) > 0);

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
            <img className="vida-deriva vida-profundidade" src="/arte/cena-aventura.png" alt="" loading="lazy" decoding="async" />
            <AtmosferaDaCena />
            <RetratoVivo idDaClasse={partida.personagem.idDaClasse} compacto />
          </div>
          <Card as="aside" className="preparacao-resumo">
            <h3>Lobo de Estrada</h3>
            <p className="atenuado">Uma luta curta. Seu trabalho para enquanto você luta e volta sozinho depois.</p>
            <Button
              variant="primary"
              size="lg"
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
            <img className="vida-deriva" src="/arte/cena-aventura.png" alt="" loading="lazy" decoding="async" />
            <AtmosferaDaCena />
            <RetratoVivo idDaClasse={partida.personagem.idDaClasse} compacto />
          </div>

          <div className={estilos.combatGrid}>
            <Card className={estilos.combatant}>
              <p className="secao-chamada">Você</p>
              <h3>{partida.personagem.nome}</h3>
              <div className={estilos.resourcePile}>
                <div>
                  <span>VIDA</span>
                  <strong data-tom={resultado ? obterTomDaVida(resultado.jogador.vida, resultado.jogador.vidaMaxima) : undefined}>
                    {resultado
                      ? `${formatoRecurso(resultado.jogador.vida)} / ${resultado.jogador.vidaMaxima}`
                      : estatisticas.vidaMaxima}
                  </strong>
                </div>
                <div>
                  <span>MANA</span>
                  <strong>
                    {resultado
                      ? `${formatoRecurso(resultado.jogador.mana)} / ${resultado.jogador.manaMaxima}`
                      : estatisticas.manaMaxima}
                  </strong>
                </div>
                <div>
                  <span>FÔLEGO</span>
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
            </Card>
          </div>
        </>
      ) : null}

      {/* A configuração de consumíveis fica disponível fora da reprodução do encontro. */}
      {!executando ? (
        <Card as="section" className={`${estilos.consumiveis} secao-espacamento`} aria-labelledby="consumiveis-titulo">
          <h3 id="consumiveis-titulo">Comidas e poções</h3>
          {temConsumiveis ? (
            <>
              <p className="atenuado">O herói usa sozinho quando a barra escolhida baixar até o limite.</p>
              {espacosDeConsumiveis.map((espaco, indice) => {
                const espacoIndice = indice as 0 | 1;
                const opcoes = CONSUMIVEIS_DE_COMBATE.filter(({ id }) => id === espaco.idDaDefinicao || inventarioQuantidade(partida, id) > 0);
                return (
                  <div className={estilos.consumivel} key={espacoIndice}>
                    <SelectField
                      label={`Item ${espacoIndice + 1}`}
                      aria-label={`Item ${espacoIndice + 1}`}
                      value={espaco.idDaDefinicao ?? ""}
                      onChange={(evento) => void atualizarConsumivelEspaco(espacoIndice, { idDaDefinicao: evento.target.value || null })}
                    >
                      <option value="">Nenhum</option>
                      {opcoes.map(({ id, nome }) => <option key={id} value={id}>{nome} ×{inventarioQuantidade(partida, id)}</option>)}
                    </SelectField>
                    {espaco.idDaDefinicao ? (
                      <SelectField
                        label="Usar quando baixar"
                        aria-label={`Item ${espacoIndice + 1}: usar quando baixar`}
                        value={espaco.recursoDeUsoAutomatico ?? ""}
                        onChange={(evento) => void atualizarConsumivelEspaco(espacoIndice, { recurso: (evento.target.value || null) as RecursoDoLimiarDeCombate | null })}
                      >
                        <option value="">Não usar sozinho</option>
                        <option value="vida">Vida</option>
                        <option value="mana">Mana</option>
                        <option value="folego">Fôlego</option>
                      </SelectField>
                    ) : null}
                    {espaco.idDaDefinicao && espaco.recursoDeUsoAutomatico ? (
                      <TextField
                        label="Limite (%)"
                        aria-label={`Item ${espacoIndice + 1}: limite em porcentagem`}
                        type="number"
                        min="1"
                        max="100"
                        value={espaco.porcentagemDoLimiarDeUsoAutomatico ?? 50}
                        onChange={(evento) => void atualizarConsumivelEspaco(espacoIndice, { limiar: Number(evento.target.value) })}
                      />
                    ) : null}
                  </div>
                );
              })}
            </>
          ) : <p className="atenuado">Você não tem nenhuma. Cozinhe na Culinária ou compre no Mercado para usar na luta.</p>}
        </Card>
      ) : null}
    </section>
  );
}
