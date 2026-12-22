import { useEffect, useMemo, useRef, useState } from "react";
import { CARTAS_DA_PROFISSAO } from "@paralaxe/conteudo";
import type {
  DefinicaoDeCartaDaProfissao,
  IdDaProfissao,
  PartidaLocal,
  ResultadoDaAberturaDePacote,
  RaridadeDaCarta,
} from "@paralaxe/dominio";
import { Button } from "@/components/ui";
import { rotulosDasProfissoes } from "@/rotulosDoJogo";
import { useMovimentoReduzido } from "@/vida/useMovimentoReduzido";
import { obterIlustracaoDaCarta } from "./obterIlustracaoDaCarta";
import estilos from "./TelaDeCartas.module.css";

type AbaDeCartas = "pacotes" | "colecao";
type FiltroDeRaridade = "todas" | RaridadeDaCarta;
type FiltroDeProfissao = "todas" | IdDaProfissao;

const PROFISSOES = Object.keys(rotulosDasProfissoes) as IdDaProfissao[];

/** Descritores de apresentação; novos tipos só entram quando o domínio também os oferecer. */
const PACOTES_VISUAIS = [
  {
    id: "oficios",
    nome: "Pacote de Ofícios",
    selo: "Coleção dos ofícios",
    descricao: "Três cartas de profissão, reveladas uma a uma. As cartas obtidas podem complementar a progressão dos ofícios.",
    imagem: "/arte/cartas/pacote-oficios.svg",
    textoAlternativo: "Pacote roxo e dourado de cartas de ofício",
    cartasPorPacote: 3,
  },
] as const;

function rotuloDaRaridade(raridade: RaridadeDaCarta) {
  return raridade === "incomum" ? "Incomum" : "Comum";
}

function obterEfeitoDaCarta(carta: DefinicaoDeCartaDaProfissao) {
  const efeitos: string[] = [];
  if (carta.efeito.bonusXpPercentual > 0) efeitos.push("+" + carta.efeito.bonusXpPercentual + "% de experiência");
  if (carta.efeito.reducaoDeTempoPercentual > 0) efeitos.push("-" + carta.efeito.reducaoDeTempoPercentual + "% no tempo dos ciclos");
  return efeitos.join(" · ");
}

function IlustracaoDaCarta({ carta }: { carta: DefinicaoDeCartaDaProfissao }) {
  const reduzido = useMovimentoReduzido();
  return (
    <span className={estilos.ilustracao} role="img" aria-label={"Ilustração de " + carta.nome}>
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={obterIlustracaoDaCarta(carta.id, true)} />
        <img src={obterIlustracaoDaCarta(carta.id, reduzido)} alt="" decoding="async" />
      </picture>
      <span className={estilos.ilustracaoVinheta} aria-hidden="true" />
    </span>
  );
}

function CartaDaColecao({
  carta,
  descoberta,
  equipada,
  selecionada,
  aoSelecionar,
}: {
  carta: DefinicaoDeCartaDaProfissao;
  descoberta: boolean;
  equipada: boolean;
  selecionada: boolean;
  aoSelecionar: () => void;
}) {
  const classeDaRaridade = carta.raridade === "incomum" ? estilos.cartaIncomum : estilos.cartaComum;
  return (
    <Button
      variant="ghost"
      className={estilos.cartaDaColecao + " " + classeDaRaridade + (selecionada ? " " + estilos.cartaSelecionada : "")}
      aria-pressed={selecionada}
      aria-label={descoberta ? carta.nome + ", " + rotuloDaRaridade(carta.raridade) + (equipada ? ", equipada" : "") : "Carta ainda não descoberta"}
      onClick={aoSelecionar}
    >
      <span className={estilos.cartaArte}>
        {descoberta ? <IlustracaoDaCarta carta={carta} /> : <span className={estilos.cartaMisterio} aria-hidden="true">✦</span>}
        {equipada ? <span className={estilos.seloEquipada}>Equipada</span> : null}
      </span>
      <span className={estilos.cartaMetadados}>
        <span className={estilos.cartaRaridade}>{descoberta ? rotuloDaRaridade(carta.raridade) : "Não descoberta"}</span>
        <strong>{descoberta ? carta.nome : "Carta desconhecida"}</strong>
        <small>{rotulosDasProfissoes[carta.idDaProfissao]}</small>
      </span>
    </Button>
  );
}

