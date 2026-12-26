/** @file Resumo mostrado na volta do jogador. Os ganhos já foram gravados: o botão só fecha a apresentação. */
import type { CSSProperties, ReactNode } from 'react'
import IconeDoJogo from '@/compartilhado/componentes/jogo/IconeDoJogo/IconeDoJogo'
import { Button, Card, ProgressBar } from '@/compartilhado/componentes/interface'
import { CenaDoOficio } from '@/funcionalidades/atividades/CenaDoOficio'
import { iconeDeProfissaoPorId, obterIconeDoProduto } from '@/compartilhado/apresentacao/iconesDosRecursos'
import type { DetalhesDoRetorno, ItemDoRetorno, OficioDoRetorno } from './resumoDoRetorno'
import { descreverSaquesEmDobro } from '@/funcionalidades/animo/animo'
import CenaEmPixel from '@/compartilhado/animacao/CenaEmPixel'
import estilos from './TelaDeRetorno.module.css'

export interface ResumoDoPeriodoAusente {
  duracao: string
  resultado: string
  meta: string | null
  marco: string | null
  detalhes: DetalhesDoRetorno
}

const formatar = (valor: number) => valor.toLocaleString('pt-BR')
const naOrdem = (ordem: number) => ({ '--ordem': ordem }) as CSSProperties

function Icone({ nome }: { nome: 'ampulheta' | 'experiencia' | 'aviso' }) {
  return <img className={estilos.icone} src={`/arte/retorno/${nome}.png`} width={32} height={32} alt="" />
}

function Numero({ icone, rotulo, children }: { icone: ReactNode; rotulo: string; children: ReactNode }) {
  return <div className={estilos.numero}>{icone}<dt>{rotulo}</dt><dd>{children}</dd></div>
}

function Peca({ item, ordem }: { item: ItemDoRetorno; ordem: number }) {
  return (
    <li className={estilos.peca} style={naOrdem(ordem)}>
      <span className={estilos.quadro}>
        <IconeDoJogo icone={obterIconeDoProduto({ tipo: item.tipo, idDaDefinicao: item.idDaDefinicao })} tamanho={48} />
      </span>
      <strong>+{formatar(item.quantidade)}</strong>
      <span className={estilos.nome}>{item.nome}</span>
    </li>
  )
}

function Oficio({ oficio }: { oficio: OficioDoRetorno }) {
  const subiu = oficio.nivel > oficio.nivelAnterior
  return (
    <li className={estilos.oficio}>
      <span className={estilos.emblema}>
        {subiu ? <span className={estilos.subida} aria-hidden="true" /> : null}
        <IconeDoJogo icone={iconeDeProfissaoPorId[oficio.id]} tamanho={32} />
      </span>
      <div className={estilos.progresso}>
        <p><strong>{oficio.nome}</strong><span className={estilos.xp}>+{formatar(oficio.xpGanho)} XP</span></p>
        <ProgressBar label={`Progresso de ${oficio.nome} para o próximo nível`} value={oficio.xpDoProximoNivel ? oficio.xpAtual : 1} max={oficio.xpDoProximoNivel ?? 1} />
        <p className={estilos.apoio}>
          <span className={subiu ? estilos.subiu : undefined}>{subiu ? `Nível ${oficio.nivelAnterior} → ${oficio.nivel}` : `Nível ${oficio.nivel}`}</span>
          <span>{oficio.xpDoProximoNivel ? `${formatar(oficio.xpAtual)} de ${formatar(oficio.xpDoProximoNivel)} XP` : 'Nível máximo'}</span>
        </p>
      </div>
    </li>
  )
}

