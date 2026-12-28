/**
 * @file Cidade Livre em pixel art: terreno pronto e figuras soltas que se movem sobre ele.
 * O terreno e as figuras são gerados por ferramentas/arte/montarMapaDaCidade.py. As posições usam blocos do mapa.
 * O desenho é decorativo: os mesmos lugares são oferecidos como botões acessíveis fora dele.
 */
import type { CSSProperties, ReactNode } from 'react'
import { obterMarcasDasMissoes } from '@paralaxe/conteudo'
import type { IdDaProfissao, PartidaLocal } from '@paralaxe/dominio'
import { ALTURA_DO_MAPA, BLOCO, LARGURA_DO_MAPA, LUGARES_DO_MAPA, obterProfissoesTrabalhando, type IdDoLugar } from './lugaresDoMapa'
import estilos from './MapaVivo.module.css'

const PASTA = '/arte/mapa-da-cidade/'
const PIXEL = BLOCO / 16

/** Deslocamento em blocos e defasagem em segundos; o ritmo comum fica no módulo CSS. */
function passo(dx: number, dy: number, atraso = 0): CSSProperties {
  return { '--dx': `${dx * BLOCO}px`, '--dy': `${dy * BLOCO}px`, '--atraso': `${-atraso}s` } as CSSProperties
}

function Figura({ nome, x, y, largura = 16, altura = 16, className }: { nome: string; x: number; y: number; largura?: number; altura?: number; className?: string | undefined }) {
  return <image className={className} href={`${PASTA}${nome}.png`} x={x * BLOCO} y={y * BLOCO} width={largura * PIXEL} height={altura * PIXEL} />
}

function Sombra({ x, y }: { x: number; y: number }) {
  return <path d={`M${(x + .2) * BLOCO} ${(y + .86) * BLOCO}h${.6 * BLOCO}v${.14 * BLOCO}h${-.6 * BLOCO}z`} fill="#0b1a14" opacity=".45" />
}

/** Onde ficam a carroça da Maeve e o cristal da Orla, conforme a decisão tomada na história. */
const CARROCA_DA_MAEVE = { portoes: [20.9, 20.3], taverna: [24.5, 12] } as const
const CRISTAL_DA_ORLA = { praca: [21.6, 16.6], relicario: [26.4, 5.2] } as const

type Caminhada = { nome: string; x: number; y: number; dx: number; dy: number; atraso: number }
const MORADORES: readonly Caminhada[] = [
  { nome: 'moradora', x: 19, y: 7, dx: 0, dy: 4.5, atraso: 0 }, { nome: 'anciao', x: 20, y: 22, dx: 0, dy: -4, atraso: 4 },
  { nome: 'cavaleiro', x: 16, y: 14.6, dx: -8, dy: 0, atraso: 2 }, { nome: 'patrulheiro', x: 24, y: 14, dx: 11, dy: 0, atraso: 7 },
  { nome: 'maga', x: 22.4, y: 4.6, dx: 2.4, dy: 0, atraso: 3 }, { nome: 'camponesa', x: 13, y: 19.4, dx: 3.6, dy: 0, atraso: 5 },
  { nome: 'guarda', x: 17.6, y: 27.2, dx: 1, dy: 0, atraso: 1 }, { nome: 'guarda', x: 21.4, y: 27.2, dx: -1, dy: 0, atraso: 6 },
]
const REBANHO: readonly Caminhada[] = [
  { nome: 'ovelha', x: 2.4, y: 25, dx: 1.6, dy: .8, atraso: 0 }, { nome: 'ovelha', x: 6.4, y: 23.8, dx: -1.4, dy: .7, atraso: 5 },
  { nome: 'vaca', x: 5.6, y: 26, dx: 2.4, dy: -.4, atraso: 8 }, { nome: 'ovelha', x: 3, y: 26.6, dx: 1.2, dy: -.3, atraso: 3 },
  { nome: 'galinha', x: 8, y: 20.6, dx: 1.5, dy: .6, atraso: 2 }, { nome: 'galinha', x: 9.4, y: 21, dx: -1.2, dy: -.4, atraso: 6 },
]
/** Peça, posição na largura do lugar e altura a partir da base, em blocos. */
const ENTULHO: readonly (readonly [string, number, number])[] = [['entulho-pedra', .04, 1.1], ['entulho-caixa', .3, .9], ['entulho-pedra', .72, 1], ['entulho-caixa', .84, 1.5]]
const CHAMINES: readonly (readonly [number, number])[] = [[16.5, 2.2], [25.5, 7.2], [26.5, 21.2]]
const LUZES: readonly (readonly [number, number])[] = [[5, 5.4], [7, 5.4], [13.6, 5.6], [24.5, 9.6], [18.4, 25.6], [21.6, 25.6]]
const JANELAS: Partial<Record<IdDoLugar, readonly (readonly [number, number])[]>> = {
  taverna: [[22.6, 9.5], [26.4, 9.5]], mercado: [[15.6, 21]], ferreiro: [[13.6, 4.5], [17.4, 4.5]], banco: [[14.5, 9.5], [16.5, 9.5]], relicario: [[23.5, 3], [25.5, 3]],
}
const BRILHOS: readonly (readonly [number, number])[] = [[31.5, 19.4], [35.4, 20.6], [32.4, 24], [36, 25], [33.6, 27], [31, 26], [34, 22.4]]

