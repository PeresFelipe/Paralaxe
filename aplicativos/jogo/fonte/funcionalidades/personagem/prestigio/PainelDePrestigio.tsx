import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
/**
 * @file Resumo do Prestígio, confirmação do reinício e a árvore.
 * As regras vêm do domínio; o desenho da árvore fica nesta pasta.
 */
import { useState } from 'react'
import {
  NIVEL_MAXIMO_DE_PRESTIGIO_DO_PERSONAGEM,
  PONTOS_DE_PRESTIGIO_POR_NIVEL,
  obterProntidaoParaPrestigioDoPersonagem,
  obterPreviaDoPrestigioDoPersonagem,
  type PartidaLocal,
} from '@paralaxe/dominio'
import { Button, Card, ProgressBar } from '@/compartilhado/componentes/interface'
import { rotulosDaInterface } from '@/compartilhado/apresentacao/rotulosDaInterface'
import ArvoreDePrestigio from './ArvoreDePrestigio'
import estilos from './PainelDePrestigio.module.css'

type PropriedadesDePainelDePrestigio = {
  partida: PartidaLocal
  aoRealizarPrestigio: () => Promise<void>
  aoDesbloquearNo: (noId: string) => Promise<void>
  aoRefazerArvore: () => Promise<void>
}

const prestigioNivelRotulos = ['I', 'II', 'III'] as const

