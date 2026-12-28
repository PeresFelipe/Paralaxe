/** @file Conferência antes de entrar numa masmorra: herói, suprimentos e o que fica em risco. */
import { Button, Card } from "@/compartilhado/componentes/interface";
import { nomesDasDificuldades, type ControleDaMasmorra, type PropriedadesDaMasmorra } from "@/funcionalidades/aventura/masmorra/useMasmorra";
import { rotulosDaInterface } from "@/compartilhado/apresentacao/rotulosDaInterface";
import { rotulosDosEstilos } from "@/compartilhado/apresentacao/rotulosDoJogo";
import { ativoTrabalhoRotulo } from "@/funcionalidades/aventura/masmorra/acoesDaMasmorra";
import PreparoDeSuprimentos from "@/funcionalidades/aventura/suprimentos/PreparoDeSuprimentos";
import { contarCurasProntas, CURAS_RECOMENDADAS } from "@/funcionalidades/aventura/suprimentos/suprimentos";
import CenaEmPixel from "@/compartilhado/animacao/CenaEmPixel";
import { CHANCE_DE_RARO_POR_ANIMO, miraAcompanhaEm, obterAnimoDaExpedicao } from "@paralaxe/dominio";

export default function PreparacaoDaExpedicao({ partida, aoAlterarPartida, masmorra }: Pick<PropriedadesDaMasmorra, "partida" | "aoAlterarPartida"> & { masmorra: ControleDaMasmorra }) {
  const { lugar, mensagem, mensagemDeErro, ocupado, dificuldadeSelecionada, definirPreparando, tratarIniciar } = masmorra;
  const vazioTecnicas = partida.personagem.espacosDeHabilidadesAtivas.filter(
    (espaco) => !espaco,
  ).length;
  const haTrabalho = Boolean(partida.ocioso.atividadeAtiva || partida.fabricacao.receitaAtiva);
  const curasProntas = contarCurasProntas(partida);
  const animoLevado = obterAnimoDaExpedicao(partida);

  return (
    <section
      className="funcionalidade-telaDoJogo preparacao-telaDoJogo"
      aria-labelledby="preparacao-titulo"
    >
      <div className="telaDoJogo-tituloDaSecao">
        <div>
          <h2 id="preparacao-titulo" className="destaque-titulo">
            Antes da expedição
          </h2>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => definirPreparando(false)}
        >
          {rotulosDaInterface.voltar}
        </Button>
      </div>

      <div className="preparacao-disposicao">
        <div className="contexto-arte contexto-arte--risco" aria-hidden="true">
          <CenaEmPixel cena={lugar.id} />
        </div>
        <Card as="aside" className="preparacao-resumo">
          <h3>
            {partida.personagem.nome} · Nv. {partida.personagem.nivel}
          </h3>
          <div className="informacao-linhaDeDados">
            <span>Estilo</span>
            <strong>{rotulosDosEstilos[partida.combate.preferencias.estilo]}</strong>
          </div>
          <div className="informacao-linhaDeDados">
            <span>Masmorra</span>
            <strong>{lugar.nome}</strong>
          </div>
          <div className="informacao-linhaDeDados">
            <span>Dificuldade</span>
            <strong>{nomesDasDificuldades[dificuldadeSelecionada]}</strong>
          </div>
          {miraAcompanhaEm(partida, lugar.id) ? <div className="informacao-linhaDeDados">
            <span>Ao seu lado</span>
            <strong>Mira</strong>
          </div> : null}
          <div className="informacao-linhaDeDados">
            <span>Técnicas em uso</span>
            <strong>{4 - vazioTecnicas} de 4</strong>
          </div>
          <div className="informacao-linhaDeDados">
            <span>Curas prontas</span>
            <strong data-tom={curasProntas < CURAS_RECOMENDADAS ? 'atencao' : undefined}>{curasProntas || 'Nenhuma'}</strong>
          </div>
          <div className="informacao-linhaDeDados">
            <span>Ânimo</span>
            <strong data-tom={animoLevado > 0 ? 'ganho' : undefined}>{animoLevado > 0 ? `Leva ${animoLevado}: +${Math.round(animoLevado * CHANCE_DE_RARO_POR_ANIMO * 100)}% em peças raras` : 'Nenhum'}</strong>
          </div>
        </Card>
      </div>

      <PreparoDeSuprimentos partida={partida} bloqueado={ocupado} aoAlterarPartida={aoAlterarPartida} />

      <Card className="confirmar-painel secao-espacamento">
        <div>
          <h3>Pronto para entrar?</h3>
          <p>O que você achar fica <span data-tom="perigo">em risco</span> até sair em segurança.{haTrabalho ? <> <span data-tom="atencao">{ativoTrabalhoRotulo(partida)}</span> para até você voltar.</> : null}</p>
        </div>
        <Button
          variant="primary"
          size="sm"
          disabled={ocupado}
          onClick={() => void tratarIniciar()}
        >
          Entrar em {lugar.nome}
        </Button>
      </Card>
      {mensagem ? (
        <p className="emLinha-mensagem" role={mensagemDeErro ? "alert" : "status"}>
          {mensagem}
        </p>
      ) : null}
    </section>
  );
}
