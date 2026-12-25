/**
 * Entrada web do Paralaxe: o shell visual Mundo Vivo substitui a cascata global anterior.
 * CSS Modules de funcionalidades permanecem encapsulados nos seus componentes.
 */
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { criarRepositorioDePartidasIndexedDb, serializarBackupDePartidas, lerBackupDePartidas } from '@paralaxe/persistencia'
import EntradaDoJogo from './features/acesso/EntradaDoJogo'
import LimiteDeErroDaTela from './components/jogo/LimiteDeErroDaTela/LimiteDeErroDaTela'
import { receberRetornoDoGoogle } from './conta/contaGoogle'
import { recuperarTelasSubstituidas } from './atualizacao/atualizacaoDoJogo'
import { marcarTelaApertada } from './preferencias/preferenciasDeLeitura'
import CamadaDeVida from './vida/CamadaDeVida'
import CamadaDeSom from './som/CamadaDeSom'
import UmaAbaPorVez from './abas/UmaAbaPorVez'
import './styles/tokens.css'
import './mundo-vivo.css'
import './vida/vida.css'
import './tons/tons.css'

/** Só existe no desenvolvimento; a versão publicada não carrega nada dele. */
const KitDeInterface = lazy(() => import('./features/ui-kit/KitDeInterface').then(({ KitDeInterface: Kit }) => ({ default: Kit })))

const raizElemento = document.getElementById('raiz')
const repositorioDePartidas = criarRepositorioDePartidasIndexedDb()

if (!raizElemento) throw new Error('Elemento #raiz não encontrado.')

const retornoDoGoogle = receberRetornoDoGoogle()
recuperarTelasSubstituidas()
marcarTelaApertada()
window.addEventListener('resize', marcarTelaApertada)

createRoot(raizElemento).render(
  <StrictMode>
    <CamadaDeVida />
    <CamadaDeSom />
    {import.meta.env.DEV && window.location.pathname === '/ui-kit'
      ? <Suspense fallback={null}><KitDeInterface /></Suspense>
      : <LimiteDeErroDaTela jogoInteiro><UmaAbaPorVez>{retomada =>
          // O retorno do login vale uma vez só: ao retomar a vez, a entrada começa do início.
          <EntradaDoJogo retornoDoGoogle={retomada ? null : retornoDoGoogle} repositorioDePartidas={repositorioDePartidas}
            serializarBackup={serializarBackupDePartidas} lerBackup={lerBackupDePartidas} />}</UmaAbaPorVez></LimiteDeErroDaTela>}
  </StrictMode>,
)
