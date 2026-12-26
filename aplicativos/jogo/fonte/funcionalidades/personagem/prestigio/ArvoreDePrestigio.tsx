/**
 * @file Árvore de Prestígio como um desenho: pontos ligados por linhas e, ao lado, o que o ponto escolhido faz.
 * Tocar num ponto só mostra; gastar pontos fica no botão do cartão.
 */
import { useId, useRef, useState } from 'react'
import {
  NOS_DE_PRESTIGIO, obterDisponibilidadeDoNoDePrestigio, obterPontosUsadosNaArvore, ROTULOS_DOS_HIBRIDOS_DE_PRESTIGIO, ROTULOS_DOS_RAMOS_DE_PRESTIGIO,
  type DefinicaoDeNoDePrestigio, type PartidaLocal, type RamoPuroDePrestigio,
} from '@paralaxe/dominio'
import { Button, Card, Modal } from '@/compartilhado/componentes/interface'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { celebrar } from '@/compartilhado/animacao/eventosDeVida'
import { ICONES_DOS_NOS, montarLinhas, POSICOES_DOS_NOS } from './desenhoDaArvore'
import estilos from './ArvoreDePrestigio.module.css'

const obterIcone = ({ id }: DefinicaoDeNoDePrestigio) => ICONES_DOS_NOS[id.replace('prestigio.', '')]
const emPontos = (pontos: number) => `${pontos} ${pontos === 1 ? 'ponto' : 'pontos'}`

function Ramo({ ramo, partida }: { ramo: RamoPuroDePrestigio; partida: PartidaLocal }) {
  const nos = NOS_DE_PRESTIGIO.filter(({ grupo }) => grupo === ramo)
  const feitos = nos.filter(({ id }) => partida.personagem.prestigio.idsDosNosDesbloqueados.includes(id)).length
  return <span data-ramo={ramo}><strong>{ROTULOS_DOS_RAMOS_DE_PRESTIGIO[ramo]}</strong> {feitos}/{nos.length}</span>
}

