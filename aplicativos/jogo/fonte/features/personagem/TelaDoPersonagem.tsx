import { useAcaoAssincrona } from '@/hooks/useAcaoAssincrona'
/** @file Abas de atributos, equipamentos, técnicas, inventário e prestígio. */
import { IconeDoJogo } from "@/components/jogo";
import { Button, Card, ProgressBar } from "@/components/ui";
import IndicadorDeProgressoOcioso from "@/features/atividades/IndicadorDeProgressoOcioso";
import GradeDoInventario from "@/features/inventario/GradeDoInventario";
import PainelDeAtributos from "@/features/personagem/PainelDeAtributos";
import PainelDePrestigio from "@/features/personagem/PainelDePrestigio";
import { iconeDeProfissaoPorId, obterIconeDoEquipamento } from "@/iconesDosRecursos";
import { rotulosDasProfissoes, rotulosDosEspacos, rotulosDosEstilos, rotulosDosRecursos } from "@/rotulosDoJogo";
import {
  obterDefinicaoDeEquipamento,
  obterDefinicaoDeHabilidadeDeCombate,
  RECEITAS_INICIAIS_DE_FABRICACAO
} from "@paralaxe/conteudo";
import {
  obterValorPrincipalDoEquipamento,
  XP_GERAL_PARA_PROXIMO_NIVEL,
  type DistribuicaoDeAtributos,
  type IdDaProfissao,
  type PartidaLocal
} from "@paralaxe/dominio";


