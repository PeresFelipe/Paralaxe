/** @file Mira sentada na Taverna depois do primeiro chefe em dupla: a conversa e o convite para o grupo. Some quando ela aceita. */
import { useState } from 'react'
import { MIRA_NA_TAVERNA, REENCONTRO_COM_MIRA } from '@paralaxe/conteudo'
import { conversarComMiraNaTaverna, obterReencontroComMira, type PartidaLocal } from '@paralaxe/dominio'
import { Button, Card } from '@/compartilhado/componentes/interface'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import RetratoDoMorador from '@/funcionalidades/cidade/retratos/RetratoDoMorador'
import ConversaComMira from './ConversaComMira'
import estilos from './MiraNaTaverna.module.css'

export default function MiraNaTaverna({ partida, aoPersistir }: { partida: PartidaLocal; aoPersistir: PersistirAlteracaoDaPartida }) {
  const [conversando, definirConversando] = useState(false)
  const situacao = obterReencontroComMira(partida)
  if (!situacao) return null
  return (
    <Card className={estilos.cartao}>
      <RetratoDoMorador modo="mira" grande />
      <div>
        <h2>Mira</h2>
        <p className="atenuado">{situacao === 'primeira' ? 'Está na mesa do canto, com um copo servido para você.' : 'Continua na mesa do canto.'}</p>
      </div>
      <Button variant="primary" onClick={() => definirConversando(true)}>Conversar</Button>
      {conversando ? <ConversaComMira conversa={situacao === 'primeira' ? REENCONTRO_COM_MIRA : MIRA_NA_TAVERNA} aoFechar={() => definirConversando(false)}
        aoTerminar={async ({ recusa }) => {
          await aoPersistir(atual => conversarComMiraNaTaverna(atual, !recusa, new Date().toISOString()), recusa ? undefined : 'Mira entrou no seu grupo.')
          definirConversando(false)
        }} /> : null}
    </Card>
  )
}
