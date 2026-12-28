/** @file Entrada de Dún Liath: contrato, dificuldade e incursão automática. */
import { Button, Card } from "@/compartilhado/componentes/interface";
import estilos from "@/funcionalidades/aventura/masmorra/BancadaDaMasmorra.module.css";
import { nomesDasDificuldades, type ControleDaMasmorra } from "@/funcionalidades/aventura/masmorra/useMasmorra";
import ResumoDaDerrota from "@/funcionalidades/aventura/derrota/ResumoDaDerrota";
import PremiosDaDificuldade from "./PremiosDaDificuldade";
import { obterTomDaChance } from "@/compartilhado/apresentacao/tons";
import CenaEmPixel from "@/compartilhado/animacao/CenaEmPixel";
import { obterConhecimentoDoLugar } from "@paralaxe/conteudo";
import type { PartidaLocal } from "@paralaxe/dominio";

export default function EntradaDaMasmorra({ partida, masmorra }: { partida: PartidaLocal; masmorra: ControleDaMasmorra }) {
  const { mensagem, mensagemDeErro, diario, ocupado, dificuldadeSelecionada, definirDificuldadeSelecionada, dificuldadesDisponiveis, definirPreparando,
    presetDeIncursao, definirPresetDeIncursao, nomesDosPresets, tratarAceitarContrato, tratarIniciarIncursao } = masmorra;
  const { lugar } = masmorra;
  const emDunLiath = lugar.id === 'dun-liath';
  const temContrato = !emDunLiath || partida.masmorra.contratoAceito || partida.masmorra.contratoConcluido;
  return (
    <section
      className="funcionalidade-telaDoJogo"
      aria-labelledby="masmorra-titulo"
    >
      <div className="telaDoJogo-tituloDaSecao">
        <h2 id="masmorra-titulo" className="destaque-titulo">{lugar.nome}</h2>
      </div>

      <div className="contexto-arte contexto-arte--masmorra" aria-hidden="true">
        <CenaEmPixel cena={lugar.id} />
      </div>
      <p className={estilos.conhecimento}>{obterConhecimentoDoLugar(partida, lugar.id)}</p>
      {mensagem ? (
        <p className="emLinha-mensagem" role={mensagemDeErro ? "alert" : "status"}>
          {mensagem}
        </p>
      ) : null}
      {diario ? <Card><ResumoDaDerrota diario={diario} /></Card> : null}

      <div className={`${estilos.entradaGrade} secao-espacamento`}>
        <Card className="risco-painel">
          <h3>Expedição</h3>
          <p className="atenuado">{emDunLiath ? 'Atravesse a fortaleza e recupere o Registro de Suprimentos.' : 'Suba até o campanário e enfrente o Sineiro.'} O que você achar só é seu depois de sair em segurança.</p>
          {temContrato ? (
            <>
              <div className={estilos.opcoesEmLinha} role="group" aria-label="Escolher dificuldade">
                {(['facil','normal','dificil','impossivel'] as const).map(d => (
                  <Button key={d} variant="filter"
                    size="sm" aria-pressed={dificuldadeSelecionada === d} disabled={ocupado || !dificuldadesDisponiveis.includes(d)}
                    onClick={() => definirDificuldadeSelecionada(d)}>{nomesDasDificuldades[d]}</Button>
                ))}
              </div>
              <PremiosDaDificuldade lugar={lugar} partida={partida} dificuldade={dificuldadeSelecionada} />
              {dificuldadesDisponiveis.length < 4 ? <p className="atenuado pequeno-texto">Vencer uma dificuldade abre a próxima.</p> : null}
              <div data-alvo="suprimentos">
                <Button variant="primary" fullWidth disabled={ocupado} onClick={() => definirPreparando(true)}>
                  Preparar expedição
                </Button>
              </div>
            </>
          ) : (
            <>
              {partida.combate.loboDerrotado ? (
                <Button variant="primary" fullWidth disabled={ocupado} onClick={() => void tratarAceitarContrato()}>
                  Aceitar contrato
                </Button>
              ) : <p data-tom="atencao">Vença antes a luta da Estrada Baixa.</p>}
            </>
          )}
        </Card>
        {emDunLiath ? <Card className={estilos.incursaoPainel}>
          <h3>Incursão automática</h3>
          {partida.masmorra.dunLiathFacilConquistado ? (
            <>
              <p className="atenuado">O herói vai sozinho e seu trabalho para. Rende menos que explorar.</p>
              <div className={estilos.opcoesEmLinha} role="group" aria-label="Tipo de incursão">
                {(['cautelosa', 'equilibrada', 'ousada'] as const).map(preset => (
                  <Button key={preset} size="sm"
                    variant="filter"
                    aria-pressed={presetDeIncursao === preset}
                    disabled={ocupado}
                    onClick={() => definirPresetDeIncursao(preset)}>
                    {nomesDosPresets[preset]}
                  </Button>
                ))}
              </div>
              <p>
                {presetDeIncursao === 'cautelosa' ? <>15 min · <span data-tom={obterTomDaChance(.82)}>82% de chance</span> · 1 Viga</> :
                  presetDeIncursao === 'equilibrada' ? <>30 min · <span data-tom={obterTomDaChance(.67)}>67% de chance</span> · 3 Vigas</> :
                    <>60 min · <span data-tom={obterTomDaChance(.52)}>52% de chance</span> · 8 Vigas</>}
              </p>
              <p className="atenuado">A chance aumenta com seu nível. O Mercado compra as Vigas.</p>
              <Button variant="secondary" fullWidth disabled={ocupado} onClick={() => void tratarIniciarIncursao()}>
                Iniciar Incursão Automática
              </Button>
              {partida.masmorra.ultimaIncursaoAutomatica ? (
                <p className="atenuado">
                  Última: <span data-tom={partida.masmorra.ultimaIncursaoAutomatica.sucesso ? 'ganho' : 'perigo'}>{partida.masmorra.ultimaIncursaoAutomatica.sucesso ? 'sucesso' : 'falha'}</span>
                  {' · '}{nomesDosPresets[partida.masmorra.ultimaIncursaoAutomatica.preset]}
                </p>
              ) : null}
            </>
          ) : <p className="atenuado">Mande o herói sozinho para a masmorra. Abre quando você vencer Dún Liath no Fácil.</p>}
        </Card> : <Card className={estilos.incursaoPainel}>
          <h3>A água decide o caminho</h3>
          <p className="atenuado">Em duas salas, você escolhe: baixar a água ou atravessar com ela alta.</p>
          <p className="atenuado">Uma escolha abre um caminho e fecha o outro. Os dois levam ao Sineiro, com lutas e achados diferentes.</p>
          <p className="atenuado">Os inimigos daqui usam frio e veneno. Leve curas.</p>
        </Card>}
      </div>
    </section>
  );
}
