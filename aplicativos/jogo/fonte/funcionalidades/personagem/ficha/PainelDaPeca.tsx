/** @file Peça em uso num espaço e as trocas possíveis, com o resultado de cada uma antes de equipar. */
import { useEffect, useRef } from 'react'
import { obterDefinicaoDeEquipamento, RECEITAS_INICIAIS_DE_FABRICACAO } from '@paralaxe/conteudo'
import type { EspacoDeEquipamento, PartidaLocal } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button, Card } from '@/compartilhado/componentes/interface'
import { obterIconeDoEquipamento } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { rotulosDasRaridades, rotulosDosEspacos } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { obterTomDaRaridade } from '@/compartilhado/apresentacao/tons'
import MudancasDaPeca from './MudancasDaPeca'
import { descreverAfixos, descreverEfeitoUnico, descreverPeca, ehMelhorQueAtual, obterMudancasAoVestir, obterPecaEmUso, obterPecasGuardadas, obterPecasMelhores } from './pecas'
import estilos from './FichaDoHeroi.module.css'

const REFORCOS = RECEITAS_INICIAIS_DE_FABRICACAO.filter(receita => receita.saida.tipo === 'equipamento-reforco')

export default function PainelDaPeca({ partida, espaco, pendente, aoEquipar, aoReforcar, aoFabricar, aoFechar }: {
  partida: PartidaLocal
  espaco: EspacoDeEquipamento
  pendente: boolean
  aoEquipar: (id: string) => void
  aoReforcar: (idDaReceita: string, idDaInstancia: string) => void
  aoFabricar: () => void
  aoFechar: () => void
}) {
  const emUso = obterPecaEmUso(partida, espaco)
  const definicao = emUso && obterDefinicaoDeEquipamento(emUso.idDaDefinicao)
  const sugerida = obterPecasMelhores(partida).find(peca => obterDefinicaoDeEquipamento(peca.idDaDefinicao)?.espaco === espaco)?.idDaInstancia
  const guardadas = obterPecasGuardadas(partida, espaco)
    .map(peca => ({ peca, melhor: ehMelhorQueAtual(partida, peca) }))
    .toSorted((a, b) => Number(b.peca.idDaInstancia === sugerida) - Number(a.peca.idDaInstancia === sugerida) || Number(b.melhor) - Number(a.melhor))
  const reforco = emUso && definicao?.estatisticaPrincipal && emUso.nivelDeReforco < 2
    ? REFORCOS.find(receita => receita.saida.tipo === 'equipamento-reforco' && (receita.saida.nivelDeReforcoAlvo ?? 1) === emUso.nivelDeReforco + 1)
    : undefined
  const tituloRef = useRef<HTMLDivElement>(null)
  // No celular o painel nasce abaixo do herói; sem isto, tocar numa peça pareceria não fazer nada.
  useEffect(() => { tituloRef.current?.closest('section')?.scrollIntoView({ block: 'nearest' }) }, [espaco])

  return (
    <Card as="section" className={estilos.painel} aria-labelledby="peca-titulo">
      <div className={estilos.painelTitulo} ref={tituloRef}>
        <h2 id="peca-titulo">{rotulosDosEspacos[espaco]}</h2>
        <Button variant="secondary" size="sm" onClick={aoFechar}>Fechar</Button>
      </div>
      {emUso && definicao ? (
        <div className={estilos.peca}>
          <IconeDoJogo icone={obterIconeDoEquipamento(emUso.idDaDefinicao)} tamanho={48} />
          <div>
            <strong>{definicao.nome}{definicao.efeitoUnico ? null : ` +${emUso.nivelDeReforco}`}</strong>
            <span>{descreverPeca(emUso)}{emUso.raridade && emUso.raridade !== 'comum' ? <> · <span data-tom={obterTomDaRaridade(emUso.raridade)}>{rotulosDasRaridades[emUso.raridade]}</span></> : null}</span>
            {descreverAfixos(emUso) ? <span>{descreverAfixos(emUso)}</span> : null}
            {definicao.efeitoUnico ? <span>{descreverEfeitoUnico(definicao)}</span> : null}
          </div>
          {reforco ? <Button variant="secondary" size="sm" disabled={pendente} onClick={() => aoReforcar(reforco.id, emUso.idDaInstancia)}>Reforçar +{emUso.nivelDeReforco + 1}</Button> : null}
        </div>
      ) : <p className={estilos.nota}>Espaço vazio.</p>}
      {guardadas.length ? (
        <>
          <h3>Trocar por</h3>
          <ul className={estilos.trocas}>
            {guardadas.map(({ peca, melhor }) => (
              <li key={peca.idDaInstancia}>
                <div className={estilos.peca}>
                  <IconeDoJogo icone={obterIconeDoEquipamento(peca.idDaDefinicao)} tamanho={40} />
                  <div>
                    <strong>{obterDefinicaoDeEquipamento(peca.idDaDefinicao)?.nome}{obterDefinicaoDeEquipamento(peca.idDaDefinicao)?.efeitoUnico ? null : ` +${peca.nivelDeReforco}`}</strong>
                    <span>{descreverPeca(peca)}{peca.raridade && peca.raridade !== 'comum' ? <> · <span data-tom={obterTomDaRaridade(peca.raridade)}>{rotulosDasRaridades[peca.raridade]}</span></> : null}{melhor ? <> <span data-tom="ganho" role="img" aria-label="melhor que a atual">▲</span></> : null}</span>
                  </div>
                  <Button variant="secondary" size="sm" disabled={pendente} aria-label={`Equipar ${obterDefinicaoDeEquipamento(peca.idDaDefinicao)?.nome}`} onClick={() => aoEquipar(peca.idDaInstancia)}>Equipar</Button>
                </div>
                {obterDefinicaoDeEquipamento(peca.idDaDefinicao)?.bonusDeColeta || obterDefinicaoDeEquipamento(peca.idDaDefinicao)?.efeitoUnico ? null : <MudancasDaPeca linhas={obterMudancasAoVestir(partida, peca)} />}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className={estilos.semTroca}>
          <p className={estilos.nota}>{espaco === 'amuleto' && !emUso ? 'Amuletos são relíquias. Não se forjam nem se compram: é preciso encontrar.' : 'Nenhuma outra peça na bolsa para este espaço.'}</p>
          {espaco === 'amuleto' ? null : <Button variant="secondary" size="sm" onClick={aoFabricar}>Fazer na Forja</Button>}
        </div>
      )}
    </Card>
  )
}
