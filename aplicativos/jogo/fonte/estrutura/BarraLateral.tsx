/** @file Menu do jogo: trilho lateral no computador e abas no rodapé do celular. */
import { IconeDoJogo } from "@/components/jogo";
import { Button } from "@/components/ui";
import { SeloDeNavegacao } from "@/components/ui/SeloDeNavegacao/SeloDeNavegacao";
import type { DestinoPrincipal } from "@/features/navegacao/tiposDeNavegacao";
import BrasaoDoParalaxe from "@/vida/BrasaoDoParalaxe";
import LogoDoParalaxe from "@/vida/LogoDoParalaxe";

export default function BarraLateral({ destino, sugerido, bloqueada, trabalhos, pacotes, pedidos, aoIr }: {
  destino: DestinoPrincipal;
  /** Para onde o guia aponta. */
  sugerido: DestinoPrincipal | null;
  bloqueada: boolean;
  trabalhos: number;
  pacotes: number;
  pedidos: number;
  aoIr: (destino: DestinoPrincipal) => void;
}) {
  return (
    <aside className="jogo-barraLateral" aria-label="Menu do jogo">
      <div className="jogo-marca">
        <span className="marca-simbolo" aria-hidden="true">
          <BrasaoDoParalaxe tamanho={48} />
        </span>
        <strong><LogoDoParalaxe /></strong>
        <small>Crônicas da Cidade Livre</small>
        <span className="marca-ornamento" aria-hidden="true" />
      </div>
      <nav className="principal-navegacao" aria-label="Navegação principal">
        {(
          [
            ["personagem", "Personagem", "elmo-barbuta"],
            ["atividades", "Atividades", "picareta"],
            ["cartas", "Cartas", "livro-abrir"],
            ["aventura", "Aventura", "espada-longa"],
            ["cidade", "Cidade", "torre"],
          ] as const
        ).map(([id, rotulo, icone]) => (
          <Button
            variant="navigation"
            icon={<IconeDoJogo icone={icone} tamanho={32} />}
            key={id}
            disabled={bloqueada}
            title={rotulo}
            data-guia={sugerido === id && destino !== id ? "sim" : undefined}
            aria-current={destino === id ? "page" : undefined}
            aria-label={id === "atividades" && trabalhos > 0
              ? `Atividades, ${trabalhos} ${trabalhos === 1 ? "trabalho" : "trabalhos"} em andamento`
              : id === "cartas" && pacotes > 0 ? `Cartas, ${pacotes} ${pacotes === 1 ? "pacote" : "pacotes"} para abrir`
              : id === "cidade" && pedidos > 0 ? `Cidade, ${pedidos} ${pedidos === 1 ? "novidade" : "novidades"} no Quadro de Pedidos` : rotulo}
            onClick={() => aoIr(id)}
          >
            <span>
              {rotulo}
              {id === "atividades" ? <SeloDeNavegacao quantidade={trabalhos} /> : null}
              {id === "cartas" ? <SeloDeNavegacao quantidade={pacotes} /> : null}
              {id === "cidade" ? <SeloDeNavegacao quantidade={pedidos} /> : null}
            </span>
          </Button>
        ))}
      </nav>
      {/* Fora da navegação principal: o dock móvel continua com quatro destinos. */}
      <nav className="principal-navegacao barraLateral-sistema" aria-label="Sistema">
        <Button
          variant="navigation"
          icon={<IconeDoJogo icone="opcoes" tamanho={32} />}
          disabled={bloqueada}
          title="Configurações"
          aria-label="Configurações"
          aria-current={destino === "configuracoes" ? "page" : undefined}
          onClick={() => aoIr("configuracoes")}
        >
          <span>Configurações</span>
        </Button>
      </nav>
    </aside>
  );
}
