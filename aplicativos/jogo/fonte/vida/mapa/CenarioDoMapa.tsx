/**
 * @file Ilustração vetorial autoral da Cidade Livre vista de cima, em 1200 × 900 unidades.
 * É decorativa: os mesmos lugares são oferecidos como botões acessíveis fora do desenho.
 */
import type { CSSProperties, ReactNode } from 'react'
import type { PartidaLocal } from '@paralaxe/dominio'
import { LUGARES_DO_MAPA, obterProfissoesTrabalhando, type IdDoLugar } from './lugaresDoMapa'
import estilos from './MapaVivo.module.css'

/** Deslocamento e defasagem de cada figura; o ritmo comum fica no módulo CSS. */
function passo(dx: number, dy: number, atraso = 0): CSSProperties {
  return { '--dx': `${dx}px`, '--dy': `${dy}px`, '--atraso': `${-atraso}s` } as CSSProperties
}

const ARVORES: readonly (readonly [number, number, number])[] = [
  [880, 70, 30], [945, 55, 34], [1015, 75, 30], [1090, 60, 36], [1145, 105, 30], [875, 150, 34], [1130, 185, 34],
  [890, 235, 30], [1145, 265, 32], [880, 320, 34], [950, 355, 28], [1040, 360, 32], [1115, 345, 34], [965, 130, 28], [1060, 135, 28],
]
const OVELHAS: readonly (readonly [number, number, number, number, number])[] = [[90, 775, 42, 14, 0], [160, 815, -34, -18, 3], [235, 780, 30, 22, 6], [285, 830, -46, -10, 9]]
const JANELAS: Partial<Record<IdDoLugar, readonly (readonly [number, number])[]>> = {
  taverna: [[672, 345], [770, 345]], mercado: [[395, 575]], ferreiro: [[398, 160]], banco: [[405, 345], [500, 345]], relicario: [[700, 165], [756, 165]],
}

function Telhado({ x, y, l, a, clara, media, escura }: { x: number; y: number; l: number; a: number; clara: string; media: string; escura: string }) {
  const r = Math.min(l, a) * 0.42
  return <g stroke="#1b1a18" strokeOpacity=".5" strokeWidth="2" strokeLinejoin="round">
    <rect x={x + 8} y={y + 10} width={l} height={a} rx="4" fill="#0a1512" opacity=".45" stroke="none" />
    <path d={`M${x} ${y}H${x + l}L${x + l - r} ${y + a / 2}H${x + r}Z`} fill={clara} />
    <path d={`M${x} ${y + a}H${x + l}L${x + l - r} ${y + a / 2}H${x + r}Z`} fill={escura} />
    <path d={`M${x} ${y}V${y + a}L${x + r} ${y + a / 2}Z M${x + l} ${y}V${y + a}L${x + l - r} ${y + a / 2}Z`} fill={media} />
    <path d={`M${x + 8} ${y + a * .24}H${x + l - 8}M${x + 8} ${y + a * .78}H${x + l - 8}`} strokeOpacity=".22" fill="none" />
  </g>
}

function Chamine({ x, y, atraso = 0 }: { x: number; y: number; atraso?: number }) {
  return <g>
    <rect x={x - 8} y={y - 8} width="16" height="16" rx="2" fill="#6d6a62" stroke="#1b1a18" strokeWidth="2" /><rect x={x - 4} y={y - 4} width="8" height="8" fill="#17120f" />
    {[0, 1.3, 2.6].map(espera => <circle key={espera} className={estilos.fumaca} style={passo(34, -52, atraso + espera)} cx={x} cy={y} r="9" fill="#dfe4dc" />)}
  </g>
}

function Arvore({ x, y, r, atraso, caindo }: { x: number; y: number; r: number; atraso: number; caindo?: boolean }) {
  return <g>
    <ellipse cx={x + 7} cy={y + 9} rx={r} ry={r * .92} fill="#07130f" opacity=".42" />
    <g className={`${estilos.copa} ${caindo ? estilos.golpeada : ''}`} style={passo(0, 0, atraso)}>
      <circle cx={x} cy={y} r={r} fill="#24523c" /><circle cx={x - r * .2} cy={y - r * .2} r={r * .74} fill="#33704f" />
      <circle cx={x - r * .32} cy={y - r * .34} r={r * .42} fill="#4d9168" />
    </g>
  </g>
}

