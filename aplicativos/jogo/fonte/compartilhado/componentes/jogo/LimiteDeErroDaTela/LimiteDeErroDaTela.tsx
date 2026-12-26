/** @file Segura a falha de uma tela para o resto do jogo continuar, e oferece tentar de novo. */
import { Component, type ReactNode } from 'react'
import { Button, Card } from '@/compartilhado/componentes/interface'

/** Isola falhas de renderização e de importação sem desmontar a coordenação da partida. */
export default class LimiteDeErroDaTela extends Component<
  { children: ReactNode; jogoInteiro?: boolean }, { falhou: boolean }
> {
  state = { falhou: false }

  static getDerivedStateFromError() {
    return { falhou: true }
  }

  render() {
    if (!this.state.falhou) return this.props.children
    return (
      <Card as="section">
        <div role="alert">
          <h2>{this.props.jogoInteiro ? 'Não foi possível abrir este personagem' : 'Não foi possível exibir esta tela'}</h2>
          <p>{this.props.jogoInteiro
            ? 'Seus personagens continuam salvos. Recarregue o jogo e escolha outro.'
            : 'Escolha outra tela no menu ou recarregue o jogo para tentar novamente.'}</p>
        </div>
        <Button variant="primary" onClick={() => window.location.reload()}>
          Recarregar jogo
        </Button>
      </Card>
    )
  }
}
