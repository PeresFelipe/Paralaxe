/**
 * @file Porta de entrada: carrega os estilos, abre o armazenamento e monta o jogo na página.
 * Entrada web do Paralaxe: o shell visual Mundo Vivo substitui a cascata global anterior.
 * CSS Modules de funcionalidades permanecem encapsulados nos seus componentes.
 */
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { criarRepositorioDePartidasIndexedDb, serializarBackupDePartidas, lerBackupDePartidas } from '@paralaxe/persistencia'
import EntradaDoJogo from '@/aplicativo/EntradaDoJogo'
import LimiteDeErroDaTela from '@/compartilhado/componentes/jogo/LimiteDeErroDaTela/LimiteDeErroDaTela'
import { receberRetornoDoGoogle } from '@/funcionalidades/conta/contaGoogle'
import { recuperarTelasSubstituidas } from '@/aplicativo/atualizacao/atualizacaoDoJogo'
import { medidor } from '@/funcionalidades/medicao/medidor'
import { marcarTelaApertada } from '@/compartilhado/preferencias/preferenciasDeLeitura'
import CamadaDeVida from '@/compartilhado/animacao/CamadaDeVida'
import CamadaDeSom from '@/aplicativo/som/CamadaDeSom'
import UmaAbaPorVez from '@/aplicativo/abas/UmaAbaPorVez'
import '@/compartilhado/estilos/tokens.css'
import '@/compartilhado/estilos/mundo-vivo.css'
import '@/compartilhado/animacao/vida.css'
import '@/compartilhado/apresentacao/tons.css'

/** Só existe no desenvolvimento; a versão publicada não carrega nada dele. */
const KitDeInterface = lazy(() => import('@/aplicativo/kit-de-interface/KitDeInterface').then(({ KitDeInterface: Kit }) => ({ default: Kit })))

const raizElemento = document.getElementById('raiz')
const repositorioDePartidas = criarRepositorioDePartidasIndexedDb()

if (!raizElemento) throw new Error('Elemento #raiz não encontrado.')

const retornoDoGoogle = receberRetornoDoGoogle()
recuperarTelasSubstituidas()
marcarTelaApertada()
window.addEventListener('resize', marcarTelaApertada)

window.addEventListener('error', medidor.contarErro)
window.addEventListener('unhandledrejection', medidor.contarErro)

createRoot(raizElemento, {
  // A tela que falhou mostra um aviso; o erro ainda aparece no console, como sem esta função.
  onCaughtError(erro) { console.error(erro); medidor.contarErro() },
}).render(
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