export type PropriedadesDeTelaDeCartas = {
  partida: PartidaLocal;
  aoAbrirPacoteDeCartas: (idDoPacote: string) => Promise<ResultadoDaAberturaDePacote>;
  aoConverterFragmentosEmPacote: () => Promise<void>;
  aoEquiparCarta: (profissao: IdDaProfissao, idDaCarta: string | null) => Promise<void>;
};

/** Área independente de pacotes e coleção. O sorteio e o salvamento permanecem no domínio. */
export default function TelaDeCartas({
  partida,
  aoAbrirPacoteDeCartas,
  aoConverterFragmentosEmPacote,
  aoEquiparCarta,
}: PropriedadesDeTelaDeCartas) {
  const [aba, definirAba] = useState<AbaDeCartas>("pacotes");
  const [filtroRaridade, definirFiltroRaridade] = useState<FiltroDeRaridade>("todas");
  const [filtroProfissao, definirFiltroProfissao] = useState<FiltroDeProfissao>("todas");
  const [cartaSelecionadaId, definirCartaSelecionadaId] = useState<string | null>(null);
  const [resultado, definirResultado] = useState<ResultadoDaAberturaDePacote | null>(null);
  const [indiceRevelado, definirIndiceRevelado] = useState(-1);
  const [ocupado, definirOcupado] = useState(false);
  const [erro, definirErro] = useState<string | null>(null);

  const cartasDescobertas = useMemo(
    () => new Set(partida.cartas.idsDasCartasObtidas),
    [partida.cartas.idsDasCartasObtidas],
  );
  const cartasFiltradas = useMemo(
    () => CARTAS_DA_PROFISSAO.filter(carta =>
      (filtroRaridade === "todas" || carta.raridade === filtroRaridade)
      && (filtroProfissao === "todas" || carta.idDaProfissao === filtroProfissao),
    ),
    [filtroRaridade, filtroProfissao],
  );
  const cartaSelecionada = CARTAS_DA_PROFISSAO.find(carta => carta.id === cartaSelecionadaId) ?? null;
  const cartaEquipada = cartaSelecionada
    ? partida.cartas.cartasEquipadasPorProfissao[cartaSelecionada.idDaProfissao] ?? null
    : null;
  const cartasReveladas = resultado?.cartasReveladas ?? [];
  const secaoDaAbertura = useRef<HTMLElement>(null);
  const aberturaCompleta = Boolean(resultado && indiceRevelado >= cartasReveladas.length - 1);

  // Virar uma carta desabilita o botão que tinha o foco; sem isto, o teclado voltaria ao início da página.
  useEffect(() => {
    if (!resultado) return;
    const secao = secaoDaAbertura.current;
    const alvo = aberturaCompleta
      ? secao?.querySelector<HTMLElement>("[data-foco-ao-concluir]")
      : secao?.querySelector<HTMLElement>("[data-carta-selada]:not(:disabled)");
    alvo?.focus({ preventScroll: true });
  }, [resultado, indiceRevelado, aberturaCompleta]);

  async function abrirPacote(idDoPacote: string) {
    if (ocupado || partida.cartas.pacotesDisponiveis < 1) return;
    definirOcupado(true);
    definirErro(null);
    try {
      // O callback só retorna depois de persistir a alteração canônica da partida.
      const aberturaConfirmada = await aoAbrirPacoteDeCartas(idDoPacote);
      definirResultado(aberturaConfirmada);
      definirIndiceRevelado(-1);
      definirCartaSelecionadaId(null);
    } catch (erroDaAbertura) {
      definirErro(erroDaAbertura instanceof Error ? erroDaAbertura.message : "Não foi possível abrir o pacote.");
    } finally {
      definirOcupado(false);
    }
  }

  async function converterFragmentos() {
    if (ocupado || partida.cartas.fragmentos < 3) return;
    definirOcupado(true);
    definirErro(null);
    try {
      await aoConverterFragmentosEmPacote();
    } catch (erroDaConversao) {
      definirErro(erroDaConversao instanceof Error ? erroDaConversao.message : "Não foi possível montar o pacote.");
    } finally {
      definirOcupado(false);
    }
  }

  async function alternarEquipamento(carta: DefinicaoDeCartaDaProfissao) {
    if (ocupado || !cartasDescobertas.has(carta.id)) return;
    const equipada = partida.cartas.cartasEquipadasPorProfissao[carta.idDaProfissao] === carta.id;
    definirOcupado(true);
    definirErro(null);
    try {
      await aoEquiparCarta(carta.idDaProfissao, equipada ? null : carta.id);
    } catch (erroDoEquipamento) {
      definirErro(erroDoEquipamento instanceof Error ? erroDoEquipamento.message : "Não foi possível equipar a carta.");
    } finally {
      definirOcupado(false);
    }
  }

  function encerrarAbertura() {
    definirResultado(null);
    definirIndiceRevelado(-1);
    definirAba("colecao");
  }

  function pularRevelacoes() {
    if (!resultado) return;
    definirIndiceRevelado(resultado.cartasReveladas.length - 1);
  }

  const quantidadeDeNovas = resultado?.cartasNovas.length ?? 0;
  const quantidadeDeDuplicadas = cartasReveladas.length - quantidadeDeNovas;

  return (
    <section className={estilos.tela} aria-labelledby="titulo-cartas">
      <header className={estilos.cabecalho}>
        <div>
          <p className={estilos.chamada}>O relicário do colecionador</p>
          <h1 id="titulo-cartas">Cartas</h1>
          <p>Relíquias de ofício, memórias de jornadas e pequenos segredos guardados em papel encantado.</p>
        </div>
        <div className={estilos.contadores} aria-label="Resumo da coleção">
          <span><strong>{partida.cartas.idsDasCartasObtidas.length}</strong><small>de {CARTAS_DA_PROFISSAO.length} descobertas</small></span>
          <span><strong>{partida.cartas.pacotesDisponiveis}</strong><small>pacotes disponíveis</small></span>
          <span><strong>{partida.cartas.fragmentos}</strong><small>fragmentos</small></span>
        </div>
      </header>

      <nav className={estilos.abas} aria-label="Áreas de cartas">
        <Button variant="tab" aria-pressed={aba === "pacotes"} onClick={() => { definirAba("pacotes"); definirResultado(null); }}>
          Pacotes
        </Button>
        <Button variant="tab" aria-pressed={aba === "colecao"} onClick={() => { definirAba("colecao"); definirResultado(null); }}>
          Coleção
        </Button>
      </nav>

      {erro ? <p className={estilos.erro} role="alert">{erro}</p> : null}

      {resultado ? (
        <section ref={secaoDaAbertura} className={estilos.abertura} aria-labelledby="titulo-abertura">
          <div className={estilos.aberturaCabecalho}>
            <div>
              <p className={estilos.chamada}>O selo foi rompido</p>
              <h2 id="titulo-abertura">{aberturaCompleta ? "As cartas encontraram seu lugar" : "Uma descoberta de cada vez"}</h2>
              <p>{aberturaCompleta ? "O resultado já foi registrado na sua coleção." : "Toque na próxima carta para revelar a ilustração e o seu efeito."}</p>
            </div>
            {!aberturaCompleta ? (
              <Button variant="ghost" size="sm" onClick={pularRevelacoes}>Revelar todas</Button>
            ) : null}
          </div>
          <div className={estilos.pacoteRompido} aria-hidden="true">
            <img src="/arte/cartas/pacote-oficios.svg" alt="" />
            <span className={estilos.particulas} />
          </div>
          <div className={estilos.cartasDaAbertura} aria-label="Cartas reveladas individualmente">
            {cartasReveladas.map((carta, indice) => {
              const revelada = indice <= indiceRevelado;
              const nova = resultado.cartasNovas.some(item => item.id === carta.id);
              const classeDaRaridade = carta.raridade === "incomum" ? estilos.revelacaoIncomum : estilos.revelacaoComum;
              return (
                <div className={estilos.cartaRevelacaoColuna} key={carta.id}>
                  <Button
                    variant="ghost"
                    className={estilos.cartaRevelacao + " " + classeDaRaridade + (revelada ? " " + estilos.cartaVirada : "")}
                    disabled={revelada || ocupado || indice !== indiceRevelado + 1}
                    data-carta-selada={revelada ? undefined : ""}
                    aria-label={revelada ? carta.nome + " revelada" : "Revelar carta " + (indice + 1)}
                    onClick={() => definirIndiceRevelado(indice)}
                  >
                    {revelada ? (
                      <>
                        <span className={estilos.cartaArte}><IlustracaoDaCarta carta={carta} /></span>
                        <span className={estilos.faceDaCarta}>
                          <small>{rotuloDaRaridade(carta.raridade)} · {rotulosDasProfissoes[carta.idDaProfissao]}</small>
                          <strong>{carta.nome}</strong>
                          <span className={estilos.efeitoRevelado}>{obterEfeitoDaCarta(carta)}</span>
                          <em>{nova ? "Nova descoberta" : "Duplicata convertida"}</em>
                        </span>
                      </>
                    ) : (
                      <span className={estilos.versoDaCarta}>
                        <img src="/arte/cartas/verso-carta.svg" alt="" />
                        <span>{indice + 1}</span>
                      </span>
                    )}
                  </Button>
                  <small className={estilos.estadoDaRevelacao}>{revelada ? (nova ? "Descoberta" : "Duplicata") : "Selada"}</small>
                </div>
              );
            })}
          </div>
          {aberturaCompleta ? (
            <div className={estilos.resumoDaAbertura}>
              <p className={estilos.chamada}>Registro atualizado</p>
              <h3>Pacote aberto</h3>
              <div className={estilos.resumoNumeros}>
                <span><strong>{cartasReveladas.length}</strong><small>cartas reveladas</small></span>
                <span><strong>{quantidadeDeNovas}</strong><small>novas descobertas</small></span>
                <span><strong>{quantidadeDeDuplicadas}</strong><small>duplicatas</small></span>
                <span><strong>{resultado.fragmentosRecebidos}</strong><small>fragmentos recebidos</small></span>
              </div>
              <div className={estilos.acoesDaAbertura}>
                <Button variant="secondary" onClick={() => { definirResultado(null); definirIndiceRevelado(-1); definirAba("pacotes"); }}>
                  Voltar aos pacotes
                </Button>
                <Button variant="primary" data-foco-ao-concluir="" onClick={encerrarAbertura}>Ver coleção</Button>
              </div>
            </div>
          ) : (
            <p className={estilos.instrucaoRevelacao} aria-live="polite">
              {indiceRevelado < 0 ? "O pacote está aberto. A primeira carta aguarda seu toque." : "Carta " + (indiceRevelado + 1) + " de " + cartasReveladas.length + " revelada."}
            </p>
          )}
        </section>
      ) : aba === "pacotes" ? (
        <section className={estilos.catalogoPacotes} aria-labelledby="titulo-pacotes">
          <div className={estilos.tituloDeSecao}>
            <div>
              <p className={estilos.chamada}>Uma pequena cerimônia</p>
              <h2 id="titulo-pacotes">Pacotes disponíveis</h2>
              <p>Rompa o selo e vire as cartas uma a uma. Repetidas viram fragmentos; três fragmentos montam outro pacote.</p>
            </div>
          </div>
          {PACOTES_VISUAIS.map(pacote => (
          <article key={pacote.id} className={estilos.pacote}>
            <div className={estilos.pacoteArte}>
              <img src={pacote.imagem} alt={pacote.textoAlternativo} />
              <span className={estilos.seloDoPacote}>{pacote.selo}</span>
            </div>
            <div className={estilos.pacoteInformacoes}>
              <p className={estilos.chamada}>Pacote de cartas</p>
              <h3>{pacote.nome}</h3>
              <p>{pacote.descricao}</p>
              <div className={estilos.dadosDoPacote}>
                <span><strong>{partida.cartas.pacotesDisponiveis}</strong><small>disponíveis</small></span>
                <span><strong>{pacote.cartasPorPacote}</strong><small>cartas por pacote</small></span>
                <span><strong>{partida.cartas.fragmentos}</strong><small>fragmentos</small></span>
              </div>
              <div className={estilos.acoesDoPacote}>
                <Button variant="primary" loading={ocupado} disabled={partida.cartas.pacotesDisponiveis < 1} onClick={() => void abrirPacote(pacote.id)}>
                  {ocupado ? "Preparando..." : "Abrir pacote"}
                </Button>
                <Button variant="secondary" loading={ocupado} disabled={partida.cartas.fragmentos < 3} onClick={() => void converterFragmentos()}>
                  Montar pacote · 3 fragmentos
                </Button>
              </div>
              <p className={estilos.notaDoPacote}>Cada profissão concede um pacote a cada dez níveis, do 10 ao 90. Abrir não custa ouro nem itens.</p>
            </div>
          </article>
          ))}
        </section>
      ) : (
        <section className={estilos.colecao} aria-labelledby="titulo-colecao">
          <div className={estilos.tituloDeSecao}>
            <div>
              <p className={estilos.chamada}>Seu arquivo de descobertas</p>
              <h2 id="titulo-colecao">Coleção</h2>
              <p>{cartasDescobertas.size} de {CARTAS_DA_PROFISSAO.length} cartas conhecidas. As cartas ainda não descobertas permanecem seladas.</p>
            </div>
          </div>
          <div className={estilos.filtros}>
            <div className={estilos.filtroLinha} aria-label="Filtrar por raridade">
              {(["todas", "comum", "incomum"] as const).map(filtro => (
                <Button key={filtro} variant="filter" aria-pressed={filtroRaridade === filtro} onClick={() => definirFiltroRaridade(filtro)}>
                  {filtro === "todas" ? "Todas" : rotuloDaRaridade(filtro)}
                </Button>
              ))}
            </div>
            <div className={estilos.filtroProfissoes} aria-label="Filtrar por profissão">
              <Button variant="filter" aria-pressed={filtroProfissao === "todas"} onClick={() => definirFiltroProfissao("todas")}>Todas as profissões</Button>
              {PROFISSOES.map(profissao => (
                <Button key={profissao} variant="filter" aria-pressed={filtroProfissao === profissao} onClick={() => definirFiltroProfissao(profissao)}>
                  {rotulosDasProfissoes[profissao]}
                </Button>
              ))}
            </div>
          </div>
          <div className={estilos.disposicaoDaColecao}>
            <div className={estilos.gradeDaColecao}>
              {cartasFiltradas.map(carta => (
                <CartaDaColecao
                  key={carta.id}
                  carta={carta}
                  descoberta={cartasDescobertas.has(carta.id)}
                  equipada={partida.cartas.cartasEquipadasPorProfissao[carta.idDaProfissao] === carta.id}
                  selecionada={cartaSelecionadaId === carta.id}
                  aoSelecionar={() => definirCartaSelecionadaId(carta.id)}
                />
              ))}
            </div>
            <aside className={estilos.detalheDaCarta} aria-label="Detalhes da carta selecionada">
              {cartaSelecionada && cartasDescobertas.has(cartaSelecionada.id) ? (
                <>
                  <div className={estilos.detalheArte}><IlustracaoDaCarta carta={cartaSelecionada} /></div>
                  <p className={estilos.chamada}>{rotulosDasProfissoes[cartaSelecionada.idDaProfissao]}</p>
                  <h3>{cartaSelecionada.nome}</h3>
                  <span className={estilos.seloDeRaridade}>{rotuloDaRaridade(cartaSelecionada.raridade)}</span>
                  <p>{cartaSelecionada.descricao}</p>
                  <p className={estilos.efeitoDaCarta}><strong>Efeito</strong><br />{obterEfeitoDaCarta(cartaSelecionada)}</p>
                  <p className={estilos.equipamentoDaCarta}>
                    {cartaEquipada === cartaSelecionada.id ? "Esta carta está equipada nesta profissão." : cartaEquipada ? "Outra carta ocupa o espaço desta profissão." : "Nenhuma carta desta profissão está equipada."}
                  </p>
                  <Button
                    variant={cartaEquipada === cartaSelecionada.id ? "secondary" : "primary"}
                    fullWidth
                    loading={ocupado}
                    onClick={() => void alternarEquipamento(cartaSelecionada)}
                  >
                    {cartaEquipada === cartaSelecionada.id ? "Remover carta" : cartaEquipada ? "Substituir carta equipada" : "Equipar carta"}
                  </Button>
                </>
              ) : (
                <div className={estilos.detalheVazio}>
                  <span aria-hidden="true">✦</span>
                  <h3>Escolha uma carta</h3>
                  <p>As ilustrações, os efeitos e a profissão aparecem aqui quando a carta for descoberta.</p>
                </div>
              )}
            </aside>
          </div>
        </section>
      )}
    </section>
  );
}