export default function ArvoreDePrestigio({ partida, ocupado, destacar, aoDesbloquear, aoRefazer }: {
  partida: PartidaLocal
  ocupado: boolean
  /** Falso quando a tela já tem outro botão principal. */
  destacar: boolean
  aoDesbloquear: (id: string) => Promise<boolean>
  aoRefazer: () => Promise<boolean>
}) {
  const id = useId()
  const desenho = useRef<HTMLDivElement>(null)
  const cartao = useRef<HTMLDivElement>(null)
  const situacoes = new Map(NOS_DE_PRESTIGIO.map(no => [no.id, obterDisponibilidadeDoNoDePrestigio(partida, no.id)]))
  const [idEscolhido, definirIdEscolhido] = useState(() => NOS_DE_PRESTIGIO.find(no => situacoes.get(no.id)!.situacao === 'disponivel')?.id ?? NOS_DE_PRESTIGIO[0]!.id)
  const [refazendo, definirRefazendo] = useState(false)
  const { prestigio } = partida.personagem
  const escolhido = NOS_DE_PRESTIGIO.find(no => no.id === idEscolhido)!
  const { situacao, motivo } = situacoes.get(idEscolhido)!
  const usados = obterPontosUsadosNaArvore(partida)

  function escolher(no: DefinicaoDeNoDePrestigio) {
    definirIdEscolhido(no.id)
    cartao.current?.scrollIntoView({ block: 'nearest' })
  }
  async function desbloquear() {
    if (await aoDesbloquear(idEscolhido)) celebrar(desenho.current?.querySelector('[aria-pressed="true"]'), 'conquista')
  }

  return (
    <div className={estilos.raiz}>
      <div className={estilos.mapa}>
        <p className={estilos.ramos}><Ramo ramo="corpo" partida={partida} /><Ramo ramo="arcano" partida={partida} /></p>
        <div className={estilos.desenho} ref={desenho} role="group" aria-label="Pontos da árvore">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            {montarLinhas(prestigio.idsDosNosDesbloqueados).map(({ de, ate, acesa, combinacao }) => (
              <line key={`${de.x}-${de.y}-${ate.x}-${ate.y}`} x1={de.x} y1={de.y} x2={ate.x} y2={ate.y} data-acesa={acesa} data-combinacao={combinacao} />
            ))}
          </svg>
          <span className={estilos.centro} aria-hidden="true">{['–', 'I', 'II', 'III'][prestigio.nivel]}</span>
          {NOS_DE_PRESTIGIO.map(no => {
            const { x, y } = POSICOES_DOS_NOS[no.id]!
            const estado = situacoes.get(no.id)!.situacao
            return (
              <span key={no.id} className={estilos.ponto} style={{ left: `${x}%`, top: `${y}%` }} data-situacao={estado}>
                <Button variant="node" className={estilos.no} aria-pressed={no.id === idEscolhido} aria-controls={`${id}-cartao`} icon={<IconeDoJogo icone={obterIcone(no)} tamanho={28} />} onClick={() => escolher(no)}
                  aria-label={`${no.nome}: ${estado === 'desbloqueado' ? 'desbloqueado' : estado === 'disponivel' ? 'pode desbloquear' : 'bloqueado'}`} />
              </span>
            )
          })}
        </div>
        <p className={estilos.ramos}><Ramo ramo="espirito" partida={partida} /><Ramo ramo="tecnica" partida={partida} /></p>
      </div>
      <div className={estilos.lateral}>
        <Card appearance="soft" className={estilos.cartao} id={`${id}-cartao`} aria-live="polite">
          <div ref={cartao} className={estilos.titulo}>
            <IconeDoJogo icone={obterIcone(escolhido)} tamanho={40} />
            <div>
              <h2>{escolhido.nome}</h2>
              <p>{escolhido.grupo === 'hibrido' ? ROTULOS_DOS_HIBRIDOS_DE_PRESTIGIO[escolhido.caminhoHibrido!] : ROTULOS_DOS_RAMOS_DE_PRESTIGIO[escolhido.grupo]}</p>
            </div>
          </div>
          <p>{escolhido.descricao}</p>
          {situacao === 'desbloqueado' ? <p data-tom="ganho">✓ Já é seu</p>
            : situacao === 'disponivel' ? <Button variant={destacar ? 'primary' : 'secondary'} fullWidth loading={ocupado} onClick={() => void desbloquear()}>Desbloquear por {emPontos(escolhido.custo)}</Button>
              : <p className={estilos.motivo}>Custa {emPontos(escolhido.custo)}. {prestigio.nivel === 0 ? 'A árvore abre no Prestígio I.' : motivo}</p>}
        </Card>
        {usados > 0 ? (
          <div className={estilos.refazer}>
            <p>{emPontos(usados)} em uso. Trocar de caminho é de graça.</p>
            <Button variant="secondary" size="sm" aria-haspopup="dialog" disabled={ocupado} onClick={() => definirRefazendo(true)}>Refazer a árvore</Button>
          </div>
        ) : null}
      </div>
      {refazendo ? (
        <Modal className={estilos.janela} labelledBy={`${id}-refazer`} onClose={() => { if (!ocupado) definirRefazendo(false) }}>
          <h2 id={`${id}-refazer`}>Refazer a árvore?</h2>
          <p>Você recebe {emPontos(usados)} de volta para escolher de novo. Até lá, o herói fica sem as melhorias.</p>
          <div className={estilos.acoes}>
            <Button variant="secondary" autoFocus disabled={ocupado} onClick={() => definirRefazendo(false)}>Cancelar</Button>
            <Button variant="primary" loading={ocupado} onClick={() => void aoRefazer().then(() => definirRefazendo(false))}>Refazer</Button>
          </div>
        </Modal>
      ) : null}
    </div>
  )
}
