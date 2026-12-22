import { useEffect, useRef, useState } from 'react'
import type { DefinicaoDeSalaDaMasmorra } from '@paralaxe/dominio'
import type Phaser from 'phaser'
import { AssetGenerator, TILE_SIZE } from '@/terceiros/dungeonCrawlerNow/AssetGenerator'
import type { DungeonData, Room } from '@/terceiros/dungeonCrawlerNow/DungeonGenerator'
import { createDungeonTiles } from '@/terceiros/dungeonCrawlerNow/createDungeonTiles'
import { criarOpcoesDoPalco } from '@/configurarPalcoDaMasmorra'
import { Button } from '@/components/ui'
import estilos from './CenaDaMasmorra.module.css'

export default function PalcoDaMasmorra({ geometria, sala, resolvida }: {
  geometria: { dungeon: DungeonData; room: Room }
  sala: DefinicaoDeSalaDaMasmorra
  resolvida: boolean
}) {
  const palco = useRef<HTMLDivElement>(null)
  const [estado, definirEstado] = useState<'carregando' | 'pronta' | 'falhou'>('carregando')
  const [tentativa, definirTentativa] = useState(0)
  const encontro = useRef<Phaser.GameObjects.Sprite | null>(null)
  const resolvidaAtual = useRef(resolvida)

  useEffect(() => {
    resolvidaAtual.current = resolvida
    const sprite = encontro.current
    if (!sprite) return

    if (sala.tipo === 'tesouro') sprite.setTexture(resolvida ? 'chest_open' : 'chest_closed')
    else sprite.setVisible(!resolvida)
  }, [resolvida, sala.tipo])

  useEffect(() => {
    const parent = palco.current
    if (!parent) return

    definirEstado('carregando')
    encontro.current = null
    let cancelado = false
    let jogo: Phaser.Game | undefined

    void import('phaser').then(({ default: motor }) => {
      if (cancelado) return

      const { dungeon, room } = geometria
      try {
        jogo = new motor.Game({
          ...criarOpcoesDoPalco(motor, parent, room),
          backgroundColor: '#141820',
          scene: {
            create(this: Phaser.Scene) {
              if (cancelado) return

              try {
                const aplicarPreferenciaDeMovimento = (evento?: Event) => {
                  const reduzido = evento instanceof CustomEvent
                    ? evento.detail === true
                    : document.documentElement.dataset.preferenciaMovimento === 'reduzido'
                  this.anims.globalTimeScale = reduzido ? 0 : 1
                }
                aplicarPreferenciaDeMovimento()
                window.addEventListener('paralaxe-preferencia-movimento', aplicarPreferenciaDeMovimento)
                this.events.once('shutdown', () => {
                  window.removeEventListener('paralaxe-preferencia-movimento', aplicarPreferenciaDeMovimento)
                })

                const assets = new AssetGenerator(this)
                assets.createPlayerAssets()
                assets.createFloorAndWallAssets()
                assets.createEnemyAssets()
                assets.createSpecialRoomObjectAssets()
                createDungeonTiles(this, dungeon, room)
                this.cameras.main.setScroll((room.x - 1) * TILE_SIZE, (room.y - 1) * TILE_SIZE)

                const x = (room.x + room.width / 2) * TILE_SIZE
                const y = (room.y + room.height / 2) * TILE_SIZE
                this.add.sprite(x - 2 * TILE_SIZE, y, 'player').setDepth(1)

                const textura = sala.idDaDefinicaoDoInimigo
                  ? (sala.tipo === 'chefe' ? 'enemy_boss' : 'enemy')
                  : sala.tipo === 'recuperacao' ? 'shrine'
                  : sala.tipo === 'tesouro' ? (resolvidaAtual.current ? 'chest_open' : 'chest_closed')
                  : null

                if (textura) {
                  encontro.current = this.add.sprite(x + 2 * TILE_SIZE, y, textura).setDepth(1)
                  encontro.current.setVisible(sala.tipo === 'tesouro' || !resolvidaAtual.current)
                }

                definirEstado('pronta')
              } catch {
                definirEstado('falhou')
              }
            },
          },
        })
      } catch {
        if (!cancelado) definirEstado('falhou')
      }
    }).catch(() => {
      if (!cancelado) definirEstado('falhou')
    })

    return () => {
      cancelado = true
      encontro.current = null
      jogo?.destroy(true)
    }
  }, [geometria, sala, tentativa])

  return <div className={estilos.palcoOriginal}>
    <div
      ref={palco}
      className={estilos.canvas}
      data-estado={estado}
      aria-hidden={estado !== 'pronta'}
      role="img"
      aria-label={`Cena 2D de ${sala.nome}`}
    />
    {estado !== 'pronta' && <div className={estilos.estadoPalco}>
      {estado === 'carregando' ? <p role="status">Carregando cena da masmorra…</p> : <div role="alert">
        <p>Não foi possível abrir a cena 2D. As ações da sala continuam disponíveis; você pode tentar carregar a cena novamente.</p>
        <Button variant="secondary" className={estilos.tentarNovamente} onClick={() => {
          definirEstado('carregando')
          definirTentativa(valor => valor + 1)
        }}>Tentar novamente</Button>
      </div>}
    </div>}
  </div>
}
