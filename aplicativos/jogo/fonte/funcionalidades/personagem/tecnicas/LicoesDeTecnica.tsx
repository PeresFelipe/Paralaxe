/** @file Técnicas que ainda dá para aprender: o que cada uma faz, o que falta e quanto custa. */
import { useState } from 'react'
import { LICOES_DE_TECNICA, obterDefinicaoDeHabilidadeDeCombate } from '@paralaxe/conteudo'
import { obterFaltasDaLicao, type ChaveDeAtributo, type PartidaLocal } from '@paralaxe/dominio'
import { rotulosDosAtributos } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { Button } from '@/compartilhado/componentes/interface'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { descreverCusto, descreverTecnica, obterIconeDaTecnica } from './tecnicas'
import estilos from './PainelDeTecnicas.module.css'

/** Quantas aparecem antes de pedir a lista inteira. */
const PRIMEIRAS = 4

export default function LicoesDeTecnica({ partida, pendente, aoAprender }: { partida: PartidaLocal; pendente: boolean; aoAprender: (idDaTecnica: string) => void }) {
  const [todas, definirTodas] = useState(false)
  const licoes = LICOES_DE_TECNICA
    .filter(({ idDaTecnica }) => !partida.personagem.idsDasHabilidadesConhecidas.includes(idDaTecnica))
    .map(licao => ({ licao, faltas: obterFaltasDaLicao(partida, licao) }))
    .toSorted((a, b) => Number(a.faltas.length > 0) - Number(b.faltas.length > 0))
  return (
    <>
      <h2>Aprender</h2>
      {!partida.masmorra.contratoAceito ? <p className={estilos.nota}>As lições começam depois do contrato de Dún Liath.</p>
        : licoes.length === 0 ? <p className={estilos.nota}>Você já aprendeu todas.</p> : <>
          <p className={estilos.nota}>Qualquer classe aprende qualquer técnica. Contam os seus atributos, sem os das peças.</p>
          <ul className={estilos.lista}>
            {(todas ? licoes : licoes.slice(0, PRIMEIRAS)).flatMap(({ licao, faltas }) => {
              const tecnica = obterDefinicaoDeHabilidadeDeCombate(licao.idDaTecnica)
              const falta = (tipo: string) => faltas.some(item => item.tipo === tipo) ? 'atencao' : undefined
              return tecnica ? (
                <li key={tecnica.id}>
                  <IconeDoJogo icone={obterIconeDaTecnica(tecnica)} tamanho={40} />
                  <div className={estilos.resumo}>
                    <strong>{tecnica.nome}</strong>
                    <span>{descreverTecnica(tecnica)}</span>
                    <small>{descreverCusto(tecnica)}</small>
                    <small className={estilos.exigencias}>
                      <span data-tom={falta('nivel')}>Nível {licao.nivel}</span>
                      {Object.entries(licao.atributos).map(([atributo, exigido]) => <span key={atributo} data-tom={falta(atributo)}>{rotulosDosAtributos[atributo as ChaveDeAtributo]} {exigido}</span>)}
                      <span data-tom={falta('moedas')}>{licao.preco} moedas</span>
                    </small>
                  </div>
                  <div className={estilos.acoes}>
                    <Button variant="secondary" size="sm" disabled={pendente || faltas.length > 0} aria-label={`Aprender ${tecnica.nome}`} onClick={() => aoAprender(tecnica.id)}>Aprender</Button>
                  </div>
                </li>
              ) : []
            })}
          </ul>
          {licoes.length > PRIMEIRAS ? <Button variant="ghost" aria-expanded={todas} onClick={() => definirTodas(atual => !atual)}>{todas ? 'Mostrar menos' : `Ver todas (${licoes.length})`}</Button> : null}
        </>}
    </>
  )
}