function Luz({ x, y, raio = 1.5, atraso = 0, cor = 'mapa-tocha' }: { x: number; y: number; raio?: number; atraso?: number; cor?: string }) {
  return <circle className={estilos.clarao} style={passo(0, 0, atraso)} cx={x * BLOCO} cy={y * BLOCO} r={raio * BLOCO} fill={`url(#${cor})`} />
}

function Andante({ nome, x, y, dx, dy, atraso, rebanho }: Caminhada & { rebanho?: boolean }) {
  return <g className={rebanho ? estilos.pastar : estilos.andar} style={passo(dx, dy, atraso)}>
    <Sombra x={x} y={y} /><Figura className={estilos.pulo} nome={nome} x={x} y={y} />
  </g>
}

/** Bandeira de dois quadros: as duas imagens se alternam sem interpolação. */
function Bandeira({ nome, x, y }: { nome: string; x: number; y: number }) {
  return <g><Figura className={estilos.quadroUm} nome={`${nome}-1`} x={x} y={y} /><Figura className={estilos.quadroDois} nome={`${nome}-2`} x={x} y={y} /></g>
}

function Trabalhador({ nome, ferramenta, x, y, ativo }: { nome: string; ferramenta: string; x: number; y: number; ativo: boolean }) {
  return <g><Sombra x={x} y={y} /><Figura className={ativo ? undefined : estilos.pulo} nome={nome} x={x} y={y} />
    {ativo ? <Figura className={estilos.trabalhador} nome={ferramenta} x={x + .7} y={y - .1} /> : null}</g>
}

