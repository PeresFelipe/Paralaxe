import PerguntasDoViajante from './criacao/PerguntasDoViajante'
import CartaoDaClasse from './features/criacao/CartaoDaClasse'
import TelaDeSelecaoDePersonagens from './features/selecao/TelaDeSelecaoDePersonagens'
/**
 * @file Coordenação principal da aplicação: carregar, criar, selecionar e salvar partidas.
 * Conecta intenções da interface às regras puras do domínio e serializa as gravações
 * no repositório. Estados de navegação, mensagens e formulários ficam somente no React.
 */
import {
  CLASSES_DE_PERSONAGEM,
  PRESENTES_INICIAIS,
} from "@paralaxe/conteudo";
import {
  LIMITE_DO_NOME_DO_PERSONAGEM,
  type IdDaClasseDoPersonagem,
  type IdDoPresente,
  type PartidaLocal,
} from "@paralaxe/dominio";
import { useEffect, useState } from "react";
import { TEXTO_DA_SITUACAO, type AcessoDoJogador } from "./conta/acessoDoJogador";
import AvisoDaConta from "./conta/AvisoDaConta";
import { obterContaDoPersonagem } from "./conta/sincronizacao";
import LogoDoParalaxe from "./vida/LogoDoParalaxe";
import type { RepositorioDePartidasLocais } from "@paralaxe/interface";
import EstruturaDoJogo from "./EstruturaDoJogo";
import TelaDeRetorno from "./retorno/TelaDeRetorno";
import EstadoDoJogoWeb from "./features/aplicativo-web/EstadoDoJogoWeb";
import { Button, TextField } from './components/ui'
import { useAplicativoDaPartida } from "./hooks/useAplicativoDaPartida";
import { useTemaDaInterface } from "./hooks/useTemaDaInterface";
import { rotulosDaInterface } from './rotulosDaInterface'

function obterNomeDaClasse(idDaClasse: IdDaClasseDoPersonagem) {
  return (
    CLASSES_DE_PERSONAGEM.find((definicao) => definicao.id === idDaClasse)?.nome ??
    idDaClasse
  );
}

function obterNomeDoPresente(idDoPresente: IdDoPresente) {
  return (
    PRESENTES_INICIAIS.find((definicao) => definicao.id === idDoPresente)?.nome ?? idDoPresente
  );
}

interface AplicativoProps {
  repositorioDePartidas: RepositorioDePartidasLocais;
  aoSairDoAcesso?: () => void;
  acesso: AcessoDoJogador;
  serializarBackup: (partidas: readonly PartidaLocal[], geradoEm: string) => string;
  lerBackup: (conteudo: string) => PartidaLocal[];
}

