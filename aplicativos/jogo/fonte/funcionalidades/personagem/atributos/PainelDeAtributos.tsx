/**
 * @file Distribuição de pontos com rascunho e prévia das consequências.
 * Os botões alteram somente o rascunho local; confirmar envia a distribuição ao domínio
 * e à persistência. A prévia reutiliza as fórmulas reais de combate.
 */
import { useRef, useState } from 'react'
import { CLASSES_DE_PERSONAGEM, compararEstatisticas } from '@paralaxe/conteudo'
import {
  CHAVES_DOS_ATRIBUTOS,
  PRECO_POR_PONTO_REFEITO,
  type DistribuicaoDeAtributos,
  type ChaveDeAtributo,
  type PartidaLocal,
} from "@paralaxe/dominio";
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button, Card } from '@/compartilhado/componentes/interface'
import { useDistribuicaoDeAtributos } from './useDistribuicaoDeAtributos'
import type { NomeDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { formatarEstatistica } from '@/compartilhado/apresentacao/estatisticas'
import MudancasDaPeca from '@/funcionalidades/personagem/ficha/MudancasDaPeca'
import { sugerirDistribuicao } from './sugestaoDeAtributos'
import { celebrar } from '@/compartilhado/animacao/eventosDeVida'
import estilos from './PainelDeAtributos.module.css'

const atributos: Record<ChaveDeAtributo, { nome: string; icone: NomeDoIconeDoJogo; uso: string }> = {
  vitalidade: { nome: 'Vitalidade', icone: 'coracao', uso: 'Aguenta mais golpes' },
  mente: { nome: 'Mente', icone: 'orbe-azul', uso: 'Mais magias por luta' },
  vigor: { nome: 'Vigor', icone: 'pulmoes', uso: 'Mais golpes especiais por luta' },
  forca: { nome: 'Força', icone: 'espada-longa', uso: 'Armas pesadas' },
  destreza: { nome: 'Destreza', icone: 'adaga', uso: 'Rapidez, mira e acerto crítico' },
  inteligencia: { nome: 'Inteligência', icone: 'cajado-mago', uso: 'Magia arcana' },
  fe: { nome: 'Fé', icone: 'pedraRunica', uso: 'Cura e milagres' },
}
const PASSOS = [1, 5, Infinity] as const

type PropriedadesDePainelDeAtributos = {
  partida: PartidaLocal;
  aoDistribuirAtributos: (distribuicao: DistribuicaoDeAtributos) => Promise<void>;
};

const somar = (partida: PartidaLocal, extra: DistribuicaoDeAtributos): PartidaLocal => ({ ...partida, personagem: { ...partida.personagem,
  atributos: Object.assign({ ...partida.personagem.atributos }, ...CHAVES_DOS_ATRIBUTOS.map(chave => ({ [chave]: partida.personagem.atributos[chave] + (extra[chave] ?? 0) }))) } })
const semPoder = (linhas: ReturnType<typeof compararEstatisticas>) => linhas.filter(linha => linha.chave !== 'poderDoAtaqueBasico')

/** Combina atributos persistidos com a proposta temporária para mostrar valores antes e depois. */
export default function PainelDeAtributos({ partida, aoDistribuirAtributos }: PropriedadesDePainelDeAtributos) {
  const { rascunho, pendentePontos, faltamPontos, ehSalvando, erro, alteracaoAtributo, definirRascunho, limparRascunho, confirmar } =
    useDistribuicaoDeAtributos(partida, aoDistribuirAtributos)
  const [passo, definirPasso] = useState<(typeof PASSOS)[number]>(1)
  const listaRef = useRef<HTMLDivElement>(null)
  const classe = CLASSES_DE_PERSONAGEM.find(item => item.id === partida.personagem.idDaClasse)
  const temPontos = partida.personagem.pontosDeAtributoDisponiveis > 0

  /** O efeito vem da mesma conta do combate, medida com um ponto a mais neste personagem. */
  function efeitoDeUmPonto(chave: ChaveDeAtributo) {
    const efeitos = semPoder(compararEstatisticas(partida, somar(partida, { [chave]: 1 })))
      .map(linha => `${linha.diferenca > 0 ? '+' : ''}${formatarEstatistica(linha.chave, linha.diferenca)} ${linha.rotulo}`.replaceAll(' ', '\u00a0'))
    return efeitos.length ? `Cada ponto: ${efeitos.slice(0, 3).join('\u00a0· ')}` : 'Sua arma não usa; só ajuda as técnicas deste tipo'
  }

  return (
    <Card as="section" aria-labelledby="atributos-titulo">
      <div className={estilos.cabecalho}>
        <div>
          <h2 id="atributos-titulo">Atributos</h2>
          <p data-tom={temPontos && faltamPontos > 0 ? 'ganho' : undefined}>
            {temPontos ? `${faltamPontos} ${faltamPontos === 1 ? 'ponto' : 'pontos'} para distribuir` : 'Suba de nível para ganhar pontos.'}
          </p>
        </div>
        {temPontos ? (
          <div className={estilos.ferramentas}>
            <div className={estilos.passos} role="group" aria-label="Pontos por toque">
              {PASSOS.map(valor => <Button key={valor} variant="filter" aria-pressed={passo === valor} onClick={() => definirPasso(valor)}>{valor === Infinity ? 'Tudo' : `+${valor}`}</Button>)}
            </div>
            {classe ? <Button variant="secondary" size="sm" disabled={ehSalvando} onClick={() => definirRascunho(sugerirDistribuicao(classe.atributos, partida.personagem.pontosDeAtributoDisponiveis))}>Sugerir para {classe.nome}</Button> : null}
          </div>
        ) : null}
      </div>

      <div className={estilos.attributes} ref={listaRef}>
        {CHAVES_DOS_ATRIBUTOS.map((chave) => {
          const { nome, icone, uso } = atributos[chave];
          const baseValor = partida.personagem.atributos[chave];
          const pendente = rascunho[chave] ?? 0;
          return (
            <div key={chave} className={estilos.attribute} data-alterado={pendente > 0}>
              <IconeDoJogo icone={icone} tamanho={40} />
              <span>
                <strong>{nome}</strong>
                <span>{uso}</span>
              </span>
              <small>{efeitoDeUmPonto(chave)}</small>
              <div className={estilos.controls}>
                {temPontos ? <Button variant="secondary" size="sm" disabled={pendente <= 0 || ehSalvando} onClick={() => alteracaoAtributo(chave, -passo)} aria-label={`Tirar ponto de ${nome}`}>−</Button> : null}
                <strong aria-live="polite" key={pendente} data-tom={pendente > 0 ? 'ganho' : undefined}>{baseValor + pendente}{pendente > 0 ? <small>+{pendente}</small> : null}</strong>
                {temPontos ? <Button variant="secondary" size="sm" disabled={faltamPontos <= 0 || ehSalvando} onClick={() => alteracaoAtributo(chave, passo)} aria-label={`Pôr ponto em ${nome}`}>+</Button> : null}
              </div>
            </div>
          );
        })}
      </div>

      {erro ? <p role="alert" className="informacao-alerta">{erro}</p> : null}
      {pendentePontos > 0 ? (
        <div className={estilos.confirmacao}>
          <MudancasDaPeca linhas={semPoder(compararEstatisticas(partida, somar(partida, rascunho)))} />
          <p className={estilos.nota}>Mudar depois custa {PRECO_POR_PONTO_REFEITO} moedas por ponto.</p>
          <div className="botao-linhaDeDados">
            <Button variant="secondary" disabled={ehSalvando} onClick={limparRascunho}>Desfazer</Button>
            <Button variant="primary" disabled={ehSalvando} loading={ehSalvando} onClick={() => void confirmar().then(salvou => { if (salvou) celebrar(listaRef.current, 'conquista') })}>
              {ehSalvando ? 'Salvando…' : `Confirmar ${pendentePontos} ${pendentePontos === 1 ? 'ponto' : 'pontos'}`}
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
