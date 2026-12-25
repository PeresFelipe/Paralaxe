/** @file No modo de toque, o que se sabe da porta tocada. A confirmação é o segundo toque na própria porta. */
import { Card } from '@/components/ui'
import type { EscolhaDaMasmorra } from '@/features/aventura/BancadaDaMasmorra/EscolhasDaMasmorra'
import estilos from './PistaDaPorta.module.css'

export default function PistaDaPorta({ porta, ramo }: { porta: EscolhaDaMasmorra | undefined; ramo: boolean }) {
  return (
    <Card className={estilos.pista} role="status">
      {porta ? <strong>{porta.titulo}</strong> : <strong>Para onde ir?</strong>}
      <p className="atenuado" data-tom={porta?.bloqueio ? 'atencao' : undefined}>
        {porta?.bloqueio ?? (!porta ? 'Toque em uma porta para ver a pista.' : ramo ? 'Toque de novo nesta porta para entrar. O outro caminho se fecha.' : 'Toque na porta para seguir.')}
      </p>
    </Card>
  )
}