/** Compõe as telas e conecta eventos à camada de aplicação da partida. */
function Aplicativo({ repositorioDePartidas, aoSairDoAcesso, acesso, serializarBackup, lerBackup }: AplicativoProps) {
  const [temaDaInterface, definirTemaDaInterface] = useTemaDaInterface();
  const {
    tela, definirTela, partidas, definirPartidas, partidaAtiva, nomeDoPersonagem, definirPersonagemNome,
    idDaClasseSelecionada, definirIdDaClasseSelecionada, selecionadoPresenteId,
    definirSelecionadoPresenteId, criacaoPasso, definirCriacaoPasso, aviso, mensagem,
    definirMensagem, ultimoResultadoDoTrabalho,
    ausenteResumo, definirAusenteResumo, ehSalvando, ehPreparandoDebug, tratarAbrirDebug, tratarAbrirPacoteDeCartas, tratarConverterFragmentosEmPacote, tratarTrocarPacotesPorMoedas, tratarEquiparCarta, riscoAtivo, definirRiscoAtivo,
    tratarCriarPartida, tratarCarregarPartida, tratarRenomear, tratarExcluir, tratarIniciarAtividade, tratarIniciarAtividadeSecundaria,
    tratarPararAtividadeSecundaria, tratarIniciarAtividadeTerciaria, tratarPararAtividadeTerciaria, tratarIniciarReceita, tratarIniciarReceitaSecundaria, tratarPararReceitaSecundaria, tratarIniciarReceitaTerciaria, tratarPararReceitaTerciaria, tratarAlterarPrioridadeDeOficio, tratarResponderMinigame,
    tratarPararTrabalho, tratarPrestigiarProfissao, tratarEscolherJornadaMeta, tratarEquipar, tratarDistribuirAtributos, tratarRefazerAtributos, avisosRecentes,
    tratarDesbloquearPrestigioNo, tratarRealizarPersonagemPrestigio, tratarDepositarBancoPilha,
    tratarRetirarBancoPilha, tratarDepositarBancoEquipamento, tratarRetirarBancoEquipamento,
    tratarConcluirProjeto, tratarComprarOfertaDoMercado, tratarAmpliar, tratarAlternarTrava, tratarVenderPilha, tratarVenderEquipamento,
    persistirPartidaAtiva, prepararRisco,
    iniciarNovoPartida, alternarPartida, encerrarAcessoLocal,
  } = useAplicativoDaPartida(repositorioDePartidas);

  const [modoDaClasse, definirModoDaClasse] = useState<'inicio' | 'perguntas' | 'classes'>('inicio')

  async function excluirPersonagem(id: string, nome: string) {
    await tratarExcluir(id)
    acesso.saveNaConta?.aoMudarPersonagens()
    definirMensagem(`${nome} saiu da sua lista.${acesso.conta && obterContaDoPersonagem(id, () => window.localStorage) === acesso.conta.id ? ' A cópia da conta será apagada quando você se conectar de novo.' : ''}`)
  }

  function exportarBackup() {
    try {
      const conteudo = serializarBackup(partidas, new Date().toISOString())
      const arquivo = new Blob([conteudo], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(arquivo)
      const link = document.createElement('a')
      link.href = url
      link.download = `paralaxe-backup-${new Date().toISOString().slice(0, 10)}.json`
      document.body.append(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      definirMensagem(`Backup exportado com ${partidas.length} personagem(ns).`)
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível exportar o backup.')
    }
  }

  // Outro aparelho avançou o mesmo personagem: o jogador precisa saber na hora, não só nas Configurações.
  const situacaoDaConta = acesso.saveNaConta?.situacao;
  useEffect(() => { if (situacaoDaConta === "conflito" && tela === "jogo") definirMensagem(TEXTO_DA_SITUACAO.conflito); }, [situacaoDaConta, tela]);

  async function importarBackup(arquivo: File) {
    try {
      if (arquivo.size > 25 * 1024 * 1024) throw new Error('O arquivo excede o limite de 25 MB.')
      const partidasDoBackup = lerBackup(await arquivo.text())
      const atuais = await repositorioDePartidas.listar()
      const idsExistentes = new Set(atuais.map(partida => partida.idDaPartida))
      const novas = partidasDoBackup.filter(partida => !idsExistentes.has(partida.idDaPartida))
      if (novas.length > 0) {
        if (repositorioDePartidas.salvarVarias) await repositorioDePartidas.salvarVarias(novas)
        else for (const partida of novas) await repositorioDePartidas.salvar(partida)
      }
      const atualizadas = await repositorioDePartidas.listar()
      definirPartidas(atualizadas)
      const ignoradas = partidasDoBackup.length - novas.length
      definirMensagem(`Importação concluída: ${novas.length} ${novas.length === 1 ? 'personagem restaurado' : 'personagens restaurados'}${ignoradas ? `; ${ignoradas} já existiam aqui e não foram trocados` : ''}.`)
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível importar o backup.')
    }
  }

  // A renderização segue a máquina de telas: inicialização/erro, partida ativa, lista e, por último, criação.
  if (tela === "carregando") {
    return (
      <main className="entrada-estrutura entrada-centralizado">
        <div className="carregando-marcaVisual" />
        <p className="atenuado">Carregando partidas locais…</p>
      </main>
    );
  }

  if (tela === "erro") {
    return (
      <main className="entrada-estrutura entrada-centralizado">
        <p className="secao-chamada">Paralaxe</p>
        <h1 className="destaque-titulo">
          Não foi possível abrir o armazenamento local.
        </h1>
        <p className="atenuado">{mensagem}</p>
      </main>
    );
  }

  if (tela === "jogo" && partidaAtiva) {
    if (ausenteResumo) {
      return (
        <TelaDeRetorno
          nome={partidaAtiva.personagem.nome}
          resumo={ausenteResumo}
          aoContinuar={() => definirAusenteResumo(null)}
        />
      );
    }

    return (
      <>
        <EstadoDoJogoWeb emJogo podeAtualizar={!ehSalvando && !riscoAtivo && !partidaAtiva.masmorra.expedicaoAtiva} />
        <EstruturaDoJogo
          key={partidaAtiva.idDaPartida}
          partida={partidaAtiva}
          mensagem={mensagem}
          tipoDaMensagem={aviso?.tipo ?? "informacao"}
          ultimoResultadoDoTrabalho={ultimoResultadoDoTrabalho}
          aoDispensarMensagem={() => definirMensagem(null)}
          riscoAtivo={riscoAtivo}
          aoAlterarEstadoDeRisco={definirRiscoAtivo}
          aoAlternarPartida={alternarPartida}
          {...(aoSairDoAcesso ? { aoSairDoAcesso: () => encerrarAcessoLocal(aoSairDoAcesso) } : {})}
          // Conectar sai da página: antes, a partida precisa terminar de salvar.
          acesso={{ ...acesso, aoConectar: () => { void encerrarAcessoLocal(acesso.aoConectar) } }}
          aoAbrirDebug={tratarAbrirDebug}
          aoAbrirPacoteDeCartas={tratarAbrirPacoteDeCartas}
          aoConverterFragmentosEmPacote={tratarConverterFragmentosEmPacote}
          aoTrocarPacotesPorMoedas={tratarTrocarPacotesPorMoedas}
          aoEquiparCarta={tratarEquiparCarta}
          debugPendente={ehPreparandoDebug}
          temaDaInterface={temaDaInterface}
          aoAlternarTema={() => definirTemaDaInterface(atual => atual === "escuro" ? "claro" : "escuro")}
          aoPersistir={persistirPartidaAtiva}
          prepararRisco={prepararRisco}
          aoIniciarAtividade={tratarIniciarAtividade}
          aoIniciarAtividadeSecundaria={tratarIniciarAtividadeSecundaria}
          aoPararAtividadeSecundaria={tratarPararAtividadeSecundaria}
          aoIniciarAtividadeTerciaria={tratarIniciarAtividadeTerciaria}
          aoPararAtividadeTerciaria={tratarPararAtividadeTerciaria}
          aoIniciarReceita={tratarIniciarReceita}
          aoIniciarReceitaSecundaria={tratarIniciarReceitaSecundaria}
          aoPararReceitaSecundaria={tratarPararReceitaSecundaria}
          aoIniciarReceitaTerciaria={tratarIniciarReceitaTerciaria}
          aoPararReceitaTerciaria={tratarPararReceitaTerciaria}
          aoAlterarPrioridade={tratarAlterarPrioridadeDeOficio}
          aoResponderMinigame={tratarResponderMinigame}
          aoEscolherMetaDaJornada={tratarEscolherJornadaMeta}
          aoPararTrabalho={tratarPararTrabalho}
          aoPrestigiarProfissao={tratarPrestigiarProfissao}
          aoConcluirProjeto={tratarConcluirProjeto}
          aoComprarOfertaDoMercado={tratarComprarOfertaDoMercado}
          aoAmpliar={tratarAmpliar}
          aoAlternarTrava={tratarAlternarTrava}
          aoVenderPilha={tratarVenderPilha}
          aoVenderEquipamento={tratarVenderEquipamento}
          aoEquipar={tratarEquipar}
          aoDistribuirAtributos={tratarDistribuirAtributos}
          aoRefazerAtributos={tratarRefazerAtributos}
          avisosRecentes={avisosRecentes}
          aoRealizarPrestigioDoPersonagem={tratarRealizarPersonagemPrestigio}
          aoDesbloquearNoDePrestigio={tratarDesbloquearPrestigioNo}
          aoDepositarPilhaNoBanco={tratarDepositarBancoPilha}
          aoRetirarPilhaDoBanco={tratarRetirarBancoPilha}
          aoDepositarEquipamentoNoBanco={tratarDepositarBancoEquipamento}
          aoRetirarEquipamentoDoBanco={tratarRetirarBancoEquipamento}
        />
      </>
    );
  }

  if (tela === "partida-listar") {
    return (
      <TelaDeSelecaoDePersonagens
        partidas={partidas}
        mensagem={mensagem}
        avisoDoAplicativo={<EstadoDoJogoWeb podeAtualizar />}
        avisoDaConta={<AvisoDaConta acesso={{ ...acesso, aoConectar: () => { void encerrarAcessoLocal(acesso.aoConectar) } }} temPersonagens={partidas.length > 0} />}
        aoCriar={iniciarNovoPartida}
        aoExportarBackup={exportarBackup}
        aoImportarBackup={importarBackup}
        aoCarregar={id => { void tratarCarregarPartida(id) }}
        aoRenomear={tratarRenomear}
        aoExcluir={excluirPersonagem}
        obterAvisoDaExclusao={id => {
          const guardadoEm = obterContaDoPersonagem(id, () => window.localStorage)
          if (!guardadoEm) return null
          return acesso.saveNaConta && acesso.conta?.id === guardadoEm
            ? 'Ele também será apagado da sua conta Google. Em outro aparelho onde você já jogou com ele, uma cópia pode continuar.'
            : 'A cópia guardada na conta Google continua lá. Para apagar também a da conta, entre com ela antes.'
        }}
        saidaIndisponivel={ehSalvando || ehPreparandoDebug}
        obterNomeDaClasse={obterNomeDaClasse}
        obterNomeDoPresente={obterNomeDoPresente}
        {...(aoSairDoAcesso ? { aoSair: () => { void encerrarAcessoLocal(aoSairDoAcesso) } } : {})}
      />
    );
  }

  return (
    <main className="entrada-estrutura">
      <EstadoDoJogoWeb podeAtualizar={criacaoPasso === 0 && !ehSalvando} />
      <header className="entrada-cabecalho">
        <div>
          <p className="secao-chamada">Novo jogo</p>
          <strong className="entrada-marca"><LogoDoParalaxe /></strong>
        </div>
        {partidas.length > 0 ? (
          <Button
            variant="secondary"
            onClick={() => definirTela("partida-listar")}
          >
            Voltar às partidas
          </Button>
        ) : null}
      </header>
      <section className="criacao-etapa">
        <ol className="criacao-progresso" aria-label="Etapas da criação do personagem">
          {["Progresso", "Nome", "Classe inicial", "Presente", "Confirmação"].map((etapa, passo) => (
            <li
              key={etapa}
              aria-label={etapa}
              aria-current={passo === criacaoPasso ? "step" : undefined}
              className={passo <= criacaoPasso ? "ativo" : ""}
            >
              {passo + 1}
            </li>
          ))}
        </ol>

        {/* Assistente de cinco etapas: progresso, nome, classe, presente e confirmação. As escolhas ainda não criam a partida. */}
        {criacaoPasso === 0 ? (
          <div className="criacao-foco">
            <p className="secao-chamada">Progresso</p>
            <h1 className="destaque-titulo">{acesso.conta ? "Salvo na sua conta" : "Salvo neste navegador"}</h1>
            <p className="atenuado">
              {acesso.conta
                ? "Este personagem fica na sua conta Google. Entre com ela em outro aparelho para continuar."
                : "Você joga como convidado. Conecte o Google quando quiser, em Configurações, para guardar o personagem na conta."}
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => definirCriacaoPasso(1)}
            >
              Continuar
            </Button>
          </div>
        ) : null}

        {criacaoPasso === 1 ? (
          <div className="criacao-foco">
            <p className="secao-chamada">Nome</p>
            <h1 className="destaque-titulo">Quem desperta em Paralaxe?</h1>
            <TextField
              className="campo-pilha"
              label="Nome do personagem"
              autoFocus
              autoComplete="off"
              maxLength={LIMITE_DO_NOME_DO_PERSONAGEM}
              value={nomeDoPersonagem}
              onChange={(evento) => definirPersonagemNome(evento.target.value)}
              placeholder="Nome"
            />
            <div className="botao-linhaDeDados">
              <Button
                variant="secondary"
                onClick={() => definirCriacaoPasso(0)}
              >
                {rotulosDaInterface.voltar}
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!nomeDoPersonagem.trim()}
                onClick={() => { definirModoDaClasse(idDaClasseSelecionada ? 'classes' : 'inicio'); definirCriacaoPasso(2) }}
              >
                Continuar
              </Button>
            </div>
          </div>
        ) : null}

        {/* A arte é decorativa; a escolha e sua identificação acessível continuam no botão da classe. */}
        {criacaoPasso === 2 && modoDaClasse === 'inicio' ? (
          <div className="criacao-foco">
            <p className="secao-chamada">Classe inicial</p>
            <h1 className="destaque-titulo">Como você quer escolher?</h1>
            <p className="atenuado">Responda quatro perguntas e receba uma sugestão, ou vá direto para as seis classes.</p>
            <div className="botao-linhaDeDados">
              <Button variant="primary" onClick={() => definirModoDaClasse('perguntas')}>Me ajude a escolher</Button>
              <Button variant="secondary" onClick={() => definirModoDaClasse('classes')}>Já sei o que quero</Button>
              <Button variant="ghost" onClick={() => definirCriacaoPasso(1)}>{rotulosDaInterface.voltar}</Button>
            </div>
          </div>
        ) : null}
        {criacaoPasso === 2 && modoDaClasse === 'perguntas' ? (
          <PerguntasDoViajante
            aoVoltar={() => definirModoDaClasse('inicio')}
            aoVerClasses={classe => { definirIdDaClasseSelecionada(classe); definirModoDaClasse('classes') }}
            aoEscolher={(classe, presente) => {
              definirIdDaClasseSelecionada(classe)
              if (presente) definirSelecionadoPresenteId(presente)
              definirModoDaClasse('classes')
              definirCriacaoPasso(3)
            }}
          />
        ) : null}
        {criacaoPasso === 2 && modoDaClasse === 'classes' ? (
          <div className="criacao-foco amplo">
            <p className="secao-chamada">Classe inicial</p>
            <h1 className="destaque-titulo">Escolha como começar</h1>
            <p className="atenuado">
              A classe define seu início, não seu destino.
            </p>
            <div className="criacao-escolha-gradeVisual">
              {CLASSES_DE_PERSONAGEM.map(definicao => <CartaoDaClasse key={definicao.id}
                definicao={definicao} selecionada={idDaClasseSelecionada === definicao.id}
                aoSelecionar={definirIdDaClasseSelecionada} />)}
            </div>
            <div className="botao-linhaDeDados">
              <Button variant="secondary" onClick={() => definirModoDaClasse('inicio')}>
                {rotulosDaInterface.voltar}
              </Button>
              <Button variant="primary" size="sm" disabled={!idDaClasseSelecionada} onClick={() => definirCriacaoPasso(3)}>
                Continuar
              </Button>
            </div>
          </div>
        ) : null}

        {criacaoPasso === 3 ? (
          <div className="criacao-foco amplo">
            <p className="secao-chamada">Presente</p>
            <h1 className="destaque-titulo">Escolha o que levar</h1>
            <div className="criacao-escolha-gradeVisual">
              {PRESENTES_INICIAIS.map((definicao) => (
                <Button
                  variant="creation"
                  key={definicao.id}
                  aria-pressed={selecionadoPresenteId === definicao.id}
                  onClick={() => definirSelecionadoPresenteId(definicao.id)}
                >
                  <strong>{definicao.nome}</strong>
                  <span>{definicao.resumo}</span>
                </Button>
              ))}
            </div>
            <div className="botao-linhaDeDados">
              <Button
                variant="secondary"
                onClick={() => definirCriacaoPasso(2)}
              >
                {rotulosDaInterface.voltar}
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!selecionadoPresenteId}
                onClick={() => definirCriacaoPasso(4)}
              >
                Continuar
              </Button>
            </div>
          </div>
        ) : null}

        {/* Somente esta confirmação chama o domínio e grava o personagem; ehSalvando bloqueia novos envios durante a operação. */}
        {criacaoPasso === 4 ? (
          <div className="criacao-foco">
            <p className="secao-chamada">{rotulosDaInterface.confirmar}</p>
            <h1 className="destaque-titulo">{nomeDoPersonagem}</h1>
            <div className="criacao-resumo-emExecucao">
              <div>
                <span>Progresso</span>
                <strong>{acesso.conta ? "Na sua conta" : "Neste navegador"}</strong>
              </div>
              <div>
                <span>Classe</span>
                <strong>
                  {idDaClasseSelecionada ? obterNomeDaClasse(idDaClasseSelecionada) : "—"}
                </strong>
              </div>
              <div>
                <span>Presente</span>
                <strong>
                  {selecionadoPresenteId ? obterNomeDoPresente(selecionadoPresenteId) : "—"}
                </strong>
              </div>
            </div>
            {mensagem ? <p className="emLinha-mensagem">{mensagem}</p> : null}
            <div className="botao-linhaDeDados">
              <Button
                variant="secondary"
                onClick={() => definirCriacaoPasso(3)}
              >
                {rotulosDaInterface.voltar}
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={ehSalvando}
                loading={ehSalvando}
                onClick={() => void tratarCriarPartida()}
              >
                {ehSalvando ? "Criando…" : "Criar personagem"}
              </Button>
            </div>
          </div>
        ) : null}
      </section>
      {aoSairDoAcesso ? <Button variant="ghost" disabled={ehSalvando || ehPreparandoDebug} onClick={() => void encerrarAcessoLocal(aoSairDoAcesso)}>Voltar à tela de entrada</Button> : null}
    </main>
  );
}

export default Aplicativo;

