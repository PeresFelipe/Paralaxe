/** @file Cabeçalho da partida: quem joga, moedas, trabalhos em curso e a entrada das Configurações no celular. */
import type { PartidaLocal } from "@paralaxe/dominio";
import { IconeDoJogo } from "@/compartilhado/componentes/jogo";
import { Button } from "@/compartilhado/componentes/interface";
import type { DestinoPrincipal } from "@/compartilhado/navegacao/tiposDeNavegacao";
import { iconeDeProfissaoPorId, iconeDoPainelPorId } from "@/compartilhado/apresentacao/iconesDosRecursos";
import { obterProgressoDoTrabalho } from "@/funcionalidades/atividades/visualizacaoDoTrabalho";
import ValorVivo from "@/compartilhado/animacao/ValorVivo";
import type { TrabalhoEmCurso } from "./trabalhosEmCurso";

export default function BarraSuperior({ partida, nomeDaClasse, trabalhos, destino, bloqueada, aoVerTrabalhos, aoIr }: {
  partida: PartidaLocal;
  nomeDaClasse: string | undefined;
  trabalhos: readonly TrabalhoEmCurso[];
  destino: DestinoPrincipal;
  bloqueada: boolean;
  aoVerTrabalhos: () => void;
  aoIr: (destino: DestinoPrincipal) => void;
}) {
  const [primeiro] = trabalhos;
  const progressoDestacado = primeiro ? obterProgressoDoTrabalho(partida, primeiro.espaco, primeiro.tipo) : null;
  return (
    <header className="jogo-barraSuperior">
      <div className="jogador-identidade">
        <div className="avatar-marcador" aria-hidden="true">
          <IconeDoJogo icone="elmo-barbuta" tamanho={32} />
        </div>
        <div>
          <strong className="jogador-nome">{partida.personagem.nome}</strong>
          <span>
            {nomeDaClasse} · Nível {partida.personagem.nivel}
          </span>
        </div>
      </div>
      <div className="global-recursos-grupo">
        <dl
          className="global-recursos"
          data-somente-moeda="sim"
          aria-label="Suas moedas"
        >
          <div>
            <dt className="recurso-simbolo moeda-simbolo" aria-hidden="true">
              <IconeDoJogo icone={iconeDoPainelPorId.ouro} tamanho={19} />
            </dt>
            <dt>Moedas</dt>
            <dd><ValorVivo valor={partida.personagem.ouro} /></dd>
          </div>
        </dl>
        {trabalhos.length > 0 && !bloqueada ? (
          <Button
            className="jogo-trabalho-acesso"
            variant="activity"
            size="sm"
            icon={<IconeDoJogo icone={progressoDestacado ? iconeDeProfissaoPorId[progressoDestacado.idDaProfissao] : "picareta"} tamanho={20} />}
            aria-haspopup="dialog"
            aria-label={`Consultar ${trabalhos.length} ${trabalhos.length === 1 ? "trabalho em andamento" : "trabalhos em andamento"}`}
            title="Ver trabalhos em andamento"
            onClick={aoVerTrabalhos}
          >
            {trabalhos.length}<span className="trabalho-acesso-texto"> em curso</span>
          </Button>
        ) : null}
        {/* No celular o trilho vira o dock de quatro abas; este botão é a entrada das Configurações ali. No desktop ele fica oculto. */}
        <Button
          className="jogo-configuracoes-acesso"
          variant="icon"
          disabled={bloqueada}
          aria-label="Configurações"
          title="Configurações"
          aria-current={destino === "configuracoes" ? "page" : undefined}
          onClick={() => aoIr("configuracoes")}
        >
          <IconeDoJogo icone="opcoes" tamanho={32} />
        </Button>
      </div>
    </header>
  );
}
