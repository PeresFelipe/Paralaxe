/** @file Pacotes e coleção. O sorteio e a gravação ficam no domínio; aqui só se escolhe e se mostra. */
import { useState } from "react";
import { CARTAS } from "@paralaxe/conteudo";
import { colecaoEstaNoMaximo, type CartaRevelada, type DefinicaoDeCarta, type EspacoDaCarta, type PartidaLocal, type ResultadoDaAberturaDePacote } from "@paralaxe/dominio";
import { Button } from "@/compartilhado/componentes/interface";
import { SeloDeNavegacao } from "@/compartilhado/componentes/interface/SeloDeNavegacao/SeloDeNavegacao";
import AberturaDePacote from "./AberturaDePacote";
import ColecaoDeCartas from "./ColecaoDeCartas";
import DetalheDaCarta from "./DetalheDaCarta";
import PacotesDisponiveis from "./PacotesDisponiveis";
import estilos from "./cartas.module.css";

export type PropriedadesDeTelaDeCartas = {
  partida: PartidaLocal;
  /** Grupo pedido por quem veio de um ofício ou da luta; nulo mostra tudo. */
  espaco: EspacoDaCarta | null;
  aoFiltrar: (espaco: EspacoDaCarta | null) => void;
  aoAbrirPacoteDeCartas: () => Promise<ResultadoDaAberturaDePacote>;
  aoTrocarPacotesPorMoedas: () => Promise<void>;
  aoEquiparCarta: (espaco: EspacoDaCarta, idDaCarta: string | null) => Promise<void>;
};

export default function TelaDeCartas({ partida, espaco, aoFiltrar, aoAbrirPacoteDeCartas, aoTrocarPacotesPorMoedas, aoEquiparCarta }: PropriedadesDeTelaDeCartas) {
  const pacotes = partida.cartas.pacotesDisponiveis;
  const [aba, definirAba] = useState<"pacotes" | "colecao">(pacotes > 0 && espaco === null ? "pacotes" : "colecao");
  const [abertura, definirAbertura] = useState<{ numero: number; reveladas: readonly CartaRevelada[] } | null>(null);
  const [cartaAberta, definirCartaAberta] = useState<DefinicaoDeCarta | null>(null);
  const [ocupado, definirOcupado] = useState(false);
  const [erro, definirErro] = useState<string | null>(null);

  async function executar(acao: () => Promise<void>, falha: string) {
    if (ocupado) return;
    definirOcupado(true);
    definirErro(null);
    try { await acao(); }
    catch (motivo) { definirErro(motivo instanceof Error ? motivo.message : falha); }
    finally { definirOcupado(false); }
  }
  const abrirPacote = () => void executar(async () => {
    // Só mostra as cartas depois de gravadas.
    const { reveladas } = await aoAbrirPacoteDeCartas();
    definirAbertura(anterior => ({ numero: (anterior?.numero ?? 0) + 1, reveladas }));
  }, "Não foi possível abrir o pacote.");
  const equipar = (carta: DefinicaoDeCarta, id: string | null) => void executar(() => aoEquiparCarta(carta.espaco, id), "Não foi possível mudar a carta.");
  function mudarAba(proxima: typeof aba) { definirAba(proxima); definirAbertura(null); definirErro(null); }

  return (
    <section className={estilos.tela} aria-labelledby="titulo-cartas">
      <header className="telaDoJogo-tituloDaSecao">
        <div><h1 id="titulo-cartas" className="destaque-titulo">Cartas</h1></div>
        <p className={estilos.contador}>{partida.cartas.idsDasCartasObtidas.length} de {CARTAS.length} descobertas</p>
      </header>
      <nav className={estilos.abas} aria-label="Áreas de cartas">
        <Button variant="tab" aria-pressed={aba === "pacotes"} aria-label={pacotes > 0 ? `Pacotes, ${pacotes} para abrir` : "Pacotes"} onClick={() => mudarAba("pacotes")}>Pacotes <SeloDeNavegacao quantidade={pacotes} /></Button>
        <Button variant="tab" aria-pressed={aba === "colecao"} onClick={() => mudarAba("colecao")}>Coleção</Button>
      </nav>
      {erro && !cartaAberta ? <p className="informacao-alerta" role="alert">{erro}</p> : null}
      {abertura
        ? <AberturaDePacote key={abertura.numero} partida={partida} reveladas={abertura.reveladas} ocupado={ocupado}
            podeAbrirOutro={pacotes > 0 && !colecaoEstaNoMaximo(partida, CARTAS)} aoAbrirOutro={abrirPacote}
            aoVerColecao={() => { aoFiltrar(null); mudarAba("colecao"); }} aoEquipar={carta => equipar(carta, carta.id)} />
        : aba === "pacotes"
          ? <PacotesDisponiveis partida={partida} ocupado={ocupado} aoAbrir={abrirPacote} aoTrocar={() => void executar(aoTrocarPacotesPorMoedas, "Não foi possível trocar os pacotes.")} />
          : <ColecaoDeCartas partida={partida} espaco={espaco} aoFiltrar={aoFiltrar} aoAbrirCarta={carta => { definirErro(null); definirCartaAberta(carta); }} />}
      {cartaAberta ? <DetalheDaCarta partida={partida} carta={cartaAberta} ocupado={ocupado} erro={erro}
        aoEquipar={id => equipar(cartaAberta, id)} aoFechar={() => definirCartaAberta(null)} /> : null}
    </section>
  );
}
