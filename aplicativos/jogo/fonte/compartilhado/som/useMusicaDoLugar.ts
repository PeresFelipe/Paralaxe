/** @file Troca a música enquanto uma tela pede; nulo devolve a música normal do momento. */
import { useEffect } from 'react'
import type { Musica } from './sons'
import { definirMusicaDoLugar } from './tocador'

export function useMusicaDoLugar(musica: Musica | null) {
  useEffect(() => { definirMusicaDoLugar(musica) }, [musica])
  useEffect(() => () => definirMusicaDoLugar(null), [])
}