export default function CenarioDoMapa({ partida, selecionado, aoEscolher, children }: {
  /** Sem partida, a cidade aparece pronta e sem ninguém trabalhando. */
  partida: PartidaLocal | null; selecionado: IdDoLugar | null; aoEscolher?: (id: IdDoLugar) => void; children?: ReactNode
}) {
  const trabalhando = partida ? obterProfissoesTrabalhando(partida) : new Set<IdDaProfissao>()
  const marcas = partida ? obterMarcasDasMissoes(partida) : { carroca: null, cristal: null }
  const carroca = marcas.carroca && CARROCA_DA_MAEVE[marcas.carroca]
  const cristal = marcas.cristal && CRISTAL_DA_ORLA[marcas.cristal]
  return <>
    <defs>
      <radialGradient id="mapa-tocha"><stop stopColor="#ffb457" stopOpacity=".6" /><stop offset="1" stopColor="#ff8a3a" stopOpacity="0" /></radialGradient>
      <radialGradient id="mapa-runa"><stop stopColor="#7dffd8" stopOpacity=".6" /><stop offset="1" stopColor="#3ad6a9" stopOpacity="0" /></radialGradient>
    </defs>
    <g className={estilos.pixels}>
      <image href={`${PASTA}terreno.png`} width={LARGURA_DO_MAPA} height={ALTURA_DO_MAPA} />

      {/* Água: reflexos, cardume, barco e a fonte da praça */}
      {BRILHOS.map(([x, y], i) => <path key={x} className={estilos.reflexoDaAgua} style={passo(.4, 0, i * .7)} d={`M${x * BLOCO} ${y * BLOCO}h${PIXEL * 7}v${PIXEL}h${-PIXEL * 7}zm${PIXEL * 4} ${PIXEL * 2}h${PIXEL * 5}v${PIXEL}h${-PIXEL * 5}z`} fill="#dff8ff" />)}
      <g className={estilos.nado} style={passo(3, .8)}><Figura nome="peixe" x={32} y={25.5} largura={8} altura={3} /></g>
      <g className={estilos.nado} style={passo(-3, .6, 3)}><Figura nome="peixe" x={36} y={21.5} largura={8} altura={3} /></g>
      <g className={estilos.nado} style={passo(2, -1.5, 5)}><Figura nome="peixe" x={33} y={27} largura={8} altura={3} /><Figura nome="peixe" x={33.5} y={27.4} largura={8} altura={3} /></g>
      <g className={estilos.barco} style={passo(1.6, .5)}><Figura nome="pescador" x={34} y={22.9} /><Figura nome="barco" x={34} y={23.6} altura={7} /></g>
      {[0, 1.3, 2.6].map(atraso => <rect key={atraso} className={estilos.onda} style={passo(0, 0, atraso)} x={19.35 * BLOCO} y={14.35 * BLOCO} width={1.3 * BLOCO} height={1.3 * BLOCO} fill="none" stroke="#e6fbff" strokeWidth={PIXEL} />)}

      {/* Mina: vagonete, cristais e mineiro */}
      <g className={estilos.vagonete} style={passo(0, -3.6)}><Figura nome="vagonete" x={5.56} y={9.4} largura={14} altura={9} /></g>
      {[[2.4, 8.4], [9.8, 8.2], [8.6, 10.2], [3.6, 6.6]].map(([x = 0, y = 0], i) => <g key={x}><Figura nome="cristal" x={x} y={y} largura={8} altura={8} />
        <path className={estilos.cintilar} style={passo(0, 0, i * 1.1)} d={`M${(x + .3) * BLOCO} ${(y - .2) * BLOCO}h${PIXEL}v${PIXEL * 2}h${PIXEL * 2}v${PIXEL}h${-PIXEL * 2}v${PIXEL * 2}h${-PIXEL}v${-PIXEL * 2}h${-PIXEL * 2}v${-PIXEL}h${PIXEL * 2}z`} fill="#f4fffb" /></g>)}
      <Trabalhador nome="mineiro" ferramenta="picareta" x={8} y={7.5} ativo={trabalhando.has('mineracao')} />
      <Trabalhador nome="lenhador" ferramenta="machado" x={32.6} y={6.4} ativo={trabalhando.has('lenhador')} />

      {/* Ferreiro, Relicário e o povo da cidade */}
      <Figura className={estilos.pulo} nome="ferreiro" x={14.7} y={4.9} />
      {[0, .5, 1].map((atraso, i) => <rect key={atraso} className={estilos.centelha} style={passo((i - 1) * .7, -1, atraso)} x={13.6 * BLOCO} y={5.1 * BLOCO} width={PIXEL} height={PIXEL} fill="#ffd27a" />)}
      <g className={estilos.andar} style={passo(3.4, -.4, 4)} opacity=".6"><Figura className={estilos.pulo} nome="fantasma" x={22} y={.1} /></g>
      <Figura className={estilos.pulo} nome="fazendeiro" x={7} y={20.2} />
      {REBANHO.map(animal => <Andante key={`${animal.nome}-${animal.x}`} {...animal} rebanho />)}
      {MORADORES.map(pessoa => <Andante key={`${pessoa.nome}-${pessoa.x}`} {...pessoa} />)}
      <g className={estilos.carroca} style={passo(46, 0)}><Sombra x={-3} y={14.9} /><Figura nome="carroca" x={-3} y={14.9} /><Figura className={estilos.pulo} nome="vaca" x={-2} y={14.9} /></g>

      {carroca ? <g><Sombra x={carroca[0]} y={carroca[1]} /><Figura nome="carroca" x={carroca[0]} y={carroca[1]} /></g> : null}
      {cristal ? <Figura nome="cristal" x={cristal[0]} y={cristal[1]} largura={8} altura={8} /> : null}

      {/* Bandeiras dos portões; estandartes surgem com a restauração real de cada distrito. */}
      <Bandeira nome="bandeira" x={17.5} y={22.2} /><Bandeira nome="bandeira" x={21.5} y={22.2} />
      {LUGARES_DO_MAPA.map(lugar => lugar.distrito && partida?.legado.distritos[lugar.distrito]
        ? <Bandeira key={lugar.id} nome="estandarte" x={lugar.area.x / BLOCO + .1} y={lugar.area.y / BLOCO + .1} /> : null)}

      {/* Sem nenhuma obra, o lugar segue de pé, com entulho na porta. */}
      {LUGARES_DO_MAPA.map(lugar => lugar.distrito && partida && !partida.legado.distritos[lugar.distrito] ? <g key={lugar.id}>
        {ENTULHO.map(([nome, x, y]) => <Figura key={nome + x} nome={nome} x={(lugar.area.x + lugar.area.largura * x) / BLOCO} y={(lugar.area.y + lugar.area.altura) / BLOCO - y} />)}
      </g> : null)}

      {/* Fumaça em blocos */}
      {CHAMINES.flatMap(([x, y]) => [0, 1.3, 2.6].map(atraso => <rect key={`${x}-${atraso}`} className={estilos.fumaca} style={passo(1.1, -2, atraso + x)} x={(x - .15) * BLOCO} y={y * BLOCO} width={PIXEL * 5} height={PIXEL * 5} fill="#dfe4dc" />))}
    </g>

    {LUZES.map(([x, y], i) => <Luz key={x} x={x} y={y} atraso={i * .4} />)}
    <Luz x={24.5} y={3.2} raio={2} cor="mapa-runa" />
    {cristal ? <Luz x={cristal[0] + .25} y={cristal[1] + .25} raio={1} cor="mapa-runa" /> : null}
    {LUGARES_DO_MAPA.flatMap(lugar => {
      const nivel = lugar.distrito && partida ? partida.legado.distritos[lugar.distrito] : 0
      return nivel ? (JANELAS[lugar.id] ?? []).map(([x, y]) => <Luz key={`${lugar.id}-${x}`} x={x} y={y} raio={.5 + nivel * .25} />) : []
    })}

    {/* Áreas: o contorno claro acompanha a seleção. */}
    {aoEscolher && LUGARES_DO_MAPA.map(lugar => <rect key={lugar.id} className={estilos.area} data-selecionada={selecionado === lugar.id} x={lugar.area.x} y={lugar.area.y} width={lugar.area.largura} height={lugar.area.altura} onClick={() => aoEscolher(lugar.id)} />)}

    {/* Sombras de nuvens em blocos e pássaros cruzam todo o mapa. */}
    <g pointerEvents="none">
      <path className={estilos.nuvem} style={passo(62, 4)} d="M-420 180h120v-30h150v30h90v60h-60v30h-240v-30h-60z" fill="#06120e" opacity=".2" />
      <path className={estilos.nuvem} style={passo(62, -4, 22)} d="M-450 660h90v-30h210v30h90v60h-90v30h-210v-30h-90z" fill="#06120e" opacity=".17" />
      <path className={estilos.passaros} style={passo(50, -12, 5)} d="M-80 640h8v-4h4v4h8v4h-8v4h-4v-4h-8zM-120 672h8v-4h4v4h8v4h-8v4h-4v-4h-8zM-70 700h8v-4h4v4h8v4h-8v4h-4v-4h-8z" fill="#10201b" />
    </g>
    {children}
  </>
}