import type { AbaDoPersonagem } from "@/features/navegacao/tiposDeNavegacao";
import RetratoVivo from "@/vida/RetratoVivo";
import { celebrar } from "@/vida/eventosDeVida";
import estilos from "../../apresentacao/TelaDoPersonagem.module.css";
/** Distribui abas de atributos, equipamentos, técnicas, inventário e prestígio usando os mesmos dados da partida. */
export default function TelaDoPersonagem({
  partida,
  aba,
  aoAba,
  aoEquipar,
  profissaoDoTrabalho,
  aoAbrirProfissao,
  aoIniciarReceita,
  aoDistribuirAtributos,
  aoRealizarPrestigioDoPersonagem,
  aoDesbloquearNoDePrestigio,
}: {
  partida: PartidaLocal;
  aba: AbaDoPersonagem;
  aoAba: (aba: AbaDoPersonagem) => void;
  aoEquipar: (idDaInstancia: string) => Promise<void>;
  profissaoDoTrabalho?: IdDaProfissao | undefined;
  aoAbrirProfissao: (profissao: IdDaProfissao) => void;
  aoIniciarReceita: (
    idDaDefinicaoDaReceita: string,
    idDaInstanciaDoEquipamentoAlvo?: string | null,
  ) => Promise<void>;
  aoDistribuirAtributos: (distribuicao: DistribuicaoDeAtributos) => Promise<void>;
  aoRealizarPrestigioDoPersonagem: () => Promise<void>;
  aoDesbloquearNoDePrestigio: (noId: string) => Promise<void>;
}) {
  const { executar, pendente, mensagem } = useAcaoAssincrona();
  const reforcos = RECEITAS_INICIAIS_DE_FABRICACAO.filter(
    (receita) => receita.saida.tipo === "equipamento-reforco",
  );

  const { nivel, xp, pontosDeAtributoDisponiveis: pontos } = partida.personagem;
  const xpDoNivel = XP_GERAL_PARA_PROXIMO_NIVEL.slice(0, nivel - 1).reduce((soma, custo) => soma + custo, 0);
  const xpParaSubir = XP_GERAL_PARA_PROXIMO_NIVEL[nivel - 1];

  return (
    <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
      {mensagem ? <p role="alert">{mensagem}</p> : null}
      <div className="telaDoJogo-tituloDaSecao">
        <div>
          <h1 className="destaque-titulo">Personagem</h1>
        </div>
      </div>
      <div className={`subnavegacao ${estilos.abas}`} aria-label="Personagem">
        {(
          [
            ["visaoGeral", "Visão Geral"],
            ["atributos", "Atributos"],
            ["equipamento", "Equipamento"],
            ["tecnicas", "Técnicas"],
            ["inventario", "Inventário"],
            ["prestigio", "Prestígio"],
          ] as const
        ).map(([id, rotulo]) => (
          <Button
            variant="tab"
            key={id}
            aria-pressed={aba === id}
            onClick={() => aoAba(id)}
          >
            {rotulo}
          </Button>
        ))}
      </div>

      {aba === "visaoGeral" ? (
        <div className={`personagem-disposicao ${estilos.visaoGeral}`}>
          <div className="personagem-efigie">
            <div className="mundo-vivo-cena" aria-hidden="true">
              <img className="mundo-vivo-ilustracao" src="/arte/ui/vale-paralaxe-viva.svg" alt="" />
              <span className="mundo-vivo-bruma" />
              <span className="mundo-vivo-luz mundo-vivo-luz--um" />
              <span className="mundo-vivo-luz mundo-vivo-luz--dois" />
              <span className="mundo-vivo-luz mundo-vivo-luz--tres" />
              <span className="mundo-vivo-luz mundo-vivo-luz--quatro" />
            </div>
            <RetratoVivo idDaClasse={partida.personagem.idDaClasse} />
            <div className="equipado-suporte">
              {partida.personagem.itensDeEquipamento
                .filter((item) =>
                  Object.values(partida.personagem.equipamento).includes(
                    item.idDaInstancia,
                  ),
                )
                .map((item) => (
                  <Button
                    variant="inventory"
                    key={item.idDaInstancia}
                    title={obterDefinicaoDeEquipamento(item.idDaDefinicao)?.nome}
                    aria-label={`Ver ${obterDefinicaoDeEquipamento(item.idDaDefinicao)?.nome ?? "equipamento"}`}
                    onClick={() => aoAba("equipamento")}
                  >
                    <IconeDoJogo
                      icone={obterIconeDoEquipamento(item.idDaDefinicao)}
                      tamanho={32}
                    />
                  </Button>
                ))}
            </div>
          </div>
          <div className="visaoGeral-pilha">
            <Card>
              <h2>Nível {nivel}</h2>
              {xpParaSubir ? (
                <div className={estilos.experiencia}>
                  <ProgressBar label="Experiência até o próximo nível" value={Math.max(0, xp - xpDoNivel)} max={xpParaSubir} />
                  <span>{Math.max(0, xp - xpDoNivel)} / {xpParaSubir} XP</span>
                </div>
              ) : <p className="atenuado">Nível máximo alcançado.</p>}
              {pontos > 0 ? (
                <Button variant="primary" onClick={() => aoAba("atributos")}>
                  Distribuir {pontos} {pontos === 1 ? "ponto" : "pontos"}
                </Button>
              ) : null}
            </Card>
            {profissaoDoTrabalho ? (
              <Card>
                <h2>Trabalhando agora</h2>
                <IndicadorDeProgressoOcioso partida={partida} compacto />
                <Button variant="secondary" onClick={() => aoAbrirProfissao(profissaoDoTrabalho)}>Acompanhar</Button>
              </Card>
            ) : null}
            <Card>
              <h2>Ofícios</h2>
              <div className="profissao-resumo-gradeVisual">
                {Object.entries(partida.profissoes).map(([idDaProfissao, progresso]) => (
                  <div key={idDaProfissao}>
                    <span className="profissao-resumo-rotulo">
                      <IconeDoJogo
                        icone={iconeDeProfissaoPorId[idDaProfissao as IdDaProfissao]}
                        tamanho={22}
                      />
                      <span>{rotulosDasProfissoes[idDaProfissao as IdDaProfissao]}</span>
                    </span>
                    <strong>Nv. {progresso.nivel}</strong>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {aba === "atributos" ? (
        <PainelDeAtributos
          partida={partida}
          aoDistribuirAtributos={aoDistribuirAtributos}
        />
      ) : null}

      {aba === "equipamento" ? (
        <div className={`equipamento-gradeVisual-emExecucao ${estilos.equipamentos}`}>
          {partida.personagem.itensDeEquipamento.map((instancia) => {
            const definicao = obterDefinicaoDeEquipamento(instancia.idDaDefinicao);
            if (!definicao) return null;
            const equipado = Object.values(partida.personagem.equipamento).includes(
              instancia.idDaInstancia,
            );
            const principal = obterValorPrincipalDoEquipamento(
              definicao,
              instancia.nivelDeReforco,
            );
            const reforcoReceita = reforcos.find(receita =>
              receita.saida.tipo === 'equipamento-reforco' &&
              (receita.saida.nivelDeReforcoAlvo ?? 1) === instancia.nivelDeReforco + 1,
            );
            return (
              <article
                className={`item-cartao ${estilos.equipamento} ${equipado ? "selecionado-cartao" : ""}`}
                data-equipado={equipado}
                key={instancia.idDaInstancia}
              >
                <div className="item-miniatura" aria-hidden="true">
                  <IconeDoJogo
                    icone={obterIconeDoEquipamento(instancia.idDaDefinicao)}
                    tamanho={64}
                  />
                </div>
                <div className="item-cartaoCorpo">
                  <p className="secao-chamada">{rotulosDosEspacos[definicao.espaco]}</p>
                  <h3>
                    {definicao.nome} +{instancia.nivelDeReforco}
                  </h3>
                  <p className="atenuado">
                    {definicao.bonusDeColeta
                      ? `+${definicao.bonusDeColeta.xpAdicionalPorAcao} XP de ${rotulosDasProfissoes[definicao.bonusDeColeta.idDaProfissao]} por ciclo, sem durabilidade`
                      : principal !== null
                        ? `${definicao.estatisticaPrincipal?.tipo === "ataque" ? "Poder" : "Defesa"} ${principal}`
                        : "Sem valor primário"}
                  </p>
                  <div className="botao-linhaDeDados">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={equipado || pendente}
                      onClick={(evento) => {
                        const cartao = evento.currentTarget.closest("article");
                        void executar(async () => {
                          await aoEquipar(instancia.idDaInstancia);
                          celebrar(cartao, "corte");
                        });
                      }}
                    >
                      {equipado ? "Equipado" : "Equipar"}
                    </Button>
                    {reforcoReceita &&
                    instancia.nivelDeReforco < 2 &&
                    definicao.estatisticaPrincipal ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={pendente}
                        onClick={() =>
                          void executar(() => aoIniciarReceita(
                            reforcoReceita.id,
                            instancia.idDaInstancia,
                          ))
                        }
                      >
                        Reforçar +{instancia.nivelDeReforco + 1}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      {aba === "tecnicas" ? (
        <Card className={`dense-painel ${estilos.tecnicas}`}>
          <div className="painel-tituloDaSecao">
            <div>
              <p className="secao-chamada">Estilo</p>
              <h2>{rotulosDosEstilos[partida.combate.preferencias.estilo]}</h2>
            </div>
            <span className="situacao-selo">ordem = prioridade real</span>
          </div>
          <div className="tecnica-listar">
            {partida.personagem.espacosDeHabilidadesAtivas.map((habilidadeId, indice) => {
              const habilidade = habilidadeId
                ? obterDefinicaoDeHabilidadeDeCombate(habilidadeId)
                : null;
              return (
                <div
                  className="tecnica-linhaDeDados"
                  key={`${habilidadeId ?? "vazio"}-${indice}`}
                >
                  <span className="prioridade-indice">{indice + 1}</span>
                  <div>
                    <strong>{habilidade?.nome ?? "Espaço vazio"}</strong>
                    <small>
                      {habilidade
                        ? `CD ${habilidade.segundosDeRecarga}s${habilidade.custoDeRecurso !== undefined ? ` · custo ${habilidade.custoDeRecurso} ${rotulosDosRecursos[habilidade.recurso ?? ""] ?? ""}` : ""}`
                        : "Nenhuma Técnica equipada"}
                    </small>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}

      {aba === "inventario" ? (
        <Card className={`inventario-painel ${estilos.inventario}`}>
          <GradeDoInventario partida={partida} aoEquipar={aoEquipar} />
        </Card>
      ) : null}

      {aba === "prestigio" ? (
        <PainelDePrestigio
          partida={partida}
          aoRealizarPrestigio={aoRealizarPrestigioDoPersonagem}
          aoDesbloquearNo={aoDesbloquearNoDePrestigio}
        />
      ) : null}
    </section>
  );
}

