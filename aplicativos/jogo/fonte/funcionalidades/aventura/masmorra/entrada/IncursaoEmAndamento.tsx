/** @file A incursão automática em curso: tempo, chance e resgate do resultado. */
import { Button, Card, ProgressBar } from "@/compartilhado/componentes/interface";
import estilos from "@/funcionalidades/aventura/masmorra/BancadaDaMasmorra.module.css";
import type { ControleDaMasmorra } from "@/funcionalidades/aventura/masmorra/useMasmorra";
import { obterTomDaChance } from "@/compartilhado/apresentacao/tons";
import { nomearItem } from "@/funcionalidades/aventura/masmorra/sala/achados";

export default function IncursaoEmAndamento({ masmorra }: { masmorra: ControleDaMasmorra }) {
  const { incursaoAtiva, relogioIncursao, nomesDosPresets, resultadoDaIncursao, progressoDaIncursao, ocupado, mensagem, mensagemDeErro,
    tratarFinalizarIncursao, tratarCancelarIncursao } = masmorra;
  if (!incursaoAtiva) return null;
  const segundosRestantes = Math.max(0, Math.ceil((Date.parse(incursaoAtiva.terminaEm) - relogioIncursao) / 1000));
  return (
    <section className="funcionalidade-telaDoJogo" aria-labelledby="incursao-em-curso">
      <div className="telaDoJogo-tituloDaSecao">
        <div>
          <h2 id="incursao-em-curso" className="destaque-titulo">Incursão em andamento</h2>
          <p className="atenuado">Seu trabalho fica parado até o fim.</p>
        </div>
      </div>
      <Card className={estilos.incursaoPainel}>
        <h3>{nomesDosPresets[incursaoAtiva.preset]}</h3>
        <div className="informacao-linhaDeDados">
          <span>Chance de sucesso</span>
          <strong data-tom={obterTomDaChance(incursaoAtiva.chanceDeSucesso)}>{Math.round(incursaoAtiva.chanceDeSucesso * 100)}%</strong>
        </div>
        <div className="informacao-linhaDeDados">
          <span>{resultadoDaIncursao?.concluida ? 'Resultado' : 'Falta'}</span>
          <strong data-tom={resultadoDaIncursao?.concluida ? 'ganho' : undefined}>{resultadoDaIncursao?.concluida ? 'Pronto para resgatar' :
            Math.floor(segundosRestantes / 60) + 'm ' + String(segundosRestantes % 60).padStart(2, '0') + 's'}</strong>
        </div>
        <ProgressBar className={estilos.incursaoBarra ?? ''} value={progressoDaIncursao} max={100}
          label="Progresso da Incursão Automática" />
        <p className="atenuado">
          Se der certo: {incursaoAtiva.recompensaPossivel.map(item =>
            item.quantidade + '× ' + nomearItem(item.idDaDefinicao)).join(', ')}.
        </p>
        <div className="botao-linhaDeDados">
          {resultadoDaIncursao?.concluida ? (
            <Button variant="primary" size="sm" disabled={ocupado}
              onClick={() => void tratarFinalizarIncursao()}>Resgatar resultado</Button>
          ) : null}
          <Button variant="secondary" size="sm" disabled={ocupado}
            onClick={() => void tratarCancelarIncursao()}>Cancelar sem recompensas</Button>
        </div>
      </Card>
      {mensagem ? <p className="emLinha-mensagem" role={mensagemDeErro ? "alert" : "status"}>{mensagem}</p> : null}
    </section>
  );
}