/** Mostra a prontidão das profissões, os pontos conquistados/gastos e a próxima etapa de prestígio. */
export default function PainelDePrestigio({ partida, aoRealizarPrestigio, aoDesbloquearNo, aoRefazerArvore }: PropriedadesDePainelDePrestigio) {
  const { executar, mensagem, pendente } = useAcaoAssincrona()
  const [confirmandoPrestigio, definirConfirmandoPrestigio] = useState(false)
  const [ehRealizandoPrestigio, definirEhRealizandoPrestigio] = useState(false)
  const prontidao = obterProntidaoParaPrestigioDoPersonagem(partida)
  const prestigio = partida.personagem.prestigio
  const obtidoPontos = prestigio.nivel * PONTOS_DE_PRESTIGIO_POR_NIVEL
  const possuiAtivoTrabalho = Boolean(partida.ocioso.atividadeAtiva || partida.fabricacao.receitaAtiva)
  const podeRealizarPrestigio = prontidao.pronto && prestigio.nivel < NIVEL_MAXIMO_DE_PRESTIGIO_DO_PERSONAGEM && !possuiAtivoTrabalho
  const proximoPrestigioRotulo = prestigioNivelRotulos[prestigio.nivel] ?? '—'
  const previa = obterPreviaDoPrestigioDoPersonagem(partida)

  const portaoTitulo = !prontidao.pronto
    ? 'Árvore bloqueada'
    : prestigio.nivel >= NIVEL_MAXIMO_DE_PRESTIGIO_DO_PERSONAGEM
      ? 'Prestígio completo'
      : prestigio.nivel > 0
        ? 'Árvore ativa'
        : 'Prestígio I aguardando confirmação'
  const portaoTexto = !prontidao.pronto
    ? "Leve os sete ofícios ao Prestígio I para abrir a árvore."
    : prestigio.nivel >= NIVEL_MAXIMO_DE_PRESTIGIO_DO_PERSONAGEM
      ? "Você já fez os três recomeços e ganhou os 15 pontos."
      : possuiAtivoTrabalho
        ? "Pare o trabalho em andamento antes de recomeçar."
        : prestigio.nivel > 0
          ? 'Recomeçar do nível 1 dá mais 5 pontos. O que você já desbloqueou continua.'
          : "Seus ofícios estão prontos. Recomeçar do nível 1 dá 5 pontos permanentes."

  /** Só envia o reinício quando os requisitos visíveis são satisfeitos e fecha a confirmação após o callback. */
  async function realizarPrestigio() {
    if (!podeRealizarPrestigio || ehRealizandoPrestigio) return
    definirEhRealizandoPrestigio(true)
    try {
      if (await executar(aoRealizarPrestigio)) definirConfirmandoPrestigio(false)
    } finally {
      definirEhRealizandoPrestigio(false)
    }
  }

  return (
    <section className={estilos.screen} aria-labelledby="prestigio-titulo">
      {mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
      <Card className={estilos.resumo}>
        <div className={estilos.cabecalho}>
          <div>
            <h2 id="prestigio-titulo">{portaoTitulo}</h2>
            <p>{portaoTexto}</p>
          </div>
          <div className={estilos.total} aria-label={`${prestigio.pontos} pontos de Prestígio disponíveis de ${obtidoPontos}`}>
            <strong>{prestigio.pontos}</strong>
            <span>{prestigio.pontos === 1 ? 'ponto livre' : 'pontos livres'}</span>
          </div>
        </div>
        <ol className={estilos.medalhas} aria-label="Recomeços">
          {prestigioNivelRotulos.map((rotulo, indice) => (
            <li key={rotulo} data-situacao={prestigio.nivel > indice ? 'concluido' : prestigio.nivel === indice ? 'proximo' : 'futuro'}>
              <strong aria-hidden="true">{rotulo}</strong>
              <span data-tom={prestigio.nivel > indice ? 'ganho' : prestigio.nivel === indice ? 'atencao' : undefined}><span className={estilos.somenteLeitor}>Prestígio {rotulo}: </span>{prestigio.nivel > indice ? 'Conquistado' : prestigio.nivel === indice ? 'Próximo' : 'Depois'}</span>
            </li>
          ))}
        </ol>
        {prontidao.pronto ? null : (
          <div className={estilos.requisito}>
            <ProgressBar label="Ofícios em Prestígio I" value={prontidao.profissoesProntas} max={prontidao.totalDeProfissoes} />
            <span data-tom="atencao">{prontidao.profissoesProntas} de {prontidao.totalDeProfissoes} ofícios prontos</span>
          </div>
        )}
        {prontidao.pronto && prestigio.nivel < NIVEL_MAXIMO_DE_PRESTIGIO_DO_PERSONAGEM ? (
          <Button
            variant="primary"
            className={estilos.preparar}
            disabled={!podeRealizarPrestigio || confirmandoPrestigio || ehRealizandoPrestigio}
            onClick={() => definirConfirmandoPrestigio(true)}
          >
            Preparar Prestígio {proximoPrestigioRotulo}
          </Button>
        ) : null}
        {/* A confirmação permite revisar o reinício de nível e atributos antes de enviar a alteração permanente. */}
        {confirmandoPrestigio ? (
          <div className={estilos.confirmation} role="group" aria-labelledby="prestigio-confirmacao-titulo">
            <p id="prestigio-confirmacao-titulo"><strong>Prévia do Prestígio {proximoPrestigioRotulo}.</strong></p>
            <dl className={estilos.previa}>
              <div><dt>Nível do personagem</dt><dd data-tom="perigo">{previa.nivelPersonagemAtual} → {previa.nivelPersonagemPosterior}</dd></div>
              <div><dt>Pontos de Prestígio</dt><dd data-tom="ganho">{previa.pontosAtuais} → {previa.pontosPosteriores}</dd></div>
              <div><dt>XP e pontos de atributo</dt><dd data-tom="perigo">Voltam a {previa.xpPosterior} XP e {previa.pontosDeAtributoPosteriores} pontos</dd></div>
              <div><dt>Permanece</dt><dd data-tom="ganho">{previa.profissoesPreservadas} ofícios, {previa.equipamentosPreservados} equipamentos, {previa.pilhasPreservadas} pilhas na bolsa e {previa.nosPreservados} melhorias da árvore</dd></div>
            </dl>
            <p className={estilos.avisoPrevia}><span data-tom="atencao">Os atributos voltam ao valor inicial da classe.</span> Banco e ofícios continuam como estão.</p>
            <div className="botao-linhaDeDados">
              <Button variant="secondary" size="sm" disabled={ehRealizandoPrestigio} onClick={() => definirConfirmandoPrestigio(false)}>{rotulosDaInterface.cancelar}</Button>
              <Button variant="primary" size="sm" disabled={!podeRealizarPrestigio || ehRealizandoPrestigio} loading={ehRealizandoPrestigio} onClick={() => void realizarPrestigio()}>{ehRealizandoPrestigio ? 'Aplicando…' : `${rotulosDaInterface.confirmar} Prestígio ${proximoPrestigioRotulo}`}</Button>
            </div>
          </div>
        ) : null}
      </Card>

      <ArvoreDePrestigio partida={partida} ocupado={pendente} destacar={!podeRealizarPrestigio}
        aoDesbloquear={(id) => executar(() => aoDesbloquearNo(id))} aoRefazer={() => executar(aoRefazerArvore)} />
    </section>
  )
}
