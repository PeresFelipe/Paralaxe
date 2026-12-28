/** @file Acha o caminho mais curto entre dois pontos da sala, para o herói andar. */
// Adaptado de ROT.js 2.2.1 (src/path/astar.ts e path.ts), de Ondrej Zara, BSD-3-Clause; ver LICENSE.txt.
// Alterações: função única em vez de classes, quatro direções, retorno em lista e TypeScript estrito.

export interface Casa { x: number; y: number }
interface Item extends Casa { prev: Item | null; g: number; h: number }

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const

/** A* com custo 1 por passo. Devolve o caminho da origem ao destino, ou vazio quando não há passagem. */
export function buscarCaminho(de: Casa, para: Casa, passavel: (x: number, y: number) => boolean): Casa[] {
  const todo: Item[] = []
  const done = new Map<string, Item>()
  const distance = (x: number, y: number) => Math.abs(x - de.x) + Math.abs(y - de.y)

  function add(x: number, y: number, prev: Item | null) {
    const obj: Item = { x, y, prev, g: prev ? prev.g + 1 : 0, h: distance(x, y) }
    /* insert into priority queue */
    const f = obj.g + obj.h
    const i = todo.findIndex(item => f < item.g + item.h || (f === item.g + item.h && obj.h < item.h))
    if (i < 0) todo.push(obj)
    else todo.splice(i, 0, obj)
  }

  // A busca parte do destino: o encadeamento "prev" já sai na ordem da caminhada.
  if (!passavel(para.x, para.y)) return []
  add(para.x, para.y, null)
  while (todo.length) {
    const item = todo.shift()!
    const id = `${item.x},${item.y}`
    if (done.has(id)) continue
    done.set(id, item)
    if (item.x === de.x && item.y === de.y) break
    for (const [dx, dy] of DIRS) {
      const x = item.x + dx
      const y = item.y + dy
      if (!done.has(`${x},${y}`) && (passavel(x, y) || (x === de.x && y === de.y))) add(x, y, item)
    }
  }
  const caminho: Casa[] = []
  for (let item = done.get(`${de.x},${de.y}`) ?? null; item; item = item.prev) caminho.push({ x: item.x, y: item.y })
  return caminho
}