function Pessoa({ x, y, dx, dy, atraso, manto }: { x: number; y: number; dx: number; dy: number; atraso: number; manto: string }) {
  return <g className={estilos.andar} style={passo(dx, dy, atraso)}>
    <ellipse cx={x + 3} cy={y + 5} rx="9" ry="7" fill="#07130f" opacity=".4" />
    <g className={estilos.passada}><ellipse cx={x} cy={y} rx="9" ry="7" fill={manto} stroke="#1b1a18" strokeWidth="1.5" /><circle cx={x} cy={y - 1} r="4.5" fill="#e3b78f" stroke="#1b1a18" /></g>
  </g>
}

function Tocha({ x, y, atraso = 0 }: { x: number; y: number; atraso?: number }) {
  return <g><circle className={estilos.clarao} style={passo(0, 0, atraso)} cx={x} cy={y} r="42" fill="url(#mapa-tocha)" /><circle cx={x} cy={y} r="4" fill="#ffd27a" stroke="#5a2f17" strokeWidth="2" /></g>
}

export default function CenarioDoMapa({ partida, selecionado, aoEscolher, children }: {
  partida: PartidaLocal; selecionado: IdDoLugar | null; aoEscolher: (id: IdDoLugar) => void; children?: ReactNode
}) {
  const trabalhando = obterProfissoesTrabalhando(partida)
  return <>
    <defs>
      <radialGradient id="mapa-tocha"><stop stopColor="#ffb457" stopOpacity=".6" /><stop offset="1" stopColor="#ff8a3a" stopOpacity="0" /></radialGradient>
      <radialGradient id="mapa-runa"><stop stopColor="#a5fff0" stopOpacity=".85" /><stop offset="1" stopColor="#5ad6c9" stopOpacity="0" /></radialGradient>
      <linearGradient id="mapa-agua" x2=".4" y2="1"><stop stopColor="#4fa3a5" /><stop offset="1" stopColor="#1f5f70" /></linearGradient>
      <pattern id="mapa-relva" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#2f5a42" /><path d="M8 14l3-7 3 7M42 40l3-7 3 7M26 58l2-6 3 6M52 12l2-5 3 5" stroke="#3f7455" strokeWidth="2" fill="none" /></pattern>
      <pattern id="mapa-pedras" width="36" height="24" patternUnits="userSpaceOnUse"><rect width="36" height="24" fill="#756b59" /><path d="M0 12H36M18 0V12M8 12V24M28 12V24" stroke="#5a5144" strokeWidth="2" /></pattern>
      <pattern id="mapa-rocha" width="80" height="60" patternUnits="userSpaceOnUse"><rect width="80" height="60" fill="#4a5250" /><path d="M0 40l22-26 24 18 34-22M10 60l18-14 26 14" stroke="#5e6865" strokeWidth="3" fill="none" /></pattern>
    </defs>
    <rect width="1200" height="900" fill="url(#mapa-relva)" />

    {/* Estradas e praça */}
    <path d="M592 0V900M0 448H1200" stroke="#4b4436" strokeWidth="70" /><path d="M592 0V900M0 448H1200" stroke="url(#mapa-pedras)" strokeWidth="58" />
    <circle cx="590" cy="450" r="100" fill="#4b4436" /><circle cx="590" cy="450" r="93" fill="url(#mapa-pedras)" /><circle cx="590" cy="450" r="68" fill="none" stroke="#a08c66" strokeWidth="5" strokeDasharray="14 8" />

    {/* Mina */}
    <path d="M28 60Q60 20 150 32T330 40Q352 150 336 250T300 385Q180 402 60 384 18 300 28 60Z" fill="url(#mapa-rocha)" stroke="#2a312f" strokeWidth="6" />
    <path d="M70 80l50-34 60 26 60-20 50 44-30 60-90 24-80-22z" fill="#66716d" /><path d="M95 92l34-24 46 20 40-12-20 48-60 10z" fill="#83908a" />
    <ellipse cx="180" cy="225" rx="52" ry="38" fill="#120e0c" stroke="#6b4a2c" strokeWidth="11" /><ellipse cx="180" cy="232" rx="34" ry="22" fill="#2b1a10" />
    <path d="M168 252V396M194 252V396M160 275h42M160 305h42M160 335h42M160 365h42" stroke="#5b4127" strokeWidth="5" />
    <g className={estilos.vagonete} style={passo(0, -92)}><rect x="160" y="340" width="42" height="34" rx="5" fill="#7a5a38" stroke="#1b1a18" strokeWidth="3" /><path d="M166 346h30v18h-30z" fill="#35302b" /><circle cx="175" cy="354" r="6" fill="#79d7d2" /><circle cx="188" cy="357" r="6" fill="#e2b45d" /></g>
    {[[86, 250], [274, 178], [282, 300], [80, 338]].map(([x = 0, y = 0], i) => <g key={x + y}><path d={`M${x} ${y}l9-20 9 20-9 9z`} fill="#69cfd0" stroke="#1d4d55" strokeWidth="2" /><path className={estilos.cintilar} style={passo(0, 0, i * 1.1)} d={`M${x + 9} ${y - 32}l3 10 10 3-10 3-3 10-3-10-10-3 10-3z`} fill="#f4fffb" /></g>)}
    <Tocha x={118} y={226} /><Tocha x={242} y={226} atraso={.7} />
    <g className={trabalhando.has('mineracao') ? estilos.trabalhador : estilos.descanso}><ellipse cx="256" cy="262" rx="10" ry="8" fill="#a5643e" stroke="#1b1a18" strokeWidth="2" /><circle cx="256" cy="260" r="5" fill="#e3b78f" /><path d="M262 256l18-14M273 234q12 2 13 14" stroke="#d6d9d3" strokeWidth="3" fill="none" /></g>

    {/* Bosque */}
    <rect x="848" y="28" width="324" height="364" rx="26" fill="#264c38" /><ellipse cx="1010" cy="240" rx="88" ry="66" fill="#3d6748" />
    {ARVORES.map(([x, y, r], i) => <Arvore key={`${x}-${y}`} x={x} y={y} r={r} atraso={i * .37} caindo={i === 13 && trabalhando.has('lenhador')} />)}
    <g stroke="#2a1b10" strokeWidth="2"><rect x="1036" y="222" width="56" height="13" rx="6" fill="#8a5d38" /><rect x="1036" y="237" width="56" height="13" rx="6" fill="#9a6a40" /><rect x="1044" y="208" width="42" height="13" rx="6" fill="#a87649" /><circle cx="960" cy="262" r="12" fill="#c2935c" /><circle cx="960" cy="262" r="6" fill="none" /></g>
    <g className={trabalhando.has('lenhador') ? estilos.trabalhador : estilos.descanso}><ellipse cx="988" cy="218" rx="10" ry="8" fill="#3f7f9c" stroke="#1b1a18" strokeWidth="2" /><circle cx="988" cy="216" r="5" fill="#e3b78f" /><path d="M982 212l-14-16" stroke="#8a5d38" strokeWidth="3" /><path d="M962 200l8-10 6 7-8 8z" fill="#d6d9d3" /></g>

    {/* Lago */}
    <path d="M870 560Q930 500 1050 522T1165 640Q1180 780 1090 840T900 830Q835 760 850 670T870 560Z" fill="#b69d6c" /><path d="M885 575Q940 522 1045 540T1148 648Q1160 770 1080 822T912 812Q855 750 868 672T885 575Z" fill="url(#mapa-agua)" />
    {[[960, 620], [1070, 700], [955, 745]].map(([x, y], i) => <ellipse key={x} className={estilos.onda} style={passo(0, 0, i * 1.4)} cx={x} cy={y} rx="46" ry="20" fill="none" stroke="#c6f1ea" strokeWidth="3" />)}
    {[[930, 690, 120, 40], [1080, 600, -110, 60], [1010, 780, 70, -60]].map(([x = 0, y = 0, dx = 0, dy = 0], i) => <g key={y} className={estilos.nado} style={passo(dx, dy, i * 2.3)}><path d={`M${x} ${y}q13-9 26 0-13 9-26 0zm0 0l-9-6v12z`} fill="#123f4d" opacity=".75" /></g>)}
    <path d="M840 640h70M840 658h70" stroke="#805a36" strokeWidth="14" /><path d="M852 632v36M874 632v36M896 632v36" stroke="#5b3f26" strokeWidth="3" />
    <g className={estilos.barco} style={passo(16, 10)}><path d="M1010 640q30-26 76 0-34 28-76 0z" fill="#8c5f39" stroke="#2a1b10" strokeWidth="3" /><path d="M1034 632v17M1056 631v18" stroke="#c89a66" strokeWidth="4" /><circle cx="1046" cy="640" r="6" fill="#e3b78f" stroke="#1b1a18" strokeWidth="1.5" /><path d="M1050 636l34-24" stroke="#d9cfae" strokeWidth="2" /></g>
    {[[905, 790], [1120, 760], [1100, 800], [890, 600]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="13" fill="#4f9160" /><circle cx={(x ?? 0) + 3} cy={y} r="4" fill="#f3c9d4" /></g>)}

    {/* Campo de ervas e rebanho */}
    <rect x="30" y="505" width="310" height="365" rx="18" fill="#457552" /><rect x="38" y="513" width="294" height="349" rx="14" fill="none" stroke="#8a6a41" strokeWidth="6" strokeDasharray="22 7" />
    {[0, 1, 2, 3].map(linha => <g key={linha}><rect x="62" y={536 + linha * 46} width="246" height="32" rx="10" fill="#4a3524" />{[0, 1, 2, 3, 4, 5, 6].map(coluna => <g key={coluna} className={estilos.broto} style={passo(0, 0, linha * .4 + coluna * .3)}><path d={`M${80 + coluna * 35} ${562 + linha * 46}q-12-8-10-20 11 4 10 20 0-16 11-18 1 13-11 18z`} fill={linha % 2 ? '#8fc46d' : '#5cab74'} />{linha !== 1 ? <circle cx={80 + coluna * 35} cy={543 + linha * 46} r="4" fill={linha === 0 ? '#d9a5e8' : linha === 2 ? '#f2d27a' : '#ef8f7c'} /> : null}</g>)}</g>)}
    {OVELHAS.map(([x, y, dx, dy, atraso]) => <g key={x} className={estilos.pastar} style={passo(dx, dy, atraso)}><ellipse cx={x + 4} cy={y + 6} rx="17" ry="11" fill="#07130f" opacity=".35" /><path d={`M${x - 15} ${y}q-2-11 9-10 6-6 13 0 11-1 9 10 2 10-9 10-7 5-13 0-10 0-9-10z`} fill="#f1eee2" stroke="#6d6a5e" strokeWidth="2" /><circle cx={x + 17} cy={y} r="6.5" fill="#34302d" /></g>)}

    {/* Ferreiro */}
    <rect x="370" y="30" width="170" height="170" rx="14" fill="#4c4a44" /><Telhado x={385} y={45} l={128} a={96} clara="#75808a" media="#5c666f" escura="#454e57" /><Chamine x={480} y={72} />
    <rect x="440" y="158" width="38" height="20" rx="4" fill="#2b2e31" stroke="#111" strokeWidth="2" /><path d="M446 164h26" stroke="#ff9b43" strokeWidth="5" /><circle className={estilos.clarao} cx="459" cy="166" r="40" fill="url(#mapa-tocha)" />
    {[0, .5, 1].map((atraso, i) => <circle key={atraso} className={estilos.centelha} style={passo((i - 1) * 24, -34, atraso)} cx="459" cy="162" r="3" fill="#ffd27a" />)}

    {/* Banco */}
    <rect x="370" y="220" width="170" height="170" rx="14" fill="#6e664f" /><Telhado x={388} y={238} l={134} a={104} clara="#5f8b86" media="#4a716d" escura="#365653" /><circle cx="455" cy="290" r="17" fill="#e2b45d" stroke="#5a3c16" strokeWidth="4" /><path className={estilos.cintilar} d="M455 270l4 16 16 4-16 4-4 16-4-16-16-4 16-4z" fill="#fff5cf" />

    {/* Relicário */}
    <rect x="645" y="30" width="170" height="170" rx="14" fill="#3e4a55" /><circle cx="730" cy="106" r="62" fill="#59697a" stroke="#222c35" strokeWidth="6" /><circle cx="730" cy="106" r="42" fill="#3a4757" stroke="#8fa2b3" strokeWidth="3" />
    <g className={estilos.runa}><circle cx="730" cy="106" r="31" fill="none" stroke="#8ff5e5" strokeWidth="3" strokeDasharray="17 9" /><path d="M730 82l18 34h-36z" fill="none" stroke="#8ff5e5" strokeWidth="3" /></g><circle className={estilos.clarao} cx="730" cy="106" r="60" fill="url(#mapa-runa)" />

    {/* Taverna */}
    <rect x="645" y="220" width="170" height="170" rx="14" fill="#5f5139" /><Telhado x={660} y={236} l={138} a={106} clara="#c25b42" media="#a14733" escura="#7e3527" /><Chamine x={764} y={262} atraso={.8} />
    {[[676, 368], [716, 372]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="11" fill="#9a6a40" stroke="#2a1b10" strokeWidth="2" /><circle cx={x} cy={y} r="4" fill="#ffd27a" /></g>)}<Tocha x={800} y={352} atraso={.4} />

    {/* Mercado */}
    <rect x="370" y="505" width="170" height="170" rx="14" fill="#7a6b4c" />
    {[[384, 520, '#c9573f'], [462, 520, '#3f8f86'], [384, 606, '#d8a64a']].map(([x, y, cor], i) => <g key={i} className={estilos.toldo} style={passo(0, 0, i * .8)}><rect x={Number(x) + 5} y={Number(y) + 7} width="64" height="52" fill="#0a1512" opacity=".4" /><rect x={x} y={y} width="64" height="52" rx="4" fill="#f0e2c0" stroke="#2a1b10" strokeWidth="2" /><path d={`M${Number(x) + 8} ${y}v52M${Number(x) + 32} ${y}v52M${Number(x) + 56} ${y}v52`} stroke={String(cor)} strokeWidth="12" /></g>)}
    <g stroke="#2a1b10" strokeWidth="2"><rect x="466" y="610" width="24" height="22" fill="#9a6a40" /><rect x="494" y="616" width="24" height="22" fill="#8a5d38" /><circle cx="478" cy="650" r="10" fill="#c9573f" /><circle cx="500" cy="654" r="10" fill="#d8a64a" /></g>

    {/* Pátio de obras e muralha com os portões */}
    <rect x="645" y="505" width="170" height="170" rx="14" fill="#5b5f4c" /><path d="M668 530h70v50h-70zM764 528v64M790 528v64M764 548h26M764 572h26" fill="none" stroke="#b08a56" strokeWidth="6" /><g fill="#8d8f86" stroke="#2f332f" strokeWidth="2"><path d="M670 612h34v18h-34zM708 612h34v18h-34zM688 634h34v18h-34z" /></g>
    <path d="M360 800H530M654 800H840" stroke="#2a312f" strokeWidth="50" /><path d="M360 798H530M654 798H840" stroke="#7d8580" strokeWidth="40" /><path d="M360 782H530M654 782H840" stroke="#a3aba4" strokeWidth="9" strokeDasharray="18 10" />
    {[528, 656].map(x => <g key={x}><circle cx={x + 5} cy="806" r="42" fill="#0a1512" opacity=".45" /><circle cx={x} cy="798" r="40" fill="#8b938d" stroke="#2a312f" strokeWidth="5" /><circle cx={x} cy="798" r="25" fill="#5f6863" /><path className={estilos.bandeira} d={`M${x} 798v-52l30 9-30 11`} fill="#c9573f" stroke="#2a1b10" strokeWidth="3" /></g>)}
    <Tocha x={556} y={764} atraso={.2} /><Tocha x={628} y={764} atraso={.9} />

    {/* Fonte da praça */}
    <circle cx="590" cy="450" r="34" fill="#8b938d" stroke="#2a312f" strokeWidth="4" /><circle cx="590" cy="450" r="26" fill="url(#mapa-agua)" />{[0, 1.5].map(atraso => <circle key={atraso} className={estilos.onda} style={passo(0, 0, atraso)} cx="590" cy="450" r="22" fill="none" stroke="#dcfbf5" strokeWidth="3" />)}<circle cx="590" cy="450" r="7" fill="#dcfbf5" />

    {/* Janelas acesas e estandartes aparecem conforme a restauração real de cada distrito. */}
    {LUGARES_DO_MAPA.map(lugar => {
      const nivel = lugar.distrito ? partida.legado.distritos[lugar.distrito] : 0
      if (!nivel) return null
      return <g key={lugar.id}>
        {JANELAS[lugar.id]?.map(([x, y]) => <circle key={x} className={estilos.clarao} cx={x} cy={y} r={16 + nivel * 7} fill="url(#mapa-tocha)" />)}
        <path className={estilos.bandeira} d={`M${lugar.area.x + 26} ${lugar.area.y + 60}v-44l28 9-28 10`} fill="#e2b45d" stroke="#2a1b10" strokeWidth="3" />
      </g>
    })}

    {/* Moradores e carroça */}
    <Pessoa x={578} y={250} dx={6} dy={130} atraso={0} manto="#7f5aa0" /><Pessoa x={606} y={640} dx={-6} dy={-110} atraso={4} manto="#b0803f" /><Pessoa x={520} y={470} dx={-150} dy={4} atraso={2} manto="#3f7f9c" /><Pessoa x={660} y={432} dx={160} dy={-4} atraso={7} manto="#a5483e" />
    <g className={estilos.carroca} style={passo(1440, 0)}><rect x="-104" y="436" width="54" height="30" rx="5" fill="#8a5d38" stroke="#1b1a18" strokeWidth="3" /><circle cx="-88" cy="451" r="8" fill="#d8a64a" /><circle cx="-68" cy="451" r="8" fill="#5cab74" /><path d="M-50 444h16M-50 458h16" stroke="#5b3f26" strokeWidth="3" /><ellipse cx="-20" cy="451" rx="18" ry="9" fill="#6e4a30" stroke="#1b1a18" strokeWidth="2" /><circle cx="2" cy="451" r="6" fill="#5b3b26" /></g>

    {/* Áreas: o contorno claro acompanha a seleção, como no quadro de referência. */}
    {LUGARES_DO_MAPA.map(lugar => <rect key={lugar.id} className={estilos.area} data-selecionada={selecionado === lugar.id} x={lugar.area.x} y={lugar.area.y} width={lugar.area.largura} height={lugar.area.altura} rx={lugar.id === 'praca' ? 105 : 26} onClick={() => aoEscolher(lugar.id)} />)}

    {/* Céu: sombras de nuvens e pássaros cruzam todo o mapa. */}
    <g pointerEvents="none">
      <g className={estilos.nuvem} style={passo(1900, 160)} fill="#06120e" opacity=".2"><ellipse cx="-260" cy="200" rx="190" ry="70" /><ellipse cx="-160" cy="245" rx="150" ry="60" /></g>
      <g className={estilos.nuvem} style={passo(1900, -120, 22)} fill="#06120e" opacity=".17"><ellipse cx="-240" cy="700" rx="210" ry="80" /></g>
      <g className={estilos.passaros} style={passo(1500, -360, 5)} fill="none" stroke="#10201b" strokeWidth="4" strokeLinecap="round"><path d="M-80 640q10-12 18 0 8-12 18 0M-120 672q10-12 18 0 8-12 18 0M-70 690q10-12 18 0 8-12 18 0" /></g>
    </g>
    {children}
  </>
}