export default function TelaDeRetorno({ nome, resumo, aoContinuar }: { nome: string; resumo: ResumoDoPeriodoAusente; aoContinuar: () => void }) {
  const { oficio, trabalhoAtual, ganhos, gastos, oficios, xpTotal, nivelDoPersonagem, animo, avisos } = resumo.detalhes
  const totalDeItens = ganhos.reduce((soma, item) => soma + item.quantidade, 0)
  const temMeta = Boolean(resumo.meta || resumo.marco)
  return (
    <main className={estilos.tela}>
      <Card as="section" className={estilos.cartao}>
        <header className={estilos.abertura}>
          <div className={estilos.cena}>
            {oficio ? <CenaDoOficio profissao={oficio} legenda="" emAtividade={Boolean(trabalhoAtual)} /> : <CenaEmPixel cena="estrada" />}
          </div>
          <div className={estilos.titulo}>
            <p>Bem-vindo de volta</p>
            <h1>{nome}</h1>
            <p className={estilos.trabalho} data-parado={!trabalhoAtual}>{trabalhoAtual ? `${trabalhoAtual} agora` : 'Nenhum trabalho em andamento'}</p>
            <dl className={estilos.numeros}>
              <Numero icone={<Icone nome="ampulheta" />} rotulo="Tempo fora">{resumo.duracao}</Numero>
              <Numero icone={<Icone nome="experiencia" />} rotulo="Experiência">+{formatar(xpTotal)}</Numero>
              <Numero icone={<IconeDoJogo icone="mochila" tamanho={32} />} rotulo="Itens">+{formatar(totalDeItens)}</Numero>
            </dl>
          </div>
        </header>

        <div className={estilos.colunas} data-unica={!ganhos.length || !oficios.length}>
          {ganhos.length ? (
            <section aria-labelledby="retorno-ganhos">
              <h2 id="retorno-ganhos"><span className={estilos.bau} aria-hidden="true" />O que você juntou</h2>
              <ul className={estilos.pecas} data-poucas={ganhos.length < 4}>{ganhos.map((item, ordem) => <Peca key={item.tipo + item.idDaDefinicao} item={item} ordem={ordem} />)}</ul>
              {gastos.length ? (
                <div className={estilos.gastos}>
                  <h3>Materiais usados</h3>
                  <ul>{gastos.map(item => (
                    <li key={item.tipo + item.idDaDefinicao}>
                      <IconeDoJogo icone={obterIconeDoProduto({ tipo: item.tipo, idDaDefinicao: item.idDaDefinicao })} tamanho={24} />
                      {formatar(item.quantidade)} {item.nome}
                    </li>
                  ))}</ul>
                </div>
              ) : null}
            </section>
          ) : null}
          {oficios.length ? (
            <section aria-labelledby="retorno-oficios">
              <h2 id="retorno-oficios"><Icone nome="experiencia" />Seus ofícios</h2>
              <ul className={estilos.oficios}>{oficios.map(item => <Oficio key={item.id} oficio={item} />)}</ul>
              {nivelDoPersonagem ? <p className={estilos.subiu}>{nome} foi do nível {nivelDoPersonagem.anterior} ao {nivelDoPersonagem.atual}.</p> : null}
            </section>
          ) : null}
          {!ganhos.length && !oficios.length ? <p>{resumo.resultado}</p> : null}
        </div>

        {animo ? (
          <div className={estilos.faixa}><IconeDoJogo icone="animo" tamanho={32} /><div><p><strong className={estilos.subiu}>+{animo.ganho} de Ânimo.</strong> {descreverSaquesEmDobro(animo.total)}</p></div></div>
        ) : null}
        {avisos.length ? (
          <div className={estilos.faixa} data-tipo="aviso"><Icone nome="aviso" /><div>{avisos.map(aviso => <p key={aviso}>{aviso}</p>)}</div></div>
        ) : null}
        {temMeta ? (
          <div className={estilos.faixa}>
            <span className={estilos.bandeira} aria-hidden="true" />
            <div>{resumo.meta ? <p>{resumo.meta}</p> : null}{resumo.marco ? <p className={estilos.subiu}>{resumo.marco}</p> : null}</div>
          </div>
        ) : null}

        <Button className={estilos.continuar} variant="primary" onClick={aoContinuar}>Continuar</Button>
      </Card>
    </main>
  )
}
