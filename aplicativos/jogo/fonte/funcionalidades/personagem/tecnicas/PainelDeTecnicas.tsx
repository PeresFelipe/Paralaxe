/** @file Técnicas do combate: o que cada uma faz, em que ordem o herói tenta usá-las e quais estão guardadas. */
import { useRef } from 'react'
import { obterDefinicaoDeHabilidadeDeCombate } from '@paralaxe/conteudo'
import { obterCondicaoDefensiva, type CondicaoDefensiva, type DefinicaoDeHabilidadeDeCombate, type PartidaLocal } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button, Card } from '@/compartilhado/componentes/interface'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
import { celebrar } from '@/compartilhado/animacao/eventosDeVida'
import CondicaoDaDefesa from './CondicaoDaDefesa'
import LicoesDeTecnica from './LicoesDeTecnica'
import { descreverCondicao, descreverCusto, descreverTecnica, obterIconeDaTecnica } from './tecnicas'
import estilos from './PainelDeTecnicas.module.css'

export type EspacosDeTecnicas = PartidaLocal['personagem']['espacosDeHabilidadesAtivas']

/** Sem `aoAprender`, como na Capela, as lições não aparecem: elas ficam na cidade. */
export default function PainelDeTecnicas({ partida, aoConfigurar, aoConfigurarCondicao, aoAprender }: {
  partida: PartidaLocal
  aoConfigurar: (espacos: EspacosDeTecnicas) => Promise<void>
  aoConfigurarCondicao: (idDaTecnica: string, condicao: CondicaoDefensiva | null) => Promise<void>
  aoAprender?: (idDaTecnica: string) => Promise<void>
}) {
  const { executar, pendente, mensagem } = useAcaoAssincrona()
  const listaRef = useRef<HTMLOListElement>(null)
  const { espacosDeHabilidadesAtivas: espacos, idsDasHabilidadesConhecidas: conhecidas } = partida.personagem
  const guardadas = conhecidas.filter(id => !espacos.includes(id)).flatMap(id => obterDefinicaoDeHabilidadeDeCombate(id) ?? [])
  const vazio = espacos.indexOf(null)

  /** Aplica a mudança numa cópia; a lista só muda na tela depois de salva. */
  function salvar(alterar: (novos: EspacosDeTecnicas) => void, indice: number) {
    const novos: EspacosDeTecnicas = [...espacos]
    alterar(novos)
    void executar(async () => {
      await aoConfigurar(novos)
      celebrar(listaRef.current?.children[indice], 'magia')
    })
  }
  const trocar = (de: number, para: number) => salvar(novos => { [novos[de], novos[para]] = [novos[para]!, novos[de]!] }, para)

  const contagemVazia = espacos.filter(id => !id).length

  function resumo(tecnica: DefinicaoDeHabilidadeDeCombate) {
    return (
      <div className={estilos.resumo}>
        <strong>{tecnica.nome}</strong>
        <span>{descreverTecnica(tecnica)}</span>
        <small>{descreverCusto(tecnica)}{tecnica.perfil === 'defensivo' ? ` · usada com ${descreverCondicao(obterCondicaoDefensiva(partida, tecnica))}${tecnica.acionarAoAvisoDeAtaque ? ', ou quando o inimigo prepara um golpe' : ''}` : ''}</small>
      </div>
    )
  }

  return (
    <Card as="section" className={estilos.painel} aria-labelledby="tecnicas-titulo">
      <div className={estilos.titulo}>
        <h2 id="tecnicas-titulo">Em uso</h2>
      </div>
      <p className={estilos.nota}>O herói tenta de cima para baixo e pula a que não estiver pronta.</p>
      {mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
      <ol className={estilos.lista} ref={listaRef}>
        {espacos.map((id, indice) => {
          const tecnica = id ? obterDefinicaoDeHabilidadeDeCombate(id) : null
          if (!tecnica) return <li key={`vazio-${indice}`} className={estilos.vazio}><span className="prioridade-indice">{indice + 1}</span>Espaço vazio</li>
          return (
            <li key={tecnica.id}>
              <span className="prioridade-indice">{indice + 1}</span>
              <IconeDoJogo icone={obterIconeDaTecnica(tecnica)} tamanho={40} />
              {resumo(tecnica)}
              {tecnica.perfil === 'defensivo' ? <CondicaoDaDefesa partida={partida} tecnica={tecnica} pendente={pendente}
                aoEscolher={condicao => void executar(() => aoConfigurarCondicao(tecnica.id, condicao))} /> : null}
              <div className={estilos.acoes}>
                {espacos.length - contagemVazia > 1 ? <>
                  <Button variant="secondary" size="sm" disabled={pendente || indice === 0} aria-label={`Subir ${tecnica.nome}`} onClick={() => trocar(indice, indice - 1)}>↑</Button>
                  <Button variant="secondary" size="sm" disabled={pendente || indice === espacos.length - 1} aria-label={`Descer ${tecnica.nome}`} onClick={() => trocar(indice, indice + 1)}>↓</Button>
                </> : null}
                {guardadas.length || vazio >= 0 ? <Button variant="ghost" size="sm" disabled={pendente} aria-label={`Guardar ${tecnica.nome}`} onClick={() => salvar(novos => { novos[indice] = null }, indice)}>Guardar</Button> : null}
              </div>
            </li>
          )
        })}
      </ol>
      {guardadas.length ? (
        <>
          <h2>Guardadas</h2>
          {vazio < 0 ? <p className={estilos.nota}>Para usar uma destas, guarde antes uma das quatro de cima.</p> : null}
          <ul className={estilos.lista}>
            {guardadas.map(tecnica => (
              <li key={tecnica.id}>
                <IconeDoJogo icone={obterIconeDaTecnica(tecnica)} tamanho={40} />
                {resumo(tecnica)}
                <div className={estilos.acoes}>
                  <Button variant="secondary" size="sm" disabled={pendente || vazio < 0} aria-label={`Usar ${tecnica.nome}`} onClick={() => salvar(novos => { novos[vazio] = tecnica.id }, vazio)}>Usar</Button>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {aoAprender ? <LicoesDeTecnica partida={partida} pendente={pendente} aoAprender={id => void executar(() => aoAprender(id))} /> : null}
    </Card>
  )
}
